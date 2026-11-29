import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ended, moved, picks, type Drag } from './drag.ts'

const area = { x: 100, y: 100, width: 400, height: 300 }
const press = (kind: Drag['kind'], before: Drag['before'] = area): Drag => ({ kind, x: 200, y: 200, from: { x: 200, y: 200 }, orig: before ?? { x: 200, y: 200, width: 0, height: 0 }, before })

test('a press hides the toolbar only once the pointer moves: 2 points on the area or a handle, 4 off it', () => {
  for (const kind of ['move', 'se', 'n'] as const) {
    assert.equal(moved(press(kind), { x: 201, y: 201 }), false) // a click with a jitter
    assert.equal(moved(press(kind), { x: 202, y: 200 }), true)
  }
  assert.equal(moved(press('new', null), { x: 203, y: 200 }), false)
  assert.equal(moved(press('new', null), { x: 200, y: 204 }), true)
  assert.equal(moved({ ...press('move'), moved: true }, { x: 200, y: 200 }), true) // back where it went down: still a drag
})

test('a drag the system cuts short ends as a let go; Esc puts the area from before it back', () => {
  const resized = { ...area, width: 600 }
  const drag = { ...press('se'), moved: true }
  assert.deepEqual(ended(drag, resized, null, false), resized) // pointerup, pointercancel, lostpointercapture
  assert.deepEqual(ended(drag, resized, null, true), area)
  assert.equal(ended({ ...press('new', null), moved: true }, resized, null, true), null)
  assert.equal(ended({ ...press('new', null), moved: true }, { ...area, width: 20 }, null, false), null) // too small: a click
  const last = { x: 150, y: 150, width: 100, height: 100 }
  assert.deepEqual(ended(press('new', null), null, last, false), last) // a click on the last area picks it again
  assert.equal(ended(press('new'), area, last, false), null) // a click off the area lets go of it
})

test('↩ and a press start nothing during a drag, a countdown on any display, or past picking', () => {
  assert.equal(picks(null, false, 'picking', null), true)
  assert.equal(picks(null, false, 'picking', press('move')), false)
  assert.equal(picks(area, false, 'picking', null), false) // this display counts down
  assert.equal(picks(null, true, 'picking', null), false) // another one does
  for (const phase of ['counting', 'launching', 'starting', 'recording'] as const) assert.equal(picks(null, false, phase, null), false)
})
