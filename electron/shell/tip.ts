// Owner: app-shell. Tooltips for the panels no bigger than their bar, the toolbar and the recording controls.
// The bubble has no room in them, and macOS shows a panel's native tooltips late or never, so their
// src/ui/tooltip.ts sends each hover here, and a click-through window over the panel's work area draws the
// bubble outside it (src/windows/tip/Tip.svelte), as the shared tooltip draws it in any other window.
// Invoke (panel -> main):
//   tip:op(id, rect, op, request)   an anchor of the panel was hovered, focused, left, pressed, or relabeled;
//                                   rect is where it is in the page
// Invoke (tip window -> main):
//   tip:ready                       its page listens: the ops sent while it loaded go to it now
import { BrowserWindow, ipcMain, screen, type Point, type Rectangle } from 'electron'
import { hidden, openWindow, protect, reveal } from '../windows.ts'
import { quitIsConfirmed } from '../work.ts'
import { log } from '../log.ts'

let tip: BrowserWindow | null = null
let waiting: unknown[][] | null = [] // ops for the page while it loads; null once it listens
let owner: BrowserWindow | null = null
let poll: ReturnType<typeof setInterval> | undefined

function tipWindow() {
  if (tip && !tip.isDestroyed()) return tip
  waiting = []
  tip = openWindow('tip', { type: 'panel', frame: false, transparent: true, hasShadow: false, roundedCorners: false, focusable: false, resizable: false, show: false })
  tip.setIgnoreMouseEvents(true)
  protect(tip, 3) // over the panels
  return tip
}

/** The panel hid, moved, or closed: its bubble goes at once, and the window with it unless it only moved. */
function dismiss(hide: boolean) {
  clearInterval(poll)
  if (!tip || tip.isDestroyed()) return
  waiting = waiting && []
  if (!waiting) tip.webContents.send('tip:op', '', null, 'dismiss')
  if (hide) tip.hide()
}
const onMove = () => dismiss(false)
const onHide = () => dismiss(true)

function follow(w: BrowserWindow) {
  if (owner === w) return
  if (owner && !owner.isDestroyed()) owner.off('move', onMove).off('hide', onHide).off('closed', onHide)
  owner = w.on('move', onMove).on('hide', onHide).on('closed', onHide)
}

const inside = (p: Point, r: Rectangle) => p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height

export function registerTip() {
  ipcMain.handle('tip:ready', (e) => {
    if (e.sender !== tip?.webContents) return
    for (const op of waiting ?? []) e.sender.send('tip:op', ...op)
    waiting = null
  })
  ipcMain.handle('tip:op', (e, id: number, rect: Rectangle, op: string, request: unknown) => {
    const from = BrowserWindow.fromWebContents(e.sender)
    // Nothing once a quit is decided: it closes every window, and a tip window made after that (the recording
    // controls' buttons each hide their tooltip as the take ends) kept the quit from ever ending.
    if (!from || from.isDestroyed() || quitIsConfirmed()) return
    let w = tipWindow()
    const b = from.getContentBounds()
    const area = screen.getDisplayMatching(b).workArea
    const key = `${e.sender.id}:${id}`
    const at = { ...rect, x: rect.x + b.x - area.x, y: rect.y + b.y - area.y }
    const send = (o: string) => (waiting ? waiting.push([key, at, o, request]) : !w.isDestroyed() && w.webContents.send('tip:op', key, at, o, request))
    const place = () => {
      if (JSON.stringify(w.getBounds()) !== JSON.stringify(area)) w.setBounds(area)
      return w.isVisible() || reveal(w, false)
    }
    if (op === 'show' || op === 'focus') {
      // Off the user's Space (reveal), a fresh one takes its place: shown again, it would stay off it.
      if (!place()) {
        log('[shell] a fresh tooltip window takes its place')
        w.destroy()
        w = tipWindow()
        place()
      }
      follow(from)
    }
    send(op)
    if (op !== 'rerun') clearInterval(poll)
    // Over the drag regions around a panel's buttons its page never hears the pointer leave one, out of the
    // panel included, so the bubble would stay: main watches the pointer leave the hovered anchor. A hidden
    // run's pointer is the user's, nowhere near its panels.
    if (op !== 'show' || hidden) return
    const screenRect = { ...rect, x: rect.x + b.x, y: rect.y + b.y }
    poll = setInterval(() => {
      if (inside(screen.getCursorScreenPoint(), screenRect)) return
      clearInterval(poll)
      send('hide')
    }, 100)
  })
}
