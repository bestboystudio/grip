// The capture flow around the engine: toolbar, picking overlays (area first: record it or take a
// screenshot of it), countdown, recording widget, drawing on screen, camera bubble, speaker notes,
// global shortcuts, and the result card once a recording or screenshot is done.
//
// The capture engine (electron/recording.ts) reports state and finished recordings on
// `recordingEvents`; its controls are IPC only, so the recorder window is the session controller:
// it runs the commands we send on "shell:do" over "recording:*". It lives from first use until quit,
// hidden when not picking, so the tray, shortcuts, URLs, and the quit prompt reach the recording.
//
// IPC (all windows of this flow):
//   shell:state -> { status, mode, picking, counting, selection, area, drawing, inkDisplay, elapsed, at, update, toolbar }, pushed as
//                                 "shell:state" on change (update: a downloaded version waiting for a restart, or '' also while put off;
//                                 drawing: the pen is on, on display inkDisplay; toolbar: its global bounds while picking, else null)
//   shell:command(cmd)            widget -> controller: stop, pause, resume, toggle-pause, cancel, restart
//   shell:warn(message)           an engine warning (disk low, a device lost), shown as a notification
//   shell:pick(mode | null)       enter or leave a picking mode (opens overlays per display)
//   shell:still(displayId) -> Still | null   overlay: its display frozen as it was when the picker opened (raw
//                                 RGBA); a loaded overlay asks ahead and gets it when a pick opens
//   shell:wallpaper(displayId) -> Still | null   area overlay: its display's desktop picture alone (raw RGBA),
//                                 to show past the screen's edges; null while recording, or if it fails
//   shell:ready                   overlay: painted its still: it takes the mouse and keys (shown before that, out
//                                 of the way, unless it was still loading: then it shows now)
//   shell:painted                 toolbar: drawn with its settings and devices; it may show now, and takes commands
//   shell:draw(n) -> shell:drawn(n)   main -> toolbar: answered after the frame that draws everything sent before
//                                 it, so a hidden toolbar shows with this pick's state
//   shell:focus                   overlay: the pointer is on it, picking a display or window: it takes the keyboard
//   shell:hover                   toolbar: the pointer is on it: it borrows the keyboard from the overlay that has it
//   shell:handle(rect | null)     toolbar: where its drag handle is ({ x, y, w, h } in the page): a press there drags it
//   shell:select(area | null)     overlay: the area picked so far ({ display, rect, aspect }), also kept as the last area
//   shell:close-picker            hide toolbar, overlays, and the idle camera bubble
//   shell:countdown(on)           a countdown runs (Esc cancels it: "shell:escape")
//   shell:start(opts)             overlay -> controller: start recording with these options
//   shell:draw(on?)               toggle (or set) drawing on screen while recording
//   shell:shot(png, scale, marks?) overlay: a finished screenshot, copied to the clipboard; with shapes drawn on it,
//                                 marks has the image without them and the shapes, for Edit to keep them editable
//   shell:fit(height)             the result card sizes itself to its content (bottom edge stays), and shows
//   shell:drag(path, iconUrl)     the result card: drag its file out (into Slack, Mail, Finder)
//   shell:reveal(path)            the result card: show its file in Finder
//   shell:finder-icon -> data URL the result card: Finder's own icon, 32 px, for Open ('' when macOS has none)
//   shell:shot-copy(path)         the result card: a screenshot onto the clipboard again
//   shell:shot-save(path) -> path the result card: a screenshot into a file on the Desktop
//   shell:shot-edit(path)         the result card: a screenshot in the editor, as its still project (made once)
//   shell:image-copy(png, scale)  a still's editor: its styled image onto the clipboard
//   shell:image-save(png, scale, name) -> path   a still's editor: its styled image into a new file on the Desktop
//   shell:captures -> [{ id, label, icon } | { header, label }]   Recent Captures as menu items under date headers (id: the path; icon: PNG at 2x)
//   shell:reopen(path)            a recent capture's result card again (the picker closes first)
//   shell:projects -> [{ id, label, icon } | { header, label }]   Recent Projects the same way (id: the bundle; open with shell:open-project)
//   shell:fail(error, title?)     a recording (or screenshot) call failed: plain-language message or permission fix
//   shell:shortcut(keys | null) -> ok   Settings: the record shortcut becomes `keys` (an accelerator), false if
//                                 macOS won't give it to Grip, 'macos' if it took the keys from a macOS
//                                 shortcut until quit; null pauses it while the user types a new one, and
//                                 pushes each press with ⌘ or ⌃ (or an F key) as "shell:typed" (press)
//   shell:display(id)             display geometry for an overlay
//   shell:popup(items, x, y)      native menu at (x, y) in the sender window -> picked id | null (icon: PNG at 2x)
//   shell:open-project(path?)     open a bundle in the editor (no path: Open dialog)
//   shell:open-files(paths)       dropped files: bundles open, videos import first; rejects with a reason
//   shell:open-settings           the settings window (onboarding route, settings page)
//   shell:finish-onboarding(atLogin, explained)   onboarding is done: the login item as its switch says, then the picker
//   shell:login-item(on?) -> on   Grip opens at login (macOS's login item; never in dev or hidden runs)
//   shell:relaunch                macOS applies a new Screen Recording grant only after a relaunch
//   notes:prompter                main -> speaker notes window: start or stop the prompter (⌥⌘.)
//   shell:bubble-hover(over)      main -> camera bubble: the pointer is over its circle, so it fades
// Editor windows: "editor:close" asks one to save and refresh its thumbnail; it answers
// editor:closed(error), '' once saved.
import { app, BrowserWindow, clipboard, ClipboardItem, dialog, globalShortcut, ipcMain, Menu, nativeImage, Notification, screen, shell, type BrowserWindowConstructorOptions, type Display, type MenuItemConstructorOptions, type Rectangle } from 'electron'
import { existsSync, statSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { importImage, importVideo, projectsDir, recentProjects, recoveredAtLaunch } from '../projects.ts'
import { capture, recordingEvents, recordingName } from '../recording.ts'
import { native } from '../native.ts'
import { DRAW_FADE, DRAW_HOLD } from '../../src/engine/overlays/drawings.ts'
import { activeDisplay, hidden, openWindow, reveal, sendAll, windowsOf, withDock } from '../windows.ts'
import { arrangement, inPlaceOf, place, reachable, spotOn, underCamera } from './bounds.ts'
import { pngInfo, withScale } from './png.ts'
import { plainError, type Permission } from './errors.ts'
import { editorCloser, type Choice } from './closing.ts'
import { hold, release, type Held } from './session.ts'
import { setSettings, settings, settingsListeners, type Settings } from './settings.ts'
import { addCapture, captureRows, captures, linkProject, moveCapture, projectRows, shotsDir, type Row } from './captures.ts'
import { toolbarUpdate, updateListeners } from './update.ts'
import { setAppMenu } from './menu.ts'
import { count, explained, loginSet, setupLeft } from '../usage.ts'
import { symbols } from '../../src/shared/shortcut.ts'
import { STILL_FILE, type Shape } from '../../src/shared/project.ts'
import { isShape } from '../../src/shared/migrate.ts'
import { safeFileName, uniqueName } from '../../src/engine/export/options.ts'
import type { Mode } from './url.ts'
import type { Rect, StartOptions, Still } from '../../native/index.d.ts'

export type Status = 'idle' | 'starting' | 'recording' | 'paused' | 'stopping'
export type Command = 'start' | 'stop' | 'pause' | 'resume' | 'toggle-pause' | 'cancel' | 'restart'

/** Shortcuts while recording, and the prompter's. The record shortcut is the user's: settings.recordShortcut. */
export const SHORTCUTS = { pause: 'Alt+Shift+Command+P', cancel: 'Alt+Shift+Command+Backspace', prompter: 'Alt+Command+.', draw: 'Alt+Shift+Command+D' }
const TOOLBAR = { width: 896, height: 64 }
const WIDGET = { width: 316, height: 48 }
const RESULT = { width: 300, height: 400 } // taller than any card, which fits its height to its content (shell:fit)
const BUBBLE = 216 // camera bubble window; the circle inside leaves room for its shadow
const BUBBLE_PAD = 16 // the circle's inset in the bubble window (src/windows/camera/Camera.svelte)
const SNAP = 72 // a bubble dropped this close to its spot under the camera settles there
const NOTES = { width: 440, height: 260 }

let toolbar: BrowserWindow | null = null
/** Where the toolbar was put for this pick: a move to anywhere else is the user's drag. */
let spot: Rectangle | null = null
/** The toolbar on display `d`: where the user last dragged it there, else bottom center. Keyed by display id,
 *  never its name: two monitors of one model share a name. */
const toolbarSpot = (d: Display) => (spot = spotOn(TOOLBAR, d, settings().windows[`recorder@${d.id}`], 20))
/** The toolbar as it was when the recording started: the widget takes its place. */
let startedAt: Rectangle | null = null
/** Waiting for the toolbar to draw itself (shell:painted), null once it has: shown before that it is an
 *  empty panel, and its page may not listen for commands yet. */
let unpainted: Array<() => void> | null = []
const whenPainted = (fn: () => void) => (unpainted ? void unpainted.push(fn) : fn())
/** Waiting for the toolbar to draw what it was sent so far (shell:draw n, answered by shell:drawn n). */
let draws = 0
const drawWaiters = new Map<number, () => void>()
/** Run `fn` once the toolbar has drawn everything sent to it before (its state included), 100 ms at
 *  most: a hidden toolbar shows in a frame of this pick's, never the last one's. Its first paint draws it all. */
function whenDrawn(fn: () => void) {
  if (unpainted) return void unpainted.push(fn)
  const n = ++draws
  const once = () => drawWaiters.delete(n) && fn()
  drawWaiters.set(n, once)
  setImmediate(() => toolbar?.webContents.send('shell:draw', n)) // after the state this turn broadcasts
  setTimeout(once, 100)
}
let status: Status = 'idle'
let mode: Mode | null = null
let picking = false // toolbar on screen
let counting = false
/** The area picked so far, on one display: the overlays draw it and the camera bubble sits in it. Each
 *  pick opens with none: windows move between recordings, so the last area (settings.area) only shows
 *  as an outline a click picks again. */
let selection: Settings['area'] = null
/** The area being recorded, from its start request until the recording ends: the overlays stay as
 *  a click-through backdrop that dims everything around it. Rect relative to its display. */
let area: { display: number; rect: Rect } | null = null
/** The display being recorded (null: an iPhone or iPad), where the pen draws. */
let recDisplay: number | null = null
/** The display the last recording was started on (its overlay, or the toolbar): its widget and
 *  result card show there, wherever the mouse went since. */
let homeDisplay: number | null = null
const displayOf = (id: number | null) => screen.getAllDisplays().find((d) => d.id === id) ?? activeDisplay()
/** The pen is on: the recorded display's overlay takes the mouse and strokes go into the recording. */
let drawing = false
/** Until when (ms since epoch) strokes drawn before the pen went off still fade out on screen. */
let inkUntil = 0
let quitting = false
let waiters: Array<(bundle: string | null) => void> = []
/** Seconds recorded as of `at` (ms since epoch); `at` is 0 while not running. */
let clock = { elapsed: 0, at: 0 }
export const statusListeners: Array<(s: Status) => void> = []

export const recordingStatus = () => status
export const isQuitting = () => quitting
export const setQuitting = (on: boolean) => (quitting = on)

/** Recording UI floats over everything, on every Space and over fullscreen apps, and stays out
 *  of screenshots. ScreenCaptureKit ignores sharingType on recent macOS, so the capture engine
 *  also excludes this app from its content filter. */
export const floating: BrowserWindowConstructorOptions = {
  type: 'panel',
  frame: false,
  resizable: false,
  minimizable: false,
  maximizable: false,
  fullscreenable: false,
  show: false,
}
/** A panel floats over fullscreen apps without Electron hiding the dock icon for it (updateDock owns that
 *  icon), and stays when the user hides other apps: the recording controls must not go with them.
 *  A release keeps it out of other apps' captures and screen shares too. A dev run lets them in, so a
 *  released Grip (another app to the dev run's Electron) or any recorder can film the picker at work. */
export function protect(win: BrowserWindow, level: number) {
  win.setContentProtection(app.isPackaged)
  win.setAlwaysOnTop(true, 'screen-saver', level)
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true })
  native.keepOnHide(win.getNativeWindowHandle())
}

