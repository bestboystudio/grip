// The open project in an editor window: state, edits, undo/redo, autosave.
// Every mutation goes through edit() so undo, dirty tracking, and autosave cover it.

import { AUTO_STRENGTH, autoLook, type AutoStrength, type AutoStyle, type Project, type Transcript, type Zoom, type ZoomLook } from '../shared/project.ts'
import type { Settings } from '../../electron/shell/settings.ts'
import type { InputEvent } from '../shared/events.ts'
import { lookOf } from '../engine/zoom/index.ts'
import { spoken } from '../engine/transcript/index.ts'
import { timeMap, toSource } from '../shared/timemap.ts'
import { invoke, listen } from './ipc.ts'

class Doc {
  project = $state<Project | null>(null)
  path = $state('') // absolute path of the .grip bundle
  // Raw: a 2-hour recording has ~1M events and ~20k words. They are never edited in place, only
  // replaced, so they stay plain arrays the engine reads at full speed (no deep proxies, no snapshots).
  events = $state.raw<InputEvent[]>([])
  transcript = $state.raw<Transcript | null>(null) // what the video says: heard merged by the voiceovers (spoken())
  heard = $state.raw<Heard>({ mic: null, takes: {} })
  rev = $state(0) // bumps on every change; derived data keys off it
  dirty = $state(false)
  saveError = $state('') // why the last save failed; cleared by the next one that lands
  gone = false // moved to the Trash: nothing may write to the bundle any more
}
export const doc = new Doc()

/** The words as recognized: the recording's, and each voiceover take's by take id (in take seconds). */
export interface Heard {
  mic: Transcript | null
  takes: Record<string, Transcript>
}

/** New words came in: doc.transcript follows. */
export function hear(patch: Partial<Heard>) {
  doc.heard = { ...doc.heard, ...patch }
  respeak()
}

let spokenOf = { heard: null as Heard | null, items: '' }
/** doc.transcript from doc.heard and the voiceovers, remade only when either changed, so its identity
 *  holds through other edits (the player and the timeline key their caches off it). */
function respeak() {
  const items = doc.project?.voiceovers ?? []
  const key = JSON.stringify(items)
  if (doc.heard === spokenOf.heard && key === spokenOf.items) return
  spokenOf = { heard: doc.heard, items: key }
  doc.transcript = spoken(doc.heard.mic, doc.heard.takes, $state.snapshot(items))
}

export const selection = $state({ ids: [] as string[] })

// The look of new zooms (settings.zoomLook): the zoom type, loupe size, and Liquid last picked in any editor.
// Auto zooms take Settings' style in place of the type, and go as deep as its strength.
let look: ZoomLook = {}
let lookTimer: ReturnType<typeof setTimeout> | undefined
const auto = $state({ style: 'camera' as AutoStyle, strength: 'subtle' as AutoStrength })
const follow = (s: Partial<Settings>) => {
  look = lookOf(s.zoomLook ?? {})
  Object.assign(auto, { style: s.autoZoomStyle ?? 'camera', strength: s.autoZoomStrength ?? 'subtle' })
}
invoke('settings:get').then(follow)
listen('settings:changed', follow)
export const zoomLook = () => look
/** The look auto zooms are planned in when the editor makes them: as Settings has them for new recordings. */
export const autoZoomLook = () => autoLook(auto.style, look)
/** The size Settings has auto zooms bring body text to, px (readableLevel). */
export const readablePx = () => AUTO_STRENGTH[auto.strength]
/** The user just picked `z`'s type (`type`), or its size or shape: new zooms look like it from now on. A size or
 *  shape picked in a full zoom look, such as on an auto lens, leaves the look a full zoom. */
export function pickLook(z: Zoom | undefined, type = false) {
  if (!z || (!type && look.mode !== 'loupe')) return
  const next = (look = lookOf(z))
  clearTimeout(lookTimer)
  lookTimer = setTimeout(() => invoke('settings:set', { zoomLook: next }), 300) // one write per slider drag
}

