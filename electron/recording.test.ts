import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { register } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { setLogSink } from './log.ts'
import { ENGLISH, speak } from '../src/shared/i18n.ts'
import { createProject } from '../src/shared/project.ts'
import { recents } from './shell/captures.ts'

// recording.ts runs in Electron's main process: stand in for Electron, the native addon (a fake TCC
// that counts prompts and Settings panes), the modules that touch projects (bundles in a temp dir),
// the analyses, and usage counts. The engine's native calls are `capture`'s, replaced per test.
const dir = mkdtempSync(join(tmpdir(), 'studio recording #1 ✨ '))
after(() => rmSync(dir, { recursive: true, force: true }))
const lines: string[] = []
setLogSink((l) => lines.push(l))
const g = globalThis as any
g.projects = dir
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const electron = `const h = globalThis.handlers = {}
  export const ipcMain = { handle: (c, f) => (h[c] = f) }, BrowserWindow = { getAllWindows: () => [] }
  export const app = { on() {}, getPath: () => ${JSON.stringify(dir)} }; export default { app }`
const native = `const tcc = globalThis.tcc = { status: {}, prompts: [], panes: [] }
  export const native = {
    permissionStatus: (k) => tcc.status[k],
    requestPermission: async (k) => (tcc.prompts.push(k), tcc.status[k]),
    openPermissionSettings: (k) => tcc.panes.push(k),
  }`
const projects = `import { mkdir, writeFile } from 'node:fs/promises'
  import { join } from 'node:path'
  let n = 0
  export const projectEvents = { on() {} }, readProject = 0, projectsDir = () => globalThis.projects
  export async function createBundle(name) {
    const p = join(globalThis.projects, name + ' ' + ++n + '.grip')
    await mkdir(join(p, 'sources'), { recursive: true })
    return p
  }
  export const writeNewRecording = (dir, sources) => writeFile(join(dir, 'project.json'), JSON.stringify({ sources }))`
register(
  stub(`export async function resolve(specifier, context, next) {
    const to = { electron: ${JSON.stringify(stub(electron))}, './native.ts': ${JSON.stringify(stub(native))},
      './projects.ts': ${JSON.stringify(stub(projects))}, './camera.ts': ${JSON.stringify(stub('export const analyzeCamera = async () => {}'))},
      './audio.ts': ${JSON.stringify(stub('export const analyzeVoice = async () => {}'))}, './usage.ts': ${JSON.stringify(stub('export const count = (name, props) => (globalThis.counts ??= []).push({ name, ...props })'))} }[specifier]
    return to ? { url: to, shortCircuit: true } : next(specifier, context)
  }`),
)
const { capture, engine, present, recordingEvents, recordingName, registerRecording } = await import('./recording.ts')
registerRecording()
const opened: string[] = []
recordingEvents.on('settings', (k: string) => opened.push(k)) // the drag-to-allow panel follows it
const ask = (k: string) => g.handlers['recording:requestPermission']({}, k)
const status = () => g.handlers['recording:permissions']({})

test('asking for a permission shows the system prompt or System Settings, never both', async () => {
  const tcc = g.tcc
  tcc.status = { screen: 'denied', accessibility: 'denied', microphone: 'notDetermined', camera: 'granted' }
  // Screen Recording and Accessibility read "denied" before Grip ever asked: Grip knows better.
  assert.equal(status().screen, 'notDetermined')
  assert.equal(status().accessibility, 'notDetermined')
  for (const k of ['screen', 'accessibility', 'microphone']) await ask(k)
  assert.deepEqual([tcc.prompts, tcc.panes], [['screen', 'accessibility', 'microphone'], []], 'first asks: prompts only')
  assert.equal(status().screen, 'denied', 'asked once: macOS’s answer now stands')
  tcc.status.microphone = 'denied'
  for (const k of ['screen', 'accessibility', 'microphone', 'camera']) await ask(k)
  assert.deepEqual(tcc.prompts.length, 3, 'no prompt twice')
  assert.deepEqual(tcc.panes, ['screen', 'accessibility', 'microphone'], 'later asks: Settings only; granted: nothing')
  assert.deepEqual(opened, tcc.panes, 'every Settings pane is announced')
})

