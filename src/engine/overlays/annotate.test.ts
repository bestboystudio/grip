import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrowHandles, arrowPath, arrowShape, dragHandle, halvings, handleAt, moved, shapeAt, tiny, type Arrow, type Shape } from './annotate.ts'

const close = (p: { x: number; y: number }, q: { x: number; y: number }, e = 1e-6) => Math.hypot(p.x - q.x, p.y - q.y) < e

test('an arrow is one shape: a shaft widening from its tail to a head nearly as wide as long, its barbs swept back', () => {
  const s: Arrow = { kind: 'arrow', color: '#fff', a: { x: 0, y: 0 }, b: { x: 80, y: 0 } }
  const { left, right, head: [l, tip, r], w } = arrowShape(arrowPath(s))
  assert.equal(w, 8)
  assert.deepEqual(tip, s.b)
  assert.ok(close(l, { x: 56, y: 11.52 }) && close(r, { x: 56, y: -11.52 }), 'three widths long, symmetric about the line')
  const across = (j: number) => Math.round((left.at(j)!.y - right.at(j)!.y) * 100) / 100
  assert.deepEqual([across(0), across(-1)], [2.4, 8], 'three tenths of its width at the tail, all of it at the head')
  assert.ok(close(left.at(-1)!, { x: 59, y: 4 }), 'the shaft runs an eighth of the head into it: its back sweeps forward from the barbs')
  assert.equal(shapeAt([s], { x: 58, y: 10 }, () => 0, 0.5), 0, 'picked up by its head, not just its line')
  assert.equal(shapeAt([s], { x: 30, y: 10 }, () => 0, 0.5), -1)
})

test('an arrow shrinks whole under 80 pt, and past it each doubling of its length grows its head, its shaft half as much, up to 640 pt', () => {
  const lens = [0, 20, 50, 80, 160, 320, 640, 1280]
  const shapes = lens.map((len) => arrowShape([{ x: 0, y: 0 }, { x: len, y: 0 }]))
  assert.deepEqual(shapes.map((s) => s.w), [0, 2, 5, 8, 10, 12, 14, 14])
  const shaft = shapes.map((s) => Math.round((s.left.at(-1)!.y - s.right.at(-1)!.y) * 100) / 100)
  assert.deepEqual(shaft, [0, 2, 5, 8, 9, 10, 11, 11])
  // How far the shaft runs into the head, in heads: the barbs sweep back further on a bigger head.
  const sweep = shapes.map((s, i) => s.w && Math.round(((s.left.at(-1)!.x - lens[i] + 3 * s.w) / (3 * s.w)) * 1000) / 1000)
  assert.deepEqual(sweep, [0, 0.125, 0.125, 0.125, 0.15, 0.175, 0.2, 0.2])
})

test('slips of the mouse are not marks', () => {
  assert.ok(tiny({ kind: 'arrow', color: '#fff', a: { x: 0, y: 0 }, b: { x: 2, y: 2 } }))
  assert.ok(!tiny({ kind: 'rect', color: '#fff', a: { x: 0, y: 0 }, b: { x: 20, y: 2 } }))
  assert.ok(tiny({ kind: 'text', color: '#fff', at: { x: 0, y: 0 }, text: '  ' }))
  assert.ok(!tiny({ kind: 'pen', color: '#fff', points: [{ x: 1, y: 1 }] }))
})

test('a drawn shape is picked up where it shows, topmost first, and moves whole', () => {
  const shapes: Shape[] = [
    { kind: 'rect', color: '#fff', a: { x: 100, y: 100 }, b: { x: 300, y: 200 } },
    { kind: 'arrow', color: '#fff', a: { x: 0, y: 0 }, b: { x: 100, y: 100 } },
    { kind: 'text', color: '#fff', at: { x: 400, y: 10 }, text: 'Hi\nthere' },
    { kind: 'blur', color: '#fff', a: { x: 500, y: 300 }, b: { x: 450, y: 250 } },
    { kind: 'pen', color: '#fff', points: [{ x: 0, y: 300 }, { x: 50, y: 300 }] },
  ]
  const at = (x: number, y: number) => shapeAt(shapes, { x, y }, (line) => line.length * 10)
  assert.equal(at(100, 100), 1, 'where the arrow ends on the rectangle, the arrow (drawn later) wins')
  assert.equal(at(200, 102), 0, 'the rectangle by its edge')
  assert.equal(at(200, 150), -1, 'not inside: a mark can go there')
  assert.equal(at(452, 48), 2, 'the second, longer line of text')
  assert.equal(at(452, 70), -1)
  assert.equal(at(475, 275), 3, 'anywhere on a pixelated box')
  assert.equal(at(25, 303), 4)
  assert.equal(shapeAt(shapes, { x: 25, y: 303 }, () => 0, 5, (s) => s.kind !== 'pen'), -1, 'a press takes hold of no pen stroke')
  assert.equal(at(25, 320), -1)
  assert.deepEqual(moved(shapes[4], 10, -5), { kind: 'pen', color: '#fff', points: [{ x: 10, y: 295 }, { x: 60, y: 295 }] })
  assert.deepEqual(moved(shapes[2], 1, 2), { kind: 'text', color: '#fff', at: { x: 401, y: 12 }, text: 'Hi\nthere' })
  assert.deepEqual(moved(shapes[0], 1, 1), { kind: 'rect', color: '#fff', a: { x: 101, y: 101 }, b: { x: 301, y: 201 } })
})

