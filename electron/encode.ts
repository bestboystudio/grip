// Owner: export. The export encoder: the export window's frames, as Electron paints them, into the native VideoToolbox
// encoder (native/src/encode.rs), and its packets back to the window's export engine (src/lib/encode.ts, the engine's
// Encoders). Export windows render offscreen into a shared texture, so each paint hands main the window's IOSurface
// and nothing copies pixels to the CPU. The window draws each output frame on its canvas with the frame's index plus
// one in a strip under it (all black: no frame), so main encodes each frame once and in order however the compositor
// paces its paints, and the window learns when the compositor skipped one.
//   encode:probe(cfg) -> boolean              whether this Mac encodes cfg (the engine's fitEncoder asks at each size)
//   encode:open(cfg) -> void                  one session a window; the window takes the frame's size plus the strip
//   encode:frame(index) -> { next, packets }  once the frame was encoded (next > index), or once it must be drawn
//                                             again (next <= index): the compositor skipped it, or its paint never
//                                             came. Several frames wait at once: the window draws ahead of the answers.
//   encode:close() -> { packets }             the session's last packets
import { BrowserWindow, ipcMain, powerSaveBlocker, type IpcMainInvokeEvent, type OffscreenSharedTexture } from 'electron'
import type { EncoderConfig, Packet } from '../native/index.d.ts'
import { native } from './native.ts'
import { openWindow } from './windows.ts'
import { t } from '../src/shared/i18n.ts'

/** Px under the frame for its index (native/src/encode.rs STRIP). */
const STRIP = 8
/** A frame whose paint has not reached main in this long is drawn again (src/lib/encode.ts waits as long for the
 *  compositor): a compositor starved under load paints nothing for seconds and the export waits it out. */
const MISSED_MS = 1000
/** No frame painted in this long while frames are asked: the window stopped drawing, and the export fails plainly
 *  rather than as an encoder stall, which would start over in software for nothing. */
const DEAD_MS = 30_000
/** The compositor's frame rate, and so the export's ceiling: the window commits one frame per compositor frame. */
const FPS = 1000

interface Session {
  encoder: InstanceType<typeof native.ExportEncoder>
  width: number
  height: number
  gop: number // frames per chunk: each starts on a keyframe
  next: number // the frame to encode next
  missed: boolean // a paint showed a later frame than next, or next's paint never came: the window draws next again
  sent: number // frames in
  painted: number // when the last frame came, or the session opened
  got: number // packets out; the encoder holds the difference
  queue: Packet[] // packets out, for the next answer
  waiters: Array<{ index: number; resolve: (r: Reply) => void; reject: (e: Error) => void }> // frames asked, indexes climbing
  timer?: ReturnType<typeof setTimeout> // armed while a frame is awaited: fires when next's paint never comes
  error?: Error
}
type Reply = { next: number; packets: Packet[] }
/** Windows attach() made, by webContents id: their session, or null between sessions. */
const windows = new Map<number, Session | null>()
/** Awake while a session is open: an export in a napping app would paint a few frames a second. */
let awake = -1

/** A hidden export window (an export job or the prerender) that renders offscreen for the encoder. */
export function exportWindow(route: string): BrowserWindow {
  const win = openWindow(route, {
    show: false,
    width: 480,
    height: 320,
    useContentSize: true,
    enableLargerThanScreen: true,
    backgroundColor: '#000000', // opaque: the texture comes as bgra
    webPreferences: { backgroundThrottling: false, offscreen: { useSharedTexture: true, deviceScaleFactor: 1 } },
  })
  attach(win)
  return win
}

/** Make `win`, an offscreen window with shared textures, an encoder's: its paints feed the session its page opens. */
export function attach(win: BrowserWindow) {
  const wc = win.webContents
  windows.set(wc.id, null)
  wc.setFrameRate(FPS)
  wc.on('paint', (e) => paint(wc.id, e.texture))
  wc.once('destroyed', () => {
    forget(wc.id)
    windows.delete(wc.id)
  })
}

