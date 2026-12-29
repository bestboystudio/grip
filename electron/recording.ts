// Owner: capture. The recording engine in main (`engine`), its IPC, and the project bundle around each take.
// Main's shell (electron/shell/recorder.ts) calls `engine` and listens to `recordingEvents`; the IPC
// below delegates to the same `engine`.
// Invoke (renderer -> main):
//   recording:state -> RecState
//   recording:permissions -> Record<Permission, PermissionStatus>
//   recording:requestPermission(kind) -> PermissionStatus   the system prompt, or System Settings once asked
//   recording:openPermissionSettings(kind)
//   recording:displays -> Display[]        (needs no permission)
//   recording:windows -> Window[]          (rejects with a one-line reason without Screen Recording)
//   recording:microphones -> Microphone[]
//   recording:micMonitor(micId?) -> boolean   start the level meter (false: a later start or stop came
//     first); rejects with a one-line reason when the mic does not open. recording:micMonitorStop ends it
//   recording:start({ target, cameraId?, micId?, systemAudio, hideDesktopIcons?, fps? }) -> bundle dir
//     target: display | window (frame?: move and resize it there first) | area | device (iPhone/iPad)
//   recording:pause | recording:resume | recording:cancel | recording:restart -> RecState after it
//   recording:stop -> bundle dir once project.json is written | null
//   recording:screenshot(displayId, rect) -> PNG bytes   a still of rect (points, relative to the display), without Grip's windows
//   recording:windowScreenshot(windowId, frame?) -> PNG bytes   the window alone (frame?: move and resize it there first)
//   recording:draw(phase, x, y, color?, width?) -> boolean   a pen stroke point (global points) into the event stream
// Pause, resume, cancel, restart, and stop in the wrong state are no-ops; a start is refused (see engine).
// Broadcast to every window:
//   recording:state(state)
//   recording:warning({ code, message })      once per code: camera, input, mic, mic-*, system, disk-low, finish
//   recording:micLevel({ peak, rms })         ~30 Hz while the meter runs, linear 0..1
//   recording:finished(bundlePath, { reason, message? })   reason: user | disk-full | source-lost | error
//   recording:error(message)                  the recording ended with nothing saved
import { BrowserWindow, ipcMain } from 'electron'
import { EventEmitter } from 'node:events'
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { CameraDevice, Microphone, Permission, PermissionStatus, RecState, RecordingEvent, RecordingSources, Rect, StartOptions, Still } from '../native/index.d.ts'
import { analyzeCamera } from './camera.ts'
import { analyzeVoice } from './audio.ts'
import { log } from './log.ts'
import { native } from './native.ts'
import { forRecording, setSettings, settings } from './shell/settings.ts'
import { count } from './usage.ts'
import { createBundle, projectEvents, projectsDir, readProject, writeNewRecording } from './projects.ts'
import { t } from '../src/shared/i18n.ts'

/** Main-process listeners, in place of the renderer broadcasts:
 *  'state' (RecState), 'bundle' (dir: a take's bundle, as soon as it exists), 'finished' (dir, { reason,
 *  message? }: its project.json is written), 'cancelled' (dir: the take and its bundle are gone), 'error'
 *  (message: a take ended with nothing saved), 'warning' ({ code, message }), and 'settings' (Permission:
 *  System Settings opened at its pane). Every bundle 'bundle' announces ends in 'finished', 'cancelled',
 *  or 'error', or else in its start's rejection. */
export const recordingEvents = new EventEmitter()

/** screenshot: a still of `r` (points, relative to its display) without Grip's windows or the cursor,
 *  as PNG (recording:screenshot). windowScreenshot: one window alone, as PNG. still: a whole display
 *  in raw RGBA, the frozen screen while picking, once `ours` (window ids, shown just before) are on
 *  screen, so they stay out of it. wallpaper: the display's desktop picture alone, in raw RGBA, which the
 *  area picker shows past the screen's edges. Then the native engine's calls under `engine`, and the
 *  device lists it checks a start against. The dev stand-in (shell/fake-recording.ts) replaces them all,
 *  so everything above them (bundles, device checks, saving, events, the log) runs the same with it. */
