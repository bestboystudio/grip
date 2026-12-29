// The real upload client against a small in-process fake of the platform's item API (electron/upload.ts lists it).
import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer, type IncomingMessage } from 'node:http'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { client, retry, ShareError, upload, usedUp, type Upload } from './upload.ts'

const PART = 64 * 1024
const TOKEN = 't'.repeat(43)
const token = () => TOKEN
client.userAgent = 'Grip/1.2.3 (Macintosh; Mac OS X 15.6.1)'

/** What the server holds, the calls it answered, and the misfortunes to stage on the next part uploads. */
const fake = {
  ...{ id: 'x7Kq2mP9aB3c', parts: [] as Buffer[], size: 0, ready: false, private: false, version: 1, gif: undefined as Buffer | undefined, calls: [] as string[] },
  ...{ limitReached: false, gifStatus: 0, lostAnswer: false, cutPart: false, terms: undefined as unknown },
  /** Tokens it takes, and what happens as the next part arrives (the user signs out and in meanwhile). */
  ...{ tokens: new Set([TOKEN]), onPart: undefined as (() => void) | undefined },
}

const body = (req: IncomingMessage) =>
  new Promise<Buffer>((resolve) => {
    const chunks: Buffer[] = []
    req.on('data', (c) => chunks.push(c)).on('end', () => resolve(Buffer.concat(chunks)))
  })

const server = createServer(async (req, res) => {
  const send = (status: number, data?: object) => res.writeHead(status, { 'content-type': 'application/json' }).end(data && JSON.stringify(data))
  const offset = () => Math.min(fake.parts.length * PART, fake.size)
  const item = () => ({ id: fake.id, state: fake.ready ? 'ready' : 'uploading', private: fake.private, size: fake.size, offset: offset(), part: PART, version: fake.version, link: `http://fake/v/${fake.id}` })
  const onPart = req.method === 'PUT' && req.url!.includes('/data') ? fake.onPart : undefined
  if (onPart) {
    fake.onPart = undefined
    onPart()
  }
  if (![...fake.tokens].some((t) => req.headers.authorization === `Bearer ${t}`)) return send(401, { error: 'Sign in first.' })
  if (req.method !== 'GET' && !req.headers['content-type']) return send(403, { error: 'No content type.' })
  // Every call names Grip: the platform leaves a script's `node` out of its counts.
  if (req.headers['user-agent'] !== client.userAgent) return send(403, { error: 'Not Grip.' })
  const url = new URL(req.url!, 'http://fake')
  fake.calls.push(`${req.method} ${url.pathname}`)
  if (req.method === 'POST' && url.pathname === '/api/items') {
    const b = JSON.parse((await body(req)).toString())
    // A version is an upload like any other: it counts against the month.
    if (fake.limitReached) return send(402, { error: 'Your team used its 25 uploads for this month.', limit: 25, resetsAt: '2026-11-01T00:00:00.000Z' })
    if (b.versionOf !== undefined && (b.versionOf !== fake.id || !fake.ready)) return send(409, { error: 'Its first version still uploads.' })
    if (b.versionOf) Object.assign(fake, { parts: [], size: b.size, ready: false, version: fake.version + 1 }) // the link's privacy stays
    else Object.assign(fake, { id: Math.random().toString(36).slice(2, 14), parts: [], size: b.size, ready: false, private: b.private, version: 1, terms: b.terms })
    return send(201, item())
  }
  if (req.method === 'GET') return send(200, item())
  if (url.pathname.endsWith('/poster')) return send(204)
  if (url.pathname.endsWith('/gif')) {
    if (fake.gifStatus || req.headers['content-type'] !== 'image/gif') return send(fake.gifStatus || 400, { error: 'No GIF.' })
    fake.gif = await body(req)
    return send(204)
  }
  if (url.pathname.endsWith('/finalize')) return offset() < fake.size ? send(409, { offset: offset() }) : ((fake.ready = true), send(200, item()))
  if (req.method === 'PUT' && url.pathname.endsWith('/data')) {
    const at = Number(url.searchParams.get('offset'))
    if (at !== offset()) return send(409, { offset: offset() })
    if (fake.cutPart && at > 0) {
      // The connection drops partway: the server keeps nothing of this part.
      fake.cutPart = false
      req.once('data', () => req.socket.destroy())
      return
    }
    const bytes = await body(req)
    if (bytes.length !== Math.min(PART, fake.size - at)) return send(408, { error: 'Short part.', offset: at })
    fake.parts.push(bytes)
    // The part landed but its answer is lost; the retry learns the offset from a 409.
    if (fake.lostAnswer) return (fake.lostAnswer = false), send(409, { offset: offset() })
    return send(200, { offset: offset() })
  }
  send(404, { error: 'Not found.' })
})
await new Promise<void>((r) => server.listen(0, r))
after(() => server.close())
const URL_ = `http://localhost:${(server.address() as { port: number }).port}`

