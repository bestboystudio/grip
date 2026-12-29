import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inTurn, parseLaunch, parseGripUrl } from './url.ts'
import { plainError } from './errors.ts'
import { ENGLISH, speak } from '../../src/shared/i18n.ts'
import { localized } from '../../src/shared/messages.ts'
import { areaOf, arrangement, fit, inPlaceOf, onePer, place, reachable, spotOn, under, underCamera } from './bounds.ts'
import { due, escWanted, GIVE_UP, helpersShown, initial, inTake, modeOf, overlaysFor, pickerOpen, reduce, SLOW, takeKeys, toolbarShown, view, widgetShown, type Command, type Effect, type Event, type Phase, type State, type Take } from './phase.ts'
import type { Mode } from './url.ts'
import type { RecState } from '../../native/index.d.ts'
import { pngInfo, ring, withScale } from './png.ts'
import { whatsNew } from './changes.ts'
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

test('grip:// urls', () => {
  assert.deepEqual(parseGripUrl('grip://record'), { kind: 'record' })
  assert.deepEqual(parseGripUrl('grip://record/?mode=area'), { kind: 'record', mode: 'area' })
  assert.deepEqual(parseGripUrl('grip://record?mode=evil'), { kind: 'record' })
  assert.deepEqual(parseGripUrl('GRIP://Stop'), { kind: 'stop' })
  // Hostile names round-trip, encoded or raw.
  const path = '/Users/me/Movies/Demo #1 ✨ café + C++.grip'
  assert.deepEqual(parseGripUrl(`grip://open?path=${encodeURIComponent(path)}`), { kind: 'open', path })
  assert.deepEqual(parseGripUrl(`grip://open?path=${path}`), { kind: 'open', path })
  assert.deepEqual(parseGripUrl(`grip://open?path=${encodeURIComponent(path)}/`), { kind: 'open', path })
  assert.deepEqual(parseGripUrl('grip://open?path=/a/100%.grip'), { kind: 'open', path: '/a/100%.grip' })
  // Shared project links (the link page's "Open in Grip") import; only http(s) links do.
  const link = 'https://bestboy.dev/v/x7Kq2mP9aB3c/project.tar?k=key'
  assert.deepEqual(parseGripUrl(`grip://open?url=${encodeURIComponent(link)}`), { kind: 'import', url: link })
  assert.equal(parseGripUrl(`grip://open?url=${encodeURIComponent('file:///etc/passwd')}`), null)
  // Only absolute bundle paths open.
  assert.equal(parseGripUrl('grip://open?path=relative.grip'), null)
  assert.equal(parseGripUrl('grip://open?path=/etc/passwd'), null)
  // The browser hands sign-in back with a code and the state Grip sent.
  const code = 'c'.repeat(43)
  const state = 's'.repeat(22)
  assert.deepEqual(parseGripUrl(`grip://auth?code=${code}&state=${state}`), { kind: 'auth', code, state })
  assert.equal(parseGripUrl(`grip://auth?code=${code}`), null)
  assert.equal(parseGripUrl(`grip://auth?code=<script>&state=${state}`), null)
  assert.equal(parseGripUrl('grip://delete'), null)
  assert.equal(parseGripUrl('https://record'), null)
})

test('launch arguments', () => {
  const exe = '/Applications/Grip.app/Contents/MacOS/Grip'
  // A second instance from another directory: its relative paths are its own.
  assert.deepEqual(parseLaunch([exe, '--allow-file-access-from-files', 'Demo #1 ✨.grip', 'clip.mov', 'grip://stop'], '/Users/me/Movies'), {
    urls: ['grip://stop'],
    files: ['/Users/me/Movies/Demo #1 ✨.grip', '/Users/me/Movies/clip.mov'],
  })
  // A grip://open URL is a URL, not a file, though it ends in .grip.
  assert.deepEqual(parseLaunch([exe, 'grip://open?path=/a/b.grip'], '/'), { urls: ['grip://open?path=/a/b.grip'], files: [] })
  // Dev labs: first launch keeps the order; a second instance gets switches first, then ".".
  assert.equal(parseLaunch(['electron', '.', '--lab', 'RecorderShell'], '/').lab, 'RecorderShell')
  assert.equal(parseLaunch(['electron', '--lab', '--enable-logging', '.', 'RecorderShell&ref=/x.png'], '/').lab, 'RecorderShell&ref=/x.png')
  assert.deepEqual(parseLaunch(['electron', '.'], '/'), { urls: [], files: [] })
  assert.deepEqual(parseLaunch([exe, '--background'], '/'), { urls: [], files: [], background: true })
})

test('plain-language errors', () => {
  const full = Object.assign(new Error('ENOSPC: no space left on device, write'), { code: 'ENOSPC' })
  assert.match(plainError(full).message, /disk is full/)
  assert.match(plainError("Error invoking remote method 'recording:start': Error: write failed (OSStatus -34)").message, /disk is full/)
  assert.match(plainError('AVFoundation error -11807').message, /disk is full/)
  assert.deepEqual(plainError('SCStreamErrorDomain error -3801').permission, 'screen')
  assert.equal(plainError('The user declined TCCs for application, window, display capture').permission, 'screen')
  assert.equal(plainError(new Error('Microphone access denied')).permission, 'microphone')
  assert.match(plainError(Object.assign(new Error('x'), { code: 'EACCES' })).message, /not allowed/)
  assert.match(plainError('EROFS: read-only file system').message, /read-only/)
  assert.match(plainError(new Error('net::ERR_INTERNET_DISCONNECTED')).message, /offline/)
  // Node's fetch (accounts, sharing) puts the reason in its cause.
  assert.match(plainError(new TypeError('fetch failed')).message, /offline/)
  assert.match(plainError(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } })).message, /not responding/)
  assert.match(plainError(Object.assign(new Error('404 \n"method: GET"\nHeaders: {}'), { statusCode: 404 })).message, /Try again later/)
  assert.match(plainError('Unable to find latest version on GitHub, please ensure a production release exists: HttpError: 404 \n"method: GET"').message, /Try again later/)
  // Unknown errors keep their text without the IPC wrapper; nothing becomes empty.
  assert.equal(plainError("Error invoking remote method 'recording:start': Error: camera busy").message, 'camera busy.')
  assert.equal(plainError(undefined).message, 'Something went wrong. Try again.')
  // A plain number inside a word or file name is not a status code.
  assert.equal(plainError('take-34.mov failed').message, 'take-34.mov failed.')
})