/** Global shortcuts belong to the user's Mac: hidden runs (agents, tests) never take them. False when
 *  another app has it. */
function shortcut(accelerator: string, fn: () => void): boolean {
  if (hidden || globalShortcut.register(accelerator, fn)) return true
  console.warn(`Shortcut ${accelerator} is taken by another app`)
  return false
}

/** The record shortcut as registered; '' while paused, or when another app has it. */
let recordKeys = ''

/** Make `keys` (an accelerator from src/shared/shortcut.ts) the record shortcut, none (''), or pause it (null)
 *  while the user types a new one, with macOS's own shortcuts let through and caught before Chromium
 *  drops them, so pressing the current one or ⇧⌘5 records it instead of opening the picker or the
 *  screenshot toolbar. A macOS shortcut on the same keys would fire instead of Grip's: it is off while
 *  Grip has them. False when `keys` isn't one, or another app has it: the one before stays. */
function setRecordShortcut(keys: string | null): boolean {
  if (recordKeys) globalShortcut.unregister(recordKeys)
  recordKeys = ''
  borrowShortcuts([])
  if (!hidden) native.catchShortcutKeys(keys === null ? (press) => windowsOf('onboarding')[0]?.webContents.send('shell:typed', press) : null)
  if (keys === null) return true
  const before = settings().recordShortcut
  const shown = symbols(keys)
  if (shown && !hidden) borrowShortcuts(native.systemShortcuts(shown))
  if (keys && (!shown || !shortcut(keys, () => (status === 'idle' ? showPicker() : command('stop'))))) {
    borrowShortcuts([])
    if (keys !== before) setRecordShortcut(before)
    return false
  }
  if (!hidden) recordKeys = keys
  if (keys !== before) {
    setSettings({ recordShortcut: keys })
    setAppMenu() // its New Recording item shows the shortcut
  }
  return true
}

/** Turn off the macOS shortcuts `ids` (System Settings › Keyboard Shortcuts), and back on the ones
 *  Grip turned off before. Kept in settings, so a launch after a crash still gives them back. */
function borrowShortcuts(ids: number[]) {
  const was = settings().borrowedShortcuts
  for (const id of was) native.setSystemShortcut(id, true)
  for (const id of ids) native.setSystemShortcut(id, false)
  if (was.length || ids.length) setSettings({ borrowedShortcuts: ids })
}

/** A one-off message. Hidden runs log it instead of blocking on a modal. */
function alert(message: string, detail: string) {
  if (hidden) return console.error(`${message} ${detail}`)
  return dialog.showMessageBox({ type: 'warning', message, detail })
}

