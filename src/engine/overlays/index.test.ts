import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createProject, type Aspect, type Clip, type Project, type Transcript } from '../../shared/project.ts'
import type { InputEvent, Modifier } from '../../shared/events.ts'
import { removeSourceRange, setSpeed, timeMap } from '../../shared/timemap.ts'
import { captionCues } from '../transcript/index.ts'
import { prepare, sceneAt, type SceneInput } from '../scene.ts'
import { breakLines, captionAt, classifyKey, CLICK_FX, clicksAt, drawOverlays, keystrokesAt, maxLineChars } from './index.ts'
import { easeOut } from '../motion/spring.ts'

const key = (t: number, k: string, mods: Modifier[] = [], hold = 0.08): InputEvent[] => [
  { t, type: 'key', down: true, key: k, code: 0, mods },
  { t: t + hold, type: 'key', down: false, key: k, code: 0, mods },
]
const click = (t: number, x: number, y: number): InputEvent => ({ t, type: 'down', x, y, button: 'left' })

const SPEECH = 'Hi! Um, so today I want to show you how to create a new project. First you click on the project name field and type a name. Then you hit create, and that is basically it.'
function transcript(): Transcript {
  return { language: 'en', words: SPEECH.split(' ').map((text, i) => ({ start: 0.5 + i * 0.3, end: 0.5 + i * 0.3 + 0.24, text, filler: text === 'Um,' })) }
}

function input(clips?: Clip[], width = 1920, height = 1080, events: InputEvent[] = [], aspect: '16:9' | '9:16' = '16:9'): SceneInput {
  const project = createProject('Demo #1 ✨ café', { duration: 30, screen: { file: 'sources/screen.mp4', width: 2880, height: 1800, fps: 30, scale: 2 } })
  if (clips) project.clips = clips
  project.style.aspect = aspect
  project.style.captions.visible = true
  project.style.captions.mode = 'word'
  return { project, events, transcript: transcript(), width, height }
}

test('classifyKey: shortcuts in macOS order, typing hidden, fn only when meant', () => {
  assert.deepEqual(classifyKey('p', ['⌘', '⇧']), { keys: ['⇧', '⌘', 'P'], bare: false })
  assert.deepEqual(classifyKey('k', ['⌘', '⌥', '⇧', '⌃']), { keys: ['⌃', '⌥', '⇧', '⌘', 'K'], bare: false })
  assert.equal(classifyKey('L', ['⇧']), 'typing')
  assert.equal(classifyKey('ą', ['⌥']), 'typing') // Polish ⌥a
  assert.equal(classifyKey('Space', []), 'typing')
  assert.deepEqual(classifyKey('Space', ['⌘']), { keys: ['⌘', 'Space'], bare: false })
  assert.deepEqual(classifyKey('Return', []), { keys: ['↩'], bare: true })
  assert.deepEqual(classifyKey('↓', ['fn']), { keys: ['↓'], bare: true }) // macOS flags arrows with fn
  assert.deepEqual(classifyKey('F5', ['fn']), { keys: ['F5'], bare: true })
  assert.deepEqual(classifyKey('e', ['fn']), { keys: ['fn', 'E'], bare: false })
  assert.deepEqual(classifyKey('1', ['⌘']), { keys: ['⌘', '1'], bare: false })
  assert.equal(classifyKey('⌘', ['⌘']), null) // a modifier on its own
  assert.equal(classifyKey('', ['⌘']), null) // unmapped key on a non-Latin layout
})