test('the addon’s errors are said in the reader’s language, and a permission a window hands back in it still counts', () => {
  const needs = 'Grip needs Screen Recording permission. Turn it on in System Settings > Privacy & Security > Screen & System Audio Recording.'
  const catalog = {
    'Grip needs {permission} permission. Turn it on in System Settings > Privacy & Security > {permission}.': 'Grip potrzebuje zgody: {permission}.',
    'Screen & System Audio Recording': 'Nagrywanie',
    'The selected area is empty.': 'Zaznaczony obszar jest pusty.',
  }
  speak(() => ({ ...ENGLISH, locale: 'pl', catalog }))
  const got = [plainError("Error invoking remote method 'x': Error: The selected area is empty.").message, plainError(needs).permission, plainError('Grip potrzebuje zgody: Nagrywanie.').permission]
  speak(() => ENGLISH)
  assert.deepEqual(got, ['Zaznaczony obszar jest pusty.', 'screen', 'screen'])
})

test('a permission has the name of its row in the System Settings of this macOS', (ctx) => {
  ctx.after(() => delete (process as Partial<NodeJS.Process>).getSystemVersion)
  const at = (macos: string, permission: string, last = permission) => {
    process.getSystemVersion = () => macos
    return localized(`Grip needs ${permission} permission. Turn it on in System Settings > Privacy & Security > ${last}.`)
  }
  for (const [macos, row] of [
    ['15.0', 'Accessibility'],
    ['26.4.1', 'Accessibility'],
    ['27.0', 'Device Control and Data Access'],
    ['27.2.1', 'Device Control and Data Access'],
    ['27.3', 'System & App Protection Override'],
    ['27.10', 'System & App Protection Override'],
    ['28.0', 'System & App Protection Override'],
  ]) {
    const said = at(macos, 'Accessibility') // the addon always says Accessibility
    assert.equal(said, `Grip needs ${row} permission. Turn it on in System Settings > Privacy & Security > ${row}.`)
    // As the addon says it, and as a window hands it back.
    for (const err of [said, 'Grip needs Accessibility permission.']) assert.deepEqual(plainError(err), { message: `${row} is off for Grip. Turn it on in System Settings.`, permission: 'accessibility' })
    assert.equal(
      at(macos, 'Screen Recording', 'Screen & System Audio Recording'),
      'Grip needs Screen & System Audio Recording permission. Turn it on in System Settings > Privacy & Security > Screen & System Audio Recording.',
    )
  }
})

test('window placement', () => {
  const main = { x: 0, y: 0, width: 1512, height: 944 }
  const ext = { x: 1512, y: -200, width: 2560, height: 1415 }
  // A window left on an unplugged display is unreachable and comes back fitted.
  const lost = { x: 2000, y: 100, width: 1280, height: 820 }
  assert.equal(reachable(lost, [main, ext]), true)
  assert.equal(reachable(lost, [main]), false)
  assert.deepEqual(fit(lost, main), { x: 232, y: 100, width: 1280, height: 820 })
  // Title bar above the top of the screen is unreachable; a sliver on screen is not enough.
  assert.equal(reachable({ x: 100, y: -50, width: 400, height: 300 }, [main]), false)
  assert.equal(reachable({ x: 1500, y: 100, width: 400, height: 300 }, [main]), false)
  // Bigger than the screen: shrink to fit.
  assert.deepEqual(fit({ x: -10, y: 0, width: 3000, height: 2000 }, main), main)
  assert.deepEqual(place({ width: 880, height: 64 }, main, 20), { x: 316, y: 860, width: 880, height: 64 })
  assert.equal(areaOf({ x: 1400, y: 0, width: 400, height: 300 }, [main, ext]), 1)
  assert.equal(areaOf({ x: 9000, y: 0, width: 10, height: 10 }, [main, ext]), -1)
  // The drag-to-allow panel: under System Settings, over its bottom edge when the screen ends, never off it.
  const panel = { width: 380, height: 72 }
  assert.deepEqual(under(panel, { x: 400, y: 100, width: 700, height: 600 }, main, 12), { x: 560, y: 712, ...panel })
  assert.deepEqual(under(panel, { x: 400, y: 300, width: 700, height: 600 }, main, 12), { x: 560, y: 816, ...panel })
  assert.deepEqual(under(panel, { x: -300, y: 100, width: 500, height: 600 }, main, 12), { x: 0, y: 712, ...panel })
  // The camera bubble: under the camera at the top center of the display, wherever the Dock puts the work area.
  const docked = { bounds: { x: 0, y: 0, width: 1512, height: 982 }, workArea: { x: 64, y: 38, width: 1448, height: 944 } }
  assert.deepEqual(underCamera(216, docked), { x: 648, y: 38, width: 216, height: 216 })
})

test('the recording controls show where the toolbar was, on two displays of one model', () => {
  // Two "Studio Display"s side by side: one name, one size, two ids.
  const left = { workArea: { x: 0, y: 25, width: 2560, height: 1415 } }
  const right = { workArea: { x: 2560, y: 25, width: 2560, height: 1415 } }
  const bar = { width: 896, height: 64 }
  // The toolbar opens where it was left on its display, at the bottom center before that.
  const dragged = { x: 3000, y: 100, ...bar }
  assert.deepEqual(spotOn(bar, right, dragged, 20), dragged)
  assert.deepEqual(spotOn(bar, left, dragged, 20), { x: 832, y: 1356, ...bar })
  assert.deepEqual(spotOn(bar, left, undefined, 20), { x: 832, y: 1356, ...bar })
  // Left half off the edge: it comes back whole, where it was.
  assert.deepEqual(spotOn(bar, right, { x: 4700, y: 900, ...bar }, 20), { x: 4224, y: 900, ...bar })
  // Wider while the screen is shared: it keeps its center, not its left edge.
  assert.deepEqual(spotOn({ width: 1000, height: 64 }, right, dragged, 20), { x: 2948, y: 100, width: 1000, height: 64 })
  // The widget takes the toolbar's place, centered on it, on the toolbar's display.
  const widget = { width: 316, height: 48 }
  assert.deepEqual(inPlaceOf(widget, dragged, right.workArea), { x: 3290, y: 108, ...widget })
  assert.deepEqual(inPlaceOf(widget, spotOn(bar, left, undefined, 20), left.workArea), { x: 1122, y: 1364, ...widget })
  // A toolbar on the display's edge: the widget stays whole on it.
  assert.deepEqual(inPlaceOf(widget, { x: 2560, y: 25, width: 300, height: 64 }, right.workArea), { x: 2560, y: 33, ...widget })
})

