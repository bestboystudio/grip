// Window placement math. Pure: no electron imports. Rects are Electron screen points.

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** Enough of the window's top edge is on some display that the user can grab and move it. */
export function reachable(b: Rect, areas: Rect[], grab = 40): boolean {
  return areas.some((a) => {
    const w = Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x)
    return w >= Math.min(grab, b.width) && b.y >= a.y - 1 && b.y < a.y + a.height - grab / 2
  })
}

/** Move (and shrink if needed) `b` so it sits fully inside `area`. */
export function fit(b: Rect, area: Rect): Rect {
  const width = Math.min(b.width, area.width)
  const height = Math.min(b.height, area.height)
  return {
    x: Math.round(Math.min(Math.max(b.x, area.x), area.x + area.width - width)),
    y: Math.round(Math.min(Math.max(b.y, area.y), area.y + area.height - height)),
    width,
    height,
  }
}

/** `size` centered in `area`, or at its bottom center `bottom` points above the edge. */
export function place(size: { width: number; height: number }, area: Rect, bottom?: number): Rect {
  const x = area.x + (area.width - size.width) / 2
  const y = bottom === undefined ? area.y + (area.height - size.height) / 2 : area.y + area.height - size.height - bottom
  return fit({ x, y, ...size }, area)
}

/** Where a `size` window goes on display `d`: centered on where it was `left` on that display (a toolbar
 *  whose width changed keeps its middle), else at the bottom center. A spot left on another display never
 *  counts, so two displays that share a name and a size (two of one monitor) each keep their own. */
export function spotOn(size: { width: number; height: number }, d: { workArea: Rect }, left: Rect | undefined, bottom: number): Rect {
  return left && reachable(left, [d.workArea]) ? inPlaceOf(size, left, d.workArea) : place(size, d.workArea, bottom)
}

/** `size` centered on `old`, the window it takes the place of, inside `area`. */
export function inPlaceOf(size: { width: number; height: number }, old: Rect, area: Rect): Rect {
  return fit({ x: old.x + (old.width - size.width) / 2, y: old.y + (old.height - size.height) / 2, ...size }, area)
}

/** A `size` square under the display's camera: top center, just below the menu bar, where a built-in camera sits
 *  and most webcams clip on. Centered on the display, not on its work area, which the Dock shifts. */
export function underCamera(size: number, d: { bounds: Rect; workArea: Rect }): Rect {
  return fit({ x: d.bounds.x + (d.bounds.width - size) / 2, y: d.workArea.y, width: size, height: size }, d.workArea)
}

/** `size` centered under `w`, `gap` points below it, or over its bottom edge when `area` ends first. */
export function under(size: { width: number; height: number }, w: Rect, area: Rect, gap: number): Rect {
  const below = w.y + w.height + gap
  const y = below + size.height <= area.y + area.height ? below : w.y + w.height - size.height - gap
  return fit({ x: w.x + (w.width - size.width) / 2, y, ...size }, area)
}

/** What the picking overlays depend on: each display's id, bounds, scale, and rotation. Work-area
 *  changes (the Dock, the menu bar) leave it alone. */
export function arrangement(displays: Array<{ id: number; bounds: Rect; scaleFactor: number; rotation: number }>): string {
  return JSON.stringify(displays.map((d) => [d.id, d.bounds, d.scaleFactor, d.rotation]))
}

/** Whether `windows`, made one per display, are still one per display, each at its display's bounds. */
export function onePer(windows: Array<{ id: number; bounds: Rect }>, displays: Array<{ id: number; bounds: Rect }>): boolean {
  const keys = (xs: Array<{ id: number; bounds: Rect }>) => xs.map(({ id, bounds: b }) => JSON.stringify([id, b.x, b.y, b.width, b.height])).sort().join()
  return keys(windows) === keys(displays)
}

/** Index of the area holding most of `b` (where a window "is"), -1 when it is on none. */
export function areaOf(b: Rect, areas: Rect[]): number {
  let best = -1
  let most = 0
  areas.forEach((a, i) => {
    const w = Math.min(b.x + b.width, a.x + a.width) - Math.max(b.x, a.x)
    const h = Math.min(b.y + b.height, a.y + a.height) - Math.max(b.y, a.y)
    if (w > 0 && h > 0 && w * h > most) {
      most = w * h
      best = i
    }
  })
  return best
}
