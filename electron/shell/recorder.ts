// The capture flow around the engine: toolbar, picking overlays (area first: record it or take a
// screenshot of it), countdown, recording widget, drawing on screen, camera bubble, speaker notes,
// global shortcuts, and the result card once a recording or screenshot is done.
//
// One state drives it all: the phase reducer (./phase.ts). Every input (IPC, shortcuts, the menu bar,
// URLs, the engine's events, the lock screen, a quit) is an event to `dispatch`; `apply` derives the
// windows, shortcuts, and Esc from the state, and the effects call the capture engine (electron/recording.ts
// `engine`) from here, with no renderer in between. Each transition logs one "[shell] a -> b on event" line.
// The toolbar lives from first use until quit, hidden when not picking.
//
// IPC (all windows of this flow):
//   shell:state -> { phase, status, mode, picking, counting, selection, area, present, shared, drawing, inkDisplay, elapsed, at, update, toolbar },
//                                 pushed as "shell:state" on change (phase: the reducer's PhaseView; status: the engine's
//                                 state; update: a downloaded version waiting for a restart, or '' also while put off;
//                                 drawing: the pen is on, on display inkDisplay; toolbar: its global bounds while the picker
//                                 is open, also while a drag or a countdown hides it)
//   shell:command(cmd)            widget: stop, pause, resume, toggle-pause, cancel, restart
//   shell:hide-widget             widget: hide the recording controls for this take (the menu bar and the record
//                                 shortcut bring them back)
//   shell:dragging(on)            overlay: a frame drag moves the pointer (the toolbar hides meanwhile)
//   shell:typing(on)              overlay: a field has the keyboard, so Esc is the page's
//   shell:end-drag                main -> overlays: Esc ended the drag in flight
//   shell:escape                  main -> all: countdowns stop and overlays let go of their target
//   shell:warn(message)           a message for the user (a drop that failed), shown as a notification
//   shell:pick(mode | null)       enter or leave a picking mode (opens overlays per display)
//   shell:present                 toolbar: present on the display under the mouse, frozen (state `present`: its
//                                 display; state `shared`: another app watches the screen, so Present says so)
//   shell:through(on, bar)        presenting overlay: the live screen under it takes the mouse and the keys;
//                                 `bar`: the pointer is on its bar, which takes the mouse meanwhile
//   shell:freeze -> Still | null  presenting overlay: its display as it is now, without the overlay
//   shell:still(displayId) -> Still | null   overlay: its display frozen as it was when the picker opened (raw
//                                 RGBA); a loaded overlay asks ahead and gets it when a pick opens
//   shell:wallpaper(displayId) -> Still | null   area overlay: its display's desktop picture alone (raw RGBA),
//                                 to show past the screen's edges; null while recording, or if it fails
//   shell:ready                   overlay: painted its still: it takes the mouse and keys (shown before that, out
//                                 of the way, unless it was still loading: then it shows now)
//   shell:painted                 toolbar: drawn with its settings and devices; it may show now
//   shell:draw(n) -> shell:drawn(n)   main -> toolbar: answered after the frame that draws everything sent before
//                                 it, so a hidden toolbar shows with this pick's state
//   shell:focus                   overlay: the pointer is on it, picking a display or window: it takes the keyboard
//   shell:hover                   toolbar: the pointer is on it: it borrows the keyboard from the overlay that has it
//   shell:handle(rect | null)     toolbar: where its drag handle is ({ x, y, w, h } in the page): a press there drags it
//   shell:words(width, shared)    toolbar: the width its words need in this language, beside a shared screen or not
//   shell:select(area | null)     overlay: the area picked so far ({ display, rect, aspect }), also kept as the last area
//   shell:close-picker            hide toolbar, overlays, and the idle camera bubble
//   shell:countdown(on, from?)    a countdown runs on an overlay, or on the toolbar (from 'toolbar'); Esc cancels it
//   shell:start(request)          overlay or toolbar: start recording this target, once the countdown is over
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
//   shell:recent -> [{ id, label, icon, card } | { header, label }]   the gear's Recent submenu under date headers
//                                 (id: the path; card: reopen it with shell:reopen, else shell:open-project; icon: PNG at 2x)
//   shell:reopen(path)            a recent capture's result card again (the picker closes first)
//   shell:fail(error, title?)     a recording (or screenshot) call failed: plain-language message or permission fix
//   shell:shortcut(keys | null) -> ok   Settings: the record shortcut becomes `keys` (an accelerator), false if
//                                 macOS won't give it to Grip, 'macos' if it took the keys from a macOS
//                                 shortcut until quit; null pauses it while the user types a new one, and
//                                 pushes each press with ⌘ or ⌃ (or an F key) as "shell:typed" (press), until
//                                 keys come or the window blurs, closes, or crashes (false if it is not in front)
//   shell:display(id)             display geometry for an overlay
//   shell:latin -> bool           (ask) the keyboard layout in use types Latin letters (src/lib/letter.ts)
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
// editor:closed(error), '' once saved; editor:edited when it changed after that.
import { app, BrowserWindow, clipboard, ClipboardItem, dialog, globalShortcut, ipcMain, Menu, nativeImage, Notification, powerMonitor, screen, shell, type BrowserWindowConstructorOptions, type Display, type MenuItemConstructorOptions, type Rectangle } from 'electron'
import { existsSync, statSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { addRecent, canonical, importImage, importVideo, liveRecording, projectsDir, recoveredAtLaunch } from '../projects.ts'
import { CANCELLED, capture, engine, recordingEvents, recordingName, type StartRequest } from '../recording.ts'
import { native } from '../native.ts'
import { activeDisplay, hidden, hiddenAnswer, menuAt, openWindow, prompt, protect, reveal, sendAll, windowsOf, withDock } from '../windows.ts'
export { protect }
import { arrangement, inPlaceOf, onePer, place, reachable, spotOn, underCamera } from './bounds.ts'
import { pngInfo, withScale } from './png.ts'
import { plainError } from './errors.ts'
import { editorCloser, type Choice } from './closing.ts'
import { due, escWanted, helpersShown, initial, inTake, modeOf, overlaysFor, pickerOpen, reduce, takeKeys, takeOf, toolbarShown, view, widgetShown, type Call, type Command, type Effect, type Event as PhaseEvent, type Phase, type PhaseView, type State, type Take } from './phase.ts'
import { begin, cancelQuit, quitSettled } from '../work.ts'
import { claimRecordShortcut, setSettings, settings, settingsListeners, workingShortcut, type Settings } from './settings.ts'
import { log } from '../log.ts'
import { addCapture, captures, linkProject, moveCapture, recentRows, shotsDir } from './captures.ts'
import { restartingWhileAway, toolbarUpdate, updateListeners } from './update.ts'
import { count, explained, loginSet, setupLeft, shortcutKind } from '../usage.ts'
import { localized } from '../../src/shared/messages.ts'
import { notation } from '../../src/shared/shortcut.ts'
import { STILL_FILE, type Shape } from '../../src/shared/project.ts'
import { isShape } from '../../src/shared/migrate.ts'
import { t } from '../../src/shared/i18n.ts'
import { safeFileName, uniqueName } from '../../src/engine/export/options.ts'
import type { Mode } from './url.ts'
import type { RecState, Rect, Still } from '../../native/index.d.ts'

/** Shortcuts while recording, and the prompter's. The record shortcut is the user's: settings.recordShortcut. */
export const SHORTCUTS = { pause: 'Alt+Shift+Command+P', cancel: 'Alt+Shift+Command+Backspace', prompter: 'Alt+Command+.', draw: 'Alt+Shift+Command+D' }
const TOOLBAR = { width: 518, height: 64 }
const SHARED = 104 // wider by this while the screen is shared: Present says so in words (Recorder.svelte .present.shared)
/** What the toolbar's words need, as its page measured them (shell:words): the two widths above fit English, and
 *  a longer language widens the bar. */
const words = { apart: 0, shared: 0 }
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
const toolbarSize = () => ({ ...TOOLBAR, width: Math.max(TOOLBAR.width + (watched ? SHARED : 0), words[watched ? 'shared' : 'apart']) })
const toolbarSpot = (d: Display) => (spot = spotOn(toolbarSize(), d, settings().windows[`recorder@${d.id}`], 20))
/** The toolbar moved in the last 150 ms: a drag of its own under way (dragBy sets its origin each frame), or
 *  a move of ours settling. */
let settling: ReturnType<typeof setTimeout> | undefined
/** The toolbar follows the pointer across displays while it shows: on the display the pointer is on, where
 *  the user left it there (bottom center before that). Not while it counts down, drags, or has a menu open,
 *  which would stay behind. True when it moved. A toolbar that stayed where the picker opened left the user
 *  hunting for it on a second screen. */
function follow(): boolean {
  const t = toolbar
  if (!t || t.isDestroyed() || !bar(st) || st.phase.kind === 'counting' || settling || menus.size) return false
  const d = activeDisplay()
  if (screen.getDisplayMatching(t.getBounds()).id === d.id) return false
  t.setBounds(toolbarSpot(d))
  return true
}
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
/** The flow's one state (./phase.ts): only `dispatch` changes it. */
let st: State = initial
/** The area picked so far, on one display: the overlays draw it and the camera bubble sits in it. Each
 *  pick opens with none: windows move between recordings, so the last area (settings.area) only shows
 *  as an outline a click picks again. */
let selection: Settings['area'] = null
/** The last take, for its result card once it is saved: its display, wherever the mouse went since. */
let lastTake: Take | null = null
const displayOf = (id: number | null) => screen.getAllDisplays().find((d) => d.id === id) ?? activeDisplay()
/** Seconds recorded as of `at` (ms since epoch); `at` is 0 while not running. */
let clock = { elapsed: 0, at: 0 }
/** The take's end came from the engine (saved, cancelled, or nothing recorded): an idle engine has no
 *  project.json left to write. */
let ended = false
/** Called on every change of the state: the menu bar icon. */
export const statusListeners: Array<() => void> = []

/** The phase as the renderers see it, and whether a take is on its way (the menu bar, the Dock). */
export const phaseOf = (): PhaseView => view(st)
export const taking = () => inTake(st.phase)
/** The user hid the recording controls of this take. */
export const controlsHidden = () => inTake(st.phase) && !widgetShown(st)
export const isQuitting = () => st.quitting
/** A quit is decided (true), or an editor kept it from happening (false). */
export const setQuitting = (on: boolean) => dispatch({ type: 'quit', on })

/** The toolbar is on screen, and nothing hides it. */
const bar = (s: State) => toolbarShown(s.phase) && !s.locked
const label = (s: State) => {
  const v = view(s)
  const p = s.phase
  return [v.kind, p.kind === 'picking' && p.mode, p.kind === 'presenting' && p.through && 'through', v.drag && 'dragging', v.paused && 'paused', p.kind === 'recording' && p.drawing && 'drawing', v.slow && 'slow'].filter(Boolean).join(' ')
}
function named(e: PhaseEvent): string {
  if (e.type === 'engine') return `engine ${e.state}${e.state === 'idle' && e.saving ? ' (saving)' : ''}`
  if (e.type === 'command') return e.cmd
  if (e.type === 'countdown') return `countdown ${e.on ? 'on' : 'off'} (${e.from})`
  if (e.type === 'open' || e.type === 'record' || e.type === 'pick') return `${e.type} ${e.mode ?? 'toolbar'}`
  if (e.type === 'drag' || e.type === 'lock' || e.type === 'quit' || e.type === 'through') return `${e.type} ${e.on ? 'on' : 'off'}`
  if (e.type === 'controls') return `controls ${e.shown === false ? 'hidden' : 'shown'}`
  if (e.type === 'fail') return `fail: ${e.title} ${e.message}`
  return e.type
}
/** Events the user (or a page) asked for: one that changes nothing says so in the log. */
const ASKED = new Set<PhaseEvent['type']>(['open', 'record', 'pick', 'present', 'escape', 'countdown', 'start', 'command', 'draw'])

let deadline: ReturnType<typeof setTimeout> | undefined
/** The one way the state changes: reduce, log the transition, derive the world from it, then run the effects. */
function dispatch(e: PhaseEvent) {
  const prev = st
  const { state, effects } = reduce(prev, e, Date.now())
  st = state
  if (label(prev) !== label(st) || widgetShown(prev) !== widgetShown(st) || prev.locked !== st.locked)
    log(`[shell] ${label(prev)} -> ${label(st)} on ${named(e)} (engine ${st.engine}, toolbar ${bar(st) ? 'shown' : 'hidden'}${inTake(st.phase) ? `, controls ${widgetShown(st) && !st.locked ? 'shown' : 'hidden'}` : ''}${st.locked ? ', locked' : ''})`)
  else if (state === prev && !effects.length && ASKED.has(e.type)) log(`[shell] ${e.type === 'start' ? 'error: a second start refused' : `${named(e)} changes nothing`} in ${label(prev)}`)
  if (state !== prev) apply(prev)
  for (const f of effects) run(f)
  clearTimeout(deadline)
  const at = due(st)
  if (at !== null) deadline = setTimeout(() => dispatch({ type: 'tick' }), Math.max(0, at - Date.now()))
}

/** Everything on screen and every shortcut, from the state as it is now (`prev`: as it was). */
function apply(prev: State) {
  const p = st.phase
  const was = prev.phase
  if (st.engine !== prev.engine) tickClock(prev.engine, st.engine)
  if (inTake(p)) lastTake = p.take
  syncWork(was) // first: the quit waits on it, whatever a window call below does
  // A countdown, or a take given up before it recorded: every window's countdown stops, and the overlays
  // let go of their target (D9).
  if ((was.kind === 'counting' || was.kind === 'launching' || was.kind === 'starting') && !inTake(p) && p.kind !== 'counting') sendAll('shell:escape')
  if (p.kind === 'picking' && p.mode !== 'device' && p.mode !== settings().mode) setSettings({ mode: p.mode }) // the next picker opens in it
  if (st.locked !== prev.locked) (st.locked ? sleep : wake)()
  syncToolbar(prev)
  syncOverlays(was)
  if (p.kind === 'presenting' && was.kind === 'presenting' && p.through !== was.through) presentKeys()
  if (!bar(st)) endBorrow()
  setEsc()
  if (takeKeys(p) !== takeKeys(was)) {
    for (const k of [SHORTCUTS.pause, SHORTCUTS.cancel, SHORTCUTS.draw]) globalShortcut.unregister(k)
    if (takeKeys(p)) {
      shortcut(SHORTCUTS.pause, () => command('toggle-pause'))
      shortcut(SHORTCUTS.cancel, cancelRecording)
      shortcut(SHORTCUTS.draw, toggleDrawing)
    }
  }
  if (inTake(p) && !inTake(was)) for (const w of windowsOf('result')) w.destroy() // a new take: the last card goes
  updateWidget()
  updateHelpers()
  broadcast()
  for (const f of statusListeners) f()
}

/** The engine's calls, from main alone (D5). A failure says so; a cancel that fails only logs. */
const calls: Record<Call, () => Promise<unknown>> = {
  stop: () => engine.stop(),
  cancel: () => engine.cancel(),
  pause: () => engine.pause(),
  resume: () => engine.resume(),
  restart: () => {
    clock = { elapsed: 0, at: st.engine === 'recording' ? Date.now() : 0 }
    broadcast()
    return engine.restart()
  },
}
const failure = (err: unknown, title = t('Grip could not record.')): PhaseEvent => {
  const plain = plainError(err)
  return { type: 'fail', title, message: plain.message, permission: plain.permission }
}
function run(f: Effect) {
  if ('call' in f) {
    const call = f.call
    if (call === 'start') ended = false
    const done = call === 'start' ? engine.start(f.req as StartRequest).then((dir) => log(`[shell] recording into “${basename(dir)}”`)) : calls[call]()
    // A cancel of a stuck start resolves only once the engine is idle, up to 30 s after the picker came
    // back: a quit meanwhile waits for it, so the given-up take never comes back as a recovered one.
    if (call === 'cancel') {
      const w = begin('starting', basename(engine.bundle() ?? '', '.grip'), { says: t('Grip is cancelling a recording.') })
      void done.then(() => w.end(), () => w.end())
    }
    // A start or restart that a cancel cut short rejects with CANCELLED: that is the cancel working, not a failure.
    return void done.catch((err: unknown) =>
      err instanceof Error && err.message === CANCELLED ? log(`[shell] the ${call} was cancelled`)
      : call === 'cancel' ? log(`[shell] cancel failed: ${plainError(err).message}`)
      : dispatch(failure(err, call === 'stop' ? t('Grip could not save your recording.') : undefined)),
    )
  }
  if ('send' in f) return void windowsOf('area').forEach((w) => w.webContents.send('shell:end-drag'))
  if ('ask' in f) return void askDelete()
  if ('alert' in f) return void alert(f.alert, f.detail).then(() => f.dismiss && dispatch({ type: 'dismissed' }))
  openOnboarding(`page=permissions&need=${f.onboarding}`)
}

/** The recording as work in flight (electron/work.ts): the quit prompt names it, a quit stops and saves it
 *  (or cancels it before the engine starts), and its bundle never opens in the editor until it is saved. */
let recWork: ReturnType<typeof begin> | null = null
function syncWork(was: Phase) {
  const p = st.phase
  if (p.kind === 'launching' && !inTake(was))
    recWork = begin('starting', '', { abort: () => command(st.phase.kind === 'launching' || st.phase.kind === 'starting' ? 'cancel' : 'stop') }) // nothing recorded yet: a quit cancels it
  if (!recWork) return
  if (!inTake(p)) {
    recWork.end(p.kind === 'failed' ? 'failed' : 'done')
    recWork = null
  } else if (p.kind === 'recording' && was.kind !== 'recording') recWork.update({ kind: 'recording' })
  else if ((p.kind === 'stopping' || p.kind === 'finishing') && was.kind !== 'stopping' && was.kind !== 'finishing') recWork.update({ kind: 'saving' })
}

/** The recording clock as the engine moves `from` -> `to`. */
function tickClock(from: RecState, to: RecState) {
  const now = Date.now()
  const sofar = clock.elapsed + (clock.at ? (now - clock.at) / 1000 : 0)
  const fresh = from === 'idle' || from === 'starting'
  clock = { elapsed: fresh ? 0 : sofar, at: to === 'recording' ? now : 0 }
}

// ---- The lock screen (D22): none of our floating windows shows over it; the recording goes on ----

/** Windows hidden for the lock screen, shown again once the Mac is unlocked. */
const asleep = new Set<BrowserWindow>()
const FLOATING = ['area', 'camera', 'notes', 'result', 'update']
/** Reveal a floating window, or once the Mac is unlocked. False when it showed off the user's Space (reveal). */
function show(w: BrowserWindow, focus = true): boolean {
  if (!st.locked) return reveal(w, focus)
  asleep.add(w)
  return true
}
function sleep() {
  for (const kind of FLOATING) for (const w of windowsOf(kind)) if (w.isVisible()) (asleep.add(w), w.hide())
}
function wake() {
  for (const w of asleep) if (!w.isDestroyed()) reveal(w, false)
  asleep.clear()
}

/** Recording UI: frameless panels, shown once ready. `protect` (electron/windows.ts) floats them. */
export const floating: BrowserWindowConstructorOptions = {
  type: 'panel',
  frame: false,
  resizable: false,
  minimizable: false,
  maximizable: false,
  fullscreenable: false,
  show: false,
}
/** Global shortcuts belong to the user's Mac: hidden runs (agents, tests) never take them. False when
 *  another app has it. */
function shortcut(accelerator: string, fn: () => void): boolean {
  if (hidden || globalShortcut.register(accelerator, fn)) return true
  console.warn(`Shortcut ${accelerator} is taken by another app`)
  return false
}

/** The record shortcut as registered; '' while a page types a new one, or when another app has it. */
let recordKeys = ''
/** Ends the key capture of the page typing a new record shortcut; null while none types. */
let typing: (() => void) | null = null

/** Make `keys` (an accelerator from src/shared/shortcut.ts) the record shortcut, or none (''): saved, and
 *  shown in the menus and Settings, only once macOS gave Grip the keys (claimRecordShortcut). A macOS
 *  shortcut on the same keys would fire instead of Grip's: it is off while Grip has them. False when
 *  `keys` isn't one, or another app has it: the one before stays. A page typing new keys stops. */
function setRecordShortcut(keys: string): boolean {
  stopTyping()
  if (keys === recordKeys && keys === settings().recordShortcut) return true // the field's blur and its window's both ask
  return claimRecordShortcut(keys, (k) => {
    releaseRecordKeys()
    if (!k) return ''
    const shown = notation(k)
    if (!shown) return 'not a shortcut'
    if (!hidden) borrowShortcuts(native.systemShortcuts(shown))
    if (!shortcut(k, record)) {
      borrowShortcuts([])
      return 'another app holds it'
    }
    if (!hidden) recordKeys = k
    return ''
  })
}

function releaseRecordKeys() {
  if (recordKeys) globalShortcut.unregister(recordKeys)
  recordKeys = ''
  borrowShortcuts([])
}

/** Pause the record shortcut while `page` (onboarding or Settings) types a new one, with macOS's own
 *  shortcuts let through and caught before Chromium drops them (each press goes to the page as
 *  shell:typed), so pressing the current one or ⇧⌘5 records it instead of opening the picker or the
 *  screenshot toolbar. Meanwhile every macOS shortcut is off system-wide (the addon's CGS mode), so the
 *  capture ends the moment the window stops being the user's: it blurs, closes, or its page crashes, and
 *  the record shortcut comes back. False for any other page, or a window not in front. */
function startTyping(page: Electron.WebContents): boolean {
  stopTyping()
  const win = BrowserWindow.fromWebContents(page)
  if (!win || !windowsOf('onboarding').includes(win) || (!hidden && !win.isFocused())) {
    log('[shortcut] key capture refused: the page asking is not Settings in front')
    return false
  }
  releaseRecordKeys()
  const end = () => setRecordShortcut(settings().recordShortcut)
  win.once('blur', end)
  page.once('destroyed', end)
  page.once('render-process-gone', end)
  if (!hidden) native.catchShortcutKeys((press) => page.isDestroyed() || page.send('shell:typed', press))
  log('[shortcut] key capture on: macOS shortcuts go to the shortcut field')
  typing = () => {
    win.off('blur', end)
    page.off('destroyed', end)
    page.off('render-process-gone', end)
    if (!hidden) native.catchShortcutKeys(null)
    log('[shortcut] key capture off')
  }
  return true
}

function stopTyping() {
  const end = typing
  typing = null
  end?.()
}

/** Turn off the macOS shortcuts `ids` (System Settings › Keyboard Shortcuts), and back on the ones
 *  Grip turned off before. Kept in settings, so a launch after a crash still gives them back. */
function borrowShortcuts(ids: number[]) {
  const was = settings().borrowedShortcuts
  if (!was.length && !ids.length) return
  // Saved before any turns off: a crash in between still gives each one back at the next launch (O1).
  setSettings({ borrowedShortcuts: [...new Set([...was, ...ids])] })
  for (const id of was) native.setSystemShortcut(id, true)
  for (const id of ids) native.setSystemShortcut(id, false)
  log(`[shortcut] macOS shortcuts ${was.length ? `${was.join(', ')} back on` : ''}${was.length && ids.length ? ', ' : ''}${ids.length ? `${ids.join(', ')} off while Grip has their keys` : ''}`)
  setSettings({ borrowedShortcuts: ids })
}

/** A one-off message, in front of the floating windows (prompt). Hidden runs log it instead of blocking on a modal. */
const alert = (message: string, detail: string) => prompt({ type: 'warning', message, detail, buttons: [t('OK')] })

/** The toolbar's bounds while the picker is open. Also while a drag or an overlay's countdown hides it, on
 *  purpose (D23): the overlays keep their cards clear of where it comes back, and a take's controls take its place. */
const toolbarBounds = () => (pickerOpen(st.phase) && toolbar && !toolbar.isDestroyed() ? toolbar.getBounds() : null)
function state() {
  const p = st.phase
  const take = takeOf(p)
  return {
    phase: view(st),
    status: st.engine,
    mode: modeOf(p),
    // Until the engine starts, the toolbar's devices and mic meter stay as they were, and the other overlays blank.
    picking: pickerOpen(p) || p.kind === 'launching',
    counting: p.kind === 'counting' || p.kind === 'launching',
    selection,
    area: take?.area ?? null,
    present: p.kind === 'presenting' ? { display: p.display } : null,
    shared: watched,
    drawing: p.kind === 'recording' && p.drawing,
    inkDisplay: take?.display ?? null,
    ...clock,
    update: toolbarUpdate(),
    toolbar: toolbarBounds(),
  }
}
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
  win.on('move', () => {
    clearTimeout(settling)
    settling = setTimeout(() => {
      settling = undefined
      const b = toolbarBounds()
      if (!b || JSON.stringify(b) === JSON.stringify(spot)) return
      setSettings({ windows: { ...settings().windows, [`recorder@${screen.getDisplayMatching(b).id}`]: (spot = b) } })
      broadcast()
    }, 150)
  })
  win.on('close', (e) => {
    if (st.quitting) return
    e.preventDefault()
    closePicker()
  })
  // A quit closes it: the save that goes on must not call a destroyed window ("Object has been destroyed"
  // failed the save, and the quit waited 30 s for a take whose work never ended).
  win.on('closed', () => toolbar === win && (toolbar = null))
  win.webContents.on('render-process-gone', () => {
    if (st.quitting) return
    toolbar = null
    setImmediate(() => {
      win.destroy()
      controller() // the picker's next open finds a live one
    })
  })
  return (toolbar = win)
}