test('pixelate shrinks at most 2:1 per step, so every pixel counts toward its block', () => {
  const steps = halvings(1880.4, 50, 104, 3)
  assert.deepEqual(steps.at(-1), [104, 3], 'ends at the block grid')
  let [w, h] = [1880.4, 50]
  for (const [nw, nh] of steps) {
    assert.ok(nw >= w / 2 && nh >= h / 2 && nw >= 104 && nh >= 3)
    ;[w, h] = [nw, nh]
  }
  assert.deepEqual(halvings(5, 300, 10, 20), [[10, 150], [10, 75], [10, 38], [10, 20]], 'a side already small stays at its target')
  assert.deepEqual(halvings(8, 8, 8, 8), [])
})

test('an arrow runs through its points on one smooth curve', () => {
  const s: Arrow = { kind: 'arrow', color: '#fff', a: { x: 0, y: 0 }, b: { x: 300, y: 0 }, via: [{ x: 100, y: -60 }, { x: 200, y: 40 }] }
  assert.deepEqual(arrowPath({ ...s, via: undefined }), [s.a, s.b], 'straight with no points between')
  const path = arrowPath(s)
  assert.deepEqual([path[0], path[24], path[48], path.at(-1)], [s.a, ...s.via!, s.b], 'through each point, in order')
  // Smooth through a point: the line turns little from the stretch before it to the one after.
  const turn = (i: number) => {
    const [p, q, r] = [path[i - 1], path[i], path[i + 1]]
    return Math.abs(Math.atan2(r.y - q.y, r.x - q.x) - Math.atan2(q.y - p.y, q.x - p.x))
  }
  assert.ok(turn(24) < 0.2 && turn(48) < 0.2)
  // The head points along the last stretch: its back's middle sits where a circle round the tip meets the line.
  const { left, right, head: [l, tip, r], w } = arrowShape(path)
  assert.deepEqual(tip, s.b)
  const at = { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2 }
  assert.ok(Math.abs(Math.hypot(at.x - tip.x, at.y - tip.y) - 3 * w) < 1e-6)
  const end = { x: (left.at(-1)!.x + right.at(-1)!.x) / 2, y: (left.at(-1)!.y + right.at(-1)!.y) / 2 }
  const f = ((end.x - at.x) * (tip.x - at.x) + (end.y - at.y) * (tip.y - at.y)) / (9 * w * w)
  assert.ok(f > 0.1 && f < 0.25 && close(end, { x: at.x + (tip.x - at.x) * f, y: at.y + (tip.y - at.y) * f }), 'the shaft runs on into it, toward the tip')
  assert.ok(shapeAt([s], at, () => 0, 0.5) === 0 && at.y > 0, 'on the line, coming up to the tip from below')
})

test('an arrow is picked up on its curve, moves only by its points, and gains one where a stretch is dragged', () => {
  const s: Arrow = { kind: 'arrow', color: '#fff', a: { x: 0, y: 0 }, b: { x: 200, y: 0 }, via: [{ x: 100, y: -60 }] }
  const at = (x: number, y: number) => shapeAt([s], { x, y }, () => 0)
  assert.equal(at(100, -60), 0, 'on the curve')
  assert.equal(at(100, 0), -1, 'not on the straight line it no longer follows')
  assert.equal(moved(s, 5, 5), s, 'never moves whole')
  const { points, adds } = arrowHandles(s)
  assert.deepEqual(points, [s.a, s.via![0], s.b])
  assert.equal(adds.length, 2, 'one in the middle of each stretch')
  assert.equal(handleAt(s, { x: 103, y: -58 }, 8), 1)
  assert.equal(handleAt(s, { x: 3, y: 2 }, 8), 0)
  assert.equal(handleAt(s, adds[1], 8), 4, 'the add on the second stretch')
  assert.equal(handleAt(s, { x: 50, y: 50 }, 8), -1)
  assert.deepEqual(dragHandle(s, 1, { x: 140, y: 30 }).via, [{ x: 140, y: 30 }], 'a point goes where the pointer is')
  assert.deepEqual(dragHandle(s, 2, { x: 300, y: 10 }), { ...s, b: { x: 300, y: 10 } }, 'an end moves, the points between stay')
  assert.deepEqual(dragHandle(s, 4, { x: 170, y: 40 }).via, [{ x: 100, y: -60 }, { x: 170, y: 40 }], 'an add puts a point in its stretch')
  assert.deepEqual(dragHandle(s, 3, { x: 40, y: -55 }).via, [{ x: 40, y: -55 }, { x: 100, y: -60 }], 'in order along the line')
  // Back near the straight line between its neighbors, a point drops: that stretch goes straight.
  assert.deepEqual(dragHandle(s, 1, { x: 60, y: -3 }), { kind: 'arrow', color: '#fff', a: s.a, b: s.b })
  assert.deepEqual(dragHandle(s, 4, { x: 150, y: -29 }), s, 'an add dragged along its chord adds nothing')
})
