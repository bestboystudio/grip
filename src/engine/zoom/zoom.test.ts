import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { autoLook, createProject, type CameraPosition, type Clip, type Project, type Zoom } from '../../shared/project.ts'
import { parseEvents, type InputEvent } from '../../shared/events.ts'
import { layoutOf, outputSize, prepare, sceneAt, type View } from '../scene.ts'
import { coverRatio, layoutAt } from '../layout.ts'
import { cursorPoint as cursorAt } from '../motion/index.ts'
import { applyEdits } from '../../shared/edits.ts'
import { glide } from '../../shared/demo.ts'
import { timeMap } from '../../shared/timemap.ts'
import { autoZoomOnce, generateAutoZooms, lookOf, loupesAcross, loupesAt, setAutoZoom, viewAt, zoomProblems } from './index.ts'
import { easeCamera, easeGlide } from '../motion/spring.ts'

const SCREEN = { file: 'sources/screen.mp4', width: 2880, height: 1800, fps: 30, scale: 2 }
const CAMERA = { file: 'sources/camera.mp4', width: 1280, height: 720, fps: 30, scale: 1 }
const zoom = (z: Partial<Zoom>): Zoom => ({ id: Math.random().toString(36).slice(2), start: 0, end: 1, level: 2, target: { kind: 'cursor' }, enabled: true, ...z })
const point = (x: number, y: number) => ({ kind: 'point' as const, x, y })

/** Cursor moves at 120 Hz through [t, x, y] waypoints (screen px), linear in between. */
function moves(path: Array<[number, number, number]>): InputEvent[] {
  const out: InputEvent[] = []
  for (let i = 0; i + 1 < path.length; i++) {
    const [t0, x0, y0] = path[i]
    const [t1, x1, y1] = path[i + 1]
    for (let t = t0; t < t1; t += 1 / 120) {
      const p = (t - t0) / (t1 - t0)
      out.push({ t, type: 'move', x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p })
    }
  }
  return out
}

/** Auto zoom on at `level`, planned for the Focused style. */
const auto = (level = 2, enabled = true) => ({ autoZoom: { enabled, level }, screenAnimation: 'focused' as const })

function setup(zooms: Zoom[], events: InputEvent[] = [], o: { width?: number; height?: number; duration?: number; clips?: Clip[]; project?: Project } = {}) {
  const project = o.project ?? createProject('t', { duration: o.duration ?? 20, screen: SCREEN, events: 'sources/events.jsonl' })
  project.zooms = zooms
  if (o.clips) project.clips = o.clips
  const p = prepare({ project, events, transcript: null, width: o.width ?? 1920, height: o.height ?? 1200 })
  const view = (t: number) => viewAt(p.zoom, t)
  const screen = (t: number) => layoutAt(p.layout, t).screen!.rect
  /** No background shows: every corner of the view lies inside the shown screen's rounded rect. */
  const covered = (t: number, W = 1920, H = 1200) => {
    const { visible: r, radius } = layoutAt(p.layout, t).screen!
    const v = visible(view(t), W, H)
    return [[v.x0, v.y0], [v.x1, v.y0], [v.x0, v.y1], [v.x1, v.y1]].every(([x, y]) => {
      const cx = Math.min(Math.max(x, r.x + radius), r.x + r.w - radius)
      const cy = Math.min(Math.max(y, r.y + radius), r.y + r.h - radius)
      return x >= r.x - 0.5 && x <= r.x + r.w + 0.5 && y >= r.y - 0.5 && y <= r.y + r.h + 0.5 && Math.hypot(x - cx, y - cy) <= radius + 0.5
    })
  }
  /** The largest share of the view's width or height that lies past the shown screen. */
  const past = (t: number, W = 1920, H = 1200) => {
    const r = layoutAt(p.layout, t).screen!.visible
    const v = visible(view(t), W, H)
    return Math.max(Math.max(r.x - v.x0, v.x1 - r.x - r.w, 0) / (v.x1 - v.x0), Math.max(r.y - v.y0, v.y1 - r.y - r.h, 0) / (v.y1 - v.y0))
  }
  return { p, view, screen, covered, past }
}