test('the packaged app opens .grip bundles by their type, declared once', () => {
  // electron-builder appends a document type per fileAssociation to mac.extendInfo's own list.
  const build = JSON.parse(readFileSync(join(import.meta.dirname, '../../package.json'), 'utf8')).build
  const uti = build.mac.extendInfo.UTExportedTypeDeclarations.find((t: any) => t.UTTypeTagSpecification['public.filename-extension'].includes('grip')).UTTypeIdentifier
  const fromAssociations = build.fileAssociations.map((f: any) => ({ CFBundleTypeExtensions: [f.ext].flat() }))
  const types = [...(build.mac.extendInfo.CFBundleDocumentTypes ?? []), ...fromAssociations]
  const grip = types.filter((t) => t.LSItemContentTypes?.includes(uti) || t.CFBundleTypeExtensions?.includes('grip'))
  assert.equal(grip.length, 1)
  assert.deepEqual(grip[0].LSItemContentTypes, [uti])
  assert.equal(grip[0].LSHandlerRank, 'Owner')
})

// ---- The recording shell's phase (phase.ts): one test per row of the spec's state inventory, then its
// edge cases and reproduction scenarios that are pure. `go` folds events into a state; a number sets the clock.

const area: Take = { area: { display: 1, rect: { x: 10, y: 10, w: 400, h: 300 } }, display: 1, home: 1, at: null }
const screenTake: Take = { area: null, display: 1, home: 1, at: null }
const iphone: Take = { area: null, display: null, home: 1, at: null }
type Step = Event | number
function go(from: State | Phase, ...steps: Step[]) {
  let state: State = 'phase' in from ? from : { ...initial, phase: from }
  let now = 0
  const effects: Effect[] = []
  for (const e of steps) {
    if (typeof e === 'number') now = e
    else {
      const r = reduce(state, e, now)
      state = r.state
      effects.push(...r.effects)
    }
  }
  return { state, phase: state.phase, effects, kind: state.phase.kind }
}
const ev = {
  open: (mode: Mode | null = null): Event => ({ type: 'open', mode }),
  record: (mode: Mode = 'area'): Event => ({ type: 'record', mode }),
  pick: (mode: Mode | null): Event => ({ type: 'pick', mode }),
  esc: { type: 'escape' } as Event,
  close: { type: 'close' } as Event,
  drag: (on: boolean): Event => ({ type: 'drag', on }),
  count: (on = true, from: 'overlay' | 'toolbar' = 'overlay'): Event => ({ type: 'countdown', on, from }),
  start: (take = area): Event => ({ type: 'start', take, req: { target: 'x' } }),
  engine: (state: RecState, saving = false): Event => ({ type: 'engine', state, saving }),
  finished: { type: 'finished' } as Event,
  fail: (permission?: string): Event => ({ type: 'fail', title: 'Grip could not record.', message: 'camera busy.', permission }),
  dismissed: { type: 'dismissed' } as Event,
  cmd: (cmd: Command): Event => ({ type: 'command', cmd }),
  answer: (yes: boolean): Event => ({ type: 'answer', delete: yes }),
  draw: (on?: boolean): Event => ({ type: 'draw', on }),
  controls: (shown: boolean | null): Event => ({ type: 'controls', shown }),
  settings: (showWidget: boolean): Event => ({ type: 'settings', showWidget }),
  display: { type: 'display' } as Event,
  gone: { type: 'gone' } as Event,
  lock: (on: boolean): Event => ({ type: 'lock', on }),
  quit: (on: boolean): Event => ({ type: 'quit', on }),
  tick: { type: 'tick' } as Event,
  present: { type: 'present', display: 1 } as Event,
  through: (on: boolean): Event => ({ type: 'through', on }),
}
const calls = (fx: Effect[]) => fx.flatMap((f) => ('call' in f ? [f.call] : []))
const picking = (mode: Mode = 'area', drag = false): Phase => ({ kind: 'picking', mode, drag })
const presenting = (through = false): Phase => ({ kind: 'presenting', display: 1, through })
/** A take that records, from the area picker's countdown. */
const recordingArea = () => go(picking(), ev.count(), ev.start(), ev.engine('starting'), ev.engine('recording'))