const toolbarBounds = () => (picking && toolbar && !toolbar.isDestroyed() ? toolbar.getBounds() : null)
const state = () => ({ status, mode, picking, counting, selection, area, drawing, inkDisplay: recDisplay, ...clock, update: toolbarUpdate(), toolbar: toolbarBounds() })
const broadcast = () => sendAll('shell:state', state())

// ---- Toolbar (controller) ----

function controller(): BrowserWindow {
  if (toolbar && !toolbar.isDestroyed()) return toolbar
  const win = openWindow('recorder', {
    ...floating,
    ...toolbarSpot(activeDisplay()),
    vibrancy: 'hud',
    visualEffectState: 'active',
    webPreferences: { backgroundThrottling: false },
  })
  protect(win, 2)
  native.disableWindowAnimation(win.getNativeWindowHandle()) // shows at once, with the frozen screen
  unpainted = []
  // Dragged by its handle (or any gap between buttons): that display keeps the spot, and the overlays keep
  // their cards clear of it. Saved once it settles: a drag moves it every frame.
  let settle: ReturnType<typeof setTimeout> | undefined
  win.on('move', () => {
    clearTimeout(settle)
    settle = setTimeout(() => {
      const b = toolbarBounds()
      if (!b || JSON.stringify(b) === JSON.stringify(spot)) return
      setSettings({ windows: { ...settings().windows, [`recorder@${screen.getDisplayMatching(b).id}`]: (spot = b) } })
      broadcast()
    }, 150)
  })
  win.on('close', (e) => {
    if (quitting) return
    e.preventDefault()
    closePicker()
  })
  win.webContents.on('render-process-gone', () => {
    if (quitting) return
    toolbar = null
    setImmediate(() => {
      win.destroy()
      controller() // keep a live controller for the recording in progress
    })
  })
  return (toolbar = win)
}

/** Open the picker on the display under the mouse, in the last mode unless told otherwise (area before
 *  the first pick: its card offers a screenshot and a recording both): the screen freezes, and in area
 *  mode the last area shows as an outline, a click away from recording (↩) or copying (⌘C) it again.
 *  Mode null is the toolbar alone, nothing frozen: whenever Grip is opened rather than asked to record.
 *  While recording, bring back the controls. */
export function showPicker(m: Mode | null = settings().mode ?? 'area') {
  if (status !== 'idle') return showWidget()
  const win = controller()
  win.setBounds(toolbarSpot(activeDisplay()))
  picking = true
  // Overlays bring the toolbar with them (openOverlays). Ones on screen already: it shows now, before
  // pick() gives the keyboard back to the area overlay.
  if (m === null || m === 'device' || windowsOf('area').some((w) => w.isVisible())) showToolbar()
  pick(m)
  updateHelpers()
}

/** The toolbar on screen once it has drawn itself with this pick's state, if the picker is still open
 *  then. `focus` false: out of the way while the screen freezes (openOverlays). */
function showToolbar(focus = true) {
  const win = controller()
  whenDrawn(() => picking && reveal(win, focus))
}

export function closePicker() {
  picking = false
  counting = false
  pick(null)
  toolbar?.hide()
  updateHelpers()
}

/** Stop or cancel asked for while the engine starts; sent once it records (setStatus). */
let held: Held = null

/** Send a command to the controller, which calls the capture engine. */
export function command(cmd: Command, opts?: unknown) {
  if ((cmd === 'stop' || cmd === 'cancel') && status === 'starting') return void (held = hold(held, cmd))
  if (cmd === 'restart' && status !== 'idle') {
    clock = { elapsed: 0, at: status === 'recording' ? Date.now() : 0 }
    broadcast()
  }
  const win = controller()
  whenPainted(() => win.webContents.send('shell:do', cmd, opts))
}

/** Load the controller ahead of first use (tray menu, shortcuts), and the overlays once it has drawn
 *  itself (shell:painted): loading beside it, they would hold back its first paint. */
export function warmUp() {
  controller()
}

/** Launch work the toolbar does not need, once it has drawn itself: Chromium loads its page only after
 *  the launch turn ends, and then it needs the main thread for its settings and devices. A toolbar that
 *  never draws holds `fn` back 2 s at most, so a build whose toolbar broke still gets its update. */
export function afterToolbar(fn: () => void) {
  let done = false
  const once = () => {
    if (done) return
    done = true
    fn()
  }
  whenPainted(once)
  setTimeout(once, 2000)
}

/** Ask, then delete the recording in progress. The shortcut held down or pressed again while the
 *  question is open asks once. */
let confirming = false
export async function cancelRecording() {
  if (status === 'idle' || confirming) return
  confirming = true
  const { response } = await dialog
    .showMessageBox({
      type: 'warning',
      message: 'Delete this recording?',
      detail: 'You will lose everything you recorded so far.',
      buttons: ['Keep Recording', 'Delete'],
      defaultId: 0,
      cancelId: 0,
    })
    .finally(() => (confirming = false))
  if (response === 1 && recordingStatus() !== 'idle') command('cancel') // it may have ended meanwhile
}

/** Stop the recording and wait until it is saved (quit prompt). Null when it did not finish in
 *  time, or when nothing is recording. */
export function stopAndWait(): Promise<string | null> {
  if (status === 'idle') return Promise.resolve(null)
  return new Promise((done) => {
    waiters.push(done)
    command('stop')
    setTimeout(() => done(null), 30_000)
  })
}

// ---- Overlays: one per display, for display, window, and area picking and the countdown ----
// They load ahead, hidden, so a pick shows them at once and only captures the stills and hands them
// over. Used ones go with their state (a drawn screenshot, a countdown), and fresh ones load for the next pick.

/** The overlays are in use: picking, or the backdrop of a recording. */
let overlaysOpen = false

function pick(m: Mode | null) {
  mode = m
  const overlays = m === 'display' || m === 'window' || m === 'area'
  if (overlays && m !== settings().mode) setSettings({ mode: m }) // the next picker opens in it
  // While recording: the backdrop around an area, the pen, and strokes still fading out.
  const backdrop = status !== 'idle' && (!!area || drawing || Date.now() < inkUntil)
  if (!overlays && !backdrop) {
    if (overlaysOpen) closeOverlays()
  } else if (!overlaysOpen) openOverlays()
  else if (m === 'area') {
    // Switched to area mode: the overlay under the mouse takes the keyboard (showOverlay does it for new ones).
    const here = windowsOf('area').find((w) => screen.getDisplayMatching(w.getBounds()).id === activeDisplay().id)
    if (here?.isVisible() && !passive.has(here)) reveal(here)
  }
  // The backdrop never takes a click, except the pen's display while it is on; nor does an overlay
  // waiting for its still.
  for (const w of windowsOf('area')) w.setIgnoreMouseEvents(passive.has(w) || (backdrop && !(drawing && screen.getDisplayMatching(w.getBounds()).id === recDisplay)))
  escape(overlays || drawing)
  broadcast()
  updateBubble()
}

/** The display arrangement the picker was laid out for. macOS reports metrics changes in bursts
 *  (another app's Dock icon, the menu bar); only a real change moves the toolbar or rebuilds the
 *  overlays, which would lose the pick in progress. */
const displays = () => arrangement(screen.getAllDisplays())
let covered = ''

/** Each display as it was when the overlays opened to pick (null while recording, or if the capture
 *  failed), for its overlay, which asks ahead (shell:still): the overlays show it frozen, and
 *  screenshots are cut from it. */
