// Errors and warnings made where no language is known: in the Rust addon (native/src), in the workers, and in the
// engine, which stays free of the reader's language (pure render). They travel and are logged in English, and
// localized() says them in the reader's language where they are shown: electron/shell/errors.ts, the shell's
// alerts and notifications, src/lib/ipc.ts, the player. messages.test.ts reads the sources and fails on a
// message that is not here.
import { bytes, number, t } from './i18n.ts'
import { accessibilityRow } from './permission.ts'

/** Every such message as its source writes it, with a {name} for each value. {reason} is a message of its own,
 *  often macOS's. `t` only marks the text as a key for scripts/i18n.ts: localized() looks it up. */
const table = (t: (text: string) => string) => [
  // The recorder: why it does not start (native/src/capture, camera.rs, writer.rs)
  t('The project folder does not exist: {path}'),
  t('Cannot write to {path}: {reason}'),
  t('This project already has a recording.'),
  t('Grip hit an internal error.'),
  t('Screen capture did not start: {reason}'),
  t('Timed out waiting for screen capture'),
  t('Screen content is unavailable'),
  t('Timed out listing screen content'),
  t('That window is no longer open.'),
  t('That display is no longer connected.'),
  t('The selected area is too small to record.'),
  t('That app cannot be controlled.'),
  t('Grip could not move that window.'),
  t('The selected area is empty.'),
  t('Could not encode the screenshot.'),
  t('The screenshot failed.'),
  t('Timed out taking the screenshot.'),
  t('{path} already exists.'),
  t('Invalid path: {path}'),
  t('MPEG-4 writing is unavailable'),
  t('AVFoundation media type missing'),
  t('The encoder does not support these settings on this Mac'),
  t('Cannot add a track to the recording file'),
  t('The camera “{name}” did not start.'),
  t('The iPhone or iPad “{name}” did not start.'),
  t('The microphone “{name}” did not start.'),
  t('Another app may be using it.'),
  t('That iPhone or iPad is not connected.'),
  t('That device is not an iPhone or iPad screen.'),
  // Permissions (native/src/permissions.rs)
  t('Grip needs {permission} permission. Turn it on in System Settings > Privacy & Security > {permission}.'),
  // The recorder: what it goes on without
  t('Recording without the microphone.'),
  t('Recording without the camera: {reason}'),
  t('The selected microphone is not connected.'),
  t('No microphone is connected.'),
  t('Cannot use the microphone: {reason}'),
  t('The microphone is in use by another app or unavailable.'),
  t('The microphone “{name}” could not be opened.'),
  t('The microphone “{name}” was disconnected. The recording goes on without it.'),
  t('The microphone “{name}” is sending no sound.'),
  t('Is the lid closed?'),
  t('Is it muted?'),
  t('The microphone track could not be written: {reason}'),
  t('That camera is not connected.'),
  t('The camera is in use and cannot be recorded right now.'),
  t('The camera cannot deliver video right now.'),
  t('That is an iPhone or iPad screen, not a camera.'),
  t('That camera reports no video formats.'),
  t('The camera “{name}” was disconnected. The recording goes on without it.'),
  t('The camera “{name}” stopped. The recording goes on without it.'),
  t('The cursor, clicks, and keys are not recorded: {reason}'),
  t('Could not start input recording: {reason}'),
  t('Could not create {path}: {reason}'),
  t('Keystrokes are not recorded: allow Grip in System Settings > Privacy & Security > {permission}.'),
  t('Keystrokes and scrolling are not recorded: allow Grip in System Settings > Privacy & Security > {permission}.'),
  t('Keystrokes and scrolling are not recorded: macOS did not start Grip’s input listener in time.'),
  t('Keystrokes are no longer recorded: allow Grip again in System Settings > Privacy & Security > {permission}.'),
  t('System audio is not recorded right now.'),
  t('The sound of the iPhone or iPad is not recorded: {reason}'),
  t('Disk space is low ({size} free). The recording stops and saves itself before the disk is full.'),
  // The recorder: how a recording ended
  t('The disk is almost full, so the recording was stopped and saved.'),
  t('Writing the recording failed'),
  t('Writing the recording failed: {reason}'),
  t('Writing the recording failed, so it ends early.'),
  t('The recording was stopped and saved.'),
  t('The recording was saved from what was written.'),
  t('The recording could not be saved yet. Grip tries again the next time you open the app.'),
  t('Nothing was recorded.'),
  t('Your recording is safe up to that point.'),
  t('The display was disconnected.'),
  t('The window was closed.'),
  t('The iPhone or iPad was disconnected.'),
  t('Screen capture stopped: {reason}'),
  t('Some tracks could not be saved.'),
  t('{track}: {reason}'),
  t('Input events: {reason}'),
  t('Camera: {reason}'),
  t('Some input events were lost: the disk stayed full.'),
  t('Could not write input events: {reason}'),
  t('disk full'),
  t('Could not save a cursor image: {reason}'),
  t('PNG encoding failed'),
  t('No audio was captured.'),
  t('Timed out finishing the recording file'),
  t('No video frames were recorded.'),
  t('The iPhone or iPad sent no picture. Unlock it and keep its screen on.'),
  t('The camera did not deliver any video.'),
  t('No voiceover is recording.'),
  // The camera analysis, the voice pass, and the transcript (native/src/camera/analyze.rs, voice.rs, transcript.rs, reader.rs)
  t('Could not write the face track: {reason}'),
  t('The camera recording is missing.'),
  t('The camera file has no video track.'),
  t('Could not read the camera video.'),
  t('Vision failed: {reason}'),
  t('Vision returned no person matte.'),
  t('Out of memory for the matte.'),
  t('Could not write the matte.'),
  t('The camera video has no frames.'),
  t('Could not save the voice track: {reason}'),
  t('Could not save the cleaned voice: {reason}'),
  t('Could not read the cleaned voice: {reason}'),
  t('Could not load the voice model: {reason}'),
  t('Voice model failed: {reason}'),
  t('Could not load the speech detector: {reason}'),
  t('Speech detection failed: {reason}'),
  t('Could not load the speech model: {reason}'),
  t('Speech recognition failed: {reason}'),
  t('Audio file not found: {path}'),
  t('This recording has no audio track'),
  t('Could not read {path}: {reason}'),
  t('Could not decode the audio in {path}'),
  // The encoder (native/src/encode.rs)
  t('{step} failed ({code})'),
  t('The encoder has no pixel buffer pool.'),
  t('Could not allocate a frame for the encoder.'),
  t('The video encoder failed ({code}).'),
  t('The video encoder refused {key} ({code})'),
  t('The pixel transfer refused {key} ({code})'),
  // The engine's media, audio, and renderer (src/engine)
  t('{name} is missing. Its project may have been moved or deleted.'),
  t('{name} has no video track'),
  t('{name} has no audio track'),
  t('{name} uses {codec} video, which this Mac cannot decode'),
  t('{name} uses {codec} audio, which this Mac cannot decode'),
  t('{name} uses an unknown video format, which this Mac cannot decode'),
  t('{name} uses an unknown audio format, which this Mac cannot decode'),
  t('Could not open {name}: {reason}'),
  t('Could not decode {name} at {seconds} s: {reason}'),
  t('The time-stretch engine failed to load'),
  t('Audio engine crashed: {reason}'),
  t('This Mac cannot render video: WebGPU is not available.'),
  t('This Mac cannot render video: no GPU is available.'),
  t('Could not start GPU rendering on this canvas.'),
  t('Rendering stopped because the GPU was reset ({reason}). Reopen the project to continue.'),
  // The export (src/engine/export)
  t('Could not read the input events ({file}).'),
  t('Could not read the transcript ({file}).'),
  t('Could not read the voiceover transcript ({file}).'),
  t('Could not read the screen recording ({file}): {reason}'),
  t('Could not read the camera recording ({file}): {reason}'),
  t('Could not read the camera matte ({file}): {reason}'),
  t('This Mac cannot encode {codec} video.'),
  t('Nothing to export: the timeline is empty.'),
  t('The hardware video encoder stopped responding, and this Mac has no software encoder for this format. Export as H.264, or restart your Mac.'),
  t('This GIF cannot fit under {mb} MB. Shorten it, lower the frame rate, or allow a larger size.'),
  t('GIF encoding failed: {reason}'),
  t('GIF encoder crashed: {reason}'),
  t('The renderer stopped responding.'),
  t('The video encoder stopped responding.'),
  t('The audio engine stopped responding.'),
  t('The audio encoder stopped responding.'),
  t('The GIF encoder stopped responding.'),
  t('The muxer stopped responding.'),
  // The preview (src/lib/player.svelte.ts)
  t('The preview engine stopped ({reason}).'),
  t('Face follow is unavailable: {file} could not be read.'),
  t('Audio output is unavailable, playing without sound ({reason})'),
  // Opening a project (src/shared/migrate.ts)
  t('This is not a Grip project file.'),
  t('“{name}” was saved by a newer version of Grip. Update Grip to open it.'),
  t('This project was saved by a newer version of Grip. Update Grip to open it.'),
]
export const MESSAGES = table((text) => text)

