// Owner: compositor (overlays). Shapes drawn on a screenshot: over a frozen area in the picker, and
// over a still in the editor (Project.shapes). paintShapes paints them on screen, into the PNG the
// picker copies, and onto the still the editor renders (src/engine/media): one code, the same pixels.
// Shapes live in the image's points (origin its top left); painting scales them by `k` px per point.

import { paintStroke } from './drawings.ts'
import type { Point, Shape } from '../../shared/project.ts'

export type { Shape }
export type P = Point
export type Arrow = Extract<Shape, { kind: 'arrow' }>
export type Tool = 'arrow' | 'rect' | 'pen' | 'text' | 'blur' | 'erase'

/** Keyboard shortcuts of the tools, in toolbar order. */
export const TOOLS: Array<{ id: Tool; key: string; label: string }> = [
  { id: 'arrow', key: 'a', label: 'Arrow' },
  { id: 'rect', key: 'r', label: 'Rectangle' },
  { id: 'pen', key: 'p', label: 'Pen' },
  { id: 'text', key: 't', label: 'Text' },
  { id: 'blur', key: 'b', label: 'Pixelate' },
]
/** Takes a shape away whole, where shapes pile up with no image to go back to: a presentation's. */
export const ERASER: (typeof TOOLS)[number] = { id: 'erase', key: 'e', label: 'Eraser' }
/** A key press as a shortcut letter, on any layout: the typed Latin letter, else the key's place (QWERTY). */
export const letter = (e: KeyboardEvent) => (/^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : e.code.replace(/^Key/, '').toLowerCase())
export const COLORS = [
  { value: '#ff3b30', name: 'Red' },
  { value: '#ffcc00', name: 'Yellow' },
  { value: '#34c759', name: 'Green' },
  { value: '#0a84ff', name: 'Blue' },
  { value: '#ffffff', name: 'White' },
  { value: '#1c1c1e', name: 'Black' },
]
export const LINE = 4 // pt, rectangles and pen
export const FONT = 20 // pt
const BLOCK = 9 // pt, pixel blocks of the pixelate tool
export const FONT_FAMILY = '-apple-system, BlinkMacSystemFont, system-ui, sans-serif'

/** An arrow's points in order: its tail, the points its line passes through, its tip. */
export const arrowPoints = (s: Arrow): P[] => [s.a, ...(s.via ?? []), s.b]

const dist = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y)

/** The point at t (0..1) of stretch j of the line through `ps` (from ps[j] to ps[j + 1]): one cubic
 *  Bezier whose handles point along the line between the points either side, a sixth of it times
 *  1.25, a little fuller than Catmull-Rom. At the tail and the tip the handle sits on the point itself,
 *  so the line eases out of one and into the other. Two points make a straight line. */
