// Owner: audio. "audio:*" IPC channels and the voice pass: the mic as "Enhance voice" plays it, made
// once per recording by native/src/voice.rs and kept beside the mic as sources.mic.voice. Each
// voiceover take gets its own the same way (sources.takes[].voice), once it is on the timeline.
//   audio:analyze(bundle, retry?)   make the voice tracks now (Enhance voice turned on, or an export
//                                   needs them); `retry` runs a pass that failed before on the same file
// Broadcasts to every window, for the mic's pass:
//   audio:progress ({ bundle, progress })   voice pass progress, 0..1
//   audio:analyzed ({ bundle, voice } | { bundle, error } | { bundle, aborted: true })
//     On success sources.mic.voice is in project.json (updateProject), and open editors already got it
//     through projects:sources. `error` also comes at once for a pass that failed before (failedBefore).
//     `aborted`: a quit stopped it, and the next open runs it again.
// Each pass is analysis work (electron/work.ts): a quit names it and aborts it.
import { app, BrowserWindow, ipcMain } from 'electron'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { log } from './log.ts'
import { native } from './native.ts'
import { localized } from '../src/shared/messages.ts'
import type { AudioSource, Project } from '../src/shared/project.ts'
import { bundleArg, projectEvents, readProject, updateProject } from './projects.ts'
import { begin } from './work.ts'

const running = new Map<string, Promise<void>>()

/** Where a pass that failed on `file` (bundle-relative) says so: cache/<file, / as _>.<pass>-failed.json. */
const failedFile = (bundle: string, file: string, pass: string) => join(bundle, 'cache', `${file.replaceAll('/', '_')}.${pass}-failed.json`)
const stampOf = (bundle: string, file: string) => stat(join(bundle, file)).then((s) => `${s.size}:${s.mtimeMs}:${app.getVersion()}`, () => 'missing')

/** Why `pass` failed on `file` the last time, if the file and Grip are still what they were then. A
 *  pass that will fail again must not re-run on every open (the camera's takes about 20 min per
 *  recorded hour); a changed source (repaired, replaced) or another version of Grip runs it again. */
export async function failedBefore(bundle: string, file: string, pass: string): Promise<string | null> {
  const f = await readFile(failedFile(bundle, file, pass), 'utf8').then(JSON.parse, () => null)
  return typeof f?.error === 'string' && f.stamp === (await stampOf(bundle, file)) ? f.error : null
}

/** Remember that `pass` failed on `file` with `error`, or forget it (null). Never throws. */
export async function rememberFailure(bundle: string, file: string, pass: string, error: string | null) {
  const path = failedFile(bundle, file, pass)
  try {
    if (error === null) return await rm(path, { force: true })
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, JSON.stringify({ stamp: await stampOf(bundle, file), error }))
  } catch {}
}

function broadcast(channel: string, payload: unknown) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send(channel, payload)
}

/** The project plays an enhanced mic or voiceover whose voice track is missing or was made by an older pass. */
export const owesVoice = (p: Project) =>
  (!!p.sources.mic && p.audio.mic.enhance && p.sources.mic.voice?.chain !== native.voiceChain()) ||
  !!p.sources.takes?.some((t) => !t.pending && t.voice?.chain !== native.voiceChain() && p.voiceovers.some((v) => v.take === t.id && v.enhance))

/** `sources/mic.m4a` -> `sources/mic-voice-<chain>.m4a`: a new pass never writes over a track in use. */
const voiceFile = (mic: string) => join(dirname(mic), `${basename(mic, extname(mic))}-voice-${native.voiceChain()}.m4a`)

export function registerAudio() {
  ipcMain.handle('audio:analyze', (_e, bundle: unknown, retry: unknown) => analyzeVoice(bundleArg(bundle), retry === true))
  // A pass cut short (quit, crash), a project from before it existed, or one an older app made.
  projectEvents.on('opened', (bundle: string, p: Project) => {
    void sweep(bundle, p)
    if (owesVoice(p)) void analyzeVoice(bundle)
  })
}

/** Called after a recording with a mic stops, after a voiceover lands, on open, and before an export
 *  that needs the voice. Runs in the background; never throws. A call while a pass runs for the bundle
 *  runs again after it, since what it asks for (a new take) may be newer than what that one read. A
 *  source it failed on before is skipped unless `retry` (failedBefore). */
