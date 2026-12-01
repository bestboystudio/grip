---
name: export
description: Encoding, muxing, and delivering the final video. Use when changing VideoToolbox encoding, export progress, GIF export, batch export, or export destinations.
---

# Export

Encoding, muxing, and delivery of the final video.

- Hardware encoding through VideoToolbox (H.264, HEVC, ProRes), muxed with AVFoundation.
- The file is complete: every frame through the last keyframe, audio as long as video, playable in QuickTime, browsers, and social uploads.
- The pixels are the screen's sRGB values, tagged BT.709 in the stream and in the colr box alike, as every upload expects.
  A file whose box says sRGB is converted to BT.709 by sites that read the box: its shadows sink toward black (17 comes out 7).
  Its stream cannot say sRGB either: ffmpeg-based sites read the stream, and YouTube converts it.
  The cost: macOS players lift a BT.709 midtone (136 shows as 146), QuickTime and Safari from the box and Chrome from the stream, as they do for every web video.
  WebGPU's import of a hardware-decoded BT.709 frame lifts it too, which the compositor undoes.
- Progress is truthful from 0 to 100, finalization included.
  An export stuck at 95% is the classic failure, and long static stretches must still advance the encoder.
- No step of an export may hang: each one runs under a watchdog (`STALL_MS`), and a hardware encoder that stops answering restarts the export in software.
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
  The software encoder never repeats its bytes: two sessions on the same frames part within a few frames, so byte checks hold on hardware only, and a VM such as the CI runner has no hardware encoder.
  Any change to the encode path runs `node scripts/export-eval/eval.ts` before it lands: every project at hand exports through the old engine and the new, and it fails on other frames or audio, or on PSNR or VMAF worse than the old by more than 0.5.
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
