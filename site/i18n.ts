// The translators' tool. An entry is one page (`use/agents#show-your-agent`: its family, group, and slug), one product of
// the store of facts (`facts/loom`), one release (`releases/2026-12#0.60`), or one line of `ui.json` (`ui#bar.download`),
// and English is the source of each.
//
//   node site/i18n.ts status [code]             what each language misses, and what changed in English since
//   node site/i18n.ts check [code]              every rule of `src/lib/schema.ts` and `rules.ts`, and that each translation
//                                               has the structure, marks, numbers, and sources of its English
//   node site/i18n.ts stamp <code> <entry ...>  says that these entries match the English of now
//   node site/i18n.ts stamp <code> --all        says it of every entry of a language
//   node site/i18n.ts repeats <code>            each English text of 20 characters or more that stands in two entries or
//                                               more and has several translations, with the entries of each, and each
//                                               shorter heading that stands in four or more
//   node site/i18n.ts repeats <code> --fix      writes the translation that most places of such a text use into all of
//                                               them, the first one on a tie, and prints it; a text whose winner breaks
//                                               a rule of `check` in some place stays as it is
//
// A stamp is a hash of the English entry a translation was made from, in `src/content/<code>/_sources.json`, which only
// `stamp` writes. An entry whose English changed since is stale: translate it again, then stamp it.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { APP_ONLY, DEFAULT_LOCALE, type Locale } from '../src/shared/locales.ts';
import { CONTENT, fileOf, forget, groupsOf, known, LANGS, pagesOf, productsOf, releasesOf, stringsOf } from './content.ts';
import { suits } from './rules.ts';
import { compares, FAMILIES, loose, OWN_SHAPE, parse, refOf, refs, tokens, validate, validateProduct, validateRelease, type Family, type Mark, type Page } from './src/lib/schema.ts';

/** The languages that have the pages, or must have. */
export const TRANSLATED: readonly Locale[] = LANGS.filter((lang) => lang !== DEFAULT_LOCALE && !APP_ONLY.includes(lang));

type Entry = Readonly<{ id: string; file: string; at: string; value: unknown; family?: Family; group?: string; slug?: string }>;

const short = (file: string): string => relative(CONTENT, file);

export function entriesOf(lang: Locale): Map<string, Entry> {
	const ui = join(CONTENT, lang, 'ui.json');
	return new Map([
		...Object.entries(stringsOf(lang) ?? {}).map(([key, value]): [string, Entry] => [
			`ui#${key}`,
			{ id: `ui#${key}`, file: short(ui), at: key, value },
		]),
		...[...productsOf(lang)].map(([product, value]): [string, Entry] => {
			const id = `facts/${product}`;
			return [id, { id, file: `${lang}/${id}.json`, at: product, value }];
		}),
		...[...releasesOf(lang)].map(([version, { month, release }]): [string, Entry] => {
			const id = `releases/${month}#${version}`;
			return [id, { id, file: `${lang}/releases/${month}.json`, at: version, value: release, group: month }];
		}),
		...[...pagesOf(lang).values()].map(({ family, group, slug, page }): [string, Entry] => {
			const id = `${family}/${group}#${slug}`;
			return [id, { id, file: short(fileOf(lang, family, group)), at: slug, value: page, family, group, slug }];
		}),
	]);
}

export const hash = (value: unknown): string =>
	createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 12);

const stampFile = (lang: Locale): string => join(CONTENT, lang, '_sources.json');
const stampsOf = (lang: Locale): Record<string, string> =>
	existsSync(stampFile(lang)) ? (JSON.parse(readFileSync(stampFile(lang), 'utf8')) as Record<string, string>) : {};

export function status(lang: Locale): Readonly<{ missing: string[]; stale: string[] }> {
	const own = entriesOf(lang);
	const stamps = stampsOf(lang);
	const missing: string[] = [];
	const stale: string[] = [];
	for (const [id, { value }] of entriesOf(DEFAULT_LOCALE))
		if (!own.has(id)) missing.push(id);
		else if (stamps[id] !== hash(value)) stale.push(id);
	return { missing, stale };
}

