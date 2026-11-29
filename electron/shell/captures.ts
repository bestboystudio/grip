// Recent Captures: the last screenshots and recordings, newest first, in <userData>/captures.json.
// The panel under the menu bar icon (recent.ts) shows them with the recent projects, one grid under
// Finder's date headers: a capture reopens its result card, a project its editor.
// A screenshot that went to the clipboard lives in <userData>/Screenshots ($TMPDIR gets purged)
// while the list points at it. One on the Desktop is the user's: never deleted.
import electron from 'electron'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { open, readFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import type { Project, Shape } from '../../src/shared/project.ts'
import type { RecentProject } from '../projects.ts'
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

// ---- The panel's items ----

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

/** A file's name as a tile shows it: "Recording" or "Screenshot" for the name Grip gave it, which the
 *  date under it already says. */
const named = (file: string) => /^(Recording|Screenshot) \d{4}-\d\d-\d\d at /.exec(file)?.[1] ?? file

export interface Recent {
  path: string // the screenshot or the .grip bundle
  card: boolean // a click reopens its result card; else it opens in the editor
  kind: 'shot' | 'recording' // the filter's: a still project is a shot, an imported video a recording
  name: string
  duration: number // seconds; 0 for a shot
  at: number // its capture, or the project's last open
  version: number // changes when its picture may have: in its thumbnail's URL
  group: string // its date header
  when: string
}

/** Every capture and recent project, newest first, once each. A recording or a screenshot that became a
 *  project (opened in the editor, or Edit) is that project: it opens there. A project opened before
 *  Grip kept open times goes by its last save. */
export function recents(caps: Array<Capture & { duration?: number }>, projects: RecentProject[], now = new Date()): Recent[] {
  const opened = new Set(projects.map((p) => p.path))
  const items = [
    ...caps
      .filter((c) => !opened.has(c.path) && !(c.project && opened.has(c.project)))
      .map((c) => ({ path: c.path, card: true, kind: c.kind, name: named(basename(c.path).replace(/\.(png|grip)$/, '')), duration: c.duration ?? 0, at: c.at, version: c.at })),
    ...projects.map((p) => {
      const c = caps.find((c) => c.path === p.path || c.project === p.path)
      return { path: p.path, card: false, kind: p.duration ? 'recording' : 'shot', name: named(p.name), duration: p.duration, at: Math.max(p.opened || p.modified, c?.at ?? 0), version: p.modified } as const
    }),
  ].sort((a, b) => b.at - a.at)
  return items.map((i) => ({ ...i, group: period(i.at, now), when: when(i.at, now) }))
}

/** What a tile shows: a screenshot itself, and a bundle's thumbnail.png (the frame at the saved playhead,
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

/** A recent item's picture as a small JPEG, made by Quick Look off the main thread. Asked at the picture's
 *  own aspect, since Quick Look stretches to the size asked. A hundred 5K screenshots take ~140 ms. */
export async function thumbnail(path: string): Promise<Buffer> {
  const { file, width, height } = await picture(path)
  if (!width || !height) throw new Error(`no size for ${file}`)
  const img = await electron.nativeImage.createThumbnailFromPath(file, { width: 256, height: Math.round((256 * height) / width) })
  return img.toJPEG(85)
}
