# Grip guide

<!-- languages -->
<p align="center">
  <a href="guide.md">🇺🇸&nbsp;English</a> ·
  <a href="i18n/id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="i18n/cs/guide.md">🇨🇿&nbsp;Čeština</a> ·
  <a href="i18n/da/guide.md">🇩🇰&nbsp;Dansk</a> ·
  <a href="i18n/de/guide.md">🇩🇪&nbsp;Deutsch</a> ·
  <a href="i18n/et/guide.md">🇪🇪&nbsp;Eesti</a> ·
  <a href="i18n/es/guide.md">🇪🇸&nbsp;Español</a> ·
  <a href="i18n/fr/guide.md">🇫🇷&nbsp;Français</a> ·
  <a href="i18n/hr/guide.md">🇭🇷&nbsp;Hrvatski</a> ·
  <a href="i18n/it/guide.md">🇮🇹&nbsp;Italiano</a> ·
  <a href="i18n/lv/guide.md">🇱🇻&nbsp;Latviešu</a> ·
  <a href="i18n/lt/guide.md">🇱🇹&nbsp;Lietuvių</a> ·
  <a href="i18n/hu/guide.md">🇭🇺&nbsp;Magyar</a> ·
  <a href="i18n/mt/guide.md">🇲🇹&nbsp;Malti</a> ·
  <a href="i18n/nl/guide.md">🇳🇱&nbsp;Nederlands</a> ·
  <a href="i18n/nb/guide.md">🇳🇴&nbsp;Norsk</a> ·
  <a href="i18n/pl/guide.md">🇵🇱&nbsp;Polski</a> ·
  <a href="i18n/pt-BR/guide.md">🇧🇷&nbsp;Português&nbsp;(Brasil)</a> ·
  <a href="i18n/pt-PT/guide.md">🇵🇹&nbsp;Português&nbsp;(Portugal)</a> ·
  <a href="i18n/ro/guide.md">🇷🇴&nbsp;Română</a> ·
  <a href="i18n/sk/guide.md">🇸🇰&nbsp;Slovenčina</a> ·
  <a href="i18n/sl/guide.md">🇸🇮&nbsp;Slovenščina</a> ·
  <a href="i18n/fi/guide.md">🇫🇮&nbsp;Suomi</a> ·
  <a href="i18n/sv/guide.md">🇸🇪&nbsp;Svenska</a> ·
  <a href="i18n/vi/guide.md">🇻🇳&nbsp;Tiếng&nbsp;Việt</a> ·
  <a href="i18n/tr/guide.md">🇹🇷&nbsp;Türkçe</a> ·
  <a href="i18n/el/guide.md">🇬🇷&nbsp;Ελληνικά</a> ·
  <a href="i18n/bg/guide.md">🇧🇬&nbsp;Български</a> ·
  <a href="i18n/uk/guide.md">🇺🇦&nbsp;Українська</a> ·
  <a href="i18n/ko/guide.md">🇰🇷&nbsp;한국어</a> ·
  <a href="i18n/ja/guide.md">🇯🇵&nbsp;日本語</a> ·
  <a href="i18n/zh-Hans/guide.md">🇨🇳&nbsp;简体中文</a> ·
  <a href="i18n/zh-Hant/guide.md">🇹🇼&nbsp;繁體中文</a>
</p>
<!-- /languages -->

Everything Grip does, in one file: capture, presenting, the automatic polish, the editor, looks, export, privacy, shortcuts, agents, how it works, and how to build it.
The short version is the [README](../README.md).

## Capture in one keystroke

Press your own shortcut, even macOS's screenshot keys, or click the menu bar icon.
The screen freezes under Grip's overlay, in the mode you used last.
Drag an area, or click your last one: its outline is still there.
Copy it or record it, and before you copy, draw right on top of the frozen screen.

