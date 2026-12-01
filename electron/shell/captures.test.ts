import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dropped, KEEP, period, recents, remember, type Capture } from './captures.ts'
import type { RecentProject } from '../projects.ts'

test('recent captures: newest first, once per path, KEEP at most, and only Grip’s own files go', () => {
  const own = '/Users/me/Library/Application Support/Grip/Screenshots'
  const shot = (n: number, dir = own): Capture => ({ kind: 'shot', path: `${dir}/Screenshot #${n} ✨ café.png`, at: n })
  const rec: Capture = { kind: 'recording', path: '/Users/me/Movies/Grip/Demo #1 ✨ café.grip', at: 0 }
  const desktop = shot(1, '/Users/me/Desktop')

  let list: Capture[] = []
  const shots = Array.from({ length: KEEP - 2 }, (_, i) => shot(i + 2))
  for (const c of [rec, desktop, ...shots]) list = remember(list, c)
  assert.equal(list.length, KEEP)
  assert.deepEqual(list.slice(-3).map((c) => c.at), [2, 1, 0])

  // The same capture again moves to the top instead of showing twice.
  assert.deepEqual(remember(list, shot(2)).map((c) => c.at).slice(0, 2), [2, KEEP - 1])

  // Two more push out the recording and the Desktop screenshot: neither file is Grip's to delete.
  const next = remember(remember(list, shot(KEEP)), shot(KEEP + 1))
  assert.deepEqual(next.map((c) => c.at).slice(-2), [3, 2])
  assert.deepEqual(dropped(list, next, own), [])
  // One more pushes out a screenshot in Grip's folder: that file goes.
  assert.deepEqual(dropped(next, remember(next, shot(KEEP + 2)), own), [shot(2).path])
  // Moved to the Desktop (Save to Desktop): Grip's copy goes, the Desktop file stays listed.
  const moved = next.map((c) => (c.path === shot(KEEP + 1).path ? shot(KEEP + 1, '/Users/me/Desktop') : c))
  assert.deepEqual(dropped(next, moved, own), [shot(KEEP + 1).path])
})

test('a drawn screenshot’s image as taken goes with it, and stays while it moves to the Desktop', () => {
  const own = '/Users/me/Library/Application Support/Grip/Screenshots'
  const raw = `${own}/Unmarked/Screenshot #1 ✨ café.png`
  const marks = { raw, shapes: [] }
  const shot: Capture = { kind: 'shot', path: `${own}/Screenshot #1 ✨ café.png`, at: 1, marks }
  const saved: Capture = { ...shot, path: '/Users/me/Desktop/Screenshot #1 ✨ café.png' }
  assert.deepEqual(dropped([shot], [saved], own), [shot.path])
  assert.deepEqual(dropped([saved], [], own), [raw])
  assert.deepEqual(dropped([shot], [], own), [shot.path, raw])
})

test('Recent: Finder’s date headers, one row per capture or project, newest first', () => {
  const now = new Date(2026, 10, 29, 9) // Sun Nov 29, 09:00
  const at = (m: number, d: number, h = 12, y = 2026) => new Date(y, m, d, h).getTime()
  assert.equal(period(at(10, 29, 0), now), 'Today')
  assert.equal(period(at(10, 28, 23), now), 'Yesterday')
  assert.equal(period(at(10, 23), now), 'Previous 7 Days')
  assert.equal(period(at(10, 22), now), 'Previous 30 Days')
  assert.equal(period(at(9, 31), now), 'Previous 30 Days')
  assert.equal(period(at(9, 30), now), new Date(at(9, 30)).toLocaleDateString([], { month: 'long' }))
  assert.equal(period(at(11, 31, 12, 2025), now), '2025')
  // A spring day lasts 23 hours (Mar 29, 2026 in Europe, Mar 8 in the US): it is still a whole day.
  for (const d of [29, 8]) assert.equal(period(at(2, d, 0), new Date(2026, 2, d + 1, 0)), 'Yesterday')

  const dir = '/Users/me/Movies/Grip'
  const project = (name: string, duration: number, opened: number, modified = 0): RecentProject => ({ path: `${dir}/${name}.grip`, name, duration, opened, modified, thumbnail: null })
  const caps: Array<Capture & { duration?: number }> = [
    { kind: 'shot', path: '/Users/me/Desktop/Screenshot 2026-11-29 at 08.10.00.png', at: at(10, 29, 8) },
    { kind: 'recording', path: `${dir}/Recording 2026-11-28 at 10.00.00.grip`, at: at(10, 28, 10), duration: 24 },
    { kind: 'recording', path: `${dir}/Recording 2026-11-29 at 07.00.00.grip`, at: at(10, 29, 7), duration: 5 }, // since opened: its project
    { kind: 'shot', path: '/Users/me/Desktop/Screenshot 2026-11-20 at 09.00.00.png', at: at(10, 20), project: `${dir}/Screenshot 2026-11-20 at 09.00.00.grip` }, // Edit made its project
  ]
  const projects = [
    project('Recording 2026-11-29 at 07.00.00', 5, at(10, 28, 9)), // the later of its capture and its last open sorts it
    project('Demo #1 ✨ café', 62, at(10, 29, 6)),
    project('Screenshot 2026-11-20 at 09.00.00', 0, at(10, 21)),
    project('Old talk', 600, 0, at(9, 1)), // opened before Grip kept open times: its last save
  ]
  const time = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const day = (ms: number) => `${new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time(ms)}`
  const items = recents(caps, projects, now)
  assert.deepEqual(items.map((r) => [r.label, r.card, r.group]), [
    [`Screenshot, ${time(at(10, 29, 8))}`, true, 'Today'],
    [`Recording (00:05), ${time(at(10, 29, 7))}`, false, 'Today'],
    [`Demo #1 ✨ café (01:02), ${time(at(10, 29, 6))}`, false, 'Today'],
    [`Recording (00:24), ${time(at(10, 28, 10))}`, true, 'Yesterday'],
    [`Screenshot, ${day(at(10, 21))}`, false, 'Previous 30 Days'],
    [`Old talk (10:00), ${day(at(9, 1))}`, false, new Date(at(9, 1)).toLocaleDateString([], { month: 'long' })],
  ])
  assert.equal(new Set(items.map((r) => r.path)).size, items.length)
})
