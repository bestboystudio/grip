// Owner: projects. Style presets: one portable `.grippreset` file each (JSON, assets embedded as
// base64), stored in <userData>/presets/<id>.grippreset. Export copies the file; import validates
// it. Applying writes the assets into the bundle under content-addressed names and returns the style
// for the editor to apply as an undoable edit; saving writes them too, so the project takes the
// preset's names and its look shows as in use. A missing asset falls back to the default. Listing
// also writes each preset's assets out to <userData>/presets/assets, so a preset can be previewed
// on a project before it is applied (Preset.look).
//
//   projects:presets:list() -> Preset[]
//   projects:presets:save(name, bundlePath, style, id?) -> Preset   (assets read from the bundle; id: update that preset)
//   projects:presets:rename(id, name)
//   projects:presets:apply(id, bundlePath) -> { style }
//   projects:presets:import(file?) -> Preset | null      (no file: open dialog)
//   projects:presets:export(id, file?) -> string | null  (no file: save dialog)
//   projects:presets:delete(id)
import electron from 'electron'
import { createHash, randomUUID } from 'node:crypto'
import { copyFile, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { defaultStyle, type Style } from '../src/shared/project.ts'
import { normalizeStyle } from '../src/shared/migrate.ts'
import { t } from '../src/shared/i18n.ts'
import { bundleArg, locked, writeFileAtomic } from './projects.ts'

const FORMAT = 'grip-preset'
const VERSION = 2 // 2: motion blur amount, cursor and screen animation presets
const MAX_BYTES = 100 << 20
const EXT = '.grippreset'

export interface Preset {
  id: string
  name: string
  style: Style
  /** `style` with its assets as absolute paths into <presets>/assets: what previews of the preset
   *  load before it is applied (the player and the renderer take absolute paths as they are). */
  look: Style
}
interface PresetFile {
  format: typeof FORMAT
  version: number
  name: string
  style: Style
  /** Asset name as referenced by `style` -> file content, base64. */
  assets: Record<string, string>
}

export const presetsDir = () => join(electron.app.getPath('userData'), 'presets')

// ponytail: parses every preset including its embedded assets; put the header on its own line if
// people keep dozens of presets with large background images.
export async function listPresets(dir = presetsDir()): Promise<Preset[]> {
  const out: Preset[] = []
  for (const f of await readdir(dir).catch(() => [] as string[])) {
    if (!f.endsWith(EXT)) continue
    try {
      const p = await readPreset(join(dir, f))
      out.push({ id: f.slice(0, -EXT.length), name: p.name, style: p.style, look: await lookOf(p, dir) })
    } catch (e) {
      console.warn(`[presets] skipped ${f}:`, (e as Error).message)
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

/** Save `style` as a preset, embedding the background image and LUT it references in `bundle`.
 *  `id`: overwrite that preset (Update), else a new one. The returned style points at copies of
 *  the assets written into `bundle` under the preset's names, so the project can take it as is
 *  and show the preset as in use. */
export async function savePreset(name: string, bundle: string, style: unknown, dir = presetsDir(), id: string = randomUUID()): Promise<Preset> {
  const s = normalizeStyle(structuredClone(style))
  const assets: Record<string, string> = {}
  const embed = async (rel: string) => {
    const data = await readFile(join(bundle, rel)).catch(() => null)
    if (!data) return undefined
    const key = await writeAsset(bundle, rel, data)
    assets[key] = data.toString('base64')
    return key
  }
  await locked(() => relink(s, embed))
  const preset: PresetFile = { format: FORMAT, version: VERSION, name: presetName(name), style: s, assets }
  const file = presetFile(id, dir)
  await mkdir(dir, { recursive: true })
  await writeFileAtomic(file, JSON.stringify(preset))
  return { id, name: preset.name, style: s, look: await lookOf(preset, dir) }
}

export async function renamePreset(id: string, name: string, dir = presetsDir()): Promise<void> {
  const file = presetFile(id, dir)
  const p = await readPreset(file)
  await writeFileAtomic(file, JSON.stringify({ ...p, name: presetName(name) }))
}

/** Write the preset's assets into `bundle`/assets and return its style pointing at them. */
export async function applyPreset(id: string, bundle: string, dir = presetsDir()): Promise<Style> {
  const p = await readPreset(presetFile(id, dir))
  await locked(() => relink(p.style, async (key) => (Object.hasOwn(p.assets, key) ? writeAsset(bundle, key, Buffer.from(p.assets[key], 'base64')) : undefined)))
  return p.style
}

/** The preset's style pointing at its assets written out to `dir`/assets, by absolute path. */
async function lookOf(p: PresetFile, dir: string): Promise<Style> {
  const s = structuredClone(p.style)
  await relink(s, async (key) => (Object.hasOwn(p.assets, key) ? join(dir, await writeAsset(dir, key, Buffer.from(p.assets[key], 'base64'))) : undefined))
  return s
}

/** Write an asset into `root`/assets under its content-addressed name, unless it is there already. Returns that name. */
export async function writeAsset(root: string, key: string, data: Buffer): Promise<string> {
  const rel = assetName(data, key)
  const file = join(root, rel)
  if (!(await stat(file).catch(() => null))) {
    for (const d of [join(root, 'assets'), dirname(file)]) await mkdir(d).catch((e) => { if (e.code !== 'EEXIST') throw e }) // never recreate a moved bundle
    await writeFileAtomic(file, data)
  }
  return rel
}

export async function importPreset(file: string, dir = presetsDir()): Promise<Preset> {
  const p = await readPreset(file)
  const id = randomUUID()
  await mkdir(dir, { recursive: true })
  await writeFileAtomic(join(dir, id + EXT), JSON.stringify(p))
  return { id, name: p.name, style: p.style, look: await lookOf(p, dir) }
}

export async function exportPreset(id: string, file: string, dir = presetsDir()): Promise<void> {
  await copyFile(presetFile(id, dir), file)
}

export async function deletePreset(id: string, dir = presetsDir()): Promise<void> {
  await rm(presetFile(id, dir), { force: true })
}

/** Read and validate a preset file. Presets from other people are untrusted input. */
async function readPreset(file: string): Promise<PresetFile> {
  const size = (await stat(file).catch(() => { throw new Error(t('This preset file was not found.')) })).size
  if (size > MAX_BYTES) throw new Error(t('This preset is too large.'))
  let p: any
  try {
    p = JSON.parse(await readFile(file, 'utf8'))
  } catch {
    throw new Error(t('This is not a Grip preset file.'))
  }
  if (p?.format !== FORMAT || !Number.isInteger(p.version)) throw new Error(t('This is not a Grip preset file.'))
  if (p.version > VERSION) throw new Error(t('This preset was made by a newer version of Grip. Update Grip to use it.'))
  const assets = p.assets ?? {}
  if (typeof assets !== 'object' || Array.isArray(assets) || !Object.values(assets).every((v) => typeof v === 'string')) throw new Error(t('This preset is damaged.'))
  try {
    return { format: FORMAT, version: VERSION, name: presetName(p.name), style: normalizeStyle(p.style), assets }
  } catch {
    throw new Error(t('This preset is damaged.'))
  }
}

/** Point the background image and LUT at `map(path)`; when that is undefined (missing asset), fall
 *  back to the default background and no LUT. */
async function relink(s: Style, map: (path: string) => Promise<string | undefined>) {
  if (s.background.kind === 'image') {
    const file = await map(s.background.file)
    s.background = file ? { kind: 'image', file } : defaultStyle().background
  }
  if (s.camera.lut && !s.camera.lut.startsWith('grade:')) { // built-in grades are not files
    const lut = await map(s.camera.lut)
    if (lut) s.camera.lut = lut
    else delete s.camera.lut
  }
}

/** Content-addressed, so applying presets never overwrites an asset another style still uses. The
 *  file keeps its name, which the editor shows (a LUT's in the Color menu). */
function assetName(data: Uint8Array, from: string) {
  return `assets/${createHash('sha256').update(data).digest('hex').slice(0, 16)}/${basename(from).replace(/^\.+$/, '') || 'asset'}`
}

function presetFile(id: unknown, dir: string) {
  if (typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id)) throw new Error('Unknown preset.')
  return join(dir, id + EXT)
}

const presetName = (name: unknown) => (typeof name === 'string' && name.trim() ? [...name.trim()].slice(0, 100).join('') : t('Untitled preset'))

export function registerPresets() {
  const { ipcMain, dialog, BrowserWindow } = electron
  ipcMain.handle('projects:presets:list', () => listPresets())
  ipcMain.handle('projects:presets:save', (_e, name: unknown, path: unknown, style: unknown, id?: unknown) => savePreset(name as string, bundleArg(path), style, presetsDir(), id as string | undefined))
  ipcMain.handle('projects:presets:rename', (_e, id: unknown, name: unknown) => renamePreset(id as string, name as string))
  ipcMain.handle('projects:presets:apply', async (_e, id: unknown, path: unknown) => ({ style: await applyPreset(id as string, bundleArg(path)) }))
  ipcMain.handle('projects:presets:delete', (_e, id: unknown) => deletePreset(id as string))
  ipcMain.handle('projects:presets:import', async (e, file?: unknown) => {
    if (file === undefined) {
      const win = BrowserWindow.fromWebContents(e.sender)
      const opts = { properties: ['openFile' as const], filters: [{ name: t('Grip Preset'), extensions: [EXT.slice(1)] }] }
      const r = await (win ? dialog.showOpenDialog(win, opts) : dialog.showOpenDialog(opts))
      if (r.canceled || !r.filePaths[0]) return null
      file = r.filePaths[0]
    }
    if (typeof file !== 'string' || !isAbsolute(file)) throw new Error('Import needs an absolute file path.')
    return importPreset(file)
  })
  ipcMain.handle('projects:presets:export', async (e, id: unknown, file?: unknown) => {
    if (file === undefined) {
      const name = (await listPresets()).find((p) => p.id === id)?.name ?? t('Preset')
      const win = BrowserWindow.fromWebContents(e.sender)
      const opts = { defaultPath: join(electron.app.getPath('documents'), name.replace(/[/:]/g, '-') + EXT), filters: [{ name: t('Grip Preset'), extensions: [EXT.slice(1)] }] }
      const r = await (win ? dialog.showSaveDialog(win, opts) : dialog.showSaveDialog(opts))
      if (r.canceled || !r.filePath) return null
      file = r.filePath
    }
    if (typeof file !== 'string' || !isAbsolute(file)) throw new Error('Export needs an absolute file path.')
    await exportPreset(id as string, file)
    return file
  })
}