test('keystrokes: grouping, repeats, typing, secure input, cuts, stacking', () => {
  const events: InputEvent[] = [
    // typing with a ↩ inside: nothing shows
    ...[...'hello'].flatMap((c, i) => key(1 + i * 0.1, c)),
    ...key(1.5, '↩'),
    // ⌘Z three times: one group, ×3
    ...key(4, 'z', ['⌘']), ...key(4.4, 'z', ['⌘']), ...key(4.8, 'z', ['⌘']),
    // ↓ held for 2 s with key repeat: one group, count 1, visible until release + linger
    { t: 8, type: 'key', down: true, key: '↓', code: 0, mods: ['fn'] },
    ...Array.from({ length: 50 }, (_, i): InputEvent => ({ t: 8.5 + i * 0.03, type: 'key', down: true, key: '↓', code: 0, mods: ['fn'] })),
    { t: 10, type: 'key', down: false, key: '↓', code: 0, mods: ['fn'] },
    // password field
    { t: 13, type: 'secure', on: true }, ...key(13.5, 'v', ['⌘']), { t: 14, type: 'secure', on: false },
    // isolated ⎋
    ...key(16, 'Escape'),
    // inside a cut (20-22), and gone before the footage after it
    ...key(20.2, 'p', ['⌘']),
    // a key-up lost (pause, torn file): the next press still shows
    { t: 26.5, type: 'key', down: true, key: 's', code: 0, mods: ['⌘'] }, ...key(29, 's', ['⌘']),
    // four quick shortcuts: stack of at most three
    ...key(24, 'a', ['⌘']), ...key(24.3, 'c', ['⌘']), ...key(24.6, 'v', ['⌘']), ...key(24.9, 'n', ['⌘']),
  ]
  events.sort((a, b) => a.t - b.t)
  const p = prepare(input([{ id: 'a', start: 0, end: 20, speed: 1, volume: 1 }, { id: 'b', start: 22, end: 30, speed: 1, volume: 1 }], 1920, 1080, events))
  const at = (t: number) => keystrokesAt(p.overlays, t)
  const all = new Set<string>()
  for (let t = 0; t < 28.5; t += 1 / 30) for (const k of at(t)) if (k.opacity > 0) all.add(k.keys.join(''))
  assert.deepEqual([...all].sort(), ['⌘A', '⌘C', '⌘N', '⌘S', '⌘V', '⌘Z', '↓', '⎋'].sort())
  assert.equal(at(27).at(-1)!.age < 1e-9, true) // source 29 -> output 27: shown as a fresh press

  const z = at(5).find((k) => k.keys.join('') === '⌘Z')!
  assert.equal(z.count, 3)
  assert.ok(Math.abs(z.age - 0.2) < 1e-9)
  const first = at(4.1).find((k) => k.keys.join('') === '⌘Z')! // counts only the presses made so far
  assert.ok(first.count === 1 && Math.abs(first.age - 0.1) < 1e-9, `${first.count} ${first.age}`)
  const down = at(10.5)
  assert.equal(down.length, 1)
  assert.equal(down[0].count, 1)
  assert.equal(down[0].opacity, 1) // still on screen 0.5 s after a 2 s hold
  assert.equal(at(10 + 1.2 + 0.31).length, 0) // gone after linger + fade
  assert.equal(at(13.6).length, 0)
  // output 23.5 = source 25.5: four shortcuts pressed, the oldest pushed out of the three-high stack
  const stack = at(23.5)
  assert.equal(stack.at(-1)!.keys.join(''), '⌘N')
  assert.equal(stack.filter((k) => k.opacity > 0.01).length, 3)
  const ys = stack.map((k) => k.y)
  assert.deepEqual([...ys].sort((a, b) => a - b), ys, 'newest at the bottom')
})

test('keystrokes: a shortcut cut out shows over the footage kept after it, as it showed there before the cut', () => {
  // Cut 10-12. ⌘P at 10.2 is gone by 11.78; ⌘C at 11.9 still shows at 12; ⌘X at 11.6 joins the ⌘X just before the cut.
  const events = [...key(9.9, 'x', ['⌘']), ...key(10.2, 'p', ['⌘']), ...key(11.6, 'x', ['⌘']), ...key(11.9, 'c', ['⌘'])]
  const p = prepare(input([{ id: 'a', start: 0, end: 10, speed: 1, volume: 1 }, { id: 'b', start: 12, end: 30, speed: 1, volume: 1 }], 1920, 1080, events))
  const at = (t: number) => keystrokesAt(p.overlays, t)
  const named = (t: number) => Object.fromEntries(at(t).map((k) => [k.keys.join(''), k]))
  for (let t = 9; t < 13; t += 1 / 60) assert.ok(!named(t)['⌘P'], `⌘P at ${t}`)
  assert.deepEqual(Object.keys(named(9.99)), ['⌘X']) // nothing carried shows before the cut
  assert.equal(named(9.99)['⌘X'].count, 1)
  const { '⌘X': x, '⌘C': c } = named(10.06)
  assert.ok(x.count === 2 && Math.abs(x.age - 0.46) < 1e-9, `${x.count} ${x.age}`)
  assert.ok(Math.abs(c.opacity - easeOut(0.5)) < 1e-9 && Math.abs(c.age - 0.16) < 1e-9, `⌘C enters at the cut, pressed before it: ${c.opacity} ${c.age}`)
})

