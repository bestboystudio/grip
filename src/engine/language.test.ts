import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import type { InputEvent } from '../shared/events.ts'
import { ENGLISH, speak } from '../shared/i18n.ts'
import { createProject, type Transcript } from '../shared/project.ts'
import { drawOverlays } from './overlays/index.ts'
import { paintShapes } from './overlays/annotate.ts'
import { prepare, sceneAt } from './scene.ts'

/** Everything the frames of a project with captions, keystrokes, clicks, and a text mark are drawn from. */
function frames(): string[] {
  const project = createProject('Demo #1 ✨ 直', { duration: 6, screen: { file: 's.mp4', width: 2880, height: 1800, fps: 30, scale: 2 }, events: 'e.jsonl' })
  project.style.captions.visible = true
  project.zooms = [{ id: 'z', start: 1, end: 4, level: 2, target: { kind: 'cursor' }, enabled: true }]
  const events: InputEvent[] = [{ t: 0, type: 'move', x: 900, y: 500 }, { t: 2, type: 'down', x: 900, y: 500, button: 'left' }, { t: 2.1, type: 'up', x: 900, y: 500, button: 'left' }]
  for (const [t, key] of [[1, 'Space'], [2.5, 'PageUp'], [4, 'k']] as const) events.push({ t, type: 'key', down: true, key, code: 0, mods: ['⌘'] }, { t: t + 0.1, type: 'key', down: false, key, code: 0, mods: ['⌘'] })
  const transcript: Transcript = { language: 'ja', words: ['直す', 'Untitled', 'Space', '1234.5'].map((text, i) => ({ start: 0.5 + i, end: 1.2 + i, text })) }
  const p = prepare({ project, events: events.sort((a, b) => a.t - b.t), transcript, width: 1920, height: 1080 })

  const out: string[] = []
  const state: Record<string, unknown> = { canvas: { width: 100 } }
  const ctx = new Proxy(state, {
    get: (o, k) => (k in o ? o[k as string] : (...args: unknown[]) => {
      if (k === 'fillText') out.push(`${args.join()} in ${state.font}, as ${state.lang}`)
      return { width: 10, fontBoundingBoxAscent: 8, fontBoundingBoxDescent: 2, addColorStop() {} }
    }),
  }) as unknown as CanvasRenderingContext2D
  for (let t = 0; t < 6; t += 0.25) {
    const scene = sceneAt(p, t)
    out.push(JSON.stringify(scene))
    drawOverlays(ctx, scene)
  }
  paintShapes(ctx, [{ id: 't', kind: 'text', at: { x: 1, y: 1 }, text: '直す', color: '#ff3b30' } as never], { width: 100 } as never, 1)
  return out
}

test('a frame never reads the app’s language: the same scene and the same drawn text in every one', () => {
  const english = frames()
  speak(() => ({ locale: 'ja', region: 'DE', pseudo: true, catalog: new Proxy({}, { get: () => '訳' }) }))
  const translated = frames()
  speak(() => ENGLISH)
  assert.deepEqual(translated, english)
  const text = english.filter((l) => !l.startsWith('{'))
  assert.ok(text.some((l) => l.startsWith('Untitled')) && text.some((l) => l.startsWith('直す')) && text.some((l) => /^page up/i.test(l)), 'captions, keycaps, and the mark are drawn')
  assert.deepEqual(text.filter((l) => !l.endsWith(', as en')), [], 'a canvas inherits its page’s language unless it has its own')
})

test('no code a frame goes through can ask for the language', () => {
  const root = join(import.meta.dirname, '../..')
  const seen = new Set<string>()
  const walk = (file: string) => {
    if (seen.has(file)) return
    seen.add(file)
    for (const m of readFileSync(file, 'utf8').matchAll(/^(?:import|export)\s+(?!type\b)[^;'"]*?from '(\.[^']+\.ts)'|new URL\('(\.[^']+\.ts)'/gm)) walk(join(file, '..', m[1] ?? m[2]))
  }
  for (const f of ['compose.ts', 'scene.ts', 'paths.worker.ts', 'gpu/renderer.ts', 'media/index.ts', 'audio/index.ts', 'audio/worker.ts']) walk(join(import.meta.dirname, f))
  const asks = [...seen].filter((f) => !f.endsWith('shared/i18n.ts') && !f.endsWith('shared/locales.ts') && /i18n\.ts'|messages\.ts'|\bIntl\.|\.toLocale|navigator\.language/.test(readFileSync(f, 'utf8'))).map((f) => relative(root, f))
  assert.ok(seen.size > 20, 'the walk finds the engine')
  assert.deepEqual(asks, ['src/engine/gpu/lut.ts'])
  // Its errors say why a LUT file is refused, and draw nothing.
  const lut = readFileSync(join(import.meta.dirname, 'gpu/lut.ts'), 'utf8')
  assert.equal(lut.match(/\bt\(/g)!.length, lut.match(/throw new Error\(t\(/g)!.length)
})
