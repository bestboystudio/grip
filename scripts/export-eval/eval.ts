// Export eval: does a change to the export engine change what exports look like? Every project at hand exports
// through the engine of a base revision and through this checkout's, and ffmpeg compares the files: their decoded
// frames and audio, and where those differ, PSNR, SSIM, and VMAF against each engine's own studio-quality export
// (what its encoder loses at the social bitrate), and each studio export against frames the engine drew (the pixels
// themselves: a conversion a level off everywhere is 48 dB, a color shift or a wrong range far under MIN_SAME).
// Run: node scripts/export-eval/eval.ts [--base <rev>] [bundle.grip ...]
//   --base   the revision to compare with; default: where this branch left main
//   bundles  the projects; default: the fixture, every README demo, and every .grip under .context and ~/Movies/Grip
// Each project exports plain and with a cut off the 2 s chunk grid, in its default MP4 (the fixture also at 4K
// HEVC). The base exports each twice to prove it repeats itself, plus a studio-quality reference; this checkout
// exports cold, warm from its chunk cache, then the cut from what the plain export cached, and its own studio references.
// Prints what differs and writes report.json beside the exports, in a new folder in $TMPDIR. Exits 1 when this
// checkout's export fails, decodes with errors, loses frames or its color tag, differs warm from cold, plays other
// audio, looks worse than the base's by more than MAX_DROP, or shows other pixels than drawn at studio quality.
// Needs ffmpeg, with libvmaf for VMAF. Exports run at background priority, so the Mac stays usable, and times
// compare only within one run.
import { execFile, execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { closeSync, existsSync, ftruncateSync, globSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, realpathSync, statSync, symlinkSync, writeFileSync, writeSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs, promisify } from 'node:util'
import { migrate } from '../../src/shared/migrate.ts'
import { timeMap } from '../../src/shared/timemap.ts'

const root = join(import.meta.dirname, '../..')
/** How much worse than the base an export may look: well under what anyone sees (a visible step is about 6 VMAF).
 *  An encoder session started after an edit warms on the 8 s before it and still costs up to 0.13 dB. On easy
 *  footage the encoder with frame reordering writes a third fewer bytes at the same VMAF and up to 0.7 dB less PSNR. */
const MAX_DROP = { psnr: 1, vmaf: 0.5 }
/** A studio export against the frames the engine drew (page.ts, one every 10 s), in dB, in BT.709 YCbCr 4:2:0 like
 *  the file: the encoder's own loss at studio quality lands at 38 on full motion and 47 and up on UI footage, a
 *  conversion off by a level everywhere at 48, the browser's encoder, which cut a frame whose width was off a
 *  multiple of 4 to the multiple under and stretched it back, at 24 to 43, and a color shift or a wrong range well
 *  under 30. The base's studio export is held to the same frames, for the number only. */
const MIN_SAME = 34
const MAX_SECONDS = 600 // a project found, not named, longer than this is left out

type Project = { name: string; bundle: string; size?: number; codec?: string }
type Decoded = { video: string; audio: string; errors: number; frames: number; transfer: string; mb: number }
type Quality = { psnr: number; ssim: number; vmaf: number }
type Compared = { same: true } | { same: false; audio: boolean; base: Quality; head: Quality }

async function main() {
  const { values, positionals } = parseArgs({ options: { base: { type: 'string' } }, allowPositionals: true })
  const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim()
  const base = git('rev-parse', '--short', values.base ?? git('merge-base', 'HEAD', 'main'))
  const out = mkdtempSync(join(tmpdir(), 'grip-export-eval-'))
  console.log(`Export eval: ${base} against this checkout, in ${out}`)
  // ponytail: both engines load this checkout's node_modules, so a dependency bump shows on neither side; install
  // the base's package.json into its folder to compare one.
  const old = join(out, 'base')
  mkdirSync(old)
  execFileSync('sh', ['-c', 'git archive "$0" src | tar -x -C "$1"', base, old], { cwd: root })
  symlinkSync(join(root, 'node_modules'), join(old, 'node_modules'))

  let into = '' // the folder of the project exporting now
  const { createServer } = await import('vite')
  const server = await createServer({
    configFile: false,
    root: import.meta.dirname,
    cacheDir: join(out, 'vite'),
    logLevel: 'error',
    server: { port: 0, hmr: false, fs: { strict: false } }, // the engines load through /@fs
    optimizeDeps: { noDiscovery: true, include: [] },
    worker: { format: 'es' },
    plugins: [
      {
        name: 'export-eval',
        configureServer(v) {
          v.middlewares.use('/eval.html', (_req, res) => res.end('<!doctype html><meta charset="utf-8"><script type="module" src="/page.ts"></script>'))
          const open = new Map<string, number>()
          v.middlewares.use('/write', (req, res) => {
            const u = new URL(req.url!, 'http://x')
            const name = u.searchParams.get('f') ?? ''
            if (!/^[\w-]+(\.rgba)?$/.test(name)) return void ((res.statusCode = 400), res.end('Not a job name.'))
            const parts: Buffer[] = []
            req.on('data', (d: Buffer) => parts.push(d)).on('end', () => {
              const fd = open.get(name) ?? openSync(join(into, name.includes('.') ? name : `${name}.mp4`), 'w')
              open.set(name, fd)
              if (parts.length) writeSync(fd, Buffer.concat(parts), 0, undefined, Number(u.searchParams.get('pos')))
              if (u.searchParams.has('size')) ftruncateSync(fd, Number(u.searchParams.get('size'))), closeSync(fd), open.delete(name)
              res.end('ok')
            })
          })
        },
      },
    ],
  })
  await server.listen()

  const electron = (await import('electron')).default as unknown as string
  const inElectron = (args: string[], env: Record<string, string> = {}) =>
    promisify(execFile)('taskpolicy', ['-b', electron, join(root, 'scripts/run.ts'), ...args], { cwd: root, env: { ...process.env, ...env }, maxBuffer: 64 << 20, timeout: 6 * 3600e3 })
  const exports = async (engine: string, p: Project, jobs: object[]) => {
    const page = `${server.resolvedUrls!.local[0]}eval.html?${new URLSearchParams({ root: engine, bundle: p.bundle, jobs: JSON.stringify(jobs) })}`
    const { stdout, stderr } = await inElectron([import.meta.filename], { EVAL_PAGE: page })
    const line = stdout.split('\n').find((l) => l.startsWith('RESULT '))
    const res = line && JSON.parse(line.slice(7))
    if (!res?.ok) throw new Error(`${res?.error ?? 'the page reported nothing'}${stderr.trim() ? `\n${stderr.trim()}` : ''}`)
    return Object.fromEntries((res.results as Array<{ name: string; ms: number }>).map((r) => [r.name, r]))
  }

  const notes: string[] = []
  const list = await projects(out, positionals, notes, inElectron)
  const rows = []
  for (const [i, p] of list.entries()) {
    const dir = (into = join(out, String(i + 1).padStart(2, '0')))
    mkdirSync(dir)
    const length = seconds(p.bundle)
    const at = Math.round(40 * length) / 100
    const cut = [at, Math.round(100 * (at + Math.min(1.3, 0.3 * length))) / 100] // off the 2 s grid: every chunk after it moves
    console.log(`\n${String(i + 1).padStart(2, '0')} ${p.name}: ${length.toFixed(1)} s, cut ${cut[0]}-${cut[1]} s`)
    const o = { size: p.size ?? 1080, codec: p.codec ?? 'h264' }
    try {
      const ms = {
        ...(await exports(old, p, [{ name: 'base-plain', quality: 'social' }, { name: 'base-plain-again', quality: 'social' }, { name: 'base-studio', quality: 'studio' }, { name: 'base-cut', quality: 'social', cut }, { name: 'base-cut-studio', quality: 'studio', cut }].map((j) => ({ ...o, ...j })))),
        ...(await exports(root, p, [{ name: 'head-plain', quality: 'social', cache: true }, { name: 'head-warm', quality: 'social', cache: true }, { name: 'head-studio', quality: 'studio', cache: true }, { name: 'head-cut', quality: 'social', cut, cache: true }, { name: 'head-cut-studio', quality: 'studio', cut, cache: true }].map((j) => ({ ...o, ...j })))),
      }
      const row = { project: p.name, ...analyze(dir), seconds: Object.fromEntries(Object.entries(ms).map(([k, v]) => [k, v.ms / 1000])) }
      rows.push(row)
      const mb = (n: string) => row.decoded[n].mb.toFixed(2)
      const s = (n: string) => row.seconds[n].toFixed(1)
      console.log(`   plain export  ${said(row.plain).padEnd(36)} ${mb('base-plain')} -> ${mb('head-plain')} MB   ${s('base-plain')} -> ${s('head-plain')} s`)
      console.log(`   cut export    ${said(row.cut).padEnd(36)} ${mb('base-cut')} -> ${mb('head-cut')} MB   ${s('base-cut')} -> ${s('head-cut')} s`)
      console.log(`   warm export   ${(row.decoded['head-warm'].video === row.decoded['head-plain'].video ? 'same as cold' : 'DIFFERS from cold').padEnd(36)} ${s('head-warm')} s`)
      console.log(`   pixels        PSNR ${row.pixels.head.toFixed(1)} dB against the frames drawn, the base's ${row.pixels.base.toFixed(1)} dB`)
      if (!row.steady) console.log('   the base exports differently each time, so "same" cannot hold')
      for (const x of row.problems) console.log(`   PROBLEM: ${x}`)
    } catch (e) {
      rows.push({ project: p.name, problems: [`export failed: ${e instanceof Error ? e.message : e}`] })
      console.log(`   PROBLEM: export failed: ${e instanceof Error ? e.message : e}`)
    }
  }
  await server.close()
  writeFileSync(join(out, 'report.json'), JSON.stringify({ base, rows, notes }, null, 1))
  const bad = rows.filter((r) => r.problems.length)
  console.log(`\nProjects compared: ${rows.length}, with problems: ${bad.length}${bad.length ? ` (${bad.map((r) => r.project).join(', ')})` : ''}`)
  for (const n of notes) console.log(`Not compared: ${n}`)
  process.exitCode = bad.length ? 1 : 0
}

/** The projects named, or every one at hand: the fixture (made if missing), each README demo rendered into `out`,
 *  and every bundle under .context and in ~/Movies/Grip. */
async function projects(out: string, named: string[], notes: string[], inElectron: (args: string[]) => Promise<unknown>): Promise<Project[]> {
  if (named.length) return named.map((b) => ({ name: b, bundle: realpathSync(b) }))
  const found: Array<[name: string, bundle: string]> = []
  const fixture = join(root, '.context/fixtures/Demo #1 ✨ café.grip')
  if (!existsSync(join(fixture, 'project.json'))) await inElectron([join(root, 'scripts/fixture/make.ts')])
  found.push(['the fixture', fixture])
  for (const d of readdirSync(join(root, 'scripts/readme'), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const b = join(out, 'demos', `${d.name}.grip`)
    // The captions demo speaks through macOS speech, which a sandbox blocks.
    await inElectron([join(root, 'scripts/readme/make.ts'), d.name, b]).then(
      () => found.push([`README ${d.name}`, b]),
      (e) => notes.push(`README ${d.name}: ${String(e.stderr || e).match(/^\w*Error: (.*)$/m)?.[1] ?? e}`),
    )
  }
  found.push(...globSync('**/*.grip', { cwd: join(root, '.context') }).map((b) => [`.context/${b}`, join(root, '.context', b)] as [string, string]))
  const mine = join(homedir(), 'Movies', 'Grip')
  try {
    found.push(...readdirSync(mine).filter((b) => b.endsWith('.grip')).map((b) => [`~/Movies/Grip/${b}`, join(mine, b)] as [string, string]))
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code
    if (code !== 'ENOENT') notes.push(`~/Movies/Grip (${code}): macOS lets only the apps you allowed read it`)
  }
  const seen = new Set<string>()
  const list: Project[] = []
  for (const [name, b] of found) {
    if (!existsSync(join(b, 'project.json')) || seen.has(realpathSync(b))) continue
    seen.add(realpathSync(b))
    const s = seconds(b)
    // ponytail: eight exports of a long project take hours; name it on the command line to compare it anyway.
    if (s > MAX_SECONDS) notes.push(`${name}: ${Math.round(s / 60)} min long`)
    else list.push({ name, bundle: realpathSync(b) })
  }
  // The other codec and size go through the same chunks and sessions: one project covers them.
  list.splice(1, 0, { ...list[0], name: `${list[0].name} at 4K HEVC`, size: 2160, codec: 'hevc' })
  return list
}

/** A project's output length in seconds, as the editor opens it. */
const seconds = (bundle: string) => timeMap(migrate(JSON.parse(readFileSync(join(bundle, 'project.json'), 'utf8'))).clips).duration

function analyze(dir: string) {
  const file = (n: string) => join(dir, `${n}.mp4`)
  const decoded = Object.fromEntries(['base-plain', 'base-plain-again', 'base-cut', 'head-plain', 'head-warm', 'head-cut'].map((n) => [n, decode(file(n))]))
  const problems: string[] = []
  for (const [n, b] of [['head-plain', 'base-plain'], ['head-warm', 'base-plain'], ['head-cut', 'base-cut']]) {
    const [x, y] = [decoded[n], decoded[b]]
    if (x.errors) problems.push(`${n} decodes with ${x.errors} errors`)
    if (x.frames !== y.frames) problems.push(`${n} has ${x.frames} frames, the base ${y.frames}`)
    if (x.transfer !== y.transfer) problems.push(`${n} is tagged ${x.transfer}, the base ${y.transfer}`)
  }
  if (decoded['head-warm'].video !== decoded['head-plain'].video || decoded['head-warm'].audio !== decoded['head-plain'].audio) problems.push('the warm export differs from the cold one')
  // Each against its engine's own studio export: what the encoder loses at the social bitrate, whatever the pixels.
  const compare = (b: string, h: string, ref: string): Compared =>
    decoded[b].video === decoded[h].video && decoded[b].audio === decoded[h].audio ? { same: true } : { same: false, audio: decoded[b].audio === decoded[h].audio, base: quality(file(b), file(`base-${ref}`)), head: quality(file(h), file(`head-${ref}`)) }
  const plain = compare('base-plain', 'head-plain', 'studio')
  const cut = compare('base-cut', 'head-cut', 'cut-studio')
  const drawn = globSync('frame-*.rgba', { cwd: dir })
  const pixels = Object.fromEntries(['head', 'base'].map((e) => [e, Math.min(...drawn.map((f) => shown(join(dir, f), file(`${e}-studio`))))]))
  if (pixels.head < MIN_SAME) problems.push(`the studio export shows other pixels than the engine drew: PSNR ${pixels.head.toFixed(1)} dB`)
  for (const [what, c] of [['plain', plain], ['cut', cut]] as const) {
    if (c.same) continue
    if (!c.audio) problems.push(`the ${what} export plays other audio than the base's`)
    if (c.base.psnr - c.head.psnr > MAX_DROP.psnr || c.base.vmaf - c.head.vmaf > MAX_DROP.vmaf) problems.push(`the ${what} export looks worse than the base's: ${said(c)}, at ${(decoded[`head-${what}`].mb / decoded[`base-${what}`].mb * 100 - 100).toFixed(1)}% size`)
  }
  return { decoded, steady: decoded['base-plain'].video === decoded['base-plain-again'].video, plain, cut, pixels, problems }
}

function said(c: Compared): string {
  if (c.same) return 'same as the base'
  const d = (k: keyof Quality, unit = '') => `${k.toUpperCase()} ${c.head[k] >= c.base[k] ? '+' : ''}${(c.head[k] - c.base[k]).toFixed(2)}${unit}`
  return [Number.isNaN(c.head.vmaf) ? '' : d('vmaf'), d('psnr', ' dB'), c.audio ? '' : 'other audio'].filter(Boolean).join(', ')
}

const tool = (cmd: string, args: string[]) => {
  const r = spawnSync('taskpolicy', ['-b', cmd, ...args], { encoding: 'utf8', maxBuffer: 1 << 30 })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${r.error?.message ?? r.stderr.slice(-400)}`)
  return r
}

/** What a file shows and plays: a digest of every decoded frame and audio frame (timestamps and pixels or samples). */
function decode(f: string): Decoded {
  const digest = (s: string) => createHash('sha256').update(s.split('\n').filter((l) => l && !l.startsWith('#')).join('\n')).digest('hex')
  const v = tool('ffmpeg', ['-v', 'error', '-nostdin', '-i', f, '-map', '0:v', '-f', 'framemd5', '-'])
  const a = tool('ffmpeg', ['-v', 'error', '-nostdin', '-i', f, '-map', '0:a?', '-f', 'framemd5', '-'])
  const s = JSON.parse(tool('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames,color_transfer', '-of', 'json', f]).stdout).streams[0]
  return { video: digest(v.stdout), audio: digest(a.stdout), errors: (v.stderr + a.stderr).split('\n').filter(Boolean).length, frames: Number(s.nb_frames), transfer: s.color_transfer, mb: statSync(f).size / 1e6 }
}

/** How close `video` comes, at the frame page.ts dumped as `frame` (frame-N-WxH.rgba, sRGB), in PSNR (dB) of BT.709
 *  limited-range 4:2:0, the file's own form. The video seeks to the frame and ends after it: ffmpeg stopped by a frame
 *  count skips the filter's summary now and then. */
function shown(frame: string, video: string): number {
  const [, n, size] = frame.match(/frame-(\d+)-(\d+x\d+)\.rgba$/)!
  const [num, den] = tool('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', video]).stdout.trim().split('/').map(Number)
  const at = ((Number(n) + 0.5) * den) / num // the frame shown then: a seek lands on the frame under its time
  const graph = '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[a];[1:v]trim=end_frame=1,format=yuv420p[b];[a][b]psnr'
  const log = tool('ffmpeg', ['-hide_banner', '-nostdin', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', size, '-i', frame, '-ss', String(at), '-i', video, '-lavfi', graph, '-f', 'null', '-']).stderr
  const m = log.match(/PSNR .*average:(inf|[\d.]+)/)?.[1]
  if (!m) throw new Error(`no PSNR for ${frame}: ${log.slice(-300)}`)
  return m === 'inf' ? 99 : Number(m)
}

let vmaf: boolean | undefined
/** How close `f` comes to `ref`, frame by frame: PSNR (dB), SSIM, and VMAF (NaN without libvmaf). */
function quality(f: string, ref: string): Quality {
  vmaf ??= tool('ffmpeg', ['-hide_banner', '-filters']).stdout.includes(' libvmaf ')
  const metrics = ['psnr', 'ssim', ...(vmaf ? ['libvmaf=n_subsample=4:n_threads=4'] : [])]
  const pads = (x: string) => metrics.map((_, i) => `[${x}${i}]`).join('')
  const graph = `[0:v]split=${metrics.length}${pads('a')};[1:v]split=${metrics.length}${pads('b')};${metrics.map((m, i) => `[a${i}][b${i}]${m}`).join(';')}`
  const log = tool('ffmpeg', ['-hide_banner', '-nostdin', '-i', f, '-i', ref, '-lavfi', graph, '-f', 'null', '-']).stderr
  const read = (re: RegExp) => {
    const m = log.match(re)?.[1]
    return m === 'inf' ? 99 : Number(m ?? NaN)
  }
  return { psnr: read(/PSNR .*average:(inf|[\d.]+)/), ssim: read(/SSIM .*All:([\d.]+)/), vmaf: read(/VMAF score: ([\d.]+)/) }
}

if (process.versions.electron) {
  // ---- Electron main (through scripts/run.ts): open the page hidden, wait for window.__res, print it ----
  const { app, BrowserWindow } = await import('electron')
  const { registerMediaProtocol } = await import('../../electron/media.ts')
  const { attach, registerEncode } = await import('../../electron/encode.ts')
  // Not awaited: Electron emits 'ready' only after the main module finishes evaluating.
  app.whenReady().then(async () => {
    registerMediaProtocol()
    registerEncode()
    // An export window's shape (electron/encode.ts exportWindow): offscreen, its paints go to the encoder.
    const win = new BrowserWindow({
      show: false,
      useContentSize: true,
      enableLargerThanScreen: true,
      backgroundColor: '#000000',
      webPreferences: { preload: join(root, 'electron/preload.cjs'), sandbox: true, contextIsolation: true, backgroundThrottling: false, offscreen: { useSharedTexture: true, deviceScaleFactor: 1 } },
    })
    attach(win)
    win.webContents.on('console-message', (e) => e.level === 'error' && console.error('page:', e.message))
    await win.loadURL(process.env.EVAL_PAGE!)
    let res: unknown = null
    while (!res) {
      await new Promise((r) => setTimeout(r, 500))
      res = await win.webContents.executeJavaScript('window.__res ?? null').catch(() => null)
    }
    process.stdout.write(`RESULT ${JSON.stringify(res)}\n`)
    app.exit(0)
  })
} else await main()
