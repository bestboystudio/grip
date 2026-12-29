import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bytes, clock, date, ENGLISH, list, locale, match, number, parts, percent, plural, speak, t, type Catalog, type Language } from './i18n.ts'
import { LOCALES, type Locale } from './locales.ts'

const use = (l: Partial<Language>) => speak(() => ({ ...ENGLISH, ...l }))
const speaking = (locale: Locale, catalog: Catalog = {}, region = '') => use({ locale, catalog, region })

test('a string is its own key: translated when the catalog has it, English when not, never a throw', () => {
  speaking('pl', { 'Copy link': 'Kopiuj link', 'Edit::menu': 'Edycja', Edit: 'Edytuj', Empty: '' })
  assert.equal(t('Copy link'), 'Kopiuj link')
  assert.equal(t('Not translated yet'), 'Not translated yet')
  assert.equal(t('Empty'), 'Empty')
  // A context tells two meanings of one English string apart, and never shows.
  assert.deepEqual([t('Edit'), t('Edit', 'menu'), t('Edit', 'elsewhere')], ['Edytuj', 'Edycja', 'Edit'])
  // A catalog that holds the wrong kind of entry falls back too.
  speaking('pl', { 'Copy link': { other: 'x' }, '{n} file | {n} files': 'x' })
  assert.deepEqual([t('Copy link'), plural(2, '{n} file', '{n} files')], ['Copy link', '2 files'])
  speak(() => ENGLISH)
  assert.equal(locale(), 'en')
})

test('placeholders take any value as it is, and one with no value stays', () => {
  speaking('pl', { 'Saved “{file}” in {folder}.': 'Zapisano „{file}” w {folder}.' })
  const file = 'Demo #1 ✨ café {folder} $& $1.mp4' // a hostile name fills no placeholder of its own
  assert.equal(t('Saved “{file}” in {folder}.', { file, folder: 'Filmy' }), `Zapisano „${file}” w Filmy.`)
  assert.equal(t('Hi {name}', {} as { name: string }), 'Hi {name}')
  assert.equal(t('Hi {toString}', {} as { toString: never }), 'Hi {toString}')
  assert.equal(t('{n} left', { n: 12_345 }), `${new Intl.NumberFormat('pl').format(12_345)} left`)
  assert.equal(t('HTTP {status}', { status: '404' }), 'HTTP 404')
  speak(() => ENGLISH)
})

test('plural picks the form of the language that speaks', () => {
  const files = (n: number) => plural(n, '{n} file', '{n} files')
  const say = (locale: Locale, forms: Catalog[string], ns: number[]) => (speaking(locale, { '{n} file | {n} files': forms }), ns.map(files))
  assert.deepEqual([1, 0, 2].map(files), ['1 file', '0 files', '2 files'])
  assert.deepEqual(say('pl', { one: '{n} plik', few: '{n} pliki', many: '{n} plików', other: '{n} pliku' }, [1, 2, 5, 12, 22, 1.5]), ['1 plik', '2 pliki', '5 plików', '12 plików', '22 pliki', '1,5 pliku'])
  assert.deepEqual(say('uk', { one: '{n} файл', few: '{n} файли', many: '{n} файлів', other: '{n} файлу' }, [1, 3, 11, 21]), ['1 файл', '3 файли', '11 файлів', '21 файл'])
  assert.deepEqual(say('ja', { other: '{n}個のファイル' }, [1, 7]), ['1個のファイル', '7個のファイル'])
  // A form the catalog lacks falls back to its "other", then to the English for that count.
  assert.deepEqual(say('pl', { other: '{n} pliku' }, [1]), ['1 pliku'])
  assert.deepEqual(say('pl', {}, [1, 5]), ['1 file', '5 files'])
  assert.equal(plural(3, 'A file in {folder}', '{n} files in {folder}', { folder: 'Filmy' }), '3 files in Filmy')
  speak(() => ENGLISH)
})

test('dates and numbers follow the Mac’s region, and a language Intl has no data for still formats', () => {
  const at = new Date(2026, 9, 6, 15, 4)
  const time = () => date(at, { hour: 'numeric', minute: '2-digit' })
  assert.match(time(), /^3:04\sPM$/)
  speaking('en', {}, 'PL')
  assert.equal(time(), '15:04')
  speaking('pt-BR', {}, 'PL') // names its own region
  assert.equal(date(at, { month: 'long' }), 'outubro')
  speaking('de')
  assert.deepEqual([number(1234.5), percent(0.429), list(['A', 'B', 'C'])], ['1.234,5', '42\u00a0%', 'A, B und C'])
  assert.deepEqual([24, 62.9, 3723, -1].map(clock), ['00:24', '01:02', '1:02:03', '00:00'])
  for (const { code } of LOCALES) {
    speaking(code)
    for (const s of [time(), number(1234.5), percent(1), list(['A', 'B']), clock(24), bytes(5e6)]) assert.ok(s, code)
  }
  speak(() => ENGLISH)
  assert.deepEqual([0, 3000, 4.2e6, 512e6, 1.5e9].map(bytes), ['1 kB', '3 kB', '4.2 MB', '512 MB', '1.5 GB'])
})

test('GRIP_PSEUDO stretches every string and keeps what a translation must keep', () => {
  use({ pseudo: true })
  const s = t('Saved “{file}”. <tell>Tell us</tell>', { file: 'Demo.mp4' })
  assert.match(s, /“Demo\.mp4”\. <tell>[^<]+<\/tell>/)
  assert.ok(!s.includes('Saved') && !s.includes('Tell us'))
  assert.ok(t('Copy link').length >= 'Copy link'.length * 1.4)
  assert.match(plural(5, '{n} export', '{n} exports'), /^5 /)
  speak(() => ENGLISH)
})

test('a string’s tags split it for Rich', () => {
  assert.deepEqual(parts('Press <key>Z</key> or 1 < 2.'), [{ tag: undefined, text: 'Press ' }, { tag: 'key', text: 'Z' }, { tag: undefined, text: ' or 1 ' }, { tag: undefined, text: '<' }, { tag: undefined, text: ' 2.' }])
  assert.deepEqual(parts('Plain'), [{ tag: undefined, text: 'Plain' }])
})

test('the Mac’s languages, in order, pick the one Grip speaks', () => {
  const table: Array<[string[], Locale]> = [
    [['en-US'], 'en'], [['pl-PL'], 'pl'], [['de-AT'], 'de'], [['es-419'], 'es'],
    [['pt'], 'pt-PT'], [['pt-BR'], 'pt-BR'], [['pt-PT'], 'pt-PT'], [['pt-AO'], 'pt-PT'],
    [['no'], 'nb'], [['nn-NO'], 'nb'], [['nb-NO'], 'nb'],
    [['zh-Hans-CN'], 'zh-Hans'], [['zh-Hant-TW'], 'zh-Hant'], [['zh-HK'], 'zh-Hant'], [['zh-TW'], 'zh-Hant'], [['zh'], 'zh-Hans'], [['zh_CN'], 'zh-Hans'], [['zh-Hant-HK'], 'zh-Hant'], [['zh-Hans-TW'], 'zh-Hans'],
    [['ar-EG', 'fr-CA', 'en-CA'], 'fr'], [['th-TH'], 'en'], [['en-PL', 'pl-PL'], 'en'],
    [[], 'en'], [['', 'not a tag!', 'cs-CZ'], 'cs'],
  ]
  for (const [preferred, want] of table) assert.equal(match(preferred), want, preferred.join(', '))
  for (const { code } of LOCALES) assert.equal(match([code]), code)
})
