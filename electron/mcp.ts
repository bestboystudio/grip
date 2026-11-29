// Owner: agents. The agents server's plumbing that needs no Electron (electron/agents.ts uses it):
//   serve    the Unix socket grip-mcp connects to, which listens again after any error, so a failed
//            bind or a purged folder never leaves Grip without a server until the next launch.
//   ledger   the ids agents wait on (export_project, share_project, record_demo), as they last stood, kept
//            in <userData>/agents.json: export_status answers for them after Grip restarts, and only
//            ended ones past each list's cap are forgotten, oldest first. One still running never is.
// Pure: no electron imports, so node:test runs it.
import { chmod, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, type Server, type Socket } from 'node:net'
import { log } from './log.ts'

const RETRY_MAX = 60_000

/** Listen at `path`, mode 0600, one `session` per connection; after an error, again in `retry` ms,
 *  twice as long each time it fails, a minute at most. `again()` listens anew at once (the socket file
 *  went); `close()` ends it for good. */
export function serve(path: string, session: (s: Socket) => void, retry = 1000) {
  let server: Server | undefined
  let timer: NodeJS.Timeout | undefined
  let wait = retry
  let closed = false
  const listen = () => {
    clearTimeout(timer)
    server?.close()
    if (closed) return
    try {
      rmSync(path, { force: true }) // a crashed run's: this one holds the single-instance lock
    } catch {}
    const s = (server = createServer({ allowHalfOpen: true }, session))
    s.on('error', (e) => {
      if (server !== s || closed) return
      log(`[agents] socket ${path}: ${e.message}; listening again in ${wait / 1000} s`)
      clearTimeout(timer)
      timer = setTimeout(listen, wait)
      wait = Math.min(wait * 2, RETRY_MAX)
    })
    s.listen(path, () => {
      wait = retry
      chmod(path, 0o600, () => {})
      log(`[agents] listening on ${path}`)
    })
  }
  listen()
  return {
    again: listen,
    close() {
      closed = true
      clearTimeout(timer)
      server?.close()
      try {
        rmSync(path, { force: true })
      } catch {}
    },
  }
}

const lists = new Map<string, Map<string, unknown>>()
let file = ''

/** Read what an earlier run kept at `path`, and keep every change there from now on. A missing or
 *  torn file starts empty: the worst it costs is an id export_status no longer knows. */
export function keepIn(path: string) {
  file = path
  lists.clear()
  try {
    for (const [name, pairs] of Object.entries(JSON.parse(readFileSync(path, 'utf8')))) {
      if (Array.isArray(pairs)) lists.set(name, new Map(pairs.filter((p): p is [string, unknown] => Array.isArray(p) && typeof p[0] === 'string')))
    }
  } catch {}
}

function save() {
  if (!file) return
  try {
    writeFileSync(`${file}.tmp`, JSON.stringify(Object.fromEntries([...lists].map(([name, list]) => [name, [...list]]))))
    renameSync(`${file}.tmp`, file)
  } catch (e) {
    log(`[agents] could not keep the agents' ids in ${file}: ${e}`)
  }
}

/** The list `name` in the ledger: `live` tells a running entry, which no cap forgets. `set` saves at once,
 *  so call it when the state changes, not on each progress tick. */
export function ledger<T>(name: string, cap: number, live: (v: T) => boolean) {
  const list = () => lists.get(name) ?? lists.set(name, new Map()).get(name)!
  return {
    get: (id: string) => list().get(id) as T | undefined,
    set(id: string, v: T) {
      const l = list()
      l.delete(id) // last changed goes last
      l.set(id, v)
      const ended = [...l].filter(([, x]) => !live(x as T))
      for (const [k] of ended.slice(0, Math.max(0, ended.length - cap))) l.delete(k)
      save()
    },
  }
}
