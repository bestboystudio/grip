// Owner: audio/media. Frame-accurate decoding of source videos (mediabunny + WebCodecs, hardware
// decode). Frames stay on the GPU as VideoFrame handles; JS never touches pixel bytes.
// Sequential access (playback, export) is fast: one decoder keeps running ahead (mediabunny queues
// decoded frames) and frameAt walks forward through it. Random access (scrubbing, cuts) restarts the
// decoder at the keyframe before t; stepping backward keeps the frames decoded on the way, so a
// backward scrub decodes from the keyframe once per several frames, not at every frame. A second
// decoder starts early where playback jumps next (the clip after a cut, see prefetch), so playing
// across a cut never waits for a keyframe decode. Either way the answer is exact: the frame whose
// timestamp <= t < the next frame's, which is what variable frame rate (ScreenCaptureKit) needs.

import { ALL_FORMATS, EncodedPacketSink, Input, UrlSource, VideoSampleSink, type VideoSample } from 'mediabunny'
import { STILL_FILE, type Shape } from '../../shared/project.ts'
import { paintShapes } from '../overlays/annotate.ts'

export interface FrameSource {
  readonly width: number
  readonly height: number
  readonly duration: number
  /** The frame on screen at source time t (seconds). Caller closes it. Null past the end. */
  frameAt(t: number): Promise<VideoFrame | null>
  /** Start decoding at source time t in the background (where the next clip starts after a cut),
   *  without disturbing the decoder that shows source time `now`. */
  prefetch(t: number, now: number): void
  /** A still's image with `shapes` painted on (Project.shapes), `k` px per point. Caller closes it. */
  marked?(shapes: Shape[], k: number): Promise<VideoFrame | null>
  close(): void
}

/** URL for a local file, served by the main process `media:` protocol with Range support. */
export function fileUrl(absPath: string): string {
  return 'media://local/' + encodeURIComponent(absPath)
}

/** A mediabunny source for a media: URL, its read cache sized for reading in sequence (two readers,
 *  each fetching up to 8 MiB ahead). With the default, 64 MiB per file, every open video and audio
 *  file kept what it had read until the cache filled: a long export grew by every minute exported. */
export const urlSource = (url: string) => new UrlSource(url, { maxCacheSize: 16 * 2 ** 20 })

/** `what: <cause>`, or, when the media protocol answered 404, that the file is gone: its project was
 *  moved or deleted while open, and a raw URL would tell the user nothing. */
export function readError(what: string, name: string, e: unknown): Error {
  const msg = e instanceof Error ? e.message : String(e)
  return new Error(/\b404\b/.test(msg) ? `${name} is missing. Its project may have been moved or deleted.` : `${what}: ${msg}`)
}

/** Short name of a media: URL for messages, e.g. "sources/mic.m4a". */
export const fileLabel = (url: string) => decodeURIComponent(url.replace(/^media:\/\/local\//, '')).split('/').slice(-2).join('/')

export async function openVideo(url: string): Promise<FrameSource> {
  const name = fileLabel(url)
  if (STILL_FILE.test(name)) return openStill(url, name)
  const input = new Input({ source: urlSource(url), formats: ALL_FORMATS })
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track) throw new Error(`${name} has no video track`)
    const codec = await track.getCodec()
    if (!(await track.canDecode())) throw new Error(`${name} uses ${codec ? codec + ' video' : 'an unknown video format'}, which this Mac cannot decode`)
    const [width, height, first, duration, rotation, flip, color] = await Promise.all([
      track.getDisplayWidth(), // as shown: a portrait phone video stores landscape frames plus a rotation
      track.getDisplayHeight(),
      track.getFirstTimestamp(),
      track.computeDuration(), // end of the last frame; container metadata can disagree on VFR files
      track.getRotation(),
      track.getFlip(),
      track.getColorSpace(),
    ])
    const file = new VideoFile(name, input, new VideoSampleSink(track), new EncodedPacketSink(track), width, height, first, duration)
    file.turned = rotation !== 0 || flip
    file.srgb = color.transfer === SRGB
    return file
  } catch (e) {
    input.dispose()
    throw e instanceof Error && e.message.startsWith(name) ? e : readError(`Could not open ${name}`, name, e)
  }
}

/** A still's image (a screenshot) as a source with the same frame at every time, decoded once and color
 *  managed into sRGB the way a page shows the image; `marked` paints its shapes on at its own pixels,
 *  as the picker paints them into the PNG it copies.
 *  ponytail: sRGB, as the compositor draws video; Display P3 colors past sRGB clip. Upgrade: a display-p3
 *  canvas and PNG for stills. */
