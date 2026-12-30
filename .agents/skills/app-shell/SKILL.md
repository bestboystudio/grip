---
name: app-shell
description: The native macOS app shell. Use when changing the launch, menu bar, dock icon, window positions, global shortcuts, URL scheme, quit prompts, updates, crash reporting, or onboarding.
---

# App shell

The native macOS app around everything else.

- Menu bar app; the dock icon shows whenever a window is open, recording or not.
  Hiding it for a recording left the editor on screen with no icon to switch back to it, which reads as Grip gone.
  The icon follows the activation policy (`updateDock`), never Electron's `app.dock.show()`: with Grip active, that brings the Dock forward first, and Finder stayed highlighted in it after every recording that ended in the editor.
  The policy turns regular before a normal window shows: once the window has activated Grip, macOS keeps the other app's menu bar.
  Over another app's fullscreen window, a menu of ours opens with the icon gone (`menuAt`, called before every popup).
  macOS shows the menus of an app with a Dock icon on that app's own Spaces only, and the toolbar brings the icon: its menus opened out of sight and took every click until one closed them.
  On macOS 27, no collection behavior set on the menu's window changes that.
  The icon comes back once the user leaves that Space, Grip comes forward, or a normal window or a dialog shows, never as the menu closes: turned regular over the fullscreen window, macOS takes the user to Grip's own Space.
  Floating panels skip Electron's dock change in `setVisibleOnAllWorkspaces` (`skipTransformProcessType`) and keep `canHide` off themselves, so hiding other apps never takes the recording controls.
  A floating panel that holds the keyboard keeps every window of ours on another Space from taking it while it does (`guardKey`).
  When the key window goes, AppKit hands the key to the next window of the active app, and the window server switches to the Space of its key window: Grip active in its editor, the user swiped to another desktop and took a screenshot, and the picker closing pulled them back to the editor, a fullscreen one filling the screen.
  A window on the current Space gets the key back as before, and one the user asks for (`reveal` with focus) takes it wherever it is.
  It opens at login unless the user turns that off (onboarding's last page proposes it, Settings has the switch): waiting in the menu bar, Grip opens within a frame or two, while a cold launch takes ~350 ms.
  Onboarding's switch explains itself, since a quarter of new users turned it off there: hovered or focused, it shows a signed promise (the shortcut after a restart, no window, no Dock icon, its idle CPU), and turned off the first time, what that costs, with Keep it on.
  Every press goes through at once: testers called a switch that dodged the pointer or shrugged off presses a trick, and it angered them.
  A launch at login stays in the menu bar; macOS marks it with the launched-as-login-item Apple Event (`wasOpenedAtLogin`).
  Dev and hidden runs never add a login item: the bare dev Electron would open at login instead.
- One click on the menu bar icon (or the user's record shortcut) opens the area picker at once (the freeze lands under it, see capture), and while recording finishes; the menu is on right-click.
  It opens in the mode picked last, and in area before the first pick: an area's card offers Screenshot and Record both, so nobody chooses one before they see the other.
  Esc closes the whole picker, toolbar included; what Esc means in each phase of a take is in the capture skill's phase table.
  Opening Grip (a launch, the Dock icon, opening it again from Finder or Spotlight) shows the toolbar alone, with nothing frozen.
  A frozen screen nobody asked for reads as a hung Mac to a new user.
  While another app watches the screen (a call that shares it, a recorder), Grip opens as it always does, and the toolbar's Present says so: it takes the brand tint and reads "Your screen is shared" under its name.
  The bar is wider by those words then (`SHARED`), and it keeps its middle where the user left it (`spotOn`).
  `TOOLBAR` and `SHARED` fit English.
  In a language with longer words, the page measures the bar at its natural width, the longest source's name included, and the shell widens the window to it (`shell:words`).
  Grip asks each second while the picker is open, so a share that starts or ends under the toolbar shows at once; a share read only as the picker opened left the toolbar wrong until the next open.
  Grip that opened to present by itself took the screen from a user who forgot the share and came to record.
  The toolbar names one source: a button with the mode picked last, whose menu holds Display, Window, Area, and Device, and the camera, the microphone, and system audio are an icon each, named in their menus and tooltips.
  Four source buttons and three named inputs side by side made a bar 970 pt long, too much to read at a glance; it is 518 pt.
  The toolbar's and the recording controls' tooltips are the shared one (`src/ui/tooltip.ts`), drawn by a click-through tip window over the panel's work area (`electron/shell/tip.ts`): each panel is its bar's size, with no room for a bubble.
  Native `title` tooltips showed late or never on those panels, and the icons went unnamed.
  A countdown on it keeps Cancel on the bar: the zoom hint shows its keycap without its words, and an app's name longer than the room left ends in an ellipsis.
  The presentation's Capture goes to the toolbar, and the toolbar's Present goes back: the capture skill has the mode.
  The end of onboarding opens the picker like the shortcut does: Continue asked for it, and a new user facing the toolbar alone does not know what comes next.
  A recording or screenshot ends in a small result card (copy as a video under 20 MB, GIF, link, edit), not in the editor.
  The card leaves by itself 4 s after it shows or its copy is done, held while the pointer rests on it, an export runs, or a failure shows.
  A recording's card that stayed until closed sat over the user's work after every take.
  Its copy, GIF, and link use the project's style, which starts plain (see compositor).
  Recent (menu bar menu and the toolbar's gear) is one submenu of the last hundred cards, across restarts, and the recent projects, newest first under Finder's date headers for Recents (projects by their last open), each row with its thumbnail (`captures.ts` recentRows).
  A capture's row reopens its card, a project's its editor, so a closed editor is one click back, and the editor's title bar says its edits are saved.
  A capture that became a project shows once, as the project.
  Captured screenshots stay in Grip's own folder, since `$TMPDIR` gets purged.
  Five captures and ten projects were too few: the morning's takes fell off by the afternoon.
  A list taller than the screen scrolls as any menu does, and AppKit draws only the rows on screen.
  A panel in place of the menu was tried and dropped: the menu bar icon's right-click must stay a menu.
  Thumbnails come from Quick Look off the main thread, made once per version and warmed at launch; decoding 5K screenshots on the main thread would hold the menu up.
- A launch shows the toolbar whole in its first frame: it shows once it has drawn itself with its settings and devices (shell:painted).
  A panel that fills in after it appears reads as a blink.
  The main thread stays free until then: device discovery runs on a worker (AVFoundation's first takes ~60 ms), and modules only some features use (the updater, mediabunny) load on first use, since every static import in `electron/` costs every launch.
  Chromium loads the toolbar's page only once the launch turn ends, so launch work the toolbar does not need (the menu bar icon, the first update check) waits until it has painted (`afterToolbar`).
  A window is on screen once `reveal` shows it: AppKit hands window changes to the window server only when the main thread's turn ends, so `reveal` commits them at once (`commitWindows`); the toolbar's turn went on to make the overlays, and it showed 50 ms late.
  Shown again, the toolbar waits for a frame drawn with that pick's state (`whenDrawn`), never showing the last one's.
  A floating panel is on every Space there was when it was made: on a desktop made since, the toolbar showed on the others, and the shortcut seemed to do nothing until a restart.
  Showing it again never puts it there, nor did pulling it over as a window that moves to the active Space: a user's toolbar showed off their Space at every pick for a day.
  A fresh window is on every Space there is, as the overlays, made again after each pick, always were.
  So `reveal` asks, once the panel is shown, whether it is on this Space (`onActiveSpace`), and says when it is not; the long-lived panels, the toolbar and the tooltip window, then give way to fresh ones (`freshToolbar`).
  Asked while hidden, a window answers for the Spaces it would join, which is what the window server gets wrong; shown, it answers for where it is.
  `node scripts/smoke.ts moved` has the first toolbar and tooltip window read as off the Space in a hidden run (`STUDIO_FAKE_OFF_SPACE`).
- Windows remember positions per display and return on-screen after a display disconnects.
  Fixed-size windows keep their size: the first screen capture in a process re-sets every window's style mask, which turns a frameless one resizable and a title bar taller (`keepFixed` puts it back).
  The toolbar drags by the handle at its left end, and each display keeps where it was left there, by display id: two monitors of one model share a name.
  While it shows, it follows the pointer across displays (`follow`, polled ten times a second): on the display the pointer is on, at the spot that display keeps.
  A toolbar that stayed where the picker opened left the user hunting for it on a second screen.
  It stays put while it counts down, while its own drag moves it (`dragBy` sets its origin each frame, so a move of ours fights it), and while one of its menus is open, which would stay behind.
  Chromium shows a page's cursor only in the key window, so the toolbar borrows the keyboard from the picker's overlay while the pointer is on it (`shell:hover`).
  Without that, every button showed the arrow while picking.
  The handle is no drag region (`-webkit-app-region`): AppKit takes the pointer there, so the page's open hand never showed.
  A press on it drags the window from the addon (`dragBy`), which reads the mouse itself until the button comes up, with the closed hand throughout.
  AppKit's own window drag (`performWindowDragWithEvent`) put the arrow back as it started.
  A click on the toolbar leaves the focus where it was, as on any Mac button: with the keys borrowed, a stray ⇧ ringed the button clicked last, and ↩ pressed it.
  The recording controls open centered where the toolbar was, on its display, even when another display records: the user's eyes are there.
  They show once drawn (`ready-to-show`, or after 1.5 s), and a page that fails to load is made again once: a widget that never showed left a recording with no Stop.
  Hide Recording Controls hides them for the take; the record shortcut, a menu bar click, the Dock icon, or opening Grip again brings them back, and the menu bar menu says Show Recording Controls meanwhile.
  A menu bar click does what the controls would: Finish while recording, Cancel before it records, nothing while it saves, never a second stop.
  The lock screen hides every floating window of ours and the recording goes on; unlocked, what was shown comes back.
  Controls that opened on the recorded display, or where they were last dragged, made the user hunt for Stop on a second screen.
  The camera bubble and result card show on the display the recording was started on, never where the mouse went since.
- Global shortcuts, a URL scheme for automation (Raycast), and drag-and-drop of project files onto the app or menu bar icon.
  Many users want Grip on macOS's own screenshot keys (⇧⌘5), and macOS takes those before any app sees them.
  The record shortcut has no default: people reach for different keys.
  Onboarding ends waiting for the user's own, with Continue once they press them and Skip leaving none; Settings sets, changes, or removes it (⌫).
  Onboarding goes past permissions only with Screen Recording on, since Grip can do nothing without it; the shortcut is the user's to skip.
  Any key with ⌘ or ⌃ makes one, and so does an F key: ⌘4 is what people try first.
  One modifier takes those keys from every other app, so the field saves it and says what it costs; keys that type text (⌥A, ⇧A, a bare key) are refused.
  The field shows each key as it goes down, refused ones too: a field that stays empty while keys are held reads as broken.
  A switch in Settings hands ⇧⌘5 to Grip (off leaves none); while the user types a shortcut, macOS's shortcuts reach the field, and the macOS one on the keys picked stays off while Grip runs: back on when the user picks other keys or quits Grip.
  macOS lets its shortcuts through only to the active app with Accessibility on, and Chromium still drops every key macOS reserves before the page sees it, so the field takes its keys from AppKit.
  macOS calls that permission's row Accessibility up to 26, Device Control and Data Access on 27.0 to 27.2, and System & App Protection Override from 27.3, where Accessibility is another row: every text takes the name from `accessibilityRow()` in `src/shared/permission.ts`.
  Only real key presses prove this works: a page-level key event skips both layers.
  The field's key capture ends when its window blurs, closes, or crashes, and main refuses it for any page but Settings or onboarding in front: a capture that outlived its field ate every shortcut on the Mac.
  `recordShortcut` keeps the user's choice and `recordShortcutTaken` marks keys another app held at launch; every label (tray, app menu, widget, Settings) shows `workingShortcut()`, and Settings says which app took them.
- `settings.json` is checked per key and has a `version`; pages set only their own keys, and the record shortcut, `onboarded`, and `updateLater` go through main.
  A write goes to a temp file and is renamed over the old one, which stays as `settings.last.json`; a torn file reads that copy.
  A torn file once read as no file, reset `onboarded`, and sent a long-time user back through onboarding.
  The login item reads as on only when its status is `enabled`: `requires-approval` is off until the user allows it.
- An editor closes only once it saved; edited again after it answered, it sends `editor:edited` and saves again before the quit goes on.
  A hidden run's quit discards edits that cannot be saved and logs it (the bundle keeps its last save and `.bak`); outside a quit it keeps the window.
- Quitting asks only about work it would cut short, and Cancel on any prompt really cancels: nothing changed, nothing aborted.
  Every unit of that work registers in one place (`electron/work.ts`): a recording, its start, and its save, an export, a share upload, a voice pass or camera analysis, a voiceover take, a transcription, an agent's demo, and a playing preview.
  Nothing else gates a quit: each domain had its own `before-quit` check, so the prompt named one kind of work while another was cut short, and side effects ran before the user answered.
  The prompt names every kind running (`quitPrompt`); a save alone has the one button Quit After Saving, since nothing reads as keep.
  After Restart to Update in a menu, or Restart to update in a window, its buttons say Restart, never Quit (`quitPrompt(list, 'Restart')`).
  A playing preview is quiet: the prompt never names it, but the away restart waits for it.
  The quit is confirmed only after the prompt and after every editor saved; then each work ends its own way (`abort`): a start that recorded nothing yet is cancelled, a recording stops and saves, an export removes its partial file, an upload pauses for the next launch.
  Work that begins after that is ended at once, so a voice pass a recording's save starts never holds the quit up.
  `will-quit` waits for all of it under one timeout (30 s, `STUDIO_QUIT_WAIT`), then runs each domain's last step (`quitSettled`); there is no other `before-quit` or `will-quit` handler.
  Electron calls every `will-quit` listener even after one called `preventDefault`, so a domain's own handler ran before the save it waited for.
  Electron drops an `app.quit()` made while it still emits `before-quit` or `will-quit` once a listener prevented that quit, so each quit again waits one turn (`quitSoon`): Grip never exited after a ⌘Q with nothing in flight.
  The recorder updates the registry before any window call in a transition, and a window ref clears on `closed`: a stale toolbar threw during the quit, the save never ended, and the quit waited its full 30 s.
  `will-quit` comes only once every window closed, so no window is made after a quit is decided (`quitIsConfirmed`).
  The tip window, made for the hides the recording controls send as the take ends, kept Grip running for ever.
  A quit cut short by the timeout posts a notification, and a recording cut short is made whole at the next launch.
  `node scripts/smoke.ts [quit|hang|controls|fail|menu|moved]` proves the quit and the hard take states in hidden fake runs: every kind named, Cancel aborting nothing, a confirmed quit out in about a second with the recording saved whole.
  `node scripts/smoke.ts spaces` runs on screen, since a hidden window never shows and `reveal` never asks where it is: the picker opened twice, the second time as the shortcut opens it, moves no panel onto the user's Space.
  `node scripts/smoke.ts fullscreen` runs on screen too: only a real fullscreen app shows whether the toolbar's menu opens over it.
  The away restart and the agent tools read the same registry (`busy`).
- Every modal message box goes through `prompt()` (`electron/windows.ts`): it brings Grip forward with its dock icon and lowers our floating windows below the alert while it is open.
  An accessory app's alert stays behind the frontmost app, and the picker's shade or a recording's backdrop covered it: a quit or cancel prompt the user never saw left Grip hung.
  The safe answer is the default; hidden runs log the question and answer it unattended, or with the next label in `STUDIO_PROMPT_ANSWERS` (comma-separated).
  A hidden run draws no menu either, since AppKit puts every menu on a screen and its tracking takes the next click: the next label picks an item, and with none the menu stays open, as one nobody touches, until its window closes.
- Each transition and each quit decision writes one stamped line to `main.log` (`log()`, `electron/log.ts`), prefixed by its domain: a report of a stuck state starts there.
  Few users ever send that log, so the anomalies that left one stuck also count to Logdash, with no names or content: `grip_panel_off_space` (the panel's kind and age), `grip_update_held` (what held a waiting update back while its user was away, once per reason per run), and `grip_launched`'s `last_run` (`quit`, `cut` with no quit, `none`) and `crash_dumps` since the last launch.
  A toolbar off the user's Space and updates held for days each reached us through one user's log by chance.
  No health count makes a day of use (`grip_day`) or a return (`grip_returned_week_1`, `grip_returned_month_1`), and neither does a restart into an update or an editor it reopens: an update installed overnight once read as a day of use for everyone who got it.
- Universal binary, in-app auto-update, crash reports with diagnostics, and plain-language messages for system error codes (disk full, permission denied).
  A restart into an update, asked for or not, comes back to the menu bar and to the editors that were open, each where it was: updating is no reason to open the picker.
  An open editor never holds an update back, since it saves and comes back; only work a restart cuts short does (a recording, an export, a transcription, a playing preview).
  An editor left open for days held back every update until its next quit, and a preview can play for long with no input, which reads as the user being away.
  Check for Updates… answers in a card under the menu bar icon, never in a system dialog: checking, the download with what's new, ready, up to date, or what failed with Try again.
  The question of moving Grip to Applications asks there too.
  A system dialog for each step read as cheap: one click on Check for Updates… took up to three modals to get through.
  A waiting update also shows on the recording toolbar, with Later and Restart to update.
  Later holds that version back for a day (`settings.updateLater`), on the card too; a newer version shows at once.
  The away restart needs 15 min with no input, locked or not, and never comes in the 15 min after a wake: the lock screen alone quit Grip under a user who had stepped away for a minute.
  It asks nobody, since under the lock screen nobody answers: an editor whose save fails keeps its edits and cancels it, and no new try comes until the user was back.
  It may close editors, the update card, the toolbar, the camera bubble, speaker notes, and the tooltip window; any other window, or overlays and recording controls on screen, hold it back.
  The tooltip window stays, hidden, once a panel shows a tooltip: left out of that list, it held every update back until a quit, and people ran a version behind for days.
  The restart marker names the version it left (`from`): an install failed only if Grip comes back as that version, since Squirrel can install a newer release than the one named.
  electron-updater's `update-downloaded` fires when the zip goes to Squirrel, not when Squirrel staged it; a download that stalls 5 min fails, and checks go on.
  Checks run on one 60 s tick against wall-clock due times; after feed errors the wait doubles, a day at most, offline failures do not count, and no check runs in the first minute after a wake (`ERR_NETWORK_IO_SUSPENDED`).
  A 404 from the feed means the feed is gone (the repository moved or went private) and says so.
  `moveToApplicationsFolder`'s system dialog blurs the update card, which must not close it.

Done when a new user goes from install, through permissions, to a first exported video without reading docs.
