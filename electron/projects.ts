// Owner: projects. Bundle lifecycle and the "projects:*" IPC channels. A bundle is a folder
// `<name>.grip/` holding sources/ (immutable raw recordings), voiceovers/ (takes recorded in the
// editor, electron/voiceover.ts), project.json (the edit document), project.json.bak (the previous
// save), thumbnail.png, assets/ (preset images, LUTs), and share.json (who can watch its links, electron/share.ts).
//
//   projects:open(path, { recent? }) -> { project, path, notice? }  migrated + validated; path follows
//                                             in-app renames; an interrupted recording or a damaged
//                                             project.json is rebuilt first, and an interrupted
//                                             voiceover placed (notice says so); `recent: false` (an
//                                             editor nobody asked to see) leaves the recent lists;
//                                             the bundle a recording writes is refused
//   projects:save(path, project)              validated, atomic, keeps project.json.bak; `sources`
//                                             already on disk win (main-side domains own them)
//   projects:recovered() -> Recovered[]       interrupted recordings rebuilt at launch
//   projects:import(file?) -> path | null     .mp4/.mov into a new bundle (no file: open dialog)
//   projects:thumbnail(path, png)             thumbnail.png + Finder icon (editor sends PNG bytes)
//   projects:recent() -> RecentProject[]      most recently opened first
//   projects:rename(path, name) -> { path, name }   unique within the folder
//   projects:remove(path)                     moves the bundle to the Trash
//   projects:reveal(path)                     selects the bundle in Finder
//   projects:presets:*                        see ./presets.ts
// Event to all windows: projects:sources(path, sources) after a main-side updateProject().
// Main-process events: projectEvents 'recovered' (path) for each bundle rebuilt at launch,
// 'opened' (path, project) when an editor opens a bundle, 'saved' (path, project) after each write of project.json,
// 'renamed' (from, to) after a rename in Grip.
//
// Other main-process domains import the helpers below; keep their signatures.
import electron from 'electron'
import { execFile, spawn } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { constants, existsSync, realpathSync } from 'node:fs'
import { access, copyFile, mkdir, open, readFile, readdir, rename, rm, rmdir, stat } from 'node:fs/promises'
import { basename, dirname, extname, isAbsolute, join, resolve } from 'node:path'
import { createProject, isStill, STILL_DURATION, type AutoLook, type Project, type Shape, type Sources } from '../src/shared/project.ts'
import { migrate, newerError, validateProject } from '../src/shared/migrate.ts'
import { parseEvents } from '../src/shared/events.ts'
import { t } from '../src/shared/i18n.ts'
import { generateAutoZooms } from '../src/engine/zoom/index.ts'
import { readableLevel } from '../src/engine/scene.ts'
import { applyPreset, registerPresets } from './presets.ts'
import { plainError } from './shell/errors.ts'
import { moveCapture } from './shell/captures.ts'
import { pngInfo } from './shell/png.ts'
import { inFlight } from './work.ts'

export interface Recovered {
  path: string
  name: string
  duration: number
}

export const projectEvents = new EventEmitter()

export interface RecentProject {
  path: string
  name: string
  duration: number // source seconds; 0 for a still, which has no length
  modified: number // ms since epoch, last save
  opened: number // ms since epoch, last open; 0 when opened before Grip kept it
  thumbnail: string | null // absolute path to thumbnail.png
}

/** Folder where new recordings and imports land: ~/Movies/Grip, per worktree in dev (main.ts). */
export function projectsDir(): string {
  const { app } = electron
  return app.isPackaged ? join(app.getPath('videos'), 'Grip') : join(app.getPath('userData'), 'Projects')
}

/** Create `<dir>/<unique name>.grip/sources/` and return the bundle path. The name is sanitized
 *  for the file system; read it back with `basename(path, '.grip')`. */
export async function createBundle(name: string, dir = projectsDir()): Promise<string> {
  await mkdir(dir, { recursive: true })
  const [path] = await claim(dir, sanitizeName(name))
  await mkdir(join(path, 'sources'))
  return path
}

/** What a recording takes from the settings (settings.ts forRecording). `preset`: the look it starts with, the
 *  camera's corner included; a deleted or damaged preset leaves the default. `autoZoom: false`: no auto zooms.
 *  `zoomLook`: the look they are planned in. `readable`: the size they bring body text to, px (readableLevel). */
