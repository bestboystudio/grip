// Owner: app-shell. The one registry of work in flight that a quit would cut short: a recording (and its
// start), its save, an export, a share upload, a voice pass or camera analysis, a voiceover take, a transcription,
// an agent's demo, a playing preview. Each domain registers its own (begin, or track around a promise).
//
// The quit path reads nothing else (electron/main.ts):
//   before-quit   asks with quitPrompt(inFlight()): every kind running is named, Cancel changes nothing.
//   confirmed     confirmQuit() runs once, after the prompt and after every editor saved: the quitConfirmed
//                 hooks, then each work's own abort (stop and save, cancel and clean up, or pause for the
//                 next launch). Nothing is aborted before the user answered.
//   cancelled     cancelQuit() runs the quitCancelled hooks (the updater forgets an away restart).
//   will-quit     settle() waits for every work, ones that begin meanwhile too, under one timeout, then
//                 the quitSettled hooks run: the only will-quit handler is electron/main.ts's.
// The away restart and the agent tools read inFlight() too.
// Pure: no electron imports, so node:test can run it.
import { log } from './log.ts'
import { plural, t } from '../src/shared/i18n.ts'
import { sentences } from '../src/shared/messages.ts'

export type Kind = 'starting' | 'recording' | 'saving' | 'voiceover' | 'export' | 'demo' | 'upload' | 'transcription' | 'analysis' | 'playback'

export interface Work {
  id: number
  kind: Kind
  /** What it works on, for the prompt and the log: a project's name, or a short phrase. */
  label: string
  since: number
  /** The bundle or file it works on (the live recording's bundle refuses to open: electron/projects.ts). */
  path?: string
  /** The prompt's headline in place of its kind's ("Grip is starting a recording."). */
  says?: string
  /** What a confirmed quit does to it. It must make `done` settle soon. */
  abort: () => unknown
  done: Promise<void>
}

/** Kinds a quit never asks about, since quitting loses nothing of them, but the away restart waits for. */
const QUIET: Kind[] = ['playback']

/** Each kind as the quit prompt says it, most important first: the first one running is the headline,
 *  and every one running says what quitting does to it. */
const SAYS: Record<Exclude<Kind, 'playback'>, { now: (n: number) => string; then: () => string }> = {
  recording: { now: () => t('You are still recording.'), then: () => t('Grip saves your recording first, then quits.') },
  starting: { now: () => t('Grip is starting a recording.'), then: () => t('Nothing is recorded yet: quitting cancels it.') },
  saving: { now: () => t('Grip is saving your recording.'), then: () => t('Grip quits as soon as it is saved.') },
  voiceover: { now: () => t('You are recording a voiceover.'), then: () => t('Quitting keeps the take up to now.') },
  export: { now: (n) => plural(n, 'An export is in progress.', '{n} exports are in progress.'), then: () => t('Quitting stops the export. Your project is safe.') },
  demo: { now: () => t('An agent is recording a demo.'), then: () => t('Quitting stops the demo.') },
  upload: { now: (n) => plural(n, 'A share upload is in progress.', '{n} share uploads are in progress.'), then: () => t('The upload goes on the next time Grip opens.') },
  transcription: { now: () => t('Grip is transcribing a recording.'), then: () => t('Quitting stops the transcription. Start it again any time.') },
  analysis: { now: (n) => plural(n, 'Grip is preparing a recording.', 'Grip is preparing {n} recordings.'), then: () => t('It goes on the next time you open the project.') },
}
const ORDER = Object.keys(SAYS) as Kind[]

const works = new Map<number, Work>()
let ids = 0
let confirmed = false

/** Main-process reactions to a confirmed quit, before each work's abort; and to a cancelled one. */
export const quitConfirmed: Array<() => void> = []
export const quitCancelled: Array<() => void> = []
/** Each domain's last step once every work ended (or the wait gave up), in place of will-quit handlers,
 *  whose order nobody owned. One returning true takes the quit over and ends the process itself. */
export const quitSettled: Array<() => boolean | void> = []

const age = (w: Work) => `${((Date.now() - w.since) / 1000).toFixed(1)} s`
const name = (w: Work) => `${w.kind}${w.label ? ` “${w.label}”` : ''}`

/** Register work in flight; `end` takes it off (once). After a confirmed quit, new work is aborted at
 *  once: a voice pass that a recording's save starts must not hold the quit up. */
export function begin(kind: Kind, label = '', opts: { abort?: () => unknown; path?: string; says?: string } = {}) {
  const { promise, resolve } = Promise.withResolvers<void>()
  const w: Work = { id: ++ids, kind, label, since: Date.now(), path: opts.path, says: opts.says, abort: opts.abort ?? (() => {}), done: promise }
  works.set(w.id, w)
  log(`[work] begin ${name(w)}`)
  if (confirmed) queueMicrotask(() => abortOne(w))
  return {
    /** Change what it is as it goes (a recording that starts, records, then saves). */
    update(patch: Partial<Pick<Work, 'kind' | 'label' | 'says' | 'abort' | 'path'>>) {
      if (!works.has(w.id)) return
      if (patch.kind && patch.kind !== w.kind) log(`[work] ${name(w)} is now ${patch.kind}`)
      Object.assign(w, patch)
      if (!('says' in patch) && patch.kind) w.says = undefined
    },
    end(outcome = 'done') {
      if (!works.delete(w.id)) return
      log(`[work] end ${name(w)} after ${age(w)}: ${outcome}`)
      resolve()
    },
  }
}