export const capture = {
  screenshot: (displayId: number, r: Rect): Promise<Uint8Array> => native.captureScreenshot(displayId, r),
  windowScreenshot: (windowId: number, frame?: Rect): Promise<Uint8Array> => native.captureWindowScreenshot(windowId, frame),
  still: (displayId: number, ours?: number[]): Promise<Still> => native.captureStill(displayId, ours),
  wallpaper: (displayId: number): Promise<Still> => native.captureWallpaper(displayId),
  startRecording: (o: StartOptions, onEvent: (e: RecordingEvent) => void): Promise<RecState> => native.startRecording(o, onEvent),
  stopRecording: (): Promise<RecordingSources | null> => native.stopRecording(),
  cancelRecording: (): Promise<RecState> => native.cancelRecording(),
  restartRecording: (): Promise<RecState> => native.restartRecording(),
  pauseRecording: (): RecState => native.pauseRecording(),
  resumeRecording: (): RecState => native.resumeRecording(),
  recordingState: (): RecState => native.recordingState(),
  listCameras: (): Promise<CameraDevice[]> => native.listCameras(),
  listMicrophones: (): Promise<Microphone[]> => native.listMicrophones(),
}

const PERMISSIONS: Permission[] = ['screen', 'accessibility', 'microphone', 'camera']
// macOS reports these as denied before Grip ever asked; Grip remembers asking instead.
const UNTOLD: Permission[] = ['screen', 'accessibility']

function permissionStatus(kind: Permission): PermissionStatus {
  const s = native.permissionStatus(kind)
  return s === 'denied' && UNTOLD.includes(kind) && !settings().prompted.includes(kind) ? 'notDetermined' : s
}

/** One thing on screen per ask: the system prompt the first time, System Settings after that.
 *  Every system prompt has its own Open System Settings button, so opening Settings too doubles it. */
async function requestPermission(kind: Permission): Promise<PermissionStatus> {
  const s = permissionStatus(kind)
  if (s === 'notDetermined') {
    if (UNTOLD.includes(kind)) setSettings({ prompted: [...settings().prompted, kind] })
    return native.requestPermission(kind)
  }
  if (s !== 'granted' && s !== 'restricted') openSettings(kind)
  return s
}

function openSettings(kind: Permission) {
  native.openPermissionSettings(kind)
  recordingEvents.emit('settings', kind)
}

export type StartRequest = Omit<StartOptions, 'bundleDir'>
type Warning = { code: string; message: string }

/** What a start rejects with when cancel() landed while it ran: no failure, nothing to tell the user. */
export const CANCELLED = 'Cancelled'

/** The bundle of the take in flight, from the moment it exists until the take is saved or gone. */
let bundle: string | null = null
/** The start in flight, which guards against a second one. `cancel`: cancel() landed; `sent`: the native
 *  engine was told. `done` settles with the start. */
type Starting = { cancel: boolean; sent: Promise<unknown> | null; done: Promise<void> }
let starting: Starting | null = null
let stopping: Promise<string | null> | null = null
/** The save in flight, which a stop with nothing left to stop waits for (a take that ended on its own). */
let saving: Promise<string | null> | null = null
/** The last state the native engine reported. */
let reported: RecState = 'idle'
/** How each take ended, once per bundle: its bundle once saved, or null. */
const ends = new Map<string, Promise<string | null>>()
/** Each camera's and mic's name by id, from every list the engine saw, to name one that is gone. */
const names = new Map<string, string>()
const remember = <T extends { id: string; name: string }>(list: T[]) => (list.forEach((d) => names.set(d.id, d.name)), list)
const title = (dir: string) => `“${basename(dir, '.grip')}”`
const why = (err: unknown) => (err instanceof Error ? err.message : String(err))

function broadcast(channel: string, ...args: unknown[]) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send(channel, ...args)
}