const stills = new Map<number, PromiseWithResolvers<Still | null>>()
const stillOf = (id: number) => stills.get(id) ?? stills.set(id, Promise.withResolvers()).get(id)!
/** Every display is frozen. The rest of ours (the camera bubble, speaker notes) shows after it: it takes
 *  the mouse, which would end a hover under it before the capture. */
let frozen: Promise<unknown> = Promise.resolve()
/** Overlays on screen while their display freezes: click-through and never key until their still is in
 *  (showOverlay), so a menu or a hover under them stays open for the capture. */
const passive = new Set<BrowserWindow>()
/** Overlays that have drawn their page: they can show before their still. */
const loaded = new WeakSet<BrowserWindow>()

function openOverlays() {
  overlaysOpen = true
  const idle = status === 'idle'
  if (windowsOf('area').some((w) => w.webContents.isCrashed())) for (const w of windowsOf('area')) w.destroy() // gone while waiting
  // Picking: the overlays and the toolbar show at once, out of the way, and only then every display
  // freezes: the capture leaves out only what of ours is on screen. Overlays still loading show with
  // their still (shell:ready), and so does the toolbar then: nothing of ours shows before the capture.
  const early = idle ? windowsOf('area').filter((w) => loaded.has(w)) : []
  for (const w of early) {
    passive.add(w)
    w.setIgnoreMouseEvents(true)
    reveal(w, false)
  }
  if (early.length && picking && !counting) showToolbar(false)
  const ours = hidden ? [] : early.map((w) => Number(w.getMediaSourceId().split(':')[1])) // "window:<CGWindowID>:0"
  frozen = Promise.all(
    screen.getAllDisplays().map(async (d) => {
      const { resolve } = stillOf(d.id) // this pick's: a capture done after it closed goes nowhere
      resolve(idle ? await capture.still(d.id, ours).catch(() => null) : null)
    }),
  )
  if (!windowsOf('area').length) loadOverlays()
  // Each takes over once it has painted its still (shell:ready); one that never does can't hold the picker back.
  for (const w of windowsOf('area')) setTimeout(() => showOverlay(w), 2000)
}

/** The overlays go with their stills and the area picked; fresh ones load for the next pick. */
function closeOverlays() {
  overlaysOpen = false
  selection = null
  passive.clear()
  for (const w of windowsOf('area')) w.destroy()
  stills.clear()
  loadOverlays()
}

/** One overlay per display, hidden until a pick. */
function loadOverlays() {
  for (const d of screen.getAllDisplays()) {
    const w = openWindow(`area?display=${d.id}`, {
      ...floating,
      ...d.bounds,
      transparent: true,
      hasShadow: false,
      roundedCorners: false,
      enableLargerThanScreen: true,
      webPreferences: { backgroundThrottling: false },
    })
    protect(w, 0)
    w.setBounds(d.bounds) // over the menu bar too
    native.disableWindowAnimation(w.getNativeWindowHandle()) // the picker shows at once, without a zoom
    w.once('ready-to-show', () => loaded.add(w))
  }
}

/** An overlay with its still in: it takes the mouse, and the one under the mouse the keyboard (↩ records,
 *  ⌘C copies, A arrow...). One that was still loading shows now, after the toolbar. A panel: it takes key
 *  focus without bringing Grip forward. */
function showOverlay(w: BrowserWindow) {
  if (w.isDestroyed()) return
  const early = passive.delete(w)
  if (early && status === 'idle') w.setIgnoreMouseEvents(false)
  if (!early && w.isVisible()) return
  if (picking && !counting && toolbar && !toolbar.isVisible()) showToolbar()
  reveal(w, screen.getDisplayMatching(w.getBounds()).id === activeDisplay().id)
}

/** Esc is a global shortcut while picking, counting down, or drawing, but not while one of our menus is
 *  open (shell:popup): then Esc closes the menu, and the next press the picker. As a shortcut it never
 *  reaches the menu, and macOS holds its presses until the menu closes; the first then unregisters Esc
 *  (closePicker), and the next one, for a shortcut Electron no longer has, aborts the app. */
let escWanted = false
let menus = 0
function escape(on: boolean) {
  escWanted = on
  if (!on || menus) return globalShortcut.unregister('Escape')
  if (globalShortcut.isRegistered('Escape')) return
  shortcut('Escape', () => {
    if (drawing) return setDrawing(false)
    if (counting) {
      counting = false
      sendAll('shell:escape')
      if (picking) showToolbar()
      return broadcast()
    }
    closePicker() // the toolbar too: Esc leaves the picker in one press
  })
}

// ---- Widget and camera bubble ----

function showWidget() {
  const open = windowsOf('widget')[0]
  if (open) return reveal(open, false)
  // In the toolbar's place, on its display, wherever the recorded display is: the controls stay where the user
  // last looked. A recording started without the toolbar has them at the bottom center of its display.
  const at = startedAt ? inPlaceOf(WIDGET, startedAt, screen.getDisplayMatching(startedAt).workArea) : place(WIDGET, displayOf(homeDisplay).workArea, 24)
  const w = openWindow('widget', { ...floating, ...at, vibrancy: 'hud', visualEffectState: 'active' })
  protect(w, 2)
  w.once('ready-to-show', () => reveal(w, false))
}

/** The display the camera bubble is on: the one being recorded, else the one the area is picked on,
 *  else the one under the mouse. */
const bubbleDisplay = () => displayOf(status !== 'idle' ? homeDisplay : picking && mode === 'area' && selection ? selection.display : null)

/** Where the bubble sits on display `d`: where it was last dropped there, else under the camera. */
function bubbleBounds(d: Display): Rectangle {
  const saved = settings().windows[`camera@${d.id}`]
  return saved && reachable(saved, [d.workArea]) ? saved : underCamera(BUBBLE, d)
}

let placed: Rectangle | null = null
/** The display the bubble was placed for: it moves only when that changes, and stays wherever it is dropped. */
let placedOn: number | null = null
function updateBubble() {
  const s = settings()
  const want = !!s.camera && s.showCamera && (picking || status !== 'idle')
  const open = windowsOf('camera')[0]
  if (!want) return open?.destroy()
  const d = bubbleDisplay()
  if (open) {
    if (d.id !== placedOn) open.setBounds((placed = bubbleBounds(d)))
    placedOn = d.id
    return
  }
  placedOn = d.id
  const w = openWindow('camera', { ...floating, ...(placed = bubbleBounds(d)), transparent: true, hasShadow: false, movable: true })
  protect(w, 1)
  w.once('ready-to-show', () => frozen.then(() => w.isDestroyed() || reveal(w, false)))
  // Dropped after a drag: it stays there, or settles under the camera when dropped near it, and that
  // display keeps the spot. Where the video puts the camera is an edit, not this.
  w.on('moved', () => {
    const r = w.getBounds()
    if (JSON.stringify(r) === JSON.stringify(placed)) return
    const on = screen.getDisplayMatching(r)
    const home = underCamera(BUBBLE, on)
    placed = Math.hypot(r.x - home.x, r.y - home.y) < SNAP ? home : r
    if (placed === home) w.setBounds(home, true)
    setSettings({ windows: { ...settings().windows, [`camera@${on.id}`]: placed } })
  })
  watchPointer(w)
}

/** Fades the bubble while the pointer is over its circle, so what is under it shows; it still drags.
 *  Main watches the pointer rather than the page: the drag region hands the pointer to the window server. */
