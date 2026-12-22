---
name: capture
description: Screen, window, area, and iPhone/iPad recording. Use when changing the recorder: ScreenCaptureKit or CoreMediaIO setup, display handling, the recording session lifecycle, disk space checks, permissions, or keeping app UI out of the capture.
---

# Capture

Screen, window, area, and device recording.

- ScreenCaptureKit (macOS 12.3+) is the engine, and system audio needs macOS 13+.
  Show only the options the running OS supports.
- Capture at native pixel size and refresh rate across retina and non-retina, mixed-DPI multi-display setups, ultrawide, DisplayLink, fullscreen apps, and Spaces.
- Plan the downscale for sources above the encoder's maximum dimensions (ultrawide, 5K+) at capture setup.
- Screen pixels are sRGB, and the screen track says so.
  ScreenCaptureKit labels its frames with BT.709's curve: written as labeled, or converted from that label, the file plays washed out in QuickTime (gray 128 shows as 139).
- Our own UI stays out of the capture: recording widget, speaker notes and prompter, camera preview, area picker.
  System notifications and, optionally, desktop icons stay out too.
  A release also keeps that UI out of other apps' captures and screen shares (content protection).
  A dev run does not, so a released Grip records the dev run's picker for demos: a Grip leaves out only its own app.
- The picker opens at once (shortcut or menu bar click) and freezes every display under it; the freeze ends when a countdown starts.
  Its overlays and toolbar show first, click-through and never key, so menus and hover states stay for the capture, and they take the mouse once the frozen frame is in.
  ScreenCaptureKit takes about 100 ms to shoot a display: waiting for that before showing anything made every open take 200 ms, and 450 ms the first time after launch.
  The capture leaves out only what of ours is on screen when it lists the content, so the overlays show before it starts.
  The overlays load ahead, one per display at its bounds, and a pick uses them only while they still are (`onePer`): a display change while the picker is closed rebuilds them, and any other set goes at the pick.
  Overlays macOS had moved showed the still they got offset under the live screen, each with its own hint: frozen screens stacked on one display.
- Area picking opens with nothing selected: windows move between recordings, and a restored area followed by a quick ↩ records the wrong place.
  The last area shows outlined and tagged: a click picks it again, a drag inside it draws a new one, and its aspect lock carries over.
- Screenshots come from the same area picker and are cut from that frozen frame: ⌘C copies the area, a drawing tool annotates it first, and a drawn rectangle, text, or pixelated box drags to another place.
  A pen stroke never moves: strokes cross, and a press on one that dragged it away took the next stroke from the user.
  An arrow is one smooth curve through its points, and only they move it: a press on its line selects it, so a grab that misses a handle never shifts it off what it points at.
  Its handles are its points and a faint dot in the middle of each stretch; a drag on a dot adds a point there, so each half bends again.
  The dots show only while the pointer is on the arrow: shown on every selected arrow, they crowded it.
  Each stretch is a cubic Bezier whose handles run along the line between the points either side, a sixth of it times 1.25, and at the tail and tip they sit on the point, so the line eases out and in.
  An arrow is one filled outline: a shaft that widens from a round tail at three tenths of its width to its full width at the head, and a head three widths long, nearly as wide, with rounded corners.
  Its barbs sweep back past where the shaft meets the head, by an eighth of the head's length on an 80 pt arrow: a flat back looked blunt, and a fifth too swept.
  It points from where a circle of its length round the tip crosses the line.
  At 80 pt its shaft is 8 pt wide and its head 24 pt long, and an arrow shorter than that shrinks whole.
  Each doubling of its length up to 640 pt adds 6 pt to the head's length, 1 pt to the shaft, and a fortieth of the head's length to the sweep, which ends at a fifth.
  One head on every arrow looked odd, a shaft that grew as fast as the head looked fat, and a bigger head wants its barbs more swept.
  A one-width line with an open V head looked weak on a full screenshot; one outline casts one shadow, so none falls from the head on the shaft.
  The add dots sit halfway along each stretch by length.
  A point dragged back near the straight line between its neighbors drops, and that stretch goes straight.
  Copy is the one way out; the result card saves to the Desktop, since nobody used the picker's own Save.
  A drawn screenshot keeps the image as taken and its shapes beside the copy (`Capture.marks`), so Edit opens them as the still's own shapes, still movable.
  Picking a display or a window, ⌘C copies it without drawing; a window comes alone, as macOS takes it: nothing in front of it, clear corners, no shadow.
  The overlay under the pointer holds the keyboard, so ↩ and ⌘C reach the display the user is looking at.
  They leave out our UI and the cursor like recordings do, and carry their pixel density (144 dpi on Retina) so they paste at on-screen size.