/** Open the picker on the display under the mouse, in the last mode unless told otherwise (area before
 *  the first pick: its card offers a screenshot and a recording both): the screen freezes, and in area
 *  mode the last area shows as an outline, a click away from recording (↩) or copying (⌘C) it again.
 *  Mode null is the toolbar alone, nothing frozen: whenever Grip is opened rather than asked to record.
 *  During a take, it brings back the controls; before onboarding is done, onboarding (O9). */
export function showPicker(m: Mode | null = settings().mode ?? 'area') {
  if (!settings().onboarded && !inTake(st.phase)) return bringOnboarding()
  dispatch({ type: 'open', mode: m })
}

/** Another app shares or records the screen, as the window server says. Hidden runs (agents, tests) never
 *  ask: STUDIO_FAKE_SHARED says so there. */
const shared = () => (hidden ? !!process.env.STUDIO_FAKE_SHARED : native.screenWatched())
/** As of the last ask, each second while the picker is open (syncToolbar): the toolbar's Present says so,
 *  and nothing opens by itself. */
let watched = false
let sharePoll: ReturnType<typeof setInterval> | undefined
/** Ten times a second while the picker is open: the toolbar follows the pointer (follow). */
let followPoll: ReturnType<typeof setInterval> | undefined
/** A share that starts or ends under the open toolbar: Present says so at once, and the bar grows or shrinks
 *  about its middle. Not while the screen freezes: the window server may count that capture of ours. */
