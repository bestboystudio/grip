// The language Grip speaks: settings.language, or the Mac's own under 'system'. The main process reads its catalog
// here, on the first string after a change. A window asks for the language (language:get), loads its catalog
// itself (src/lib/i18n.svelte.ts), and asks again when settings.language changes. The menus are built again then
// (menu.ts, tray.ts).
//   STUDIO_LANGUAGE=<code>   speaks it whatever the setting says: scripts/smoke.ts reads English
//   GRIP_PSEUDO=1            every string longer and accented (src/shared/i18n.ts)
import { AsyncLocalStorage } from 'node:async_hooks'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { app, ipcMain } from 'electron'
import { ENGLISH, match, speak, type Catalog, type Language } from '../../src/shared/i18n.ts'
import { DEFAULT_LOCALE } from '../../src/shared/locales.ts'
import { log } from '../log.ts'
import { settings, type Settings } from './settings.ts'

function load(choice: Settings['language']): Language {
  const locale = choice === 'system' ? match(app.getPreferredSystemLanguages()) : choice
  let catalog: Catalog = {}
  if (locale !== DEFAULT_LOCALE) {
    try {
      catalog = JSON.parse(readFileSync(join(import.meta.dirname, '../../src/shared/i18n', `${locale}.json`), 'utf8'))
    } catch (e) {
      log(`[language] no ${locale} catalog, so Grip speaks English: ${(e as Error).message}`)
    }
  }
  return { locale, region: app.getLocaleCountryCode(), catalog, pseudo: !!process.env.GRIP_PSEUDO }
}

let loaded: { choice: string; language: Language } | undefined
function language(): Language {
  const choice = process.env.STUDIO_LANGUAGE ? match([process.env.STUDIO_LANGUAGE]) : settings().language
  if (loaded?.choice !== choice) loaded = { choice, language: load(choice) }
  return loaded!.language
}

const forced = new AsyncLocalStorage<Language>()
speak(() => forced.getStore() ?? language())
/** Runs `fn`, and all it awaits, in English: what an agent reads, errors shared with the windows included. */
export const inEnglish = <T>(fn: () => T): T => forced.run(ENGLISH, fn)

export function registerLanguage() {
  ipcMain.handle('language:get', () => {
    const { catalog: _, ...l } = language()
    return { ...l, choice: settings().language }
  })
}