Grip waits in the menu bar, so the overlay is up **8 ms** after your shortcut.
That is 12 times faster than the quickest blink (about 100 ms), 2 times faster than one flap of a hummingbird's wings (about 20 ms), and a hundred times over in one resting heartbeat (about 0.8 s).
The frozen picture follows about 100 ms later: that is how long macOS takes to hand over a display.

<p align="center">
  <img src="../.github/readme/capture.webp" width="100%" alt="Grip's capture overlay on a frozen screen: a selected area of a web app with a red box around the Project name field, a red arrow and the label 'Name it, then create' pointing at the Create project button, a yellow pen underline under the heading, and two pixelated project names. A tool strip with arrow, rectangle, pen, text, pixelate, and six colors sits beside the area, and a bar below it offers Copy ⌘C.">
</p>

<p align="center">
  <sub>One keystroke, a few marks, and ⌘C puts it on your clipboard.</sub>
</p>

- **Record it.** Press **↩︎** for a 3-2-1 countdown, then record.
  The countdown shows whether auto zoom is on, and **Z** flips it.
  The source button picks a whole display, one window, an area, or an iPhone or iPad over USB, and it shows your last pick.
  Keep the iPhone or iPad the same way up for the whole take: turned partway, it plays sideways from there.
  The camera, the mic, and system audio are one icon each beside it.
  System audio is everything your other apps play, so the voices on a call are in it too.
- **Or screenshot it.** **⌘C** copies the area at once, and **Save to Desktop** on the card that follows keeps it as a file.
  Picking a display or a window, **⌘C** copies that; a window comes alone, with clear corners.
  Copied or saved from here, a screenshot keeps the Display P3 colors macOS uses.
  Videos come out in sRGB, and so does a screenshot you dress in the editor.
- **Mark it up first.** Arrow, rectangle, pen, and text in six colors, and pixelate, each on one key (**A R P T B**).
  The pen draws smooth ink that thins with speed, or with pressure on a stylus.
  Drag the dot in the middle of an arrow to bend it.
  Drag any box, text, or pixelated part to move it, and undo covers every stroke.
  Once you pick a tool, **↩︎** copies the screenshot too: drawings here don't go into a recording.
- **Size it exactly.** Drag the handles, type a size, lock 16:9, 4:3, 1:1, or 9:16, or snap a window to a preset size.
  An area's size is in pixels.
  A window's presets are in points: 1280 × 720 comes out at 2560 × 1440 pixels on a Retina display.
  Grip needs System & App Protection Override (Accessibility before macOS 27) to resize a window.
  On macOS 27.0 to 27.2 the permission is called Device Control and Data Access.
  Lines split the area in thirds while you size it.
  Blue lines measure, in pixels, the space from the sides you drag to what is on the screen, and **Shift** on a corner makes both sides even.
  Hold **Z** for a glass lens over the pixels you aim at.
  Push an area into the screen's edge, and the screen steps back, so a window at the edge gets a margin in the screenshot.
- **A toolbar that finds you.** It follows your pointer to the display you work on, and each button shows its name, and its key when it has one, as you point at it.

### While you record

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../.github/readme/ink-light.avif">
    <img src="../.github/readme/ink.avif" width="100%" alt="A landing page draft on a wallpaper of black silk lit from blue to orange: after ⌥⇧⌘D appears as keycaps, red ink circles the headline 'Get paid in days, not weeks.', an arrow sweeps down to the Start free trial button, and a line underlines the $24 price. The view zooms out to the whole page and the ink fades away.">
  </picture>
</p>

<p align="center">
  <sub>Draw on screen with ⌥⇧⌘D while you record.
  The ink fades on its own.</sub>
</p>

- **Camera, mic, and system audio on one clock**, so lips stay in sync for hours.
- **A camera bubble** right under your camera, so you look into the lens.
  It fades when you point at it, drags anywhere, and stays out of the video: you place the camera there while editing.
- **Draw on screen** with **⌥⇧⌘D**.
  The ink fades out on screen just as it will in the video.
