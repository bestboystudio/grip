<!-- Automated decode, mix, and preview checks, run by src/engine/media/media.test.ts in a hidden window:
     #/dev?lab=PlayerChecks&dir=<generated media dir>&fixture=<optional .grip bundle>&slow=<1 on a CI VM>.
     Results land in window.__checks as [{ name, ok, detail }]. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { createProject, type Project } from '../../../shared/project.ts'
  import { outputSize, prepare, sceneAt } from '../../../engine/scene.ts'
  import { fileUrl, openVideo } from '../../../engine/media/index.ts'
  import { mix, peaks, planOf, renderAudio } from '../../../engine/audio/index.ts'
  import { parseEvents } from '../../../shared/events.ts'
  import { splitAt, timeMap } from '../../../shared/timemap.ts'
  import { doc, edit } from '../../../lib/doc.svelte.ts'
  import { attach, pathsOffThread, player } from '../../../lib/player.svelte.ts'
  import { stressProject } from '../../editor/timeline/stress.ts'
  import { exportProject, fitEncoder } from '../../../engine/export/index.ts'
  import { encoders } from '../../../lib/encode.ts'
  import { invoke } from '../../../lib/ipc.ts'
  import { memoryCache } from '../../../engine/export/chunks.ts'
  import { defaultOptions } from '../../../engine/export/options.ts'
  import { ALL_FORMATS, BufferSource, EncodedPacketSink, Input, VideoSampleSink } from 'mediabunny'
  import { Renderer } from '../../../engine/gpu/renderer.ts'

  let { params }: { params: URLSearchParams } = $props()
  type Check = { name: string; ok: boolean; detail: string }
  let checks = $state<Check[]>([])
  let done = $state(false)

  const dir = $derived(params.get('dir') ?? '')
  const fixture = $derived(params.get('fixture') ?? '')
  // CI's virtual Macs run this ~7x slower than real hardware; the 50 ms budget holds on a real Mac.
  const budget = $derived(params.has('slow') ? 150 : 50)

  async function check(name: string, fn: () => Promise<string | void>) {
    try {
      checks.push({ name, ok: true, detail: (await fn()) ?? '' })
    } catch (e) {
      checks.push({ name, ok: false, detail: e instanceof Error ? e.message : String(e) })
    }
    ;(window as any).__finished = checks.length // the test's deadline is for the next check
  }
  const assert = (cond: unknown, msg: string) => {
    if (!cond) throw new Error(msg)
  }

  /** Red channel at the frame center: the generated clips encode their frame index as gray level. */
  /** The frame's middle pixel as [r, g, b]. */
  function pixel(f: VideoFrame) {
    const c = new OffscreenCanvas(8, 8)
    const g = c.getContext('2d')!
    g.drawImage(f, 0, 0, 8, 8)
    return [...g.getImageData(4, 4, 1, 1).data.subarray(0, 3)]
  }
  const gray = (f: VideoFrame) => pixel(f)[0]

  /** frameAt must return frame i for every t in [ts[i], ts[i+1]), in any access order. */
  async function frames(file: string, ts: number[], lum: (i: number) => number) {
    const src = await openVideo(fileUrl(`${dir}/${file}`))
    const expect = (t: number) => {
      let i = 0
      while (i + 1 < ts.length && ts[i + 1] <= t + 1e-9) i++
      return i
    }
    const probes: number[] = []
    ts.forEach((t, i) => probes.push(t, (t + (ts[i + 1] ?? src.duration)) / 2, (ts[i + 1] ?? src.duration) - 0.0005))
    const orders = [probes, [...probes].reverse(), probes.map((_, k) => probes[(k * 7) % probes.length])]
    let n = 0
    for (const order of orders) {
      for (const t of order) {
        const f = await src.frameAt(t)
        assert(f, `null at ${t}`)
        const i = expect(t)
        const got = Math.round(f!.timestamp / 1e3) / 1e3
        const g = gray(f!)
        f!.close()
        assert(Math.abs(got - ts[i]) < 1e-3, `t=${t.toFixed(4)}: frame ${got}, want ${ts[i]}`)
        assert(Math.abs(g - lum(i)) <= 4, `t=${t.toFixed(4)}: gray ${g}, want ${lum(i)} (frame ${i})`)
        n++
      }
    }
    const past = await src.frameAt(src.duration + 0.01)
    assert(past === null, 'a frame past the end')
    src.close()
    return `${n} lookups exact, null past ${src.duration.toFixed(3)} s`
  }

  /** Decoders started while `fn` runs, which can ask how many so far. Each decodes from a keyframe, so this counts the
   *  work, however busy the Mac is. */
  async function starts(fn: (soFar: () => number) => Promise<unknown>) {
    const configure = VideoDecoder.prototype.configure
    let n = 0
    VideoDecoder.prototype.configure = function (config) {
      n++
      configure.call(this, config)
    }
    try {
      await fn(() => n)
    } finally {
      VideoDecoder.prototype.configure = configure
    }
    return n
  }

  /** Energy centroid (seconds) of the click in [a, b): its center, robust to codec smearing. */
  function peakAt(buf: AudioBuffer, a: number, b: number) {
    const x = buf.getChannelData(0)
    let e = 0
    let m = 0
    for (let i = Math.round(a * buf.sampleRate); i < Math.min(x.length, b * buf.sampleRate); i++) {
      e += x[i] * x[i]
      m += i * x[i] * x[i]
    }
    return m / e / buf.sampleRate
  }
  const prepared = (p: Project) => prepare({ project: p, events: [], transcript: null, width: 640, height: 400 })
  const audioOnly = (file: string, duration: number) => {
    const p = createProject('t', { duration, mic: { file, channels: 1, sampleRate: 48000 } })
    p.audio.mic.enhance = false
    return p
  }

  onMount(async () => {
    // VFR H.264 with B-frames: t_i = 0.04 i + 0.002 i^2, gray 16 + 8 i (see media.test.ts).
    const vfr = Array.from({ length: 24 }, (_, i) => Math.trunc((0.04 * i + 0.002 * i * i) / 0.001) / 1000) // as ffmpeg's setpts rounds
    await check('frameAt is exact on variable frame rate H.264 with B-frames', () => frames('vfr.mp4', vfr, (i) => Math.round(1.164 * 8 * i)))
    const cfr = Array.from({ length: 60 }, (_, i) => i / 30)
    await check('frameAt is exact on HEVC', () => frames('hevc.mp4', cfr, (i) => Math.round(1.164 * 3 * i)))
    // An export keeps the recorded pixels and tags them BT.709 in the colr box as in the stream: sites
    // that read an sRGB box convert the file to BT.709 and sink every shadow toward black.
    await check('an export keeps the recorded colors, tagged BT.709', async () => {
      const got: string[] = []
      // Gray tells the transfer, red the matrix: a stream converted with the BT.601 matrix but tagged BT.709 plays red as (255, 25, 0).
      for (const [file, want] of [['gray-bt709.mp4', [128, 128, 128]], ['gray-iec61966-2-1.mp4', [128, 128, 128]], ['red-bt709.mp4', [255, 0, 0]]] as const) {
        const project = createProject('t', { duration: 1, screen: { file, width: 128, height: 128, fps: 30, scale: 1 } })
        const bytes = new Uint8Array(4 << 20)
        let end = 0
        const io = { write: async (at: number, d: Uint8Array) => (bytes.set(d, at), void (end = Math.max(end, at + d.length))), progress: () => {} }
        const options = { ...defaultOptions(), size: 720 }
        await exportProject({ id: file, name: 't', bundle: dir, options, dest: 'file', path: '', state: 'running', progress: 0, phase: 'Starting', project }, io, undefined, encoders)
        const track = (await new Input({ source: new BufferSource(bytes.subarray(0, end)), formats: ALL_FORMATS }).getPrimaryVideoTrack())!
        const sample = (await new VideoSampleSink(track).getSample(0.5))!
        const f = sample.toVideoFrame()
        const rgb = pixel(f)
        f.close()
        sample.close()
        const tag = (await track.getColorSpace()).transfer
        assert(rgb.every((v, i) => Math.abs(v - want[i]) <= 3) && tag === 'bt709', `${file}: ${rgb} tagged ${tag}, want ${want} tagged bt709`)
        got.push(`${file} -> ${rgb}`)
      }
      return got.join(', ')
    })
    // Around a cut the decoder labels a BT.709 frame sRGB now and then, and the GPU converts it as that: the export below
    // then differed from itself. Here it lies on purpose, about the frame at 0.5 s.
    await check('a frame the decoder labels sRGB, in a file that is not, is decoded again', async () => {
      const real = Object.getOwnPropertyDescriptor(VideoFrame.prototype, 'colorSpace')!
      const configure = VideoDecoder.prototype.configure
      const run = async (lies: (at: number, decode: number) => boolean, decoders = Infinity) => {
        let decodes = 0
        VideoDecoder.prototype.configure = function (config) {
          if (--decoders < 0) throw new Error('no decoder left')
          configure.call(this, config)
        }
        Object.defineProperty(VideoFrame.prototype, 'colorSpace', {
          ...real,
          get(this: VideoFrame) {
            const c: VideoColorSpace = real.get!.call(this)
            const at = this.timestamp / 1e6
            return lies(at, at === 0.5 ? ++decodes : 0) ? { ...c.toJSON(), transfer: 'iec61966-2-1' } : c
          },
        })
        const src = await openVideo(fileUrl(`${dir}/gray-bt709.mp4`))
        try {
          return await starts(async () => {
            for (let i = 0; i < 30; i++) {
              const f = (await src.frameAt(i / 30 + 0.001))!
              assert(Math.round((f.timestamp / 1e6) * 30) === i, `frame at ${f.timestamp / 1e6} s, want ${i / 30}`)
              f.close()
            }
          })
        } finally {
          Object.defineProperty(VideoFrame.prototype, 'colorSpace', real)
          VideoDecoder.prototype.configure = configure
          src.close()
        }
      }
      const honest = await run(() => false)
      const once = await run((at, decode) => at === 0.5 && decode === 1)
      const always = await run(() => true) // a stream that is sRGB in a container that says otherwise: not once per frame
      assert(honest === 1 && once === 2 && always === 4, `${honest}, ${once} and ${always} decoder starts for no lie, one, and only lies; want 1, 2 and 4`)
      const failed = await run((at, decode) => at === 0.5 && decode === 1, 1) // the second decoder fails: every frame still comes
      assert(failed === 2, `${failed} decoder starts when the second one fails, want 2`)
      return `${honest}, ${once} and ${always} decoder starts for no lie, one, and only lies; every frame came when the second decoder failed`
    })
    // Export before the click: chunks encoded once join the next export as bytes. A second export encodes nothing,
    // and one with the first 2 s cut encodes no video at all, its chunks the first file's from 2 s on.
    await check('a cached export joins the chunks it has, a cut reuses the chunks after it, and an edit encodes as one pass would', async () => {
      const shared = memoryCache()
      const base = createProject('t', { duration: 6, screen: { file: 'gop.mp4', width: 128, height: 128, fps: 30, scale: 1 }, mic: { file: 'click.m4a', channels: 1, sampleRate: 48000 } })
      base.audio.mic.enhance = false
      // A packet's coded picture: the hardware encoder opens each keyframe with an SEI of its own metadata (NAL type
      // 6), and one byte of it differs between encoder sessions.
      const picture = async (d: Uint8Array) => {
        let i = 0
        while (i + 4 < d.length && (d[i + 4] & 0x1f) === 6) i += 4 + new DataView(d.buffer, d.byteOffset + i).getUint32(0)
        return [...new Uint8Array(await crypto.subtle.digest('SHA-256', d.slice(i)))].map((x) => x.toString(16).padStart(2, '0')).join('') + ':' + d.byteLength
      }
      const run = async (project: Project, cache = shared) => {
        const bytes = new Uint8Array(8 << 20)
        let end = 0
        const io = { write: async (at: number, d: Uint8Array) => (bytes.set(d, at), void (end = Math.max(end, at + d.length))), progress: () => {} }
        const options = { ...defaultOptions(), size: 720, fps: 30, maxMB: 0 }
        const before = { video: [...cache.map.keys()].filter((k) => !k.startsWith('aac:')).length, audio: [...cache.map.keys()].filter((k) => k.startsWith('aac:')).length, puts: cache.puts }
        await exportProject({ id: 'c', name: 't', bundle: dir, options, dest: 'file', path: '', state: 'running', progress: 0, phase: 'Starting', project }, io, cache, encoders)
        const input = new Input({ source: new BufferSource(bytes.slice(0, end)), formats: ALL_FORMATS })
        const packets = async (track: Awaited<ReturnType<typeof input.getPrimaryVideoTrack>>) => {
          const out: Array<{ t: number; key: boolean; data: string }> = []
          for await (const p of new EncodedPacketSink(track!).packets()) out.push({ t: Math.round(p.timestamp * 1e4) / 1e4, key: p.type === 'key', data: await picture(p.data) })
          return out
        }
        const video = await input.getPrimaryVideoTrack()
        const last = (await new VideoSampleSink(video!).getSample(project.clips.reduce((s, c) => s + c.end - c.start, 0) - 0.01))!
        const decoded = !!last
        last?.close()
        return { video: await packets(video), audio: await packets((await input.getPrimaryAudioTrack()) as never), decoded, encoded: { video: [...cache.map.keys()].filter((k) => !k.startsWith('aac:')).length - before.video, audio: [...cache.map.keys()].filter((k) => k.startsWith('aac:')).length - before.audio, puts: cache.puts - before.puts } }
      }
      const first = await run(base)
      assert(first.video.length === 180 && first.decoded, `the first export has ${first.video.length} frames of 180, last decoded ${first.decoded}`)
      assert(first.encoded.video === 3 && first.encoded.audio === 3, `the first export cached ${first.encoded.video} video and ${first.encoded.audio} audio chunks, want 3 and 3`)
      assert(first.video.filter((p) => p.key).map((p) => p.t).join() === '0,2,4', `keyframes at ${first.video.filter((p) => p.key).map((p) => p.t)}, want 0,2,4`)
      const again = await run(base)
      assert(again.encoded.puts === 0, `the second export encoded ${again.encoded.puts} chunks, want none`)
      assert(JSON.stringify(again.video) === JSON.stringify(first.video) && JSON.stringify(again.audio) === JSON.stringify(first.audio), 'the second export differs from the first')
      const cut = await run({ ...base, clips: [{ ...base.clips[0], start: 2 }] })
      assert(cut.encoded.video === 0, `the cut export encoded ${cut.encoded.video} video chunks, want none`)
      const shifted = first.video.slice(60).map((p) => ({ ...p, t: Math.round((p.t - 2) * 1e4) / 1e4 }))
      assert(JSON.stringify(cut.video) === JSON.stringify(shifted) && cut.decoded, 'the cut export is not the first one from 2 s on')
      // The encoder session after the edit starts at 2 s, warmed on the frames before: it encodes what one pass does.
      const edited = { ...base, clips: [{ ...base.clips[0], end: 3 }, { ...base.clips[0], id: 'b', start: 3.5 }] }
      const warm = await run(edited)
      const fresh = await run(edited, memoryCache())
      assert(warm.encoded.video === 2, `the edited export encoded ${warm.encoded.video} video chunks, want 2`)
      assert(JSON.stringify(warm.video.slice(0, 60)) === JSON.stringify(first.video.slice(0, 60)), 'the edited export did not join the first export\'s chunk before the edit')
      // Only the hardware encoder repeats itself: two software sessions on the same frames part within a few frames
      // (a Mac without a hardware encoder has no other). There the pictures cannot match, so their timing and keyframes must,
      // in presentation order: packets come in decode order, which follows where each session puts its B-frames.
      const { width, height } = outputSize(base, 720)
      const { hardware } = await fitEncoder({ ...defaultOptions(), fps: 30 }, width, height, encoders)
      const same = (p: (typeof fresh.video)[number], q?: (typeof fresh.video)[number]) => (hardware ? JSON.stringify(p) === JSON.stringify(q) : p.t === q?.t && p.key === q?.key)
      const shown = (v: typeof fresh.video) => (hardware ? v : v.toSorted((p, q) => p.t - q.t))
      const [one, joined] = [shown(fresh.video), shown(warm.video)]
      const at = one.findIndex((p, i) => !same(p, joined[i]))
      assert(at < 0 && warm.video.length === fresh.video.length && warm.decoded, `the edited export differs from one pass with no cache from frame ${at} of ${fresh.video.length}`)
      return `180 frames; again: ${again.encoded.puts} chunks encoded; cut: ${cut.encoded.video} video, ${cut.encoded.audio} audio parts encoded; edit: as one pass${hardware ? '' : ' in timing (software encoder)'}`
    })
    // A recording shown at twice its density: text drawn at 2x, averaged down to 1x as a screen at 1x draws it,
    // must come out of the compositor near the 2x drawing, well past what bilinear makes of it.
    await check('text recorded at 1x and shown at 2x comes out sharp (UI-text upscaler)', async () => {
      const [w, h] = [480, 270]
      const page = new OffscreenCanvas(w * 2, h * 2).getContext('2d', { willReadFrequently: true })!
      page.fillStyle = '#fff'
      page.fillRect(0, 0, w * 2, h * 2)
      page.scale(2, 2)
      page.fillStyle = '#1d1d1f'
      ;[11, 12, 13, 15, 20].forEach((size, i) => {
        page.font = `${size}px system-ui`
        page.fillText('Export settings: 1440p, 60 fps, HEVC - Share link copied', 12, 30 + i * 46)
        page.font = `${size}px Menlo`
        page.fillText('const view = kx / z // recording px per output px', 12, 50 + i * 46)
      })
      const truth = page.getImageData(0, 0, w * 2, h * 2).data
      const low = new Uint8ClampedArray(w * h * 4)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) {
        const at = (dx: number, dy: number) => truth[((y * 2 + dy) * w * 2 + x * 2 + dx) * 4 + c]
        low[(y * w + x) * 4 + c] = Math.round((at(0, 0) + at(1, 0) + at(0, 1) + at(1, 1)) / 4)
      }
      const project = createProject('t', { duration: 1, screen: { file: 's.mp4', width: w, height: h, fps: 30, scale: 1 } })
      const scene = sceneAt(prepare({ project, events: [], transcript: null, width: w * 2, height: h * 2 }), 0.5)
      const canvas = new OffscreenCanvas(w * 2, h * 2)
      const r = await Renderer.create(canvas, (rel) => rel)
      const screen = new VideoFrame(low, { format: 'RGBA', codedWidth: w, codedHeight: h, timestamp: 0 })
      await r.draw(scene, { screen, camera: null })
      await r.finished()
      screen.close()
      const out = new OffscreenCanvas(w * 2, h * 2).getContext('2d')!
      out.drawImage(canvas.transferToImageBitmap(), 0, 0)
      r.destroy()
      const got = out.getImageData(0, 0, w * 2, h * 2).data
      // Bilinear from the 1x pixels, as the compositor samples without the upscaler.
      const lin = (x: number, y: number) => {
        const sx = Math.min(Math.max((x + 0.5) / 2 - 0.5, 0), w - 1), sy = Math.min(Math.max((y + 0.5) / 2 - 0.5, 0), h - 1)
        const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0
        const px = (xx: number, yy: number) => low[(Math.min(yy, h - 1) * w + Math.min(xx, w - 1)) * 4]
        return (px(x0, y0) * (1 - fx) + px(x0 + 1, y0) * fx) * (1 - fy) + (px(x0, y0 + 1) * (1 - fx) + px(x0 + 1, y0 + 1) * fx) * fy
      }
      let net = 0, bil = 0
      for (let y = 0; y < h * 2; y++) for (let x = 0; x < w * 2; x++) {
        const t = truth[(y * w * 2 + x) * 4]
        net += (got[(y * w * 2 + x) * 4] - t) ** 2
        bil += (lin(x, y) - t) ** 2
      }
      const db = (e: number) => 10 * Math.log10(255 ** 2 / (e / (w * h * 4)))
      assert(db(net) > db(bil) + 4, `${db(net).toFixed(1)} dB against the 2x drawing, bilinear ${db(bil).toFixed(1)} dB`)
      return `${db(net).toFixed(1)} dB against the 2x drawing, bilinear ${db(bil).toFixed(1)} dB`
    })
    await check('a portrait phone video (landscape frames plus a rotation) comes out upright', async () => {
      // 128x64 frames, left half white, displayed turned 90 degrees: 64x128, white at the bottom.
      const src = await openVideo(fileUrl(`${dir}/rotated.mov`))
      const f = (await src.frameAt(0.5))!
      const c = new OffscreenCanvas(f.displayWidth, f.displayHeight)
      const g = c.getContext('2d')!
      g.drawImage(f, 0, 0)
      const at = (y: number) => g.getImageData(f.displayWidth / 2, y, 1, 1).data[0]
      const [w, h, top, bottom] = [f.displayWidth, f.displayHeight, at(16), at(f.displayHeight - 16)]
      f.close()
      src.close()
      assert(src.width === 64 && src.height === 128 && w === 64 && h === 128, `size ${src.width}x${src.height}, frame ${w}x${h}; want 64x128`)
      assert(top < 60 && bottom > 200, `gray ${top} at the top, ${bottom} at the bottom: the frame is not upright`)
      return `${w}x${h}, upright`
    })
    await check('scrubbing backward frame by frame does not decode from the keyframe at every step', async () => {
      const src = await openVideo(fileUrl(`${dir}/hevc.mp4`))
      const walk = (ts: number[]) =>
        starts(async () => {
          for (const t of ts) (await src.frameAt(t))?.close()
        })
      const steps = cfr.map((t) => t + 0.01)
      const fwd = await walk(steps)
      const back = await walk([...steps].reverse())
      src.close()
      // Kept frames: a restart per keyframe, 5 here (frames 0, 1, 16, 31, 46). Without them: one per step.
      assert(fwd === 1 && back <= 5, `${back} decoder starts backward and ${fwd} forward for ${steps.length} frames, want at most 5 and 1`)
      return `${back} decoder starts backward, ${fwd} forward for ${steps.length} frames`
    })
    await check('across a cut, the next clip decoded ahead (prefetch) shows without waiting, exact', async () => {
      // Play 0.2 s, then jump 4 s ahead to 14 frames past a keyframe (1 s keyframe interval, like recordings).
      const jump = async (ahead: boolean) => {
        const src = await openVideo(fileUrl(`${dir}/gop.mp4`))
        for (let t = 0; t < 0.2; t += 1 / 30) (await src.frameAt(t))?.close()
        // Until its decoder started, however long a busy Mac takes; the count below shows a prefetch that starts none.
        if (ahead)
          await starts(async (soFar) => {
            src.prefetch(4.47, 0.2)
            for (const t0 = performance.now(); !soFar() && performance.now() - t0 < 30_000; ) await new Promise((r) => setTimeout(r, 10))
          })
        let at = NaN
        const started = await starts(async () => {
          const f = (await src.frameAt(4.47))!
          at = f.timestamp / 1e6
          f.close()
        })
        src.close()
        assert(Math.abs(at - 134 / 30) < 1e-3, `frame at ${at} for 4.47`)
        return started
      }
      const cold = await jump(false)
      const warm = await jump(true)
      assert(warm === 0 && cold === 1, `the jump started ${warm} decoders after a prefetch and ${cold} without, want 0 and 1`)
      return `the jump started ${warm} decoders after a prefetch, ${cold} without`
    })
    await check('decoding a long file through keeps memory flat (bounded read cache)', async () => {
      // 56 MB of noise: a read cache that keeps what it read grows by the file, as an export of an
      // hour-long recording did. gc() and precise memory info come from media.test.ts's switches.
      const heap = async () => {
        for (let i = 0; i < 3; i++) (globalThis as any).gc(), await new Promise((r) => setTimeout(r, 50)) // buffers are freed after the collection
        return (performance as any).memory.usedJSHeapSize / 2 ** 20
      }
      const src = await openVideo(fileUrl(`${dir}/big.mp4`))
      for (let i = 0; i < 180; i++) (await src.frameAt(i / 30 + 0.001))?.close()
      const open = await heap()
      src.close()
      await new Promise((r) => setTimeout(r, 200))
      const held = open - (await heap()) // what the open file kept after reading it all
      assert(held < 24, `the open file held ${held.toFixed(1)} MB after decoding 56 MB`)
      return `the open file held ${held.toFixed(1)} MB after decoding 56 MB`
    })

    await check('AAC audio stays aligned through encoder priming', async () => {
      const buf = await renderAudio(prepared(audioOnly(`${dir}/click.m4a`, 4)), '/', 0, 4)
      const a = peakAt(buf, 0.5, 1.5)
      const b = peakAt(buf, 2, 3)
      assert(Math.abs(a - 1.001) < 0.0005 && Math.abs(b - 2.501) < 0.0005, `click centers at ${a}, ${b}; want 1.001, 2.501`)
      return `clicks at ${a.toFixed(4)} s and ${b.toFixed(4)} s`
    })
    await check('an imported .mp4 is its own audio source', async () => {
      const buf = await renderAudio(prepared(audioOnly(`${dir}/av.mp4`, 3)), '/', 0, 3)
      const a = peakAt(buf, 0.5, 1.5)
      assert(Math.abs(a - 1.001) < 0.0005, `click center at ${a}, want 1.001`)
      const pk = await peaks(fileUrl(`${dir}/av.mp4`), 0, 3, 300)
      assert(pk.length === 600 && Math.max(...pk) > 0.3, 'peaks of the mp4 audio')
      return `click at ${a.toFixed(4)} s`
    })
    await check('AAC music starts at full level and loops without a dip at the seams', async () => {
      const p = createProject('t', { duration: 6 })
      p.audio.music = { file: `${dir}/tone44.m4a`, volume: 1 } // 2 s of 44.1 kHz sine: loops at 2 s and 4 s
      const x = (await renderAudio(prepared(p), '/', 0, 6)).getChannelData(0)
      const rms = (a: number, b: number) => Math.sqrt(x.subarray(a, b).reduce((s, v) => s + v * v, 0) / (b - a))
      const head = rms(240, 480) / rms(24000, 48000) // after the 5 ms edge fade at the start
      // The 10 ms across each seam against the same 10 ms mid-loop, 1 s (440 whole periods) earlier.
      const seams = [96000, 192000].map((s) => rms(s - 240, s + 240) / rms(s - 48240, s - 47760))
      const dB = (r: number) => `${(20 * Math.log10(r)).toFixed(2)} dB`
      assert(head > 0.9 && seams.every((r) => r > 0.97), `head ${head.toFixed(2)} of the steady level, seams ${seams.map(dB)} against mid-loop`)
      return `head ${head.toFixed(2)}, seams ${seams.map(dB)}`
    })
    await check('renderAudio length is exact; a 2x clip renders half the duration; chunks join exactly', async () => {
      const p = audioOnly(`${dir}/click.m4a`, 4)
      const whole = await renderAudio(prepared(p), '/', 1.2345, 3.21)
      assert(whole.length === Math.round(3.21 * 48000) - Math.round(1.2345 * 48000) && whole.numberOfChannels === 2, `length ${whole.length}`)
      p.clips[0].speed = 2
      const fast = prepared(p)
      assert(fast.map.duration === 2, `2x duration ${fast.map.duration}`)
      const all = await renderAudio(fast, '/', 0, 2)
      assert(all.length === 96000, `2x length ${all.length}`)
      const at = peakAt(all, 0.25, 0.75)
      assert(Math.abs(at - 0.5005) < 0.002, `2x click center at ${at}, want 0.5005`)
      const fast2 = prepared(p)
      const parts = [await renderAudio(fast2, '/', 0, 0.7), await renderAudio(fast2, '/', 0.7, 1.31), await renderAudio(fast2, '/', 1.31, 2)]
      const joined = parts.flatMap((b) => [...b.getChannelData(0)])
      const ref = all.getChannelData(0)
      assert(joined.length === ref.length && joined.every((v, i) => v === ref[i]), 'chunked export differs from one pass')
      return `${whole.length} frames; 2x: ${all.length} frames, click at ${at.toFixed(4)} s; 3 chunks bit-identical`
    })

    if (fixture) {
      // Only the fixture's sources: agents dogfood the fixture in the editor, and its saved edits (a
      // muted clip, cuts) must not change what these checks measure.
      const { sources }: Project = await (await fetch(fileUrl(`${fixture}/project.json`))).json()
      const project = createProject('fixture', sources)
      await check('frameAt picks the right frame on the fixture (30 fps)', async () => {
        const src = await openVideo(fileUrl(`${fixture}/${project.sources.screen!.file}`))
        for (const t of [0, 0.0333, 1 / 30, 5.99, 6, 12.345, 23.95, 23.999, 24]) {
          const f = await src.frameAt(t)
          assert(f, `null at ${t}`)
          const want = Math.min(Math.floor(t * 30 + 1e-6), 719) / 30
          const got = f!.timestamp / 1e6
          f!.close()
          assert(Math.abs(got - want) < 1e-4, `t=${t}: frame at ${got}, want ${want}`)
        }
        assert((await src.frameAt(24.05)) === null, 'a frame past the end')
        // Sequential playback speed (the export path): 4 s of 4K-class frames.
        const t0 = performance.now()
        for (let i = 0; i < 120; i++) (await src.frameAt(8 + i / 30))?.close()
        const ms = (performance.now() - t0) / 120
        // Random access (scrubbing).
        const t1 = performance.now()
        for (const t of [20, 3, 15.5, 1, 22]) (await src.frameAt(t))?.close()
        const seekMs = (performance.now() - t1) / 5
        src.close()
        return `${src.width}x${src.height}, sequential ${ms.toFixed(1)} ms/frame, random ${seekMs.toFixed(0)} ms/seek`
      })
      await check('fixture mix: exact length, under the limiter ceiling, peaks cached in the bundle', async () => {
        const p = prepared(project)
        const t0 = performance.now()
        let n = 0
        let peak = 0
        for (let t = 0; t < 24; t += 4) {
          const b = await renderAudio(p, fixture, t, Math.min(24, t + 4))
          n += b.length
          for (const ch of [b.getChannelData(0), b.getChannelData(1)]) for (const v of ch) peak = Math.max(peak, Math.abs(v))
        }
        const ms = performance.now() - t0
        assert(n === 24 * 48000, `length ${n}`)
        assert(peak > 0.1 && peak <= 0.892, `peak ${peak}`)
        const mic = fileUrl(`${fixture}/${project.sources.mic!.file}`)
        const pk = await peaks(mic, 0, 24, 1000)
        assert(pk.length === 2000, 'peaks shape')
        const zoomed = await peaks(mic, 2, 2.1, 1000) // finer than the cache: decoded on the spot
        assert(zoomed.length === 2000, 'zoomed peaks shape')
        // The analysis is written to the bundle in the background once it is done: give a slow disk 5 s.
        const cache = fileUrl(`${fixture}/cache/sources_mic.m4a.${(await fetch(mic, { method: 'HEAD' })).headers.get('content-length')}.analysis`)
        let cached = false
        for (let i = 0; i < 50; i++) {
          if ((cached = (await fetch(cache, { method: 'HEAD' })).ok)) break
          await new Promise((r) => setTimeout(r, 100))
        }
        assert(cached, 'analysis cache file in the bundle')
        return `24 s rendered in ${ms.toFixed(0)} ms (${((24000 / ms) | 0)}x realtime), peak ${peak.toFixed(3)}, cache written`
      })
      await check('preview and export mix are bit-identical through 200 cuts and speed changes', async () => {
        const p: Project = structuredClone(project)
        p.style.cursor.clickSound = true
        p.clips = Array.from({ length: 200 }, (_, i) => ({ id: `${i}`, start: i * 0.12, end: i * 0.12 + 0.1, speed: [1, 1.2, 2, 2.5][i % 4], volume: 1 }))
        const events = parseEvents(await (await fetch(fileUrl(`${fixture}/${p.sources.events}`))).text())
        // Preview: what the player sends, 200 ms at a time from the start.
        const plan = planOf(p, events, fixture)
        const total = Math.round(plan.duration * 48000)
        const preview: number[] = []
        for (let s = 0; s < total; s += 9600) preview.push(...(await mix('parity', plan, s, Math.min(9600, total - s)))[0])
        // Export: renderAudio in 1 s chunks.
        const pe = prepare({ project: p, events, transcript: null, width: 640, height: 400 })
        const exported: number[] = []
        for (let t = 0; t < pe.map.duration; t += 1) exported.push(...(await renderAudio(pe, fixture, t, Math.min(pe.map.duration, t + 1))).getChannelData(0))
        assert(preview.length === exported.length, `lengths ${preview.length} vs ${exported.length}`)
        const diff = preview.findIndex((v, i) => v !== exported[i])
        assert(diff < 0, `first difference at sample ${diff}`)
        return `${plan.duration.toFixed(2)} s, ${preview.length} samples identical, ${plan.clicks.length} click sounds`
      })
    }

    await check('editing a 2-hour project never stalls the editor, and the preview prepares the frames export does', async () => {
      // The 2-hour stress project (500 clips, 300 zooms) in the real player; its media do not exist, the
      // preparation after each edit is what counts.
      const s = stressProject()
      Object.assign(doc, { path: dir, events: s.events, transcript: s.transcript, project: s.project })
      const canvas = document.createElement('canvas')
      canvas.style.cssText = 'position: fixed; left: 0; top: 0; width: 640px; height: 360px'
      document.body.append(canvas)
      const detach = attach(canvas)
      // The player prepares from its animation frames: a timeout says whether they ran, and what failed.
      const prepared = async (n: number) => {
        let frames = 0
        let raf = requestAnimationFrame(function tick() {
          frames++
          raf = requestAnimationFrame(tick)
        })
        try {
          for (const t0 = performance.now(); player.prepared <= n; await new Promise((r) => setTimeout(r, 10))) {
            if (performance.now() - t0 > 30_000) throw new Error(`no preparation within 30 s: ${frames} animation frames ran, last player error: ${player.error ?? 'none'}`)
          }
        } finally {
          cancelAnimationFrame(raf)
        }
      }
      try {
        await prepared(0)
        // Three rounds of three edits, each round's edits new (a repeated one would change nothing),
        // scored by the best round: work an edit puts on the main thread shows in every round, while
        // a CI virtual Mac stalling for 400 ms at random lands in one. In processor time (media.test.ts):
        // on a busy Mac a 14 ms task waits for a core and ends after 60.
        const rounds: number[] = []
        for (let r = 0; r < 3; r++) {
          await invoke('lab:trace')
          const edits = [
            (p: Project) => {
              p.zooms[10].level = 3 + r
            },
            (p: Project) => {
              p.clips = splitAt(p.clips, timeMap(p.clips).duration / (3 + r))
            },
            (p: Project) => {
              p.style.padding = 40 + 4 * r
            },
          ]
          for (const fn of edits) {
            const n = player.prepared
            edit(fn)
            await prepared(n)
          }
          rounds.push(await invoke('lab:traced'))
        }
        const worst = Math.min(...rounds)
        const each = rounds.map((ms) => ms.toFixed(0)).join(', ')
        assert(worst < budget, `the main thread worked for ${worst.toFixed(0)} ms in one task after an edit, in every round (${each} ms)`)
        // The worker's paths give the frames export computes inline.
        const input = { project: $state.snapshot(doc.project!) as Project, events: s.events, transcript: s.transcript, width: 640, height: 360 }
        const viaWorker = prepare(input, await pathsOffThread(input))
        const inline = prepare(input)
        const ts = Array.from({ length: 40 }, (_, i) => (i * inline.map.duration) / 40)
        assert(ts.every((t) => JSON.stringify(sceneAt(viaWorker, t)) === JSON.stringify(sceneAt(inline, t))), 'a frame prepared through the worker differs from export')
        return `longest main-thread task across 3 edits ${worst.toFixed(0)} ms in the best of 3 rounds (${each} ms); ${ts.length} frames identical to export's`
      } finally {
        detach()
        canvas.remove()
        doc.project = null
      }
    })

    done = true
    ;(window as any).__checks = $state.snapshot(checks)
  })
</script>

<main>
  <h1>Player checks {done ? '' : '…'}</h1>
  <ul>
    {#each checks as c (c.name)}
      <li class:fail={!c.ok}><b>{c.ok ? 'PASS' : 'FAIL'}</b> {c.name}<br /><small>{c.detail}</small></li>
    {/each}
  </ul>
</main>

<style>
  main {
    padding: 20px 24px;
    background: var(--surface-frame);
    height: 100vh;
    overflow: auto;
    font: 12px var(--mono);
  }
  h1 {
    font: 600 15px var(--font);
  }
  li {
    margin-bottom: 8px;
    list-style: none;
  }
  b {
    color: var(--success);
  }
  .fail b {
    color: var(--error-content);
  }
  small {
    color: var(--fg-secondary);
  }
</style>