export interface FromSettings {
  preset?: string | null
  autoZoom?: boolean
  zoomLook?: AutoLook
  readable?: number
}
/** The settings a rebuilt recording takes, as one that just finished does: main's (registerProjects). */
let fromSettings = (): FromSettings => ({})

/** project.json for a recording that just finished (or was recovered): defaults plus auto zooms
 *  from its clicks and typing, so it opens already directed, as deep as its text needs (readableLevel). */
export async function writeNewRecording(bundle: string, sources: Sources, o: FromSettings & { created?: Date; shapes?: Shape[] } = {}): Promise<Project> {
  const p = createProject(basename(bundle, '.grip'), sources)
  p.createdAt = (o.created ?? new Date()).toISOString()
  const look = o.preset ? await applyPreset(o.preset, bundle).catch(() => null) : null
  if (look) Object.assign(p, { style: look, preset: o.preset })
  if (o.autoZoom === false) p.style.autoZoom.enabled = false
  if (o.shapes?.length) p.shapes = o.shapes
  p.style.autoZoom.level = readableLevel(p, o.readable)
  if (sources.events) {
    const events = parseEvents(await readFile(join(bundle, sources.events), 'utf8').catch(() => ''))
    p.zooms = generateAutoZooms(events, sources, p.style, o.zoomLook)
  }
  await writeProject(bundle, p)
  return p
}

/** Atomic save that keeps the previous version as project.json.bak. */
export async function writeProject(bundle: string, project: Project): Promise<void> {
  validateProject(project)
  return locked(() => write(follow(bundle), project))
}

/** Read, migrate, and validate project.json, falling back to project.json.bak if it is damaged.
 *  The name follows the folder (renames in Finder), the playhead is clamped, and a missing
 *  background image or LUT falls back to the default. */
export async function readProject(bundle: string): Promise<Project> {
  bundle = follow(bundle)
  const file = join(bundle, 'project.json')
  let p: Project
  try {
    p = migrate(JSON.parse(await readFile(file, 'utf8')))
  } catch (e) {
    if ((e as { code?: string }).code === 'ENEWER') throw newerError(basename(bundle, '.grip')) // never fall back to an older version
    try {
      p = migrate(JSON.parse(await readFile(file + '.bak', 'utf8')))
      console.warn(`[projects] ${file} unreadable (${(e as Error).message}), opened the backup`)
    } catch {
      throw (e as { code?: string }).code === 'ENOENT' ? new Error(t('“{name}” has no project file.', { name: basename(bundle, '.grip') })) : e
    }
  }
  p.name = basename(bundle, '.grip')
  p.playhead = Math.min(Math.max(p.playhead, 0), p.sources.duration)
  const missing = (rel: string) => access(join(bundle, rel)).then(() => false, () => true)
  if (p.style.background.kind === 'image' && (await missing(p.style.background.file))) p.style.background = createProject('', p.sources).style.background
  if (p.style.camera.lut && !p.style.camera.lut.startsWith('grade:') && (await missing(p.style.camera.lut))) delete p.style.camera.lut
  return p
}

/** The editor's save (projects:save): `sources` already on disk win over the editor's copy, so a
 *  main-side updateProject() (camera matte, transcript) is never undone by a stale autosave. */
export async function saveProject(bundle: string, project: Project): Promise<void> {
  validateProject(project)
  return locked(async () => {
    const b = follow(bundle)
    const disk = await readFile(join(b, 'project.json'), 'utf8').then((j) => migrate(JSON.parse(j)), () => null)
    await write(b, disk ? { ...project, sources: { ...project.sources, ...disk.sources } } : project)
  })
}

/** Read-modify-write for main-side domains (camera analysis, transcription) that patch a project
 *  while the editor may be saving it. Open editors get the new sources via `projects:sources`. */
export function updateProject(bundle: string, fn: (p: Project) => void): Promise<Project> {
  return locked(async () => {
    const b = follow(bundle)
    const p = await readProject(b)
    fn(p)
    await write(b, validateProject(p))
    for (const w of electron.BrowserWindow?.getAllWindows() ?? []) if (!w.isDestroyed()) w.webContents.send('projects:sources', b, p.sources)
    return p
  })
}

/** Write `data` to `file` so a crash at any instant leaves either the old or the new content:
 *  temp file in the same folder, fsync (F_FULLFSYNC on macOS), rename, fsync the folder.
 *  Callers serialize writes to the same file (the temp name is fixed so crashes leave no litter). */
