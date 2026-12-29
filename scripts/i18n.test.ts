import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { catalog, catalogs, copied, docHead, docPath, docProblems, docs, docStatus, extract, gapsOf, keysFile, keysOf, lproj, lprojOf, missing, problems, readDoc, sections, stamped, type Keys } from './i18n.ts'
import type { Catalog } from '../src/shared/i18n.ts'
import { APP_ONLY, LOCALES } from '../src/shared/locales.ts'

const dir = join(import.meta.dirname, '../src/shared/i18n')
const keys = extract()

test('the extractor reads every key, and refuses a call that hides its key or freezes its language', () => {
  const from = `import { plural as many, t } from '../shared/i18n.ts'\n`
  assert.deepEqual(keysOf(`${from}export const f = (n, name) => [t('Copy'), t('Edit', 'menu'), t('Hi {name}', { name }), t('Hi {name}', { name }, 'toast'), many(n, 'A file', '{n} files'), many(n, '{n} in {name}', '{n} in {name}', { name }, 'x')]`, 'a.ts'), [
    { key: 'Copy' },
    { key: 'Edit::menu', context: 'menu' },
    { key: 'Hi {name}' },
    { key: 'Hi {name}::toast', context: 'toast' },
    { key: 'A file | {n} files', plural: true },
    { key: '{n} in {name} | {n} in {name}::x', context: 'x', plural: true },
  ])
  const svelte = (script: string, markup = '') => keysOf(`<script lang="ts">\n${from}${script}\n</script>\n${markup}`, 'A.svelte').map((k) => k.key)
  assert.deepEqual(svelte(`const rows = $derived([t('One')])`, `<p title={t('Two')}>{t('Three')}</p>{#if x}{t('Four')}{/if}`), ['One', 'Two', 'Three', 'Four'])
  assert.throws(() => svelte(`const rows = [t('One')]`), /A\.svelte:3: t\(\) runs as the module or component loads/)
  assert.throws(() => svelte(`let note = $state(t('One'))`), /as the module or component loads/)
  assert.throws(() => keysOf(`${from}const NOTE = t('One')`, 'a.ts'), /a\.ts:2: t\(\) runs/)
  assert.throws(() => keysOf(`${from}const f = (x) => t(x)`, 'a.ts'), /string literals only/)
  assert.throws(() => keysOf(`${from}const f = (x) => t(\`Hi \${x}\`)`, 'a.ts'), /string literals only/)
  assert.throws(() => keysOf(`${from}const f = (x) => t(x ? 'a' : 'b')`, 'a.ts'), /string literals only/)
  assert.deepEqual(keysOf(`const t = (x) => x; t(1)`, 'a.ts'), [], 'another t is no key')
})

test('keys.json is what the code says: run `node scripts/i18n.ts extract`', () => {
  assert.equal(readFileSync(join(dir, 'keys.json'), 'utf8'), keysFile(keys))
})

test('a translation keeps the placeholders, tags, and shortcuts, and has its language’s plural forms', () => {
  const k: Keys = { 'Hi {name}': { files: [] }, '<a>Go</a> ⇧⌘5': { files: [] }, 'A file | {n} files': { plural: true, files: [] }, 'Close::near': { context: 'near', files: [] } }
  assert.deepEqual(problems('pl', { 'Hi {name}': 'Cześć {name}', '<a>Go</a> ⇧⌘5': '⇧⌘5: <a>idź</a>', 'A file | {n} files': { one: 'Plik', few: '{n} pliki', many: '{n} plików', other: '{n} pliku' }, 'Close::near': 'Blisko' }, k), [])
  const bad = (code: string, c: Parameters<typeof problems>[1]) => problems(code, c, k).length
  assert.equal(bad('pl', { 'Hi {name}': 'Cześć {imię}' }), 1)
  assert.equal(bad('pl', { 'Hi {name}': '' }), 1)
  assert.equal(bad('pl', { Gone: 'x' }), 1)
  assert.equal(bad('pl', { '<a>Go</a> ⇧⌘5': 'idź ⇧⌘5' }), 1)
  assert.equal(bad('pl', { '<a>Go</a> ⇧⌘5': '<a>idź</a> ⌘5' }), 1)
  assert.equal(bad('pl', { 'A file | {n} files': 'x' }), 1)
  assert.equal(bad('pl', { 'A file | {n} files': { one: 'Plik', other: '{n} pliku' } }), 2, 'few and many')
  assert.equal(bad('uk', { 'A file | {n} files': { one: 'Файл', few: '{n} файли', many: '{n} файлів', other: '{n} файлу' } }), 1, 'one is 21 too in Ukrainian')
  assert.equal(bad('ja', { 'A file | {n} files': { one: 'x{n}', other: '{n}個' } }), 1, 'Japanese has no one')
})

