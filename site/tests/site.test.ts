// The built page and the worker in front of it: `npm test` builds first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { cardOf, cards, imageOf, RENDER, stale } from '../og.ts';
import { benchmarked, localesOf, pagesOf, product, released, spoken, stringsOf } from '../content.ts';
import { pages, sitemapFile, text } from '../seo.ts';
import english from '../src/content/en/home/index.json' with { type: 'json' };
import editor from '../src/lib/editor.json' with { type: 'json' };
import { HEADLINES, NAMES } from '../src/lib/headline.ts';
import { cookie, joined, localized, loose, PICK } from '../src/lib/locale.ts';
import { LOGDASH_SITE } from '../src/lib/logdash.ts';
import { compares, type Page } from '../src/lib/schema.ts';
import { track } from '../src/lib/track.ts';
import worker, { type Env } from '../worker/index.ts';

const SITE = 'https://bestboy.dev/grip';
const build = join(import.meta.dirname, '..', 'build', 'grip');
const page = readFileSync(join(build, 'index.html'), 'utf8');
const changelog = readFileSync(join(build, 'changelog.html'), 'utf8');
const agents = readFileSync(join(build, 'agents.html'), 'utf8');
const benchmark = readFileSync(join(build, 'benchmark.html'), 'utf8');
// The Open Graph image, named by its language and a hash of its content.
const SHARED = /<meta property="og:image" content="https:\/\/bestboy\.dev\/grip\/(_app\/immutable\/assets\/[\w-]+\.[\w-]+\.jpg)"/u;

// Every built page, read as search engines read it. Pages added later are checked with no list to extend.
const built = pages();
const indexed = built.filter((page) => !page.noindex);
const read = (file: string): string => readFileSync(join(build, file), 'utf8');
// The URL a built file is served at: index.html at the site's root, every other page without its extension.
const served = (file: string): string => (file === 'index.html' ? SITE : `${SITE}/${file.replace(/\.html$/u, '')}`);

test('every page has one H1, and every indexed page a short title and description, unique in its language, and its own canonical URL', () => {
	assert.ok(indexed.some((page) => page.file === 'index.html'), 'the home page is not indexed');
	for (const { file, html } of built) assert.equal(html.match(/<h1\b/gu)?.length, 1, `${file} has no single H1`);
	for (const { file, title, description, canonical, html } of indexed) {
		assert.ok(title && title.length <= 60, `${file}: its title is ${title.length} characters, “${title}”`);
		assert.ok(description && description.length <= 160, `${file}: its description is ${description.length} characters`);
		assert.equal(html.match(/<link rel="canonical"/gu)?.length, 1, `${file} has no single canonical link`);
		assert.equal(canonical, served(file), file);
	}
	for (const lang of spoken())
		for (const key of ['title', 'description'] as const) {
			const values = indexed.filter((page) => page.lang === lang).map((page) => page[key]);
			assert.equal(new Set(values).size, values.length, `two pages in ${lang} share a ${key}`);
		}
});

test('each language has a sitemap of its indexed pages, each once with its other languages, and the index names them all', () => {
	const locs = (xml: string): (string | undefined)[] => [...xml.matchAll(/<loc>([^<]+)<\/loc>/gu)].map((match) => match[1]);
	assert.deepEqual(locs(read('sitemap.xml')), spoken().map((lang) => `${SITE}/${sitemapFile(lang)}`));
	for (const lang of spoken()) {
		const xml = read(sitemapFile(lang));
		const listed = indexed.filter((page) => page.lang === lang);
		assert.deepEqual(locs(xml), listed.map((page) => page.canonical));
		const links = xml.split('</url>').map((url) => [...url.matchAll(/hreflang="([^"]+)" href="([^"]+)"/gu)].map(([, code, href]) => [code, href]));
		for (const [i, { file, alternates }] of listed.entries()) assert.deepEqual(links[i], [...alternates], file);
	}
});