export async function writeFileAtomic(file: string, data: string | Uint8Array): Promise<void> {
  const tmp = file + '.tmp'
  const fh = await open(tmp, 'w')
  try {
    await fh.writeFile(data)
    await fh.sync()
  } finally {
    await fh.close()
  }
  await rename(tmp, file)
  const dir = await open(dirname(file), 'r')
  await dir.sync().catch(() => {}) // some file systems refuse to sync a directory
  await dir.close()
}

/** A name safe for a folder: no path separators, control characters, or leading dots, NFC, and at
 *  most 200 UTF-8 bytes (APFS allows 255, leaving room for " 2.grip"). */
export function sanitizeName(name: string): string {
  const s = name.normalize('NFC').replace(/[/:]/g, '-').replace(/[\u0000-\u001f\u007f]/g, '').trim().replace(/^[.\s]+/, '')
  let out = ''
  for (const { segment } of new Intl.Segmenter().segment(s)) {
    if (Buffer.byteLength(out + segment) > 200) break
    out += segment
  }
  return out.trim() || t('Untitled')
}

/** Rename a bundle in place; a taken name gets " 2", " 3"... Returns the new path. The project's
 *  name is the folder's name (readProject), so project.json needs no rewrite. */
export function renameBundle(bundle: string, name: string): Promise<string> {
  return locked(async () => {
    const from = follow(bundle)
    const [to, made] = await claim(dirname(from), sanitizeName(name), from)
    if (to === from) return to
    try {
      await rename(from, to) // replaces the empty folder claim() made
    } catch (e) {
      if (made) await rmdir(to).catch(() => {})
      throw e
    }
    moved.delete(to)
    moved.set(from, to)
    return to
  })
}

/** Rebuild project.json for every bundle in `dir` that has sources but no project (a recording
 *  that was interrupted by a crash or power loss). Bundles cut off before any media landed are
 *  removed, so they never sit in the folder as projects that can't open. */
export async function recoverBundles(dir = projectsDir()): Promise<Recovered[]> {
  const out: Recovered[] = []
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (!e.isDirectory() || !e.name.endsWith('.grip')) continue
    const bundle = join(dir, e.name)
    if (await exists(join(bundle, 'project.json'))) continue
    try {
      const p = await rebuildProject(bundle)
      if (p) out.push({ path: bundle, name: p.name, duration: p.sources.duration })
      else if (await holdsNothing(bundle)) await rm(bundle, { recursive: true, force: true })
    } catch (err) {
      console.error(`[projects] could not recover ${bundle}:`, err)
    }
  }
  return out
}

/** The project the editor opens. Without project.json (a recording cut off by a crash) or with one
 *  damaged beyond its backup (set aside as project.json.damaged, never deleted), it is rebuilt from
 *  the recording, and `notice` says so. A newer version or a disk error is never rebuilt over. The
 *  bundle a recording is writing is refused (liveRecording). */
export async function openBundle(bundle: string): Promise<{ project: Project | null; notice?: string }> {
  const live = liveRecording(bundle)
  if (live) throw new Error(live)
  const file = join(bundle, 'project.json')
  if (await exists(file)) {
    let project: Project
    try {
      // In the write queue: an agent's edit, or the save a reloading editor sent as it unloaded, lands
      // first, so the editor never holds the project from before it and autosaves over it.
      project = await locked(() => readProject(bundle))
    } catch (e) {
      if ((e as { code?: string }).code) throw e
      console.warn(`[projects] ${file} is damaged (${(e as Error).message}), rebuilding from the recording`)
      await rename(file, file + '.damaged')
      const project = await rebuildProject(bundle)
      return { project, notice: t('This project’s edits were damaged, so Grip rebuilt it from the recording.') }
    }
    // A voiceover cut off before the editor saved it is placed first.
    return project.sources.takes?.some((t) => t.pending) ? (await import('./voiceover.ts')).recoverTakes(bundle, project) : { project }
  }
  return { project: await rebuildProject(bundle), notice: t('This recording was recovered after Grip quit unexpectedly.') }
}

/** Why `bundle` can't open now, or '': a recording is still writing it (its `recording` or `saving` work
 *  in electron/work.ts). Opening it would repair files mid-write and save a project of its first seconds,
 *  which the recording's own project.json then replaces. Every open goes through this: Finder, grip://open,
 *  a Dock drop, the agents' open_project, the recent lists. */
