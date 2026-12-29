// In-app updates from GitHub Releases: the `publish` entry in package.json, which electron-builder
// bakes into the app as app-update.yml. electron-updater downloads the new zip in the background,
// Squirrel.Mac checks its Developer ID signature and stages it, and it installs when Grip quits.
// "Restart to Update" quits through the normal path (recording, export, and unsaved-edit prompts,
// where Cancel still cancels), then relaunches into the new version. A downloaded update also shows
// on the recording toolbar (shell:state `update`, electron/shell/recorder.ts) and as a blue dot on the menu
// bar icon (electron/shell/tray.ts), outlined while a check or download runs (updateActivity).
// Check for Updates… answers in a card under the menu bar icon (src/windows/update/Update.svelte), the
// way a menu bar app answers a click on it: checking, the download with what's new, ready, up to date,
// or what failed and Try Again. It asks to move Grip to Applications there too. No system dialog.
// A menu bar app is rarely quit, so a waiting update also installs while the user is away (no input
// for a while, on the lock screen too: locked alone is not away), when that loses and hides nothing:
// no work in flight (electron/work.ts, a playing preview included), and no window open but editors,
// this card, and the picker's own (updating.ts names each kind). Editors save as any quit has them do,
// and come back where they were (restartedToUpdate, at launch); otherwise the new version starts in the
// menu bar only, since an update is no reason to open the picker. The away restart asks nobody: an
// editor whose save fails cancels it without a prompt (under the lock screen nobody answers one), and
// it waits until the user was back before it tries again.
// Checks run every few hours, less often after the feed answers with an error (a day at most), and
// never in the first minute after a wake, while the network comes back. One log line per decision.
//
// IPC: update:restart     the toolbar's and the card's Restart to update
//      update:later       the toolbar's and the card's Later: that version off the toolbar for a day,
//                         across restarts (settings.updateLater); a newer one shows at once
//      update:state -> Card   the card's content, pushed as "update:state" on change
//      update:check       the card's Try Again
//      update:move        the card's Move to Applications
//      update:fit(height) the card fits its height to its content (top edge stays), and shows
//
// STUDIO_FAKE_SQUIRREL_HANG=1 (dev or hidden runs only; updates run in packaged builds, so a hidden
// one): Squirrel's update-downloaded never reaches the updater, so a download sits at "Checking the
// download…" until the stall watchdog ends it as failed (STUDIO_UPDATE_STALL ms, 5 min by default).
import { app, BrowserWindow, autoUpdater as squirrel, ipcMain, powerMonitor, screen, type MenuItemConstructorOptions, type Rectangle } from 'electron'
import type { AppUpdater } from 'electron-updater'
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { hidden, kindOf, openWindow, protect, reveal, windowsOf } from '../windows.ts'
import { prerendering } from '../prerender.ts'
import { floating, isQuitting, openProject, projectOf } from './recorder.ts'
import { setAppMenu } from './menu.ts'
import { offline, plainError } from './errors.ts'
import { reachable } from './bounds.ts'
import { trayBounds } from './tray.ts'
import { whatsNew } from './changes.ts'
import { setSettings, settings, type Settings } from './settings.ts'
import { awayRefusal, cue, heldWhileAway, nextCheck, offered, readCue, readLater, updateError, type Editor, type Later, type Seen } from './updating.ts'
import { inFlight, quitCancelled, quitConfirmed, quitSettled } from '../work.ts'
import { log } from '../log.ts'
import { count } from '../usage.ts'
import { t } from '../../src/shared/i18n.ts'

/** Loaded by startUpdates: its ~20 ms of modules stay out of the launch. */
let autoUpdater: AppUpdater
const EVERY = Number(process.env.STUDIO_UPDATE_EVERY) || 4 * 60 * 60 * 1000 // a menu bar app runs for weeks: check again every few hours
const DAY = 24 * 60 * 60 * 1000
const AWAY = Number(process.env.STUDIO_UPDATE_AWAY) || 15 * 60 // seconds without input that mean the user is away
/** A download with no byte and no word from Squirrel this long is stuck: staging that never answered
 *  left the menu at "Downloading Update…" and no check ran for the rest of the run. */
const STALL = Number(process.env.STUDIO_UPDATE_STALL) || 5 * 60_000
const WAKE = 60_000 // a check right after a wake fails: the network is not back yet
const HANG = (!app.isPackaged || hidden) && !!process.env.STUDIO_FAKE_SQUIRREL_HANG
const CARD = { width: 320, height: 400 } // taller than any card, which fits its height to its content (update:fit)

