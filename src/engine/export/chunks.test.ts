import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EncodedPacket } from 'mediabunny'
import { createProject, type Project } from '../../shared/project.ts'
import { prepare } from '../scene.ts'
import { chunkKey, chunkRanges, configJSON, packChunk, unpackChunk } from './chunks.ts'

const clip = (start: number, end: number) => ({ id: `${start}`, start, end, speed: 1, volume: 1 })
const at = (project: Project) => prepare({ project, events: [], transcript: null, width: 640, height: 360 })
const keys = (project: Project) => Promise.all(chunkRanges(Math.round(at(project).map.duration * 30), 30).map(([a, b]) => chunkKey(at(project), a, b, 30, 'salt')))

test('chunks cover every frame once, on one grid', () => {
  assert.deepEqual(chunkRanges(125, 30), [[0, 60], [60, 120], [120, 125]])
  assert.deepEqual(chunkRanges(120, 60), [[0, 120]])
})

test('a chunk is keyed by what it shows, not by when: a cut reuses the chunks after it, an edit changes them', async () => {
  const base = { ...createProject('t', { duration: 8, screen: { file: 's.mp4', width: 1280, height: 720, fps: 30, scale: 1 } }) }
  const whole = await keys({ ...base, clips: [clip(0, 8)] })
  const cut = await keys({ ...base, clips: [clip(2, 8)] }) // the first chunk's two seconds cut away
  assert.equal(new Set(whole).size, 4, 'each chunk shows other frames')
  assert.deepEqual(cut, whole.slice(1), 'the chunks after the cut join again as they are')
  const padded = await keys({ ...base, clips: [clip(0, 8)], style: { ...base.style, padding: base.style.padding + 10 } })
  assert.ok(padded.every((k, i) => k !== whole[i]), 'a style change renders every chunk again')
  assert.notEqual(await chunkKey(at({ ...base, clips: [clip(0, 8)] }), 0, 60, 30, 'other encoder'), whole[0], 'the salt is in the key')
})

test('a packed chunk comes back at any origin, and anything else does not', () => {
  const config = { codec: 'avc1.640028', codedWidth: 640, codedHeight: 360, description: new Uint8Array([1, 2, 3]), colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } } as VideoDecoderConfig
  const packets = [new EncodedPacket(new Uint8Array([9, 9]), 'key', 4, 1 / 30), new EncodedPacket(new Uint8Array([7]), 'delta', 4 + 1 / 30, 1 / 30)]
  const bytes = packChunk({ config, packets }, 4)
  const back = unpackChunk(bytes, 10)!
  assert.equal(configJSON(back.config), configJSON(config))
  assert.deepEqual(back.packets.map((p) => [p.type, +(p.timestamp - 10).toFixed(9), p.duration, [...p.data]]), [['key', 0, 1 / 30, [9, 9]], ['delta', +(1 / 30).toFixed(9), 1 / 30, [7]]])
  assert.equal(unpackChunk(bytes.subarray(0, bytes.length - 1), 0), null, 'a short file')
  assert.equal(unpackChunk(new Uint8Array([1, 2, 3]), 0), null, 'not a chunk')
})
