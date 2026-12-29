// Owner: export. The export queue and the "export:*" IPC channels.
// Each job runs in its own hidden window (#/export?job=<id>), so a crash there cannot take down the
// editor and editing stays responsive. Jobs run one at a time, unattended: the menu bar icon turns
// into a progress ring (electron/shell/tray.ts), and a notification says when the queue drains. The window streams the file here through export:write: positioned writes into
// a hidden ".<name>.partial" beside the destination, renamed into place only once complete.
// A window that stays silent for SILENT_MS, more for a long recording (one that never loads, a step before the first
// frame that never answers), fails its job, so none sits at Starting 0% for ever. Each queued or running job is `export` work a quit asks about
// (electron/work.ts); a confirmed quit cancels it and removes its partial file.
//
// Editor:
//   export:enqueue(ExportRequest[]) -> JobInfo[] | null   asks for every destination not given; null = canceled
//   export:batch(ExportOptions) -> JobInfo[] | null       pick projects, then a folder, then export them all
//   export:list() -> JobInfo[]       the jobs running and waiting, and the last ENDED that ended
//   export:cancel(id)                a link's job, until its link exists, cancels the share too
//   export:reveal(id)
//   event export:update(JobInfo) on every change
// Export window (only the job's own window may call these):
//   export:job(id) -> JobSpec    export:write(id, position, bytes)    export:progress(id, p, phase)
//   export:done(id, size)        export:fail(id, message)
// Share links: once the file is complete, main hands it to share:upload (electron/share.ts) and the
// queue moves on; the job is done when the link exists.
// The Share button's own export (temp) belongs to its editor: closing the editor cancels it.
// Agents (electron/agents.ts) queue through exportWithoutAsking, which never shows a dialog.
import { app, BrowserWindow, ClipboardItem, clipboard, dialog, ipcMain, Notification, shell, type IpcMainInvokeEvent, type MenuItemConstructorOptions } from 'electron'
import { open, mkdir, readdir, readFile, rename, rm, stat, writeFile, type FileHandle } from 'node:fs/promises'
import { existsSync, rmSync } from 'node:fs'
import { basename, dirname, extname, isAbsolute, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { exportWindow } from './encode.ts'
import { hidden } from './windows.ts'
import { setSettings, settings } from './shell/settings.ts'
import { projectsDir, readProject } from './projects.ts'
import { analyzeVoice, owesVoice } from './audio.ts'
import { accountToken, signIn } from './account.ts'
import { shareFile } from './share.ts'
import { ShareError } from './upload.ts'
import { count } from './usage.ts'
import { begin, quitSettled } from './work.ts'
import { log } from './log.ts'
import type { Project } from '../src/shared/project.ts'
import { percent, plural, t } from '../src/shared/i18n.ts'
import { localized } from '../src/shared/messages.ts'
import { DESTINATIONS, jobOptions, safeFileName, uniqueName, watch, type ExportOptions, type ExportRequest, type JobInfo, type JobSpec, type JobState, type Phase } from '../src/engine/export/options.ts'

interface Job extends JobInfo {
  project?: Project // dropped once the job ends
  win?: BrowserWindow
  fh?: FileHandle
  tmp?: string // partial file, deleted unless renamed into place
  writes: Promise<unknown>
  owner?: BrowserWindow // the asking window of a quiet job, which shows its outcome (no notification while open), or of a temp one, which goes with it
  private?: boolean // share: a private link; left out, as the project's last one is
  agent?: boolean // an agent asked (exportWithoutAsking): its link stays off the clipboard
  work?: ReturnType<typeof begin> // in the quit prompt while queued or running
  silence?: NodeJS.Timeout // fails the job once its window says nothing for SILENT_MS
  share?: AbortController // cancels the upload until its link exists
}

const jobs = new Map<string, Job>()
let running: Job | undefined
let batch = { done: 0, failed: 0, last: undefined as Job | undefined }
/** Ended jobs export:list keeps: a long session's queue must not grow without end. */
const ENDED = 100
/** The longest a short project's export window may say nothing. The steps before its first frame (reading
 *  its sources and its mic's levels, starting the GPU) take seconds; every later step answers within
 *  STALL_MS in the window itself. */
const SILENT_MS = 60_000
/** Editors whose closing cancels their Share button's exports: one listener each, however many shares. */
const tied = new WeakSet<BrowserWindow>()
/** The folder the last file export went to (settings.exportFolder): the save panel opens there, and an
 *  agent's export lands there. The Desktop before the first one. */
const exportFolder = () => settings().exportFolder || app.getPath('desktop')
const tmpRoot = () => join(app.getPath('temp'), 'Grip Exports')
const active = (j: Job) => j.state === 'queued' || j.state === 'running' || j.state === 'uploading'
const say = (j: Job, what: string) => log(`[export] “${j.name}” ${what}`)
/** Called with every job change: the menu bar icon follows the queue. */
export const exportListeners: Array<(j: JobInfo) => void> = []

/** The export in progress for the menu bar: its name, 0..1 (0 while it starts or waits), and how many
 *  wait behind it. null when nothing is queued or running. */
export function exportStatus(): { name: string; progress: number; waiting: number } | null {
  const list = [...jobs.values()].filter((j) => j.state === 'queued' || j.state === 'running')
  if (!list.length) return null
  const j = running?.state === 'running' ? running : list[0]
  return { name: j.name, progress: j.state === 'running' ? j.progress : 0, waiting: list.length - 1 }
}

/** The menu bar menu's rows while exports run: which one, how far, and Cancel. */
export function exportMenuItems(): MenuItemConstructorOptions[] {
  const s = exportStatus()
  if (!s) return []
  return [
    { label: t('Exporting “{name}” · {pct}', { name: s.name, pct: percent(s.progress) }), enabled: false },
    ...(s.waiting ? [{ label: plural(s.waiting, '{n} more waiting', '{n} more waiting'), enabled: false }] : []),
    {
      label: s.waiting ? t('Cancel All Exports') : t('Cancel Export'),
      click: () => {
        for (const j of jobs.values()) if (j.state === 'queued' || j.state === 'running') void finish(j, 'canceled')
      },
    },
    { type: 'separator' },
  ]
}

function info(j: Job): JobInfo {
  const { id, name, bundle, options, dest, path, state, progress, phase, error, url, bytes, startedAt, finishedAt } = j
  return { id, name, bundle, options, dest, path, state, progress, phase, error, url, bytes, startedAt, finishedAt }
}

function broadcast(j: Job) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && w !== j.win) w.webContents.send('export:update', info(j))
  for (const f of exportListeners) f(info(j))
}