// Runs `work` while no other run writes in the language: each waits its turn, a minute at most. The lock is the one SQLite
// takes on an empty file, which the system frees when the run ends, however it ends.
const WAITING = join(import.meta.dirname, 'node_modules', '.cache', 'i18n');
function alone<T>(lang: Locale, work: () => T): T {
	mkdirSync(WAITING, { recursive: true });
	const lock = new DatabaseSync(join(WAITING, `${lang}.lock`), { timeout: 60_000 });
	try {
		lock.exec('BEGIN EXCLUSIVE');
		return work();
	} finally {
		lock.close();
	}
}

// A rename puts the whole file there at once, so no other run reads half of it. Only for `alone`.
function save(lang: Locale, file: string, text: string): void {
	const next = join(WAITING, `${lang}.json`);
	writeFileSync(next, text);
	renameSync(next, file);
}

export const stamp = (lang: Locale, ids: readonly string[] | '--all'): number => alone(lang, () => stampNow(lang, ids));

// Reads the content once it is alone: an entry that another run stamped a moment ago is there by now, and keeps its stamp.
function stampNow(lang: Locale, ids: readonly string[] | '--all'): number {
	forget();
	const english = entriesOf(DEFAULT_LOCALE);
	const own = entriesOf(lang);
	const present = [...english.keys()].filter((id) => own.has(id));
	const named = ids === '--all' ? present : ids;
	if (!named.length) throw new Error(`Name the entries you translated, or say --all for each one of ${lang}`);
	for (const id of named) if (!present.includes(id)) throw new Error(`${lang} has no entry ${id}`);
	const old = stampsOf(lang);
	const fresh = new Set(named);
	const stamps = present.flatMap((id): [string, string][] => {
		const made = fresh.has(id) ? hash(english.get(id)?.value) : old[id];
		return made ? [[id, made]] : [];
	});
	save(lang, stampFile(lang), `${JSON.stringify(Object.fromEntries(stamps), null, '\t')}\n`);
	return fresh.size;
}

const digits = (text: string): string[] => text.match(/\d+/gu) ?? [];

// The runs of digits that a translation of `english` holds. 1,500 is a 1 and a 500 in most languages, whatever stands
// between them, and 1500 where the language groups the thousands of longer numbers only, which `Intl` knows.
const THOUSANDS = /(?<!\d)\d{1,3}(?:,\d{3})+(?!\d)/gu;
const wanted = (english: string, own: readonly string[], lang: Locale): string =>
	english.replace(THOUSANDS, (number) => {
		const whole = number.replaceAll(',', '');
		return own.includes(whole) && new Intl.NumberFormat(lang).format(Number(whole)) === whole ? whole : number;
	});

// Whether a fact has each number of its English and no other, but for two that a language may write where English has a
// word: a month as its number, 12 or 01, and the 1 of "a month" or "per user". That 1 stands alone: beside a digit, a
// currency, a percent sign, or a Latin letter it is a part of something else, as in 1.8 GB, 1 500, $1, and M1.
const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(2026, i)).toLocaleString('en', { month: 'long', timeZone: 'UTC' }));
const ONE = /(?<![\d\p{Sc}\p{Script=Latin}]|\d[-.,:'’~〜～])1(?!\d|[-.,:'’~〜～/\s]\d|\s?[\p{Sc}%])/gu;
const ones = (text: string): number => text.match(ONE)?.length ?? 0;
function counts(english: string, own: string): boolean {
	const extra = digits(own);
	for (const run of digits(english)) {
		const at = extra.indexOf(run);
		if (at < 0) return false;
		extra.splice(at, 1);
	}
	for (const name of english.match(new RegExp(`\\b(?:${MONTHS.join('|')})\\b`, 'gu')) ?? []) {
		const month = String(MONTHS.indexOf(name) + 1);
		const at = extra.findIndex((run) => run === month || run === month.padStart(2, '0'));
		if (at >= 0) extra.splice(at, 1);
	}
	return !extra.length || (extra.every((run) => run === '1') && extra.length <= ones(own) - ones(english));
}
const slots = (text: string): string[] => (text.match(/\{\w+\}/gu) ?? []).sort();

