// Owner: audio/media. Preview playback of doc.project: playback clock, synced audio, and
// rendering through src/engine/compose.ts (the same path export uses).
// Times are OUTPUT seconds.
//
// While playing, the audio context clock is the master: the time shown is the output time being
// heard right now. A requestAnimationFrame loop renders the latest time and skips a tick while the
// previous frame is still rendering, so video drops frames instead of drifting. Audio is mixed
// ahead in the audio worker (the same graph export uses) and played by a worklet at exact frames.
//
// The playhead is saved in the project (source time, so it survives cuts) on pause and seek, as view
// state outside edit(): no undo step. Attaching seeks back to it.
//
// After an edit the project is prepared again (src/engine/scene.ts), its heavy part (cursor path,
// zoom camera) in a worker, so editing a 2-hour project never stalls the editor. Until the new
// preparation lands the preview keeps the last frame rather than show the old timeline.

import { doc, save, trackPlayhead } from './doc.svelte.ts'
import { invoke } from './ipc.ts'
import type { InputEvent } from '../shared/events.ts'
import { localized } from '../shared/messages.ts'
import { isStill, type Clip, type Project, type Style, type Transcript } from '../shared/project.ts'
import { mapRange, timeMap, toOutput, toSource } from '../shared/timemap.ts'
import { outputSize, prepare, sceneAt, type FaceSample, type Paths, type Prepared, type Scene, type SceneInput } from '../engine/scene.ts'
import { prefetchCut, renderFrame, type Media } from '../engine/compose.ts'
import type { PathsRequest } from '../engine/paths.worker.ts'
import { Renderer } from '../engine/gpu/renderer.ts'
import { fileUrl, openVideo } from '../engine/media/index.ts'
import { SR, mix, peaks, planOf, scrubGrain, type Plan } from '../engine/audio/index.ts'
import { voiceRanges } from '../engine/layout.ts'
import type { PlaybackMessage } from '../engine/audio/playback.worklet.ts'
import workletUrl from '../engine/audio/playback.worklet.ts?worker&url'

/** `prepared` counts preparations of the project for the preview (after edits, resizes, a face track
 *  or speech arriving), so views derived from currentScene() know when to look again.
 *  `hover`: output time under the pointer on the timeline while paused; the preview shows that moment
 *  instead of the playhead's (the playhead stays put). Play and seek clear it.
 *  `look`: a style shown instead of the project's, nothing applied (showLook). */
export const player = $state({ time: 0, duration: 0, playing: false, error: null as string | null, prepared: 0, hover: null as number | null, look: null as { name: string; style: Style } | null })

/** The output time the preview shows: the hovered moment, else the playhead. */
export const previewTime = () => player.hover ?? player.time
trackPlayhead(() => player.time)

/** Timing for labs and logs; plain (not reactive) so the hot loop stays cheap. Set `sync` to an
 *  array to log [audio clock, frame time] (output seconds) for each frame drawn while playing. */
export const stats = { frames: 0, dropped: 0, renderMs: 0, maxRenderMs: 0, prepares: 0, prepareMs: 0, prepareLatency: 0, starved: 0, grains: 0, sync: null as Array<[number, number]> | null }

const LEAD = 0.05 // s from play or seek to the first scheduled frame; the first chunk mixes meanwhile (about 10 ms)
const AHEAD = 0.6 // s of audio kept scheduled
const CHUNK = 9600 // frames per mix request (200 ms)
const GRAIN = 3840 // frames of audio per scrub step (80 ms)

