---
name: motion
description: Animation engine: the ease-out curve, the camera curve, springs for followers, cursor smoothing, motion blur. Use when changing how anything moves over time: cursor, zoom, layout transitions, or overlays.
---

# Motion

The animation engine behind cursor, zoom, layout, and overlay movement.

- Every timed move and fade on screen but the camera's runs on one curve, CSS ease-out, `cubic-bezier(0, 0, 0.58, 1)` (`easeOut` in `spring.ts`).
  That covers a loupe gliding into the next, the cursor's press, fades, cut, and loop, layout changes, masks, click effects, keystrokes, captions, and drawings.
  A fade out runs the same curve toward its end, as CSS does, so it leaves fast and settles.
  Mixed curves make one video feel like several: a zoom that snaps in and drifts out.
  The onboarding preview of a setting plays the same curve as the video it shows.
- The camera has a curve of its own: every zoom and pan of the screen runs on `cubic-bezier(0.3, 0, 0, 1)` (`easeCamera`), in and out alike.
  It sets off from rest, is at top speed a fifth of the way through, and lands long and soft.
  Given a third more time than ease-out, it is as far in by ease-out's 90%, so the move arrives as early.
  On ease-out the whole picture jumps from rest to full speed in one frame, a jolt no hand in the video set off.
  A cursor or a caption can leave at full speed, since it is a small part of the frame; the camera moves every pixel of it.
- One move has a curve of its own: a loupe picked up off the screen and put back down runs on the glide curve, `cubic-bezier(0.32, 0.72, 0, 1)` (`easeGlide`, the windows' `--ease-glide`).
  It is two thirds there at a fifth of the move, then lands long and soft, the way a hand lifts glass.
  On ease-out, the lens is half open after 10 frames, and the pick-up reads as sluggish.
- The camera carried along a cursor's trip runs on a hand's reach, the minimum-jerk curve (`easeReach`): its speed rises and falls in one symmetric bell, as the hand's does.
  Moved at the cursor's own pace instead, every slowing of the hand on the way showed as a stutter of the whole picture.
- A camera move that starts while the camera still moves carries that speed into the move, which then bends toward its new framing.
  Set off from rest instead, the picture stopped dead in one frame and left again.
  Toward the screen's edge that speed dies out in the room left (the `auto-zoom` skill).
- Springs move only followers, which have no start or end: the camera tracking the cursor, a loupe riding it, and the cursor's tilt.
  A follower that takes over from a timed move starts at the move's speed, so the hand-off never kinks.
  Springs are physically based (mass, stiffness, damping) and evaluated in closed form at time t.
  Rest detection uses both displacement and velocity so slow springs finish, and degenerate inputs such as zero mass are clamped.
- Cursor smoothing removes jitter while passing exactly through every click position.
- Cursor tilt on fast moves, loop back to the start position at the end, and hide when idle.
- A press shrinks the cursor to 0.8 in 0.15 s, and the release brings it back in 0.2 s from wherever the press got to.
  A double click presses again from where the first release was, so the cursor never jumps.
- Motion blur follows the actual per-frame motion of the cursor, the zoom camera, and the loupe lenses.
  What a lens shows is the one thing that holds still: it is there to be read (the `auto-zoom` skill).
- An animation interrupted by a cut blends into the next state.

Done when rendering any frame in isolation matches rendering it in sequence, pixel for pixel.
