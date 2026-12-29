// Client side of the Bestboy platform's link API (bestboy.dev). Pure Node (fetch + fs): the main process runs it
// (electron/share.ts, electron/account.ts), and electron/upload.test.ts drives it against a fake.
//
//   POST   /api/items {kind, title, private, size, name, duration?, width?, height?, terms?, versionOf?} -> item;
//          counts one upload. versionOf: a ready video's id, which answers as its next version, uploading at offset 0,
//          and plays it behind the same link from finalize on
//   GET    /api/items/:id                       -> item: {id, state, offset, part, link, key, views, comments, …}
//   PUT    /api/items/:id/data?offset=n <bytes> exactly min(part, size - n) bytes -> {offset}
//   POST   /api/items/:id/finalize              -> item, state "ready"
//   PUT    /api/items/:id/poster <jpeg>         PUT /api/items/:id/gif <gif>, before finalize
//   PATCH  /api/items/:id {private}             DELETE /api/items/:id
//
// Every mutating call names a Content-Type (the server refuses one without, as it would a cross-site form).
// Errors are JSON {error, ...extra}. 409 {offset}: resume from there. 401: signed out. 402 {limit, resetsAt}: the
// team's uploads for the month are used. 408 (a part arrived short), 425, 429, and 5xx pass; other 4xx are final.
//
// An upload survives anything transient (network loss, server restart, app restart): every attempt asks the
// server for its offset and continues from there. A part cut off midway is dropped whole by the server and sent
// again. Only answers that retrying cannot fix end it, and about an hour of failures in a row (`retry`): a server
// that stays down, or a Mac that stays offline, ends it with the reason instead of retrying for ever.
// Each call sends the token the account holds then, so a sign-out and sign-in while one is out carries on.
//
// STUDIO_FAKE_UPLOAD=5xx|offline|401 (dev and hidden runs only, set through electron/account.ts): every item call
// answers as a server that is down, a network that is gone, or a revoked token would, without reaching the
// server. 5xx and offline retry until the cap ends the upload; 401 ends it at once and signs out.
import { createReadStream, openAsBlob } from 'node:fs'
import { stat } from 'node:fs/promises'
import { basename } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { date, t } from '../src/shared/i18n.ts'

/** What the server says about an item (as its team sees it). */
export interface RemoteItem {
  id: string
  kind: 'video' | 'project'
  title: string
  private: boolean
  state: 'uploading' | 'ready' | 'expired'
  size: number
  offset: number
  part: number
  link: string
  key: string
  views: number
  comments: number
  duration?: number
  version?: number // the version's number, from 1
  expiresAt: string | null
}

export interface Upload {
  file: string // the bytes to send
  kind: 'video' | 'project'
  title: string
  private: boolean
  size: number // recorded when the share started: the file must not change underneath a resumed upload
  mtimeMs: number
  meta?: { duration: number; width: number; height: number } // a video's, for the link page's layout
  chapters?: Array<{ t: number; title: string }> // moments the link page lists, in seconds of the video
  terms?: string // the Terms date the Share button showed beside it: creating the item accepts them
  versionOf?: string // a ready video's id: this upload is its next version, behind its link and with its privacy
  gif?: string // a GIF of the video, for places that show images but play no video (a pull request)
  remote?: RemoteItem // set once the server created the item; the link works from then on
  posterSent?: boolean
  gifSent?: boolean
}

export interface Hooks {
  signal?: AbortSignal
  /** Bytes the server holds (or is receiving), and what the upload is doing. */
  progress(sent: number, state: 'uploading' | 'processing' | 'waiting', note?: string): void
  /** The item exists with the right privacy: persist `job.remote` (resume needs it) and hand out the link.
   *  Called once per upload() call, so also after an app restart. */
  created(): void | Promise<void>
  poster?: () => Promise<Buffer | null>
}

/** A failure that retrying will not fix (signed out, over the limit, bad request, gone, file changed). */
export class ShareError extends Error {
  status?: number
  opensAt?: string // 402: when uploads open again (ISO)
  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }
}