- **Speaker notes** in a scrolling prompter only you can see.
- **Grip stays out of the shot.** Its windows never show up in the recording, and desktop icons can hide too.
  On several displays, the controls open where the toolbar was, and they stay there wherever the mouse goes.
- **Pause, resume, or discard** a take from the recording controls, the menu bar, or a shortcut.
  **Restart** is a button on the controls.
  Restart and discard both ask before you lose the take.
- **Warnings that matter.** Grip tells you when your mic goes silent or disconnects, before the take is wasted.

### Present on a call

<p align="center">
  <img src="../.github/readme/present.webp" width="100%" alt="Grip presenting on a shared screen: a revenue dashboard frozen under the presentation bar, which holds Capture, the Frozen, Blank, and Live backdrops, the drawing tools with the pen picked, six colors, undo, and clear. Red ink circles the jump in the MRR growth chart, a red arrow points at it from the words 'Launch day', and a yellow line underlines the $84,210 MRR.">
</p>

<p align="center">
  <sub>Present on a call: the screen freezes, and the pen is ready.</sub>
</p>

Share your screen, press your shortcut, and click **Present** in the toolbar.
The display under your pointer freezes, and the pen is ready, so you draw for the people watching at once.

- **Three backdrops.** Draw on the screen as it was (**1**), on a blank board (**2**), or on the live screen (**3**).
  Each keeps its own drawing and its own undo, and one dissolves into the next.
  Back to the frozen screen from the live one, Grip freezes the screen as it is now, with nothing drawn on it.
- **The screenshot's tools.** Arrow, rectangle, pen, and text in six colors, and pixelate (**A R P T B**), plus an eraser (**E**) that takes away each shape it crosses.
  Pixelate needs pixels under it, so it works on the frozen screen.
  **Clear all** takes everything away in one step, which undo brings back.
- **The live screen stays yours.** Ink there fades on its own after a few seconds, like ink in a recording.
  Pick the pointer (**V**), and your apps take the mouse and the keys again, under the bar.
  A **P** you press then goes to your app, so click the pen in the bar to draw again.
- **A bar you can move.** Drag it by the handle at its left end.
  Each display keeps it where you left it, and dropped near its first place it goes back there.
- **Back to capture.** **Capture** on the bar opens the toolbar, and your shortcut or the bar's close button closes the presentation.
  **Esc** closes it too, except on the live screen with the pointer: your app gets that key, so pick a tool in the bar first.

When another app shares your screen, the toolbar's **Present** button says "Your screen is shared".
Grip never starts a presentation by itself: you opened it, so you choose.
Grip keeps its windows out of your own recordings, but a presentation is there to be seen, so the app that shares your screen shows it.

### Then share it before you leave the flow

Every recording ends in a small result card:

- **Copy** an MP4 that stays under 20 MB, ready to paste.
  To fit, a longer take drops to 30 fps, then to a smaller picture.
  Past about 11 minutes a wide take can't fit, and Grip says so: trim it, or export it with no size limit.
- **GIF** under 10 MB, sized for GitHub READMEs and issues.
- **Link** to a share page that works before the upload even finishes.
- **Edit** to open the full editor.

Once **Copy** or **GIF** has made the file, drag the preview into another app to drop it there.
A screenshot drags at once.
**Recent** in the menu bar reopens your last hundred screenshots and recordings, and your recent projects, with thumbnails under date headers.

A screenshot's card has **Edit** too, to dress it up for a post.
It opens the screenshot in the editor with the look new recordings start with.
Pick a preset, a wallpaper, padding, corners, a shadow, and a shape: 16:9, 4:5, 1:1, or 9:16.
Auto and 16:9 show all of a wide screenshot, and in the other three its sides fall outside, unless you pick **Fit** in **Crop**.
Draw more arrows, boxes, and text on it there, and move the ones you drew in the picker.
**⌘C** copies the image and **⌘S** saves it to the Desktop, at the screenshot's own size, up to 8000 px on the long side.
Drop any PNG on Grip to do the same.