let canvas: HTMLCanvasElement | null = null
let renderer: Renderer | null = null
let prepared: Prepared | null = null
const media: Media = {}
const opened: Record<keyof Media, string | undefined> = { screen: undefined, camera: undefined, matte: undefined }
let raf = 0
let inFlight = false
let shown = { t: NaN, p: null as Prepared | null }
let stale = true
let staleAt = 0
let preparedAt = 0
let preparing = 0 // id of the preparation in flight, 0 = none
let timing = '' // the project's clip timing, and the one `prepared` was made for
let preparedTiming = ''
let size = ''
let events: { from: unknown; value: InputEvent[] } = { from: null, value: [] }
let transcript: { from: unknown; value: Transcript | null } = { from: null, value: null }
let faces: { url: string | undefined; value: FaceSample[] | undefined } = { url: undefined, value: undefined }
let speech: { url: string | undefined; value: Array<[number, number]> | undefined } = { url: undefined, value: undefined }
let restore = false // seek to the saved playhead on the next prepare
let saveTimer: ReturnType<typeof setTimeout> | undefined
let detachCurrent: (() => void) | null = null
let edge: { clips: Clip[]; t: number; timing: string } | null = null // see showEdge
let edgePrep: { timing: string; p: Prepared | null } | null = null // edge.clips prepared from `prepared`; p is null while in flight
let lookPrep: { key: string; from: Prepared; p: Prepared | null } | null = null // player.look prepared from `from`; p is null while in flight

// Audio
let ctx: AudioContext | null = null
let node: AudioWorkletNode | null = null
let audioReady: Promise<boolean> | null = null
let plan: Plan | null = null
let planKey = ''
let run = 0 // id of the current run
let runAudio = false // the run is clocked by the audio context (else by the wall clock)
let runOut = 0 // output time heard at clock time runCtx
let runCtx = 0
let runHold = false // before runCtx: hold at runOut (play, seek) or keep running (splice)
let runFrames = 0 // frames scheduled so far in this run
let requesting = false
let pump: ReturnType<typeof setInterval> | undefined
let take: number | undefined // output second a voiceover records from (src/lib/take.svelte.ts)
const session = `preview-${crypto.randomUUID()}`

function fail(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e)
  const shown = localized(msg)
  if (player.error !== shown) console.warn(`Player: ${msg}`)
  player.error = shown
}

/** Start rendering the open project into `canvas`. Returns a detach function.
 *  Size the canvas with CSS (e.g. 100% of its box); the player sets its pixel size to that box times
 *  devicePixelRatio, fitted to the output aspect, and letterboxes with object-fit. */
export function attach(c: HTMLCanvasElement): () => void {
  detachCurrent?.()
  canvas = c
  player.error = null
  restore = true
  c.style.objectFit = 'contain'
  const stopEffects = $effect.root(() => {
    $effect(() => {
      void doc.rev
      void doc.path
      // The duration follows edits at once (seeks right after an edit clamp to it); frames re-prepare debounced.
      if (doc.project) {
        player.duration = timeMap(doc.project.clips).duration
        timing = timingOf(doc.project.clips)
      }
      stale = true
      staleAt = performance.now()
    })
  })
  Renderer.create(c, (rel) => fileUrl(rel.startsWith('/') ? rel : `${doc.path}/${rel}`))
    .then((r) => {
      if (canvas === c) renderer = r
      else r.destroy()
    })
    .catch(fail)
  raf = requestAnimationFrame(frame)
  pump = setInterval(() => stopAtEnd() || feed(), 50) // audio keeps flowing, and ends, even when rAF is throttled
  void ensureAudio() // ready before the first play, so it starts as fast as every later one
  const detach = () => {
    if (detachCurrent !== detach) return
    detachCurrent = null
    pause()
    cancelAnimationFrame(raf)
    clearInterval(pump)
    stopEffects()
    for (const k of Object.keys(opened) as Array<keyof Media>) closeMedia(k)
    renderer?.destroy()
    renderer = null
    prepared = null
    preparing = 0
    canvas = null
    shown = { t: NaN, p: null }
    player.hover = null
    player.look = null
    edge = edgePrep = lookPrep = null
    void ctx?.close()
    ctx = node = null
    audioReady = null
  }
  return (detachCurrent = detach)
}

/** Whether output time `t` is the end of the video: playing stops there, and play from there starts over. */
export const atEnd = (t = player.time) => t >= player.duration - 1e-3

/** Playing reached the end: it pauses with the playhead on the end. The frame loop and the audio pump
 *  both check, since a minimized editor gets no frames while its timers still run. */
