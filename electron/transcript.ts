// Owner: transcript. On-device speech to text, and the "transcript:*" IPC channels:
//   transcript:status() -> { model: boolean, size }   whether the speech model is downloaded, its bytes
//   transcript:run(bundle) -> Transcript | null       null when cancelled. Downloads the model on first
//     use, transcribes the mic track, writes sources/transcript.json, sets sources.transcript, then
//     each voiceover take without words (voiceovers/<id>.json, sources.takes[].transcript; null when
//     the recording has no audio of its own, only takes). A run already under way, an agent's
//     included (electron/agents.ts), is joined, not started again.
//   transcript:progress (event, to every window) { bundle, phase: 'queued' | 'download' | 'transcribe',
//     progress 0..1, received?, total? (download bytes) }, then { bundle, phase: '' } once it is done or
//     cancelled, or { bundle, phase: 'error', error }
//   transcript:cancel(bundle)   settles the run at once, also one still waiting its turn
//   transcript:load(bundle) -> Transcript | null
//   transcript:export(bundle, 'srt' | 'vtt', text) -> saved path | null (save dialog)
// Each run, and each voiceover's words (transcribeTakes), is transcription work (electron/work.ts): a
// quit names it and cancels it, and it outlives the editor that asked for it.
import { app, BrowserWindow, dialog, ipcMain } from 'electron'
import { createHash, type Hash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, open, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import { log } from './log.ts'
import { native } from './native.ts'
import { readProject, updateProject } from './projects.ts'
import { begin, track } from './work.ts'
import { detectLanguage, isFiller, spoken } from '../src/engine/transcript/index.ts'
import type { Project, Sources, Transcript } from '../src/shared/project.ts'
import { bytes, t } from '../src/shared/i18n.ts'
import { localized } from '../src/shared/messages.ts'

// NVIDIA Parakeet TDT 0.6B v3, int8 ONNX export, pinned to a revision so the checksums hold.
const MODEL_URL = 'https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/96a516af41686ac16739edcdf3f3292d8cab5789/'
const MODEL_FILES: ModelFile[] = [
  { name: 'encoder-model.int8.onnx', size: 652183999, sha256: '6139d2fa7e1b086097b277c7149725edbab89cc7c7ae64b23c741be4055aff09' },
  { name: 'decoder_joint-model.int8.onnx', size: 18202004, sha256: 'eea7483ee3d1a30375daedc8ed83e3960c91b098812127a0d99d1c8977667a70' },
  { name: 'vocab.txt', size: 93939, sha256: 'd58544679ea4bc6ac563d1f545eb7d474bd6cfa467f0a6e2c1dc1c7d37e3c35d' },
]
const MODEL_SIZE = MODEL_FILES.reduce((s, f) => s + f.size, 0)
const TRANSCRIPT = 'sources/transcript.json'
/** A download that receives nothing for this long gives up, its bytes kept for the next try. */
const STALL_MS = 30_000

export interface ModelFile {
  name: string
  size: number
  sha256: string
}

const modelDir = () => join(app.getPath('userData'), 'models', 'parakeet-tdt-0.6b-v3-int8')
const sizeOf = (path: string) => stat(path).then((s) => s.size, () => -1)

/** Download `url` to `path`, resumable: bytes land in `<path>.part`, a later call continues where
 *  the last one stopped, and the file only takes its name once its size and checksum match. A
 *  connection that sends nothing for `stallMs` gives up with a plain reason, not a frozen bar. */
export async function download(url: string, f: ModelFile, path: string, signal: AbortSignal, progress: (received: number) => void, stallMs = STALL_MS) {
  const part = path + '.part'
  let have = Math.max(0, await sizeOf(part))
  let hash: Hash = createHash('sha256')
  if (have > f.size) {
    await rm(part)
    have = 0
  }
  if (have) for await (const chunk of createReadStream(part)) hash.update(chunk as Buffer)
  progress(have)
  if (have < f.size) {
    const stall = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined
    const alive = () => (clearTimeout(timer), (timer = setTimeout(() => stall.abort(), stallMs)))
    const either = AbortSignal.any([signal, stall.signal])
    alive()
    try {
      const res = await fetch(url, { headers: have ? { Range: `bytes=${have}-` } : {}, signal: either })
      if (!res.ok || !res.body) throw new Error(t('The speech model download failed (HTTP {status}).', { status: String(res.status) }))
      if (have && res.status !== 206) [have, hash] = [0, createHash('sha256')] // no resume support: start over
      let received = have
      await pipeline(
        Readable.fromWeb(res.body as ReadableStream),
        async function* (chunks: AsyncIterable<Buffer>) {
          for await (const chunk of chunks) {
            alive()
            hash.update(chunk)
            received += chunk.length
            progress(received)
            yield chunk
          }
        },
        createWriteStream(part, { flags: have ? 'a' : 'w' }),
        { signal: either },
      )
    } catch (err) {
      if (!stall.signal.aborted || signal.aborted) throw err
      log(`[transcript] ${f.name}: the download sent nothing for ${stallMs / 1000} s`)
      throw new Error(t('The speech model download stopped responding. Check your internet connection and try again.'))
    } finally {
      clearTimeout(timer)
    }
  }
  if ((await sizeOf(part)) !== f.size || hash.digest('hex') !== f.sha256) {
    await rm(part, { force: true })
    throw new Error(t('The speech model download was damaged. Try again.'))
  }
  await rename(part, path)
}

/** Model files whose checksum held this run. */
const whole = new Set<string>()

async function sha256Of(path: string, signal: AbortSignal) {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path, { signal })) hash.update(chunk as Buffer)
  return hash.digest('hex')
}

