import { test, mock } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { register } from 'node:module'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setLogSink } from '../log.ts'
import { cancelQuit, confirmQuit, quitSettled } from '../work.ts'
import { awayRefusal, cue, feedGone, heldWhileAway, nextCheck, offered, readCue, readLater, updateError, type Seen } from './updating.ts'
import { offline } from './errors.ts'

const lines: string[] = []
setLogSink((l) => lines.push(l))
const AWAY = 900

const seen = (s: Partial<Seen> = {}): Seen => ({ ready: true, failed: false, quitting: false, idle: AWAY, awake: Infinity, held: false, work: [], windows: [], ...s })

test('an update held back while its user was away is told from one waiting for them to go', () => {
  assert.equal(heldWhileAway(seen({ idle: 60, windows: [{ kind: 'onboarding', visible: false }] }), AWAY), '', 'the user is here: no hold')
  assert.equal(heldWhileAway(seen({ awake: 30 }), AWAY), '', 'a Mac that just woke has someone at it')
  assert.equal(heldWhileAway(seen({ ready: false }), AWAY), '', 'no update waits')
  assert.equal(heldWhileAway(seen(), AWAY), '', 'nothing holds it: it goes')
  assert.equal(heldWhileAway(seen({ windows: [{ kind: 'onboarding', visible: false }] }), AWAY), 'hidden onboarding window open')
  assert.match(heldWhileAway(seen({ failed: true }), AWAY), /came back/)
})

test('the away restart needs the idle period, the lock screen included, and nothing it would lose or hide', () => {
  assert.equal(awayRefusal(seen(), AWAY), '', 'away, nothing open: it goes')
  assert.equal(awayRefusal(seen({ idle: 60 }), AWAY), 'the user is here', 'a Mac locked a minute ago is no reason')
  assert.equal(awayRefusal(seen({ awake: 30, idle: 50_000 }), AWAY), 'the Mac woke up a moment ago', 'idle time read across a sleep')
  assert.equal(awayRefusal(seen({ ready: false }), AWAY), 'no update waits')
  assert.match(awayRefusal(seen({ failed: true }), AWAY), /came back/)
  assert.match(awayRefusal(seen({ quitting: true }), AWAY), /quitting/)
  assert.match(awayRefusal(seen({ held: true }), AWAY), /cancelled/, 'one an editor cancelled waits until the user was back')
  assert.equal(awayRefusal(seen({ work: [{ kind: 'playback' }, { kind: 'transcription' }, { kind: 'playback' }] }), AWAY), 'playback, transcription in flight', 'a playing preview holds it too')
  // Editors, the card, the picker's toolbar, bubble, notes, and tooltips, and the export prerender, shown alone: it goes.
  const ok = ['editor', 'update', 'recorder', 'camera', 'notes', 'tip', 'prerender'].map((kind) => ({ kind, visible: true }))
  assert.equal(awayRefusal(seen({ windows: [{ kind: 'tip', visible: false }] }), AWAY), '', 'the tooltip window, left hidden by a hover, holds nothing')
  assert.equal(awayRefusal(seen({ windows: [...ok, { kind: 'area', visible: false }, { kind: 'widget', visible: false }] }), AWAY), '')
  assert.equal(awayRefusal(seen({ windows: [...ok, { kind: 'area', visible: true }] }), AWAY), 'area window open', 'a pick in progress')
  assert.equal(awayRefusal(seen({ windows: [{ kind: 'onboarding', visible: false }, { kind: 'result', visible: true }, { kind: '', visible: true }] }), AWAY), 'hidden onboarding, result, unknown window open')
})

test('the marker: only coming back as the version that wrote it is a failed install', () => {
  const editors = [{ project: '/Users/me/Demo #1 ✨ café.grip', bounds: { x: 1, y: 2, width: 900, height: 600 }, minimized: false, fullscreen: true }]
  const text = cue('1.0.0', '1.1.0', editors)
  assert.deepEqual(readCue(text, '1.1.0'), { failed: false, editors })
  assert.equal(readCue(text, '1.2.0').failed, false, 'Squirrel staged a newer one meanwhile: still updated')
  assert.equal(readCue(text, '1.0.0').failed, true)
  // Versions before `from`, and before the editors.
  assert.equal(readCue(JSON.stringify({ version: '1.1.0', editors: [] }), '1.1.0').failed, false)
  assert.equal(readCue(JSON.stringify({ version: '1.1.0', editors: [] }), '1.0.0').failed, true)
  assert.deepEqual(readCue('1.1.0', '1.1.0'), { failed: false, editors: [] })
  assert.deepEqual(readCue('null', '1.1.0'), { failed: true, editors: [] }, 'a torn marker never throws')
  assert.deepEqual(readCue(JSON.stringify({ from: '1', editors: [{ project: 3 }, null, editors[0]] }), '2').editors, editors, 'malformed entries are skipped')
})