function stretch(ps: P[], j: number, t: number): P {
  const [p1, p2] = [ps[j], ps[j + 1]]
  const k = 1.25 / 6
  const c1 = j === 0 ? p1 : { x: p1.x + (p2.x - ps[j - 1].x) * k, y: p1.y + (p2.y - ps[j - 1].y) * k }
  const c2 = j === ps.length - 2 ? p2 : { x: p2.x - (ps[j + 2].x - p1.x) * k, y: p2.y - (ps[j + 2].y - p1.y) * k }
  const u = 1 - t
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  return { x: a * p1.x + b * c1.x + c * c2.x + d * p2.x, y: a * p1.y + b * c1.y + c * c2.y + d * p2.y }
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

/** An arrow's shaft at its widest, where it meets the head, in points, on an arrow 80 pt long. */
const SHAFT = 8

const unit = (a: P, b: P): P => {
  const d = dist(a, b)
  return d ? { x: (b.x - a.x) / d, y: (b.y - a.y) / d } : { x: 1, y: 0 }
}

/** An arrow along `line` (tail to tip) as one filled shape: a shaft that widens from three tenths of
 *  its width at its round tail to all of it at the head, and a head [one barb, the tip, the other barb]
 *  three `w` long and nearly as wide, its back swept from each barb forward to the shaft. `left` and
 *  `right` are the shaft's edges from tail to head. The head points from where a circle of its length around the tip
 *  crosses the line, so on a curve it follows the line's last stretch. At 80 pt, `w` and the shaft are
 *  SHAFT. A shorter arrow shrinks whole; a longer one grows with each doubling of its length up to
 *  640 pt: a quarter of SHAFT on `w`, an eighth on the shaft, and a fortieth of the head's length on
 *  the sweep of its barbs. */
export function arrowShape(line: P[]): { left: P[]; right: P[]; head: [P, P, P]; w: number } {
  let len = 0
  for (let i = 1; i < line.length; i++) len += dist(line[i - 1], line[i])
  const g = Math.min(3, Math.log2(Math.max(1, len / 80))) // doublings past 80 pt
  const base = SHAFT * Math.min(1, len / 80) // less on an arrow under 80 pt: it shrinks whole
  const [w, ws, sweep] = [base * (1 + g / 4), base * (1 + g / 8), 0.125 + g / 40]
  const r = w * 3
  const tip = line.at(-1)!
  let i = line.length - 1
  while (i > 0 && dist(line[i - 1], tip) < r) i--
  let at = line[0] // a line shorter than the circle: its tail
  if (i > 0 && len) {
    // Where the segment from line[i - 1] (outside the circle) to line[i] (inside) crosses it.
    const [a, b] = [line[i - 1], line[i]]
    const [dx, dy, fx, fy] = [b.x - a.x, b.y - a.y, a.x - tip.x, a.y - tip.y]
    const A = dx * dx + dy * dy
    const B = fx * dx + fy * dy
    const f = (-B - Math.sqrt(Math.max(0, B * B - A * (fx * fx + fy * fy - r * r)))) / A
    at = { x: a.x + dx * f, y: a.y + dy * f }
  }
  // The barbs sit level with `at`, and the shaft runs on into the head, square to it, `sweep` of the
  // head's length: the head's back sweeps from the shaft back to each barb.
  const [d, long] = [unit(at, tip), dist(at, tip)]
  const shaft = [...line.slice(0, i), at, { x: at.x + d.x * long * sweep, y: at.y + d.y * long * sweep }]
  const run = [0]
  for (let j = 1; j < shaft.length; j++) run.push(run[j - 1] + dist(shaft[j - 1], shaft[j]))
  const left: P[] = []
  const right: P[] = []
  shaft.forEach((q, j) => {
    const t = j === shaft.length - 1 ? d : unit(shaft[Math.max(0, j - 1)], shaft[j + 1])
    const h = (ws * (0.3 + (0.7 * run[j]) / (run.at(-1)! || 1))) / 2
    left.push({ x: q.x - t.y * h, y: q.y + t.x * h })
    right.push({ x: q.x + t.y * h, y: q.y - t.x * h })
  })
  const h = long * 0.48
  return { left, right, head: [{ x: at.x - d.y * h, y: at.y + d.x * h }, tip, { x: at.x + d.y * h, y: at.y - d.x * h }], w }
}

/** The point halfway along stretch j of the line through `ps`, by its length. */
function middle(ps: P[], j: number, n = 32): P {
  const q = Array.from({ length: n + 1 }, (_, i) => stretch(ps, j, i / n))
  const run = [0]
  for (let i = 1; i <= n; i++) run.push(run[i - 1] + dist(q[i - 1], q[i]))
  return q[run.findIndex((d) => d >= run[n] / 2)]
}

/** An arrow's handles: its points, then the middle of each stretch between two, where a drag adds a
 *  point (handle `points.length + j` sits on stretch j). */
export function arrowHandles(s: Arrow): { points: P[]; adds: P[] } {
  const ps = arrowPoints(s)
  return { points: ps, adds: ps.slice(1).map((_, j) => middle(ps, j)) }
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
        // The shaft and its head in one outline: one shadow, and none falling from the head on the shaft.
        const { left, right, head: [l, tip, r], w } = arrowShape(arrowPath(s))
        const [a, b, round] = [left[0], right[0], w * 0.18]
        const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        ctx.beginPath()
        for (const q of left) ctx.lineTo(q.x, q.y)
        ctx.arcTo(l.x, l.y, tip.x, tip.y, round)
        ctx.arcTo(tip.x, tip.y, r.x, r.y, round)
        ctx.arcTo(r.x, r.y, right.at(-1)!.x, right.at(-1)!.y, round)
        for (const q of right.toReversed()) ctx.lineTo(q.x, q.y)
        ctx.arc(c.x, c.y, dist(a, b) / 2, Math.atan2(b.y - c.y, b.x - c.x), Math.atan2(a.y - c.y, a.x - c.x), true)
        ctx.fill()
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
export function shapeAt(shapes: Shape[], p: P, measure: (line: string) => number, slop = 5, only: (s: Shape) => boolean = () => true): number {
  const near = LINE / 2 + slop
  const inside = (r: ReturnType<typeof box>, m: number) => p.x >= r.x - m && p.x <= r.x + r.w + m && p.y >= r.y - m && p.y <= r.y + r.h + m
  for (let i = shapes.length - 1; i >= 0; i--) {
    const s = shapes[i]
    let hit: boolean
    if (s.kind === 'pen') hit = toPath(p, s.points) <= near
    else if (s.kind === 'arrow') {
      const line = arrowPath(s)
      const [l, tip, r] = arrowShape(line).head
      hit = toPath(p, [...line, l, r, tip]) <= near // the line, then round its head
    } else if (s.kind === 'text') {
      const lines = s.text.split('\n')
      hit = inside({ x: s.at.x, y: s.at.y, w: Math.max(...lines.map(measure)), h: lines.length * FONT * 1.25 }, slop - 1)
    } else {
      const r = box(s.a, s.b)
      hit = s.kind === 'blur' ? inside(r, 0) : inside(r, near) && !inside(r, -near)
    }
    if (hit && only(s)) return i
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