function watchPointer(w: BrowserWindow) {
  let over = false
  const timer = setInterval(() => {
    if (w.isDestroyed()) return clearInterval(timer)
    const p = screen.getCursorScreenPoint()
    const b = w.getBounds()
    const now = Math.hypot(p.x - b.x - b.width / 2, p.y - b.y - b.height / 2) <= b.width / 2 - BUBBLE_PAD
    if (now !== over) w.webContents.send('shell:bubble-hover', (over = now))
  }, 33)
}

// ---- Drawing on screen ----

export const toggleDrawing = () => setDrawing(!drawing)

/** The pen, while recording: strokes on the recorded display go into the recording (recording:draw)
 *  and fade out on screen as they will in the video. */
function setDrawing(on: boolean) {
  if (on && (status !== 'recording' || recDisplay === null)) return
  if (on === drawing) return
  drawing = on
  if (!on) fadeInk()
  pick(mode)
}

/** The pen went off: its strokes still fade out on screen, then the overlays may go. */
function fadeInk() {
  const fade = (DRAW_HOLD + DRAW_FADE) * 1000
  inkUntil = Date.now() + fade
  setTimeout(() => status !== 'idle' && pick(mode), fade + 50)
}

// ---- Result card ----

/** The card after a recording (bundle=<path>) or a screenshot (shot=<path>), bottom right of the
 *  display (its id, else the active one): copy, share, or edit it. One at a time; a new recording closes it. */
function showResult(query: string, display: number | null = null) {
  for (const w of windowsOf('result')) w.destroy()
  const work = displayOf(display).workArea
  const w = openWindow(`result?${query}`, {
    ...floating,
    ...RESULT,
    x: work.x + work.width - RESULT.width - 16,
    y: work.y + work.height - RESULT.height - 16,
    vibrancy: 'hud',
    visualEffectState: 'active',
  })
  protect(w, 2)
  // It shows once it fits its content (shell:fit); a picture that never loads can't hold it back.
  setTimeout(() => w.isDestroyed() || w.isVisible() || reveal(w, false), 1500)
}

/** Screenshot files Grip wrote (its Screenshots folder and the Desktop), this session or listed in
 *  Recent Captures. The result card may copy, save, reveal, or drag these, and exports in Grip's
 *  temp folder. */
const shots = new Set<string>()
const ours = (path: unknown): path is string =>
  typeof path === 'string' && isAbsolute(path) && existsSync(path) && (shots.has(path) || resolve(path).startsWith(join(app.getPath('temp'), 'Grip ')))

/** A new screenshot file in `dir`, named like macOS names them. */
async function writeShot(dir: string, png: Uint8Array): Promise<string> {
  await mkdir(dir, { recursive: true })
  const file = join(dir, `${recordingName(new Date(), (n) => existsSync(join(dir, `${n}.png`)), 'Screenshot')}.png`)
  await writeFile(file, png)
  shots.add(file)
  return file
}

const copyImage = (png: Uint8Array) => clipboard.write([new ClipboardItem({ 'image/png': new Blob([png as Uint8Array<ArrayBuffer>]) })])

/** A finished screenshot onto the clipboard (its card saves it to the Desktop). Drawn on, the image as
 *  taken stays beside it in Unmarked, with the shapes: Edit opens them as the still's own, to move and bend. */
async function finishShot(png: Uint8Array, scale: number, marks?: { raw: Uint8Array; shapes: Shape[] }) {
  png = withScale(png, scale) // pastes and opens as big as it was on screen
  const file = await writeShot(shotsDir(), png)
  const raw = marks && join(shotsDir(), 'Unmarked', basename(file))
  if (raw) {
    await mkdir(dirname(raw), { recursive: true })
    await writeFile(raw, withScale(marks.raw, scale))
  }
  addCapture({ kind: 'shot', path: file, at: Date.now(), ...(raw && { marks: { raw, shapes: marks.shapes } }) })
  count('screenshot', { marks: marks?.shapes.length ?? 0 })
  if (!hidden) await copyImage(png) // a test run leaves the user's clipboard alone
  closePicker()
  showResult(`shot=${encodeURIComponent(file)}`)
}

/** A recent capture's card again (menu bar and gear menus), saying nothing was copied or saved yet,
 *  and staying until used or closed: the user asked for it. The picker's overlays float above
 *  everything: it closes first. */
export function reopenCapture(path: string) {
  const c = captures().find((c) => c.path === path)
  if (!c) return
  if (picking) closePicker()
  if (c.kind === 'recording') return showResult(`bundle=${encodeURIComponent(c.path)}&reopened`)
  shots.add(c.path)
  showResult(`shot=${encodeURIComponent(c.path)}${dirname(c.path) === shotsDir() ? '' : '&saved'}&reopened`)
}

/** Speaker notes: a prompter under the menu bar, near the camera, while picking and recording. */
function updateNotes() {
  const want = settings().speakerNotes && (picking || status !== 'idle')
  const open = windowsOf('notes')[0]
  if (!want) {
    if (open) globalShortcut.unregister(SHORTCUTS.prompter)
    return open?.destroy()
  }
  if (open) return
  const area = activeDisplay().workArea
  const w = openWindow('notes', {
    ...floating,
    ...NOTES,
    x: Math.round(area.x + (area.width - NOTES.width) / 2),
    y: area.y + 12,
    resizable: true,
    minWidth: 300,
    minHeight: 150,
    vibrancy: 'hud',
    visualEffectState: 'active',
  })
  protect(w, 1)
  w.once('ready-to-show', () => frozen.then(() => w.isDestroyed() || reveal(w, false)))
  // Start or stop the prompter from any app, the one being recorded included.
  shortcut(SHORTCUTS.prompter, () => w.isDestroyed() || w.webContents.send('notes:prompter'))
}

/** Windows that follow the picker and the recording: camera bubble and speaker notes. */
function updateHelpers() {
  updateBubble()
  updateNotes()
}

// ---- Status from the engine ----

function setStatus(next: Status) {
  if (next === status) return
  const now = Date.now()
  const sofar = clock.elapsed + (clock.at ? (now - clock.at) / 1000 : 0)
  const fresh = status === 'idle' || status === 'starting'
  clock = { elapsed: fresh ? 0 : sofar, at: next === 'recording' ? now : 0 }
  status = next
  const active = next !== 'idle'
  if (next !== 'recording' && drawing) {
    // Paused or ending: the engine takes no strokes now.
    drawing = false
    fadeInk()
  }
  if (active) {
    // Recording (or about to): clear the picker and the last result off the screen.
    counting = false
    pick(null)
    picking = false
    toolbar?.hide()
    for (const w of windowsOf('result')) w.destroy()
    if (settings().showWidget) showWidget()
  } else {
    for (const w of windowsOf('widget')) w.destroy()
    area = null
    recDisplay = null
    inkUntil = 0
    pick(null)
  }
  for (const k of [SHORTCUTS.pause, SHORTCUTS.cancel, SHORTCUTS.draw]) globalShortcut.unregister(k)
  if (active) {
    shortcut(SHORTCUTS.pause, () => command('toggle-pause'))
    shortcut(SHORTCUTS.cancel, cancelRecording)
    shortcut(SHORTCUTS.draw, toggleDrawing)
  }
  updateHelpers()
  broadcast()
  for (const f of statusListeners) f(next)
  const [send, still] = release(held, next)
  held = still
  if (send) command(send)
}

/** A system notification; clicking it runs `then`. Never in hidden runs (agents, tests). */
function notify(body: string, then?: () => void) {
  if (hidden || !Notification.isSupported()) return
  const n = new Notification({ title: 'Grip', body })
  if (then) n.on('click', then)
  n.show()
}

