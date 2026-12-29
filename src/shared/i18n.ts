// Every word a person reads in Grip goes through here, in the main process and in every window. The English
// stays in the code as the key, so a changed English string is a new key and a stale translation cannot hide:
//
//   t('Copy link')                         t('Saved “{file}”.', { file })
//   t('Copy', 'noun')                      a context, only where one English string has two meanings or labels two things
//   plural(n, '{n} export', '{n} exports') picks the active language's form for n
//   number(2.5), percent(0.42), date(d, { month: 'long' }), list(names), clock(seconds), bytes(size)
//
// Translations are in src/shared/i18n/<code>.json; a missing one falls back to the English, never throws.
// `node scripts/i18n.ts extract` lists every key in keys.json, so calls take string literals only. They run
// when the text shows, never as a module loads: the language is not known yet then, and it can change.
//
// English on purpose, never passed to t(): what agents read (electron/agents.ts, electron/demo.ts,
// electron/feedback.ts, build/grip, build/grip-mcp), log lines, and errors only a bug can show (a page sending
// main a malformed request).
import { DEFAULT_LOCALE, LOCALES, type Locale } from './locales.ts'

/** A plural key's translation: one string for each plural category its language has. */
export type Forms = Partial<Record<Intl.LDMLPluralRule, string>>
export type Catalog = Record<string, string | Forms>
export interface Language {
  locale: Locale
  /** The Mac's region (PL): dates and numbers follow it, as in any Mac app, so English in Poland shows 15:04. */
  region: string
  catalog: Catalog
  /** GRIP_PSEUDO=1: every string about 40% longer and accented, to show what a translation would overflow. */
  pseudo: boolean
}
export const ENGLISH: Language = { locale: DEFAULT_LOCALE, region: '', catalog: {}, pseudo: false }

let current = () => ENGLISH
/** Where the active language comes from: electron/shell/language.ts in the main process, src/lib/i18n.svelte.ts in a window. */
export const speak = (language: () => Language) => void (current = language)
export const locale = () => current().locale

type Names<S extends string> = S extends `${string}{${infer N}}${infer Rest}` ? N | Names<Rest> : never
type Args<N extends string> = [N] extends [never] ? [context?: string] : [vars: Record<N, string | number>, context?: string]
type Vars = Record<string, string | number>
const split = (args: unknown[]) => (typeof args[0] === 'object' ? args : [{}, args[0]]) as [Vars, string?]

/** The catalog key of a string; of a plural, its two English forms. */
export const keyOf = (text: string, context?: string) => (context ? `${text}::${context}` : text)
export const pluralKey = (one: string, other: string, context?: string) => keyOf(`${one} | ${other}`, context)

/** `text` in the active language, each `{name}` in it filled from `vars`. A number is written the way the language
 *  writes numbers; pass one that is no amount (an HTTP status) as a string. */
export function t<S extends string>(text: S, ...args: Args<Names<S>>): string {
  const [vars, context] = split(args)
  const hit = current().catalog[keyOf(text, context)]
  return fill((typeof hit === 'string' && hit) || text, vars)
}

/** The form for `n`, which fills `{n}`: English gives its two, a catalog the ones its language has. */
export function plural<S extends string>(n: number, one: string, other: S, ...args: Args<Exclude<Names<S>, 'n'>>): string {
  const [vars, context] = split(args)
  const { locale, catalog } = current()
  const hit = catalog[pluralKey(one, other, context)]
  const form = typeof hit === 'object' && (hit[new Intl.PluralRules(locale).select(n)] || hit.other)
  return fill(form || (n === 1 ? one : other), { n, ...vars })
}

function fill(text: string, vars: Vars): string {
  return (current().pseudo ? stretch(text) : text).replace(/\{(\w+)\}/g, (all, name) => {
    if (!Object.hasOwn(vars, name)) return all
    const v = vars[name]
    return typeof v === 'number' ? number(v) : v
  })
}

/** "Copy link" as "Ćóṕý ĺíńḱ áéí": its placeholders and tags stay as they are. */
const stretch = (text: string) =>
  text.replace(/\{\w+\}|<\/?\w+>|[a-z]/gi, (c) => (c.length > 1 ? c : `${c}\u0301`.normalize())) + ' áéíóú'.repeat(text.length).slice(0, Math.ceil(text.length * 0.4)).trimEnd()

/** `text` cut at its tags, for src/ui/Rich.svelte: "Press <key>Z</key>" is "Press ", then "Z" tagged key. */
export const parts = (text: string): Array<{ tag?: string; text: string }> =>
  Array.from(text.matchAll(/<(\w+)>(.*?)<\/\1>|[^<]+|</gs), (m) => ({ tag: m[1], text: m[2] ?? m[0] }))

// ponytail: a formatter is made on every call (some 20 µs); keep them by language and options once a canvas
// draws many a frame.
/** What Intl takes: the language in the Mac's region. Chromium has no Maltese dates and numbers: English ones then. */
function tags(): string[] {
  const { locale, region } = current()
  const own = /-[A-Z]{2}$/.test(locale) // pt-BR and pt-PT name theirs
  return region && !own ? [`${locale}-${region}`, `en-${region}`] : [locale, 'en']
}
export const number = (n: number, o?: Intl.NumberFormatOptions) => new Intl.NumberFormat(tags(), o).format(n)
export const date = (d: Date | number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(tags(), o).format(d)
/** How far a job is: "42%", floored, so 100% means done. */
export const percent = (p: number) => number(Math.floor(p * 100) / 100, { style: 'percent' })
/** "A, B, and C" */
export const list = (items: string[], o?: Intl.ListFormatOptions) => new Intl.ListFormat(tags(), o).format(items)
/** A length as a player shows it: "00:24", "1:02:03". */
export const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds))
  return new Intl.DurationFormat(tags(), { style: 'digital', hoursDisplay: 'auto', minutes: '2-digit' }).format({ hours: Math.floor(s / 3600), minutes: Math.floor(s / 60) % 60, seconds: s % 60 })
}
/** A file's size, in the units Finder counts in: "3 kB", "4.2 MB", "512 MB", "1.5 GB". */
export function bytes(n: number): string {
  const [unit, size] = n < 1e6 ? ['kilobyte', Math.max(1, n / 1e3)] : n < 1e9 ? ['megabyte', n / 1e6] : ['gigabyte', n / 1e9]
  const digits = unit === 'gigabyte' || (unit === 'megabyte' && size < 10) ? 1 : 0
  return number(size, { style: 'unit', unit, minimumFractionDigits: digits, maximumFractionDigits: digits })
}

/** Norwegian under its other codes, and Portuguese that is not Brazil's. */
const ALIAS: Record<string, Locale> = { no: 'nb', nn: 'nb', pt: 'pt-PT' }

/** The first of the user's `preferred` languages (macOS's list, best first) that Grip speaks, else English. */
export function match(preferred: string[]): Locale {
  for (const tag of preferred) {
    let l: Intl.Locale
    try {
      l = new Intl.Locale(tag.replaceAll('_', '-')) // zh_CN, as older Macs wrote it
    } catch {
      continue
    }
    const wanted = [`${l.language}-${l.region}`, `${l.language}-${l.maximize().script}`, ALIAS[l.language] ?? l.language]
    for (const w of wanted) for (const { code } of LOCALES) if (code === w) return code
  }
  return DEFAULT_LOCALE
}