/** The job whose own export window sent this message. */
function own(e: IpcMainInvokeEvent, id: string): Job {
  const j = jobs.get(id)
  if (!j || !j.win || j.win.isDestroyed() || j.win.webContents !== e.sender) throw new Error('Not an active export.')
  j.silence?.refresh() // it speaks: the window is alive
  return j
}

function fsMessage(err: unknown, path: string): string {
  const code = (err as NodeJS.ErrnoException)?.code
  if (code === 'ENOSPC') return t('The disk is full. Free up some space and export again.')
  if (code === 'EACCES' || code === 'EPERM' || code === 'EROFS') return t('Grip cannot write to “{folder}”. Choose another folder.', { folder: dirname(path) })
  if (code === 'ENOENT') return t('The folder “{folder}” no longer exists.', { folder: dirname(path) })
  return err instanceof Error ? err.message : String(err)
}

/** Close the job's window (stopping its work at once) and let the next job start. */
function release(j: Job) {
  const win = j.win
  j.win = undefined // before destroy: the window's 'closed' handler then knows it was us
  clearTimeout(j.silence)
  if (win && !win.isDestroyed()) win.destroy()
  if (running === j) running = undefined
  void pump()
}

async function finish(j: Job, state: JobState, error?: string) {
  if (!active(j)) return
  if (state === 'done') countExport(j)
  Object.assign(j, { state, error, finishedAt: Date.now(), project: undefined }, state === 'done' && { progress: 1, phase: 'Done' })
  say(j, `${state}${error ? `: ${error}` : ''}`)
  release(j)
  await j.writes.catch(() => {})
  await j.fh?.close().catch(() => {})
  j.fh = undefined
  if (j.tmp) await rm(j.tmp, { force: true }).catch(() => {})
  j.tmp = undefined
  j.work?.end(state === 'failed' ? `failed: ${error}` : state) // once its partial file is gone
  for (const x of [...jobs.values()].filter((x) => !active(x)).slice(0, -ENDED)) jobs.delete(x.id) // the oldest ended
  // The Share button's own exports (temp) report through the Share button, and a quiet job through
  // its window while that is open, not a notification.
  if (j.dest !== 'temp' && !(j.owner && !j.owner.isDestroyed() && j.owner.isVisible())) {
    if (state === 'done') batch.done++
    if (state === 'failed') batch.failed++
    if (state !== 'canceled') batch.last = j
  }
  broadcast(j)
  if (!running) notifyIfIdle()
}

