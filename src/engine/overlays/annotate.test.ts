import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrowHandles, arrowOutline, arrowPath, bendPoint, dragHandle, halvings, handleAt, LINE, moved, shapeAt, tiny, type Arrow, type Shape } from './annotate.ts'

test('an arrow is one outline: a tapered shaft and a swept-back head, smaller on short arrows', () => {
  const [tip, left, neckL, tailL, tailR, neckR, right] = arrowOutline({ x: 0, y: 0 }, { x: 200, y: 0 })
  assert.deepEqual(tip, { x: 200, y: 0 })
  assert.ok(left.x < neckL.x && neckL.x < tip.x, 'the barbs sweep back past the neck')
  assert.ok(Math.abs(tailL.y) < Math.abs(neckL.y) && Math.abs(neckL.y) < Math.abs(left.y), 'tail < shaft < head')
  assert.equal(tailL.x, 0)
  for (const [l, r] of [[left, right], [neckL, neckR], [tailL, tailR]]) assert.deepEqual([l.x, l.y], [r.x, -r.y])
  assert.ok(200 - left.x <= LINE * 5 + 1e-9)
  const short = arrowOutline({ x: 0, y: 0 }, { x: 0, y: 10 })
  assert.ok(10 - short[1].y <= 6 + 1e-9, 'head at most 60% of a short arrow')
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

test('an arrow bends through its middle handle, along a circle from tail to tip', () => {
  const a = { x: 0, y: 0 }
  const b = { x: 200, y: 0 }
  assert.deepEqual(arrowPath(a, b, 0.2), [a, b], 'a bend under half a point is straight')
  assert.deepEqual(bendPoint(a, b, 50), { x: 100, y: -50 }, 'positive bends to the left, seen from the tail')
  for (const bend of [50, -30, 160]) {
    const path = arrowPath(a, b, bend)
    const close = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6
    assert.ok(close(path[0], a) && close(path.at(-1)!, b), 'from the tail to the tip')
    assert.ok(close(path[16], bendPoint(a, b, bend)), 'through the bend point, halfway along')
  }
  const [tip, left, ...rest] = arrowOutline(a, b, 50)
  const right = rest.at(-1)!
  assert.deepEqual(tip, b)
  // The head points along the arc's last stretch: down and right, coming back from above the line.
  assert.ok(left.y < tip.y && right.x < tip.x, 'barbs behind the tip')
  const shaft = rest.slice(0, -1)
  assert.ok(shaft.length > 10, 'the shaft follows the arc in many points')
  const arc = arrowPath(a, b, 50, 400)
  for (const q of shaft) assert.ok(Math.min(...arc.map((c) => Math.hypot(c.x - q.x, c.y - q.y))) < LINE, 'every shaft point hugs the arc')
})

test('an arrow is picked up on its arc, and its handles drag its ends or bend it', () => {
  const s: Arrow = { kind: 'arrow', color: '#fff', a: { x: 0, y: 0 }, b: { x: 200, y: 0 }, bend: 60 }
  const at = (x: number, y: number) => shapeAt([s], { x, y }, () => 0)
  assert.equal(at(100, -60), 0, 'on the arc')
  assert.equal(at(100, 0), -1, 'not on the straight line it no longer follows')
  assert.deepEqual(arrowHandles(s), [s.a, { x: 100, y: -60 }, s.b])
  assert.equal(handleAt(s, { x: 103, y: -58 }, 8), 1)
  assert.equal(handleAt(s, { x: 3, y: 2 }, 8), 0)
  assert.equal(handleAt(s, { x: 50, y: 50 }, 8), -1)
  assert.equal(dragHandle(s, 1, { x: 140, y: 30 }).bend, -30, 'the bend goes where the pointer is, square to the line')
  assert.equal(dragHandle(s, 1, { x: 60, y: -3 }).bend, 0, 'snaps straight')
  assert.deepEqual(dragHandle(s, 2, { x: 300, y: 10 }), { ...s, b: { x: 300, y: 10 } }, 'an end moves, the bend stays')
  assert.deepEqual(moved(s, 5, 5), { ...s, a: { x: 5, y: 5 }, b: { x: 205, y: 5 } })
})
