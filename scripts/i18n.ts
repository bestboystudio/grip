// The translations' tools (src/shared/i18n.ts is the runtime):
//   node scripts/i18n.ts extract        write src/shared/i18n/keys.json: every string the code shows, and where
//   node scripts/i18n.ts status [code]  what each catalog misses and no longer needs; with a code, each key
//   node scripts/i18n.ts prune <code>   take the keys the code no longer uses out of a catalog
//   node scripts/i18n.ts lproj          write build/lproj, the text macOS shows for Grip (npm run build runs it)
//   node scripts/i18n.ts docs status [code]             the sections of README.md and docs/guide.md that a copy in
//                                                       docs/i18n/<code> misses, or made from an older English
//   node scripts/i18n.ts docs stamp <code> <section …>  say that these sections match the English of now (or --all)
//   node scripts/i18n.ts docs row [code]                write the row of languages, and the note under it on a copy: in
//                                                       every README and guide, or in the two copies of one language
// A translator edits src/shared/i18n/<code>.json only: "key": "text", or for a key keys.json marks plural
// "key": { "one": "…", "few": "…", "many": "…", "other": "…" }, one form for each category the language has.
import { createHash } from 'node:crypto'
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { parse } from 'svelte/compiler'
import { joined } from '../site/src/lib/locale.ts'
import { keyOf, parts, pluralKey, type Catalog } from '../src/shared/i18n.ts'
import { APP_ONLY, DEFAULT_LOCALE, flag, LOCALES, type Locale } from '../src/shared/locales.ts'

const ROOT = join(import.meta.dirname, '..')
const DIR = join(ROOT, 'src/shared/i18n')
export type Keys = Record<string, { context?: string; plural?: true; files: string[] }>
type Node = { type: string; start: number; [k: string]: any }

const names = (text: string) => [...new Set(Array.from(text.matchAll(/\{(\w+)\}/g), (m) => m[1]))].sort()
/** What the runtime exports that answers in the active language, so runs only once there is one. */
const SPOKEN = ['t', 'plural', 'number', 'percent', 'date', 'list', 'clock', 'bytes', 'locale']

/** The keys one source file uses. Throws where a call would hide its key or freeze the language it was made in. */
export function keysOf(source: string, file: string): Array<{ key: string; context?: string; plural?: true }> {
  if (!/from '[^']*\/i18n\.ts'/.test(source)) return []
  const code = file.endsWith('.svelte') ? source : `<script lang="ts">${source}</script>`
  const root = parse(code, { modern: true }) as unknown as Node
  const local = new Map<string, string>() // what this file calls each runtime function
  const out: ReturnType<typeof keysOf> = []
  const walk = (node: Node, live: boolean) => {
    if (node.type === 'ImportDeclaration' && node.source.value.endsWith('/i18n.ts')) for (const s of node.specifiers) local.set(s.local.name, s.imported?.name)
    const what = node.type === 'CallExpression' && node.callee.type === 'Identifier' ? local.get(node.callee.name) : undefined
    if (what && SPOKEN.includes(what)) {
      const fail = (why: string) => {
        throw new Error(`${file}:${code.slice(0, node.start).split('\n').length}: ${what}() ${why}`)
      }
      if (!live) fail('runs as the module or component loads, so its language never changes: call it in a function, a $derived, or the markup')
      const text = (n?: Node): string =>
        n?.type === 'Literal' && typeof n.value === 'string' ? n.value : n?.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : fail('takes string literals only: the key is read from the code')!
      if (what === 't' || what === 'plural') {
        const [one, other] = what === 't' ? [text(node.arguments[0])] : [text(node.arguments[1]), text(node.arguments[2])]
        const vars = names(other ?? one).filter((n) => what === 't' || n !== 'n')
        const last = node.arguments[(what === 't' ? 1 : 3) + (vars.length ? 1 : 0)]
        const context = last && text(last)
        out.push({ key: other === undefined ? keyOf(one, context) : pluralKey(one, other, context), ...(context && { context }), ...(other !== undefined && { plural: true as const }) })
      }
    }
    const callee = node.type === 'CallExpression' && (node.callee.object ?? node.callee)
    const inside = live || /Function/.test(node.type) || (callee && callee.name === '$derived')
    for (const v of Object.values(node)) for (const child of Array.isArray(v) ? v : [v]) if (child && typeof child === 'object' && typeof child.type === 'string') walk(child, inside)
  }
  for (const script of [root.module, root.instance]) if (script) walk(script, false)
  walk(root.fragment, true) // the markup, after the scripts' imports
  return out
}

