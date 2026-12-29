// Timeline model: lays a project out on OUTPUT time and holds the pure edits the timeline makes.
// Items stay in source time; every conversion goes through src/shared/timemap.ts (mapRange turns an
// item spanning cuts into its surviving pieces). Plain data and functions only, so the 2-hour
// stress project runs under node:test.

import { uid, type CameraLayout, type Clip, type Mask, type Transcript, type Voiceover, type Zoom } from '../../../shared/project.ts'
import type { InputEvent } from '../../../shared/events.ts'
import { clipAt, clipLimits, cuts, mapRange, removeOutputRange, splitAt, timeMap, toOutputs, toSource, type Cut, type TimeMap } from '../../../shared/timemap.ts'
export { clipLimits, cuts, restoreCut, type Cut } from '../../../shared/timemap.ts'
import { reach, slid, type Span } from '../../../shared/voiceover.ts'
import { number, t } from '../../../shared/i18n.ts'
import { localKeys } from '../../../shared/shortcut.ts'
import { keep } from '../helpers.ts'
import { easeOut } from '../../../ui/motion.ts'

export type ItemTrack = 'zooms' | 'layouts' | 'masks' | 'voiceovers'
export type ChipTrack = 'keys' | 'captions'
export type TrackId = 'clips' | ItemTrack | ChipTrack

/** Anything placed on the timeline: source seconds. */
export interface Timed {
  start: number
  end: number
}
export interface Item extends Timed {
  id: string
}
/** Keystroke or caption word, display only. */
export interface Chip extends Timed {
  label: string
  dim?: boolean
}

/** One drawn piece of an item, in output seconds. An item cut in two has two blocks. */
export interface Block {
  a: number
  b: number
  i: number // index into the lane's items
  head: boolean // owns the item's start handle
  tail: boolean // owns the item's end handle
}

export interface Lane<T extends Timed = Timed> {
  items: T[]
  blocks: Block[] // sorted by a
  maxLen: number // longest block, bounds the visible-range search
  rank: number[] // per item, its place in the drawing order, bottom up
  overlaps: Overlap[] // where items (zooms) overlap and combine, in order
  stack: number // the most items on at once
}

/** An output stretch where two or more zooms, turned on, are on at once and combine. */
export interface Overlap {
  a: number
  b: number
  items: number[] // bottom up
}

export interface Parts {
  clips: Clip[]
  zooms: Zoom[]
  layouts: CameraLayout[]
  masks: Mask[]
  voiceovers: Voiceover[]
  duration: number // sources.duration
}

export interface Model {
  map: TimeMap
  clips: Lane<Clip>
  zooms: Lane<Zoom>
  layouts: Lane<CameraLayout>
  masks: Lane<Mask>
  voiceovers: Lane<Voiceover>
  keys: Lane<Chip>
  captions: Lane<Chip>
  cuts: Cut[]
}

const EPS = 1e-6
export const MIN_LEN = 0.1 // shortest clip or item, output seconds

/** Zooms may overlap; no other items do. */
export const overlaps = (t: TrackId) => t === 'zooms'

/** Overlapping items (zooms): the order they draw in, bottom up (turned off under turned on, longer
 *  under shorter, earlier under later, so a zoom inside another always shows), and the stretches
 *  where two or more turned on overlap. Moving an item keeps its length, so dragging one across
 *  another never reorders them. */
function layers(items: Timed[], blocks: Block[]): { rank: number[]; overlaps: Overlap[]; stack: number } {
  const on = (i: number) => ((items[i] as { enabled?: boolean }).enabled === false ? 0 : 1)
  const len = (i: number) => items[i].end - items[i].start
  const rank = items.map(() => 0)
  items
    .map((_, i) => i)
    .sort((i, j) => on(i) - on(j) || len(j) - len(i) || items[i].start - items[j].start || i - j)
    .forEach((i, k) => (rank[i] = k))
  // Sweep the turned-on blocks' ends in output time, an end before a start at the same moment.
  const ends = blocks.filter((b) => on(b.i)).flatMap((b) => [[b.a, 1, b.i], [b.b, -1, b.i]]).sort((x, y) => x[0] - y[0] || x[1] - y[1])
  const overlaps: Overlap[] = []
  const live = new Set<number>()
  let at = 0
  for (const [t, d, i] of ends) {
    if (live.size > 1 && t - at > EPS) {
      const ids = [...live].sort((x, y) => rank[x] - rank[y])
      const last = overlaps.at(-1)
      if (last && at - last.b < EPS && ids.join() === last.items.join()) last.b = t
      else overlaps.push({ a: at, b: t, items: ids })
    }
    if (d > 0) live.add(i)
    else live.delete(i)
    at = t
  }
  return { rank, overlaps, stack: Math.max(1, ...overlaps.map((o) => o.items.length)) }
}