const rows: Array<[string, () => void]> = [
  ['P1 idle shows nothing; opening Grip shows the toolbar alone, a record URL the picker', () => {
    assert.equal(overlaysFor(initial.phase), 'none')
    assert.ok(!toolbarShown(initial.phase) && !widgetShown(initial) && !escWanted(initial.phase) && !helpersShown(initial.phase))
    assert.equal(go(initial, ev.open()).kind, 'toolbar')
    assert.deepEqual(go(initial, ev.record('window')).phase, picking('window'))
  }],
  ['P2 the toolbar alone: nothing frozen, a mode opens the picker, Esc closes it', () => {
    const t = go(initial, ev.open())
    assert.ok(toolbarShown(t.phase) && overlaysFor(t.phase) === 'none' && pickerOpen(t.phase))
    assert.deepEqual(go(t.state, ev.pick('display')).phase, picking('display'))
    assert.equal(go(t.state, ev.esc).kind, 'idle')
  }],
  ['P3 picking a display, window, or area: overlays and Esc are the picker\'s', () => {
    const p = go(initial, ev.record('area'))
    assert.ok(overlaysFor(p.phase) === 'picker' && escWanted(p.phase) && toolbarShown(p.phase) && helpersShown(p.phase))
    assert.equal(modeOf(p.phase), 'area')
    assert.deepEqual(go(p.state, ev.display).phase, picking('area')) // the shell rebuilds the overlays
    assert.equal(go(p.state, ev.esc).kind, 'idle')
    assert.deepEqual(go(p.state, ev.pick(null)).phase, { kind: 'toolbar' })
  }],
  ['P4 the device menu: no overlays, the toolbar stays', () => {
    const d = go({ kind: 'toolbar' }, ev.pick('device'))
    assert.deepEqual(d.phase, picking('device'))
    assert.ok(overlaysFor(d.phase) === 'none' && toolbarShown(d.phase))
  }],
  ['P5 a frame drag hides the toolbar; Esc ends the drag first, the next one closes the picker', () => {
    const d = go(picking(), ev.drag(true))
    assert.ok(!toolbarShown(d.phase) && pickerOpen(d.phase))
    assert.deepEqual(view(d.state), { kind: 'picking', drag: true })
    for (const e of [ev.record(), ev.open('area'), ev.start(), ev.count(), ev.pick('display')]) assert.equal(go(d.state, e).state, d.state, `${e.type} during a drag`)
    const esc = go(d.state, ev.esc)
    assert.deepEqual(esc.effects, [{ send: 'end-drag' }])
    assert.deepEqual(esc.phase, picking())
    assert.equal(go(esc.state, ev.esc).kind, 'idle')
    assert.ok(toolbarShown(go(d.state, ev.drag(false)).phase))
  }],
  ['P6 an area picked on two displays: one take, the second start is refused (D11)', () => {
    const one = go(picking(), ev.count(), ev.start())
    assert.equal(one.kind, 'launching')
    const two = go(one.state, ev.start({ ...area, area: { display: 2, rect: { x: 0, y: 0, w: 9, h: 9 } } }))
    assert.equal(two.state, one.state)
  }],
  ['P7 a screenshot that fails keeps the picker, back once the alert closes', () => {
    const f = go(picking(), ev.fail())
    assert.equal(f.kind, 'failed')
    assert.deepEqual(f.effects, [{ alert: 'Grip could not record.', detail: 'camera busy.', dismiss: true }])
    assert.deepEqual(go(f.state, ev.dismissed).phase, picking())
  }],
  ['P8 the overlay countdown: toolbar hidden, Esc and a display change go back to the picker', () => {
    const c = go(picking('window'), ev.count())
    assert.ok(c.kind === 'counting' && !toolbarShown(c.phase) && escWanted(c.phase) && overlaysFor(c.phase) === 'picker')
    assert.equal(modeOf(c.phase), 'window')
    assert.deepEqual(go(c.state, ev.esc).phase, picking('window'))
    assert.deepEqual(go(c.state, ev.display).phase, picking('window')) // D14
    assert.equal(go(c.state, ev.count()).state, c.state) // a second display's ↩
  }],
  ['P9 the toolbar countdown is the shell\'s too: Esc is registered, closing the picker ends it (D9, D10)', () => {
    const c = go({ kind: 'toolbar' }, ev.count(true, 'toolbar'))
    assert.ok(c.kind === 'counting' && toolbarShown(c.phase) && escWanted(c.phase))
    assert.equal(go(c.state, ev.close).kind, 'idle')
    assert.equal(go(c.state, ev.esc).kind, 'toolbar')
    assert.equal(go(c.state, ev.count(false, 'toolbar')).kind, 'toolbar')
    assert.equal(go(c.state, ev.display).kind, 'counting') // it counts on the toolbar, not on a display
    assert.equal(go(picking('device'), ev.count(true, 'toolbar'), ev.start(iphone)).kind, 'launching')
  }],
  ['P10 launching: Esc cancels the take before the engine starts (D1)', () => {
    const l = go(picking(), ev.count(), ev.start())
    assert.deepEqual(l.effects, [{ call: 'start', req: { target: 'x' } }])
    assert.ok(escWanted(l.phase) && takeKeys(l.phase) && widgetShown(l.state) && !toolbarShown(l.phase))
    const esc = go(l.state, ev.esc)
    assert.deepEqual(esc.phase, picking())
    assert.deepEqual(calls(esc.effects), ['cancel'])
    // The engine opens anyway: starting changes nothing, recording is cancelled again.
    const late = go(esc.state, ev.engine('starting'), ev.engine('recording'))
    assert.deepEqual(late.phase, picking())
    assert.deepEqual(calls(late.effects), ['cancel'])
  }],
  ['P11 starting: Finish waits for the recording, restart and pause do nothing (D17)', () => {
    const s = go(picking(), ev.count(), ev.start(), ev.engine('starting'))
    assert.equal(s.kind, 'starting')
    for (const c of ['restart', 'pause', 'toggle-pause'] as Command[]) assert.equal(go(s.state, ev.cmd(c)).effects.length, 0, c)
    const held = go(s.state, ev.cmd('stop'), ev.cmd('stop'))
    assert.deepEqual(held.effects, [])
    const rec = go(held.state, 5, ev.engine('recording'))
    assert.equal(rec.kind, 'stopping')
    assert.deepEqual(calls(rec.effects), ['stop'])
  }],
  ['P12 recording a display or a window: no backdrop, the controls, the take shortcuts', () => {
    const r = go(picking('display'), ev.count(), ev.start(screenTake), ev.engine('starting'), ev.engine('recording'))
    assert.ok(r.kind === 'recording' && overlaysFor(r.phase) === 'none' && widgetShown(r.state) && takeKeys(r.phase) && !escWanted(r.phase))
    assert.equal(go(r.state, ev.esc).state, r.state) // Esc belongs to the app being recorded
  }],
  ['P13 recording an area keeps the overlays as its backdrop', () => {
    assert.equal(overlaysFor(recordingArea().phase), 'backdrop')
  }],
  ['P14 the pen: Esc turns it off, and its strokes fade out', () => {
    const r = go(picking('display'), ev.count(), ev.start(screenTake), ev.engine('starting'), ev.engine('recording'), 1000, ev.draw())
    assert.ok(r.phase.kind === 'recording' && r.phase.drawing && escWanted(r.phase) && overlaysFor(r.phase) === 'backdrop')
    const off = go(r.state, 2000, ev.esc)
    assert.ok(off.phase.kind === 'recording' && !off.phase.drawing && off.phase.ink > 2000)
    assert.equal(overlaysFor(off.phase), 'backdrop')
    assert.equal(go(iphoneRecording(), ev.draw(true)).effects.length, 0) // no pen for an iPhone
  }],
  ['P15 ink fades, then the backdrop goes; the picker never opens over it (D18)', () => {
    const r = go(picking('display'), ev.count(), ev.start(screenTake), ev.engine('starting'), ev.engine('recording'), ev.draw(), 1000, ev.draw(false))
    const at = due(r.state)!
    assert.ok(at > 1000)
    assert.equal(go(r.state, at - 1, ev.tick).state, r.state)
    const faded = go(r.state, at, ev.tick)
    assert.equal(overlaysFor(faded.phase), 'none')
    assert.equal(go(faded.state, ev.pick('area')).state, faded.state)
  }],
  ['P16 paused: no pen, the pen goes off as it pauses', () => {
    const r = recordingArea()
    const drawing = go(r.state, ev.draw(), 50, ev.engine('paused'))
    assert.ok(drawing.phase.kind === 'recording' && drawing.phase.paused && !drawing.phase.drawing)
    assert.deepEqual(view(drawing.state), { kind: 'recording', paused: true })
    assert.equal(go(drawing.state, ev.draw(true)).effects.length, 0)
    assert.deepEqual(calls(go(drawing.state, ev.cmd('toggle-pause')).effects), ['resume'])
    assert.deepEqual(calls(go(r.state, ev.cmd('pause')).effects), ['pause'])
    assert.equal(go(r.state, ev.cmd('resume')).effects.length, 0)
  }],
  ['P17 stopping: one stop however often Finish is pressed; no cancel (O6)', () => {
    const s = go(recordingArea().state, ev.cmd('stop'))
    assert.equal(s.kind, 'stopping')
    assert.deepEqual(calls(s.effects), ['stop'])
    for (const e of [ev.cmd('stop'), ev.cmd('cancel'), ev.cmd('delete'), ev.record(), ev.esc]) assert.equal(go(s.state, e).effects.length, 0, e.type)
    assert.ok(widgetShown(s.state) && !takeKeys(s.phase))
    assert.equal(go(s.state, ev.engine('stopping')).kind, 'stopping')
  }],
  ['P18 finishing: the engine is idle and project.json is being written; still a take (D16)', () => {
    const f = go(recordingArea().state, ev.cmd('stop'), ev.engine('stopping'), ev.engine('idle', true))
    assert.ok(f.kind === 'finishing' && inTake(f.phase) && !helpersShown(f.phase))
    assert.equal(go(f.state, ev.finished).kind, 'idle')
    // Finished before the engine said idle: straight to idle.
    assert.equal(go(recordingArea().state, ev.cmd('stop'), ev.finished, ev.engine('idle')).kind, 'idle')
    assert.equal(go(recordingArea().state, ev.cmd('stop'), ev.engine('idle', false)).kind, 'idle')
  }],
  ['P19 a new take starts as a take at once (the shell closes the last result card then)', () => {
    assert.ok(inTake(go(picking(), ev.start()).phase))
  }],
  ['P20 a quit asked: nothing changes until it is decided', () => {
    const r = recordingArea()
    assert.equal(go(r.state, ev.quit(true)).phase, r.phase)
  }],
  ['P21 a quit decided: no new take, and a take given up ends at idle, not the picker', () => {
    const q = go(picking(), ev.count(), ev.quit(true), ev.start())
    assert.equal(q.kind, 'idle')
    assert.equal(calls(q.effects).length, 0)
    assert.equal(go(picking(), ev.count(), ev.start(), ev.quit(true), ev.esc).kind, 'idle')
    assert.equal(go(picking(), ev.count(), ev.start(), ev.quit(true), ev.fail()).phase.kind, 'failed')
    const f = go(picking(), ev.count(), ev.start(), ev.quit(true), ev.fail(), ev.dismissed)
    assert.equal(f.kind, 'idle')
  }],
  ['P22 an editor cancelled the quit: takes start again', () => {
    assert.equal(go(picking(), ev.quit(true), ev.quit(false), ev.start()).kind, 'launching')
  }],
  ['P23 an update restart is the work registry\'s: the phase keeps recording', () => {
    assert.equal(go(recordingArea().state, ev.quit(true)).kind, 'recording')
  }],
  ['P24 a failed start puts the picker back once the alert closes (D8), a permission opens onboarding', () => {
    const s = go(picking('window'), ev.count(), ev.start(), ev.engine('starting'), ev.fail())
    assert.equal(s.kind, 'failed')
    assert.deepEqual(calls(s.effects), ['start', 'cancel'])
    assert.ok(!helpersShown(s.phase) && overlaysFor(s.phase) === 'none' && !toolbarShown(s.phase))
    assert.deepEqual(go(s.state, ev.dismissed).phase, picking('window'))
    const p = go(picking(), ev.count(), ev.start(), ev.fail('screen'))
    assert.equal(p.kind, 'idle')
    assert.deepEqual(p.effects.slice(1), [{ call: 'cancel' }, { onboarding: 'screen' }])
    // The engine went idle first, then the rejection came.
    assert.deepEqual(go(picking(), ev.count(), ev.start(), ev.engine('starting'), ev.engine('idle'), ev.fail(), ev.dismissed).phase, picking())
  }],
  ['P25 a start that hangs: slow at 10 s, given up at 20 s (D4)', () => {
    const s = go(picking(), 0, ev.count(), ev.start(), ev.engine('starting'))
    assert.equal(due(s.state), SLOW)
    const slow = go(s.state, SLOW, ev.tick)
    assert.deepEqual(view(slow.state), { kind: 'starting', slow: true })
    assert.equal(due(slow.state), GIVE_UP)
    const gone = go(slow.state, GIVE_UP, ev.tick)
    assert.equal(gone.kind, 'failed')
    assert.deepEqual(calls(gone.effects), ['cancel'])
    const early = go(picking(), 0, ev.start(), SLOW - 1, ev.tick) // launching too, not before its time
    assert.deepEqual([view(early.state), calls(early.effects)], [{ kind: 'launching' }, ['start']])
  }],
  ['P26 a save that hangs: slow at 20 s, and it stays until the engine is done', () => {
    const s = go(recordingArea().state, 100, ev.cmd('stop'))
    assert.equal(due(s.state), 100 + GIVE_UP)
    const slow = go(s.state, 100 + GIVE_UP, ev.tick)
    assert.deepEqual(view(slow.state), { kind: 'stopping', slow: true })
    assert.equal(due(slow.state), null)
    assert.deepEqual(view(go(slow.state, ev.engine('idle', true)).state), { kind: 'finishing', slow: true })
  }],
  ['P27 every command is an engine call from main: no renderer in between (D5)', () => {
    const r = recordingArea()
    assert.deepEqual(calls(r.effects), ['start'])
    assert.deepEqual(calls(go(r.state, ev.cmd('restart')).effects), ['restart'])
    assert.deepEqual(calls(go(r.state, ev.cmd('cancel')).effects), ['cancel'])
  }],
  ['P28 an overlay that crashed mid-recording changes no phase (the shell reloads the backdrop)', () => {
    const r = recordingArea()
    assert.equal(go(r.state, ev.gone).state, r.state)
    assert.deepEqual(go(picking(), ev.count(), ev.gone).phase, picking()) // its countdown went with it
    assert.deepEqual(go(picking(), ev.drag(true), ev.gone).phase, picking()) // so did its drag
  }],
  ['P29 a display change during a countdown cancels it (D14)', () => {
    assert.deepEqual(go(picking('display'), ev.count(), ev.display).phase, picking('display'))
  }],
  ['P30 the controls setting applies at once, mid-take too (D19)', () => {
    const r = recordingArea()
    const off = go(r.state, ev.settings(false))
    assert.ok(!widgetShown(off.state))
    assert.ok(widgetShown(go(off.state, ev.settings(true)).state))
    assert.ok(widgetShown(go(r.state, ev.controls(false), ev.settings(false), ev.settings(true)).state)) // over a hide
    assert.ok(!widgetShown(go(initial, ev.settings(false), ev.record(), ev.count(), ev.start()).state))
  }],
  ['P31 hidden controls come back from the record shortcut, the menu bar, opening Grip (D21)', () => {
    const hidden = go(recordingArea().state, ev.controls(false))
    assert.ok(!widgetShown(hidden.state))
    for (const e of [ev.record(), ev.open(), ev.controls(true)]) {
      const back = go(hidden.state, e)
      assert.ok(widgetShown(back.state), e.type)
      assert.equal(back.effects.length, 0, `${e.type} only shows them`)
    }
    assert.deepEqual(calls(go(hidden.state, ev.record(), ev.record()).effects), ['stop'])
    // A new take shows them again.
    assert.ok(widgetShown(go(hidden.state, ev.cmd('stop'), ev.finished, ev.record(), ev.count(), ev.start()).state))
  }],
  ['P32 the lock screen: locked, the recording goes on (D22)', () => {
    const l = go(recordingArea().state, ev.lock(true))
    assert.ok(l.state.locked && l.kind === 'recording')
    assert.ok(!go(l.state, ev.lock(false)).state.locked)
  }],
  ['P33 opening Grip again shows the controls mid-take, and nothing over a countdown', () => {
    assert.ok(widgetShown(go(recordingArea().state, ev.settings(false), ev.open()).state))
    const c = go(picking(), ev.count())
    assert.equal(go(c.state, ev.open()).state, c.state)
    assert.equal(go(c.state, ev.record()).state, c.state)
  }],
  ['P34 a permission lost while recording waits for the take to end before onboarding (O4)', () => {
    const r = go(recordingArea().state, ev.fail('accessibility'))
    assert.ok(r.kind === 'recording' && !r.effects.length)
    const end = go(r.state, ev.cmd('stop'), ev.engine('idle', true), ev.finished)
    assert.equal(end.kind, 'idle')
    assert.deepEqual(end.effects.at(-1), { onboarding: 'accessibility' })
  }],
  ['P35 the save after a take is still a take until it is written: Esc and Delete never cut it', () => {
    const f = go(recordingArea().state, ev.cmd('stop'), ev.engine('idle', true))
    for (const e of [ev.esc, ev.cmd('cancel'), ev.cmd('delete'), ev.pick('area'), ev.open('area')]) assert.equal(go(f.state, e).effects.length, 0, e.type)
    assert.equal(go(f.state, ev.fail()).kind, 'idle') // a save that failed ends it, and says so
  }],
]
function iphoneRecording() {
  return go(picking('device'), ev.count(true, 'toolbar'), ev.start(iphone), ev.engine('starting'), ev.engine('recording')).state
}
for (const [name, check] of rows) test(`phase ${name}`, check)