function askShared() {
  if (freezing || shared() === watched) return
  watched = !watched
  resizeToolbar()
  broadcast()
}

/** The bar at the width it needs now, about its middle. */
function resizeToolbar() {
  if (!toolbar || toolbar.isDestroyed()) return
  const b = toolbar.getBounds()
  const to = inPlaceOf(toolbarSize(), b, screen.getDisplayMatching(b).workArea)
  if (to.width !== b.width) toolbar.setBounds((spot = to)) // spot: no drag to save
}

/** Present on the display under the mouse, frozen as it is now, to draw on at once. */
function present() {
  if (!settings().onboarded && !inTake(st.phase)) return bringOnboarding()
  dispatch({ type: 'present', display: activeDisplay().id })
}

/** The record shortcut and the menu bar icon: the picker, or what the recording controls would do now
 *  (Finish, Cancel before it records), or the controls themselves when they are hidden (O6, D21). */
export function record() {
  if (!settings().onboarded && !inTake(st.phase)) return bringOnboarding()
  dispatch({ type: 'record', mode: settings().mode ?? 'area' })
}

/** grip://record: one take at a time. During one, the URL says so and brings its controls back. */
export function recordFromUrl(m?: Mode) {
  if (!inTake(st.phase)) return showPicker(m)
  log('[shell] error: grip://record during a take refused')
  notify(t('Grip is already recording. Finish this recording before you start another.'))
  dispatch({ type: 'open', mode: null })
}

