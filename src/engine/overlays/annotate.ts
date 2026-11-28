// Owner: compositor (overlays). Shapes drawn on a screenshot: over a frozen area in the picker, and
// over a still in the editor (Project.shapes). paintShapes paints them on screen, into the PNG the
// picker copies, and onto the still the editor renders (src/engine/media): one code, the same pixels.
// Shapes live in the image's points (origin its top left); painting scales them by `k` px per point.

import { paintStroke } from './drawings.ts'
import type { Point, Shape } from '../../shared/project.ts'

export type { Shape }
export type P = Point
export type Arrow = Extract<Shape, { kind: 'arrow' }>
export type Tool = 'arrow' | 'rect' | 'pen' | 'text' | 'blur'

/** Keyboard shortcuts of the tools, in toolbar order. */
export const TOOLS: Array<{ id: Tool; key: string; label: string }> = [
  { id: 'arrow', key: 'a', label: 'Arrow' },
  { id: 'rect', key: 'r', label: 'Rectangle' },
  { id: 'pen', key: 'p', label: 'Pen' },
  { id: 'text', key: 't', label: 'Text' },
  { id: 'blur', key: 'b', label: 'Pixelate' },
]
export const COLORS = [
  { value: '#ff3b30', name: 'Red' },
  { value: '#ffcc00', name: 'Yellow' },
  { value: '#34c759', name: 'Green' },
  { value: '#0a84ff', name: 'Blue' },
  { value: '#ffffff', name: 'White' },
  { value: '#1c1c1e', name: 'Black' },
]
export const LINE = 4 // pt, arrows, rectangles, and pen
export const FONT = 20 // pt
const BLOCK = 9 // pt, pixel blocks of the pixelate tool
export const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, system-ui, sans-serif'

/** An arrow's points in order: its tail, the points its line passes through, its tip. */
export const arrowPoints = (s: Arrow): P[] => [s.a, ...(s.via ?? []), s.b]

/** The point at t (0..1) of the stretch from p1 to p2, its curve shaped by the points around them
 *  (centripetal Catmull-Rom, Barry and Goldman's form): each stretch is one cubic Bezier through its two
 *  points, and the line stays smooth through every point, with no loops or cusps where they bunch up. */
function through(p0: P, p1: P, p2: P, p3: P, t: number): P {
  const k = (a: P, b: P) => Math.max(Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)), 1e-4)
  const t1 = k(p0, p1)
  const t2 = t1 + k(p1, p2)
  const t3 = t2 + k(p2, p3)
  const u = t1 + (t2 - t1) * t
  const lerp = (a: P, b: P, ta: number, tb: number): P => ({ x: ((tb - u) * a.x + (u - ta) * b.x) / (tb - ta), y: ((tb - u) * a.y + (u - ta) * b.y) / (tb - ta) })
  const a1 = lerp(p0, p1, 0, t1)
  const a2 = lerp(p1, p2, t1, t2)
  const a3 = lerp(p2, p3, t2, t3)
  return lerp(lerp(a1, a2, 0, t2), lerp(a2, a3, t1, t3), t1, t2)
}

/** The point at t (0..1) of stretch j of the line through `ps` (from ps[j] to ps[j + 1]). Past an
 *  end, the line goes on straight, as if mirrored there. */
function stretch(ps: P[], j: number, t: number): P {
  const p1 = ps[j]
  const p2 = ps[j + 1]
  if (ps.length === 2) return { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t }
  const p0 = ps[j - 1] ?? { x: 2 * p1.x - p2.x, y: 2 * p1.y - p2.y }
  const p3 = ps[j + 2] ?? { x: 2 * p2.x - p1.x, y: 2 * p2.y - p1.y }
  return through(p0, p1, p2, p3, t)
}

/** An arrow's line from tail to tip: its two ends when straight, else `n` points per stretch along its
 *  curve, through each of its points. */
export function arrowPath(s: Arrow, n = 24): P[] {
  const ps = arrowPoints(s)
  if (ps.length === 2) return ps
  const out = [ps[0]]
  for (let j = 0; j < ps.length - 1; j++) for (let i = 1; i <= n; i++) out.push(i === n ? ps[j + 1] : stretch(ps, j, i / n))
  return out.filter((q, i) => !i || q.x !== out[i - 1].x || q.y !== out[i - 1].y)
}

/** An arrow along `line` (tail to tip) as one outline, tip first around: a shaft that widens from a
 *  fine tail to the head, and a head whose barbs sweep back past where the shaft meets it. The shaft
 *  follows the line, and the head points along its last stretch. The head grows with the line: a
 *  tenth of its length, from 4 to 10 line widths, and at most 60% of a very short arrow. */
