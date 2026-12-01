// The README hero: a raw 5.2 s take of a deployments dashboard that loops without a seam. It opens and
// ends on the same frame, the cursor resting by the top build's Ready status. The cursor flies to Deploy
// and clicks, which rebuilds that build in place, then sweeps back to its status in one arc, where Ready lands.
import type { Demo } from '../make.ts'
import { click, glide, pointer, type Pt } from '../input.ts'
import { smooth } from '../../../src/shared/demo.ts'
import { readableLevel } from '../../../src/engine/scene.ts'

const T = { leave: 0.4, deploy: 1.15, click: 1.2, sweep: [2.1, 3.2], ready: 3.6, end: 5.2 }
const DEPLOY = { x0: 1267, x1: 1403, y0: 172, y1: 217 }
const AT_DEPLOY: Pt = [1335, 196]
const STATUS: Pt = [650, 334] // right of Ready, clear of its text
// Back from Deploy: down onto the build's row, then along it to its status, one arc with no stop.
const ARC: Pt[] = [AT_DEPLOY, [1330, 430], [1000, 378], STATUS]
const arc = (p: number): Pt => {
  const w = [(1 - p) ** 3, 3 * (1 - p) ** 2 * p, 3 * (1 - p) * p * p, p ** 3]
  return [0, 1].map((k) => w.reduce((s, c, i) => s + c * ARC[i][k], 0)) as Pt
}
const fly = glide([[0, ...STATUS], [T.leave, ...STATUS], [T.deploy, ...AT_DEPLOY]])
const at = (t: number): Pt => (t < T.sweep[0] ? fly(t) : arc(smooth(Math.min(1, (t - T.sweep[0]) / (T.sweep[1] - T.sweep[0])))))

export default {
  name: 'Deployments hero',
  width: 1440,
  height: 900,
  duration: T.end,
  script: { click: { down: T.click, up: T.click + 0.1 }, ready: T.ready, tick: (T.ready - T.click) / 12 },
  events: () => [
    ...pointer(at, T.end, ([x, y]) => (x >= DEPLOY.x0 && x <= DEPLOY.x1 && y >= DEPLOY.y0 && y <= DEPLOY.y1 ? 'pointer' : 'arrow')),
    ...click(T.click, at(T.click)),
  ],
  // The GIF's edits: the auto zoom Grip makes, at the take's readable level. The camera pushes in on Deploy
  // 0.28 s before the click, stays in as the cursor goes on to point at the build, following it there,
  // holds 1.3 s once it rests, and is out before the take loops.
  edit(p) {
    Object.assign(p.style, { background: { kind: 'wallpaper', id: 'midnight-painting' }, padding: 56, radius: 14, shadow: 0.4, screenAnimation: 'focused' })
    Object.assign(p.style.cursor, { size: 2, hideIdle: false })
    p.zooms = [{ id: 'deploy', start: T.click - 0.28, end: T.sweep[1] + 1.3, level: readableLevel(p), target: { kind: 'cursor' }, enabled: true, auto: true }]
    p.autoZoomed = true
  },
} satisfies Demo