export function lane<T extends Timed>(map: TimeMap, items: T[], overlap = false): Lane<T> {
  const blocks: Block[] = []
  let maxLen = 0
  items.forEach((it, i) => {
    const pieces: Array<[number, number]> = []
    for (const [a, b] of mapRange(map, it.start, it.end)) {
      const last = pieces.at(-1)
      // A split or speed change is not a cut: the item runs on as one block, one label.
      if (last && a - last[1] < EPS && Math.abs(toSource(map, a) - toSource(map, last[1] - EPS)) < 1e-4) last[1] = b
      else pieces.push([a, b])
    }
    pieces.forEach(([a, b], k) => {
      blocks.push({ a, b, i, head: k === 0, tail: k === pieces.length - 1 })
      if (b - a > maxLen) maxLen = b - a
    })
  })
  blocks.sort((x, y) => x.a - y.a)
  return { items, blocks, maxLen, ...(overlap ? layers(items, blocks) : { rank: items.map((_, i) => i), overlaps: [], stack: 1 }) }
}

function clipLane(map: TimeMap): Lane<Clip> {
  let maxLen = 0
  const blocks = map.clips.map((c, i) => {
    const a = map.outStarts[i]
    const b = a + (c.end - c.start) / c.speed
    if (b - a > maxLen) maxLen = b - a
    return { a, b, i, head: true, tail: true }
  })
  return { items: map.clips, blocks, maxLen, rank: blocks.map((_, i) => i), overlaps: [], stack: 1 }
}

/** Rebuild what changed since `prev` (lanes keep identity when their inputs did). */
export function buildModel(p: Parts, keys: Chip[], words: Chip[], prev?: Model): Model {
  const same = prev?.map.clips === p.clips
  const map = same ? prev!.map : timeMap(p.clips)
  const reuse = <T extends Timed>(old: Lane<T> | undefined, items: T[], overlap = false) => (same && old?.items === items ? old : lane(map, items, overlap))
  return {
    map,
    clips: same ? prev!.clips : clipLane(map),
    zooms: reuse(prev?.zooms, p.zooms, true),
    layouts: reuse(prev?.layouts, p.layouts),
    masks: reuse(prev?.masks, p.masks),
    voiceovers: reuse(prev?.voiceovers, p.voiceovers),
    keys: reuse(prev?.keys, keys),
    captions: reuse(prev?.captions, words),
    cuts: same && prev ? prev.cuts : cuts(map, p.duration),
  }
}

/** Lanes top to bottom, in the order the frame is built: camera layouts arrange the whole frame, zooms
 *  frame the screen, masks sit on its content, then the video itself and the voiceovers heard over it;
 *  keystrokes and captions are read from the recording. An item lane shows once it has items (the
 *  voiceover lane once a take starts, see Timeline.svelte) and then stays (`shown` holds it for the
 *  session), so deleting the last item does not pull the lanes out from under the pointer. */
export function tracks(m: Record<ItemTrack | ChipTrack, { items: unknown[] }>, camera: boolean, shown: Set<ItemTrack>): TrackId[] {
  for (const t of ['layouts', 'zooms', 'masks', 'voiceovers'] as const) if (m[t].items.length) shown.add(t)
  const ids: TrackId[] = (['layouts', 'zooms', 'masks'] as const).filter((t) => shown.has(t) && (t !== 'layouts' || camera))
  ids.push('clips')
  if (shown.has('voiceovers')) ids.push('voiceovers')
  if (m.keys.items.length) ids.push('keys')
  if (m.captions.items.length) ids.push('captions')
  return ids
}

