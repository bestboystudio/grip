---
name: projects
description: Project bundles, presets, and their lifecycle. Use when changing the project format, saving, autosave, migrations, recovery, video import, presets, or Finder previews.
---

# Projects

Project files, presets, and their lifecycle.

- A project is a bundle: raw sources, event stream, a versioned edit document, and a thumbnail.
- Save atomically (write a temp file, then rename), autosave, and keep the previous version as a backup.
- Migrate older schemas forward without loss; an older app refuses newer projects with a clear message.
- An interrupted recording becomes a recoverable project on the next launch.
- Voiceover takes live in the bundle's voiceovers/ folder, each `<id>.m4a` with its voice track and words beside it, listed in sources.takes.
  Deleting a voiceover keeps its take, so undo brings it back.
- A take is pending in project.json from its first second until the editor saved its items.
  A crash, a power loss, or a window closed mid-take loses at most its last second: the next open makes the file whole and places it where it was recorded.
- A new project with a taken name gets a unique name, and Remove moves the project to the Trash.
- Import any .mp4 or .mov as a project; features that need event data degrade gracefully.
- A screenshot (.png) becomes a still project: its screen is the image, the same at every time of a nominal second (`isStill`).
  Its editor shows only Presets and Background, no timeline, and Copy and Save render the look at the screenshot's own pixels (`nativeHeight`).
  Its shapes (`Project.shapes`) are data on the image as taken, in its points: the editor draws, moves, and bends them, and the still's frame source paints them for preview and export alike.
  A screenshot card's Edit makes its project once and opens that one again after, since a second project per Edit read as lost edits.
- Presets are portable files that bundle their assets, with a default fallback for a missing asset.
- A preset is shown on the project's own frame before it is applied: thumbnails and a hover preview, through the one compositor.
- A preset carries the look: a new recording starts with its camera corner, and applying one to a project keeps the corner the project has.
- A project remembers the preset its look came from, so changes since show as edited, with Update and Revert.
  A preset keeps its assets under content-addressed names that end in the file's own name, and saving one points the project at those copies, so the look it just saved reads as in use, not edited.
- One preset can be the look new recordings start with; a deleted one leaves the default look.
- Finder and Quick Look previews, recent projects, and reopening at the saved playhead.
- The bundle a recording still writes never opens and is not in the recent list (`liveRecording`, from its `recording` or `saving` work): opening it repaired files mid-write and saved a project of its first seconds.
  Every open goes through `openBundle`'s guard: Finder, `grip://open`, a Dock drop, the agents' tools.
- Compare bundle paths with `canonical()` (`realpathSync.native`), never with `===` or NFC alone: APFS finds a name in any case and either Unicode form.
  A name renamed away this session stays taken for new bundles, so a stale save that follows the rename never reaches a stranger.
- `projects:open` reads in the write queue (`locked`), so a reload or an agent's edit never hands the editor a stale project.
- A failed save retries every 5 s, and nothing writes after Move to Trash (`doc.gone`).

Done when killing the app at any instant during save, recording, or export leaves every project openable.
