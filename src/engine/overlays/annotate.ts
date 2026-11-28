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

/** The middle of the line from a to b, `bend` points off it to its left (seen from a): an arrow's
 *  bend handle, and the point its arc passes through. */
export function bendPoint(a: P, b: P, bend = 0): P {
  const c = Math.hypot(b.x - a.x, b.y - a.y) || 1
  return { x: (a.x + b.x) / 2 + ((b.y - a.y) / c) * bend, y: (a.y + b.y) / 2 - ((b.x - a.x) / c) * bend }
}

/** The circle through a, the bend point, and b: its center, radius, the angle at a, and the signed
 *  angle swept on to b. Null for a straight arrow (a bend under half a point). */
function arcOf(a: P, b: P, bend = 0): { o: P; r: number; from: number; sweep: number } | null {
  const c = Math.hypot(b.x - a.x, b.y - a.y)
  const h = Math.abs(bend)
  if (c < 1e-6 || h < 0.5) return null
  const r = (c * c) / 4 / (2 * h) + h / 2 // from the chord and its sagitta
  const m = bendPoint(a, b, bend)
  const k = (Math.sign(bend) * r) / c
  const o = { x: m.x - (b.y - a.y) * k, y: m.y + (b.x - a.x) * k }
  const from = Math.atan2(a.y - o.y, a.x - o.x)
  const way = Math.sign((a.x - o.x) * (m.y - o.y) - (a.y - o.y) * (m.x - o.x)) // round toward the bend point
  return { o, r, from, sweep: way * 2 * Math.atan2(c / 2, r - h) }
}

/** An arrow's line from a to b: its two ends when straight, else `n` + 1 points along its arc. */
export function arrowPath(a: P, b: P, bend = 0, n = 32): P[] {
  const arc = arcOf(a, b, bend)
  if (!arc) return [a, b]
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = arc.from + (arc.sweep * i) / n
    return { x: arc.o.x + arc.r * Math.cos(t), y: arc.o.y + arc.r * Math.sin(t) }
  })
}

/** An arrow from a to b as one outline, tip first around: a shaft that widens from a fine tail to
 *  the head, and a head whose barbs sweep back past where the shaft meets it. A bent arrow's shaft
 *  follows its arc, and its head points along the arc's last stretch. Short arrows get a smaller head. */
export function arrowOutline(a: P, b: P, bend = 0, w = LINE): P[] {
  const arc = arcOf(a, b, bend)
  const len = arc ? arc.r * Math.abs(arc.sweep) : Math.hypot(b.x - a.x, b.y - a.y) || 1
  /** The point `back` along the line from the tip, and the unit vector to its +side. */
  const along = (back: number): [P, P] => {
    if (!arc) {
      const ux = (b.x - a.x) / len
      const uy = (b.y - a.y) / len
      return [{ x: b.x - ux * back, y: b.y - uy * back }, { x: -uy, y: ux }]
    }
    const t = arc.from + arc.sweep * (1 - back / len)
    const k = Math.sign(arc.sweep) // the tangent toward the tip is k * (-sin t, cos t)
    return [{ x: arc.o.x + arc.r * Math.cos(t), y: arc.o.y + arc.r * Math.sin(t) }, { x: -Math.cos(t) * k, y: -Math.sin(t) * k }]
  }
  const head = Math.min(w * 5, len * 0.6)
  const barb = head * 0.55 // half the head's width
  const neck = head * 0.72 // where the shaft meets the head
  const shaft = Math.min(w * 0.55, barb * 0.4) // half the shaft's width there
  const tail = shaft * 0.3
  // The head is rigid, along the line from the neck to the tip.
  const [n] = along(neck)
  const hl = Math.hypot(b.x - n.x, b.y - n.y) || 1
  const ux = (b.x - n.x) / hl
  const uy = (b.y - n.y) / hl
  const at = (back: number, side: number): P => ({ x: b.x - ux * back - uy * side, y: b.y - uy * back + ux * side }) // back from the tip
  // The shaft, from the neck to the tail: a point every few points along an arc.
  const steps = arc ? Math.max(2, Math.ceil((len - neck) / 6)) : 1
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

/** An arrow's handles, in order: its tail, its bend (the middle of its line), its tip. */
export const arrowHandles = (s: Arrow): [P, P, P] => [s.a, bendPoint(s.a, s.b, s.bend), s.b]

/** The handle of `s` nearest p within `r` points (an index into arrowHandles), or -1. */
export function handleAt(s: Arrow, p: P, r: number): number {
  let best = -1
  arrowHandles(s).forEach((q, i) => {
    const d = Math.hypot(q.x - p.x, q.y - p.y)
    if (d <= r) [best, r] = [i, d]
  })
  return best
}

/** `s` with handle `h` dragged to p: an end moves (keeping the bend), the middle bends the arrow
 *  through the point square to its line from p. Within `snap` points of straight, it snaps straight. */
export function dragHandle(s: Arrow, h: number, p: P, snap = 4): Arrow {
  if (h === 0) return { ...s, a: p }
  if (h === 2) return { ...s, b: p }
  const c = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) || 1
  const bend = ((p.x - (s.a.x + s.b.x) / 2) * (s.b.y - s.a.y) - (p.y - (s.a.y + s.b.y) / 2) * (s.b.x - s.a.x)) / c
  return { ...s, bend: Math.abs(bend) < snap ? 0 : bend }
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
        for (const q of arrowOutline(s.a, s.b, s.bend)) ctx.lineTo(q.x, q.y)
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
    else if (s.kind === 'arrow') hit = toPath(p, arrowPath(s.a, s.b, s.bend)) <= near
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

/** `s` moved by (dx, dy). */
export function moved(s: Shape, dx: number, dy: number): Shape {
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