test('keystrokes and clicks: footage that plays again shows again what was showing as it started', () => {
  const events = [...key(9.5, 's', ['⌘']), ...key(14, 's', ['⌘']), click(9.9, 0, 0)].sort((a, b) => a.t - b.t)
  const c = (id: string, start: number, end: number): Clip => ({ id, start, end, speed: 1, volume: 1 })
  const p = prepare(input([c('a', 0, 10), c('b', 10, 20), c('copy', 10, 20), c('d', 20, 30)], 1920, 1080, events))
  const shown = (t: number) => keystrokesAt(p.overlays, t).filter((k) => k.opacity > 0.01).map((k) => k.keys.join('') + k.count)
  for (const [t, keys, clicks] of [[10.2, ['⌘S1'], 1], [20.2, ['⌘S1'], 1], [14.1, ['⌘S1'], 0], [24.1, ['⌘S1'], 0], [18, [], 0], [28, [], 0], [30.2, [], 0]] as const) {
    assert.deepEqual([shown(t), clicksAt(p.overlays, t).length], [keys, clicks], `at ${t}`)
  }
})

test('keystrokes: a modifier held while the mouse is down shows until either lets go, and alone shows nothing', () => {
  const mod = (t: number, k: Modifier, down: boolean): InputEvent => ({ t, type: 'key', down, key: k, code: 0, mods: down ? [k] : [] })
  const press = (t: number, type: 'down' | 'up'): InputEvent => ({ t, type, x: 0, y: 0, button: 'left' })
  const events = [
    mod(0.5, '⇧', true), mod(0.6, '⇧', false), // tapped alone
    press(1, 'down'), mod(2, '⇧', true), press(5, 'up'), mod(5.1, '⇧', false), // pressed into a drag, held 3 s
    mod(8, '⇧', true), press(9, 'down'), press(9.5, 'up'), press(10, 'down'), press(10.5, 'up'), press(12.5, 'down'), press(13, 'up'), mod(13.5, '⇧', false),
    mod(16, '⌥', true), press(16.5, 'down'), press(16.6, 'up'), mod(17, '⌥', false), // a click
    press(20, 'down'), mod(20.5, '⌥', true), mod(21, '⌥', false), mod(21.5, '⌥', true), mod(22, '⌥', false), press(23, 'up'),
  ].sort((a, b) => a.t - b.t)
  const shown = (p: ReturnType<typeof prepare>, t: number) => keystrokesAt(p.overlays, t).filter((k) => k.opacity > 0).map((k) => `${k.keys.join('')}${k.count}`)
  const p = prepare(input(undefined, 1920, 1080, events))
  assert.deepEqual(shown(p, 0.55), [])
  assert.deepEqual(shown(p, 1.5), [])
  assert.deepEqual(shown(p, 2.05), ['⇧1'])
  assert.deepEqual(shown(p, 4.9), ['⇧1']) // held past a shortcut's linger
  assert.deepEqual(shown(p, 5 + 1.2 + 0.3 + 0.01), [])
  assert.deepEqual(shown(p, 10.2), ['⇧1']) // a second drag on the same held ⇧ is no second press
  assert.deepEqual(shown(p, 12.6), ['⇧1']) // ...and shows again once the first has gone
  assert.deepEqual(shown(p, 16.55), ['⌥1'])
  assert.deepEqual(shown(p, 21.6), ['⌥2'])
  // Cut 3-4 inside the 2-5 hold: it holds on through the cut to the release, now at 4, and lingers from there.
  const cut = prepare(input([{ id: 'a', start: 0, end: 3, speed: 1, volume: 1 }, { id: 'b', start: 4, end: 30, speed: 1, volume: 1 }], 1920, 1080, events))
  assert.deepEqual(shown(cut, 5), ['⇧1'])
})

