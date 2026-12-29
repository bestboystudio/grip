// The site's content, read from `src/content` for the build, the tests, and the tools: which page exists in which
// language, what each page links to, and the Vite plugin that hands a page its own group with those links in it.
//
// A page exists in a language when its content does. No list says so by hand, and nothing fails when a translation is
// missing: the page is not built, and the links to it go to the English one.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import type { Plugin } from 'vite';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '../src/shared/locales.ts';
import { GROUPS, toneOf, type Group } from './src/lib/benchmark.ts';
import { GITHUB_URL, SITE_URL } from './src/lib/links.ts';
import { BASE, localized, phrased, tie } from './src/lib/locale.ts';
import {
	compares,
	costs,
	FAMILIES,
	hubOf,
	OWN_SHAPE,
	refOf,
	refs,
	type Built,
	type Compared,
	type Family,
	type FactKey,
	type Link,
	type List,
	type Page,
	type Product,
	type Release,
	type Strings,
	type Ui,
} from './src/lib/schema.ts';

export const CONTENT = join(import.meta.dirname, 'src', 'content');
export const LANGS: readonly Locale[] = LOCALES.map(({ code }) => code);

export type Entry = Readonly<{ family: Family; group: string; slug: string; page: Page }>;
type Content = Readonly<{
	pages: ReadonlyMap<string, Entry>;
	strings: Strings | undefined;
	products: ReadonlyMap<string, Product>;
	releases: ReadonlyMap<string, Dated>;
}>;
/** A release and the file it is in. */
type Dated = Readonly<{ month: string; release: Release }>;

export const fileOf = (lang: Locale, family: string, group: string): string => join(CONTENT, lang, family, `${group}.json`);
const names = (folder: string): string[] => {
	try {
		return readdirSync(folder).sort();
	} catch {
		return [];
	}
};
function json(file: string): unknown {
	try {
		return JSON.parse(readFileSync(file, 'utf8'));
	} catch (error) {
		throw new Error(`${file}: ${error instanceof Error ? error.message : error}`, { cause: error });
	}
}

function readAll(lang: Locale): Content {
	const strings = names(join(CONTENT, lang)).includes('ui.json') ? (json(join(CONTENT, lang, 'ui.json')) as Strings) : undefined;
	const pages = new Map<string, Entry>();
	for (const family of FAMILIES)
		for (const file of names(join(CONTENT, lang, family))) {
			const group = file.replace(/\.json$/u, '');
			if (group === file) continue;
			for (const [slug, page] of Object.entries(json(fileOf(lang, family, group)) as Record<string, Page>)) {
				const ref = refOf(family, slug);
				const twin = pages.get(ref);
				if (twin) throw new Error(`${fileOf(lang, family, group)}: ${slug} is in ${twin.group}.json too`);
				pages.set(ref, { family, group, slug, page });
			}
		}
	const stated = names(join(CONTENT, lang, 'facts')).filter((file) => file.endsWith('.json'));
	const products = new Map(stated.map((file) => [file.slice(0, -5), json(join(CONTENT, lang, 'facts', file)) as Product]));
	const months = names(join(CONTENT, lang, 'releases')).filter((file) => file.endsWith('.json'));
	const releases = new Map(months.flatMap((file) =>
		Object.entries(json(join(CONTENT, lang, 'releases', file)) as Record<string, Release>).map(([version, release]): [string, Dated] => [version, { month: file.slice(0, -5), release }]),
	));
	return { pages, strings, products, releases };
}

// A language is read on the first question about it, so a file that someone saves in another one stops nobody here.
// ponytail: reads every file of a language again after each edit in dev. When that is felt, read only the one that changed.
const read = new Map<Locale, Content>();
function content(lang: Locale): Content {
	const found = read.get(lang) ?? readAll(lang);
	read.set(lang, found);
	return found;
}
export const forget = (): void => read.clear();

export const pagesOf = (lang: Locale): ReadonlyMap<string, Entry> => content(lang).pages;
export const stringsOf = (lang: Locale): Strings | undefined => content(lang).strings;
export const productsOf = (lang: Locale): ReadonlyMap<string, Product> => content(lang).products;
export const releasesOf = (lang: Locale): ReadonlyMap<string, Dated> => content(lang).releases;

export const localesOf = (ref: string): Locale[] => LANGS.filter((lang) => pagesOf(lang).has(ref));
// A page's path is its name, but for the European family, whose address says what it is an answer to.
export const pathOf = (ref: string): string =>
	ref === 'home' ? '' : `/${ref.replace(/^european(?=\/|$)/u, 'european-alternative-to')}`;