/** Index range [from, to) of blocks overlapping output [t0, t1]. */
export function visible(l: Lane, t0: number, t1: number): [number, number] {
  const from = lowerBound(l.blocks, t0 - l.maxLen)
  let to = from
  while (to < l.blocks.length && l.blocks[to].a <= t1) to++
  return [from, to]
}

function lowerBound(blocks: Block[], t: number): number {
  let lo = 0
  let hi = blocks.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (blocks[mid].a < t) lo = mid + 1
    else hi = mid
  }
  return lo
}

/** Blocks under output time t, widened by `tol` seconds on each side: those t lies inside first, then
 *  the top one of overlapping blocks first. */
export function blocksAt(l: Lane, t: number, tol = 0): Block[] {
  const [from, to] = visible(l, t - tol, t + tol)
  const out: Block[] = []
  for (let k = from; k < to; k++) if (l.blocks[k].a - tol <= t && t <= l.blocks[k].b + tol) out.push(l.blocks[k])
  const inside = (b: Block) => (t >= b.a && t <= b.b ? 1 : 0)
  return out.sort((x, y) => inside(y) - inside(x) || l.rank[y.i] - l.rank[x.i] || y.a - x.a)
}

/** Topmost block under output time t, widened by `tol` seconds on each side. */
export const blockAt = (l: Lane, t: number, tol = 0): Block | null => blocksAt(l, t, tol)[0] ?? null

// ---- Clips ----

/** Source time for clip i's edge dragged to output time `out`. The clip's own linear map, extended past
 *  its ends (toSource clamps to the timeline), so the edge lands exactly under the pointer at any speed.
 *  A start edge taken on into the clip before it (trimLimits) goes on at that clip's speed, so the split
 *  between them stays under the pointer as that clip gives way. */
export function edgeSource(map: TimeMap, i: number, out: number, side: 'start' | 'end'): number {
  const c = map.clips[i]
  const p = map.clips[i - 1]
  const knee = side === 'start' && p && p.end <= c.start + EPS ? edgeOutput(map, i, p.end, side) : -Infinity
  return out < knee ? p.end + (out - knee) * p.speed : c.start + (out - map.outStarts[i]) * c.speed
}

/** Output time of source moment `src` on clip i's dragged edge: edgeSource undone. */
export function edgeOutput(map: TimeMap, i: number, src: number, side: 'start' | 'end'): number {
  const c = map.clips[i]
  const p = map.clips[i - 1]
  const own = (s: number) => map.outStarts[i] + (s - c.start) / c.speed
  return side === 'start' && p && p.end <= c.start + EPS && src < p.end ? own(p.end) + (src - p.end) / p.speed : own(src)
}

/** Grow the clips in `ids` back over the free source on both sides, in output order. */
export function resetTrim(clips: Clip[], ids: Set<string>, duration: number): Clip[] {
  let next = clips
  clips.forEach((c, i) => {
    if (!ids.has(c.id)) return
    const { lo, hi } = clipLimits(next, i, duration)
    if (lo < c.start - EPS || hi > c.end + EPS) (next = next.slice())[i] = { ...c, start: lo, end: hi }
  })
  return next
}

/** How far a dragged edge of clip i reaches: over the free source next to it (clipLimits), then on into
 *  the clip next to that edge in the output when its source carries on from there, down to that clip's
 *  shortest. That clip gives way (trimClip), so the edge between the parts of a split moves the split
 *  rather than stopping at the other part. */
export function trimLimits(clips: Clip[], i: number, duration: number) {
  const { lo, hi } = clipLimits(clips, i, duration)
  const p = clips[i - 1]
  const n = clips[i + 1]
  return {
    lo: p && Math.abs(p.end - lo) < EPS ? Math.min(lo, p.start + MIN_LEN * p.speed) : lo,
    hi: n && Math.abs(n.start - hi) < EPS ? Math.max(hi, n.end - MIN_LEN * n.speed) : hi,
  }
}

