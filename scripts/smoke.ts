// `node scripts/smoke.ts [scenario]`: the recording and quit paths end to end in hidden runs (STUDIO_HIDDEN,
// STUDIO_FAKE_RECORDING), nothing on screen, each scenario its own launch, asserted on main.log and the pages:
//   quit      With every kind of work a hidden run can start in flight (a recording, an export, an agent's demo, a
//             transcription, a playing preview, the editor's voice pass while it runs), a quit asks once and names
//             every kind but the preview; Keep Recording leaves all of it running, nothing aborted. The next quit
//             saves the recording, ends each work its own way, waits for all of it, and exits 0 well inside its
//             30 s, the recording's project.json whole and the export's partial file gone. A share upload needs a
//             signed-in account and a voiceover the microphone, so neither runs; electron/work.test.ts covers their
//             prompts.
//   hang      A start that never records (STUDIO_FAKE_HANG=starting), Finish pressed: given up at 20 s, the toolbar
//             back with no controls. A second one, then a quit: nothing is recorded yet, so Quit cancels it at once.
//   controls  The recording controls closed mid-take come back when Grip opens again, as the record shortcut,
//             the menu bar icon, and the Dock icon bring them.
//   fail      A start that fails once the engine said starting (STUDIO_FAKE_FAIL): its alert, then the picker back.
//   menu      A menu takes Esc while it is open and gives it back once picked; the recording controls' menu, still
//             open when the take ends and destroys them, gives it back too, though nothing ever calls it back. A
//             hidden menu draws nothing (electron/shell/recorder.ts, shell:popup).
//   spaces    On screen, run only when named: a hidden run never shows a window, so `reveal` never asks where
//             one is. The picker opened twice, the second time as the shortcut opens it, shows the toolbar and
//             every overlay on this Space, none off it (electron/windows.ts, reveal). It takes the
//             keyboard and covers every display for a moment each time.
//   fullscreen On screen, run only when named: another app goes fullscreen for some seconds, and the toolbar's
//             menu opens over it, not on a desktop out of sight (electron/windows.ts, menuAt). Grip has no Dock
//             icon meanwhile, and has it back once that app is gone. Needs `swift` (Xcode's tools).
//   moved     The toolbar and the tooltip window, shown off the user's Space, give way to fresh ones, and the next
//             pick shows the toolbar on it (electron/windows.ts, reveal).
//   shared    A share that starts or ends under the open toolbar, picking included, shows within 2 s: Present
//             says so, and the bar grows or shrinks about its middle, as it does for a language with longer
//             words. Closed, the toolbar asks no more.
//   tips      The toolbar's and the recording controls' tooltips show in the tip window, above the bar they
//             have no room in: hovered, morphed to the next control, closed when left or when the bar hides.
//   displays  Two displays and a pointer the smoke moves, main's `screen` answering from them: the toolbar follows
//             the pointer onto the other display, and back, each time at the spot that display keeps, a drag's
//             included (electron/shell/recorder.ts, follow).
// Each quit is app.quit() through the main process's inspector, what ⌘Q calls: a signal quits only once.
// Esc, displays coming and going, and drags need real input or hardware: electron/shell/shell.test.ts runs them
// through the phase reducer, and src/windows/area/drag.test.ts the drag rule.
import { execFileSync, spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { connect } from 'node:net'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import electron from 'electron'
import { createServer } from 'vite'
import { native } from '../electron/native.ts'
import { quitPrompt, type Kind, type Work } from '../electron/work.ts'
import type { Rect } from '../electron/shell/bounds.ts'

const repo = join(import.meta.dirname, '..')
process.chdir(repo)
const CDP = 9347 // the hidden windows
const INSPECT = 9348 // the main process
const dir = join(repo, '.context/smoke')
const fixture = join(dir, 'Fixture #1 ✨ café.grip')
const run = join(dir, 'run')
const project = join(run, 'Smoke #1 ✨ café.grip') // a hostile name, as every feature must take
const out = join(run, 'export.mp4')
const logFile = join(repo, '.context/logs/main.log')
const projects = join(repo, '.context/userdata/Projects')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const failures: string[] = []
const check = (ok: unknown, what: string) => (console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`), ok || failures.push(what))

if (!existsSync(fixture)) {
  mkdirSync(dir, { recursive: true })
  const made = spawn('npx', ['electron', 'scripts/run.ts', 'scripts/fixture/make.ts', fixture], { stdio: 'inherit' })
  if ((await new Promise((r) => made.on('exit', r))) !== 0) throw new Error('the fixture was not made')
}
const vite = await createServer({ configFile: 'vite.config.ts' })
await vite.listen()
const base = { ...process.env, VITE_DEV_SERVER_URL: vite.resolvedUrls!.local[0], STUDIO_HIDDEN: '1', STUDIO_LANGUAGE: 'en', STUDIO_FAKE_RECORDING: fixture }

/** One hidden launch, as `npm run dev` starts it, with the main process's inspector open. */
async function launch(name: string, env: Record<string, string> = {}) {
  const from = existsSync(logFile) ? statSync(logFile).size : 0
  const output = openSync(join(dir, `${name}.log`), 'w')
  const app = spawn(electron as unknown as string, [`--inspect=${INSPECT}`, '.'], { env: { ...base, STUDIO_CDP_PORT: String(CDP), ...env }, stdio: ['ignore', output, output] })
  /** Its exit code, or the signal it died of (a crash has no code). */
  const exited = new Promise<number | string | null>((r) => app.on('exit', (code, signal) => r(code ?? signal)))
  /** main.log since the launch, a line each. `from` counts bytes. */
  const lines = () => (existsSync(logFile) ? readFileSync(logFile).subarray(from).toString('utf8').split('\n').filter(Boolean) : [])
  async function until<T>(fn: () => Promise<T> | T, ms: number, what: string): Promise<NonNullable<T>> {
    const end = Date.now() + ms
    while (Date.now() < end) {
      if (app.signalCode) throw new Error(`Grip died of ${app.signalCode} while waiting for ${what}: its log says why`)
      if (app.exitCode !== null) throw new Error(`Grip exited (${app.exitCode}) while waiting for ${what}: is another dev run of this checkout open?`)
      const v = await Promise.resolve(fn()).catch(() => undefined)
      if (v) return v as NonNullable<T>
      await sleep(250)
    }
    throw new Error(`timed out waiting for ${what}`)
  }
  const page = async (route: string) => (await targets(CDP)).find((t) => t.type === 'page' && t.url.includes(`#/${route}`))
  const invoke = async (route: string, ...args: unknown[]) => evaluate((await page(route))!.webSocketDebuggerUrl, `window.studio.invoke(${args.map((a) => JSON.stringify(a)).join(', ')})`)
  const phase = async () => ((await invoke('recorder', 'shell:state')) as { phase: { kind: string } }).phase.kind
  const g = {
    app,
    lines,
    since: (mark: number) => lines().slice(mark),
    until,
    page,
    invoke,
    phase,
    quit: async () => evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, `process._linkedBinding('electron_browser_app').app.quit()`),
    /** The quit's outcome: its exit code, and how long it took. */
    exit: async (ms = 45_000) => {
      const t0 = Date.now()
      const code = await Promise.race([exited, sleep(ms).then(() => 'still running')])
      return { code, secs: (Date.now() - t0) / 1000 }
    },
    /** The toolbar, then a take of the display it is on, as the user starts one from the picker. */
    async start() {
      await until(async () => (await phase()) === 'toolbar', 10_000, 'the toolbar')
      await invoke('recorder', 'shell:pick', 'display')
      const area = await until(() => page('area'), 10_000, 'the picker')
      const displayId = Number(new URLSearchParams(area.url.split('?')[1]).get('display'))
      await invoke('recorder', 'shell:start', { target: { kind: 'display', displayId }, systemAudio: false, hideDesktopIcons: false })
    },
  }
  await until(() => page('recorder'), 90_000, 'the toolbar')
  if (await page('onboarding')) {
    // A fresh checkout: onboarding ends in the picker, and every later launch shows the toolbar alone, which the
    // scenarios wait for. Asked until its page goes: one still loading does not listen yet, and the run timed out.
    await until(async () => (await invoke('onboarding', 'shell:finish-onboarding').catch(() => {}), !(await page('onboarding'))), 10_000, 'the end of onboarding')
    await g.quit()
    await g.exit()
    return launch(name, env)
  }
  return g
}
type Grip = Awaited<ReturnType<typeof launch>>

