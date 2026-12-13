// The built page and the worker in front of it: `npm test` builds first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fingerprint, HASH, IMAGE, RENDER } from '../og.ts';
import { pages, text } from '../seo.ts';
import editor from '../src/lib/editor.json' with { type: 'json' };
import { CHECKED, compare, compared, FACTS, RECORDERS, SHOWN } from '../src/lib/benchmark.ts';
import { RELEASES } from '../src/lib/changelog.ts';
import { HEADLINES, NAMES } from '../src/lib/headline.ts';
import { LOGDASH_SITE } from '../src/lib/logdash.ts';
import worker, { type Env } from '../worker/index.ts';

const SITE = 'https://bestboy.dev/grip';
const build = join(import.meta.dirname, '..', 'build', 'grip');
const page = readFileSync(join(build, 'index.html'), 'utf8');
const card = readFileSync(join(build, 'og.html'), 'utf8');
const changelog = readFileSync(join(build, 'changelog.html'), 'utf8');
const agents = readFileSync(join(build, 'agents.html'), 'utf8');
const benchmark = readFileSync(join(build, 'benchmark.html'), 'utf8');
// The Open Graph image, named by a hash of its content.
const SHARED =
	/<meta property="og:image" content="https:\/\/bestboy\.dev\/grip\/(_app\/immutable\/assets\/og\.[\w-]+\.jpg)"/u;

// Every built page, read as search engines read it. Pages added later are checked with no list to extend.
const built = pages();
const indexed = built.filter((page) => !page.noindex);
const read = (file: string): string => readFileSync(join(build, file), 'utf8');
// The URL a built file is served at: index.html at the site's root, every other page without its extension.
const served = (file: string): string => (file === 'index.html' ? SITE : `${SITE}/${file.replace(/\.html$/u, '')}`);

test('every page has one H1, and every indexed page a short unique title and description and its own canonical URL', () => {
	assert.ok(indexed.some((page) => page.file === 'index.html'), 'the home page is not indexed');
	for (const { file, html } of built) assert.equal(html.match(/<h1\b/gu)?.length, 1, `${file} has no single H1`);
	for (const { file, title, description, canonical, html } of indexed) {
		assert.ok(title && title.length <= 60, `${file}: its title is ${title.length} characters, “${title}”`);
		assert.ok(description && description.length <= 160, `${file}: its description is ${description.length} characters`);
		assert.equal(html.match(/<link rel="canonical"/gu)?.length, 1, `${file} has no single canonical link`);
		assert.equal(canonical, served(file), file);
	}
	for (const key of ['title', 'description'] as const) {
		const values = indexed.map((page) => page[key]);
		assert.equal(new Set(values).size, values.length, `two pages share a ${key}`);
	}
});

test('the sitemap lists every indexed page once and nothing else', () => {
	const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/gu)].map((match) => match[1]);
	assert.deepEqual(urls, indexed.map((page) => page.canonical));
	assert.equal(new Set(urls).size, urls.length);
});

test('llms.txt sums Grip up and links every indexed page, each link to the site a file it ships', () => {
	const llms = read('llms.txt');
	assert.match(llms, /^# Grip\n\n> .+\n\n## /u);
	for (const page of indexed) assert.ok(llms.includes(`](${page.canonical}): `), `llms.txt leaves out ${page.file}`);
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
		([, question = '', answer = '']) => [text(question), text(answer)],
	);
	const faq = graph.find((node) => node['@type'] === 'FAQPage')?.mainEntity ?? [];
	assert.ok(shown.length > 0);
	assert.deepEqual(
		faq.map((entry) => [entry.name, entry.acceptedAnswer.text]),
		shown,
	);
});

test('benchmark.md holds every fact of the benchmark with its source and the day it was checked', () => {
	const markdown = read('benchmark.md');
	for (const { name, facts } of RECORDERS)
		for (const { key } of FACTS) assert.ok(markdown.includes(`](${facts[key].source})`), `${name}'s ${key}`);
	const day = new Date(`${CHECKED}T00:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
	assert.ok(markdown.includes(day), `benchmark.md leaves out ${day}, the day its facts were checked`);
});

test('the Open Graph image shows the hero as it is built', () => {
	assert.equal(
		fingerprint(),
		readFileSync(HASH, 'utf8').trim(),
		`The hero changed since its Open Graph image was rendered: run \`${RENDER}\` from the repo root and commit site/src/lib/og.jpg and og.hash.`,
	);
});