test('phase: edge cases by phase (spec section 7)', () => {
  // The record shortcut while picking is a no-op; a drag ignores it.
  assert.equal(go(picking(), ev.record()).effects.length, 0)
  // Esc at 3, 2, 1, and Esc after starting, before recording: back to the picker, the take cancelled.
  assert.deepEqual(go(picking(), ev.count(), ev.esc).phase, picking())
  const esc = go(picking(), ev.count(), ev.start(), ev.engine('starting'), ev.esc)
  assert.deepEqual([esc.kind, calls(esc.effects)], ['picking', ['start', 'cancel']])
  // Cancel then stop: cancel wins; stop then cancel: cancel wins too, and nothing stops.
  assert.deepEqual(calls(go(picking(), ev.start(), ev.engine('starting'), ev.cmd('cancel'), ev.cmd('stop')).effects), ['start', 'cancel'])
  assert.deepEqual(calls(go(picking(), ev.start(), ev.engine('starting'), ev.cmd('stop'), ev.cmd('cancel'), ev.engine('idle')).effects), ['start', 'cancel'])
  // The lock screen during a countdown cancels it: it would start on a locked screen.
  assert.deepEqual(go(picking(), ev.count(), ev.lock(true)).phase, picking())
  // A permission revoked between the picker and the start: the picker goes before onboarding shows.
  const p = go(picking(), ev.count(), ev.start(), ev.engine('starting'), ev.fail('screen'))
  assert.equal(p.kind, 'idle')
  // Delete asks once, however often its shortcut repeats; Keep changes nothing.
  const r = recordingArea()
  const ask = go(r.state, ev.cmd('delete'), ev.cmd('delete'))
  assert.deepEqual(ask.effects, [{ ask: 'delete' }])
  assert.deepEqual(calls(go(ask.state, ev.answer(true)).effects), ['cancel'])
  assert.equal(go(ask.state, ev.answer(false)).effects.length, 0)
  assert.equal(go(r.state, ev.answer(true)).effects.length, 0) // an answer after it ended
  // The tray click or record shortcut mid-take does what the controls would (O6).
  assert.deepEqual(calls(go(r.state, ev.record()).effects), ['stop'])
  assert.deepEqual(calls(go(picking(), ev.start(), ev.engine('starting'), ev.record()).effects), ['start', 'cancel'])
  // A failed restart ends the take (N1).
  assert.equal(go(r.state, ev.cmd('restart'), ev.engine('idle')).kind, 'idle')
  // A restart opens the take again: it stays a recording.
  assert.equal(go(r.state, ev.cmd('restart'), ev.engine('starting'), ev.engine('recording')).kind, 'recording')
  // A stop that did not take brings the controls back.
  assert.equal(go(r.state, ev.cmd('stop'), ev.engine('recording')).kind, 'recording')
  // Two failures: the first alert stays the one up.
  const twice = go(picking(), ev.fail(), ev.fail())
  assert.equal(twice.effects.length, 1)
  // Every event is legal in every phase.
  const phases: Phase[] = [initial.phase, { kind: 'toolbar' }, picking(), picking('area', true), go(picking(), ev.count()).phase, go(picking(), ev.start()).phase, go(picking(), ev.start(), ev.engine('starting')).phase, r.phase, go(r.state, ev.cmd('stop')).phase, go(r.state, ev.cmd('stop'), ev.engine('idle', true)).phase, go(picking(), ev.fail()).phase, presenting(), presenting(true)]
  const every: Event[] = [ev.present, ev.through(true), ev.through(false), ev.open(), ev.open('area'), ev.record(), ev.pick('window'), ev.pick(null), ev.esc, ev.close, ev.drag(true), ev.drag(false), ev.count(), ev.count(false), ev.count(true, 'toolbar'), ev.start(), ev.finished, ev.fail(), ev.fail('screen'), ev.dismissed, ev.answer(true), ev.answer(false), ev.draw(), ev.draw(false), ev.controls(false), ev.controls(true), ev.settings(false), ev.display, ev.gone, ev.lock(true), ev.lock(false), ev.quit(true), ev.quit(false), ev.tick]
  for (const st of ['idle', 'starting', 'recording', 'paused', 'stopping'] as RecState[]) every.push(ev.engine(st), ev.engine(st, true))
  for (const c of ['stop', 'pause', 'resume', 'toggle-pause', 'cancel', 'restart', 'delete'] as Command[]) every.push(ev.cmd(c))
  for (const ph of phases) for (const e of every) assert.ok(reduce({ ...initial, phase: ph }, e, 0).state, `${e.type} in ${ph.kind}`)
})

