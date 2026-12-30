// Usage counts: what happened (a recording finished, an export, a share), never what it shows.
// Each count goes to the platform's POST /api/events (bestboy.dev docs/api.md, "Usage counts"), which relays it to
// Logdash. Signed in, it carries the account's token, so the count joins that account's days (Logdash keeps a hash);
// signed out, it carries `install`, a random ID made for this install and never sent with a token, so Logdash can
// count the days one install is used (its L30). No names, no paths, no content.
// On until it is turned off in Settings; onboarding's shortcut step says so in its description. Turning it off sends
// one last count, with no account and no install ID, so the numbers know how many people they leave out, and forgets
// the install ID, so turning it back on starts a new one. DO_NOT_TRACK sends nothing.
// Dev runs send only to a local platform (STUDIO_SHARE_URL), and a build whose package.json says
// `usageCounts: false` sends nothing: a test build runs packaged on fresh user data, so each run would count as
// an install (scripts/update-e2e.ts).
//
// The journey (first open, each onboarding step, first recording, first export, coming back) is one marker each,
// sent once: a marker waits in <userData>/usage.json until the platform takes it, and is retried at each launch
// and with later counts, offline no sooner than a backoff of a minute that doubles to an hour.
// Every marker carries `cohort` (the local day of the first open) and `days` since it, so only a fresh install has
// a journey. Closing onboarding before its end marks `setup_left`, with its page and how far the login switch explained itself.
// `grip_day` counts each local day a person used Grip, with whether Grip opens at login that day and what kind of
// shortcut opens it (`shortcutKind`), as `grip_onboarded` does at the end of setup: never the keys. A launch counts,
// at login too, but not a restart into an update, nor a project Grip opens by itself (reopened after that restart,
// or recovered), nor a health count: nobody has to be at the Mac for those, and the first use after them sends the day.
// Coming back (`returned_week_1`, `returned_month_1`) takes the same use.
// A login item change Grip did not make (System Settings, or another tool) counts `grip_login_item` with
// `where: 'system'` once Grip sees it: at each count and every minute while it runs. A person who turns it off
// there and never opens Grip again still counts, since Grip was running when they did.
// Health counts stand in for the main.log few users send: a panel shown off the user's Space, an update held back
// while its user was away, and how the last run ended (electron/windows.ts, shell/update.ts, main.ts).
import { app, ipcMain } from 'electron'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { SERVER, USER_AGENT, accountToken } from './account.ts'
import { settings, settingsListeners } from './shell/settings.ts'

type Props = Record<string, string | number | boolean>

/** The onboarding pages (src/windows/onboarding/Onboarding.svelte), in order: each sends `grip_setup_<page>`. */
const SETUP = ['welcome', 'permissions', 'shortcut']
/** Counts whose first one is a journey marker. */
const FIRSTS: Record<string, string> = { recorded: 'first_recording', exported: 'first_export', onboarded: 'setup_finished' }
/** Health counts, which fire with nobody using Grip. */
const HEALTH = ['panel_off_space', 'update_held']
/** How far onboarding's login switch explained itself (src/windows/onboarding/LoginSwitch.svelte), in order: showed
 *  its promise, stayed up until Grip signed it, was turned off and said what that costs, was turned back on with
 *  the switch or with that card's Keep it on. */
const EXPLAINED = ['none', 'promise', 'signed', 'off', 'back_on', 'kept']
export const explained = (v: unknown) => (EXPLAINED.includes(v as string) ? (v as string) : 'none')

interface State {
  /** Local day of the first open; null for an install older than the journey, which then has none. */
  first: string | null
  /** When onboarding showed its first page (ms). */
  setupAt: number | null
  /** Journey markers waiting for the platform, with their props as of when they happened. */
  due: Record<string, Props>
  sent: string[]
  /** The last day the platform took `grip_day` for. */
  day: string | null
  /** Random UUID sent as `install` while signed out; null until the first such count, and after stats turn off. */
  install?: string | null
  /** The login item as Grip last saw it; unset until it first looks. */
  login?: boolean
}