function paint(id: number, texture?: OffscreenSharedTexture) {
  if (!texture) return
  const s = windows.get(id)
  try {
    if (!s) return
    const { pixelFormat, visibleRect: r, handle } = texture.textureInfo
    if (pixelFormat !== 'bgra' || !handle.ioSurface || r.x || r.y || r.width !== s.width || r.height !== s.height + STRIP) return // before the window took the frame's size
    const tag = (s.encoder.tag(handle.ioSurface) ?? 0) - 1
    if (tag < s.next) return // no frame, a paint before the frame, or one the compositor repeated
    if (tag === s.next) {
      s.encoder.encode(handle.ioSurface, tag, tag % s.gop === 0)
      s.next++
      s.sent++
      s.painted = Date.now()
      arm(s)
    } else s.missed = true // the compositor skipped next
    answer(s)
  } catch (e) {
    if (s) {
      s.error = e as Error
      answer(s)
    }
  } finally {
    texture.release()
  }
}

/** Start the wait for next's paint over. */
function arm(s: Session) {
  clearTimeout(s.timer)
  s.timer = setTimeout(() => {
    if (!s.waiters.length) return
    if (Date.now() - s.painted > DEAD_MS) s.error = new Error(t('The export window stopped drawing: no frame in {s} s.', { s: DEAD_MS / 1000 }))
    s.missed = true
    answer(s)
  }, MISSED_MS)
}

function drain(s: Session) {
  const packets = s.encoder.packets()
  s.got += packets.length
  s.queue.push(...packets)
}

/** Answer the frames the window waits on: those encoded, or every one once the window must draw again. */
function answer(s: Session) {
  let n = s.waiters.findIndex((w) => w.index >= s.next)
  if (n < 0 || s.error || s.missed) n = s.waiters.length
  if (!n) return
  const due = s.waiters.splice(0, n)
  if (s.error) return due.forEach((w) => w.reject(s.error!))
  try {
    drain(s)
    const packets = s.queue.splice(0)
    due.forEach((w, i) => w.resolve({ next: s.next, packets: i ? [] : packets })) // in order: the first carries them
  } catch (e) {
    due.forEach((w) => w.reject(e as Error))
  }
}

/** Close the window's session, if one is open: its last packets. */
function end(id: number): Packet[] {
  const s = windows.get(id)
  if (!s) return []
  windows.set(id, null)
  clearTimeout(s.timer)
  s.error ??= new Error(t('The video encoder closed.'))
  answer(s) // a frame still waited on never comes
  if (awake >= 0 && ![...windows.values()].some(Boolean)) {
    powerSaveBlocker.stop(awake)
    awake = -1
  }
  return [...s.queue, ...s.encoder.close()]
}

/** end() for a session nobody reads anymore: its last packets, or its failure, go nowhere. */
function forget(id: number) {
  try {
    end(id)
  } catch {
    // gone either way
  }
}

function owner(e: IpcMainInvokeEvent): number {
  if (!windows.has(e.sender.id)) throw new Error('Not an export window.')
  return e.sender.id
}

function session(e: IpcMainInvokeEvent): Session {
  const s = windows.get(owner(e))
  if (!s) throw new Error('No video encoder is open.')
  return s
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function registerEncode() {
  ipcMain.handle('encode:probe', (_e, cfg: EncoderConfig) => native.probeEncoder(cfg)) // any window: the editor's menu asks
  ipcMain.handle('encode:open', (e, cfg: EncoderConfig & { first: number; gop: number }) => {
    const id = owner(e)
    forget(id) // a session the window left open
    BrowserWindow.fromWebContents(e.sender)!.setContentSize(cfg.width, cfg.height + STRIP)
    const { first, gop, ...c } = cfg
    windows.set(id, { encoder: new native.ExportEncoder(c), width: c.width, height: c.height, gop, next: first, missed: false, sent: 0, painted: Date.now(), got: 0, queue: [], waiters: [] })
    if (awake < 0) awake = powerSaveBlocker.start('prevent-app-suspension')
  })
  ipcMain.handle('encode:frame', async (e, index: number): Promise<Reply> => {
    const s = session(e)
    // The encoder holds at most this many frames, a few for its reordering and a pipeline, within 256 MB of NV12.
    // ponytail: polled every ms; a callback from the encoder's output would wake this exactly.
    const held = Math.max(4, Math.min(32, Math.floor(256e6 / (s.width * s.height * 1.5))))
    while (s.sent - s.got > held && !s.error) {
      await sleep(1)
      drain(s)
    }
    return new Promise<Reply>((resolve, reject) => {
      if (s.missed && index === s.next) s.missed = false // the window draws the missed frame again: the wait starts over
      s.waiters.push({ index, resolve, reject })
      arm(s)
      answer(s)
    })
  })
  ipcMain.handle('encode:close', (e): { packets: Packet[] } => (session(e), { packets: end(e.sender.id) }))
}