- An area held or pushed against a display's edge steps the screen back, so a window at the edge can get a margin.
  Past the edge shows the desktop picture alone, mirrored, with shadows that cross the edge fading out.
  A window the edge cuts stays cut: a shadow only darkens the wallpaper, keeping its hue, so a window's pixels never smear past the edge.
  A screenshot takes it; a recording stays on the screen, since the editor adds room around it.
- Z, held, picks up the editor's glass lens (`src/engine/gpu/glass.wgsl`) under the pointer, while an area resizes or before one, leaning a little toward the area's middle, with the pointer still on the pixel it magnifies.
  A lens that comes by itself as a resize slows down covers the area the user frames, so they cannot see the whole of what they take.
  A resize that slows down shows "Hold Z to look closer" beside the pointer instead, until the user first holds Z.
  A loupe beside the pointer that flips sides as the pointer crosses the area's middle jumps around while the user aims.
  Z is read by letter like the tool keys; ⌘Z stays undo, and during a countdown Z turns auto zoom on or off.
- Sizing an area shows a crosshair everywhere, and moving it shows the move cursor, set on every element while the drag lasts.
  The body holds the pointer during a drag, and Chromium then shows the body's arrow, not the cursor of the handle under it.
- While an area drags, the sides it moves measure in to the first content (`src/windows/area/measure.ts`): a blue line with its length in pixels, as near the pointer as that content allows.
  Content is a step between two pixels, never a soft shadow or a gradient.
  A resized side measures only the stretch of it the lens shows, lens up or not, and with the lens up the line and its length show only inside it.
  The user looks into the glass: a line to content further along the side lands outside it and reads as a stray.
  Only the dragged sides measure, and nothing snaps on its own: lines on all four sides are noise, and a magnet fights the user's hand.
  Shift, held on a corner, moves it to where its two lines are as long as each other, the pointer setting how long: even padding around what the user frames.
  An edge alone has nothing to match, and neither has a corner with only one line in the lens.
- The camera preview is for the person recording, never a layout: it starts under the camera, at the top center of the display, so looking at yourself is looking into the lens.
  It drags anywhere, settles back under the camera when dropped near it, and fades while the pointer is over it.
  Each display keeps where it was dropped; where the video puts the camera is an edit.