test('phase: reproduction scenarios that are pure (spec 10.3)', () => {
  // 1. Esc in the gap: the engine never records, the picker is back.
  const one = go(picking(), ev.count(), ev.start(), ev.esc, ev.engine('starting'), ev.engine('recording'))
  assert.deepEqual([one.phase, calls(one.effects)], [picking(), ['start', 'cancel', 'cancel']])
  // 2. Esc 100 ms after starting.
  assert.deepEqual(go(picking(), 0, ev.count(), ev.start(), ev.engine('starting'), 100, ev.esc).phase, picking())
  // 3. A start that hangs, Finish pressed: given up at 20 s, the toolbar alone once the alert closes.
  const three = go(picking(), 0, ev.count(), ev.start(), ev.engine('starting'), ev.cmd('stop'), SLOW, ev.tick, GIVE_UP, ev.tick, ev.dismissed)
  assert.equal(three.kind, 'toolbar')
  // 4. The same during a quit: nothing to go back to.
  assert.equal(go(picking(), 0, ev.start(), ev.engine('starting'), ev.quit(true), ev.cmd('stop'), SLOW, ev.tick, GIVE_UP, ev.tick, ev.dismissed).kind, 'idle')
  // 5. Controls hidden, the record shortcut brings them back.
  assert.ok(widgetShown(go(recordingArea().state, ev.controls(false), ev.record()).state))
  // 6. An area recording through a display change: still its backdrop.
  assert.equal(overlaysFor(go(recordingArea().state, ev.display).phase), 'backdrop')
  // 7. The counting display removed: the countdown is over, the picker back.
  assert.deepEqual(go(picking(), ev.count(), ev.display).phase, picking())
  // 8. A drag on an overlay that went away: no drag left.
  assert.deepEqual(go(picking(), ev.drag(true), ev.gone).phase, picking())
  // 9. The toolbar hides while a drag moves and comes back after.
  assert.deepEqual([true, false, true], [picking(), go(picking(), ev.drag(true)).phase, go(picking(), ev.drag(true), ev.drag(false)).phase].map(toolbarShown))
  // 10. ↩ during a drag starts nothing.
  assert.equal(go(picking(), ev.drag(true), ev.start()).effects.length, 0)
  // 11. Quit while it saves: a take, which the quit prompt names.
  assert.ok(inTake(go(recordingArea().state, ev.cmd('stop'), ev.engine('idle', true)).phase))
  // 12. A start that fails after starting: the picker back once the alert closes.
  assert.deepEqual(go(picking('area'), ev.count(), ev.start(), ev.engine('starting'), ev.fail(), ev.dismissed).phase, picking())
})

