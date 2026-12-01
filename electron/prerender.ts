// Owner: export. Export before the click: a few seconds after a project is saved or opened, a hidden window
// (#/export?prerender=1) encodes the MP4 chunks its next export needs (src/engine/export/chunks.ts), so that
// export only joins them. It runs only while nothing else wants the Mac: no recording, export, or preview
// playing, no camera or voice analysis (its save would restart the run), on power, and not hot. A hold or a
// newer save stops the run; what it encoded stays. The away restart closes it like an editor (shell/updating.ts).
// The chunk cache: one file per chunk in the Caches folder, least recently used out first past BUDGET, never
// past what the run in progress just made, and never filling the disk past RESERVE, which recordings need.
// Another app build renders other pixels, so each build has its own folder and the others go at launch.
//
// Export windows (an export or the prerender):
//   chunks:get(key) -> Uint8Array | null    chunks:has(keys) -> boolean[]    chunks:put(key, bytes) -> boolean (false: no room)
// Prerender window:
//   prerender:job() -> { bundle, project } | null    prerender:done()
// Editor:
//   prerender:hold(on)    true while its preview plays
import { app, BrowserWindow, ipcMain, powerMonitor, type IpcMainInvokeEvent } from 'electron'
import { mkdir, readdir, readFile, rename, rm, stat, statfs, utimes, writeFile } from 'node:fs/promises'
import { watch } from 'node:fs'
import { join } from 'node:path'
import { kindOf, openWindow } from './windows.ts'
import { projectEvents, readProject } from './projects.ts'
import { recordingEvents } from './recording.ts'
import { exportListeners } from './export.ts'
import { busy, quitConfirmed } from './work.ts'
import { owesVoice } from './audio.ts'
import type { Project } from '../src/shared/project.ts'

const GB = 1e9
const BUDGET = 20 * GB
const RESERVE = 20 * GB
const QUIET_MS = 3000 // after the last save
const FRESH_MS = 10 * 60e3 // what the current work made or read: never evicted for more of it

// ---- The cache ----

const index = new Map<string, { size: number; used: number }>()
let total = 0
let dir = ''
let ready: Promise<void> = Promise.resolve()
let writes = 0

/** The cache's folder for this build: Caches in a packaged app (no backups), the dev profile otherwise. */
function root() {
  return app.isPackaged ? join(app.getPath('home'), 'Library', 'Caches', app.getName(), 'Render') : join(app.getPath('userData'), 'Render Cache')
}

async function load() {
  // A dev build changes as the engine's sources do: it starts empty, and empties on every change below.
  const build = app.isPackaged ? `${app.getVersion()}-${process.getSystemVersion()}` : 'dev'
  dir = join(root(), build)
  for (const d of await readdir(root()).catch(() => [])) if (d !== build || !app.isPackaged) await rm(join(root(), d), { recursive: true, force: true })
  await mkdir(dir, { recursive: true })
  for (const f of await readdir(dir)) {
    const s = await stat(join(dir, f)).catch(() => null)
    if (!s?.isFile() || f.endsWith('.tmp')) await rm(join(dir, f), { force: true })
    else index.set(f, { size: s.size, used: s.mtimeMs }), (total += s.size)
  }
}

function clear() {
  ready = ready.then(async () => {
    index.clear()
    total = 0
    await rm(dir, { recursive: true, force: true })
    await mkdir(dir, { recursive: true })
  })
}

/** A key as its file name. Keys come from a renderer: only the shapes chunks.ts and the export engine make. */
function fileOf(key: unknown): string {
  if (typeof key !== 'string' || !/^(aac:)?[0-9a-f]{64}(:\d{1,7})?$/.test(key)) throw new Error('Not a chunk key.')
  return key.replaceAll(':', '-')
}

async function get(key: string): Promise<Uint8Array | null> {
  const f = fileOf(key)
  const e = index.get(f)
  if (!e) return null
  const bytes = await readFile(join(dir, f)).catch(() => null)
  if (!bytes) return forget(f), null
  e.used = Date.now()
  void utimes(join(dir, f), new Date(), new Date()).catch(() => {}) // the order survives a restart
  return bytes
}

function forget(f: string) {
  total -= index.get(f)?.size ?? 0
  index.delete(f)
}

/** Least recently used first, until `size` more fits in BUDGET. False when only fresh chunks are left. */
async function room(size: number): Promise<boolean> {
  if (total + size <= BUDGET) return true
  // ponytail: a sort per eviction; fine at tens of thousands of chunks, a heap if the budget grows.
  for (const [f, e] of [...index].sort((a, b) => a[1].used - b[1].used)) {
    if (total + size <= BUDGET) break
    if (Date.now() - e.used < FRESH_MS) return false
    forget(f)
    await rm(join(dir, f), { force: true })
  }
  return total + size <= BUDGET
}