## Polished by default

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../.github/readme/loupe-light.avif">
    <img src="../.github/readme/loupe.avif" width="100%" alt="A revenue dashboard on a wallpaper of black silk lit from blue to orange: a glass loupe follows the cursor along the MRR growth chart, magnifying each day's tooltip, glides up to the Net new MRR and MRR figures, then magnifies the Export CSV button as it turns to Exported.">
  </picture>
</p>

<p align="center">
  <sub>A glass loupe magnifies one spot and keeps the rest of the dashboard in view.</sub>
</p>

- **Auto zoom.** Turn it on in Settings, and clicks and typing become zooms.
  It is off until you do: a recording plays as you made it.
  Pick a style: the camera moves in on your work, a glass loupe magnifies it while the picture stays still, or both.
  In the camera style, the view holds still inside a zoom, and one click on its own gets no zoom.
  Pick a strength, Subtle, Balanced, or Close, by how large text should look in the video.
  Grip works out the depth from the size of the screen you record, for 13 pt text, the Mac's usual size.
  Where that reads well already, as it often does in a small window, there is no zoom.
  Grip does not measure the text in your app, so where yours is smaller, press `Z` in the editor to add a zoom.
  Each zoom is a plain timeline item you can move, retime, or switch off.
  Pick a smooth glide or a focused move that settles fast.
- **A glass loupe.** Magnify one spot and keep the rest of the screen in view.
  The loupe holds still on your work, or follows the cursor along a chart or a line of text.
  It refracts like real glass, and turns liquid when you want it to stretch.
  Pick its size, and every zoom you add keeps the look you chose last.
- **Sharp text up close.** Text you zoom in on stays sharp, in the preview and in the export, with nothing to turn on.
- **A cursor worth watching.** Redrawn from events: smoothed, passing exactly through every click, hidden when idle, with motion blur.
  Each click swells through the screen itself, and the loupe and zooms carry it.
  Or pick a lit wave, a soft circle, or a focus ring that locks onto the click, plus click sounds, a larger size, or a touch-style circle.
- **Keystrokes as keycaps.** Shortcuts appear as macOS keycaps in your own keyboard layout.
  Letters you type never show, and neither do one-letter shortcuts.
  Hold **⇧**, **⌥**, or **⌘** as you click, and the video shows that too.
  Allow System & App Protection Override so Grip can hear your keys: without it there are no keycaps, and typing brings no zoom.
  Password fields stay private.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../.github/readme/captions-light.avif">
    <img src="../.github/readme/captions.avif" width="100%" alt="A launch checklist titled Relay 2.0 launch: as a voice narrates, big word-by-word captions read 'Okay, launch day.', 'Changelog, done.', 'Demo video, done.', and 'Pricing page, done.' while each item is checked off and the progress bar fills, then 'And…' before the last item, Go live, is checked and the status turns Live.">
  </picture>
</p>

<p align="center">
  <sub>Word-by-word captions carry the story, even without sound.</sub>
</p>

- **Captions written on your Mac.** NVIDIA Parakeet v3 transcribes 25 European languages on device, with timing for every word.
  Press **Transcribe** in the editor's Captions tab, and they show in the preview and in the MP4.
  Pick a line or a word at a time, fading or sliding in.
  The Transcript tab transcribes too, but it doesn't turn captions on: **Show captions** in the Captions tab does.
  The 25 languages are Bulgarian, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Italian, Latvian, Lithuanian, Maltese, Polish, Portuguese, Romanian, Russian, Slovak, Slovenian, Spanish, Swedish, and Ukrainian.
- **A voice that sounds produced.** DeepFilterNet3 takes background noise down on your Mac, a de-esser softens harsh S sounds, and a slow leveler keeps quiet phrases audible.
  Your voice plays at -14 LUFS like online video, with a limiter so nothing clips.
- **A clean frame, your call.** New recordings show the screen edge to edge.
  Pick a wallpaper and Grip adds the padding to show it, and one undo takes both back.
  Rounded corners and a soft shadow are a slider away.