/** Trim one edge of clip i to a source time, clamped to its limits and a minimum length. An edge taken
 *  into the source of the clip next to it in the output (trimLimits) takes it over: that clip gives way. */
export function trimClip(clips: Clip[], i: number, side: 'start' | 'end', src: number, lim: { lo: number; hi: number }): Clip[] {
  const c = clips[i]
  const min = MIN_LEN * c.speed
  const next = clips.slice()
  const p = clips[i - 1]
  const n = clips[i + 1]
  if (side === 'start') {
    const start = clamp(src, lim.lo, c.end - min)
    next[i] = { ...c, start }
    if (p && start < p.end && p.end <= c.start + EPS) next[i - 1] = { ...p, end: start }
  } else {
    const end = clamp(src, c.start + min, lim.hi)
    next[i] = { ...c, end }
    if (n && end > n.start && n.start >= c.end - EPS) next[i + 1] = { ...n, start: end }
  }
  return next
}

/** Ripple delete: the remaining clips close the gap. Never removes the last clip. */
export function removeClips(clips: Clip[], ids: Set<string>): Clip[] {
  const next = clips.filter((c) => !ids.has(c.id))
  return next.length && next.length < clips.length ? next : clips
}

/** Ripple-delete the part of the clip at output time t before t (dir -1) or from t on (dir 1). */
export function trimAt(clips: Clip[], t: number, dir: -1 | 1): Clip[] {
  if (!clips.length) return clips
  const m = timeMap(clips)
  const i = clipAt(m, t)
  const a = m.outStarts[i]
  const b = a + (clips[i].end - clips[i].start) / clips[i].speed
  const next = dir < 0 ? removeOutputRange(clips, a, t) : removeOutputRange(clips, t, b)
  return next.length ? next : clips
}

/** Join clip i with the one after it, restoring the source between them. */
export function mergeClips(clips: Clip[], i: number): Clip[] {
  const a = clips[i]
  const b = clips[i + 1]
  if (!a || !b || b.start < a.start || b.end <= a.end) return clips
  return [...clips.slice(0, i), { ...a, end: b.end }, ...clips.slice(i + 2)]
}

/** Insert `copies` (ids already fresh) at output time t, splitting the clip there. */
export function insertClips(clips: Clip[], t: number, copies: Clip[]): Clip[] {
  const next = splitAt(clips, t)
  const m = timeMap(next)
  let k = m.outStarts.findIndex((s) => s >= t - EPS)
  if (k < 0) k = next.length
  return [...next.slice(0, k), ...copies, ...next.slice(k)]
}

/** Copies of the clips in `ids`, placed right after the last of them. */
export function duplicateClips(clips: Clip[], ids: Set<string>): Clip[] {
  const picked = clips.filter((c) => ids.has(c.id))
  if (!picked.length) return clips
  const last = clips.findLastIndex((c) => ids.has(c.id))
  return [...clips.slice(0, last + 1), ...picked.map((c) => ({ ...c, id: uid() })), ...clips.slice(last + 1)]
}

/** Clip i moved to place k of the output order. Items stay in source time, so they go with it. */
export function moveClip(clips: Clip[], i: number, k: number): Clip[] {
  if (k === i) return clips
  const next = clips.filter((_, j) => j !== i)
  next.splice(k, 0, clips[i])
  return next
}

/** Where clip i lands when dropped with its start at output time `at`: the place among the other clips
 *  that starts nearest to it, so it passes a neighbour once it is over that neighbour's middle. */
export function slotFor(clips: Clip[], i: number, at: number): number {
  let best = 0
  let gap = Math.abs(at) // place 0 starts at 0
  let t = 0
  let k = 0
  clips.forEach((c, j) => {
    if (j === i) return
    t += (c.end - c.start) / c.speed
    k++
    if (Math.abs(at - t) < gap) [best, gap] = [k, Math.abs(at - t)]
  })
  return best
}

/** Where output time t of `before` is after an edit: the same source moment, or the next one that
 *  survives when it was cut out. Timing edits put the playhead there. A moment that plays more than once stays
 *  in its own copy: in the clip it was in, in the part of it a split gave a new id, or at the end that clip was cut to. */
