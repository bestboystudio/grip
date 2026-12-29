<!-- When the reader picked another language the page is in, or picked none and the browser asks for one, a line under the
     bar offers the page in it, in that language, until the reader closes it. Only the home page's address opens in the
     reader's language by itself (`worker/index.ts`); a link to any other page opens the page it names. The offer comes
     after the first paint, so it lies over the space at the top of the page and moves nothing. -->
<script lang="ts">
	import { page } from '$app/state';
	import Arrow from './Arrow.svelte';
	import { fromTag, localized, pick, picked, split } from './locale.ts';

	const lang = $derived(page.data.ui.lang);

	const closed = (): boolean => {
		try {
			return localStorage.getItem('hint') === 'closed';
		} catch {
			return false;
		}
	};

	// The first language the reader asks for that the page is in, down to the page's own.
	async function other(own: typeof lang, locales: readonly (typeof lang)[]) {
		const choice = picked(document.cookie);
		const asked = choice ? [choice] : navigator.languages.flatMap((tag) => fromTag(tag) ?? []);
		const code = asked.slice(0, asked.includes(own) ? asked.indexOf(own) : undefined).find((code) => locales.includes(code));
		if (!code || closed()) return;
		const words = (await import('content:hints')).default[code];
		return words && { code, ...words };
	}

	let offer = $state<Awaited<ReturnType<typeof other>>>();
	$effect(() => {
		let left = false;
		void other(lang, page.data.missing ? [] : page.data.locales).then((found) => {
			if (!left) offer = found;
		});
		return () => (left = true);
	});

	function take(): void {
		if (offer) pick(offer.code);
	}

	function close(): void {
		offer = undefined;
		try {
			localStorage.setItem('hint', 'closed');
		} catch {
			return;
		}
	}
</script>

<div class="line">
	{#if offer}
		<div class="hint" data-place="hint" lang={offer.code}>
			<p class="wrap">
				<a href={localized(offer.code, split(page.url.pathname).path)} hreflang={offer.code} onclick={take}
					>{offer.text}<Arrow class="ahead" /></a
				>
				<button type="button" aria-label={offer.close} onclick={close}>
					<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" /></svg>
				</button>
			</p>
		</div>
	{/if}
</div>

<style>
	.line {
		position: relative;
	}

	.hint {
		position: absolute;
		z-index: 1;
		inset: 0 0 auto;
		border-bottom: 1px solid var(--frame);
		font-size: 13px;
		line-height: 20px;
	}

	p {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding-block: 10px;
		text-wrap: pretty;
	}

	a {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--fg-default);
		font-weight: 500;
		text-decoration: none;
	}

	/* A target of 28 by 28 in a row 20 high. */
	button {
		display: grid;
		flex: none;
		place-items: center;
		width: 28px;
		height: 28px;
		margin: -4px -8px -4px 0;
		padding: 0;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--fg-muted);
		cursor: pointer;
	}

	svg {
		width: 12px;
		height: 12px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	@media (hover: hover) and (pointer: fine) {
		a:hover :global(.ahead) {
			translate: 3px 0;
		}

		button:hover {
			background: var(--surface-hover);
			color: var(--fg-default);
		}
	}
</style>
