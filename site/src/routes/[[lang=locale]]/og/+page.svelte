<!-- The source of a language's Open Graph image: the hero of its home page as a card, which `scripts/og.ts` renders at
     1200x630 into `$lib/og`. Nothing links here, and search engines are told to skip it. -->
<script lang="ts">
	import Hero from '#lib/Hero.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const hero = $derived(data.page.hero);

	// Each line of the headline stays one line: a language whose words are longer gets a smaller headline, so the editor
	// under it is as much in the picture as in English.
	let fit = $state(1);
	async function measure(card: HTMLElement): Promise<void> {
		await document.fonts.ready;
		const lines = [...card.querySelectorAll<HTMLElement>('h1 span')];
		fit = Math.min(1, ...lines.map((line) => line.clientWidth / line.scrollWidth));
	}
</script>

<svelte:head>
	<title>Open Graph card - Grip</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div style:--fit={fit} {@attach (card) => void measure(card)}>
	<Hero card title={hero.title} alt={hero.alt} />
</div>

<style>
	/* One still frame: no scrolling, and no scrollbar gutter whatever the system's scrollbar setting. */
	:global(html) {
		overflow: hidden;
		scrollbar-gutter: auto;
	}
</style>