/** 402 at item creation: why the share was refused, and the day (UTC) uploads open again. */
export function usedUp(resetsAt: unknown): ShareError {
  const at = new Date(typeof resetsAt === 'string' ? resetsAt : NaN)
  const valid = !isNaN(at.getTime())
  const e = new ShareError(
    valid
      ? t('This month’s uploads are used. Your links keep playing, and uploads open again on {date}.', { date: date(at, { month: 'long', day: 'numeric', timeZone: 'UTC' }) })
      : t('This month’s uploads are used. Your links keep playing, and uploads open again next month.'),
    402,
  )
  if (valid) e.opensAt = at.toISOString()
  return e
}

export class RemoteError extends Error {
  status: number
  data: any
  constructor(status: number, data: any) {
    super(data?.error ?? t('The share server answered {status}.', { status: String(status) }))
    this.status = status
    this.data = data
  }
}

/** Sent with every call (electron/account.ts sets it): Node's own `node` reads as a script, whose calls the platform
 *  leaves out of its counts. `fake`: STUDIO_FAKE_UPLOAD, the answer every item call gets instead of the server's. */
export const client = { userAgent: '', fake: '' as '' | '5xx' | 'offline' | '401' }

/** How an upload retries what may pass: waits from `first` ms, doubling to `max`, and ends after `tries` failures
 *  in a row. 125 is about an hour, counted in tries, so a Mac asleep (its timers stop) does not use it up. */
export const retry = { first: 1000, max: 30_000, tries: 125 }

function fakeAnswer(kind: string): Response {
  if (kind === 'offline') throw new TypeError('fetch failed')
  return Response.json({ error: `STUDIO_FAKE_UPLOAD=${kind} answered.` }, { status: kind === '401' ? 401 : 503 })
}

/** One API call. JSON in and out; a Readable is sent as bytes, a Buffer as a JPEG, a Blob as its type. */
export async function api(server: string, token: string, method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<any> {
  const headers: Record<string, string> = client.userAgent ? { 'user-agent': client.userAgent } : {}
  if (token) headers.authorization = `Bearer ${token}`
  const init: RequestInit & { duplex?: 'half' } = { method, headers, signal }
  if (body instanceof Readable) {
    init.body = Readable.toWeb(body) as ReadableStream
    init.duplex = 'half'
    headers['content-type'] = 'application/octet-stream'
  } else if (Buffer.isBuffer(body)) {
    init.body = new Uint8Array(body)
    headers['content-type'] = 'image/jpeg'
  } else if (body instanceof Blob) {
    init.body = body
    headers['content-type'] = body.type
  } else if (body !== undefined) init.body = JSON.stringify(body)
  if (method !== 'GET') headers['content-type'] ??= 'application/json'
  const r = client.fake && path.startsWith('/api/items') ? fakeAnswer(client.fake) : await fetch(server.replace(/\/+$/, '') + path, init)
  const data = r.status === 204 ? null : await r.json().catch(() => null)
  if (r.ok) return data
  if (r.status === 401) throw new ShareError(t('Sign in to share links.'), 401)
  if (r.status === 402) throw usedUp(data?.resetsAt)
  if (r.status < 500 && ![408, 409, 425, 429].includes(r.status)) throw new ShareError(new RemoteError(r.status, data).message, r.status)
  throw new RemoteError(r.status, data)
}

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => (clearTimeout(t), reject(signal.reason)), { once: true })
  })

/** Upload `job` to `server` until it is ready; returns the final item. Mutates job.remote, job.private (a version's is
 *  its link's), job.posterSent, and job.gifSent. `token` answers the account's token at each call. */
