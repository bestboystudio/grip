<!-- The languages this page is in, each a link to the same page in it: a panel that hangs from the bar or stands on the
     footer, and in the phone's sheet a row that opens in place. -->
<script lang="ts" module>
	import { flag, LOCALES } from '../../../src/shared/locales.ts';

	const [ENGLISH, ...others] = LOCALES;
	const LANGUAGES = [ENGLISH, ...others.toSorted((a, b) => a.name.localeCompare(b.name, 'en'))];
</script>

<script lang="ts">
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import { localized, pick, split } from './locale.ts';
	import { t } from './text.ts';

	// `picked` runs as a language is picked: the sheet folds.
	let { place, picked }: { place: 'bar' | 'sheet' | 'foot'; picked?: () => void } = $props();

	const lang = $derived(page.data.ui.lang);
	const current = $derived(LOCALES.find(({ code }) => code === lang) ?? ENGLISH);
	const here = $derived(LANGUAGES.filter(({ code }) => page.data.locales.includes(code)));
	// A missing page is missing in every language, so there each one leads home.
	const path = $derived(page.data.missing ? '' : split(page.url.pathname).path);

	let root = $state<HTMLElement>();
	let pane = $state<HTMLElement>();
	let button = $state<HTMLElement>();
	let open = $state(false);

	// A list longer than the screen opens at the page's own language.
	const reveal = (): void => root?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' });

	async function toggle(): Promise<void> {
		open = !open;
		await tick();
		if (!open) return;
		button?.scrollIntoView({ block: 'start' });
		reveal();
	}

	function choose(code: typeof lang): void {
		if (place === 'sheet') open = false;
		else pane?.hidePopover();
		picked?.();
		pick(code);
	}
</script>