test('phase: presenting takes one display, and gives Esc to the app under it with the mouse', () => {
  // From nothing, the toolbar, or a pick; never once a take is on its way.
  for (const from of [initial.phase, { kind: 'toolbar' } as Phase, picking()]) assert.deepEqual(go(from, ev.present).phase, presenting())
  assert.equal(go(picking(), ev.count(), ev.present).kind, 'counting')
  assert.equal(go(recordingArea().state, ev.present).kind, 'recording')
  // Its own overlay, no toolbar, no camera bubble or notes.
  assert.deepEqual([overlaysFor(presenting()), toolbarShown(presenting()), helpersShown(presenting())], ['present', false, false])
  // Esc closes it, but not while the live screen has the mouse: the key is that app's.
  assert.deepEqual([escWanted(presenting()), escWanted(presenting(true))], [true, false])
  assert.deepEqual(go(presenting(), ev.through(true)).phase, presenting(true))
  assert.equal(go(presenting(), ev.through(true), ev.through(false), ev.esc).kind, 'idle')
  // The record shortcut is the way out then; opening Grip again changes nothing.
  assert.equal(go(presenting(true), ev.record()).kind, 'idle')
  assert.deepEqual(go(presenting(true), ev.open(), ev.open('area')).phase, presenting(true))
  // Capture goes to the toolbar alone; Close, a display change, and a crashed page end it.
  assert.equal(go(presenting(), ev.pick(null)).kind, 'toolbar')
  for (const e of [ev.close, ev.display, ev.gone]) assert.equal(go(presenting(), e).kind, 'idle', e.type)
})

test('phase: the toolbar shows while picking, not counting down on an overlay, not dragging (8.5)', () => {
  for (const counting of [false, true])
    for (const dragging of [false, true]) {
      const p = counting ? go(picking('area', dragging), ev.count()).phase : picking('area', dragging)
      assert.equal(toolbarShown(p), !counting && !dragging, `counting ${counting}, dragging ${dragging}`)
    }
})

test('display arrangement: only real changes rebuild the picker', () => {
  const workArea = { x: 0, y: 33, width: 1512, height: 949 }
  const display = { id: 1, bounds: { x: 0, y: 0, width: 1512, height: 982 }, workArea, scaleFactor: 2, rotation: 0 }
  const now = arrangement([display])
  // The Dock or menu bar changing the work area is the burst macOS sends all the time.
  const docked = { ...display, workArea: { ...workArea, height: 870 } }
  assert.equal(arrangement([docked]), now)
  assert.notEqual(arrangement([{ ...display, scaleFactor: 1 }]), now)
  assert.notEqual(arrangement([{ ...display, bounds: { x: 0, y: 0, width: 1728, height: 1117 } }]), now)
  assert.notEqual(arrangement([display, { ...display, id: 2 }]), now)
})

test('overlays loaded ahead serve only as one per display, each at its bounds', () => {
  const a = { id: 1, bounds: { x: 0, y: 0, width: 1512, height: 982 } }
  const b = { id: 2, bounds: { x: 1512, y: -200, width: 2560, height: 1440 } }
  assert.ok(onePer([b, a], [a, b]))
  assert.ok(!onePer([a], [a, b]), 'a monitor plugged in since has none')
  assert.ok(!onePer([a, b], [a]), 'one unplugged since, its overlay parked on the display left')
  assert.ok(!onePer([a, { ...b, bounds: { ...b.bounds, x: 200, y: 100 } }], [a, b]), 'moved')
  assert.ok(!onePer([a, { ...a, id: 2 }], [a, b]), 'two for one display')
  assert.ok(!onePer([a, a], [a, b]), 'twice for one display')
})

