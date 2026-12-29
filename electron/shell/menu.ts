// The application menu. Pages get key events first and the menu only those they leave alone, so the
// editor's own shortcuts (⌘Z for project undo, ⌘C for timeline copy, ⌘- for timeline zoom) win,
// while text fields keep native editing. No page zoom: those keys belong to the timeline.
import { app, BrowserWindow, Menu, shell, type MenuItemConstructorOptions } from 'electron'
import { kindOf } from '../windows.ts'
import { importDialog, openOnboarding, openProjectDialog, showPicker } from './recorder.ts'
import { settingsListeners, workingShortcut } from './settings.ts'
import { updateMenuItems } from './update.ts'
import { t } from '../../src/shared/i18n.ts'

export const REPO = 'https://github.com/bestboystudio/grip'

/** The bundle shown by the focused editor window. */
function focusedProject(): string | null {
  const win = BrowserWindow.getFocusedWindow()
  if (!win || kindOf(win) !== 'editor') return null
  return new URLSearchParams(win.webContents.getURL().split('#')[1]?.split('?')[1] ?? '').get('project')
}

/** An Edit menu item the editor has a command for. A click (or the shortcut, when the page left it
 *  alone) goes to the focused editor page, which runs that command, or edits natively in a text field
 *  (editor:edit). Elsewhere (other windows, DevTools, native panels) it is the macOS action, as a role. */
function editItem(action: 'undo' | 'redo' | 'cut' | 'copy' | 'paste' | 'selectAll', label: string, accelerator: string): MenuItemConstructorOptions {
  return {
    label,
    accelerator,
    click: () => {
      const win = BrowserWindow.getFocusedWindow()
      if (win && kindOf(win) === 'editor' && win.webContents.isFocused()) win.webContents.send('editor:edit', action)
      else Menu.sendActionToFirstResponder(`${action}:`)
    },
  }
}

/** Every role has its label from Grip: Electron's own are English. macOS itself turns Enter Full Screen to Exit. */
export function setAppMenu() {
  const template: MenuItemConstructorOptions[] = [
    {
      label: app.name,
      submenu: [
        { role: 'about', label: t('About Grip') },
        ...updateMenuItems(),
        { type: 'separator' },
        { label: t('Settings…'), accelerator: 'Command+,', click: () => openOnboarding('page=settings') },
        { type: 'separator' },
        { role: 'services', label: t('Services') },
        { type: 'separator' },
        { role: 'hide', label: t('Hide Grip') },
        { role: 'hideOthers', label: t('Hide Others') },
        { role: 'unhide', label: t('Show All') },
        { type: 'separator' },
        { role: 'quit', label: t('Quit Grip') },
      ],
    },
    {
      label: t('File'),
      submenu: [
        { label: t('New Recording'), accelerator: workingShortcut() || undefined, registerAccelerator: false, click: () => showPicker() },
        { label: t('Open Project…'), accelerator: 'Command+O', click: openProjectDialog },
        { role: 'recentDocuments', label: t('Open Recent'), submenu: [{ role: 'clearRecentDocuments', label: t('Clear Menu') }] },
        { type: 'separator' },
        { label: t('Import Video…'), accelerator: 'Command+I', click: importDialog },
        { type: 'separator' },
        {
          label: t('Show in Finder', 'macOS menu'),
          accelerator: 'Shift+Command+R',
          click: () => {
            const path = focusedProject()
            if (path) shell.showItemInFolder(path)
          },
        },
        { type: 'separator' },
        { role: 'close', label: t('Close Window') },
      ],
    },
    {
      label: t('Edit', 'macOS menu'),
      submenu: [
        editItem('undo', t('Undo', 'macOS menu'), 'Command+Z'),
        editItem('redo', t('Redo', 'macOS menu'), 'Shift+Command+Z'),
        { type: 'separator' },
        editItem('cut', t('Cut', 'macOS menu'), 'Command+X'),
        editItem('copy', t('Copy', 'macOS menu'), 'Command+C'),
        editItem('paste', t('Paste'), 'Command+V'),
        { role: 'pasteAndMatchStyle', label: t('Paste and Match Style') },
        { role: 'delete', label: t('Delete', 'macOS menu') },
        editItem('selectAll', t('Select All'), 'Command+A'),
        { type: 'separator' },
        {
          label: t('Substitutions'),
          submenu: [
            { role: 'showSubstitutions', label: t('Show Substitutions') },
            { type: 'separator' },
            { role: 'toggleSmartQuotes', label: t('Smart Quotes') },
            { role: 'toggleSmartDashes', label: t('Smart Dashes') },
            { role: 'toggleTextReplacement', label: t('Text Replacement') },
          ],
        },
        { label: t('Speech'), submenu: [{ role: 'startSpeaking', label: t('Start Speaking') }, { role: 'stopSpeaking', label: t('Stop Speaking') }] },
      ],
    },
    { label: t('View'), submenu: [{ role: 'togglefullscreen', label: t('Enter Full Screen') }, ...(app.isPackaged ? [] : [{ type: 'separator' as const }, { role: 'reload' as const }, { role: 'toggleDevTools' as const }])] },
    { role: 'windowMenu', label: t('Window', 'macOS menu'), submenu: [{ role: 'minimize', label: t('Minimize') }, { role: 'zoom', label: t('Zoom', 'window') }, { type: 'separator' }, { role: 'front', label: t('Bring All to Front') }] },
    {
      role: 'help',
      label: t('Help'),
      submenu: [
        { label: t('Grip Guide'), click: () => void shell.openExternal(`${REPO}/blob/main/docs/guide.md`) },
        { label: t('Star Grip on GitHub'), click: () => void shell.openExternal(REPO) },
      ],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

// Built again when the language changes, and when the record shortcut, which New Recording shows while it works,
// does or another app takes it.
settingsListeners.push((s, prev) => void ((s.language !== prev.language || workingShortcut(s) !== workingShortcut(prev)) && setAppMenu()))