/** The model's folder, every file in it whole. A full-size file can still be damaged (and would fail
 *  inside the runtime with no plain reason), so each is checked against its checksum once a run, about
 *  half a second, and one missing or damaged is downloaded again; with `get` false, null instead. */
async function ensureModel(signal: AbortSignal, progress: (received: number) => void, get = true): Promise<string | null> {
  const dir = modelDir()
  await mkdir(dir, { recursive: true })
  let done = 0
  for (const f of MODEL_FILES) {
    const path = join(dir, f.name)
    let ok = (await sizeOf(path)) === f.size && (whole.has(path) || (await sha256Of(path, signal)) === f.sha256)
    if (!ok && (await sizeOf(path)) >= 0) {
      log(`[transcript] ${f.name} is damaged: Grip downloads it again`)
      await rm(path, { force: true })
    }
    if (!ok && get) {
      log(`[transcript] downloading ${f.name}`)
      await download(MODEL_URL + f.name, f, path, signal, (n) => progress(done + n))
      ok = true
    }
    if (!ok) return null
    whole.add(path)
    done += f.size
  }
  return dir
}

/** The bundle a renderer names must be an absolute .grip folder path; files stay inside it. */
function inBundle(bundle: unknown, file: string): string {
  if (typeof bundle !== 'string' || !isAbsolute(bundle) || !bundle.endsWith('.grip')) throw new Error('Not a Grip project.')
  const path = resolve(bundle, file)
  if (!path.startsWith(resolve(bundle) + sep)) throw new Error('Not a Grip project file.')
  return path
}

async function writeAtomic(path: string, data: string) {
  const tmp = path + '.tmp'
  const fh = await open(tmp, 'w')
  try {
    await fh.writeFile(data)
    await fh.sync()
  } finally {
    await fh.close()
  }
  await rename(tmp, path)
}

export type Progress = { phase: 'queued' | 'download' | 'transcribe'; progress: number; received?: number; total?: number }

/** The recording's own audio, which the transcript is made of. */
const audioOf = (s: Sources) => s.mic?.file ?? (s.imported ? s.screen?.file : undefined) ?? s.system?.file

async function transcribe(bundle: string, signal: AbortSignal, send: (p: Progress) => void): Promise<Transcript | null> {
  signal.throwIfAborted()
  const s = (await readProject(bundle)).sources
  const audio = audioOf(s)
  if (!audio && !s.takes?.length) throw new Error(t('This recording has no audio to transcribe.'))
  const path = audio && inBundle(bundle, audio)
  if (path && (await sizeOf(path)) < 0) throw new Error(t('The recording’s audio file is missing ({file}).', { file: audio! }))
  const dir = (await ensureModel(signal, (received) => send({ phase: 'download', progress: received / MODEL_SIZE, received, total: MODEL_SIZE })))!
  send({ phase: 'transcribe', progress: 0 })
  let transcript: Transcript | null = null
  if (path) {
    transcript = await words(path, dir, signal, app.getLocale().slice(0, 2), (progress) => send({ phase: 'transcribe', progress }))
    await writeAtomic(inBundle(bundle, TRANSCRIPT), JSON.stringify(transcript))
    // A source, not an edit: set on disk under the save lock; open editors get it via projects:sources.
    await updateProject(bundle, (p) => void (p.sources.transcript = TRANSCRIPT))
  }
  await takeWords(bundle, dir, signal, transcript?.language)
  return transcript
}

