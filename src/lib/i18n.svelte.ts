// The active language in a window. main.ts loads it before the window mounts, so its first frame is already
// translated. Svelte tracks the read behind every t(): when the language changes in Settings, the text on screen
// redraws in place and the window keeps its state, an export or an open editor included. A table of strings in a
// component is therefore a `$derived`, and one in a module a function (scripts/i18n.ts refuses the rest).
import { ENGLISH, speak, type Catalog, type Language } from '../shared/i18n.ts'
import { invoke, on } from './ipc.ts'

const catalogs = import.meta.glob<Catalog>(['../shared/i18n/*.json', '!../shared/i18n/keys.json'], { import: 'default' })
let language = $state.raw<Language>(ENGLISH)
speak(() => language)

let choice = '' // settings.language behind the text on screen
let loads = 0
/** Resolves with the language's own text, for the fonts its letters need. */
export async function loadLanguage(): Promise<string> {
  const load = ++loads
  const { choice: set, ...next }: Omit<Language, 'catalog'> & { choice: string } = await invoke('language:get').catch(() => ({ ...ENGLISH, choice })) // a window never fails to open over its language
  const catalog = (await catalogs[`../shared/i18n/${next.locale}.json`]?.().catch(() => null)) ?? {} // none yet: English
  if (load === loads) { // else a later choice is on its way
    choice = set
    language = { ...next, catalog }
    document.documentElement.lang = next.locale // the right Han glyphs, and upper case by the language's rules
  }
  return JSON.stringify(catalog)
}
on('settings:changed', (s: { language: string }) => {
  if (s.language !== choice) void loadLanguage()
})
