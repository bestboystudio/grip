// Owner: app-shell. Window factory and routes. Every window loads the same renderer bundle with a
// hash route: #/editor?project=<path>, #/recorder, #/widget, #/area, #/camera, #/notes, #/onboarding, #/export,
// #/result, #/grant, #/demo, #/update.
// Windows remember their position per display, come back on screen when a display goes away, and
// drive the dock icon: it shows while a normal window is open, and hides during a recording.
import { app, BrowserWindow, dialog, screen, systemPreferences, type BrowserWindowConstructorOptions, type MessageBoxOptions, type Point } from 'electron'
import { join } from 'node:path'
import { native } from './native.ts'
import { log } from './log.ts'
import { fit, place, reachable, type Rect } from './shell/bounds.ts'
import { setSettings, settings } from './shell/settings.ts'

const preload = join(import.meta.dirname, 'preload.cjs')
// Editor: traffic lights centered on its own 40 px title bar (14 px lights at y 13), opaque so resizing never flashes.
const editorWindow: BrowserWindowConstructorOptions = {
  titleBarStyle: 'hiddenInset', trafficLightPosition: { x: 12, y: 13 }, backgroundColor: '#111110', minWidth: 900, minHeight: 600,
}
/** STUDIO_HIDDEN=1: never show windows (agents and tests inspect them over CDP). */
export const hidden = !!process.env.STUDIO_HIDDEN
const answers = hidden ? (process.env.STUDIO_PROMPT_ANSWERS ?? '').split(',').filter(Boolean) : []
/** A hidden run's next scripted answer to a prompt or a menu (STUDIO_PROMPT_ANSWERS), in the order they ask. */
export const hiddenAnswer = () => answers.shift()

/** Window kind = route name. Normal windows show the dock icon; the rest float over the screen. */
const NORMAL = new Set(['editor', 'export', 'onboarding', 'recorder', 'dev'])
/** Kinds whose position is remembered per display. */
const REMEMBER = new Set(['editor', 'notes']) // the toolbar and camera bubble keep their own spots, and the widget takes the toolbar's (shell/recorder.ts)
const kinds = new WeakMap<BrowserWindow, string>()
/** When each window was made: a panel shows off the user's Space once a Space came after it (reveal). */
const made = new WeakMap<BrowserWindow, number>()

export const kindOf = (w: BrowserWindow) => kinds.get(w)
export const windowsOf = (kind: string) => BrowserWindow.getAllWindows().filter((w) => kinds.get(w) === kind)
/** The display the user is working on: the one under the mouse. */
export const activeDisplay = () => screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
const workAreas = () => screen.getAllDisplays().map((d) => d.workArea)

/** Opens on the display of `opts.x/y` when given, else the active one; a remembered position there wins. */
export function openWindow(route: string, opts: BrowserWindowConstructorOptions = {}) {
  const kind = route.split('?')[0]
  const size = { width: opts.width ?? 1280, height: opts.height ?? 820 }
  const display = opts.x === undefined || opts.y === undefined ? activeDisplay() : screen.getDisplayMatching({ x: opts.x, y: opts.y, ...size })
  const saved = REMEMBER.has(kind) ? settings().windows[`${kind}@${display.id}`] : undefined
  const bounds = saved && reachable(saved, workAreas()) ? saved : opts.x === undefined ? place(size, display.workArea) : {}
  if (opts.show !== false) dockFor(kind) // it shows, and activates Grip, as it is made
  const win = new BrowserWindow({
    ...size,
    backgroundColor: '#00000000',
    ...(route.startsWith('editor') ? editorWindow : {}),
    ...opts,
    ...bounds,
    ...(hidden ? { show: false, paintWhenInitiallyHidden: true } : {}),
    webPreferences: { preload, sandbox: true, contextIsolation: true, ...opts.webPreferences, ...(hidden ? { backgroundThrottling: false } : {}) },
  })
  kinds.set(win, kind)
  made.set(win, Date.now())
  if (opts.resizable === false) keepFixed(win)
  if (REMEMBER.has(kind)) {
    const remember = () => {
      const b = win.getBounds()
      setSettings({ windows: { ...settings().windows, [`${kind}@${screen.getDisplayMatching(b).id}`]: b } })
    }
    win.on('moved', remember)
    win.on('resized', remember)
  }
  for (const e of ['show', 'hide', 'closed'] as const) win.on(e as 'show', () => setImmediate(updateDock))
  const dev = process.env.VITE_DEV_SERVER_URL
  if (dev) win.loadURL(`${dev}#/${route}`)
  else win.loadFile(join(import.meta.dirname, '../dist/index.html'), { hash: `/${route}` })
  return win
}