export function sameMoment(before: TimeMap, after: TimeMap, t: number): number {
  const src = toSource(before, t)
  const own = before.clips[clipAt(before, t)]?.id
  const had = new Set(before.clips.map((c) => c.id))
  const plays = toOutputs(after, src).map((out) => ({ out, id: after.clips[clipAt(after, out)].id }))
  const play = plays.find((p) => p.id === own) ?? plays.find((p) => !had.has(p.id))
  if (play) return play.out
  const i = after.clips.findIndex((c) => c.id === own)
  if (i >= 0) return after.outStarts[i] + (clamp(src, after.clips[i].start, after.clips[i].end) - after.clips[i].start) / after.clips[i].speed
  return plays[0]?.out ?? mapRange(after, src, Infinity)[0]?.[0] ?? after.duration
}

// ---- Zooms, layouts, masks, voiceovers: items in source time; with `overlap` (zooms) they pass over each other ----

/** Free source space around [s, e] among items (ignoring `skip`): previous end and next start. */
function room(items: Item[], s: number, e: number, duration: number, skip?: Set<string>) {
  let lo = 0
  let hi = duration
  for (const it of items) {
    if (skip?.has(it.id)) continue
    if (it.end <= s + EPS) lo = Math.max(lo, it.end)
    else if (it.start >= e - EPS) hi = Math.min(hi, it.start)
  }
  return { lo, hi }
}

/** Fit a wanted range into the free gap at its start, shifting it left to keep its length if it can.
 *  A start inside another item moves to that item's end. Null when the gap is too small. */
export function fit(items: Item[], s: number, e: number, duration: number, min = MIN_LEN, overlap = false): [number, number] | null {
  if (overlap) items = []
  const inside = items.find((it) => it.start < s - EPS && it.end > s + EPS)
  if (inside) [s, e] = [inside.end, inside.end + e - s] // start after the item it lands on
  const { lo, hi } = room(items, s, s, duration)
  const len = Math.min(e - s, hi - lo)
  if (len < min) return null
  const start = clamp(s, lo, hi - len)
  return [start, start + len]
}

/** Move the items in `ids` by a source delta, as a group, stopping at neighbors and the recording's ends. */
export function moveItems<T extends Item>(items: T[], ids: Set<string>, delta: number, duration: number, overlap = false): T[] {
  let lo = -Infinity
  let hi = Infinity
  for (const it of items) {
    if (!ids.has(it.id)) continue
    const r = room(overlap ? [] : items, it.start, it.end, duration, ids)
    lo = Math.max(lo, r.lo - it.start)
    hi = Math.min(hi, r.hi - it.end)
  }
  const d = clamp(delta, Math.min(lo, 0), Math.max(hi, 0))
  return items.map((it) => (ids.has(it.id) ? ('knots' in it ? slid(it as T & Span, d) : { ...it, start: it.start + d, end: it.end + d }) : it)) // a voiceover's audio moves with it
}

/** Move one edge of an item to a source time, clamped to its neighbors and a minimum length; a
 *  voiceover's also to its take's audio. */
export function resizeItem<T extends Item>(items: T[], id: string, side: 'start' | 'end', src: number, duration: number, overlap = false): T[] {
  return items.map((it) => {
    if (it.id !== id) return it
    const r = room(overlap ? [] : items, it.start, it.end, duration, new Set([id]))
    const [lo, hi] = 'knots' in it ? reach(it as T & Span) : [-Infinity, Infinity]
    return side === 'start' ? { ...it, start: clamp(src, Math.max(r.lo, lo), it.end - MIN_LEN) } : { ...it, end: clamp(src, it.start + MIN_LEN, Math.min(r.hi, hi)) }
  })
}

/** Split every item that plays on both sides of output time `t` there, the part after it under a new
 *  id; the same array when none does. An item whose source at `t` is cut out on one side stays whole,
 *  so no part is left that never plays. A voiceover's parts keep its knots: they play as it did. */