let state: State | null = null
/** The onboarding page showing, and how far its login switch explained itself: what `setup_left` says if it closes now. */
let setup: Props | null = null
const file = () => join(app.getPath('userData'), 'usage.json')
const on = () => settings().usageCounts !== false
/** Atomic, and never throws: a full disk only means a marker is sent again. */
function save() {
  try {
    mkdirSync(app.getPath('userData'), { recursive: true })
    writeFileSync(file() + '.tmp', JSON.stringify(state))
    renameSync(file() + '.tmp', file())
  } catch {}
}

/** Load the journey before anything writes settings.json: a fresh install has none yet. Call once userData is set. */
export function registerUsage() {
  load()
  setInterval(loginWatch, 60e3).unref()
  ipcMain.handle('usage:setup', (_e, page: unknown, stage: unknown) => {
    if (settings().onboarded || typeof page !== 'string' || !SETUP.includes(page)) return
    setup = { page, explained: explained(stage) }
    const s = load()
    if (s.setupAt === null) ((s.setupAt = Date.now()), save())
    journey(`setup_${page}`, setupSeconds())
    daily()
  })
}

/** The user closed onboarding before its end. Once per install, like every marker: where people first leave.
 *  A quit is no leave: macOS's own Quit & Reopen after a Screen Recording grant quits the same way, and a quit
 *  for good shows as no `setup_finished`. */
export function setupLeft() {
  if (!setup || settings().onboarded) return
  journey('setup_left', { ...setup, ...setupSeconds() })
  daily()
}

function load(): State {
  if (state) return state
  try {
    state = JSON.parse(readFileSync(file(), 'utf8')) as State
  } catch {
    const fresh = !existsSync(join(app.getPath('userData'), 'settings.json'))
    state = { first: fresh ? today() : null, setupAt: null, due: {}, sent: [], day: null }
    if (fresh) state.due.first_open = { cohort: state.first!, days: 0 }
    save()
  }
  return state
}

/** Count one `grip_<name>` event. Never throws and never waits. `used`: a person did this, so it counts the day and a return. */
export function count(name: string, props?: Props, used = !props?.update && !HEALTH.includes(name)) {
  if (FIRSTS[name]) journey(FIRSTS[name], name === 'onboarded' ? setupSeconds() : {})
  if (on()) void send(name, props, accountToken())
  daily(used)
}

settingsListeners.push((s, prev) => {
  if (s.usageCounts === false && prev.usageCounts !== false) {
    void send('stats_off')
    load().install = null
    save()
  }
  if (s.usageCounts !== false && prev.usageCounts === false) daily()
})

function journey(marker: string, extra: Props = {}) {
  const s = load()
  if (!s.first || s.sent.includes(marker) || s.due[marker]) return
  s.due[marker] = { cohort: s.first, days: daysBetween(s.first, today()), ...extra }
  save()
}

function setupSeconds(): Props {
  const at = load().setupAt
  return at === null ? {} : { setup_seconds: Math.max(0, Math.round((Date.now() - at) / 1000)) }
}

const sending = new Set<string>()
/** Offline (or the platform down), what waits goes again only after this (ms): a minute after the first
 *  failed round, doubling to an hour, instead of with every count. A fresh launch tries at once. */
let retryAt = 0
let failures = 0
/** Send once: `done` runs only after the platform took it, and a send in flight is never doubled. */
function once(key: string, name: string, props: Props, done: () => void) {
  if (sending.has(key) || Date.now() < retryAt) return
  sending.add(key)
  void send(name, props, accountToken())
    .then((ok) => {
      if (ok) return (retryAt = failures = 0), done(), save()
      if (Date.now() >= retryAt) retryAt = Date.now() + 60e3 * 2 ** Math.min(failures++, 6) // one step per round of sends
    })
    .finally(() => sending.delete(key))
}

/** Grip turned its login item on or off itself (Settings, onboarding): nothing for `loginWatch` to count. */
export function loginSet(on: boolean) {
  load().login = on
  save()
}