/** Register the work `p` does until it settles. Returns `p`. */
export function track<T>(kind: Kind, label: string, p: Promise<T>, opts: { abort?: () => unknown; path?: string } = {}): Promise<T> {
  const w = begin(kind, label, opts)
  p.then(
    () => w.end(),
    (err) => w.end(`failed: ${err instanceof Error ? err.message : String(err)}`),
  )
  return p
}

/** Work in flight, of `kinds` (all of it without). */
export const inFlight = (...kinds: Kind[]): Work[] => [...works.values()].filter((w) => !kinds.length || kinds.includes(w.kind))

/** Whether a quit would lose or cut short anything (the away restart's and the agents' test). */
export const busy = (...kinds: Kind[]) => inFlight(...kinds).length > 0

export type Prompt = { message: string; detail: string; buttons: string[]; defaultId: number; cancelId: number; quit: number }

/** The quit prompt for `list`, or null when nothing in it asks. Cancel is the default and Esc, except when
 *  all that runs is a save: then the one button quits once it is saved, and nothing reads as "keep".
 *  `verb` names what the quit is for: Restart to Update asks to restart, never to quit. */
export function quitPrompt(list: Work[], verb: 'Quit' | 'Restart' = 'Quit'): Prompt | null {
  const asks = list.filter((w) => !QUIET.includes(w.kind))
  if (!asks.length) return null
  const kinds = ORDER.filter((k) => asks.some((w) => w.kind === k)) as Array<keyof typeof SAYS>
  const headline = (k: keyof typeof SAYS) => SAYS[k].now(asks.filter((w) => w.kind === k).length)
  const top = asks.find((w) => w.kind === kinds[0])!
  const message = top.says ?? headline(kinds[0])
  const others = kinds.slice(1).map(headline)
  const detail = sentences(...kinds.map((k) => SAYS[k].then()), ...(others.length ? [t('Also running: {work}', { work: sentences(...others) })] : []))
  const restart = verb === 'Restart'
  if (kinds.every((k) => k === 'saving')) return { message, detail, buttons: [restart ? t('Restart After Saving') : t('Quit After Saving')], defaultId: 0, cancelId: 0, quit: 0 }
  const recording = kinds[0] === 'recording'
  const go =
    recording ? (restart ? t('Save Recording and Restart') : t('Save Recording and Quit'))
    : kinds[0] === 'export' ? (restart ? t('Stop and Restart') : t('Stop and Quit'))
    : restart ? t('Restart')
    : t('Quit')
  return {
    message,
    detail,
    buttons: [recording ? t('Keep Recording') : t('Cancel'), go],
    defaultId: 0,
    cancelId: 0,
    quit: 1,
  }
}

function abortOne(w: Work) {
  if (!works.has(w.id)) return
  log(`[quit] ending ${name(w)} after ${age(w)}`)
  try {
    void Promise.resolve(w.abort()).catch((err) => log(`[quit] ending ${name(w)} failed: ${err}`))
  } catch (err) {
    log(`[quit] ending ${name(w)} failed: ${err}`)
  }
}

/** The quit is decided (prompt confirmed, or nothing asked, and every editor done): once, the hooks,
 *  then every work's own way to end. */
export function confirmQuit() {
  if (confirmed) return
  confirmed = true
  log(`[quit] confirmed with ${works.size ? [...works.values()].map(name).join(', ') : 'nothing'} in flight`)
  for (const f of quitConfirmed) f()
  for (const w of [...works.values()]) abortOne(w)
}

/** The user kept Grip running (the prompt's Cancel, or an editor's). */
export function cancelQuit(why: string) {
  log(`[quit] cancelled: ${why}`)
  for (const f of quitCancelled) f()
}

export const quitIsConfirmed = () => confirmed

/** Wait for every work to end, work that begins meanwhile too, `ms` at most: the work still running then. */
export async function settle(ms: number): Promise<Work[]> {
  const deadline = Date.now() + ms
  while (works.size && Date.now() < deadline) {
    let timer: ReturnType<typeof setTimeout> | undefined
    await Promise.race([Promise.all([...works.values()].map((w) => w.done)), new Promise((r) => (timer = setTimeout(r, deadline - Date.now())))])
    clearTimeout(timer)
  }
  const left = [...works.values()]
  log(left.length ? `[quit] gave up waiting after ${ms / 1000} s for ${left.map((w) => `${name(w)} (${age(w)})`).join(', ')}` : '[quit] every work ended')
  return left
}

/** Tests only: forget everything. */
export function resetForTest() {
  works.clear()
  confirmed = false
  quitConfirmed.length = 0
  quitCancelled.length = 0
  quitSettled.length = 0
}