async function words(path: string, dir: string, signal: AbortSignal, language: string, progress: (p: number) => void): Promise<Transcript> {
  signal.throwIfAborted() // the addon only hears an abort that comes after the call
  const words = await native.transcribe(path, { modelDir: dir }, progress, signal)
  const lang = detectLanguage(words, language)
  return { language: lang, words: words.map((w) => (isFiller(w.text, lang) ? { ...w, filler: true } : w)) }
}

/** Words for each voiceover take on the timeline that has none yet, in take seconds. */
async function takeWords(bundle: string, dir: string, signal: AbortSignal, language = app.getLocale().slice(0, 2)) {
  for (const t of (await readProject(bundle)).sources.takes ?? []) {
    if (t.pending || t.transcript) continue
    signal.throwIfAborted()
    const file = t.file.replace(/\.m4a$/, '.json')
    await writeAtomic(inBundle(bundle, file), JSON.stringify(await words(inBundle(bundle, t.file), dir, signal, language, () => {})))
    await updateProject(bundle, (p) => {
      const x = p.sources.takes?.find((x) => x.id === t.id)
      if (x) x.transcript = file
    })
  }
}

/** After a voiceover lands: its words, so the captions show it, when that needs no download and the
 *  recording's own words are there (or it has no audio of its own). Otherwise the next Transcribe
 *  covers it. Never throws. */
export function transcribeTakes(bundle: string): Promise<void> {
  const name = basename(bundle, '.grip')
  const job = queue.then(async () => {
    const s = (await readProject(bundle)).sources
    if (!s.takes?.some((t) => !t.pending && !t.transcript) || (audioOf(s) && !s.transcript)) return
    const ac = new AbortController()
    const dir = await ensureModel(ac.signal, () => {}, false)
    if (!dir) return
    const mic = s.transcript ? await loadTranscript(bundle).catch(() => null) : null
    log(`[transcript] “${name}”: voiceover words`)
    await track('transcription', name, takeWords(bundle, dir, ac.signal, mic?.language), { path: bundle, abort: () => ac.abort() })
  })
  const done = job.catch((e) => log(`[transcript] “${name}”: voiceover words failed: ${reason(e)}`))
  queue = done
  return done
}

const hasModel = async () => (await Promise.all(MODEL_FILES.map((f) => sizeOf(join(modelDir(), f.name))))).every((s, i) => s === MODEL_FILES[i].size)

/** One plain-language line for the UI. */
function reason(err: unknown): string {
  const e = err as NodeJS.ErrnoException
  if (e?.code === 'ENOSPC') return t('Not enough disk space for the speech model ({size}).', { size: bytes(MODEL_SIZE) })
  if (e instanceof TypeError && /fetch/i.test(e.message)) return t('Could not download the speech model. Check your internet connection and try again.')
  return localized(e?.message ?? String(err))
}

/** The bundle's transcript, or null before it was transcribed (electron/agents.ts reads it too). */
export async function loadTranscript(bundle: string): Promise<Transcript | null> {
  inBundle(bundle, 'project.json')
  const file = (await readProject(bundle)).sources.transcript ?? TRANSCRIPT // the file is the truth
  try {
    const t = JSON.parse(await readFile(inBundle(bundle, file), 'utf8'))
    return Array.isArray(t?.words) ? t : null
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw new Error(t('Could not read the transcript: {reason}', { reason: reason(err) }))
  }
}

/** What `project`'s video says: its transcript merged with the words of its voiceovers (spoken()),
 *  which the editor shows and agents read. Null before it was transcribed. */