/** Which tools the exported video used: counts and switches, nothing it shows. */
function countExport({ options, dest, project: p }: Job) {
  count('exported', {
    format: options.format,
    size: options.size,
    dest,
    ...(p && {
      zooms: p.zooms.length,
      clips: p.clips.length,
      captions: p.style.captions.visible,
      camera: !!p.sources.camera && p.style.camera.visible,
      camera_cutout: !!p.sources.camera && p.style.camera.removeBackground,
      preset: !!p.preset,
    }),
  })
}

async function pump() {
  if (running) return
  const j = [...jobs.values()].find((x) => x.state === 'queued')
  if (!j) return
  running = j
  const tmp = join(dirname(j.path), `.${basename(j.path)}.partial`)
  let fh: FileHandle
  try {
    await mkdir(dirname(j.path), { recursive: true })
    await writeFile(partialLog(), tmp).catch(() => {}) // before the partial exists; a finished export leaves a harmless stale line
    fh = await open(tmp, 'w')
  } catch (err) {
    return finish(j, 'failed', fsMessage(err, j.path))
  }
  // Canceled while the file opened: the cancel found no file to remove and started the next job, so this
  // file goes here, and the job never starts.
  if (j.state !== 'queued') return void fh.close().then(() => rm(tmp, { force: true })).catch(() => {})
  j.state = 'running'
  Object.assign(j, { fh, tmp, phase: 'Starting', startedAt: Date.now() })
  say(j, 'started')
  // An enhanced mic or voiceover exports as it plays: its voice track first (made now if it never was).
  // A pass that fails leaves the raw audio, as the preview plays it, and so does one that hangs.
  // ponytail: bounded by the recording's length, which a pass made for real time never needs; a watchdog
  // fed by the pass's own progress (electron/audio.ts) would catch a hang sooner.
  if (j.project && owesVoice(j.project)) {
    j.phase = 'Enhancing voice'
    broadcast(j)
    const ms = 60_000 + (j.project.sources.duration || 0) * 1000
    await watch(analyzeVoice(j.bundle), 'voice pass', ms).catch(() => say(j, `voice pass still running after ${Math.round(ms / 1000)} s: exporting the raw audio`))
    const s = await readProject(j.bundle).then((p) => p.sources, () => undefined)
    if (j.state !== 'running' || !j.project) return // canceled meanwhile
    j.project.sources.mic = s?.mic ?? j.project.sources.mic
    j.project.sources.takes = s?.takes ?? j.project.sources.takes
    j.phase = 'Starting'
  }
  const win = (j.win = exportWindow(`export?job=${encodeURIComponent(j.id)}`))
  win.webContents.on('render-process-gone', (_e, d) => j.win === win && void finish(j, 'failed', t('The export stopped unexpectedly ({reason}).', { reason: d.reason })))
  win.on('closed', () => j.win === win && void finish(j, 'failed', t('The export window closed.')))
  // ponytail: the budget grows by 20 ms per recorded second (2 hours: 3.4 min), since opening a long recording's
  // sources and reading its mic's levels take longer; a message after each step before the first frame
  // (src/engine/export/index.ts) would let it stay at SILENT_MS.
  const quiet = SILENT_MS + (j.project?.sources?.duration || 0) * 20
  j.silence = setTimeout(() => {
    say(j, `said nothing for ${Math.round(quiet / 1000)} s at ${j.phase} ${Math.floor(j.progress * 100)}%`)
    void finish(j, 'failed', t('The export stopped responding. Export it again.'))
  }, quiet)
  broadcast(j)
}