test('clicks: mapped through cuts, positioned on the screen rect, gone after their life', () => {
  const events = [click(2, 1440, 900), click(11, 0, 0), click(11.8, 1440, 900), click(15, 2880, 1800)]
  const clips = removeSourceRange([{ id: 'a', start: 0, end: 30, speed: 1, volume: 1 }], 10, 12)
  const p = prepare(input(clips, 1920, 1080, events))
  const screen = sceneAt(p, 0).screen!.rect
  const c = clicksAt(p.overlays, 2.1)
  assert.equal(c.length, 1)
  assert.ok(Math.abs(c[0].x - (screen.x + screen.w / 2)) < 1e-9 && Math.abs(c[0].y - (screen.y + screen.h / 2)) < 1e-9)
  assert.ok(Math.abs(c[0].age - 0.1) < 1e-9)
  for (let t = 9; t < 10; t += 0.01) assert.equal(clicksAt(p.overlays, t).length, 0) // the click at source 11 is cut, effect and all
  // The click at source 11.8 is cut too, but its effect ran on past the cut: it carries on there (source 12 -> output 10).
  const tail = clicksAt(p.overlays, 10.1)
  assert.equal(tail.length, 1)
  assert.ok(Math.abs(tail[0].age - 0.3) < 1e-9 && Math.abs(tail[0].x - (screen.x + screen.w / 2)) < 1e-9)
  assert.equal(clicksAt(p.overlays, 10.41).length, 0) // a swell lives 0.6 s
  const last = clicksAt(p.overlays, 13) // source 15 -> output 13
  assert.equal(last.length, 1)
  assert.ok(Math.abs(last[0].x - (screen.x + screen.w)) < 1e-9 && last[0].age < 1e-9)
  assert.equal(clicksAt(p.overlays, 14).length, 0)
  p.input.project.style.cursor.click = 'none'
  assert.equal(clicksAt(p.overlays, 2.1).length, 0)
})

test('a click effect covers the same share of the recording in Crop’s Fit as in a 16:9 video, and keeps its size anywhere else', () => {
  type Output = [aspect: Aspect, width: number, height: number]
  const wide: Output = ['16:9', 1920, 1080]
  const at = ([aspect, width, height]: Output, edit: (p: Project) => void) => {
    const i = input(undefined, width, height, [click(2, 1440, 900)])
    Object.assign(i.project.style, { aspect, padding: 80, inset: 12 })
    edit(i.project)
    const s = sceneAt(prepare(i), 2.1)
    return { px: s.clicks[0].unit, unit: s.unit, share: s.clicks[0].unit / s.screen!.rect.w }
  }
  const near = (a: number, b: number, what: string) => assert.ok(Math.abs(a / b - 1) < 1e-9, `${what}: ${a}, not ${b}`)
  const fit = (p: Project) => void (p.style.fit = true)
  for (const o of [['9:16', 1080, 1920], ['9:16', 2160, 3840], ['4:5', 1080, 1350], ['1:1', 1080, 1080], wide] as Output[]) {
    const name = `${o[0]} at ${o[1]}`
    near(at(o, fit).share, at(wide, () => {}).share, name)
    near(at(o, () => {}).px, at(o, () => {}).unit, `${name}, no Fit`)
    near(at(o, (p) => (fit(p), (p.crop = { x: 0.3, y: 0, w: 0.35, h: 1 }))).px, at(o, fit).unit, `${name}, a crop`)
  }
  // A phone's recording fills a tall frame better than a wide one: its effects never grow past their size.
  const phone = at(['9:16', 1080, 1920], (p) => (fit(p), Object.assign(p.sources.screen!, { width: 1206, height: 2622 })))
  near(phone.px, phone.unit, 'a phone')
})

test('click effects grow from nothing and are gone by the end of their life', () => {
  for (const [style, fx] of Object.entries(CLICK_FX)) {
    const [, start] = fx.at(0)
    const [r, end] = fx.at(fx.life)
    assert.ok(Math.abs(start) < 1e-6 && Math.abs(end) < 1e-6, `${style} pops: ${start} at 0, ${end} at its end`)
    assert.ok(r > 0 && Number.isFinite(r), style)
    let peak = 0
    for (let t = 0; t <= fx.life; t += 0.005) peak = Math.max(peak, fx.at(t)[1])
    assert.ok(peak > 0.1, `${style} never shows`)
  }
})

