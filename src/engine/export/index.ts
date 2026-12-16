// Export engine: one job, from project to encoded bytes. Runs in the hidden export window
// (src/windows/export/Export.svelte), never in the editor. Every output frame goes through
// renderFrame (the same path as preview) and reaches the encoder, static or not. Like playback, it
// starts decoding the clip after each cut ahead of time (prefetchCut) instead of restarting the
// decoder when it gets there.
// MP4: the video in chunks (./chunks.ts): each one from the chunk cache when an earlier export or the
//      background renderer (prerenderProject, electron/prerender.ts) already encoded what it shows, else drawn on
//      the window's canvas and encoded by the Encoders the window gives (in the app, main's native VideoToolbox
//      encoder reading the window's own GPU surface, src/lib/encode.ts; H.264 or HEVC with frame reordering on), one
//      encoder session per run of missing chunks, and cached. Audio: renderAudio -> AAC 48 kHz stereo, exactly as many samples as the
//      video lasts, cached as a whole. Both go into a mediabunny MP4 with fast start reserved up front;
//      bytes leave through io.write at their file positions, so memory stays flat and files of any size work.
//      A size limit plans the picture and bitrate from the output duration (mp4Plan), and a file the
//      encoder still made too big is encoded again at a lower bitrate; such an export skips the cache.
// GIF: the same frames, read back at GIF size and encoded in gif.worker.ts.
// A wedged hardware codec never errors, it just stops: every step runs under a watchdog, and a
// stalled hardware encoder is retried in software.

import { AudioBufferSource, EncodedAudioPacketSource, EncodedPacket, EncodedVideoPacketSource, Mp4OutputFormat, NullTarget, Output, Quality, StreamTarget, type StreamTargetChunk } from 'mediabunny'
import { outputSize, prepare, type Prepared, type SceneInput } from '../scene.ts'
import { prefetchCut, renderFrame, type Media } from '../compose.ts'
import { Renderer } from '../gpu/renderer.ts'
import { fileUrl, openVideo } from '../media/index.ts'
import { peaks, planOf, renderAudio } from '../audio/index.ts'
import { voiceRanges } from '../layout.ts'
import { spoken } from '../transcript/index.ts'
import { parseEvents } from '../../shared/events.ts'
import { timeMap } from '../../shared/timemap.ts'
import type { Project, Transcript } from '../../shared/project.ts'
import { SAMPLE_RATE, Stall, even, frameCount, gifRefit, mp4Plan, passes, tooLong, videoBitrate, watch, type ExportIO, type ExportOptions, type JobSpec } from './options.ts'
import { AAC_PRIMING, setEditDuration } from './mp4.ts'
import { CHUNK_SECONDS, chunkKey, chunkRanges, configJSON, hashText, packChunk, unpackChunk, type Chunk, type ChunkCache } from './chunks.ts'

type Input = Omit<SceneInput, 'width' | 'height'>

export interface EncoderConfig {
  codec: 'avc' | 'hevc'
  width: number
  height: number
  fps: number
  bitrate: number
  hardware: boolean
}

/** One encoded frame, as the encoder gives it: in decode order, with the stream's avcC or hvcC when that changes. */
export interface RawPacket {
  data: Uint8Array
  pts: number
  dts: number
  key: boolean
  config: Uint8Array | null
}

export interface EncoderSession {
  /** Encode what the canvas shows as output frame `index`. Resolves with the index to draw next: index + 1, or an
   *  earlier one when a frame did not reach the encoder and must be drawn again. Frames may still be on their way
   *  when it resolves; `last` ends the run, and resolves once every frame drew, or with the one to draw again. */
  add(index: number, last: boolean): Promise<number>
  /** Flush: every packet left reaches onPacket before this resolves. */
  close(): Promise<void>
}

/** The video encoder the window gives the engine. In the app, main's native VideoToolbox encoder reads the frames off
 *  the window's own GPU surface (src/lib/encode.ts, electron/encode.ts): the engine draws each frame on `canvas` and
 *  tells the session its index. Each chunk's first frame (`gop` frames apart) is a keyframe. */
