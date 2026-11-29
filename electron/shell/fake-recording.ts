// Dev only: `STUDIO_FAKE_RECORDING=<bundle.grip>` swaps in a stand-in for the native capture engine
// under electron/recording.ts (its `capture` calls) and the camera list (electron/camera.ts), so the
// whole recording flow (picker, countdown, widget, editor) runs without screen, camera, or mic access,
// and never shows a system prompt. Everything above `capture` (the engine's bundles, device checks,
// saving, events, and log) runs as it does for a real take; each take records the stand-in's sources.
// Knobs, for what real hardware does now and then:
//   STUDIO_FAKE_FAIL=<text>        a start fails with that error once the engine said starting, as a real one does
//   STUDIO_FAKE_FAIL_AFTER=<ms>    with it, the start succeeds and the take ends by itself that long after it
//                                  began, with reason error and STUDIO_FAKE_FAIL's text; its sources are saved
//   STUDIO_FAKE_SLOW_START=<ms>    the gap before the engine says starting; a cancel in it finds the engine
//                                  idle, as in the real one, so only the JS engine's own hold can catch it
//   STUDIO_FAKE_HANG=starting      a start stays starting until a cancel aborts it
//   STUDIO_FAKE_HANG=stopping      a stop stays stopping for ever
//   STUDIO_FAKE_RESTART_FAIL=1     a restart says starting, then idle, and rejects, with no cancelled event:
//                                  the JS engine must let go of the bundle by itself
// It follows the contracts of what it replaces; the shell uses nothing else:
//   capture.startRecording(options, onEvent) | stopRecording | cancelRecording | restartRecording |
//     pauseRecording | resumeRecording | recordingState | listCameras | listMicrophones   native/index.d.ts:
//     state events, then finished (with the take's sources) or cancelled, as native/src/capture/mod.rs
//   recording:permissions | requestPermission(kind) | openPermissionSettings(kind)
//   recording:windows -> [{ id, title, app, bundleId, frame: { x, y, w, h } }]   global points
//   recording:micMonitor(micId) -> true | micMonitorStop; broadcasts recording:micLevel({ peak, rms })
//   capture.screenshot(displayId, rect) -> PNG (the stand-in's thumbnail, at the rect's pixel size)
//   capture.windowScreenshot(windowId, frame?) -> PNG (the same, at the window's pixel size)
//   capture.still(displayId, ours) -> { width, height, data: RGBA } (the same, of the whole display)
//   capture.wallpaper(displayId) -> the same, of the bundle's wallpaper.png if it has one: the desktop picture alone
//   recording:draw(phase, x, y, color?, width?): pen strokes land in the take's events.jsonl
//   camera:list -> the cameras capture.listCameras gives
//   voiceover takes (electron/voiceover.ts `takes`): the stand-in's mic, said again for as long as the take ran
import { ipcMain, nativeImage, screen, systemPreferences } from 'electron'
import { constants, existsSync } from 'node:fs'
import { appendFile, cp, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { RecState, RecordingEvent, RecordingSources, StartOptions } from '../../native/index.d.ts'
import type { Project } from '../../src/shared/project.ts'
import { log } from '../log.ts'
import { sendAll } from '../windows.ts'
import { capture } from '../recording.ts'
import { takes } from '../voiceover.ts'

export function registerFakeRecording(bundle: string) {
  const env = process.env
  const knobs = Object.entries(env).filter(([k]) => /^STUDIO_FAKE_(FAIL|FAIL_AFTER|SLOW_START|HANG|RESTART_FAIL)$/.test(k))
  if (knobs.length) log(`[fake recording] ${knobs.map(([k, v]) => `${k}=${v}`).join(' ')}`)
  const handle = (channel: string, fn: (...args: any[]) => unknown) => {
    ipcMain.removeHandler(channel)
    ipcMain.handle(channel, (_e, ...args) => fn(...args))
  }
  const media = (t: 'microphone' | 'camera' | 'screen') => {
    const s = systemPreferences.getMediaAccessStatus(t)
    return s === 'not-determined' ? 'notDetermined' : s === 'granted' ? 'granted' : 'denied'
  }
  const permissions = () => ({
    screen: media('screen'),
    accessibility: systemPreferences.isTrustedAccessibilityClient(false) ? 'granted' : 'notDetermined',
    microphone: media('microphone'),
    camera: media('camera'),
  })

  handle('recording:permissions', permissions)
  handle('recording:requestPermission', (kind: keyof ReturnType<typeof permissions>) => permissions()[kind]) // no prompts in dev
  handle('recording:openPermissionSettings', (kind: string) => console.log('[fake recording] open settings for', kind))
  const windows = () => {
    const { x, y } = screen.getPrimaryDisplay().workArea
    return [
      { id: 11, app: 'Safari', bundleId: 'com.apple.Safari', title: 'Grip - Release Notes', frame: { x: x + 80, y: y + 60, w: 980, h: 680 } },
      { id: 12, app: 'Xcode', bundleId: 'com.apple.dt.Xcode', title: 'Grip — Recorder.swift', frame: { x: x + 520, y: y + 200, w: 860, h: 600 } },
    ]
  }
  handle('recording:windows', windows)
  capture.listMicrophones = async () => [
    { id: 'fake-mic', name: 'MacBook Pro Microphone', isDefault: true, isBuiltIn: true },
    { id: 'fake-usb', name: 'Shure MV7+ USB Microphone', isDefault: false, isBuiltIn: false },
  ]
  capture.listCameras = async () => [
    { id: 'fake-camera', name: 'FaceTime HD Camera', kind: 'built-in', formats: [{ width: 1920, height: 1080, fps: 30 }] },
    { id: 'fake-iphone', name: 'iPhone 17 Pro', kind: 'ios', formats: [{ width: 1206, height: 2622, fps: 60 }] },
  ]
  handle('camera:list', () => capture.listCameras())
  let meter: ReturnType<typeof setInterval> | undefined
  handle('recording:micMonitor', () => {
    clearInterval(meter)
    meter = setInterval(() => {
      const peak = Math.max(0, Math.sin(Date.now() / 260)) * 0.5 * (0.5 + 0.5 * Math.random())
      sendAll('recording:micLevel', { peak, rms: peak * 0.6 })
    }, 33)
    return true
  })
  handle('recording:micMonitorStop', () => clearInterval(meter))
  /** The stand-in bundle's picture `file` at `w` by `h` points of display `id`. A bundle never opened in the
   *  editor has no thumbnail: a gradient of four BGRA pixels stands in. */
  const picture = (file: string, id: number, w: number, h: number) => {
    const scale = screen.getAllDisplays().find((d) => d.id === Number(id))?.scaleFactor ?? 2
    const image = nativeImage.createFromPath(join(bundle, file))
    const shown = image.isEmpty() ? nativeImage.createFromBitmap(Buffer.from([200, 120, 40, 255, 80, 160, 240, 255, 60, 200, 120, 255, 230, 230, 230, 255]), { width: 2, height: 2 }) : image
    return shown.resize({ width: Math.round(w * scale), height: Math.round(h * scale), quality: 'best' })
  }
  capture.screenshot = async (id, r) => picture('thumbnail.png', id, r.w, r.h).toPNG()
  capture.windowScreenshot = async (id, frame) => {
    const w = windows().find((w) => w.id === id)
    if (!w) throw new Error('That window is no longer open.')
    return capture.screenshot(screen.getPrimaryDisplay().id, frame ?? w.frame)
  }
  /** All of display `id` as the bundle's picture `file`, in raw RGBA. */
  const whole = async (id: number, file: string) => {
    const { width, height } = screen.getAllDisplays().find((d) => d.id === Number(id))?.bounds ?? screen.getPrimaryDisplay().bounds
    const image = picture(file, id, width, height)
    const data = image.toBitmap() // BGRA: swap to RGBA
    for (let i = 0; i < data.length; i += 4) [data[i], data[i + 2]] = [data[i + 2], data[i]]
    return { ...image.getSize(), data }
  }
  capture.still = (id) => whole(id, 'thumbnail.png')
  capture.wallpaper = (id) => whole(id, existsSync(join(bundle, 'wallpaper.png')) ? 'wallpaper.png' : 'thumbnail.png')

  // The engine: its states and events as native/src/capture/mod.rs sends them, over the take running now.
  let state: RecState = 'idle'
  let emit: (e: RecordingEvent) => void = () => {}
  let rec: { dir: string; opts: StartOptions; t0: number; ink: string[]; width: number; timer?: NodeJS.Timeout } | null = null
  let opening: Promise<unknown> = Promise.resolve()
  let aborted = false
  let wake = () => {}
  const set = (s: RecState) => {
    state = s
    emit({ type: 'state', state: s })
    return s
  }
  /** `ms` (for ever when Infinity), cut short by a cancel. */
  const part = (ms: number) =>
    new Promise<void>((r) => {
      wake = r
      if (ms < Infinity) setTimeout(r, ms)
    })
  const standIn = async () => (JSON.parse(await readFile(join(bundle, 'project.json'), 'utf8')) as Project).sources
  const roll = (dir: string, opts: StartOptions, width: number) => {
    rec = { dir, opts, t0: Date.now(), ink: [], width }
    const after = Number(env.STUDIO_FAKE_FAIL_AFTER)
    if (after > 0) rec.timer = setTimeout(() => void end('error', env.STUDIO_FAKE_FAIL || 'The stand-in engine failed.'), after)
  }
  /** Finalize the take, on a stop or by itself: its sources into its bundle, finished, then idle. */
  const end = async (reason: string, message?: string) => {
    const r = rec!
    rec = null
    clearTimeout(r.timer)
    set('stopping')
    if (env.STUDIO_FAKE_HANG === 'stopping') await part(Infinity)
    // The stand-in's sources, cloned (instant on APFS), minus the inputs this take had off. The
    // stand-in is never written to.
    const sources = await standIn()
    if (!r.opts.cameraId) delete sources.camera
    if (!r.opts.micId) delete sources.mic
    if (!r.opts.systemAudio) delete sources.system
    await cp(join(bundle, 'sources'), join(r.dir, 'sources'), { recursive: true, mode: constants.COPYFILE_FICLONE })
    if (r.ink.length && sources.events) await appendFile(join(r.dir, sources.events), r.ink.join('\n') + '\n')
    emit({ type: 'finished', bundleDir: r.dir, reason, message, sources: sources as RecordingSources })
    set('idle')
    return sources as RecordingSources
  }
  const open = async (opts: StartOptions, onEvent: (e: RecordingEvent) => void) => {
    if (state !== 'idle') return state
    emit = onEvent
    const width = (await standIn()).screen?.width ?? 1920
    await part(Number(env.STUDIO_FAKE_SLOW_START) || 0) // nothing to cancel yet, as in the real engine
    aborted = false
    set('starting')
    await part(env.STUDIO_FAKE_HANG === 'starting' ? Infinity : 300)
    if (aborted) {
      emit({ type: 'cancelled', bundleDir: opts.bundleDir })
      set('idle')
      throw new Error('Cancelled')
    }
    if (env.STUDIO_FAKE_FAIL && !env.STUDIO_FAKE_FAIL_AFTER) {
      set('idle')
      throw new Error(env.STUDIO_FAKE_FAIL)
    }
    roll(opts.bundleDir, opts, width)
    return set('recording')
  }
  capture.recordingState = () => state
  capture.startRecording = (opts, onEvent) => (opening = open(opts, onEvent))
  capture.stopRecording = async () => (state === 'recording' || state === 'paused' ? end('user') : null)
  capture.pauseRecording = () => (state === 'recording' ? set('paused') : state)
  capture.resumeRecording = () => (state === 'paused' ? set('recording') : state)
  capture.cancelRecording = async () => {
    if (state === 'starting') {
      // The start gives up at its next part; the cancel returns once it has.
      aborted = true
      wake()
      await opening.catch(() => {})
      return state
    }
    if (state !== 'recording' && state !== 'paused') return state
    const r = rec!
    rec = null
    clearTimeout(r.timer)
    set('stopping')
    emit({ type: 'cancelled', bundleDir: r.dir })
    return set('idle')
  }
  capture.restartRecording = async () => {
    if (state !== 'recording' && state !== 'paused') return state
    const r = rec!
    clearTimeout(r.timer)
    set('starting')
    if (env.STUDIO_FAKE_RESTART_FAIL) {
      rec = null
      set('idle')
      throw new Error('The recording could not start again.')
    }
    roll(r.dir, r.opts, r.width) // a new take in the same bundle
    return set('recording')
  }
  // Pen strokes in the stand-in's screen pixels, as if the primary display were the screen source.
  handle('recording:draw', (phase: string, x: number, y: number, color?: string, width?: number) => {
    if (state !== 'recording' || !rec) return false
    const d = screen.getPrimaryDisplay().bounds
    const k = rec.width / d.width
    rec.ink.push(JSON.stringify({ t: (Date.now() - rec.t0) / 1000, type: 'draw', phase, x: (x - d.x) * k, y: (y - d.y) * k, ...(phase === 'start' && { color, width: (width ?? 4) * k }) }))
    return true
  })
  let take = { path: '', at: 0, level: (_: { t: number; peak: number }) => {}, timer: undefined as NodeJS.Timeout | undefined }
  takes.open = async (_mic, path, level) => {
    clearInterval(take.timer)
    take = { path, at: 0, level, timer: undefined }
    const { sources } = JSON.parse(await readFile(join(bundle, 'project.json'), 'utf8')) as Project
    if (!sources.mic) throw new Error('No microphone is connected.')
    return { name: 'MacBook Pro Microphone', channels: sources.mic.channels }
  }
  takes.roll = (at) => {
    take.at = at
    // Words about a third of a second long, and a breath now and then.
    const peak = (t: number) => (Math.sin(t * 1.3) > -0.7 ? 0.04 + 0.4 * Math.abs(Math.sin(t * 9.7) * Math.sin(t * 3.1 + 1)) : 0.02)
    take.timer = setInterval(() => {
      const t = (takes.now() - at) / 1000
      if (t >= 0) take.level({ t, peak: peak(t) })
    }, 33)
  }
  takes.finish = async () => {
    clearInterval(take.timer)
    const { sources } = JSON.parse(await readFile(join(bundle, 'project.json'), 'utf8')) as Project
    await cp(join(bundle, sources.mic!.file), take.path, { mode: constants.COPYFILE_FICLONE })
    return Math.min((takes.now() - take.at) / 1000, sources.duration)
  }
  takes.cancel = () => clearInterval(take.timer)
  takes.repair = async () => {}
}