test('captions: the video shows exactly the exported subtitle cues, each word active where it is spoken, after any cuts and speed changes', () => {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let round = 0; round < 25; round++) {
    let clips: Clip[] = [{ id: 'a', start: 0, end: 30, speed: 1, volume: 1 }]
    for (let i = 0; i < 4; i++) {
      const a = rnd() * 28
      clips = removeSourceRange(clips, a, a + rnd() * 2)
      const m = timeMap(clips)
      const s = rnd() * m.duration
      clips = setSpeed(clips, s, Math.min(m.duration, s + rnd() * 3), [0.5, 1.5, 2, 4][i])
    }
    const inp = input(clips)
    inp.project.captionEdits = { 1: 'Um,' } // a filler brought back by a caption fix shows, like in the SRT
    const p = prepare(inp)
    const m = timeMap(clips)
    const cues = captionCues(inp.transcript!, m, inp.project.captionEdits)
    for (let t = 0; t < m.duration; t += 1 / 60) {
      const cue = cues.find((c) => c.start <= t && t < c.end)
      const cap = captionAt(p.overlays, t)
      assert.equal(cap?.words.map((w) => w.text).join(' ') ?? null, cue?.text ?? null, `round ${round} at ${t}`)
    }
    for (const w of cues.flatMap((c) => c.words)) {
      const cap = captionAt(p.overlays, w.start + 1e-4)
      assert.ok(cap?.words.some((x) => x.text === w.text && x.active), `${w.text} not active at ${w.start} (round ${round})`)
    }
  }
})

test('captions: a jump cut over more than a second of speech starts a new caption', () => {
  // cut "on the project name" (words 18-21): "click" and "field" meet at a jump cut
  const clips = removeSourceRange([{ id: 'a', start: 0, end: 30, speed: 1, volume: 1 }], 0.5 + 18 * 0.3, 0.5 + 22 * 0.3)
  const p = prepare(input(clips))
  const field = captionAt(p.overlays, 0.5 + 18 * 0.3 + 1e-4)!
  assert.ok(field.words[0].text === 'field' && !field.words.some((w) => w.text === 'click'), field.words.map((w) => w.text).join(' '))
})

test('captions: fillers hidden, edits applied, lines fit the aspect, pure in t', () => {
  const inp = input()
  inp.project.captionEdits = { 0: 'Hello!', 3: '' } // fix a word, delete another ("today")
  const p = prepare(inp)
  const texts = new Set<string>()
  for (let t = 0; t < 30; t += 0.05) for (const w of captionAt(p.overlays, t)?.words ?? []) texts.add(w.text)
  assert.ok(texts.has('Hello!') && !texts.has('Hi!') && !texts.has('Um,') && !texts.has('today'))

  assert.ok(maxLineChars(1080, 1920, 44) < maxLineChars(1920, 1080, 44), 'vertical gets shorter lines')
  for (const [w, h, aspect] of [[1920, 1080, '16:9'], [1080, 1920, '9:16']] as const) {
    const q = prepare(input(undefined, w, h, [], aspect))
    const max = maxLineChars(w, h, 44)
    for (let t = 0; t < 30; t += 0.05) {
      const cap = captionAt(q.overlays, t)
      if (!cap) continue
      for (const l of [0, 1]) assert.ok(cap.words.filter((x) => x.line === l).map((x) => x.text).join(' ').length <= max)
      assert.ok(cap.words.every((x) => x.line <= 1))
    }
    // a sentence too long for one caption splits evenly, never leaving one word alone
    const project = captionAt(q.overlays, 0.5 + 13 * 0.3 + 0.1)!
    assert.ok(project.words.some((x) => x.text === 'project.') && project.words.length > 2, `${aspect}: orphan`)
  }
  // the same project at preview size breaks lines exactly like the export
  const small = prepare(input(undefined, 640, 360))
  const big = prepare(input(undefined, 3840, 2160))
  for (let t = 0; t < 30; t += 0.1) assert.deepEqual(captionAt(small.overlays, t)?.words, captionAt(big.overlays, t)?.words)

  // purity: any order, same answers
  const times = Array.from({ length: 300 }, (_, i) => i * 0.1)
  const forward = times.map((t) => JSON.stringify(sceneAt(p, t)))
  const shuffled = [...times.keys()].sort(() => Math.random() - 0.5)
  for (const i of shuffled) assert.equal(JSON.stringify(sceneAt(p, times[i])), forward[i])
})

