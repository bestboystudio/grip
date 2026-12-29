---
name: auto-zoom
description: Turning clicks and typing into zoom ranges and cursor follow. Use when changing automatic or manual zooms, cursor follow, the glass loupe, or zoomed text sharpness.
---

# Auto-zoom

Turning clicks and typing into camera direction.

- Generate auto zooms from clicks and typing as ordinary timeline items the user edits or disables.
  They are planned as shots: a shot is one held framing on a fixed point, the middle of the actions (clicks, typing, drags) that one view shows together.
  Actions join a shot when they fit in the middle of one view, come less than 8 s apart, and the cursor never stays out of that view 0.4 s or more.
  Joined under 4 s only, the camera left a place and zoomed back into the same place every few seconds: one shot in five came back inside 6 s.
  A press holds its shot until it is released; a drag that leaves the view is seen whole, at rest.
  Rules that each judged one click on its own gave the same toolbar a zoom once and none the next time, and a viewer could not tell why.
- A lone click plays wide: a shot zooms in only when its actions span 0.5 s, such as two clicks, a click and its typing, or a drag.
  A zoom in and out around every click was the camera's busiest and least useful motion, and on a click that swaps the whole screen it hid the swap.
- Auto zoom is off for new recordings until the user turns it on in Settings: a take plays as it was recorded.
  Settings then has two choices with names, Style (Camera, Glass, Both) and Strength (Subtle, Balanced, Close), and starts on the least motion: Camera, at Subtle.
  On for everyone, auto zoom was turned off in more than half of the takes it directed.
  Settings saved before this keep auto zoom as they had it, and a user whose last picked type was the loupe starts on Glass: their auto zooms were lenses.
  A recording that just finished, a recovered one, and a demo an agent records all take the three from Settings (`forRecording` in `electron/shell/settings.ts`).
  In the editor, turning auto zoom on or changing Default level plans in Settings' style, and Default level resets to Settings' strength.
- The camera style plans no lens: what no shot frames plays wide.
  A lens on every lone click, on work the cursor left too soon for a shot, and on every hover sweep was up 1.5 s or less nine times in ten.
  Between the shots it read as a second effect flashing on the screen, and auto zoom was turned off.
- The glass style takes the glass everywhere: every place the work happens is a lens, a lone click too, and so is a hover sweep.
  The glass magnifies in place and never moves the frame.
  A lens is up 0.28 s before the first action, holds 1 s once up, and goes 0.4 s after the last, so it never covers what a click opens.
  Lenses keep that pace, and work less than 4 s apart is one lens, while shots hold longer: a lens up for 8 s covers what a click opened.
