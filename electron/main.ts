// Main process entry. Domains register their IPC in electron/<domain>.ts. The app shell (menu bar,
// dock, windows, shortcuts, URL scheme, quit prompts, crash reports, updates) lives in electron/shell/.
import { app, BrowserWindow, crashReporter, dialog, nativeTheme, Notification, session, shell } from 'electron'
import { appendFileSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { release } from 'node:os'
import { registerMediaProtocol } from './media.ts'
import { hidden, offSpaceListeners, openWindow, prompt, updateDock, watchDisplays, watchSpaces } from './windows.ts'
import { log, setLogSink } from './log.ts'
import { cancelQuit, confirmQuit, inFlight, quitPrompt, quitSettled, settle } from './work.ts'
import { registerRecording } from './recording.ts'
import { registerProjects } from './projects.ts'
import { registerExport } from './export.ts'
import { registerEncode } from './encode.ts'
import { registerPrerender } from './prerender.ts'
import { completeSignIn, registerAccount } from './account.ts'
import { openSharedLink, registerShare } from './share.ts'
import { registerTranscript } from './transcript.ts'
import { registerCamera } from './camera.ts'
import { registerAudio } from './audio.ts'
import { registerVoiceover } from './voiceover.ts'
import { registerEditor } from './editor.ts'
import { registerWallpapers } from './wallpapers.ts'
import { forRecording, registerSettings, settings } from './shell/settings.ts'
import { afterToolbar, command, editorsDone, isQuitting, openFilesOrAlert, openOnboarding, openProject, recordFromUrl, registerRecorder, setQuitting, showPicker, taking, warmUp } from './shell/recorder.ts'
import { setAppMenu } from './shell/menu.ts'
import { createTray } from './shell/tray.ts'
import { registerGrant } from './shell/grant.ts'
import { registerLanguage } from './shell/language.ts'
import { registerTip } from './shell/tip.ts'
import { registerAgents } from './agents.ts'
import { restartAsked, restartedToUpdate, startUpdates } from './shell/update.ts'
import { inTurn, parseLaunch, parseGripUrl } from './shell/url.ts'
import { plainError } from './shell/errors.ts'
import { registerFakeRecording } from './shell/fake-recording.ts'
import { count, registerUsage } from './usage.ts'
import { t } from '../src/shared/i18n.ts'

// Dev: per-worktree user data, so parallel checkouts do not share locks, settings, or projects.
if (!app.isPackaged) app.setPath('userData', join(import.meta.dirname, '../.context/userdata'))
if (!app.isPackaged) app.setAppLogsPath(join(import.meta.dirname, '../.context/logs')) // and its main.log, not the installed Grip's
// Dev: safeStorage uses a fixed key, not the "Grip Safe Storage" keychain item. The ad-hoc signed dev Electron would
// otherwise own that item, and the signed app would ask for the login password to read it.
if (!app.isPackaged) app.commandLine.appendSwitch('use-mock-keychain')
if (process.env.STUDIO_CDP_PORT) app.commandLine.appendSwitch('remote-debugging-port', process.env.STUDIO_CDP_PORT)
if (process.env.STUDIO_HIDDEN) app.commandLine.appendSwitch('mute-audio') // hidden runs (agents, tests) never play sound
// Dev stand-in engine: Chromium's fake camera too, so the preview runs without a camera prompt.
if (!app.isPackaged && process.env.STUDIO_FAKE_RECORDING) app.commandLine.appendSwitch('use-fake-device-for-media-stream')

// One Grip per user: a second launch (Finder, `open`, URL, CLI) hands its arguments to this one.
// Chromium's handoff breaks when two launches reach it at the same moment (both get the lock, or one
// exits without handing over its arguments), so launches take turns at it.
const primary = inTurn(join(app.getPath('userData'), 'launch.lock'), () => app.requestSingleInstanceLock())
if (!primary) app.exit(0)

// Crash reports stay on this Mac (~/Library/Application Support/Grip/Crashpad) until a server exists.
crashReporter.start({ uploadToServer: false, globalExtra: { macOS: release(), arch: process.arch } })
setLogSink((line) => {
  if (hidden || !app.isPackaged) console.log(line)
  const dir = app.getPath('logs')
  mkdirSync(dir, { recursive: true })
  appendFileSync(join(dir, 'main.log'), `${line}\n`)
})
const logError = (err: unknown) => log(String((err as Error)?.stack ?? err))
process.on('uncaughtException', (err) => {
  logError(err)
  if (hidden) console.error(err) // agents and tests: never block on a modal
  else dialog.showErrorBox(t('Grip ran into a problem'), plainError(err).message)
})
process.on('unhandledRejection', logError)

// Files and URLs can arrive before ready (Finder double-click, dock drop, `open grip://...`).
let ready = false
const early: string[] = []
app.on('open-file', (e, path) => {
  e.preventDefault()
  if (ready) openFilesOrAlert([path])
  else early.push(path)
})
app.on('open-url', (e, url) => {
  e.preventDefault()
  if (ready) openUrl(url)
  else early.push(url)
})
// Opening Grip again (Finder, Spotlight, the Dock) shows the toolbar alone: the screen freezes only
// when the user asks to record (the menu bar icon, the record shortcut, grip://record, a picked mode).
app.on('second-instance', (_e, argv, cwd) => {
  if (!isQuitting() && !launch(argv, cwd)) showPicker(null)
})

function openUrl(url: string) {
  const a = parseGripUrl(url)
  if (a?.kind === 'record') recordFromUrl(a.mode) // one take at a time: during one it says so
  else if (a?.kind === 'stop') command('stop') // a no-op unless it records
  else if (a?.kind === 'open') openProject(a.path)
  else if (a?.kind === 'import') openSharedLink(a.url)
  else if (a?.kind === 'auth') completeSignIn(a.code, a.state)
}

/** Act on launch arguments (parseLaunch); `cwd` is the launching shell's directory. False when there were none. */
function launch(argv: string[], cwd = process.cwd()): boolean {
  const { lab, urls, files, background } = parseLaunch(argv, cwd)
  if (lab !== undefined) openWindow(`dev?lab=${lab}`)
  urls.forEach(openUrl)
  for (const f of files) openFilesOrAlert([f])
  return !!background || lab !== undefined || urls.length + files.length > 0
}

// Before ready, in place of the default menu Electron builds at will-finish-launching.
app.prependOnceListener('will-finish-launching', setAppMenu)

/** How the last run ended, for the launch count: `quit`, or `cut` short with no quit (a crash, a force quit, a
 *  power loss), `none` before the first; and the crash dumps written since it began, any process's. A run
 *  that died quietly showed only as a user whose shortcut stopped working. */
function lastRun() {
  const file = join(app.getPath('userData'), 'last-run.json')
  let last: { since?: number; quit?: boolean } = {}
  try {
    last = JSON.parse(readFileSync(file, 'utf8'))
  } catch {}
  const since = last.since ?? Infinity
  const dumps = ['completed', 'pending'].flatMap((d) => {
    const dir = join(app.getPath('crashDumps'), d)
    try {
      return readdirSync(dir).filter((f) => f.endsWith('.dmp') && statSync(join(dir, f)).mtimeMs >= since)
    } catch {
      return []
    }
  })
  const now = Date.now()
  writeFileSync(file, JSON.stringify({ since: now, quit: false }))
  quitSettled.push(() => writeFileSync(file, JSON.stringify({ since: now, quit: true })))
  return { last_run: last.since === undefined ? 'none' : last.quit ? 'quit' : 'cut', crash_dumps: dumps.length }
}

app.whenReady().then(() => {
  registerUsage() // first: it tells a fresh install by its missing settings.json
  const run = lastRun()
  offSpaceListeners.push((kind, age) => count('panel_off_space', { kind, age_s: age }))
  nativeTheme.themeSource = 'dark' // dark UI everywhere, native menus and dialogs included
  // First the camera, whose device discovery starts on a worker thread, and the toolbar, whose renderer
  // starts while the rest registers (its IPC too: this same turn ends before the page can ask anything).
  registerCamera()
  warmUp()
  if (!app.isPackaged) app.dock?.setIcon(join(import.meta.dirname, '../build/icon.png'))
  registerMediaProtocol()
  registerRecording()
  registerProjects(forRecording)
  registerExport()
  registerPrerender()
  registerEncode()
  registerAccount()
  registerShare()
  registerTranscript()
  registerAudio()
  registerVoiceover()
  registerEditor()
  registerWallpapers()
  if (!app.isPackaged && process.env.STUDIO_FAKE_RECORDING) registerFakeRecording(process.env.STUDIO_FAKE_RECORDING)
  registerSettings()
  registerLanguage()
  registerRecorder()
  registerGrant()
  registerTip()
  registerAgents()
  watchDisplays()
  watchSpaces()
  ready = true

  const updated = restartedToUpdate()
  const atLogin = app.getLoginItemSettings().wasOpenedAtLogin
  const queued = early.splice(0)
  const acted = launch(process.argv)
  for (const item of queued) /^grip:/i.test(item) ? openUrl(item) : openFilesOrAlert([item])
  // Restarted into an update, opened at login, or started in the background (grip-mcp, for an agent):
  // back in the menu bar only, its dock icon gone too (no window hides it). The picker waits for the user to ask.
  // Onboarding that is not done yet comes first, also at login (O9): only a menu bar icon would leave a new
  // user guessing.
  const background = parseLaunch(process.argv, '/').background
  const asked = acted || queued.length > 0
  if (hidden) updateDock() // a hidden run (agents, tests) shows no window: no Dock icon either
  if (!settings().onboarded && !updated && !background && !asked) openOnboarding(settings().welcomed ? 'page=permissions' : '')
  else if (updated || atLogin || background) updateDock()
  else if (!asked) showPicker(null)
  afterToolbar(() => {
    if (!hidden) createTray() // agent runs, one per worktree, stay out of the menu bar
    startUpdates()
    count('launched', { at_login: atLogin, update: updated, ...run })
  })
})

// Menu bar app: closing the last window keeps Grip running.
app.on('window-all-closed', () => {})
// Dock icon click with nothing open: the toolbar. During a take: its controls, when they were hidden.
app.on('activate', () => {
  if (taking() || !BrowserWindow.getAllWindows().some((w) => w.isVisible())) showPicker(null)
})

/** Electron takes a quit asked for while it still emits before-quit or will-quit as part of that one, and
 *  then drops it once a listener prevented it: Grip never exited after a ⌘Q with nothing in flight. */
const quitSoon = () => setImmediate(() => app.quit())

// Quit prompts, from the work in flight (electron/work.ts): every kind running is named, and Cancel always
// means keep running, nothing changed, nothing aborted. ⌘Q again while one is open does not stack a second
// prompt. Confirmed, and every editor saved: each work ends its own way, the windows close, and will-quit
// waits for all of it under one timeout.
let asking = false
app.on('before-quit', async (e) => {
  if (!isQuitting()) {
    const p = quitPrompt(inFlight(), restartAsked() ? 'Restart' : 'Quit')
    if (p) {
      e.preventDefault()
      if (asking) return
      asking = true
      // Hidden runs (agents, tests) never block on a modal: they save and quit.
      const response = await prompt({ type: 'warning', message: p.message, detail: p.detail, buttons: p.buttons, defaultId: p.defaultId, cancelId: p.cancelId }, p.quit).finally(() => (asking = false))
      if (response !== p.quit) return cancelQuit(`the prompt: ${p.message}`)
      setQuitting(true)
      return quitSoon()
    }
    log('[quit] nothing in flight asks')
    setQuitting(true)
  }
  // Before any window closes, open editors save (or ask, and Cancel cancels the quit); the quit
  // resumes once each one is done.
  if (!editorsDone()) {
    log('[quit] waiting for editors to save')
    return e.preventDefault()
  }
  confirmQuit()
})

/** How long a confirmed quit waits for its work: a recording's save, an export's cleanup, a take's last write. */
const QUIT_WAIT = Number(process.env.STUDIO_QUIT_WAIT) || 30_000
let settled = false
app.on('will-quit', (e) => {
  if (settled) return
  e.preventDefault()
  void settle(QUIT_WAIT).then(async (left) => {
    await new Promise(setImmediate) // nothing left resolves at once: still inside this emit, see quitSoon
    settled = true
    // Cut short: a recording is made whole at the next launch (electron/projects.ts recovers it).
    if (left.length && !hidden && Notification.isSupported()) {
      new Notification({ title: 'Grip', body: left.some((w) => w.kind === 'recording' || w.kind === 'saving') ? t('Grip quit before your recording was saved. It will be recovered the next time Grip opens.') : t('Grip quit before everything finished.') }).show()
      await new Promise((r) => setTimeout(r, 300)) // posted before the process goes
    }
    // Each domain's last step (partial exports removed, the agents' socket, macOS shortcuts given back);
    // one may take the quit over (the updater installs, then relaunches).
    let over = false
    for (const f of quitSettled) over = !!f() || over
    if (!over) app.quit()
  })
})
app.on('web-contents-created', (_e, wc) => {
  // A file dropped where no page handles it, or a stray link, must never replace a window's page.
  // The page reloading itself (Vite after a source edit, the dev labs) is the same URL and goes through.
  // The demo page (electron/demo.ts) follows its links as a hand clicking them would.
  wc.on('will-navigate', (e) => e.url !== wc.getURL() && wc.session !== session.fromPartition('demo') && e.preventDefault())
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
})
