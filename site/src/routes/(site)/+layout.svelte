<script lang="ts">
	import { dev } from '$app/env';
	import { page } from '$app/state';
	import Bar from '#lib/Bar.svelte';
	import Footer from '#lib/Footer.svelte';
	import { BASE } from '#lib/locale.ts';
	import { LOGDASH_SITE } from '#lib/logdash.ts';
	import Notice from '#lib/Notice.svelte';
	import { t } from '#lib/text.ts';
	import { press, watch } from '#lib/track.ts';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	// Every page ends on the sitemap but the changelog and a missing page, so a new page has it with no list to extend.
	const product = $derived(
		!page.data.missing && page.route.id !== '/(site)/[[lang=locale]]/changelog',
	);

	// The build writes the language on the page it prerenders; a link to another language changes it.
	$effect(() => {
		document.documentElement.lang = page.data.ui.lang;
	});

	// Each page counts its parts and depth afresh, so the count starts over when the path changes, not the hash. The
	// landing page hydrates as `/grip/` and turns `/grip` on its first hash link, so the trailing slash is dropped.
	const path = $derived(page.url.pathname.replace(/\/$/u, ''));
	$effect(() => {
		void path;
		return watch();
	});
</script>

<svelte:document onclickcapture={press} onauxclickcapture={press} />

<svelte:head>
	{#if !dev}
		<script
			defer
			src="{BASE}/_ld/script.js"
			data-site={LOGDASH_SITE}
			data-endpoint="{BASE}/_ld/events"
		></script>
	{/if}
</svelte:head>

<div class="site">
	<a class="skip" href="#main">{t('skip')}</a>
	<Bar />
	<Notice />
	<main id="main">
		{@render children()}
	</main>
	<Footer sitemap={product} />
</div>

<style>
	/* A word longer than its line breaks inside it and never pushes the page sideways: a heading on a phone, in German or
	   Finnish. Not `anywhere`: it makes one letter the smallest width of a cell, which then breaks a word that fits. */
	main {
		overflow-wrap: break-word;
	}
</style>