- With both, the shots are the camera style's, and a lens takes what they leave wide: a lone click, work the cursor left too soon for a shot, a hover sweep.
  A lens stays 2 s clear of every shot, its moves in and out included: glass that rises while the frame moves reads as two effects at once.
  It is the user's pick and never the default, for the reason the camera style plans no lens.
  A lens on work holds still on the middle of it, as a shot does, and the cursor comes and goes through it; a lens on a sweep follows the cursor.
  On the cursor, a lens on a click rode the trip there across the screen, and what it showed whipped past at twice the speed.
  A hover sweep is the cursor gliding along a chart or a line of text: slower than 0.4 screen widths a second for 1 s or more, across a tenth of the screen and 2% more for each second it moves, with no button held and no rest of 0.5 s.
  Counted by the length of its path, a hand jittering on the mouse read as a sweep.
  Counted by its span alone, a hand fidgeting over one row for 10 s read as a sweep.
  A glide is a sweep only once the cursor leaves the spot it stopped at, by 3% of the screen's width.
  A click, typing, or a scroll that starts there first shows a slow trip to that work, and so does the end of the take.
  By speed alone, a slow glide to a field, to a list to scroll, or to the menu bar to stop the take read as a sweep, the same as a glide along a chart.
  Lenses are kept the way shots are: one less than 2 s before the next, 4 s at Smooth, glides into it once it has held 1 s, when the cursor stays within half a view (at the lens's level) between them, and two sweeps are one lens.
  Otherwise a lens ends early to make that room, or the two clash, and the plan keeps the set with the most action.
  Joined by time alone, a burst of clicks across the screen made one lens for 21 s, which flew between the clicks.
- A shot holds still: the camera moves to zoom in, to zoom out, and from one shot into the next, never after the cursor inside a shot.
  Following the cursor inside a zoom swayed the view along a toolbar and whipped it after the hand.
- A shot starts 0.28 s before its first action and zooms out 0.4 s after its last, once it has held its framing for 2.5 s.
  Held 1 s, four shots in ten were over inside 2.6 s: the camera went in and came out before the viewer read what it showed.
  The 2.5 s is a floor for a short burst, not a tail on every shot: kept 2 s after each last action, the view stays on the spot of a dialog its submit just closed, while what the submit did shows elsewhere.
  It zooms out 0.28 s before the cursor sets off out of its view, twice that at Smooth.
  A shot that cannot hold 2.5 s by then starts earlier, as early as the cursor came into its view, or plays wide.
  Out only as the cursor left, the first flick outran the view still zoomed in, and the cursor left the frame.
  Started only before its first action, a burst of clicks the cursor left a moment too soon flipped between a zoom and none.
- A shot too close to the recording's end to zoom out holds to the end, unless the cursor leaves its view first, off to stop the recording.
  Then it zooms out in time, or plays wide when it cannot hold 2.5 s until then.
  Held to the end, the last seconds showed a zoomed frame the cursor had left.
- Two shots in a row glide from one to the next when their middles are within half a view and the cursor goes straight across.
  Otherwise the camera stays out 6 s between them, 8 s at Smooth, and a shot ends early to make that room where it still holds 2.5 s.
  Zoomed out and back in 2 s later, or panned across the screen at the zoom level, the camera reads as erratic.
  Smooth adds the 2 s its moves take longer; at twice the 6 s, shots 8 s apart could not both play.
  Of the shots that clash, the plan keeps the set with the most action in it (weighted interval scheduling), so a lone burst never crowds out the stretch of work after it.
- The plan is timed at the project's animation style, the way the renderer moves the camera: Smooth sets off earlier and moves twice as long.
  Planned at Focused, shots at Smooth held their framing under a second and read as flinches.
- The plan reads the cursor where the cursor path does: every event with a place, clicks included.
  Read from moves alone, a click with no move before it looked like the cursor was elsewhere, and its shot was dropped.
- An auto lens magnifies 2x at least, whatever the auto zoom level.
  At 1.5x a full zoom still frames a whole dialog, but a lens only bends the screen.
- An auto zoom goes as deep as the recording's text needs and no deeper: body text, 13 pt, at 16 px in a 1080p export (`readableLevel` in `scene.ts`), up to 4x.
  Settings' strength picks that size by name: Subtle is 16 px, Balanced 20 px, and Close 26 px (`AUTO_STRENGTH` in `project.ts`).
  A slider of pixel sizes asked a question nobody can answer: which of 16 px and 20 px is better.
  It counts the recording's pixels per point and where the layout puts the screen, so the display's points decide, not its pixels.
  A 27" display at its default scale takes 1.65x, a 16" laptop 1.25x, and a 4K display at one pixel per point 2.45x.
  A fixed 2x pushed a window's form past the frame and zoomed a laptop's text, which read well before the zoom.
  A target of 26 px took a 27" display to 2.65x: a view that deep shows so little of the screen that the cursor leaves it in seconds, so the camera never stays.
  That is why Close is a choice and never the default.
  Depth costs hold time: one 31 s stretch of work stays zoomed for 27 s at 16 px and for 7 s at 26 px.
- A recording whose text needs less than 1.25x (`MIN_LEVEL`) plays wide: its level is 1, and the plan is empty in every style.
  A 14" laptop, a 1080p display, a window, and an iPhone all read at rest.
  Given the shallowest level anyway, a third of recordings moved the camera for text that was already large enough.
  Auto zoom stays on there, and the level says None: off is the user's choice, and a preset carries it.
  Raising Default level from 1 plans the zooms, in Settings' style, and a zoom added by hand takes 1.25x.
  The level belongs to the recording, not the look: a preset neither carries nor sets it, and Default level resets to it.
  An iPhone or iPad records its panel's own pixels, so its scale is its pixels per point (the `capture` skill), and a phone's text reads large.
- A zoomed view holds still while the cursor moves about in a dead zone, half the half view.
  A cursor trip that ends past it carries the view to center where it ends, on a hand's reach (the `motion` skill): the camera sets off with the cursor and lands with it.
  Moved as far along as the cursor was, every slowing of the hand on the way showed as a stutter of the whole picture.
  A trip runs one way, from where the cursor rests or turns back, and a pause under 0.5 s that carries on the same way is part of it.
  Split at that pause, the camera stopped and set off again with the hand, a stutter on every trip down a page and across it.
  A trip shorter than the dead zone goes nowhere, however far from the view it ends: a cursor jittering beside a field that held the view swung the view to it and back on every leg.
  A trip that ends at a click lands on the click's framing, with the places after it that fit; landed on the cursor, the view swung on again as the click came.
  That click's place neither holds the view nor re-frames it while the trip carries the view there: either one jumped the view ahead mid trip, and its speed then ran the view past the screen.
  Held still until the cursor reached the zone's edge, the camera set off half a second late from a view at the screen's edge, and stopped with the cursor a quarter frame off center.
  Against the screen's edge, the dead zone and the focus zone count only how far the view can move.
  Judged by the cursor alone, a toolbar at the top of the screen sat past the dead zone of a view clamped there, so every move and click along it re-centered the view sideways, and the camera swayed left and right.
- A view zoomed in to twice its rest scale may show up to a quarter of its frame past the screen's edge, less the shallower it is, and none at rest.
  Past the edge it shows the project's background, mirrored at the frame's edge: clamped, the edge's pixels smeared into streaks.
  Held inside the screen, a menu bar, a toolbar, or a corner button sat on the frame's edge and was never framed.
  Room enough to center a corner filled three quarters of the frame with background, which read as a broken export.
- The camera sets off for a click or typing 0.28 s before it, twice that at Smooth: an auto zoom starts then, and so does a glide to a new place.
  The cursor leads, and the move lands through the action.
  A camera that is there by the click moves together with the cursor, and then everything stands still for a beat before the click.
- A click or typing place outside the middle of the view, or away from the places the view frames now, moves the action there: the view glides to center it, together with the places after it that fit in one view.
  A view clamped at the screen's edge can reach a place at the side of its frame; judged from the view alone, that place counts as framed.
  A place that is already framed within a fifth of the half view keeps the view still: a re-frame by a sliver reads as the camera twitching before the click.
  While a place holds the view, the cursor on its way there only has to stay in frame.
  A place lets go of the view over the last 0.5 s of its hold; let go at once, the view jumped after a cursor that had gone on.
  A trip out of the frame after a click, or after the typing there ends, lets go of that place as it sets off, and the view rides the trip.
  Held, the view stopped while the cursor left, then the frame's edge dragged it after the cursor in jerks of 100 px a frame.
  A trip that stays in frame keeps the hold: a clicked corner button shows for its second while the cursor heads for the dialog it opened.
  Nudged only far enough to bring it in, a dialog opened from a corner button stays at the side of the frame and cut, and the camera reads as lagging.
  Centering each click on its own pans at every field of a form.
- Manual zooms set target, level, and duration, animated or instant.
- A zoom that starts on the first frame starts zoomed in.
- Vertical output follows the cursor continuously, since the frame is narrower than the source.
  Only square and portrait outputs fill their height this way; a landscape one shows the whole recording at rest.
  The exception is Crop's Fit (`isFit`): the whole recording shows at rest in every shape, and zooms go in and out from there as in a landscape output.
  Cut to the height, a wide recording on 16:9 lost its sides and left no room for the background a preset puts around it.
- Glass loupe magnifies a region in place when a full zoom would move too much of the screen.
  It has no outline; its rim is the edge: the magnification holds almost to it, then the content slows to a stop short of the rim and turns back, so the outer bevel mirrors what lies just inside.
  In the last part of the bevel the content curls back several times faster, so every line that reaches the rim ends in a hook, the way it does in thick glass.
  Content that stands still at the rim smears every stroke that reaches it into a streak to the edge.
  A bevel that squeezes the frame around the lens back to 1x crams too much into a sliver, which aliases into streaks.
  The bevel splits the colors by a share of how far it bends the content; splitting the shown radius instead tears them into rainbows where the content turns back.
  The glass is clear up to its rim and ends in a crisp cut.
  A bevel that blurs what it bends, a wide blur laid over the outer bevel, or an edge that fades into the screen reads as frost on the glass: milky over light UI, smoky over dark.
  White added at the rim rings every dark window, and a rim that lets the screen under it show through shows it twice, a ghost beside what the glass bends.
  The rim rounds toward the viewer: it shades darker and a little warmer on the side turned from the light, and a thin, faint line of light catches the arc facing it.
  That line made brighter or longer reads as an outline.
  An outline all around rings flat UI: darkened, a gray one over light UI; lit, a white one over dark.
  The light comes from straight above, where the window's and the camera's shadows say it is; a lens lit from a corner casts its shadow at odds with theirs.
  Broad specular crescents make the lens read as plastic.
  The lens casts a wide, soft shadow away from the light, darkest under its lower rim and gone two radii out, so it lifts off the screen.
  The shadow's reach follows the brightness of what it falls on: wide on a light page, a contact shadow at the rim on a dark one.
  A wide shadow on dark UI has a handful of levels to cross, and an export shows them as rings tens of px wide (the `banding` skill).
  A dark shadow packed into a short reach reads as a heavy gray crescent, and a faint one leaves the lens flat on the screen.
  That shadow sets the lens off, so the frame around it keeps its brightness.
  A dim that fades out with distance darkens the frame more under a big lens than a small one, and its faint ramp bands into rings in every export.
  Supersampling the rim's curl changes a few hundred pixels of a frame, which does not earn its taps.
- A loupe following the cursor keeps it on the magnifying flat top through the fastest flick: the lens aims ahead by its spring's lag, and a cursor that reaches the edge of what the flat top shows carries the lens along.
  A lens that trails a flick hides the cursor under its glass, then curls it back in at the rim, which reads as a stutter.
- A loupe is picked up off the screen: it lies flat at 1x and 0.78 of its radius, then rises on the glide curve (the `motion` skill), growing and magnifying as it comes up.
  It rises to 2x in 0.34 s, longer the deeper its level, and it goes back down 30% faster.
  On the camera's own curve and time, a lens is half open after 9 frames and reads as sluggish.
  Its glass shows in 0.08 s as it picks up, and dissolves with the move as it goes down.
  Flat glass left on the screen once its magnification is gone shows only its rim: a ring with nothing in it.
  Its shadow darkens with the square of its lift, so it lands last, and drops away from under the rim as it softens.
  A shadow at full strength around glass that is still flat reads as a dark ring that pops in.
  A lens that swells out of a dot, or shows up at full size and full magnification, reads as a glitch, not glass.
- What a lens shows never gets motion blur, so its text reads while it glides along the cursor or magnifies.
  Only the glass smears: its edge, its light, and the cursor moving in it.
  Blurred like the rest of the frame, a lens riding a slow sweep smeared the very tooltip it was there to show, 7 px at 400 px/s.
- A loupe keeps its round shape by default; Liquid, which stretches the glass along its motion, is the user's pick.
- A zoom added by hand takes the type, loupe size, and Liquid the user last picked on any zoom, in every project.
  Auto zooms take their type from Settings' style, and their lenses the size and Liquid last picked.
  A size or Liquid picked on a lens while the last type picked is a full zoom, such as on an auto lens, leaves it a full zoom.
  Taken as a pick of the loupe type, resizing one auto lens turned every later shot into a lens.
- A loupe appears by growing its magnification from 1 with its content opaque; fading its content in shows the screen twice, magnified over unmagnified.
- Zooms may overlap, and none of them wins: overlapping zooms combine.
  The camera takes the deepest level on and keeps every targeted point, and the followed cursor, in frame; it backs out to fit them, never past the shallowest zoom on.
- Every camera move, in, out, or to a new framing, runs on the camera curve (the `motion` skill), longer the further the framing moves: 0.6 s for a 2x zoom in or out at Focused, 90% there by 0.33 s, and twice that at Smooth.
  It sets off from rest; on ease-out the whole picture jumps to full speed in the first frame, which reads as a jolt.
  Any other jump of the framing, more than a twentieth of the half view in one step, glides there too: a spring given a step sets off at full pull in one frame.
  A move that sets off while the camera moves carries its speed, which dies out short of the screen's edge, the faster the less room is left.
  Carried on, a pan into a framing at the edge ran 15% of the view past the screen and came back; clamped at the edge, it stopped dead.
  Keeping the cursor in frame never drags a moving view further past the screen than the move itself takes it.
  Slower still, the move is under way well after the click it serves, and the video reads as slow.
  A spring as stiff as a snappy zoom in, given a change of framing as one step, whips a pan across the zoomed screen half way in a tenth of a second, which reads as a jump.
- A camera move is one zoom about the point that stays put on screen, in log scale, so the screen flows under the camera.
  Every view on the way lies between the first and the last, so none needs clamping to the screen.
  Clamped to the screen frame by frame instead, a zoom in at a corner hits the corner in a few frames and then only grows out of it, which reads as stiff.
- A zoom on the cursor taking over from one that already followed it carries on from where the view was.
  Re-aiming at the cursor there lurches the view across the seam for no reason the viewer can see.
- A view that starts following the cursor from a framing elsewhere glides to it, and holds the cursor in frame only once it is in view.
  Pulling the view to the cursor at once snaps it across the screen in a single frame.
  A loupe over a full zoom magnifies the zoomed view.
  Loupes on different targets show as separate lenses; loupes on one target share one lens at the largest size and deepest level.
- Loupes back to back, or less than a second apart, share one lens: it glides to the next target and into the next level, size, and shape on the curve.
  Fading one lens out and the next in at another spot reads as two unrelated effects.
- Zoomed text stays sharp: capture at native resolution, and past the source pixel density the compositor redraws what the frame shows with a small network trained on UI text (the `compositor` skill).
  Bilinear past 1:1 smears every glyph edge, and an area recording narrower than the export sits past 1:1 before any zoom: 1526 px wide at 1440p shows each recording px over 1.7 output px.

Done when the zoomed view moves smoothly, keeps the cursor in frame, and keeps every clicked element whole.
