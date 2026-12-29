---
name: compositor
description: GPU composition of each output frame. Use when changing backgrounds, padding, corners, shadows, aspect ratios, device mockups, masks, or overlay rendering (cursor, click effects, keystrokes, captions).
---

# Compositor

GPU composition of each output frame.

- One render graph: background, then the padded, rounded, shadowed screen with optional device mockup, then camera, masks, and overlays (cursor, click effects, keystrokes, captions).
- New projects start plain: the recording edge to edge, with no background, padding, corners, or shadow.
  Picking a background while none would show adds padding so it does.
- Backgrounds: wallpapers, gradients, colors, images, blur, with gradients dithered so they show no banding.
- A built-in wallpaper is a picture (`src/engine/backgrounds/picture.ts`): a sky of four colors, and dunes, a glow, streaks, or a ring in front of it, one style file each.
  In dev each style file compiles alone with `shaders.wgsl`, so what two styles share lives in `shaders.wgsl`.
- Images the user adds go to a library every project shows, the Custom tab (`electron/wallpapers.ts`).
  An image kept only in the project it was picked in looked lost to its owner in the next recording.
  Picking one copies it into the bundle under its content-addressed path, so the project stays portable and the library path finds its tile.
  Images dropped on the Custom tray join the library there and stop at the tray: the window opens dropped files as projects and rejects images.
- The Background tabs share one height, and each tray keeps its own as collections change, scrolling what does not fit.
  Panes of their own heights moved Blur, Shape, and every control under them on each tab switch.
  Tabs and collections slide as the family's menus switch, and one ring per tray glides to the chosen tile.
  The ring takes its tile's grid cell: placed by arithmetic, it landed a fraction of a pixel off the tile.
- The tile under the pointer previews in the player (`showLook`), and only a click edits the project.
  The gap between two tiles keeps the last preview, and leaving the grid ends it: ended in the gap, the picture jumped back and forth as the pointer crossed the tray.
  Wallpaper, gradient, and color tiles preview; an image tile waits for its pick, which copies the image into the project.
- Video stays undithered, but a ramp drawn over it, like the loupe's shadow, must raise the dither mark too, or flat UI under it bands into rings in the preview.
  The encoder strips that dither, so an export stays smooth only under a ramp that steps a level every few px: a faint one spread over hundreds of px bands into rings tens of px wide.
  The `banding` skill has the rules for sizing a ramp and the check that finds a stepped one.
- Rounded corners and shadows are antialiased on light and dark backgrounds at every scale.
- The inset is a band between the frame's edge and the recording: the recording's own edge stretched out, or a color at an opacity.
  Roundness is the recording's own corners, and the frame's are Roundness plus the inset, so the band stays even all round.
  Taking the inset off a fixed frame radius turned the recording square once the inset passed it.
  Ink clips to the same corners as the recording (`radius - inset`).
  The frame's shadow is masked by the frame's own coverage, as the camera's is: cut off a few px inside the edge instead, it showed through a see-through band as a hard dark rim.
  A see-through band shows the background and shadow under it, so only an opaque edge band counts as video for the dither mark.
- Output aspect ratios: auto, 16:9, 9:16, 4:5, 1:1, and custom.
  Auto hugs the framed recording (inset, device) with the padding even on every side (`hugRatio`).
  An output shaped to the recording alone leaves the padding thicker at the sides and makes the rest framing zoom in over it.
- Crop with a shape offers Cover and Fit.
  Cover cuts the recording to the shape that fills the output up to its padding (`coverRatio`), not to the bare shape.
  Fit keeps the whole recording and sets the output aspect instead, so the background fills the rest, in a square or tall shape too.
  There the format menu's pick of the same shape fills the height, so the document says which one it is: `style.fit`, which Crop sets, the format menu takes off, and any crop wins over (`isFit`).
  With no flag, Fit in 9:16 showed a third of the recording's width under a caption that promised all of it.
  The format menu names Fit as an entry of its own while it is on: a menu that already shows 9:16 sends no change when 9:16 is picked.
- Sensitive-data masks blur or pixelate and take their color from what they cover; highlight masks dim the rest.
  Masks stay locked to content through zooms.
- The keystroke overlay draws each key as its own keycap with the macOS symbol and name.
  A repeated shortcut counts only the presses made so far: a ×3 badge on the first of three presses gives the ending away.
  A modifier pressed alone shows nothing, but held while a mouse button is down it is the gesture (⇧ on a drag, ⌥ on a duplicate, ⌘ on a click), and its keycap shows until either lets go.
  macOS sends no repeats for a held modifier, so the hold's release, not a repeat, keeps it on screen.
- Click effects: swell, wave, circle, focus ring.
  All four live on the screen's glass, so they are drawn in the screen pass, not on the overlay canvas: the loupe and motion blur carry them, and the cursor stays sharp above them.
  A crest narrower than a few times its refraction folds text into rainbow noise and reads as a ring drawn over the UI; keep crests broad so text bends and swells.
  Lighting on a crest can only darken white UI, so it shows as a gray ring; the swell is unlit.
  They are sized in units of the frame, and in Crop's Fit they shrink with the recording (`fitScale`), so a click bends the same share of it as in a 16:9 video.
  At the frame's size, one smeared a third of the text of the small recording.
- The cursor and ink take the recording's scale, and key caps and captions the frame's, so those two read the same however small the recording sits.
- A click or shortcut cut out with the dead time before it still shows over the footage kept after the cut, as that footage showed it before the cut (`carryToOutputs`).
  Dropping it with its press erases what the user saw in footage they kept.
  The click effect plays on mid-animation, since the cut changes the picture under it anyway; the shortcut label enters at the cut, so the stack of labels lasting across it slides instead of jumping.
- A duplicated or pasted clip plays its source again, so its clicks, shortcuts, and ink show in every copy (`toOutputs`).
  Mapped to the first play alone (`toOutput`), the second copy showed the cursor clicking with no effect, sound, key, or ink.
- Device mockups match each model: bezel, corner radius, Dynamic Island, portrait and landscape.
- Past the recording's pixel density, screen samples read the UI-text upscaler's redraw instead of the bare recording (`upscale.ts`, `upscale.wgsl`).
  Compute passes redraw the part the view and the lenses show, 2x denser, or 4x under 0.5 source px per output px, once per decoded frame.
  The network adds luma detail over bilinear and keeps bilinear color: the recording's chroma is half resolution anyway.
  It fades in from 1 to 0.85 source px per output px, so a zoom through 1:1 shows no step.
  It trains on random UI pages rendered at 1x, 2x, and 4x, the low side averaged down and, half the time, put through the recorder's HEVC (`scripts/upscale/`).
  On held-out recorded pages bicubic gains 1.5 dB over bilinear, the network about 10.
- The toolbar compiles the compositor once at idle after launch (`Renderer.warm`), so the GPU's shader caches hold its pipelines.
  After an update that changed a shader, the first editor otherwise showed a black preview for 2-3 s while they compiled.

Done when a frame grab of any export holds up at 200% zoom with no banding, aliasing, or misaligned layers.