export const known = (ref: string): boolean => pagesOf(DEFAULT_LOCALE).has(ref);

// The family of each English page, by its path within the site, for what lists the pages by family (`seo.ts`).
export const familyOf = (): Map<string, Family> =>
	new Map([...pagesOf(DEFAULT_LOCALE)].map(([ref, { family }]) => [pathOf(ref), family]));

// The languages that have a page at all, so also a 404 of their own.
export const spoken = (): Locale[] => LANGS.filter((lang) => pagesOf(lang).size > 0);

// The address of each page, each language's 404, and the card of each home page's share image (`og.ts`), for the prerender.
export const entries = (): `/${string}`[] =>
	spoken().flatMap((lang) =>
		['/404', ...(pagesOf(lang).has('home') ? ['/og'] : []), ...[...pagesOf(lang).keys()].map(pathOf)].map((path): `/${string}` => `/${localized(lang, path).slice(BASE.length + 1)}`),
	);

// A page in a language, or the English one while it has no translation.
export function linkTo(lang: Locale, ref: string, from?: string): Link {
	const own = pagesOf(lang).get(ref);
	const english = pagesOf(DEFAULT_LOCALE).get(ref);
	const title = own?.page.title ?? english?.page.title;
	if (title === undefined) throw new Error(`No page is named ${ref}${from ? `, and ${from} links to it` : ''}`);
	return own || lang === DEFAULT_LOCALE
		? { title, href: localized(lang, pathOf(ref)) }
		: { title, href: localized(DEFAULT_LOCALE, pathOf(ref)), hreflang: DEFAULT_LOCALE };
}

const wording = (lang: Locale): Strings => ({ ...stringsOf(DEFAULT_LOCALE), ...stringsOf(lang) });

// The groups of a family that have a heading, in the order a hub shows them: the order of the headings in the English
// `ui.json`, as `group.<family>.<group>`.
export const groupsOf = (family: Family): string[] => {
	const prefix = `group.${family}.`;
	return Object.keys(stringsOf(DEFAULT_LOCALE) ?? {}).flatMap((key) => (key.startsWith(prefix) ? [key.slice(prefix.length)] : []));
};

// The pages of a family, in the order of the English files: under a heading for each content file on a hub, or with
// `audience`, only that audience's, in one list.
function listed(lang: Locale, family: Family, audience?: string): List[] {
	const words = wording(lang);
	const pages = [...pagesOf(DEFAULT_LOCALE).keys()].flatMap((ref) => {
		const entry = pagesOf(lang).get(ref);
		return entry?.family === family && entry.slug !== 'index' ? [[ref, entry] as const] : [];
	});
	const draw = (found: typeof pages) => found.map(([ref, { page }]) => ({ ...linkTo(lang, ref), description: page.description }));
	const groups = audience
		? [{ id: audience, pages: draw(pages.filter(([, { page }]) => page.audiences?.includes(audience))) }]
		: groupsOf(family).map((id) => ({
				id,
				title: words[`group.${family}.${id}`] ?? id,
				pages: draw(pages.filter(([, { group }]) => group === id)),
			}));
	const filled = groups.filter(({ pages }) => pages.length);
	return filled.length ? [{ family, groups: filled }] : [];
}

const GUIDE = `${GITHUB_URL}/blob/main/docs/guide.md`;
// The guide in a language. The stamp under each heading of a copy names the English section it was made from, and the
// anchor is the one GitHub makes of the heading.
function guideOf(lang: Locale): Ui['guide'] {
	const path = `docs/i18n/${lang}/guide.md`;
	const file = join(import.meta.dirname, '..', path);
	if (!existsSync(file)) return { href: GUIDE, anchors: {} };
	const heads = readFileSync(file, 'utf8').matchAll(/^#+ (.+)\n<!-- en (\S+) /gmu);
	const anchor = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-');
	return { href: `${GITHUB_URL}/blob/main/${path}`, anchors: Object.fromEntries([...heads].map(([, title = '', id = '']) => [id, anchor(title)])) };
}

// A page's link to the English guide, which its translation keeps, opens the copy in the page's language.
const guided = (lang: Locale, text: string): string =>
	text.replaceAll(new RegExp(`${GUIDE}(?:#([\\w-]+))?`, 'gu'), (_, section?: string) => {
		const { href, anchors } = guideOf(lang);
		return section ? `${href}#${anchors[section] ?? section}` : href;
	});

// Every string a page shows, tied (`tie` in `locale.ts`), but code and a prompt, which a reader copies, what a picture or a
// clip shows, which no line of the page wraps, and the codes of its languages, such as pt-BR. What stands in a heading or as
// a fact in a table is `phrased` too, also each line of a title that has two.
const UNTIED = ['code', 'prompt', 'alt', 'stills', 'clip', 'before', 'after', 'locales'];
const PHRASED = /(?:^|\.)(?:title|quiet|question)$|^(?:close|value)$/u;
const tied = <T>(lang: Locale, value: T, key = ''): T =>
	(typeof value === 'string'
		? UNTIED.includes(key) ? value : (PHRASED.test(key) ? phrased(lang, tie(lang, value)) : tie(lang, guided(lang, value)))
		: Array.isArray(value)
			? value.map((entry) => tied(lang, entry, key))
			: typeof value === 'object' && value !== null
				? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, tied(lang, entry, key)]))
				: value) as T;

