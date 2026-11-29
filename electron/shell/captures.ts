// Recent Captures: the last screenshots and recordings, newest first, in <userData>/captures.json.
// The menu bar menu and the toolbar's gear menu list them; each reopens its result card. Both menus
// list Recent Projects beside them, with the same thumbnails, so a closed editor is one click back.
// A screenshot that went to the clipboard lives in <userData>/Screenshots ($TMPDIR gets purged)
// while the list points at it. One on the Desktop is the user's: never deleted.
import electron from 'electron'
import type { NativeImage } from 'electron'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import type { Project, Shape } from '../../src/shared/project.ts'
import type { RecentProject } from '../projects.ts'
import { log } from '../log.ts'

export interface Capture {
  kind: 'shot' | 'recording'
  path: string // the PNG, or the .grip bundle
  at: number // ms since epoch
  project?: string // a shot's still project, made by its first Edit: every later Edit opens it again
  marks?: { raw: string; shapes: Shape[] } // a shot drawn on: the image as taken (Grip's), and the shapes
}

export const KEEP = 5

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

// ---- Menu rows ----

const thumbs = new Map<string, NativeImage>() // by path: a capture's pictures never change
const projectThumbs = new Map<string, { at: number; icon: NativeImage }>() // by path: a project's changes with each save
/** Only the thumbnails of rows listed now stay: the lists hold a few, a session makes many. */
const keep = <T>(cache: Map<string, T>, paths: string[]) => cache.forEach((_v, p) => paths.includes(p) || cache.delete(p))

/** A 32×20 pt thumbnail (16:10, cropped to fill so every label lines up), drawn at 2×. */
function thumbnail(img: NativeImage): NativeImage {
  const { width: w, height: h } = img.getSize()
  if (!w || !h) return img
  const cw = Math.min(w, Math.round((h * 16) / 10))
  const ch = Math.min(h, Math.round((w * 10) / 16))
  const small = img.crop({ x: Math.round((w - cw) / 2), y: Math.round((h - ch) / 2), width: cw, height: ch }).resize({ width: 64, height: 40, quality: 'best' })
  return electron.nativeImage.createFromBuffer(small.toPNG(), { scaleFactor: 2 })
}

/** "00:24", "1:02:03", as the result card shows a duration. */
function clock(t: number): string {
  const s = Math.floor(t)
  const mm = String(Math.floor(s / 60) % 60).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return s >= 3600 ? `${Math.floor(s / 3600)}:${mm}:${ss}` : `${mm}:${ss}`
}

/** "10:27" today, "Oct 6, 10:27" before. */
function when(at: number): string {
  const d = new Date(at)
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return d.toDateString() === new Date().toDateString() ? time : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`
}

/** One row per capture: "Screenshot, 10:27", "Recording (00:24), 10:27" (a renamed one by its name), and a thumbnail. */
export async function captureRows(): Promise<Array<{ path: string; label: string; icon: NativeImage }>> {
  const list = captures()
  keep(thumbs, list.map((c) => c.path))
  return Promise.all(
    list.map(async (c) => {
      if (c.kind === 'shot') {
        if (!thumbs.has(c.path)) thumbs.set(c.path, thumbnail(electron.nativeImage.createFromPath(c.path)))
        return { path: c.path, label: `Screenshot, ${when(c.at)}`, icon: thumbs.get(c.path)! }
      }
      const sources = await readFile(join(c.path, 'project.json'), 'utf8').then((s) => (JSON.parse(s) as Project).sources, () => null)
      const name = basename(c.path, '.grip')
      const label = `${/^Recording \d{4}-\d\d-\d\d at /.test(name) ? 'Recording' : name}${sources?.duration ? ` (${clock(sources.duration)})` : ''}, ${when(c.at)}`
      // Quick Look's frame of the video, asked for at the video's own aspect (it stretches to the size asked).
      const v = sources?.screen ?? sources?.camera
      if (!thumbs.has(c.path) && v?.width && v.height) {
        const frame = await electron.nativeImage.createThumbnailFromPath(join(c.path, v.file), { width: 160, height: Math.round((160 * v.height) / v.width) }).catch(() => null)
        if (frame) thumbs.set(c.path, thumbnail(frame))
      }
      return { path: c.path, label, icon: thumbs.get(c.path) ?? electron.nativeImage.createEmpty() }
    }),
  )
}

/** One row per recent project: its name and length, and its thumbnail (the frame at the saved playhead). */
export function projectRows(recent: RecentProject[]): Array<{ path: string; label: string; icon: NativeImage }> {
  keep(projectThumbs, recent.map((p) => p.path))
  return recent.map((p) => {
    let t = projectThumbs.get(p.path)
    if (!t || t.at !== p.modified) {
      t = { at: p.modified, icon: p.thumbnail ? thumbnail(electron.nativeImage.createFromPath(p.thumbnail)) : electron.nativeImage.createEmpty() }
      projectThumbs.set(p.path, t)
    }
    return { path: p.path, label: p.duration ? `${p.name} (${clock(p.duration)})` : p.name, icon: t.icon }
  })
}
