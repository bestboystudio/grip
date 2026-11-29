// Menu bar icon. A click starts a capture (the area picker: record it or copy a screenshot); during a
// take it does what the recording controls would (Finish, Cancel before it records), or brings them back
// when they are hidden. Right-click (or ⌃-click) opens the recent panel (recent.ts): every recent capture
// and project, New Recording, Open Project…, and More, the menu with the rest: running exports (Cancel
// included), open, import, settings, account, updates, the GitHub star, quit. During a take it opens the
// menu instead: finish, pause, draw, delete, and Show Recording Controls when they are hidden, then the
// rest. Dropped .grip bundles open; dropped videos import as new projects. While exports run the icon is
// a progress ring. A blue dot marks an update waiting for a restart, and an outlined one a check or
// download under way. The update card and the recent panel hang under the icon (underIcon); a click on
// the icon closes either, as it closes a menu.
import { app, Menu, nativeImage, screen, shell, Tray, type MenuItemConstructorOptions, type Rectangle } from 'electron'
import { join } from 'node:path'
import { native } from '../native.ts'
import { exportListeners, exportMenuItems, exportStatus } from '../export.ts'
import { ring } from './png.ts'
import { accountMenuItems } from '../account.ts'
import { closeCard, readyVersion, updateActivity, updateListeners, updateMenuItems } from './update.ts'
import { workingShortcut } from './settings.ts'
import { REPO } from './menu.ts'
import { closeRecent, showRecent } from './recent.ts'
import { cancelRecording, command, controlsHidden, importDialog, openFilesOrAlert, openOnboarding, openProjectDialog, phaseOf, record, SHORTCUTS, showPicker, statusListeners, taking, toggleDrawing } from './recorder.ts'

let tray: Tray | null = null // module scope: a collected Tray disappears from the menu bar

/** A window `width` × `height` under the menu bar icon, centered on it, where the click that asked for
 *  it was; top right without one (hidden runs). Read as the window shows: a new icon sits at 0, 0 until
 *  the menu bar places it, and the card that asks to move Grip comes up at launch. */
export function underIcon(width: number, height: number): Rectangle {
  const b = tray?.getBounds()
  const icon = b && (b.x || b.y) ? b : undefined
  const work = (icon ? screen.getDisplayMatching(icon) : screen.getPrimaryDisplay()).workArea
  const center = icon ? icon.x + icon.width / 2 : work.x + work.width
  return { x: Math.round(Math.max(work.x + 8, Math.min(center - width / 2, work.x + work.width - 8 - width))), y: work.y + 6, width, height }
}

/** The export ring at `pct` percent, drawn for both display scales. */
function ringIcon(pct: number) {
  const img = nativeImage.createEmpty()
  for (const scale of [1, 2]) img.addRepresentation({ scaleFactor: scale, width: 18 * scale, height: 18 * scale, buffer: ring(18 * scale, pct / 100) })
  img.setTemplateImage(true)
  return img
}

function icon(name: string) {
  const img = nativeImage.createFromPath(join(import.meta.dirname, 'assets', name))
  img.setTemplateImage(name.endsWith('Template.png')) // macOS tints those to match the menu bar
  return img
}

/** What the menu offers besides a take's controls. */
const rest = (): MenuItemConstructorOptions[] => [
  { label: 'Open Project…', click: openProjectDialog },
  { label: 'Import Video…', click: importDialog },
  { type: 'separator' },
  { label: 'Settings…', click: () => openOnboarding('page=settings') },
  ...accountMenuItems(),
  ...updateMenuItems(),
  { label: 'Star Grip on GitHub', click: () => void shell.openExternal(REPO) },
  { type: 'separator' },
  { label: 'Quit Grip', accelerator: 'Command+Q', registerAccelerator: false, click: () => app.quit() },
]

/** The recent panel's More: running exports, then the rest. */
export const moreMenu = (): MenuItemConstructorOptions[] => [...exportMenuItems(), ...rest()]

/** The menu during a take: what the take can do now, as its controls offer it (O6): Cancel before it
 *  records, nothing while it saves. */
