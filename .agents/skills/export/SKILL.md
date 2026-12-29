---
name: export
description: Encoding, muxing, and delivering the final video. Use when changing VideoToolbox encoding, export progress, GIF export, batch export, or export destinations.
---

# Export

Encoding, muxing, and delivery of the final video.

- Video encodes in the native addon through VideoToolbox (`native/src/encode.rs`), fed from the export window's own GPU surface, and the page muxes the packets.
  The export window renders offscreen into a shared texture: each paint hands main the window's IOSurface, and no frame crosses to the CPU (`electron/encode.ts`, `src/lib/encode.ts`).
  Frame reordering is on, so the encoder writes B-frames: at the same size, full-motion footage (a game) gains 3 VMAF on H.264 and 9 on HEVC, where a browser's encoder, with reordering off, lost 13 on HEVC alone.
  Each chunk is a closed GOP, forced on its first frame; with reordering, decode order still keeps each GOP whole, so the packet count tells the chunk, and the engine fails the export rather than cache a packet off its chunk.
  The hardware encoder adds a keyframe of its own one frame before each forced one when its interval, in frames or seconds, equals the chunk; the interval is set to twice the chunk, as a net only.
  Encoders also add a keyframe of their own at a hard cut (an app switch, a page load): the hardware H.264 encoder once it looks ahead, the software encoders always.
  The engine accepts a keyframe inside a chunk and fails only a chunk that opens without one; a check that failed on any unforced keyframe failed every export with a cut, with the reason in a notification alone, which users read as "no error, nothing exported".
  A failed job opens the editor's export menu again with its reason.
  The software encoders refuse the open GOP property (-12900) and stay closed anyway; a VM such as the CI runner has only them.
- The window is the frame: the engine's canvas fills it, and a strip under the canvas carries the frame's index plus one as 32 cells, all black for none.
  Main reads the strip off each paint, encodes the frame it names once, in order, and crops the strip off through the pixel transfer (clean aperture), which also converts the sRGB canvas to BT.709 limited range with no gamma change.
  That conversion lands a level under the browser's on most pixels (white at Y 234, not 235): invisible, the same red and gray back from a decode, and 47 dB between the two at studio quality, which the eval's MIN_SAME allows.
  It is otherwise exact, column for column (`converts_each_column_in_place`); the browser's encoder cut a frame whose width was off a multiple of 4 (a 16:10 recording at 1080p with padding is 1690 wide) to the multiple under and stretched it back, 2 px wide and soft at every edge.
  A paint the compositor made before the first frame, the page's own text under an empty canvas, once went out as frame 0: the strip names no frame until the engine draws one.
  The compositor paces the paints: one frame per compositor frame, so the window draws a few frames ahead of main's answers, and a paint whose index skips one, or a frame unpainted for a second, has the window draw from the skipped frame again.
  Waiting on each frame's answer before drawing the next halved the export's speed.
  A starved compositor (an export at background priority on a loaded Mac) paints nothing for a second or more: the window waits a second for it, no longer, and main asks for the frame again once it wakes, so the pause costs frames drawn again and never the export's watchdog, which would start over in software for nothing; 30 s without a frame fails the export as the window's, not the encoder's.
- An export holds a power save blocker: in a napping app the offscreen compositor paints 5 frames a second, as a background task policy shows.
- The file is complete: every frame through the last keyframe, audio as long as video, playable in QuickTime, browsers, and social uploads.
- The pixels are the screen's sRGB values, tagged BT.709 in the stream and in the colr box alike, as every upload expects.
  A file whose box says sRGB is converted to BT.709 by sites that read the box: its shadows sink toward black (17 comes out 7).
  Its stream cannot say sRGB either: ffmpeg-based sites read the stream, and YouTube converts it.
  The cost: macOS players lift a BT.709 midtone (136 shows as 146), QuickTime and Safari from the box and Chrome from the stream, as they do for every web video.
  WebGPU's import of a hardware-decoded BT.709 frame lifts it too, which the compositor undoes.
  Near a cut, while a second decoder starts, the hardware decoder labels some BT.709 frames sRGB: none in one export, one in 200 in another.
  The import converts a frame by its label, so those frames showed other colors than their neighbors, and an export differed from the next.
  The engine decodes such a frame again when its file does not say sRGB (`labeled` in `src/engine/media/index.ts`), and keeps the frame it has when that fails, since one frame a shade off beats a failed export.
  Frames of a file that says sRGB, as recordings do, always came out labeled right.
- Progress is truthful from 0 to 100, finalization included.
  An export stuck at 95% is the classic failure, and long static stretches must still advance the encoder.
