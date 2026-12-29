import { test, type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setLogSink } from '../log.ts'

// settings.ts runs in Electron's main process: stand in for Electron.
const g = globalThis as any
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const electron = stub(`export const app = { getPath: () => globalThis.userData }
  export const BrowserWindow = { getAllWindows: () => [] }
  export const ipcMain = { handle: (channel, fn) => (globalThis.ipc[channel] = fn) }`)
register(stub(`export async function resolve(specifier, context, next) {
  return specifier === 'electron' ? { url: ${JSON.stringify(electron)}, shortCircuit: true } : next(specifier, context)
}`))

let lines: string[] = []
setLogSink((l) => lines.push(l))
let launches = 0
/** A launch: a fresh module, which reads settings.json again. */
const launch = async (): Promise<typeof import('./settings.ts')> => ((g.ipc = {}), import(`./settings.ts?launch=${++launches}`))
function scratch(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'grip-settings-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return (g.userData = dir)
}

test('a torn settings.json reads the last good copy, so onboarding stays done; a deleted one starts over', async (t) => {
  const dir = scratch(t)
  let s = await launch()
  s.setSettings({ welcomed: true })
  s.setSettings({ onboarded: true })
  s.setSettings({ countdown: false }) // the last good copy is the file before this
  assert.equal(JSON.parse(readFileSync(join(dir, 'settings.json'), 'utf8')).version, 1)

  writeFileSync(join(dir, 'settings.json'), '{"onboarded": tr') // a power loss mid-write
  s = await launch()
  assert.equal(s.settings().onboarded, true)
  assert.equal(s.settings().countdown, true) // the change after the copy is what a tear costs
  // The first write after it never keeps the torn file as the last good copy.
  s.setSettings({ mic: 'Mic #1 ✨' })
  writeFileSync(join(dir, 'settings.json'), '')
  s = await launch()
  assert.deepEqual([s.settings().onboarded, s.settings().mic], [true, null])

  rmSync(join(dir, 'settings.json'))
  s = await launch()
  assert.equal(s.settings().onboarded, false)
})

test('every key in the file is checked: a bad one takes its default, and a partial object never merges', async (t) => {
  const dir = scratch(t)
  const area = { display: 2, rect: { x: 1, y: 2, width: 300, height: 200 }, aspect: '16:9' }
  writeFileSync(join(dir, 'settings.json'), JSON.stringify({ onboarded: true, countdown: 'yes', prompter: { speed: 30 }, area, mode: 'zoom', recordShortcut: 'Alt+A', windows: { 'recorder@1': { x: 0, y: 0, width: 896, height: 64 } }, gone: 1 }))
  const { settings } = await launch()
  const s = settings()
  assert.deepEqual([s.onboarded, s.countdown, s.prompter, s.area, s.mode, s.recordShortcut], [true, true, { speed: 20, size: 24 }, area, null, ''])
  assert.deepEqual(Object.keys(s.windows), ['recorder@1'])
  assert.equal('gone' in s, false)

  const later = { version: '1.1.0', until: 1_800_000_000_000 }
  writeFileSync(join(dir, 'settings.json'), JSON.stringify({ updateLater: later }))
  assert.deepEqual((await launch()).settings().updateLater, later)
  writeFileSync(join(dir, 'settings.json'), JSON.stringify({ updateLater: { version: '1.1.0', until: 'tomorrow' } }))
  assert.equal((await launch()).settings().updateLater, null)
})

test('a page sets only its own keys, each with a valid value', async (t) => {
  scratch(t)
  const { registerSettings, settings } = await launch()
  registerSettings()
  lines = []
  g.ipc['settings:set']({}, { countdown: false, notes: 'Demo #1 ✨ café', recordShortcut: 'Command+4', onboarded: true, prompter: { speed: 30 }, zoomLook: { mode: 'loupe', size: 'big' } })
  g.ipc['settings:set']({}, null)
  g.ipc['settings:set']({}, ['countdown'])
  const s = settings()
  assert.deepEqual([s.countdown, s.notes, s.recordShortcut, s.onboarded, s.prompter, s.zoomLook], [false, 'Demo #1 ✨ café', '', false, { speed: 20, size: 24 }, {}])
  assert.equal(lines.filter((l) => l.includes('[settings] refused')).length, 6)
})