export interface Encoders {
  /** Whether this Mac encodes `cfg`: fitEncoder asks at each size it tries. */
  can(cfg: EncoderConfig): Promise<boolean>
  /** The canvas MP4 frames are drawn on, at the output size. */
  canvas(width: number, height: number): HTMLCanvasElement | OffscreenCanvas
  /** A session from output frame `first`. `onPacket` hears every packet in decode order; it may throw to fail the export. */
  open(cfg: EncoderConfig & { first: number; gop: number }, onPacket: (pk: RawPacket) => void): Promise<EncoderSession>
}

/** Encode `job` through io.write. Resolves with the final file size in bytes. With `cache`, an MP4
 *  without a size limit reads the chunks it has and adds the ones it encodes. */
export function exportProject(job: JobSpec, io: ExportIO, cache: ChunkCache | undefined, encoders: Encoders): Promise<number> {
  return load(job, (input, media) => (job.options.format === 'gif' ? gif(job, input, media, io) : mp4(job, input, media, io, cache, encoders)))
}

/** Export before the click: encode every chunk of `job`'s MP4 that `cache` lacks, audio first, without writing a
 *  file. The export that follows only joins them. `job.options` must be an MP4 without a size limit. Resolves with
 *  how many frames it encoded of how many. */
export function prerenderProject(job: Pick<JobSpec, 'bundle' | 'project' | 'options'>, cache: ChunkCache, encoders: Encoders): Promise<{ encoded: number; frames: number }> {
  return load(job, async (input, media) => {
    const plan = await mp4Setup(job.options, input.project, encoders)
    const { p, r } = await stage(job, input, plan.width, plan.height, encoders.canvas(plan.width, plan.height))
    try {
      const n = frameCount(p.map.duration, plan.fps)
      const sound = await soundtrack(p, job.bundle, n, plan, cache, false)
      await sound.feed(Infinity)
      let encoded = 0
      for await (const _ of videoChunks({ p, r, media, plan, codec: codecOf(job.options), salt: videoSalt(job, input.project, plan), n, cache, encoders, read: false, frame: (k, fresh) => fresh && (encoded += k) })) {
        // Each chunk is in the cache once it comes out.
      }
      return { encoded, frames: n }
    } finally {
      r.destroy()
    }
  })
}

/** Read what `job` needs beside its project (events, transcript, face track, speech) and open its media for `fn`. */
async function load<T>(job: Pick<JobSpec, 'bundle' | 'project'>, fn: (input: Input, media: Media) => Promise<T>): Promise<T> {
  const { project, bundle } = job
  const s = project.sources
  const url = (rel: string) => fileUrl(`${bundle}/${rel}`)
  const read = async (rel: string, what: string) => {
    const res = await fetch(url(rel)).catch(() => null)
    if (!res?.ok) throw new Error(`Could not read the ${what} (${rel}).`)
    return res
  }
  const heard = (s.takes ?? []).filter((t) => t.transcript && project.voiceovers.some((v) => v.take === t.id))
  const [events, mic, faces, takes] = await Promise.all([
    s.events ? read(s.events, 'input events').then((r) => r.text()).then(parseEvents) : [],
    s.transcript ? read(s.transcript, 'transcript').then((r) => r.json() as Promise<Transcript>) : null,
    // Face follow is optional: without a readable face track the camera stays centered, as in preview.
    s.camera?.faces ? read(s.camera.faces, 'face track').then((r) => r.json()).then((f) => (Array.isArray(f) ? f : []), () => []) : [],
    Promise.all(heard.map(async (t) => [t.id, (await (await read(t.transcript!, 'voiceover transcript')).json()) as Transcript] as const)),
  ])
  const transcript = spoken(mic, Object.fromEntries(takes), project.voiceovers) // the voiceovers' words too, as in preview
  const video = (file: string, what: string) =>
    openVideo(url(file)).catch((e) => {
      throw new Error(`Could not read the ${what} (${file}): ${e instanceof Error ? e.message : e}`)
    })
  const media: Media = {}
  try {
    if (s.screen) media.screen = await video(s.screen.file, 'screen recording')
    if (s.camera) media.camera = await video(s.camera.file, 'camera recording')
    if (s.camera?.matte && project.style.camera.removeBackground) media.matte = await video(s.camera.matte, 'camera matte')
    // Hide when silent without a transcript: speech from the mic's levels, as in preview.
    const speech = s.camera && s.mic && project.style.camera.hideWhenSilent ? voiceRanges(await peaks(url(s.mic.file), 0, s.duration, Math.ceil(s.duration * 20)), s.duration) : undefined
    return await fn({ project, events, transcript, faces, speech }, media)
  } finally {
    media.screen?.close()
    media.camera?.close()
    media.matte?.close()
  }
}