/** "Recording 2026-10-04 at 13.20.11" ("Screenshot ..." with that `kind`), made unique if one already exists. The
 *  date and time are digits in every language, so names sort by date and captures.ts finds what they follow. */
export function recordingName(d: Date, taken: (name: string) => boolean = () => false, kind = t('Recording', 'file name')): string {
  const p = (n: number) => String(n).padStart(2, '0')
  const base = t('{name} {date} at {time}', { name: kind, date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}.${p(d.getMinutes())}.${p(d.getSeconds())}` })
  let name = base
  for (let i = 2; taken(name); i++) name = `${base} (${i})`
  return name
}

/** A take ended with nothing saved: say why. */
function fail(message: string): null {
  log(`[engine] error: ${message}`)
  broadcast('recording:error', message)
  recordingEvents.emit('error', message)
  return null
}

function warn(w: Warning) {
  log(`[engine] warning ${w.code}: ${w.message}`)
  broadcast('recording:warning', w)
  recordingEvents.emit('warning', w)
}

/** Write project.json for a take that ended with sources, once per bundle (stop() and the event both
 *  land here). Resolves with the bundle once it is written, or null when nothing was saved. */
function finish(dir: string, sources: RecordingSources, reason = 'user', message?: string): Promise<string | null> {
  if (dir === bundle) bundle = null
  let p = ends.get(dir)
  if (p) return p
  p = (async () => {
    if (!sources.screen && !sources.camera && !sources.mic && !sources.system) {
      if (!existsSync(join(dir, 'sources', 'screen.mp4'))) await rm(dir, { recursive: true, force: true }) // launch recovery repairs what native could not
      return fail(message ?? t('Nothing was recorded.'))
    }
    try {
      await writeNewRecording(dir, sources, forRecording())
    } catch (err) {
      // The sources stay: the next launch rebuilds the project from them (projects.ts recoverBundles).
      return fail(t('Grip could not save the recording ({reason}). It will be recovered the next time Grip opens.', { reason: why(err) }))
    }
    count('recorded', {
      seconds: Math.round(sources.duration),
      mode: settings().mode ?? 'display',
      screen: !!sources.screen,
      camera: !!sources.camera,
      mic: !!sources.mic,
      system_audio: !!sources.system,
      stopped: reason,
      // Which source went away, or ScreenCaptureKit's own error text: fixed system wording, never content.
      ...(reason === 'source-lost' && message ? { why: message.replace(/\s*Your recording is safe up to that point\.$/, '').slice(0, 100) } : {}),
    })
    // The dev stand-in's takes can come analyzed already.
    if (sources.camera && !('matte' in sources.camera)) analyzeCamera(dir).catch((err) => log(`[engine] camera analysis of ${title(dir)}: ${why(err)}`))
    if (sources.mic) void analyzeVoice(dir)
    log(`[engine] saved ${title(dir)} (${reason}${message ? `: ${message}` : ''})`)
    broadcast('recording:finished', dir, { reason, message })
    recordingEvents.emit('finished', dir, { reason, message })
    return dir
  })()
  ends.set(dir, p)
  saving = p
  void p.finally(() => saving === p && (saving = null))
  return p
}

/** The take in `dir` is gone (cancelled, or a restart that did not open): its bundle goes too. Once per bundle. */
function discard(dir: string) {
  if (dir === bundle) bundle = null
  if (ends.has(dir)) return
  ends.set(dir, Promise.resolve(null))
  log(`[engine] cancelled ${title(dir)}`)
  rm(dir, { recursive: true, force: true }).catch((err) => log(`[engine] could not remove ${title(dir)}: ${why(err)}`))
  recordingEvents.emit('cancelled', dir)
}

function onEvent(e: RecordingEvent) {
  if (e.type === 'state') {
    log(`[engine] state ${reported} -> ${e.state}`)
    // An idle that follows anything but stopping, with no start in flight, ends a take without a save
    // (a restart that did not open): the bundle must not outlive it.
    if (e.state === 'idle' && reported !== 'stopping' && !starting && bundle) {
      log(`[engine] ${title(bundle)} ended without a save`)
      bundle = null
    }
    reported = e.state
    if (e.state === 'starting' && starting?.cancel) void abortStart(starting)
    broadcast('recording:state', e.state)
    recordingEvents.emit('state', e.state)
  } else if (e.type === 'warning') warn({ code: e.code, message: e.message })
  else if (e.type === 'cancelled') discard(e.bundleDir)
  else void finish(e.bundleDir, e.sources, e.reason, e.message ?? undefined)
}

/** Tell the native engine to drop the start in flight, once. It gives up at its next part, or cancels
 *  the take it has just opened. */
function abortStart(me: Starting) {
  me.sent ??= capture.cancelRecording().catch((err) => log(`[engine] cancel failed: ${why(err)}`))
  return me.sent
}

/** `req` without a camera or mic that is gone since it was picked (`cameras` and `mics` are what is
 *  connected now, null when a list failed), with a warning naming each: it records as none, never as
 *  an error. */
export function present(req: StartRequest, cameras: { id: string }[] | null, mics: { id: string }[] | null, known = names) {
  const warnings: Warning[] = []
  const gone = (id: string | null | undefined, list: { id: string }[] | null) => !!id && !!list && !list.some((d) => d.id === id)
  // ponytail: cameras are named from the engine's own lists (each start's), not the toolbar's
  // (camera.ts): one plugged in and out again before any take is "The camera you picked". Feed `names`
  // from camera:list if that reads too vague.
  if (gone(req.cameraId, cameras)) {
    const name = known.get(req.cameraId!)
    warnings.push({ code: 'camera', message: name ? t('“{name}” is not connected, so this recording has no camera.', { name }) : t('The camera you picked is not connected, so this recording has no camera.') })
    req = { ...req, cameraId: undefined }
  }
  if (gone(req.micId, mics)) {
    const name = known.get(req.micId!)
    warnings.push({ code: 'mic', message: name ? t('“{name}” is not connected, so this recording has no microphone.', { name }) : t('The microphone you picked is not connected, so this recording has no microphone.') })
    req = { ...req, micId: undefined }
  }
  return { req, warnings }
}

/** null once `ms` pass: a device list that hangs must not hold a start the user can no longer cancel. */
const within = <T>(ms: number, p: Promise<T>) => Promise.race([p, new Promise<null>((r) => setTimeout(r, ms, null).unref())])

async function devices(req: StartRequest) {
  const [cameras, mics] = await Promise.all([
    req.cameraId ? within(3000, capture.listCameras().then(remember)).catch(() => null) : null,
    req.micId ? within(3000, capture.listMicrophones().then(remember)).catch(() => null) : null,
  ])
  return present(req, cameras, mics)
}

async function start(req: StartRequest): Promise<string> {
  const s = capture.recordingState()
  const busy =
    cancels ? t('Grip is still cancelling the last recording.') : starting || s === 'starting' ? t('A recording is already starting.') : s === 'stopping' ? t('Grip is still saving the last recording.') : s !== 'idle' ? t('A recording is already running.') : ''
  if (busy) {
    log(`[engine] start refused (${cancels ? 'a cancel is in flight' : starting ? 'a start is in flight' : s})`)
    throw new Error(busy)
  }
  log(`[engine] start: ${req.target.kind}, camera ${req.cameraId || 'none'}, mic ${req.micId || 'none'}, system audio ${req.systemAudio ? 'on' : 'off'}`)
  const { promise: done, resolve } = Promise.withResolvers<void>()
  const me: Starting = (starting = { cancel: false, sent: null, done })
  let dir = ''
  try {
    const [made, checked] = await Promise.all([createBundle(recordingName(new Date(), (n) => existsSync(join(projectsDir(), `${n}.grip`)))), devices(req)])
    dir = bundle = made
    ends.delete(dir) // a cancelled take's name, claimed again
    recordingEvents.emit('bundle', dir)
    if (me.cancel) throw new Error(CANCELLED)
    const { target, cameraId, micId, systemAudio, fps, hideDesktopIcons } = checked.req
    const options: StartOptions = {
      bundleDir: dir,
      target,
      cameraId: cameraId ?? undefined,
      micId: micId ?? undefined,
      systemAudio: Boolean(systemAudio),
      fps: fps ?? undefined,
      hideDesktopIcons: Boolean(hideDesktopIcons),
    }
    const state = await capture.startRecording(options, onEvent)
    if (me.cancel) {
      await abortStart(me) // it opened as the cancel landed
      throw new Error(CANCELLED)
    }
    // The native engine had a take of its own: never a silent success.
    if (state !== 'recording') throw new Error(t('A recording is already running.'))
    checked.warnings.forEach(warn)
    log(`[engine] recording ${title(dir)}`)
    return dir
  } catch (err) {
    const cancelled = me.cancel || why(err) === CANCELLED
    if (dir && cancelled) discard(dir)
    else if (dir) {
      if (bundle === dir) bundle = null
      await rm(dir, { recursive: true, force: true }).catch(() => {})
    }
    log(`[engine] start ${cancelled ? 'cancelled' : `failed: ${why(err)}`}`)
    throw cancelled ? new Error(CANCELLED) : err instanceof Error ? err : new Error(String(err))
  } finally {
    if (starting === me) starting = null
    resolve()
  }
}

/** Shared by every stop that lands while one runs, so key spam saves once. */
function stop(): Promise<string | null> {
  return (stopping ??= (async () => {
    // A stop while starting stops the take once it records (or finds nothing, if the start failed).
    if (starting) {
      log('[engine] stop waits for the start in flight')
      await starting.done
    }
    const dir = bundle
    log(`[engine] stop ${dir ? title(dir) : '(no take)'} (${capture.recordingState()})`)
    const sources = await capture.stopRecording()
    const saved = dir && sources ? await finish(dir, sources, sources.screen ? 'user' : 'error') : await saving
    log(`[engine] stop: ${saved ? `saved ${title(saved)}` : 'nothing saved'}`)
    return saved ?? null
  })().finally(() => (stopping = null)))
}

/** Cancels in flight: a start refused meanwhile says so, not that one is starting. */
let cancels = 0
async function cancel() {
  cancels++
  try {
    await cancelNow()
  } finally {
    cancels--
  }
}
async function cancelNow() {
  const s = capture.recordingState()
  const me = starting
  if (me) {
    log(`[engine] cancel while starting (${s})`)
    me.cancel = true
    // Before the native start runs, the start gives up by itself; once it runs, the native engine
    // aborts it (on its 'starting' event, if the engine has not reported it yet).
    if (s !== 'idle') void abortStart(me)
    return me.done
  }
  log(`[engine] cancel (${s})`)
  if (s === 'idle') return
  // A restart stuck opening a device outlasts the native engine's 30 s wait, which then answers
  // starting: the take is gone only at its idle, after its cancelled.
  if ((await capture.cancelRecording()) !== 'starting') return
  log('[engine] cancel: the engine is still starting, and gives up later')
  if (reported !== 'idle')
    await new Promise<void>((r) =>
      recordingEvents.on('state', function idle(st: RecState) {
        if (st === 'idle') recordingEvents.off('state', idle), r()
      }),
    )
}

async function restart() {
  const dir = bundle
  log(`[engine] restart ${dir ? title(dir) : '(no take)'} (${capture.recordingState()})`)
  try {
    log(`[engine] restart: ${await capture.restartRecording()}`)
  } catch (err) {
    // The old take is gone whether or not the new one opened.
    if (dir) discard(dir)
    log(`[engine] restart failed: ${why(err)}`)
    throw err
  }
}

/** The capture engine, for the shell and the IPC. One take at a time: a start while one is in flight
 *  or running is refused with a plain reason, and a stop, cancel, pause, resume, or restart in the
 *  wrong state is a no-op. state() is the native engine's: idle until it reports starting, also while
 *  start() makes the bundle. The dev stand-in replaces what is under it (`capture`), not these. */
export const engine = {
  /** Makes the bundle and starts. Resolves with the bundle dir once the engine records; rejects with
   *  exactly CANCELLED when cancel() landed while starting (no failure), or with a plain reason. */
  start,
  /** Stops and saves: resolves once project.json is written, with the bundle, or null when nothing was
   *  saved. */
  stop,
  /** Discards the take, or the start in flight (then resolves once that start settled). Resolves once
   *  the engine is idle again, also when a stuck start makes the native cancel answer starting. */
  cancel,
  pause: async () => log(`[engine] pause: ${capture.recordingState()} -> ${capture.pauseRecording()}`),
  resume: async () => log(`[engine] resume: ${capture.recordingState()} -> ${capture.resumeRecording()}`),
  /** Discards the take and records again into the same bundle. Rejects when the new take does not open;
   *  the old one is gone then all the same ('cancelled'). */
  restart,
  state: (): RecState => capture.recordingState(),
  /** The bundle the engine writes now, or null. */
  bundle: (): string | null => bundle,
}

/** A crash or power loss leaves a bundle with sources but no project.json. projects.ts rebuilds it
 *  at launch (repairing the files through native.repairRecording), and the shell opens it
 *  (recoveredAtLaunch); finish its camera analysis and voice track. */
async function recovered(dir: string) {
  const { sources } = await readProject(dir)
  await Promise.all([sources.camera && analyzeCamera(dir), sources.mic && analyzeVoice(dir)])
}

export function registerRecording() {
  projectEvents.on('recovered', (dir: string) => recovered(dir).catch((err) => log(`[engine] recovered ${title(dir)}: ${why(err)}`)))

  ipcMain.handle('recording:state', () => engine.state())
  ipcMain.handle('recording:permissions', () => Object.fromEntries(PERMISSIONS.map((k) => [k, permissionStatus(k)])))
  ipcMain.handle('recording:requestPermission', (_e, kind: Permission) => requestPermission(kind))
  ipcMain.handle('recording:openPermissionSettings', (_e, kind: Permission) => openSettings(kind))
  ipcMain.handle('recording:displays', () => native.listDisplays())
  ipcMain.handle('recording:windows', () => native.listWindows())
  ipcMain.handle('recording:microphones', () => capture.listMicrophones().then(remember))
  ipcMain.handle('recording:micMonitor', (_e, micId?: string | null) =>
    native.startMicMonitor(micId ?? undefined, (level) => broadcast('recording:micLevel', level)),
  )
  ipcMain.handle('recording:micMonitorStop', () => native.stopMicMonitor())
  ipcMain.handle('recording:start', (_e, req: StartRequest) => engine.start(req))
  ipcMain.handle('recording:stop', () => engine.stop())
  for (const c of ['pause', 'resume', 'cancel', 'restart'] as const) ipcMain.handle(`recording:${c}`, async () => (await engine[c](), engine.state()))
  ipcMain.handle('recording:screenshot', (_e, displayId: unknown, r: Partial<Rect>) =>
    capture.screenshot(Number(displayId), { x: Number(r?.x), y: Number(r?.y), w: Number(r?.w), h: Number(r?.h) }),
  )
  ipcMain.handle('recording:windowScreenshot', (_e, windowId: unknown, f?: Partial<Rect> | null) =>
    capture.windowScreenshot(Number(windowId), f ? { x: Number(f.x), y: Number(f.y), w: Number(f.w), h: Number(f.h) } : undefined),
  )
  ipcMain.handle('recording:draw', (_e, phase: unknown, x: unknown, y: unknown, color?: unknown, width?: unknown) =>
    native.recordDraw(String(phase), Number(x), Number(y), typeof color === 'string' ? color : undefined, typeof width === 'number' ? width : undefined),
  )
}