function bringOnboarding() {
  const open = windowsOf('onboarding')[0]
  if (open) return reveal(open)
  openOnboarding(settings().welcomed ? 'page=permissions' : '')
}

/** Where the toolbar shows, and whether, as the phase moves on from `prev`. */
function syncToolbar(prev: State) {
  if (pickerOpen(st.phase) && !pickerOpen(prev.phase)) {
    watched = shared()
    controller().setBounds(toolbarSpot(activeDisplay()))
    clearInterval(sharePoll)
    sharePoll = setInterval(askShared, 1000)
    clearInterval(followPoll)
    followPoll = setInterval(() => follow() && broadcast(), 100)
  }
  if (!pickerOpen(st.phase)) {
    clearInterval(sharePoll)
    clearInterval(followPoll)
  }
  if (!bar(st)) return void toolbar?.hide()
  if (bar(prev)) return // wanted already: it shows, or is on its way
  // A picker on fresh overlays: they bring the toolbar once the screen is frozen (openOverlays, showOverlay).
  if (overlaysFor(st.phase) === 'picker' && !overlaysOpen) return
  // Back after a drag or a countdown, on the display the pointer is on now; after the lock screen too. The
  // keyboard stays where it is.
  follow()
  showToolbar(!((prev.phase.kind === 'picking' && prev.phase.drag) || prev.locked))
}

/** The toolbar on screen once it has drawn itself with this pick's state, if it is still wanted then
 *  (the one guard: a drag, a countdown, a take, or the lock screen hides it). `focus` false: out of the way
 *  while the screen freezes (openOverlays). */
function showToolbar(focus = true) {
  const win = controller()
  whenDrawn(() => win === toolbar && bar(st) && !show(win, focus) && freshToolbar(focus))
}

/** The toolbar showed off the user's Space (reveal): a fresh one, made for every Space there is now, takes
 *  its place once it has drawn itself. The one that showed off it stayed there for every later pick, until a
 *  restart. Once: a fresh one off the Space too stays, and the log says so. */
function freshToolbar(focus: boolean) {
  const old = toolbar
  toolbar = null
  old?.destroy()
  const win = controller()
  log('[shell] a fresh toolbar takes its place')
  whenPainted(() => win === toolbar && bar(st) && show(win, focus))
}

export const closePicker = () => dispatch({ type: 'close' })

/** A command for the recording: from the controls, the shortcuts, the menu bar, URLs, a quit. */
export const command = (cmd: Command) => dispatch({ type: 'command', cmd })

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

/** Ask, then delete the recording in progress (before it records: cancel, no question). The shortcut held
 *  down or pressed again while the question is open asks once. */
export const cancelRecording = () => command('delete')

/** The Delete question. Keep is the default, and what a hidden run answers. */
async function askDelete() {
  const r = await prompt({ type: 'warning', message: t('Delete this recording?'), detail: t('You will lose everything you recorded so far.'), buttons: [t('Keep Recording'), t('Delete')], defaultId: 0, cancelId: 0 })
  dispatch({ type: 'answer', delete: r === 1 }) // it may have ended meanwhile: then nothing happens
}

// ---- Overlays: one per display, for display, window, and area picking and the countdown ----
// They load ahead, hidden, so a pick shows them at once and only captures the stills and hands them
// over. Used ones go with their state (a drawn screenshot, a countdown), and fresh ones load for the next pick.

/** The overlays are in use: picking, or the backdrop of a recording. */
let overlaysOpen = false

const displayIdOf = (w: BrowserWindow) => screen.getDisplayMatching(w.getBounds()).id

/** The overlays as the phase wants them (overlaysFor): the picker, a recording's backdrop (the dim around
 *  its area, the pen, strokes still fading out), or none. `was`: the phase before, null to rebuild. */
function syncOverlays(was: Phase | null) {
  const p = st.phase
  const want = overlaysFor(p)
  // To or from a presentation: the overlays in use go with what they show, and fresh ones open for what comes.
  if (overlaysOpen && was && (want === 'present') !== (overlaysFor(was) === 'present')) closeOverlays()
  if (want === 'none') {
    if (overlaysOpen) closeOverlays()
  } else if (!overlaysOpen) openOverlays(want)
  else if (was && p.kind === 'picking' && p.mode === 'area' && modeOf(was) !== 'area') {
    // Switched to area mode: the overlay under the mouse takes the keyboard (showOverlay does it for new ones).
    const here = windowsOf('area').find((w) => displayIdOf(w) === activeDisplay().id)
    if (here?.isVisible() && !passive.has(here)) show(here)
  }
  clickThrough()
}

/** The backdrop never takes a click, except the pen's display while it is on; nor does an overlay
 *  waiting for its still, or a presentation over the live screen with no tool (`through`). That one still
 *  hears the pointer move (forward), so its bar takes the mouse back once the pointer is on it. */
function clickThrough() {
  const p = st.phase
  const backdrop = overlaysFor(p) === 'backdrop'
  const pen = p.kind === 'recording' && p.drawing ? p.take.display : undefined
  const through = p.kind === 'presenting' && p.through
  for (const w of windowsOf('area')) w.setIgnoreMouseEvents(passive.has(w) || (through && !onBar) || (backdrop && displayIdOf(w) !== pen), { forward: through })
}
/** The pointer is on the presentation's bar. Not the phase's: the bar takes a click over the live screen, and
 *  the keys stay with the app under it. */
let onBar = false

/** The presentation's overlay. */
const presenter = () => {
  const p = st.phase
  return p.kind === 'presenting' ? windowsOf('area').find((w) => madeFor.get(w) === p.display) : undefined
}
/** A presentation has the keys (its tools, undo, Esc) while it has the mouse, and gives them back to the app
 *  under it with the mouse: a letter typed there must never pick a tool, nor ⌘Z undo a stroke. */
function presentKeys() {
  const w = presenter()
  if (!w?.isVisible() || passive.has(w) || st.phase.kind !== 'presenting') return
  if (st.phase.through) w.blur()
  else show(w)
}

/** Rebuild the overlays (a display change, a crashed page): fresh ones, the picker's or the backdrop in
 *  use, or the ones waiting for the next pick. */
