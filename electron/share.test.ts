// A new link is as private as the project's last one, there or deleted, until the user says otherwise.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { register } from 'node:module'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { nextPrivate } from '../src/shared/share.ts'

test('the Share button: as the link that shows, then as the project chose last, then as a failed one', () => {
  const link = (isPrivate: boolean, state = 'done') => ({ private: isPrivate, state })
  assert.equal(nextPrivate(), false)
  assert.equal(nextPrivate(undefined, true), true)
  assert.equal(nextPrivate(link(true)), true, 'New link in an editor opened again')
  assert.equal(nextPrivate(link(false), true), false, 'made public since')
  assert.equal(nextPrivate(link(true, 'failed')), true, 'Try again in an editor opened again')
  assert.equal(nextPrivate(link(true, 'failed'), false), false)
})

// share.ts runs in Electron's main process: stand in for it and for the server.
const g = globalThis as any
const dir = mkdtempSync(join(tmpdir(), 'grip-share-'))
g.fake = { dir, ipc: {} as Record<string, (...a: unknown[]) => Promise<unknown>>, sent: [] as boolean[] }
const stub = (code: string) => `data:text/javascript,${encodeURIComponent(code)}`
const mods: Record<string, string> = {
  electron: `const f = globalThis.fake
    export const app = { getPath: () => f.dir }
    export const BrowserWindow = { getAllWindows: () => [], fromWebContents: () => null }
    export default { app, BrowserWindow }
    export const clipboard = { writeText: () => {} }
    export const ipcMain = { handle: (channel, fn) => (f.ipc[channel] = fn) }
    export const nativeImage = {}, Notification = {}, shell = {}`,
  './account.ts': `export const SERVER = 'http://fake', accountToken = () => 'token', forget = () => {}, refresh = () => {}`,
  './upload.ts': `export class ShareError extends Error {}
    export const api = async () => ({})
    export const upload = async (_server, _token, job, on) => {
      globalThis.fake.sent.push(job.private)
      job.remote = { id: 'x', link: 'http://fake/v/x', private: job.private }
      on.created()
      return job.remote
    }`,
  './windows.ts': `export const hidden = true, prompt = () => {}`,
  './shell/recorder.ts': `export const openProject = () => {}`,
  './shell/errors.ts': `export const plainError = (e) => e`,
  './usage.ts': `export const count = () => {}`,
  './work.ts': `export const begin = () => ({ end: () => {} }), inFlight = () => []`,
  './log.ts': `export const log = () => {}`,
}
register(stub(`const mods = ${JSON.stringify(Object.fromEntries(Object.entries(mods).map(([k, v]) => [k, stub(v)])))}
export async function resolve(specifier, context, next) {
  return mods[specifier] ? { url: mods[specifier], shortCircuit: true } : next(specifier, context)
}`))

const saved = () => JSON.parse(readFileSync(join(g.fake.dir, 'share.json'), 'utf8')).jobs as Array<{ id: string; project: string; private: boolean; state: string }>
/** Grip quits, once share.json has every upload as ended (a launch resumes the others, which sends once more), and starts
 *  again: a new instance of the module, which knows what is on disk, or `jobs`. The old one still writes for a while, as
 *  no process that quit does, so each has a folder of its own. */
let launches = 0
const until = async (done: () => boolean) => {
  while (!done()) await new Promise((r) => setTimeout(r, 5))
}
async function restart(jobs?: object[]): Promise<typeof import('./share.ts')> {
  if (!jobs) {
    const now = (await g.fake.ipc['share:jobs']()) as ReturnType<typeof saved>
    await until(() => now.every((j) => j.state === 'done') && existsSync(join(g.fake.dir, 'share.json')) && JSON.stringify(saved()) === JSON.stringify(now))
    jobs = saved()
  }
  g.fake.dir = mkdtempSync(join(dir, 'launch-'))
  writeFileSync(join(g.fake.dir, 'share.json'), JSON.stringify({ jobs }))
  const m = await import(`./share.ts?launch=${++launches}`)
  m.registerShare()
  return m
}

test('a project kept private stays so for its next link: the link deleted, Grip restarted, 200 shares later', async () => {
  let { registerShare, shareFile } = await import('./share.ts')
  registerShare()
  const file = join(dir, 'Kept #1 ✨ café.mp4')
  const project = join(dir, 'Kept #1 ✨ café.grip')
  writeFileSync(file, 'video')
  mkdirSync(project)
  const { ipc, sent } = g.fake
  const jobs = () => ipc['share:jobs']() as Promise<ReturnType<typeof saved>>
  const removeLast = async () => ipc['share:cancel']({}, (await jobs()).at(-1)!.id)
  const next = async () => (await shareFile(file, { project }), sent.at(-1)) // as the result card's Link or an agent's share_project
  /** What the Share button of an editor opened now shows, and sends. */
  const button = async () => nextPrivate((await jobs()).findLast((j) => j.project === project), (await ipc['share:choice']({}, project)) as boolean | undefined)

  await shareFile(file, { project, private: true })
  await removeLast()
  ;({ shareFile } = await restart())
  assert.equal(await next(), true, 'deleted, then restarted')
  await removeLast()
  assert.equal(await button(), true, 'the Share button shows it')

  await shareFile(file, { project, private: true })
  for (let i = 0; i < 200; i++) await shareFile(file, { project: join(dir, 'Other.grip') })
  ;({ shareFile } = await restart())
  assert.ok(saved().length === 200 && saved().every((j) => j.project !== project))
  assert.equal(await button(), true, 'past the 200 shares kept')
  assert.equal(await next(), true)

  // Made public on purpose, it stays public the same way.
  await removeLast()
  await ipc['share:choice']({}, project, false)
  assert.equal(await button(), false, 'picked in the Share button, and kept')
  assert.equal(await next(), false)
})

test('a private link from before projects kept the choice leaves it behind; a rename takes the links and the choice along', async () => {
  const { ipc, sent } = g.fake
  const file = join(dir, 'Old.mp4')
  const [project, renamed] = [join(dir, 'Old #1 ✨.grip'), join(dir, 'New café.grip')]
  writeFileSync(file, 'video')
  mkdirSync(project)
  const old = (id: string) => ({ id, server: 'http://fake', path: file, project, kind: 'video', title: 'Old', private: true, state: 'done', remote: { id }, sent: 1, createdAt: 1 })
  const { shareFile } = await restart([old('a'), old('b')])
  await ipc['share:cancel']({}, 'b')

  const { projectEvents } = await import('./projects.ts')
  await until(() => existsSync(join(project, 'share.json')))
  renameSync(project, renamed)
  projectEvents.emit('renamed', project, renamed)
  assert.deepEqual(((await ipc['share:jobs']()) as ReturnType<typeof saved>).map((j) => j.project), [renamed], 'its link still shows')
  await ipc['share:cancel']({}, 'a')
  await shareFile(file, { project: renamed })
  assert.equal(sent.at(-1), true)
})

test('a share that does not say, the result card’s or an agent’s, is as private as the project’s last link', async (t) => {
  const { shareFile } = await restart()
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'Demo #1 ✨ café.mp4')
  writeFileSync(file, 'video')
  const project = '/p/Demo #1 ✨ café.grip'
  g.fake.sent.length = 0
  await shareFile(file, { project })
  await g.fake.ipc['share:upload']({}, file, { project, private: true })
  await shareFile(file, { project })
  await shareFile(file, { project: '/p/Other.grip' })
  await shareFile(file, { project, private: false })
  assert.deepEqual(g.fake.sent, [false, true, true, false, false])
})