// A product of the store, in English.
export function product(id: string): Product {
	const found = productsOf(DEFAULT_LOCALE).get(id);
	if (!found) throw new Error(`No product is named ${id} in src/content/en/facts`);
	return found;
}

// The products of the benchmark, in the order of its table.
export const benchmarked = (): readonly string[] => {
	const page = pagesOf(DEFAULT_LOCALE).get('benchmark')?.page;
	return (page && compares(page)[0]?.products) ?? [];
};

// Grip, then every other product by name that states one of these facts: the table of a feature page (`others`).
const stating = (keys: readonly FactKey[]): string[] => [
	'grip',
	...[...productsOf(DEFAULT_LOCALE)]
		.filter(([id, { facts }]) => id !== 'grip' && keys.some((key) => facts[key]))
		.sort(([, a], [, b]) => a.name.localeCompare(b.name, 'en'))
		.map(([id]) => id),
];

// The cells of a page's `compare` blocks and of its `others`, and the prices of its `cost` blocks. A fact with no translation yet reads in
// English.
function compared(lang: Locale, page: Page): Built['compared'] {
	const others = page.others ? [{ products: stating(page.others), keys: page.others }] : [];
	const [tables, costed]: [ReturnType<typeof compares>, string[]] = [[...compares(page), ...others], costs(page)];
	const ids = [...new Set([...tables.flatMap(({ products }) => products), ...costed])];
	if (!ids.length) return;
	const keys = [...new Set<FactKey>([...tables.flatMap(({ keys }) => keys), ...(costed.length ? ['price' as const] : [])])];
	const products = ids.map((id): [string, Compared] => {
		const english = product(id);
		const own = productsOf(lang).get(id);
		const facts = { ...english.facts, ...own?.facts };
		const { name, url, plans } = { ...english, ...own };
		// Grip's own address is its home page in this language.
		const { href, hreflang } = url === SITE_URL ? linkTo(lang, 'home') : { href: url };
		const cells = keys.flatMap((key) => {
			const tone = toneOf(key, english.facts[key]?.value ?? '');
			return facts[key] ? [[key, { ...facts[key], ...(tone ? { tone } : {}) }]] : [];
		});
		return [id, { name, ...(href ? { url: href } : {}), ...(hreflang ? { hreflang } : {}), facts: Object.fromEntries(cells), ...(plans && costed.includes(id) ? { plans } : {}) }];
	});
	const words = wording(lang);
	const long = tables.find(({ start }) => start)?.products;
	const inside = (group: Group): string[] => long?.filter((id) => GROUPS[group](product(id))) ?? [];
	return {
		products: Object.fromEntries(products),
		labels: Object.fromEntries(keys.map((key) => [key, phrased(lang, words[`fact.${key}`] ?? key)])),
		...(long
			? { groups: Object.fromEntries((Object.keys(GROUPS) as Group[]).map((group) => [group, inside(group)])) as Record<Group, string[]> }
			: {}),
	};
}

// Every release, newest first. One with no translation yet reads in English.
export function released(lang: Locale): NonNullable<Built['releases']> {
	const written = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' });
	return [...releasesOf(DEFAULT_LOCALE)]
		.map(([version, { release }]) => {
			const own = releasesOf(lang).get(version)?.release;
			const day = written.format(new Date(`${release.date}T00:00:00Z`));
			return { version, day, ...(own ?? release), ...(own ? {} : { lang: DEFAULT_LOCALE }) };
		})
		.sort((a, b) => b.version.localeCompare(a.version, 'en', { numeric: true }));
}