// Whether a text is a phrase of English, which no other language writes the same: three whole words or more in lower
// case. A name, a spec, an address, a key, and code are none, a commit's title is code, and two words can be the same in
// both languages, as "Punch-in zoom" is.
const LOWER = /^["“(]?\p{Ll}{2,}(?:['’-]\p{L}+)*[.,:;?!"”)]*$/u;
const COMMIT = /^[a-z]+\([\w-]+\): /u;
const prose = (marks: readonly Mark[]): string =>
	marks.map((mark) => ('marks' in mark ? prose(mark.marks) : mark.kind === 'text' ? mark.text : ' ')).join('');
const phrased = (text: string): boolean => !COMMIT.test(text) && prose(parse(text)).split(/\s+/u).filter((word) => LOWER.test(word)).length >= 3;

const kindOf = (value: unknown): string => (Array.isArray(value) ? 'a list' : value === null ? 'null' : typeof value);

// What sets a translation apart from its English, but for the words. The schema names the fields that hold none
// (`copied`). A fact (`exact`) adds no number of its own either, but for the two that `counts` names.
export function mirror(english: unknown, own: unknown, lang: Locale = DEFAULT_LOCALE, copied: ReadonlySet<string> = new Set(), exact = false, at = ''): string[] {
	const where = at || 'the entry';
	if (copied.has(at)) return english === own ? [] : [`${where}: is not as in English: ${JSON.stringify(english)}`];
	if (kindOf(english) !== kindOf(own)) return [`${where}: is ${kindOf(own)}, and in English ${kindOf(english)}`];
	if (typeof english === 'string' && typeof own === 'string') {
		if (lang !== DEFAULT_LOCALE && english === own && phrased(english)) return [`${where}: is still in English, so translate it`];
		const problems: string[] = [];
		const [wants, has] = [tokens(english), tokens(own)];
		if (wants.join() !== has.join())
			problems.push(`${where}: its keys, code, bold, and links are ${has.join(' ') || 'none'}, and in English ${wants.join(' ') || 'none'}`);
		const numbers = digits(own);
		const due = wanted(english, numbers, lang);
		const lost = digits(due).filter((run) => !numbers.includes(run));
		if (lost.length) problems.push(`${where}: leaves out the number ${lost.join(', ')}`);
		else if (exact && !counts(due, own))
			problems.push(`${where}: has the numbers ${numbers.join(', ')}, and in English ${digits(english).join(', ') || 'none'}`);
		if (slots(english).join() !== slots(own).join()) problems.push(`${where}: needs ${slots(english).join(', ') || 'no {name}'}`);
		return problems;
	}
	if (Array.isArray(english) && Array.isArray(own))
		return english.length === own.length
			? english.flatMap((entry, i) => mirror(entry, own[i], lang, copied, exact, `${at}[${i}]`))
			: [`${where}: has ${own.length} items, and in English ${english.length}`];
	if (typeof english === 'object' && english !== null) {
		const [wants, has] = [english as Record<string, unknown>, own as Record<string, unknown>];
		const under = (key: string): string => (at ? `${at}.${key}` : key);
		return [
			// A title grows in translation, so a page may need a shorter one for the search result where English does not.
			...Object.keys(has).flatMap((key) => (key in wants || under(key) === 'metaTitle' ? [] : [`${under(key)}: is not in English`])),
			...Object.entries(wants).flatMap(([key, value]) =>
				key in has ? mirror(value, has[key], lang, copied, exact, under(key)) : [`${under(key)}: is missing`],
			),
		];
	}
	return english === own ? [] : [`${where}: is ${own}, and in English ${english}`];
}

// What a `compare` block asks of the store that is not there. One product may lack a key, which shows a dash; a key that
// no product has is a row of dashes.
export function uncompared({ products, keys, start = [] }: ReturnType<typeof compares>[number]): string[] {
	const stated = productsOf(DEFAULT_LOCALE);
	return [
		...products.flatMap((id) => (stated.has(id) ? [] : [`compares ${id}, and en/facts/${id}.json does not exist`])),
		...keys.flatMap((key) => (products.some((id) => stated.get(id)?.facts[key]) ? [] : [`compares ${key}, and no fact of ${products.join(', ')} has that key`])),
		...start.flatMap((id) => (products.includes(id) ? [] : [`opens with ${id}, which is not in its table`])),
	];
}