<!-- ponytail: Windows has no flag emoji and shows the country's two letters; ship flag images if that ever matters. -->
{#snippet face(language: (typeof LOCALES)[number])}
	<span class="flag" aria-hidden="true">{flag(language.flag)}</span><span class="name">{language.name}</span>
{/snippet}

{#snippet chevron()}
	<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" /></svg>
{/snippet}

{#snippet list()}
	{#each here as language (language.code)}
		<li>
			<a
				class="item"
				href={localized(language.code, path)}
				hreflang={language.code}
				lang={language.code}
				aria-current={language.code === lang ? 'true' : undefined}
				onclick={() => choose(language.code)}
			>
				{@render face(language)}
				{#if language.code === lang}
					<svg class="here" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>
				{/if}
			</a>
		</li>
	{/each}
{/snippet}

<div class={['lang', place]} bind:this={root}>
	{#if place === 'sheet'}
		<button
			bind:this={button}
			class="open"
			type="button"
			aria-expanded={open}
			aria-controls="language-sheet"
			aria-label={t('language.label', { language: current.name })}
			onclick={toggle}
		>
			{@render face(current)}{@render chevron()}
		</button>
		<ul id="language-sheet" hidden={!open}>
			{@render list()}
		</ul>
	{:else}
		<button
			class="open"
			type="button"
			popovertarget="language-{place}"
			aria-label={t('language.label', { language: current.name })}
		>
			{@render face(current)}{@render chevron()}
		</button>
		<div id="language-{place}" class="pane" popover bind:this={pane} ontoggle={reveal}>
			<ul class="card">
				{@render list()}
			</ul>
		</div>
	{/if}
</div>

<style>
	ul {
		list-style: none;
	}

	/* A flag is an emoji: a fixed box keeps the names after it on one edge. */
	.flag {
		flex: none;
		width: 20px;
		font-size: 16px;
		line-height: 18px;
		text-align: center;
	}

	/* The bar's own link (Bar.svelte). */
	.open {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 32px;
		padding: 0 12px;
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--fg-secondary);
		font: inherit;
		font-size: 14px;
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
	}

	.open:active,
	.lang:has(:popover-open) .open {
		background: var(--surface-hover);
		color: var(--fg-default);
	}

	.chev {
		flex: none;
		width: 12px;
		height: 12px;
		margin-right: -2px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-linejoin: round;
		opacity: 0.7;
		transition: rotate 200ms var(--ease);
	}

	.lang:has(:popover-open) .chev,
	[aria-expanded='true'] .chev {
		rotate: 180deg;
	}

	/* A shell with a card in it, like the bar's own panels, in the top layer. Where a browser cannot anchor it to its
	   button, it keeps to the column's edge. */
	.pane {
		position: fixed;
		position-anchor: auto;
		inset: calc(var(--strip) + var(--bar-h) + 6px) max(var(--pad), 50vw - var(--col) / 2 + var(--pad)) auto auto;
		inset: calc(var(--strip) + var(--bar-h) + 6px) anchor(right) auto auto;
		max-width: calc(100vw - 16px);
		max-height: calc(100dvh - var(--strip) - var(--bar-h) - 16px);
		margin: 0;
		padding: 6px;
		overflow: auto;
		overscroll-behavior: contain;
		border: 0;
		border-radius: 16px;
		background: var(--surface-root);
		color: var(--fg-default);
		box-shadow:
			0 0 0 1px var(--ring-faint),
			0 1px 1px rgb(0 0 0 / 0.12),
			0 16px 40px -8px rgb(0 0 0 / 0.32);
		opacity: 0;
		scale: 0.935;
		transform-origin: calc(100% - 24px) 0;
		transition:
			opacity 150ms var(--ease),
			scale 150ms var(--ease),
			display 150ms allow-discrete,
			overlay 150ms allow-discrete;
	}

	.foot .pane {
		inset: auto max(var(--pad), 50vw - var(--col) / 2 + var(--pad)) 72px auto;
		inset: auto anchor(right) calc(anchor(top) + 6px) auto;
		max-height: calc(100dvh - var(--bar-h) - 80px);
		transform-origin: calc(100% - 24px) 100%;
	}

	.pane:popover-open {
		opacity: 1;
		scale: 1;
		transition-duration: 200ms;
	}

	@starting-style {
		.pane:popover-open {
			opacity: 0;
			scale: 0.935;
		}
	}

	.card {
		columns: 2 220px;
		column-gap: 0;
		padding: 10px;
		border-radius: 10px;
		background: var(--surface-elevated);
		box-shadow: 0 0 0 1px var(--ring-faint);
	}

	.item {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 7px 10px;
		scroll-margin-block: 96px; /* the languages around the current one show too */
		border-radius: 8px;
		color: var(--fg-secondary);
		font-size: 14px;
		font-weight: 500;
		line-height: 18px;
		text-decoration: none;
		white-space: nowrap;
		-webkit-user-select: none;
		user-select: none;
	}

	.item[aria-current] {
		color: var(--fg-default);
	}

	.item:active {
		background: var(--surface-hover);
	}

	.here {
		flex: none;
		width: 16px;
		height: 16px;
		margin-left: auto;
		fill: none;
		stroke: var(--fg-secondary);
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* In the sheet, rows like its links (Bar.svelte). */
	.sheet .open {
		display: flex;
		gap: 10px;
		width: 100%;
		height: 44px;
		border-radius: 10px;
		color: var(--fg-default);
		font-size: 15px;
		font-weight: 400;
		scroll-margin-top: 6px;
	}

	.sheet .chev {
		margin: 0 2px 0 auto;
	}

	.sheet .item {
		min-height: 44px;
		padding: 0 12px;
		border-radius: 10px;
		font-size: 15px;
		font-weight: 400;
	}

	@media (hover: hover) and (pointer: fine) {
		.open:hover {
			color: var(--fg-default);
		}

		.sheet .open:hover,
		.item:hover {
			background: var(--surface-hover);
			color: var(--fg-default);
		}
	}

	/* Narrower than the column, the bar's button is its flag alone, which leaves the room to the links. */
	@media (max-width: 1279px) {
		.bar .open .name {
			display: none;
		}
	}

	@media (max-width: 559px) {
		/* On a line of its own, the flag stands on the column's edge. */
		.foot {
			margin-left: -14px;
		}

		.pane,
		.foot .pane {
			right: 8px;
			left: 8px;
		}

		.card {
			columns: auto;
			padding: 6px;
		}

		.pane .item {
			min-height: 44px;
			font-size: 15px;
		}
	}

	@media (pointer: coarse) {
		.open {
			position: relative;
		}

		.open::after {
			content: '';
			position: absolute;
			inset: min(0px, 50% - 22px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pane,
		.chev {
			transition: none;
		}
	}
</style>