// ---- Projects ----

/** Editor routes as opened, for windows whose page has not loaded yet (their URL is still empty). */
const routes = new WeakMap<BrowserWindow, string>()
/** The editor window showing `path`, if one is open (its URL follows in-app renames). Either Unicode
 *  form of an accented name finds it: both name the same bundle on disk. */
export function editorFor(path: string): BrowserWindow | undefined {
  const want = path.normalize('NFC')
  return windowsOf('editor').find((w) => projectOf(w)?.normalize('NFC') === want)
}

/** The bundle an editor window shows. */
export function projectOf(w: BrowserWindow): string | undefined {
  const query = !w.webContents.isDestroyed() && (w.webContents.getURL() || routes.get(w) || '').split('#')[1]?.split('?')[1]
  return (query && new URLSearchParams(query).get('project')) || undefined
}

/** Open a bundle in the editor, or bring its editor forward. `recovered`: the editor says so.
 *  Like every window and dialog the user asks for, it closes the picker first, which floats above them.
 *  `focus: false` is for what nobody asked to see, such as an agent's frame: the frontmost app keeps the
 *  keyboard, and the picker stays. `at`: where a new window opens, in place of where editors last were. */
export function openProject(path: string, { recovered = false, focus = true, at }: { recovered?: boolean; focus?: boolean; at?: Rectangle } = {}): BrowserWindow | undefined {
  if (focus) closePicker()
  path = resolve(path).replace(/\/+$/, '')
  if (!path.endsWith('.grip') || !existsSync(path) || !statSync(path).isDirectory()) {
    alert(`“${basename(path)}” can’t be opened.`, 'It is not a Grip project, or it was moved or deleted.')
    return
  }
  const open = editorFor(path)
  if (open) return (reveal(open, focus), open)
  app.addRecentDocument(path)
  const route = `editor?project=${encodeURIComponent(path)}${recovered ? '&recovered' : ''}`
  const win = openWindow(route, { show: focus })
  if (at) win.setBounds(at)
  if (!focus) reveal(win, false)
  routes.set(win, `#/${route}`)
  closeGracefully(win)
  count('project_opened', { recovered })
  return win
}

/** Open what the user hands us (Finder, dock, menu bar icon, window drops, File menu): bundles open
 *  in the editor, .mp4/.mov videos and .png screenshots import as new projects first. Throws the first failure. */
export async function openFiles(paths: string[]): Promise<void> {
  let failure: unknown
  for (const p of paths) {
    try {
      openProject(/\.grip\/?$/i.test(p) ? p : STILL_FILE.test(p) ? await importImage(p, projectsDir(), settings().preset) : await importVideo(p))
    } catch (e) {
      failure ??= e
    }
  }
  if (failure) throw new Error(plainError(failure).message)
}

/** openFiles for callers with no window to report to: failures become an alert. */
export function openFilesOrAlert(paths: string[]) {
  openFiles(paths).catch((e: Error) => void alert('Grip couldn’t open that.', e.message))
}

/** A dialog the user asked for, in front: the picker, which floats above it, goes, and Grip comes
 *  forward with its dock icon and menu bar, which stay until `show` opened what the user picked. */
function inDialog(show: () => Promise<unknown>) {
  closePicker()
  return withDock(() => {
    if (!hidden) app.focus({ steal: true })
    return show()
  })
}

export const openProjectDialog = () =>
  inDialog(async () => {
    const r = await dialog.showOpenDialog({
      title: 'Open Project',
      // openDirectory too: where the .grip package type is not registered (dev), a bundle is a folder.
      properties: ['openFile', 'openDirectory'],
      filters: [{ name: 'Grip Project', extensions: ['grip'] }],
    })
    for (const p of r.filePaths) openProject(p)
  })

export const importDialog = () =>
  inDialog(async () => {
    const r = await dialog.showOpenDialog({
      title: 'Import Video',
      message: 'Each video becomes a new project.',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Videos', extensions: ['mp4', 'mov'] }],
    })
    await openFiles(r.filePaths).catch(async (e: Error) => void (await alert('Grip couldn’t open that.', e.message)))
  })

// An editor saves and refreshes its thumbnail before it goes (closing.ts): "editor:close" to the
// page, "editor:closed"(error) back.
const editors = editorCloser<BrowserWindow>({
  ask: (win) => win.webContents.send('editor:close'),
  prompt: unsaved,
  close: (win) => win.close(),
  gone: (win) => win.isDestroyed() || win.webContents.isCrashed(),
  quitting: () => quitting,
  quit: () => app.quit(),
  stay: () => (quitting = false),
})
function closeGracefully(win: BrowserWindow) {
  win.on('close', (e) => {
    if (!win.webContents.isCrashed() && !editors.closing(win)) e.preventDefault()
  })
  // A page that is gone has nothing left to save: a close or quit waiting for it goes ahead.
  win.webContents.on('render-process-gone', () => editors.answered(win, ''))
}
/** Quitting: whether every open editor is saved (or discarded) and may close. The rest are asked to
 *  save now; the quit resumes when they are done. */
export const editorsDone = () => windowsOf('editor').filter((w) => !w.webContents.isCrashed() && !editors.closing(w)).length === 0

/** An editor's save failed: Save Again, Discard Edits, or Cancel. Hidden runs (agents, tests) never
 *  block on a modal: they keep the window, and its edits. */
async function unsaved(win: BrowserWindow, error: string): Promise<Choice> {
  if (hidden) {
    console.error(`[editor] kept open, its edits are not saved: ${error}`)
    return 'cancel'
  }
  const { response } = await dialog.showMessageBox(win, {
    type: 'warning',
    message: 'Grip couldn’t save your edits.', // a sheet on the project's own window: its title bar has the name
    detail: error,
    buttons: ['Save Again', 'Cancel', 'Discard Edits'],
    defaultId: 0,
    cancelId: 1,
  })
  return (['save', 'cancel', 'discard'] as const)[response]
}

/** Open at login: Grip's login item (System Settings, Login Items), so it waits in the menu bar and opens
 *  at once. Onboarding turns it on unless its switch is off. Dev and hidden runs never add one: the bare
 *  dev Electron would open at login instead. */
const loginItems = () => app.isPackaged && !hidden
const loginItem = () => loginItems() && app.getLoginItemSettings().openAtLogin
function setLoginItem(on: boolean) {
  if (!loginItems()) return false
  app.setLoginItemSettings({ openAtLogin: on })
  // Turned off for Grip in System Settings: only the user can allow it again, there.
  if (on && app.getLoginItemSettings().status === 'requires-approval') void shell.openExternal('x-apple.systempreferences:com.apple.LoginItems-Settings.extension')
  const now = loginItem()
  loginSet(now) // Grip's own change: no `where: 'system'` count (electron/usage.ts)
  return now
}

export function openOnboarding(query = '') {
  closePicker()
  const open = windowsOf('onboarding')[0]
  if (open) open.destroy()
  const win = openWindow(`onboarding${query ? `?${query}` : ''}`, {
    width: 640,
    height: 600,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#111110', // var(--surface-frame): no flash of another gray while the page loads
  })
  // Continue destroys it, which fires no close; a quit is no leave (electron/usage.ts).
  if (new URLSearchParams(query).get('page') !== 'settings') win.on('close', () => !quitting && setupLeft())
}

// ---- IPC ----

type PopupItem = { id?: string; label?: string; checked?: boolean; enabled?: boolean; separator?: boolean; header?: boolean; accelerator?: string; icon?: Uint8Array; submenu?: PopupItem[] }

