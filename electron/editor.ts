// Owner: editor. "editor:*" IPC channels:
//   editor:importAsset(bundle, file, kind) -> "assets/<name>"
//   editor:closed()  the window finished saving after "editor:close" (electron/shell/recorder.ts)
//   editor:nativeEdit(action)  an Edit menu item the page left to the text field: undo, redo, cut, copy, paste, selectAll
//   editor:playing(on)  the preview started or stopped playing (playback work, electron/work.ts)
// Main -> page: "editor:edit"(action), an Edit menu item for the focused editor (electron/shell/menu.ts).
// Copies a user-picked file (background image, LUT, music) into the bundle, so projects stay portable
// and sources stay immutable. The renderer is untrusted: both paths and the kind are validated here.
import electron, { type WebContents } from 'electron'
import { constants } from 'node:fs'
import { copyFile, mkdir, stat } from 'node:fs/promises'
import { basename, extname, isAbsolute, join, relative } from 'node:path'
import { begin } from './work.ts'
import { t } from '../src/shared/i18n.ts'

const KINDS: Record<string, { ext: string[]; max: number; refused: (name: string) => string }> = {
  image: { ext: ['.png', '.jpg', '.jpeg', '.webp'], max: 200e6, refused: (name) => t('“{name}” is not a PNG, JPEG, or WebP image.', { name }) },
  lut: { ext: ['.cube'], max: 100e6, refused: (name) => t('“{name}” is not a .cube LUT.', { name }) },
  audio: { ext: ['.m4a', '.mp3', '.aac', '.wav'], max: 4e9, refused: (name) => t('“{name}” is not an M4A, MP3, AAC, or WAV file.', { name }) },
}

/** Checks a user-picked file against `kind`: an absolute path to a file of its type and size. Returns the path. */
export async function checkFile(file: unknown, kind: unknown): Promise<string> {
  const k = typeof kind === 'string' ? KINDS[kind] : undefined
  if (!k || typeof file !== 'string' || !isAbsolute(file)) throw new Error('Invalid import request.')
  const name = basename(file)
  if (!k.ext.includes(extname(file).toLowerCase())) throw new Error(k.refused(name))
  const info = await stat(file).catch(() => null)
  if (!info?.isFile()) throw new Error(t('“{name}” could not be found.', { name }))
  if (info.size > k.max) throw new Error(t('“{name}” is too large.', { name }))
  return file
}

export async function importAsset(bundle: unknown, picked: unknown, kind: unknown): Promise<string> {
  if (typeof bundle !== 'string' || !isAbsolute(bundle)) throw new Error('Invalid import request.')
  const file = await checkFile(picked, kind)
  const name = basename(file)
  if (!(await stat(join(bundle, 'project.json')).catch(() => null))) throw new Error(t('This project is no longer on disk.'))

  // Already inside this bundle (re-picking an imported asset): reference it in place.
  const rel = relative(bundle, file)
  if (!rel.startsWith('..') && !isAbsolute(rel)) return rel.split('\\').join('/')

  const dir = join(bundle, 'assets')
  await mkdir(dir, { recursive: true })
  const ext = extname(name)
  for (let i = 1; ; i++) {
    const target = i === 1 ? name : `${basename(name, ext)} ${i}${ext}`
    try {
      // EXCL makes the unique-name check atomic; FICLONE makes it an instant APFS clone.
      await copyFile(file, join(dir, target), constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE)
      return `assets/${target}`
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code
      if (code === 'ENOSPC') throw new Error(t('The disk is full.'))
      if (code !== 'EEXIST') throw new Error(t('“{name}” could not be copied into the project.', { name }))
    }
  }
}

const EDITS = ['undo', 'redo', 'cut', 'copy', 'paste', 'selectAll'] as const

/** Editors whose preview plays (a voiceover take plays it too), each as `playback` work: the display
 *  stays awake, as it does for any video, and an update waiting to install waits for them (work.ts:
 *  quiet, so a quit never asks about one). The page says when playing stops for any reason; a window
 *  that closes or crashes first ends it here. */
const playing = new Map<WebContents, ReturnType<typeof begin>>()
const watched = new WeakSet<WebContents>()
let awake = -1

function setPlaying(wc: WebContents, on: boolean, why = 'stopped') {
  if (on && !playing.has(wc)) playing.set(wc, begin('playback', wc.getTitle(), { abort: () => setPlaying(wc, false, 'quit') }))
  else if (!on) {
    playing.get(wc)?.end(why)
    playing.delete(wc)
  }
  if (playing.size && awake < 0) awake = electron.powerSaveBlocker.start('prevent-display-sleep')
  else if (!playing.size && awake >= 0) (electron.powerSaveBlocker.stop(awake), (awake = -1))
}

export function registerEditor() {
  electron.ipcMain.handle('editor:importAsset', (_e, bundle, file, kind) => importAsset(bundle, file, kind))
  electron.ipcMain.handle('editor:nativeEdit', (e, action: (typeof EDITS)[number]) => EDITS.includes(action) && e.sender[action]())
  electron.ipcMain.handle('editor:playing', (e, on: unknown) => {
    const wc = e.sender
    if (!watched.has(wc)) {
      watched.add(wc)
      wc.on('destroyed', () => setPlaying(wc, false, 'window closed'))
      wc.on('render-process-gone', (_e, d) => setPlaying(wc, false, `page ${d.reason}`))
    }
    setPlaying(wc, on === true)
  })
}
