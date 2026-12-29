<!-- What a page tells search engines and the sites that unfurl its link: its title and description, its own address in
     its own language, that address in each other language it is in, and its structured data. -->
<script lang="ts" module>
	import { DEFAULT_LOCALE, LOCALES, type Locale } from '../../../src/shared/locales.ts';

	// Open Graph names a language with its country: pl_PL, pt_BR, zh_TW.
	const territory = (lang: Locale): string =>
		`${lang.split('-')[0]}_${LOCALES.find(({ code }) => code === lang)?.flag}`;
</script>

<script lang="ts">
	import { page } from '$app/state';
	import { BESTBOY_URL, SITE_URL } from './links.ts';
	import { joined, localized, loose } from './locale.ts';
	import { t } from './text.ts';

	// The hero of each language's home page, rendered by `scripts/og.ts`. A URL carries a hash of the image's content, and
	// the sites that unfurl a link cache an image by its URL, so a new image is never served from an old one's cache.
	const images = import.meta.glob<string>('./og/*.jpg', { eager: true, query: '?url', import: 'default' });

	// `path` is the page's address within its language: /use/x. `feed` is the family whose feed it is in (`seo.ts`).
	// `jsonld` is the page's structured data, schema.org objects without their `@context`.
	type Props = {
		title: string;
		description: string;
		path: string;
		noindex?: boolean;
		feed?: 'blog' | 'changelog';
		jsonld?: readonly Readonly<Record<string, unknown>>[];
	};

	let { title: tied, description: about, path, noindex = false, feed, jsonld = [] }: Props = $props();

	const title = $derived(loose(tied));
	const description = $derived(loose(about));

	const lang = $derived(page.data.ui.lang);
	// English while the language has no image of its own.
	const image = $derived(images[`./og/${lang}.jpg`] ?? images['./og/en.jpg'] ?? '');
	const at = (lang: Locale): string => `${BESTBOY_URL}${localized(lang, path)}`;
	const canonical = $derived(at(lang));
	// "<" is escaped so that no text in the data can close the script element.
	const data = $derived(
		loose(JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonld })).replaceAll('<', '\\u003c'),
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	{#if noindex}
		<meta name="robots" content="noindex" />
	{:else}
		<link rel="canonical" href={canonical} />
		{#each page.data.locales as code (code)}
			<link rel="alternate" hreflang={code} href={at(code)} />
		{/each}
		<link rel="alternate" hreflang="x-default" href={at(DEFAULT_LOCALE)} />
	{/if}
	{#if feed}
		<link
			rel="alternate"
			type="application/rss+xml"
			title={loose(joined(lang, ['Grip', t(`nav.${feed}`)], ': '))}
			href="{BESTBOY_URL}{localized(lang, `/${feed}/rss.xml`)}"
		/>
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Grip" />
	<meta property="og:locale" content={territory(lang)} />
	{#if !noindex}
		{#each page.data.locales.filter((code) => code !== lang) as code (code)}
			<meta property="og:locale:alternate" content={territory(code)} />
		{/each}
	{/if}
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={new URL(image, SITE_URL).href} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={loose(t('og.alt'))} />
	<meta name="twitter:card" content="summary_large_image" />
	{#if jsonld.length}
		{@html `<script type="application/ld+json">${data}</script>`}
	{/if}
</svelte:head>