let note: Notification | undefined // held: a collected notification no longer hears its click

/** Exports run unattended, so they end with a notification once nothing is left to do, Grip in
 *  front or not. A click shows the file, or opens the link. */
function notifyIfIdle() {
  if ([...jobs.values()].some(active)) return
  const { done, failed, last } = batch
  batch = { done: 0, failed: 0, last: undefined }
  if (hidden || done + failed === 0 || !Notification.isSupported()) return
  const j = last!
  const file = basename(j.path)
  const body =
    done + failed > 1 ? (failed ? t('{done} finished, {failed} failed.', { done, failed }) : plural(done, '{n} export is ready.', '{n} exports are ready.'))
    : failed ? t('“{name}”: {reason}', { name: j.name, reason: j.error ?? '' })
    : j.url ? t('The link to “{name}” is ready.', { name: j.name })
    : j.dest === 'clipboard' ? t('“{file}” is on the clipboard, ready to paste.', { file })
    : t('Saved “{file}” in {folder}.', { file, folder: basename(dirname(j.path)) })
  note = new Notification({ title: failed ? t('Export finished with errors') : t('Export finished'), body })
  note.on('click', () => {
    if (j.url) void shell.openExternal(j.url)
    else if (existsSync(j.path)) shell.showItemInFolder(j.path)
  })
  // Not allowed (the user said no, or an unsigned dev build): the menu bar's full ring still says done.
  note.on('failed', (_e, err) => console.warn('[export] notification not shown:', err))
  note.show()
}

/** `name.ext` in `dir`, numbered past files already there, ones this export picks (`taken`), and
 *  ones an export still on its way will write. */
function freePath(dir: string, name: string, ext: string, taken = new Set<string>()): string {
  const busy = (p: string) => taken.has(p) || existsSync(p) || [...jobs.values()].some((j) => active(j) && j.path === p)
  const path = join(dir, uniqueName(safeFileName(name, t('Untitled')), ext, (f) => busy(join(dir, f))))
  taken.add(path)
  return path
}

/** Resolve every destination up front (one save dialog, or one folder for many files), so the
 *  queue then runs without asking anything. Returns false when the user cancels. */
async function chooseFiles(parent: BrowserWindow | null, items: Array<{ name: string; ext: string; path?: string }>): Promise<boolean> {
  if (items.length === 1) {
    const it = items[0]
    const opts = { defaultPath: join(exportFolder(), `${safeFileName(it.name, t('Untitled'))}.${it.ext}`), filters: [{ name: it.ext.toUpperCase(), extensions: [it.ext] }] }
    const res = await (parent ? dialog.showSaveDialog(parent, opts) : dialog.showSaveDialog(opts))
    if (res.canceled || !res.filePath) return false
    it.path = res.filePath
  } else if (items.length > 1) {
    const opts = { defaultPath: exportFolder(), properties: ['openDirectory', 'createDirectory'] as Array<'openDirectory' | 'createDirectory'>, buttonLabel: t('Export Here'), message: plural(items.length, 'Choose a folder for {n} export', 'Choose a folder for {n} exports') }
    const res = await (parent ? dialog.showOpenDialog(parent, opts) : dialog.showOpenDialog(opts))
    if (res.canceled || !res.filePaths[0]) return false
    const dir = res.filePaths[0]
    const taken = new Set<string>()
    for (const it of items) it.path = freePath(dir, it.name, it.ext, taken)
  }
  if (items.length) setSettings({ exportFolder: dirname(items[items.length - 1].path!) })
  return true
}

