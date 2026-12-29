// App preferences: `<userData>/settings.json`, owned by the main process.
// Renderers read with `settings:get`, write with `settings:set(patch)`, and follow `settings:changed`.
// Every key is checked where it comes in: from the file, each one that fails takes its default, and from a page,
// only the keys pages own, each with a valid value. A write goes to a flushed temporary file renamed over the old
// one, which stays as `settings.last.json`: a file torn anyway (a power loss, an edit by hand) reads that copy,
// so a new user's way past onboarding survives it. A write that fails costs the change at the next launch, never
// the app: it is logged, and the change holds for this run.
import { app, BrowserWindow, ipcMain } from 'electron'
import { existsSync, linkSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Permission } from '../../native/index.d.ts'
import type { Rect } from './bounds.ts'
import { AUTO_STRENGTH, AUTO_STYLES, autoLook, type AutoStrength, type AutoStyle, type ZoomLook } from '../../src/shared/project.ts'
import { LOCALES, type Locale } from '../../src/shared/locales.ts'
import { notation } from '../../src/shared/shortcut.ts'
import { log } from '../log.ts'

export interface Settings {
  /** What Grip speaks: the Mac's language, or this one (electron/shell/language.ts). */
  language: 'system' | Locale
  camera: string | null // capture device id; null = no camera
  mic: string | null
  systemAudio: boolean
  countdown: boolean
  showWidget: boolean
  showCamera: boolean // camera bubble on screen while picking and recording
  /** New recordings zoom in on clicks and typing; each project can still turn it on or off. Off until the user
   *  turns it on: a camera that moves by itself is the user's choice, and the video nobody directed plays as recorded. */
  autoZoom: boolean
  /** How auto zoom shows the work: the camera, a glass lens, or both. */
  autoZoomStyle: AutoStyle
  /** How deep auto zoom goes: the size it brings body text to (AUTO_STRENGTH). */
  autoZoomStrength: AutoStrength
  /** The preset new recordings start with (its id, electron/presets.ts); null: the default look. */
  preset: string | null
  /** The zoom type, loupe size, and Liquid last picked in any editor: a new zoom (Z) starts with it, and an auto
   *  lens with its size and Liquid. */
  zoomLook: ZoomLook
  hideDesktopIcons: boolean
  /** Speaker notes on screen while picking and recording; only the user sees them. */
  speakerNotes: boolean
  notes: string
  /** Prompter scroll speed in lines per minute, and text size in points. */
  prompter: { speed: number; size: number }
  /** The picker mode last chosen; the picker opens in it (null: none yet, it opens in area). */
  mode: 'display' | 'window' | 'area' | null
  /** The last area picked: display id and rect in points relative to that display. The next pick
   *  outlines it, and a click picks it again. */
  area: { display: number; rect: Rect; aspect: string } | null
  /** Past the welcome page: granting a permission can relaunch Grip, and onboarding resumes at permissions. */
  welcomed: boolean
  onboarded: boolean
  /** Permissions Grip showed the system prompt for; macOS cannot tell these from denied. */
  prompted: Permission[]
  /** Remembered window bounds, keyed `<kind>@<display id>`; the camera bubble's is where it was last dropped. */
  windows: Record<string, Rect>
  /** The global shortcut that opens the picker and finishes a recording: an Electron accelerator
   *  (src/shared/shortcut.ts), set through shell:shortcut, which saves it once macOS gave Grip the keys. */
  recordShortcut: string
  /** Another app held `recordShortcut` when Grip last asked for it (at launch): kept, so the next launch asks
   *  again, but nothing shows it as working (`workingShortcut`), and Settings says why. */
  recordShortcutTaken: boolean
  /** macOS shortcuts (ids) Grip turned off because they use the record shortcut's keys: back on when
   *  it changes, at quit, and at the next launch after a crash. */
  borrowedShortcuts: number[]
  /** Usage counts to bestboy.dev (electron/usage.ts): on until turned off in Settings. */
  usageCounts: boolean
  /** The folder the last file export went to ('' before the first): the save panel opens there, and
   *  an agent's export lands there (electron/export.ts). */
  exportFolder: string
  /** The toolbar's and the update card's Later: that version stays off the recording toolbar until
   *  `until` (ms since the epoch); a newer one shows at once (electron/shell/update.ts). */
  updateLater: { version: string; until: number } | null
}

/** The file's layout. A file without one is version 1. */
const VERSION = 1

