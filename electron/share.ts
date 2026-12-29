// Owner: sharing. Share links on the Bestboy platform (electron/upload.ts speaks its API), as the signed-in account
// (electron/account.ts). Uploads run here, in the background, and survive network loss and app restarts (state in
// userData/share.json). The link exists, and is copied, as soon as the server knows the item: long before the bytes
// are up, the link page shows the upload's progress.
// Until its link exists an upload is work a quit asks about (electron/work.ts); a confirmed quit stops it for this run,
// and it goes on at the next launch. A failure nobody waits for any more (the link went out, or the share started in
// an earlier run) says so in a notification: the Share button is often closed by then.
//
//   share:upload(path, {title?, private?, project?, terms?}) -> link, or null when canceled before the link existed.
//                                         path: an exported video, or a .grip bundle (sent as an archive).
//                                         project: the bundle a video share belongs to (the Share button finds it).
//                                         terms: the Terms date the Share button showed, which the share accepts.
//                                         private: left out, as the project's last choice (share:choice).
//   share:jobs() -> Job[]                 share:progress (event to every window) -> Job, on every change
//   share:status(jobId) -> Job            refresh views, comments, and privacy from the server
//   share:update(jobId, {private}) -> Job
//   share:choice(project, private?) -> boolean | undefined    who could watch its last link, or what the user picked
//                                         since, once given; undefined: never shared. An event to every window, with
//                                         the project and the choice, each time it changes
//   share:cancel(jobId)                   stop the upload and delete the link
//   share:copy(text)                      share:open(jobId): the link in the browser
//   share:import(url) -> bundle path      open a shared project link in the editor; grip://open?url=<link> does the same
import { app, BrowserWindow, clipboard, ipcMain, nativeImage, Notification, shell } from 'electron'
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { createWriteStream, readFileSync } from 'node:fs'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { promisify } from 'node:util'
import { SERVER, accountToken, forget, refresh } from './account.ts'
import { api, ShareError, upload, type Upload } from './upload.ts'
import { bundleArg, followFile, locked, projectEvents, projectsDir, writeFileAtomic } from './projects.ts'
import { hidden, prompt } from './windows.ts'
import { openProject } from './shell/recorder.ts'
import { count } from './usage.ts'
import { begin } from './work.ts'
import { plainError } from './shell/errors.ts'
import { log } from './log.ts'
import { t } from '../src/shared/i18n.ts'
import { nextPrivate } from '../src/shared/share.ts'

const exec = promisify(execFile)

export interface Job extends Upload {
  id: string
  server: string // the share server this job talks to
  path: string // what the user shared: a video file or a .grip bundle
  project?: string // the bundle this share belongs to
  state: 'preparing' | 'uploading' | 'waiting' | 'processing' | 'done' | 'failed' | 'canceled'
  sent: number // bytes up
  note?: string // why it waits or failed, in plain language
  opensAt?: string // refused at the monthly limit: when uploads open again (ISO)
  link?: string
  createdAt: number
}

const state = { jobs: [] as Job[] }
let stateFile = ''
const running = new Map<string, AbortController>()
/** Who waits for each job's link, and whether they still show its failure (shareFile's `heard`). */
const waiters = new Map<string, { resolve(job: Job | null): void; reject(e: Error): void; heard(): boolean }>()
// Jobs started in this run, each with whether its link goes to the clipboard: the user's does, an agent's
// never takes over what the user copied.
const startedNow = new Map<string, boolean>()
const lastEmit = new Map<string, number>()

let saving = Promise.resolve()
/** A link never leaves share.json before its project's choice is on disk: a quit in between would make the next one public. */
function persist() {
  saving = Promise.all([saving, choosing])
    .then(async () => {
      await writeFile(stateFile + '.tmp', JSON.stringify(state))
      await rename(stateFile + '.tmp', stateFile)
    })
    .catch((e) => log(`[share] could not save share.json: ${e}`))
}

