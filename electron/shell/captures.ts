// Recent Captures: the last screenshots and recordings, newest first, in <userData>/captures.json.
// The menu bar menu and the toolbar's gear menu list them under date headers; each reopens its
// result card, and a list taller than the screen scrolls, as any macOS menu does. Both menus list
// Recent Projects beside them, the same way, so a closed editor is one click back.
// A screenshot that went to the clipboard lives in <userData>/Screenshots ($TMPDIR gets purged)
// while the list points at it. One on the Desktop is the user's: never deleted.
import electron from 'electron'
import type { NativeImage } from 'electron'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { open, readFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import type { Project, Shape } from '../../src/shared/project.ts'
import type { RecentProject } from '../projects.ts'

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
    console.warn('[captures] not saved:', (e as Error).message)
  }
}

export function addCapture(c: Capture) {
  const list = captures()
  save(list, remember(list, c))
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

// ---- Menu rows ----

const thumbs = new Map<string, NativeImage>() // by path: a capture's pictures never change
const projectThumbs = new Map<string, { at: number; icon: NativeImage }>() // by path: a project's changes with each save

/** A 32×20 pt thumbnail (16:10, cropped to fill so every label lines up), drawn at 2×. */
function thumbnail(img: NativeImage): NativeImage {
  const { width: w, height: h } = img.getSize()
  if (!w || !h) return img
  const cw = Math.min(w, Math.round((h * 16) / 10))
  const ch = Math.min(h, Math.round((w * 10) / 16))
  const small = img.crop({ x: Math.round((w - cw) / 2), y: Math.round((h - ch) / 2), width: cw, height: ch }).resize({ width: 64, height: 40, quality: 'best' })
  return electron.nativeImage.createFromBuffer(small.toPNG(), { scaleFactor: 2 })
}

/** Quick Look's thumbnail of `file`, made off the main thread, asked for at the file's own w × h aspect
 *  (it stretches to the size asked). A hundred full-size screenshots decoded on the main thread would
 *  hold the menu up before it opens; through Quick Look, a hundred 5K ones take ~140 ms once. */
function look(file: string, w: number, h: number): Promise<NativeImage> {
  if (!w || !h) return Promise.reject(new Error(`no size for ${file}`))
  return electron.nativeImage.createThumbnailFromPath(file, { width: 160, height: Math.round((160 * h) / w) }).then(thumbnail)
}

/** A PNG's thumbnail, at the size its header gives. */
async function lookPNG(file: string): Promise<NativeImage> {
  const f = await open(file)
  const { buffer: b } = await f.read(Buffer.alloc(24), 0, 24, 0).finally(() => f.close())
  return look(file, b.readUInt32BE(16), b.readUInt32BE(20))
}

/** `path`'s thumbnail from the cache, made once; a failed one shows none and is tried again next time. */
const cached = async (path: string, make: () => Promise<NativeImage>) =>
  thumbs.get(path) ?? make().then((img) => (thumbs.set(path, img), img), () => electron.nativeImage.createEmpty())

/** "00:24", "1:02:03", as the result card shows a duration. */
function clock(t: number): string {
  const s = Math.floor(t)
  const mm = String(Math.floor(s / 60) % 60).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm}:${ss}` : `${mm}:${ss}`
}

/** Finder's groups for Recents: "Today", "Yesterday", "Previous 7 Days", "Previous 30 Days", then the
 *  month for this year ("October") and the year before it ("2025"). */
export function period(at: number, now = new Date()): string {
  const d = new Date(at)
  const days = (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5
  if (days < 1) return 'Today'
  if (days < 2) return 'Yesterday'
  if (days < 7) return 'Previous 7 Days'
  if (days < 30) return 'Previous 30 Days'
  return d.getFullYear() === now.getFullYear() ? d.toLocaleDateString([], { month: 'long' }) : String(d.getFullYear())
}

/** "10:27" under Today and Yesterday, "Oct 6, 10:27" under the rest. */
function when(at: number, now: Date): string {
  const d = new Date(at)
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return /^(Today|Yesterday)$/.test(period(at, now)) ? time : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`
}

/** A menu row, or the date header over the rows after it. */
export type Row = { path: string; label: string; icon?: NativeImage; header?: true }

/** `rows`, newest first, under a header per period. A date never gets newer down the list (a project
 *  opened before Grip kept open times goes by its last save), so each header shows once. */
export function dated(rows: Array<Row & { at: number }>, now = new Date()): Row[] {
  let t = Infinity
  let shown = ''
  return rows.flatMap(({ at, ...row }) => {
    const p = period((t = Math.min(t, at)), now)
    return p === shown ? [row] : [{ path: '', label: (shown = p), header: true as const }, row]
  })
}

/** Every capture, under date headers: "Screenshot, 10:27", "Recording (00:24), 10:27" (a renamed one by
 *  its name), each with a thumbnail. */
export async function captureRows(now = new Date()): Promise<Row[]> {
  const rows = await Promise.all(
    captures().map(async (c) => {
      if (c.kind === 'shot') return { path: c.path, label: `Screenshot, ${when(c.at, now)}`, icon: await cached(c.path, () => lookPNG(c.path)), at: c.at }
      const sources = await readFile(join(c.path, 'project.json'), 'utf8').then((s) => (JSON.parse(s) as Project).sources, () => null)
      const name = basename(c.path, '.grip')
      const label = `${/^Recording \d{4}-\d\d-\d\d at /.test(name) ? 'Recording' : name}${sources?.duration ? ` (${clock(sources.duration)})` : ''}, ${when(c.at, now)}`
      const v = sources?.screen ?? sources?.camera // Quick Look's frame of the video
      const icon = await cached(c.path, () => (v ? look(join(c.path, v.file), v.width, v.height) : Promise.reject(new Error('no video'))))
      return { path: c.path, label, icon, at: c.at }
    }),
  )
  return dated(rows, now)
}

/** Every recent project, under date headers by when it was opened last: its name and length, and its
 *  thumbnail (the frame at the saved playhead). */
export async function projectRows(recent: RecentProject[], now = new Date()): Promise<Row[]> {
  const rows = await Promise.all(
    recent.map(async (p) => {
      let t = projectThumbs.get(p.path)
      if (!t || t.at !== p.modified) {
        const icon = p.thumbnail ? await lookPNG(p.thumbnail).catch(() => electron.nativeImage.createEmpty()) : electron.nativeImage.createEmpty()
        projectThumbs.set(p.path, (t = { at: p.modified, icon }))
      }
      return { path: p.path, label: p.duration ? `${p.name} (${clock(p.duration)})` : p.name, icon: t.icon, at: p.opened || p.modified }
    }),
  )
  return dated(rows, now)
}
