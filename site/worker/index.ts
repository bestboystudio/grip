import { DEFAULT_LOCALE, type Locale } from '../../src/shared/locales.ts';
import { HEADLINES, NAMES, type Headline } from '../src/lib/headline.ts';
import { cookie, fromTag, localized, PICK, picked } from '../src/lib/locale.ts';
import { LOGDASH_SITE } from '../src/lib/logdash.ts';

export type Env = Readonly<{ ASSETS: Readonly<{ fetch(request: Request): Promise<Response> }> }>;

const CANONICAL_HOST = 'bestboy.dev';
const IMMUTABLE_PREFIX = '/grip/_app/immutable/';
const IMMUTABLE = 'public, max-age=31536000, immutable';
const PAGE = 'public, max-age=0, stale-while-revalidate=86400';
// The landing page, which differs per visitor by their language, and by its headline while that is under test. So no
// shared cache keeps it, and a browser asks again before it shows its copy, which may be from before a language was picked.
const HOME = '/grip';
const VISITOR = 'private, no-cache';
const LOGDASH_SCRIPT = '/grip/_ld/script.js';
const LOGDASH_EVENTS = '/grip/_ld/events';
const MEDIA_PREFIX = '/grip/media/';
const MAX_EVENTS_BYTES = 32768;
// The files written for search engines and agents (`seo.ts`, `static/agents.md`), typed here with their charset so
// that no client guesses it: they carry curly quotes.
const TEXT: Readonly<Record<string, string>> = {
	md: 'text/markdown; charset=utf-8',
	txt: 'text/plain; charset=utf-8',
	xml: 'application/xml; charset=utf-8',
};
// The Markdown copy of a page points search engines to the page.
const COPIES: Readonly<Record<string, string>> = { '/grip/benchmark.md': 'https://bestboy.dev/grip/benchmark' };
const EDGE_HOUR: RequestInit & { cf: object } = {
	cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 3600 } },
};

async function logdashScript(): Promise<Response> {
	const upstream = await fetch('https://logdash.io/sdk/web.js', EDGE_HOUR);
	if (!upstream.ok) return new Response(null, { status: 502 });
	return new Response(upstream.body, {
		headers: {
			'Content-Type': 'application/javascript; charset=utf-8',
			'Cache-Control': 'public, max-age=3600',
		},
	});
}