const dir = mkdtempSync(join(tmpdir(), 'grip-upload-'))
after(() => rmSync(dir, { recursive: true, force: true }))
function job(name: string, size: number): Upload {
  const file = join(dir, name)
  writeFileSync(file, Buffer.from(Array.from({ length: size }, (_, i) => (i * 7) % 251)))
  const s = statSync(file)
  return { file, kind: 'video', title: 'Demo #1 ✨ café', private: false, size, mtimeMs: s.mtimeMs, meta: { duration: 24, width: 1920, height: 1080 } }
}

test('parts resume after a lost answer and a dropped connection, and arrive whole and in order', async () => {
  const j = { ...job('Demo #1 ✨ café.mp4', 3 * PART + 1234), terms: '2026-11-02' }
  Object.assign(fake, { lostAnswer: true, cutPart: true })
  const states: string[] = []
  const item = await upload(URL_, token,j, { progress: (_n, s) => states.push(s), created() {} })
  assert.equal(item.state, 'ready')
  assert.equal(fake.terms, '2026-11-02', 'the Terms date the Share button showed is accepted with the item')
  assert.ok(states.includes('waiting'), 'reported waiting while the part was resent')
  assert.deepEqual(Buffer.concat(fake.parts), readFileSync(j.file))
})

test('the monthly limit, a version’s too, and a signed-out token end the upload with the reason', async () => {
  fake.limitReached = true
  await assert.rejects(upload(URL_, token,job('over.mp4', 10), { progress() {}, created() {} }), (e: ShareError) => {
    // Why and when, in UTC, without a count; no retry.
    assert.equal(e.message, 'This month’s uploads are used. Your links keep playing, and uploads open again on November 1.')
    return e instanceof ShareError && e.status === 402 && e.opensAt === '2026-11-01T00:00:00.000Z'
  })
  assert.match(usedUp(undefined).message, /open again next month\.$/)
  fake.ready = true
  await assert.rejects(upload(URL_, token,{ ...job('over-version.mp4', 10), versionOf: fake.id }, { progress() {}, created() {} }), (e: ShareError) => e.status === 402 && !!e.opensAt)
  fake.limitReached = false
  await assert.rejects(
    upload(URL_, () => 'nope', job('signed-out.mp4', 10), { progress() {}, created() {} }),
    (e: ShareError) => e instanceof ShareError && e.status === 401 && e.message === 'Sign in to share links.',
  )
})

test('a version resumes behind the same link, keeps its privacy, and sends its GIF before finalize', async () => {
  Object.assign(fake, { ready: true, private: true, version: 1, calls: [] })
  const link = fake.id
  const gif = join(dir, 'Demo #1 ✨ café.gif')
  writeFileSync(gif, 'GIF89a and the rest')
  const j: Upload = { ...job('version.mp4', 2 * PART + 7), versionOf: link, gif }
  // Grip quits once the version exists; it resumes from share.json, where remote is the version.
  const ac = new AbortController()
  await assert.rejects(upload(URL_, token,j, { signal: ac.signal, progress() {}, created: () => ac.abort() }))
  const item = await upload(URL_, token,j, { progress() {}, created() {} })
  assert.equal(item.id, link)
  assert.equal(item.version, 2)
  assert.equal(item.private, true, 'a version keeps its link’s privacy')
  assert.deepEqual(Buffer.concat(fake.parts), readFileSync(j.file))
  assert.deepEqual(fake.gif, readFileSync(gif))
  const calls = fake.calls.filter((c) => !c.startsWith('GET') && !c.endsWith('/data'))
  assert.deepEqual(calls, ['POST /api/items', `PUT /api/items/${link}/gif`, `POST /api/items/${link}/finalize`])
})