- The recording flow is one explicit state, `electron/shell/phase.ts`: a pure reducer where every event is legal in every phase, a change or a logged no-op.
  `recorder.ts` only applies it (`apply`): the toolbar, overlays, recording controls, Esc, the take's shortcuts, click-through, the camera bubble and notes all derive from the phase, and each transition logs one line.
  Free booleans for picking, counting, holding, and drawing drifted apart and left the toolbar, the overlays, and Esc each believing a different phase.

  | Phase | On screen | Esc |
  | --- | --- | --- |
  | idle | nothing of the flow | not ours |
  | toolbar | the toolbar alone, nothing frozen | not ours |
  | picking | frozen overlays and the toolbar; the toolbar hides while a frame drag moves | ends a drag first, else closes the picker |
  | presenting | one display's overlay and its bar, over the frozen screen, a board, or the live screen | closes it; the app's while the live screen has the mouse |
  | counting | the countdown on the picked display | back to the picker |
  | launching | the controls with a ring and Cancel only (start asked, the engine not starting yet) | cancels the take |
  | starting | the same; over 10 s it says it takes long, at 20 s it fails plainly | cancels the take |
  | recording | the controls, the area's dim backdrop, bubble and notes | turns the pen off, nothing else |
  | stopping, finishing | the controls say Saving with no buttons, until project.json is written | not ours |
  | failed | the alert; the picker comes back once it closes | the alert's |

  Esc has three meanings, one per phase group: it ends what the pointer is doing (a drag, or the pen), steps back from a pick (the countdown to the picker, the picker closed), or cancels a take that has not recorded yet.
  Once recording, Esc never stops or cancels: it is a common key in the apps being recorded.
  An overlay's field (an area's size, a screenshot's text) takes Esc first and only lets go of the field (`shell:typing`).
  So does an open menu of ours (`shell:popup`), counted per window: a menu still open when the take ends and destroys the recording controls closes with them.
  Electron calls a menu back only once the user dismisses it, and never when its window went first, so Esc stayed off for the process.
  Each change of Esc writes one line (`[shell] Esc on`, `off: a menu is open`), since hidden runs register no shortcut.
- The toolbar hides while a frame drag moves, for every drag kind (a new area, a move, any handle), once the pointer moved 2 pt (4 pt for a new area, so a click still picks the last one).
  A plain press never hides it, and it comes back where it was, unfocused, when the drag ends for any reason: `pointercancel`, `lostpointercapture`, and a move with no button held end a drag like a let go.
  The overlay says so with `shell:dragging(on)`; while on, the record shortcut and ↩ are ignored, and Esc sends `shell:end-drag`, which puts back the area from before the drag.
  A toolbar that stayed up during a drag covered the edge being dragged, and a drag cut short by the system left it hidden for good.
- Presenting is the picker's overlay on one display, the one under the mouse, with a bar under the menu bar (`src/windows/area/Present.svelte`).
  Only the toolbar's Present opens it, and it opens Frozen with the pen: the user asked to draw on what is there.
  The bar picks what lies under the drawing: Frozen (the screen as it was), Blank (a board), or Live (the screen as it is), on 1, 2, and 3.
  Each keeps its own shapes and undo, drawn with the screenshot's tools; pixelating needs pixels, so only Frozen has it.
  Off, the tool keeps its place: a bar whose width followed the backdrop jumped under the pointer at each switch.
  The eraser (E) takes away each shape it passes over, whole, one undo step per press; Clear all is one step too.
  The bar drags by the handle at its left end, and each display keeps where it was left; dropped near its home, it goes home.
  Frozen from Live takes a new frame with nothing on it; from Blank it is the frame held, as drawn on.
  One backdrop dissolves into the next over 320 ms: each stays a layer of its own with its ink, and only two opacities change, which the compositor does with no repaint.
  The next one comes in over the last, which stays whole until it is in: two layers both half there let the live screen flash through.
  A backdrop mounted at each switch showed the live screen for a frame while its pixels went to the GPU, and a blur of a 5K layer costs the GPU every frame.
  An ink canvas holds no pixels until its backdrop has a shape: three the size of a 5K display are 130 MB.
  Live's shapes leave together 3 s after the last change, like the pen's in a recording: ink left on a screen that moved on points at nothing.
  Live with no tool lets the mouse and the keys through to the app under it (`through`), and Esc is that app's then.
  The pointer on the bar gives the bar the mouse, never the keys, and is not in the phase: a hover that took the keys stole them from the app being shown.
  The record shortcut closes a presentation, so there is a way out while Esc is not ours.
  Its overlay has no content protection: the drawing is for the people watching.
  `native.screenWatched()` says another app watches the screen, from the window server, since macOS has no public call for it.
  It never opens a presentation: the toolbar's Present says the screen is shared (see app-shell), and the user chooses.
  `STUDIO_FAKE_SHARED=1` says so in a hidden run, which never asks the window server.