export function registerRecorder() {
  ipcMain.handle('shell:state', state)
  ipcMain.handle('shell:pick', (_e, m: Mode | null) => pick(['display', 'window', 'area', 'device'].includes(m as string) ? m : null))
  ipcMain.handle('shell:close-picker', () => closePicker())
  ipcMain.handle('shell:still', (_e, id: unknown) => stillOf(Number(id)).promise)
  ipcMain.handle('shell:wallpaper', (_e, id: unknown) => (status === 'idle' ? capture.wallpaper(Number(id)).catch(() => null) : null))
  ipcMain.handle('shell:ready', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender)
    if (w && windowsOf('area').includes(w)) showOverlay(w)
  })
  ipcMain.handle('shell:painted', (e) => {
    if (e.sender !== toolbar?.webContents || !unpainted) return
    const waiting = unpainted
    unpainted = null
    for (const fn of waiting) fn()
    if (!windowsOf('area').length) loadOverlays()
  })
  ipcMain.handle('shell:drawn', (e, n: number) => {
    if (e.sender !== toolbar?.webContents) return
    for (const [k, fn] of drawWaiters) if (k <= n) fn()
  })
  ipcMain.handle('shell:focus', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender)
    if (w?.isVisible() && !w.isFocused() && picking && !counting && windowsOf('area').includes(w)) reveal(w)
  })
  // Chromium changes the cursor only in the key window: the toolbar's buttons showed the arrow while an overlay
  // had the keyboard. The toolbar borrows it while the pointer is on it, and gives it back once the pointer is
  // off it and no menu of ours is open. Polled: over the handle and the gaps (drag regions) the page never
  // hears the pointer leave. Not while a field has the keys: the borrow blurs it, which commits a half-typed size.
  let lender: BrowserWindow | null = null
  ipcMain.handle('shell:hover', async (e) => {
    const t = toolbar
    const k = BrowserWindow.getFocusedWindow()
    if (lender || !t || e.sender !== t.webContents || !picking || counting || !k || !windowsOf('area').includes(k)) return
    if (await k.webContents.executeJavaScript(`!!document.activeElement?.matches('input, textarea')`)) return
    if (lender || !k.isFocused()) return
    lender = k
    reveal(t)
    const poll = setInterval(() => {
      const p = screen.getCursorScreenPoint()
      const b = t.isDestroyed() ? null : t.getBounds()
      if (b && picking && t.isVisible() && (menus || (p.x >= b.x && p.x < b.x + b.width && p.y >= b.y && p.y < b.y + b.height))) return
      clearInterval(poll)
      if (b && picking && !counting && !k.isDestroyed() && k.isVisible() && t.isFocused()) reveal(k)
      lender = null
    }, 100)
  })
  ipcMain.handle('shell:handle', (e, r: unknown) => {
    const t = toolbar
    if (!t || t.isDestroyed() || e.sender !== t.webContents) return
    const ok = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
    const rect = r && typeof r === 'object' && ['x', 'y', 'w', 'h'].every((k) => ok((r as Record<string, unknown>)[k])) ? (r as Rect) : null
    native.dragBy(t.getNativeWindowHandle(), rect)
  })
  ipcMain.handle('shell:select', (_e, a: Settings['area']) => {
    selection = a ?? null
    if (selection) setSettings({ area: selection })
    broadcast()
    updateBubble()
  })
  ipcMain.handle('shell:warn', (_e, message: string) => notify(String(message)))
  ipcMain.handle('shell:relaunch', () => {
    app.relaunch()
    app.quit()
  })
  ipcMain.handle('shell:command', (_e, cmd: Command) => {
    if (['stop', 'pause', 'resume', 'toggle-pause', 'cancel', 'restart'].includes(cmd)) return command(cmd)
  })
  ipcMain.handle('shell:login-item', (_e, on: unknown) => {
    if (typeof on !== 'boolean') return loginItem()
    // Settings' switch: whether people turn it off later, and whether macOS let it turn on. System Settings counts too.
    const now = setLoginItem(on)
    count('login_item', { on, applied: now === on, where: 'settings' })
    return now
  })
  ipcMain.handle('shell:finish-onboarding', (_e, atLogin: unknown, stage: unknown) => {
    if (typeof atLogin === 'boolean') setLoginItem(atLogin)
    setSettings({ onboarded: true })
    count('onboarded', { at_login: atLogin === true, explained: explained(stage) })
    for (const w of windowsOf('onboarding')) w.destroy()
    showPicker() // in area for a new user: Continue asked for it, and the toolbar alone leaves them guessing what comes next
  })
  ipcMain.handle('shell:countdown', (_e, on: boolean) => {
    counting = !!on
    escape(counting || overlaysOpen)
    if (counting) toolbar?.hide()
    broadcast()
  })
  ipcMain.handle('shell:start', (e, opts: Partial<StartOptions>) => {
    const t = opts?.target
    const from = BrowserWindow.fromWebContents(e.sender)
    const here = from ? screen.getDisplayMatching(from.getBounds()).id : activeDisplay().id
    area = t?.kind === 'area' ? { display: t.displayId, rect: t.rect } : null
    // A window records on the display it was picked on, not the one the mouse went to during the countdown.
    recDisplay = t?.kind === 'area' || t?.kind === 'display' ? t.displayId : t?.kind === 'window' ? here : null
    homeDisplay = recDisplay ?? here
    startedAt = toolbarBounds()
    broadcast()
    return command('start', opts)
  })
  ipcMain.handle('shell:draw', (_e, on?: unknown) => setDrawing(typeof on === 'boolean' ? on : !drawing))
  ipcMain.handle('shell:shot', (_e, png: unknown, scale: unknown, marks: unknown) => {
    const image = (b: unknown): b is Uint8Array => b instanceof Uint8Array && b.byteLength < 512 << 20 && !!pngInfo(b)
    if (!image(png)) throw new Error('The screenshot is empty.')
    const m = marks as { raw?: unknown; shapes?: unknown } | undefined
    const valid = !!m && image(m.raw) && Array.isArray(m.shapes) && m.shapes.length > 0 && m.shapes.every(isShape)
    return finishShot(png, Math.min(Math.max(Number(scale) || 1, 1), 4), valid ? (m as { raw: Uint8Array; shapes: Shape[] }) : undefined)
  })
  ipcMain.handle('shell:fit', (e, height: unknown) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    const h = Math.round(Number(height))
    if (!win || !(h >= 40 && h <= 800)) return
    const b = win.getBounds()
    win.setBounds({ ...b, y: b.y + b.height - h, height: h })
    if (!win.isVisible()) reveal(win, false)
  })
  // The result card: only files Grip made (ours), never any path a page asks for.
  ipcMain.handle('shell:drag', (e, path: unknown, icon: unknown) => {
    // Synchronous: the drag must start while the mouse is still down.
    const image = typeof icon === 'string' && icon.startsWith('data:image/png') ? nativeImage.createFromDataURL(icon) : null
    if (ours(path) && image && !image.isEmpty()) e.sender.startDrag({ file: path, icon: image })
  })
  ipcMain.handle('shell:reveal', (_e, path: unknown) => ours(path) && shell.showItemInFolder(path))
  ipcMain.handle('shell:shot-copy', async (_e, path: unknown) => {
    if (ours(path) && shots.has(path)) await copyImage(await readFile(path))
  })
  ipcMain.handle('shell:shot-save', async (_e, path: unknown) => {
    if (!ours(path) || !shots.has(path)) return null
    const file = await writeShot(app.getPath('desktop'), await readFile(path))
    moveCapture(path, file) // Recent Captures follows it to the Desktop; Grip's copy goes
    return file
  })
  // Quick Look's, since app.getFileIcon looks icons up by file type: every .app gets the blank app icon.
  let finderIcon: Promise<string> | undefined
  ipcMain.handle('shell:finder-icon', () => (finderIcon ??= nativeImage.createThumbnailFromPath('/System/Library/CoreServices/Finder.app', { width: 32, height: 32 }).then((i) => i.toDataURL(), () => '')))
  ipcMain.handle('shell:shot-edit', async (_e, path: unknown) => {
    if (!ours(path) || !shots.has(path)) return
    const c = captures().find((c) => c.path === path)
    if (c?.project && existsSync(c.project)) return void openProject(c.project)
    // Drawn on: the image as taken, and its shapes on it as the still's own, to move, bend, and remove.
    const marks = c?.marks && existsSync(c.marks.raw) ? c.marks : undefined
    const bundle = await importImage(marks?.raw ?? path, projectsDir(), settings().preset, marks?.shapes)
    linkProject(path, bundle)
    openProject(bundle)
  })
  // A still's styled image, rendered by its editor: checked, and marked with the screenshot's density.
  const styled = (png: unknown, scale: unknown) => {
    if (!(png instanceof Uint8Array) || png.byteLength > 512 << 20 || !pngInfo(png)) throw new Error('The image is not a PNG under 512 MB.')
    return withScale(png, Math.min(Math.max(Number(scale) || 1, 1), 4))
  }
  ipcMain.handle('shell:image-copy', (_e, png: unknown, scale: unknown) => copyImage(styled(png, scale)))
  ipcMain.handle('shell:image-save', async (_e, png: unknown, scale: unknown, name: unknown) => {
    const dir = app.getPath('desktop')
    const file = join(dir, uniqueName((typeof name === 'string' && safeFileName(name)) || 'Screenshot', 'png', (n) => existsSync(join(dir, n))))
    await writeFile(file, styled(png, scale), { flag: 'wx' })
    return file
  })
  const items = (rows: Row[]): PopupItem[] => rows.map((r) => (r.header ? { header: true, label: r.label } : { id: r.path, label: r.label, icon: r.icon?.toPNG({ scaleFactor: 2 }) }))
  ipcMain.handle('shell:captures', async () => items(await captureRows()))
  ipcMain.handle('shell:projects', async () => items(await projectRows(await recentProjects())))
  ipcMain.handle('shell:reopen', (_e, path: unknown) => typeof path === 'string' && reopenCapture(path))
  ipcMain.handle('shell:fail', async (_e, error: unknown, title?: unknown) => {
    const plain = plainError(error)
    counting = false
    if (status === 'idle') area = null // it never started
    sendAll('shell:escape') // reset countdowns
    if (plain.permission) return openOnboarding(`page=permissions&need=${plain.permission satisfies Permission}`)
    if (picking) showPicker(mode)
    broadcast()
    await alert(typeof title === 'string' ? title : 'Grip couldn’t record.', plain.message)
  })
  ipcMain.handle('shell:shortcut', (e, keys: unknown) => {
    if (keys !== null) return typeof keys === 'string' && setRecordShortcut(keys) && (settings().borrowedShortcuts.length ? 'macos' : true)
    setRecordShortcut(null)
    // Settings closed while the user was typing one: the current one comes back.
    e.sender.once('destroyed', () => recordKeys || setRecordShortcut(settings().recordShortcut))
    return true
  })
  ipcMain.handle('shell:display', (_e, id: number) => {
    const d = screen.getAllDisplays().find((d) => d.id === Number(id)) ?? screen.getPrimaryDisplay()
    // `self`: names our own windows carry in the engine's window list (dev runs as "Electron").
    return { id: d.id, label: d.label, bounds: d.bounds, workArea: d.workArea, scaleFactor: d.scaleFactor, self: [app.getName(), basename(process.execPath)] }
  })
  ipcMain.handle('shell:popup', (e, items: PopupItem[], x: number, y: number) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (!win) return null
    return new Promise<string | null>((done) => {
      let picked: string | null = null
      const build = (list: PopupItem[]): MenuItemConstructorOptions[] =>
        list.map((i) =>
          i.separator
            ? { type: 'separator' }
            : i.header
            ? { type: 'header', label: i.label }
            : {
                label: i.label,
                type: i.checked === undefined ? 'normal' : 'checkbox',
                checked: i.checked,
                enabled: i.enabled ?? true,
                accelerator: i.accelerator,
                registerAccelerator: false,
                icon: i.icon instanceof Uint8Array ? nativeImage.createFromBuffer(Buffer.from(i.icon), { scaleFactor: 2 }) : undefined,
                submenu: i.submenu && build(i.submenu),
                click: () => (picked = i.id ?? null),
              },
        )
      menus++
      escape(escWanted)
      // The click lands after the menu reports closed: settle on the next turn.
      const closed = () => {
        menus--
        escape(escWanted)
        setTimeout(() => done(picked), 0)
      }
      Menu.buildFromTemplate(build(items)).popup({ window: win, x: Math.round(x), y: Math.round(y), callback: closed })
    })
  })
  ipcMain.handle('shell:open-settings', () => openOnboarding('page=settings'))
  ipcMain.handle('shell:open-project', async (_e, path?: string) => void (await (typeof path === 'string' ? openProject(path) : openProjectDialog())))
  ipcMain.handle('shell:open-files', (_e, paths: unknown) => openFiles(Array.isArray(paths) ? paths.filter((p) => typeof p === 'string' && isAbsolute(p)) : []))
  ipcMain.handle('editor:closed', (e, error: unknown) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    if (win) editors.answered(win, typeof error === 'string' ? error : '')
  })

  settingsListeners.push(updateHelpers)
  updateListeners.push(broadcast)
  recordingEvents.on('state', setStatus)
  recordingEvents.on('finished', (bundle: string, end?: { reason?: string; message?: string }) => {
    for (const done of waiters.splice(0)) done(bundle)
    addCapture({ kind: 'recording', path: bundle, at: Date.now() })
    if (quitting) return
    showResult(`bundle=${encodeURIComponent(bundle)}`, homeDisplay)
    // It stopped on its own (disk full, display unplugged, a write failed): say why.
    if (end?.reason && end.reason !== 'user') void alert('Grip had to stop recording.', end.message ?? 'Your recording is safe up to that point.')
  })
  // Recordings cut off by a crash or power loss, made whole at launch (capture repairs its own
  // files, projects rebuilds the rest): each opens in the editor, which says it was recovered.
  recordingEvents.on('recovered', (bundle: string) => openProject(bundle, { recovered: true }))
  recoveredAtLaunch.then((list) => list.forEach((r) => openProject(r.path, { recovered: true })))
  setRecordShortcut(settings().recordShortcut)
  app.on('will-quit', () => borrowShortcuts([])) // quitting Grip gives macOS its shortcut back
  covered = displays()
  for (const e of ['display-added', 'display-removed', 'display-metrics-changed'] as const) {
    screen.on(e as 'display-added', () => {
      if (displays() === covered) return
      covered = displays()
      if (picking && toolbar) toolbar.setBounds(toolbarSpot(activeDisplay()))
      if (!counting) {
        const was = overlaysOpen
        closeOverlays() // fresh ones for the new arrangement
        if (was) pick(mode) // the picker, or the backdrop of the area being recorded
      }
    })
  }
}