export function arrowOutline(line: P[], w = LINE): P[] {
  const at0 = [0] // length along the line up to each of its points
  for (let i = 1; i < line.length; i++) at0.push(at0[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y))
  const len = at0.at(-1) || 1
  const b = line.at(-1)!
  /** The point `back` along the line from the tip, and the unit vector to its +side. */
  const along = (back: number): [P, P] => {
    const d = len - back
    let i = 1
    while (i < line.length - 1 && at0[i] < d) i++
    const [p, q] = [line[i - 1], line[i]]
    const l = at0[i] - at0[i - 1] || 1
    const f = (d - at0[i - 1]) / l
    return [{ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f }, { x: -(q.y - p.y) / l, y: (q.x - p.x) / l }]
  }
  const head = Math.min(Math.max(len * 0.1, w * 4), w * 10, len * 0.6)
  const barb = head * 0.55 // half the head's width
  const neck = head * 0.72 // where the shaft meets the head
  const shaft = head * 0.11 // half the shaft's width there: it widens with the head, so a long arrow keeps its shape
  const tail = shaft * 0.3
  // The head is rigid, along the line from the neck to the tip.
  const [n] = along(neck)
  const hl = Math.hypot(b.x - n.x, b.y - n.y) || 1
  const ux = (b.x - n.x) / hl
  const uy = (b.y - n.y) / hl
  const at = (back: number, side: number): P => ({ x: b.x - ux * back - uy * side, y: b.y - uy * back + ux * side }) // back from the tip
  // The shaft, from the neck to the tail: a point every few points along a curve.
  // ponytail: offsets fold on a bend tighter than the shaft's half width, a stroked shaft if one shows.
  const steps = line.length > 2 ? Math.max(2, Math.ceil((len - neck) / 4)) : 1
  const left: P[] = []
  const right: P[] = []
  for (let i = 0; i <= steps; i++) {
    const [q, v] = along(neck + ((len - neck) * i) / steps)
    const half = shaft + ((tail - shaft) * i) / steps
    left.push({ x: q.x + v.x * half, y: q.y + v.y * half })
    right.push({ x: q.x - v.x * half, y: q.y - v.y * half })
  }
  return [b, at(head, barb), ...left, ...right.reverse(), at(head, -barb)]
}

/** An arrow's handles: its points, then the middle of each stretch between two, where a drag adds a
 *  point (handle `points.length + j` sits on stretch j). */
export function arrowHandles(s: Arrow): { points: P[]; adds: P[] } {
  const ps = arrowPoints(s)
  return { points: ps, adds: ps.slice(1).map((_, j) => stretch(ps, j, 0.5)) }
}

/** The handle of `s` nearest p within `r` points (an index into its points, then its adds), or -1. */
export function handleAt(s: Arrow, p: P, r: number): number {
  const { points, adds } = arrowHandles(s)
  let best = -1
  ;[...points, ...adds].forEach((q, i) => {
    const d = Math.hypot(q.x - p.x, q.y - p.y)
    if (d <= r) [best, r] = [i, d]
  })
  return best
}

/** `s` with handle `h` dragged to p: a point moves there, and an add puts a new point there. A point
 *  between two within `snap` points of the straight line between them drops: that stretch is straight. */
export function dragHandle(s: Arrow, h: number, p: P, snap = 4): Arrow {
  const ps = arrowPoints(s)
  const k = h < ps.length ? h : h - ps.length + 1
  if (h < ps.length) ps[k] = p
  else ps.splice(k, 0, p)
  if (k > 0 && k < ps.length - 1 && toSegment(p, ps[k - 1], ps[k + 1]) < snap) ps.splice(k, 1)
  const { via: _, ...rest } = s
  return { ...rest, a: ps[0], b: ps.at(-1)!, ...(ps.length > 2 && { via: ps.slice(1, -1) }) }
}

const box = (a: P, b: P) => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) })

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

/** Screenshots are Display P3, like the screen they come from: canvases that paint them keep it. */
export const P3: CanvasRenderingContext2DSettings = { colorSpace: 'display-p3' }

/** Sizes from w x h down to tw x th, at most halving per step. One big drawImage samples a few
 *  pixels per block, so text pixelates to stray dots; a bilinear draw up to 2:1 averages every pixel in. */
export function halvings(w: number, h: number, tw: number, th: number): Array<[number, number]> {
  const steps: Array<[number, number]> = []
  while (w > tw || h > th) steps.push([(w = Math.max(tw, Math.ceil(w / 2))), (h = Math.max(th, Math.ceil(h / 2)))])
  return steps
}

/** Paint `shapes` over `image` (the frozen area, already drawn at 0,0 in output px). `k`: output px
 *  per point. The pixelate tool reads from `image`, so it hides what was captured, not other shapes. */