## Edit a video like a doc

<p align="center">
  <img src="../.github/readme/editor.webp" width="100%" alt="The Grip editor: the preview shows a glass loupe over a Create project button with a caption below, the transcript panel shows three filler words struck through, and the timeline shows a zoom and a loupe above clips split where the fillers were cut.">
</p>

- **Edit by transcript.** Select words and press Delete, and the video follows.
  Grip finds filler words and long pauses: one click marks them all, and a second one cuts the fillers or shortens the pauses.
  A pause longer than 1 s shrinks to 0.5 s, unless it holds a click, a key press, or a scroll: then Grip leaves it alone.
  Fillers are sounds such as "um" and "uh", never real words such as "like".
  Grip knows them in 14 of the 25 languages: Czech, Danish, Dutch, English, French, German, Italian, Polish, Portuguese, Russian, Slovak, Spanish, Swedish, and Ukrainian.
  Double-click a word to fix its caption.
- **A keyboard-first timeline.** `C` cuts, `X` ripple-deletes, `Z` adds a zoom, and `⌘K` reaches every action.
  Copy, paste, duplicate, merge clips, reset a trim, or bring back anything you cut.
  Zooms, camera layouts, and masks sit in lanes above the video, and a lane shows up once it has something in it.
  Select a track, and cuts and deletes act on it alone, while the other tracks stay as they are.
- **Clips you can see.** Each clip shows pictures of what is in it.
  Drag a clip to a new place, and its zooms and captions go with it.
- **Trim to the frame.** Drag a clip's edge, and the preview shows that frame, with a trim lens to move one frame at a time.
- **Crop** the recording down to the part that matters, and zooms aim inside the crop.
  In Crop, pick a shape, then **Cover** to fill it with the recording, or **Fit** to keep all of it inside.
- **Speed without chipmunks.** Any clip from 0.25× to 8×, with pitch-preserving time-stretch.
- **Redo a line with a voiceover.** Press `V` and talk over the video from the playhead, and the recording's mic is muted under it, while its system audio plays on.
  The new voice gets the same cleanup, and the captions show what you said.
- **Per-clip sound and cursor.** Set the mic and system audio from muted to 200% each, hide the cursor, or turn off its smoothing for one clip.
  A background music track sits under the mix and loops with no gap.
- **Camera layouts.** Picture-in-picture, fullscreen, split screen, or hidden, animated as they change.
  Split screen shows the whole recording in every format.
  With picture-in-picture or a hidden camera, the format decides how much of it shows.
- **Masks.** Blur or pixelate anything sensitive, or highlight what matters.
  One mask shows at a time, and it stays on its spot through zooms.
  It doesn't follow scrolling: when the page moves, what you covered can slide out from under it.
  A mask covers the video you export, and the project keeps what is under it.
- **Safe by default.** Your raw recording never changes.
  Edits are autosaved as you go, and undo covers every one.

## Make it yours

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../.github/readme/macbook-light.avif">
    <img src="../.github/readme/macbook.avif" width="100%" alt="A calendar app inside a MacBook frame on a wallpaper of black silk lit from blue to orange: the view pushes in as the user drags out a new event, types 'Design review', adds Maya Chen as a guest, picks a sage color, and saves, then pulls back to the whole laptop with the new event in the week.">
  </picture>
</p>

<p align="center">
  <sub>A MacBook frame and a wallpaper, added after the recording.</sub>
</p>

<p align="center">
  <img src="../.github/readme/wallpapers.webp" width="100%" alt="A grid of 28 Grip wallpapers: bright spring dunes, warm sunset dunes, pink and violet folds, hot colors on navy, pearl folds, gray silk on black, and neon glows, streaks, and rings.">
</p>

- **166 wallpapers** in 7 collections: Spring, Sunset, Radiant, Energy, Iridescent, Midnight, and Neon.
  Each one is drawn live on the GPU, so it stays sharp at any size and in any format.
  Or use your macOS wallpapers, a gradient, a color, or any image, with optional blur.
  Add your own image once, and it waits in every project.