test('llms.txt sums Grip up and links every indexed English page, each link to the site a file it ships', () => {
	const llms = read('llms.txt');
	assert.match(llms, /^# Grip\n\n> .+\n\n## /u);
	for (const page of indexed.filter((page) => page.lang === 'en'))
		assert.ok(llms.includes(`](${page.canonical}): `), `llms.txt leaves out ${page.file}`);
	for (const [, url = ''] of llms.matchAll(/\]\((https:\/\/bestboy\.dev\/grip[^)]*)\)/gu)) {
		const path = url.slice(SITE.length + 1);
		const file = path === '' ? 'index.html' : path.includes('.') ? path : `${path}.html`;
		assert.ok(existsSync(join(build, file)), `llms.txt links ${url}, which is not built`);
	}
});

test('every page’s structured data parses, and the home page’s questions are the ones it shows', () => {
	for (const { file, html } of built)
		for (const [, data = ''] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gu))
			assert.equal(JSON.parse(data)['@context'], 'https://schema.org', file);
	const graph: { '@type': string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] }[] = JSON.parse(
		/<script type="application\/ld\+json">([\s\S]*?)<\/script>/u.exec(page)?.[1] ?? '{}',
	)['@graph'];
	assert.ok(graph.some((node) => node['@type'] === 'SoftwareApplication'));
	assert.doesNotMatch(JSON.stringify(graph), /"(?:aggregateRating|review)"/u, 'Grip has no rating or review to cite');
	const shown = [...page.matchAll(/<span class="q[ "][^>]*>([\s\S]*?)<\/span>[\s\S]*?<\/summary>\s*<p[^>]*>([\s\S]*?)<\/p>/gu)].map(
		([, question = '', answer = '']) => [loose(text(question)), loose(text(answer))],
	);
	const faq = graph.find((node) => node['@type'] === 'FAQPage')?.mainEntity ?? [];
	assert.ok(shown.length > 0);
	assert.deepEqual(
		faq.map((entry) => [entry.name, entry.acceptedAnswer.text]),
		shown,
	);
});

test('each language with posts or a changelog has a feed its pages link, with every entry once and a link that opens', () => {
	const feeds = [
		...spoken().flatMap((lang) => {
			const posts = [...pagesOf(lang).values()].filter(({ family, slug }) => family === 'blog' && slug !== 'index');
			const under = lang === 'en' ? '' : `${lang.toLowerCase()}/`;
			return [
				...(posts.length ? [{ path: `${under}blog`, lang, entries: posts.length }] : []),
				...(pagesOf(lang).has('changelog') ? [{ path: `${under}changelog`, lang, entries: released(lang).length }] : []),
			];
		}),
	];
	for (const { path, lang, entries } of feeds) {
		const xml = read(`${path}/rss.xml`);
		assert.ok(xml.includes(`<language>${lang}</language>`), path);
		assert.ok(xml.includes(`<atom:link href="${SITE}/${path}/rss.xml" rel="self"`), path);
		const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gu)].map(([, item = '']) => item);
		assert.equal(items.length, entries, path);
		const days = items.map((item) => Date.parse(/<pubDate>([^<]+)/u.exec(item)?.[1] ?? ''));
		assert.deepEqual(days, days.toSorted((a, b) => b - a), `${path}: its newest is not first`);
		for (const item of items) {
			const [address = '', hash = ''] = (/<link>([^<]+)/u.exec(item)?.[1] ?? '').split('#');
			const page = built.find((page) => page.canonical === address);
			assert.ok(page && (!hash || page.html.includes(`id="${hash}"`)), `${path} links ${address}#${hash}`);
		}
	}
	const linked = built.filter(({ html }) => html.includes('type="application/rss+xml"'));
	assert.ok(linked.some(({ file }) => file === 'changelog.html'));
	for (const { file, html } of linked) {
		const href = /<link[^>]*type="application\/rss\+xml"[^>]*>/u.exec(html)?.[0].match(/href="([^"]+)"/u)?.[1] ?? '';
		assert.ok(existsSync(join(build, href.slice(SITE.length + 1))), `${file} links ${href}, which is not built`);
	}
});