export function liveRecording(bundle: string): string {
  const live = inFlight('starting', 'recording', 'saving').filter((w) => w.path)
  if (!live.length) return ''
  const me = canonical(bundle)
  return live.some((w) => canonical(w.path!) === me) ? t('“{name}” is still being recorded. It opens once Grip has saved the recording.', { name: basename(bundle, '.grip') }) : ''
}

/** A path as the disk spells it, for comparing two: APFS finds a name in any case and either Unicode
 *  form, so `demo.grip` from an agent and `Demo.grip` from Finder are one bundle. Symlinks resolve too.
 *  A path that is not there compares in NFC. */
export function canonical(path: string): string {
  try {
    return realpathSync.native(path)
  } catch {
    return path.normalize('NFC')
  }
}

/** project.json from what is on disk: the backup if it is readable, else probed sources. Null when
 *  there is nothing playable. A backup from a newer Grip is refused, never rebuilt over. */
export async function rebuildProject(bundle: string): Promise<Project | null> {
  const bak = await readFile(join(bundle, 'project.json.bak'), 'utf8')
    .then((j) => migrate(JSON.parse(j)))
    .catch((e) => {
      if (e.code === 'ENEWER') throw newerError(basename(bundle, '.grip'))
      return null
    })
  if (bak) {
    await writeProject(bundle, bak)
    return bak
  }
  // A recording cut short ends in movie fragments mediabunny stops before: make them whole first.
  await import('./native.ts').then(({ native }) => native.repairRecording(bundle)).catch((e) => console.warn(`[projects] ${bundle}:`, e))
  const files = await readdir(join(bundle, 'sources')).catch(() => [] as string[])
  const media = async (stem: string) => {
    const f = files.find((f) => /\.(mp4|mov|m4a|caf|wav)$/i.test(f) && f.slice(0, f.lastIndexOf('.')) === stem)
    const info = f && (await probe(join(bundle, 'sources', f)).catch(() => null))
    return info ? { file: `sources/${f}`, ...info } : null
  }
  const [screen, camera, mic, system] = await Promise.all(['screen', 'camera', 'mic', 'system'].map(media))
  const found = [screen, camera, mic, system].filter((m) => m !== null)
  if (!found.length) return null
  // ponytail: display scale of the primary display; a recording on a secondary display with another
  // scale gets the wrong one. Upgrade: recording writes project.json (or a sidecar) at start.
  const scale = electron.screen?.getPrimaryDisplay().scaleFactor ?? 2
  const video = (m: typeof screen, scale: number) => m?.video && { file: m.file, width: m.video.width, height: m.video.height, fps: m.video.fps, scale }
  const audio = (m: typeof mic) => m?.audio && { file: m.file, channels: m.audio.channels, sampleRate: m.audio.sampleRate }
  const sources: Sources = { duration: Math.max(...found.map((m) => m.duration)) }
  if (video(screen, scale)) sources.screen = video(screen, scale)!
  if (video(camera, 1)) sources.camera = video(camera, 1)!
  if (audio(mic)) sources.mic = audio(mic)!
  if (audio(system)) sources.system = audio(system)!
  if (files.includes('events.jsonl')) sources.events = 'sources/events.jsonl'
  if (files.includes('transcript.json')) sources.transcript = 'sources/transcript.json'
  return writeNewRecording(bundle, sources, { ...fromSettings(), created: (await stat(bundle)).birthtime })
}

/** Import an .mp4 or .mov as a new project: the file is cloned in (instant on APFS), its video is
 *  the screen source and its audio track the mic. What the editor can't decode (ProRes, Motion JPEG,
 *  MPEG-4 Part 2, ALAC audio) is converted to HEVC + AAC by macOS instead. Returns the bundle path. */
