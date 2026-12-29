// The Open Graph images and the fingerprint of what each shows, side by side in `src/lib/og`: `pl.jpg` and `pl.hash`, one
// pair for each language with a home page, since the image holds that page's headline. `scripts/og.ts` renders a
// language's card (`/og`, the hero alone) into its image and stores the fingerprint; the tests recompute it from the
// build, so a hero that changes without a new image fails them.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_LOCALE, type Locale } from '../src/shared/locales.ts';
import { localesOf } from './content.ts';
import { localized } from './src/lib/locale.ts';

const site = import.meta.dirname;

export const RENDER = 'npx electron scripts/og.ts';
export const cards = (): Locale[] => localesOf('home');
/** The served path of a language's card. */
export const cardOf = (lang: Locale): string => localized(lang, '/og');
export const imageOf = (lang: Locale): string => join(site, 'src/lib/og', `${lang}.jpg`);
export const hashOf = (lang: Locale): string => join(site, 'src/lib/og', `${lang}.hash`);
export const IMAGE = imageOf(DEFAULT_LOCALE);
export const HASH = hashOf(DEFAULT_LOCALE);

// What a card shows, from the build. Its page counts without scripts and module preloads, the space before each
// too: they carry the build's version and code shared with every other page, so they change when those do, and
// they draw nothing but the glow and fit the headline, and the sources of both stand in for them. The files it loads
// under `_app/immutable` are named by their content, so the page covers them, without the number SvelteKit puts before
// a route's stylesheet: that counts the site's routes, so it moves when a page is added. The rest, the hero's still
// among them, are hashed here.
export function fingerprint(build = join(site, 'build'), lang: Locale = DEFAULT_LOCALE): string {
	const page = readFileSync(join(build, `${cardOf(lang)}.html`), 'utf8')
		.replace(/\s*<script\b[\s\S]*?<\/script>/gu, '')
		.replace(/\s*<link [^>]*rel="modulepreload"[^>]*>/gu, '')
		.replace(/(\/_app\/immutable\/assets\/)\d+\./gu, '$1');
	const hash = createHash('sha256').update(page);
	for (const [, file = ''] of page.matchAll(
		/(?:src|<link [^>]*href)="\/grip\/(?!_app\/immutable\/)([^"]+)"/gu,
	))
		hash.update(readFileSync(join(build, 'grip', file)));
	for (const source of ['lib/Glow.svelte', 'lib/Hero.svelte', 'routes/[[lang=locale]]/og/+page.svelte'])
		hash.update(readFileSync(join(site, 'src', source)));
	return hash.digest('hex');
}

/** The languages whose image is missing or shows an older card. */
export const stale = (build = join(site, 'build')): Locale[] =>
	cards().filter((lang) => ![imageOf(lang), hashOf(lang)].every(existsSync) || readFileSync(hashOf(lang), 'utf8').trim() !== fingerprint(build, lang));