test('no text of a Japanese or Chinese page or feed has a space after a full-width mark, where the site joins two', () => {
	const files = readdirSync(build, { recursive: true, encoding: 'utf8' }).filter((file) => /^(?:ja|zh-han[st])(?:\/.*)?\.(?:html|xml)$/u.test(file));
	assert.ok(files.length);
	// A search title ends with " - Grip" in every language.
	for (const file of files) assert.doesNotMatch(read(file).replace(/<!--.*?-->/gsu, ''), /.{0,20}[、。，：；！？] (?!- Grip).{0,20}/u, file);
});

test('benchmark.md holds every fact of the benchmark with its source and the day it was checked', () => {
	const markdown = read('benchmark.md');
	const keys = compares(pagesOf('en').get('benchmark')?.page as Page)[0]?.keys ?? [];
	assert.ok(keys.length && benchmarked().length > 1);
	for (const { name, facts } of benchmarked().map(product))
		for (const key of keys) {
			const fact = facts[key];
			if (fact) assert.match(markdown, new RegExp(`^\\| ${name} \\| \\[.+\\]\\(${RegExp.escape(fact.source)}\\) \\|.* \\| ${fact.checked} \\|$`, 'mu'), `${name}'s ${key}`);
		}
});

// The lines of the hero's H1, an element each.
const h1 = (html: string): string[] =>
	[...(/<h1\b[^>]*>([\s\S]*?)<\/h1>/u.exec(html)?.[1] ?? '').matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/gu)].map(([, line = '']) => loose(text(line)));

test('each language’s Open Graph image shows its hero as it is built', () => {
	const old = stale().join(', ');
	assert.equal(old, '', `The hero of ${old} changed since its Open Graph image was rendered, or has none: run \`${RENDER}\` from the repo root and commit site/src/lib/og.`);
});

test('every page shares the image of its own language, named by its content, with its size and what it shows', () => {
	const sources = new Set(cards().map((lang) => `${cardOf(lang).slice('/grip/'.length)}.html`));
	for (const lang of cards()) {
		// The card is the image's source, and shares nothing.
		const headline = joined(lang, h1(read(`${cardOf(lang).slice('/grip/'.length)}.html`)));
		assert.ok(headline && stringsOf(lang)?.['og.alt']?.includes(headline), `og.alt in ${lang}/ui.json leaves out the headline the image shows, “${headline}”`);
	}
	for (const { file, html, lang } of built.filter((page) => !sources.has(page.file))) {
		const image = SHARED.exec(html)?.[1];
		assert.ok(image, `${file} shares no content-named image`);
		const source = imageOf(cards().find((code) => code === lang) ?? 'en');
		// `deepEqual` would spend minutes on a diff of the bytes.
		assert.ok(readFileSync(join(build, image)).equals(readFileSync(source)), `${file} shares ${image}, which is not ${source}: run \`npm run build\` in site if the image is newer than the build`);
		assert.match(html, /<meta property="og:image:width" content="1200"/u, file);
		assert.match(html, /<meta property="og:image:height" content="630"/u, file);
		assert.match(html, /<meta name="twitter:card" content="summary_large_image"/u, file);
		const own = spoken().find((code) => code === lang);
		assert.equal(
			text(/<meta property="og:image:alt" content="([^"]+)"/u.exec(html)?.[1] ?? ''),
			loose(stringsOf(own ?? 'en')?.['og.alt'] ?? stringsOf('en')?.['og.alt'] ?? ''),
			file,
		);
	}
});

test('the cards the images are rendered from stay out of search', () => {
	for (const lang of cards()) {
		const card = read(`${cardOf(lang).slice('/grip/'.length)}.html`);
		assert.match(card, /<meta name="robots" content="noindex"/u);
		assert.doesNotMatch(card, /rel="canonical"/u);
	}
});