export function build(lang: Locale, ref: string): Built {
	const entry = pagesOf(lang).get(ref);
	if (!entry) throw new Error(`No page is named ${ref} in ${lang}`);
	const { family, slug, page } = entry;
	const hub = hubOf(family);
	const lists =
		family === 'for'
			? listed(lang, 'use', slug)
			: slug !== 'index' || family === 'home'
				? []
				: [...listed(lang, family), ...(family === 'use' ? listed(lang, 'for') : [])];
	const cells = compared(lang, page);
	const days = JSON.stringify([page, cells]).match(/"\d{4}-\d{2}-\d{2}"/gu) ?? [];
	const written = new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' });
	return tied(lang, {
		page,
		family,
		locales: localesOf(ref),
		links: Object.fromEntries(OWN_SHAPE.includes(ref) ? [] : refs(page).map((to) => [to, linkTo(lang, to, ref)])),
		crumbs: [
			{ ...linkTo(lang, 'home'), title: 'Grip' },
			...(known(hub) && hub !== ref && family !== 'home'
				? [{ ...linkTo(lang, hub), title: wording(lang)[`nav.${hub}`] ?? hub }]
				: []),
			{ ...linkTo(lang, ref), ...(slug === 'index' ? { title: wording(lang)[`nav.${family}`] ?? page.title } : {}) },
		],
		lists,
		// A day never breaks over two lines.
		dates: Object.fromEntries(
			days.map((quoted) => quoted.slice(1, -1)).map((day) => [day, written.format(new Date(`${day}T00:00:00Z`)).replaceAll(' ', '\u00a0')]),
		),
		...(cells ? { compared: cells } : {}),
		...(ref === 'changelog' ? { releases: released(lang) } : {}),
	});
}

// The site around a page in a language. A language with no page yet has no site of its own: its addresses serve the
// English 404.
export function chrome(asked: Locale): Ui {
	const lang = pagesOf(asked).size ? asked : DEFAULT_LOCALE;
	const hubs = FAMILIES.filter(known).map((family) => {
		const { href, hreflang } = linkTo(lang, family);
		return [family, { href, ...(hreflang ? { hreflang } : {}) }];
	});
	// A page that shows a fact's label or a group's heading has it from `build`.
	const strings = Object.fromEntries(Object.entries(wording(lang)).filter(([key]) => !/^(?:fact|group)\./u.test(key)));
	return { lang, strings: tied(lang, strings), hubs: Object.fromEntries(hubs), homes: localesOf('home'), guide: guideOf(lang) };
}

// Serves `src/content` to the pages: each group with what `build` adds to its pages, each `ui.json` with what `chrome`
// adds, `content:<family>`, the group each slug of a family is in, and `content:hints`, how each language says that a
// page is in it too.
export function plugin(): Plugin {
	const file = /\/src\/content\/([\w-]+)\/(?:([a-z]+)\/([\w-]+)|ui)\.json$/u;
	return {
		name: 'grip-content',
		enforce: 'pre',
		resolveId: (id) => (id.startsWith('content:') ? `\0${id}` : undefined),
		load(id) {
			if (id === '\0content:hints')
				return `export default ${JSON.stringify(
					Object.fromEntries(
						spoken().flatMap((lang) => {
							// Never in English for want of a translation: that line is for a reader of this language.
							const { 'hint.text': text, 'hint.close': close } = stringsOf(lang) ?? {};
							return text && close ? [[lang, { text: tie(lang, text), close }]] : [];
						}),
					),
				)}`;
			if (id.startsWith('\0content:')) {
				const family = id.slice('\0content:'.length);
				const groups = [...pagesOf(DEFAULT_LOCALE).values()].filter((entry) => entry.family === family);
				return `export default ${JSON.stringify(Object.fromEntries(groups.map(({ slug, group }) => [slug, group])))}`;
			}
			const [, code, family, group] = file.exec(id.split(sep).join('/')) ?? [];
			const lang = LANGS.find((lang) => lang === code);
			if (!lang) return;
			if (!family) return JSON.stringify(chrome(lang));
			const pages = [...pagesOf(lang)].filter(([, entry]) => entry.family === family && entry.group === group);
			return JSON.stringify(Object.fromEntries(pages.map(([ref, { slug }]) => [slug, build(lang, ref)])));
		},
		// One file changes what other pages link to and list, so every page is read again.
		hotUpdate({ file: changed }) {
			if (!changed.startsWith(CONTENT)) return;
			forget();
			this.environment.moduleGraph.invalidateAll();
			this.environment.hot.send({ type: 'full-reload' });
			return [];
		},
	};
}
