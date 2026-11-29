import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { connect, createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { setLogSink } from './log.ts'
import { keepIn, ledger, serve } from './mcp.ts'

const lines: string[] = []
setLogSink((l) => lines.push(l))
const until = async (ok: () => boolean, ms = 5000) => {
  for (const end = Date.now() + ms; !ok(); await new Promise((r) => setTimeout(r, 20))) if (Date.now() > end) throw new Error('timed out')
}

test('the ledger keeps every live id and the newest ended ones, across a restart', () => {
  const dir = mkdtempSync(join(tmpdir(), 'grip-ledger-'))
  const file = join(dir, 'agents #1 ✨.json')
  try {
    keepIn(file)
    const jobs = ledger<{ state: string }>('exports', 2, (j) => j.state === 'running')
    jobs.set('a', { state: 'running' }) // the oldest, still running
    for (const id of ['b', 'c', 'd']) jobs.set(id, { state: 'done' })
    assert.deepEqual(jobs.get('a'), { state: 'running' }, 'no cap forgets a live id')
    assert.equal(jobs.get('b'), undefined, 'the oldest ended one goes')
    assert.deepEqual([jobs.get('c'), jobs.get('d')], [{ state: 'done' }, { state: 'done' }])
    ledger<number>('demos', 5, () => false).set('x', 1)

    keepIn(file) // the next launch
    assert.deepEqual(jobs.get('a'), { state: 'running' }, 'ids outlive a restart')
    assert.equal(ledger<number>('demos', 5, () => false).get('x'), 1, 'each list in the one file')

    writeFileSync(file, '{"exports": [["a", {"sta')
    keepIn(file)
    assert.equal(jobs.get('a'), undefined, 'a torn file starts empty')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the socket listens again after an error, and goes for good on close', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'grip-sock-'))
  const path = join(dir, 'later', 's.sock') // its folder does not exist yet: the bind fails
  const said: string[] = []
  const socket = serve(path, (s) => s.end('hi\n'), 50)
  try {
    await until(() => lines.some((l) => l.includes('listening again in 0.05 s')))
    mkdirSync(dirname(path))
    await until(() => lines.some((l) => l.includes(`listening on ${path}`)))
    await new Promise<void>((resolve, reject) => connect(path).on('data', (d) => said.push(String(d))).on('end', resolve).on('error', reject))
    assert.deepEqual(said, ['hi\n'])
  } finally {
    socket.close()
  }
  assert.ok(!existsSync(path), 'close removes the socket file')
  rmSync(dir, { recursive: true, force: true })
})

test('grip-mcp answers with an error while Grip is not up, then hands the session to a Grip that starts late', async () => {
  // A checkout of its own under the temporary folder, so the socket is no real Grip's and the start runs
  // a dev script that starts nothing.
  const repo = realpathSync(mkdtempSync(join(tmpdir(), 'grip-client-')))
  mkdirSync(join(repo, 'build'))
  copyFileSync(join(import.meta.dirname, '../build/grip-mcp'), join(repo, 'build/grip-mcp'))
  writeFileSync(join(repo, 'package.json'), JSON.stringify({ private: true, scripts: { dev: 'true' } }))
  const tmp = execFileSync('/usr/bin/getconf', ['DARWIN_USER_TEMP_DIR'], { encoding: 'utf8' }).trim()
  const sock = `${tmp}Grip-${createHash('md5').update(repo).digest('hex').slice(0, 12)}.sock`
  const client = spawn('/bin/sh', [join(repo, 'build/grip-mcp')], { env: { ...process.env, STUDIO_MCP_WAIT: '1' }, stdio: ['pipe', 'pipe', 'inherit'] })
  let out = ''
  client.stdout.setEncoding('utf8').on('data', (d) => (out += d))
  const server = createServer((s) => {
    let buf = ''
    s.setEncoding('utf8').on('data', (d) => {
      const all = (buf + d).split('\n')
      buf = all.pop()!
      for (const l of all) s.write(JSON.stringify({ jsonrpc: '2.0', id: JSON.parse(l).id, result: {} }) + '\n')
    })
  })
  try {
    client.stdin.write('{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}\n')
    await until(() => out.includes('"id":1'), 10_000)
    assert.match(out, /"id":1,"error":\{"code":-32000,"message":"The dev build did not start/)

    await new Promise<void>((r) => server.listen(sock, r)) // Grip is up now
    client.stdin.write('{"jsonrpc":"2.0","id":2,"method":"ping"}\n')
    await until(() => out.includes('"id":2'))
    assert.match(out, /\{"jsonrpc":"2.0","id":2,"result":\{\}\}/, 'the request that found Grip reaches it')
    client.stdin.write('{"jsonrpc":"2.0","id":"three","method":"ping"}\n')
    await until(() => out.includes('"three"'))
    assert.match(out, /"id":"three","result":\{\}/, 'and the rest of the session after it')
  } finally {
    client.kill()
    server.close()
    rmSync(sock, { force: true })
    rmSync(repo, { recursive: true, force: true })
  }
  assert.ok(!readFileSync(join(import.meta.dirname, '../build/grip-mcp'), 'utf8').includes('STUDIO_HIDDEN'), 'grip-mcp starts a Grip the user can see')
})
