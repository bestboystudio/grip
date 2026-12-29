import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tooltip } from './tooltip.ts'

test('a tooltip that names an icon button names it again when its text changes, and never over a name it has', () => {
  Object.assign(globalThis, { document: { documentElement: { dataset: {} } } })
  const button = (own?: string) => {
    const attrs = new Map(own ? [['aria-label', own]] : [])
    return { attrs, textContent: ' ', addEventListener() {}, removeEventListener() {}, matches: () => false, hasAttribute: (k: string) => attrs.has(k), setAttribute: (k: string, v: string) => attrs.set(k, v), removeAttribute: (k: string) => attrs.delete(k) }
  }
  /** Svelte's own order: the old attachment's cleanup, then the new one. */
  const names = (b: ReturnType<typeof button>) => {
    const off = tooltip('Presets')(b as unknown as HTMLElement)
    const first = b.attrs.get('aria-label')
    ;(off as () => void)()
    tooltip('Style')(b as unknown as HTMLElement)
    return [first, b.attrs.get('aria-label')]
  }
  assert.deepEqual(names(button()), ['Presets', 'Style'])
  assert.deepEqual(names(button('Mine')), ['Mine', 'Mine'])
})