/** Who can watch a project's next link (nextPrivate), in a file of its own in the bundle: it outlives the link and the
 *  200 shares kept here, and goes along when the project is renamed or moved. undefined: never shared. */
const choiceFile = (project: string) => followFile(join(project, 'share.json'))
const readChoice = (project: string): Promise<boolean | undefined> =>
  readFile(choiceFile(project), 'utf8').then((s) => { const v = JSON.parse(s)?.private; return typeof v === 'boolean' ? v : undefined }).catch(() => undefined)
function writeChoice(project: string, isPrivate: boolean) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('share:choice', project, isPrivate)
  return locked(() => writeFileAtomic(choiceFile(project), JSON.stringify({ private: isPrivate }))).catch((e) => log(`[share] could not keep who can watch “${basename(project)}”: ${e}`))
}
let choosing = Promise.resolve() // the choices on their way to disk, in order; share.json waits for them (persist)
const choiceOf = (project: string) => choosing.then(() => readChoice(project))
const choose = (project: string, isPrivate: boolean) => (choosing = choosing.then(() => writeChoice(project, isPrivate)))
/** `job` is as private as the server says now: a change is the project's choice too. */
function setPrivate(job: Job, isPrivate: boolean) {
  if (job.project && job.private !== isPrivate) void choose(job.project, isPrivate)
  job.private = isPrivate
}
/** Call as `job` leaves the list, before it does: a project shared before bundles kept the choice takes it from its
 *  newest share. */
function leave({ project }: Job) {
  const last = project && state.jobs.findLast((j) => j.project === project)
  if (last) choosing = choosing.then(async () => ((await readChoice(project)) === undefined ? writeChoice(project, last.private) : undefined))
}

const say = (job: Job, what: string) => log(`[share] ${job.kind} “${job.title}” ${what}`)

function emit(job: Job, throttle = false) {
  const now = Date.now()
  if (throttle && now - (lastEmit.get(job.id) ?? 0) < 100) return
  lastEmit.set(job.id, now)
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('share:progress', job)
}

const plain = (e: unknown) =>
  (e as NodeJS.ErrnoException)?.code === 'ENOSPC' ? t('Your disk is full. Free up some space and share again.')
  : plainError(e).message

function find(id: string): Job {
  const job = state.jobs.find((j) => j.id === id)
  if (!job) throw new Error(t('That share is gone.'))
  return job
}

/** The bundle the link with this item id was shared from on this Mac (electron/feedback.ts renders its frames):
 *  that of `version` when given, or of its newest version. A share from before versions counts as version 1.
 *  ponytail: only the last 200 shares are kept; record the item id on the project if older links need frames. */
export function sharedFrom(itemId: string, version?: number) {
  const shares = state.jobs.filter((j) => j.server === SERVER && j.remote?.id === itemId)
  return (version === undefined ? shares.at(-1) : shares.findLast((j) => (j.remote!.version ?? 1) === version))?.project
}

/** The newest share of the file at path, as it stands (electron/agents.ts and demo.ts read an agent's link after a restart). */
export const shareFor = (path: string): Job | undefined => state.jobs.findLast((j) => j.path === path)

/** Upload a video or .grip bundle in the background; resolves to the job once its link exists, or null when canceled
 *  before (also used by export). versionOf: the link's item id to add the video to as its next version (electron/upload.ts).
 *  private: left out, the project's last choice: the result card and an agent may not know of it.
 *  copy: false keeps the link off the clipboard, for an agent's share. signal: cancels the share while its link does not
 *  exist yet, as share:cancel does. heard: whether the caller still shows a failure before the link exists (export.ts
 *  and agents report theirs); one it would not show is a notification. */