/** Text macOS shows for Grip before it runs, or outside it: Info.plist's, which package.json holds in English. */
function plist(): Record<string, string> {
  const info = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).build.mac.extendInfo
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(info)) if (k.endsWith('UsageDescription')) out[k] = v as string
  const type = info.CFBundleDocumentTypes[0].CFBundleTypeName // Finder's Kind, looked up by the name itself
  return { ...out, [type]: type }
}

export function extract(): Keys {
  const keys: Keys = {}
  const add = (file: string, { key, ...k }: ReturnType<typeof keysOf>[number]) => {
    const { files, ...before } = (keys[key] ??= { ...k, files: [] })
    if (JSON.stringify(before) !== JSON.stringify(k)) throw new Error(`${file}: “${key}” is another key too, in ${files[0]}`)
    if (!files.includes(file)) files.push(file)
  }
  for (const file of globSync(['electron/**/*.ts', 'src/**/*.{ts,svelte}'], { cwd: ROOT, exclude: ['**/*.test.ts', '**/*.d.ts'] }).sort())
    for (const k of keysOf(readFileSync(join(ROOT, file), 'utf8'), file)) add(file, k)
  for (const key of Object.values(plist())) add('package.json', { key })
  return Object.fromEntries(Object.entries(keys).sort(([a], [b]) => (a < b ? -1 : 1)))
}
/** keys.json's text: a line a key. */
export const keysFile = (keys: Keys) => `{\n${Object.entries(keys).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`

export const catalogs = LOCALES.map((l) => l.code).filter((c) => c !== DEFAULT_LOCALE)
const file = (code: string) => join(DIR, `${code}.json`)
/** A language's catalog; null before it has one. */
export const catalog = (code: string): Catalog | null => (existsSync(file(code)) ? JSON.parse(readFileSync(file(code), 'utf8')) : null)
export const missing = (c: Catalog | null, keys: Keys) => Object.keys(keys).filter((k) => !c?.[k])
const unused = (c: Catalog, keys: Keys) => Object.keys(c).filter((k) => !keys[k])

/** What is wrong with a catalog, but for what it misses: a key no code uses, a form its language has no use for or
 *  lacks, a placeholder, tag, or shortcut that is not the English one's. */
export function problems(code: string, c: Catalog, keys: Keys): string[] {
  const rules = new Intl.PluralRules(code)
  const categories = rules.resolvedOptions().pluralCategories
  /** Categories of one number alone, which may spell it out: "one" is only 1 in Polish, but 21 too in Ukrainian. */
  const single = categories.filter((k) => Array.from({ length: 1001 }, (_, n) => rules.select(n)).filter((x) => x === k).length === 1)
  const marks = (s: string) => [...names(s), ...parts(s).flatMap((p) => p.tag ?? []).sort(), ...(s.match(/[⌘⌥⇧⌃⌫]+\w?/g) ?? []).sort()].join(' ')
  const out = unused(c, keys).map((k) => `“${k}” is no key in the code`)
  for (const [key, v] of Object.entries(c)) {
    const k = keys[key]
    if (!k) continue
    const english = (k.context ? key.slice(0, -k.context.length - 2) : key).split(k.plural ? ' | ' : '\0').at(-1)!
    if (k.plural !== (typeof v === 'object' || undefined)) out.push(`“${key}” ${k.plural ? `needs its forms: ${categories.join(', ')}` : 'is one string'}`)
    else if (typeof v === 'object') {
      for (const f of categories) if (!v[f]) out.push(`“${key}” has no “${f}”`)
      for (const [f, s] of Object.entries(v))
        if (!categories.includes(f as Intl.LDMLPluralRule)) out.push(`“${key}”: ${code} has no “${f}”`)
        else if (marks(s) !== marks(english) && !(single.includes(f as Intl.LDMLPluralRule) && marks(`{n}${s}`) === marks(english))) out.push(`“${key}” (${f}) changes a placeholder, tag, or shortcut: “${s}”`)
    } else if (!v || marks(v) !== marks(english)) out.push(`“${key}” ${v ? `changes a placeholder, tag, or shortcut: “${v}”` : 'is empty'}`)
  }
  return out
}