export async function upload(server: string, token: () => string, job: Upload, hooks: Hooks): Promise<RemoteItem> {
  const { signal } = hooks
  let used = '' // the token the last call sent
  const call = (method: string, path: string, body?: unknown) => api(server, (used = token()), method, path, body, signal)
  let delay = retry.first
  let failures = 0
  let sent = 0
  let announced = false
  const report = (n: number, state: 'uploading' | 'processing' | 'waiting', note?: string) => hooks.progress((sent = n), state, note)

  async function attempt(): Promise<RemoteItem> {
    const s = await stat(job.file).catch(() => null)
    if (!s) throw new ShareError(t('The file to share is gone. Share it again.'))
    if (s.size !== job.size || s.mtimeMs !== job.mtimeMs) throw new ShareError(t('The file changed during the upload. Share it again.'))
    if (!job.remote) {
      const fields = { kind: job.kind, title: job.title, private: job.private, size: job.size, name: basename(job.file), terms: job.terms, chapters: job.chapters, versionOf: job.versionOf, ...job.meta }
      // A 409 has no offset to resume from: the link's first version still uploads, and retrying would never end.
      job.remote = await call('POST', '/api/items', fields).catch((e) => { throw e instanceof RemoteError && e.status === 409 ? new ShareError(e.message, 409) : e })
      if (job.versionOf) job.private = job.remote!.private // a version keeps its link's privacy
    }
    const id = job.remote!.id
    // Privacy changed while the item was being created (or offline): the server must agree before the link goes out.
    if (job.remote!.private !== job.private) job.remote = await call('PATCH', `/api/items/${id}`, { private: job.private })
    if (!announced) {
      announced = true
      await hooks.created()
    }
    if (hooks.poster && !job.posterSent) {
      const jpg = await hooks.poster()
      // A rejected poster only costs the link preview image.
      if (jpg) await call('PUT', `/api/items/${id}/poster`, jpg).catch((e) => { if (!(e instanceof ShareError)) throw e })
      job.posterSent = true
    }
    let item: RemoteItem = await call('GET', `/api/items/${id}`)
    // A version reads as another once it was dropped (a newer one started, or it waited a week): its bytes are unwanted.
    if (job.versionOf && item.version !== job.remote!.version) throw new ShareError(t('This version was dropped before its upload finished. Share it again.'))
    let offset = item.offset
    while (item.state === 'uploading' && offset < job.size) {
      report(offset, 'uploading')
      const body = createReadStream(job.file, { start: offset, end: Math.min(offset + item.part, job.size) - 1 }).pipe(
        new Transform({
          transform(chunk: Buffer, _enc, cb) {
            report(sent + chunk.length, 'uploading')
            cb(null, chunk)
          },
        }),
      )
      try {
        offset = (await call('PUT', `/api/items/${id}/data?offset=${offset}`, body)).offset
        delay = retry.first // moving again: the next hiccup starts the backoff and the count over
        failures = 0
      } catch (e) {
        body.destroy()
        if (!(e instanceof RemoteError && e.status === 409 && typeof e.data?.offset === 'number')) throw e
        offset = e.data.offset
      }
    }
    report(job.size, 'processing')
    if (job.gif && !job.gifSent) {
      // After the video, which matters more. A rejected GIF (over the limit, or a platform without GIFs) or one
      // deleted since only costs the image, as a poster does.
      const gif = await openAsBlob(job.gif, { type: 'image/gif' }).catch(() => null)
      if (gif) await call('PUT', `/api/items/${id}/gif`, gif).catch((e) => { if (!(e instanceof ShareError)) throw e })
      job.gifSent = true
    }
    item = await call('POST', `/api/items/${id}/finalize`)
    job.remote = item
    return item
  }

  for (;;) {
    try {
      return await attempt()
    } catch (e) {
      if (signal?.aborted) throw e
      // Signed out and in again while the call was out: the old token's 401 says nothing of the new one.
      if (e instanceof ShareError && e.status === 401 && token() && token() !== used) continue
      if (e instanceof ShareError) throw e
      const reason = e instanceof RemoteError ? e.message : t('Cannot reach {host}.', { host: new URL(server).host })
      if (++failures >= retry.tries) throw new ShareError(t('{reason} Grip stopped retrying. Share it again.', { reason }))
      report(Math.min(sent, job.size), 'waiting', t('{reason} Retrying in {s} s.', { reason, s: Math.round(delay / 1000) }))
      await sleep(delay, signal)
      delay = Math.min(delay * 2, retry.max)
    }
  }
}