/** The first screen capture in a process (a still, a screenshot, or a recording) has ReplayKit re-set the
 *  style mask of every window of ours: a frameless one that is not resizable turns resizable and grows
 *  by a title bar, its bottom edge kept. The toolbar came up 96 points tall instead of 64, its edges
 *  draggable. It goes back as it was in the same turn, so the window server never shows it grown. */
function keepFixed(win: BrowserWindow) {
  let last = win.getBounds()
  const check = () => {
    if (!win.isResizable()) return void (last = win.getBounds())
    win.setResizable(false)
    win.setBounds(last)
  }
  win.on('resize', check)
  win.on('move', check)
}

/** Send to every live window (windows close mid-loop while quitting). */
export function sendAll(channel: string, ...args: unknown[]) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && !w.webContents.isDestroyed()) w.webContents.send(channel, ...args)
}

/** STUDIO_FAKE_OFF_SPACE=<kind,...>: in a hidden run, the first window of each kind named shows off the
 *  user's Space (scripts/smoke.ts moved). */
const offSpace = new Set(hidden ? (process.env.STUDIO_FAKE_OFF_SPACE ?? '').split(',') : [])
/** Show a window unless running hidden. `focus: false` keeps the frontmost app frontmost. It is on screen
 *  at once, not once the work after it in this turn is done. False when a floating panel showed off the
 *  Space the user is looking at: a panel is on every Space there was when it was made, and on a desktop
 *  made since, the toolbar showed on the others and the shortcut seemed to do nothing until a restart.
 *  Showing it again never puts it there, nor does pulling it over as a window that moves to the active
 *  Space; a fresh one is on every Space there is, so the long-lived ones make one (recorder.ts
 *  freshToolbar, tip.ts). Asked once shown, since a hidden window answers for the Spaces it would join. */
export function reveal(win: BrowserWindow, focus = true): boolean {
  const kind = kinds.get(win) ?? ''
  const here = hidden ? !offSpace.delete(kind) : showHere(win, focus)
  if (here) return true
  const age = Math.round((Date.now() - (made.get(win) ?? Date.now())) / 1000)
  log(`[shell] the ${kind} window showed off this Space, ${age} s after it was made`)
  for (const f of offSpaceListeners) f(kind, age)
  return false
}
/** Called with each panel that showed off the user's Space and its age in seconds: the usage counts. */
export const offSpaceListeners: Array<(kind: string, age: number) => void> = []
/** Show `win`, and whether it is on the Space the user is looking at. */
function showHere(win: BrowserWindow, focus: boolean): boolean {
  dockFor(kinds.get(win) ?? '')
  if (focus && !levels.has(win)) release() // asked for: it takes the key, wherever it is
  if (focus) win.show()
  else win.showInactive()
  const here = !levels.has(win) || native.onActiveSpace(win.getNativeWindowHandle())
  native.commitWindows()
  return here
}

// ---- Dock ----

let dialogs = 0