/** The largest size with the same aspect the encoder accepts: hardware H.264 stops at 4096 px a
 *  side, so a 4K ultrawide export scales down to fit (HEVC goes to 8192). Software only as a last
 *  resort, or only software with `tiers` = [false]. */
export async function fitEncoder(o: Pick<ExportOptions, 'codec' | 'fps' | 'quality'>, width: number, height: number, encoders: Encoders, tiers = [true, false]) {
  const codec = o.codec === 'hevc' ? 'hevc' : 'avc'
  const ok = (w: number, h: number, hw: boolean) => encoders.can({ codec, width: w, height: h, fps: o.fps, bitrate: videoBitrate(w, h, o), hardware: hw })
  for (const hardware of tiers) {
    if (await ok(width, height, hardware)) return { width, height, hardware }
    let lo = 0
    let hi = 1
    for (let i = 0; i < 12; i++) {
      const k = (lo + hi) / 2
      if (await ok(even(width * k), even(height * k), hardware)) lo = k
      else hi = k
    }
    if (lo > 0) return { width: even(width * lo), height: even(height * lo), hardware }
  }
  throw new Error(`This Mac cannot encode ${o.codec === 'hevc' ? 'HEVC' : 'H.264'} video.`)
}

async function stage(job: Pick<JobSpec, 'bundle'>, input: Input, width: number, height: number, canvas: HTMLCanvasElement | OffscreenCanvas) {
  const p = prepare({ ...input, width, height })
  if (!(p.map.duration > 0)) throw new Error('Nothing to export: the timeline is empty.')
  const r = await Renderer.create(canvas, (rel) => fileUrl(`${job.bundle}/${rel}`))
  return { p, r }
}

type Plan = NonNullable<ReturnType<typeof mp4Plan>> & { hardware: boolean }

/** How an MP4 of `project` encodes: picture, frame rate, bitrates, and encoder tier. */
async function mp4Setup(o: ExportOptions, project: Project, encoders: Encoders): Promise<Plan> {
  const base = outputSize(project, o.size)
  const fit = await fitEncoder(o, base.width, base.height, encoders)
  const plan = mp4Plan(timeMap(project.clips).duration, o.maxMB * 1e6, fit, o)
  if (!plan) throw new Error(tooLong(o.maxMB))
  return { ...plan, hardware: fit.hardware }
}

const codecOf = (o: ExportOptions) => (o.codec === 'hevc' ? 'hevc' : 'avc')

/** What a chunk's pixels depend on besides its scenes: the encoder's settings and the media its frames come from. */
function videoSalt(job: Pick<JobSpec, 'bundle' | 'options'>, project: Project, plan: Plan): string {
  const s = project.sources
  const { width, height, fps, bitrate, hardware } = plan
  const matte = project.style.camera.removeBackground ? s.camera?.matte : undefined
  return JSON.stringify({ bundle: job.bundle, encoder: 'vt', codec: codecOf(job.options), width, height, fps, bitrate, hardware, screen: s.screen?.file, scale: s.screen?.scale, camera: s.camera?.file, matte, shapes: project.shapes ?? null })
}

/** Cached chunks that cannot join this file (another encoder's config, or gone since they were found): the pass
 *  runs again encoding everything. */
class Stale extends Error {}