function rebuildOverlays() {
  if (!overlaysOpen) return reloadOverlays()
  closeOverlays()
  syncOverlays(null)
  setEsc()
}
function reloadOverlays() {
  for (const w of windowsOf('area')) w.destroy()
  loadOverlays()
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
/** Freezes under way: askShared waits them out. */
let freezing = 0
/** Overlays on screen while their display freezes: click-through and never key until their still is in
 *  (showOverlay), so a menu or a hover under them stays open for the capture. */
const passive = new Set<BrowserWindow>()
/** Overlays that have drawn their page: they can show before their still. */
const loaded = new WeakSet<BrowserWindow>()
/** The display each overlay was made for. */
const madeFor = new WeakMap<BrowserWindow, number>()

/** `picker`: frozen stills to pick on; `backdrop`: a recording's, over the live screen; `present`: the one
 *  display presented on, frozen as the presentation opens (the other overlays stay hidden). */
function openOverlays(want: 'picker' | 'backdrop' | 'present') {
  overlaysOpen = true
  const p = st.phase
  const picker = want === 'picker'
  const only = p.kind === 'presenting' ? p.display : null
  const used = (w: BrowserWindow) => only === null || madeFor.get(w) === only
  // The overlays loaded ahead serve only as one per display, each at its display's bounds, its page alive.
  // Any other set goes: one whose page crashed while it waited, or one macOS moved, which showed the still
  // it got offset under the live screen, a frozen screen stacked on another.
  const waiting = windowsOf('area')
  const ready = waiting.every((w) => !w.webContents.isCrashed()) && onePer(waiting.map((w) => ({ id: madeFor.get(w) ?? -1, bounds: w.getBounds() })), screen.getAllDisplays())
  if (!ready) reloadOverlays()
  // Picking: the overlays and the toolbar show at once, out of the way, and only then every display
  // freezes: the capture leaves out only what of ours is on screen. Overlays still loading show with
  // their still (shell:ready), and so does the toolbar then: nothing of ours shows before the capture.
  const early = want === 'backdrop' ? [] : windowsOf('area').filter((w) => loaded.has(w) && used(w))
  // What is drawn while presenting is for the people watching: other apps' captures and shares show it.
  if (only !== null) for (const w of windowsOf('area').filter(used)) w.setContentProtection(false)
  for (const w of early) {
    passive.add(w)
    w.setIgnoreMouseEvents(true)
    show(w, false)
  }
  if (early.length && picker) showToolbar(false)
  const ours = hidden ? [] : early.map((w) => Number(w.getMediaSourceId().split(':')[1])) // "window:<CGWindowID>:0"
  freezing++
  frozen = Promise.all(
    screen.getAllDisplays().map(async (d) => {
      const { resolve } = stillOf(d.id) // this pick's: a capture done after it closed goes nowhere
      const freeze = picker || d.id === only
      resolve(freeze ? await capture.still(d.id, ours).catch(() => null) : null)
    }),
  ).finally(() => freezing--)
  // Each takes over once it has painted its still (shell:ready); one that never does can't hold the picker back.
  for (const w of windowsOf('area')) setTimeout(() => showOverlay(w), 2000)
}

/** The overlays go with their stills and the area picked; fresh ones load for the next pick. */
function closeOverlays() {
  overlaysOpen = false
  selection = null
  fieldFocused = false // its field went with it
  onBar = false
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
    madeFor.set(w, d.id)
    w.setBounds(d.bounds) // over the menu bar too
    native.disableWindowAnimation(w.getNativeWindowHandle()) // the picker shows at once, without a zoom
    w.once('ready-to-show', () => loaded.add(w))
    // A page that crashed in use takes its drag, its countdown, and its field with it, and comes back fresh:
    // the picker, or the backdrop of the area being recorded (P28). One crashed while waiting goes at the next pick.
    w.webContents.once('render-process-gone', (_e, d) => {
      if (w.isDestroyed()) return
      log(`[shell] an overlay's page is gone (${d.reason})`)
      fieldFocused = false
      dispatch({ type: 'gone' })
      setImmediate(rebuildOverlays)
    })
  }
}

/** An overlay with its still in: it takes the mouse, and the one under the mouse the keyboard (↩ records,
 *  ⌘C copies, A arrow...). One that was still loading shows now, after the toolbar. A panel: it takes key
 *  focus without bringing Grip forward. */
function showOverlay(w: BrowserWindow) {
  if (w.isDestroyed()) return
  const p = st.phase
  if (p.kind === 'presenting' && madeFor.get(w) !== p.display) return // the other displays stay as they are
  const early = passive.delete(w)
  if (early) clickThrough()
  if (!early && w.isVisible()) return
  if (toolbar && !toolbar.isVisible()) showToolbar()
  // Only the picker takes the keyboard, and a presentation that has the mouse: a backdrop rebuilt mid-recording
  // leaves it with the app recorded.
  show(w, p.kind === 'presenting' ? !p.through : overlaysFor(p) === 'picker' && displayIdOf(w) === activeDisplay().id)
}

/** Esc is a global shortcut while the phase wants it (escWanted: picking, counting down, a take starting,
 *  the pen), but not while one of our menus is open (shell:popup) or an overlay's field has the keyboard
 *  (shell:typing): then Esc is theirs. As a shortcut it never reaches a menu, and macOS holds its presses
 *  until the menu closes; the first then unregisters Esc, and the next one, for a shortcut Electron no
 *  longer has, aborts the app. */
let fieldFocused = false
/** Our menus open, per window: a window destroyed with its menu open takes its count with it (D20). */
const menus = new Map<BrowserWindow, number>()
let escOn = false // as last logged: hidden runs register no shortcut, so the log is what shows it
function setEsc() {
  const on = escWanted(st.phase) && !menus.size && !fieldFocused
  if (on !== escOn) log(`[shell] Esc ${on ? 'on' : `off${menus.size ? ': a menu is open' : fieldFocused ? ': a field has it' : ''}`}`)
  escOn = on
  if (!on) return globalShortcut.unregister('Escape')
  if (!globalShortcut.isRegistered('Escape')) shortcut('Escape', () => dispatch({ type: 'escape' }))
}

// Chromium changes the cursor only in the key window: the toolbar's buttons showed the arrow while an overlay
// had the keyboard. The toolbar borrows it while the pointer is on it (shell:hover), and gives it back once the
// pointer is off it and no menu of ours is open. Polled: over the handle and the gaps (drag regions) the page
// never hears the pointer leave. Not while a field has the keys: the borrow blurs it, which commits a half-typed
// size. Never while the toolbar hides (a drag, a countdown): the borrow ends then.
let lender: BrowserWindow | null = null
let hoverPoll: ReturnType<typeof setInterval> | undefined
function endBorrow() {
  clearInterval(hoverPoll)
  lender = null
}

// ---- Widget and camera bubble ----

/** The recording controls: on screen for a take unless the user hid them (widgetShown) or the Mac is locked;
 *  hidden, they stay loaded for the way back; gone once the take is. */
function updateWidget() {
  const open = windowsOf('widget')
  if (!inTake(st.phase)) {
    widgetRetries = 1
    return open.forEach((w) => w.destroy())
  }
  if (!widgetShown(st) || st.locked) return open.forEach((w) => w.hide())
  if (open.length) return open.forEach((w) => w.isVisible() || !widgetUp.has(w) || reveal(w, false))
  if (widgetRetries >= 0) openWidget() // below 0: they failed twice this take (D3)
}

/** Widgets past their first paint (or its 1.5 s wait): shown before, one is an empty panel. */
const widgetUp = new WeakSet<BrowserWindow>()

/** Controls that fail to load come up once more, then the menu bar and the shortcuts control the take (D3). */
let widgetRetries = 1
function openWidget() {
  // In the toolbar's place, on its display, wherever the recorded display is: the controls stay where the user
  // last looked. A recording started without the toolbar has them at the bottom center of its display.
  const take = takeOf(st.phase)
  const at = take?.at ? inPlaceOf(WIDGET, take.at, screen.getDisplayMatching(take.at).workArea) : place(WIDGET, displayOf(take?.home ?? null).workArea, 24)
  const w = openWindow(`widget${process.env.STUDIO_FAKE_WIDGET_FAIL ? '?fail' : ''}`, { ...floating, ...at, vibrancy: 'hud', visualEffectState: 'active' })
  protect(w, 2)
  // Shown once it has painted, or after 1.5 s whatever it painted: a page that never says it is ready
  // can't keep the controls away.
  let up = false
  const ready = () => {
    if (up || w.isDestroyed()) return
    up = true
    widgetUp.add(w)
    if (inTake(st.phase) && widgetShown(st) && !st.locked) reveal(w, false)
  }
  w.once('ready-to-show', ready)
  setTimeout(ready, 1500)
  const failed = (error: string) => {
    if (w.isDestroyed()) return
    const why = error.split('\n')[0] // a page error comes with its component stack: one line in the log
    w.destroy()
    if (!inTake(st.phase)) return
    if (widgetRetries-- > 0) {
      log(`[shell] the recording controls failed to load (${why}): loading them once more`)
      return updateWidget()
    }
    log(`[shell] error: the recording controls failed to load again (${why}): the menu bar and the shortcuts control the recording`)
  }
  w.webContents.once('did-fail-load', (_e, _code, desc) => failed(desc))
  w.webContents.once('preload-error', (_e, _path, err) => failed(err.message))
  w.webContents.once('render-process-gone', (_e, d) => failed(d.reason))
  // A page that throws as it mounts leaves an empty panel: no controls. One that throws later keeps its own.
  w.webContents.on('console-message', (d) => {
    if (d.level !== 'error' || !/^Uncaught/.test(d.message) || w.isDestroyed()) return
    w.webContents.executeJavaScript('!document.querySelector(".widget")').then((empty) => empty && failed(d.message), () => {})
  })
}