export function analyzeVoice(bundle: string, retry = false): Promise<void> {
  bundle = resolve(bundle)
  const job: Promise<void> = (running.get(bundle) ?? Promise.resolve()).then(() => analyze(bundle, retry)).finally(() => running.get(bundle) === job && running.delete(bundle))
  running.set(bundle, job)
  return job
}

async function analyze(bundle: string, retry: boolean) {
  try {
    const s = (await readProject(bundle)).sources
    // Already made by this pass: nothing to do (and a track an editor plays is never rewritten).
    const owed = (a?: AudioSource) => !!a && !(a.voice?.chain === native.voiceChain() && existsSync(join(bundle, a.voice.file)))
    const takes = (s.takes ?? []).filter((t) => !t.pending && owed(t))
    if (!owed(s.mic) && !takes.length) return
    const abort = new AbortController()
    const work = begin('analysis', basename(bundle, '.grip'), { path: bundle, abort: () => abort.abort() })
    try {
      if (owed(s.mic)) await pass(bundle, s.mic!, (p) => p.sources.mic, abort.signal, true, retry)
      for (const t of takes) if (!abort.signal.aborted) await pass(bundle, t, (p) => p.sources.takes?.find((x) => x.id === t.id), abort.signal, false, retry)
    } finally {
      if (abort.signal.aborted) broadcast('audio:analyzed', { bundle, aborted: true }) // the editor's progress never sticks
      work.end(abort.signal.aborted ? 'aborted' : 'done')
    }
  } catch (e) {
    log(`[voice] “${basename(bundle, '.grip')}”: failed: ${e instanceof Error ? e.message : e}`)
  }
}

/** The voice track of `src`, kept on the source `find` picks out of the project then, if it still is
 *  that file. Only the mic's pass is broadcast: a take without one plays raw, as the mic would. */
async function pass(bundle: string, src: AudioSource, find: (p: Project) => AudioSource | undefined, signal: AbortSignal, mic: boolean, retry: boolean) {
  const said = (line: string) => log(`[voice] “${basename(bundle, '.grip')}” ${src.file}: ${line}`)
  const before = retry ? null : await failedBefore(bundle, src.file, 'voice')
  if (before !== null) {
    said(`skipped, it failed before: ${before}`)
    if (mic) broadcast('audio:analyzed', { bundle, error: localized(before) })
    return
  }
  if (signal.aborted) return // aborted before it began (a quit already confirmed)
  said('started')
  try {
    const out = await native.analyzeVoice(
      join(bundle, src.file),
      join(bundle, voiceFile(src.file)),
      src.channels,
      (progress) => mic && broadcast('audio:progress', { bundle, progress }),
      signal,
    )
    const voice = { file: relative(bundle, out.file), chain: out.chain, lufs: out.lufs ?? null }
    // Patched under the projects lock: an editor autosave in between keeps the new field.
    let applied = false
    await updateProject(bundle, (p) => {
      const now = find(p)
      if (now?.file !== src.file) return // the source changed meanwhile
      now.voice = voice
      applied = true
    })
    await rememberFailure(bundle, src.file, 'voice', null)
    said(applied ? 'done' : 'done, but the source changed meanwhile')
    if (applied && mic) broadcast('audio:analyzed', { bundle, voice })
  } catch (e) {
    if (signal.aborted) return said('aborted')
    const error = e instanceof Error ? e.message : String(e)
    said(`failed: ${error}`)
    await rememberFailure(bundle, src.file, 'voice', error)
    if (mic) broadcast('audio:analyzed', { bundle, error: localized(error) })
  }
}

/** Voice tracks older passes made beside the mic and the takes, once project.json no longer names
 *  them. The current pass's own files (its track and its work files) are left to it: it may be running. */
async function sweep(bundle: string, p: Project) {
  for (const src of [p.sources.mic, ...(p.sources.takes ?? [])]) {
    if (!src) continue
    const dir = join(bundle, dirname(src.file))
    const stem = `${basename(src.file, extname(src.file))}-voice-`
    const current = basename(voiceFile(src.file))
    const named = src.voice && basename(src.voice.file)
    for (const f of await readdir(dir).catch(() => [])) {
      if (f.startsWith(stem) && !f.startsWith(current) && f !== named) await rm(join(dir, f), { force: true }).catch(() => {})
    }
  }
}