// Each string a reader sees, with the field it is in. Code and addresses are copied as they are.
export function* texts(value: unknown, at = ''): Generator<[string, string]> {
	if (typeof value === 'string') yield [at, value];
	else if (typeof value === 'object' && value !== null)
		for (const [key, entry] of Object.entries(value))
			if (!(typeof entry === 'string' && ['code', 'source', 'url', 'link'].includes(key)))
				yield* texts(entry, Array.isArray(value) ? `${at}[${key}]` : at ? `${at}.${key}` : key);
}

// Polish writes a pronoun that addresses the reader with a capital letter. These forms are never anything else; "ci",
// "was", and "wy" can be, so a person checks those.
const ADDRESS =
	/(?<!\p{L})(?:ty|ciebie|cię|tobie|tobą|twój|two(?:ja|je|jego|jej|jemu|ją|im|ich|imi|i)|wasz(?:a|e|ego|ej|emu|ą|ym|ych|ymi)?|wasi|wam|wami)(?!\p{L})/gu;

export function worded(lang: Locale, value: unknown): string[] {
	return [...texts(value)].flatMap(([at, text]) => {
		const where = at ? `${at}: ` : '';
		return [
			...(/[\u2013\u2014]/u.test(text) ? [`${where}has a long dash; write a plain hyphen`] : []),
			...(loose(parse(text)) ? [`${where}has a mark that does not close, or *italic*, which the site does not draw: a reader sees it as it is`] : []),
			...(lang === 'pl' ? (text.match(ADDRESS) ?? []).map((word) => `${where}“${word}” addresses the reader, so it takes a capital letter`) : []),
		];
	});
}

// What the schema says of an entry, with the fields that hold no words in `copied`.
const ruled = ({ id, at, value, family, group, slug }: Entry, source: boolean, copied: string[] = []): string[] =>
	id.startsWith('facts/') ? validateProduct(value, source, copied)
	: id.startsWith('releases/') ? validateRelease(value, at, group ?? '', copied)
	: family && slug ? validate(value, family, source, slug, copied)
	: typeof value === 'string' && value.trim() ? []
	: ['needs text'];

// What a translation changed that is not words.
export function against(from: Entry, own: unknown, lang: Locale = DEFAULT_LOCALE): string[] {
	const copied: string[] = [];
	ruled(from, true, copied);
	return mirror(from.value, own, lang, new Set(copied), from.id.startsWith('facts/'));
}

export function check(lang: Locale): string[] {
	const english = entriesOf(DEFAULT_LOCALE);
	const source = lang === DEFAULT_LOCALE;
	const problems: string[] = [];
	const folder = join(CONTENT, lang);
	for (const item of existsSync(folder) ? readdirSync(folder, { withFileTypes: true }) : [])
		if (item.isDirectory() ? !['facts', 'releases'].includes(item.name) && !FAMILIES.some((family) => family === item.name) : !['ui.json', '_sources.json', '.DS_Store'].includes(item.name))
			problems.push(`${lang}/${item.name}: is no family of schema.ts, so no page reads it`);
	for (const entry of entriesOf(lang).values()) {
		const { id, file, at, value, family, group, slug } = entry;
		const say = (found: readonly string[]): void => void problems.push(...found.map((problem) => `${file}: ${at}: ${problem}`));
		say(worded(lang, value));
		const found = ruled(entry, source);
		say(found);
		if (family && slug) {
			if (!/^[a-z\d]+(?:-[a-z\d]+)*$/u.test(slug)) say(['is no slug: lower-case words with hyphens']);
			if (LANGS.some((code) => code.toLowerCase() === slug)) say(['is the code of a language, which the address keeps for it']);
			if (source && !OWN_SHAPE.includes(refOf(family, slug)) && !found.length) {
				say(refs(value as Page).flatMap((ref) => (known(ref) ? [] : [`links to ${ref}, and no page has that name`])));
				say(compares(value as Page).flatMap(uncompared));
				say(suits({ family, group: group ?? '', slug, page: value as Page }));
				if (slug !== 'index' && group && !groupsOf(family).includes(group))
					say([`is in a group with no heading: add "group.${family}.${group}" to en/ui.json, where the hub shows it`]);
			}
		}
		if (source) continue;
		const from = english.get(id);
		say(from ? against(from, value, lang) : [`is not in ${file.replace(lang, DEFAULT_LOCALE)}`]);
	}
	return problems;
}