/** The display the camera bubble is on: the one being recorded, else the one the area is picked on,
 *  else the one under the mouse. */
function bubbleDisplay() {
  const p = st.phase
  return displayOf(takeOf(p)?.home ?? (p.kind === 'picking' && p.mode === 'area' && selection ? selection.display : null))
}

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
  const want = !!s.camera && s.showCamera && helpersShown(st.phase)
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
  w.once('ready-to-show', () => frozen.then(() => w.isDestroyed() || show(w, false)))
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

/** The pen, while recording: strokes on the recorded display go into the recording (recording:draw)
 *  and fade out on screen as they will in the video, then the backdrop may go (phase.ts). */
export const toggleDrawing = () => dispatch({ type: 'draw' })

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
  setTimeout(() => w.isDestroyed() || w.isVisible() || show(w, false), 1500)
}

/** Screenshot files Grip wrote this session (its Screenshots folder and the Desktop). */
const shots = new Set<string>()
/** One of those, or one Recent Captures lists. */
const isShot = (path: string) => shots.has(path) || captures().some((c) => c.kind === 'shot' && c.path === path)
/** The result card and the recent panel may copy, save, reveal, or drag screenshots, and exports in
 *  Grip's temp folder. */
const ours = (path: unknown): path is string =>
  typeof path === 'string' && isAbsolute(path) && existsSync(path) && (isShot(path) || resolve(path).startsWith(join(app.getPath('temp'), 'Grip ')))

/** A new screenshot file in `dir`, named like macOS names them. */
async function writeShot(dir: string, png: Uint8Array): Promise<string> {
  await mkdir(dir, { recursive: true })
  const file = join(dir, `${recordingName(new Date(), (n) => existsSync(join(dir, `${n}.png`)), t('Screenshot'))}.png`)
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

/** A recent capture's card again (the recent panel), saying nothing was copied or saved yet,
 *  and staying until used or closed: the user asked for it. The picker's overlays float above
 *  everything: it closes first. */
export function reopenCapture(path: string) {
  const c = captures().find((c) => c.path === path)
  if (!c) return notify(t('That capture is gone. It was moved or deleted.'))
  closePicker()
  if (c.kind === 'recording') return showResult(`bundle=${encodeURIComponent(c.path)}&reopened`)
  showResult(`shot=${encodeURIComponent(c.path)}${dirname(c.path) === shotsDir() ? '' : '&saved'}&reopened`)
}

/** Speaker notes: a prompter under the menu bar, near the camera, while picking and recording. */
function updateNotes() {
  const want = settings().speakerNotes && helpersShown(st.phase)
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
    minWidth: 340, // its header holds the longest names, the German and the Swedish
    minHeight: 150,
    vibrancy: 'hud',
    visualEffectState: 'active',
  })
  protect(w, 1)
  w.once('ready-to-show', () => frozen.then(() => w.isDestroyed() || show(w, false)))
  // Start or stop the prompter from any app, the one being recorded included.
  shortcut(SHORTCUTS.prompter, () => w.isDestroyed() || w.webContents.send('notes:prompter'))
}

/** Windows that follow the picker and the recording: camera bubble and speaker notes. */
function updateHelpers() {
  updateBubble()
  updateNotes()
}

/** A system notification; clicking it runs `then`. Logged, and never shown in hidden runs (agents, tests). */
function notify(body: string, then?: () => void) {
  log(`[shell] notify: ${body}`)
  if (hidden || !Notification.isSupported()) return
  const n = new Notification({ title: 'Grip', body })
  if (then) n.on('click', then)
  n.show()
}

// ---- Projects ----

/** Editor routes as opened, for windows whose page has not loaded yet (their URL is still empty). */
const routes = new WeakMap<BrowserWindow, string>()
/** Editors opened offscreen that no one has shown yet: not in the recent lists. */
const unseen = new WeakSet<BrowserWindow>()
/** The editor window showing `path`, if one is open (its URL follows in-app renames). Any spelling the
 *  disk takes for the same bundle finds it: either case, either Unicode form of an accented name. */
export function editorFor(path: string): BrowserWindow | undefined {
  const want = canonical(path)
  return windowsOf('editor').find((w) => {
    const p = projectOf(w)
    return p !== undefined && canonical(p) === want
  })
}

/** The bundle an editor window shows. */
export function projectOf(w: BrowserWindow): string | undefined {
  const query = !w.webContents.isDestroyed() && (w.webContents.getURL() || routes.get(w) || '').split('#')[1]?.split('?')[1]
  return (query && new URLSearchParams(query).get('project')) || undefined
}

/** Open a bundle in the editor, or bring its editor forward. `recovered`: the editor says so.
 *  Like every window and dialog the user asks for, it closes the picker first, which floats above them.
 *  `focus: false` is for what nobody asked to see, such as an agent's frame: the frontmost app keeps the
 *  keyboard, and the picker stays. `at`: where a new window opens, in place of where editors last were.
 *  `offscreen`, for an agent's frame: the window never shows and joins no recent list until a later
 *  call shows it. The bundle a recording still writes never opens (projects.ts liveRecording). */
export function openProject(path: string, { recovered = false, focus = true, at, offscreen = false }: { recovered?: boolean; focus?: boolean; at?: Rectangle; offscreen?: boolean } = {}): BrowserWindow | undefined {
  if (offscreen) focus = false
  if (focus) closePicker()
  path = resolve(path).replace(/\/+$/, '')
  if (!path.endsWith('.grip') || !existsSync(path) || !statSync(path).isDirectory()) {
    if (offscreen) log(`[editor] not opened: “${basename(path)}”: not a Grip project, or it was moved or deleted`)
    else alert(t('“{name}” cannot be opened.', { name: basename(path) }), t('It is not a Grip project, or it was moved or deleted.'))
    return
  }
  const live = liveRecording(path)
  if (live) {
    log(`[editor] not opened: ${live}`)
    if (!offscreen) alert(t('Grip cannot open that yet.'), live)
    return
  }
  const open = editorFor(path)
  if (open) {
    if (offscreen) return open
    if (unseen.delete(open)) {
      void addRecent(projectOf(open) ?? path)
      count('project_opened', { recovered })
    }
    return (reveal(open, focus), open)
  }
  if (!offscreen) app.addRecentDocument(path)
  const route = `editor?project=${encodeURIComponent(path)}${recovered ? '&recovered' : ''}${offscreen ? '&offscreen' : ''}`
  // Offscreen still renders: get_frame reads its frames.
  const win = openWindow(route, offscreen ? { show: false, webPreferences: { backgroundThrottling: false } } : { show: focus })
  if (at) win.setBounds(at)
  if (offscreen) unseen.add(win)
  else if (!focus) reveal(win, false)
  routes.set(win, `#/${route}`)
  closeGracefully(win)
  if (!offscreen) count('project_opened', { recovered }, focus && !recovered) // reopened after an update, or recovered: nobody asked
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
  openFiles(paths).catch((e: Error) => void alert(t('Grip could not open that.'), e.message))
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
      title: t('Open Project'),
      // openDirectory too: where the .grip package type is not registered (dev), a bundle is a folder.
      properties: ['openFile', 'openDirectory'],
      filters: [{ name: t('Grip Project'), extensions: ['grip'] }],
    })
    for (const p of r.filePaths) openProject(p)
  })

export const importDialog = () =>
  inDialog(async () => {
    const r = await dialog.showOpenDialog({
      title: t('Import Video'),
      message: t('Each video becomes a new project.'),
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: t('Videos'), extensions: ['mp4', 'mov'] }],
    })
    await openFiles(r.filePaths).catch(async (e: Error) => void (await alert(t('Grip could not open that.'), e.message)))
  })