test('every download goes through bestboy.dev, which finds the latest DMG', () => {
	const downloads = page.match(/href="https:\/\/bestboy\.dev\/download\/grip"/gu) ?? [];
	assert.ok(downloads.length >= 3, `${downloads.length} download links`);
	assert.doesNotMatch(page, /\.dmg"/u);
});

test('every clip ships with its pages, its still as its poster', () => {
	for (const [html, least] of [
		[page, 4],
		[agents, 1],
		[changelog, 1],
	] as const) {
		const clips = [...html.matchAll(/<video\b[^>]*\bsrc="\/grip\/(media\/[\w.-]+\.mp4)"[^>]*>/gu)];
		assert.ok(clips.length >= least, `${clips.length} clips`);
		for (const [tag, file] of clips) {
			const still = /\bposter="\/grip\/(media\/[\w.-]+\.webp)"/u.exec(tag)?.[1];
			assert.ok(still, `${file} has no still`);
			for (const shipped of [file, still]) assert.ok(existsSync(join(build, shipped)), shipped);
		}
	}
});

// The handler of each track in an MP4, as its `hdlr` boxes name it after their version and a zero: `vide` for video,
// `soun` for sound.
const tracks = (file: Buffer): string[] => {
	const handlers = [];
	for (let at = file.indexOf('hdlr'); at >= 0; at = file.indexOf('hdlr', at + 4))
		handlers.push(file.toString('latin1', at + 12, at + 16));
	return handlers;
};

test('the hero editor ships its still, its transport, and a silent take for each wallpaper', () => {
	assert.ok(page.includes(`url(/grip/${editor.still})`), 'the page shows no editor still');
	for (const file of [editor.still, editor.transport.src]) assert.ok(existsSync(join(build, file)), file);
	assert.ok(editor.wallpapers.length > 1, 'one wallpaper leaves nothing to pick');
	for (const { src } of editor.wallpapers) {
		const handlers = tracks(readFileSync(join(build, src)));
		assert.ok(handlers.includes('vide') && !handlers.includes('soun'), `${src} has ${handlers.join(', ')}`);
	}
});

test('the changelog runs newest first, each clip silent and its still beside it', () => {
	assert.match(changelog, new RegExp(`<link rel="canonical" href="${SITE}/changelog"`, 'u'));
	const versions = [...changelog.matchAll(/<article class="release[^"]*" id="v(\d+)\.(\d+)"/gu)].map(
		([, major, minor]) => Number(major) * 1000 + Number(minor),
	);
	const releases = released('en');
	assert.equal(versions.length, releases.length);
	assert.ok(
		versions.every((version, index) => index === 0 || version < (versions[index - 1] ?? 0)),
		'releases out of order',
	);
	const stills = new Set([...changelog.matchAll(/poster="\/grip\/(media\/changelog-[\d.]+)\.webp"/gu)].map((match) => match[1]));
	assert.equal(stills.size, releases.filter((release) => release.clip).length);
	for (const name of stills) {
		assert.ok(existsSync(join(build, `${name}.webp`)), `${name}.webp`);
		const handlers = tracks(readFileSync(join(build, `${name}.mp4`)));
		assert.ok(handlers.includes('vide') && !handlers.includes('soun'), `${name}.mp4 has ${handlers.join(', ')}`);
	}
	const sides = [...changelog.matchAll(/src="\/grip\/(media\/changelog-[\d.]+-(?:before|after)\.webp)"/gu)].map((match) => match[1]);
	assert.equal(sides.length, releases.filter((release) => release.compare).length * 2, 'a comparison without both sides');
	for (const name of sides) assert.ok(existsSync(join(build, name)), name);
});

test('the agents page hands agents its playbook, and every way in starts the same server', () => {
	assert.match(agents, new RegExp(`<link rel="canonical" href="${SITE}/agents"`, 'u'));
	const playbook = readFileSync(join(build, 'agents.md'), 'utf8');
	assert.match(agents, new RegExp(`Read ${SITE}/agents\\.md and record a demo`, 'u'));
	const server = '/Applications/Grip.app/Contents/Resources/grip-mcp';
	const paths = (text: string): string[] => [...new Set(text.match(/\/Applications\/Grip\.app\/[\w/.-]+/gu))];
	assert.deepEqual(
		paths(playbook).filter((path) => path.endsWith('mcp')),
		[server],
	);
	assert.deepEqual(paths(playbook), [server, '/Applications/Grip.app/Contents/Resources/grip']);
	assert.ok(agents.replace(/<!--[\s\S]*?-->|<wbr[^>]*>/gu, '').includes(server), 'the page shows no install command');
	const stills = [...agents.matchAll(/url\(\/grip\/(media\/agents-[\w-]+)\.webp\)/gu)].map((match) => match[1]);
	assert.equal(stills.length, 4);
	for (const name of stills) assert.ok(existsSync(join(build, `${name}.webp`)), name);
});

test('the page loads Logdash from the Grip site and reports to it', () => {
	assert.match(page, /<script defer="" src="\/grip\/_ld\/script\.js"/u);
	assert.match(page, new RegExp(`data-site="${LOGDASH_SITE}"`, 'u'));
	assert.match(page, /data-endpoint="\/grip\/_ld\/events"/u);
});

test('every section and button has a name to report its views and presses by (src/lib/track.ts)', () => {
	for (const html of [page, agents, benchmark]) {
		for (const [section] of html.matchAll(/<section\b[^>]*>/gu))
			assert.match(section, /\s(?:id|data-place)="[^"]+"/u, section);
		for (const [button, attributes = '', inner = ''] of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gu))
			assert.ok(/aria-label="[^"]+"/u.test(attributes) || inner.replace(/<[^>]+>/gu, '').trim(), button);
	}
});