function stopAtEnd(): boolean {
  if (!player.playing || !atEnd(clock())) return false
  pause()
  player.time = player.duration
  keepPlayhead()
  return true
}

export function play() {
  if (player.playing || !prepared) return
  catchUp()
  if (atEnd()) player.time = 0
  player.hover = null
  player.playing = true
  void invoke('prerender:hold', true).catch(() => {}) // background export waits: playback gets the GPU and media engine
  startRun(false)
  // Audio not running yet (still starting, or suspended by the system): switch to its clock once it is.
  if (!runAudio) void ensureAudio().then((ok) => ok && player.playing && !runAudio && startRun(false))
}

export function pause() {
  if (!player.playing) return
  player.time = Math.min(clock(), player.duration)
  player.playing = false
  void invoke('prerender:hold', false).catch(() => {})
  run++
  if (ctx) post({ type: 'stop', at: Math.round(ctx.currentTime * SR) })
  keepPlayhead()
}

export const toggle = () => (player.playing ? pause() : play())

/** The frame the preview shows as a Scene in the canvas's pixel size, from the preparation the preview
 *  draws (face track and speech included), for hit-testing. Null until the first preparation. */
export const currentScene = (): Scene | null => (prepared ? sceneAt(prepared, previewTime()) : null)

/** The face track and mic speech the preview loaded, for other renders of the project (thumbnail). */
export const loadedExtras = () => ({ faces: faces.value, speech: speech.value })

/** While a clip edge is dragged on the timeline, the preview shows the moment at the edge: output time
 *  `t` of `clips`, the project's clips with that edge as far out as it can go (source being trimmed back
 *  in plays in no other timeline). Pass the same `clips` for the whole drag: they are prepared once, so
 *  the frame follows the pointer at once. Null ends it. */
export function showEdge(e: { clips: Clip[]; t: number } | null) {
  edge = e && { ...e, timing: e.clips === edge?.clips ? edge.timing : timingOf(e.clips) }
  if (!e) edgePrep = null
}

/** Preview the project in another style (a hovered preset): the frame, its size, and its aspect follow
 *  `look` until null ends it. Nothing is edited. */
export function showLook(look: { name: string; style: Style } | null) {
  player.look = look
  if (!look) lookPrep = null
}

export function seek(t: number) {
  catchUp()
  player.hover = null
  player.time = Math.min(Math.max(t, 0), player.duration)
  if (player.playing) startRun(false)
  else keepPlayhead()
}

/** Apply a pending edit now rather than at the next debounced frame: a play or seek right after an
 *  edit (keepingPlayhead seeks after every edit that moves content) must start in the new timeline,
 *  not play a moment of the old one. The caller starts the run, so its audio is the new mix at once;
 *  frames follow when the preparation lands (frame() holds the last one until then). */
function catchUp() {
  if (!canvas || !doc.project || !size || !(stale || preparing)) return
  syncAudio($state.snapshot(doc.project) as Project, false)
  if (stale && !preparing) rebuild(doc.project, canvas.width, canvas.height, false)
}

/** Store the playhead in the project as source time; saved to disk once it settles for a second. */
function keepPlayhead() {
  const p = doc.project
  if (!p?.clips.length) return
  const src = toSource(timeMap(p.clips), player.time)
  if (Math.abs(p.playhead - src) < 1e-3) return
  p.playhead = src
  doc.dirty = true
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => void save().catch(() => {}), 1000) // a failure shows as doc.saveError
}

/** Seek while dragging the playhead: when paused, also plays the audio it crosses (see grains). */
export function scrub(t: number) {
  seek(t)
  if (!player.playing) {
    grainAt = player.time
    if (!grainBusy) void grains()
  }
}

// ---- Video ----