const defaults: Settings = {
  language: 'system',
  camera: null,
  mic: null,
  systemAudio: true,
  countdown: true,
  showWidget: true,
  showCamera: true,
  autoZoom: false,
  autoZoomStyle: 'camera',
  autoZoomStrength: 'subtle',
  preset: null,
  zoomLook: {},
  hideDesktopIcons: false,
  speakerNotes: false,
  notes: '',
  prompter: { speed: 20, size: 24 }, // about 150 words a minute
  mode: null,
  area: null,
  welcomed: false,
  onboarded: false,
  prompted: [],
  windows: {},
  recordShortcut: '', // none until the user picks one: people reach for different keys
  recordShortcutTaken: false,
  borrowedShortcuts: [],
  usageCounts: true,
  exportFolder: '',
  updateLater: null,
}

const bool = (v: unknown) => typeof v === 'boolean'
const text = (v: unknown) => typeof v === 'string'
const textOrNull = (v: unknown) => v === null || typeof v === 'string'
const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const rect = (v: unknown) => obj(v) && num(v.x) && num(v.y) && num(v.width) && num(v.height)
const PERMISSIONS: unknown[] = ['screen', 'accessibility', 'microphone', 'camera'] satisfies Permission[]

/** What each key may hold. Whole values only: a nested object missing a field fails, never merges. */
const valid: { [K in keyof Settings]: (v: unknown) => boolean } = {
  language: (v) => v === 'system' || LOCALES.some((l) => l.code === v),
  camera: textOrNull,
  mic: textOrNull,
  systemAudio: bool,
  countdown: bool,
  showWidget: bool,
  showCamera: bool,
  autoZoom: bool,
  autoZoomStyle: (v) => AUTO_STYLES.includes(v as AutoStyle),
  autoZoomStrength: (v) => text(v) && Object.hasOwn(AUTO_STRENGTH, v as string),
  preset: textOrNull,
  zoomLook: (v) => obj(v) && [undefined, 'zoom', 'loupe'].includes(v.mode as string) && (v.size === undefined || num(v.size)) && (v.liquid === undefined || bool(v.liquid)),
  hideDesktopIcons: bool,
  speakerNotes: bool,
  notes: text,
  prompter: (v) => obj(v) && num(v.speed) && num(v.size),
  mode: (v) => [null, 'display', 'window', 'area'].includes(v as string),
  area: (v) => v === null || (obj(v) && num(v.display) && rect(v.rect) && text(v.aspect)),
  welcomed: bool,
  onboarded: bool,
  prompted: (v) => Array.isArray(v) && v.every((p) => PERMISSIONS.includes(p)),
  windows: (v) => obj(v) && Object.values(v).every(rect),
  recordShortcut: (v) => v === '' || (text(v) && notation(v as string) !== null),
  recordShortcutTaken: bool,
  borrowedShortcuts: (v) => Array.isArray(v) && v.every(Number.isInteger),
  usageCounts: bool,
  exportFolder: text,
  updateLater: (v) => v === null || (obj(v) && text(v.version) && num(v.until)),
}

/** The keys a page may set (settings:set). The rest are main's: the record shortcut goes through
 *  shell:shortcut, which registers it before it saves it, and onboarded through shell:finish-onboarding. */
const PAGE = new Set<string>(['language', 'camera', 'mic', 'systemAudio', 'countdown', 'showWidget', 'showCamera', 'autoZoom', 'autoZoomStyle', 'autoZoomStrength', 'preset', 'zoomLook', 'hideDesktopIcons', 'speakerNotes', 'notes', 'prompter', 'welcomed', 'usageCounts'] satisfies Array<keyof Settings>)

const file = () => join(app.getPath('userData'), 'settings.json')
const lastGood = () => join(app.getPath('userData'), 'settings.last.json')
let current: Settings | null = null
/** settings.json read whole, or was written by this run: a write may keep it as the last good copy. */
let whole = false
/** Main-process reactions to a change (the camera bubble follows the camera choice). */
export const settingsListeners: Array<(s: Settings, prev: Settings) => void> = []

/** The file at `path`, every key checked; null when it is missing or not JSON. */
function read(path: string): Settings | null {
  let raw: unknown
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') log(`[settings] ${path} is torn: ${(e as Error).message}`)
    return null
  }
  if (!obj(raw)) return log(`[settings] ${path} holds no settings`), null
  if (num(raw.version) && (raw.version as number) > VERSION) log(`[settings] ${path} is version ${raw.version}, from a newer Grip: its keys this one knows are read`)
  const s = structuredClone(defaults)
  for (const k of Object.keys(defaults) as Array<keyof Settings>) {
    if (!(k in raw)) continue
    if (valid[k](raw[k])) Object.assign(s, { [k]: raw[k] })
    else log(`[settings] ${k} in ${path} is not valid: it takes its default`)
  }
  // A file from before auto zoom had a style: its recordings zoomed in the type last picked, so lenses stay lenses.
  if (!('autoZoomStyle' in raw) && s.zoomLook.mode === 'loupe') s.autoZoomStyle = 'glass'
  return s
}