function refuse(status: number, error: string): Response {
	return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

function onGrip(event: unknown): boolean {
	return (
		typeof event === 'object' &&
		event !== null &&
		'path' in event &&
		typeof event.path === 'string' &&
		event.path.startsWith('/grip')
	);
}

function gripBatch(text: string): boolean {
	try {
		const body: unknown = JSON.parse(text);
		return (
			typeof body === 'object' &&
			body !== null &&
			'siteId' in body &&
			body.siteId === LOGDASH_SITE &&
			'events' in body &&
			Array.isArray(body.events) &&
			body.events.length > 0 &&
			body.events.length <= 20 &&
			body.events.every(onGrip)
		);
	} catch {
		return false;
	}
}

async function logdashEvents(request: Request): Promise<Response> {
	if (!request.headers.get('Content-Type')?.startsWith('application/json'))
		return refuse(415, 'Send JSON.');
	const bytes = await request.arrayBuffer();
	if (bytes.byteLength > MAX_EVENTS_BYTES) return refuse(413, 'The request is too large.');
	const text = new TextDecoder().decode(bytes);
	if (!gripBatch(text)) return refuse(400, 'Send 1 to 20 events from a Grip page.');
	const headers = new Headers({ 'Content-Type': 'application/json' });
	for (const [name, value] of [
		['Origin', request.headers.get('Origin')],
		['User-Agent', request.headers.get('User-Agent')],
		['X-Logdash-Client-IP', request.headers.get('CF-Connecting-IP')],
	] as const)
		if (value) headers.set(name, value);
	const upstream = await fetch('https://api.logdash.io/web_events', {
		method: 'POST',
		headers,
		body: text,
	});
	return new Response(upstream.body, {
		status: upstream.status,
		headers: {
			'Content-Type': upstream.headers.get('Content-Type') ?? 'text/plain',
			'Cache-Control': 'no-store',
		},
	});
}

const extension = (pathname: string): string | undefined => /\.(\w+)$/u.exec(pathname)?.[1];

function cacheControl(pathname: string): string | null {
	if (pathname.startsWith(IMMUTABLE_PREFIX)) return IMMUTABLE;
	if (pathname === HOME) return VISITOR;
	const file = pathname.slice(pathname.lastIndexOf('/') + 1);
	return file === '__data.json' || !file.includes('.') || TEXT[extension(file) ?? ''] ? PAGE : null;
}

function withPolicy(response: Response, url: URL): Response {
	const headers = new Headers(response.headers);
	headers.delete('Set-Cookie');
	if (url.hostname !== CANONICAL_HOST) headers.set('X-Robots-Tag', 'noindex');
	const policy = cacheControl(url.pathname);
	if (policy && (response.ok || response.status === 304)) headers.set('Cache-Control', policy);
	const type = TEXT[extension(url.pathname) ?? ''];
	if (type && response.ok) headers.set('Content-Type', type);
	const page = COPIES[url.pathname];
	if (page) headers.set('Link', `<${page}>; rel="canonical"`);
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

// Safari plays a video only from a server that answers byte ranges, and the assets binding answers every request
// with the whole file, so a clip's one range is cut from it here.
// ponytail: reads the whole clip per range request, fine for the sub-megabyte clips; past that, serve them from R2.
async function ranged(request: Request, response: Response): Promise<Response> {
	if (response.status !== 200) return response;
	const headers = new Headers(response.headers);
	headers.set('Accept-Ranges', 'bytes');
	const range = /^bytes=(\d*)-(\d*)$/u.exec(request.headers.get('Range') ?? '');
	if (!range || (!range[1] && !range[2])) return new Response(response.body, { headers });
	const body = await response.arrayBuffer();
	const size = body.byteLength;
	const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
	const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
	if (start > end) {
		headers.set('Content-Range', `bytes */${size}`);
		headers.delete('Content-Length');
		return new Response(null, { status: 416, headers });
	}
	headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
	headers.set('Content-Length', String(end - start + 1));
	return new Response(body.slice(start, end + 1), { status: 206, headers });
}

// The language to open the landing page in: the one the reader picked, else the first one their browser asks for that the
// site has, never one guessed from their country. A link on the site itself opens the page it names, so English is always
// one click away. Search engines ask for no language and get English.
function language(request: Request, url: URL): Locale | undefined {
	const from = URL.parse(request.headers.get('Referer') ?? '');
	if (from?.host === url.host && `${from.pathname}/`.startsWith(`${HOME}/`)) return;
	const choice = picked(request.headers.get('Cookie') ?? '');
	if (choice) return choice;
	return (request.headers.get('Accept-Language') ?? '')
		.split(',')
		.map((asked) => {
			const [tag = '', weight = ''] = asked.split(';');
			return { tag: tag.trim(), weight: Number(/q=([\d.]+)/u.exec(weight)?.[1] ?? 1) };
		})
		.filter(({ weight }) => weight > 0)
		.toSorted((a, b) => b.weight - a.weight)
		.flatMap(({ tag }) => fromTag(tag) ?? [])[0];
}

// The cookie a pick just wrote, sent back so that it lasts (`locale.ts`).
function kept(request: Request): Response {
	const choice = picked(request.headers.get('Cookie') ?? '');
	const headers = new Headers({ 'Cache-Control': 'no-store' });
	if (choice) headers.set('Set-Cookie', cookie(choice));
	return new Response(null, { status: 204, headers });
}

// A visitor's headline, from what every request of theirs carries. Nothing is stored on their device, so the line
// stays theirs for as long as their network and browser do.
async function headline(request: Request): Promise<Headline> {
	const visitor = `${request.headers.get('CF-Connecting-IP')} ${request.headers.get('User-Agent')}`;
	const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(visitor));
	return NAMES[new DataView(digest).getUint32(0) % NAMES.length] ?? 'current';
}

// The landing page with the visitor's headline in place of the one it was built with, and the line's name on the
// root for the hero and the events (`headline.ts`). The text is swapped where the build wrote it, a line of the
// hero's H1 each, so the browser never shows another one first.
async function headlined(request: Request, response: Response): Promise<Response> {
	if (response.status !== 200) return response;
	const name = await headline(request);
	let html = (await response.text()).replace('<html ', `<html data-headline="${name}" `);
	for (const [index, line] of HEADLINES.current.entries())
		html = html.replace(`>${line}</span>`, `>${HEADLINES[name][index]}</span>`);
	const headers = new Headers(response.headers);
	headers.delete('Content-Length');
	return new Response(html, { headers });
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname === LOGDASH_SCRIPT) return logdashScript();
		if (url.pathname === LOGDASH_EVENTS) return logdashEvents(request);
		if (url.pathname === PICK) return kept(request);
		if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
			const target = new URL(url);
			target.pathname = url.pathname.replace(/\/+$/u, '') || '/';
			return withPolicy(
				new Response(null, { status: 301, headers: { Location: target.href } }),
				url,
			);
		}
		const lang = url.pathname === HOME ? language(request, url) : undefined;
		if (lang && lang !== DEFAULT_LOCALE) {
			const target = new URL(url);
			target.pathname = localized(lang, '');
			const headers = { Location: target.href, 'Cache-Control': 'private, no-store' };
			return withPolicy(new Response(null, { status: 302, headers }), url);
		}
		const response = await env.ASSETS.fetch(request);
		if (url.pathname === HOME) return withPolicy(await headlined(request, response), url);
		return withPolicy(
			url.pathname.startsWith(MEDIA_PREFIX) ? await ranged(request, response) : response,
			url,
		);
	},
};