export async function shareFile(path: string, o: { title?: string; private?: boolean; project?: string; terms?: string; chapters?: Upload['chapters']; versionOf?: string; gif?: string; copy?: boolean; signal?: AbortSignal; heard?: () => boolean } = {}): Promise<Job | null> {
  if (!accountToken()) throw new Error(t('Sign in to share links.'))
  const s = await stat(path).catch(() => null)
  if (!s) throw new Error(t('The file to share is gone.'))
  const kind = s.isDirectory() ? 'project' : 'video'
  const project = o.project ?? (kind === 'project' ? path : undefined)
  const chosen = project ? await choiceOf(project) : undefined
  const last = project ? state.jobs.findLast((j) => j.project === project && j.kind === kind) : undefined
  const job: Job = {
    id: randomUUID(),
    server: SERVER,
    path,
    project,
    kind,
    title: o.title?.trim() || basename(path).replace(/\.[^.]+$/, ''),
    private: o.private ?? nextPrivate(last, chosen),
    terms: o.terms,
    chapters: o.chapters,
    versionOf: o.versionOf,
    gif: o.gif,
    file: path,
    size: s.size,
    mtimeMs: s.mtimeMs,
    state: 'preparing',
    sent: 0,
    createdAt: Date.now(),
  }
  if (project && job.private !== chosen) void choose(project, job.private)
  for (const old of state.jobs.slice(0, -199)) leave(old)
  state.jobs = [...state.jobs.slice(-199), job]
  startedNow.set(job.id, o.copy !== false)
  persist()
  emit(job)
  say(job, `started: ${(job.size / 1e6).toFixed(1)} MB${job.versionOf ? ', a new version' : ''}`)
  const created = new Promise<Job | null>((resolve, reject) => waiters.set(job.id, { resolve, reject, heard: o.heard ?? (() => true) }))
  drive(job)
  const stop = () => waiters.has(job.id) && void cancel(job).catch(() => {})
  o.signal?.addEventListener('abort', stop, { once: true })
  if (o.signal?.aborted) stop() // while the file was looked at
  return created
}

async function drive(job: Job) {
  if (running.has(job.id)) return
  const ac = new AbortController()
  running.set(job.id, ac)
  // Until its link exists, a quit asks first; confirmed, the upload stops for this run, as it is (share.json has
  // it), and goes on at the next launch.
  const work = job.link
    ? undefined
    : begin('upload', job.title, {
        abort: () => {
          say(job, 'paused for the next launch')
          ac.abort()
          work?.end('paused for the next launch')
        },
      })
  let used = '' // the token the last call sent: a 401 signs out only while it is still the account's
  try {
    if (job.kind === 'project' && !job.remote) {
      // Pack (again, after a restart) until the server knows the item; from then on the bytes must not change.
      job.state = 'preparing'
      emit(job)
      const dir = join(app.getPath('userData'), 'share')
      await mkdir(dir, { recursive: true })
      job.file = join(dir, `${job.id}.tar`)
      await exec('tar', ['-cf', job.file, '--exclude', '.DS_Store', '-C', dirname(job.path), basename(job.path)], { signal: ac.signal }).catch((e) => {
        throw (e as NodeJS.ErrnoException).code === 'ENOSPC' || ac.signal.aborted ? e : new Error(t('Could not pack the project: {reason}', { reason: String(e.stderr || e.message).trim().split('\n')[0] }))
      })
      const s = await stat(job.file)
      job.size = s.size
      job.mtimeMs = s.mtimeMs
      persist()
    }
    if (job.kind === 'video' && !job.remote) job.meta ??= (await videoMeta(job.path)) ?? undefined
    const item = await upload(job.server, () => (used = accountToken()), job, {
      signal: ac.signal,
      progress(sent, st, note) {
        const changed = st !== job.state || note !== job.note
        if (st !== job.state) say(job, `${st}${note ? `: ${note}` : ''}`)
        job.sent = sent
        job.state = st
        job.note = note
        if (changed) persist()
        emit(job, !changed)
      },
      created() {
        // Counted once per share, a share resumed in a later run too. Copied only in the run that started it: at a
        // later launch, the user may have copied something since.
        if (!job.link) count('shared', { kind: job.kind })
        job.link = job.remote!.link
        persist()
        emit(job)
        say(job, 'has its link')
        if (startedNow.get(job.id)) clipboard.writeText(job.link)
        startedNow.delete(job.id)
        if (job.terms) void refresh() // accepted: the Share button's Terms line goes away
        waiters.get(job.id)?.resolve(job)
        waiters.delete(job.id)
        work?.end('link created')
      },
      poster: job.kind === 'video' ? () => poster(job.path) : undefined,
    })
    setPrivate(job, item.private)
    Object.assign(job, { state: 'done', link: item.link, sent: job.size, note: undefined })
    say(job, 'uploaded')
    if (job.kind === 'project') await rm(job.file, { force: true })
  } catch (e) {
    if (ac.signal.aborted) return
    if (e instanceof ShareError && e.status === 401) forget(used)
    job.state = 'failed'
    job.note = plain(e)
    job.opensAt = (e as ShareError).opensAt
    say(job, `failed: ${job.note}`)
    work?.end(`failed: ${job.note}`)
    // A failed job is never resumed: its packed copy of the project only takes space.
    if (job.kind === 'project') await rm(join(app.getPath('userData'), 'share', `${job.id}.tar`), { force: true }).catch(() => {})
    const waiter = waiters.get(job.id)
    waiters.delete(job.id)
    waiter?.reject(e instanceof ShareError ? e : new Error(job.note))
    if (!waiter?.heard()) stopped(job)
  } finally {
    running.delete(job.id)
    work?.end(job.state)
    if (job.state !== 'canceled') {
      persist()
      emit(job)
    }
  }
}