async function mp4(job: JobSpec, input: Input, media: Media, io: ExportIO, cache: ChunkCache | undefined, encoders: Encoders): Promise<number> {
  const o = job.options
  const limit = o.maxMB * 1e6
  let enc = await mp4Setup(o, input.project, encoders)
  // A size limit plans the bitrate from the duration, so its chunks match no other export.
  let store = limit ? undefined : cache
  const next = passes(io)
  for (let pass = 1; ; pass++) {
    const phase = pass === 1 ? 'Rendering' : `Fitting under ${o.maxMB} MB`
    let size: number
    for (;;) {
      try {
        size = await mp4Pass(job, input, media, next(), enc, phase, store, encoders)
        break
      } catch (e) {
        if (e instanceof Stale && store) {
          store = { ...store, get: async () => null, has: async (keys) => keys.map(() => false) }
          continue
        }
        // A wedged hardware encoder (it happens after sleep, or while other apps hammer the media
        // engine) never errors, it just stops: start over in software, which has no such state.
        if (!(e instanceof Stall && e.what === 'video encoder' && enc.hardware)) throw e
        const soft = await fitEncoder({ ...o, fps: enc.fps }, enc.width, enc.height, encoders, [false]).catch(() => {
          throw new Error('The hardware video encoder stopped responding, and this Mac has no software encoder for this format. Export as H.264, or restart your Mac.')
        })
        enc = { ...enc, ...soft }
      }
    }
    if (!limit || size <= limit) return size
    // The encoder overshot its average bitrate (busy content does that): encode again with less. Each
    // pass rewrites the file from position 0, and main truncates it to the last pass's size.
    if (pass === 3) throw new Error(tooLong(o.maxMB))
    enc = { ...enc, bitrate: Math.round((enc.bitrate * limit * 0.9) / size) }
  }
}

async function mp4Pass(job: JobSpec, input: Input, media: Media, io: ExportIO, plan: Plan, phase: string, cache: ChunkCache | undefined, encoders: Encoders): Promise<number> {
  const { fps } = plan
  const { p, r } = await stage(job, input, plan.width, plan.height, encoders.canvas(plan.width, plan.height))
  try {
    const n = frameCount(p.map.duration, fps)
    let size = 0
    const target = new StreamTarget(
      new WritableStream<StreamTargetChunk>({
        async write({ data, position }) {
          await io.write(position, data)
          size = Math.max(size, position + data.byteLength)
        },
      }),
      { chunked: true, chunkSize: 8 << 20 },
    )
    let moov: { data: Uint8Array; position: number } | null = null
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'reserve', onMoov: (data, position) => (moov = { data: data.slice(), position }) }), target })
    const video = new EncodedVideoPacketSource(codecOf(job.options))
    const audio = new EncodedAudioPacketSource('aac')
    output.addVideoTrack(video, { frameRate: fps, maximumPacketCount: n })
    output.addAudioTrack(audio, { maximumPacketCount: Math.ceil(((n / fps) * SAMPLE_RATE) / 512) + 16 }) // AAC packets hold 1024 samples: room to spare
    await output.start()
    try {
      const sound = await soundtrack(p, job.bundle, n, plan, cache, true, audio)
      let done = 0
      let config = ''
      const chunks = videoChunks({ p, r, media, plan, codec: codecOf(job.options), salt: videoSalt(job, input.project, plan), n, cache, encoders, read: true, frame: (k) => io.progress((0.99 * (done += k)) / n, phase) })
      for await (const c of chunks) {
        // Audio goes ahead of the video, so the muxer interleaves without buffering.
        await sound.feed(c.to / fps + 0.5)
        const json = configJSON(c.config)
        if (config && json !== config) throw new Stale()
        for (const pk of c.packets) await watch(video.add(pk, config ? undefined : { decoderConfig: c.config as VideoDecoderConfig }), 'muxer')
        config = json
      }
      await sound.feed(Infinity)
      phase = 'Finalizing'
      io.progress((0.99 * done) / n, phase)
      await watch(output.finalize(), 'muxer')
      const m = moov as { data: Uint8Array; position: number } | null
      if (!m) throw new Error('The MP4 header was not written.')
      setEditDuration(m.data, n / fps)
      await io.write(m.position, m.data)
      return size
    } catch (e) {
      await watch(output.cancel(), 'muxer', 2000).catch(() => {})
      throw e
    }
  } finally {
    r.destroy()
  }
}

const WARM_SECONDS = 8

/** The output's frames as chunks in order, each with its packets in output seconds and their decoder config:
 *  from `cache` when it has the chunk, else rendered and encoded now, one encoder session per run of missing
 *  chunks, and cached. `read` false (the background renderer) only checks the cache, and yields encoded chunks
 *  alone. `frame` hears every frame done, `fresh` when it was encoded now. */
