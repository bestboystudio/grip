// Recent Captures: the last screenshots and recordings, newest first, in <userData>/captures.json.
// The Recent submenu (menu bar icon and toolbar gear) lists them with the recent projects, under
// Finder's date headers: a capture reopens its result card, a project its editor.
// A screenshot that went to the clipboard lives in <userData>/Screenshots ($TMPDIR gets purged)
// while the list points at it. One on the Desktop is the user's: never deleted.
import electron, { type NativeImage } from 'electron'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { open, readFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import type { Project, Shape } from '../../src/shared/project.ts'
import { clock, date, t } from '../../src/shared/i18n.ts'
import { recentProjects, type RecentProject } from '../projects.ts'
import { pngInfo } from './png.ts'
import { log } from '../log.ts'

export interface Capture {
  kind: 'shot' | 'recording'
  path: string // the PNG, or the .grip bundle
  at: number // ms since epoch
  project?: string // a shot's still project, made by its first Edit: every later Edit opens it again
  marks?: { raw: string; shapes: Shape[] } // a shot drawn on: the image as taken (Grip's), and the shapes
}

export const KEEP = 100

/** `list` with `c` on top: once per path, KEEP at most. */
export const remember = (list: Capture[], c: Capture): Capture[] => [c, ...list.filter((x) => x.path !== c.path)].slice(0, KEEP)

/** Files in `dir` (Grip's screenshots) and the images under drawn shots, on `before` but not on `after`:
 *  they go. Files elsewhere are the user's. */
export function dropped(before: Capture[], after: Capture[], dir: string): string[] {
  const kept = new Set(after.flatMap((c) => [c.path, c.marks?.raw]))
  return before.flatMap((c) => [dirname(c.path) === dir ? c.path : '', c.marks?.raw ?? '']).filter((f) => f && !kept.has(f))
}

const file = () => join(electron.app.getPath('userData'), 'captures.json')
export const shotsDir = () => join(electron.app.getPath('userData'), 'Screenshots')

/** The list as saved. */
function read(): Capture[] {
  let list: unknown
  try {
    list = JSON.parse(readFileSync(file(), 'utf8'))
  } catch {}
  if (!Array.isArray(list)) return []
  return list.filter((c) => (c?.kind === 'shot' || c?.kind === 'recording') && typeof c.path === 'string' && typeof c.at === 'number')
}

/** The list, minus captures whose file is gone (deleted, trashed, renamed in Finder). */
export const captures = () => read().filter((c) => existsSync(c.path))

/** Never throws: a full disk costs the history, not the capture. */
function save(before: Capture[], after: Capture[]) {
  try {
    const tmp = file() + '.tmp'
    mkdirSync(dirname(tmp), { recursive: true })
    writeFileSync(tmp, JSON.stringify(after))
    renameSync(tmp, file()) // atomic: a crash leaves the old list or the new one
    for (const f of dropped(before, after, shotsDir())) rmSync(f, { force: true })
  } catch (e) {
    log(`[captures] Recent Captures not saved: ${(e as Error).message}`)
  }
}

/** `c` on the list, which loses the captures whose file is gone, and with each the image under its marks:
 *  that shows what was pixelated. Images left by the versions that kept those go too. */
export function addCapture(c: Capture) {
  const list = remember(captures(), c)
  save(read(), list)
  const kept = new Set(list.map((x) => x.marks?.raw))
  const dir = join(shotsDir(), 'Unmarked')
  try {
    for (const f of readdirSync(dir)) if (!kept.has(join(dir, f))) rmSync(join(dir, f), { force: true })
  } catch {} // no folder: nothing was ever drawn on
}

/** A capture moved: a project renamed (a shot's own too), a screenshot saved to the Desktop. */
export function moveCapture(from: string, to: string) {
  const list = read() // a renamed project is gone from `from` already
  const move = (p: string) => (p === from ? to : p)
  if (list.some((c) => c.path === from || c.project === from)) save(list, list.map((c) => ({ ...c, path: move(c.path), ...(c.project && { project: move(c.project) }) })))
}

/** The shot at `path` was opened in the editor as `project`. */
export function linkProject(path: string, project: string) {
  const list = read()
  save(list, list.map((c) => (c.path === path ? { ...c, project } : c)))
}

// ---- The Recent submenu ----

/** Finder's groups for Recents: "Today", "Yesterday", "Previous 7 Days", "Previous 30 Days", then the
 *  month for this year ("October") and the year before it ("2025"). */
export function period(at: number, now = new Date()): string {
  const days = daysAgo(at, now)
  if (days < 1) return t('Today')
  if (days < 2) return t('Yesterday')
  if (days < 7) return t('Previous 7 Days')
  if (days < 30) return t('Previous 30 Days')
  return date(at, new Date(at).getFullYear() === now.getFullYear() ? { month: 'long' } : { year: 'numeric' })
}

/** Whole days on the calendar: a spring day lasts 23 hours. */
function daysAgo(at: number, now: Date): number {
  const d = new Date(at)
  return (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5
}

/** "10:27" under Today and Yesterday, "Oct 6, 10:27" under the rest. */
const when = (at: number, now: Date) => date(at, { ...(daysAgo(at, now) >= 2 && { month: 'short', day: 'numeric' }), hour: 'numeric', minute: '2-digit' })

/** A file's name as a row shows it: "Recording" or "Screenshot" for the name Grip gave it (recordingName), in
 *  whatever language it spoke then, whose date the row's time and header already say. */
const named = (file: string) => /^(.+?) \d{4}-\d\d-\d\d\b.* \d\d\.\d\d\.\d\d/.exec(file)?.[1] ?? file

export interface Recent {
  path: string // the screenshot or the .grip bundle
  card: boolean // a click reopens its result card; else it opens in the editor
  label: string // "Screenshot, 10:27", "Demo (00:24), Oct 6, 10:27"
  at: number // its capture, or the project's last open
  version: number // changes when its picture may have
  group: string // its date header
}

/** Every capture and recent project, newest first, once each. A recording or a screenshot that became a
 *  project (opened in the editor, or Edit) is that project: it opens there. A project opened before
 *  Grip kept open times goes by its last save. */
export function recents(caps: Array<Capture & { duration?: number }>, projects: RecentProject[], now = new Date()): Recent[] {
  const opened = new Set(projects.map((p) => p.path))
  const items = [
    ...caps
      .filter((c) => !opened.has(c.path) && !(c.project && opened.has(c.project)))
      .map((c) => ({ path: c.path, card: true, name: named(basename(c.path).replace(/\.(png|grip)$/, '')), duration: c.duration ?? 0, at: c.at, version: c.at })),
    ...projects.map((p) => {
      const c = caps.find((c) => c.path === p.path || c.project === p.path)
      return { path: p.path, card: false, name: named(p.name), duration: p.duration, at: Math.max(p.opened || p.modified, c?.at ?? 0), version: p.modified }
    }),
  ].sort((a, b) => b.at - a.at)
  return items.map(({ name, duration, ...i }) => ({ ...i, label: `${name}${duration ? ` (${clock(duration)})` : ''}, ${when(i.at, now)}`, group: period(i.at, now) }))
}

/** What a row shows: a screenshot itself, and a bundle's thumbnail.png (the frame at the saved playhead,
 *  written when its editor closes), else its screen or camera video, as a fresh recording has. */
async function picture(path: string): Promise<{ file: string; width: number; height: number }> {
  const png = async (file: string) => {
    const f = await open(file)
    const { buffer } = await f.read(Buffer.alloc(33), 0, 33, 0).finally(() => f.close())
    const size = pngInfo(buffer)
    if (!size) throw new Error(`not a PNG: ${file}`)
    return { file, ...size }
  }
  if (!path.endsWith('.grip')) return png(path)
  const t = await png(join(path, 'thumbnail.png')).catch(() => null)
  if (t) return t
  const { sources } = JSON.parse(await readFile(join(path, 'project.json'), 'utf8')) as Project
  const v = sources.screen ?? sources.camera
  if (!v) throw new Error(`no picture in ${path}`)
  return { file: join(path, v.file), width: v.width, height: v.height }
}

const thumbs = new Map<string, { version: number; icon: NativeImage }>() // by path

/** A row's 32×20 pt thumbnail at 2×, cropped to 16:10 so every label lines up. Quick Look makes it off the
 *  main thread, asked at the picture's own aspect since it stretches to the size asked: a hundred 5K
 *  screenshots decoded on the main thread would hold the menu up. Made once per version; a failed one
 *  shows clear and is tried again next time. */
async function thumbnail(r: Recent): Promise<NativeImage> {
  const hit = thumbs.get(r.path)
  if (hit?.version === r.version) return hit.icon
  try {
    const { file, width: w, height: h } = await picture(r.path)
    if (!w || !h) throw new Error(`no size for ${file}`)
    const img = await electron.nativeImage.createThumbnailFromPath(file, { width: 160, height: Math.round((160 * h) / w) })
    const { width, height } = img.getSize()
    const cw = Math.min(width, Math.round((height * 16) / 10))
    const ch = Math.min(height, Math.round((width * 10) / 16))
    const small = img.crop({ x: Math.round((width - cw) / 2), y: Math.round((height - ch) / 2), width: cw, height: ch }).resize({ width: 64, height: 40, quality: 'best' })
    const icon = electron.nativeImage.createFromBuffer(small.toPNG(), { scaleFactor: 2 })
    thumbs.set(r.path, { version: r.version, icon })
    return icon
  } catch {
    return blank()
  }
}
let clear: NativeImage | undefined // a row without a picture keeps its label in line with the rest
const blank = () => (clear ??= electron.nativeImage.createFromBitmap(Buffer.alloc(64 * 40 * 4), { width: 64, height: 40, scaleFactor: 2 }))

/** A Recent row, or the date header over the rows after it. */
export type Row = (Pick<Recent, 'path' | 'card' | 'label'> & { icon: NativeImage }) | { header: string }

/** The Recent submenu: every capture and recent project that still exists, newest first, under Finder's
 *  date headers, each with its thumbnail. */
export async function recentRows(now = new Date()): Promise<Row[]> {
  const length = (bundle: string) => readFile(join(bundle, 'project.json'), 'utf8').then((s) => (JSON.parse(s) as Project).sources.duration || 0, () => 0)
  const [caps, projects] = await Promise.all([
    Promise.all(captures().map(async (c) => (c.kind === 'recording' ? { ...c, duration: await length(c.path) } : c))),
    recentProjects().catch(() => []),
  ])
  const items = recents(caps, projects, now)
  const icons = await Promise.all(items.map(thumbnail))
  let shown = ''
  return items.flatMap(({ path, card, label, group }, i) => {
    const row = { path, card, label, icon: icons[i] }
    return group === shown ? [row] : [{ header: (shown = group) }, row]
  })
}