test('launches that start together take turns at the single-instance lock', async () => {
  // Chromium's lock lets two simultaneous launches both win, or drops the arguments of one.
  const root = mkdtempSync(join(tmpdir(), 'studio turns #1 ✨ '))
  const file = join(root, 'userdata', 'launch.lock')
  const launch = `import { inTurn } from ${JSON.stringify(join(import.meta.dirname, 'url.ts'))}
    const [start, end] = inTurn(${JSON.stringify(file)}, () => {
      const start = Date.now()
      while (Date.now() - start < 150); // a slow singleton handoff
      return [start, Date.now()]
    })
    console.log(start, end)`
  const runs = await Promise.all([1, 2, 3, 4].map(() => promisify(execFile)(process.execPath, ['--input-type=module', '-e', launch])))
  const turns = runs.map((r) => r.stdout.trim().split(' ').map(Number)).sort((a, b) => a[0] - b[0])
  for (let i = 1; i < turns.length; i++) assert.ok(turns[i][0] >= turns[i - 1][1], `launch ${i} overlapped: ${JSON.stringify(turns)}`)
  assert.equal(inTurn(join(root, 'userdata', 'launch.lock', 'not a dir'), () => 'ran'), 'ran', 'an unlockable file never blocks a launch')
  rmSync(root, { recursive: true, force: true })
})

test('screenshots carry their pixel density, like the ones macOS takes', () => {
  const chunk = (type: string, data: number[]) => {
    const b = Buffer.alloc(12 + data.length)
    b.writeUInt32BE(data.length)
    b.write(type, 4, 'latin1')
    Buffer.from(data).copy(b, 8)
    return b
  }
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const png = Buffer.concat([sig, chunk('IHDR', Array(13).fill(1)), chunk('pHYs', Array(9).fill(0)), chunk('IDAT', [1, 2, 3]), chunk('IEND', [])])
  const out = withScale(png, 2)
  const types: string[] = []
  for (let i = 8; i < out.length; i += 12 + out.readUInt32BE(i)) types.push(out.toString('latin1', i + 4, i + 8))
  assert.deepEqual(types, ['IHDR', 'pHYs', 'IDAT', 'IEND']) // the old density replaced, right after the header
  const phys = 8 + 25
  assert.equal(out.readUInt32BE(phys + 8), 5669) // 144 dpi
  assert.equal(out.readUInt8(phys + 16), 1)
  assert.deepEqual([...out.subarray(out.length - 12 - 15, out.length - 12)].slice(8, 11), [1, 2, 3])
  // Read back: its size from the header, the density as the display scale it was taken at.
  const ihdr = (w: number, h: number) => chunk('IHDR', [...Buffer.from([0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255]), 8, 6, 0, 0, 0])
  const shot = Buffer.concat([sig, ihdr(2400, 1480), chunk('IDAT', [1]), chunk('IEND', [])])
  assert.deepEqual(pngInfo(withScale(shot, 2)), { width: 2400, height: 1480, scale: 2 })
  assert.deepEqual(pngInfo(shot), { width: 2400, height: 1480, scale: 1 }, 'no density: 1x')
  assert.equal(pngInfo(Buffer.from('GIF89a, not a PNG at all, no header')), null)
})

test('the menu bar export ring fills clockwise from 12 o\'clock', () => {
  const alpha = (img: Buffer, x: number, y: number) => img[(y * 36 + x) * 4 + 3]
  const right = [32, 18], left = [3, 18], top = [18, 3], center = [18, 18] // on the ring at 2x, and the dot
  const quarter = ring(36, 0.25), half = ring(36, 0.5), none = ring(36, 0)
  assert.equal(alpha(none, center[0], center[1]), 255) // the record dot always shows
  assert.ok(alpha(none, top[0], top[1]) < 100) // nothing done: only the faint track
  assert.ok(alpha(half, right[0], right[1]) > 200) // 3 o'clock is done at a half
  assert.ok(alpha(half, left[0], left[1]) < 100) // 9 o'clock is not
  assert.ok(alpha(quarter, top[0], top[1]) > 200)
  assert.equal(alpha(quarter, 0, 0), 0) // corners stay clear
  assert.equal(ring(18, 0.4).length, 18 * 18 * 4)
})

test('what is new in an update, from GitHub release notes', () => {
  const li = (title: string, n: number) =>
    `<li>${title} by <a class="user-mention notranslate" href="https://github.com/szymeo">@szymeo</a> in <a class="issue-link js-issue-link" href="https://github.com/bestboystudio/grip/pull/${n}">#${n}</a></li>`
  const note = (...items: string[]) => `<h2>What&#39;s Changed</h2>\n<ul>\n${items.join('\n')}\n</ul>\n<p><strong>Full Changelog</strong>: <a href="x"><tt>v0.36.0...v0.36.1</tt></a></p>`
  // Newest release first, as electron-updater lists them; chores and docs are no news to a user.
  const notes = [
    { version: '0.36.2', note: note(li('fix(app-shell): one-modifier shortcuts &amp; live keys', 88), li('chore(site): new hero', 89)) },
    { version: '0.36.1', note: note(li('feat(compositor)!: redraw every wallpaper, preview on hover', 86), li('docs: say what “café” means', 90)) },
    { version: '0.36.0', note: null },
  ]
  assert.deepEqual(whatsNew(notes), ['One-modifier shortcuts & live keys', 'Redraw every wallpaper, preview on hover'])
  // One release's notes come as a string; a title that ships twice shows once; a long list is cut.
  assert.deepEqual(whatsNew(note(li('perf: open huge projects at once', 1), li('fix: Demo #1 ✨ café exports', 2), li('perf: open huge projects at once', 3))), ['Open huge projects at once', 'Demo #1 ✨ café exports'])
  assert.deepEqual(whatsNew(note(...[1, 2, 3, 4, 5, 6, 7].map((n) => li(`fix: bug ${n}`, n))), 3), ['Bug 1', 'Bug 2', 'Bug 3'])
  // A squash commit's title, and notes GitHub left empty.
  assert.deepEqual(whatsNew('<ul><li>feat(agents): record a demo of every change (#84)</li></ul>'), ['Record a demo of every change'])
  assert.deepEqual(whatsNew(''), [])
  assert.deepEqual(whatsNew(null), [])
})
