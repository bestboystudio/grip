import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultStyle, lookOn, sameLook } from './project.ts'

test('sameLook: a preset applied stays the same look until the style changes, whatever its key order, camera corner, or auto zoom level', () => {
  const look = { ...defaultStyle(), padding: 120, background: { kind: 'wallpaper' as const, id: 'spring-meadow' } }
  const style = { ...defaultStyle(), camera: { ...defaultStyle().camera, position: 'top-left' as const }, autoZoom: { enabled: true, level: 2.65 } }
  const applied = lookOn(look, style)
  assert.equal(applied.camera.position, 'top-left') // the recording's corner wins
  assert.equal(applied.autoZoom.level, 2.65) // and so does the depth its text needs
  assert.ok(sameLook(look, applied))
  const reordered = Object.fromEntries(Object.entries(applied).reverse()) as typeof applied
  assert.ok(sameLook(look, reordered))
  assert.ok(!sameLook(look, { ...applied, padding: 56 }))
  assert.ok(!sameLook(look, { ...applied, cursor: { ...applied.cursor, size: 2 } }))
})
