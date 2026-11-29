import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { register } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// voiceover.ts runs in Electron's main process: stand in for Electron (its IPC handlers land in
// globalThis.handlers), the project file (globalThis.project), and the passes that follow a take.
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const electron = 'const h = globalThis.handlers = {}; export default { ipcMain: { handle: (c, f) => (h[c] = f) } }'
const projects = `export const bundleArg = (b) => b, probe = async () => globalThis.probed
  export const updateProject = async (b, f) => (await new Promise((r) => setTimeout(r, 20)), f(globalThis.project), globalThis.project)`
register(
  stub(`export async function resolve(specifier, context, next) {
    const to = { electron: ${JSON.stringify(stub(electron))}, './native.ts': ${JSON.stringify(stub('export const native = {}'))},
      './projects.ts': ${JSON.stringify(stub(projects))}, './shell/settings.ts': ${JSON.stringify(stub('export const settings = () => ({})'))},
      './audio.ts': ${JSON.stringify(stub('export const analyzeVoice = () => {}'))}, './transcript.ts': ${JSON.stringify(stub('export const transcribeTakes = () => {}'))} }[specifier]
    return to ? { url: to, shortCircuit: true } : next(specifier, context)
  }`),
)
const { registerVoiceover, takes } = await import('./voiceover.ts')
const { inFlight } = await import('./work.ts')
const { setLogSink } = await import('./log.ts')
setLogSink(() => {})
registerVoiceover()
const g = globalThis as any
const sender = { once() {}, off() {}, isDestroyed: () => false, send() {} }
const call = (channel: string, ...args: unknown[]) => g.handlers[channel]({ sender }, ...args)

test('a quit keeps the take it cuts short, and waits until its duration is written', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'studio-voiceover-'))
  const bundle = join(dir, 'Demo #1 ✨ café.grip')
  g.project = { sources: { takes: [] }, voiceovers: [] }
  Object.assign(takes, { open: async () => ({ name: 'Mic', channels: 1 }), roll() {}, cancel() {}, finish: () => new Promise((r) => setTimeout(() => r(3.5), 20)) })
  try {
    await call('voiceover:open', bundle, 'take-1')
    await call('voiceover:roll', bundle, { id: 'take-1', at: 1000, n: 1, pending: [] })
    const [work] = inFlight('voiceover')
    assert.equal(work.label, 'Demo #1 ✨ café')
    let ended = false
    void work.done.then(() => (ended = true))
    work.abort() // what a confirmed quit does
    await new Promise((r) => setTimeout(r, 25))
    assert.equal(ended, false, 'the quit still waits: the duration is not written yet')
    await work.done
    assert.equal(g.project.sources.takes[0].duration, 3.5, 'kept, placed on the next open')
    await assert.rejects(call('voiceover:open', bundle, 'take-2').then(() => call('voiceover:open', bundle, 'take-3')), /already recording/, 'one take at a time still holds')
    await call('voiceover:cancel', bundle, 'take-2')

    // A finish that fails other than for silence is made whole from its fragments and lands now.
    let repaired = ''
    Object.assign(takes, { finish: async () => Promise.reject(new Error('The take could not be finished.')), repair: async (p: string) => void (repaired = p) })
    g.probed = { duration: 4.25 }
    await call('voiceover:open', bundle, 'take-4')
    await call('voiceover:roll', bundle, { id: 'take-4', at: 1000, n: 2, pending: [] })
    assert.equal(await call('voiceover:stop', bundle, 'take-4'), 4.25)
    assert.equal(repaired, join(bundle, 'voiceovers/take-4.m4a'))
    assert.equal(inFlight('voiceover').length, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