const assets: Env = {
	ASSETS: {
		fetch: (request) =>
			Promise.resolve(
				new Response(new URL(request.url).pathname, {
					headers: { 'Set-Cookie': 'a=b', 'Content-Type': 'text/html' },
				}),
			),
	},
};

function get(url: string): Promise<Response> {
	return worker.fetch(new Request(url), assets);
}

test('the worker marks every host but bestboy.dev noindex and sets no cookie with a page', async () => {
	const canonical = await get(SITE);
	assert.equal(canonical.headers.get('X-Robots-Tag'), null);
	assert.equal(canonical.headers.get('Set-Cookie'), null);
	const preview = await get('https://grip-site.bestboy.workers.dev/grip');
	assert.equal(preview.headers.get('X-Robots-Tag'), 'noindex');
});

test('the home page opens in the language a reader picked, else in the first one their browser asks for', async () => {
	const open = async (headers: Record<string, string>, url = SITE): Promise<string | null> => {
		const response = await worker.fetch(new Request(url, { headers }), assets);
		const to = response.headers.get('Location');
		assert.equal(response.status, to ? 302 : 200);
		assert.equal(response.headers.get('Cache-Control')?.startsWith('private, no-'), new URL(url).pathname === '/grip');
		return to;
	};
	const polish = { 'Accept-Language': 'pl-PL,pl;q=0.9,en;q=0.8' };
	for (const [asked, to] of [
		[polish['Accept-Language'], '/pl'],
		['en;q=0.8, pl', '/pl'], // by weight, not by place
		['ru-RU,uk;q=0.9,en;q=0.8', '/uk'], // the site is not in the first
		['zh-HK', '/zh-hant'],
		['pt-BR,pt;q=0.9', '/pt-br'],
		['en-PL,pl;q=0.9', null],
		['pl;q=0,en;q=0.5', null],
		['ru', null],
		['*', null],
		['not a language;;q=x,,', null],
		['', null],
	] as const)
		assert.equal(await open({ 'Accept-Language': asked }), to && `${SITE}${to}`, asked);
	assert.equal(await open({}), null, 'a search engine asks for no language');
	assert.equal(await open(polish, `${SITE}?utm_source=x`), `${SITE}/pl?utm_source=x`);
	assert.equal(await open(polish, `${SITE}/de`), null, 'an address that names its language');
	assert.equal(await open(polish, `${SITE}/changelog`), null, 'a page inside the site');

	const pick = (code: string) => ({ ...polish, Cookie: `a=b; grip_language=${code}; c=d` });
	assert.equal(await open(pick('en')), null);
	assert.equal(await open(pick('zh-Hant')), `${SITE}/zh-hant`);
	assert.equal(await open(pick('//evil.example')), `${SITE}/pl`, 'no language, so no pick');

	assert.equal(await open({ ...pick('pl'), Referer: `${SITE}/pl` }), null, 'a link to English on the site itself');
	for (const Referer of ['https://bestboy.dev/', 'https://bestboy.dev/gripes', 'https://example.com/grip', 'no address'])
		assert.equal(await open({ ...polish, Referer }), `${SITE}/pl`, Referer);
});