test('every page that shares the image names it by its content, with its size and what it shows', () => {
	const headline = (/<h1[^>]*>([\s\S]*?)<\/h1>/u.exec(card)?.[1] ?? '')
		.replace(/<[^>]+>/gu, '')
		.replace(/\s+/gu, ' ')
		.trim();
	assert.ok(headline);
	// The card is the image's source, and shares nothing.
	for (const { file, html } of built.filter((page) => page.file !== 'og.html')) {
		const image = SHARED.exec(html)?.[1];
		assert.ok(image, `${file} shares no content-named image`);
		assert.deepEqual(readFileSync(join(build, image)), readFileSync(IMAGE), file);
		assert.match(html, /<meta property="og:image:width" content="1200"/u, file);
		assert.match(html, /<meta property="og:image:height" content="630"/u, file);
		assert.match(html, /<meta name="twitter:card" content="summary_large_image"/u, file);
		const alt = /<meta property="og:image:alt" content="([^"]+)"/u.exec(html)?.[1] ?? '';
		assert.ok(
			alt.includes(headline),
			`${file}: the og:image:alt in src/lib/Head.svelte leaves out the headline the image shows, “${headline}”`,
		);
	}
});

test('the card the image is rendered from stays out of search', () => {
	assert.match(card, /<meta name="robots" content="noindex"/u);
	assert.doesNotMatch(card, /rel="canonical"/u);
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
	assert.equal(versions.length, RELEASES.length);
	assert.ok(
		versions.every((version, index) => index === 0 || version < (versions[index - 1] ?? 0)),
		'releases out of order',
	);
	const stills = new Set([...changelog.matchAll(/poster="\/grip\/(media\/changelog-[\d.]+)\.webp"/gu)].map((match) => match[1]));
	assert.equal(stills.size, RELEASES.filter((release) => release.clip).length);
	for (const name of stills) {
		assert.ok(existsSync(join(build, `${name}.webp`)), `${name}.webp`);
		const handlers = tracks(readFileSync(join(build, `${name}.mp4`)));
		assert.ok(handlers.includes('vide') && !handlers.includes('soun'), `${name}.mp4 has ${handlers.join(', ')}`);
	}
	const sides = [...changelog.matchAll(/src="\/grip\/(media\/changelog-[\d.]+-(?:before|after)\.webp)"/gu)].map((match) => match[1]);
	assert.equal(sides.length, RELEASES.filter((release) => release.compare).length * 2, 'a comparison without both sides');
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

test('the benchmark gives every fact a short value and a source on the web, and every take its silent clip', () => {
	assert.match(benchmark, new RegExp(`<link rel="canonical" href="${SITE}/benchmark"`, 'u'));
	assert.match(CHECKED, /^\d{4}-\d{2}-\d{2}$/u);
	assert.equal(new Set(RECORDERS.map((recorder) => recorder.id)).size, RECORDERS.length);
	// A column shown from the start that names no recorder leaves the table a column short.
	for (const id of SHOWN) assert.ok(RECORDERS.some((recorder) => recorder.id === id), `${id} is no recorder`);
	// A pick goes through the address and back, the rest of the query kept, and the first pick leaves no trace.
	assert.equal(compare(new Set(SHOWN), '?ref=x&compare=cap'), '?ref=x');
	assert.equal(compare(new Set(['loom', 'grip']), '?ref=x'), '?ref=x&compare=grip+loom');
	assert.deepEqual(compared('?ref=x&compare=grip+loom+nope'), ['grip', 'loom']);
	assert.equal(compared('?compare=nope'), SHOWN);
	// A green or red answer that no recorder gives is a typo, and the dot it was meant for stays gray.
	for (const { key, good = [], bad = [] } of FACTS)
		for (const value of [...good, ...bad])
			assert.ok(
				RECORDERS.some(({ facts }) => facts[key].value === value),
				`no recorder answers ${value} for ${key}`,
			);
	for (const { id, name, url, take, facts } of RECORDERS) {
		assert.ok(benchmark.includes(`href="${url}"`), `${name} is not on the page`);
		for (const { key } of FACTS) {
			const { value, source } = facts[key];
			// A value is read at a glance in its column; more words go in its note.
			for (const words of [value].flat()) assert.match(words, /^\S+(?: \S+){0,2}$/u, `${name}'s ${key}: ${words}`);
			assert.match(source, /^https:\/\/[^\s"&<>]+$/u, `${name}'s ${key} has no source`);
			assert.ok(benchmark.includes(`href="${source}"`), `${name}'s ${key} links nowhere`);
		}
		const clip = `media/benchmark-${id}.mp4`;
		assert.equal(benchmark.includes(`src="/grip/${clip}"`), Boolean(take), `${name}'s take`);
		if (!take) continue;
		assert.ok(existsSync(join(build, `media/benchmark-${id}.webp`)), `${name}'s still`);
		const handlers = tracks(readFileSync(join(build, clip)));
		assert.ok(handlers.includes('vide') && !handlers.includes('soun'), `${clip} has ${handlers.join(', ')}`);
	}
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

test('the worker marks every host but bestboy.dev noindex and never sets cookies', async () => {
	const canonical = await get(SITE);
	assert.equal(canonical.headers.get('X-Robots-Tag'), null);
	assert.equal(canonical.headers.get('Set-Cookie'), null);
	const preview = await get('https://grip-site.bestboy.workers.dev/grip');
	assert.equal(preview.headers.get('X-Robots-Tag'), 'noindex');
});

test('the worker gives each visitor one headline, the same on every visit, and names it for the hero and the events', async () => {
	const home: Env = {
		ASSETS: { fetch: () => Promise.resolve(new Response(page, { headers: { 'Content-Type': 'text/html' } })) },
	};
	const h1 = (html: string): string => text(/<h1\b[^>]*>([\s\S]*?)<\/h1>/u.exec(html)?.[1] ?? '');
	const visit = async (ip: string): Promise<[string, string]> => {
		const request = new Request(SITE, { headers: { 'CF-Connecting-IP': ip, 'User-Agent': 'Safari' } });
		const response = await worker.fetch(request, home);
		assert.equal(response.headers.get('Cache-Control'), 'private, max-age=0, stale-while-revalidate=86400');
		const html = await response.text();
		assert.equal(html.match(/<h1\b/gu)?.length, 1);
		return [/<html data-headline="([^"]+)"/u.exec(html)?.[1] ?? '', h1(html)];
	};
	// The worker swaps the lines the build wrote, each of them once in the page, for text that needs no escaping.
	assert.equal(h1(page), HEADLINES.current.join(' '));
	for (const line of HEADLINES.current) assert.equal(page.split(`>${line}</span>`).length, 2, line);
	for (const line of Object.values(HEADLINES).flat()) assert.doesNotMatch(line, /[&<>"]/u, line);
	const given = new Set<string>();
	for (let visitor = 0; visitor < 64; visitor++) {
		const [name, shown] = await visit(`203.0.113.${visitor}`);
		const headline = NAMES.find((known) => known === name);
		assert.ok(headline, `visitor ${visitor} got “${name}”`);
		assert.equal(shown, HEADLINES[headline].join(' '));
		assert.deepEqual(await visit(`203.0.113.${visitor}`), [name, shown]);
		given.add(name);
	}
	assert.deepEqual([...given].sort(), [...NAMES].sort());
});

test('the worker serves the files for search engines and agents as typed text that revalidates', async () => {
	for (const [path, type] of [
		['/sitemap.xml', 'application/xml; charset=utf-8'],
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
	assert.equal((await send(batch([event, { ...event, path: '/malini' }]))).status, 400);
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
	const source = ['src/app.css', 'src/lib/Hero.svelte', 'src/routes/(site)/agents/+page.svelte']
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