export async function importVideo(file: string, dir = projectsDir()): Promise<string> {
  const ext = extname(file).toLowerCase()
  const name = basename(file)
  if (ext !== '.mp4' && ext !== '.mov') throw new Error(t('Grip imports .mp4 and .mov videos, not “{name}”.', { name }))
  const info = await probe(file).catch((e) => {
    if (e.code === 'ENOENT') throw new Error(t('“{name}” was not found.', { name }))
    return null // mediabunny can't read it; macOS may (convert below)
  })
  if (info && !info.video) throw new Error(t('“{name}” has no video track.', { name }))
  const playable = !!info?.video && PLAYABLE_VIDEO.includes(info.video.codec ?? '') && (!info.audio || PLAYABLE_AUDIO.test(info.audio.codec ?? ''))
  const bundle = await createBundle(basename(file, extname(file)), dir)
  try {
    const rel = `sources/screen${playable ? ext : '.mov'}`
    // Via a temporary name, so a crash mid-copy never looks like a recording to recover.
    const part = join(bundle, 'sources/screen.part.mov')
    if (playable) await copyFile(file, part, constants.COPYFILE_FICLONE)
    else await convert(file, part).catch(() => { throw new Error(t('Grip cannot read “{name}”. It may be damaged or in an unsupported format.', { name })) })
    await rename(part, join(bundle, rel))
    const media = playable ? info : await probe(join(bundle, rel))
    if (!media?.video) throw new Error(t('“{name}” has no video track.', { name }))
    const { width, height, fps } = media.video
    const p = createProject(basename(bundle, '.grip'), {
      duration: media.duration,
      screen: { file: rel, width, height, fps, scale: 1 },
      ...(media.audio && { mic: { file: rel, channels: media.audio.channels, sampleRate: media.audio.sampleRate } }),
      imported: true,
    })
    p.audio.mic.enhance = false // already-mixed audio: do not run the voice chain on it
    await writeProject(bundle, p)
  } catch (e) {
    await rm(bundle, { recursive: true, force: true })
    throw (e as { code?: string }).code === 'ENOSPC' ? new Error(t('Not enough free disk space to import “{name}”.', { name })) : e
  }
  return bundle
}

/** A screenshot (.png) as a new still project (isStill), its look `preset`'s like a new recording's: the image
 *  is copied in as sources/screen.png, at the display scale its density says. Returns the bundle path. */
export async function importImage(file: string, dir = projectsDir(), preset?: string | null, shapes?: Shape[]): Promise<string> {
  const name = basename(file)
  const png = await readFile(file).catch((e) => {
    throw e.code === 'ENOENT' ? new Error(t('“{name}” was not found.', { name })) : e
  })
  const info = pngInfo(png)
  if (!info?.width || !info.height) throw new Error(t('Grip cannot read “{name}”. Grip opens screenshots saved as PNG.', { name }))
  const bundle = await createBundle(basename(file, extname(file)), dir)
  try {
    const screen = { file: 'sources/screen.png', width: info.width, height: info.height, fps: 1, scale: info.scale }
    await writeFileAtomic(join(bundle, screen.file), png)
    await writeNewRecording(bundle, { duration: STILL_DURATION, screen }, { preset, shapes })
  } catch (e) {
    await rm(bundle, { recursive: true, force: true })
    throw (e as { code?: string }).code === 'ENOSPC' ? new Error(t('Not enough free disk space to import “{name}”.', { name })) : e
  }
  return bundle
}

/** Codecs the editor decodes (WebCodecs, or mediabunny itself for PCM). */
const PLAYABLE_VIDEO = ['avc', 'hevc', 'vp8', 'vp9', 'av1']
const PLAYABLE_AUDIO = /^(aac|mp3|opus|vorbis|flac|ulaw|alaw|pcm-.+)$/

/** Re-encode `file` as HEVC + AAC, rotation applied, with macOS's own converter. Progress shows on the
 *  Dock icon. ponytail: Dock progress only; an in-app import sheet if long conversions get common. */
function convert(file: string, out: string): Promise<void> {
  const bar = (p: number) => electron.BrowserWindow?.getAllWindows()[0]?.setProgressBar(p)
  return new Promise((done, fail) => {
    const child = spawn('/usr/bin/avconvert', ['--source', file, '--output', out, '--preset', 'PresetHEVCHighestQuality', '--replace', '--progress'])
    let log = ''
    const read = (d: Buffer) => {
      log = (log + d).slice(-400)
      const m = /([\d.]+)% complete\W*$/.exec(log)
      if (m) bar(Number(m[1]) / 100)
    }
    child.stdout.on('data', read)
    child.stderr.on('data', read)
    child.on('error', fail)
    child.on('close', (code) => {
      bar(-1)
      if (code === 0) done()
      else fail(new Error(`avconvert exited with ${code}: ${log.trim()}`))
    })
  })
}