test('Later: that version stays off the toolbar until it is over, a newer one shows at once', () => {
  const now = Date.parse('2026-11-29T09:00:00Z')
  const later = readLater({ version: '1.1.0', until: now + 1000 })
  assert.equal(offered('1.1.0', later, now), '')
  assert.equal(offered('1.1.0', later, now + 1000), '1.1.0')
  assert.equal(offered('1.2.0', later, now), '1.2.0')
  assert.equal(offered('', null, now), '')
  assert.equal(readLater({ version: 1, until: 'x' }), null, 'edited by hand')
  assert.equal(readLater(undefined), null)
})

test('a failing feed is asked less often, a dead one says so, and offline is no feed error', () => {
  const h = 3_600_000
  assert.equal(nextCheck(0, 0, 4 * h), 4 * h)
  assert.equal(nextCheck(1, 0, 4 * h), 4 * h, 'one failure costs nothing extra')
  assert.equal(nextCheck(2, 0, 4 * h), 8 * h)
  assert.equal(nextCheck(3, 0, 4 * h), 16 * h)
  assert.equal(nextCheck(9, 0, 4 * h), 24 * h, 'a day at most')
  const dead = Object.assign(new Error('404 \n"method: GET url: https://github.com/old/grip/releases.atom\\n\\nPlease double check"'), { statusCode: 404, name: 'HttpError' })
  assert.equal(updateError(dead), feedGone())
  assert.equal(updateError('Error: HttpError: 404 '), feedGone())
  assert.match(updateError(Object.assign(new Error('503'), { statusCode: 503 })), /Try again later/, 'an outage is not a dead feed')
  for (const e of ['net::ERR_INTERNET_DISCONNECTED', 'net::ERR_NAME_NOT_RESOLVED', 'net::ERR_NETWORK_IO_SUSPENDED']) {
    assert.ok(offline(new Error(e)), e)
    assert.match(updateError(new Error(e)), /offline/)
  }
  assert.ok(!offline(dead))
})

// update.ts runs in Electron's main process, beside the shell: stand in for both.
const g = globalThis as any
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const fake = (g.fake = {
  userData: mkdtempSync(join(tmpdir(), 'grip-update-')),
  ipc: {} as Record<string, (...a: unknown[]) => unknown>,
  idle: 0,
  quits: 0,
  relaunches: 0,
  installs: 0,
  quitting: false,
  settings: {} as Record<string, unknown>,
  windows: [] as Array<{ kind: string; project?: string; isVisible: () => boolean }>,
  counts: [] as Array<[string, unknown]>,
  squirrel: new EventEmitter(),
  updater: Object.assign(new EventEmitter(), {
    checkForUpdates: async () => ({ isUpdateAvailable: true, updateInfo: { version: '1.1.0', releaseNotes: [] } }),
    downloadUpdate: () => new Promise(() => {}), // Squirrel answers through events
    quitAndInstall: () => fake.installs++,
  }),
})
const mods: Record<string, string> = {
  electron: `const f = globalThis.fake
    export const app = { isPackaged: true, getVersion: () => '1.0.0', getPath: () => f.userData, quit: () => f.quits++, relaunch: () => f.relaunches++, isInApplicationsFolder: () => true }
    export const BrowserWindow = { getAllWindows: () => f.windows }
    export const autoUpdater = f.squirrel
    export const ipcMain = { handle: (channel, fn) => (f.ipc[channel] = fn) }
    export const powerMonitor = { getSystemIdleTime: () => f.idle, on: () => {} }
    export const screen = { getAllDisplays: () => [{ workArea: { x: 0, y: 0, width: 1440, height: 900 } }] }`,
  'electron-updater': `export default { autoUpdater: globalThis.fake.updater }`,
  '../windows.ts': `export const hidden = false, kindOf = (w) => w.kind, windowsOf = (k) => globalThis.fake.windows.filter((w) => w.kind === k), openWindow = () => {}, protect = () => {}, reveal = () => {}`,
  './recorder.ts': `export const floating = {}, isQuitting = () => globalThis.fake.quitting, openProject = () => undefined, projectOf = (w) => w.project`,
  './menu.ts': `export const setAppMenu = () => {}`,
  './tray.ts': `export const trayBounds = () => undefined`,
  '../prerender.ts': `export const prerendering = () => false`,
  './settings.ts': `export const settings = () => globalThis.fake.settings, setSettings = (p) => Object.assign(globalThis.fake.settings, p)`,
  '../usage.ts': `export const count = (name, props) => globalThis.fake.counts.push([name, props])`,
}
register(stub(`const mods = ${JSON.stringify(Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, stub(v)])))}
export async function resolve(specifier, context, next) {
  return mods[specifier] ? { url: mods[specifier], shortCircuit: true } : next(specifier, context)
}`))
process.env.STUDIO_UPDATE_STALL = '50000'

