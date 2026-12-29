<!-- The line under the bar. On a translated page: nobody at Bestboy reads every language, so a reader who trips over a
     sentence can say so, and the link opens an issue form (`.github/ISSUE_TEMPLATE/translation.yml`) with the page in it.
     When the browser asks for another language the page is in, the line offers the page in it instead, in that
     language, until the reader closes it. It never sends anyone there by itself. The offer comes after the first paint, so
     it lies over the notice, or over the space at the top of an English page, and moves nothing. -->
<script lang="ts">
	import { page } from '$app/state';
	import Arrow from './Arrow.svelte';
	import { BESTBOY_URL, GITHUB_URL } from './links.ts';
	import { fromTag, joined, localized, split } from './locale.ts';
	import { t } from './text.ts';

	const lang = $derived(page.data.ui.lang);
	const where = $derived(encodeURIComponent(`${BESTBOY_URL}${page.url.pathname}`));

	const closed = (): boolean => {
		try {
			return localStorage.getItem('hint') === 'closed';
		} catch {
			return false;
		}
	};

	// The first language the browser asks for that the page is in, down to the page's own.
	async function other(own: typeof lang, locales: readonly (typeof lang)[]) {
		const asked = navigator.languages.flatMap((tag) => fromTag(tag) ?? []);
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
	{#if lang !== 'en'}
		<div class={['notice', { under: offer }]} data-place="notice">
			<p class="wrap">
				{joined(lang, [t('notice.text'), ''])}<a
					href="{GITHUB_URL}/issues/new?template=translation.yml&language={lang}&where={where}"
					target="_blank"
					rel="noopener">{t('notice.link')}</a
				>
			</p>
		</div>
	{/if}
	{#if offer}
		<div class="notice" data-place="hint" lang={offer.code}>
			<p class="wrap">
				<a href={localized(offer.code, split(page.url.pathname).path)} hreflang={offer.code}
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

	.under {
		visibility: hidden;
	}

	.notice {
		border-bottom: 1px solid var(--frame);
		color: var(--fg-muted);
		font-size: 13px;
		line-height: 20px;
	}

	p {
		padding-block: 10px;
		text-wrap: pretty;
	}

	a {
		color: var(--fg-default);
		font-weight: 500;
		white-space: nowrap;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 3px;
	}

	[data-place='hint'] {
		position: absolute;
		z-index: 1;
		inset: 0 0 auto;
		display: grid;
		align-items: center;
		min-height: 100%;
	}

	[data-place='hint'] p {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	[data-place='hint'] a {
		display: flex;
		align-items: center;
		gap: 8px;
		white-space: normal;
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
		a:hover {
			text-decoration-color: var(--fg-default);
		}

		[data-place='hint'] a:hover :global(.ahead) {
			translate: 3px 0;
		}

		button:hover {
			background: var(--surface-hover);
			color: var(--fg-default);
		}
	}
</style>
