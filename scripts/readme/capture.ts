// Renders the README's picture of the capture overlay, .github/readme/capture.webp: the real overlay
// (src/windows/area) on an offscreen page, over the fixture's scene as its frozen screen, driven by mouse and
// keyboard input as a person draws. Nothing shows on screen. Needs cwebp.
// Run: npx electron scripts/run.ts scripts/readme/capture.ts [out.webp]
import { app, BrowserWindow, ipcMain, nativeTheme } from 'electron'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createServer } from 'vite'
import { ENGLISH } from '../../src/shared/i18n.ts'

const ROOT = join(import.meta.dirname, '../..')
const W = 1440, H = 900, SCALE = 2 // the scene's screen, in points
const PICTURE = { x: 282, y: 34, width: 1100, height: 736 } // the part of it the README shows
const out = resolve(process.argv.find((a) => a.endsWith('.webp')) ?? join(ROOT, '.github/readme/capture.webp'))
process.chdir(ROOT) // vite.config.ts names its root from here
const work = mkdtempSync(join(tmpdir(), 'grip-capture-'))
app.setPath('userData', work)
app.setActivationPolicy('accessory') // no Dock icon
app.commandLine.appendSwitch('force-prefers-reduced-motion') // nothing is caught half way
setTimeout(() => (console.error('The overlay never got ready.'), app.exit(1)), 20_000)

const page = (preload?: string) => new BrowserWindow({ width: W, height: H, show: false, transparent: true, frame: false, webPreferences: { preload, offscreen: { deviceScaleFactor: SCALE } as any } })
const frames = `new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`

/** The fixture's scene, the name typed and its field focused, as the raw RGBA the capture engine hands an overlay. */
async function still() {
  const win = page()
  const s = { focus: 0, typing: { start: 0, text: 'Launch plan Q4', cps: 100 }, click: { down: 9, up: 9 }, scroll: { start: 9 } }
  await win.loadFile(join(ROOT, 'scripts/fixture/scene.html'), { query: { s: JSON.stringify(s) } })
  await win.webContents.executeJavaScript(`render(1); ${frames}`)
  const image = await win.webContents.capturePage()
  const data = image.toBitmap() // BGRA
  for (let i = 0; i < data.length; i += 4) [data[i], data[i + 2]] = [data[i + 2], data[i]]
  return { width: W * SCALE, height: H * SCALE, data }
}

// Not a top-level await: Electron is ready only once its entry module has run.
app.whenReady().then(async () => {
  nativeTheme.themeSource = 'dark'
  const screen = await still()
  const answers: Record<string, unknown> = {
    'settings:get': { language: 'en' },
    'language:get': { ...ENGLISH, choice: 'en' },
    'shell:state': { phase: { kind: 'picking', mode: 'area' }, status: 'idle', mode: 'area', picking: true },
    'shell:display': { id: 1, label: '', bounds: { x: 0, y: 0, width: W, height: H }, workArea: { x: 0, y: 25, width: W, height: H - 25 }, scaleFactor: SCALE, self: [] },
    'shell:still': screen,
  }
  for (const channel of [...Object.keys(answers), 'shell:wallpaper', 'shell:ready', 'shell:select', 'shell:dragging', 'shell:typing', 'shell:focus']) ipcMain.handle(channel, () => answers[channel] ?? null)

  const vite = await createServer({ configFile: 'vite.config.ts' })
  await vite.listen()
  const win = page(join(ROOT, 'electron/preload.cjs'))
  const web = win.webContents
  web.on('console-message', (e) => e.level === 'error' && console.error(e.message))
  const js = (code: string) => web.executeJavaScript(code)
  await win.loadURL(`${vite.resolvedUrls!.local[0]}#/area?display=1`)
  while (!(await js(`!!document.querySelector('main.shown .hint')`))) await js(frames)

  type P = [number, number]
  const mouse = (type: 'mouseDown' | 'mouseMove' | 'mouseUp', [x, y]: P) => web.sendInputEvent({ type, x: Math.round(x), y: Math.round(y), button: 'left', clickCount: 1, ...(type !== 'mouseUp' && { modifiers: ['leftbuttondown'] }) })
  /** Press, move along `points`, let go. */
  async function drag(...points: P[]) {
    mouse('mouseDown', points[0])
    for (const p of points.slice(1)) (mouse('mouseMove', p), await js(frames))
    mouse('mouseUp', points.at(-1)!)
    await js(frames)
  }
  const click = (label: string) => js(`document.querySelector('.tools [aria-label="${label}"]').click(); ${frames}`)

  await drag([346, 78], [800, 400], [1286, 658])
  await click('Pen')
  await click('Yellow')
  await drag(...Array.from({ length: 23 }, (_, i): P => [403 + i * 10, 145 - 7 * Math.sin((i / 22) * (Math.PI / 2))]))
  await click('Pixelate')
  await drag([412, 494], [450, 510], [483, 521])
  await drag([412, 541], [450, 556], [483, 568])
  await click('Red')
  await click('Rectangle')
  await drag([397, 183], [700, 230], [975, 271])
  await click('Arrow')
  await drag([852, 384], [700, 384], [574, 384])
  await click('Text') // after the arrow: the shape drawn last shows its handles
  await drag([863, 371])
  await web.insertText('Name it, then create')
  await js(`document.activeElement.blur(); ${frames}`)
  await click('Arrow')
  web.sendInputEvent({ type: 'mouseMove', x: 20, y: 880 }) // off every control
  const { x, y, width, height } = PICTURE
  await js(`document.documentElement.style.clipPath = 'inset(${y}px ${W - x - width}px ${H - y - height}px ${x}px round 15px)'; document.fonts.ready.then(() => ${frames})`)

  const png = join(work, 'capture.png')
  writeFileSync(png, (await web.capturePage(PICTURE)).toPNG())
  execFileSync('cwebp', ['-quiet', '-q', '88', '-sharp_yuv', png, '-o', out])
  rmSync(work, { recursive: true, force: true })
  console.log(out)
  await vite.close()
  app.exit()
}).catch((e) => (console.error(e), app.exit(1)))