test('a stalled download gives up, an away restart an editor cancelled leaves nothing behind, and the marker names both versions', async (t) => {
  t.after(() => rmSync(fake.userData, { recursive: true, force: true }))
  mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: Date.parse('2026-11-29T09:00:00Z') })
  t.after(() => mock.timers.reset())
  const flush = async () => {
    for (let i = 0; i < 10; i++) await new Promise((r) => setImmediate(r))
  }
  const { startUpdates, restartToUpdate, restartingWhileAway, toolbarUpdate } = await import('./update.ts')
  const card = () => fake.ipc['update:state']() as { step: string; version: string; error: string }
  const minute = () => (mock.timers.tick(60_000), flush())

  // U1: Squirrel never says it staged the download: the watchdog ends it, and checks go on.
  await startUpdates()
  await flush()
  assert.equal(card().step, 'downloading')
  mock.timers.tick(50_000)
  assert.equal(card().step, 'download-failed')
  assert.ok(lines.some((l) => l.includes('[update] download of 1.1.0 given up')))
  await fake.ipc['update:check']()
  await flush()
  assert.equal(card().step, 'downloading', 'Try Again checks again')
  fake.squirrel.emit('update-downloaded')
  assert.equal(card().step, 'ready')

  // U5: Later keeps it off the toolbar for a day, across restarts (settings), then it is back.
  assert.equal(toolbarUpdate(), '1.1.0')
  await fake.ipc['update:later']()
  assert.equal(toolbarUpdate(), '')
  assert.deepEqual(fake.settings.updateLater, { version: '1.1.0', until: Date.now() + 24 * 3_600_000 })

  // U3: a minute on the lock screen is no reason; the idle period is.
  fake.windows = [{ kind: 'editor', project: '/p/Demo #1 ✨ café.grip', isVisible: () => true, getNormalBounds: () => ({ x: 1, y: 2, width: 900, height: 600 }), isMinimized: () => false, isFullScreen: () => false } as any]
  fake.idle = 60
  await minute()
  assert.equal(fake.quits, 0)
  fake.idle = AWAY
  await minute()
  assert.equal(fake.quits, 1)
  assert.ok(restartingWhileAway(), 'the editors save without asking anyone')

  // U2: an editor's failed save cancels it: nothing stays set, and no other try until the user was back.
  cancelQuit('an editor kept its edits')
  assert.ok(!restartingWhileAway())
  fake.idle = AWAY + 60
  await minute()
  assert.equal(fake.quits, 1, 'held while the user stays away')
  await minute()
  assert.deepEqual(fake.counts, [['update_held', { why: 'an away restart was cancelled, until the user is back' }]], 'what held it counts once')
  fake.idle = 5
  await minute()
  fake.idle = AWAY
  await minute()
  assert.equal(fake.quits, 2, 'back, then away again: it tries again')
  cancelQuit('the prompt')

  // A restart the user asks for after that: refused by macOS, it quits, and never relaunches.
  restartToUpdate()
  confirmQuit()
  for (const f of quitSettled) f()
  const marker = join(fake.userData, 'updated-while-away')
  assert.deepEqual(JSON.parse(readFileSync(marker, 'utf8')), { from: '1.0.0', version: '1.1.0', editors: [{ project: '/p/Demo #1 ✨ café.grip', bounds: { x: 1, y: 2, width: 900, height: 600 }, minimized: false, fullscreen: false }] })
  assert.equal(fake.installs, 1)
  fake.updater.emit('error', new Error('Code signature did not match'))
  assert.equal(fake.relaunches, 0)
  assert.ok(!existsSync(marker))

  // The day is over: the toolbar offers it again.
  fake.idle = 0
  mock.timers.tick(24 * 3_600_000)
  assert.equal(toolbarUpdate(), '1.1.0')
  assert.equal(fake.settings.updateLater, null)
})