function frame(ts: number) {
  raf = requestAnimationFrame(frame)
  const project = doc.project
  if (!canvas || !project) return
  // Pixel size: the CSS box times devicePixelRatio, fitted to the output aspect (a previewed look's own).
  const out = outputSize(player.look ? { ...project, style: player.look.style } : project, 1080)
  const cw = canvas.clientWidth
  const ch = canvas.clientHeight
  if (!cw || !ch) return
  const k = Math.min(cw / out.width, ch / out.height) * devicePixelRatio
  const w = Math.max(2, Math.round(out.width * k))
  const h = Math.max(2, Math.round(out.height * k))
  if (`${w}x${h}` !== size) {
    size = `${w}x${h}`
    canvas.width = w
    canvas.height = h
    stale = true
    staleAt = 0
  }
  // Debounced re-prepare, one at a time: after 40 ms of quiet, or every 150 ms during a continuous drag. A
  // still prepares in no time, so it follows each edit at once: a shape drawn on it follows the pointer.
  if (stale && !preparing && (isStill(project.sources) || ts - staleAt > 40 || ts - preparedAt > 150)) rebuild(project, w, h)
  if (player.playing && !stopAtEnd()) player.time = clock()
  if (!prepared || !renderer) return
  if (player.playing) prefetchCut(prepared, media, player.time)
  if (inFlight) {
    if (player.playing) stats.dropped++
    return
  }
  if (preparedTiming !== timing) return // the old timeline would show another moment than this one
  const p = edge ? edgePrepared(edge) : player.look ? lookPrepared(player.look.style, w, h) : prepared
  if (!p) return // the edge's clips or the look are still being prepared: keep the last frame
  const t = edge ? edge.t : Math.min(previewTime(), player.duration) // latest wins: hovers between two frames are never drawn
  if (t === shown.t && p === shown.p) return
  shown = { t, p }
  inFlight = true
  const t0 = performance.now()
  renderFrame(renderer, p, media, t)
    .then(() => {
      const ms = performance.now() - t0
      stats.frames++
      stats.renderMs += (ms - stats.renderMs) * 0.1
      stats.maxRenderMs = Math.max(stats.maxRenderMs, ms)
      if (stats.sync && player.playing) stats.sync.push([clock(), t])
    })
    .catch(fail)
    .finally(() => (inFlight = false))
}

const timingOf = (clips: Clip[]) => clips.map((c) => `${c.start} ${c.end} ${c.speed}`).join()

/** The preparation that shows a dragged edge: the preview's own when the edge reaches no removed source,
 *  else the same input with the edge's clips, prepared in the worker. Null until that lands. */
function edgePrepared(e: { clips: Clip[]; timing: string }): Prepared | null {
  if (e.timing === preparedTiming) return prepared
  if (edgePrep?.timing === e.timing) return edgePrep.p
  const mine = (edgePrep = { timing: e.timing, p: null as Prepared | null })
  const from = prepared!.input
  const input = { ...from, project: { ...from.project, clips: e.clips } }
  pathsOffThread(input)
    .then((paths) => {
      if (edgePrep === mine) mine.p = prepare(input, paths)
    })
    .catch(fail) // stays in flight, so a failure is not retried every frame; the next drag asks again
  return null
}

/** The preparation that shows a previewed look: the preview's own input in that style and at the canvas
 *  size, prepared in the worker. Null until that lands, and while the preview catches up with a resize. */
function lookPrepared(style: Style, width: number, height: number): Prepared | null {
  const from = prepared!
  if (from.input.width !== width || from.input.height !== height) return null
  const key = JSON.stringify(style)
  if (lookPrep?.key === key && lookPrep.from === from) return lookPrep.p
  const mine = (lookPrep = { key, from, p: null as Prepared | null })
  const input = { ...from.input, project: { ...from.input.project, style: $state.snapshot(style) as Style } }
  pathsOffThread(input)
    .then((paths) => {
      if (lookPrep === mine) mine.p = prepare(input, paths)
    })
    .catch(fail)
  return null
}