let note: Notification | undefined // held: a collected notification no longer hears its click

/** A share that failed with nobody to show it: its link went out already, it started in an earlier run, or the Share
 *  button that started it is no longer in front (an upload gives up after about an hour offline). A click opens its
 *  project, where Share makes a new link. */
function stopped(job: Job) {
  if (hidden || !Notification.isSupported()) return
  note = new Notification({ title: t('Upload stopped'), body: t('“{name}”: {reason}', { name: job.title, reason: job.note ?? '' }) })
  note.on('click', () => job.project && openProject(job.project))
  note.on('failed', (_e, err) => log(`[share] notification not shown: ${err}`))
  note.show()
}

/** Stop a share and delete its link: a finished link must really be gone before it leaves the list; an unfinished one
 *  is swept by the server anyway. */
async function cancel(job: Job) {
  if (job.remote && job.state === 'done') await api(job.server, accountToken(), 'DELETE', `/api/items/${job.remote.id}`)
  else if (job.remote) api(job.server, accountToken(), 'DELETE', `/api/items/${job.remote.id}`).catch(() => {})
  say(job, 'canceled')
  running.get(job.id)?.abort()
  job.state = 'canceled'
  leave(job)
  state.jobs = state.jobs.filter((j) => j !== job)
  waiters.get(job.id)?.resolve(null)
  waiters.delete(job.id)
  if (job.kind === 'project') await rm(join(app.getPath('userData'), 'share', `${job.id}.tar`), { force: true })
  persist()
  emit(job)
}

/** A video to read with mediabunny, loaded on first use: its ~25 ms of modules stay out of the launch. */
async function openVideo(path: string) {
  const { ALL_FORMATS, FilePathSource, Input } = await import('mediabunny')
  return new Input({ source: new FilePathSource(path), formats: ALL_FORMATS })
}

/** A video's length and display size, which the link page lays out with before it loads. */
async function videoMeta(path: string): Promise<Upload['meta'] | null> {
  const input = await openVideo(path)
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track) return null
    return { duration: await input.computeDuration(), width: await track.getDisplayWidth(), height: await track.getDisplayHeight() }
  } catch {
    return null
  } finally {
    input.dispose()
  }
}