/** Each language's folder in an app: Chromium's name for it, which macOS matches with the user's languages. */
const LPROJ: Record<string, string> = { 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW', 'pt-BR': 'pt_BR', 'pt-PT': 'pt_PT' }
export const lprojOf = (code: string) => LPROJ[code] ?? code
/** <language>.lproj/InfoPlist.strings for every language, English where a catalog misses one. */
export function lproj(): Map<string, string> {
  const quote = (s: string) => JSON.stringify(s) // the format escapes quotes, backslashes, and line ends the same way
  return new Map(
    LOCALES.map(({ code }) => {
      const c = catalog(code)
      return [`${lprojOf(code)}.lproj/InfoPlist.strings`, Object.entries(plist()).map(([k, v]) => `${quote(k)} = ${quote(String(c?.[v] || v))};\n`).join('')]
    }),
  )
}

// The README and the guide: each copy in docs/i18n/<code> has the English one's sections, one to one.
const DOCS = { README: 'README.md', guide: 'docs/guide.md' }
export const docs = Object.keys(DOCS) as Array<keyof typeof DOCS>
type Doc = (typeof docs)[number]
/** The languages that have a copy of each, or must have. */
export const copied = catalogs.filter((c) => !APP_ONLY.includes(c))
export const docPath = (code: string, doc: Doc) => (code === DEFAULT_LOCALE ? DOCS[doc] : `docs/i18n/${code}/${doc}.md`)
/** A document's text; null before a language has it. */
export const readDoc = (code: string, doc: Doc) => (existsSync(join(ROOT, docPath(code, doc))) ? readFileSync(join(ROOT, docPath(code, doc)), 'utf8') : null)

const HEAD = /<!-- languages -->\n[^]*?<!-- \/languages -->\n/
/** What stands between the `languages` marks: the row, and on a copy the note that it was translated automatically. */
export function docHead(code: string, doc: Doc) {
  const [english, ...others] = LOCALES // in the order of the site's menu
  const row = [english, ...others.filter((l) => !APP_ONLY.includes(l.code)).toSorted((a, b) => a.name.localeCompare(b.name, 'en'))].map(
    (l) => `  <a href="${posix.relative(posix.dirname(docPath(code, doc)), docPath(l.code, doc))}">${`${flag(l.flag)} ${l.name}`.replaceAll(' ', '&nbsp;')}</a>`,
  )
  const ui = code !== DEFAULT_LOCALE && JSON.parse(readFileSync(join(ROOT, `site/src/content/${code}/ui.json`), 'utf8'))
  const issue = `https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=${code}&where=${doc}`
  const note = ui ? `\n<p align="center">\n  <sub>${joined(code as Locale, [ui['notice.text'], ''])}<a href="${issue}">${ui['notice.link']}</a></sub>\n</p>\n` : ''
  return `<!-- languages -->\n<p align="center">\n${row.join(' ·\n')}\n</p>\n${note}<!-- /languages -->\n`
}

// A code block, which hides its comments, or a heading and the stamp under it.
const HEADING = /^```[^]*?^```$|^(?:(#{1,6}) (.+)|<h([1-6])[^>]*>(.+)<\/h\3>)\n(?:<!-- en (\S+) (\w+) -->\n)?/gm
/** A document's sections: a heading and what follows it, up to the next one of its level or a higher one. `own` ends at
 *  the next heading of any level. `id` is GitHub's anchor, and `from` and `stamp` say which English it was made from. */
export function sections(source: string) {
  const text = source.replace(HEAD, '')
  const seen: Record<string, number> = {}
  const heads = [...text.matchAll(HEADING)].flatMap((m) => {
    const title = m[2] ?? m[4]
    if (!title) return []
    const slug = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-')
    const n = (seen[slug] = (seen[slug] ?? -1) + 1)
    return { at: m.index, level: m[1]?.length ?? Number(m[3]), id: n ? `${slug}-${n}` : slug, from: m[5], stamp: m[6] }
  })
  const words = (from: number, to?: number) => text.slice(from, to).replace(/^<!-- en .* -->\n/gm, '').trim()
  return heads.map((h, i) => {
    const from = i ? h.at : 0 // the first one takes what stands above it
    const whole = words(from, heads.slice(i + 1).find((next) => next.level <= h.level)?.at)
    return { ...h, own: words(from, heads[i + 1]?.at), hash: createHash('sha256').update(whole).digest('hex').slice(0, 12) }
  })
}
type Section = ReturnType<typeof sections>[number]

/** The first section whose heading is at another level than in English, or is not there; -1 when none is. */
const parting = (english: Section[], own: Section[]) => Array.from({ length: Math.max(english.length, own.length) }).findIndex((_, i) => english[i]?.level !== own[i]?.level)
/** The sections a copy misses, and those made from an older English. One is known by its place, or by its stamp while the
 *  headings differ. */
export function gapsOf(english: Section[], own: Section[]) {
  const same = parting(english, own) < 0
  return english.flatMap(({ id, hash }, i) => {
    const copy = same ? own[i] : own.find((s) => s.from === id)
    return copy?.stamp === hash ? [] : [{ id, state: copy ? 'stale' : 'missing' }]
  })
}
export const docStatus = (code: string) => docs.flatMap((doc) => gapsOf(sections(readDoc(DEFAULT_LOCALE, doc)!), sections(readDoc(code, doc) ?? '')).map((g) => ({ ...g, id: `${doc}#${g.id}` })))

/** A copy's text with the hash of the English under each heading `picked` takes. */
export function stamped(english: Section[], text: string, picked: (id: string) => boolean) {
  const at = parting(english, sections(text))
  if (at >= 0) throw new Error(`its headings are not the English ones from ${english[at] ? `#${english[at].id}` : 'the last one'} on`)
  let i = 0
  return text.replace(HEADING, (all: string, ...[, md, , html]: string[]) => {
    if (!md && !html) return all
    const { id, hash } = english[i++]
    return picked(id) ? `${all.split('\n')[0]}\n<!-- en ${id} ${hash} -->\n` : all
  })
}

const LINK = /\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"]+)"/g
const CODE = /^```[^]*?^```$/gm
/** Where a link of the English document leads from its copy: the same file, or the reader's own copy of the other document. */
function target(code: string, doc: Doc, link: string) {
  if (/^\w+:/.test(link)) return link
  const [path, anchor] = link.split('#')
  const file = path ? posix.join(posix.dirname(DOCS[doc]), path) : DOCS[doc]
  const to = docs.find((d) => DOCS[d] === file)
  const place = to && anchor ? sections(readDoc(DEFAULT_LOCALE, to)!).findIndex((s) => s.id === anchor) : -1
  const own = to && place >= 0 ? sections(readDoc(code, to) ?? '')[place]?.id : anchor
  return posix.relative(`docs/i18n/${code}`, to ? docPath(code, to) : file) + (anchor ? `#${own ?? anchor}` : '')
}
// GitHub reads `*` as CommonMark does: with punctuation inside it and a letter outside, as in **so.**Next, it is no mark.
const PUNCTUATION = /^[\p{P}$+<=>^`|~]$/u
const holds = (inside: string, outside: string) => /\S/.test(inside) && (!PUNCTUATION.test(inside) || !/\S/.test(outside) || PUNCTUATION.test(outside))
/** Where a reader of a document sees the asterisks of bold or italic, with a few letters on each side.
 *  ponytail: reads line by line, so bold over a line break counts as open; read whole paragraphs once a document has one. */
function rawMarks(text: string): string[] {
  return text.replace(CODE, '').split('\n').flatMap((line) => {
    const flat = line.replace(/`[^`]+`/g, (code) => '`'.repeat(code.length)) // an asterisk in code is no mark
    return ['**', '*'].flatMap((mark) => {
      const runs = [...flat.matchAll(/\*+/g)].filter(([run]) => run === mark)
      return runs.flatMap(({ index }, i) => {
        const [before, after] = [flat.slice(0, index).match(/.$/u)?.[0] ?? ' ', flat.slice(index + mark.length).match(/^./u)?.[0] ?? ' ']
        const fine = i % 2 ? holds(before, after) : i + 1 < runs.length && holds(after, before)
        return fine ? [] : [line.slice(Math.max(0, index - 12), index + mark.length + 12).trim()]
      })
    })
  })
}

/** What sets a language's copies apart from the English, but for the words: headings, code blocks, links, and pictures as
 *  they are, and every number, key, and piece of code. And bold that GitHub shows as asterisks. */
export function docProblems(code: string, read = readDoc): string[] {
  return docs.flatMap((doc) => {
    const text = read(code, doc)
    if (text === null) return []
    const [english, own] = [sections(readDoc(DEFAULT_LOCALE, doc)!), sections(text)]
    const at = parting(english, own)
    if (at >= 0) return [`${doc}: its headings are not the English ones from ${english[at] ? `#${english[at].id}` : 'the last one'} on`]
    return english.flatMap((from, i) => {
      const has = own[i].own
      const links = (s: string) => Array.from(s.replace(CODE, '').matchAll(LINK), (m) => m[1] ?? m[2])
      const [want, got] = [links(from.own).map((l) => target(code, doc, l)).sort(), links(has).sort()]
      const marks = (s: string): string[] => s.replace(CODE, '').match(/\d+|`[^`\n]+`|[⌘⌥⇧⌃⌫↩]+[\w.=-]?/g) ?? []
      const lost = [...new Set(marks(from.own))].filter((m) => !marks(has).includes(m))
      return [
        ...((has.match(CODE) ?? []).join() === (from.own.match(CODE) ?? []).join() ? [] : ['a code block is not the English one']),
        ...(got.join() === want.join() ? [] : [`links to ${got.filter((l) => !want.includes(l)).join(', ') || 'fewer or more places'}, and should link to ${want.filter((l) => !got.includes(l)).join(', ') || 'each as often as in English'}`]),
        ...(lost.length ? [`leaves out ${lost.join(', ')}`] : []),
        ...(/[\u2013\u2014]/.test(has) ? ['has a long dash; write a plain hyphen'] : []),
        ...rawMarks(has).map((at) => `shows its asterisks in “${at}”: close the mark, and keep punctuation out of it where a letter stands outside`),
      ].map((what) => `${doc}#${from.id}: ${what}`)
    })
  })
}

function runDocs([command, code, ...ids]: string[]) {
  if (code && !catalogs.some((c) => c === code)) throw new Error(`no language ${code}: ${catalogs.join(', ')}`)
  if (command === 'status' && APP_ONLY.some((c) => c === code)) console.log(`${code} has no README and no guide yet: it is in APP_ONLY of src/shared/locales.ts`)
  else if (command === 'status') {
    for (const l of code ? [code] : copied) {
      const [gaps, wrong] = [docStatus(l), docProblems(l)]
      const count = (state: string) => gaps.filter((g) => g.state === state).length
      console.log(`${l.padEnd(8)}${count('missing')} missing, ${count('stale')} stale, ${wrong.length} to fix`)
      if (code) for (const line of [...gaps.map((g) => `${g.state.padEnd(8)}${g.id}`), ...wrong]) console.log(`  ${line}`)
    }
  } else if (command === 'stamp' && code) {
    if (!ids.length) throw new Error(`name the sections you translated, as \`docs status ${code}\` does, or say --all`)
    const english = docs.map((doc) => ({ doc, own: readDoc(code, doc), from: sections(readDoc(DEFAULT_LOCALE, doc)!) })).filter((d) => d.own !== null)
    const known = english.flatMap(({ doc, from }) => from.map((s) => `${doc}#${s.id}`))
    const picked = ids[0] === '--all' ? known : ids
    for (const id of picked) if (!known.includes(id)) throw new Error(`${code} has no section ${id}`)
    for (const { doc, own, from } of english) writeFileSync(join(ROOT, docPath(code, doc)), stamped(from, own!, (id) => picked.includes(`${doc}#${id}`)))
    console.log(`${new Set(picked).size} sections of ${code} stamped`)
  } else if (command === 'row') {
    for (const l of code ? [code] : [DEFAULT_LOCALE, ...catalogs])
      for (const doc of docs) {
        const text = readDoc(l, doc)
        if (text === null) continue
        if (!HEAD.test(text)) throw new Error(`${docPath(l, doc)} has no place for the row: put <!-- languages --> and <!-- /languages --> on two lines where the English has them`)
        // A copy whose row is right stays untouched: someone may save it at this moment.
        const next = text.replace(HEAD, () => docHead(l, doc))
        if (next !== text) writeFileSync(join(ROOT, docPath(l, doc)), next)
      }
    console.log(`${copied.length + 1} languages in each row`)
  } else throw new Error('node scripts/i18n.ts docs status [code] | stamp <code> <section …> | stamp <code> --all | row [code]')
}

if (import.meta.main && process.argv[2] === 'docs') {
  try {
    runDocs(process.argv.slice(3))
  } catch (error) {
    console.error((error as Error).message)
    process.exitCode = 1
  }
} else if (import.meta.main) {
  const [command, code] = process.argv.slice(2)
  const known = !code || catalogs.some((c) => c === code)
  if (!known) console.error(`no language ${code}: ${catalogs.join(', ')}`)
  if (command === 'extract') {
    const keys = extract()
    mkdirSync(DIR, { recursive: true })
    writeFileSync(join(DIR, 'keys.json'), keysFile(keys))
    console.log(`${Object.keys(keys).length} keys`)
  } else if (command === 'status' && known) {
    const keys = extract()
    console.log(`${Object.keys(keys).length} keys`)
    for (const l of code ? [code] : catalogs) {
      const c = catalog(l) ?? {}
      const [gone, wrong] = [missing(c, keys), problems(l, c, keys)]
      console.log(`${l.padEnd(8)}${gone.length} missing, ${unused(c, keys).length} no longer used, ${wrong.length} to fix`)
      if (code) for (const line of [...gone.map((k) => `missing: ${k}`), ...wrong]) console.log(`  ${line}`)
    }
  } else if (command === 'prune' && code && known && catalog(code)) {
    const [keys, c] = [extract(), catalog(code)!]
    const kept = Object.fromEntries(Object.entries(c).filter(([k]) => keys[k]))
    writeFileSync(file(code), JSON.stringify(kept, null, 2) + '\n')
    console.log(`${Object.keys(c).length - Object.keys(kept).length} removed from ${code}.json`)
  } else if (command === 'lproj') {
    const out = join(ROOT, 'build/lproj')
    rmSync(out, { recursive: true, force: true }) // generated: only this writes it
    for (const [path, text] of lproj()) {
      mkdirSync(join(out, path, '..'), { recursive: true })
      writeFileSync(join(out, path), text)
    }
    console.log(`${lproj().size} languages in build/lproj`)
  } else {
    console.error('node scripts/i18n.ts extract | status [code] | prune <code> | lproj | docs …')
    process.exitCode = 1
  }
}