let state: 'idle' | 'checking' | 'downloading' | 'ready' = 'idle'
let version = '' // the update waiting for a restart
let next = '' // the release downloading, until Squirrel stages it
let notes: string[] = [] // what's new in the waiting update
let nextNotes: string[] = [] // and in the one downloading
let progress = { done: 0, total: 0 } // bytes of the download
let busy = false // a check or download in flight; they go on while an update waits, for a newer one
/** How the last check or download ended, for the card: up to date, or what failed and why. */
let outcome: { step: 'current' | 'check-failed' | 'download-failed'; version: string; error: string } | null = null
/** The card asks to move Grip to Applications; `error` once a move failed. */
let move: { error: string } | null = null
/** The quit in progress ends in installing and relaunching: the user asked, or nobody did (away). Each
 *  quit decides afresh: a cancelled one forgets it, so a later plain ⌘Q never relaunches. */
let restart: '' | 'asked' | 'away' = ''
let held = false // an away restart was cancelled: no other until the user was back
let refused = '' // why the away restart waited, as last logged
let failed = false // one did and came back as this version: no second try this run
let fails = 0 // checks in a row the feed answered with an error
let due = 0 // when the next automatic check runs, by the wall clock: the Mac sleeps
let woke = 0 // when the Mac last woke
let stall: ReturnType<typeof setTimeout> | undefined
let moving = false // a move to Applications runs or just ran: its system dialog took the focus from the card
let editors: Editor[] = []
/** Main-process reactions to a state change (the recording toolbar's shell:state). */
export const updateListeners: Array<() => void> = []
const notify = () => updateListeners.forEach((f) => f())

function set(next: typeof state) {
  state = next
  setAppMenu()
  notify()
  changed()
}

/** The Later in effect, persisted as settings.updateLater (read defensively: by hand, it can be anything). */
let snoozed: Later | null | undefined
const later = () => (snoozed === undefined ? (snoozed = readLater(settings().updateLater)) : snoozed)
function putOff(next: Later | null) {
  snoozed = next
  setSettings({ updateLater: next })
  notify()
}

