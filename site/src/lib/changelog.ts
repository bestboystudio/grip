// Every Grip release a person would notice, newest first, one line per change and the reader as its subject: what
// they can do now. Plain words in short sentences, with no jargon and few numbers. Patch releases fold into their
// minor. A release with nothing for them (0.20, 0.26) stays out. Backticks mark a key.
export type Release = Readonly<{
	// The day its tag shipped.
	date: string;
	title: string;
	notes: string | readonly (readonly [name: string, fact: string])[];
}> &
	// A release with a silent clip says what it shows, for a screen reader; the clip is
	// `static/media/changelog-<version>.mp4`, its still beside it. A release with a comparison says what each side
	// shows, and where its split starts (Compare.svelte); its sides are `changelog-<version>-before.webp` and `-after.webp`,
	// 1440 by 810.
	Readonly<
		| { version: Shown; clip: string; compare?: undefined }
		| { version: Compared; compare: Readonly<{ before: string; after: string; split: number }>; clip?: undefined }
		| { version: string; clip?: undefined; compare?: undefined }
	>;

export type Shown = '0.51' | '0.46' | '0.42' | '0.33' | '0.29' | '0.22' | '0.11' | '0.3';
export type Compared = '0.60' | '0.59';

export const RELEASES: readonly Release[] = [
	{
		version: '0.60',
		date: '2026-12-13',
		title: 'Arrows sized to their length',
		compare: {
			before: 'A deployments dashboard with two long red arrows, one at the Ready status of the latest deployment and one at the Deploy button, each with the same small head.',
			after: 'The same dashboard and arrows, each with a bigger head whose corners sweep further back, on a line only a little wider.',
			split: 54, // between the two arrows: the old one at Ready on the left, the new one at Deploy on the right
		},
		notes: 'A long arrow gets a bigger head, so it still stands out across a whole screenshot. Short arrows stay as they were.',
	},
	{
		version: '0.59',
		date: '2026-12-13',
		title: 'Bolder arrows',
		compare: {
			before: 'A week calendar screenshot with two arrows drawn as thin lines with open heads: a red one at the Design review event and a blue one curving up to Launch day.',
			after: 'The same screenshot with the same two arrows, each a solid head on a line that grows wider toward it.',
			split: 66, // between the two arrows: the old red one on the left, the new blue one on the right
		},
		notes: 'Arrows have a solid head and a line that grows wider toward it. They stand out on screenshots, stills, and presentations.',
	},
	{
		version: '0.58',
		date: '2026-12-11',
		title: 'Sharper exports at the same size',
		notes: [
			['Sharper video.', 'Exports look sharper at the same file size, most of all where the picture moves fast.'],
			['Clean edges.', 'Videos of every size keep sharp edges.'],
		],
	},
	{
		version: '0.57',
		date: '2026-12-10',
		title: 'The toolbar follows you to each display',
		notes: [
			['Follows your pointer.', 'With more than one display, the toolbar moves to the display you point at.'],
			['Fixes:', 'Grip quits every time you ask it to.'],
		],
	},
	{
		version: '0.56',
		date: '2026-12-09',
		title: 'A name for every button',
		notes: 'Point at a button on the toolbar or the recording controls to see its name and its key.',
	},
	{
		version: '0.55',
		date: '2026-12-09',
		title: 'A shorter toolbar',
		notes: [
			['One source button.', 'Pick Display, Window, Area, or Device from one button. It shows your last pick.'],
			['Inputs as icons.', 'The camera, the mic, and system audio are one icon each.'],
			['Present when you choose.', 'Grip no longer starts a presentation by itself. When your screen is shared, the Present button tells you.'],
		],
	},
	{
		version: '0.54',
		date: '2026-12-09',
		title: 'Auto zoom, your way',
		notes: [
			['Off until you turn it on.', 'New recordings play as you made them. If you had auto zoom on, it stays on.'],
			['Pick a style.', 'Zoom with the camera, with a glass loupe, or with both.'],
			['Pick a strength.', 'Subtle, Balanced, or Close: how far in a zoom goes.'],
			['Calmer zooms.', 'Zooms hold longer and come back less often.'],
			['Big text stays wide.', 'When the text is easy to read already, Grip does not zoom.'],
			['Fixes:', 'The editor closes at once.'],
		],
	},
	{
		version: '0.53',
		date: '2026-12-08',
		title: 'Draw on your screen for the people watching',
		notes: [
			['Present.', 'Click Present in the toolbar, and draw on your screen for a call or a talk.'],
			['Three backdrops.', 'Draw on the screen as it was, on a blank board, or on the live screen. Press `1`, `2`, or `3`.'],
			['Live ink fades.', 'On the live screen, your drawing fades by itself. Pick the pointer to use your apps.'],
			['Eraser.', 'Press `E` and drag across a shape to take it away.'],
			['Move the bar.', 'Drag the bar by its handle. Each display keeps it where you left it.'],
			['Fixes:', 'Grip no longer quits when you open it on another desktop.'],
		],
	},
	{
		version: '0.52',
		date: '2026-12-02',
		title: 'Grip stays on your desktop',
		notes: [
			['Your desktop.', 'Closing the picker no longer takes you to the editor on another desktop.'],
			['New desktops.', 'The toolbar shows on a desktop you just made.'],
			['Music loops.', 'Background music loops with no gap.'],
			['Fixes:', 'After you change displays, each screen freezes in its own place.'],
		],
	},
	{
		version: '0.51',
		date: '2026-12-01',
		title: 'Calmer auto zooms and faster exports',
		clip: 'A new event is dragged out in a week calendar, named Design review, given a guest and a color, and saved. The view zooms in and holds still while the event is named, moves once to the guests and colors, then zooms back out to the whole week.',
		notes: [
			['Calmer zooms.', 'In new recordings, auto zooms stay still while you work.'],
			['A loupe for single clicks.', 'One click gets a loupe instead of a full zoom.'],
			['Screen edges.', 'Zooms near the edge of the screen now show the edge too.'],
			['Faster exports.', 'Grip prepares your video in the background, so export is quicker.'],
			['One Recent menu.', 'Your recent recordings and projects are in one list, by date.'],
			['New wallpaper.', 'Painting, in the Midnight set.'],
		],
	},
	{
		version: '0.50',
		date: '2026-11-29',
		title: 'Always know what Grip is doing',
		notes: [
			['Open at login.', 'During setup, the switch tells you what it does.'],
			['Clear status.', 'The controls show when Grip is starting or saving your recording.'],
			['Safer quit.', 'Before Grip quits, it shows you what is still running.'],
			['Better Esc.', 'Esc now works the way you expect.'],
			['Fixes:', 'Dialogs no longer hide behind other windows.'],
		],
	},
	{
		version: '0.49',
		date: '2026-11-29',
		title: 'Hold Z to see closer',
		notes: 'When you pick an area, hold `Z` to see it bigger. The loupe no longer shows up on its own.',
	},
	{
		version: '0.48',
		date: '2026-11-28',
		title: 'Curved arrows, and drawing in the editor',
		notes: [
			['Curved arrows.', 'Drag the dot in the middle of an arrow to bend it.'],
			['Cleaner arrows.', 'Arrows have an even line and an open head.'],
			['Draw in the editor.', 'Add arrows, boxes, and text to a screenshot in the editor.'],
			['Fixes:', 'The editor no longer starts black after an update.'],
		],
	},
	{
		version: '0.47',
		date: '2026-11-28',
		title: 'The camera follows your cursor',
		notes: [
			['Follow the cursor.', 'After a zoom, the camera follows your cursor to the next thing.'],
			['Smoother moves.', 'The camera starts and stops gently.'],
			['The right zoom.', 'New recordings zoom in just enough to read your text.'],
			['Fixes:', 'iPhone and iPad recordings no longer zoom in too far.'],
		],
	},
	{
		version: '0.46',
		date: '2026-11-28',
		title: 'Pick an area to the exact pixel',
		clip: 'An area is dragged around a window at the right edge of the screen and pushed into that edge, and the screen steps back. A glass lens comes up over the window’s corner with blue lines of 44 and 26 pixels. Shift is held, its key shows, and the lines even to 35 and 35, then stay even as the corner moves in.',
		notes: [
			['Past the edge.', 'Drag an area into the edge of the screen. The screen moves back to make room.'],
			['A closer look.', 'Slow down while you size an area, and a loupe shows it bigger.'],
			['Measure lines.', 'Blue lines show the space, in pixels, around what you pick.'],
			['Even space.', 'Hold `Shift` on a corner to make both sides the same.'],
			['Keys in your video.', 'Hold `Shift`, `Option`, or `Command` as you click, and your video shows it.'],
			['Fixes:', 'The cursor stays a crosshair while you pick an area.'],
		],
	},
	{
		version: '0.45',
		date: '2026-11-26',
		title: 'Sharp text when you zoom in',
		notes: 'Text stays sharp when you zoom in, in the preview and in the export. There is nothing to turn on.',
	},
	{
		version: '0.44',
		date: '2026-11-19',
		title: 'Sharper exports',
		notes: [
			['Sharper video.', 'The Social export uses 50% more data, so it looks sharper.'],
			['Smoother loupe.', 'The loupe lifts off the screen as it opens.'],
			['Fixes:', 'Dark parts of your video no longer turn black on some websites.'],
		],
	},
	{
		version: '0.43',
		date: '2026-11-18',
		title: 'Cut just one track',
		notes: [
			['Cut one track.', 'Select it, then press `⌘B` or `C`. The other tracks stay as they are.'],
			['Delete in one track.', '`Q` and `W` delete only in the track you selected.'],
			['Split more.', 'The split tool now also cuts zooms and voiceovers.'],
		],
	},
	{
		version: '0.42',
		date: '2026-11-17',
		title: 'Edit your screenshots',
		clip: 'A screenshot of a week calendar is open in the editor. The pointer moves over the wallpapers, and each one shows behind the screenshot until a click picks one. The corners are rounded, a shadow is added, and the pointer stops on Copy.',
		notes: [
			['Edit screenshots.', 'Click Edit on a screenshot to add a background, then copy it.'],
			['Smoother motion.', 'Zooms, the cursor, and captions all move the same smooth way.'],
			['Quicker zooms.', 'Zooms move faster and zoom out sooner.'],
			['Fixes:', 'Wide recordings are no longer cut off at 16:9.'],
		],
	},
	{
		version: '0.41',
		date: '2026-11-16',
		title: 'A new Help menu',
		notes: [
			['Help menu.', 'Open the Grip guide, or star Grip on GitHub.'],
			['Fixes:', 'Loupe shadows look smooth on dark screens.'],
		],
	},
	{
		version: '0.40',
		date: '2026-11-16',
		title: 'Updates in the menu bar',
		notes: [
			['Update card.', 'Check for Updates opens a small card in the menu bar. It shows what is new.'],
			['Updates while away.', 'Grip updates while you are away, even with the editor open.'],
			['Fixes:', 'Shadows in GIFs look smooth.'],
		],
	},
	{
		version: '0.39',
		date: '2026-11-16',
		title: 'A bigger loupe',
		notes: 'Loupes start bigger, and you can make them bigger than before.',
	},
	{
		version: '0.38',
		date: '2026-11-15',
		title: 'A clear glass loupe',
		notes: [
			['Clear glass.', 'The loupe looks like a real glass lens.'],
			['Bigger shadow.', 'The loupe floats above the screen.'],
			['No dimming.', 'The rest of the screen stays bright.'],
		],
	},
	{
		version: '0.37',
		date: '2026-11-15',
		title: 'Corners like macOS',
		notes: 'Windows and panels have the same smooth corners as macOS.',
	},
	{
		version: '0.36',
		date: '2026-11-14',
		title: 'New wallpapers, and a preview on hover',
		notes: [
			['New wallpapers.', 'Every wallpaper is redrawn.'],
			['Preview on hover.', 'Point at a wallpaper to see it. Click to use it.'],
			['Simpler shortcuts.', 'A shortcut can now be `⌘` or `⌃` and one key.'],
			['Easier setup.', 'Setup ends with Grip ready to record.'],
		],
	},
	{
		version: '0.35',
		date: '2026-11-14',
		title: 'Your own backgrounds, and demo videos from agents',
		notes: [
			['Your backgrounds.', 'Add an image once, and use it in every project.'],
			['Agent demos.', 'Your agent can record a web page and give you the video.'],
			['Agent feedback.', 'Your agent can read the comments on your link and reply.'],
			['Usage stats.', 'They use a random ID, not your account. Turn them off, and the ID is deleted.'],
		],
	},
	{
		version: '0.34',
		date: '2026-11-13',
		title: 'Fit your recording in any shape',
		notes: [
			['Cover or Fit.', 'Pick a shape in Crop. Fill it, or fit the whole recording inside it.'],
			['Border color.', 'Pick a color for the border around your recording.'],
			['Fixes:', 'The Dock icon stays while you record.'],
		],
	},
	{
		version: '0.33',
		date: '2026-11-12',
		title: 'See your clips, and drag to reorder them',
		clip: 'Each clip in the timeline shows frames of its recording. A clip is dragged to the front: it lifts, a slot opens where it lands, the other clips slide aside, and its zoom goes with it.',
		notes: [
			['Clip pictures.', 'Each clip shows what is in it, so you do not need to play it.'],
			['Drag to reorder.', 'Drag a clip to a new place. Its zooms and captions move with it. `Esc` cancels.'],
		],
	},
	{
		version: '0.32',
		date: '2026-11-12',
		title: 'A Dock fix',
		notes: 'Finder no longer stays highlighted in the Dock after a recording.',
	},
	{
		version: '0.31',
		date: '2026-11-05',
		title: 'Look into the camera while you record',
		notes: [
			['Under your camera.', 'The camera bubble starts at the top of the screen, right below your camera.'],
			['Out of your way.', 'It fades when you point at it, and you can drag it anywhere.'],
			['Only for you.', 'Moving the bubble no longer moves the camera in your video.'],
			['Timeline follows.', 'The timeline moves with the playhead. Pinch to zoom it.'],
			['Easier trims.', 'Drag a clip’s edge into the next clip, and the next clip gets shorter.'],
			['Fixes:', 'Undo puts the playhead back, and the toolbar keeps its size.'],
		],
	},
	{
		version: '0.30',
		date: '2026-11-04',
		title: 'Better edits from your agent',
		notes: [
			['Clean cuts.', 'Your agent cuts filler words and silence, never in the middle of a word.'],
			['Captions from your script.', 'Give your agent the script, and the captions match it.'],
			['Agents check their work.', 'Your agent sees each frame before it exports.'],
			['Fixes:', 'Auto zooms stay in while you drag.'],
		],
	},
	{
		version: '0.29',
		date: '2026-11-03',
		title: 'Edit with an agent, and redo a line by voice',
		clip: 'An agent in a terminal cuts the filler words from a Grip project, zooms in on a click, and turns on captions, while the open editor follows each edit.',
		notes: [
			['Agents.', 'Add Grip to your agent in Settings. It can cut, zoom, caption, export, and share.'],
			['One undo.', 'See your agent’s edit in the editor, and undo it in one step.'],
			['Voiceovers.', 'Press `V` and say the line again. It replaces the old one.'],
			['Usage stats.', 'On by default, and never what you record. Turn them off in Settings.'],
		],
	},
	{
		version: '0.28',
		date: '2026-10-28',
		title: 'The loupe looks more like glass',
		notes: [
			['Round by default.', 'The loupe stays round. Turn on stretch if you like it.'],
			['New light.', 'The loupe is lit from above, with a softer shadow.'],
			['Fixes:', 'Colors stay exact, and no longer look faded in QuickTime.'],
		],
	},
	{
		version: '0.27',
		date: '2026-10-26',
		title: 'Grip opens right away',
		notes: [
			['Ready at login.', 'Grip waits in the menu bar, so it opens the moment you press the shortcut.'],
			['Instant picker.', 'The picker shows at once.'],
			['Faster launch.', 'No more half-drawn toolbar.'],
		],
	},
	{
		version: '0.25',
		date: '2026-10-26',
		title: 'Pick your own record shortcut',
		notes: 'Choose the keys that start Grip from any app. The macOS screenshot keys work too.',
	},
	{
		version: '0.24',
		date: '2026-10-24',
		title: 'A clearer voice and smoother zooms',
		notes: [
			['Clearer voice.', 'Grip removes background noise and evens out your volume, all on your Mac.'],
			['Smoother zooms.', 'One zoom glides into the next instead of jumping.'],
		],
	},
	{
		version: '0.23',
		date: '2026-10-24',
		title: 'Quieter sharing',
		notes: 'Grip only speaks up when a share fails. It tells you why, and when to try again.',
	},
	{
		version: '0.22',
		date: '2026-10-24',
		title: 'Trim to the exact frame, and try presets',
		clip: 'Dragging a clip’s edge in the timeline opens a lens over it, and moving up into the lens trims frame by frame.',
		notes: [
			['Trim loupe.', 'Drag a clip’s edge, and a loupe shows it bigger. Move up into it to trim one frame at a time.'],
			['Presets tab.', 'Try a preset on your video before you use it. Set one as your default.'],
			['A new look.', 'Every window now matches the other Bestboy apps.'],
		],
	},
	{
		version: '0.21',
		date: '2026-10-23',
		title: 'Grid lines for your area',
		notes: 'Lines split your area in thirds while you size it.',
	},
	{
		version: '0.19',
		date: '2026-10-22',
		title: 'Blur with one key, and cut with common keys',
		notes: [
			['Blur.', 'Press `B` to hide a name or an email.'],
			['Cut keys.', '`⌘B` or `C` cuts at the playhead. `Q` and `W` delete before or after it.'],
			['Recent projects.', 'Open one from the menu bar or the toolbar.'],
		],
	},
	{
		version: '0.18',
		date: '2026-10-22',
		title: 'See the frame you trim to',
		notes: 'As you drag a clip’s edge, the preview shows that frame.',
	},
	{
		version: '0.17',
		date: '2026-10-20',
		title: 'Preview a setting before you turn it on',
		notes: [
			['Setting previews.', 'Each recording option shows a small preview of what it does.'],
			['A clean start.', 'The picker opens empty, so `↩` never records your last spot by mistake.'],
			['macOS keys.', 'Record with `⇧⌘5`. Grip gives it back when you quit.'],
		],
	},
	{
		version: '0.16',
		date: '2026-10-19',
		title: 'Quiet words are easier to hear',
		notes: [
			['Even voice.', 'Quiet words stay loud enough to hear.'],
			['True waveform.', 'The waveform shows the voice you hear.'],
		],
	},
	{
		version: '0.15',
		date: '2026-10-18',
		title: 'Share a link anyone can watch',
		notes: [
			['Share links.', 'Sign in once with Google or an email code. Your links live on bestboy.dev.'],
			['Free to watch.', 'People need no account to watch or comment.'],
		],
	},
	{
		version: '0.14',
		date: '2026-10-18',
		title: 'Faster zooms',
		notes: 'Zooms settle faster, and the inspector moves to the left.',
	},
	{
		version: '0.13',
		date: '2026-10-18',
		title: 'Export again in one click',
		notes: [
			['Repeat export.', 'Export again with your last settings in one click. Use `▾` to change them.'],
			['Progress.', 'See it on the button or in the menu bar. Grip tells you when it is done.'],
		],
	},
	{
		version: '0.12',
		date: '2026-10-18',
		title: 'Stack zooms, and pick how clicks look',
		notes: [
			['Stacked zooms.', 'Zooms that overlap stack in rows, and loupes glide from one to the next.'],
			['Click effects.', 'Pick how clicks look: a swell, a wave, a circle, or a ring.'],
		],
	},
	{
		version: '0.11',
		date: '2026-10-16',
		title: 'Zoom in on one spot, and keep the whole screen',
		clip: 'A glass loupe follows the cursor along a revenue chart, then a click on Export CSV ripples through the screen.',
		notes: [
			['Glass loupe.', 'Make one spot bigger and keep the whole screen in view.'],
			['Click ripple.', 'Each click sends a ripple across the screen.'],
			['Cleaner timeline.', 'Rows for zooms, layouts, and masks show only once you use them.'],
		],
	},
	{
		version: '0.10',
		date: '2026-10-14',
		title: 'Screenshot a display or a window',
		notes: 'Pick a display or a window, and press `⌘C` to copy it.',
	},
	{
		version: '0.9',
		date: '2026-10-14',
		title: 'Crop to what matters',
		notes: [
			['Crop.', 'Keep only the part you need. Zooms stay inside it.'],
			['Auto-zoom switch.', 'Press `Z` during the countdown to turn auto-zoom on or off.'],
			['Per-clip settings.', 'Mute system audio, hide the cursor, or turn off smoothing for one clip.'],
		],
	},
	{
		version: '0.8',
		date: '2026-10-08',
		title: 'The picker opens the way you left it',
		notes: 'The picker opens in your last mode, even after a restart.',
	},
	{
		version: '0.7',
		date: '2026-10-08',
		title: 'Turn auto-zoom on or off',
		notes: 'Choose in Settings if new recordings get auto zooms.',
	},
	{
		version: '0.6',
		date: '2026-10-08',
		title: 'Updates never stop a recording',
		notes: [
			['Quiet updates.', 'Updates install while you are away, never during a recording or an export.'],
			['Recent captures.', 'Your last five, in the menu bar.'],
			['Faster picker.', 'It opens twice as fast.'],
		],
	},
	{
		version: '0.5',
		date: '2026-10-07',
		title: 'More room for your timeline',
		notes: 'Clips no longer show titles, so the timeline takes less space.',
	},
	{
		version: '0.4',
		date: '2026-10-07',
		title: 'Plain recordings by default',
		notes: [
			['Plain by default.', 'Recordings fill the frame. Add a background to get space around them.'],
			['Freeze, then draw.', 'The screen freezes when the picker opens. Pen lines get thinner when you draw fast.'],
			['One less permission.', 'Grip needs only Accessibility now, not Input Monitoring.'],
		],
	},
	{
		version: '0.3',
		date: '2026-10-06',
		title: 'Pick an area, then copy it or record it',
		clip: 'An area picked over a frozen screen gets an arrow and a circle, is copied as a screenshot, then recorded into a result card with Copy, GIF, Link, and Edit.',
		notes: [
			['Area first.', '`⌥⌘↩` opens on your last area. `↩` records, and `⌘C` copies.'],
			['Markup.', 'Draw arrows, boxes, lines, and text, or pixelate a part.'],
			['Result card.', 'Every recording ends with a card: Copy, GIF, Link, or Edit.'],
		],
	},
	{
		version: '0.2',
		date: '2026-10-06',
		title: 'See when an update is ready',
		notes: 'When an update is ready, the toolbar shows it. Click to restart.',
	},
	{
		version: '0.1',
		date: '2026-10-05',
		title: 'Record your screen, get a polished video',
		notes: [
			['Auto-zoom.', 'Your clicks and typing turn into zooms that follow your cursor.'],
			['Smooth cursor.', 'Your cursor moves smoothly, lands exactly on each click, and hides when idle.'],
			['Captions.', 'Made on your Mac, in 25 languages. Delete a word, and the video cuts it too.'],
			['Export and share.', 'MP4 up to 4K at 60 fps, GIF, subtitles, or a link.'],
		],
	},
];