/** The dock icon shows while a normal window is open, recording or not: a window on screen with no icon
 *  to switch back to it reads as Grip gone. The dock icon goes through the activation policy, never app.dock.show(): with Grip active, that brings
 *  the Dock forward first, which left its first icon, Finder, highlighted after a recording opened the
 *  editor. The policy turns regular before a normal window shows (dockFor): turned regular after the
 *  window activates Grip, macOS keeps the other app's menu bar. Setting the policy Grip has already does
 *  nothing, so it is set each time, never cached: macOS can change it too (opening Grip from Finder). */
function dock(want: boolean) {
  if (app.dock) app.setActivationPolicy(want && !aside ? 'regular' : 'accessory')
}
function dockFor(kind: string) {
  if (hidden || !NORMAL.has(kind)) return
  if (kind !== 'recorder') aside = null // it takes the user to its own Space; the toolbar floats over this one
  dock(true)
}

/** Where a menu of ours opened over another app's fullscreen window: no dock icon while that display shows it. */
let aside: Point | null = null
/** Call before a menu of ours pops up at `at`. macOS shows the menus of an app with a dock icon on that app's
 *  own Spaces only: over another app's fullscreen window, the toolbar's menus opened out of sight and took
 *  every click until one closed them. An app without the icon has its menus where the user is. The icon comes
 *  back once the display leaves that Space, Grip comes forward, or a normal window or a dialog shows, not as
 *  the menu closes: turned regular over the fullscreen window, macOS takes the user to Grip's own Space. */
export function menuAt(at: Point) {
  if (hidden || !overFullscreen(at)) return
  aside = { x: at.x, y: at.y }
  dock(false)
}
/** The display at `at` shows another app's fullscreen window. Over one of ours, menus show as they are. */
function overFullscreen(at: Point): boolean {
  const { id } = screen.getDisplayNearestPoint(at)
  const ours = (w: BrowserWindow) => !w.isDestroyed() && w.isFullScreen() && screen.getDisplayMatching(w.getBounds()).id === id && native.onActiveSpace(w.getNativeWindowHandle())
  return native.onFullscreenSpace(id) && !BrowserWindow.getAllWindows().some(ours)
}
/** The user went to another Space, or Grip came forward: the dock icon a menu took comes back. */
export function watchSpaces() {
  const back = () => aside && updateDock()
  systemPreferences.subscribeWorkspaceNotification('NSWorkspaceActiveSpaceDidChangeNotification', back)
  app.on('did-become-active', back)
}

export function updateDock() {
  if (aside && (dialogs > 0 || app.isActive() || !overFullscreen(aside))) aside = null
  dock(dialogs > 0 || BrowserWindow.getAllWindows().some((w) => !w.isDestroyed() && w.isVisible() && NORMAL.has(kinds.get(w) ?? '')))
}

// ---- Floating windows and prompts ----

/** Each floating window's level within `screen-saver`, so a prompt can lower them and put them back. */
const levels = new WeakMap<BrowserWindow, number>()

/** Recording UI floats over everything, on every Space and over fullscreen apps, and stays out of
 *  screenshots. A panel floats over fullscreen apps without Electron hiding the dock icon for it (updateDock
 *  owns that icon), and stays when the user hides other apps: the recording controls must not go with them.
 *  A release keeps it out of other apps' captures and screen shares too. A dev run lets them in, so a
 *  released Grip (another app to the dev run's Electron) or any recorder can film the picker at work.
 *  ScreenCaptureKit ignores sharingType on recent macOS, so the capture engine also excludes this app. */
export function protect(win: BrowserWindow, level: number) {
  levels.set(win, level)
  win.setContentProtection(app.isPackaged)
  win.setAlwaysOnTop(true, 'screen-saver', level)
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true })
  native.keepOnHide(win.getNativeWindowHandle())
  win.on('focus', guardKey)
  win.on('blur', () => setImmediate(unguardKey)) // after AppKit picked the next key window
}

/** Windows kept from taking the key while a floating panel holds it (guardKey). */
const guarded = new Set<BrowserWindow>()