export function splitItems<T extends Item>(items: T[], m: TimeMap, t: number): T[] {
  const s = toSource(m, t)
  const hit = playsAround(m, t, s)
  return items.some(hit) ? items.flatMap((x) => (hit(x) ? [{ ...x, end: s }, { ...x, id: uid(), start: s }] : [x])) : items
}

/** Q and W on items: every item that plays on both sides of output time `t` loses its part before it
 *  (dir -1) or from it on (dir 1), what splitItems makes and deleting that part leaves. No ripple: the
 *  video under it stays. The same array when none does. */
export function trimItems<T extends Item>(items: T[], m: TimeMap, t: number, dir: -1 | 1): T[] {
  const s = toSource(m, t)
  const hit = playsAround(m, t, s)
  return items.some(hit) ? items.map((x) => (hit(x) ? (dir < 0 ? { ...x, start: s } : { ...x, end: s }) : x)) : items
}

/** Whether an item plays on both sides of output time `t` (source `s`). */
const playsAround = (m: TimeMap, t: number, s: number) => (x: Item) =>
  s - x.start > EPS && x.end - s > EPS && mapRange(m, x.start, x.end).some(([a, b]) => t - a > EPS && b - t > EPS)

/** Add copies shifted by `delta` source seconds, each fitted into free space; ones that do not fit are dropped. */
export function placeCopies<T extends Item>(items: T[], copies: T[], delta: number, duration: number, overlap = false): { items: T[]; added: string[] } {
  const next = items.slice()
  const added: string[] = []
  for (const c of copies) {
    const r = fit(next, c.start + delta, c.end + delta, duration, MIN_LEN, overlap)
    if (!r) continue
    const id = uid()
    next.push({ ...('knots' in c ? slid(c as T & Span, r[0] - c.start) : c), id, start: r[0], end: r[1] }) // a voiceover's audio comes along
    added.push(id)
  }
  return { items: next, added }
}

// ---- Display-only lanes ----

const COMMAND_MODS = new Set(['⌘', '⌃', '⌥'])
const SYMBOL_KEY = /[\u2190-\u23ff]/ // ↩ ⌫ ⌦ ⎋ ⇥ arrows: keys, not typed text

/** Shortcuts as chips; runs of plain typing as one "Typing" chip. */
export function keyChips(events: InputEvent[]): Chip[] {
  const out: Chip[] = []
  let run: Chip | null = null
  for (const e of events) {
    if (e.type !== 'key' || !e.down) continue
    const shortcut = e.mods.some((m) => COMMAND_MODS.has(m))
    if (!shortcut && run && e.t - run.end < 1.2) {
      run.end = e.t + 0.3
      continue
    }
    if (!shortcut && ((e.key.length === 1 && !SYMBOL_KEY.test(e.key)) || e.key === 'Space')) {
      out.push((run = { start: e.t, end: e.t + 0.3, label: t('Typing'), dim: true }))
      continue
    }
    run = null
    out.push({ start: e.t, end: e.t + 0.8, label: e.mods.join('') + (e.key.length === 1 ? e.key.toUpperCase() : localKeys(e.key)) })
  }
  return out
}

export function wordChips(t: Transcript | null, edits: Record<string, string>): Chip[] {
  return t ? t.words.map((w, i) => ({ start: w.start, end: w.end, label: edits[w.key ?? i] ?? w.text, dim: w.filler })) : []
}

// ---- Numbers ----

/** Digit keys set the selected zoom's level: 1 = 1.5x, 2 = 2x ... 9 = 5.5x, 0 = 6x. */
export const levelForDigit = (d: number) => 1 + (d === 0 ? 10 : d) / 2

const STEPS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200]

/** Ruler steps for px per second: labeled majors at least `px` apart, minors that divide them evenly, 18+ px apart. */
export function ticks(pps: number, px = 72): { major: number; minor: number } {
  const major = STEPS.find((s) => s * pps >= px) ?? 14400
  const minor = STEPS.find((s) => s < major && s * pps >= 18 && Math.abs(major / s - Math.round(major / s)) < 1e-9) ?? major
  return { major, minor }
}