/** Requests checked and their projects read: what each job exports, and where it may go. */
function prepare(reqs: ExportRequest[]) {
  if (!Array.isArray(reqs) || !reqs.length) throw new Error('Nothing to export.')
  return Promise.all(
    reqs.map(async (r) => {
      if (typeof r?.bundle !== 'string' || !isAbsolute(r.bundle)) throw new Error('Export needs the absolute path of a project.')
      if (r.path !== undefined && (typeof r.path !== 'string' || !isAbsolute(r.path))) throw new Error('Export paths must be absolute.')
      if (r.dir !== undefined && (typeof r.dir !== 'string' || !isAbsolute(r.dir))) throw new Error('Export folders must be absolute.')
      const project = r.project ?? (await readProject(r.bundle))
      const dest = DESTINATIONS.includes(r.dest) ? r.dest : 'file'
      const options = jobOptions(dest, r.options)
      return { project, options, dest, bundle: r.bundle, name: project.name || basename(r.bundle, '.grip'), ext: options.format, path: r.path, dir: r.dir, quiet: r.quiet === true, private: typeof r.private === 'boolean' ? r.private : undefined }
    }),
  )
}

/** Queue prepared jobs whose destinations are all known. */
function queue(items: Awaited<ReturnType<typeof prepare>>, parent: BrowserWindow | null, agent = false): JobInfo[] {
  const out = items.map((it) => {
    const id = crypto.randomUUID()
    // Clipboard, share, and temp exports land in a per-job temp folder, so the file keeps the project's name.
    const path = it.path ?? join(tmpRoot(), id, `${safeFileName(it.name, t('Untitled'))}.${it.ext}`)
    const j: Job = { id, name: it.name, bundle: it.bundle, options: it.options, dest: it.dest, path, project: it.project, state: 'queued', progress: 0, phase: 'Waiting', writes: Promise.resolve(), owner: ((it.quiet || it.dest === 'temp') && parent) || undefined, private: it.private, agent }
    jobs.set(id, j)
    j.work = begin('export', j.name, { abort: () => finish(j, 'canceled') })
    say(j, `queued: ${it.options.format} ${it.options.size}p to ${it.dest}${agent ? ', for an agent' : ''}`)
    broadcast(j)
    return info(j)
  })
  // The Share button's export is its editor's alone: nothing else takes the file, so it goes with the editor.
  if (parent && items.some((it) => it.dest === 'temp') && !tied.has(parent)) {
    tied.add(parent)
    parent.once('closed', () => {
      for (const j of jobs.values())
        if (j.owner === parent && j.dest === 'temp' && active(j)) {
          say(j, 'lost its editor')
          void finish(j, 'canceled')
        }
    })
  }
  void pump()
  return out
}

async function enqueue(parent: BrowserWindow | null, reqs: ExportRequest[]): Promise<JobInfo[] | null> {
  const items = await prepare(reqs)
  const taken = new Set<string>()
  let folder = ''
  for (const it of items) if (it.dest === 'file' && !it.path && it.dir && existsSync(it.dir)) it.path = freePath((folder = it.dir), it.name, it.ext, taken)
  if (folder) setSettings({ exportFolder: folder })
  if (!(await chooseFiles(parent, items.filter((it) => it.dest === 'file' && !it.path)))) return null
  // Links need an account: sign in (in the browser) before an export that would only fail at upload.
  if (items.some((it) => it.dest === 'share') && !accountToken() && !(await signIn())) return null
  return queue(items, parent)
}

