import { afterEach, mock, test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// usage.ts runs in Electron's main process: stand in for Electron, the account, settings, and the platform.
const g = globalThis as any
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const modules = {
  electron: stub(`export const app = { getPath: () => globalThis.userData, getAppPath: () => globalThis.appPath ?? globalThis.userData, isPackaged: true, getVersion: () => '1.0.0',
      getLoginItemSettings: () => {
        const status = globalThis.loginStatus ?? ((globalThis.atLogin ?? true) ? 'enabled' : 'not-registered')
        return { status, openAtLogin: status !== 'not-registered' } // Electron's reads on while it waits for approval
      } }
    export const ipcMain = { handle: (channel, fn) => (globalThis.ipc[channel] = fn) }`),
  './account.ts': stub(`export const SERVER = 'https://platform', USER_AGENT = 'Grip', accountToken = () => globalThis.token ?? ''`),
  './shell/settings.ts': stub(`export const settings = () => globalThis.settings, settingsListeners = []`),
}
register(
  stub(`export async function resolve(specifier, context, next) {
    const to = ${JSON.stringify(modules)}[specifier]
    return to ? { url: to, shortCircuit: true } : next(specifier, context)
  }`),
)

let up = true // whether the platform takes events
let requests = 0
let sent: Array<{ name: string; props?: Record<string, unknown>; install?: string; signed: boolean }> = []
g.fetch = async (_url: string, init: { body: string; headers: Record<string, string> }) => {
  requests++
  const { install, events } = JSON.parse(init.body)
  if (up) for (const e of events) sent.push({ ...e, install, signed: 'authorization' in init.headers })
  return { ok: up }
}
const settle = () => new Promise((r) => setImmediate(r))
afterEach(() => mock.timers.reset())
const { settingsListeners } = await import('./shell/settings.ts')
let launches = 0
/** A launch: a fresh module that reads usage.json, then the `launched` count main.ts makes; `update`: a restart into one. */
async function launch(at: string, update = false) {
  mock.timers.setTime(new Date(at).getTime())
  sent = []
  g.ipc = {}
  settingsListeners.length = 0 // only this launch's module hears a settings change
  const usage = await import(`./usage.ts?launch=${++launches}`)
  usage.registerUsage()
  usage.count('launched', { update })
  await settle()
  return usage
}
/** A user data folder the test removes when it ends. */
function scratch(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'grip-usage-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
const named = (name: string) => sent.filter((e) => e.name === `grip_${name}`).map((e) => e.props)

test('journey markers go once, after delivery, with cohort and days; days count week and month', async (t) => {
  g.userData = scratch(t)
  g.settings = { usageCounts: true, onboarded: false }
  mock.timers.enable({ apis: ['Date'] })

  up = false // offline at first open: nothing counts as sent
  await launch('2026-11-09T10:00') // a Monday
  up = true
  let usage = await launch('2026-11-09T11:00')
  assert.deepEqual(named('first_open'), [{ cohort: '2026-11-09', days: 0 }])
  assert.deepEqual(named('day'), [{ week_first: 'yes', month_first: 'yes', age: 'day_1', at_login: true, shortcut: 'none' }])

  sent = []
  g.ipc['usage:setup']({}, 'welcome')
  g.ipc['usage:setup']({}, 'settings') // no step
  mock.timers.setTime(Date.now() + 42e3)
  usage.count('onboarded')
  usage.count('recorded')
  usage.count('recorded')
  await settle()
  assert.deepEqual(named('setup_welcome'), [{ cohort: '2026-11-09', days: 0, setup_seconds: 0 }])
  assert.deepEqual(named('setup_finished'), [{ cohort: '2026-11-09', days: 0, setup_seconds: 42 }])
  assert.deepEqual(named('first_recording'), [{ cohort: '2026-11-09', days: 0 }])
  assert.equal(named('first_open').length + named('day').length + named('setup_settings').length, 0)
  g.settings.onboarded = true

  g.atLogin = false // turned off in System Settings
  g.settings.recordShortcut = 'Shift+Command+5' // the day says what kind of shortcut opens Grip, never its keys
  await launch('2026-11-15T09:00') // Sunday, same ISO week
  assert.deepEqual(named('day'), [{ week_first: 'no', month_first: 'no', age: 'week_1', at_login: false, shortcut: 'macos' }])
  delete g.atLogin
  assert.deepEqual(named('returned_week_1'), [{ cohort: '2026-11-09', days: 6 }])
  assert.equal(named('first_recording').length, 0)

  g.settings.recordShortcut = 'Alt+Command+R'
  await launch('2026-11-16T09:00') // Monday: a new week
  assert.deepEqual(named('day'), [{ week_first: 'yes', month_first: 'no', age: 'month_1', at_login: true, shortcut: 'own' }]) // 7 days: past the first week
  assert.equal(named('returned_week_1').length, 0)

  g.settings.recordShortcutTaken = true // another app holds the keys: they open nothing
  await launch('2026-12-01T09:00')
  assert.deepEqual(named('day'), [{ week_first: 'yes', month_first: 'yes', age: 'month_1', at_login: true, shortcut: 'taken' }])
  assert.deepEqual(named('returned_month_1'), [{ cohort: '2026-11-09', days: 22 }])
  assert.equal(named('month').length, 0)
})

test('a restart into an update counts no day and marks no return: the first real use after it does both', async (t) => {
  g.userData = scratch(t)
  g.settings = { usageCounts: true, onboarded: true }
  mock.timers.enable({ apis: ['Date'] })
  t.after(() => delete g.atLogin)
  const day = () => JSON.parse(readFileSync(join(g.userData, 'usage.json'), 'utf8')).day
  let usage = await launch('2026-11-27T09:00') // a Friday
  assert.equal(day(), '2026-11-27')
  up = false
  usage.count('recorded') // its marker waits
  await settle()
  up = true

  g.atLogin = false // turned off in System Settings
  usage = await launch('2026-11-30T03:00', true) // Monday, nobody there: a new week, the same month
  assert.deepEqual(named('launched'), [{ update: true }])
  assert.equal(named('first_recording').length, 1)
  assert.deepEqual(named('login_item'), [{ on: false, where: 'system' }])
  // What Grip does by itself after it: the editors it reopens, an update it holds back, a panel off the Space.
  usage.count('project_opened', { recovered: false }, false)
  usage.count('update_held', { why: 'settings window open' })
  usage.count('panel_off_space', { kind: 'update', age_s: 1 })
  await settle()
  assert.deepEqual([named('project_opened').length, named('update_held').length, named('panel_off_space').length], [1, 1, 1])
  assert.equal(named('day').length + named('returned_week_1').length, 0)
  assert.equal(day(), '2026-11-27')

  usage.count('project_opened', { recovered: false }) // the user is back
  usage.count('recorded')
  await settle()
  assert.deepEqual(named('day').map((d) => [d!.week_first, d!.month_first]), [['yes', 'no']])
  assert.equal(day(), '2026-11-30')
  assert.deepEqual(named('returned_week_1'), [{ cohort: '2026-11-27', days: 3 }])

  await launch('2026-12-01T03:00', true) // a new month, and another update
  assert.equal(named('day').length, 0)
  await launch('2026-12-01T09:00') // the user's own launch
  assert.deepEqual(named('day').map((d) => [d!.week_first, d!.month_first]), [['no', 'yes']])

  await launch('2026-12-07T03:00', true) // 10 days on
  assert.equal(named('returned_month_1').length, 0)
  await launch('2026-12-08T09:00')
  assert.deepEqual(named('returned_month_1'), [{ cohort: '2026-11-27', days: 11 }])
})

test('closing onboarding marks where it left, once, with how far the login switch explained itself; finishing marks nothing', async (t) => {
  g.userData = scratch(t)
  g.settings = { usageCounts: true, onboarded: false }
  mock.timers.enable({ apis: ['Date'] })
  const usage = await launch('2026-11-12T09:00')
  usage.setupLeft() // no page yet: nothing to say
  g.ipc['usage:setup']({}, 'shortcut', 'promise')
  g.ipc['usage:setup']({}, 'shortcut', 'signed')
  mock.timers.setTime(Date.now() + 30e3)
  usage.setupLeft()
  g.ipc['usage:setup']({}, 'welcome', 'explains to an @mail') // not a step it has: none
  usage.setupLeft() // once per install
  await settle()
  assert.deepEqual(named('setup_left'), [{ cohort: '2026-11-12', days: 0, page: 'shortcut', explained: 'signed', setup_seconds: 30 }])
  assert.equal(usage.explained('kept'), 'kept')
  assert.equal(usage.explained('flinched'), 'none') // a step it no longer has
  assert.equal(usage.explained({}), 'none')

  g.userData = scratch(t) // another install, which finishes
  const done = await launch('2026-11-12T10:00')
  g.ipc['usage:setup']({}, 'shortcut', 'off')
  g.settings.onboarded = true
  done.setupLeft()
  await settle()
  assert.equal(named('setup_left').length, 0)
})

test('a login item change Grip did not make counts once, after delivery; its own changes and a first look do not', async (t) => {
  g.userData = scratch(t)
  g.settings = { usageCounts: true, onboarded: true }
  mock.timers.enable({ apis: ['Date'] })
  t.after(() => delete g.atLogin)
  g.atLogin = true
  let usage = await launch('2026-11-12T09:00') // an install from before the watch: no last look
  g.atLogin = false
  usage.loginSet(false) // Settings' switch
  usage.count('recorded')
  await settle()
  assert.equal(named('login_item').length, 0)

  g.atLogin = true // turned on in System Settings, while offline
  up = false
  usage.count('recorded')
  await settle()
  up = true
  usage = await launch('2026-11-12T10:00')
  usage.count('recorded')
  await settle()
  assert.deepEqual(named('login_item'), [{ on: true, where: 'system' }])

  // Turned off for Grip in System Settings: the item waits for approval, and opens nothing at login.
  sent = []
  g.loginStatus = 'requires-approval'
  t.after(() => delete g.loginStatus)
  usage.count('recorded')
  await settle()
  assert.deepEqual(named('login_item'), [{ on: false, where: 'system' }])
})

test('offline, waiting markers go again after a backoff, never with every count', async (t) => {
  g.userData = scratch(t)
  g.settings = { usageCounts: true, onboarded: true }
  mock.timers.enable({ apis: ['Date'] })
  up = false
  const usage = await launch('2026-11-12T09:00') // first_open and the day fail
  requests = 0
  for (let i = 0; i < 5; i++) usage.count('recorded') // first_recording joins them
  await settle()
  assert.equal(requests, 5) // the counts alone
  mock.timers.setTime(Date.now() + 61e3)
  usage.count('recorded')
  await settle()
  assert.equal(requests, 5 + 1 + 3) // a minute on: the three waiting go once, and fail again
  mock.timers.setTime(Date.now() + 61e3)
  up = true
  usage.count('recorded')
  await settle()
  assert.equal(named('first_open').length, 0) // the backoff doubled: two minutes
  mock.timers.setTime(Date.now() + 60e3)
  usage.count('recorded')
  await settle()
  assert.deepEqual([named('first_open').length, named('first_recording').length, named('day').length], [1, 1, 1])
})

test('signed out, every count but the last carries one install ID until stats turn off', async (t) => {
  g.userData = scratch(t)
  g.settings = { usageCounts: true, onboarded: true }
  mock.timers.enable({ apis: ['Date'] })
  await launch('2026-11-12T09:00')
  const [id] = new Set(sent.map((e) => e.install))
  assert.match(id!, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(sent.length, 3) // launched, first_open, day

  let usage = await launch('2026-11-13T09:00')
  assert.deepEqual([...new Set(sent.map((e) => e.install))], [id])

  sent = []
  g.token = 'account'
  usage.count('recorded')
  await settle()
  assert.deepEqual(
    sent.map((e) => [e.name, e.install, e.signed]),
    [['grip_recorded', undefined, true], ['grip_first_recording', undefined, true]],
  ) // the account, never both
  g.token = ''

  sent = []
  const off = { ...g.settings, usageCounts: false }
  for (const l of settingsListeners) l(off, g.settings)
  g.settings = off
  usage.count('recorded')
  await settle()
  assert.deepEqual(sent, [{ name: 'grip_stats_off', install: undefined, signed: false }])

  usage = await launch('2026-11-14T09:00') // off: nothing goes, and nothing makes an ID
  assert.equal(sent.length, 0)
  const on = { ...g.settings, usageCounts: true }
  for (const l of settingsListeners) l(on, g.settings)
  g.settings = on
  usage.count('recorded')
  await settle()
  const fresh = new Set(sent.map((e) => e.install))
  assert.equal(fresh.size, 1)
  assert.notEqual([...fresh][0], id)
  assert.ok([...fresh][0])
})

test('an install older than the journey has none', async (t) => {
  g.userData = scratch(t)
  writeFileSync(join(g.userData, 'settings.json'), '{}')
  g.settings = { usageCounts: true, onboarded: true }
  mock.timers.enable({ apis: ['Date'] })
  const usage = await launch('2026-11-12T09:00')
  usage.count('recorded')
  await settle()
  assert.deepEqual(
    sent.map((e) => e.name),
    ['grip_launched', 'grip_day', 'grip_recorded'],
  )
})

test('a build made with usageCounts: false sends nothing, at its first launch or any later one', async (t) => {
  g.userData = scratch(t)
  g.appPath = scratch(t)
  t.after(() => delete g.appPath)
  writeFileSync(join(g.appPath, 'package.json'), '{"usageCounts":false}')
  g.settings = { usageCounts: true, onboarded: false }
  mock.timers.enable({ apis: ['Date'] })
  requests = 0
  let usage = await launch('2026-11-12T09:00') // a fresh install: first_open is due
  g.ipc['usage:setup']({}, 'welcome')
  usage.count('recorded')
  const off = { ...g.settings, usageCounts: false }
  for (const l of settingsListeners) l(off, g.settings) // not even the last count
  await settle()
  usage = await launch('2026-11-13T09:00') // relaunched, as after an update: the due markers stay
  usage.count('exported')
  await settle()
  assert.equal(requests, 0)
  assert.equal(JSON.parse(readFileSync(join(g.userData, 'usage.json'), 'utf8')).install ?? null, null)
})