/** What a value looks like, where any text would match too much. */
/** The addon's word for each permission, and the name of its row in System Settings on this Mac. */
const PERMISSIONS: Record<string, () => string> = {
  'Screen Recording': () => t('Screen & System Audio Recording'),
  'Screen & System Audio Recording': () => t('Screen & System Audio Recording'),
  Accessibility: accessibilityRow,
  Microphone: () => t('Microphone', 'macOS permission'),
  Camera: () => t('Camera', 'macOS permission'),
}
const SHAPES: Record<string, string> = { reason: '.*', track: '\\w+\\.m4a', permission: Object.keys(PERMISSIONS).join('|') }
/** Matches a message and reads its values. One that begins it never reaches back into the sentence before. */
const pattern = (text: string) => {
  const literal = text.replace(/[.*+?^$()|[\]\\]/g, '\\$&')
  const read = new Set<string>() // a value said twice is read the first time
  const values = literal.replace(/\{(\w+)\}/g, (_, name, at) => {
    const group = read.has(name) ? ':' : `<${name}>`
    read.add(name)
    return `(?${group}${SHAPES[name] ?? (at ? '.+?' : '(?:(?![.?!] ).)+?')})`
  })
  return new RegExp(`^${values}$`, 's')
}
const plainLength = (text: string) => text.replace(/\{\w+\}/g, '').length
/** The one that says the most first: “Could not read the cleaned voice: …” before “Could not read {path}: …”. */
const PATTERNS = MESSAGES.toSorted((a, b) => plainLength(b) - plainLength(a)).map((text) => ({ text, re: pattern(text) }))