test('every catalog there is holds good translations of known keys', () => {
  const codes: string[] = catalogs
  for (const f of readdirSync(dir)) assert.ok(f === 'keys.json' || codes.includes(f.replace('.json', '')), `${f} is no language of Grip`)
  for (const code of catalogs) assert.deepEqual(problems(code, catalog(code) ?? {}, keys), [], code)
})

// Polish writes a pronoun that addresses the reader with a capital letter. These forms are never anything else; "ci",
// "was", and "wy" can be, so a person checks those. The site's check is ADDRESS in site/i18n.ts.
test('the Polish catalog writes a pronoun that addresses the reader with a capital letter', () => {
  const address = /(?<!\p{L})(?:ty|ciebie|cię|tobie|tobą|twój|two(?:ja|je|jego|jej|jemu|ją|im|ich|imi|i)|wasz(?:a|e|ego|ej|emu|ą|ym|ych|ymi)?|wasi|wam|wami)(?!\p{L})/gu
  const lowercase = (c: Catalog) => Object.entries(c).flatMap(([key, v]) => Object.values(typeof v === 'object' ? v : [v]).flatMap((s) => (s.match(address) ?? []).map((word) => `“${key}”: ${word}`)))
  assert.deepEqual(lowercase({ A: 'Dla ciebie i Twoich.', B: { one: 'twój film', other: 'Twoje filmy' }, C: 'Tylko ty.' }), ['“A”: ciebie', '“B”: twój', '“C”: ty'])
  assert.deepEqual(lowercase({ A: 'Typ, party, dwoje, tyle: Ty i Twój' }), [], 'whole words only')
  assert.deepEqual(lowercase(catalog('pl') ?? {}), [])
  for (const doc of docs) assert.deepEqual((readDoc('pl', doc) ?? '').match(address) ?? [], [], docPath('pl', doc))
})

// Red until every language is translated; it is what "translated" means, so it is never weakened.
test('complete: every key in every language', () => {
  const gaps = catalogs.map((code) => [code, missing(catalog(code), keys).length] as const).filter(([, n]) => n)
  assert.equal(gaps.length, 0, `missing translations: ${gaps.map(([code, n]) => `${code} ${n}`).join(', ')}`)
})

const written = [...LOCALES].flatMap(({ code }) => docs.filter((doc) => readDoc(code, doc) !== null).map((doc) => ({ code, doc, text: readDoc(code, doc)! })))