async function* videoChunks(o: { p: Prepared; r: Renderer; media: Media; plan: Plan; codec: 'avc' | 'hevc'; salt: string; n: number; cache?: ChunkCache; encoders: Encoders; read: boolean; frame: (k: number, fresh: boolean) => void }): AsyncGenerator<Chunk & { from: number; to: number }> {
  const { p, r, media, plan, cache, read } = o
  const { fps } = plan
  type Session = Awaited<ReturnType<typeof encoderSession>>
  let session: Session | null = null
  let pending: ReturnType<Session['chunk']> | null = null
  // Close the session: its last chunk comes out.
  const settle = async function* (): AsyncGenerator<Chunk & { from: number; to: number }> {
    const s = session as Session | null
    const last = pending as ReturnType<Session['chunk']> | null
    ;[session, pending] = [null, null]
    await s?.close()
    if (last) yield await last.result()
  }
  for (const [from, to] of chunkRanges(o.n, fps)) {
    const key = cache && (await chunkKey(p, from, to, fps, o.salt))
    if (cache && key && read) {
      const bytes = await watch(cache.get(key), 'render cache').catch(() => null) // a failing cache costs a miss, never the export
      const c = bytes && unpackChunk(bytes, from / fps)
      if (c && c.packets.length === to - from && c.packets[0].type === 'key') {
        yield* settle()
        o.frame(to - from, false)
        yield { ...c, from, to }
        continue
      }
    } else if (cache && key && (await watch(cache.has([key]), 'render cache').catch(() => [false]))[0]) {
      yield* settle()
      o.frame(to - from, false)
      continue
    }
    const cold = !session
    const s = (session ??= await encoderSession(o.encoders, o.codec, plan, Math.max(0, from - WARM_SECONDS * fps)))
    const feed = async (a: number, b: number, fresh: boolean) => {
      let top = a // the frames before it are encoded
      for (let i = a; i < b; ) {
        prefetchCut(p, media, i / fps)
        await watch(renderFrame(r, p, media, i / fps), 'renderer')
        // The session takes the frame off the canvas and says which to draw next: an earlier one again when the
        // compositor skipped it. At the run's end it has every frame, or names the one to draw again.
        i = await watch(s.add(i, i + 1 >= b), 'video encoder')
        if (i > top) {
          if (fresh) o.frame(i - top, true)
          top = i
        }
      }
    }
    // The hardware encoder's rate control remembers the whole pass, and a session started cold spends fewer bits:
    // the chunks after an edit came out up to 4 dB worse than one pass makes them. A session that starts mid-video
    // first encodes the WARM_SECONDS before its first chunk and drops their packets. That brings what follows within
    // 0.05 VMAF of one pass, and the same bytes when it covers the video from its start.
    if (cold && from > 0) {
      const warm = Math.max(0, from - WARM_SECONDS * fps)
      s.drop(warm, from)
      await feed(warm, from, false)
    }
    const next = s.chunk(from, to, key ? (c) => watch(cache!.put(key, packChunk(c, from / fps)), 'render cache').catch((e) => (console.warn('[export] chunk not cached:', e), false)) : undefined)
    await feed(from, to, true)
    // The chunk before came out of the encoder while this one went in.
    const before = pending as ReturnType<Session['chunk']> | null
    pending = next
    if (before) yield await before.result()
  }
  yield* settle()
}

/** One video encoder session for consecutive chunks from frame `first`, each chunk starting on a keyframe. Its
 *  packets go to the chunk they belong to, in decode order; a chunk's result waits for its last packet (close()
 *  flushes them all). */