- **An inset border** around the recording, in any color.
- **Device frames** for MacBook, iPhone, and iPad.
- **Every format:** 16:9, 9:16, 4:5, 1:1, or custom.
  Auto shapes the video to the recording, and a wide format such as 16:9 shows the whole recording too.
  Pick 1:1, 4:5, or 9:16 in the format menu, and a wide recording fills the height: its sides fall outside the picture, and the view follows the cursor.
  Of a 16:10 recording, about 62% of the width shows in 1:1, 50% in 4:5, and 35% in 9:16.
  To choose which part shows, open **Crop**, pick the shape there, then **Cover**: the part you frame fills the shape and stays put.
  Pick **Fit** there, and the whole recording sits inside the shape, over the background, with zooms that work as in a wide video.
  The format menu then reads "Fit 9:16", and a format you pick in that menu goes back to filling the height.
- **Camera styles:** circle, rounded, or square, mirrored or not, with background removal, face tracking, and hide when silent.
  Grade it with a built-in look or your own `.cube` LUT.
- **Presets** save a whole look as a portable `.grippreset` file, images and **Fit** included.

## Export and share

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../.github/readme/formats-light.avif">
    <img src="../.github/readme/formats.avif" width="100%" alt="One chat recording exported three ways and played side by side: 16:9 for YouTube, 1:1 for LinkedIn, and 9:16 for Reels. In each, the view stays on the work as the user opens a thread, replies 'Safari + iOS look good. Ship it 🚀', sends it with ⌘↩︎, and reacts with 🎉.">
  </picture>
</p>

<p align="center">
  <sub>One recording, three formats.
  The square and tall ones follow the cursor, and the sides of the recording fall outside.</sub>
</p>

- **MP4** in H.264 or HEVC, from 720p to 4K at 30 or 60 fps.
  Your Mac's media engine encodes it with B-frames, straight from the GPU, so it keeps more detail at the same size.
  Quality goes from the largest file to the smallest: Studio, Social, Web, and Small.
  It starts at Social.
  Pick a size limit, 5, 10, 15, or 20 MB, and Grip fits the file under it.
- **GIF** with per-scene palettes, so colors don't flicker, plus a loop count and the same size limits.
- **To a file, the clipboard, or a link.** Exports queue up in the background while you keep editing, and batch export renders many projects in one go.
- **Subtitles** as SRT or VTT, aligned through every cut and speed change.
- **Share links** with timestamped comments, private links, and view counts.
  A project's first link is public, one made from the result card included: anyone who has it can watch.
  To start with a private one, pick **Private link** under **Share** in the editor before you make it.
  After that, a new video link is as private as the newest one the project still has, from the card too, or from an agent that doesn't say which.
  A new project link goes by the newest project link in the same way.
  If none is left, or the newest link's upload failed, Grip goes by what came last: a link you made or changed, of either kind, or a pick in **Visibility**.
  So after you delete a private link, the next one can be public: look at **Visibility** under **Share** before you make it.
  Making a link private gives it a new address, and the old one stops working.
  Uploads resume after a lost connection or a restart.
  Share the whole editable project too: the other side opens it in Grip with one link.
  They get the raw recording with it: what you cut, what is under a blur or another mask, and every key you typed, except in password fields.

## Private by design

Recording, editing, transcription, and background removal all run on your Mac.
Recording and editing need no account; sharing a link signs in to bestboy.dev once.
Right-click the menu bar icon to sign in or out.
No setting turns sharing off: a video or a project goes up only when you or an agent shares it.
A project holds more than the video shows, so share the video when the raw recording should stay with you.
Grip shares usage stats, like a finished recording or an export, and never what you record.
When you're signed in they carry your account; signed out they carry a random ID made for this install, never linked to you or your account.
They also count the days you use Grip and the setup steps you reach, each step once.
Onboarding says so, and you can turn them off in Settings, which sends one last stat with no ID and deletes the install's ID.
With `DO_NOT_TRACK=1` set, Grip sends none, and still checks for updates.
Crash reports stay on your disk.
Grip goes online for these things and nothing else:

