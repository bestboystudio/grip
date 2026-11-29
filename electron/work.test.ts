import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setLogSink } from './log.ts'
import { begin, busy, cancelQuit, confirmQuit, inFlight, quitCancelled, quitConfirmed, quitPrompt, resetForTest, settle, track } from './work.ts'

const lines: string[] = []
setLogSink((l) => lines.push(l))

test('the quit prompt names every kind in flight, and Cancel is the default', () => {
  resetForTest()
  assert.equal(quitPrompt(inFlight()), null, 'nothing runs: no prompt')
  const play = begin('playback', 'Demo')
  assert.equal(quitPrompt(inFlight()), null, 'a playing preview never asks')
  assert.ok(busy(), 'but the away restart waits for it')
  const ex = begin('export', 'Demo #1 ✨')
  begin('export', 'café')
  const up = begin('upload', 'Demo')
  let p = quitPrompt(inFlight())!
  assert.equal(p.message, '2 exports are in progress.')
  assert.match(p.detail, /stops the export/)
  assert.match(p.detail, /upload goes on the next time/)
  assert.match(p.detail, /Also running: a share upload is in progress\./)
  assert.deepEqual(p.buttons, ['Cancel', 'Stop and Quit'])
  assert.equal(p.defaultId, 0)
  assert.equal(p.cancelId, 0)
  const rec = begin('starting', '')
  p = quitPrompt(inFlight())!
  assert.equal(p.message, 'Grip is starting a recording.', 'a take is the headline')
  assert.match(p.detail, /Nothing is recorded yet: quitting cancels it\./)
  assert.deepEqual(p.buttons, ['Cancel', 'Quit'], 'nothing to save yet')
  rec.update({ kind: 'recording' })
  p = quitPrompt(inFlight())!
  assert.equal(p.message, 'You are still recording.')
  assert.deepEqual(p.buttons, ['Keep Recording', 'Save Recording and Quit'])
  assert.equal(p.quit, 1)
  rec.update({ kind: 'saving' })
  ex.end()
  up.end()
  play.end()
  for (const w of inFlight('export')) w.abort()
  resetForTest()
  begin('saving', 'Recording')
  p = quitPrompt(inFlight())!
  assert.equal(p.message, 'Grip is saving your recording.')
  assert.deepEqual(p.buttons, ['Quit After Saving'], 'only a save: one button, nothing to keep')
  assert.equal(p.quit, 0)
  assert.deepEqual(quitPrompt(inFlight(), 'Restart')!.buttons, ['Restart After Saving'], 'Restart to Update asks to restart')
  begin('export', 'Demo')
  assert.deepEqual(quitPrompt(inFlight('export'), 'Restart')!.buttons, ['Cancel', 'Stop and Restart'])
})

test('nothing is aborted until the quit is confirmed, and work begun after is aborted at once', async () => {
  resetForTest()
  const aborted: string[] = []
  const hooks: string[] = []
  quitConfirmed.push(() => hooks.push('confirmed'))
  quitCancelled.push(() => hooks.push('cancelled'))
  const a = begin('analysis', 'Demo', { abort: () => (aborted.push('analysis'), a.end('aborted')) })
  cancelQuit('the prompt')
  assert.equal(aborted.length, 0, "nothing aborted before the answer")
  assert.deepEqual(hooks, ['cancelled'])
  confirmQuit()
  confirmQuit()
  assert.deepEqual(aborted, ['analysis'], 'once')
  assert.deepEqual(hooks, ['cancelled', 'confirmed'])
  const late = begin('analysis', 'Late', { abort: () => (aborted.push('late'), late.end('aborted')) })
  await Promise.resolve()
  assert.deepEqual(aborted, ['analysis', 'late'])
  assert.equal(inFlight().length, 0)
})

test('settle waits for every work, ones begun meanwhile too, under one timeout', async () => {
  resetForTest()
  let save: { end(): void } | undefined
  const rec = begin('recording', '', {
    abort: () =>
      setTimeout(() => {
        save = begin('saving', 'Recording') // the save begins as the recording ends
        rec.end()
        setTimeout(() => save!.end(), 20)
      }, 10),
  })
  confirmQuit()
  assert.deepEqual(await settle(1000), [])
  // A hung one: settle gives up and names it.
  resetForTest()
  begin('export', 'Hung')
  const t = Date.now()
  const left = await settle(50)
  assert.equal(left.length, 1)
  assert.ok(Date.now() - t < 500)
  assert.ok(lines.some((l) => l.includes('[quit] gave up waiting') && l.includes('Hung')))
})

test('track ends with its promise, either way', async () => {
  resetForTest()
  const ok = track('transcription', 'Demo', Promise.resolve(1))
  const bad = track('demo', 'Page', Promise.reject(new Error('page hung')))
  assert.equal(inFlight().length, 2)
  assert.equal(await ok, 1)
  await bad.catch(() => {})
  await Promise.resolve()
  assert.equal(inFlight().length, 0)
  assert.ok(lines.some((l) => l.includes('end demo “Page”') && l.includes('page hung')))
})