export function paintShapes(ctx: Ctx, shapes: Shape[], image: CanvasImageSource & { width: number }, k: number): void {
  const ik = image.width / (ctx.canvas.width / k) // image px per point
  for (const s of shapes) {
    ctx.save()
    ctx.scale(k, k)
    if (s.kind === 'blur') {
      const r = box(s.a, s.b)
      if (r.w >= 1 && r.h >= 1) {
        let src: CanvasImageSource = image
        let [x, y, w, h] = [r.x * ik, r.y * ik, r.w * ik, r.h * ik]
        for (const [nw, nh] of halvings(w, h, Math.max(1, Math.round(r.w / BLOCK)), Math.max(1, Math.round(r.h / BLOCK)))) {
          const step = new OffscreenCanvas(nw, nh)
          step.getContext('2d', P3)!.drawImage(src, x, y, w, h, 0, 0, nw, nh)
          ;[src, x, y, w, h] = [step, 0, 0, nw, nh]
        }
        ctx.imageSmoothingEnabled = false
        ctx.drawImage(src, x, y, w, h, r.x, r.y, r.w, r.h)
      }
    } else if (s.kind === 'pen') {
      paintStroke(ctx, s.points, s.color, LINE, 1)
    } else {
      // A soft shadow keeps every color readable on light and dark content alike.
      ctx.shadowColor = 'rgb(0 0 0 / 0.3)'
      ctx.shadowBlur = 3 * k
      ctx.shadowOffsetY = 0.5 * k
      ctx.strokeStyle = ctx.fillStyle = s.color
      ctx.lineWidth = LINE
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      if (s.kind === 'rect') {
        const r = box(s.a, s.b)
        ctx.beginPath()
        ctx.roundRect(r.x, r.y, r.w, r.h, Math.min(4, r.w / 2, r.h / 2))
        ctx.stroke()
      } else if (s.kind === 'arrow') {
        ctx.beginPath()
        for (const q of arrowOutline(arrowPath(s))) ctx.lineTo(q.x, q.y)
        ctx.closePath()
        ctx.fill()
        // Corners rounded a hair, with no second shadow falling on the fill.
        ctx.shadowColor = 'transparent'
        ctx.lineWidth = LINE * 0.25
        ctx.stroke()
      } else if (s.kind === 'text') {
        ctx.font = `600 ${FONT}px ${FONT_FAMILY}`
        ctx.textBaseline = 'top'
        s.text.split('\n').forEach((line, i) => ctx.fillText(line, s.at.x, s.at.y + i * FONT * 1.25))
      }
    }
    ctx.restore()
  }
}

/** Distance from p to the segment a-b. */
function toSegment(p: P, a: P, b: P): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy)
}

/** Distance from p to the line through `points`. */
const toPath = (p: P, points: P[]) => Math.min(...points.map((q, j) => toSegment(p, points[Math.max(0, j - 1)], q)))

/** The topmost shape under p, or -1: near an arrow, a pen stroke, or a rectangle's edge (so a mark
 *  can still go inside a rectangle), or inside a pixelated box or a text. `measure`: a line of
 *  text's width in points; `slop`: points of reach past a line (more when shown small). */
export function shapeAt(shapes: Shape[], p: P, measure: (line: string) => number, slop = 5): number {
  const near = LINE / 2 + slop
  const inside = (r: ReturnType<typeof box>, m: number) => p.x >= r.x - m && p.x <= r.x + r.w + m && p.y >= r.y - m && p.y <= r.y + r.h + m
  for (let i = shapes.length - 1; i >= 0; i--) {
    const s = shapes[i]
    let hit: boolean
    if (s.kind === 'pen') hit = toPath(p, s.points) <= near
    else if (s.kind === 'arrow') hit = toPath(p, arrowPath(s)) <= near
    else if (s.kind === 'text') {
      const lines = s.text.split('\n')
      hit = inside({ x: s.at.x, y: s.at.y, w: Math.max(...lines.map(measure)), h: lines.length * FONT * 1.25 }, slop - 1)
    } else {
      const r = box(s.a, s.b)
      hit = s.kind === 'blur' ? inside(r, 0) : inside(r, near) && !inside(r, -near)
    }
    if (hit) return i
  }
  return -1
}

/** `s` moved by (dx, dy). An arrow never moves whole: only its points do (dragHandle). */
export function moved(s: Shape, dx: number, dy: number): Shape {
  if (s.kind === 'arrow') return s
  const by = <T extends P>(q: T): T => ({ ...q, x: q.x + dx, y: q.y + dy })
  if (s.kind === 'pen') return { ...s, points: s.points.map(by) }
  if (s.kind === 'text') return { ...s, at: by(s.at) }
  return { ...s, a: by(s.a), b: by(s.b) }
}

/** Whether a shape drawn this small is a slip of the mouse, not a mark. */
export function tiny(s: Shape): boolean {
  if (s.kind === 'arrow' || s.kind === 'rect' || s.kind === 'blur') return Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) < 4
  if (s.kind === 'text') return !s.text.trim()
  return false // a pen tap is a dot
}