/** Save the editor's PNG as thumbnail.png and show it as the bundle's Finder icon. */
export async function saveThumbnail(bundle: string, png: Uint8Array): Promise<void> {
  if (!(png instanceof Uint8Array) || png.length > 32 << 20 || !PNG.every((b, i) => png[i] === b)) throw new Error('Thumbnail must be a PNG under 32 MB.')
  const file = await locked(async () => {
    const f = join(follow(bundle), 'thumbnail.png')
    await writeFileAtomic(f, png)
    return f
  })
  // Package bit: Finder shows the bundle as one document. Custom icon: its thumbnail, aspect-fit.
  // Quick Look (space bar) on a package shows that icon large. A playable Quick Look preview needs a
  // Quick Look extension inside a signed app.
  await new Promise<void>((done) =>
    execFile('osascript', ['-l', 'JavaScript', '-e', FINDER_ICON, dirname(file), file], (err) => {
      if (err) console.warn('[projects] Finder icon not set:', err.message)
      done()
    }),
  )
}

const FINDER_ICON = `ObjC.import('AppKit')
function run([dir, png]) {
  $.NSURL.fileURLWithPath(dir).setResourceValueForKeyError($.NSNumber.numberWithBool(true), $.NSURLIsPackageKey, null)
  const src = $.NSImage.alloc.initWithContentsOfFile(png)
  if (src.isNil()) return
  const S = 1024, k = Math.min(S / src.size.width, S / src.size.height), w = src.size.width * k, h = src.size.height * k
  const r = $.NSMakeRect((S - w) / 2, (S - h) / 2, w, h)
  const icon = $.NSImage.alloc.initWithSize($.NSMakeSize(S, S))
  icon.lockFocus
  const path = $.NSBezierPath.bezierPathWithRoundedRectXRadiusYRadius(r, S / 48, S / 48)
  path.addClip
  src.drawInRectFromRectOperationFraction(r, $.NSZeroRect, $.NSCompositingOperationSourceOver, 1)
  $.NSColor.colorWithWhiteAlpha(0, 0.15).setStroke // hairline edge, so white frames do not melt into Finder
  path.lineWidth = 4
  path.stroke
  icon.unlockFocus
  $.NSWorkspace.sharedWorkspace.setIconForFileOptions(icon, dir, 0)
}`
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

// ---- Recent projects: <userData>/recent.json, absolute bundle paths with their last open, most recent first. ----

export interface Recent {
  path: string
  at: number // ms since epoch; 0 when opened before Grip kept it (the list was bare paths)
}

const RECENT = 100 // the menus scroll; this only bounds the file
const recentFile = () => join(electron.app.getPath('userData'), 'recent.json')

async function readRecent(file: string): Promise<Recent[]> {
  const list = await readFile(file, 'utf8').then(JSON.parse, () => [])
  if (!Array.isArray(list)) return []
  return list.flatMap((r) => (typeof r === 'string' ? [{ path: r, at: 0 }] : typeof r?.path === 'string' ? [{ path: r.path, at: Number(r.at) || 0 }] : []))
}

export function updateRecent(fn: (list: Recent[]) => Recent[], file = recentFile()): Promise<void> {
  return locked(async () => {
    await mkdir(dirname(file), { recursive: true })
    await writeFileAtomic(file, JSON.stringify(fn(await readRecent(file)).slice(0, RECENT)))
  })
}

/** A bundle the user opened, first in the recent lists: macOS's and Grip's. */
export function addRecent(path: string, file = recentFile()): Promise<void> {
  electron.app?.addRecentDocument(path)
  return updateRecent((l) => [{ path, at: Date.now() }, ...l.filter((r) => r.path !== path)], file)
}

/** Recent projects that still exist. A missing one (unplugged drive) is skipped, not forgotten, and so
 *  is one a recording is writing (liveRecording). */
export async function recentProjects(file = recentFile()): Promise<RecentProject[]> {
  const read = async ({ path, at }: Recent): Promise<RecentProject[]> => {
    if (liveRecording(path)) return []
    try {
      const json = join(path, 'project.json')
      const [p, s, thumb] = await Promise.all([readFile(json, 'utf8').then(JSON.parse), stat(json), exists(join(path, 'thumbnail.png'))])
      return [{ path, name: basename(path, '.grip'), duration: isStill(p.sources) ? 0 : p.sources.duration, modified: s.mtimeMs, opened: at, thumbnail: thumb ? join(path, 'thumbnail.png') : null }]
    } catch {
      return []
    }
  }
  return (await Promise.all((await readRecent(file)).map(read))).flat()
}

