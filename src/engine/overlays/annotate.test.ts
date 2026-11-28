import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrowHandles, arrowOutline, arrowPath, dragHandle, halvings, handleAt, LINE, moved, shapeAt, tiny, type Arrow, type Shape } from './annotate.ts'

test('an arrow is one outline: a tapered shaft and a swept-back head, smaller on short arrows', () => {
  const [tip, left, neckL, tailL, tailR, neckR, right] = arrowOutline([{ x: 0, y: 0 }, { x: 200, y: 0 }])
  assert.deepEqual(tip, { x: 200, y: 0 })
  assert.ok(left.x < neckL.x && neckL.x < tip.x, 'the barbs sweep back past the neck')
  assert.ok(Math.abs(tailL.y) < Math.abs(neckL.y) && Math.abs(neckL.y) < Math.abs(left.y), 'tail < shaft < head')
  assert.equal(tailL.x, 0)
  for (const [l, r] of [[left, right], [neckL, neckR], [tailL, tailR]]) assert.deepEqual([l.x, l.y], [r.x, -r.y])
  assert.ok(200 - left.x <= LINE * 5 + 1e-9)
  const short = arrowOutline([{ x: 0, y: 0 }, { x: 0, y: 10 }])
  assert.ok(10 - short[1].y <= 6 + 1e-9, 'head at most 60% of a short arrow')
})

test('the head grows with the arrow, and the shaft with the head', () => {
  const head = (len: number) => {
    const [tip, left, neck] = arrowOutline([{ x: 0, y: 0 }, { x: len, y: 0 }])
    return { head: Math.round(tip.x - left.x), neck: Math.round(neck.y * 100) / 100 }
  }
  assert.deepEqual([100, 160, 300, 400, 900].map((l) => head(l).head), [16, 16, 30, 40, 40], 'a tenth of the length, from 4 to 10 line widths')
  assert.equal(head(400).neck, 2 * head(200).neck, 'twice the head, twice the shaft')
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
  const [tip, left, ...rest] = arrowOutline(path)
  const right = rest.at(-1)!
  assert.deepEqual(tip, s.b)
  // The head points along the last stretch, which comes up to the tip from below the line.
  assert.ok(left.x < tip.x && right.x < tip.x && left.y > tip.y - 1, 'barbs behind the tip')
  const shaft = rest.slice(0, -1)
  assert.ok(shaft.length > 20, 'the shaft follows the curve in many points')
  const off = (q: { x: number; y: number }) => Math.min(...path.slice(1).map((b, i) => {
    const a = path[i]
    const t = Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2)))
    return Math.hypot(a.x + (b.x - a.x) * t - q.x, a.y + (b.y - a.y) * t - q.y)
  }))
  for (const q of shaft) assert.ok(off(q) <= LINE * 10 * 0.11 + 1e-6, 'every shaft point hugs the curve, at most half the widest shaft off it')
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