async function encoderSession(encoders: Encoders, codec: 'avc' | 'hevc', { bitrate, hardware, fps, width, height }: Plan, first: number) {
  const chunks: Array<{ from: number; to: number; packets: EncodedPacket[]; full: () => void }> = []
  let config: VideoDecoderConfig | undefined
  const gop = Math.round(CHUNK_SECONDS * fps)
  const session = await encoders.open({ codec, width, height, fps, bitrate, hardware, first, gop }, (pk) => {
    // The canvas is sRGB, and the stream is tagged BT.709, as every upload expects; the muxer copies that tag into
    // the colr box. A box that disagrees with the stream gets a file converted from sRGB to BT.709 by sites that
    // read the box: every shadow sinks toward black.
    if (pk.config) config = { codec: codecString(codec, pk.config), codedWidth: width, codedHeight: height, description: pk.config, colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } }
    const c = chunks.find((x) => x.packets.length < x.to - x.from)
    if (!c) return console.warn('[export] a packet past its chunks')
    // Decode order keeps each closed GOP whole, so the count tells the chunk, and a keyframe opens every gop packets
    // (a warm-up spans several). A chunk is only reusable with every one of its frames and none of another's: a packet
    // off its chunk fails the export rather than poison the cache. A keyframe the encoder adds on its own inside a
    // chunk (the hardware H.264 encoder at a hard cut once it looks ahead, the software one at any cut) changes
    // nothing it holds, so it passes: an export that failed at every cut was what users hit.
    const inside = pk.pts > (c.from - 0.5) / fps && pk.pts < (c.to - 0.5) / fps
    if (!inside || (c.packets.length % gop === 0 && !pk.key)) throw new Error(`The video encoder put a frame in the wrong chunk: ${pk.key ? 'key' : 'delta'} at ${pk.pts.toFixed(4)} s as packet ${c.packets.length} of frames ${c.from}-${c.to}.`)
    c.packets.push(new EncodedPacket(pk.data, pk.key ? 'key' : 'delta', pk.pts, 1 / fps))
    if (c.packets.length === c.to - c.from) c.full()
  })
  return {
    add: session.add,
    close: () => watch(session.close(), 'video encoder'),
    /** Frames from..to go in only to warm the encoder: their packets go nowhere. */
    drop(from: number, to: number) {
      const c = { from, to, packets: [] as EncodedPacket[], full: () => void chunks.splice(chunks.indexOf(c), 1) }
      chunks.push(c)
    },
    chunk(from: number, to: number, put?: (c: Chunk) => Promise<boolean>) {
      const full = Promise.withResolvers<void>()
      chunks.push({ from, to, packets: [], full: full.resolve })
      return {
        async result(): Promise<Chunk & { from: number; to: number }> {
          await watch(full.promise, 'video encoder')
          const c = chunks.shift()!
          const chunk = { config: config!, packets: c.packets }
          await put?.(chunk)
          return { ...chunk, from, to }
        },
      }
    },
  }
}

/** The codec string the muxer names a stream by, from its avcC or hvcC: the profile, level, and flags in there. */
function codecString(codec: 'avc' | 'hevc', d: Uint8Array): string {
  const hex = (b: number) => b.toString(16).padStart(2, '0')
  if (codec === 'avc') return `avc1.${hex(d[1])}${hex(d[2])}${hex(d[3])}`
  const compatible = new DataView(d.buffer, d.byteOffset, d.byteLength).getUint32(2)
  const reversed = Array.from({ length: 32 }, (_, i) => (compatible >>> i) & 1).reduce((r, bit) => ((r << 1) | bit) >>> 0, 0)
  const constraints = Array.from(d.subarray(6, 12))
  while (constraints.length && !constraints.at(-1)) constraints.pop()
  const tail = constraints.length ? `.${constraints.map((x) => x.toString(16).toUpperCase()).join('.')}` : ''
  return `hvc1.${['', 'A', 'B', 'C'][d[1] >> 6]}${d[1] & 0x1f}.${reversed.toString(16).toUpperCase()}.${d[1] & 0x20 ? 'H' : 'L'}${d[12]}${tail}`
}

/** The AAC track, exactly as long as `n` frames, in parts of CHUNK_SECONDS: from `cache` when it has every part,
 *  else rendered and encoded now, each part cached once complete. feed(t) sends the packets before output second t
 *  to `into`. One key covers the whole track: the mix is a function of its plan, so any change encodes it all again
 *  (it runs about 90 times real time). `read` false only checks the cache. */