async function openStill(url: string, name: string): Promise<FrameSource> {
  let bitmap: ImageBitmap
  let frame: VideoFrame
  try {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`${r.status}`)
    bitmap = await createImageBitmap(await r.blob())
    frame = new VideoFrame(bitmap, { timestamp: 0 })
  } catch (e) {
    throw readError(`Could not open ${name}`, name, e)
  }
  let closed = false
  let painted: { shapes: Shape[]; k: number; frame: VideoFrame } | null = null // the last shapes asked for
  return {
    width: frame.displayWidth,
    height: frame.displayHeight,
    duration: Infinity,
    frameAt: async () => (closed ? null : frame.clone()),
    // Painted again only when the shapes change (a new array: the project is copied for each preparation).
    async marked(shapes, k) {
      if (closed) return null
      if (painted?.shapes !== shapes || painted.k !== k) {
        const c = new OffscreenCanvas(bitmap.width, bitmap.height)
        const ctx = c.getContext('2d')!
        ctx.drawImage(bitmap, 0, 0)
        paintShapes(ctx, shapes, bitmap, k)
        painted?.frame.close()
        painted = { shapes, k, frame: new VideoFrame(c, { timestamp: 0 }) }
      }
      return painted.frame.clone()
    },
    prefetch() {},
    close() {
      closed = true
      frame.close()
      bitmap.close()
      painted?.frame.close()
    },
  }
}

const EPS = 1e-6
const SRGB = 'iec61966-2-1'
const REACH = 1 // seconds: decoding forward this far is never slower than a seek
const BEHIND = 30 // frames kept for scrubbing backward, at most...
const BEHIND_BYTES = 128e6 // ...and at most this much decoded video (9 frames of 4K)

/** One decoder walking forward through the file, with the decoded frames around where it is. */
interface Lane {
  frames: VideoSample[] // consecutive decoded frames in presentation order; [behind] is the last one shown
  behind: number // frames kept before the one shown: while stepping backward (see restart), else none
  it: AsyncGenerator<VideoSample, void, unknown> | null
  ended: boolean // the decoder delivered the last frame
  target: number // the time it was last asked for (NaN: none)
  work: Promise<unknown> // its jobs, one at a time
  used: number // when it last served a frame
}
const lane = (): Lane => ({ frames: [], behind: 0, it: null, ended: false, target: NaN, work: Promise.resolve(), used: 0 })

class VideoFile implements FrameSource {
  readonly width: number
  readonly height: number
  readonly duration: number
  private name: string
  private input: Input
  private sink: VideoSampleSink
  private packets: EncodedPacketSink
  private first: number
  // Two decoders: one follows playback while the other decodes ahead where the next clip starts.
  private lanes = [lane(), lane()]
  private active: Lane | null = null // the lane serving frameAt
  private uses = 0
  private last = -Infinity // the previous request
  private queue: Promise<unknown> = Promise.resolve()
  private closed = false
  turned = false // frames need their rotation or flip applied to show upright
  srgb = false // the file says its pixels are sRGB, as recordings do

  constructor(name: string, input: Input, sink: VideoSampleSink, packets: EncodedPacketSink, width: number, height: number, first: number, duration: number) {
    this.name = name
    this.input = input
    this.sink = sink
    this.packets = packets
    this.width = width
    this.height = height
    this.first = first
    this.duration = duration
  }

  frameAt(t: number): Promise<VideoFrame | null> {
    // One request at a time: callers wanting only the latest request skip stale ones.
    const run = this.queue.then(() => this.locate(t))
    this.queue = run.catch(() => {})
    return run
  }

  /** Start decoding at source time t on the decoder not showing `now`, so a jump there shows at once. */
  prefetch(t: number, now: number) {
    if (this.closed || !(t <= this.duration + EPS)) return
    t = Math.max(t, this.first)
    if (this.lanes.some((l) => this.near(l, t))) return
    const l = this.lanes.find((l) => !this.near(l, now)) ?? this.spare()
    if (l === this.active) this.active = null // it leaves the playhead for where playback goes next
    l.target = t
    l.work = l.work.then(() => this.show(l, t, 0)).then((f) => f?.close(), () => {})
  }

  private locate(t: number): Promise<VideoFrame | null> {
    if (this.closed || !(t <= this.duration + EPS)) return Promise.resolve(null)
    t = Math.max(t, this.first)
    const behind = t < this.last ? Math.min(BEHIND, Math.floor(BEHIND_BYTES / (1.5 * this.width * this.height))) : 0
    this.last = t
    const l = this.lanes.find((l) => this.near(l, t)) ?? this.spare()
    const old = this.active
    if (old && old !== l) {
      // Playback moved on from the other lane (a cut, a jump): free its decoder and frames.
      old.target = NaN
      old.work = old.work.then(() => this.reset(old))
    }
    this.active = l
    l.used = ++this.uses
    l.target = t
    const run = l.work.then(() => this.show(l, t, behind))
    l.work = run.catch(() => {})
    return run
  }

