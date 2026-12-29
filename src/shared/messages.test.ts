import { test } from 'node:test'
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ENGLISH, speak, type Catalog } from './i18n.ts'
import { localized, MESSAGES, sentences } from './messages.ts'

/** A literal with its holes empty, in Rust and in TypeScript: “{path} already exists.” is “{} already exists.” */
const bare = (s: string) => s.replace(/\$?\{[^{}]*\}/g, '{}')
const ROOT = join(import.meta.dirname, '../..')
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8')
const speaking = (catalog: Catalog) => speak(() => ({ ...ENGLISH, locale: 'pl', catalog }))

/** The prose in the addon's string literals, tests left out. */
function addon(): string[] {
  const out: string[] = []
  for (const f of globSync('native/src/**/*.rs', { cwd: ROOT, exclude: ['**/tests.rs'] })) {
    const src = read(f).split(/#\[cfg\(test\)\]\s*\n\s*mod /)[0]
    for (const m of src.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|r#"([\s\S]*?)"#|"((?:\\[\s\S]|[^"\\])*)"|'(?:\\.|[^'\\])'/g)) {
      const s = (m[1] ?? m[2] ?? '').replace(/\\\n\s*/g, '').replaceAll('\\"', '"')
      if (/[A-Za-z]{2}/.test(s) && /\S \S/.test(s.trim())) out.push(bare(s))
    }
  }
  return out
}

const ENGINE = globSync('src/engine/**/*.ts', { cwd: ROOT, exclude: ['**/*.test.ts', 'src/engine/transcript/**'] }) // the transcript's go to agents
/** The errors the engine, the player, and a project's migration throw. */
function thrown(): string[] {
  const out: string[] = []
  for (const f of [...ENGINE, 'src/shared/migrate.ts', 'src/lib/player.svelte.ts'])
    for (const m of read(f).matchAll(/\b(\w*Error|super)\(\s*(?:(['"])((?:\\.|(?!\2).)*)\2|`([^`]*)`)/g)) out.push(bare(m[3] ?? m[4]) + (m[1] === 'readError' ? ': {}' : ''))
  return out
}

/** Every step the export waits for, by the name a stall gives. */
const steps = [...new Set(read('src/engine/export/index.ts').split('\n').filter((l) => /\bwatch\(/.test(l)).flatMap((l) => Array.from(l.matchAll(/, '([A-Za-z ]+)'/g), (m) => m[1])))]
const files = (fn: string) => Array.from(read('src/engine/export/index.ts').matchAll(new RegExp(`\\b${fn}\\([^']*'([a-z ]+)'\\)`, 'g')), (m) => m[1])

/** Literals that are said with a part of their own: every way they read. */
const JOINED: Record<string, string[]> = {
  'The {} “{}” did not start.': ['camera', 'iPhone or iPad', 'microphone'].map((w) => `The ${w} “x1” did not start.`),
  'The {} “{}” did not start. Another app may be using it.': ['camera', 'iPhone or iPad'].map((w) => `The ${w} “x1” did not start. Another app may be using it.`),
  '{} Your recording is safe up to that point.': ['Screen capture stopped: x1. Your recording is safe up to that point.'],
  '{} The recording was stopped and saved.': ['Grip hit an internal error. The recording was stopped and saved.'],
  '{} The recording': ['Grip hit an internal error. The recording was saved from what was written.'],
  '{} was saved from what was written.': [],
  'The microphone “{}” is sending no sound.{}': ['The microphone “x1” is sending no sound. Is it muted?'],
  'system.m4a: {}': ['system.m4a: x1', 'mic.m4a: x1'],
  'Could not read the {} ({}).': files('read').filter((w) => w !== 'face track').map((w) => `Could not read the ${w} (x1).`), // an export goes on without the face track
  'Could not read the {} ({}): {}': files('video').map((w) => `Could not read the ${w} (x1): x1`),
  'The {} stopped responding.': steps.filter((w) => w !== 'render cache').map((w) => `The ${w} stopped responding.`), // and without its cache
  '{} uses {}, which this Mac cannot decode': ['x1 audio', 'an unknown audio format', 'x1 video', 'an unknown video format'].map((w) => `x1 uses ${w}, which this Mac cannot decode`),
  '{} was saved by a newer version of Grip. Update Grip to open it.': ['“x1”', 'This project'].map((w) => `${w} was saved by a newer version of Grip. Update Grip to open it.`),
}
/** Written past the scan: readError() in src/engine/media/index.ts. */
const MORE = ['x1 is missing. Its project may have been moved or deleted.']

/** English in the sources that nobody reads in the interface, or that only a bug can show. */
const KEPT = [
  // Said another way: electron/shell/errors.ts knows a full disk.
  'Not enough disk space to record: {} free, at least 1 GB is needed.',
  // A cancel, which nothing shows.
  'Camera analysis was cancelled.', 'Transcription cancelled', 'Voice enhancement cancelled', 'Voiceover cancelled',
  // Logged only: making a cut-off recording whole at launch, the wallpaper behind the picker, a wallpaper or mask that did not load.
  'It was cut off before its header was written', 'Damaged movie fragment', 'Bad path', 'This file cannot be recovered', 'Recovering the recording stopped making progress',
  'Recovery failed', 'No screen recording could be recovered.', 'No wallpaper is on screen.', '{} {}',
  // A bug.
  'The folder for {} does not exist.', 'camera analysis stopped unexpectedly', 'voice enhancement stopped unexpectedly', 'Voice model stopped', 'Voice model crashed', 'Not a surface.',
  'Microphone already stopped', 'Bad settings URL', 'Could not open System Settings', 'Audio format error', 'This target does not use ScreenCaptureKit', 'invalid camera path',
  'Compositor shader: ', 'Cannot render a {}x{} frame.', 'GIF size {}x{} is out of range', 'GIF has no frames', 'The MP4 header was not written.', 'The GIF size probe failed.',
  'The audio engine returned {} Hz audio, expected {} Hz.', 'The video encoder put a frame in the wrong chunk: {} at {} s as packet {} of frames {}-{}.',
  'MP4 fix-up: no {} box', 'MP4 fix-up: expected one audio edit', 'MP4 fix-up: no audio track', 'stretch seek window too long', 'stretch block too long',
  'renderAudio: empty or reversed range {}..{}', 'Mixer has no plan', "Grip can't upgrade projects from format {}.", 'Invalid project: {}.',
  // No message: a TypeScript type, a key macOS reads, a part of a message above, a display's name that nothing shows.
  "'built-in' | 'external' | 'continuity' | 'ios'", '(progress: number) => void', '((press: KeyPress) => void) | null', 'Display Identifier', 'Current Space',
  '” did not start.', 'iPhone or iPad', '{} GB', 'Built-in Display', 'Display {}',
]

test('every message of the addon and the engine that reaches a person has its translation', () => {
  const sources = new Set([...addon(), ...thrown()])
  const used = new Set<string>()
  speaking(new Proxy({}, { get: (_, key: string) => (used.add(key), key.startsWith('{first}') ? undefined : `«${key}»`) }))
  /** What of a message stays English. */
  const left = (message: string) => {
    let s = localized(message)
    for (let was = ''; was !== s; ) [was, s] = [s, s.replace(/«[^«»]*»/g, '')]
    return s.replace(/\bx1\b/g, '').trim()
  }
  const missed = [...sources].filter((s) => !KEPT.includes(s) && (JOINED[s] ?? [s.trim().replaceAll('{}', 'x1')]).some(left))
  const more = MORE.filter(left)
  speak(() => ENGLISH)
  assert.deepEqual([...missed, ...more], [], 'add each to src/shared/messages.ts, or to KEPT when nobody reads it')
  assert.deepEqual(MESSAGES.filter((m) => !used.has(m)), [], 'no source says these any more')
  assert.deepEqual([...KEPT, ...Object.keys(JOINED)].filter((s) => !sources.has(s)), [], 'the lists above are out of date')
})

test('in English every message says itself, whatever its values hold', () => {
  const values: Record<string, string> = { size: '1.5 GB', seconds: '12.345', mb: '25', track: 'mic.m4a', permission: 'Camera', reason: 'Disk #1 ✨ failed. Try again (-50)' }
  for (const m of MESSAGES) {
    const text = m.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? 'Demo #1 ✨ café: {name}')
    assert.equal(localized(text), text)
  }
  for (const text of ['', 'Something else.', 'Two  spaces. A line\nand another.', 'ENOENT: no such file or directory, open ‘/a. b’']) assert.equal(localized(text), text)
})

test('joined messages are each said, and a translated text or macOS’s own stays', () => {
  speaking({
    'Some tracks could not be saved.': 'Nie zapisano części ścieżek.',
    '{track}: {reason}': '{track}: {reason}',
    'No audio was captured.': 'Nie nagrano dźwięku.',
    'Camera: {reason}': 'Kamera: {reason}',
    'The camera did not deliver any video.': 'Kamera nie dała obrazu.',
    'Screen capture stopped: {reason}': 'Przechwytywanie stanęło: {reason}',
    'Your recording is safe up to that point.': 'Nagranie do tej chwili jest bezpieczne.',
    'Disk space is low ({size} free). The recording stops and saves itself before the disk is full.': 'Mało miejsca (wolne {size}).',
    '{path} already exists.': '{path} już istnieje.',
    'Could not read the cleaned voice: {reason}': 'Nie odczytano głosu: {reason}',
  })
  const said: Array<[string, string]> = [
    ['Some tracks could not be saved. mic.m4a: No audio was captured. Camera: The camera did not deliver any video.', 'Nie zapisano części ścieżek. mic.m4a: Nie nagrano dźwięku. Kamera: Kamera nie dała obrazu.'],
    ['Screen capture stopped: The stream broke. Your recording is safe up to that point.', 'Przechwytywanie stanęło: The stream broke. Nagranie do tej chwili jest bezpieczne.'],
    ['Disk space is low (1.5 GB free). The recording stops and saves itself before the disk is full.', 'Mało miejsca (wolne 1,5 GB).'],
    ['The stream broke. /a #1/x.mp4 already exists.', 'The stream broke. /a #1/x.mp4 już istnieje.'],
    ['Could not read the cleaned voice: {reason}', 'Nie odczytano głosu: {reason}'],
    ['Nie nagrano dźwięku.', 'Nie nagrano dźwięku.'],
  ]
  const got = said.map(([text]) => localized(text).replaceAll('\u00a0', ' '))
  speak(() => ENGLISH)
  assert.deepEqual(got, said.map(([, want]) => want))
})

test('sentences stand together as the language writes them, and what stays English keeps its own spaces', () => {
  speaking({ '{first} {second}::two sentences': '{first}{second}', 'Some tracks could not be saved.': '一部のトラックを保存できませんでした。' })
  const got = [sentences('甲。'), sentences('甲。', '乙。', '丙。'), localized('Some tracks could not be saved. The stream broke. It is gone.')]
  speak(() => ENGLISH)
  assert.deepEqual(got, ['甲。', '甲。乙。丙。', '一部のトラックを保存できませんでした。The stream broke. It is gone.'])
  assert.equal(sentences('A.', 'B.', 'C.'), 'A. B. C.')
})
