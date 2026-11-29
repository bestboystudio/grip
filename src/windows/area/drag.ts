// The area picker's frame drag as the rest of Grip sees it, apart from what it does to the area
// (Area.svelte): a press turns into a drag once the pointer moves, and only then does the toolbar hide
// (shell:dragging); however the drag ends, the toolbar comes back. Pure, for node:test.
import type { PhaseKind } from '../../../electron/shell/phase.ts'
import { inside, type Handle, type Rect } from './geometry.ts'

type P = { x: number; y: number }
/** A press off the area (`new`), on it (`move`), or on a handle: where it went down in world points (x, y)
 *  and on screen (`from`), the area it acts on (`orig`), the area before it, and whether it has moved. */
export type Drag = { kind: 'new' | 'move' | Handle; x: number; y: number; from: P; orig: Rect; before: Rect | null; moved?: boolean }

/** Whether the pointer, at `p` on screen, has taken the press away from where it went down: 2 points on the
 *  area or a handle, so a click there never hides the toolbar; 4 off it, where a click picks the last area
 *  again. Once moved, a drag stays one. Screen points, so the screen stepping back moves nothing. */
export const moved = (d: Drag, p: P) => !!d.moved || Math.hypot(p.x - d.from.x, p.y - d.from.y) >= (d.kind === 'new' ? 4 : 2)

/** The area once drag `d` ends with the area at `sel`. Let go, or cut short by the system (pointercancel,
 *  lostpointercapture), it stays as dragged; a click lets go of the area, or picks the last one again on its
 *  outline, and a new area under 32 points is a click too. Esc (shell:end-drag) puts back the area from
 *  before the drag. */
export function ended(d: Drag, sel: Rect | null, last: Rect | null, esc: boolean): Rect | null {
  if (esc) return d.before
  if (d.kind === 'new' && !d.moved) return !sel && last && inside(last, d) ? last : null
  if (d.kind === 'new' && sel && (sel.width < 32 || sel.height < 32)) return null
  return sel
}

/** Whether the overlay picks: a press, ↩, ⌘C, or a tool key acts only while it is not counting down, no
 *  other display is, the flow has not gone on past picking, and no drag is in flight (↩ then would record
 *  an area still on its way). */
export const picks = (target: Rect | null, counting: boolean, phase: PhaseKind, drag: Drag | null) => !target && !counting && phase === 'picking' && !drag