- One recording session exists at a time.
  Start, pause, resume, finish, cancel, and restart are idempotent and race-free under key spam and errors.
  Main owns the engine (`engine` in `electron/recording.ts`): the shell calls it directly, never through the toolbar's page, which a hidden or crashed toolbar left without a way to start or stop.
  A second start while one is in flight is refused with a reason and logged, never answered with the state as if it started.
  `engine.stop()` resolves only once project.json is written: the save is part of the recording's work, and a quit waits for it.
  A cancel while starting gives up between the parts of the start (stream, writer, mic, camera, input tap): the start rejects with `Cancelled`, which is no failure, and `cancelled` comes before `idle`.
  A native start reaches Starting a moment after the JS call, so a cancel in that gap is held and sent on `starting`.
  The engine drops its bundle on any Idle that does not follow Stopping, and a failed restart cancels the old take: a stale bundle made the next take write into the last one.
  Every device start waits 10 s at most: a device that hangs fails the start naming it, one that refuses is left out with a warning.
  A chosen camera or mic unplugged since it was picked records as none, with a warning that names it; one unplugged mid-recording warns at once.
  A panic in the save or the monitor still ends as `Finished` with reason `error`, from the recovered files, never a stuck Stopping.
  A ScreenCaptureKit stop that never answers keeps its stream alive: freed under late callbacks, it crashed.
  One session clock holds the pause windows for every device, and pause and resume read it once.
  A stop that could not finish its screen track keeps the bundle while `sources/screen.mp4` is there: the next launch repairs it, where deleting it lost the take.
- The dev stand-in (`STUDIO_FAKE_RECORDING=<bundle>`, `electron/shell/fake-recording.ts`) replaces only `capture.*`, the native layer, so a fake run keeps every engine guard.
  Its knobs reproduce the hard states: `STUDIO_FAKE_FAIL`, `STUDIO_FAKE_FAIL_AFTER`, `STUDIO_FAKE_SLOW_START`, `STUDIO_FAKE_HANG=starting|stopping`, `STUDIO_FAKE_RESTART_FAIL`, `STUDIO_FAKE_WIDGET_FAIL`.
  `node scripts/smoke.ts` drives them hidden: a hung start given up at 20 s and quit at once, the controls closed and brought back by a second launch, a failed start back at the picker, and a menu open as the controls go (`menu`).
- Check free disk space before and during recording, warn early, and finish cleanly when it runs out.
- Each track is one file that grows by a movie fragment a second (`native/src/writer.rs`), crash-safe without a file per segment.
  A 3-hour recording kept as tens of thousands of segment files is slow to copy, back up, and upload.
- Window mode resizes the window to preset sizes precisely, focuses it before start, and follows it as it moves.
- System audio is everything the Mac plays, in every mode.
  ScreenCaptureKit gives a window's stream only the sound of the app that owns the window, so a call or a video in another app was missing from the recording.
  A window's recording opens a second stream for the sound (`sound` in `native/src/capture/sck.rs`): the main display's, with no frames taken from it.
  That display can go while the window stays, so the monitor opens the stream again on the display that is the main one then.
  `STUDIO_WINDOW=<CGWindowID> cargo test --lib window_recording_hears_other_apps -- --ignored` in `native/` proves it live: it brings that window to the front and records it for 5 s.
  ScreenCaptureKit counts a process's sound as its responsible app's, so a test app started from the recorder's own shell is left out as our own sound: start it with `open`.
- iPhone and iPad over USB (CoreMediaIO) and iPhone Mirroring, including device rotation and device audio.
  A device sends its panel's own pixels and nothing about its points, so its scale comes from its size (`device_scale`): 3 for most iPhones, 2 for iPads and the 2x iPhones.
  Recorded as 1, a phone's text counted at a third of its size, and auto zoom went far deeper than the text needed.
- Request screen recording, accessibility, microphone, and camera permissions just in time, each with a one-line reason, and recover from a revoked permission.

Done when every mode survives start/stop spam, a display unplugged mid-recording, and a full disk, and yields a playable file whose first frame is real content.
