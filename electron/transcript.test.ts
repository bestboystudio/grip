import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { register } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// transcript.ts runs in Electron's main process: stand in for the modules that need Electron, and for
// the project files (a test sets globalThis.readProject).
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const electron = `const h = globalThis.handlers = {}
  export const app = { getLocale: () => 'en', getPath: () => '/nonexistent' }, BrowserWindow = { getAllWindows: () => [] }, dialog = {}
  export const ipcMain = { handle: (c, f) => (h[c] = f) }; export default { app }`
const projects = 'export const readProject = (b) => globalThis.readProject(b), updateProject = async () => {}'
register(
  stub(`export async function resolve(specifier, context, next) {
    const to = { electron: ${JSON.stringify(stub(electron))}, './native.ts': ${JSON.stringify(stub('export const native = {}'))}, './projects.ts': ${JSON.stringify(stub(projects))} }[specifier]
    return to ? { url: to, shortCircuit: true } : next(specifier, context)
  }`),
)
const { download, registerTranscript, runTranscript } = await import('./transcript.ts')
const { inFlight } = await import('./work.ts')
const { setLogSink } = await import('./log.ts')
setLogSink(() => {})
registerTranscript()
const g = globalThis as any

test('model download resumes where it stopped and checks its checksum', async () => {
  const body = randomBytes(400_000)
  const ranges: string[] = []
  const server = createServer((req, res) => {
    ranges.push(req.headers.range ?? '')
    const from = Number(/bytes=(\d+)-/.exec(req.headers.range ?? '')?.[1] ?? 0)
    res.writeHead(from ? 206 : 200, { 'Content-Length': body.length - from })
    let at = from
    const drip = () => (at >= body.length ? res.end() : res.write(body.subarray(at, (at += 50_000)), () => setTimeout(drip, 2)))
    drip()
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/model`
  const dir = mkdtempSync(join(tmpdir(), 'studio-model-'))
  const path = join(dir, 'model #1 ✨.onnx')
  const file = { name: 'model', size: body.length, sha256: createHash('sha256').update(body).digest('hex') }
  try {
    // Interrupted after 250 kB: what reached the disk stays.
    const ac = new AbortController()
    await assert.rejects(download(url, file, path, ac.signal, (n) => n >= 250_000 && ac.abort()))
    const part = statSync(path + '.part').size
    assert.ok(part > 0 && part < body.length, `${part} bytes kept`)
    // Resumed: asks only for the rest, and the file takes its name once complete.
    await download(url, file, path, new AbortController().signal, () => {})
    assert.equal(ranges.at(-1), `bytes=${part}-`)
    assert.ok(readFileSync(path).equals(body))
    assert.ok(!existsSync(path + '.part'))
    // Damaged on the way: rejected and deleted, so the next try starts clean.
    const bad = join(dir, 'bad.onnx')
    await assert.rejects(download(url, { ...file, sha256: '0'.repeat(64) }, bad, new AbortController().signal, () => {}), /damaged/)
    assert.ok(!existsSync(bad) && !existsSync(bad + '.part'))
  } finally {
    server.closeAllConnections()
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('a model download that stops sending gives up with a plain reason and keeps its bytes', async () => {
  const body = randomBytes(200_000)
  const server = createServer((_req, res) => {
    res.writeHead(200, { 'Content-Length': body.length })
    res.write(body.subarray(0, 50_000)) // then nothing, connection open
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/model`
  const dir = mkdtempSync(join(tmpdir(), 'studio-model-'))
  const path = join(dir, 'model.onnx')
  const file = { name: 'model', size: body.length, sha256: createHash('sha256').update(body).digest('hex') }
  try {
    const t0 = Date.now()
    await assert.rejects(download(url, file, path, new AbortController().signal, () => {}, 300), /stopped responding/)
    assert.ok(Date.now() - t0 < 5000, 'gave up after the stall, not a total cap')
    assert.equal(statSync(path + '.part').size, 50_000, 'what arrived stays, for the next try')
  } finally {
    server.closeAllConnections()
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
})

test('cancelling a transcription that waits its turn settles it at once and ends its work', async () => {
  let first!: (p: unknown) => void
  g.readProject = (b: string) => (b.endsWith('first.grip') ? new Promise((r) => (first = r)) : Promise.resolve({ sources: {} }))
  const a = runTranscript('/tmp/first.grip')
  const b = runTranscript('/tmp/Demo #1 ✨ second.grip')
  await new Promise((r) => setTimeout(r, 10))
  assert.deepEqual(inFlight('transcription').map((w) => w.label), ['first', 'Demo #1 ✨ second'])
  g.handlers['transcript:cancel']({}, '/tmp/Demo #1 ✨ second.grip')
  assert.equal(await b, null, 'settled while the first still runs')
  assert.deepEqual(inFlight('transcription').map((w) => w.label), ['first'], 'a quit no longer names it')
  first({ sources: {} }) // no audio: the first run fails on its own
  await assert.rejects(a, /no audio/)
  assert.equal(inFlight('transcription').length, 0)
})
