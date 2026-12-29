// The updater's decisions (electron/shell/update.ts): whether a waiting update may restart Grip while
// the user is away, what the relaunched version reads from the marker, when the toolbar's Later is over,
// and when the next automatic check runs. Pure: no electron imports, so node:test can run them.
import { plainError } from './errors.ts'
import { t } from '../../src/shared/i18n.ts'

const DAY = 24 * 60 * 60 * 1000

/** Windows the away restart may close, of any visibility: editors come back as they were, the update card
 *  offers this restart, the picker's toolbar, camera bubble, and speaker notes, shown with nothing
 *  frozen, hold nothing their settings do not, the panels' tooltip window holds nothing at all, and the
 *  export prerender keeps every chunk it encoded. The tooltip window stays once a panel hovered it: missing
 *  here, it held every update back until a quit, and people ran a version behind for days. */
const ANY = ['editor', 'update', 'recorder', 'camera', 'notes', 'tip', 'prerender']
/** And these only hidden, loaded ahead: a shown overlay is a pick in progress, maybe a still being drawn
 *  on, and shown recording controls are a recording. Any other window, shown or hidden, is the user's:
 *  Settings and onboarding, a result card, the grant helper, an export or demo window, a dev lab. */
const HIDDEN = ['area', 'widget']

export interface Seen {
  ready: boolean // an update waits for a restart
  failed: boolean // one came back as this version this run
  quitting: boolean
  idle: number // seconds without input; it grows on the lock screen too
  awake: number // seconds since the Mac last woke (Infinity when it has not slept this run)
  held: boolean // an away restart was cancelled, and the user has not been back since
  work: Array<{ kind: string }> // work in flight (electron/work.ts), the quiet playback included
  windows: Array<{ kind: string; visible: boolean }>
}

/** Why the away restart waits, or '' when it may go now. The lock screen alone is no reason: locking
 *  the Mac for a minute quit and relaunched Grip, so locked or not, the restart needs `away` seconds
 *  with no input. A Mac that just woke has someone at it, whatever its idle time says. */
export function awayRefusal(s: Seen, away: number): string {
  if (!s.ready) return 'no update waits'
  if (s.failed) return 'a restart into it came back as this version'
  if (s.quitting) return 'Grip is quitting'
  if (s.idle < away) return 'the user is here'
  if (s.awake < away) return 'the Mac woke up a moment ago'
  if (s.held) return 'an away restart was cancelled, until the user is back'
  if (s.work.length) return `${[...new Set(s.work.map((w) => w.kind))].join(', ')} in flight`
  const open = s.windows.filter((w) => !ANY.includes(w.kind) && !(HIDDEN.includes(w.kind) && !w.visible))
  if (open.length) return `${[...new Set(open.map((w) => `${w.visible ? '' : 'hidden '}${w.kind || 'unknown'}`))].join(', ')} window open`
  return ''
}

/** What held a waiting update back while its user was away, or '' when it only waits for them to go: an
 *  away restart that should have gone. Counted (grip_update_held), so a reason like a window nobody sees
 *  shows before people run a version behind for days. */
export const heldWhileAway = (s: Seen, away: number) => (s.ready && s.idle >= away && s.awake >= away ? awayRefusal(s, away) : '')

/** An editor open when a restart began, which the new version reopens as it was. */
export type Editor = { project: string; bounds: { x: number; y: number; width: number; height: number }; minimized: boolean; fullscreen: boolean }

/** The marker the relaunched app reads: the version that wrote it, the one it should come back as, and
 *  the editors to reopen. Squirrel installs what it staged last, which can be newer than the version
 *  named, so only coming back as `from` means the install failed. */
export const cue = (from: string, version: string, editors: Editor[]) => JSON.stringify({ from, version, editors })

/** The marker's text read at launch: whether the restart failed, and the editors to reopen. Versions
 *  before `from` wrote no `from`, and those before the editors wrote the bare version. */
export function readCue(text: string, running: string): { failed: boolean; editors: Editor[] } {
  let c: { from?: unknown; version?: unknown; editors?: unknown }
  try {
    c = JSON.parse(text)
  } catch {
    c = { version: text }
  }
  if (!c || typeof c !== 'object') c = { version: text }
  const failed = typeof c.from === 'string' ? c.from === running : c.version !== running
  const editors = (Array.isArray(c.editors) ? c.editors : []).filter((e): e is Editor => typeof e?.project === 'string')
  return { failed, editors }
}

/** The toolbar's and the card's Later: that version stays off the toolbar until then. */
export type Later = { version: string; until: number }

/** settings.updateLater as stored, or null when it is not one (absent, or edited by hand). */
export const readLater = (v: unknown): Later | null =>
  v && typeof (v as Later).version === 'string' && Number.isFinite((v as Later).until) ? { version: (v as Later).version, until: (v as Later).until } : null

/** The version the recording toolbar offers: the ready one, unless it was put off and that is not over.
 *  A newer one shows at once. */
export const offered = (ready: string, later: Later | null, now: number) => (ready && !(later?.version === ready && now < later.until) ? ready : '')

/** When the next automatic check runs, after one ended at `now` with `fails` feed errors in a row: the
 *  usual interval, then twice as long after each further error, a day at most. A dead feed logged a
 *  failure at every check and every wake. */
export const nextCheck = (fails: number, now: number, every: number) => now + Math.min(every * 2 ** Math.max(0, fails - 1), Math.max(DAY, every))

export const feedGone = () => t('Grip cannot find its updates. Download the latest Grip from bestboy.dev/grip.')

/** What a failed check or download says on the card. A feed that answers 404 is gone (a moved or
 *  private repository), which no retry fixes, unlike an outage or being offline. */
export function updateError(err: unknown): string {
  const status = Number((err as { statusCode?: unknown } | null)?.statusCode)
  if (status === 404 || /\bHttpError: 404\b/.test(String(err))) return feedGone()
  return plainError(err).message
}