async function soundtrack(p: Prepared, bundle: string, n: number, { fps, audio: bitrate }: Plan, cache: ChunkCache | undefined, read: boolean, into?: EncodedAudioPacketSource) {
  const samples = Math.round((n / fps) * SAMPLE_RATE) // audio exactly as long as the video
  const parts = chunkRanges(n, fps).length
  const base = await hashText(JSON.stringify({ plan: planOf(p.input.project, p.input.events, bundle), samples, bitrate }))
  const keys = Array.from({ length: parts }, (_, k) => `aac:${base}:${k}`)
  const have = cache ? await watch(cache.has(keys), 'render cache').catch(() => []) : []
  const part = (t: number) => Math.min(parts - 1, Math.max(0, Math.floor(t / CHUNK_SECONDS)))
  let config: AudioDecoderConfig | undefined // sent with the first packet
  let sent = false
  const queue: EncodedPacket[] = []
  const send = async (t: number) => {
    for (; queue.length && queue[0].timestamp < t; sent = true) await watch(into!.add(queue.shift()!, sent ? undefined : { decoderConfig: config! }), 'muxer')
  }
  if (have.length && have.every(Boolean)) {
    let k = 0
    return {
      async feed(t: number) {
        if (!read) return
        for (; k < parts && k * CHUNK_SECONDS < t; k++) {
          const bytes = await watch(cache!.get(keys[k]), 'render cache').catch(() => null)
          const c = bytes && unpackChunk(bytes, 0)
          if (!c) throw new Stale()
          config ??= c.config as AudioDecoderConfig
          queue.push(...c.packets)
        }
        await send(k < parts ? t : Infinity)
      },
    }
  }
  // Encoded here. Packets come out in order, so once one lands in a part, every part before it is complete.
  const held: EncodedPacket[][] = Array.from({ length: parts }, () => [])
  let latest = 0 // the part of the last packet out
  let written = 0 // parts cached so far
  const out = new Output({ format: new Mp4OutputFormat({ fastStart: 'fragmented' }), target: new NullTarget() })
  // Starting at -priming makes the file's muxer write an edit list that skips the encoder's priming.
  const source = new AudioBufferSource(
    {
      codec: 'aac',
      quality: new Quality({ bitrate }),
      onEncodedPacket: (pk, meta) => {
        config ??= meta?.decoderConfig
        if (into) queue.push(pk)
        if (cache) held[(latest = part(pk.timestamp))].push(pk)
      },
    },
    { startTimestamp: -AAC_PRIMING / SAMPLE_RATE },
  )
  out.addAudioTrack(source)
  await out.start()
  let a = 0
  return {
    async feed(t: number) {
      while (a < samples && a < t * SAMPLE_RATE) {
        const b = Math.min(samples, a + SAMPLE_RATE)
        const buf = await watch(renderAudio(p, bundle, a / SAMPLE_RATE, b / SAMPLE_RATE), 'audio engine')
        await watch(source.add(exactly(buf, b - a)), 'audio encoder')
        a = b
        if (a === samples) await watch(out.finalize(), 'audio encoder') // the encoder's last packets
      }
      const ended = a === samples
      for (const upto = ended ? parts : latest; written < upto; written++) {
        if (cache && config) await watch(cache.put(keys[written], packChunk({ config, packets: held[written] }, 0)), 'render cache').catch((e) => console.warn('[export] audio not cached:', e))
        held[written] = []
      }
      if (into) await send(ended ? Infinity : t)
    },
  }
}

/** A chunk from the audio engine trimmed or padded to exactly `length` frames of 48 kHz stereo. */
function exactly(buf: AudioBuffer, length: number): AudioBuffer {
  if (buf.sampleRate !== SAMPLE_RATE) throw new Error(`The audio engine returned ${buf.sampleRate} Hz audio, expected ${SAMPLE_RATE} Hz.`)
  if (buf.length === length && buf.numberOfChannels === 2) return buf
  const out = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: SAMPLE_RATE })
  for (let c = 0; c < 2; c++) out.copyToChannel(buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)).subarray(0, length), c)
  return out
}