function takeMenu(): MenuItemConstructorOptions[] {
  const p = phaseOf()
  const key = workingShortcut() || undefined // none while another app holds its keys
  const take: MenuItemConstructorOptions[] =
    p.kind === 'recording'
      ? [
          { label: 'Finish Recording', accelerator: key, registerAccelerator: false, click: () => command('stop') },
          { label: p.paused ? 'Resume Recording' : 'Pause Recording', accelerator: SHORTCUTS.pause, registerAccelerator: false, click: () => command('toggle-pause') },
          { label: 'Draw on Screen', accelerator: SHORTCUTS.draw, registerAccelerator: false, enabled: !p.paused, click: () => toggleDrawing() },
          { label: 'Delete Recording…', accelerator: SHORTCUTS.cancel, registerAccelerator: false, click: cancelRecording },
        ]
      : p.kind === 'launching' || p.kind === 'starting'
        ? [{ label: 'Cancel Recording', accelerator: SHORTCUTS.cancel, registerAccelerator: false, click: () => command('cancel') }]
        : [{ label: 'Saving Recording…', enabled: false }]
  return [
    ...exportMenuItems(),
    ...take,
    ...(controlsHidden() ? [{ label: 'Show Recording Controls', click: () => showPicker(null) }] : []), // D21
    { type: 'separator' },
    ...rest(),
  ]
}

export function createTray() {
  tray = new Tray(icon('trayTemplate.png'))
  tray.setToolTip('Record or take a screenshot')
  // Right-click (or ⌃-click): the recent panel, or a second one closes it; during a take, the menu.
  const menu = () => (taking() ? tray?.popUpContextMenu(Menu.buildFromTemplate(takeMenu())) : closeRecent() || showRecent())
  // One click to capture: the picker, or during a take what its controls would do (Finish, Cancel before it
  // records, nothing while it saves), or the controls when they are hidden, with no menu to land in the
  // recording. It closes the update card or the recent panel instead, as a click closes a menu.
  tray.on('click', (e) => (closeCard() || closeRecent() ? undefined : e.ctrlKey ? menu() : record()))
  tray.on('right-click', () => (closeCard(), menu()))
  tray.on('drop-files', (_e, files) => openFilesOrAlert(files))
  let shown = 'trayTemplate.png'
  let tipShown = ''
  let done: ReturnType<typeof setTimeout> | undefined // a moment of full ring once the last export is done
  const paint = () => {
    const idle = !taking()
    const k = phaseOf().kind
    const action = controlsHidden() ? 'Show recording controls' : k === 'recording' ? 'Finish recording' : k === 'launching' || k === 'starting' ? 'Cancel recording' : 'Saving recording…'
    const update = readyVersion()
    const activity = updateActivity()
    const busy = exportStatus()
    const exporting = busy ?? (done ? { name: '', progress: 1, waiting: 0 } : null)
    const pct = exporting && Math.floor(exporting.progress * 100)
    // A recording outranks an export, which outranks a waiting update, which outranks a check. The
    // blue dot rules out a template image: the update icon matches the menu bar's appearance itself.
    const name = !idle ? 'trayRecordingTemplate.png' : exporting ? `ring ${pct}` : update ? (native.menuBarDark() ? 'trayUpdateDark.png' : 'trayUpdateLight.png') : activity ? 'trayCheckingTemplate.png' : 'trayTemplate.png'
    if (name !== shown) tray?.setImage((shown = name).startsWith('ring') ? ringIcon(pct!) : icon(name))
    const tip = !idle ? action : exporting && !busy ? 'Export finished' : exporting ? `Exporting “${exporting.name}” · ${pct}%${exporting.waiting ? `, ${exporting.waiting} more waiting` : ''}` : 'Record or take a screenshot'
    const note = !idle ? '' : update ? `Grip ${update} is ready to install` : activity
    const full = note ? `${tip}\n${note}` : tip
    if (full !== tipShown) tray?.setToolTip((tipShown = full)) // progress repaints often; set only changes
  }
  statusListeners.push(paint)
  updateListeners.push(paint)
  exportListeners.push((j) => {
    if (j.state === 'done' && !exportStatus()) {
      clearTimeout(done)
      done = setTimeout(() => ((done = undefined), paint()), 1200)
    }
    paint()
  })
  // ponytail: polls while an update waits, since the menu bar turns light or dark with the wallpaper
  // too and says nothing; observe its window's effectiveAppearance natively if the lag ever shows.
  setInterval(() => readyVersion() && paint(), 3000)
}