/** Short duration for badges: "8s", "1.5s", "2m 05s", "1h 02m". */
export function span(sec: number): string {
  const s = sec < 10 ? Math.round(sec * 10) / 10 : Math.round(sec) // rounded first: 59.7 is a minute, not "60s"
  const part = (n: number, unit: string, digits = 1) => number(n, { style: 'unit', unit, unitDisplay: 'narrow', minimumIntegerDigits: digits })
  return keep(`span ${s}`, () =>
    s < 60 ? part(s, 'second')
    : s < 3600 ? `${part(Math.floor(s / 60), 'minute')} ${part(s % 60, 'second', 2)}`
    : `${part(Math.floor(s / 3600), 'hour')} ${part(Math.floor((s % 3600) / 60), 'minute', 2)}`,
  )
}

export const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi)

// ---- Following the playhead ----

export const HOLD = 1000 // ms: after the user scrolls the timeline, following waits this long
export const GLIDE = 250 // ms: the view eases to the playhead

/** How the view follows the playhead. Playing, it rides along once the playhead reaches the middle and
 *  keeps it there; a seek out of view eases there; under reduced motion the view pages instead. A scroll
 *  by the user lets go until the playhead is in view and the view was left alone for HOLD, so the
 *  timeline never pulls the user back from where they look. */
export interface Follow {
  aim: 'ride' | number | null // the playhead while playing, a paused seek's output time, or nothing
  glide: { from: number; t0: number } | null // easing there from left edge `from` since t0 (ms)
  loose: boolean // the user scrolled away: following waits for the playhead to be in view
  held: number // when the user last scrolled, ms
}
export const follower = (): Follow => ({ aim: null, glide: null, loose: false, held: -Infinity })

/** The visible stretch of the timeline: its left edge and width, in output seconds. */
export type Viewport = { x0: number; w: number; duration: number }

const leftFor = (f: Follow, v: Viewport, t: number, still: boolean) =>
  clamp(t - (f.aim === 'ride' && still ? v.w / 20 : v.w / 2), 0, Math.max(0, v.duration - v.w))

/** Ease the view to `aim`: the playhead while playing ('ride', now at t) or output time t, in the middle. */
export function aimAt(f: Follow, v: Viewport, aim: 'ride' | number, t: number, now: number, still: boolean) {
  f.aim = aim
  const to = leftFor(f, v, t, still)
  // A far jump starts a view away, so the glide shows the way without racing through the timeline.
  f.glide = still ? null : { from: clamp(v.x0, to - v.w, to + v.w), t0: now }
}

/** The user scrolled the view: following lets go. */
export function letGo(f: Follow, now: number) {
  f.aim = f.glide = null
  f.loose = true
  f.held = now
}

/** The playhead jumped (a seek, not playback): following takes it up again, easing to it when paused out of view. */
export function seeked(f: Follow, v: Viewport, t: number, playing: boolean, now: number, still: boolean) {
  f.loose = false
  f.aim = f.glide = null // playing, the ride starts over from the new moment
  if (!playing && (t < v.x0 || t > v.x0 + v.w)) aimAt(f, v, t, t, now, still)
}

/** The view's left edge this frame, following the playhead at output time t. */
export function follow(f: Follow, v: Viewport, t: number, playing: boolean, now: number, still: boolean): number {
  const seen = t >= v.x0 && t <= v.x0 + v.w
  if (!playing && f.aim === 'ride') f.aim = f.glide = null // paused: the view stays where the ride left it
  if (playing && f.loose && seen && now - f.held >= HOLD) f.loose = false
  if (playing && !f.loose && f.aim !== 'ride' && (!seen || (!still && t > v.x0 + v.w / 2))) aimAt(f, v, 'ride', t, now, still)
  if (f.aim === null) return v.x0
  const to = leftFor(f, v, f.aim === 'ride' ? t : f.aim, still)
  const g = f.glide
  const u = g ? (now - g.t0) / GLIDE : 1
  if (g && u < 1) return g.from + (to - g.from) * easeOut(u)
  f.glide = null
  if (f.aim !== 'ride' || still) f.aim = null // a seek has landed; under reduced motion, so has the page
  return to
}