async function gif(job: JobSpec, input: Input, media: Media, io: ExportIO): Promise<number> {
  const o = job.options
  const base = outputSize(input.project, o.size)
  const limit = o.maxMB * 1e6
  let k = 1
  let shape: number[] | undefined
  const next = passes(io)
  if (limit) {
    // A size limit starts with a probe: the whole GIF at 240p (quick, nothing written) tells how many bytes
    // this video makes and where they fall. Screen recordings come in bursts (a scroll, a page change), so
    // no stretch of a pass predicts the rest; the probe's byte curve does.
    const s = Math.min(1, 240 / Math.min(base.width, base.height))
    const bar = next()
    const probe = await gifPass(job, input, media, { write: async () => {}, progress: (p) => bar.progress(p / 4, 'Measuring') }, even(base.width * s), even(base.height * s), 0, 'Measuring')
    if (!('curve' in probe)) throw new Error('The GIF size probe failed.')
    shape = probe.curve.map((b) => b / probe.size)
    k = Math.min(1, s * gifRefit(limit, probe.size))
  }
  for (let pass = 1; ; pass++) {
    const res = await gifPass(job, input, media, next(), even(base.width * k), even(base.height * k), limit, pass === 1 ? 'Rendering' : `Fitting under ${o.maxMB} MB`, shape)
    if ('size' in res) return res.size
    k *= gifRefit(limit, res.projected)
    if (Math.min(base.width, base.height) * k < 120) throw new Error(`This GIF cannot fit under ${o.maxMB} MB. Shorten it, lower the frame rate, or allow a larger size.`)
  }
}

/** One GIF encode at a fixed size: the size and the bytes written after each frame. Stops early once over
 *  `limit` with the projected full size, from `shape` (a probe's bytes after each frame / its total) when given. */
async function gifPass(job: JobSpec, input: Input, media: Media, io: ExportIO, width: number, height: number, limit: number, phase: string, shape?: number[]): Promise<{ size: number; curve: number[] } | { projected: number }> {
  const o = job.options
  const { p, r } = await stage(job, input, width, height, new OffscreenCanvas(width, height))
  const worker = new Worker(new URL('./gif.worker.ts', import.meta.url), { type: 'module' })
  const replies: Array<{ resolve: (b: Uint8Array) => void; reject: (e: Error) => void }> = []
  worker.onmessage = (e) => {
    const q = replies.shift()!
    if (e.data.error) q.reject(new Error(`GIF encoding failed: ${e.data.error}`))
    else q.resolve(e.data.bytes)
  }
  worker.onerror = (e) => {
    e.preventDefault()
    for (const q of replies.splice(0)) q.reject(new Error(`GIF encoder crashed: ${e.message}`))
  }
  const send = (msg: unknown, transfer: Transferable[] = []) =>
    new Promise<Uint8Array>((resolve, reject) => {
      replies.push({ resolve, reject })
      worker.postMessage(msg, transfer)
    })
  const readback = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })!
  let size = 0
  let written = 0
  const curve: number[] = []
  const n = frameCount(p.map.duration, o.fps)
  const put = async (bytes: Uint8Array) => {
    if (bytes.length) await io.write(size, bytes)
    size += bytes.length
  }
  try {
    await put(await send({ start: { width, height, fps: o.fps, loop: o.loop } }))
    const inflight: Promise<Uint8Array>[] = []
    for (let i = 0; i < n; i++) {
      prefetchCut(p, media, i / o.fps)
      await watch(renderFrame(r, p, media, i / o.fps), 'renderer')
      readback.drawImage(r.canvas, 0, 0)
      const { data } = readback.getImageData(0, 0, width, height)
      inflight.push(send({ frame: data.buffer }, [data.buffer]))
      // Two frames in flight: the worker encodes one while the next renders.
      while (inflight.length > 1) {
        await put(await watch(inflight.shift()!, 'GIF encoder'))
        curve.push(size)
        io.progress((0.99 * ++written) / n, phase)
      }
      // Over the limit: stop and refit now.
      if (limit && written && size > limit) return { projected: shape ? size / shape[written - 1] : (size * n) / written }
    }
    inflight.push(send({ finish: true }))
    for (const b of inflight) await put(await watch(b, 'GIF encoder'))
    while (curve.length < n) curve.push(size)
    io.progress(0.99, 'Finalizing')
    return limit && size > limit ? { projected: size } : { size, curve }
  } finally {
    worker.terminate()
    r.destroy()
  }
}
