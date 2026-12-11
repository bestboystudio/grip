// Owner: export. The export engine's encoder in the app (src/engine/export/index.ts Encoders): main's native VideoToolbox
// encoder (electron/encode.ts), fed from this window's own GPU surface. The export window renders offscreen, and main
// receives the window as a texture on every paint, so the window is the frame: the engine's canvas fills it, and under
// the canvas sits a strip of STRIP px with the frame's index plus one as 32 cells, bit c a white cell c, which main reads
// to know which frame a paint holds and crops off before the encoder. A strip all black names no frame: what the window
// paints before a frame, the page under an empty canvas included, goes nowhere. add() commits one frame to the
// compositor; main's answer, that it was encoded or that it must be drawn again, comes while the frames after it draw.
import { invoke } from './ipc.ts'
import type { Encoders } from '../engine/export/index.ts'

const STRIP = 8
const CELLS = 32
/** Frames in flight: the compositor paints one and main confirms it while the next ones draw. A skipped frame costs
 *  this many drawn again. */
const AHEAD = 4
/** How long a frame waits for the compositor before main hears of it anyway (electron/encode.ts MISSED_MS): under
 *  load, a starved compositor paints nothing for seconds, and main asks for the frame again once it wakes. */
const MISSED_MS = 1000

let frame: HTMLCanvasElement | undefined
let strip: CanvasRenderingContext2D | undefined

export const encoders: Encoders = {
  can: (cfg) => invoke('encode:probe', cfg),
  canvas(width, height) {
    document.documentElement.style.overflow = 'hidden' // nothing else may move the frame
    frame?.remove()
    strip?.canvas.remove()
    frame = place(width, height, 0)
    strip = place(width, STRIP, height).getContext('2d')!
    strip.canvas.style.background = '#000' // no frame yet, whatever the page shows
    return frame
  },
  async open(cfg, onPacket) {
    tag(-1) // the last session's frame, still on the strip, is no frame of this one
    await committed()
    await invoke('encode:open', cfg)
    // Packets go on as each answer lands, in order: a chunk waiting on its last packet never waits on the next add().
    const take = (r: { next: number; packets: Parameters<typeof onPacket>[0][] }) => {
      for (const p of r.packets) onPacket(p)
      return r.next
    }
    let pending: Array<{ index: number; next: Promise<number> }> = []
    return {
      async add(index, last) {
        tag(index)
        await Promise.race([committed(), new Promise((r) => setTimeout(r, MISSED_MS))])
        const next = invoke('encode:frame', index).then(take)
        next.catch(() => {}) // one left behind by a skipped frame, or by the session's end, fails nothing on its own
        pending.push({ index, next })
        // The oldest answers say whether the compositor skipped a frame: from there on, every frame draws again.
        while (pending.length > (last ? 0 : AHEAD - 1)) {
          const p = pending.shift()!
          const next = await p.next
          if (next <= p.index) {
            pending = [] // answered with the same next, their packets taken as they land
            return next
          }
        }
        return index + 1
      },
      async close() {
        take(await invoke('encode:close'))
      },
    }
  },
}

/** Once what the canvases show is the compositor's: the frame commits in the task of a rAF, and the next draw
 *  waits for a new task, or it would replace it. A paused compositor holds this for as long as it pauses. */
async function committed() {
  await new Promise(requestAnimationFrame)
  await new Promise((r) => setTimeout(r))
}

function place(width: number, height: number, top: number) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  c.style.cssText = `position:fixed;left:0;top:${top}px;width:${width}px;height:${height}px;z-index:1`
  document.body.append(c)
  return c
}

/** The index into the strip, plus one so that -1, no frame, is all black: main reads each cell's center
 *  (native/src/encode.rs tag). */
function tag(index: number) {
  const s = strip!
  const cell = Math.floor(s.canvas.width / CELLS)
  s.fillStyle = '#000'
  s.fillRect(0, 0, s.canvas.width, STRIP)
  s.fillStyle = '#fff'
  for (let c = 0; c < CELLS; c++) if (((index + 1) >>> c) & 1) s.fillRect(c * cell, 0, cell, STRIP)
}
