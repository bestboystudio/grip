// Pure render, part 2: the ONE path from (prepared project, t) to pixels.
// Preview (src/lib/player.svelte.ts) and export (src/engine/export) both call renderFrame.
// Owner: compositor.

import { sceneAt, type CursorLayer, type Loupe, type Prepared, type View } from './scene.ts'
import { clipAt, toSource, type TimeMap } from '../shared/timemap.ts'
import { loupesAcross, viewAt } from './zoom/index.ts'
import { screenAt } from './layout.ts'
import { cursorAt } from './motion/index.ts'
import type { FrameSource } from './media/index.ts'
import type { Motion, Renderer } from './gpu/renderer.ts'

export interface Media {
  screen?: FrameSource
  camera?: FrameSource
  matte?: FrameSource
}

/** Output seconds each frame integrates for motion blur: a 180 degree shutter at 30 fps. Fixed in
 *  output time, so preview and export at any frame rate blur the same way. */
export const SHUTTER = 1 / 60
const SAMPLES = 9

export async function renderFrame(r: Renderer, p: Prepared, media: Media, t: number): Promise<void> {
  const scene = sceneAt(p, t)
  const cam = scene.camera
  const { shapes, sources } = p.input.project
  const got = await Promise.allSettled([
    !scene.screen || !media.screen ? null
    : shapes?.length && media.screen.marked ? media.screen.marked(shapes, sources.screen?.scale ?? 1)
    : media.screen.frameAt(scene.src),
    cam && media.camera ? media.camera.frameAt(cam.src) : null,
    cam?.removeBackground && media.matte ? media.matte.frameAt(cam.src) : null,
  ])
  const [screen, camera, matte] = got.map((g) => (g.status === 'fulfilled' ? g.value : null))
  try {
    const failed = got.find((g) => g.status === 'rejected')
    if (failed) throw failed.reason // after collecting the others, so no decoded frame leaks
    await r.draw(scene, { screen, camera, matte }, motionAt(p, t))
  } finally {
    screen?.close()
    camera?.close()
    matte?.close()
  }
}

/** Output seconds before a cut at which the next clip starts decoding. */
const PREFETCH = 0.5

/** Rendering in sequence (playback, export): shortly before t reaches a cut, start decoding where the
 *  next clip begins on each source's spare decoder (FrameSource.prefetch), so the frame after the cut
 *  is ready instead of waiting for a seek and a decode from the keyframe. Calls for the same cut after
 *  the first cost nothing. */
export function prefetchCut(p: Prepared, media: Media, t: number): void {
  const i = clipAt(p.map, t) + 1
  const src = p.map.clips[i]?.start
  if (src === undefined || p.map.outStarts[i] - t > PREFETCH) return
  const now = toSource(p.map, t)
  for (const m of [media.screen, media.camera, media.matte]) m?.prefetch(src, now)
}

/** Shutter sample times around output time t, clamped to the clip playing at t so motion blur
 *  never smears across a cut. */
export function shutter(map: TimeMap, t: number, amount = 1): number[] {
  const i = clipAt(map, t)
  const c = map.clips[i]
  const a = map.outStarts[i]
  const b = a + (c.end - c.start) / c.speed
  return Array.from({ length: SAMPLES }, (_, k) => Math.min(Math.max(t + amount * SHUTTER * (k / (SAMPLES - 1) - 0.5), a), b))
}

/** Shutter samples of the zoom view, the cursor, and the lenses around t, or undefined when none of
 *  them moves (the renderer then draws one sample, so static frames cost nothing extra). Pure in (project, t). */
export function motionAt(p: Prepared, t: number): Motion | undefined {
  const { project, width: W, height: H } = p.input
  if (!(project.style.motionBlur > 0) || !p.map.clips.length) return
  const ts = shutter(p.map, t, Math.min(project.style.motionBlur, 1))
  const views = ts.map((x) => viewAt(p.zoom, x))
  // Cursor samples ride on the screen as it sits at t: a layout transition moves the screen without
  // blurring it, so it must not blur the cursor on it either. They also wear the image shown at t,
  // the one the renderer draws along them: a sample past a shape change keeps only its position and
  // tilt, since another image's scale on this one draws it the wrong size (5x for a 5x system arrow).
  const at = screenAt(p.layout, t)?.screen
  const now = cursorAt(p.cursor, t)
  const cursors = ts.map((x) => {
    const c = cursorAt(p.cursor, x)
    const r = at && c && screenAt(p.layout, x)?.screen
    if (!r || !at || !c || !now) return c
    const k = at.w / r.w
    return { ...now, x: at.x + (c.x - r.x) * k, y: at.y + (c.y - r.y) * k, angle: c.angle }
  })
  const lenses = loupesAcross(p.zoom, t, ts)
  // Keep the run of samples around t without a jump (an instant zoom, a teleporting cursor, an
  // instant loupe): a jump is a cut, not motion.
  const jump = 0.08 * Math.min(W, H)
  const step = (k: number) => Math.max(viewShift(views[k], views[k + 1], W, H), cursorShift(cursors[k], cursors[k + 1], views[k + 1]), ...lenses.map((l) => lensShift(l[k], l[k + 1], views[k + 1])))
  const mid = (SAMPLES - 1) / 2
  let lo = mid, hi = mid
  while (lo > 0 && step(lo - 1) < jump) lo--
  while (hi < SAMPLES - 1 && step(hi) < jump) hi++
  const v = views.slice(lo, hi + 1)
  const c = cursors.slice(lo, hi + 1)
  const l = lenses.map((x) => x.slice(lo, hi + 1))
  const fixed = v.every((x) => viewShift(x, v[0], W, H) < 1e-3)
  const still = fixed && c.every((x) => cursorShift(x, c[0], v[0]) < 1e-3 && x?.angle === c[0]?.angle) && l.every((x) => x.every((y) => lensShift(y, x[0], v[0]) < 1e-3))
  // A still view is one sample: only a moving one costs the renderer its reprojection pass.
  return still ? undefined : { views: fixed ? [v[0]] : v, cursors: c, loupes: l }
}

/** Largest movement of an output corner between two views, in output px. */
function viewShift(a: View, b: View, W: number, H: number): number {
  let m = 0
  for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) {
    const ux = (x - W / 2) / a.scale + a.center.x
    const uy = (y - H / 2) / a.scale + a.center.y
    m = Math.max(m, Math.hypot((ux - b.center.x) * b.scale + W / 2 - x, (uy - b.center.y) * b.scale + H / 2 - y))
  }
  return m
}

/** Largest movement of a lens's content in output px: its edge moving, and the rim's content as the magnification changes. */
function lensShift(a: Loupe, b: Loupe, v: View): number {
  return (Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(b.radius - a.radius) + (a.radius * Math.abs(b.scale - a.scale)) / a.scale) * v.scale
}

/** Cursor movement in output px. A cursor appearing or vanishing is not motion. */
function cursorShift(a: CursorLayer | null, b: CursorLayer | null, v: View): number {
  return a && b ? Math.hypot(b.x - a.x, b.y - a.y) * v.scale : 0
}