- **Updates**, from `github.com`: a check when Grip opens and about every 4 hours, then the download.
  The check carries a random ID made for this install, apart from the one in the stats.
- **Usage stats**, to `bestboy.dev`: the ones above, until you turn them off.
- **The speech model**, from `huggingface.co`: about 670 MB, once, the first time you or an agent transcribes a recording.
- **Your account**, at `bestboy.dev`: when you sign in or out, and, while you're signed in, each time you open a recording in the editor.
- **Share links**, at `bestboy.dev`: when you or an agent uploads a video or a project, when you change who can watch or delete a link, and when you open **Share**, which reads the views and comment counts.
  An upload that was cut off goes on the next time Grip opens.
- **Comments on a link**, at `bestboy.dev`: when an agent reads them or replies.
- **A shared project**, from the address in its link: when you open that link in Grip.
- **A page an agent films**, at the address the agent gives: it loads as it would in a browser, with everything on it.

Links you click, such as this guide in the Help menu, open in your browser.

Grip lives in the menu bar, and opened at login it starts there quietly.
Updates download in the background and install themselves while you're away, never during a recording or an export.

## Shortcuts

| Anywhere | |
| --- | --- |
| **Your shortcut** | Capture: open the picker, or finish the recording (set it in onboarding or Settings) |
| **⌥⇧⌘P** | Pause or resume |
| **⌥⇧⌘D** | Draw on screen while recording |
| **⌥⇧⌘⌫** | Discard the recording, after asking you |
| **⌥⌘.** | Start or stop the speaker notes prompter |

| In the picker | |
| --- | --- |
| **↩︎** | Record the area, the window, or the display; with a drawing tool picked, copy the screenshot |
| **Z** | During the countdown: turn auto zoom on or off |
| **⌘C** | Copy the screenshot |
| **A R P T B** | Arrow, rectangle, pen, text, pixelate |
| **Z** (hold) | While you size an area: a glass lens over it |
| **⇧** (hold) | On a corner: even space on both sides |
| **Esc** | Close the picker |

| While presenting | |
| --- | --- |
| **1** / **2** / **3** | The frozen screen / a blank board / the live screen |
| **A R P T B** / **E** | Arrow, rectangle, pen, text, pixelate / eraser |
| **V** | Pointer: on the live screen your apps take the mouse and the keys, until you click a tool in the bar |
| **⌘Z** | Undo |
| **Your shortcut** / **Esc** | Close the presentation / close it too, except on the live screen with the pointer |

| In the editor | |
| --- | --- |
| **Space** | Play or pause |
| **C** or **⌘B** | Cut at the playhead |
| **Q** / **W** | Delete the clip's start, up to the playhead / its end, from the playhead on |
| **S** or hold **⌥** | Split tool |
| **X** | Ripple delete |
| **Z** / **1**-**9**, **0** / **E** | Add a zoom / set its level from 1.5× to 6× / switch it on or off |
| **B** | Add a blur |
| **L** / **M** | Add a camera layout / mute a clip |
| **V** | Record a voiceover, and stop it |
| **← →** / **↑ ↓** | Step 0.5 s (1 s with **⇧**) / jump between cuts |
| **Home** / **End** | Go to the start / the end |
| **⌘C** / **⌘V** / **⌘D** | Copy / paste at the playhead / duplicate |
| **⌘X** / **⌘A** | Cut the selection, to paste it elsewhere / select all |
| **⌘Z** / **⇧⌘Z** | Undo / redo |
| **⌘+** / **⌘-** / **⌘0** | Zoom the timeline in / out / to fit |
| **⌘E** / **⇧⌘E** | Repeat the last export, or open the export menu the first time / open the menu |
| **⌘C** / **⌘S** | A screenshot: copy the image / save it to the Desktop |
| **⌘O** / **⌘I** | Open a project / import a video |
| **⇧⌘R** | Show the project in Finder |
| **⌘,** | Open Settings |
| **⌘K** | Command menu: every action, searchable |

