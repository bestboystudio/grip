import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { register } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// camera.ts runs in Electron's main process: stand in for Electron (one window that hears every
// broadcast), the native analysis (globalThis.analyze), and the project file (globalThis.project).
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const electron = `const sent = globalThis.sent = []
  export const app = { getVersion: () => '1.0.0' }, ipcMain = { handle() {} }
  export const BrowserWindow = { getAllWindows: () => [{ isDestroyed: () => false, webContents: { send: (c, p) => sent.push([c, p]) } }] }`
const native = 'export const native = { analyzeCamera: (path, dir, progress, signal) => globalThis.analyze(signal), voiceChain: () => 1 }'
const projects = `export const projectEvents = { on() {} }, bundleArg = (b) => b
  export const readProject = async () => structuredClone(globalThis.project), updateProject = async (b, f) => f(globalThis.project)`
register(
  stub(`export async function resolve(specifier, context, next) {
    const to = { electron: ${JSON.stringify(stub(electron))}, './native.ts': ${JSON.stringify(stub(native))}, './projects.ts': ${JSON.stringify(stub(projects))} }[specifier]
    return to ? { url: to, shortCircuit: true } : next(specifier, context)
  }`),
)
const { analyzeCamera } = await import('./camera.ts')
const { inFlight } = await import('./work.ts')
const { setLogSink } = await import('./log.ts')
setLogSink(() => {})
const g = globalThis as any

test('a camera analysis that failed is not run again on every open, until its source or Grip changes', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'studio-camera-'))
  const bundle = join(dir, 'Demo #1 ✨ café.grip')
  mkdirSync(join(bundle, 'sources'), { recursive: true })
  writeFileSync(join(bundle, 'sources/camera.mov'), 'frames')
  g.project = { sources: { camera: { file: 'sources/camera.mov' } } }
  let runs = 0
  g.analyze = async () => (runs++, Promise.reject(new Error('The camera video could not be read.')))
  const last = () => g.sent.at(-1)
  try {
    await analyzeCamera(bundle)
    assert.equal(runs, 1)
    assert.deepEqual(last(), ['camera:analyzed', { bundle, error: 'The camera video could not be read.' }])
    g.sent.length = 0
    await analyzeCamera(bundle)
    assert.equal(runs, 1, 'the next open skips it')
    assert.deepEqual(last(), ['camera:analyzed', { bundle, error: 'The camera video could not be read.' }], 'and says why at once')
    await analyzeCamera(bundle, true)
    assert.equal(runs, 2, 'an explicit retry runs it')
    writeFileSync(join(bundle, 'sources/camera.mov'), 'frames, repaired')
    await analyzeCamera(bundle)
    assert.equal(runs, 3, 'a changed source runs it')

    // A quit aborts it: the editor hears so, the work ends, and nothing is remembered as failed.
    // The native call comes after begin(): wait for it, not for a time that a slow runner outlasts.
    const called = Promise.withResolvers<void>()
    g.analyze = (signal: AbortSignal) => (runs++, called.resolve(), new Promise((_, no) => signal.addEventListener('abort', () => no(new Error('cancelled')))))
    writeFileSync(join(bundle, 'sources/camera.mov'), 'frames, new')
    const job = analyzeCamera(bundle)
    await called.promise
    const [work] = inFlight('analysis')
    assert.equal(work.label, 'Demo #1 ✨ café')
    work.abort()
    await job
    assert.deepEqual(last(), ['camera:analyzed', { bundle, aborted: true }])
    assert.equal(inFlight('analysis').length, 0)
    const before = runs
    g.analyze = async () => (runs++, { matte: join(bundle, 'sources/camera-matte.mp4'), faces: join(bundle, 'sources/camera-faces.json') })
    await analyzeCamera(bundle)
    assert.equal(runs, before + 1, 'the next open runs it again')
    assert.deepEqual(g.project.sources.camera, { file: 'sources/camera.mov', matte: 'sources/camera-matte.mp4', faces: 'sources/camera-faces.json' })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