/** How a value reads; any other name shows as it came. */
const VALUES: Record<string, (v: string) => string> = {
  reason: (v) => localized(v),
  size: (v) => bytes(parseFloat(v) * 1e9), // "1.5 GB"
  seconds: (v) => number(Number(v), { maximumFractionDigits: 3 }),
  mb: (v) => number(Number(v)),
  permission: (v) => PERMISSIONS[v](),
}
const lookup = t as (text: string, vars: Record<string, string>) => string

function known(message: string): string | undefined {
  for (const { text, re } of PATTERNS) {
    const m = re.exec(message)
    if (m) return lookup(text, Object.fromEntries(Object.entries(m.groups ?? {}).map(([name, v]) => [name, VALUES[name]?.(v) ?? v])))
  }
}

/** `text` in the reader's language. The addon joins messages ("Some tracks could not be saved. Camera: …"), so it
 *  goes by the longest run of sentences that is one. What is no message here, such as macOS's own words or a text
 *  that is translated already, stays as it is. */
export function localized(text: string): string {
  const all = text.split(/(?<=[.?!] )/)
  const out: string[] = []
  let kept = false // the last of `out` stays as it came, and so does its space before another such one
  for (let i = 0; i < all.length; ) {
    let end = all.length
    let hit: string | undefined
    while (end > i && (hit = known(all.slice(i, end).join('').replace(/(?<=[.?!]) $/, ''))) === undefined) end--
    out.push(hit ?? (kept ? out.pop() : '') + all[i])
    kept = hit === undefined
    i = kept ? i + 1 : end
  }
  return sentences(...out.map((s) => s.replace(/(?<=[.?!]) $/, '')))
}

/** Sentences one after another. What stands between two is a string too: Chinese and Japanese put no space there. */
export const sentences = (...all: string[]) => all.reduce((first, second) => t('{first} {second}', { first, second }, 'two sentences'))
