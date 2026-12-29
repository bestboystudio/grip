// Bundle lifecycle on a real file system: unique and hostile names, atomic save with backup,
// migration refusal, rename, recovery of interrupted recordings, import, thumbnails, recents, presets.
// Needs ffmpeg (as does the fixture generator). Software H.264: VideoToolbox can stall when another
// process holds the hardware encoder, which would hang the suite.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, readFile, readdir, writeFile, rm, truncate, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { autoLook, createProject, PROJECT_VERSION } from '../src/shared/project.ts'
import { createBundle, followFile, importVideo, openBundle, readProject, recentProjects, recoverBundles, renameBundle, sanitizeName, saveProject, saveThumbnail, updateProject, updateRecent, writeNewRecording, writeProject } from './projects.ts'
import { applyPreset, deletePreset, exportPreset, importPreset, listPresets, renamePreset, savePreset } from './presets.ts'
import { begin } from './work.ts'
import { setLogSink } from './log.ts'

setLogSink(() => {})

const root = await mkdtemp(join(tmpdir(), 'studio #1 ✨ café '))
// A stuck encoder is killed, not waited on: a synchronous call keeps the test's timeout from firing.
const ff = (...args: string[]) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { timeout: 60_000, killSignal: 'SIGKILL' })
const media = join(root, 'media')
await mkdir(media)
ff('-f', 'lavfi', '-i', 'testsrc2=s=320x200:r=30:d=2', '-f', 'lavfi', '-i', 'sine=f=440:d=2:sample_rate=48000', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', join(media, 'Clip #2 ✨ é.mov'))
ff('-f', 'lavfi', '-i', 'sine=f=440:d=3:sample_rate=44100', '-ac', '2', '-c:a', 'aac', join(media, 'mic.m4a'))
ff('-f', 'lavfi', '-i', 'testsrc2=s=640x400:r=30:d=6', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-g', '30', '-movflags', '+frag_keyframe+empty_moov+default_base_moof', join(media, 'screen.mp4'))
ff('-f', 'lavfi', '-i', 'testsrc2=s=320x200:r=30:d=1', '-c:v', 'prores_ks', join(media, 'prores.mov'))
ff('-f', 'lavfi', '-i', 'testsrc2=s=320x200:d=1', '-frames:v', '1', join(media, 'thumb.png'))

const sources = { duration: 4, screen: { file: 'sources/screen.mp4', width: 640, height: 400, fps: 30, scale: 2 } }
const json = async (path: string) => JSON.parse(await readFile(path, 'utf8'))

test('new bundles get unique names, even when created concurrently', async () => {
  const dir = join(root, 'unique')
  const names = []
  for (let i = 0; i < 3; i++) names.push(basename(await createBundle('Recording', dir), '.grip'))
  assert.deepEqual(names, ['Recording', 'Recording 2', 'Recording 3'])
  const many = await Promise.all(Array.from({ length: 12 }, () => createBundle('Same', dir)))
  assert.equal(new Set(many).size, 12)
  for (const b of many) assert.ok((await stat(join(b, 'sources'))).isDirectory())
})

test('hostile names round-trip; separators and hidden-file dots are sanitized', async () => {
  const dir = join(root, 'hostile')
  const name = 'Demo #1 ✨ café & 50% "quotes" 👩‍👩‍👧'
  const bundle = await createBundle(name, dir)
  assert.equal(basename(bundle), `${name}.grip`)
  await writeProject(bundle, createProject(name, sources))
  assert.equal((await readProject(bundle)).name, name)
  assert.equal(sanitizeName('Q4/plan: v2'), 'Q4-plan- v2')
  assert.equal(sanitizeName('  ..hidden  '), 'hidden')
  assert.equal(sanitizeName('a\u0000b\nc'), 'abc')
  assert.equal(sanitizeName('/'), '-')
  assert.equal(sanitizeName(' .. '), 'Untitled')
  assert.equal(sanitizeName('café'), 'café') // NFD in, NFC out
  const long = sanitizeName('👩‍👩‍👧'.repeat(100))
  assert.ok(Buffer.byteLength(long) <= 200 && /^(👩‍👩‍👧)+$/u.test(long), 'truncated on a grapheme boundary')
  assert.equal(basename(await createBundle(long, dir)), `${long}.grip`)
})

test('save keeps the previous version; a damaged project.json opens from the backup', async () => {
  const bundle = await createBundle('Saves', join(root, 'saves'))
  const v1 = createProject('Saves', sources)
  await writeProject(bundle, v1)
  await writeProject(bundle, { ...v1, playhead: 2 })
  assert.equal((await json(join(bundle, 'project.json'))).playhead, 2)
  assert.equal((await json(join(bundle, 'project.json.bak'))).playhead, 0)
  assert.deepEqual((await readdir(bundle)).sort(), ['project.json', 'project.json.bak', 'sources'])
  await writeFile(join(bundle, 'project.json'), '{"version": 1, "na')
  assert.equal((await readProject(bundle)).playhead, 0)
  await writeProject(bundle, { ...v1, playhead: 3 }) // a damaged file never replaces a good backup
  assert.equal((await json(join(bundle, 'project.json.bak'))).playhead, 0)
  await assert.rejects(writeProject(bundle, { ...v1, clips: [{ id: 'x', start: 1, end: 0, speed: 1, volume: 1 }] }), /Invalid project: clips\[0\]/)
})

test('a stale editor save never undoes sources patched in the main process', async () => {
  const bundle = await createBundle('Patched', join(root, 'patched'))
  const editorCopy = createProject('Patched', { ...sources, camera: { file: 'sources/camera.mp4', width: 1280, height: 720, fps: 30, scale: 1 } })
  await writeProject(bundle, editorCopy)
  await updateProject(bundle, (p) => (p.sources.camera!.matte = 'sources/matte.mp4')) // camera analysis finishes
  await saveProject(bundle, { ...editorCopy, playhead: 2 }) // autosave from the editor's older copy
  const p = await readProject(bundle)
  assert.equal(p.sources.camera?.matte, 'sources/matte.mp4')
  assert.equal(p.playhead, 2)
})

test('a project from a newer app is refused, never replaced by its older backup', async () => {
  const bundle = await createBundle('Newer', join(root, 'newer'))
  await writeProject(bundle, createProject('Newer', sources))
  await writeFile(join(bundle, 'project.json'), JSON.stringify({ ...createProject('Name inside the file', sources), version: PROJECT_VERSION + 1 }))
  await writeFile(join(bundle, 'project.json.bak'), JSON.stringify(createProject('Newer', sources)))
  await assert.rejects(readProject(bundle), /“Newer” was saved by a newer version of Grip\. Update Grip to open it\./)
})

test('open clamps the playhead and drops assets that are gone', async () => {
  const bundle = await createBundle('Assets', join(root, 'assets'))
  const p = createProject('Assets', sources)
  p.playhead = 99
  p.style.background = { kind: 'image', file: 'assets/gone.jpg' }
  p.style.camera.lut = 'assets/gone.cube'
  await writeProject(bundle, p)
  const r = await readProject(bundle)
  assert.equal(r.playhead, 4)
  assert.deepEqual(r.style.background, createProject('', sources).style.background)
  assert.equal(r.style.camera.lut, undefined)
  p.style.camera.lut = 'grade:warm' // a built-in grade is not a file
  await writeProject(bundle, p)
  assert.equal((await readProject(bundle)).style.camera.lut, 'grade:warm')
})

test('rename handles collisions, case-only changes, and later saves to the old path', async () => {
  const dir = join(root, 'rename')
  const a = await createBundle('Alpha', dir)
  await createBundle('Beta ✨', dir)
  await writeProject(a, createProject('Alpha', sources))
  const b = await renameBundle(a, 'Beta ✨')
  assert.equal(basename(b), 'Beta ✨ 2.grip')
  assert.equal((await readProject(b)).name, 'Beta ✨ 2')
  await writeProject(a, { ...createProject('x', sources), playhead: 1 }) // stale path follows the move
  assert.equal((await readProject(b)).playhead, 1)
  // Media read by a stale path (an export started before the rename) follows it too.
  assert.equal(followFile(join(a, 'sources/screen.mp4')), join(b, 'sources/screen.mp4'))
  assert.equal(followFile('/elsewhere/x.grip/sources/screen.mp4'), '/elsewhere/x.grip/sources/screen.mp4')
  const c = await renameBundle(b, 'beta ✨ 2')
  assert.equal(basename(c), 'beta ✨ 2.grip')
  assert.ok((await readdir(dir)).includes('beta ✨ 2.grip'))
  assert.equal(await renameBundle(c, 'beta ✨ 2'), c)
  // The old name stays taken this session, in any case: work begun before the rename still writes to
  // it, and must reach the renamed bundle, never a new one that took the name.
  assert.equal(basename(await createBundle('alpha', dir)), 'alpha 2.grip')
  await writeProject(a, { ...createProject('x', sources), playhead: 2 })
  assert.equal((await readProject(c)).playhead, 2)
  assert.deepEqual((await readdir(dir)).sort(), ['Beta ✨.grip', 'alpha 2.grip', 'beta ✨ 2.grip'])
  // Renamed back, it has its own name again.
  assert.equal(await renameBundle(c, 'Alpha'), a)
  assert.equal((await readProject(a)).playhead, 2)
})

test('an interrupted recording is rebuilt from the files on disk', async () => {
  const dir = join(root, 'recover')
  const crashed = await createBundle('Crashed #1 ✨', dir)
  const src = join(crashed, 'sources')
  execFileSync('cp', [join(media, 'screen.mp4'), join(media, 'mic.m4a'), src])
  await truncate(join(src, 'screen.mp4'), Math.floor((await stat(join(src, 'screen.mp4'))).size * 0.6)) // torn mid-fragment
  await writeFile(join(src, 'events.jsonl'), '{"t":0.1,"type":"move","x":1,"y":2}\n{"t":0.2,"ty')
  const empty = await createBundle('Empty', dir) // crashed before any data: nothing to recover
  const cutImport = await createBundle('Cut import', dir) // crashed mid-copy or mid-conversion
  await writeFile(join(cutImport, 'sources', 'screen.part.mov'), 'half a video')
  const odd = await createBundle('Odd', dir) // something we did not write: never deleted
  await writeFile(join(odd, 'notes.txt'), 'mine')
  const fine = await createBundle('Fine', dir)
  await writeProject(fine, createProject('Fine', sources))
  const fromBak = await createBundle('Backup', dir)
  await writeFile(join(fromBak, 'project.json.bak'), JSON.stringify({ ...createProject('Backup', sources), playhead: 3 }))

  const found = await recoverBundles(dir)
  assert.deepEqual(found.map((r) => r.name).sort(), ['Backup', 'Crashed #1 ✨'])
  const screen = await readFile(join(src, 'screen.mp4'))
  const boxes: string[] = []
  for (let at = 0, size = 0; at + 8 <= screen.length; at += size) {
    size = screen.readUInt32BE(at)
    size = size === 1 ? Number(screen.readBigUInt64BE(at + 8)) : size || screen.length - at
    boxes.push(screen.toString('latin1', at + 4, at + 8))
  }
  // Repaired into a regular MP4; native/src/capture/recover.rs tests that it keeps every whole sample.
  assert.deepEqual(boxes.filter((b) => b === 'moov' || b === 'moof'), ['moov'], `${boxes}`)
  const p = await readProject(crashed)
  assert.equal(p.name, 'Crashed #1 ✨')
  assert.ok(p.sources.duration >= 3 && p.sources.duration < 6, `duration ${p.sources.duration}`)
  assert.deepEqual({ ...p.sources.screen, scale: 0 }, { file: 'sources/screen.mp4', width: 640, height: 400, fps: 30, scale: 0 })
  assert.deepEqual(p.sources.mic, { file: 'sources/mic.m4a', channels: 2, sampleRate: 44100 })
  assert.equal(p.sources.events, 'sources/events.jsonl')
  assert.equal(p.sources.camera, undefined)
  assert.deepEqual(p.clips.map((c) => [c.start, c.end]), [[0, p.sources.duration]])
  assert.equal((await readProject(fromBak)).playhead, 3)
  assert.equal(await stat(empty).catch(() => null), null, 'a take with no media is removed')
  assert.equal(await stat(cutImport).catch(() => null), null, 'an import cut off mid-copy is removed')
  assert.ok((await stat(join(odd, 'notes.txt'))).isFile())
  assert.deepEqual(await recoverBundles(dir), [])
})

test('open rebuilds a damaged project from its recording, keeping the damaged file', async () => {
  const dir = join(root, 'damaged')
  const bundle = await createBundle('Damaged #1 ✨', dir)
  execFileSync('cp', [join(media, 'screen.mp4'), join(bundle, 'sources')])
  await writeFile(join(bundle, 'project.json'), '{"version": 1, "na') // torn by a disk error or a sync tool; no backup
  const { project, notice } = await openBundle(bundle)
  assert.equal(project?.sources.screen?.file, 'sources/screen.mp4')
  assert.match(notice ?? '', /rebuilt it from the recording/)
  assert.equal(await readFile(join(bundle, 'project.json.damaged'), 'utf8'), '{"version": 1, "na')
  assert.equal((await openBundle(bundle)).notice, undefined) // opens normally from now on

  await writeFile(join(bundle, 'project.json'), JSON.stringify({ ...createProject('x', sources), clips: [{ id: 'a', start: 3, end: 1, speed: 1, volume: 1 }] }))
  await writeFile(join(bundle, 'project.json.bak'), 'garbage')
  assert.ok((await openBundle(bundle)).project, 'invalid edits and a damaged backup: rebuilt too')

  await writeFile(join(bundle, 'project.json'), JSON.stringify({ ...createProject('x', sources), version: PROJECT_VERSION + 1 }))
  await assert.rejects(openBundle(bundle), /newer version of Grip/) // never rebuilt over
  await rm(join(bundle, 'project.json'))
  await writeFile(join(bundle, 'project.json.bak'), JSON.stringify({ ...createProject('x', sources), version: PROJECT_VERSION + 1 }))
  await assert.rejects(openBundle(bundle), /newer version of Grip/)
})

test('a finished recording opens already directed: auto zooms from its clicks', async () => {
  const bundle = await createBundle('Take #1 ✨', join(root, 'new'))
  const lines = [{ t: 0, type: 'move', x: 100, y: 100 }]
  for (const t of [1, 1.4, 1.8]) lines.push({ t, type: 'down', x: 320, y: 200, button: 'left' } as never, { t: t + 0.05, type: 'up', x: 320, y: 200, button: 'left' } as never)
  const jsonl = lines.map((l) => JSON.stringify(l)).join('\n')
  await writeFile(join(bundle, 'sources', 'events.jsonl'), jsonl)
  // A 27" display: its text needs 1.65x to read. The clicks sit at (320, 200) of its 5120 x 2880 px.
  const large = { ...sources, screen: { ...sources.screen, width: 5120, height: 2880 }, events: 'sources/events.jsonl' }
  const p = await writeNewRecording(bundle, large)
  assert.ok(p.zooms.length >= 1 && p.zooms.every((z) => z.auto && z.enabled && z.start < 1 && z.end > 1.8), JSON.stringify(p.zooms))
  assert.ok(p.style.autoZoom.level === 1.65 && p.zooms.every((z) => z.level === 1.65 && !z.mode), 'as deep as its text needs, with no lens')
  assert.deepEqual((await readProject(bundle)).zooms, p.zooms)
  const glassBundle = await createBundle('Glass', join(root, 'new'))
  await writeFile(join(glassBundle, 'sources', 'events.jsonl'), jsonl)
  const glass = await writeNewRecording(glassBundle, large, { readable: 26, zoomLook: autoLook('glass') })
  assert.ok(glass.style.autoZoom.level === 2.65 && glass.zooms.length >= 1 && glass.zooms.every((z) => z.mode === 'loupe' && z.level === 2.65), `the style and the strength from Settings: ${JSON.stringify(glass.zooms)}`)
  const wideBundle = await createBundle('Wide', join(root, 'new'))
  await writeFile(join(wideBundle, 'sources', 'events.jsonl'), jsonl)
  const wide = await writeNewRecording(wideBundle, { ...sources, events: 'sources/events.jsonl' })
  assert.ok(wide.style.autoZoom.enabled && wide.style.autoZoom.level === 1 && !wide.zooms.length, 'a 320 x 200 pt screen reads as it is: it plays wide')
  const offBundle = await createBundle('Off', join(root, 'new'))
  await writeFile(join(offBundle, 'sources', 'events.jsonl'), jsonl)
  const off = await writeNewRecording(offBundle, { ...sources, events: 'sources/events.jsonl' }, { autoZoom: false })
  assert.ok(!off.style.autoZoom.enabled && !off.zooms.length, 'auto zoom turned off in settings: no zooms')
  const quiet = await writeNewRecording(await createBundle('Quiet', join(root, 'new')), sources) // no events: no zooms, no error
  assert.deepEqual(quiet.zooms, [])
})

test('import clones an .mp4/.mov into a new bundle', async () => {
  const dir = join(root, 'import')
  const file = join(media, 'Clip #2 ✨ é.mov')
  const bundle = await importVideo(file, dir)
  assert.equal(basename(bundle), 'Clip #2 ✨ é.grip')
  const p = await readProject(bundle)
  assert.equal(p.sources.imported, true)
  assert.deepEqual(p.sources.screen, { file: 'sources/screen.mov', width: 320, height: 200, fps: 30, scale: 1 })
  assert.deepEqual(p.sources.mic, { file: 'sources/screen.mov', channels: 1, sampleRate: 48000 })
  assert.equal(p.sources.events, undefined)
  assert.ok(Math.abs(p.sources.duration - 2) < 0.1)
  assert.ok((await readFile(join(bundle, 'sources/screen.mov'))).equals(await readFile(file)))
  assert.equal(basename(await importVideo(file, dir)), 'Clip #2 ✨ é 2.grip')
  await assert.rejects(importVideo(join(media, 'mic.m4a'), dir), /imports \.mp4 and \.mov/)
  await assert.rejects(importVideo(join(media, 'missing.mp4'), dir), /was not found/)
  await writeFile(join(media, 'junk.mp4'), 'not a video')
  await assert.rejects(importVideo(join(media, 'junk.mp4'), dir), /cannot read “junk\.mp4”/)
  await writeFile(join(media, 'cut.mp4'), (await readFile(join(media, 'screen.mp4'))).subarray(0, 300)) // header only
  await assert.rejects(importVideo(join(media, 'cut.mp4'), dir), /cannot read “cut\.mp4”. It may be damaged/)
  assert.deepEqual((await readdir(dir)).sort(), ['Clip #2 ✨ é 2.grip', 'Clip #2 ✨ é.grip']) // failures leave nothing behind
})

test('import converts what the editor cannot decode; a rotated video keeps its upright size', async () => {
  const dir = join(root, 'convert')
  const codecs = (file: string) => execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name', '-of', 'csv=p=0', file], { encoding: 'utf8' }).split('\n').filter(Boolean).sort()
  ff('-f', 'lavfi', '-i', 'testsrc2=s=320x200:r=30:d=1', '-f', 'lavfi', '-i', 'sine=d=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'alac', join(media, 'alac.mov'))
  ff('-display_rotation', '90', '-i', join(media, 'Clip #2 ✨ é.mov'), '-c', 'copy', join(media, 'portrait.mov'))

  const prores = await readProject(await importVideo(join(media, 'prores.mov'), dir))
  assert.deepEqual(prores.sources.screen, { file: 'sources/screen.mov', width: 320, height: 200, fps: 30, scale: 1 })
  assert.deepEqual(codecs(join(dir, 'prores.grip', 'sources/screen.mov')), ['hevc'])

  const alac = await readProject(await importVideo(join(media, 'alac.mov'), dir))
  assert.equal(alac.sources.mic?.file, 'sources/screen.mov')
  assert.deepEqual(codecs(join(dir, 'alac.grip', 'sources/screen.mov')), ['aac', 'hevc'])

  // Decodable: cloned as is; the editor turns its frames upright (src/engine/media).
  const portrait = await readProject(await importVideo(join(media, 'portrait.mov'), dir))
  assert.deepEqual([portrait.sources.screen?.width, portrait.sources.screen?.height], [200, 320])
  assert.ok((await readFile(join(dir, 'portrait.grip', 'sources/screen.mov'))).equals(await readFile(join(media, 'portrait.mov'))))
  assert.deepEqual((await readdir(join(dir, 'prores.grip', 'sources'))), ['screen.mov']) // no temporary file left
})

test('thumbnail is saved and becomes the Finder icon of a package', async () => {
  const bundle = await createBundle('Thumb #1 ✨', join(root, 'thumb'))
  await saveThumbnail(bundle, await readFile(join(media, 'thumb.png')))
  assert.ok((await readFile(join(bundle, 'thumbnail.png'))).equals(await readFile(join(media, 'thumb.png'))))
  const flags = execFileSync('xattr', ['-px', 'com.apple.FinderInfo', bundle], { encoding: 'utf8' }).replace(/\s/g, '')
  const finderFlags = parseInt(flags.slice(16, 20), 16)
  assert.ok(finderFlags & 0x2000, 'package bit')
  assert.ok(finderFlags & 0x0400, 'custom icon')
  await assert.rejects(saveThumbnail(bundle, new TextEncoder().encode('GIF89a')), /PNG/)
})

test('recent projects: most recent first, deduplicated, missing ones skipped, open times kept', async () => {
  const dir = join(root, 'recent')
  const file = join(root, 'userdata', 'recent.json')
  const [a, b] = [await createBundle('A', dir), await createBundle('B ✨', dir)]
  await writeProject(a, createProject('A', sources))
  await writeProject(b, createProject('B ✨', { ...sources, duration: 7 }))
  await saveThumbnail(b, await readFile(join(media, 'thumb.png')))
  // A list from before Grip kept open times: bare paths, read as opened at an unknown time.
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify([b]))
  assert.deepEqual((await recentProjects(file)).map((r) => [r.name, r.opened]), [['B ✨', 0]])
  for (const [at, p] of [[1, a], [2, b], [3, a], [4, join(dir, 'Gone.grip')]] as const) await updateRecent((l) => [{ path: p, at }, ...l.filter((r) => r.path !== p)], file)
  const list = await recentProjects(file)
  assert.deepEqual(list.map((r) => [r.name, r.duration, r.opened, r.thumbnail && basename(r.thumbnail)]), [['A', 4, 3, null], ['B ✨', 7, 2, 'thumbnail.png']])
  assert.equal((await json(file)).length, 3) // the missing one is kept (unplugged drive), just not listed
})

test('the bundle a recording writes never opens and leaves the recent list until it is saved', async () => {
  const dir = join(root, 'live')
  const bundle = await createBundle('Live #1 ✨ café', dir)
  execFileSync('cp', [join(media, 'screen.mp4'), join(bundle, 'sources')]) // fragments still being written
  const file = join(root, 'userdata', 'live.json')
  await updateRecent(() => [{ path: bundle, at: 0 }], file)
  const rec = begin('recording', 'Live #1 ✨ café', { path: bundle })
  // Another spelling of it, as an agent or grip://open may send: APFS finds the same bundle.
  const spelled = join(dir, basename(bundle).toUpperCase().normalize('NFD'))
  for (const p of [bundle, ...(existsSync(spelled) ? [spelled] : [])]) await assert.rejects(openBundle(p), /“.+” is still being recorded/)
  assert.deepEqual(await recentProjects(file), [])
  rec.update({ kind: 'saving' })
  await assert.rejects(openBundle(bundle), /still being recorded/)
  assert.equal(await stat(join(bundle, 'project.json')).catch(() => null), null, 'nothing was rebuilt over the files being written')
  rec.end()
  await writeProject(bundle, createProject('Live #1 ✨ café', sources))
  assert.ok((await openBundle(bundle)).project)
  assert.deepEqual((await recentProjects(file)).map((r) => r.path), [bundle])
})

test('presets bundle their assets, apply anywhere, and fall back to defaults for missing ones', async () => {
  const dir = join(root, 'presets')
  const from = await createBundle('From', join(root, 'pre'))
  const to = await createBundle('To', join(root, 'pre'))
  await mkdir(join(from, 'assets'))
  await writeFile(join(from, 'assets', 'bg.JPG'), 'image bytes')
  await writeFile(join(from, 'assets', 'look.cube'), 'LUT_3D_SIZE 2')
  const style = createProject('', sources).style
  style.padding = 12
  Object.assign(style, { aspect: '9:16', fit: true }) // Crop's Fit goes with the shape it is about
  style.background = { kind: 'image', file: 'assets/bg.JPG' }
  style.camera.lut = 'assets/look.cube'

  const saved = await savePreset('Warm ✨ #1', from, style, dir)
  assert.deepEqual((await listPresets(dir)).map((p) => p.name), ['Warm ✨ #1'])
  // The saved style works in the bundle it came from, so the project takes it and shows the preset
  // as in use, also after saving it again; files keep their names, which the editor shows.
  assert.ok(saved.style.background.kind === 'image' && /^assets\/[0-9a-f]{16}\/bg\.JPG$/.test(saved.style.background.file))
  assert.equal(await readFile(join(from, saved.style.background.file), 'utf8'), 'image bytes')
  assert.equal(await readFile(join(from, saved.style.camera.lut!), 'utf8'), 'LUT_3D_SIZE 2')
  assert.deepEqual((await savePreset('Warm ✨ #1', from, saved.style, dir, saved.id)).style, saved.style)
  // Previews load the preset's assets from the presets folder, before any bundle has them.
  const { look } = (await listPresets(dir))[0]
  assert.ok(look.background.kind === 'image' && look.background.file.startsWith(join(dir, 'assets') + '/'))
  assert.equal(await readFile(look.background.file, 'utf8'), 'image bytes')
  // Update in place and rename keep one preset.
  await savePreset('Warm ✨ #1', from, { ...style, padding: 20 }, dir, saved.id)
  await renamePreset(saved.id, 'Warmer', dir)
  assert.deepEqual((await listPresets(dir)).map((p) => [p.id, p.name, p.style.padding]), [[saved.id, 'Warmer', 20]])
  await savePreset('Warm ✨ #1', from, style, dir, saved.id)
  const applied = await applyPreset(saved.id, to, dir)
  assert.deepEqual([applied.padding, applied.aspect, applied.fit], [12, '9:16', true])
  assert.deepEqual(applied.background, saved.style.background)
  assert.equal(await readFile(join(to, (applied.background as { file: string }).file), 'utf8'), 'image bytes')
  assert.equal(await readFile(join(to, applied.camera.lut!), 'utf8'), 'LUT_3D_SIZE 2')

  const exported = join(root, 'Warm.grippreset')
  await exportPreset(saved.id, exported, dir)
  await deletePreset(saved.id, dir)
  assert.deepEqual(await listPresets(dir), [])
  const imported = await importPreset(exported, dir)
  assert.equal((await applyPreset(imported.id, to, dir)).padding, 12)

  await rm(join(from, 'assets', 'bg.JPG'))
  const partial = await savePreset('Partial', from, style, dir)
  assert.deepEqual(partial.style.background, createProject('', sources).style.background)

  // Hostile preset: traversal in asset names and style paths never escapes the bundle.
  const hostile = join(root, 'hostile.grippreset')
  await writeFile(hostile, JSON.stringify({ format: 'grip-preset', version: 1, name: 'Evil', style: { background: { kind: 'image', file: 'x/../../../evil.jpg' } }, assets: {} }))
  await assert.rejects(importPreset(hostile, dir), /damaged/)
  await writeFile(hostile, JSON.stringify({ format: 'grip-preset', version: 1, name: 'Sneaky', style: { background: { kind: 'image', file: 'assets/../x.jpg' } }, assets: { 'assets/../x.jpg': 'aGk=' } }))
  await assert.rejects(importPreset(hostile, dir), /damaged/)
  await writeFile(hostile, JSON.stringify({ format: 'grip-preset', version: 1, name: 'Proto', style: { background: { kind: 'image', file: '__proto__' } }, assets: {} }))
  const proto = await importPreset(hostile, dir)
  assert.deepEqual((await applyPreset(proto.id, to, dir)).background, createProject('', sources).style.background)
  await writeFile(hostile, JSON.stringify({ format: 'grip-preset', version: 1, name: 'Odd', style: { fit: 'yes' }, assets: {} }))
  await assert.rejects(importPreset(hostile, dir), /damaged/)
  await writeFile(hostile, JSON.stringify({ format: 'grip-preset', version: 99, name: 'Future', style: {}, assets: {} }))
  await assert.rejects(importPreset(hostile, dir), /newer version of Grip/)
  await assert.rejects(applyPreset('../../etc/passwd', to, dir), /Unknown preset/)
})

test.after(() => rm(root, { recursive: true, force: true }))
