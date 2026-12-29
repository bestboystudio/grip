// A clip duplicated or pasted plays its source twice: every timed item shows in each copy.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { InputEvent } from '../shared/events.ts'
import { createProject, type Project, type Transcript } from '../shared/project.ts'
import { splitAt } from '../shared/timemap.ts'
import { duplicateClips } from '../windows/editor/timeline/model.ts'
import { planOf } from './audio/mix.ts'
import { prepare, sceneAt, type Scene } from './scene.ts'
import { toSRT, toVTT } from './transcript/index.ts'

const ease = (u: number) => u * u * (3 - 2 * u)
/** The hand at 60 Hz: at rest, over to a button by 11.3, back by 15.5; a click, ⌘S, and a stroke of ink on the way. */
const EVENTS: InputEvent[] = [
  ...Array.from({ length: 1800 }, (_, i): InputEvent => {
    const t = (i + 0.4) / 60 // off the frames, so rounding decides nothing
    return { t, type: 'move', x: 700 + 1500 * (ease(Math.min(Math.max(t - 10.3, 0), 1)) - ease(Math.min(Math.max((t - 15) * 2, 0), 1))), y: 900 }
  }),
  { t: 12.2, type: 'down', x: 2200, y: 900, button: 'left' }, { t: 12.3, type: 'up', x: 2200, y: 900, button: 'left' },
  { t: 13, type: 'key', down: true, key: 's', code: 1, mods: ['⌘'] }, { t: 13.1, type: 'key', down: false, key: 's', code: 1, mods: ['⌘'] },
  { t: 14, type: 'draw', phase: 'start', x: 2200, y: 900 }, { t: 14.3, type: 'draw', phase: 'move', x: 2300, y: 950 }, { t: 14.6, type: 'draw', phase: 'end', x: 2400, y: 900 },
].sort((a, b) => a.t - b.t) as InputEvent[]
const TALK: Transcript = { language: 'en', words: ['Press', 'the', 'button', 'to', 'save.'].map((text, i) => ({ start: 12 + i * 0.4, end: 12.35 + i * 0.4, text })) }

function duplicated(edit: (p: Project) => void = () => {}) {
  const p = createProject('Twice #1 ✨', {
    duration: 30, events: 'sources/events.jsonl',
    screen: { file: 'sources/screen.mp4', width: 2880, height: 1800, fps: 30, scale: 2 },
    camera: { file: 'sources/camera.mp4', width: 1280, height: 720, fps: 30, scale: 1 },
    mic: { file: 'sources/mic.m4a', channels: 1, sampleRate: 48000 },
    takes: [{ id: 'k', n: 1, file: 'sources/take-k.m4a', duration: 2, channels: 1, sampleRate: 48000 }],
  })
  p.style.captions.visible = true
  p.style.cursor.clickSound = true
  p.zooms = [
    { id: 'z', start: 11.8, end: 14, level: 2, target: { kind: 'cursor' }, enabled: true },
    { id: 'l', start: 16, end: 17, level: 2, target: { kind: 'point', x: 0.3, y: 0.3 }, mode: 'loupe', enabled: true },
  ]
  p.masks = [{ id: 'm', start: 15, end: 16, kind: 'blur', rect: { x: 0.1, y: 0.1, w: 0.2, h: 0.1 } }]
  p.layouts = [{ id: 'c', start: 17, end: 18, kind: 'fullscreen' }]
  p.voiceovers = [{ id: 'v', take: 'k', start: 13, end: 15, knots: [[0, 13], [2, 15]], volume: 1, muted: false, duck: true, enhance: false }]
  edit(p)
  p.clips = splitAt(splitAt(p.clips, 10), 20)
  p.clips = duplicateClips(p.clips, new Set([p.clips[1].id])) // ⌘D on the middle clip: source 10-20 plays at 10 and at 20
  return p
}

test('a duplicated clip shows every timed item again in its second copy', () => {
  for (const [width, height, aspect] of [[1920, 1080, '16:9'], [1080, 1920, '9:16']] as const) {
    const p = duplicated((p) => (p.style.aspect = aspect))
    const pr = prepare({ project: p, events: EVENTS, transcript: TALK, width, height })
    const shown = new Set<string>()
    const parts = (s: Scene) => ({ src: s.src, clicks: s.clicks, keystrokes: s.keystrokes, drawings: s.drawings, caption: s.caption, masks: s.masks, camera: s.camera, loupes: s.loupes, cursor: s.cursor, view: s.view })
    // From 11.8 on: by then the cursor and the camera are over the cut into the second copy.
    for (let t = 11.803; t < 19.9; t += 1 / 30) {
      const [a, b] = [parts(sceneAt(pr, t)), parts(sceneAt(pr, t + 10))]
      for (const k of Object.keys(a) as Array<keyof typeof a>) {
        const same = (x: unknown, y: unknown): boolean =>
          typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) < 0.02
          : x && y && typeof x === 'object' && typeof y === 'object' ? Object.keys(x).length === Object.keys(y).length && Object.entries(x).every(([q, v]) => same(v, (y as Record<string, unknown>)[q]))
          : x === y
        assert.ok(same(a[k], b[k]), `${aspect} ${k} at source ${a.src.toFixed(2)}: ${JSON.stringify(a[k])} in the first copy, ${JSON.stringify(b[k])} in the second`)
        if (Array.isArray(a[k]) ? a[k].length : a[k]) shown.add(k)
      }
    }
    assert.equal(shown.size, 10, `every part showed: ${[...shown]}`)
  }
})

test('a duplicated clip sounds, and is subtitled, again in its second copy', () => {
  const p = duplicated()
  const plan = planOf(p, EVENTS, '/x/Twice #1 ✨.grip')
  const near = (got: number[], want: number[]) => assert.ok(got.length === want.length && got.every((x, i) => Math.abs(x - want[i]) < 1e-6), `${got} != ${want}`)
  near(plan.clicks, [12.2, 22.2])
  near(plan.voices[0].pieces.map((v) => v.o0), [13, 23])
  near(plan.duck.flat(), [13, 15, 23, 25])
  for (const text of [toSRT(TALK, p.clips), toVTT(TALK, p.clips)]) assert.equal(text.split('Press the button to save.').length - 1, 2)
})