test('a picked language comes back in a cookie that lasts, and nothing else does', async () => {
	const send = async (Cookie: string): Promise<string | null> => {
		const response = await worker.fetch(new Request(`https://bestboy.dev${PICK}`, { method: 'POST', headers: { Cookie } }), assets);
		assert.equal(response.status, 204);
		return response.headers.get('Set-Cookie');
	};
	assert.equal(await send(cookie('pl').split(';')[0] ?? ''), 'grip_language=pl; Path=/grip; Max-Age=31536000; SameSite=Lax; Secure');
	assert.equal(await send('grip_language=x; other=1'), null);
});

test('the worker gives each visitor one headline, the same on every visit, and names it for the hero and the events', async () => {
	const home: Env = {
		ASSETS: { fetch: () => Promise.resolve(new Response(page, { headers: { 'Content-Type': 'text/html' } })) },
	};
	const visit = async (ip: string): Promise<[string, string[]]> => {
		const request = new Request(SITE, { headers: { 'CF-Connecting-IP': ip, 'User-Agent': 'Safari' } });
		const response = await worker.fetch(request, home);
		assert.equal(response.headers.get('Cache-Control'), 'private, no-cache');
		const html = await response.text();
		assert.equal(html.match(/<h1\b/gu)?.length, 1);
		return [/<html data-headline="([^"]+)"/u.exec(html)?.[1] ?? '', h1(html)];
	};
	// The worker swaps the lines the build wrote, each of them once in the page, for text that needs no escaping.
	assert.deepEqual(english.index.hero.title, HEADLINES.current, 'headline.ts and the home page’s content differ');
	assert.deepEqual(h1(page), HEADLINES.current);
	for (const line of HEADLINES.current) assert.equal(page.split(`>${line}</span>`).length, 2, line);
	for (const line of Object.values(HEADLINES).flat()) assert.doesNotMatch(line, /[&<>"]/u, line);
	const given = new Set<string>();
	for (let visitor = 0; visitor < 64; visitor++) {
		const [name, shown] = await visit(`203.0.113.${visitor}`);
		const headline = NAMES.find((known) => known === name);
		assert.ok(headline, `visitor ${visitor} got “${name}”`);
		assert.deepEqual(shown, HEADLINES[headline].map(loose));
		assert.deepEqual(await visit(`203.0.113.${visitor}`), [name, shown]);
		given.add(name);
	}
	assert.deepEqual([...given].sort(), [...NAMES].sort());
});

test('a translated home page shows its own headline to every visitor, and its events name its language', async () => {
	const translated = localesOf('home').filter((lang) => lang !== 'en');
	assert.ok(translated.length);
	for (const lang of translated) {
		const address = localized(lang, '');
		const html = read(`${address.slice('/grip/'.length)}.html`);
		const { title } = (pagesOf(lang).get('home')?.page as unknown as (typeof english)['index']).hero;
		assert.deepEqual(h1(html), title, lang);
		for (const line of Object.values(HEADLINES).flat()) assert.ok(!html.includes(line), `${lang}: “${line}” is on the page`);
		const env: Env = {
			ASSETS: { fetch: () => Promise.resolve(new Response(html, { headers: { 'Content-Type': 'text/html' } })) },
		};
		// As many visitors as give each English line on the English page, in the test above.
		for (let visitor = 0; visitor < 64; visitor++) {
			const headers = { 'CF-Connecting-IP': `203.0.113.${visitor}`, 'User-Agent': 'Safari' };
			assert.equal(await (await worker.fetch(new Request(`https://bestboy.dev${address}`, { headers }), env)).text(), html, lang);
		}
	}
	// A visitor who got an English line first and then opens a translated page.
	const sent: unknown[] = [];
	const browser = {
		window: { logdash: { track: (_: string, event: { headline?: string }) => sent.push(event.headline) } },
		document: { documentElement: { dataset: { headline: 'superpowers' } } },
		location: { pathname: '' },
	};
	Object.assign(globalThis, browser);
	try {
		for (const pathname of ['/grip', '/grip/changelog', ...translated.map((lang) => localized(lang, ''))]) {
			browser.location.pathname = pathname;
			track('grip_web_section_viewed', { section: 'hero' });
		}
	} finally {
		for (const name of Object.keys(browser)) Reflect.deleteProperty(globalThis, name);
	}
	assert.deepEqual(sent, ['superpowers', 'superpowers', ...translated]);
});

test('the worker gives a language’s pages one address each, which any cache may keep', async () => {
	for (const path of ['/pl', '/pt-br/use/show-your-agent'])
		assert.equal((await get(`${SITE}${path}`)).headers.get('Cache-Control'), 'public, max-age=0, stale-while-revalidate=86400', path);
	for (const path of ['/pl', '/pl/use/show-your-agent']) {
		const slash = await get(`${SITE}${path}/?x=1`);
		assert.equal(slash.status, 301, path);
		assert.equal(slash.headers.get('Location'), `${SITE}${path}?x=1`);
	}
});

test('the worker serves the files for search engines and agents as typed text that revalidates', async () => {
	for (const [path, type] of [
		['/sitemap.xml', 'application/xml; charset=utf-8'],
		['/sitemap-pt-br.xml', 'application/xml; charset=utf-8'],
		['/llms.txt', 'text/plain; charset=utf-8'],
		['/benchmark.md', 'text/markdown; charset=utf-8'],
		['/agents.md', 'text/markdown; charset=utf-8'],
	] as const) {
		const response = await get(`${SITE}${path}`);
		assert.equal(response.headers.get('Content-Type'), type, path);
		assert.equal(response.headers.get('Cache-Control'), 'public, max-age=0, stale-while-revalidate=86400', path);
		assert.equal(response.headers.get('X-Robots-Tag'), null, path);
	}
	assert.equal((await get(`${SITE}/benchmark.md`)).headers.get('Link'), `<${SITE}/benchmark>; rel="canonical"`);
	const preview = await get('https://grip-site.bestboy.workers.dev/grip/llms.txt');
	assert.equal(preview.headers.get('X-Robots-Tag'), 'noindex');
	const slash = await get(`${SITE}/llms.txt/`);
	assert.equal(slash.status, 301);
	assert.equal(slash.headers.get('Location'), `${SITE}/llms.txt`);
});

test('the worker drops trailing slashes with a permanent redirect', async () => {
	const response = await get(`${SITE}/?x=1`);
	assert.equal(response.status, 301);
	assert.equal(response.headers.get('Location'), `${SITE}?x=1`);
});

test('the worker caches immutable assets for a year and lets the page revalidate in the background', async () => {
	const asset = await get(`${SITE}/_app/immutable/assets/0.abc.css`);
	assert.equal(asset.headers.get('Cache-Control'), 'public, max-age=31536000, immutable');
	const swr = 'public, max-age=0, stale-while-revalidate=86400';
	for (const path of ['/changelog', '/__data.json'])
		assert.equal((await get(`${SITE}${path}`)).headers.get('Cache-Control'), swr, path);
	assert.equal((await get(`${SITE}/media/hero.mp4`)).headers.get('Cache-Control'), null);
});

test('the worker answers one byte range of a clip, as Safari needs to play it', async () => {
	const range = (path: string, value: string) =>
		worker.fetch(new Request(`${SITE}${path}`, { headers: { Range: value } }), assets);
	const clip = '/media/hero.mp4'; // the fake assets answer with the path, 20 bytes
	const head = await range(clip, 'bytes=0-4');
	assert.equal(head.status, 206);
	assert.equal(head.headers.get('Content-Range'), 'bytes 0-4/20');
	assert.equal(head.headers.get('Content-Length'), '5');
	assert.equal(await head.text(), '/grip');
	assert.equal(await (await range(clip, 'bytes=12-')).text(), 'hero.mp4');
	assert.equal(await (await range(clip, 'bytes=-3')).text(), 'mp4');
	assert.equal(await (await range(clip, 'bytes=15-99')).text(), 'o.mp4');
	const past = await range(clip, 'bytes=20-');
	assert.equal(past.status, 416);
	assert.equal(past.headers.get('Content-Range'), 'bytes */20');
	const whole = await get(`${SITE}${clip}`);
	assert.equal(whole.status, 200);
	assert.equal(whole.headers.get('Accept-Ranges'), 'bytes');
	assert.equal((await range('/favicon.png', 'bytes=0-4')).status, 200);
});

test('the worker refuses Logdash events that are not from a Grip page', async () => {
	const send = (body: object, type = 'application/json') =>
		worker.fetch(
			new Request(`${SITE}/_ld/events`, {
				method: 'POST',
				headers: { 'Content-Type': type },
				body: JSON.stringify(body),
			}),
			assets,
		);
	const event = { name: 'pageview', path: '/grip' };
	const batch = (events: object[]) => ({ siteId: LOGDASH_SITE, events });
	assert.equal((await send(batch([event]), 'text/plain')).status, 415);
	assert.equal((await send({ siteId: '0'.repeat(24), events: [event] })).status, 400);
	assert.equal((await send(batch([event, { ...event, path: '/tony' }]))).status, 400);
	assert.equal((await send(batch([]))).status, 400);
	assert.equal((await send(batch(Array(21).fill(event)))).status, 400);
	const big = await send(batch([{ ...event, pad: '€'.repeat(11000) }]));
	assert.equal(big.status, 413);
	assert.equal(big.headers.get('Cache-Control'), 'no-store');
});

// A CSS timing function at progress x: the curve's y where its x is x.
const bezier =
	([x1 = 0, y1 = 0, x2 = 1, y2 = 1]: number[]) =>
	(x: number): number => {
		const at = (t: number, a: number, b: number): number => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
		let [low, high] = [0, 1];
		for (let step = 0; step < 50; step++) {
			const t = (low + high) / 2;
			if (at(t, x1, x2) < x) low = t;
			else high = t;
		}
		return at((low + high) / 2, y1, y2);
	};

test('the blur of every entrance follows --enter-ease until it is a fraction of a pixel, then stops', () => {
	const source = ['src/app.css', 'src/lib/Hero.svelte', 'src/routes/(site)/[[lang=locale]]/agents/+page.svelte']
		.map((file) => readFileSync(join(import.meta.dirname, '..', file), 'utf8'))
		.join('\n');
	const curve = (name: string): number[] =>
		(new RegExp(`--${name}: cubic-bezier\\(([^)]+)\\)`, 'u').exec(source)?.[1] ?? '').split(',').map(Number);
	const enter = bezier(curve('enter-ease'));
	const unblur = bezier(curve('unblur-ease'));
	const left = Number(/@keyframes unblur[\s\S]*?blur\(calc\(var\(--blur\) \* ([\d.]+)\)\)/u.exec(source)?.[1]);
	const cut = [...source.matchAll(/unblur calc\(var\(--duration\) \* var\(--pace\) \* ([\d.]+)\)/gu)].map((match) => Number(match[1]));
	assert.equal(cut.length, 3, 'the two heroes and .rise all run unblur');
	assert.ok(cut.every((value) => value === cut[0]), `unblur stops at ${cut.join(' and ')} of the time`);
	assert.ok(left <= 0.03, `unblur stops at ${left} of its blur, a third of a pixel at 12px at most`);
	for (let step = 0; step <= 100; step++) {
		const x = (step / 100) * (cut[0] ?? 0);
		const drift = Math.abs(1 - enter(x) - (1 - (1 - left) * unblur(x / (cut[0] ?? 1))));
		assert.ok(drift < 1e-3, `at ${x.toFixed(3)} of the time the blur is off --enter-ease by ${drift.toFixed(4)} of itself`);
	}
});