/** A native engine driven by hand, with the states and events of native/src/capture/mod.rs. A start
 *  reaches Starting once `go` is released (the real one gets there on its own thread, a moment after
 *  the call) and opens once `open` is; a cancel while Starting aborts it. A failed restart sends
 *  Starting and Idle and nothing else, as the engine did before it said cancelled (N1). A stop ends the
 *  take with `sources` (`message`: why it ended on its own). */
function nativeEngine({ held = false, cameras = [] as { id: string; name: string }[] } = {}) {
  const n = { state: 'idle', calls: [] as string[], opts: null as any, aborted: false, go: Promise.withResolvers<void>(), open: Promise.withResolvers<void>(), sources: { duration: 2, screen: { file: 'sources/screen.mp4' } } as any, message: undefined as string | undefined }
  if (!held) n.go.resolve(), n.open.resolve()
  let emit = (_: any) => {}
  const set = (s: string) => (emit({ type: 'state', state: (n.state = s) }), s)
  Object.assign(capture, {
    recordingState: () => n.state,
    listCameras: async () => cameras,
    listMicrophones: async () => [{ id: 'mic', name: 'Desk Mic' }],
    startRecording: async (opts: any, on: any) => {
      n.calls.push('start')
      ;[n.opts, emit] = [opts, on]
      await n.go.promise
      set('starting')
      await n.open.promise
      if (n.aborted) {
        emit({ type: 'cancelled', bundleDir: opts.bundleDir })
        set('idle')
        throw new Error('Cancelled')
      }
      return set('recording')
    },
    cancelRecording: async () => {
      n.calls.push('cancel')
      if (n.state === 'starting') (n.aborted = true), n.open.resolve()
      else if (n.state === 'recording') set('stopping'), emit({ type: 'cancelled', bundleDir: n.opts.bundleDir }), set('idle')
      return n.state
    },
    stopRecording: async () => {
      if (n.state !== 'recording') return null
      set('stopping')
      emit({ type: 'finished', bundleDir: n.opts.bundleDir, reason: n.message ? 'error' : 'user', message: n.message, sources: n.sources })
      set('idle')
      return n.sources
    },
    restartRecording: async () => {
      set('starting')
      set('idle')
      throw new Error('The recording could not start again.')
    },
  })
  return Object.assign(n, { set, send: (e: any) => emit(e) })
}
const req = { target: { kind: 'display', displayId: 1 }, systemAudio: true } as any
/** What the engine told main's listeners, in order. */
const told: unknown[][] = []
for (const name of ['bundle', 'warning', 'cancelled', 'error']) recordingEvents.on(name, (...args: unknown[]) => told.push([name, ...args]))
const heard = (name: string) => told.filter(([n]) => n === name).map(([, ...args]) => args)
const until = async (ok: () => boolean) => {
  while (!ok()) await new Promise((r) => setTimeout(r, 1))
}

// Each fails by its timeout, not by hanging, when a start or cancel never settles.
const settles = { timeout: 5000 }

test('a second start while one is in flight is refused, never a silent success; stop saves first', settles, async () => {
  told.length = 0
  const n = nativeEngine({ held: true })
  const first = engine.start({ ...req, cameraId: 'gone', micId: 'mic' })
  await assert.rejects(engine.start(req), { message: 'A recording is already starting.' })
  assert.ok(lines.some((l) => l.includes('[engine] start refused')), 'the refusal is logged')
  n.go.resolve()
  n.open.resolve()
  const dir = await first
  assert.deepEqual(n.calls, ['start'], 'the second start never reached the native engine')
  assert.deepEqual([engine.bundle(), heard('bundle')], [dir, [[dir]]])
  // A camera unplugged since it was picked records as none, with a warning; the mic is still there.
  assert.deepEqual([n.opts.cameraId, n.opts.micId], [undefined, 'mic'])
  assert.deepEqual(heard('warning'), [[{ code: 'camera', message: 'The camera you picked is not connected, so this recording has no camera.' }]])
  await assert.rejects(engine.start(req), { message: 'A recording is already running.' })
  // Stop resolves once project.json is written (D16), with the bundle.
  assert.equal(await engine.stop(), dir)
  assert.ok(existsSync(join(dir, 'project.json')))
  assert.equal(engine.bundle(), null)
})