| In the Crop window | |
| --- | --- |
| **← → ↑ ↓** | Move the crop by 1 px, or by 10 px with **⇧** |
| **⇧** / **⌥** (hold) | While you resize: keep the shape / resize from the middle |
| **↩︎** / **Esc** | Crop / close it and change nothing |

Automate Grip from Raycast, Shortcuts, or a script with `grip://` links:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agents

Grip is an MCP server: agent apps can list, cut, speed up, zoom, caption, export, and share your projects with its tools.
Edits to a project open in the editor land there as you watch, as one step you can undo.
An agent also reads the comments teammates leave on a share link, each at its moment and spot of the video, with the frame there.
It fixes what they asked, then replies on each thread and resolves it.
No tool deletes anything, exports never replace a file, and an agent that needs Grip starts it in the menu bar.

Add Grip to Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

For Claude Desktop, add it to `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (formerly Cursor) takes the same JSON in `~/.cursor/mcp.json`, and Devin Desktop (formerly Windsurf) in `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Settings shows the command and the JSON under Agents, with Copy buttons.

An agent that changed a web app can film the change with no one at the keyboard.
`record_demo` opens the page where nobody sees it and clicks, hovers, types, presses keys, scrolls, and waits, with a pointer that moves like a hand.
The result is a regular Grip project with a smooth cursor, click effects, and auto zoom when you have it on in Settings, plus an MP4, a GIF, one frame per step, and a share link when asked.
How far it zooms depends on the strength you picked and the size of the page.
At the default size, 1440 × 900, and with no preset, the starting strength, Subtle, plays the demo wide, with no zoom.
Balanced moves the camera in to 1.3×, and Close to 1.65×.
A step's `say` labels it and becomes a chapter of the link.
Given the link of an earlier demo, the new video becomes its next version, so the pull request or chat that has the link shows the fix with no new post.
The files go to the folder of your last export, or to the Desktop when there is none yet.
No size limit applies to them, or to any export an agent makes, so a long demo's GIF can pass 10 MB.
It needs no Screen & System Audio Recording permission, and a step that fails says which and why and keeps nothing.

Every tool also runs from a shell, for scripts and agents without MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

It prints the answer and its data as JSON, saves images to a temporary folder and prints their paths, and exits non-zero when the call fails.

An export, a share, a transcription, or a demo that takes over 45 s answers then, with the state `running`, while the work goes on.
`export_status` with the id it gives waits for the rest, and for a transcription you call `transcribe_project` again.

## Under the hood

Grip is built on three rules, so the bugs typical of screen recorders cannot happen by design.

- **Raw sources, separate tracks.** Screen without the cursor, camera, mic, system audio, and the input event stream.
  The cursor is redrawn from events, which is what makes smoothing, hiding, and click effects possible.
- **One time map.** Every zoom, caption word, and keystroke lives in source time and maps to the output through one shared map of cuts and speed changes.
  Captions and audio stay in sync after hundreds of cuts.
- **Pure render.** The frame at time *t* is a function of the project and *t*.
  Preview and export share one WebGPU renderer and one audio graph, so the export matches the preview frame for frame.

The stack: Electron and Svelte 5 for the app, a Rust addon (napi-rs, objc2) for ScreenCaptureKit, AVFoundation, CoreGraphics event taps, Vision, and VideoToolbox encoding, a WebGPU compositor whose frames reach VideoToolbox without leaving the GPU, WebCodecs for decoding, and [mediabunny](https://github.com/Vanilagy/mediabunny) for muxing.

## Build from source

You need macOS 15 or later on Apple silicon, Node 24, Rust, and the Xcode command line tools.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

No time to record? Generate a 24-second demo project (needs `ffmpeg`) and open it:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Run the checks with `npm test`, `npm run check`, and `cd native && cargo test`.