test('the language is the Mac’s own or one Grip ships, and Settings sets it', async (t) => {
  scratch(t)
  const { registerSettings, settings } = await launch()
  registerSettings()
  assert.equal(settings().language, 'system')
  for (const [language, kept] of [['pl', 'pl'], ['xx', 'pl'], ['../pl', 'pl'], ['system', 'system']]) {
    g.ipc['settings:set']({}, { language })
    assert.equal(settings().language, kept)
  }
})

test('auto zoom is off until Settings turns it on, and a recording takes its style and strength', async (t) => {
  scratch(t)
  const { forRecording, registerSettings } = await launch()
  registerSettings()
  assert.deepEqual(forRecording(), { preset: null, autoZoom: false, zoomLook: {}, readable: 16 }) // the least motion
  lines = []
  g.ipc['settings:set']({}, { autoZoom: true, autoZoomStyle: 'both', autoZoomStrength: 'close', zoomLook: { mode: 'zoom', size: 240 } })
  g.ipc['settings:set']({}, { autoZoomStyle: 'lens', autoZoomStrength: 'toString' })
  // The lens keeps the size last picked in the editor, whichever type was picked with it.
  assert.deepEqual(forRecording(), { preset: null, autoZoom: true, zoomLook: { mode: 'loupe', size: 240, camera: true }, readable: 26 })
  assert.equal(lines.filter((l) => l.includes('[settings] refused')).length, 2)

  // Settings saved before auto zoom had a style: it stays on, and its lenses stay lenses.
  writeFileSync(join(scratch(t), 'settings.json'), JSON.stringify({ autoZoom: true, zoomLook: { mode: 'loupe', liquid: true } }))
  assert.deepEqual((await launch()).forRecording(), { preset: null, autoZoom: true, zoomLook: { mode: 'loupe', liquid: true }, readable: 16 })
})

test('a write that fails never throws: the change holds for this run, and every reaction still runs', async (t) => {
  const dir = scratch(t)
  writeFileSync(join(dir, 'file'), '')
  g.userData = join(dir, 'file', 'Grip') // a folder that cannot be made
  const { setSettings, settings, settingsListeners } = await launch()
  const heard: boolean[] = []
  settingsListeners.push(() => {
    throw new Error('a window that is gone')
  })
  settingsListeners.push((s) => heard.push(s.countdown))
  lines = []
  setSettings({ countdown: false })
  assert.equal(settings().countdown, false)
  assert.deepEqual(heard, [false])
  assert.ok(lines.some((l) => l.includes('[settings] not saved')))
})

test('the record shortcut shows as set only once macOS gave Grip its keys', async (t) => {
  scratch(t)
  const { claimRecordShortcut, setSettings, settings, workingShortcut } = await launch()
  const held = new Set(['Command+4', 'Command+6']) // another app's
  const asked: string[] = []
  const register = (k: string) => (asked.push(k), held.has(k) ? 'another app holds it' : '')
  const shown = () => [settings().recordShortcut, workingShortcut()]

  // At launch another app has the saved keys: they stay saved for the next launch, and nothing shows them.
  setSettings({ recordShortcut: 'Command+4' })
  assert.equal(claimRecordShortcut('Command+4', register), false)
  assert.deepEqual(shown(), ['Command+4', ''])
  // Keys another app holds leave the ones before, asked for again.
  assert.equal(claimRecordShortcut('Command+6', register), false)
  assert.deepEqual(shown(), ['Command+4', ''])
  assert.equal(claimRecordShortcut('Command+5', register), true)
  assert.deepEqual(shown(), ['Command+5', 'Command+5'])
  asked.length = 0
  assert.equal(claimRecordShortcut('Command+6', register), false)
  assert.deepEqual(shown(), ['Command+5', 'Command+5'])
  assert.deepEqual(asked, ['Command+6', 'Command+5'])
  assert.equal(claimRecordShortcut('', register), true) // ⌫: none
  assert.deepEqual(shown(), ['', ''])
})