test('cancel while starting rejects the start with Cancelled, and the bundle goes', settles, async () => {
  // Before the native start runs (the bundle is still being made): the start gives up by itself.
  told.length = 0
  let n = nativeEngine({ held: true })
  let start = assert.rejects(engine.start(req), { message: 'Cancelled' })
  await engine.cancel()
  await start
  assert.deepEqual(n.calls, [], 'the native engine never heard of it')
  // Once it runs, before it said starting: the native engine is told on its starting event, and aborts.
  n = nativeEngine({ held: true })
  start = assert.rejects(engine.start(req), { message: 'Cancelled' })
  await until(() => n.calls.length > 0)
  const cancelled = engine.cancel()
  n.go.resolve()
  await Promise.all([cancelled, start])
  assert.deepEqual(n.calls, ['start', 'cancel'])
  assert.equal(engine.bundle(), null)
  const gone = heard('cancelled').flat() as string[]
  assert.deepEqual(gone, (heard('bundle').flat() as string[]), 'each bundle is cancelled once')
  await until(() => gone.every((d) => !existsSync(d)))
})

test('a restart that does not open leaves no stale bundle, and the next start records (N1)', settles, async () => {
  told.length = 0
  nativeEngine()
  const dir = await engine.start(req)
  const atIdle: (string | null)[] = []
  const look = (s: string) => s === 'idle' && atIdle.push(engine.bundle())
  recordingEvents.on('state', look)
  await assert.rejects(engine.restart(), { message: 'The recording could not start again.' })
  recordingEvents.off('state', look)
  assert.deepEqual(atIdle, [null], 'the idle that follows starting lets go of the bundle at once')
  assert.equal(engine.bundle(), null)
  assert.deepEqual(heard('cancelled'), [[dir]])
  const next = await engine.start(req)
  assert.equal(engine.bundle(), next)
  await engine.cancel()
  assert.equal(engine.bundle(), null)
})

test('a device gone since it was picked is named when the engine saw it, and a failed list keeps the choice', () => {
  const known = new Map([['cam', 'Studio Display Camera'], ['mic', 'Desk Mic']])
  const { req: out, warnings } = present({ ...req, cameraId: 'cam', micId: 'mic' }, [{ id: 'other' }], [], known)
  assert.deepEqual([out.cameraId, out.micId], [undefined, undefined])
  assert.deepEqual(warnings, [
    { code: 'camera', message: '“Studio Display Camera” is not connected, so this recording has no camera.' },
    { code: 'mic', message: '“Desk Mic” is not connected, so this recording has no microphone.' },
  ])
  assert.deepEqual(present({ ...req, cameraId: 'cam' }, null, null, known), { req: { ...req, cameraId: 'cam' }, warnings: [] })
})

test('a take that saved nothing keeps its bundle while a screen file is left to repair (N6)', settles, async () => {
  for (const message of ['The recording could not be saved yet. Grip tries again the next time you open the app.', 'Nothing was recorded.']) {
    told.length = 0
    Object.assign(nativeEngine(), { sources: { duration: 0 }, message })
    const dir = await engine.start(req)
    const repairable = message !== 'Nothing was recorded.'
    if (repairable) writeFileSync(join(dir, 'sources', 'screen.mp4'), '')
    assert.equal(await engine.stop(), null)
    assert.deepEqual(heard('error'), [[message]])
    assert.equal(existsSync(dir), repairable, 'launch recovery gets the screen file')
  }
})

