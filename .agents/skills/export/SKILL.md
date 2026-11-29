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