export const SIGNED_OUT = 'Grip is signed out, and share links need a Bestboy account. Sign in from Grip (Share in the editor, or Sign In to Share Links in the menu bar menu), then share again.'

/** Queue one export for a caller that can answer no dialog (electron/agents.ts). A file goes to
 *  `path`, or into the export folder under the project's name, numbered past any file already there,
 *  so it never replaces one; a link needs an account already signed in. */
export async function exportWithoutAsking(r: ExportRequest): Promise<JobInfo> {
  const [it] = await prepare([r])
  if (it.dest === 'share' && !accountToken()) throw new Error(SIGNED_OUT)
  if (it.dest === 'file') {
    const dir = it.path ? dirname(it.path) : exportFolder()
    if (!existsSync(dir)) throw new Error(`The folder “${dir}” does not exist.`)
    it.path = freePath(dir, it.path ? basename(it.path, extname(it.path)) : it.name, it.ext)
  }
  return queue([it], null, true)[0]
}

/** The partial file of the running export, so the next launch deletes it if Grip dies mid-export
 *  (will-quit never runs on a crash, kill, or power loss) instead of leaving a hidden file beside the
 *  user's videos. One line: exports run one at a time. */
const partialLog = () => join(app.getPath('userData'), 'export-partial.txt')

/** Temp exports older than a day go, except files a share upload still reads (uploads survive restarts). */
async function sweepTemp() {
  const stale = await readFile(partialLog(), 'utf8').catch(() => '')
  if (isAbsolute(stale) && /\/\.[^/]+\.partial$/.test(stale)) await rm(stale, { force: true }).catch(() => {})
  const root = tmpRoot()
  // ponytail: reads the sharing domain's state file; a share:busy(path) contract if more callers need it.
  const uploading: string[] = await readFile(join(app.getPath('userData'), 'share.json'), 'utf8').then(
    (s) => (JSON.parse(s).jobs ?? []).filter((x: { state: string }) => !['done', 'failed', 'canceled'].includes(x.state)).map((x: { path: string }) => x.path),
    () => [],
  )
  for (const d of await readdir(root).catch(() => [])) {
    const p = join(root, d)
    if (uploading.some((u) => u.startsWith(p + '/'))) continue
    const s = await stat(p).catch(() => null)
    if (s && Date.now() - s.mtimeMs > 864e5) await rm(p, { recursive: true, force: true }).catch(() => {})
  }
}