/** An error as one log line: its first line, and the URL it asked for when it names one. */
function brief(err: unknown) {
  const text = String(err)
  const url = /url: ([^\s"\\]+)/.exec(text)?.[1]
  return `${text.split('\n')[0].trim()}${url ? ` ${url}` : ''}`
}

export type Card = {
  step: 'checking' | 'downloading' | 'ready' | 'current' | 'check-failed' | 'download-failed' | 'move' | 'move-failed'
  version: string // the one the card names: the update's, or the running one's
  notes: string[]
  progress: { done: number; total: number }
  error: string
}

function card(): Card {
  const running = app.getVersion()
  const shown: Pick<Card, 'step' | 'version' | 'error'> = move
    ? { step: move.error ? 'move-failed' : 'move', version: running, error: move.error }
    : state === 'ready'
      ? { step: 'ready', version, error: '' }
      : state === 'downloading'
        ? { step: 'downloading', version: next, error: '' }
        : state === 'idle' && outcome
          ? outcome
          : { step: 'checking', version: running, error: '' }
  return { ...shown, notes: state === 'ready' ? notes : nextNotes, progress }
}

const cardWindow = () => windowsOf('update')[0] as BrowserWindow | undefined
const changed = () => cardWindow()?.webContents.send('update:state', card())

/** Under the menu bar icon, centered on it, where the click that asked for it was; top right without
 *  one (hidden runs). Read as the card shows: a new icon sits at 0, 0 until the menu bar places it, and
 *  the card that asks to move Grip comes up at launch. */
function spot(height: number): Rectangle {
  const b = trayBounds()
  const icon = b && (b.x || b.y) ? b : undefined
  const work = (icon ? screen.getDisplayMatching(icon) : screen.getPrimaryDisplay()).workArea
  const center = icon ? icon.x + icon.width / 2 : work.x + work.width
  return { x: Math.round(Math.max(work.x + 8, Math.min(center - CARD.width / 2, work.x + work.width - 8 - CARD.width))), y: work.y + 6, width: CARD.width, height }
}

/** The card under the menu bar icon. A click anywhere else closes it, as it closes a menu; whatever
 *  runs goes on behind the icon. */
function showCard() {
  const open = cardWindow()
  if (open) return open.isVisible() && reveal(open) // a new one shows once it fits its content (update:fit)
  const w = openWindow('update', { ...floating, ...spot(CARD.height), vibrancy: 'hud', visualEffectState: 'active' })
  protect(w, 2)
  w.on('blur', () => w.isDestroyed() || moving || w.close())
  w.on('closed', () => (move = null)) // the move question closed unanswered is Not Now
}

/** The menu bar icon's click closes the card, as a second click closes a menu: true if it did. */
export function closeCard() {
  const open = cardWindow()
  open?.close()
  return !!open
}

/** Check for Updates…, or the menu's Checking… and Downloading…: the card, and a check unless one runs. */
function ask() {
  showCard()
  void check()
}

/** The downloaded version waiting for a restart; '' until there is one. */
export const readyVersion = () => (state === 'ready' ? version : '')
/** The update the recording toolbar offers: the ready one, unless that version was put off (Later). */
export const toolbarUpdate = () => offered(readyVersion(), later(), Date.now())
/** The check or download under way while no update waits, for the menu bar icon; '' otherwise. */
export const updateActivity = () => (state === 'checking' ? t('Checking for updates…') : state === 'downloading' ? t('Downloading an update…') : '')

const hoursTo = (t: number) => `${((t - Date.now()) / 3_600_000).toFixed(1)} h`

/** Check for a newer release, and download it. `auto`: the launch's or the timer's, which wait their
 *  turn (`due`); the user's run at once. */
async function check(auto = false) {
  if (busy || (auto && Date.now() < due)) return
  busy = true
  outcome = null
  set(state === 'idle' ? 'checking' : state)
  log(`[update] check started${auto ? '' : ' (asked)'}`)
  try {
    const result = await autoUpdater.checkForUpdates()
    const latest = result?.isUpdateAvailable ? result.updateInfo.version : ''
    fails = 0
    due = nextCheck(0, Date.now(), EVERY)
    // A release newer than the update waiting for a restart replaces it: a restart lands on the latest.
    if (latest && latest !== readyVersion()) {
      log(`[update] check ended: ${latest} is out, downloading it`)
      next = latest
      nextNotes = whatsNew(result!.updateInfo.releaseNotes)
      progress = { done: 0, total: 0 }
      set(state === 'checking' ? 'downloading' : state)
      watch()
      autoUpdater.downloadUpdate().catch(() => {}) // then Squirrel verifies and stages it: 'update-downloaded' below, or 'error'
      return
    }
    log(`[update] check ended: up to date${readyVersion() ? `, ${readyVersion()} waits for a restart` : ''}`)
    outcome = { step: 'current', version: app.getVersion(), error: '' }
  } catch (err) {
    // Offline, the feed was never asked: no reason to ask it less often.
    const off = offline(err)
    if (!off) fails++
    due = nextCheck(fails, Date.now(), EVERY)
    const why = updateError(err)
    log(`[update] check ended: failed (${off ? 'offline' : `${fails} in a row`}), the next in ${hoursTo(due)}: ${why} (${brief(err)})`)
    outcome = { step: 'check-failed', version: app.getVersion(), error: why }
  }
  settle()
}

/** A check or download ended without staging anything: an update already waiting still waits. */
function settle() {
  clearTimeout(stall)
  busy = false
  next = ''
  set(state === 'ready' ? 'ready' : 'idle')
}

/** (Re)start the watch on the download under way: quiet for STALL, it ends as failed, so checks go on.
 *  ponytail: a Squirrel that never answers keeps electron-updater's download promise pending, so a
 *  retry in this run stalls the same way and fails again; the next launch starts clean. Call
 *  squirrel.checkForUpdates() again on a stall if that ever shows up. */
function watch() {
  clearTimeout(stall)
  stall = setTimeout(() => {
    log(`[update] download of ${next} given up: nothing from it for ${STALL / 1000} s`)
    outcome = { step: 'download-failed', version: next, error: t('The download stopped responding. Try again.') }
    settle()
  }, STALL)
}

export function restartToUpdate() {
  restart = 'asked'
  log(`[update] restart to update to ${version} asked`)
  app.quit()
}

/** The quit under way is a Restart to Update the user asked for: its prompt says Restart. */
export const restartAsked = () => restart === 'asked'

/** For the editors' failed-save prompt (electron/shell/recorder.ts): a restart nobody asked for asks
 *  nobody. The editor keeps its edits, and the restart is cancelled. */
export const restartingWhileAway = () => restart === 'away'

/** The relaunched app's cue: JSON with the version it should come back as and the editors to reopen
 *  (updating.ts cue). The name predates restarts the user asked for, and stays so an update from a
 *  version before them finds it. */
const marker = () => join(app.getPath('userData'), 'updated-while-away')

/** What held an update back while its user was away, counted once per run each (heldWhileAway). */
const counted = new Set<string>()
function restartWhileAway() {
  const idle = powerMonitor.getSystemIdleTime()
  if (idle < AWAY) held = false // the user was back
  const seen: Seen = {
    ready: state === 'ready',
    failed,
    quitting: isQuitting(),
    idle,
    awake: woke ? (Date.now() - woke) / 1000 : Infinity,
    held,
    work: inFlight(),
    windows: BrowserWindow.getAllWindows().map((w) => ({ kind: prerendering(w) ? 'prerender' : (kindOf(w) ?? ''), visible: w.isVisible() })),
  }
  const why = awayRefusal(seen, AWAY)
  const holding = heldWhileAway(seen, AWAY)
  if (holding && !counted.has(holding)) {
    counted.add(holding)
    count('update_held', { why: holding.slice(0, 100) })
  }
  if (why) {
    if (why !== refused && state === 'ready') log(`[update] away restart waits: ${why}`)
    refused = why
    return
  }
  refused = ''
  log(`[update] away restart taken: ${version} installs after ${Math.round(idle / 60)} min with no input`)
  restart = 'away'
  app.quit()
}

/** At launch: whether a restart into an update started this run. It reopens the editors that were
 *  open and nothing else. */
export function restartedToUpdate(): boolean {
  let text: string
  try {
    text = readFileSync(marker(), 'utf8')
    rmSync(marker())
  } catch {
    return false
  }
  const read = readCue(text, app.getVersion())
  failed = read.failed
  log(`[update] restarted into an update: ${failed ? 'it failed, still' : 'now'} ${app.getVersion()}, reopening ${read.editors.length} editor(s)`)
  const areas = screen.getAllDisplays().map((d) => d.workArea)
  for (const e of read.editors) {
    // Where it was, unless that display is gone: then where editors last were.
    const win = openProject(e.project, { focus: false, at: e.bounds && reachable(e.bounds, areas) ? e.bounds : undefined })
    if (e.fullscreen) win?.setFullScreen(true)
    else if (e.minimized) win?.minimize()
  }
  return true
}

export function updateMenuItems(): MenuItemConstructorOptions[] {
  if (!app.isPackaged) return []
  if (state === 'ready') return [{ label: t('Restart to Update'), click: restartToUpdate }]
  const label = { idle: t('Check for Updates…'), checking: t('Checking for Updates…'), downloading: t('Downloading Update…') }[state]
  return [{ label, click: ask }]
}

/** Check now and every few hours; every outcome goes to main.log, one line each. */
export async function startUpdates() {
  if (!app.isPackaged) return
  ipcMain.handle('update:state', card)
  ipcMain.handle('update:fit', (e, height: unknown) => {
    const win = BrowserWindow.fromWebContents(e.sender)
    const h = Math.round(Number(height))
    if (!win || kindOf(win) !== 'update' || !(h >= 40 && h <= 600)) return
    win.setBounds(win.isVisible() ? { ...win.getBounds(), height: h } : spot(h))
    if (!win.isVisible()) reveal(win) // focused, so a click elsewhere closes it
  })
  ipcMain.handle('update:move', () => {
    moving = true
    try {
      // Quits and relaunches from there. False: the user turned down the password prompt, which is Not Now.
      if (!app.moveToApplicationsFolder()) {
        log('[update] move to Applications: the password prompt was turned down')
        closeCard()
      }
    } catch (err) {
      move = { error: plainError(err).message }
      log(`[update] move to Applications failed: ${move.error} (${brief(err)})`)
      // The card says so, in front: the move's own dialog took the focus from it.
      const open = cardWindow()
      if (open) {
        changed()
        reveal(open)
      } else showCard()
    } finally {
      // ponytail: the card's blur from that dialog arrives a turn or two after the call returns, and a
      // second of grace covers it; tell the dialog's blur apart natively if a click away is ever ignored.
      setTimeout(() => (moving = false), 1000)
    }
  })
  // Squirrel cannot replace an app running from the disk image or from Downloads (App Translocation).
  if (!app.isInApplicationsFolder() && !hidden) {
    move = { error: '' }
    showCard()
  }
  ;({ autoUpdater } = (await import('electron-updater')).default)
  autoUpdater.logger = null
  autoUpdater.autoDownload = false // check() downloads, and never the update already waiting
  autoUpdater.fullChangelog = true // what's new since the running version, not in the latest release alone
  // Every error comes here too (without a listener it would crash the main process). One while checking
  // is check()'s to log and answer; one while downloading ends the download.
  autoUpdater.on('error', (err) => {
    if (next) {
      log(`[update] download of ${next} failed: ${updateError(err)} (${brief(err)})`)
      outcome = { step: 'download-failed', version: next, error: updateError(err) }
      settle()
    } else if (!busy && !isQuitting()) log(`[update] ${updateError(err)} (${brief(err)})`)
  })
  autoUpdater.on('download-progress', (p) => {
    progress = { done: p.transferred, total: p.total }
    watch()
    changed()
  })
  // The zip is down and handed to Squirrel, which checks its signature and stages it.
  autoUpdater.on('update-downloaded', () => {
    if (!next) return
    log(`[update] ${next} downloaded: Squirrel checks and stages it`)
    watch()
  })
  squirrel.on('update-downloaded', () => {
    if (HANG) return log('[update] STUDIO_FAKE_SQUIRREL_HANG: Squirrel staged the update, and the updater acts as if it never said so')
    if (!next) return log('[update] Squirrel staged an update after its download was given up: the next check makes it ready')
    clearTimeout(stall)
    version = next
    notes = nextNotes
    next = ''
    busy = false
    log(`[update] ${version} staged: ready to install`)
    set('ready')
  })
  // A restart decided (after the prompt, and after every editor saved, before they close): the
  // editors as they are now, to reopen as they were.
  quitConfirmed.push(() => {
    editors = !restart ? [] : windowsOf('editor').flatMap((w) => {
      const project = projectOf(w)
      return project ? [{ project, bounds: w.getNormalBounds(), minimized: w.isMinimized(), fullscreen: w.isFullScreen() }] : []
    })
    if (restart) log(`[update] the quit installs ${version} and relaunches (${restart === 'away' ? 'while the user is away' : 'asked'}), with ${editors.length} editor(s)`)
  })
  // Kept running (the prompt's Cancel, or an editor's): the next quit decides afresh, and an away
  // restart waits until the user was back.
  quitCancelled.push(() => {
    if (!restart) return
    log(`[update] ${restart === 'away' ? 'away ' : ''}restart cancelled`)
    held ||= restart === 'away'
    restart = ''
  })
  // Every window is closed and every prompt answered: install now instead of exiting.
  quitSettled.push(() => {
    if (!restart) return
    const away = restart === 'away'
    restart = ''
    try {
      writeFileSync(marker(), cue(app.getVersion(), version, editors))
    } catch (err) {
      // The new version then starts as if the user launched it, with no editor, and cannot tell an
      // install that failed: a full disk, most likely, which the install hits too.
      log(`[update] the restart marker was not written: ${plainError(err).message}`)
    }
    // Squirrel refused: still quit, it was asked for, and the next launch is the user's own; unasked,
    // come back as this version (the marker says so).
    autoUpdater.once('error', (err) => {
      log(`[update] macOS refused to install ${version}: ${updateError(err)} (${brief(err)}); ${away ? 'relaunching' : 'quitting'}`)
      if (away) app.relaunch()
      else rmSync(marker(), { force: true })
      app.quit()
    })
    log(`[update] installing ${version}`)
    autoUpdater.quitAndInstall()
    return true
  })
  ipcMain.handle('update:restart', () => restartToUpdate())
  ipcMain.handle('update:check', () => check())
  // What the card or the toolbar names: the ready update, or the one downloading.
  ipcMain.handle('update:later', () => {
    const v = readyVersion() || next
    if (!v) return
    log(`[update] ${v} put off for a day`)
    putOff({ version: v, until: Date.now() + DAY })
  })
  // One timer: an automatic check once one is due, a Later that is over, and the away restart. Each
  // reads the wall clock, since timers stop while the Mac sleeps: a laptop opened each morning checks
  // then, a minute after it woke.
  const tick = () => {
    if (Date.now() - woke >= WAKE) void check(true)
    if (later() && Date.now() >= later()!.until) {
      log(`[update] the Later for ${later()!.version} is over`)
      putOff(null)
    }
    restartWhileAway()
  }
  void check(true)
  setInterval(tick, Math.min(EVERY, 60_000))
  powerMonitor.on('resume', () => (woke = Date.now()))
}