/** Whether Grip opens at login: only an enabled item does. Electron's `openAtLogin` also reads true for one
 *  waiting for the user's approval in System Settings (requires-approval). */
const atLogin = () => app.getLoginItemSettings().status === 'enabled'

/** What kind of shortcut opens Grip, never which keys: `none`, `taken` while another app holds the keys picked,
 *  `macos` on macOS's own screenshot keys (⇧⌘3, ⇧⌘4, ⇧⌘5), `own` on any other. */
export const shortcutKind = (s = settings()) =>
  !s.recordShortcut ? 'none' : s.recordShortcutTaken ? 'taken' : /^Shift\+Command\+[345]$/.test(s.recordShortcut) ? 'macos' : 'own'

/** Count a login item change Grip did not make, once the platform takes it; offline, the next look tries again. */
function loginWatch() {
  const s = load()
  const now = atLogin()
  if (s.login === now) return
  if (s.login === undefined || !on()) return loginSet(now) // a first look has nothing to compare with
  once('login', 'login_item', { on: now, where: 'system' }, () => (s.login = now))
}

/** The day's count and the return markers if a person `used` Grip, and every journey marker still due. */
function daily(used = true) {
  loginWatch()
  const s = load()
  const day = today()
  if (used && s.first) {
    const d = daysBetween(s.first, day)
    if (d >= 1 && d <= 7) journey('returned_week_1')
    if (d >= 8 && d <= 30) journey('returned_month_1')
  }
  if (!on()) return
  for (const [marker, props] of Object.entries(s.due)) once(marker, marker, props, () => (delete s.due[marker], s.sent.push(marker)))
  if (used && s.day !== day) {
    const props = {
      week_first: !s.day || weekStart(s.day) !== weekStart(day) ? 'yes' : 'no',
      month_first: !s.day || s.day.slice(0, 7) !== day.slice(0, 7) ? 'yes' : 'no',
      // ponytail: an install older than the journey has no first open and reads as later.
      age: s.first ? age(daysBetween(s.first, day)) : 'later',
      at_login: atLogin(), // turned off later, in Settings or System Settings
      shortcut: shortcutKind(), // set, changed, or lost to another app after setup
    }
    once('day', 'day', props, () => (s.day = day))
  }
}

/** Local YYYY-MM-DD. */
const today = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60e3).toISOString().slice(0, 10)
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5)
const age = (days: number) => (days < 1 ? 'day_1' : days < 7 ? 'week_1' : days < 30 ? 'month_1' : 'later')
/** The Monday of a day's ISO week. */
function weekStart(day: string) {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return d.toISOString().slice(0, 10)
}

let built: boolean | undefined
/** False in a build made with `usageCounts: false` in its package.json. It holds for every launch of that build, whatever its environment. */
function buildCounts() {
  try {
    built ??= JSON.parse(readFileSync(join(app.getAppPath(), 'package.json'), 'utf8')).usageCounts !== false
  } catch {
    built = true
  }
  return built
}

/** True once the platform took it. */
async function send(name: string, props?: Props, token = ''): Promise<boolean> {
  if (process.env.DO_NOT_TRACK && process.env.DO_NOT_TRACK !== '0') return false
  if (!buildCounts()) return false
  if (!app.isPackaged && !process.env.STUDIO_SHARE_URL) return false
  // The account or this install, never both; the last count before stats turn off carries neither.
  const s = load()
  if (!token && name !== 'stats_off' && !s.install) ((s.install = crypto.randomUUID()), save())
  const install = token || name === 'stats_off' ? undefined : s.install
  // ponytail: a plain count made offline is dropped; only journey and day counts wait for the next launch.
  return fetch(`${SERVER}/api/events`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': USER_AGENT, ...(token && { authorization: `Bearer ${token}` }) },
    body: JSON.stringify({ app: 'grip', version: app.getVersion(), install, events: [{ name: `grip_${name}`, props }] }),
    signal: AbortSignal.timeout(10e3),
  }).then(
    (r) => r.ok,
    () => false,
  )
}