- No step of an export may hang: each one runs under a watchdog (`STALL_MS`), and a hardware encoder that stops answering restarts the export in software.
  A frame the encoder holds past 256 MB of them stalls the window's next frame until a packet comes out, so memory stays flat at any size.
  An export that needs an app restart to come unstuck is what users name when they call a release buggy.
- Files over 2 GB, 4K ultrawide sources, speeds above 2x, and hundreds of cuts all export.
- Export is near instant because the work happens before the click.
  An MP4 is cut into 2 s chunks on one grid, each a closed GOP keyed by what its frames show, never by when (`src/engine/export/chunks.ts`).
  A chunk encoded once joins later exports as bytes, and a few seconds after each save or open a hidden window encodes the chunks the next export lacks (`electron/prerender.ts`).
  It waits for a camera or voice analysis, whose save would restart it, and it never holds up the away restart into an update.
  Run beside a camera analysis on a CI runner, that analysis did not end in 3 min, and a waiting update never installed while away.
  More encoders in parallel buy nothing: the media engine is the ceiling, about 80 fps at 4K for one session or four.
- A cached chunk must never show stale pixels.
  Its key holds every frame's scene and motion samples, numbers rounded to a millionth, plus the encoder settings and source files; a new app build starts an empty cache.
  Separate encoder sessions with one config write the same decoder config; a chunk whose config differs restarts the export without the cache.
- A chunked export must encode what one pass would.
  The encoder takes its frame rate from the track's `frameRate`; without it the hardware encoder guesses, and the first 4 s came out 3% bigger.
  Hardware rate control remembers the whole pass, so a session started cold after an edit spent fewer bits: up to 4 dB worse for 14 s.
  A session that starts mid-video warms on the 8 s before it, which brings it within 0.05 VMAF of one pass; only a warm-up from frame 0 gives the same bytes.
  The hardware encoder opens each keyframe with an SEI of its own metadata that differs between sessions: compare coded pictures without it.
  The hardware encoder repeats its bytes only at a fixed look-ahead (`LOOK_AHEAD` in `native/src/encode.rs`): left to itself, it looks as far ahead as frames happen to wait, so the same frames fed at another pace part within a few frames, and a fresh chunk matched no cached one.
  The look-ahead stays under the 4 frames `electron/encode.ts` lets the encoder hold at the largest sizes: at 8 the encoder waits for frames that never come.
  The software encoder never repeats its bytes: two sessions on the same frames part within a few frames, so byte checks hold on a Mac's own hardware encoder only.
  A VM such as the CI runner has a paravirtualized one that hands frames to its host's encoder, and its bytes part with the pace whatever the look-ahead.
  So it gets no look-ahead: with one set, an export in a VM stalls for good.
  Any change to the encode path runs `node scripts/export-eval/eval.ts` before it lands: every project at hand exports through the old engine and the new, and it fails on other frames or audio, on VMAF against each engine's own studio export worse than the old by more than 0.5 or PSNR by more than 1, or on a studio export under 34 dB from the frames the engine drew.
- The background render yields to everything: recording, an export, preview playback, battery power, and a hot Mac stop it.
  The cache evicts least recently used chunks past its budget and refuses writes that would leave a recording less than 20 GB.
- A cut off the 2 s grid shifts every chunk after it, so those encode again; the background render absorbs that before the click.
  Size-limited exports and GIFs skip the cache: their bitrate or palette depends on the whole video.
- Cancel stops at once and deletes the partial file.
- Memory stays flat regardless of duration.
- GIF export: per-scene palettes with dithering, loop count, and a size target.
  Soft shadows and gradients come out smooth, never in rings: a loupe's shadow in rings is what users call stepped.
- Destinations: file, clipboard, share link.
  Batch export asks for every destination first, then runs unattended in the background while the user keeps editing.
- Export is one click: it repeats the last export, settings and destination alike (a file lands in the same folder unasked), and the ▾ menu beside it changes them, each setting in a submenu like any macOS menu.
  An export never holds the user: the menu closes as it starts, the button and the menu bar icon carry the progress ring, and a notification says when it is done.
- A queued or running job is `export` work: a quit cancels it and removes its partial file; for a link, the share's `upload` work takes over once the file is complete.
- A job canceled while its file opens never starts; an export window silent for 60 s plus 20 ms per recorded second fails its job, so nothing sits at Starting 0%.
- The Share button's temp export belongs to its editor and goes with it; `export:list` keeps the last 100 ended jobs.

Done when a 2-hour 4K project exports without a stall, matches the preview frame for frame, and opens everywhere.