export function settings(): Settings {
  if (!current) {
    const s = read(file())
    whole = !!s
    // Torn, not missing: a user who deleted settings.json to start over gets the defaults.
    const last = !s && existsSync(file()) ? read(lastGood()) : null
    if (last) log('[settings] settings.json is torn: read the last good copy')
    current = s ?? last ?? structuredClone(defaults) // first run, or both torn: defaults beat a crash
  }
  return current
}

/** Never throws: a full disk or a locked folder costs the change at the next launch, logged, not the caller. */
function write(next: Settings) {
  const path = file()
  try {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(`${path}.tmp`, JSON.stringify({ version: VERSION, ...next }, null, 2), { flush: true }) // on disk before the rename
  } catch (e) {
    return log(`[settings] not saved: ${(e as Error).message}`)
  }
  if (whole) {
    try {
      rmSync(lastGood(), { force: true })
      linkSync(path, lastGood()) // the file as it is, no copy: the rename leaves this name on it
    } catch (e) {
      log(`[settings] no last good copy kept: ${(e as Error).message}`)
    }
  }
  try {
    renameSync(`${path}.tmp`, path) // atomic: a crash leaves the old file or the new one, never half of one
    whole = true
  } catch (e) {
    log(`[settings] not saved: ${(e as Error).message}`)
  }
}

export function setSettings(patch: Partial<Settings>) {
  const prev = settings()
  const next = { ...prev }
  for (const k of Object.keys(patch) as Array<keyof Settings>) if (k in defaults) Object.assign(next, { [k]: patch[k] })
  current = next
  write(next)
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed() && !w.webContents.isDestroyed()) w.webContents.send('settings:changed', next)
  for (const f of settingsListeners) {
    try {
      f(next, prev)
    } catch (e) {
      log(`[settings] a reaction to the change failed: ${(e as Error).stack ?? e}`)
    }
  }
}

/** What a new recording takes from the settings (projects.ts writeNewRecording): its preset, and whether, how,
 *  and how deep it zooms. */
export const forRecording = (s: Settings = settings()) => ({ preset: s.preset, autoZoom: s.autoZoom, zoomLook: autoLook(s.autoZoomStyle, s.zoomLook), readable: AUTO_STRENGTH[s.autoZoomStrength] })

/** The record shortcut as everything shows it (menus, Settings, the recording controls): none while another
 *  app holds its keys. */
export const workingShortcut = (s: Settings = settings()) => (s.recordShortcutTaken ? '' : s.recordShortcut)

/** Make `keys` the record shortcut through `register`, which asks macOS for them and answers '' when it gave
 *  them, else why not: saved, and shown, only once they hold. Keys that fail leave the ones before, asked for
 *  again. The saved ones failing (at launch: another app took them first) stay saved, marked taken, so the
 *  next launch asks again while nothing shows them as working. False when `keys` failed. */
export function claimRecordShortcut(keys: string, register: (keys: string) => string): boolean {
  const before = settings().recordShortcut
  const refused = register(keys)
  if (!refused) {
    log(`[shortcut] ${keys || 'none'} registered`)
    if (keys !== before || settings().recordShortcutTaken) setSettings({ recordShortcut: keys, recordShortcutTaken: false })
    return true
  }
  log(`[shortcut] ${keys} refused: ${refused}`)
  if (keys !== before) claimRecordShortcut(before, register)
  else if (!settings().recordShortcutTaken) setSettings({ recordShortcutTaken: true })
  return false
}

export function registerSettings() {
  ipcMain.handle('settings:get', () => settings())
  // A page's patch: only its own keys, each with a valid value. The rest is refused, logged, and never saved.
  ipcMain.handle('settings:set', (_e, patch: unknown) => {
    if (!obj(patch)) return log('[settings] refused a patch that is no object')
    const ok: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(patch)) {
      if (PAGE.has(k) && valid[k as keyof Settings](v)) ok[k] = v
      else log(`[settings] refused ${k} from a page: ${PAGE.has(k) ? 'not a valid value' : 'not a key pages set'}`)
    }
    if (Object.keys(ok).length) setSettings(ok)
  })
}