// Chrome DevTools Protocol: Runtime.evaluate in a page, or in the main process.
let seq = 0
async function evaluate(ws: string, expression: string) {
  const sock = new WebSocket(ws)
  await new Promise((r, j) => ((sock.onopen = r), (sock.onerror = j)))
  const id = ++seq
  const res = await new Promise<any>((r) => {
    sock.onmessage = (m) => {
      const d = JSON.parse(String(m.data))
      if (d.id === id) r(d.result)
    }
    sock.onclose = () => r({ exceptionDetails: { text: 'the page or process went before it answered' } }) // a crash fails, never hangs
    sock.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
  })
  sock.close()
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description ?? res.exceptionDetails.text)
  return res.result.value
}
const targets = async (port: number) => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()) as Array<{ url: string; type: string; webSocketDebuggerUrl: string }>

/** The windows of process `pid` on the Spaces the user sees, by id: asked of the window server from outside, since
 *  Electron lists no menu among an app's windows. */
const onScreen = (pid: number): number[] =>
  JSON.parse(
    execFileSync('swift', ['-'], {
      input: `import CoreGraphics
      let all = CGWindowListCopyWindowInfo(.optionOnScreenOnly, kCGNullWindowID) as! [[String: Any]]
      print(all.filter { $0["kCGWindowOwnerPID"] as? Int == ${pid} }.compactMap { $0["kCGWindowNumber"] as? Int })`,
      encoding: 'utf8',
    }),
  )

