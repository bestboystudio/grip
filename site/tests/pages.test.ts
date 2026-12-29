// Every built page in every language: its language, its address in the others, its notice, and where its links go. Then
// the size of the build. `npm test` builds first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Locale } from '../../src/shared/locales.ts';
import { build, CONTENT, localesOf, LANGS, pagesOf, pathOf, releasesOf, spoken } from '../content.ts';
import { BUILD, pages, text } from '../seo.ts';
import { localized, loose, split } from '../src/lib/locale.ts';
import media from '../src/lib/media.json' with { type: 'json' };
import { compares, OWN_SHAPE, plain } from '../src/lib/schema.ts';

const HOST = 'https://bestboy.dev';
const built = pages();
const indexed = built.filter((page) => !page.noindex);
const byUrl = new Map(indexed.map((page) => [page.canonical, page]));
// A page's name by its path, where the two differ (`pathOf`).
const named = new Map([...pagesOf('en').keys()].map((ref) => [pathOf(ref), ref]));
const pathnameOf = (file: string): string => (file === 'index.html' ? '/grip' : `/grip/${file.replace(/\.html$/u, '')}`);

// These tests hold the build beside the content of now, so a page saved after the build fails some of them for nothing.
test('no content is newer than the build', () => {
	const built = statSync(join(BUILD, 'index.html')).mtimeMs;
	const late = readdirSync(CONTENT, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.json') && statSync(join(CONTENT, file)).mtimeMs > built);
	assert.deepEqual(late, [], 'These changed after the build, so what fails below may be old: run `npm test` again, which builds first');
});

test('every page of every language is built, and each language that has one has a 404', () => {
	const files = new Set(built.map((page) => pathnameOf(page.file)));
	for (const lang of LANGS)
		for (const ref of pagesOf(lang).keys()) assert.ok(files.has(localized(lang, pathOf(ref))), `${ref} in ${lang}`);
	for (const lang of spoken()) assert.ok(files.has(localized(lang, '/404')), `the 404 of ${lang}`);
	assert.equal(built.filter((page) => page.file.endsWith('404.html')).length, spoken().length);
});

test('every page names its own language, and has the notice in its footer when that is not English', () => {
	for (const { file, lang, html } of built) {
		assert.equal(lang, split(pathnameOf(file)).lang, file);
		if (/(?:^|\/)og\.html$/u.test(file)) continue; // the card of a share image, the hero alone
		const [above = '', foot = ''] = html.split('<footer');
		assert.ok(!above.includes('data-place="notice"'), `${file}: the notice is above the footer`);
		assert.equal(foot.includes('data-place="notice"'), lang !== 'en', `${file}: the notice`);
	}
});

test('every page names itself and each language it is in, and each of those names it back', () => {
	for (const { file, lang, canonical, alternates } of indexed) {
		const { path } = split(pathnameOf(file));
		assert.equal(canonical, `${HOST}${pathnameOf(file)}`, file);
		const wants = [...localesOf(named.get(path) ?? path.slice(1)).map((code) => [code, code] as const), ['x-default', 'en'] as const];
		assert.deepEqual(
			[...alternates],
			wants.map(([name, code]) => [name, `${HOST}${localized(code, path)}`]),
			file,
		);
		assert.equal(alternates.get(lang), canonical, file);
		for (const url of alternates.values()) assert.deepEqual(byUrl.get(url)?.alternates, alternates, `${file} and ${url}`);
	}
});

test('every link to the site opens a page or file of the build, and says so when it is in another language', () => {
	const exists = new Map<string, boolean>();
	const opens = (path: string): boolean => {
		const known = exists.get(path);
		if (known !== undefined) return known;
		const file = path === '/grip' ? 'index.html' : path.slice('/grip/'.length);
		const found = existsSync(join(BUILD, /\.\w+$/u.test(file) ? file : `${file}.html`));
		exists.set(path, found);
		return found;
	};
	for (const { file, lang, html } of built) {
		// The same link twice in this part is the same key twice in its list, which stops the page's scripts.
		const next = [.../<section id="related"[\s\S]*?<\/section>/u.exec(html)?.[0].matchAll(/<a\b[^>]*?\shref="([^"]*)"/gu) ?? []].map((match) => match[1]);
		assert.deepEqual(next, [...new Set(next)], `${file}: where to go next`);
		const ids = new Set([...html.matchAll(/\sid="([^"]+)"/gu)].map((match) => match[1]));
		for (const [tag, href = ''] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"[^>]*>/gu)) {
			assert.ok(href && !href.includes('undefined'), `${file}: ${tag}`);
			if (href.startsWith('#')) assert.ok(ids.has(href.slice(1)), `${file} has no ${href}`);
			const url = new URL(href, HOST);
			// The worker answers `_ld`, and the other paths of bestboy.dev are the platform's.
			if (url.origin !== HOST || !/^\/grip(?:\/|$)/u.test(url.pathname)) continue;
			assert.ok(opens(url.pathname), `${file} links to ${href}, which is not built`);
			const to = split(url.pathname).lang;
			if (to !== lang && !/\.\w+$/u.test(url.pathname)) assert.match(tag, new RegExp(`\\shreflang="${to}"`, 'u'), `${file}: ${tag}`);
		}
	}
});

test('a link to the docs opens the guide in the language of its page, at a heading the guide has', () => {
	const ROOT = join(import.meta.dirname, '../..');
	const letters = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
	let seen = 0;
	for (const { file, lang, html } of built) {
		const copy = `docs/i18n/${lang}/guide.md`;
		const guide = existsSync(join(ROOT, copy)) ? copy : 'docs/guide.md';
		const heads = [...readFileSync(join(ROOT, guide), 'utf8').matchAll(/^#+ (.+)$/gmu)].map(([, title = '']) => letters(title));
		const links = [...html.matchAll(/href="https:\/\/github\.com\/bestboystudio\/grip\/blob\/main\/(docs\/[^"#]*)(?:#([^"]*))?"/gu)];
		seen += links.length;
		for (const [, path, at] of links) {
			assert.equal(path, guide, file);
			if (at) assert.ok(heads.includes(letters(at)), `${file}: ${path} has no #${at}`);
		}
	}
	assert.ok(seen, 'the bar links the docs');
});

test('every page links the source of each fact it shows, and its structured questions are its own, word for word', () => {
	for (const lang of spoken())
		for (const ref of pagesOf(lang).keys()) {
			if (OWN_SHAPE.includes(ref)) continue;
			const { page, compared } = build(lang, ref);
			const html = built.find(({ canonical }) => canonical === `${HOST}${localized(lang, pathOf(ref))}`)?.html ?? '';
			const tables = [...compares(page), ...(page.others ? [{ products: Object.keys(compared?.products ?? {}), keys: page.others }] : [])];
			const cells = tables.flatMap(({ products, keys }) => products.map((id) => keys.map((key) => compared?.products[id]?.facts[key])));
			for (const [, source = ''] of JSON.stringify([page, cells]).matchAll(/"source":"([^"]+)"/gu))
				assert.ok(html.includes(`href="${source}"`), `${lang}: ${ref} does not link ${source}`);
			const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/su.exec(html)?.[1] ?? '{}');
			const faq = data['@graph']?.find((item: { '@type': string }) => item['@type'] === 'FAQPage');
			assert.deepEqual(
				faq?.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => [q.name, q.acceptedAnswer.text]),
				page.faq?.map(({ question, answer }) => [question, plain(answer)].map(loose)),
				`${lang}: ${ref}`,
			);
		}
});

// `tie` and `phrased` (`locale.ts`) put marks that no reader sees between the words of a page. In an address, a language's
// code, or a command, one breaks it as unseen.
test('the marks that hold the lines of a page together stand in its words alone: in no address, name, code, or head, and in no file beside the pages', () => {
	const MARK = /[\u00a0\u2011\u200b\u2060]/u;
	const sources = new Map(spoken().map((lang) => [lang, JSON.stringify([...pagesOf(lang).values(), ...releasesOf(lang).values()])]));
	for (const { file, lang, html } of built) {
		assert.doesNotMatch(html.slice(0, html.indexOf('</head>')), MARK, `${file}: its head`);
		// A person reads or hears these four attributes, and no other.
		for (const [attribute, name = ''] of html.matchAll(/\s([\w:-]+)="[^"\u00a0\u2011\u200b\u2060]*[\u00a0\u2011\u200b\u2060][^"]*"/gu))
			assert.match(name, /^(?:alt|title|aria-label|aria-valuetext)$/u, `${file}: ${attribute}`);
		// A no-break space that a translator wrote, as inside « », is part of the code.
		for (const [, , code = ''] of html.matchAll(/<(code|pre|kbd|script|style)\b[^>]*>([\s\S]*?)<\/\1>/gu))
			for (const [words] of MARK.test(code) ? code.matchAll(/[^\s<>]*[\u00a0\u2011\u200b\u2060][^\s<>]*/gu) : [])
				assert.ok(sources.get(lang as Locale)?.includes(words), `${file}: “${words}” in its code`);
	}
	for (const file of readdirSync(BUILD, { recursive: true, encoding: 'utf8' }).filter((file) => /\.(?:xml|txt|md)$/u.test(file)))
		// A feed is words to read, so it keeps the no-break spaces of its translator.
		assert.doesNotMatch(readFileSync(join(BUILD, file), 'utf8'), file.endsWith('rss.xml') ? /[\u2011\u200b\u2060]/u : MARK, file);
});

// The width and height in the header of an AVIF file, or of a WebP one in any of its three kinds.
function sizeOf(file: string): readonly [number, number] {
	const data = readFileSync(file);
	const ispe = file.endsWith('.avif') ? data.indexOf('ispe') : -1;
	if (ispe > 0) return [data.readUInt32BE(ispe + 8), data.readUInt32BE(ispe + 12)];
	const kind = data.toString('latin1', 12, 16);
	if (kind === 'VP8X') return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
	if (kind === 'VP8 ') return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff];
	assert.equal(kind, 'VP8L', file);
	const bits = data.readUInt32LE(21);
	return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
}

test('a long path in code breaks before a slash and not inside a word, and copies whole', () => {
	const path = '/Applications/Grip.app/Contents/Resources/grip-mcp';
	const codes = [...readFileSync(join(BUILD, 'agents/gemini-cli.html'), 'utf8').matchAll(/<code\b[^>]*>([\s\S]*?)<\/code>/gu)].map(([, code = '']) => code);
	assert.ok(codes.some((code) => text(code) === path && code.match(/<wbr/gu)?.length === 4), codes.join('\n'));
});

test('no page jumps as its pictures load: each has its size, and a gallery loads one only as it comes near', () => {
	for (const { file, html } of built) {
		for (const [tag] of html.matchAll(/<(?:img|video)\b[^>]*>/gu)) assert.match(tag, /\swidth="\d+"[^>]*\sheight="\d+"/u, `${file}: ${tag}`);
		for (const [gallery] of html.matchAll(/<div class="gallery[\s\S]*?<\/section>/gu))
			for (const [tag] of gallery.matchAll(/<img\b[^>]*>/gu)) assert.match(tag, /\sloading="lazy"/u, `${file}: ${tag}`);
	}
	for (const [name, { width, height, ...shown }] of Object.entries(media)) {
		const file = 'image' in shown ? undefined : 'file' in shown ? shown.file : shown.clip;
		const [w, h] = sizeOf(file ? join(BUILD, 'media', file.endsWith('.avif') ? file : `${file}.webp`) : join(import.meta.dirname, '../../.github/readme', `${'image' in shown ? shown.image : ''}.webp`));
		assert.ok(Math.abs(w / h / (width / height) - 1) < 0.005, `media.json has ${name} at ${width} by ${height}, and its file is ${w} by ${h}`);
	}
});

test('the build fits a free Cloudflare plan: one file a page, and room under its 20,000 files', () => {
	const files = readdirSync(join(BUILD, '..'), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
	assert.ok(files.length <= 19_000, `${files.length} files`);
	assert.deepEqual(files.filter(({ name }) => name.endsWith('__data.json')), [], 'a page has a data file of its own');
});