test('a recording that lost its source counts why it stopped, and only then', settles, async () => {
  // As the native engine ends a take on its own: stopping, the finished event, idle.
  const end = async (reason: string, message?: string) => {
    const n = nativeEngine()
    const dir = await engine.start(req)
    const done = new Promise((ok) => recordingEvents.once('finished', ok))
    n.set('stopping')
    n.send({ type: 'finished', bundleDir: dir, reason, message, sources: n.sources })
    n.set('idle')
    await done
    return g.counts.at(-1)
  }
  assert.equal((await end('user')).why, undefined)
  assert.equal((await end('disk-full', 'The disk is almost full, so the recording was stopped and saved.')).why, undefined, 'only a lost source says why')
  assert.equal((await end('source-lost', 'The window was closed. Your recording is safe up to that point.')).why, 'The window was closed.')
  const sck = await end('source-lost', 'Screen capture stopped: The stream was stopped by the system. Your recording is safe up to that point.')
  assert.deepEqual([sck.name, sck.stopped, sck.why], ['recorded', 'source-lost', 'Screen capture stopped: The stream was stopped by the system.'])
})

test('a cancel the native engine answers with starting resolves only at the idle after it', settles, async () => {
  told.length = 0
  const n = nativeEngine()
  const dir = await engine.start(req)
  // A restart stuck opening a device: the native cancel stops waiting for it after 30 s.
  const stuck = Promise.withResolvers<void>()
  capture.restartRecording = async () => {
    n.set('starting')
    await stuck.promise
    n.send({ type: 'cancelled', bundleDir: dir })
    n.set('idle')
    throw new Error('Cancelled')
  }
  capture.cancelRecording = async () => 'starting'
  const restarted = assert.rejects(engine.restart(), { message: 'Cancelled' })
  let done = false
  const cancelled = engine.cancel().then(() => (done = true))
  await new Promise((r) => setTimeout(r, 20))
  assert.equal(done, false, 'still starting: not done')
  stuck.resolve()
  await Promise.all([cancelled, restarted])
  assert.deepEqual([engine.state(), engine.bundle(), heard('cancelled')], ['idle', null, [[dir]]])
})

test('a take is named in the language Grip speaks, and any script round-trips as a file name', async (t) => {
  t.after(() => speak(() => ENGLISH))
  const real: typeof import('./projects.ts') = await import('./projects.ts' + '?real')
  const at = new Date(2026, 10, 29, 9, 5, 7)
  const made = [
    ['uk', { 'Recording::file name': 'Запис', '{name} {date} at {time}': '{name} {date} о {time}', Untitled: 'Без назви' }, 'Запис 2026-11-29 о 09.05.07', 'Запис', 'Без назви'],
    ['ja', { 'Recording::file name': '収録', Untitled: '名称未設定' }, '収録 2026-11-29 at 09.05.07', '収録', '名称未設定'],
  ] as const
  for (const [locale, catalog, name, short, untitled] of made) {
    speak(() => ({ ...ENGLISH, locale, catalog }))
    assert.equal(recordingName(at), name)
    assert.equal(recordingName(at, (n) => n === name), `${name} (2)`)
    const bundle = await real.createBundle(recordingName(at), dir)
    assert.equal(basename(bundle), `${name}.grip`)
    await real.writeProject(bundle, createProject(name, { duration: 1, screen: { file: 'sources/screen.mp4', width: 640, height: 400, fps: 30, scale: 2 } }))
    assert.equal((await real.readProject(bundle)).name, name)
    assert.equal(basename(await real.createBundle(' .. ', dir)), `${untitled}.grip`)
    // Recent shows it without its date, whatever language Grip speaks by then.
    speak(() => ENGLISH)
    assert.match(recents([{ kind: 'recording', path: bundle, at: at.getTime() }], [], at)[0].label, new RegExp(`^${short}, `))
  }
})
