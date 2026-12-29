// What search engines and AI assistants read beside the pages, written into the build after `vite build`:
// `sitemap.xml` names one `sitemap-<code>.xml` a language, each with every page of it that is not `noindex` and that
// page's other languages; `llms.txt` lists the English ones by family. Each page counts by its own title, description,
// and links, so a new page appears in both with no list to extend. `benchmark.md` is the benchmark's facts as Markdown.
// `blog/rss.xml` and `changelog/rss.xml` are feeds, one in each language that has posts or a changelog.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Locale } from '../src/shared/locales.ts';
import { familyOf, known, LANGS, linkTo, pagesOf, product, released, stringsOf } from './content.ts';
import { BASE, joined, localized, loose } from './src/lib/locale.ts';
import { compares, FAMILIES, plain } from './src/lib/schema.ts';

export const BUILD = join(import.meta.dirname, 'build', 'grip');
const SITE = 'https://bestboy.dev/grip';
const GITHUB_URL = 'https://github.com/bestboystudio/grip';
const RAW = 'https://raw.githubusercontent.com/bestboystudio/grip/main';

export type Page = Readonly<{
	file: string;
	title: string;
	description: string;
	canonical: string;
	noindex: boolean;
	/** The language on its root. */
	lang: string;
	/** Its address in each language it is in, by `hreflang`. */
	alternates: ReadonlyMap<string, string>;
	/** Read from the build each time: ten thousand pages do not fit in memory at once. */
	readonly html: string;
}>;

const ENTITIES: Readonly<Record<string, string>> = { amp: '&', quot: '"', lt: '<', gt: '>', apos: "'", nbsp: ' ' };
export const text = (html: string): string =>
	html
		.replace(/<[^>]+>/gu, '')
		.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/giu, (whole, dec?: string, hex?: string, name?: string) =>
			dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (ENTITIES[name ?? ''] ?? whole),
		)
		.replace(/\s+/gu, ' ')
		.trim();

// Every built page, home first, then by path.
export function pages(build = BUILD): Page[] {
	return readdirSync(build, { recursive: true, encoding: 'utf8' })
		.filter((file) => file.endsWith('.html'))
		.sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)))
		.map((file) => {
			const load = (): string => readFileSync(join(build, file), 'utf8');
			const html = load();
			const attribute = (pattern: RegExp): string => text(pattern.exec(html)?.[1] ?? '');
			return {
				file,
				title: attribute(/<title>([\s\S]*?)<\/title>/u),
				description: attribute(/<meta name="description" content="([^"]*)"/u),
				canonical: attribute(/<link rel="canonical" href="([^"]*)"/u),
				noindex: /<meta name="robots" content="[^"]*noindex/u.test(html),
				lang: attribute(/<html [^>]*\blang="([^"]*)"/u),
				alternates: new Map(
					[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gu)].map(
						([, code = '', href = '']): [string, string] => [code, href],
					),
				),
				get html() {
					return load();
				},
			};
		});
}

const xml = (value: string): string => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';
const SCHEMA = 'http://www.sitemaps.org/schemas/sitemap/0.9';

export const sitemapFile = (lang: string): string => `sitemap-${lang.toLowerCase()}.xml`;

export function sitemap(listed: readonly Page[]): string {
	const urls = listed.map(({ canonical, alternates }) => {
		const links = [...alternates].map(
			([code, href]) => `\t\t<xhtml:link rel="alternate" hreflang="${code}" href="${xml(href)}"/>\n`,
		);
		return `\t<url>\n\t\t<loc>${xml(canonical)}</loc>\n${links.join('')}\t</url>\n`;
	});
	return `${XML}<urlset xmlns="${SCHEMA}" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('')}</urlset>\n`;
}

export function sitemapIndex(langs: readonly string[]): string {
	const files = langs.map((lang) => `\t<sitemap><loc>${SITE}/${sitemapFile(lang)}</loc></sitemap>\n`);
	return `${XML}<sitemapindex xmlns="${SCHEMA}">\n${files.join('')}</sitemapindex>\n`;
}

type Item = Readonly<{ title: string; link: string; description: string; day: string }>;
const ORIGIN = SITE.slice(0, -BASE.length);
const nav = (lang: Locale, key: string): string => stringsOf(lang)?.[key] ?? stringsOf('en')?.[key] ?? '';

// Where a language's feed of a family is, whether or not the family has its own page there yet.
const feedPath = (lang: Locale, family: string): string => localized(lang, `/${family}/rss.xml`);

// A family's news, newest first. The feed describes itself as the family's own page does.
export function feed(lang: Locale, family: 'blog' | 'changelog', items: readonly Item[], listed: readonly Page[]): string {
	const link = `${ORIGIN}${linkTo(lang, known(family) ? family : 'home').href}`;
	const day = (value: string): string => new Date(`${value}T00:00:00Z`).toUTCString();
	const name = nav(lang, `nav.${family}`);
	const entries = items.map(
		(item) =>
			`\t\t<item>\n\t\t\t<title>${xml(item.title)}</title>\n\t\t\t<link>${xml(item.link)}</link>\n\t\t\t<guid>${xml(item.link)}</guid>\n` +
			`\t\t\t<pubDate>${day(item.day)}</pubDate>\n\t\t\t<description>${xml(item.description)}</description>\n\t\t</item>\n`,
	);
	return (
		`${XML}<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n\t<channel>\n\t\t<title>${xml(joined(lang, ['Grip', name], ': '))}</title>\n` +
		`\t\t<link>${link}</link>\n\t\t<description>${xml(listed.find(({ canonical }) => canonical === link)?.description ?? name)}</description>\n` +
		`\t\t<language>${lang}</language>\n\t\t<atom:link href="${ORIGIN}${feedPath(lang, family)}" rel="self" type="application/rss+xml"/>\n${entries.join('')}\t</channel>\n</rss>\n`
	);
}