// What several entries say in the same English words and a language says in more than one way, the most places first.
// Under 20 characters only a heading counts, and only in four entries or more: any other short text, such as a cell or a
// question that its answer picks up, may need other words in each place.
const HEADING = /(?:^|\.)title$/u;
type Place = Readonly<{ id: string; at: string }>;
type Repeat = Readonly<{ english: string; places: number; translations: ReadonlyMap<string, readonly Place[]> }>;
export function repeats(lang: Locale): Repeat[] {
	const own = entriesOf(lang);
	const places = [...entriesOf(DEFAULT_LOCALE)].flatMap(([id, { value }]) => {
		const translated = new Map(texts(own.get(id)?.value));
		return [...texts(value)].flatMap(([at, english]) => (english.length < 20 && !HEADING.test(at) ? [] : [{ id, at, english, own: translated.get(at) }]));
	});
	return [...Map.groupBy(places, ({ english }) => english)]
		.flatMap(([english, found]) => {
			const translations = Map.groupBy(found.flatMap(({ id, at, own }) => (own === undefined ? [] : [{ id, at, own }])), ({ own }) => own);
			return translations.size > 1 && new Set(found.map(({ id }) => id)).size >= (english.length < 20 ? 4 : 2) ? [{ english, places: found.length, translations }] : [];
		})
		.sort((a, b) => b.places - a.places);
}

// A JSON text with some of its strings changed and every other character as it was. `change` gets each string that is no
// key, with its path as `texts` names it.
function rewrite(json: string, change: (at: string, text: string) => string): string {
	const path: (string | number)[] = []; // the key or the index in each object and list that is open here
	return json.replace(/("(?:[^"\\]|\\.)*")(\s*:)?|[{}[\],]/gu, (token, string?: string, colon?: string) => {
		const last = path.length - 1;
		const inside = path[last];
		if (token === '{') path.push('');
		else if (token === '[') path.push(0);
		else if (token === '}' || token === ']') path.pop();
		else if (token === ',' && typeof inside === 'number') path[last] = inside + 1;
		else if (string && colon) path[last] = JSON.parse(string) as string;
		else if (string) {
			const at = path.reduce<string>((at, key) => (typeof key === 'number' ? `${at}[${key}]` : at ? `${at}.${key}` : key), '');
			const text = JSON.parse(string) as string;
			const next = change(at, text);
			return next === text ? token : JSON.stringify(next);
		}
		return token;
	});
}

// The one translation of each text of `repeats`: the one most places use, and of two as common the one that stands first.
// `wrong` is why it cannot stand in all of them. An entry must fit the schema with it, and `check` must have nothing
// against its field or what holds that. One that only stale entries use may say what the English said before.
export function winners(lang: Locale): (Repeat & Readonly<{ winner: string; wrong: readonly string[] }>)[] {
	const [english, own, stale] = [entriesOf(DEFAULT_LOCALE), entriesOf(lang), new Set(status(lang).stale)];
	const values = new Map([...own].map(([id, { value }]) => [id, JSON.stringify(value)]));
	return repeats(lang).map((repeat) => {
		const [[winner, users] = ['', []]] = [...repeat.translations].sort(([, a], [, b]) => b.length - a.length);
		const wrong = users.every(({ id }) => stale.has(id)) ? [`only stale entries have it, such as ${users[0]?.id}: translate them again first`] : [];
		const next = [...Map.groupBy([...repeat.translations.values()].flat(), ({ id }) => id)].map(([id, places]): [string, string] => {
			const fields = places.map(({ at }) => at);
			const json = rewrite(values.get(id) ?? '', (at, text) => (fields.includes(at) ? winner : text));
			const [entry, from, value] = [own.get(id), english.get(id), JSON.parse(json) as unknown];
			if (!entry || !from) return [id, json];
			const about = (problem: string): boolean => {
				const field = problem.split(': ')[0] ?? '';
				return field === 'the entry' || fields.some((at) => !at || at === field || at.startsWith(`${field}.`) || at.startsWith(`${field}[`));
			};
			const found = [...ruled({ ...entry, value }, false), ...[...worded(lang, value), ...against(from, value, lang)].filter(about)];
			wrong.push(...found.map((problem) => `${entry.file}: ${entry.at}: ${problem}`));
			return [id, json];
		});
		if (!wrong.length) for (const [id, json] of next) values.set(id, json);
		return { ...repeat, winner, wrong };
	});
}