async function put(key: string, bytes: Uint8Array): Promise<boolean> {
  const f = fileOf(key)
  if (!(bytes instanceof Uint8Array) || !bytes.length) throw new Error('Not a chunk.')
  if (index.has(f)) return true
  const fs = await statfs(dir)
  if (fs.bavail * fs.bsize - bytes.length < RESERVE || !(await room(bytes.length))) return false
  const tmp = join(dir, `${f}.${++writes}.tmp`) // two windows may put one key at once
  try {
    await writeFile(tmp, bytes)
    await rename(tmp, join(dir, f))
  } catch {
    await rm(tmp, { force: true })
    return false
  }
  index.set(f, { size: bytes.length, used: Date.now() })
  total += bytes.length
  return true
}

/** Only export windows read and fill the cache. */
function exporter(e: IpcMainInvokeEvent) {
  const w = BrowserWindow.fromWebContents(e.sender)
  if (!w || kindOf(w) !== 'export') throw new Error('Not an export window.')
}

// ---- The background renderer ----

const dirty = new Map<string, number>() // bundle -> when it was saved
let run: { bundle: string; win: BrowserWindow } | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const playing = new Set<number>() // editors whose preview plays
const watched = new Set<number>() // editors whose closing ends their hold
let recording = false
let hot = false
let quitting = false

function held() {
  return quitting || recording || hot || playing.size > 0 || busy('export', 'analysis') || powerMonitor.isOnBatteryPower()
}

/** Whether `w` is the prerender's hidden window, not an export the user started. */
export const prerendering = (w: BrowserWindow) => run?.win === w

/** Start the most recently saved project once it has been quiet for QUIET_MS, or stop the run when held. */
function kick() {
  clearTimeout(timer)
  if (held()) {
    stop()
    // ponytail: an analysis ends with no event, so a held bundle checks again every QUIET_MS; a work-ended hook in work.ts if more waits need it.
    if (dirty.size && busy('analysis')) timer = setTimeout(kick, QUIET_MS)
    return
  }
  if (run) return
  const [bundle, at] = [...dirty].sort((a, b) => b[1] - a[1])[0] ?? []
  if (!bundle) return
  if (Date.now() - at! < QUIET_MS) return void (timer = setTimeout(kick, QUIET_MS - (Date.now() - at!)))
  dirty.delete(bundle)
  const win = openWindow('export?prerender=1', { show: false, width: 480, height: 320, webPreferences: { backgroundThrottling: false } })
  run = { bundle, win }
  win.webContents.on('render-process-gone', () => !win.isDestroyed() && win.destroy())
  win.on('closed', () => {
    if (run?.win !== win) return
    run = null
    kick()
  })
}

/** Stop the run; its project waits for the next quiet moment. */
function stop() {
  if (!run) return
  const { bundle, win } = run
  run = null
  dirty.set(bundle, dirty.get(bundle) ?? 0)
  if (!win.isDestroyed()) win.destroy()
}

function saved(bundle: string) {
  if (run?.bundle === bundle) stop() // it renders the project as it was
  dirty.set(bundle, Date.now())
  kick()
}

function own(e: IpcMainInvokeEvent) {
  if (!run || run.win.isDestroyed() || run.win.webContents !== e.sender) throw new Error('Not the prerender window.')
  return run
}

export function registerPrerender() {
  ready = load().catch((e) => console.error('[prerender] cache:', e))
  if (!app.isPackaged) for (const d of ['src/engine', 'src/shared']) watch(join(import.meta.dirname, '..', d), { recursive: true }, clear).unref()

  ipcMain.handle('chunks:get', async (e, key: string) => (exporter(e), await ready, get(key)))
  ipcMain.handle('chunks:has', async (e, keys: string[]) => (exporter(e), await ready, keys.map((k) => index.has(fileOf(k)))))
  ipcMain.handle('chunks:put', async (e, key: string, bytes: Uint8Array) => (exporter(e), await ready, put(key, bytes)))

  ipcMain.handle('prerender:job', async (e): Promise<{ bundle: string; project: Project } | null> => {
    const { bundle } = own(e)
    const project = await readProject(bundle).catch(() => null)
    // A voice pass still owed runs first (it started when the project opened) and saves the project again.
    return project && !owesVoice(project) ? { bundle, project } : null
  })
  ipcMain.handle('prerender:done', (e) => own(e).win.destroy())
  ipcMain.handle('prerender:hold', (e, on: boolean) => {
    const id = e.sender.id
    if (!watched.has(id)) watched.add(id), e.sender.once('destroyed', () => (watched.delete(id), playing.delete(id), kick()))
    void (on ? playing.add(id) : playing.delete(id))
    kick()
  })

  projectEvents.on('saved', saved)
  projectEvents.on('opened', saved) // made by an older build, or never rendered
  recordingEvents.on('state', (s: string) => {
    recording = s !== 'idle'
    kick()
  })
  exportListeners.push(() => kick())
  powerMonitor.on('on-battery', kick)
  powerMonitor.on('on-ac', kick)
  powerMonitor.on('thermal-state-change', ({ state }) => {
    hot = state === 'serious' || state === 'critical'
    kick()
  })
  quitConfirmed.push(() => {
    quitting = true // only a confirmed quit: a canceled one changes nothing (electron/work.ts)
    stop()
  })
}