interface Snapshot {
  json: string
  at: number // the playhead then, in output time: undo and redo return it there. Source time names no copy of a duplicated clip
}
const undoStack: Snapshot[] = []
const redoStack: Snapshot[] = []
const LIMIT = 300 // ponytail: full JSON snapshots; switch to patches if projects grow past a few MB

let playheadNow = () => 0

/** Where the playhead is now, in output time. The player tells: it saves the project's playhead only
 *  on pause and seek, and an undo step taken while playing needs the moment it was taken. */
export const trackPlayhead = (now: () => number) => (playheadNow = now)

let saveTimer: ReturnType<typeof setTimeout> | undefined
let writing: Promise<unknown> = Promise.resolve() // the latest write
const RETRY = 5000 // ms after a failed save before the next try: a full disk may have room again

/** Save `ms` from now, unless something saves first. A failure shows as doc.saveError. */
function saveIn(ms: number) {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => save().catch(() => {}), ms)
}

function changed() {
  respeak()
  doc.rev++
  doc.dirty = true
  saveIn(800)
}

/** Write the project to disk. A failed save keeps the edits dirty, sets doc.saveError, and tries again
 *  in a few seconds (as does the next edit or a close); it still rejects, for callers that must know
 *  (close, Move to Trash). With nothing new to write, it settles with the write in flight, so close never
 *  goes before an autosave that may still fail. A project moved to the Trash (doc.gone) never writes. */
export async function save() {
  if (!doc.project || !doc.dirty || doc.gone) return writing
  clearTimeout(saveTimer)
  const snap = $state.snapshot(doc.project)
  doc.dirty = false
  writing = invoke('projects:save', doc.path, snap).then(
    () => (doc.saveError = ''),
    (e: Error) => {
      doc.dirty = true
      doc.saveError = e.message
      if (!doc.gone) saveIn(RETRY)
      throw e
    },
  )
  await writing
}

let mergeKey = ''

/** Apply an edit. `fn` mutates the project in place. Consecutive edits with the same `merge` key
 *  (one slider drag, one color-panel session) share one undo step. */
export function edit(fn: (p: Project) => void, merge?: string) {
  if (!doc.project) return
  if (!merge || merge !== mergeKey) {
    undoStack.push({ json: JSON.stringify(doc.project), at: playheadNow() })
    if (undoStack.length > LIMIT) undoStack.shift()
    redoStack.length = 0
  }
  mergeKey = merge ?? ''
  fn(doc.project)
  changed()
}

/** Take the step; returns where the playhead was at it, output seconds, for the caller to seek there. */
function swap(from: Snapshot[], to: Snapshot[]): number | undefined {
  const s = from.pop()
  if (!s || !doc.project) return
  mergeKey = ''
  to.push({ json: JSON.stringify(doc.project), at: playheadNow() })
  const p: Project = JSON.parse(s.json)
  p.playhead = toSource(timeMap(p.clips), s.at)
  p.sources = $state.snapshot(doc.project.sources) // main-side domains own sources (camera matte, transcript): undo never takes them back
  doc.project = p
  pruneSelection()
  changed()
  return s.at
}

/** Items a step removed (an undo, an agent's cut) leave the selection, so Delete or Copy never act on nothing. */
export function pruneSelection() {
  const p = doc.project
  if (!p) return
  const live = new Set([...p.clips, ...p.zooms, ...p.layouts, ...p.masks, ...p.voiceovers].map((x) => x.id))
  if (selection.ids.some((id) => !live.has(id))) selection.ids = selection.ids.filter((id) => live.has(id))
}

export const undo = () => swap(undoStack, redoStack)
export const redo = () => swap(redoStack, undoStack)
export const canUndo = () => undoStack.length > 0
export const canRedo = () => redoStack.length > 0