/** Prepare the project for the preview: its paths in the worker, the rest here when they land. */
function rebuild(project: Project, width: number, height: number, splice = true) {
  stale = false
  preparedAt = performance.now()
  let input: SceneInput
  try {
    // The render path must not touch reactive proxies: the project is copied; events and transcript
    // are raw state (plain already, and replaced rather than edited).
    if (events.from !== doc.events) events = { from: doc.events, value: doc.events }
    if (transcript.from !== doc.transcript) transcript = { from: doc.transcript, value: doc.transcript }
    const p = $state.snapshot(project) as Project
    syncFaces(p)
    syncSpeech(p)
    syncMedia(p)
    input = { project: p, events: events.value, transcript: transcript.value, width, height, faces: faces.value, speech: speech.value }
  } catch (e) {
    return fail(e)
  }
  const id = (preparing = ++requests)
  pathsOffThread(input).then(
    (paths) => {
      if (preparing !== id) return // detached meanwhile
      preparing = 0
      apply(input, paths, splice)
    },
    (e) => {
      if (preparing !== id) return
      preparing = 0
      fail(e)
    },
  )
}
let requests = 0

function apply(input: SceneInput, paths: Paths, splice: boolean) {
  const t0 = performance.now()
  try {
    prepared = prepare(input, paths)
  } catch (e) {
    return fail(e)
  }
  preparedTiming = timingOf(input.project.clips)
  edgePrep = null // a dragged edge's clips are prepared again from this preparation
  stats.prepares++
  player.prepared++
  stats.prepareMs = performance.now() - t0
  stats.prepareLatency = performance.now() - preparedAt
  if (!stale) {
    // The latest edit (a newer one brings its own duration and mix with its preparation).
    player.duration = prepared.map.duration
    if (player.time > player.duration) player.time = player.duration
    syncAudio(input.project, splice)
  }
  if (restore) {
    // Reopen where the user left off; a moment cut out since then resumes at the next one kept.
    restore = false
    const map = prepared.map
    seek(toOutput(map, input.project.playhead) ?? mapRange(map, input.project.playhead, Infinity)[0]?.[0] ?? 0)
  }
}

let worker: Worker | null = null
let calls = 0
const replies = new Map<number, { resolve(p: Paths): void; reject(e: Error): void }>()
let sent: Partial<Pick<SceneInput, 'events' | 'transcript' | 'faces'>> = {}

/** preparePaths(input) in a worker (src/engine/paths.worker.ts), so a 2-hour project's cursor path and
 *  zoom camera never stall the editor. Events, transcript, and face track cross only when they change. */
export function pathsOffThread(input: SceneInput): Promise<Paths> {
  if (!worker) {
    const w = (worker = new Worker(new URL('../engine/paths.worker.ts', import.meta.url), { type: 'module' }))
    w.onmessage = ({ data }) => {
      const r = replies.get(data.id)
      replies.delete(data.id)
      if ('error' in data) r?.reject(new Error(data.error))
      else r?.resolve(data.paths)
    }
    w.onerror = (e) => {
      e.preventDefault()
      for (const r of replies.values()) r.reject(new Error(`The preview engine stopped (${e.message}).`))
      replies.clear()
      w.terminate()
      if (worker === w) (worker = null), (sent = {})
    }
  }
  const { events, transcript, faces, ...rest } = input
  const msg: PathsRequest = { id: ++calls, input: rest }
  if (sent.events !== events) msg.events = events
  if (sent.transcript !== transcript) msg.transcript = transcript
  if (!('faces' in sent) || sent.faces !== faces) msg.faces = faces
  const reply = new Promise<Paths>((resolve, reject) => replies.set(msg.id, { resolve, reject }))
  try {
    worker.postMessage(msg)
  } catch (e) {
    replies.delete(msg.id)
    return Promise.reject(e)
  }
  sent = { events, transcript, faces }
  return reply
}

function syncMedia(p: Project) {
  const url = (f?: string) => f && fileUrl(f.startsWith('/') ? f : `${doc.path}/${f}`)
  const want = { screen: url(p.sources.screen?.file), camera: url(p.sources.camera?.file), matte: url(p.sources.camera?.matte) }
  for (const k of Object.keys(want) as Array<keyof Media>) {
    if (want[k] === opened[k]) continue
    closeMedia(k)
    const u = (opened[k] = want[k])
    if (!u) continue
    openVideo(u)
      .then((src) => {
        if (opened[k] !== u) return src.close()
        media[k] = src
        shown.t = NaN // draw again with the source
      })
      .catch(fail)
  }
}

