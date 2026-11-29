// The recent panel under the menu bar icon (#/recent, src/windows/recent/Recent.svelte), in place of a
// menu's Recent Captures and Recent Projects: every capture and recent project (captures.ts recents) as
// a grid of thumbnails under Finder's date headers, newest first, with a search and a filter. A capture
// reopens its result card, a project its editor, and a screenshot copies or opens in the editor from its
// tile. New Recording, Open Project…, and More (the rest of the menu bar icon's menu) sit under the grid.
// A right-click on the icon opens it, as it opened the menu, and so does the toolbar gear's Recent
// Captures…. A click anywhere else, the icon included, Esc, or anything picked in it hides it, as a menu
// closes. Its window stays loaded once made, so every later open shows at once, with the list as it is
// then. Thumbnails come from Quick Look as each tile nears the view (media://thumb, electron/media.ts).
//
// IPC: recent:show               the toolbar gear's Recent Captures…: the picker closes, the panel shows
//      recent:list -> Panel      what it shows, pushed as "recent:list" each time it opens
//      recent:fit(height)        the panel fits its height to what was just pushed, and shows
//      recent:hide               Esc, or a tile or button used
//      recent:record             New Recording
//      recent:more(x, y)         the More menu at (x, y) in the panel
import { BrowserWindow, ipcMain, Menu, type MenuItemConstructorOptions } from 'electron'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { hidden, kindOf, openWindow, protect, reveal, windowsOf } from '../windows.ts'
import { recentProjects } from '../projects.ts'
import { captures, recents, type Recent } from './captures.ts'
import { closePicker, floating, showPicker } from './recorder.ts'
import { workingShortcut } from './settings.ts'
import { moreMenu, underIcon } from './tray.ts'
import { log } from '../log.ts'
import type { Project } from '../../src/shared/project.ts'

export type Panel = { items: Recent[]; shortcut: string } // shortcut: the record shortcut, for New Recording

const PANEL = { width: 392, height: 640 } // its tallest: it fits its height to its items (recent:fit)
let wanted = false // asked to show: a fit shows it then, and only then

const panel = () => windowsOf('recent')[0] as BrowserWindow | undefined

/** Only files that still exist; a recording's length from its project. */
async function list(): Promise<Panel> {
  const length = (bundle: string) => readFile(join(bundle, 'project.json'), 'utf8').then((s) => (JSON.parse(s) as Project).sources.duration || 0, () => 0)
  const [caps, projects] = await Promise.all([
    Promise.all(captures().map(async (c) => (c.kind === 'recording' ? { ...c, duration: await length(c.path) } : c))),
    recentProjects().catch(() => []),
  ])
  return { items: recents(caps, projects), shortcut: workingShortcut() }
}

/** Under the menu bar icon. A new window shows once it fits its first list (recent:fit). */
export async function showRecent() {
  wanted = true
  const open = panel()
  if (open) return open.webContents.send('recent:list', await list())
  const w = openWindow('recent', { ...floating, ...underIcon(PANEL.width, PANEL.height), vibrancy: 'hud', visualEffectState: 'active' })
  protect(w, 2)
  w.on('blur', hide)
}

function hide() {
  wanted = false
  const w = panel()
  if (w?.isVisible()) w.hide()
}

/** The menu bar icon's click hides the panel, as a second click closes a menu: true if it did. */
export function closeRecent() {
  const shown = !!panel()?.isVisible()
  hide()
  return shown
}

/** Each item hides the panel before it acts, as a menu closes once picked. */
const hiding = (items: MenuItemConstructorOptions[]): MenuItemConstructorOptions[] =>
  items.map((i) => ({
    ...i,
    ...(i.click && { click: (...a: Parameters<NonNullable<typeof i.click>>) => (hide(), i.click!(...a)) }),
    ...(Array.isArray(i.submenu) && { submenu: hiding(i.submenu) }),
  }))

export function registerRecent() {
  ipcMain.handle('recent:show', () => (closePicker(), showRecent()))
  ipcMain.handle('recent:list', list)
  ipcMain.handle('recent:fit', (e, height: unknown) => {
    const w = BrowserWindow.fromWebContents(e.sender)
    const h = Math.round(Number(height))
    if (!w || kindOf(w) !== 'recent' || !wanted || !(h >= 40 && h <= PANEL.height)) return
    w.setBounds(underIcon(PANEL.width, h))
    if (!w.isVisible()) reveal(w) // focused, so a click elsewhere hides it
  })
  ipcMain.handle('recent:hide', hide)
  ipcMain.handle('recent:record', () => (hide(), showPicker()))
  ipcMain.handle('recent:more', (e, x: unknown, y: unknown) => {
    const w = BrowserWindow.fromWebContents(e.sender)
    if (!w || kindOf(w) !== 'recent') return
    const menu = hiding(moreMenu())
    // A hidden run draws no menu: AppKit's tracking would take the next click on the user's screen.
    if (hidden) return log(`[recent] menu ${menu.map((i) => i.label).filter(Boolean).join(', ')} (hidden run)`)
    Menu.buildFromTemplate(menu).popup({ window: w, x: Math.round(Number(x)), y: Math.round(Number(y)) })
  })
}