export const unify = (lang: Locale): ReturnType<typeof winners> =>
	alone(lang, () => {
		forget();
		const own = entriesOf(lang);
		const found = winners(lang);
		const changes = found.flatMap(({ winner, wrong, translations }) =>
			wrong.length ? [] : [...translations].flatMap(([was, places]) => (was === winner ? [] : places.map(({ id, at }) => ({ entry: own.get(id), at, was, winner })))),
		);
		for (const [file, fields] of Map.groupBy(changes, ({ entry }) => join(CONTENT, entry?.file ?? ''))) {
			// A product is its whole file, and any other entry stands in its file under its name.
			const due = new Map(fields.map((field) => [[field.entry?.id.startsWith('facts/') ? '' : field.entry?.at, field.at].filter(Boolean).join('.'), field]));
			const text = rewrite(readFileSync(file, 'utf8'), (at, text) => {
				const field = due.get(at);
				if (field && field.was !== text) throw new Error(`${short(file)} changed while this ran: run it again`);
				return field?.winner ?? text;
			});
			save(lang, file, text);
		}
		forget();
		return found;
	});

function run([command, code, ...ids]: string[]): void {
	const lang = LANGS.find((lang) => lang === code);
	if (code && !lang) throw new Error(`${code} is no language of src/shared/locales.ts. They are ${LANGS.join(', ')}`);
	if (lang && APP_ONLY.includes(lang) && (command === 'status' || command === 'check')) {
		console.log(`${lang} has no pages yet: it is in APP_ONLY of src/shared/locales.ts`);
	} else if (command === 'status') {
		for (const each of lang ? [lang] : TRANSLATED) {
			const { missing, stale } = status(each);
			console.log(`${each.padEnd(7)} ${missing.length} missing, ${stale.length} stale`);
			if (lang) for (const line of [...missing.map((id) => `missing ${id}`), ...stale.map((id) => `stale   ${id}`)]) console.log(`  ${line}`);
		}
	} else if (command === 'check') {
		const langs = lang ? [lang] : [DEFAULT_LOCALE, ...TRANSLATED];
		const problems = langs.flatMap(check);
		for (const problem of problems) console.error(problem);
		console.log(problems.length ? `${problems.length} problems` : `No problems in ${lang ?? `${langs.length} languages`}`);
		if (problems.length) process.exitCode = 1;
	} else if (command === 'stamp' && lang && lang !== DEFAULT_LOCALE) {
		const count = stamp(lang, ids[0] === '--all' ? '--all' : ids);
		forget();
		console.log(`Stamped ${count} entries of ${lang}`);
	} else if (command === 'repeats' && lang && lang !== DEFAULT_LOCALE && ids.join() === '--fix') {
		const found = unify(lang);
		// As the files write them, so a line break shows and a winner is found in every file as it stands here.
		const written = (text: string): string => JSON.stringify(text).slice(1, -1);
		for (const { english, places, winner, wrong } of found)
			console.log(`${wrong.length ? 'not fixed, ' : ''}${places} places: ${written(english)} => ${written(winner)}${wrong.length ? ` (${wrong[0]}${wrong.length > 1 ? `, and ${wrong.length - 1} more` : ''})` : ''}`);
		const left = found.filter(({ wrong }) => wrong.length).length;
		console.log(`${found.length - left} English texts have one translation in ${lang} now, and ${left} are not fixed`);
	} else if (command === 'repeats' && lang && lang !== DEFAULT_LOCALE && !ids.length) {
		const found = repeats(lang);
		for (const { english, places, translations } of found) {
			console.log(`${places} places, ${translations.size} translations: ${english}`);
			for (const [text, entries] of translations) console.log(`  ${text}\n    ${[...new Set(entries.map(({ id }) => id))].join(', ')}`);
		}
		console.log(`${found.length} English texts have more than one translation in ${lang}`);
	} else {
		throw new Error('Usage: node site/i18n.ts status [code] | check [code] | stamp <code> <entry ...> | stamp <code> --all | repeats <code> [--fix]');
	}
}

if (import.meta.main) {
	try {
		run(process.argv.slice(2));
	} catch (error) {
		console.error(error instanceof Error ? error.message : error);
		process.exitCode = 1;
	}
}