/** Load the camera face track (for face follow) once per file; re-prepares when it arrives. */
function syncFaces(p: Project) {
  const f = p.sources.camera?.faces
  const url = f && fileUrl(f.startsWith('/') ? f : `${doc.path}/${f}`)
  if (url === faces.url) return
  faces = { url, value: undefined }
  if (!url) return
  fetch(url)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((v: unknown) => {
      if (faces.url !== url) return
      faces.value = Array.isArray(v) ? v : []
      stale = true
    })
    .catch(() => fail(new Error(`Face follow is unavailable: ${f} could not be read.`)))
}

/** Speech in the mic, for hide when silent without a transcript; re-prepares when it arrives. */
function syncSpeech(p: Project) {
  const mic = p.sources.mic
  const url = p.sources.camera && mic && p.style.camera.hideWhenSilent ? fileUrl(mic.file.startsWith('/') ? mic.file : `${doc.path}/${mic.file}`) : undefined
  if (url === speech.url) return
  speech = { url, value: undefined }
  if (!url) return
  const d = p.sources.duration
  peaks(url, 0, d, Math.ceil(d * 20))
    .then((v) => {
      if (speech.url !== url) return
      speech.value = voiceRanges(v, d)
      stale = true
    })
    .catch(fail)
}

function closeMedia(k: keyof Media) {
  media[k]?.close()
  media[k] = undefined
  opened[k] = undefined
}

// ---- Audio ----

function syncAudio(p: Project, splice: boolean) {
  const next = planOf(p, events.value, doc.path, take)
  const key = JSON.stringify(next)
  if (key === planKey) return
  if (!plan) void mix(session, next, Math.round(player.time * SR), 480).catch(() => {}) // warm the worker before play
  plan = next
  planKey = key
  if (player.playing && splice) startRun(true) // an edit while playing: splice in the new mix, clock continues
}

/** The output context, created once per attach and resumed if the system suspended it. True once it
 *  plays: a run started after that keeps the audio clock (a voiceover's take is timed by it). */
export async function ensureAudio(): Promise<boolean> {
  const ok = await (audioReady ??= (async () => {
    try {
      const c = new AudioContext({ sampleRate: SR, latencyHint: 'interactive' })
      await c.audioWorklet.addModule(workletUrl)
      const n = new AudioWorkletNode(c, 'studio-playback', { numberOfInputs: 0, outputChannelCount: [2] })
      n.port.onmessage = ({ data }) => (stats.starved = data.starved)
      n.connect(c.destination)
      if (!canvas) return (void c.close(), false) // detached meanwhile
      ctx = c
      node = n
      return true
    } catch (e) {
      fail(new Error(`Audio output is unavailable, playing without sound (${e instanceof Error ? e.message : e})`))
      return false
    }
  })())
  if (ok && ctx && ctx.state !== 'running') await ctx.resume().catch(() => {})
  return ok && audible()
}

const audible = () => !!ctx && ctx.state === 'running'

/** The run's clock: the context time being heard while audio runs, the wall clock otherwise. */
function now(): number {
  if (!runAudio || !ctx) return performance.now() / 1000
  const ts = ctx.getOutputTimestamp()
  // The context time being heard right now (output latency included).
  if (ts.contextTime && ts.performanceTime) return ts.contextTime + (performance.now() - ts.performanceTime) / 1000
  return ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0)
}

/** Output time being heard now. */
function clock(): number {
  const d = now() - runCtx
  return runOut + (runHold ? Math.max(0, d) : d)
}

/** Output time being heard at performance.now() time `ms` in this run, or that would be before it
 *  starts: where a voiceover sample the mic caught then belongs. */
export const heardAt = (ms: number) => runOut + now() - (performance.now() - ms) / 1000 - runCtx

/** A voiceover records from output second `from` on (null: it stopped): the mic is muted from there and
 *  voiceovers stay quiet, as under the take it records (planOf). */