// ---- Internals ----

/** Atomic save of `project` that first copies the current project.json (if valid) to .bak.
 *  Callers hold the lock. */
async function write(bundle: string, project: Project) {
  const file = join(bundle, 'project.json')
  const old = await readFile(file, 'utf8').catch(() => null)
  try {
    if (old && parses(old)) await writeFileAtomic(file + '.bak', old)
    await writeFileAtomic(file, JSON.stringify(project, null, 2))
    projectEvents.emit('saved', bundle, project)
  } catch (e) {
    const name = basename(bundle, '.grip')
    if ((e as { code?: string }).code === 'ENOENT') throw new Error(t('“{name}” was moved or deleted, so its edits cannot be saved.', { name }))
    throw Object.assign(new Error(t('“{name}” could not be saved. {reason}', { name, reason: plainError(e).message })), { code: (e as { code?: string }).code })
  }
}

let chain: Promise<unknown> = Promise.resolve()
/** Runs bundle writes one at a time, in call order. Never call locked() inside locked().
 *  ponytail: one global queue; per-bundle queues (keyed across renames) if many projects save at once. */
export function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn)
  chain = run.catch(() => {})
  return run
}

/** Bundles renamed in this session: a save or open addressed to the old path follows the move. */
const moved = new Map<string, string>()
function follow(path: string): string {
  while (moved.has(path) && !existsSync(path)) path = moved.get(path)!
  return path
}

/** A file inside a bundle renamed in this session, at the bundle's new place. Readers that hold
 *  the old path (an export started before the rename, a waveform cache write) keep working. */
export function followFile(path: string): string {
  const i = path.lastIndexOf('.grip/') + '.grip'.length
  return i < 7 || !moved.size ? path : follow(path.slice(0, i)) + path.slice(i)
}

/** mkdir `<dir>/<base>.grip`, or `<base> 2.grip`, `<base> 3.grip`... when taken. mkdir is
 *  atomic, so concurrent callers never share a name. `self` (a rename) may keep its own name,
 *  including a case- or normalization-only change. A new bundle never takes a name renamed away
 *  this session, in any case: work begun before the rename (a transcription, a voice pass) still
 *  writes to the old path and follows the move, and would land in the new bundle instead.
 *  ponytail: a rename (`self`) may take such a name; key `moved` by inode if that ever bites. */
async function claim(dir: string, base: string, self?: string): Promise<[path: string, made: boolean]> {
  for (let i = 1; ; i++) {
    const path = join(dir, `${i === 1 ? base : `${base} ${i}`}.grip`)
    if (path === self) return [path, false]
    if (!self && [...moved.keys()].some((k) => fold(k) === fold(path))) continue
    try {
      await mkdir(path)
      return [path, true]
    } catch (e) {
      if ((e as { code?: string }).code !== 'EEXIST') throw e
      if (self && (await stat(path)).ino === (await stat(self)).ino) return [path, false]
    }
  }
}

type Probe = {
  duration: number
  video: { codec: string | null; width: number; height: number; fps: number } | null
  audio: { codec: string | null; channels: number; sampleRate: number } | null
}
/** Duration and track info of a media file, read with mediabunny. Null when it has no tracks (for
 *  example an MP4 cut off before its index was written). */
export async function probe(file: string): Promise<Probe | null> {
  await access(file)
  const { Input, ALL_FORMATS, FilePathSource } = await import('mediabunny')
  const input = new Input({ source: new FilePathSource(file), formats: ALL_FORMATS })
  try {
    const [v, a] = await Promise.all([input.getPrimaryVideoTrack(), input.getPrimaryAudioTrack()])
    if (!v && !a) return null
    const fps = v ? (await v.computeFrameRateMetrics()).bestGuessFrameRate : 0
    return {
      duration: await input.computeDuration(),
      video: v && { codec: v.codec, width: v.displayWidth, height: v.displayHeight, fps: fps > 0 ? Math.round(fps * 1000) / 1000 : 30 },
      audio: a && { codec: a.codec, channels: a.numberOfChannels, sampleRate: a.sampleRate },
    }
  } finally {
    input.dispose()
  }
}