test('captions: big text on vertical video pages through each cue instead of shrinking', () => {
  const inp = input(undefined, 1080, 1920, [], '9:16')
  inp.project.style.captions.size = 120
  const p = prepare(inp)
  const max = maxLineChars(1080, 1920, 120)
  const cues = captionCues(inp.transcript!, timeMap(inp.project.clips))
  const seen = new Map<number, string>()
  for (let t = 0; t < 30; t += 1 / 60) {
    const cap = captionAt(p.overlays, t)
    if (!cap) continue
    for (const l of [0, 1]) assert.ok(cap.words.filter((x) => x.line === l).map((x) => x.text).join(' ').length <= max, `${t}: line too long`)
    const cue = cues.find((c) => c.start <= t && t < c.end)!
    assert.ok(cap.words.every((w) => cue.words.some((x) => x.text === w.text)), `${t}: page outside its cue`)
    for (const w of cue.words) if (w.start <= t && t < w.end) seen.set(w.start, w.text)
    for (const w of cap.words.filter((x) => x.active)) assert.ok(cue.words.some((x) => x.text === w.text && x.start <= t + 1e-9))
  }
  // every word still shows while it is spoken
  for (const w of cues.flatMap((c) => c.words)) {
    const cap = captionAt(p.overlays, w.start + 1e-4)
    assert.ok(cap?.words.some((x) => x.text === w.text && x.active), `${w.text} not shown at ${w.start}`)
  }
})

test('breakLines balances two lines with the shorter one on top', () => {
  const words = 'so today I want to show you how to create a new project'.split(' ')
  const lines = breakLines(words, 42)
  const top = words.filter((_, i) => lines[i] === 0).join(' ')
  const bottom = words.filter((_, i) => lines[i] === 1).join(' ')
  assert.ok(top.length <= bottom.length && bottom.length - top.length < 8, `${top} / ${bottom}`)
  assert.deepEqual(breakLines(['short', 'line'], 42), [0, 0])
  assert.deepEqual(breakLines(['Supercalifragilisticexpialidocious'], 10), [0])
})

test('captions: a word appearing never sticks out past its backing', () => {
  // A 2D context that measures every glyph 0.5 em wide and records where text shows.
  const s = { font: '', rect: [0, 0], clip: Infinity, saved: [] as number[], back: Infinity, worst: -Infinity, drawn: 0 }
  const em = () => Number(/([\d.]+)px/.exec(s.font)![1])
  const width = (t: string) => [...t].length * em() * 0.5
  const calls: Record<string, unknown> = {
    save: () => s.saved.push(s.clip),
    restore: () => (s.clip = s.saved.pop()!),
    roundRect: (x: number, _y: number, w: number) => (s.rect = [x, x + w]),
    rect: (x: number, _y: number, w: number) => (s.rect = [x, x + w]),
    fill: () => (s.back = s.rect[1]),
    clip: () => (s.clip = Math.min(s.clip, s.rect[1])),
    measureText: (t: string) => ({ width: width(t), fontBoundingBoxAscent: em() * 0.8, fontBoundingBoxDescent: em() * 0.2 }),
    fillText: (t: string, x: number) => {
      s.drawn++
      s.worst = Math.max(s.worst, Math.min(x + width(t), s.clip) - s.back)
    },
  }
  const ctx = new Proxy(calls, {
    get: (o, k) => (k === 'font' ? s.font : k in o ? o[k as string] : () => {}),
    set: (o, k, v) => ((k === 'font' ? (s.font = v) : (o[k as string] = v)), true),
  }) as unknown as CanvasRenderingContext2D
  for (const animation of ['fade', 'slide'] as const) {
    const inp = input()
    inp.project.style.captions.animation = animation
    const p = prepare(inp)
    for (let t = 0; t < 15; t += 1 / 60) drawOverlays(ctx, sceneAt(p, t))
  }
  assert.ok(s.drawn > 100 && s.worst <= 1e-9, `text shows ${s.worst} px past its backing`)
})