/** Poster frame for the link page and link previews, from Quick Look. Quick Look can answer
 *  with the generic file icon while it has no thumbnail yet, so the image must have the video's shape.
 *  Optional: null when there is no good frame. */
async function poster(path: string): Promise<Buffer | null> {
  const input = await openVideo(path)
  try {
    const track = await input.getPrimaryVideoTrack()
    if (!track) return null
    const aspect = (await track.getDisplayWidth()) / (await track.getDisplayHeight())
    for (let i = 0; i < 4; i++) {
      // 960 px (2x of a 480 box) at q70 is ~40 kB: big enough for link previews, small enough not to slow 4G playback.
      const jpg = (await nativeImage.createThumbnailFromPath(path, { width: 480, height: 480 })).toJPEG(70)
      const { width, height } = nativeImage.createFromBuffer(jpg).getSize() // getSize() on the thumbnail reports the box
      if (width && Math.abs(width / height / aspect - 1) < 0.03) return jpg
      await new Promise((r) => setTimeout(r, 500))
    }
    return null
  } catch {
    return null
  } finally {
    input.dispose()
  }
}

/** Download a shared project (its link page, its archive URL, or grip://open?url=<either>) into the projects
 *  folder under a free name, and open it in the editor. */
export async function importProject(link: string, ask: boolean): Promise<string | null> {
  const raw = link.startsWith('grip:') ? (new URL(link).searchParams.get('url') ?? '') : link
  const u = URL.canParse(raw) ? new URL(raw) : null
  if (!u || !/^https?:$/.test(u.protocol)) throw new Error(t('That is not a project link.'))
  if (/^\/v\/[A-Za-z0-9]{12}$/.test(u.pathname)) u.pathname += '/project.tar' // the app origin sends it on to the media origin
  if (ask) {
    const response = await prompt({ type: 'question', message: t('Open the shared project?'), detail: t('Grip downloads it from {host} into your projects folder.', { host: u.host }), buttons: [t('Open'), t('Cancel')], defaultId: 0, cancelId: 1 }, 0)
    if (response !== 0) return null
  }
  const root = projectsDir()
  const tmp = join(root, `.import-${randomUUID()}`) // same volume as the destination: the final move is a rename
  await mkdir(tmp, { recursive: true })
  try {
    const r = await fetch(u).catch(() => null)
    if (!r) throw new Error(t('Cannot reach {host}. Check your internet connection and try again.', { host: u.host }))
    if (!r.ok || !r.body) {
      throw new Error(r.status === 403 ? t('This project link is private. Ask for the full link.') : r.status === 404 ? t('This project link no longer exists.') : t('The download failed ({status}).', { status: String(r.status) }))
    }
    const tar = join(tmp, 'project.tar')
    await pipeline(Readable.fromWeb(r.body as any), createWriteStream(tar))
    // Accept one .grip bundle of plain files and folders: no links, nothing outside it.
    const list = async (flag: string) => (await exec('tar', [flag, tar], { maxBuffer: 256 * 2 ** 20 })).stdout.split('\n').filter(Boolean)
    const names = await list('-tf').catch(() => [])
    const kinds = (await list('-tvf').catch(() => [])).map((l) => l[0])
    const top = names[0]?.split('/')[0] ?? ''
    const ok = top.endsWith('.grip') && names.every((n) => n.split('/')[0] === top && !n.split('/').includes('..')) && kinds.every((k) => k === '-' || k === 'd')
    if (!ok) throw new Error(t('That link is not a Grip project.'))
    await exec('tar', ['-xf', tar, '-C', tmp])
    await readFile(join(tmp, top, 'project.json'), 'utf8').then(JSON.parse).catch(() => {
      throw new Error(t('That project is damaged: its project.json is missing or unreadable.'))
    })
    const name = top.slice(0, -'.grip'.length).normalize('NFC') // tar may hand back decomposed accents
    for (let i = 1; ; i++) {
      const dest = join(root, `${name}${i > 1 ? ` ${i}` : ''}.grip`)
      try {
        await rename(join(tmp, top), dest) // fails on a taken name (an empty folder is the only thing it replaces)
      } catch (e) {
        if (['ENOTEMPTY', 'EEXIST', 'ENOTDIR'].includes((e as NodeJS.ErrnoException).code ?? '')) continue
        throw e
      }
      // As every editor opens: it saves on close, and a second open brings this one forward.
      openProject(dest)
      return dest
    }
  } finally {
    await rm(tmp, { recursive: true, force: true })
  }
}