test('a copy of a document knows which of its sections are missing or stale', () => {
  const english = '<h1 align="center">Grip</h1>\n\nHi.\n\n## Use\n\n```sh\n# no heading\n```\n\n### Edit\n\nCut.\n\n## Use\n\nAgain.\n'
  const own = '<h1 align="center">Grip</h1>\n\nCześć.\n\n## Użycie\n\n```sh\n# no heading\n```\n\n### Montaż\n\nTnij.\n\n## Użycie\n\nJeszcze raz.\n'
  const state = (en: string, copy: string) => gapsOf(sections(en), sections(copy)).map((g) => `${g.state} ${g.id}`)
  assert.deepEqual(sections(own).map((s) => s.id), ['grip', 'użycie', 'montaż', 'użycie-1'], 'GitHub’s own anchors')
  assert.deepEqual(state(english, ''), ['missing grip', 'missing use', 'missing edit', 'missing use-1'])
  assert.deepEqual(state(english, own), ['stale grip', 'stale use', 'stale edit', 'stale use-1'], 'nothing is stamped')
  const all = stamped(sections(english), own, () => true)
  assert.deepEqual(state(english, all), [])
  assert.equal(stamped(sections(english), all, () => true), all, 'one stamp a heading')
  const changed = english.replace('Cut.', 'Split.')
  assert.deepEqual(state(changed, all), ['stale grip', 'stale use', 'stale edit'], 'a section holds the headings under it')
  assert.deepEqual(state(changed, stamped(sections(changed), all, (id) => id === 'edit')), ['stale grip', 'stale use'])
  const longer = english.replace('### Edit', '### Share\n\nSend.\n\n### Edit')
  assert.deepEqual(state(longer, all), ['stale grip', 'stale use', 'missing share'])
  assert.throws(() => stamped(sections(longer), all, () => true), /from #edit on/)
})

test('each README and guide links to every language that has one: run `node scripts/i18n.ts docs row`', () => {
  for (const { code, doc, text } of written) assert.ok(text.includes(docHead(code, doc)), docPath(code, doc))
  const row = [...docHead('en', 'README').matchAll(/href="(.+?)">(.+?)</g)]
  assert.equal(row.length, LOCALES.length - APP_ONLY.length)
  for (const { code, name } of LOCALES.filter((l) => !APP_ONLY.includes(l.code))) assert.ok(row.some(([, to, label]) => to === docPath(code, 'README') && label.endsWith(`&nbsp;${name.replaceAll(' ', '&nbsp;')}`)), code)
})

// Many crews write their copies at the same moment, so a run for one language leaves every other copy alone.
test('`docs row <code>` writes the two copies of that language, and `docs row` every one whose row is not right', () => {
  const root = mkdtempSync(join(tmpdir(), 'grip-row-'))
  try {
    const write = (path: string, text: string) => (mkdirSync(dirname(join(root, path)), { recursive: true }), writeFileSync(join(root, path), text))
    for (const path of ['scripts/i18n.ts', 'site/src/lib/locale.ts', 'src/shared/i18n.ts', 'src/shared/locales.ts']) cpSync(join(import.meta.dirname, '..', path), join(root, path))
    symlinkSync(join(import.meta.dirname, '../node_modules'), join(root, 'node_modules'))
    const copies = ['en', 'pl', 'de'].flatMap((code) => docs.map((doc) => ({ code, path: docPath(code, doc) })))
    for (const { code, path } of copies) write(path, `# Grip\n\n<!-- languages -->\nold\n<!-- /languages -->\n\nWords of ${code}.\n`)
    for (const code of ['pl', 'de']) write(`site/src/content/${code}/ui.json`, '{ "notice.text": "Note.", "notice.link": "Tell us" }')
    const row = (...code: string[]) => execFileSync(process.execPath, [join(root, 'scripts/i18n.ts'), 'docs', 'row', ...code], { encoding: 'utf8', stdio: 'pipe' })
    const old = () => copies.filter(({ code, path }) => {
      const text = readFileSync(join(root, path), 'utf8')
      assert.ok(text.startsWith('# Grip\n\n<!-- languages -->\n') && text.endsWith(`<!-- /languages -->\n\nWords of ${code}.\n`), path)
      return text.includes('\nold\n')
    }).map(({ path }) => path)
    row('pl')
    assert.deepEqual(old(), copies.filter(({ code }) => code !== 'pl').map(({ path }) => path))
    for (const { path } of copies) utimesSync(join(root, path), 1, 1)
    row()
    assert.deepEqual(old(), [])
    assert.deepEqual(copies.filter(({ path }) => statSync(join(root, path)).mtimeMs === 1000).map(({ code }) => code), ['pl', 'pl'], 'a right row is not written again')
    assert.throws(() => row('xx'), /no language xx/)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a translated README or guide keeps the headings, code, links, pictures, and numbers of the English', () => {
  assert.deepEqual(catalogs.flatMap((code) => docProblems(code).map((p) => `${code}/${p}`)), [])
  const broken = (from: string, to: string) => docProblems('pl', (code, doc) => readDoc(code, doc)?.replace(from, to) ?? null).join('\n')
  assert.match(broken('\n## Nagraj\n', '\n### Nagraj\n'), /^README: its headings are not the English ones from #record on$/)
  assert.match(broken('npm ci', 'npm i'), /^README#build-from-source: a code block/)
  assert.match(broken('(guide.md#skróty)', '(guide.md#shortcuts)'), /^README#edit: links to guide\.md#shortcuts, and should link to guide\.md#skróty$/)
  assert.match(broken('../../../.github/readme/loupe.avif', '.github/readme/loupe.avif'), /^README#it-zooms-where-you-click: links to \.github/)
  assert.match(broken('166 tapet w 7', '160 tapet w 7'), /^README#look: leaves out 166$/m)
})

// Each line as GitHub draws it.
test('bold that GitHub shows with its asterisks is caught in a translated README or guide', () => {
  const seen = (line: string) => docProblems('pl', (code, doc) => readDoc(code, doc)?.concat(`\n${line}\n`) ?? null).filter((p) => p.startsWith('guide#') && p.includes('asterisks'))
  for (const line of ['これは**「設定」**です', '**設定。**次に', 'キー**`A`**です', 'は**$8**から', '**[設定](x)**です', '**So.**Next', '**open', 'an *open mark']) assert.notDeepEqual(seen(line), [], line)
  for (const line of ['**設定**です', '「**設定**」です', '**設定**。次に', '**設定。** 次に', '**設定」**、次に', 'これは**⌘Z**です', '**↩︎**を', '時刻*t*の', '`**`です', '**So.** Next']) assert.deepEqual(seen(line), [], line)
})

test('fresh: each section of a translated README or guide is made from the English of now', () => {
  const here = (code: string, id: string) => written.some((w) => w.code === code && id.startsWith(`${w.doc}#`))
  assert.deepEqual(catalogs.flatMap((code) => docStatus(code).filter((g) => here(code, g.id)).map((g) => `${code} ${g.state} ${g.id}`)), [])
})

// Red until every language but those of APP_ONLY is translated, as the app's own is above for all of them.
test('complete: the README and the guide in every language', () => {
  const gaps = copied.flatMap((code) => docs.filter((doc) => readDoc(code, doc) === null).map((doc) => docPath(code, doc)))
  assert.equal(gaps.length, 0, `missing: ${gaps.join(', ')}`)
})

test('a language with site pages, a README, or a guide has left APP_ONLY in src/shared/locales.ts', () => {
  const there = (code: string) => globSync([`site/src/content/${code}/*/*`, `docs/i18n/${code}/*`], { cwd: join(import.meta.dirname, '..') })
  assert.ok(there('pl').length, 'the places where a language has them')
  assert.deepEqual(APP_ONLY.filter((code) => there(code).length), [])
})

test('the packaged app declares each language, no other, and says its permission prompts in it', () => {
  const files = lproj()
  assert.equal(files.size, LOCALES.length)
  for (const [path, text] of files) {
    assert.match(path, /^[a-z]{2}(_[A-Z]{2})?\.lproj\/InfoPlist\.strings$/)
    assert.match(text, /^"NSCameraUsageDescription" = ".+";$/m)
    assert.match(text, /^"Grip Project" = ".+";$/m)
    for (const line of text.trimEnd().split('\n')) assert.match(line, /^"\w[\w ]*" = "([^"\\]|\\.)+";$/)
  }
  const { build, scripts } = JSON.parse(readFileSync(join(import.meta.dirname, '../package.json'), 'utf8'))
  assert.ok(build.extraResources.some((r: { from?: string; to?: string }) => r.from === 'build/lproj' && r.to === '.'))
  assert.match(scripts.build, /scripts\/i18n\.ts lproj/)
  assert.ok(build.files.includes('src/shared/i18n/*.json'), 'the main process reads its catalog there')
  // Chromium's own folder for each language it has (all but Maltese); electron-builder removes the rest.
  const chromium = join(import.meta.dirname, '../node_modules/electron/dist/Electron.app/Contents/Resources')
  const has = LOCALES.map((l) => lprojOf(l.code)).filter((l) => existsSync(join(chromium, `${l}.lproj`)))
  assert.equal(has.length, LOCALES.length - 1)
  assert.deepEqual(build.electronLanguages, has)
  // Where Chromium has none (Maltese), its English stands in: its own words, such as a role VoiceOver reads, were empty.
  const lacks = LOCALES.map((l) => lprojOf(l.code)).filter((l) => !has.includes(l))
  assert.deepEqual(build.extraFiles.map((f: { from: string; to: string }) => [basename(f.from), basename(f.to)]), lacks.map((l) => ['en.lproj', `${l}.lproj`]))
  for (const f of build.extraFiles) assert.ok(existsSync(join(import.meta.dirname, '..', f.from, 'locale.pak')))
})
