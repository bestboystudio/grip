import { afterEach, mock, test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// export.ts runs in Electron's main process: stand in for Electron, its windows, and the domains it calls.
// The queue, the work registry, and the files it writes are the real ones.
const g = globalThis as any
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const modules = {
  electron: stub(`export const app = { getPath: () => globalThis.dir, getVersion: () => '1.0.0', isPackaged: true }
    export const ipcMain = { handle: (channel, fn) => (globalThis.ipc[channel] = fn) }
    export const BrowserWindow = { getAllWindows: () => [], fromWebContents: (wc) => wc?.win ?? null }
    export const Notification = { isSupported: () => false }
    export const ClipboardItem = class {}, clipboard = {}, dialog = {}, shell = {}`),
  './encode.ts': stub(`export const exportWindow = (route) => globalThis.openWindow(route)`),
  './windows.ts': stub(`export const hidden = true
    export function openWindow(route) {
      globalThis.routes.push(route)
      let dead = false
      return { webContents: { on() {} }, on() {}, once() {}, destroy: () => (dead = true), isDestroyed: () => dead, isVisible: () => false }
    }
    globalThis.openWindow = openWindow`),
  './shell/settings.ts': stub(`export const settings = () => ({}), setSettings = () => {}`),
  './projects.ts': stub(`export const projectsDir = () => globalThis.dir, readProject = async () => { throw new Error('unread') }`),
  './audio.ts': stub(`export const owesVoice = () => false, analyzeVoice = async () => {}`),
  './account.ts': stub(`export const accountToken = () => '', signIn = async () => null`),
  './share.ts': stub(`export const shareFile = async () => null`),
  './usage.ts': stub(`export const count = () => {}`),
}
register(
  stub(`export async function resolve(specifier, context, next) {
    const to = ${JSON.stringify(modules)}[specifier]
    return to ? { url: to, shortCircuit: true } : next(specifier, context)
  }`),
)

g.ipc = {}
g.routes = []
const { setLogSink } = await import('./log.ts')
setLogSink(() => {})
const { inFlight } = await import('./work.ts')
const { exportWithoutAsking, registerExport } = await import('./export.ts')
const { defaultOptions } = await import('../src/engine/export/options.ts')
g.dir = mkdtempSync(join(tmpdir(), 'grip-export-'))
registerExport()
process.on('exit', () => rmSync(g.dir, { recursive: true, force: true }))
afterEach(() => mock.timers.reset())

const settle = () => new Promise((r) => setImmediate(r))
const list = (): Array<{ id: string; state: string; error?: string }> => g.ipc['export:list']()
/** A file export of a project named `name`, into a folder of its own. */
function queue(t: TestContext, name: string) {
  const dir = mkdtempSync(join(g.dir, 'out-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return exportWithoutAsking({ bundle: join(dir, `${name}.grip`), project: { name } as any, options: defaultOptions(), dest: 'file', path: join(dir, `${name}.mp4`) })
}
/** Until `ok` holds, through real file I/O: a few hundred turns of the event loop at most. */
async function until(ok: () => boolean) {
  for (let i = 0; i < 500 && !ok(); i++) await settle()
  assert.ok(ok(), 'it never happened')
}

test('a job canceled while its file opens never starts, leaves no partial file, and lets the next one run alone', async (t) => {
  g.routes = []
  const a = await queue(t, 'First') // the queue now waits on its folder and partial file
  const b = await queue(t, 'Second')
  await g.ipc['export:cancel']({}, a.id)
  await until(() => g.routes.length > 0)
  for (let i = 0; i < 20; i++) await settle() // the first job's open answers too
  assert.deepEqual(g.routes, [`export?job=${b.id}`])
  assert.deepEqual(
    list().filter((j) => j.id === a.id || j.id === b.id).map((j) => j.state),
    ['canceled', 'running'],
  )
  assert.equal(existsSync(join(a.path, '..', '.First.mp4.partial')), false)
  assert.ok(existsSync(join(b.path, '..', '.Second.mp4.partial')))
  assert.deepEqual(inFlight('export').map((w) => w.label), ['Second'])
  await g.ipc['export:cancel']({}, b.id)
  await until(() => !existsSync(join(b.path, '..', '.Second.mp4.partial')))
  assert.deepEqual(inFlight('export'), [])
})

test('an export window that never says anything fails its job after a minute, and the quit no longer waits on it', async (t) => {
  g.routes = []
  mock.timers.enable({ apis: ['setTimeout'] })
  const j = await queue(t, 'Silent')
  await until(() => g.routes.length > 0)
  mock.timers.tick(59_000)
  assert.equal(list().find((x) => x.id === j.id)?.state, 'running')
  mock.timers.tick(1_000)
  await until(() => !inFlight('export').length)
  const ended = list().find((x) => x.id === j.id)!
  assert.equal(ended.state, 'failed')
  assert.match(ended.error!, /stopped responding/)
  assert.equal(existsSync(join(j.path, '..', '.Silent.mp4.partial')), false)
})

test('closing an editor cancels its Share button’s exports, through one listener however many it started', async () => {
  const closed: Array<() => void> = []
  const editor = { once: (event: string, fn: () => void) => event === 'closed' && closed.push(fn), isDestroyed: () => false, isVisible: () => true }
  const share = (name: string) => g.ipc['export:enqueue']({ sender: { win: editor } }, [{ bundle: join(g.dir, `${name}.grip`), project: { name }, options: defaultOptions(), dest: 'temp' }])
  const [a] = await share('Share A')
  const [b] = await share('Share B')
  assert.equal(closed.length, 1)
  closed[0]()
  await until(() => !inFlight('export').length)
  assert.deepEqual(list().filter((j) => j.id === a.id || j.id === b.id).map((j) => j.state), ['canceled', 'canceled'])
})