export async function loadSpoken(bundle: string, project: Project): Promise<Transcript | null> {
  const takes: Record<string, Transcript> = {}
  for (const t of project.sources.takes ?? []) {
    if (!t.transcript || !project.voiceovers.some((v) => v.take === t.id)) continue
    const x = await readFile(inBundle(bundle, t.transcript), 'utf8').then(JSON.parse, () => null)
    if (Array.isArray(x?.words)) takes[t.id] = x
  }
  return spoken(await loadTranscript(bundle), takes, project.voiceovers)
}

const jobs = new Map<string, { ac: AbortController; done: Promise<Transcript | null>; listeners: Set<(p: Progress) => void> }>()
let queue: Promise<unknown> = Promise.resolve() // one at a time: each run holds the model in memory

/** Transcribe `bundle` (transcript:run), or join its run under way; null when cancelled. Every window
 *  hears how it goes, so an editor shows an agent's run as its own; `progress` hears it too. */
export function runTranscript(bundle: string, progress?: (p: Progress) => void): Promise<Transcript | null> {
  inBundle(bundle, 'project.json')
  const tell = (p: Progress | { phase: '' } | { phase: 'error'; error: string }) => {
    for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('transcript:progress', { bundle, ...p })
  }
  let job = jobs.get(bundle)
  if (!job) {
    const ac = new AbortController()
    const name = basename(bundle, '.grip')
    const said = (line: string) => log(`[transcript] “${name}”: ${line}`)
    const listeners = new Set<(p: Progress) => void>()
    let last = { phase: '', at: 0 }
    const send = (p: Progress) => {
      const now = Date.now()
      if (p.phase !== last.phase) said(p.phase)
      if (p.phase === last.phase && p.progress < 1 && now - last.at < 100) return // ~10 updates a second
      last = { phase: p.phase, at: now }
      for (const f of listeners) f(p)
      tell(p)
    }
    // A quit cancels it. Cancelled while it waits its turn, it ends now, not when the run before it does.
    const work = begin('transcription', name, { path: bundle, abort: () => ac.abort() })
    let started = false
    send({ phase: 'queued', progress: 0 })
    const run = queue.then(() => ((started = true), transcribe(bundle, ac.signal, send)))
    queue = run.catch(() => {})
    run.then(
      () => work.end(),
      (err) => work.end(ac.signal.aborted ? 'cancelled' : `failed: ${reason(err)}`),
    )
    const cancelled = new Promise<null>((r) => ac.signal.addEventListener('abort', () => (r(null), started || work.end('cancelled before it started')), { once: true }))
    const done = (async () => {
      try {
        const t = await Promise.race([run, cancelled])
        if (ac.signal.aborted) throw ac.signal.reason
        said(t ? `done, ${t.words.length} words` : 'done')
        tell({ phase: '' })
        return t
      } catch (err) {
        if (ac.signal.aborted) {
          said('cancelled')
          tell({ phase: '' })
          return null
        }
        said(`failed: ${reason(err)}`)
        tell({ phase: 'error', error: reason(err) })
        throw new Error(reason(err))
      } finally {
        jobs.delete(bundle)
      }
    })()
    job = { ac, done, listeners }
    jobs.set(bundle, job)
  }
  if (progress) job.listeners.add(progress)
  return job.done
}

export function registerTranscript() {
  ipcMain.handle('transcript:status', async () => ({ model: await hasModel(), size: MODEL_SIZE }))

  ipcMain.handle('transcript:run', (_e, bundle: string) => runTranscript(bundle))

  ipcMain.handle('transcript:cancel', (_e, bundle: string) => jobs.get(bundle)?.ac.abort())

  ipcMain.handle('transcript:load', (_e, bundle: string) => loadTranscript(bundle))

  ipcMain.handle('transcript:export', async (e, bundle: string, format: 'srt' | 'vtt', text: string) => {
    inBundle(bundle, 'project.json')
    if ((format !== 'srt' && format !== 'vtt') || typeof text !== 'string') throw new Error('Unknown subtitle format.')
    const name = basename(bundle, '.grip').replace(/[/:]/g, '-')
    const options = {
      defaultPath: join(dirname(bundle), `${name}.${format}`),
      filters: [{ name: format === 'srt' ? t('SubRip subtitles') : t('WebVTT subtitles'), extensions: [format] }],
    }
    const win = BrowserWindow.fromWebContents(e.sender)
    const { canceled, filePath } = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
    if (canceled || !filePath) return null
    await writeFile(filePath, text)
    return filePath
  })
}