const posts = (lang: Locale): Item[] =>
	[...pagesOf(lang)]
		.flatMap(([ref, { family, slug, page }]) =>
			family === 'blog' && slug !== 'index'
				? [{ title: page.title, link: `${ORIGIN}${linkTo(lang, ref).href}`, description: page.description, day: page.published ?? page.updated }]
				: [],
		)
		.sort((a, b) => b.day.localeCompare(a.day));

const releases = (lang: Locale): Item[] =>
	pagesOf(lang).has('changelog')
		? released(lang).map(({ version, title, notes, date, lang: own = lang }) => ({
				title: joined(own, [`Grip ${version}`, title], ': '),
				link: `${ORIGIN}${linkTo(lang, 'changelog').href}#v${version}`,
				description: joined(own, notes.map(plain)),
				day: date,
			}))
		: [];

// Every claim in the summary comes from README.md.
const SUMMARY =
	'Grip is a free, open source screen recorder, screenshot tool, and video editor for the Mac, behind one shortcut. ' +
	'It runs on macOS 15 or later on Apple silicon and is licensed under AGPL-3.0: no subscription, no account, no watermark, and free for commercial use. ' +
	'It turns a raw recording into a polished video with no editing: zooms that follow your clicks and typing, a smooth cursor, ' +
	'captions and a clean voice made on your Mac in 25 European languages, a transcript you edit like a doc, ' +
	'and an MP4, a GIF, or a share link at the end. Coding agents record demos with it through its MCP server. ' +
	`Download it at https://bestboy.dev/download/grip; the source is at ${GITHUB_URL}.`;

const DOCS = [
	`- [README](${RAW}/README.md): what Grip does, how to install and use it, and how it works`,
	`- [Grip guide](${RAW}/docs/guide.md): every feature, setting, and shortcut, in one file`,
	`- [Set up Grip and record a demo](${SITE}/agents.md): the steps a coding agent follows to install Grip and record a demo of its change`,
	`- [Screen recorders for the Mac, compared](${SITE}/benchmark.md): the benchmark's facts as Markdown tables, each with its source`,
];

export function llms(listed: readonly Page[]): string {
	const families = familyOf();
	const names = stringsOf('en');
	const sections = FAMILIES.map((family) => {
		const links = listed.filter(({ canonical }) => families.get(canonical.slice(SITE.length)) === family);
		return links.length
			? `## ${names?.[`nav.${family}`] ?? 'Home'}\n\n${links.map((page) => `- [${page.title}](${page.canonical}): ${page.description}`).join('\n')}\n`
			: '';
	});
	return `# Grip\n\n> ${SUMMARY}\n\n${[...sections, `## Docs\n\n${DOCS.join('\n')}\n`].filter(Boolean).join('\n')}`;
}

// Pipes would split a cell.
const cell = (value: string): string => loose(value).replaceAll('|', '\\|');

// The table of the benchmark page, a section a fact.
export function benchmark(): string {
	const page = pagesOf('en').get('benchmark')?.page;
	const { products = [], keys = [] } = (page && compares(page)[0]) ?? {};
	const recorders = products.map(product);
	const tables = keys.map((key) => {
		const rows = recorders.flatMap(({ name, facts: { [key]: fact } }) =>
			fact ? [`| ${cell(name)} | [${cell(fact.value)}](${fact.source}) | ${cell(fact.note ?? '')} | ${fact.checked} |`] : [],
		);
		return `## ${nav('en', `fact.${key}`)}\n\n| Recorder | Answer | Note | Read on |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n`;
	});
	return [
		'# Screen recorders for the Mac, side by side\n',
		`${products.length} screen recorders, compared on ${keys.length} facts: what each costs, where it runs, and what it asks of you.`,
		"Each fact is what the recorder's maker states on a public page, links to that page, and names the day it was read there.",
		'No fact comes from using the recorders.',
		'The price is what recording for work costs with no limits: a free plan that is only for personal use, or that caps the videos, is in its own table.',
		`The same comparison as a web page: ${SITE}/benchmark\n`,
		'## The recorders\n',
		`${recorders.map(({ name, url }) => `- [${name}](${url})`).join('\n')}\n`,
		...tables,
	].join('\n');
}

if (import.meta.main) {
	const listed = pages().filter((page) => !page.noindex);
	const of = (lang: string): Page[] => listed.filter((page) => page.lang === lang);
	const langs = LANGS.filter((lang) => of(lang).length);
	for (const lang of langs) writeFileSync(join(BUILD, sitemapFile(lang)), sitemap(of(lang)));
	for (const [lang, family, items] of [
		...langs.map((lang) => [lang, 'blog', posts(lang)] as const),
		...langs.map((lang) => [lang, 'changelog', releases(lang)] as const),
	]) {
		if (!items.length) continue;
		const file = join(BUILD, feedPath(lang, family).slice(BASE.length));
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, feed(lang, family, items, listed));
	}
	writeFileSync(join(BUILD, 'sitemap.xml'), sitemapIndex(langs));
	writeFileSync(join(BUILD, 'llms.txt'), llms(of('en')));
	writeFileSync(join(BUILD, 'benchmark.md'), benchmark());
	console.log(`Wrote the sitemaps of ${listed.length} pages in ${langs.length} languages, llms.txt, benchmark.md, and the feeds`);
}