/** Work in flight by kind, from the [work] lines. */
function inFlight(lines: string[]) {
  const n = new Map<string, number>()
  const add = (k: string, d: number) => n.set(k, (n.get(k) ?? 0) + d)
  for (const l of lines) {
    let m = l.match(/\[work\] begin (\w+)/)
    if (m) add(m[1], 1)
    else if ((m = l.match(/\[work\] end (\w+)/))) add(m[1], -1)
    else if ((m = l.match(/\[work\] (\w+)(?: “[^”]*”)? is now (\w+)/))) add(m[1], -1), add(m[2], 1)
  }
  return [...n].filter(([, c]) => c > 0).map(([k]) => k as Kind)
}
/** What the prompt says of `kind`, whatever else runs: its sentence on what quitting does to it. */
const says = (kind: Kind) => quitPrompt([{ kind } as Work])?.detail
const settled = (lines: string[]) => check(lines.some((l) => l.includes('[quit] every work ended')) && !lines.some((l) => l.includes('[quit] gave up')), 'every work ended before the exit')

const scenarios: Record<string, [env: Record<string, string>, (g: Grip) => Promise<void>]> = {
  quit: [
    { STUDIO_PROMPT_ANSWERS: 'Keep Recording' }, // the first quit's answer; the second is the unattended one
    async (g) => {
      rmSync(run, { recursive: true, force: true })
      mkdirSync(run, { recursive: true })
      cpSync(fixture, project, { recursive: true }) // never opened: its voice pass runs
      writeFileSync(join(run, 'page.html'), '<!doctype html><title>Smoke</title><h1>A page an agent films</h1>')
      const before = new Set(existsSync(projects) ? readdirSync(projects) : [])
      await g.start()
      await g.until(async () => (await g.phase()) === 'recording', 10_000, 'the recording')
      // The project opens in an editor (its voice pass and camera analysis start), and its preview plays.
      await g.invoke('recorder', 'shell:open-project', project)
      await g.until(() => g.page('editor'), 30_000, 'the editor')
      // Its page says it is paused as it mounts, which a busy Mac puts seconds after its load.
      await g.until(async () => evaluate((await g.page('editor'))!.webSocketDebuggerUrl, `!!document.querySelector('.editor')`), 30_000, 'the mounted editor')
      await g.invoke('editor', 'editor:playing', true)
      // An agent exports, transcribes, and films a demo, over the MCP socket as grip-mcp does.
      const socket = await g.until(() => g.lines().map((l) => l.match(/\[agents\] listening on (.+)$/)?.[1]).find(Boolean), 10_000, 'the agents socket')
      const mcp = connect(socket!)
      await new Promise((r) => mcp.once('connect', r))
      mcp.on('data', () => {}).on('error', () => {})
      const send = (m: object) => mcp.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n')
      send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '1' } } })
      send({ method: 'notifications/initialized' })
      send({ id: 2, method: 'tools/call', params: { name: 'export_project', arguments: { project, path: out } } })
      send({ id: 3, method: 'tools/call', params: { name: 'transcribe_project', arguments: { project } } })
      send({ id: 4, method: 'tools/call', params: { name: 'record_demo', arguments: { url: pathToFileURL(join(run, 'page.html')).href, steps: [{ wait: 10_000 }, { wait: 10_000 }, { wait: 10_000 }] } } })
      // The quit comes at once: an export takes ~6 s here, a transcription ~2 s once its model is on disk, and
      // the voice pass well under one (Vision fails in a sandbox), so the prompt names what is in flight then.
      await g.until(() => ['export', 'demo', 'playback'].every((k) => inFlight(g.lines()).includes(k as Kind)), 20_000, 'an export, a demo, and the preview')

      // The first quit: asked, kept, nothing changed.
      const running = inFlight(g.lines())
      console.log(`in flight: ${running.join(', ')}`)
      let mark = g.lines().length
      await g.quit()
      const asked = await g.until(() => g.since(mark).find((l) => l.includes('[prompt]')), 5_000, 'the quit prompt')
      await sleep(1_000)
      const after = g.since(mark)
      check(after.filter((l) => l.includes('[prompt]')).length === 1, 'the quit asks once')
      for (const k of running) {
        if (k === 'playback') check(!asked.includes('preview'), 'the prompt never names a playing preview')
        else check(asked.includes(says(k)!), `the prompt names ${k}`)
      }
      check(asked.includes('-> Keep Recording'), 'Keep Recording answers it')
      check(after.some((l) => l.includes('[quit] cancelled')), 'the quit is cancelled')
      check(!after.some((l) => /\[quit\] (confirmed|ending)/.test(l)), 'nothing confirmed, nothing ended')
      check(!after.some((l) => /\[work\] end .*(abort|cancel|paused|quit)/i.test(l)), 'no work aborted')
      check((await g.phase()) === 'recording', 'the recording goes on')
      check(running.every((k) => inFlight(g.lines()).includes(k) || after.some((l) => l.includes(`[work] end ${k}`) && l.endsWith(': done'))), 'every work still runs, or finished by itself')

      // The second quit: confirmed, each work ended its own way, all of it waited for.
      mark = g.lines().length
      const left = inFlight(g.lines())
      await g.quit()
      const { code, secs } = await g.exit()
      mcp.destroy()
      const end = g.since(mark)
      check(code === 0 && secs < 10, `Grip exits 0 at once (${code}, after ${secs.toFixed(1)} s)`)
      check(end.some((l) => l.includes('[prompt]') && l.includes('-> Save Recording and Quit')), 'Save Recording and Quit answers the second prompt')
      for (const k of left) check(end.some((l) => l.includes(`[quit] ending ${k}`) || (l.includes(`[work] end ${k}`) && l.endsWith(': done'))), `the quit ends ${k}, or it finished first`)
      check(end.some((l) => /\[work\] recording.* is now saving/.test(l)), 'the recording saves')
      settled(end)
      check(!end.slice(end.findIndex((l) => l.includes('[quit] every work ended')) + 1).some((l) => l.includes('[work] begin')), 'nothing began after the last wait')
      const made = readdirSync(projects).filter((p) => !before.has(p) && p.startsWith('Recording ') && p.endsWith('.grip'))
      const json = made.map((p) => join(projects, p, 'project.json')).find(existsSync)
      check(json && JSON.parse(readFileSync(json, 'utf8')).sources?.screen, `the recording's project.json is whole (${made.join(', ') || 'none'})`)
      check(!existsSync(out), "the export's partial file is gone")
    },
  ],
  hang: [
    { STUDIO_FAKE_HANG: 'starting' },
    async (g) => {
      // 10.3, 3: Finish on a start that hangs.
      await g.start()
      await g.until(async () => (await g.phase()) === 'starting', 5_000, 'the start')
      const mark = g.lines().length
      const t0 = Date.now()
      await g.invoke('recorder', 'shell:command', 'stop')
      await g.until(() => g.since(mark).some((l) => l.includes('[prompt]')), 25_000, 'the take given up')
      const secs = (Date.now() - t0) / 1000
      check(secs > 19 && secs < 22, `the start is given up at 20 s (${secs.toFixed(1)} s)`)
      check(g.since(mark).some((l) => /slow/.test(l)), 'it says it is slow first')
      await g.until(async () => (await g.phase()) === 'toolbar', 5_000, 'the toolbar back')
      check(!(await g.page('widget')), 'no recording controls left')
      // 10.3, 4: a quit on the next start that hangs.
      await g.until(() => !inFlight(g.lines()).length, 35_000, 'the given-up take cancelled')
      await g.start()
      await g.until(async () => (await g.phase()) === 'starting', 5_000, 'the second start')
      const q = g.lines().length
      await g.quit()
      const { code, secs: quitSecs } = await g.exit(40_000)
      const end = g.since(q)
      check(code === 0 && quitSecs < 5, `Grip exits 0 at once: nothing to save (${code}, after ${quitSecs.toFixed(1)} s)`)
      check(end.some((l) => l.includes('[prompt] Grip is starting a recording. Nothing is recorded yet') && l.includes('-> Quit (hidden run)')), 'the prompt says it is starting, and Quit cancels it')
      settled(end)
    },
  ],
  controls: [
    {},
    async (g) => {
      // 10.3, 5: the controls closed, then the way back.
      await g.start()
      await g.until(async () => (await g.phase()) === 'recording', 10_000, 'the recording')
      const widget = await g.until(() => g.page('widget'), 10_000, 'the controls')
      await evaluate(widget.webSocketDebuggerUrl, 'setTimeout(() => window.close(), 50)')
      await g.until(async () => !(await g.page('widget')), 5_000, 'the controls closed')
      // Opening Grip again, as the shortcut, the menu bar icon, and the Dock icon do: a second launch hands over.
      const again = spawn(electron as unknown as string, ['.'], { env: base, stdio: 'ignore' })
      await new Promise((r) => again.on('exit', r))
      check(await g.until(() => g.page('widget'), 5_000, 'the controls back').catch(() => false), 'the controls come back')
      check((await g.phase()) === 'recording', 'the recording goes on')
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
      settled(g.lines())
    },
  ],
  menu: [
    { STUDIO_PROMPT_ANSWERS: 'Alpha' }, // the picker's menu; the controls' gets none and stays open
    async (g) => {
      await g.until(async () => (await g.phase()) === 'toolbar', 10_000, 'the toolbar')
      await g.invoke('recorder', 'shell:pick', 'display')
      const area = await g.until(() => g.page('area'), 10_000, 'the picker')
      const esc = (from: number) => g.since(from).filter((l) => l.includes('[shell] Esc'))
      check(await g.until(() => esc(0).at(-1)?.endsWith('Esc on'), 5_000, 'Esc while picking').catch(() => false), 'Esc is on while picking')
      let mark = g.lines().length
      const picked = await g.invoke('recorder', 'shell:popup', [{ id: 'a', label: 'Alpha' }, { separator: true }, { id: 'b', label: 'Beta' }], 10, 10)
      check(picked === 'a', `the menu answers its pick (${picked})`)
      check(esc(mark).map((l) => l.split('[shell] ')[1]).join(', ') === 'Esc off: a menu is open, Esc on', 'the menu holds Esc while open, then gives it back')
      // D20: the take ends while the controls' menu is open, which destroys them with it.
      const displayId = Number(new URLSearchParams(area.url.split('?')[1]).get('display'))
      await g.invoke('recorder', 'shell:start', { target: { kind: 'display', displayId }, systemAudio: false, hideDesktopIcons: false })
      await g.until(async () => (await g.phase()) === 'recording', 10_000, 'the recording')
      const widget = await g.until(() => g.page('widget'), 10_000, 'the controls')
      mark = g.lines().length
      await evaluate(widget.webSocketDebuggerUrl, `void window.studio.invoke('shell:popup', [{ id: 'hide', label: 'Hide Recording Controls' }], 10, 10)`)
      check(await g.until(() => g.since(mark).some((l) => l.includes('-> left open (hidden run)')), 5_000, 'the open menu').catch(() => false), 'the controls\' menu stays open')
      await g.invoke('recorder', 'shell:command', 'stop')
      await g.until(async () => !(await g.page('widget')), 10_000, 'the controls gone')
      check(g.since(mark).some((l) => l.includes('[shell] a menu closed with its window')), 'their menu closes with them')
      mark = g.lines().length
      await g.until(async () => (await g.phase()) === 'idle', 20_000, 'the take saved')
      // The next take, as the user opens Grip again for it: a second launch hands over, and the toolbar shows.
      await new Promise((r) => spawn(electron as unknown as string, ['.'], { env: base, stdio: 'ignore' }).on('exit', r))
      await g.until(async () => (await g.phase()) === 'toolbar', 10_000, 'the toolbar again')
      await g.invoke('recorder', 'shell:pick', 'display')
      await g.until(async () => (await g.phase()) === 'picking', 10_000, 'the picker again')
      check(await g.until(() => esc(mark).at(-1)?.endsWith('Esc on'), 5_000, 'Esc back').catch(() => false), 'Esc is on again in the next picker')
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
      settled(g.lines())
    },
  ],
  spaces: [
    { STUDIO_HIDDEN: '' },
    async (g) => {
      /** Every window of `route` is on screen, and there is one. Asked of the window: a page with background
       *  throttling off, as the overlays have, says it is visible while hidden. */
      const shown = async (route: string) => {
        const all: [string, boolean][] = await evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, `process._linkedBinding('electron_browser_base_window').BaseWindow.getAllWindows().map((w) => [w.webContents.getURL(), w.isVisible()])`)
        const of = all.filter(([url]) => url.includes(`#/${route}`))
        return of.length > 0 && of.every(([, on]) => on)
      }
      for (const n of [1, 2]) {
        await g.until(async () => (await g.phase()) === 'toolbar' && (await shown('recorder')), 10_000, `the toolbar (${n})`)
        await g.invoke('recorder', 'shell:pick', 'display')
        check(await g.until(() => shown('area'), 5_000, 'the overlays').catch(() => false), `every overlay shows (${n})`)
        await g.invoke('recorder', 'shell:close-picker')
        await g.until(async () => (await g.phase()) === 'idle', 5_000, 'the picker closed')
        // The next pick, as the shortcut opens one: a second launch hands over, and the toolbar shows.
        if (n === 1) await new Promise((r) => spawn(electron as unknown as string, ['.'], { env: base, stdio: 'ignore' }).on('exit', r))
      }
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
      const off = g.lines().filter((l) => l.includes('off this Space'))
      check(!off.length, `no panel off this Space${off.length ? `: ${off.join(' | ')}` : ''}`)
    },
  ],
  fullscreen: [
    { STUDIO_HIDDEN: '' },
    async (g) => {
      const main = async (js: string) => evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, `(() => { const { app, screen } = process.getBuiltinModule('node:module').createRequire(${JSON.stringify(join(repo, 'package.json'))})('electron'); return ${js} })()`)
      const icon = () => main('app.dock.isVisible()') as Promise<boolean>
      await g.until(async () => (await g.phase()) === 'toolbar', 10_000, 'the toolbar')
      check(await icon(), 'the toolbar shows with the Dock icon')
      // Another app, fullscreen on the display the toolbar is on.
      const file = join(dir, 'fullscreen.mjs')
      writeFileSync(
        file,
        `import { app, BrowserWindow, screen } from 'electron'
        app.whenReady().then(() => {
          const { x, y } = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea
          new BrowserWindow({ x: x + 50, y: y + 50, backgroundColor: '#264' }).setFullScreen(true)
        })`,
      )
      const display = await main('screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).id')
      const other = spawn(electron as unknown as string, [file], { stdio: 'ignore' })
      try {
        await g.until(() => native.onFullscreenSpace(display), 15_000, 'the other app fullscreen')
        await sleep(1_500) // its Space slid in
        const before = onScreen(g.app.pid!)
        check(before.length, 'the toolbar shows over the fullscreen app')
        await evaluate((await g.page('recorder'))!.webSocketDebuggerUrl, `void window.studio.invoke('shell:popup', [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }], 40, -62)`)
        check(await g.until(() => onScreen(g.app.pid!).some((id) => !before.includes(id)), 8_000, 'the menu').catch(() => false), 'its menu shows there too')
        check(native.onFullscreenSpace(display), 'the user stays with the fullscreen app')
        check(!(await icon()), 'no Dock icon meanwhile')
      } finally {
        other.kill('SIGKILL')
      }
      check(await g.until(icon, 8_000, 'the Dock icon').catch(() => false), 'the Dock icon is back once that app is gone')
    }, // the menu is still open: the launch ends with a kill
  ],
  moved: [
    { STUDIO_FAKE_OFF_SPACE: 'recorder,tip' },
    async (g) => {
      // The toolbar and the tooltip window, shown off the user's Space, give way to fresh ones: the toolbar that
      // showed off it stayed there for every later pick, until a restart. A hidden run never shows a window, so
      // STUDIO_FAKE_OFF_SPACE has the first of each kind read as off it (electron/windows.ts, reveal).
      const off = (kind: string) => g.lines().filter((l) => l.includes(`the ${kind} window showed off this Space`)).length
      const routes = async () =>
        (await evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, `process._linkedBinding('electron_browser_base_window').BaseWindow.getAllWindows().map((w) => w.webContents.getURL())`)) as string[]
      const drawn = async () => evaluate((await g.page('recorder'))!.webSocketDebuggerUrl, `!!document.querySelector('.gear')`).catch(() => false)
      check(await g.until(() => g.lines().some((l) => l.includes('a fresh toolbar takes its place')) || null, 10_000, 'a fresh toolbar').catch(() => false), 'the toolbar off this Space gives way to a fresh one')
      await g.until(async () => (await g.phase()) === 'toolbar' && (await drawn()), 10_000, 'the fresh toolbar drawn')
      check((await routes()).filter((u) => u.includes('#/recorder')).length === 1, 'one toolbar: the one off this Space is gone')
      await g.invoke('recorder', 'shell:pick', 'display')
      await g.until(async () => (await g.phase()) === 'picking', 5_000, 'the picker')
      await g.invoke('recorder', 'shell:close-picker')
      await g.until(async () => (await g.phase()) === 'idle', 5_000, 'the picker closed')
      await new Promise((r) => spawn(electron as unknown as string, ['.'], { env: base, stdio: 'ignore' }).on('exit', r)) // the next pick, as the shortcut opens one
      await g.until(async () => (await g.phase()) === 'toolbar' && (await drawn()), 10_000, 'the toolbar again')
      check(off('recorder') === 1, `the fresh toolbar shows on this Space at every later pick (${off('recorder')} off it)`)
      // The tooltip window, off this Space at its first show: a fresh one draws the bubble.
      const tip = async () => evaluate((await g.page('tip'))!.webSocketDebuggerUrl, `document.querySelector('.tooltip.open .tooltip-text:not(.tooltip-ghost)')?.textContent ?? ''`).catch(() => '')
      await evaluate((await g.page('recorder'))!.webSocketDebuggerUrl, `document.querySelector('.gear').dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))`)
      check(await g.until(async () => (await tip()) === 'Recording settings' || null, 5_000, 'the gear tooltip').catch(() => false), 'a fresh tooltip window names the gear')
      check(g.lines().some((l) => l.includes('a fresh tooltip window takes its place')) && (await routes()).filter((u) => u.includes('#/tip')).length === 1, 'one tooltip window: the one off this Space gave way')
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
    },
  ],
  shared: [
    {},
    async (g) => {
      // A share that starts or ends under the open toolbar shows within a second: Present says so, and the bar
      // grows or shrinks about its middle. A hidden run reads STUDIO_FAKE_SHARED, set here in the main process.
      type Bar = { shared: boolean; toolbar: { x: number; width: number } }
      const bar = async () => (await g.invoke('recorder', 'shell:state')) as Bar
      const share = async (on: boolean) => evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, on ? `process.env.STUDIO_FAKE_SHARED = '1'` : `delete process.env.STUDIO_FAKE_SHARED`)
      const says = async () => evaluate((await g.page('recorder'))!.webSocketDebuggerUrl, `document.querySelector('.present')?.textContent ?? ''`) as Promise<string>
      const middle = (b: Bar) => b.toolbar.x + b.toolbar.width / 2
      await g.until(async () => (await g.phase()) === 'toolbar' && (await says()), 10_000, 'the toolbar')
      const narrow = await bar()
      check(!narrow.shared && !(await says()).includes('shared'), 'the toolbar opens unshared')
      // A language longer than English: the page says what its words need (shell:words), the bar takes it, and gives it back.
      await g.invoke('recorder', 'shell:words', 600, false)
      const long = await bar()
      await g.invoke('recorder', 'shell:words', 1, false)
      const short = await bar()
      check(long.toolbar.width === 600 && middle(long) === middle(narrow) && short.toolbar.width === narrow.toolbar.width, `longer words widen the bar about its middle (${long.toolbar.width}, then ${short.toolbar.width})`)
      await share(true)
      const wide = await g.until(async () => ((await bar()).shared ? bar() : null), 2_000, 'the share to show').catch(() => null)
      check(wide, 'a share that starts under the open toolbar shows within 2 s')
      if (wide) check(wide.toolbar.width > narrow.toolbar.width && middle(wide) === middle(narrow), `the bar grows about its middle (${narrow.toolbar.width} -> ${wide.toolbar.width})`)
      check((await says()).includes('Your screen is shared'), 'Present says the screen is shared')
      // Picking freezes the screen, and the toolbar still follows the share.
      await g.invoke('recorder', 'shell:pick', 'area')
      await g.until(async () => (await g.phase()) === 'picking', 5_000, 'the picker')
      await share(false)
      const back = await g.until(async () => (!(await bar()).shared ? bar() : null), 2_000, 'the share to end').catch(() => null)
      check(back, 'a share that ends while picking shows within 2 s')
      if (back) check(back.toolbar.width === narrow.toolbar.width && middle(back) === middle(narrow), 'the bar shrinks back about its middle')
      check(!(await says()).includes('shared'), 'Present no longer says so')
      // Closed, the toolbar asks no more.
      await g.invoke('recorder', 'shell:close-picker')
      await g.until(async () => (await g.phase()) === 'idle', 5_000, 'the picker closed')
      await share(true)
      await sleep(2_000)
      check(!(await bar()).shared, 'nothing asks while the toolbar is closed')
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
    },
  ],
  tips: [
    {},
    async (g) => {
      // Pointer events as the page hears them; main's watch of the real pointer is off in a hidden run.
      const point = async (route: string, selector: string, type: string) =>
        evaluate((await g.page(route))!.webSocketDebuggerUrl, `document.querySelector(${JSON.stringify(selector)}).dispatchEvent(new PointerEvent('${type}', { pointerType: 'mouse' }))`)
      /** The open bubble's text ('' when closed), and whether it sits above its anchor. */
      const bubble = async () =>
        evaluate(
          (await g.page('tip'))!.webSocketDebuggerUrl,
          `(() => {
            const text = document.querySelector('.tooltip.open .tooltip-text:not(.tooltip-ghost)')?.textContent ?? ''
            const stand = [...document.querySelectorAll('.tooltip-stand')].at(-1)?.getBoundingClientRect()
            return { text, above: !!stand && document.querySelector('.tooltip-bubble').getBoundingClientRect().bottom <= stand.top }
          })()`,
        ) as Promise<{ text: string; above: boolean }>
      const says = (text: string, what: string) => g.until(async () => ((await bubble().catch(() => null))?.text === text ? true : null), 3_000, what).catch(() => false)
      const drawn = async () => evaluate((await g.page('recorder'))!.webSocketDebuggerUrl, `!!document.querySelector('.gear')`)
      await g.until(async () => (await g.phase()) === 'toolbar' && (await drawn()), 10_000, 'the toolbar')
      await point('recorder', '.gear', 'pointerenter')
      check(await says('Recording settings', 'the gear tooltip'), 'the gear names itself')
      check((await bubble()).above, 'above the bar, outside its panel')
      await point('recorder', '.gear', 'pointerleave')
      await point('recorder', '.close', 'pointerenter')
      check(await says('CloseEsc', 'the close tooltip'), 'it morphs to the next control, its key beside')
      await point('recorder', '.close', 'pointerleave')
      check(await says('', 'the tooltip closed'), 'it closes when the pointer leaves')
      await point('recorder', '.gear', 'pointerenter')
      await says('Recording settings', 'the gear tooltip again')
      // A hidden window never hides, so it never says so: this sends what the toolbar's hide sends on screen.
      await evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, `process._linkedBinding('electron_browser_base_window').BaseWindow.getAllWindows().find((w) => w.webContents.getURL().includes('#/recorder')).emit('hide')`)
      check(await says('', 'the tooltip gone with the bar'), 'it goes when the bar hides')
      await g.invoke('recorder', 'shell:close-picker')
      // The recording controls, the toolbar's place while recording.
      await new Promise((r) => spawn(electron as unknown as string, ['.'], { env: base, stdio: 'ignore' }).on('exit', r))
      await g.start()
      await g.until(async () => (await g.phase()) === 'recording', 10_000, 'the recording')
      await g.until(() => g.page('widget'), 10_000, 'the controls')
      await point('widget', '[aria-label="Pause"]', 'pointerenter')
      check(await says('Pause⌥⇧⌘P', 'the pause tooltip'), 'the recording controls name theirs')
      await g.invoke('recorder', 'shell:command', 'stop')
      await g.until(async () => (await g.phase()) === 'idle', 20_000, 'the take saved')
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
    },
  ],
  displays: [
    {},
    async (g) => {
      // A second display right of the first, and a pointer this moves: main's `screen` answers from them, as the
      // Mac's would. A hidden run never moves the real pointer, and the Mac may have one display.
      const main = async (js: string) => evaluate((await targets(INSPECT))[0].webSocketDebuggerUrl, js)
      await g.until(async () => (await g.phase()) === 'toolbar', 10_000, 'the toolbar')
      const [a, b]: Array<{ workArea: Rect }> = await main(`(() => {
        const { screen } = process.getBuiltinModule('node:module').createRequire(${JSON.stringify(join(repo, 'package.json'))})('electron')
        const a = screen.getPrimaryDisplay()
        const right = (r) => ({ ...r, x: r.x + a.bounds.width })
        const all = [a, { ...a, id: 4242, label: 'Smoke', internal: false, bounds: right(a.bounds), workArea: right(a.workArea) }]
        const gap = (p, r) => Math.hypot(Math.max(r.x - p.x, 0, p.x - r.x - r.width), Math.max(r.y - p.y, 0, p.y - r.y - r.height))
        const nearest = (p) => all.reduce((n, d) => (gap(p, d.bounds) < gap(p, n.bounds) ? d : n))
        const overlap = (r, s) => Math.max(0, Math.min(r.x + r.width, s.x + s.width) - Math.max(r.x, s.x)) * Math.max(0, Math.min(r.y + r.height, s.y + s.height) - Math.max(r.y, s.y))
        globalThis.smokePointer = { x: a.bounds.x + a.bounds.width / 2, y: a.bounds.y + a.bounds.height / 2 }
        Object.assign(screen, {
          getAllDisplays: () => all,
          getCursorScreenPoint: () => ({ ...globalThis.smokePointer }),
          getDisplayNearestPoint: nearest,
          getDisplayMatching: (r) => all.reduce((m, d) => (overlap(r, d.bounds) > overlap(r, m.bounds) ? d : m), nearest({ x: r.x + r.width / 2, y: r.y + r.height / 2 })),
        })
        return all
      })()`)
      const point = (d: { workArea: Rect }) => main(`globalThis.smokePointer = ${JSON.stringify({ x: d.workArea.x + d.workArea.width / 2, y: d.workArea.y + d.workArea.height / 2 })}`)
      const on = (r: Rect, d: { workArea: Rect }) => r.x >= d.workArea.x && r.y >= d.workArea.y && r.x + r.width <= d.workArea.x + d.workArea.width && r.y + r.height <= d.workArea.y + d.workArea.height
      /** The toolbar once `ok` holds for it, settled (a move settles in 150 ms), or null after 2 s. */
      const lands = (ok: (r: Rect) => boolean, what: string) =>
        g
          .until(async () => {
            const r = ((await g.invoke('recorder', 'shell:state')) as { toolbar: Rect }).toolbar
            return ok(r) ? r : null
          }, 2_000, what)
          .then(async (r) => (await sleep(300), r))
          .catch(() => null)
      const home = await lands((r) => on(r, a), 'the toolbar on the first display')
      check(home, 'the toolbar shows on the display the pointer is on')
      await point(b)
      const there = await lands((r) => on(r, b), 'the toolbar on the second display')
      check(there, 'it follows the pointer onto the other display')
      // A drag there, as AppKit moves the window under the pointer: that display keeps the spot. Each run moves it
      // off where the last one left it.
      const spot = { x: b.workArea.x + (there?.x === b.workArea.x + 100 ? 200 : 100), y: b.workArea.y + 100, width: there?.width ?? 0, height: there?.height ?? 0 }
      await main(`process._linkedBinding('electron_browser_base_window').BaseWindow.getAllWindows().find((w) => w.webContents.getURL().includes('#/recorder')).setBounds(${JSON.stringify(spot)})`)
      await sleep(500)
      await point(a)
      const back = home && (await lands((r) => JSON.stringify(r) === JSON.stringify(home), 'the toolbar back'))
      check(back, 'back on the first display, where it was there')
      await point(b)
      // Only after it left: a toolbar that never moved still sits where the drag put it.
      check(back && (await lands((r) => JSON.stringify(r) === JSON.stringify(spot), 'the saved spot')), "it lands on the other display's saved spot")
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
    },
  ],
  fail: [
    { STUDIO_FAKE_FAIL: 'The display went to sleep.' },
    async (g) => {
      // 10.3, 12: a start that fails after starting.
      const mark = g.lines().length
      await g.start()
      const alert = await g.until(() => g.since(mark).find((l) => l.includes('[prompt]')), 10_000, 'the alert')
      check(alert.includes('The display went to sleep.'), 'the alert says why')
      check(await g.until(async () => (await g.phase()) === 'picking', 5_000, 'the picker').catch(() => false), 'the picker is back')
      check(!(await g.page('widget')), 'no recording controls left')
      await g.quit()
      const { code } = await g.exit()
      check(code === 0, `Grip exits 0 (${code})`)
    },
  ],
}

const only = process.argv[2]
if (only && !scenarios[only]) throw new Error(`no scenario ${only}: ${Object.keys(scenarios).join(', ')}`)
for (const [name, [env, test]] of Object.entries(scenarios)) {
  if (only ? name !== only : env.STUDIO_HIDDEN === '') continue // on screen: only when asked for
  console.log(`\n${name}`)
  let g: Grip | undefined
  try {
    g = await launch(name, env)
    await test(g)
  } catch (err) {
    failures.push(`${name}: ${err}`)
    console.error(err)
  } finally {
    // Waited on its exit, never its exit code: one that died of a signal, a crash included, has none, and the
    // suite hung on it.
    g?.app.kill('SIGKILL')
    await g?.exit()
  }
}
await vite.close()
console.log(failures.length ? `\n${failures.length} failed (each launch's output: ${dir}/<scenario>.log)` : '\nevery scenario holds')
process.exit(failures.length ? 1 : 0)