// An editor saves and refreshes its thumbnail before it goes (closing.ts): "editor:close" to the
// page, "editor:closed"(error) back, and "editor:edited" when the page changed its project after that.
const editors = editorCloser<BrowserWindow>({
  name: (win) => basename(projectOf(win) ?? 'editor', '.grip'),
  ask: (win) => win.webContents.send('editor:close'),
  prompt: unsaved,
  close: (win) => win.close(),
  gone: (win) => win.isDestroyed() || win.webContents.isCrashed(),
  quitting: () => st.quitting,
  quit: () => app.quit(),
  stay: () => {
    setQuitting(false)
    cancelQuit('an editor kept its edits')
  },
})
function closeGracefully(win: BrowserWindow) {
  win.on('close', (e) => {
    if (!win.webContents.isCrashed() && !editors.closing(win)) e.preventDefault()
  })
  // A page that is gone has nothing left to save: a close or quit waiting for it goes ahead.
  win.webContents.on('render-process-gone', () => editors.answered(win, ''))
  win.webContents.ipc.handle('editor:edited', () => editors.edited(win))
}
/** Quitting: whether every open editor is saved (or discarded) and may close. The rest are asked to
 *  save now; the quit resumes when they are done. */
export const editorsDone = () => windowsOf('editor').filter((w) => !w.webContents.isCrashed() && !editors.closing(w)).length === 0

/** An editor's save failed: Save Again, Discard Changes, or Cancel, as a sheet on the project's own
 *  window (its title bar has the name). Hidden runs (agents, tests) never block on a modal: outside a
 *  quit they keep the window and its edits; a quit goes on without them, logged, and the bundle keeps
 *  its last save (and its .bak) to open again. */
async function unsaved(win: BrowserWindow, error: string): Promise<Choice> {
  // A restart into an update while the user is away asks nobody (under the lock screen nobody answers):
  // the editor keeps its edits, and the restart is cancelled (electron/shell/update.ts). It is not a
  // user quit, so the hidden-quit discard below never applies to it.
  if (restartingWhileAway()) {
    log(`[editor] kept open during the away restart, its edits are not saved: ${error}`)
    return 'cancel'
  }
  const buttons = [t('Save Again'), t('Cancel'), t('Discard Changes')]
  const r = await prompt({ type: 'warning', message: t('Grip could not save your edits.'), detail: error, buttons, defaultId: 0, cancelId: 1 }, st.quitting ? 2 : 1, win)
  return (['save', 'cancel', 'discard'] as const)[r]
}

/** Open at login: Grip's login item (System Settings, Login Items), so it waits in the menu bar and opens
 *  at once. Onboarding turns it on unless its switch is off. Dev and hidden runs never add one: the bare
 *  dev Electron would open at login instead. */
const loginItems = () => app.isPackaged && !hidden
// Only an enabled item opens Grip at login: Electron's `openAtLogin` also reads true for one waiting for the
// user's approval in System Settings (requires-approval).
const loginItem = () => loginItems() && app.getLoginItemSettings().status === 'enabled'
function setLoginItem(on: boolean) {
  if (!loginItems()) return false
  app.setLoginItemSettings({ openAtLogin: on })
  const status = app.getLoginItemSettings().status
  // Turned off for Grip in System Settings: only the user can allow it again, there.
  if (on && status === 'requires-approval') void shell.openExternal('x-apple.systempreferences:com.apple.LoginItems-Settings.extension')
  log(`[settings] open at login turned ${on ? 'on' : 'off'}: macOS says ${status}`)
  const now = loginItem()
  loginSet(now) // Grip's own change: no `where: 'system'` count (electron/usage.ts)
  return now
}

export function openOnboarding(query = '') {
  log(`[onboarding] open ${query || 'page=welcome'}`)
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
  if (new URLSearchParams(query).get('page') !== 'settings') win.on('close', () => !st.quitting && setupLeft())
}

// ---- IPC ----

type PopupItem = { id?: string; label?: string; checked?: boolean; enabled?: boolean; separator?: boolean; header?: boolean; accelerator?: string; icon?: Uint8Array; submenu?: PopupItem[] }