const exists = (path: string) => access(path).then(() => true, () => false)
/** A name as APFS compares it: in any case, either Unicode form. */
const fold = (path: string) => path.normalize('NFC').toLowerCase()
/** Only folders and our own temporary files: what a take or an import leaves when cut off before
 *  its first media file landed. Nothing in it is worth a project; anything else is kept. */
const holdsNothing = async (bundle: string) =>
  (await readdir(bundle, { recursive: true, withFileTypes: true })).every((e) => e.isDirectory() || /\.part\b|^\.DS_Store$/.test(e.name))
const parses = (json: string) => {
  try {
    JSON.parse(json)
    return true
  } catch {
    return false
  }
}

/** A bundle path from IPC: absolute, ends in .grip, following in-app renames. */
export function bundleArg(path: unknown): string {
  const p = typeof path === 'string' && isAbsolute(path) ? resolve(path) : ''
  if (!p.endsWith('.grip')) throw new Error(`Not a Grip project: ${String(path)}`)
  return follow(p)
}

/** Interrupted recordings rebuilt at launch (set by registerProjects). */
export let recoveredAtLaunch: Promise<Recovered[]> = Promise.resolve([])

export function registerProjects(settings = fromSettings) {
  fromSettings = settings
  const { ipcMain, dialog, shell, BrowserWindow } = electron
  // Snapshot interrupted recordings now, before anything can start a new one.
  const recovered = (recoveredAtLaunch = recoverBundles().catch((e) => (console.error('[projects] recovery failed:', e), [] as Recovered[])))
  recovered.then((list) => list.forEach((r) => projectEvents.emit('recovered', r.path)))

  ipcMain.handle('projects:open', async (_e, path: unknown, o?: { recent?: boolean }) => {
    const bundle = bundleArg(path)
    const name = basename(bundle, '.grip')
    if (!(await exists(bundle))) throw new Error(t('“{name}” was not found. It may have been moved or deleted.', { name }))
    const { project, notice } = await openBundle(bundle)
    if (!project) throw new Error(t('“{name}” has no project file and no recording to recover.', { name }))
    if (o?.recent !== false) await addRecent(bundle)
    projectEvents.emit('opened', bundle, project)
    return { project, path: bundle, notice }
  })
  ipcMain.handle('projects:save', (_e, path: unknown, project: unknown) => saveProject(bundleArg(path), project as Project))
  ipcMain.handle('projects:recovered', () => recovered)
  ipcMain.handle('projects:import', async (e, file?: unknown) => {
    if (file === undefined) {
      const win = BrowserWindow.fromWebContents(e.sender)
      const opts = { properties: ['openFile' as const], filters: [{ name: t('Videos'), extensions: ['mp4', 'mov'] }] }
      const r = await (win ? dialog.showOpenDialog(win, opts) : dialog.showOpenDialog(opts))
      if (r.canceled || !r.filePaths[0]) return null
      file = r.filePaths[0]
    }
    if (typeof file !== 'string' || !isAbsolute(file)) throw new Error('Import needs an absolute file path.')
    return importVideo(file)
  })
  ipcMain.handle('projects:thumbnail', (_e, path: unknown, png: unknown) =>
    saveThumbnail(bundleArg(path), png instanceof ArrayBuffer ? new Uint8Array(png) : (png as Uint8Array)),
  )
  ipcMain.handle('projects:recent', () => recentProjects())
  ipcMain.handle('projects:rename', async (_e, path: unknown, name: unknown) => {
    if (typeof name !== 'string' || !name.trim()) throw new Error(t('A project needs a name.'))
    const from = bundleArg(path)
    const to = await renameBundle(from, name)
    if (to !== from) {
      await updateRecent((l) => l.map((r) => (r.path === from ? { ...r, path: to } : r)))
      moveCapture(from, to)
      projectEvents.emit('renamed', from, to)
    }
    return { path: to, name: basename(to, '.grip') }
  })
  ipcMain.handle('projects:reveal', (_e, path: unknown) => shell.showItemInFolder(bundleArg(path)))
  ipcMain.handle('projects:remove', async (_e, path: unknown) => {
    const bundle = bundleArg(path)
    if (!(await stat(bundle).catch(() => null))?.isDirectory()) throw new Error(t('“{name}” was not found.', { name: basename(bundle, '.grip') }))
    await locked(() => shell.trashItem(bundle))
    await updateRecent((l) => l.filter((r) => r.path !== bundle))
  })
  registerPresets()
}
