// Renderer entry. One bundle, one window component per hash route (see electron/windows.ts).
import { mount, type Component } from 'svelte'
import '@fontsource-variable/inter/opsz.css'
import '@fontsource-variable/jetbrains-mono'
import './ui/theme.css'
import { loadLanguage } from './lib/i18n.svelte.ts'
import { loadKeyboard } from './lib/keyboard.svelte.ts'
import { installPress } from './ui/motion.ts'

const routes: Record<string, () => Promise<{ default: Component<{ params: URLSearchParams }> }>> = {
  editor: () => import('./windows/editor/Editor.svelte'),
  recorder: () => import('./windows/recorder/Recorder.svelte'),
  widget: () => import('./windows/widget/Widget.svelte'),
  area: () => import('./windows/area/Area.svelte'),
  camera: () => import('./windows/camera/Camera.svelte'),
  notes: () => import('./windows/notes/Notes.svelte'),
  onboarding: () => import('./windows/onboarding/Onboarding.svelte'),
  export: () => import('./windows/export/Export.svelte'),
  demo: () => import('./windows/demo/Demo.svelte'),
  result: () => import('./windows/result/Result.svelte'),
  grant: () => import('./windows/grant/Grant.svelte'),
  update: () => import('./windows/update/Update.svelte'),
  tip: () => import('./windows/tip/Tip.svelte'),
  dev: () => import('./windows/dev/Dev.svelte'),
}

const [name, query = ''] = location.hash.replace(/^#\/?/, '').split('?')
const load = routes[name] ?? routes.recorder
const [{ default: Window }, words] = await Promise.all([load(), loadLanguage()])
document.documentElement.dataset.window = name
document.documentElement.dataset.macos = window.studio.macos.split('.')[0]
await document.fonts.load('13px "Inter Variable"', words).catch(() => {}) // the first frame, canvases included, draws in Inter, with the language's letters
// While an input method composes, its Enter, Escape, and arrows are its own: no handler of a window sees them.
// One that composes in a window of its own shows only as key code 229.
addEventListener('keydown', (e) => (e.isComposing || (e.keyCode === 229 && /^(Enter|Escape)$/.test(e.key))) && e.stopImmediatePropagation(), true)
void loadKeyboard() // no window waits for it: its signs redraw in place
installPress()
mount(Window, { target: document.body, props: { params: new URLSearchParams(query) } })