/** A floating panel of ours took the keyboard. When it goes, AppKit hands the key to the next window of
 *  the active app, and the window server switches to the Space of its key window: Grip active in its
 *  editor, the user swiped to another desktop and took a screenshot, and the picker closing pulled them
 *  back to the editor, a fullscreen one filling the screen. So while a panel holds the key, no window of
 *  ours on another Space can take it; one on this Space gets it back, as before the pick. */
function guardKey() {
  for (const w of BrowserWindow.getAllWindows()) {
    if (w.isDestroyed() || levels.has(w) || !w.isFocusable() || native.onActiveSpace(w.getNativeWindowHandle())) continue
    w.setFocusable(false)
    guarded.add(w)
  }
}
/** The panel let go of the key, to another app's window or to none: the windows are themselves again,
 *  unless another panel of ours holds it now (the toolbar borrowing it from an overlay). */
function unguardKey() {
  const k = BrowserWindow.getFocusedWindow()
  if (k && !k.isDestroyed() && levels.has(k)) return
  release()
}
function release() {
  for (const w of guarded) if (!w.isDestroyed()) w.setFocusable(true)
  guarded.clear()
}

/** A modal the user cannot miss: Grip comes forward with its dock icon (an accessory app's alert stays
 *  behind the frontmost app), and every floating window of ours drops below the modal panel level while it
 *  is open, so the picker's shade or a recording's dim backdrop never covers it. The answer is
 *  the button's index. Hidden runs (agents, tests) log it and answer `unattended`, or the next button
 *  STUDIO_PROMPT_ANSWERS names (comma-separated labels; scripts/smoke.ts cancels a quit with it). */
export async function prompt(opts: MessageBoxOptions, unattended = opts.cancelId ?? 0, parent?: BrowserWindow): Promise<number> {
  if (hidden) {
    const asked = opts.buttons?.indexOf(hiddenAnswer() ?? '') ?? -1
    const response = asked >= 0 ? asked : unattended
    log(`[prompt] ${opts.message} ${opts.detail ?? ''} -> ${opts.buttons?.[response] ?? 'OK'} (hidden run)`)
    return response
  }
  const lowered = BrowserWindow.getAllWindows().filter((w) => !w.isDestroyed() && levels.has(w))
  for (const w of lowered) w.setAlwaysOnTop(true, 'floating')
  try {
    const { response } = await withDock(() => {
      app.focus({ steal: true })
      return parent && !parent.isDestroyed() ? dialog.showMessageBox(parent, opts) : dialog.showMessageBox(opts)
    })
    log(`[prompt] ${opts.message} -> ${opts.buttons?.[response] ?? 'OK'}`)
    return response
  } finally {
    for (const w of lowered) if (!w.isDestroyed()) w.setAlwaysOnTop(true, 'screen-saver', levels.get(w))
  }
}

/** A dialog the user asked for keeps the dock icon, and with it the menu bar, from before Grip comes
 *  forward to show it until `show` (which opens what the user picked) is done. */
export async function withDock<T>(show: () => Promise<T>): Promise<T> {
  dialogs++
  updateDock()
  try {
    return await show()
  } finally {
    dialogs--
    updateDock()
  }
}

// ---- Displays ----

/** Bring every window whose display went away (or shrank) back where the user can reach it. */
export function rescueWindows() {
  const areas = workAreas()
  const home = screen.getPrimaryDisplay()
  for (const win of BrowserWindow.getAllWindows()) {
    const kind = kinds.get(win)
    if (win.isDestroyed() || kind === 'area' || reachable(win.getBounds(), areas)) continue
    const saved: Rect | undefined = settings().windows[`${kind}@${home.id}`]
    win.setBounds(saved && reachable(saved, areas) ? saved : fit(win.getBounds(), home.workArea))
  }
}

export function watchDisplays() {
  for (const e of ['display-removed', 'display-metrics-changed'] as const) screen.on(e as 'display-removed', () => setImmediate(rescueWindows))
}