export function recordingTake(from: number | null) {
  take = from ?? undefined
  if (doc.project) syncAudio($state.snapshot(doc.project) as Project, true)
}

/** Begin a new run of audio LEAD seconds from now. `splice`: continue the clock (edits while
 *  playing); otherwise start at player.time (play, seek). */
function startRun(splice: boolean) {
  const heard = splice ? clock() : player.time
  runAudio = audible()
  const at = Math.round(((runAudio ? ctx!.currentTime : performance.now() / 1000) + LEAD) * SR)
  run++
  runCtx = at / SR
  runOut = splice ? heard + (runCtx - now()) : heard
  runHold = !splice
  runFrames = 0
  post({ type: 'run', id: run, at })
  void feed()
}

/** Keep AHEAD seconds of the current run mixed and queued in the worklet. */
async function feed() {
  if (!player.playing || !plan || requesting || !audible()) return
  if (runCtx + runFrames / SR - ctx!.currentTime > AHEAD) return
  const id = run
  const start = Math.round(runOut * SR) + runFrames
  const total = Math.round(plan.duration * SR)
  const frames = Math.min(CHUNK, total - start)
  if (frames <= 0) return
  requesting = true
  try {
    const [L, R] = await mix(session, plan, start, frames)
    if (id !== run || !player.playing) return
    post({ type: 'chunk', run: id, at: Math.round(runCtx * SR) + runFrames, L, R }, [L.buffer as ArrayBuffer, R.buffer as ArrayBuffer])
    runFrames += frames
    if (start + frames >= total) post({ type: 'stop', at: Math.round(runCtx * SR) + runFrames }) // the end: nothing more follows
  } catch (e) {
    fail(e)
  } finally {
    requesting = false
  }
  void feed()
}

let grainAt: number | null = null
let grainBusy = false
let grainFrom = { t: 0, until: 0 } // where the last grain left the playhead, and until when (ms) a drag goes on from there
/** Scrub audio, like a record under the finger: back-to-back 80 ms grains, each playing the output
 *  time the playhead crossed since the last one, forward or backward, pitch following the drag speed
 *  (up to 4x). The first grain, a jump, or a faster drag plays 80 ms at normal speed from the
 *  playhead. Grains are the same mix (stretched on sped-up clips), crossfaded by the worklet's 5 ms
 *  run fades. */
async function grains() {
  grainBusy = true
  try {
    let next = 0 // context frame where the next grain joins the current one
    while (grainAt !== null && !player.playing && plan && (await ensureAudio())) {
      const t = grainAt
      grainAt = null
      const d = performance.now() < grainFrom.until ? t - grainFrom.t : Infinity
      const span = Math.round(Math.abs(d) * SR)
      if (span < 48) continue // the playhead did not move
      const crossed = span <= 4 * GRAIN
      let [L, R] = await mix(`${session}-scrub`, plan, Math.round((crossed ? Math.min(t, grainFrom.t) : t) * SR), crossed ? span : GRAIN)
      if (crossed) [L, R] = [scrubGrain(L, GRAIN, d < 0), scrubGrain(R, GRAIN, d < 0)]
      grainFrom = { t, until: performance.now() + 250 }
      if (player.playing) break
      const at = Math.max(next, Math.round((ctx!.currentTime + 0.02) * SR))
      next = at + GRAIN - 240 // the worklet fades a run out over the 240 frames after its end
      run++
      post({ type: 'run', id: run, at })
      post({ type: 'chunk', run, at, L, R }, [L.buffer as ArrayBuffer, R.buffer as ArrayBuffer])
      post({ type: 'stop', at: next })
      stats.grains++
      // Mix the next grain shortly before this one ends, from wherever the scrub is by then.
      await new Promise((r) => setTimeout(r, (next / SR - ctx!.currentTime) * 1000 - 30))
    }
  } catch (e) {
    fail(e)
  } finally {
    grainBusy = false
  }
}

function post(m: PlaybackMessage, transfer: Transferable[] = []) {
  node?.port.postMessage(m, transfer)
}