export function registerRecorder() {
  ipcMain.handle('shell:state', state)
  ipcMain.handle('shell:pick', (_e, m: unknown) => dispatch({ type: 'pick', mode: ['display', 'window', 'area', 'device'].includes(m as string) ? (m as Mode) : null }))
  ipcMain.handle('shell:close-picker', () => closePicker())
  ipcMain.handle('shell:present', () => present())
  /** The presentation's own overlay asks, never another page. */
  const presenting = (e: Electron.IpcMainInvokeEvent) => {
    const w = BrowserWindow.fromWebContents(e.sender)
    return w && w === presenter() ? w : null
  }
  ipcMain.handle('shell:through', (e, on: unknown, bar: unknown) => {
    const w = presenting(e)
    if (!w) return
    onBar = bar === true
    dispatch({ type: 'through', on: on === true })
    clickThrough()
    if (on === true && !onBar && w.isFocused()) w.blur() // a click on the bar made it key: the keys go back
  })
  ipcMain.handle('shell:freeze', (e) => {
    const w = presenting(e)
    const p = st.phase
    if (!w || p.kind !== 'presenting') return null
    return capture.still(p.display, hidden ? [] : [Number(w.getMediaSourceId().split(':')[1])]).catch(() => null)
  })
  ipcMain.handle('shell:still', (_e, id: unknown) => stillOf(Number(id)).promise)
  ipcMain.handle('shell:wallpaper', (_e, id: unknown) => (inTake(st.phase) ? null : capture.wallpaper(Number(id)).catch(() => null)))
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
    if (w?.isVisible() && !w.isFocused() && st.phase.kind === 'picking' && !st.phase.drag && windowsOf('area').includes(w)) show(w)
  })
  ipcMain.handle('shell:hover', async (e) => {
    const t = toolbar
    const k = BrowserWindow.getFocusedWindow()
    if (lender || !t || e.sender !== t.webContents || !bar(st) || !k || !windowsOf('area').includes(k)) return
    if (await k.webContents.executeJavaScript(`!!document.activeElement?.matches('input, textarea')`)) return
    if (lender || !k.isFocused() || !bar(st)) return
    lender = k
    show(t)
    hoverPoll = setInterval(() => {
      const p = screen.getCursorScreenPoint()
      const b = t.isDestroyed() ? null : t.getBounds()
      if (b && bar(st) && t.isVisible() && (menus.size || (p.x >= b.x && p.x < b.x + b.width && p.y >= b.y && p.y < b.y + b.height))) return
      if (b && st.phase.kind === 'picking' && !st.phase.drag && !k.isDestroyed() && k.isVisible() && t.isFocused()) show(k)
      endBorrow()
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
  ipcMain.handle('shell:command', (_e, cmd: unknown) => {
    if (['stop', 'pause', 'resume', 'toggle-pause', 'cancel', 'restart'].includes(cmd as string)) command(cmd as Command)
  })
  ipcMain.handle('shell:hide-widget', () => dispatch({ type: 'controls', shown: false }))
  ipcMain.handle('shell:dragging', (e, on: unknown) => {
    const w = BrowserWindow.fromWebContents(e.sender)
    if (w && windowsOf('area').includes(w)) dispatch({ type: 'drag', on: on === true })
  })
  ipcMain.handle('shell:typing', (_e, on: unknown) => {
    fieldFocused = on === true
    setEsc()
  })
  ipcMain.handle('shell:login-item', (_e, on: unknown) => {
    if (typeof on !== 'boolean') return loginItem()
    // Settings' switch: whether people turn it off later, and whether macOS let it turn on. System Settings counts too.
    const now = setLoginItem(on)
    count('login_item', { on, applied: now === on, where: 'settings' })
    return now
  })
  ipcMain.handle('shell:finish-onboarding', (_e, atLogin: unknown, stage: unknown) => {
    log(`[onboarding] finished, shortcut ${workingShortcut() || 'none'}: the picker opens`)
    if (typeof atLogin === 'boolean') setLoginItem(atLogin)
    setSettings({ onboarded: true })
    count('onboarded', { at_login: atLogin === true, explained: explained(stage), shortcut: shortcutKind() })
    for (const w of windowsOf('onboarding')) w.destroy()
    showPicker() // in area for a new user: Continue asked for it, and the toolbar alone leaves them guessing what comes next
  })
  ipcMain.handle('shell:countdown', (_e, on: unknown, from: unknown) => dispatch({ type: 'countdown', on: on === true, from: from === 'toolbar' ? 'toolbar' : 'overlay' }))
  ipcMain.handle('shell:start', (e, req: Partial<StartRequest> | null) => {
    const t = req?.target
    if (!t || !['display', 'window', 'area', 'device'].includes(t.kind)) return log('[shell] error: a start with no target refused')
    const from = BrowserWindow.fromWebContents(e.sender)
    const here = from ? displayIdOf(from) : activeDisplay().id
    // A window records on the display it was picked on, not the one the mouse went to during the countdown.
    const display = t.kind === 'area' || t.kind === 'display' ? t.displayId : t.kind === 'window' ? here : null
    const take: Take = { area: t.kind === 'area' ? { display: t.displayId, rect: t.rect } : null, display, home: display ?? here, at: toolbarBounds() }
    dispatch({ type: 'start', take, req })
  })
  ipcMain.handle('shell:draw', (_e, on?: unknown) => dispatch({ type: 'draw', on: typeof on === 'boolean' ? on : undefined }))
  ipcMain.handle('shell:shot', (_e, png: unknown, scale: unknown, marks: unknown) => {
    const image = (b: unknown): b is Uint8Array => b instanceof Uint8Array && b.byteLength < 512 << 20 && !!pngInfo(b)
    if (!image(png)) throw new Error(t('The screenshot is empty.'))
    const m = marks as { raw?: unknown; shapes?: unknown } | undefined
    const valid = !!m && image(m.raw) && Array.isArray(m.shapes) && m.shapes.length > 0 && m.shapes.every(isShape)
    return finishShot(png, Math.min(Math.max(Number(scale) || 1, 1), 4), valid ? (m as { raw: Uint8Array; shapes: Shape[] }) : undefined)
  })
  ipcMain.handle('shell:words', (_e, width: unknown, shared: unknown) => {
    const w = Math.ceil(Number(width))
    if (!(w > 0 && w <= 2000)) return
    words[shared ? 'shared' : 'apart'] = w
    resizeToolbar()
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
    if (ours(path) && isShot(path)) await copyImage(await readFile(path))
  })
  ipcMain.handle('shell:shot-save', async (_e, path: unknown) => {
    if (!ours(path) || !isShot(path)) return null
    const file = await writeShot(app.getPath('desktop'), await readFile(path))
    moveCapture(path, file) // Recent Captures follows it to the Desktop; Grip's copy goes
    return file
  })
  // Quick Look's, since app.getFileIcon looks icons up by file type: every .app gets the blank app icon.
  let finderIcon: Promise<string> | undefined
  ipcMain.handle('shell:finder-icon', () => (finderIcon ??= nativeImage.createThumbnailFromPath('/System/Library/CoreServices/Finder.app', { width: 32, height: 32 }).then((i) => i.toDataURL(), () => '')))
  ipcMain.handle('shell:shot-edit', async (_e, path: unknown) => {
    if (!ours(path) || !isShot(path)) return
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
    const file = join(dir, uniqueName(safeFileName(typeof name === 'string' ? name : '', t('Screenshot')), 'png', (n) => existsSync(join(dir, n))))
    await writeFile(file, styled(png, scale), { flag: 'wx' })
    return file
  })
  ipcMain.handle('shell:recent', async () =>
    (await recentRows()).map((r) => ('header' in r ? { header: true, label: r.header } : { id: r.path, label: r.label, icon: r.icon.toPNG({ scaleFactor: 2 }), card: r.card })),
  )
  ipcMain.handle('shell:reopen', (_e, path: unknown) => typeof path === 'string' && reopenCapture(path))
  // A page's recording call (a screenshot) failed: the alert, then the picker back; a permission to fix opens
  // onboarding, after the take when one records (O4).
  ipcMain.handle('shell:fail', (_e, error: unknown, title?: unknown) => dispatch(failure(error, typeof title === 'string' ? title : undefined)))
  ipcMain.handle('shell:shortcut', (e, keys: unknown) => {
    if (keys === null) return startTyping(e.sender)
    return typeof keys === 'string' && setRecordShortcut(keys) && (settings().borrowedShortcuts.length ? 'macos' : true)
  })
  ipcMain.on('shell:latin', (e) => {
    try {
      e.returnValue = native.latinLayout()
    } catch {
      e.returnValue = null // an addon older than this code: with no answer at all, the window would hang
    }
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
      menus.set(win, (menus.get(win) ?? 0) + 1)
      setEsc()
      // The click lands after the menu reports closed: settle on the next turn. Once per menu: its window
      // destroyed while it is open counts as closed too (D20). Electron calls back only once a menu still open
      // is dismissed, and never when the window was gone before the menu showed (MenuMac::PopupOnUI returns
      // early); Esc then stayed off for the process. scripts/smoke.ts menu proves it.
      let open = true
      const closed = () => {
        if (!open) return
        open = false
        win.off('closed', gone)
        const left = (menus.get(win) ?? 1) - 1
        if (left > 0) menus.set(win, left)
        else menus.delete(win)
        setEsc()
        setTimeout(() => done(picked), 0)
      }
      const gone = () => (open && log('[shell] a menu closed with its window'), closed())
      win.once('closed', gone)
      if (hidden) {
        // Nothing drawn: AppKit puts a menu on a screen whatever its window, and its tracking takes the next
        // click. The next STUDIO_PROMPT_ANSWERS label picks its item; with none it stays open, as one nobody
        // touches, and never calls back, Electron's worst case: only its window closing ends it.
        const flat = (l: PopupItem[]): PopupItem[] => l.flatMap((i) => [i, ...flat(i.submenu ?? [])])
        const answer = hiddenAnswer()
        const item = flat(items).find((i) => !i.separator && i.label === answer)
        log(`[shell] menu ${flat(items).filter((i) => i.label).map((i) => i.label).join(', ')} -> ${item?.label ?? 'left open'} (hidden run)`)
        if (item) setImmediate(() => ((picked = item.id ?? null), closed()))
        return
      }
      menuAt(win.getBounds())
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

  st = { ...st, showWidget: settings().showWidget }
  settingsListeners.push((s, prev) => {
    if (s.showWidget !== prev.showWidget) dispatch({ type: 'settings', showWidget: s.showWidget }) // D19: at once
    updateHelpers()
  })
  updateListeners.push(broadcast)
  // The engine's events (electron/recording.ts), in place of the toolbar's broadcasts.
  recordingEvents.on('state', (s: RecState) => {
    if (s === 'recording') ended = false
    dispatch({ type: 'engine', state: s, saving: !ended })
  })
  recordingEvents.on('bundle', (dir: string) => recWork?.update({ path: dir, label: basename(dir, '.grip') }))
  recordingEvents.on('finished', (bundle: string, end?: { reason?: string; message?: string }) => {
    ended = true
    const home = lastTake?.home ?? null
    dispatch({ type: 'finished' }) // the take, and its work, end first: the card's Edit opens it (D16)
    addCapture({ kind: 'recording', path: bundle, at: Date.now() })
    if (st.quitting) return
    showResult(`bundle=${encodeURIComponent(bundle)}`, home)
    // It stopped on its own (disk full, display unplugged, a write failed): say why.
    if (end?.reason && end.reason !== 'user') void alert(t('Grip had to stop recording.'), end.message ? localized(end.message) : t('Your recording is safe up to that point.'))
  })
  recordingEvents.on('cancelled', () => {
    ended = true
    if (st.engine === 'idle') dispatch({ type: 'engine', state: 'idle', saving: false }) // idle came first
  })
  recordingEvents.on('error', (message: string) => {
    ended = true
    dispatch({ type: 'fail', title: t('Grip could not save your recording.'), message: localized(message) })
    if (st.engine === 'idle') dispatch({ type: 'engine', state: 'idle', saving: false })
  })
  // Disk low, a device lost or failing: the recording goes on, and the user hears why.
  recordingEvents.on('warning', (w: { code?: string; message?: string }) => w?.message && notify(localized(w.message)))
  // The lock screen: none of our floating windows over it, and no countdown starting under it (D22).
  powerMonitor.on('lock-screen', () => dispatch({ type: 'lock', on: true }))
  powerMonitor.on('unlock-screen', () => dispatch({ type: 'lock', on: false }))
  // Recordings cut off by a crash or power loss, made whole at launch (capture repairs its own
  // files, projects rebuilds the rest): each opens in the editor, once, which says it was recovered.
  recoveredAtLaunch.then((list) => list.forEach((r) => openProject(r.path, { recovered: true })))
  if (!hidden) borrowShortcuts([]) // the ones a crash left off come back on (O1); hidden runs never touch them
  setRecordShortcut(settings().recordShortcut)
  quitSettled.push(() => borrowShortcuts([])) // quitting Grip gives macOS its shortcut back
  covered = displays()
  for (const e of ['display-added', 'display-removed', 'display-metrics-changed'] as const) {
    screen.on(e as 'display-added', () => {
      if (displays() === covered) return
      covered = displays()
      if (pickerOpen(st.phase) && toolbar) toolbar.setBounds(toolbarSpot(activeDisplay()))
      dispatch({ type: 'display' }) // a countdown on an overlay is over (D14), a drag too
      rebuildOverlays() // fresh ones for the new arrangement: the picker, or the backdrop of the area being recorded
    })
  }
}