/** The part of the unzoomed output a view shows. */
function visible(v: View, W = 1920, H = 1200) {
  const hw = W / (2 * v.scale)
  const hh = H / (2 * v.scale)
  return { x0: v.center.x - hw, x1: v.center.x + hw, y0: v.center.y - hh, y1: v.center.y + hh, hw, hh }
}
const frames = (from: number, to: number, fps = 30) => Array.from({ length: Math.round((to - from) * fps) + 1 }, (_, i) => from + i / fps)
/** The one lens showing at t, or null. */
function loupeAt(z: Parameters<typeof loupesAt>[0], t: number) {
  const ls = loupesAt(z, t)
  assert.ok(ls.length <= 1, `one lens at t=${t}`)
  return ls[0] ?? null
}
const near = (a: number, b: number, eps: number, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b} ±${eps} ${msg}`)

test('a zoom at output 0 starts zoomed in; a later one moves in and out on the camera curve', () => {
  let { view } = setup([zoom({ start: 0, end: 3, target: point(0.5, 0.5) })])
  near(view(0).scale, 2, 1e-4)
  ;({ view } = setup([zoom({ start: 2, end: 6, target: point(0.5, 0.5) })]))
  near(view(0).scale, 1, 1e-6)
  // 2x moves the frame's edges half a view: 0.6 s each way, in log scale, in as out.
  for (const u of [0, 0.1, 0.25, 0.5, 0.75, 0.9]) {
    near(Math.log2(view(2 + 0.6 * u).scale), easeCamera(u), 2e-3, `in at ${u}`)
    near(Math.log2(view(6 + 0.6 * u).scale), 1 - easeCamera(u), 2e-3, `out at ${u}`)
  }
  // It sets off from rest, and is 90% of the way by 0.33 s.
  assert.ok(Math.log2(view(2 + 1 / 60).scale) < 0.01, `in by ${Math.log2(view(2 + 1 / 60).scale)} after one frame`)
  near(Math.log2(view(2 + 0.33).scale), 0.9, 0.01, 'in at 0.33 s')
  // Each move comes to rest where it lands: no carry past it and back.
  for (const t of frames(2.62, 4, 60)) near(view(t).scale, 2, 1e-6, `held in at ${t}`)
  for (const t of frames(6.62, 8, 60)) near(view(t).scale, 1, 1e-6, `held out at ${t}`)
  // The smooth style takes twice as long.
  const project = createProject('t', { duration: 12, screen: SCREEN, events: 'sources/events.jsonl' })
  project.style.screenAnimation = 'smooth'
  ;({ view } = setup([zoom({ start: 4, end: 8, target: point(0.5, 0.5) })], [], { project }))
  near(Math.log2(view(8 + 0.6).scale), 1 - easeCamera(0.5), 2e-3, 'smooth: half the way out at 0.6 s')
})

test('pure: any frame alone equals the same frame rendered in sequence', () => {
  const events = [...moves([[0, 400, 400], [4, 2400, 1400], [8, 600, 1500], [12, 2700, 200], [20, 1400, 900]]), { t: 5, type: 'down', x: 1800, y: 1450, button: 'left' } as InputEvent]
  const zooms = [
    zoom({ start: 0, end: 3 }),
    zoom({ start: 4, end: 9, level: 2.5 }),
    zoom({ start: 5, end: 7, level: 3.5, target: point(0.6, 0.7) }),
    zoom({ start: 9.4, end: 11, target: point(0.9, 0.1) }),
    zoom({ start: 13, end: 15, instant: true }),
    zoom({ start: 16, end: 18, mode: 'loupe' }),
    zoom({ start: 18, end: 19, mode: 'loupe', level: 3, size: 150, target: point(0.2, 0.8) }),
    zoom({ start: 19, end: 19.6, mode: 'loupe', instant: true }),
    zoom({ start: 17, end: 18.5, mode: 'loupe', size: 120, target: point(0.7, 0.2) }),
  ]
  const ts = frames(0, 20, 60)
  const a = setup(zooms, events)
  const seq = ts.map((t) => [a.view(t), loupesAt(a.p.zoom, t)])
  const b = setup(zooms, events) // fresh preparation, frames in random order
  const order = ts.map((_, i) => i).sort(() => Math.random() - 0.5)
  for (const i of order) assert.deepEqual([b.view(ts[i]), loupesAt(b.p.zoom, ts[i])], seq[i], `t=${ts[i]}`)
})

test('dead zone: small moves do not pan, big moves do, and the cursor stays in frame', () => {
  const jitter: Array<[number, number, number]> = Array.from({ length: 40 }, (_, i) => [i * 0.125, 1440 + (i % 2 ? 30 : -30), 900 + (i % 3) * 20])
  // ...then a slow drift to a corner, and a fast flick (~5000 px/s) to the opposite one.
  const events = moves([...jitter, [5, 1440, 900], [6.5, 2750, 1700], [7, 2750, 1700], [7.5, 300, 300], [20, 300, 300]])
  const { p, view } = setup([zoom({ start: 1, end: 10 })], events)
  const c0 = view(2).center
  for (const t of frames(2, 4.5)) {
    near(view(t).center.x, c0.x, 0.5, `t=${t}`)
    near(view(t).center.y, c0.y, 0.5, `t=${t}`)
  }
  assert.ok(view(7).center.x > c0.x + 200 && view(7).center.y > c0.y + 100, 'pans toward the far corner')
  for (const t of frames(1, 10, 120)) {
    const v = visible(view(t))
    const c = cursorAt(p.cursor, t)!
    assert.ok(c.x >= v.x0 && c.x <= v.x1 && c.y >= v.y0 && c.y <= v.y1, `cursor out of frame at t=${t}`)
  }
})

test('a move past the dead zone carries the view with the cursor, and it lands centered', () => {
  // At 2x the half view is 720 screen px: a 560 px move ends past the dead zone, a 200 px one inside it.
  const events = moves([[0, 1440, 900], [2, 1440, 900], [3, 2000, 900], [6, 2000, 900], [6.5, 1800, 900], [9, 1800, 900]])
  const { p, view } = setup([zoom({ start: 0, end: 9, target: { kind: 'cursor' } })], events)
  const x0 = view(2).center.x
  const x1 = view(5).center.x
  const c = (t: number) => cursorAt(p.cursor, t)!.x
  // It sets off as the cursor does, and is as far along as the cursor at every point of the move.
  for (const t of [2.25, 2.5, 2.75]) near((view(t).center.x - x0) / (x1 - x0), (c(t) - c(2)) / (c(5) - c(2)), 0.12, `at ${t}`)
  near(x1, c(5), 0.5, 'centered once it lands')
  // The move back ends in the dead zone: the view holds still.
  for (const t of frames(5, 9)) near(view(t).center.x, x1, 0.5, `held at ${t}`)
})

test('along a toolbar at the top of the screen, clicks and moves within the dead zone leave the view still', () => {
  // The view is clamped at the screen's top edge, so the toolbar sits past the dead zone vertically
  // wherever the cursor goes along it. Only how far the view can move counts: it holds.
  const click = (t: number, x: number): InputEvent => ({ t, type: 'down', x, y: 60, button: 'left' })
  const stops = [1300, 1550, 1750, 1450, 1350]
  const path: Array<[number, number, number]> = stops.flatMap((x, i): Array<[number, number, number]> => [[1.2 + i, x, 60], [1.75 + i, x, 60]])
  const events = [...moves([[0, 1300, 60], ...path, [20, 1350, 60]]), ...stops.map((x, i) => click(1.5 + i, x))].sort((a, b) => a.t - b.t)
  const { view } = setup([zoom({ start: 1, end: 8 })], events)
  const x0 = view(2).center.x
  for (const t of frames(2, 6.5)) near(view(t).center.x, x0, 0.5, `swayed at ${t}`)
})

test('clicked elements stay whole, but the cursor always stays in frame', () => {
  const click = (t: number, x: number, y: number): InputEvent => ({ t, type: 'down', x, y, button: 'left' })
  const path: Array<[number, number, number]> = [[0, 1440, 900], [3, 1440, 900], [4, 2100, 1250], [9.5, 2100, 1250], [9.9, 1440, 900], [10.1, 1440, 900], [10.4, 2700, 1700], [20, 2700, 1700]]
  const events = [...moves(path), click(1.6, 1440, 900), click(4.2, 2100, 1250), click(10, 1440, 900)].sort((a, b) => a.t - b.t)
  const { p, view } = setup([zoom({ start: 1, end: 13 })], events)
  for (const t of [1.6, 4.2, 10]) {
    const v = visible(view(t))
    const c = cursorAt(p.cursor, t)!
    near(view(t).scale, 2, 0.05)
    assert.ok(Math.abs(c.x - view(t).center.x) <= 0.42 * v.hw && Math.abs(c.y - view(t).center.y) <= 0.42 * v.hh, `click at ${t} is off center`)
  }
  // Right after the last click the cursor flicks away: framing the click must not lose the cursor.
  for (const t of frames(1, 13, 120)) {
    const v = visible(view(t))
    const c = cursorAt(p.cursor, t)!
    assert.ok(c.x >= v.x0 && c.x <= v.x1 && c.y >= v.y0 && c.y <= v.y1, `cursor out of frame at t=${t}`)
  }
})

test('a click away from the framing re-centers the view on it and the clicks after it, carried there along the trip of the cursor', () => {
  // A button in the top-right corner opens a dialog in the middle, filled in with three clicks: the action
  // moves there, and so does the view, framing them all, so the clicks after the first do not pan it again.
  // Clamped at the screen's edge for the button, the view reaches the dialog's first field just inside its
  // focus zone: that field is far from the button, not from the view.
  const click = (t: number, x: number, y: number): InputEvent => ({ t, type: 'down', x, y, button: 'left' })
  const path: Array<[number, number, number]> = [[0, 2682, 236], [1.6, 2682, 236], [2.8, 1440, 590], [5, 1440, 590], [5.3, 1440, 987], [6.5, 1440, 987], [6.8, 1772, 917], [12, 1772, 917]]
  const events = [...moves(path), click(1.5, 2682, 236), click(3, 1440, 590), click(5.6, 1440, 987), click(7, 1772, 917)].sort((a, b) => a.t - b.t)
  const project = createProject('t', { duration: 20, screen: SCREEN, events: 'sources/events.jsonl' })
  project.style.padding = 56
  const { view, screen } = setup([zoom({ start: 1, end: 10, level: 1.5 })], events, { width: 1660, height: 1080, project })
  const at = (x: number, y: number) => ({ x: screen(3).x + (x * screen(3).w) / SCREEN.width, y: screen(3).y + (y * screen(3).h) / SCREEN.height })
  const off = (t: number, p: { x: number; y: number }) => {
    const v = visible(view(t), 1660, 1080)
    return Math.max(Math.abs(p.x - view(t).center.x) / v.hw, Math.abs(p.y - view(t).center.y) / v.hh)
  }
  // Centered between them (left where it was, the first field would sit at the zone's 0.4 edge) from the first click on.
  for (const t of [3.3, 4.5, 5.6, 7]) assert.ok(off(t, at(1606, 788.5)) < 0.06, `the dialog is ${off(t, at(1606, 788.5))} of the half view off center at ${t} s`)
  // The corner button stays framed through its click, and the pan rides the cursor's trip to the dialog in one move.
  assert.ok(view(1.7).center.x >= view(1.5).center.x - 0.5, 'the pan leaves the corner button before its click')
  const x0 = view(1.5).center.x
  const x1 = view(3.4).center.x
  const when = (share: number) => frames(1.5, 3.4, 240).find((t) => (view(t).center.x - x0) / (x1 - x0) >= share)!
  // A spring as stiff as a zoom in whips across in a tenth of a second.
  assert.ok(when(0.9) - when(0.1) >= 0.3, `the pan takes ${when(0.9) - when(0.1)} s`)
  // It sets off once the button has shown for a second, and lands with the cursor on the dialog: a pan
  // that went on once the cursor rested swung the view on as the click came.
  assert.ok(when(0.001) > 2 && when(0.001) < 2.3, `the pan sets off at ${when(0.001)} s`)
  assert.ok(when(0.99) > 2.7 && when(0.99) <= 3, `the pan lands at ${when(0.99)} s, the cursor at 2.8 s`)
})

test('a trip that sets off right after a click carries the view in one move, never past the screen', () => {
  // A link low on the left is clicked, and the cursor sets off at once across the screen to a reply box. Held
  // on the link, the view stopped, the frame's edge dragged it after the cursor in jerks, and the drag's
  // speed carried it past the screen's edge, most of all on 9:16. The reply box's click opens its place mid
  // trip: re-framed there, the view set off again from where the trip had got to, at the trip's speed.
  const click = (t: number, x: number, y: number): InputEvent[] => [{ t, type: 'down', x, y, button: 'left' }, { t: t + 0.1, type: 'up', x, y, button: 'left' }]
  const at = glide([[0, 1000, 1380], [0.55, 1000, 1380], [1.2, 860, 1508], [1.65, 860, 1508], [2.1, 2660, 1578], [9, 2660, 1578]])
  const hand = Array.from({ length: 9 * 120 }, (_, i): InputEvent => ({ t: i / 120, type: 'move', x: at(i / 120)[0], y: at(i / 120)[1] }))
  const events = [...hand, ...click(1.35, 860, 1508), ...click(2.2, 2660, 1578)].sort((a, b) => a.t - b.t)
  for (const [W, H] of [[1920, 1080], [1080, 1080], [1080, 1920]]) {
    const project = createProject('t', { duration: 9, screen: SCREEN, events: 'sources/events.jsonl' })
    project.style.padding = 64
    const { p, view, past } = setup([zoom({ start: 0.45, end: 7.8 })], events, { width: W, height: H, project })
    const base = view(0).scale
    let speed = 0
    for (const t of frames(1.2, 3.5, 60).slice(1)) {
      const v = shift(view(t - 1 / 60), view(t), W, H)
      assert.ok(Math.abs(v - speed) < 15, `${W}x${H}: the view jolts from ${speed.toFixed(1)} to ${v.toFixed(1)} px a frame at t=${t.toFixed(3)}`)
      speed = v
      const room = 0.25 * Math.min(Math.max(Math.log2(view(t).scale / base), 0), 1)
      assert.ok(past(t, W, H) <= room + 1e-3, `${W}x${H}: ${past(t, W, H).toFixed(3)} of the view past the screen at t=${t.toFixed(3)}`)
      const f = visible(view(t), W, H)
      const c = cursorAt(p.cursor, t)!
      assert.ok(c.x >= f.x0 && c.x <= f.x1 && c.y >= f.y0 && c.y <= f.y1, `${W}x${H}: cursor out of frame at t=${t.toFixed(3)}`)
    }
  }
})

test('a gliding view never runs past the screen: it brakes into the edge, and a cursor at the edge does not drag it out', () => {
  const W = 1080
  const H = 1920
  const room = (v: View, base: number) => 0.25 * Math.min(Math.max(Math.log2(v.scale / base), 0), 1)
  // A zoom on the cursor hands over to one on the screen's right edge mid flick. Carried on, the flick's
  // speed ran the view 15% of its width past the screen; clamped there, it stopped dead.
  const flick = moves([[0, 1200, 900], [3.6, 1200, 900], [4.05, 2800, 900], [9, 2800, 900]])
  let o = setup([zoom({ start: 1, end: 4 }), zoom({ start: 4, end: 8, target: point(1, 0.5) })], flick, { width: W, height: H, duration: 9 })
  let base = o.view(0).scale
  let speed = 0
  for (const t of frames(3.5, 5, 60).slice(1)) {
    const v = shift(o.view(t - 1 / 60), o.view(t), W, H)
    assert.ok(Math.abs(v - speed) < 20, `the view jolts from ${speed.toFixed(1)} to ${v.toFixed(1)} px a frame at t=${t.toFixed(3)}`)
    speed = v
    assert.ok(o.past(t, W, H) <= room(o.view(t), base) + 1e-3, `${o.past(t, W, H).toFixed(3)} of the view past the screen at t=${t.toFixed(3)}`)
  }
  // A cursor resting at the screen's edge as a deep zoom ends: keeping it in frame dragged the view out
  // past the screen on the way out.
  o = setup([zoom({ start: 1, end: 4, level: 4 })], moves([[0, 2879, 900], [9, 2879, 900]]), { width: W, height: H, duration: 9 })
  base = o.view(0).scale
  for (const t of frames(1, 6, 60)) assert.ok(o.past(t, W, H) <= room(o.view(t), base) + 1e-3, `${o.past(t, W, H).toFixed(3)} of the view past the screen at t=${t.toFixed(3)}`)
})

test('at the screen edge, a view zoomed in shows a quarter of its frame past it at most, less the shallower it is', () => {
  for (const level of [1.25, 2, 3.5]) {
    const room = 0.25 * Math.min(Math.log2(level), 1)
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.02, 0.5], [0.5, 0.99]]) {
      const o = setup([zoom({ start: 1, end: 5, level, target: point(x, y) })])
      near(o.view(4).scale, level, 0.02)
      assert.ok(o.past(4) <= room + 1e-3, `level ${level} at ${x},${y}: ${o.past(4)} of the view past the edge`)
      // A corner moves toward the middle of the frame: held at the frame's edge, a menu bar is never framed.
      if (x === 0 && y === 0) near(o.past(4), room, 1e-3, `level ${level} at the corner`)
    }
  }
  // Cropped: aimed anywhere on the recording, the view keeps to the crop by the same rule.
  const project = createProject('t', { duration: 20, screen: SCREEN })
  project.crop = { x: 0.5, y: 0.25, w: 0.4, h: 0.5 }
  for (const [x, y] of [[0, 0], [1, 1], [0.1, 0.9], [0.7, 0.5]]) {
    const o = setup([zoom({ start: 1, end: 5, level: 2, target: point(x, y) })], [], { project })
    near(o.view(4).scale, 2, 0.02)
    assert.ok(o.past(4) <= 0.25 + 1e-3, `cropped, at ${x},${y}: ${o.past(4)}`)
  }
})

test('adjacent zooms pan across instead of zooming out and back in', () => {
  const A = zoom({ start: 1, end: 4, target: point(0.2, 0.2) })
  for (const bStart of [4, 4.5]) {
    const { view } = setup([A, zoom({ start: bStart, end: 9, target: point(0.8, 0.8) })])
    const before = view(3.9).center
    for (const t of frames(3, 8)) assert.ok(view(t).scale > 1.98, `zoomed out at t=${t}, gap ${bStart - 4}`)
    assert.ok(view(8.5).center.x > before.x + 400 && view(8.5).center.y > before.y + 250, 'pans to the second target')
  }
  const { view } = setup([A, zoom({ start: 7, end: 10, target: point(0.8, 0.8) })])
  assert.ok(view(6.9).scale < 1.05, 'a long gap zooms out')
})

/** Largest movement of an output corner from view a to view b, in output px. */
function shift(a: View, b: View, W = 1920, H = 1200) {
  let m = 0
  for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) {
    const u = { x: (x - W / 2) / a.scale + a.center.x, y: (y - H / 2) / a.scale + a.center.y }
    m = Math.max(m, Math.hypot((u.x - b.center.x) * b.scale + W / 2 - x, (u.y - b.center.y) * b.scale + H / 2 - y))
  }
  return m
}

test('zooms back to back or over one another glide from one framing to the next: no jump, no jolt', () => {
  // The cursor rests at the bottom left; every change of zooms happens between 2.9 and 10.4 s.
  const still = moves([[0, 700, 1300], [12, 700, 1300]])
  const cases: Array<[string, Zoom[]]> = [
    ['a point to another', [zoom({ start: 1, end: 4, target: point(0.2, 0.2) }), zoom({ start: 4, end: 11, target: point(0.8, 0.8) })]],
    ['a point to the cursor far from it', [zoom({ start: 1, end: 4, target: point(0.8, 0.2) }), zoom({ start: 4, end: 11 })]],
    ['the cursor to a deeper point far from it', [zoom({ start: 1, end: 4 }), zoom({ start: 4, end: 11, level: 3, target: point(0.8, 0.2) })]],
    ['corner to corner at 3x', [zoom({ start: 1, end: 4, level: 3, target: point(0.9, 0.9) }), zoom({ start: 4, end: 11, level: 3, target: point(0.1, 0.1) })]],
    ['a deeper zoom over a wider one, on and off', [zoom({ start: 1, end: 11, level: 1.5 }), zoom({ start: 4, end: 7, level: 3 })]],
    // A gentle zoom all along, a click's zoom on it, and a point far from the cursor on that.
    ['zooms stacked three deep', [zoom({ start: 1, end: 11, level: 1.2 }), zoom({ start: 3, end: 5 }), zoom({ start: 4.5, end: 9, target: point(0.53, 0) })]],
  ]
  for (const style of ['focused', 'smooth'] as const) {
    for (const [name, zooms] of cases) {
      const project = createProject('t', { duration: 12, screen: SCREEN, events: 'sources/events.jsonl' })
      project.style.screenAnimation = style
      const { view } = setup(zooms, still, { project })
      let speed = 0
      for (const t of frames(2.9, 10.4, 60).slice(1)) {
        const v = shift(view(t - 1 / 60), view(t))
        // A move sets off from rest and gathers speed over several frames, and a jump is a spike in speed.
        // On ease-out the view went from rest to 50-110 px a frame in one.
        assert.ok(Math.abs(v - speed) < 40, `${style}, ${name}: the view jolts from ${speed.toFixed(1)} to ${v.toFixed(1)} px a frame at t=${t.toFixed(3)}`)
        speed = v
      }
    }
  }
  // Two zooms on the cursor at one level, back to back, play as one.
  const drift = moves([[0, 600, 500], [3, 700, 550], [6, 2300, 1400], [12, 2400, 1450]])
  const split = setup([zoom({ start: 1, end: 4.5 }), zoom({ start: 4.5, end: 9 })], drift)
  const whole = setup([zoom({ start: 1, end: 9 })], drift)
  for (const t of frames(0, 12)) assert.ok(shift(split.view(t), whole.view(t)) < 0.01, `t=${t}`)
})

test('instant zooms cut in and out on the exact frame', () => {
  const { view } = setup([zoom({ start: 2.0037, end: 5.0041, instant: true, target: point(0.3, 0.3) })])
  near(view(2.0036).scale, 1, 1e-6)
  near(view(2.0037).scale, 2, 1e-6)
  near(view(5.004).scale, 2, 1e-6)
  near(view(5.0041).scale, 1, 1e-6)
})

test('zooms live in source time and follow cuts and speed changes', () => {
  const clips: Clip[] = [
    { id: 'a', start: 0, end: 5, speed: 1, volume: 1 },
    { id: 'b', start: 8, end: 20, speed: 2, volume: 1 },
  ]
  // source 10..14 -> output 5 + (10-8)/2 = 6 .. 8
  const { view } = setup([zoom({ start: 10, end: 14, instant: true, target: point(0.5, 0.5) })], [], { clips })
  near(view(5.99).scale, 1, 1e-6)
  near(view(6).scale, 2, 1e-6)
  near(view(7.99).scale, 2, 1e-6)
  near(view(8.01).scale, 1, 1e-6)
})

test('vertical output: the screen covers the frame and the camera follows the cursor', () => {
  const W = 1080
  const H = 1920
  const events = moves([[0, 100, 900], [4, 2780, 900], [6, 1400, 1700], [10, 1400, 1700]])
  const { p, view, screen, covered, past } = setup([zoom({ start: 4.5, end: 5.5 }), zoom({ start: 7, end: 9, level: 5 })], events, { width: W, height: H, duration: 10 })
  const base = view(3).scale
  assert.ok(base >= (H / screen(0).h) * (1 - 1e-6) && base < (H / screen(0).h) * 1.05, `base ${base}`) // samples are float32
  near(view(5.3).scale, base, 1e-3) // level 2 is less than the base view already magnifies
  near(view(8.5).scale, 5, 0.05)
  for (const t of frames(0, 10)) {
    const v = visible(view(t), W, H)
    const c = cursorAt(p.cursor, t)!
    // Zoomed in past the rest framing, the view may show a little background at the screen's edge.
    const room = 0.25 * Math.min(Math.max(Math.log2(view(t).scale / base), 0), 1)
    assert.ok(room > 1e-3 ? past(t, W, H) <= room + 1e-3 : covered(t, W, H), `background shows at t=${t}`)
    assert.ok(c.x >= v.x0 && c.x <= v.x1 && c.y >= v.y0 && c.y <= v.y1, `cursor out of frame at t=${t}`)
  }
  assert.ok(view(4.5).center.x > view(0).center.x + 500, 'follows the cursor across')
})

test('a recording wider than a landscape output shows whole at rest; a square output still fills its height', () => {
  const project = createProject('t', { duration: 10, screen: { ...SCREEN, width: 3648, height: 1228 } }) // ~3:1
  for (const padding of [0, 80]) {
    project.style.padding = padding
    const wide = setup([], moves([[0, 100, 600], [10, 3500, 600]]), { project, width: 1920, height: 1080, duration: 10 })
    for (const t of [0, 5, 10]) near(wide.view(t).scale, 1, 1e-6, `16:9 padding ${padding}`)
    const square = setup([], moves([[0, 100, 600], [10, 3500, 600]]), { project, width: 1080, height: 1080, duration: 10 })
    assert.ok(square.view(5).scale > 2, `1:1 padding ${padding}: ${square.view(5).scale}`)
  }
})

/** A 16:10 recording in a tall shape, its cursor crossing from the left edge to the right. */
function tall(aspect: '9:16' | '4:5' | '1:1', edit: (p: Project) => void, zooms: Zoom[] = []) {
  const project = createProject('t', { duration: 10, screen: SCREEN, events: 'sources/events.jsonl' })
  project.style.aspect = aspect
  edit(project)
  const size = outputSize(project, 1080)
  return { ...size, ...setup(zooms, moves([[0, 100, 900], [10, 2780, 900]]), { project, duration: 10, ...size }) }
}

test('Crop’s Fit shows the whole recording in a tall shape, over the background; the format menu’s pick fills it and follows', () => {
  for (const aspect of ['9:16', '4:5', '1:1'] as const) {
    for (const padding of [0, 80]) {
      const fit = tall(aspect, (p) => Object.assign(p.style, { padding, fit: true }))
      for (const t of [0, 5, 9.9]) {
        const v = fit.view(t)
        near(v.scale, 1, 1e-6, `${aspect} padding ${padding} at ${t}`)
        near(v.center.x, fit.width / 2, 1e-3)
        near(v.center.y, fit.height / 2, 1e-3)
      }
      const r = fit.screen(5) // as a landscape output lays it out: up to the padding, whole, in the middle
      near(r.x, padding, 0.01)
      near(r.w, fit.width - 2 * padding, 0.01)
      near(r.w / r.h, 1.6, 1e-6)
      near(r.y + r.h / 2, fit.height / 2, 0.01)

      const menu = tall(aspect, (p) => (p.style.padding = padding))
      assert.ok(menu.view(5).scale > 1.5, `${aspect} from the menu fills the height`)
      assert.ok(menu.covered(5, menu.width, menu.height))
      assert.ok(menu.view(9).center.x > menu.view(1).center.x + 50, 'and follows the cursor')
    }
  }
})

test('Fit counts only while the project has no crop: a crop shows as it does without it', () => {
  const crop = { x: 0.3, y: 0.05, w: 0.5, h: 0.9 }
  const [plain, both] = [{}, { fit: true }].map((o) => tall('9:16', (p) => (Object.assign(p.style, o), (p.crop = crop)), [zoom({ start: 3, end: 5, target: point(0.5, 0.3) })]))
  for (let t = 0; t < 10; t += 0.25) assert.deepEqual(sceneAt(both.p, t), sceneAt(plain.p, t))
  assert.ok(plain.view(8).scale > 1.3, 'a crop wider than the output still fills it')
})

test('a click zoom in Fit goes in on the click and back out to the whole recording, as in a landscape output', () => {
  const at = point(0.8, 0.3)
  const { p, view, screen, width: W, height: H } = tall('9:16', (p) => Object.assign(p.style, { padding: 80, fit: true }), [zoom({ start: 4, end: 7, target: at })])
  near(view(2).scale, 1, 1e-6)
  near(view(6).scale, 2, 0.01)
  near(view(9.5).scale, 1, 1e-3)
  const r = screen(6)
  const v = visible(view(6), W, H)
  const share = (x: number, a: number, b: number) => (x - a) / (b - a)
  const [x, y] = [share(r.x + at.x * r.w, v.x0, v.x1), share(r.y + at.y * r.h, v.y0, v.y1)]
  assert.ok(x > 0.2 && x < 0.8 && y > 0.2 && y < 0.8, `the click sits at ${x}, ${y} of the frame`)
  assert.equal(zoomProblems({ ...p.zoom.layout.input.project }, p.map, p.layout).length, 0)
})

test('a device with big rounded corners on a screen as wide as the output does not zoom in', () => {
  const project = createProject('t', { duration: 10, screen: SCREEN })
  project.style.device = 'iphone' // a large display radius: the part clear of the corners is wider than the screen
  const { view } = setup([], [], { project })
  near(view(3).scale, 1, 1e-9)
})

test('split layouts zoom inside the screen panel and leave the stack in place', () => {
  const W = 1080
  const H = 1920
  const project = createProject('t', { duration: 10, screen: SCREEN, camera: { file: 'c.mp4', width: 1280, height: 720, fps: 30, scale: 1 } })
  project.layouts = [{ id: 'l', start: 0, end: 10, kind: 'split' }]
  const { p, view } = setup([zoom({ start: 4, end: 8, target: point(0.8, 0.2) })], [], { width: W, height: H, duration: 10, project })
  const panel = layoutAt(p.layout, 1).screen!.viewport
  assert.ok(panel.h < H / 2, 'stacked: the panel is the screen frame, not the whole output')
  near(view(1).scale, 1, 1e-9)
  near(view(1).center.x, W / 2, 1e-3) // samples are float32
  near(view(1).center.y, H / 2, 1e-3) // unzoomed: the screen stays in its panel
  const v = view(7)
  near(v.scale, 2, 0.02)
  // The panel shows the screen around the zoom target, and past its edge a quarter of the panel at most.
  const r = layoutAt(p.layout, 7).screen!.rect
  const un = (x: number, y: number) => ({ x: (x - W / 2) / v.scale + v.center.x, y: (y - H / 2) / v.scale + v.center.y })
  const [mx, my] = [(0.25 * panel.w) / v.scale + 0.5, (0.25 * panel.h) / v.scale + 0.5]
  for (const [x, y] of [[panel.x, panel.y], [panel.x + panel.w, panel.y + panel.h]]) {
    const u = un(x, y)
    assert.ok(u.x >= r.x - mx && u.x <= r.x + r.w + mx && u.y >= r.y - my && u.y <= r.y + r.h + my, `panel corner ${x},${y} shows ${u.x},${u.y}`)
  }
  const c = un(panel.x + panel.w / 2, panel.y + panel.h / 2)
  assert.ok(c.x > r.x + r.w / 2 && c.y < r.y + r.h / 2, 'aimed at the target')
})

test('an output as wide as the screen, as Auto sizes it, or a Cover crop fills, never zooms at rest, however round and padded the screen', () => {
  const project = createProject('t', { duration: 10, screen: SCREEN, events: 'sources/events.jsonl' })
  for (const device of ['none', 'macbook', 'iphone'] as const) {
    for (const [padding, radius, inset] of [[80, 80, 0], [300, 80, 0], [300, 80, 120], [0, 80, 0]]) {
      Object.assign(project.style, { padding, radius, inset, device })
      const r = coverRatio(project.style, 16 / 9) / 1.6 // the 16:9 Cover crop, as a share of the 2880 x 1800 screen
      for (const [aspect, crop, size] of [['auto', undefined, {}], ['auto', undefined, null], ['16:9', r > 1 ? { x: 0, y: 0, w: 1, h: 1 / r } : { x: 0, y: 0, w: r, h: 1 }, null]] as const) {
        Object.assign(project, { crop, style: { ...project.style, aspect } })
        const { view } = setup([], moves([[0, 100, 100], [10, 2700, 1700]]), { project, duration: 10, ...(size ?? outputSize(project, 1080)) })
        for (const t of [0, 5, 10]) near(view(t).scale, 1, 1e-6, `${device} padding ${padding} radius ${radius} inset ${inset} ${aspect} ${size ? '1920x1200' : 'sized'}`)
      }
    }
  }
})

test('loupe fades in and out, magnifies, and follows its target', () => {
  const events = moves([[0, 1000, 800], [10, 1800, 800]])
  const { p, view } = setup([zoom({ start: 2, end: 5, mode: 'loupe', level: 2.5, liquid: true })], events, { duration: 10 })
  assert.equal(loupeAt(p.zoom, 1.9), null)
  const fadeIn = loupeAt(p.zoom, 2.05)!
  assert.ok(fadeIn.opacity > 0 && fadeIn.lift > 0 && fadeIn.lift < 0.6)
  const on = loupeAt(p.zoom, 3.5)!
  near(on.opacity, 1, 0.01)
  near(on.scale, 2.5, 0.02)
  const lag = cursorAt(p.cursor, 3.5)!.x - on.x
  assert.ok(Math.abs(lag) < 0.01 * on.radius, `a spring aimed ahead keeps a gliding cursor centered: ${lag}`)
  assert.ok(on.stretch.x > 0 && Math.abs(on.stretch.y) < 1e-6, 'liquid: stretches along its motion')
  const rigid = setup([zoom({ start: 2, end: 5, mode: 'loupe', level: 2.5 })], events, { duration: 10 })
  assert.deepEqual(loupeAt(rigid.p.zoom, 3.5)!.stretch, { x: 0, y: 0 }, 'rigid by default')
  // Size is the radius in units (px at 1080p; this output is 1200 high), clamped to its range.
  const sized = (size?: number) => loupeAt(setup([zoom({ start: 2, end: 5, mode: 'loupe', size })], events, { duration: 10 }).p.zoom, 3.5)!.radius
  near(sized(), (350 * 1200) / 1080, 1e-3)
  near(sized(100), (100 * 1200) / 1080, 1e-3)
  near(sized(5000), (600 * 1200) / 1080, 1e-3)
  near(sized(NaN), (350 * 1200) / 1080, 1e-3)
  const fadeOut = loupeAt(p.zoom, 5.1)!
  assert.ok(fadeOut.opacity > 0 && fadeOut.opacity < 1)
  assert.equal(loupeAt(p.zoom, 6), null)
  near(view(3.5).scale, 1, 1e-9) // a loupe never moves the camera
})

test('a fast flick never leaves the lens: the cursor stays on its magnifying flat top, and the lens never jumps', () => {
  const events = moves([[0, 400, 400], [3, 400, 400], [3.3, 2500, 1500], [3.6, 2500, 1500], [3.8, 600, 1600], [10, 600, 1600]])
  for (const look of [{ level: 2, size: 360 }, { level: 4, size: 60 }]) {
    const { p } = setup([zoom({ start: 1, end: 8, mode: 'loupe', ...look })], events, { duration: 10 })
    let was = loupeAt(p.zoom, 2)!
    for (const t of frames(2, 7, 120).slice(1)) {
      const l = loupeAt(p.zoom, t)!
      const c = cursorAt(p.cursor, t)!
      const off = Math.hypot(c.x - l.x, c.y - l.y) / ((0.85 * l.radius) / l.scale)
      assert.ok(off <= 0.7 + 1e-3, `cursor ${off.toFixed(2)} of the flat top out at t=${t.toFixed(3)} (${JSON.stringify(look)})`)
      assert.ok(Math.hypot(l.x - was.x, l.y - was.y) < 150, `no jump at t=${t.toFixed(3)}`)
      was = l
    }
  }
})

test('a loupe is picked up off the screen: flat at 1x, it rises, grows, and magnifies, then goes back down', () => {
  const events = moves([[0, 1000, 800], [10, 1000, 800]])
  const { p } = setup([zoom({ start: 2, end: 5, mode: 'loupe', level: 3 })], events, { duration: 10 })
  const R = loupeAt(p.zoom, 3.5)!.radius
  // A quarter less than the 0.3 + 0.3 * log2(3) / 2 s the camera took to zoom in to 3x on ease-out, on the glide
  // curve in log scale; down 30% faster.
  const time = 0.75 * (0.3 + 0.15 * Math.log2(3))
  for (const u of [0.1, 0.25, 0.5, 0.75]) {
    const l = loupeAt(p.zoom, 2 + time * u)!
    near(l.lift, easeGlide(u), 1e-6, `up at ${u}...`)
    near(Math.log(l.scale) / Math.log(3), l.lift, 1e-6, '...magnifying as it rises')
    near(l.radius, R * (0.78 + 0.22 * l.lift), 0.01 * R, '...and growing from 0.78 of its radius')
    const out = loupeAt(p.zoom, 5 + 0.7 * time * u)!
    near(out.lift, 1 - easeGlide(u), 1e-6, `down at ${u}`)
    near(out.opacity, out.lift, 1e-6, 'the glass dissolves as it goes down: no rim left flat on the screen')
  }
  near(loupeAt(p.zoom, 2.04)!.opacity, 0.5, 1e-6, 'the glass shows in 0.08 s')
  const first = loupeAt(p.zoom, 2.01)!
  assert.ok(first.lift < 0.1 && first.radius < 0.8 * R, 'flat on the screen in its first frame')
  assert.ok(loupeAt(p.zoom, 5 + 0.7 * time - 0.01), 'going down')
  assert.equal(loupeAt(p.zoom, 5 + 0.7 * time), null)
  // Across a shutter straddling its start, the lens is there unmagnified and clear before it begins.
  const ts = [1.99, 2, 2.01, 2.02]
  const [path] = loupesAcross(p.zoom, 2.01, ts)
  assert.equal(path.length, ts.length)
  assert.deepEqual([path[0].scale, path[0].opacity, path[0].lift, path[0].x], [1, 0, 0, path[2].x])
  assert.ok(path[3].scale > path[2].scale && path[2].scale > 1, 'magnifying across the shutter')
  assert.deepEqual(loupesAcross(p.zoom, 1.5, ts), [], 'only the lenses showing at t')
})

test('a loupe into the next keeps the glass up: it glides there and eases into its level, size, and shape', () => {
  const events = moves([[0, 1000, 800], [12, 1800, 800]])
  const next = zoom({ start: 5, end: 8, mode: 'loupe', level: 3, size: 160, target: point(0.7, 0.3) })
  // Back to back, and a gap shorter than BRIDGE.
  for (const end of [5, 4.5]) {
    const { p, screen } = setup([zoom({ start: 2, end, mode: 'loupe', liquid: true }), next], events, { duration: 12 })
    let was = loupeAt(p.zoom, 4)!
    for (const t of frames(4, 7, 60).slice(1)) {
      const l = loupeAt(p.zoom, t)!
      near(l.opacity, 1, 1e-9, `no fade at t=${t}`)
      assert.ok(l.scale >= 2 - 1e-3, `never drops to unmagnified: ${l.scale} at t=${t}`)
      assert.ok(Math.hypot(l.x - was.x, l.y - was.y) < 60 && Math.abs(l.radius - was.radius) < 30, `no jump at t=${t}`)
      was = l
    }
    const on = loupeAt(p.zoom, 7.5)!
    near(on.scale, 3, 0.01)
    near(on.radius, (160 * 1200) / 1080, 0.5)
    near(on.x, screen(7.5).x + 0.7 * screen(7.5).w, 1)
    near(Math.hypot(on.stretch.x, on.stretch.y), 0, 1e-6, 'eased into rigid')
    // It lands on the target as the glide ends and holds there: no carry past it and back.
    for (const t of frames(5.62, 7.5, 60)) {
      const l = loupeAt(p.zoom, t)!
      near(l.x, screen(t).x + 0.7 * screen(t).w, 1e-3, `held at t=${t}`)
      near(l.scale, 3, 1e-6, `held at t=${t}`)
    }
  }
  // A longer gap fades out and back in; an instant loupe cuts in.
  const gap = setup([zoom({ start: 2, end: 3.5, mode: 'loupe' }), next], events, { duration: 12 })
  assert.equal(loupeAt(gap.p.zoom, 4.5), null)
  assert.ok(loupeAt(gap.p.zoom, 5.05)!.lift < 0.6)
  const cut = setup([zoom({ start: 2, end: 5, mode: 'loupe' }), { ...next, instant: true }], events, { duration: 12 })
  near(loupeAt(cut.p.zoom, 4.999)!.scale, 2, 1e-3)
  near(loupeAt(cut.p.zoom, 5.001)!.scale, 3, 1e-3)
})

test('overlapping loupes: other targets get a lens each, one target shares one', () => {
  const events = moves([[0, 1000, 800], [12, 1800, 800]])
  // A point loupe over part of a cursor loupe: two lenses at once, each its own; the first stays up.
  const two = setup([zoom({ start: 2, end: 8, mode: 'loupe' }), zoom({ start: 4, end: 6, mode: 'loupe', level: 3, size: 160, target: point(0.7, 0.3) })], events, { duration: 12 })
  const [a, b] = loupesAt(two.p.zoom, 5)
  near(a.scale, 2, 0.01)
  near(a.x, cursorAt(two.p.cursor, 5)!.x, 0.05 * a.radius)
  near(b.scale, 3, 0.01)
  near(b.radius, (160 * 1200) / 1080, 0.5)
  near(b.x, two.screen(5).x + 0.7 * two.screen(5).w, 1)
  for (const t of frames(3, 7.5)) near(loupesAt(two.p.zoom, t)[0].opacity, 1, 1e-3, `t=${t}`)
  near(loupeAt(two.p.zoom, 7.5)!.scale, 2, 0.01)
  // Two loupes on the cursor: one lens at the deeper level and larger size, easing back after.
  const one = setup([zoom({ start: 2, end: 8, mode: 'loupe', size: 160 }), zoom({ start: 4, end: 6, mode: 'loupe', level: 3, size: 260 })], events, { duration: 12 })
  for (const t of frames(2, 9)) loupeAt(one.p.zoom, t)
  near(loupeAt(one.p.zoom, 5.5)!.scale, 3, 0.01)
  near(loupeAt(one.p.zoom, 5.5)!.radius, (260 * 1200) / 1080, 0.5)
  near(loupeAt(one.p.zoom, 7.5)!.scale, 2, 0.01)
  near(loupeAt(one.p.zoom, 7.5)!.radius, (160 * 1200) / 1080, 0.5)
})

test('overlapping zooms combine: the deepest level, every target framed, never past the shallowest', () => {
  const still = moves([[0, 1440, 900], [20, 1440, 900]])
  // A deeper point zoom inside a wider cursor zoom punches in, then back out.
  const nested = setup([zoom({ start: 2, end: 12, level: 1.5 }), zoom({ start: 5, end: 8, level: 3, target: point(0.55, 0.55) })], still)
  near(nested.view(4.5).scale, 1.5, 0.01)
  near(nested.view(7.5).scale, 3, 0.02)
  near(nested.view(11).scale, 1.5, 0.01)
  const shows = (v: View, x: number, y: number) => Math.abs(x - v.center.x) <= visible(v).hw && Math.abs(y - v.center.y) <= visible(v).hh
  // Two points: the camera backs out just enough to show both, and no further than the shallowest
  // level; points further apart than that leaves stay centered between.
  const points = (x0: number, x1: number) => setup([zoom({ start: 2, end: 10, level: 2, target: point(x0, 0.5) }), zoom({ start: 4, end: 10, level: 3, target: point(x1, 0.5) })], still)
  const close = points(0.42, 0.58)
  const r = close.screen(9)
  assert.ok(close.view(9).scale > 2.05 && close.view(9).scale < 2.9, `${close.view(9).scale}`)
  for (const x of [0.42, 0.58]) assert.ok(shows(close.view(9), r.x + x * r.w, r.y + 0.5 * r.h), `${x} shows`)
  const far = points(0.2, 0.8)
  near(far.view(9).scale, 2, 0.01)
  near(far.view(9).center.x, r.x + 0.5 * r.w, 1)
  // A point zoom over a cursor zoom: the point and the cursor both stay in frame as the cursor moves off.
  const { p, view, screen } = setup([zoom({ start: 2, end: 14, level: 2 }), zoom({ start: 4, end: 14, level: 3, target: point(0.35, 0.35) })], moves([[0, 1000, 600], [6, 1000, 600], [12, 1900, 1200], [20, 1900, 1200]]))
  for (const t of frames(6, 14)) {
    const v = view(t)
    const r = screen(t)
    const c = cursorAt(p.cursor, t)!
    assert.ok(shows(v, r.x + 0.35 * r.w, r.y + 0.35 * r.h) && shows(v, c.x, c.y) && v.scale >= 2 - 0.01, `t=${t}`)
  }
  near(view(5.5).scale, 3, 0.05) // the cursor next to the point: the deepest level
})

test('loupe centers on the cursor at the screen edge, overhanging the background', () => {
  const { p, screen } = setup([zoom({ start: 2, end: 5, mode: 'loupe' })], moves([[0, 2870, 1790], [10, 2870, 1790]]), { duration: 10 })
  const on = loupeAt(p.zoom, 4)!
  const c = cursorAt(p.cursor, 4)!
  near(on.x, c.x, 1, 'x')
  near(on.y, c.y, 1, 'y')
  assert.ok(on.x + on.radius > screen(4).x + screen(4).w, 'the lens overhangs the screen')
})

test('generateAutoZooms: holds a shot on each place the work happens, and a lone click plays wide', () => {
  const click = (t: number, x = 1400, y = 900): InputEvent => ({ t, type: 'down', x, y, button: 'left' })
  const sources = createProject('t', { duration: 45, screen: SCREEN }).sources
  const on = auto()
  assert.deepEqual(generateAutoZooms([click(3), click(3.6)], sources, auto(2, false), {}, []), [])
  for (const look of [{}, { mode: 'loupe' as const }]) assert.deepEqual(generateAutoZooms([click(3), click(3.6)], sources, auto(1), look, []), [], 'text large enough to read as it is: the take plays wide')

  const zs = generateAutoZooms(
    [click(0.2), click(3), click(4, 1500, 1000), click(14), click(24.5, 600, 400), click(37, 100, 100), click(37.7, 2800, 1700), click(38.4, 100, 1700), click(39.1, 2800, 100), click(44.9)],
    sources,
    on,
    {},
    [{ start: 25, end: 28 }], // typing happens where the last click before it was
  )
  // 0.2, 3, 4 make one shot on the middle of their places, and the click at 24.5 and its typing make one. Each zooms
  // out 0.4 s after its last action, so what the action did shows in full. 14 alone plays wide, and so does the burst
  // across the screen, four lone clicks, and the click at the end: a zoom or a lens around every click was the
  // busiest thing in the picture.
  const spans = (zs: Zoom[]) => zs.map((z) => [+z.start.toFixed(2), +z.end.toFixed(2)])
  assert.deepEqual(spans(zs), [[0, 4.4], [24.22, 28.4]])
  assert.deepEqual(zs.map((z) => z.target), [point(1450 / 2880, 950 / 1800), point(600 / 2880, 400 / 1800)])
  for (const z of zs) assert.ok(z.auto && z.enabled && z.level === 2 && z.id && !z.mode)
  // A shot holds its framing 2.5 s once in, however short its work: in and out inside 2 s, its moves were all of it.
  assert.deepEqual(spans(generateAutoZooms([click(3), click(3.6)], sources, on, {}, [])), [[2.72, 5.82]])
  // Work up to 8 s apart on one place is one shot: out after the first click and back in for the next, the camera pumped.
  assert.deepEqual(spans(generateAutoZooms([click(3), click(3.6), click(11), click(19.5)], sources, on, {}, [])), [[2.72, 11.4]])
  assert.deepEqual(generateAutoZooms([], sources, on, {}, [{ start: 5, end: 8 }]), [], 'typing with no known place is left out')
  const up = (t: number, x = 1400, y = 900): InputEvent => ({ t, type: 'up', x, y, button: 'left' })
  const held = generateAutoZooms([click(3), up(3.1), click(13), up(18, 1600, 1000), click(28), click(33, -10, 900), up(35)], sources, on, {}, [])
  assert.deepEqual(spans(held), [[12.72, 18.4]], 'a drag holds from press to release; a release after a press off the screen holds nothing')
  const drag = generateAutoZooms([...moves([[0, 1400, 900], [10, 1400, 900], [11, 2700, 1700], [20, 2700, 1700]]), click(10), up(11, 2700, 1700)].sort((a, b) => a.t - b.t), sources, on, {}, [])
  assert.deepEqual(drag, [], 'a drag across the screen is seen whole')
  assert.deepEqual(spans(generateAutoZooms([click(42), click(42.6)], sources, on, {}, [])), [[41.72, 45]], 'too close to the end to zoom out: it holds to the end')
  assert.deepEqual(generateAutoZooms([click(43.4), click(44)], sources, on, {}, []), [], 'too close to the end to hold 2.5 s: it plays wide')
  // The cursor sets off to stop the recording first: the shot zooms out in time, or plays wide when it cannot hold
  // until then. Held to the end, the video's last moments showed a zoomed frame with the cursor gone from it.
  const stop = (...ev: InputEvent[]) => spans(generateAutoZooms([...moves([[0, 1400, 900], [44.6, 1400, 900], [45, 2800, 1700]]), ...ev].sort((a, b) => a.t - b.t), sources, on, {}, []))
  assert.deepEqual(stop(click(40.5), up(44.3)), [[40.22, 44.4]])
  assert.deepEqual(stop(click(43.2), click(43.8)), [])
})

test('generateAutoZooms: a shot ends as the cursor leaves its view, and one that cannot hold until then plays wide', () => {
  const sources = createProject('t', { duration: 20, screen: SCREEN }).sources
  const click = (t: number): InputEvent => ({ t, type: 'down', x: 1400, y: 900, button: 'left' })
  const take = (setOff: number, typing = [{ start: 3.6, end: 6 }], arrive = 0) =>
    generateAutoZooms([...moves([[0, 2800, 1700], [arrive, 2800, 1700], [arrive + 0.4, 1400, 900], [setOff, 1400, 900], [setOff + 0.5, 2800, 1700], [20, 2800, 1700]]), click(3), click(3.6)].sort((a, b) => a.t - b.t), sources, auto(), {}, typing)
  const spans = (zs: Zoom[]) => zs.map((z) => [+z.start.toFixed(2), +z.end.toFixed(2)])
  // Typing until 6 s, the cursor sets off at 6.2 s and leaves the view at 6.43 s: out LEAD before that.
  assert.deepEqual(spans(take(6.2)), [[2.72, 6.15]])
  assert.deepEqual(spans(take(9)), [[2.72, 6.4]], 'a cursor that stays: out 0.4 s after the typing')
  // Gone at 4.12 s: the camera zooms in early enough to hold 2.5 s first, as the cursor came into view long before.
  assert.deepEqual(spans(take(3.9, [])), [[0.75, 3.85]])
  // Come into view at 2.73 s, gone at 4.12 s: no time for the camera to hold, a flinch, so the clicks play wide.
  assert.deepEqual(take(3.9, [], 2.5), [])
  const flick = moves([[0, 1400, 900], [4, 1400, 900], [4.1, 2800, 1700], [4.3, 2800, 1700], [4.4, 1400, 900], [20, 1400, 900]])
  const zs = generateAutoZooms([...flick, click(3), click(3.6), click(6)].sort((a, b) => a.t - b.t), sources, auto(), {}, [])
  assert.deepEqual(zs.map((z) => [+z.start.toFixed(2), +z.end.toFixed(2)]), [[2.72, 6.4]], 'a flick out and back is part of the shot')
})

test('generateAutoZooms: shots glide into a near one, keep their distance from a far one, and the most work wins', () => {
  const sources = createProject('t', { duration: 30, screen: SCREEN }).sources
  const at = (x: number, y: number, ...ts: number[]): InputEvent[] => ts.map((t) => ({ t, type: 'down', x, y, button: 'left' }))
  const spans = (events: InputEvent[]) => generateAutoZooms(events.sort((a, b) => a.t - b.t), sources, auto(), {}, []).map((z) => [+z.start.toFixed(2), +z.end.toFixed(2)])
  // Too wide for one view, but half a view apart: the camera glides from one to the next. The first starts early,
  // to hold 2.5 s before the camera sets off.
  assert.deepEqual(spans([...at(1000, 900, 3, 3.6), ...at(1700, 900, 5, 5.6)]), [[1.62, 4.72], [4.72, 7.82]])
  // Less than 6 s after the first would zoom out, the camera stays in and glides; later, it is out in between.
  assert.deepEqual(spans([...at(1000, 900, 3, 3.6), ...at(1700, 900, 9, 9.6)]), [[2.72, 8.72], [8.72, 11.82]])
  assert.deepEqual(spans([...at(1000, 900, 3, 3.6), ...at(1700, 900, 13, 13.6)]), [[2.72, 5.82], [12.72, 15.82]])
  // Across the screen: out 6 s between them, the first ending early to make room where it can.
  assert.deepEqual(spans([...at(1000, 900, 1, 3, 3.6, 4.4), ...at(2700, 1700, 11, 11.6)]), [[0.72, 4.72], [10.72, 13.94]])
  // No room for both: the shot with more work in it wins, though the other comes first.
  assert.deepEqual(spans([...at(1000, 900, 3, 3.6), ...at(2700, 1700, 5, 5.6, 6.2)]), [[4.72, 7.94]])
  // Smooth moves longer, so its shots keep 8 s apart: 2 s more, not twice as long.
  const smooth = (gap: number) => generateAutoZooms([...at(1000, 900, 3, 3.6), ...at(2700, 1700, 3.6 + gap, 4.2 + gap)], sources, { ...auto(), screenAnimation: 'smooth' }, {}, []).length
  assert.deepEqual([smooth(10), smooth(11)], [1, 2])
})

test('auto zooms hold still: the camera moves only to zoom in, out, or from one shot to the next', () => {
  const sources = createProject('t', { duration: 20, screen: SCREEN }).sources
  const click = (t: number, [x, y]: number[]): InputEvent => ({ t, type: 'down', x, y, button: 'left' })
  // Tabs along the top of the screen, a tab at the bottom, the top again, then a form in the middle, with the
  // cursor wandering about the tabs between clicks. A camera that followed it swayed and whipped after it.
  const path: Array<[number, number, number]> = [[0, 1800, 150], [3.3, 2300, 200], [3.6, 1700, 160], [4.6, 1800, 150], [4.8, 1400, 1700], [6.2, 1400, 1700], [6.4, 1900, 180], [7.2, 2200, 220], [8.3, 1900, 180], [8.5, 1400, 1700], [9.5, 1400, 1700], [12, 900, 1100], [20, 900, 1100]]
  const clicks = [click(3, [1800, 150]), click(3.6, [1700, 160]), click(4.4, [1800, 150]), click(5, [1400, 1700]), click(7, [1900, 180]), click(7.5, [1950, 200]), click(8, [1900, 180]), click(9, [1400, 1700]), click(13, [900, 1100]), click(13.5, [950, 1150])]
  const events = [...moves(path), ...clicks].sort((a, b) => a.t - b.t)
  for (const screenAnimation of ['focused', 'smooth'] as const) {
    const project = createProject('t', { duration: 20, screen: SCREEN, events: 'sources/events.jsonl' })
    project.style.screenAnimation = screenAnimation
    const zs = generateAutoZooms(events, sources, { ...auto(), screenAnimation }, {}, [])
    if (screenAnimation === 'focused') assert.deepEqual(zs.map((z) => [+z.start.toFixed(2), +z.end.toFixed(2)]), [[1.25, 4.39], [12.72, 15.82]], 'the lone tab clicks play wide, and so do the tabs the cursor leaves too soon')
    // Over each zoom the camera makes one move, in, and then holds still until the zoom ends, in either style.
    const { view } = setup(zs, events, { project })
    assert.ok(zs.length && zs.every((z) => z.target.kind === 'point'), screenAnimation)
    assert.deepEqual(problems(project), [], `${screenAnimation}: planned at Focused, Smooth shots held under a second`)
    for (const z of zs) {
      let [moves, was, held] = [0, false, 0]
      for (let t = z.start; t + 1 / 60 <= z.end; t += 1 / 60) {
        const [u, v] = [view(t), view(t + 1 / 60)]
        const moving = Math.hypot(v.center.x - u.center.x, v.center.y - u.center.y) > 0.05 || Math.abs(v.scale - u.scale) > 1e-4
        moves += +(moving && !was)
        held = moving ? 0 : held + 1 / 60
        was = moving
      }
      assert.equal(moves, 1, `${screenAnimation}: the camera moves ${moves} times over ${z.start.toFixed(2)}-${z.end.toFixed(2)} s`)
      assert.ok(held >= 2.5 - 1 / 30, `${screenAnimation}: it holds ${held.toFixed(2)} s`)
    }
  }
})

test('generateAutoZooms: a lens holds still on the work, magnifies 2x at least, and keeps to that as the level changes', () => {
  const sources = createProject('t', { duration: 45, screen: SCREEN }).sources
  const press = (t: number): InputEvent => ({ t, type: 'down', x: 1400, y: 900, button: 'left' })
  const p = createProject('t', { duration: 45, screen: SCREEN })
  p.zooms = [...generateAutoZooms([press(3), press(3.6)], sources, auto(1.5), {}, []), ...generateAutoZooms([press(20), press(20.6)], sources, auto(1.5), { mode: 'loupe' }, [])]
  assert.deepEqual(p.zooms.map((z) => [z.mode ?? 'zoom', z.target.kind, z.level]), [['zoom', 'point', 1.5], ['loupe', 'point', 2]])
  p.style.autoZoom.level = 1.5
  setAutoZoom(p, [], auto(3))
  assert.deepEqual(p.zooms.map((z) => z.level), [3, 3])
  setAutoZoom(p, [], auto(1.25))
  assert.deepEqual(p.zooms.map((z) => z.level), [1.25, 2])
})

test('generateAutoZooms: in a loupe look, a lens follows a slow sweep, never a trip, a glide to work, a resting hand, or a drag; lenses close together join', () => {
  const sources = createProject('t', { duration: 30, screen: SCREEN }).sources
  const press = (t: number, x: number, y: number, type: 'down' | 'up' = 'down'): InputEvent => ({ t, type, x, y, button: 'left' })
  const spans = (zs: Zoom[]) => zs.map((z) => [+z.start.toFixed(2), +z.end.toFixed(2), z.mode ?? 'zoom'])
  // Along a chart at a ninth of the screen a second, a rest, a quick trip to the corner, a hand resting there, and a
  // slow drag across the screen.
  const jitter = Array.from({ length: 24 }, (_, i): [number, number, number] => [12 + (i + 1) / 8, 2700 + (i % 2 ? 15 : -15), 1700 + (i % 2 ? -10 : 10)])
  const path: Array<[number, number, number]> = [[0, 500, 900], [2, 500, 900], [5, 1500, 900], [8, 1500, 900], [8.3, 2700, 1700], [12, 2700, 1700], ...jitter, [16, 2700, 1700], [18, 1000, 1700], [30, 1000, 1700]]
  const events = [...moves(path), press(16, 2700, 1700), press(18, 1000, 1700, 'up')].sort((a, b) => a.t - b.t)
  const glass = { mode: 'loupe' as const }
  assert.deepEqual(spans(generateAutoZooms(events, sources, auto(), glass, [])), [[1.66, 5.4, 'loupe']], 'up as the sweep sets off, gone 0.4 s after it ends')
  assert.deepEqual(generateAutoZooms(events, sources, auto(), {}, []), [], 'a full zoom look plans no lens: the sweep plays wide')
  // The same glide is a slow trip when the cursor stays where it stopped until work starts there, or the take ends.
  const glide: Array<[number, number, number]> = [[0, 500, 900], [2, 500, 900], [5, 1500, 900], [8, 1500, 900], [8.5, 2700, 1700], [30, 2700, 1700]]
  const plan = (path: Array<[number, number, number]>, ...more: InputEvent[]) => spans(generateAutoZooms([...moves(path), ...more].sort((a, b) => a.t - b.t), sources, auto(), glass, []))
  assert.deepEqual(plan(glide, press(7, 1500 + 40, 900)), [[6.06, 7.4, 'loupe']], 'only the click gets the glass')
  assert.deepEqual(plan(glide, { t: 7, type: 'scroll', x: 1500, y: 900, dx: 0, dy: 40 }), [])
  assert.deepEqual(plan(glide.slice(0, 3).concat([[30, 1500, 900]])), [])
  assert.deepEqual(plan(glide), [[1.66, 5.4, 'loupe']], 'left where it stopped: a sweep')
  // A hand fidgeting with the mouse circles one row as slowly, but gets nowhere.
  const fidget = Array.from({ length: 80 }, (_, i): [number, number, number] => [1 + i / 10, 1500 + 173 * Math.cos(i * Math.PI / 10), 900 + 60 * Math.sin(i * Math.PI / 10)])
  assert.deepEqual(plan([[0, 1500 + 173, 900], ...fidget, [9.2, 2700, 1700], [30, 2700, 1700]]), [])
  // A lens less than 2 s before the next glides into it, when they are near. Far apart, the glass would ride the
  // trip across the screen: a lens ends early to make room for the next, or the two clash and one plays wide.
  const then = (x: number, y: number) => plan([...glide.slice(0, 3), [6, 1500, 900], [6.3, x, y], [30, x, y]], press(6.5, x, y))
  assert.deepEqual(then(1700, 1000), [[1.66, 5.56, 'loupe'], [5.56, 6.9, 'loupe']])
  assert.deepEqual(then(2700, 1700), [[1.66, 3.56, 'loupe'], [5.56, 6.9, 'loupe']])
  // Two sweeps near each other are one lens on the cursor; a lens glides on only once it has held 1 s.
  assert.deepEqual(plan([[0, 500, 900], [2, 500, 900], [4, 1000, 900], [4.8, 1000, 900], [6.8, 1500, 900], [8, 1500, 900], [8.3, 2700, 1700], [30, 2700, 1700]]), [[1.66, 7.2, 'loupe']])
  assert.deepEqual(plan([[0, 500, 900], [3.2, 500, 900], [5.2, 1000, 900], [8, 1000, 900], [8.3, 2700, 1700], [30, 2700, 1700]], press(3, 500, 900)), [[2.86, 5.6, 'loupe']], 'the click lens would glide on after 0.5 s: the sweep takes the glass')
  const at = (...ts: Array<[number, number, number]>) => generateAutoZooms(ts.map(([t, x, y]) => press(t, x, y)), sources, auto(), glass, [])
  assert.deepEqual(spans(at([3, 500, 500], [5.5, 2400, 1400])), [[2.06, 3.4, 'loupe']])
  assert.deepEqual(spans(at([3, 500, 500], [8, 2400, 1400])), [[2.06, 3.4, 'loupe'], [7.06, 8.4, 'loupe']])
  // A lens on a click holds still on it, as the cursor comes and goes: one on the cursor rode the trip there.
  assert.deepEqual(at([3, 500, 500])[0].target, point(500 / 2880, 500 / 1800))
  // A loupe look takes the glass everywhere: the work at 3 and 3.6 too.
  const work = [press(3, 500, 500), press(3.6, 500, 500), press(10, 2400, 1400)]
  const look = generateAutoZooms(work, sources, auto(), { mode: 'loupe', size: 200 }, [])
  assert.deepEqual(spans(look), [[2.38, 4, 'loupe'], [9.06, 10.4, 'loupe']])
  assert.ok(look.every((z) => z.size === 200))
  // A plan still as made is planned again at a new level, and a level of 1 plans nothing. A take that plays wide
  // gets its zooms, in the look last picked, when its level is raised; zooms deleted by hand stay deleted.
  const p = createProject('t', { duration: 30, screen: SCREEN })
  p.zooms = generateAutoZooms(work, p.sources, auto())
  assert.deepEqual(p.zooms.map((z) => z.mode ?? 'zoom'), ['zoom'])
  setAutoZoom(p, work, auto(3))
  assert.deepEqual(spans(p.zooms), spans(generateAutoZooms(work, p.sources, auto(3))))
  assert.notDeepEqual(spans(p.zooms), spans(generateAutoZooms(work, p.sources, auto())))
  setAutoZoom(p, work, auto(1))
  assert.deepEqual(p.zooms, [])
  setAutoZoom(p, work, auto(1.5), glass)
  assert.deepEqual(spans(p.zooms), spans(look))
  p.zooms = []
  setAutoZoom(p, work, auto(2))
  assert.deepEqual(p.zooms, [])
})

test('generateAutoZooms: with the camera and the glass, shots hold the work and a lens takes what they leave wide', () => {
  assert.deepEqual(autoLook('camera', { mode: 'loupe', size: 180 }), {}, 'the style decides the type, not the zoom picked last')
  assert.deepEqual(autoLook('glass'), { mode: 'loupe' })
  assert.deepEqual(autoLook('both', { mode: 'loupe', size: 180, liquid: true }), { mode: 'loupe', size: 180, liquid: true, camera: true })

  const click = (t: number, x = 1400, y = 900): InputEvent => ({ t, type: 'down', x, y, button: 'left' })
  const sources = createProject('t', { duration: 45, screen: SCREEN }).sources
  const events = [click(0.2), click(3), click(4, 1500, 1000), click(14), click(24.5, 600, 400), click(37, 100, 100), click(37.7, 2800, 1700), click(38.4, 100, 1700), click(39.1, 2800, 100), click(44.9)]
  const typing = [{ start: 25, end: 28 }]
  const spans = (zs: Zoom[]) => zs.map((z) => [+z.start.toFixed(2), +z.end.toFixed(2), z.mode ?? 'zoom', z.level])
  const both = generateAutoZooms(events, sources, auto(1.45), autoLook('both', { mode: 'loupe', size: 180 }), typing)
  // The lone click at 14 and the first of the burst across the screen get a lens, 2x at least and the size picked
  // last; the click at the end has no time for one.
  assert.deepEqual(spans(both), [[0, 4.4, 'zoom', 1.45], [13.06, 14.4, 'loupe', 2], [24.22, 28.4, 'zoom', 1.45], [36.06, 37.4, 'loupe', 2]])
  assert.deepEqual(spans(both.filter((z) => !z.mode)), spans(generateAutoZooms(events, sources, auto(1.45), {}, typing)), 'the shots are the ones the camera plans alone')
  assert.ok(both.every((z) => z.auto && z.enabled && (z.mode ? z.size === 180 : !z.size)))
  // The frame stays still around the camera's moves: a lone click within 2 s of them plays wide, and a later one gets its lens.
  const near = [click(3), click(3.6), click(7.5, 400, 300), click(12, 2400, 1500)]
  assert.deepEqual(spans(generateAutoZooms(near, sources, auto(), autoLook('both'), [])), [[2.72, 5.82, 'zoom', 2], [11.06, 12.4, 'loupe', 2]])

  // Planned again at a new level, the plan stays both, whatever Settings has by then.
  const p = createProject('t', { duration: 45, screen: SCREEN })
  p.zooms = generateAutoZooms(events, p.sources, auto(), autoLook('both'))
  setAutoZoom(p, events, auto(3), autoLook('camera'))
  assert.deepEqual(p.zooms.map((z) => [z.mode ?? 'zoom', z.level]), [['zoom', 3], ['loupe', 3], ['loupe', 3], ['loupe', 3]])
  // Turned on in the editor, a take with no zooms is planned as Settings has it.
  const off = createProject('t', { duration: 45, screen: SCREEN })
  off.style.autoZoom = { enabled: false, level: 2 }
  setAutoZoom(off, events, auto(2), autoLook('both'))
  assert.deepEqual(off.zooms.map((z) => z.mode ?? 'zoom'), ['zoom', 'loupe', 'loupe', 'loupe'])
})

test('autoZoomOnce: auto zooms on the first open only, never again after the user deletes them', () => {
  const events: InputEvent[] = [3, 3.6].map((t) => ({ t, type: 'down', x: 1400, y: 900, button: 'left' }))
  const p = createProject('t', { duration: 20, screen: SCREEN, events: 'sources/events.jsonl' })
  assert.equal(autoZoomOnce(p, events), true)
  assert.ok(p.autoZoomed && p.zooms.length === 1 && p.zooms[0].auto)
  p.zooms = []
  assert.equal(autoZoomOnce(p, events), false)
  assert.deepEqual(p.zooms, [], 'deleted zooms stay deleted')
  const off = createProject('t', { duration: 20, screen: SCREEN })
  off.style.autoZoom.enabled = false
  assert.equal(autoZoomOnce(off, events), true)
  assert.ok(off.autoZoomed && off.zooms.length === 0, 'auto zoom off: marked, nothing generated')
})

test('setAutoZoom: auto zooms follow the toggle, level, and pace; a manual zoom and what the user changed stay', () => {
  const events: InputEvent[] = [3, 3.6].map((t) => ({ t, type: 'down', x: 1400, y: 900, button: 'left' }))
  const p = createProject('t', { duration: 20, screen: SCREEN })
  p.style.autoZoom.enabled = false
  const manual = { id: 'm', start: 10, end: 12, level: 1.5, target: { kind: 'cursor' as const }, enabled: true }
  p.zooms = [manual]
  const autos = () => p.zooms.filter((z) => z.auto).map((z) => [z.start, z.end, z.level, z.enabled])
  const plan = (level: number, screenAnimation: 'focused' | 'smooth', enabled = true) =>
    generateAutoZooms(events, p.sources, { autoZoom: { enabled: true, level }, screenAnimation }).map((z) => [z.start, z.end, z.level, enabled])
  setAutoZoom(p, events, auto(2))
  assert.ok(p.style.autoZoom.enabled && p.zooms.length === 2 && p.zooms[1].auto && p.zooms[1].enabled, 'turned on with none: generated')
  setAutoZoom(p, events, { ...auto(3), screenAnimation: 'smooth' })
  assert.equal(p.style.screenAnimation, 'smooth')
  assert.deepEqual(autos(), plan(3, 'smooth'), 'untouched: planned again at the new level and pace')
  assert.notDeepEqual(plan(3, 'smooth'), plan(2, 'focused'))
  setAutoZoom(p, events, { ...auto(3, false), screenAnimation: 'smooth' }) // a preset with auto zoom off
  setAutoZoom(p, events, auto(2, false))
  assert.deepEqual(autos(), plan(2, 'focused', false), 'off: still planned along, and still off')
  setAutoZoom(p, events, auto(2))
  assert.deepEqual(autos(), plan(2, 'focused'), 'back on: no duplicates')
  const mine = p.zooms.find((z) => z.auto)!
  Object.assign(mine, { start: 2, level: 2.5 }) // changed by hand on the timeline
  setAutoZoom(p, events, auto(2, false))
  assert.ok(!mine.enabled && manual.enabled && mine.level === 2.5, 'off: only auto zooms, a hand-set level untouched')
  setAutoZoom(p, events, { ...auto(3), screenAnimation: 'smooth' })
  assert.deepEqual([mine.enabled, mine.start, mine.level, p.zooms.length], [true, 2, 3, 2], 'changed by hand: its timing stays, and it takes the new level')
  assert.ok(p.zooms.includes(manual) && manual.level === 1.5)
})

test('zoom look: new zooms take the loupe last picked; a full zoom adds nothing', () => {
  assert.deepEqual(lookOf({ mode: 'loupe', size: 180, liquid: false }), { mode: 'loupe', size: 180 })
  assert.deepEqual(lookOf({ mode: 'zoom', size: 180, liquid: true }), {}, 'loupe size and shape mean nothing to a full zoom')
  assert.deepEqual(lookOf('garbage' as never), {}, 'a hand-edited settings file')
  const events: InputEvent[] = [3, 3.6].map((t) => ({ t, type: 'down', x: 1400, y: 900, button: 'left' }))
  const sources = createProject('t', { duration: 20, screen: SCREEN }).sources
  const [z] = generateAutoZooms(events, sources, auto(), { mode: 'loupe', size: 180, liquid: true })
  assert.ok(z.auto && z.mode === 'loupe' && z.size === 180 && z.liquid && z.level === 2)
})

const FIXTURE = join(import.meta.dirname, '../../../.context/fixtures/Demo #1 ✨ café.grip')
test('fixture: auto zooms cover every click, keep the cursor in frame and clicked elements whole', { skip: !existsSync(FIXTURE) && 'no fixture: npx electron scripts/fixture/make.ts' }, (t) => {
  const project: Project = JSON.parse(readFileSync(join(FIXTURE, 'project.json'), 'utf8'))
  const events = parseEvents(readFileSync(join(FIXTURE, 'sources/events.jsonl'), 'utf8'))
  const zooms = generateAutoZooms(events, project.sources, project.style)
  t.diagnostic(`auto zooms: ${zooms.map((z) => `${z.start.toFixed(2)}-${z.end.toFixed(2)}`).join(', ')}`)
  const clicks = events.filter((e): e is Extract<InputEvent, { button: unknown }> => e.type === 'down')
  assert.ok(zooms.length > 0)
  for (const c of clicks) assert.ok(zooms.some((z) => z.start <= c.t - 0.25 && z.end >= c.t + 0.4), `click at ${c.t} is not covered`)
  zooms.forEach((z, i) => assert.ok(z.start >= 0 && z.end <= project.sources.duration && (i === 0 || zooms[i - 1].end <= z.start)))

  for (const style of ['focused', 'smooth'] as const) {
    project.style.screenAnimation = style
    const { p, view } = setup(zooms, events, { project })
    for (const t of frames(0, project.sources.duration)) {
      const v = visible(view(t))
      const c = cursorAt(p.cursor, t)!
      assert.ok(c.x >= v.x0 && c.x <= v.x1 && c.y >= v.y0 && c.y <= v.y1, `cursor out of frame at t=${t}`)
    }
    const r = layoutAt(p.layout, 0).screen!.rect
    for (const c of clicks) {
      const v = visible(view(c.t))
      // The zoom in lands through the click: most of the way in as it happens, and in right after.
      assert.ok(view(c.t).scale > 1.5, `not zoomed in at the click at ${c.t}: ${view(c.t).scale.toFixed(3)} (${style})`)
      if (style === 'focused') assert.ok(view(c.t + 0.35).scale > 1.98, `not in after the click at ${c.t}: ${view(c.t + 0.35).scale.toFixed(3)}`)
      const x = r.x + (c.x * r.w) / project.sources.screen!.width
      const y = r.y + (c.y * r.h) / project.sources.screen!.height
      // Within the focus zone (plus spring slack), so the element around the click is in frame.
      assert.ok(Math.abs(x - view(c.t).center.x) <= 0.45 * v.hw && Math.abs(y - view(c.t).center.y) <= 0.45 * v.hh, `click at ${c.t} is off center`)
    }
  }
})

/** Click a field, type for 8 s, and meanwhile park the cursor toward the camera's corner, jittering
 *  there: framing the field alone leaves the cursor under the camera. */
function typingBesideCamera(pos: CameraPosition, edit: (p: Project) => void = () => {}) {
  const flip = (x: number, y: number): [number, number] => [pos.endsWith('left') ? 2880 - x : x, pos.startsWith('top') ? 1800 - y : y]
  const field = flip(1500, 950)
  const park = flip(2460, 1460)
  const rest = Array.from({ length: 56 }, (_, i): [number, number, number] => [5 + (i + 1) / 8, park[0] + (i % 2 ? 15 : -15), park[1] + (i % 2 ? -10 : 10)])
  const keys: InputEvent[] = Array.from({ length: 32 }, (_, i) => ({ t: 2 + i * 0.25, type: 'key', down: true, key: 'a', code: 0, mods: [] }))
  const click: InputEvent = { t: 1.5, type: 'down', x: field[0], y: field[1], button: 'left' }
  const events = [...moves([[0, ...field], [3, ...field], [5, ...park], ...rest]), click, ...keys].sort((a, b) => a.t - b.t)
  const project = createProject('t', { duration: 12, screen: SCREEN, camera: CAMERA, events: 'sources/events.jsonl' })
  project.style.camera.position = pos
  edit(project)
  return { field, ...setup([zoom({ start: 1, end: 12 })], events, { project, duration: 12 }) }
}
const CORNERS: CameraPosition[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right']

test('a picture-in-picture camera never covers the cursor or the field being typed in, in any corner', () => {
  for (const pos of CORNERS) {
    const { p, view, field } = typingBesideCamera(pos)
    const r = layoutAt(p.layout, 0).screen!.rect
    const field0 = { x: r.x + (field[0] * r.w) / 2880, y: r.y + (field[1] * r.h) / 1800 }
    for (const t of frames(1.5, 12)) {
      const v = view(t)
      const scene = sceneAt(p, t)
      const cam = scene.camera!.rect // as drawn at t: stepped back by the zoom
      const out = (q: { x: number; y: number }) => ({ x: (q.x - v.center.x) * v.scale + 960, y: (q.y - v.center.y) * v.scale + 600 })
      const under = (q: { x: number; y: number }, w = 0, h = 0) => q.x + w > cam.x && q.x < cam.x + cam.w && q.y + h > cam.y && q.y < cam.y + cam.h
      const c = out(cursorAt(p.cursor, t)!)
      const f = out(field0)
      // The whole arrow: 14 x 20 points right of and below its tip, magnified by the zoom.
      const k = scene.cursor!.scale * v.scale
      assert.equal(scene.cursor!.image, 'arrow')
      assert.ok(!under(c, 14 * k, 20 * k), `${pos}: cursor at ${c.x.toFixed(0)},${c.y.toFixed(0)} under the camera at t=${t.toFixed(2)}`)
      assert.ok(c.x >= 0 && c.x <= 1920 && c.y >= 0 && c.y <= 1200, `${pos}: cursor out of frame at t=${t.toFixed(2)}`)
      assert.ok(!under(f) && f.x >= 0 && f.x <= 1920 && f.y >= 0 && f.y <= 1200, `${pos}: field hidden at t=${t.toFixed(2)}`)
    }
    // Clearing the camera is part of the framing, not a fight with it: a cursor jittering in place
    // at the camera's edge does not shake the view.
    const c0 = view(7).center
    for (const t of frames(7, 9.5)) assert.ok(Math.hypot(view(t).center.x - c0.x, view(t).center.y - c0.y) < 0.5, `${pos}: the view drifts at t=${t.toFixed(2)}`)
  }
})

test('vertical output: following the cursor near the camera pans it out from under the camera, in any corner', () => {
  for (const pos of CORNERS) {
    const to: [number, number] = [pos.endsWith('left') ? 900 : 1980, pos.startsWith('top') ? 250 : 1550]
    const project = createProject('t', { duration: 6, screen: SCREEN, camera: CAMERA, events: 'sources/events.jsonl' })
    project.style.camera.position = pos
    const { p, view } = setup([], moves([[0, 1440, 900], [2, ...to], [6, ...to]]), { project, width: 1080, height: 1920, duration: 6 })
    for (const t of frames(0, 3.5)) { // until the resting cursor hides
      const v = view(t)
      const { camera, cursor } = sceneAt(p, t)
      const cam = camera!.rect
      const x = (cursor!.x - v.center.x) * v.scale + 540
      const y = (cursor!.y - v.center.y) * v.scale + 960
      const k = cursor!.scale * v.scale
      assert.ok(!(x + 14 * k > cam.x && x < cam.x + cam.w && y + 20 * k > cam.y && y < cam.y + cam.h), `${pos}: cursor at ${x.toFixed(0)},${y.toFixed(0)} under the camera at t=${t.toFixed(2)}`)
    }
  }
})

test('only a picture-in-picture camera moves the view: hidden, fullscreen, or turned off do not', () => {
  const alone = typingBesideCamera('bottom-right', (p) => delete p.sources.camera)
  const edits: Array<(p: Project) => void> = [
    (p) => (p.style.camera.visible = false),
    ...(['hidden', 'fullscreen'] as const).map((kind) => (p: Project) => (p.layouts = [{ id: 'l', start: 0, end: 12, kind }])),
  ]
  for (const edit of edits) {
    const { view } = typingBesideCamera('bottom-right', edit)
    for (const t of frames(1, 12)) assert.deepEqual(view(t), alone.view(t), `t=${t}`)
  }
  const pip = typingBesideCamera('bottom-right')
  assert.ok(frames(1, 12).some((t) => Math.abs(pip.view(t).center.x - alone.view(t).center.x) > 20), 'a corner camera does')
})

const problems = (p: Project) => zoomProblems(p, timeMap(p.clips), layoutOf(p, timeMap(p.clips)))

test('zoom problems: each fix leaves nothing to fix, and the camera then holds still across the cut', () => {
  // 20 s recorded, 5-8 s cut out: output 0-17 s with a jump at 5 s.
  const clips: Clip[] = [{ id: 'a', start: 0, end: 5, speed: 1, volume: 1 }, { id: 'b', start: 8, end: 20, speed: 1, volume: 1 }]
  const pt = (x: number, y: number) => ({ kind: 'point' as const, x, y })
  // The last: a time at which the camera holds still once fixed.
  const cases: Array<[string, Zoom[], RegExp, object | object[], number?]> = [
    ['out over the cut', [zoom({ id: 'z', start: 1, end: 4.9 })], /moves out over 4.9-5.5 s, and the cut at 5 s/, { type: 'set_zoom', id: 'z', end: 4.4 }],
    ['in over the cut', [zoom({ id: 'z', start: 4.8, end: 12 })], /moves in over 4.8-5.4 s, and the cut at 5 s/, { type: 'set_zoom', id: 'z', start: 5 }],
    ['a flinch', [zoom({ id: 'z', start: 10, end: 10.5 })], /in at 7.6 s and leaves at 7.5 s, so it holds only 0 s/, { type: 'set_zoom', id: 'z', end: 8.6 }],
    ['a flinch at the end', [zoom({ id: 'z', start: 19.8, end: 20 })], /holds only 0 s/, { type: 'set_zoom', id: 'z', end: 17, start: 15.4 }],
    ['the end mid zoom-out', [zoom({ id: 'z', start: 15, end: 19.8 })], /the video ends at 17 s while the camera is still moving out/, { type: 'set_zoom', id: 'z', end: 17 }],
    ['cut out', [zoom({ id: 'z', start: 5.5, end: 7.5 })], /never plays/, { type: 'remove_zoom', id: 'z' }],
    ['a stretch out over the cut', [zoom({ id: 'y', start: 1, end: 3 }), zoom({ id: 'z', start: 3.3, end: 4.9 })], /Zooms y to z/, { type: 'set_zoom', id: 'z', end: 4.4 }],
    ['a loupe out over the cut', [zoom({ id: 'z', start: 1, end: 4.95, mode: 'loupe' })], /the loupe moves out over 4.95-5.19 s/, { type: 'set_zoom', id: 'z', end: 4.76 }],
    ['a glide that never lands', [zoom({ id: 'y', start: 9, end: 12, target: pt(0.2, 0.25) }), zoom({ id: 'z', start: 12.2, end: 13, target: pt(0.8, 0.75) })], /glides to it from zoom y over 9.2-10.22 s and moves on at 10 s/, { type: 'set_zoom', id: 'z', end: 10.73 }, 10.3],
    ['a glide into the end', [zoom({ id: 'y', start: 15, end: 19, target: pt(0.2, 0.25) }), zoom({ id: 'z', start: 19.2, end: 20, target: pt(0.8, 0.75) })], /holds only 0 s. Hold it at least 0.5 s/, [{ type: 'set_zoom', id: 'y', end: 15.47 }, { type: 'set_zoom', id: 'z', start: 15.47 }], 16.9],
  ]
  for (const [name, zooms, message, fix, holds] of cases) {
    const project = createProject('t', { duration: 20, screen: SCREEN, events: 'sources/events.jsonl' })
    project.clips = clips
    project.zooms = zooms
    const found = problems(project)
    assert.equal(found.length, 1, name)
    assert.match(found[0].message, message, name)
    assert.deepEqual(found[0].fix, [fix].flat(), name)
    applyEdits(project, found[0].fix, {}, null)
    assert.deepEqual(problems(project), [], `${name}: fixed`)
    const { view } = setup(project.zooms, [], { clips })
    const still = (t: number) => Math.abs(view(t + 0.01).scale - view(t - 0.01).scale) < 0.01
    // A zoom moved onto the cut starts moving there, over the new picture.
    assert.ok(still(4.98) && (name === 'in over the cut' || still(5.02)), `${name}: the camera holds still across the cut`)
    if (holds) assert.ok(Math.hypot(view(holds + 0.05).center.x - view(holds - 0.05).center.x, view(holds + 0.05).center.y - view(holds - 0.05).center.y) < 1 && still(holds), `${name}: the camera holds still at ${holds} s`)
  }
  // Without the fix, the camera is mid-move on the cut.
  const { view } = setup([zoom({ start: 1, end: 4.9 })], [], { clips })
  assert.ok(Math.abs(view(5.01).scale - view(4.99).scale) > 0.01)
})