  /** Can lane l show t without seeking: t is in its decoded window, or a short walk past where it is going? */
  private near(l: Lane, t: number) {
    const f = l.frames
    return (f.length > 0 && t >= f[0].timestamp - EPS && t <= f[f.length - 1].timestamp + EPS) || (t >= l.target - EPS && t - l.target < REACH)
  }

  /** The lane used longest ago: the one to restart or decode ahead with. */
  private spare() {
    return this.lanes[0].used <= this.lanes[1].used ? this.lanes[0] : this.lanes[1]
  }

  private async show(l: Lane, t: number, behind: number): Promise<VideoFrame | null> {
    if (this.closed) return null
    l.behind = behind
    let i = this.find(l, t)
    if (i < 0) {
      try {
        if (!(await this.reachable(l, t))) await this.restart(l, t)
        while (!l.ended && l.frames[l.frames.length - 1].timestamp <= t + EPS) await this.pull(l, t)
      } catch (e) {
        await this.reset(l)
        throw readError(`Could not decode ${this.name} at ${t.toFixed(3)} s`, this.name, e)
      }
      i = this.find(l, t)
      if (i < 0) return null
    }
    return this.turned ? upright(l.frames[i]) : l.frames[i].toVideoFrame()
  }

  /** Index of the frame shown at t, if the window proves it (the next frame is known, or none follows). */
  private find(l: Lane, t: number): number {
    const f = l.frames
    if (!f.length || f[0].timestamp > t + EPS) return -1
    let i = 0
    while (i + 1 < f.length && f[i + 1].timestamp <= t + EPS) i++
    return i + 1 < f.length || l.ended ? i : -1
  }

  /** Is walking forward from the current window cheaper than seeking to the keyframe before t? */
  private async reachable(l: Lane, t: number) {
    const last = l.frames[l.frames.length - 1]
    if (!l.it || !last || t < l.frames[0].timestamp) return false
    if (t - last.timestamp < REACH) return true
    const key = await this.packets.getKeyPacket(t, { metadataOnly: true })
    return !key || key.timestamp <= last.timestamp
  }

  private async restart(l: Lane, t: number) {
    await this.reset(l)
    // Stepping backward (scrubbing back): decode from the keyframe instead, which costs the same, and
    // keep the frames before t (see pull), so the next steps back show without decoding.
    const key = l.behind ? await this.packets.getKeyPacket(t, { metadataOnly: true }) : null
    l.it = this.sink.samples(key?.timestamp ?? t) // starts with the frame shown at that time
    await this.pull(l, t)
  }

  private async pull(l: Lane, t: number) {
    const r = await l.it!.next()
    if (r.done) {
      l.ended = true
      return
    }
    l.frames.push(await this.labeled(r.value))
    // Keep the frame shown at t, `behind` frames before it, and what follows; close everything older.
    while (l.frames.length > 2 + l.behind && l.frames[1 + l.behind].timestamp <= t + EPS) l.frames.shift()!.close()
  }

  /** `s`, or the same frame decoded again when the decoder labeled it sRGB and the file does not say so. Around a cut,
   *  while a second decoder starts, some BT.709 frames come out so: none in one export, one in 200 in another. The GPU
   *  converts a frame by its label, so those showed other colors than their neighbors, and an export differed from the
   *  next. Frames of a file that says sRGB always come out right.
   *  A file whose frames say it every time (its stream and its container disagree) is taken at its word.
   *  When a new decode fails, the frame at hand stays: one frame a shade off beats a failed export. */
  private async labeled(s: VideoSample): Promise<VideoSample> {
    for (let i = 0; i < 3 && !this.srgb && s.colorSpace.transfer === SRGB; i++) {
      const again = await this.sink.getSample(s.timestamp).catch(() => null)
      if (!again) return s
      s.close()
      s = again
    }
    this.srgb ||= s.colorSpace.transfer === SRGB
    return s
  }

  private async reset(l: Lane) {
    for (const f of l.frames) f.close()
    l.frames = []
    l.ended = false
    const it = l.it
    l.it = null
    await it?.return()
  }

  close() {
    this.closed = true
    const done = this.lanes.map((l) => (l.work = l.work.then(() => this.reset(l))))
    this.queue = Promise.all([this.queue, ...done]).finally(() => this.input.dispose())
  }
}

/** The sample as shown, its rotation and flip applied, so every consumer sees upright frames of the
 *  size the project stores. ponytail: one 2D canvas pass per frame, only for rotated files (phone
 *  videos); rotate in the renderer's sampling if that ever shows in profiles. */
function upright(s: VideoSample): VideoFrame {
  const c = new OffscreenCanvas(s.displayWidth, s.displayHeight)
  s.draw(c.getContext('2d')!, 0, 0)
  return new VideoFrame(c, { timestamp: Math.round(s.timestamp * 1e6), duration: Math.round(s.duration * 1e6) })
}