export function registerExport() {
  void sweepTemp()
  quitSettled.push(() => {
    for (const j of jobs.values()) if (j.tmp) rmSync(j.tmp, { force: true })
  })

  ipcMain.handle('export:enqueue', (e, reqs: ExportRequest[]) => enqueue(BrowserWindow.fromWebContents(e.sender), reqs))

  ipcMain.handle('export:batch', async (e, options: ExportOptions) => {
    const parent = BrowserWindow.fromWebContents(e.sender)
    // Bundles are packages in the built app and plain folders in development: allow both.
    const opts = {
      title: t('Batch Export'),
      message: t('Choose the projects to export'),
      buttonLabel: t('Choose'),
      defaultPath: projectsDir(),
      properties: ['openFile', 'openDirectory', 'multiSelections'] as Array<'openFile' | 'openDirectory' | 'multiSelections'>,
      filters: [{ name: t('Grip Projects'), extensions: ['grip'] }],
    }
    const res = await (parent ? dialog.showOpenDialog(parent, opts) : dialog.showOpenDialog(opts))
    if (res.canceled) return null
    const bundles = res.filePaths.filter((p) => /\.grip\/?$/i.test(p))
    if (!bundles.length) throw new Error(t('Choose one or more Grip projects.'))
    return enqueue(parent, bundles.map((bundle) => ({ bundle, options, dest: 'file' as const })))
  })

  ipcMain.handle('export:list', () => [...jobs.values()].map(info))

  ipcMain.handle('export:cancel', (_e, id: string) => {
    const j = jobs.get(id)
    // Uploading, its link does not exist yet: the share goes too, and the job ends canceled once it has.
    if (j?.state === 'uploading') return j.share?.abort()
    if (j) return finish(j, 'canceled')
  })

  ipcMain.handle('export:reveal', (_e, id: string) => {
    const j = jobs.get(id)
    if (j && existsSync(j.path)) shell.showItemInFolder(j.path)
  })

  ipcMain.handle('export:job', (e, id: string): JobSpec => {
    const j = own(e, id)
    return { ...info(j), project: j.project! }
  })

  ipcMain.handle('export:write', (e, id: string, position: number, data: Uint8Array) => {
    const j = own(e, id)
    const fh = j.fh
    if (!fh || !Number.isSafeInteger(position) || position < 0 || !(data instanceof Uint8Array)) throw new Error('Invalid export write.')
    const write = j.writes.then(() => fh.write(data, 0, data.byteLength, position))
    j.writes = write
    return write.then(
      () => undefined,
      (err) => {
        void finish(j, 'failed', fsMessage(err, j.path))
        throw err
      },
    )
  })

  ipcMain.handle('export:progress', (e, id: string, p: number, phase: Phase) => {
    const j = own(e, id)
    // Never backwards within a phase (a new GIF pass restarts its own). 1 is reserved for "complete
    // on disk" (export:done), so the bar never sits at 100% early.
    const fresh = phase !== j.phase
    j.phase = phase
    j.progress = Math.min(Math.max(Number(p) || 0, fresh ? 0 : j.progress), 0.99)
    broadcast(j)
  })

  ipcMain.handle('export:done', async (e, id: string, size?: number) => {
    const j = own(e, id)
    clearTimeout(j.silence) // the window is done: the rest is ours, a slow disk's sync included
    try {
      await j.writes
      const fh = j.fh!
      if (Number.isSafeInteger(size) && size! >= 0) await fh.truncate(size)
      await fh.datasync()
      await fh.close()
      j.fh = undefined
      await rename(j.tmp!, j.path)
      j.tmp = undefined
      j.bytes = (await stat(j.path)).size
      if (j.dest === 'clipboard') {
        // A file reference, like Finder's Copy: pasting into Finder, Slack, or Mail attaches the file.
        await clipboard.write([new ClipboardItem({ 'electron application/osclipboard;format="public.file-url"': new Blob([pathToFileURL(j.path).href]) })])
      }
    } catch (err) {
      await finish(j, 'failed', fsMessage(err, j.path))
      throw err
    }
    if (j.dest !== 'share') return finish(j, 'done')
    // The file is complete: free the queue while share.ts uploads it (in the background, across restarts).
    Object.assign(j, { state: 'uploading', phase: 'Uploading', progress: 1 })
    say(j, 'uploading')
    j.work?.end('uploading') // the upload is the share's own work from here (electron/share.ts)
    release(j)
    broadcast(j)
    j.share = new AbortController()
    shareFile(j.path, { title: j.name, project: j.bundle, private: j.private, copy: !j.agent, signal: j.share.signal }).then((s) => s && s.link).then(
      (url: unknown) => {
        if (typeof url === 'string' && /^https?:\/\//.test(url)) return finish(Object.assign(j, { url }), 'done')
        return url === null ? finish(j, 'canceled') : finish(j, 'failed', t('The upload finished without a link.'))
      },
      // Refused at the monthly limit: the reason stands on its own, it is no failure to retry.
      (err: unknown) => finish(j, 'failed', err instanceof ShareError && err.status === 402 ? err.message : t('The video was saved, but the upload failed: {reason}', { reason: String((err as Error)?.message ?? err) })),
    )
  })

  ipcMain.handle('export:fail', (e, id: string, message: string) => {
    const j = own(e, id)
    return finish(j, 'failed', localized(String(message || t('The export failed.')).slice(0, 500)))
  })
}