test('a version of a link whose first upload is unfinished ends at once', async () => {
  fake.ready = false
  await assert.rejects(upload(URL_, token,{ ...job('early.mp4', 10), versionOf: fake.id }, { progress() {}, created() {} }), (e: ShareError) => e instanceof ShareError && e.status === 409)
})

test('a GIF the server refuses costs only the image', async () => {
  fake.gifStatus = 404 // a platform without GIFs
  const gif = join(dir, 'refused.gif')
  writeFileSync(gif, 'GIF89a')
  const item = await upload(URL_, token,{ ...job('refused.mp4', 10), gif }, { progress() {}, created() {} })
  fake.gifStatus = 0
  assert.equal(item.state, 'ready')
  assert.ok(fake.calls.includes(`PUT /api/items/${item.id}/gif`), 'the GIF was offered')
})

test('a server that stays down or a Mac that stays offline ends the upload after the retry cap, backing off', async () => {
  const was = { ...retry }
  Object.assign(retry, { first: 20, max: 80, tries: 5 })
  try {
    for (const kind of ['5xx', 'offline'] as const) {
      client.fake = kind // STUDIO_FAKE_UPLOAD
      const waits: Array<{ at: number; note?: string }> = []
      await assert.rejects(upload(URL_, token, job(`down-${kind}.mp4`, 10), { progress: (_n, s, note) => s === 'waiting' && waits.push({ at: performance.now(), note }), created() {} }), (e: ShareError) => {
        assert.ok(e instanceof ShareError, 'final: the caller reports it, nothing retries it again')
        assert.match(e.message, kind === '5xx' ? /^STUDIO_FAKE_UPLOAD=5xx answered\. Grip stopped retrying\. Share it again\.$/ : /^Cannot reach localhost:\d+\. Grip stopped retrying\. Share it again\.$/)
        return true
      })
      assert.equal(waits.length, retry.tries - 1, `${kind}: waits between tries`)
      assert.match(waits[0].note!, /Retrying in \d+ s\.$/)
      // Each wait doubles up to the ceiling (a timer never fires early; a ms of slack for its rounding).
      const gaps = waits.slice(1).map((w, i) => w.at - waits[i].at)
      gaps.forEach((g, i) => assert.ok(g >= [20, 40, 80][i] - 1, `${kind}: wait ${i + 1} was ${g.toFixed(1)} ms`))
    }
  } finally {
    client.fake = ''
    Object.assign(retry, was)
  }
})

test('a sign-out and sign-in during an upload carries on with the new token; a revoked one ends it', async () => {
  const fresh = 'n'.repeat(43)
  let current = TOKEN
  // The user signs out (the server revokes the old token) and in again while a part is on its way.
  fake.onPart = () => {
    fake.tokens.delete(TOKEN)
    fake.tokens.add(fresh)
    current = fresh
  }
  const j = job('relogged.mp4', 2 * PART + 5)
  try {
    const item = await upload(URL_, () => current, j, { progress() {}, created() {} })
    assert.equal(item.state, 'ready')
    assert.deepEqual(Buffer.concat(fake.parts), readFileSync(j.file))
    // Revoked with no new sign-in: signed out, no retry.
    fake.tokens.delete(fresh)
    await assert.rejects(upload(URL_, () => current, job('revoked.mp4', 10), { progress() {}, created() {} }), (e: ShareError) => e instanceof ShareError && e.status === 401)
    fake.tokens.add(TOKEN)
    client.fake = '401' // STUDIO_FAKE_UPLOAD
    const before = fake.calls.length
    await assert.rejects(upload(URL_, token, job('fake-401.mp4', 10), { progress() {}, created() {} }), (e: ShareError) => e instanceof ShareError && e.status === 401)
    assert.equal(fake.calls.length, before, 'a faked answer never reaches the server')
  } finally {
    client.fake = ''
    fake.tokens = new Set([TOKEN])
  }
})