/** grip://open?url=<project link>, routed here by the app shell (electron/main.ts) once the app is ready. */
export function openSharedLink(url: string) {
  importProject(url, true).catch((e) => prompt({ type: 'error', message: t('Could not open the shared project'), detail: plain(e), buttons: [t('OK')] }, 0))
}

export function registerShare() {
  stateFile = join(app.getPath('userData'), 'share.json')
  try {
    state.jobs = JSON.parse(readFileSync(stateFile, 'utf8')).jobs ?? []
  } catch {
    // first run, or a damaged file: start clean (the server keeps everything already shared)
  }
  // Uploads to another server (an earlier one, or a local one in development) are not resumed here.
  for (const job of state.jobs)
    if (job.server === SERVER && !['done', 'failed', 'canceled'].includes(job.state)) {
      say(job, `resumes (${job.state}, ${job.link ? 'its link exists' : 'no link yet'})`)
      drive(job)
    }

  // Shares are kept by their project's path: a rename in Grip takes them along, or the Share button loses the link.
  projectEvents.on('renamed', (from: string, to: string) => {
    for (const j of state.jobs.filter((j) => j.project === from)) {
      j.project = to
      if (j.path === from) j.path = to
      emit(j)
    }
    persist()
  })

  ipcMain.handle('share:upload', (e, path: string, o?: { title?: string; private?: boolean; project?: string; terms?: string }) => {
    // The Share button shows a failure while its editor is in front; one that comes later is a notification.
    const win = BrowserWindow.fromWebContents(e.sender)
    return shareFile(path, { ...o, heard: () => !!win && !win.isDestroyed() && win.isFocused() }).then((j) => j && j.link)
  })
  ipcMain.handle('share:jobs', () => state.jobs)
  ipcMain.handle('share:status', async (_e, id: string) => {
    const job = find(id)
    if (!job.remote) return job
    try {
      const item = await api(job.server, accountToken(), 'GET', `/api/items/${job.remote.id}`)
      setPrivate(job, item.private)
      Object.assign(job, { remote: item, link: item.link })
      persist()
      emit(job)
    } catch {
      // offline: the last known numbers stay
    }
    return job
  })
  ipcMain.handle('share:update', async (_e, id: string, patch: { private?: boolean }) => {
    const job = find(id)
    if (typeof patch.private !== 'boolean') return job
    if (job.remote) {
      const item = await api(job.server, accountToken(), 'PATCH', `/api/items/${job.remote.id}`, { private: patch.private })
      setPrivate(job, item.private)
      Object.assign(job, { remote: item, link: item.link })
    } else setPrivate(job, patch.private) // applied when the upload creates the item
    persist()
    emit(job)
    return job
  })
  ipcMain.handle('share:choice', async (_e, path: unknown, isPrivate?: unknown) => {
    const project = bundleArg(path)
    if (typeof isPrivate === 'boolean') await choose(project, isPrivate)
    return choiceOf(project)
  })
  ipcMain.handle('share:cancel', (_e, id: string) => cancel(find(id)))
  ipcMain.handle('share:copy', (_e, text: string) => clipboard.writeText(String(text)))
  ipcMain.handle('share:open', (_e, id: string) => {
    const job = find(id)
    if (job.link) return shell.openExternal(job.link)
  })
  ipcMain.handle('share:import', (_e, url: string) => importProject(url, false))

}
