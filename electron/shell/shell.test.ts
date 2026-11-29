import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inTurn, parseLaunch, parseGripUrl } from './url.ts'
import { plainError } from './errors.ts'
import { areaOf, arrangement, fit, inPlaceOf, place, reachable, spotOn, under, underCamera } from './bounds.ts'
import { hold, release } from './session.ts'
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
  assert.match(plainError(Object.assign(new Error('404 \n"method: GET"\nHeaders: {}'), { statusCode: 404 })).message, /Try again later/)
  assert.match(plainError('Unable to find latest version on GitHub, please ensure a production release exists: HttpError: 404 \n"method: GET"').message, /Try again later/)
  // Unknown errors keep their text without the IPC wrapper; nothing becomes empty.
  assert.equal(plainError("Error invoking remote method 'recording:start': Error: camera busy").message, 'camera busy.')
  assert.equal(plainError(undefined).message, 'Something went wrong. Try again.')
  // A plain number inside a word or file name is not a status code.
  assert.equal(plainError('take-34.mov failed').message, 'take-34.mov failed.')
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

test('finish or delete while the engine starts runs once it records', () => {
  // Finish clicked twice while starting: one stop, sent when recording begins.
  let held = hold(hold(null, 'stop'), 'stop')
  assert.deepEqual(release(held, 'starting'), [null, 'stop'])
  assert.deepEqual(release(held, 'recording'), ['stop', null])
  // Delete wins over Finish, in either order.
  assert.equal(hold(hold(null, 'stop'), 'cancel'), 'cancel')
  assert.equal(hold(hold(null, 'cancel'), 'stop'), 'cancel')
  // The start failed: there is nothing to stop, and nothing stays held for the next take.
  held = hold(null, 'cancel')
  assert.deepEqual(release(held, 'idle'), [null, null])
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
