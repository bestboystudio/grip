<!-- What changed in each release, newest first (`releases` of `src/content`): its version and day beside it, a headline,
     a line per change, and for the ones worth seeing, a silent clip lying flat on the page, or a screenshot before and
     after the change. -->
<script lang="ts">
	import { asset } from '$app/paths';
	import Compare from '#lib/Compare.svelte';
	import Head from '#lib/Head.svelte';
	import Inline from '#lib/Inline.svelte';
	import Media from '#lib/Media.svelte';
	import { metaTitle } from '#lib/schema.ts';
	import { t } from '#lib/text.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const file = (name: string): string => asset(`media/changelog-${name}` as 'media/loupe.webp');
</script>

<Head title={metaTitle(data.page)} description={data.page.description} path="/changelog" feed="changelog" />

<section class="wrap head" data-place="changelog">
	<p class="kicker">{t('nav.changelog')}</p>
	<h1>{data.page.title} <span>{data.page.lede}</span></h1>
</section>

<div class="wrap" data-place="releases">
	{#each data.releases as { version, date, day, lang, title, clip, compare, notes } (version)}
		<article class="release" id="v{version}" {lang}>
			<div class="meta">
				<a class="version" href="#v{version}">{version}</a>
				<time datetime={date}>{day}</time>
			</div>
			<div class="notes">
				<h2>{title}</h2>
				{#if clip}
					<div class="clip">
						<Media
							clip={{ src: file(`${version}.mp4`), still: file(`${version}.webp`) }}
							width={1920}
							height={1080}
							r={32}
							alt={clip}
							flat
						/>
					</div>
				{:else if compare}
					<div class="clip">
						<Compare
							before={file(`${version}-before.webp`)}
							after={file(`${version}-after.webp`)}
							width={1440}
							height={810}
							r={24}
							alt={[compare.before, compare.after]}
							split={compare.split}
						/>
					</div>
				{/if}
				{#if notes.length > 1}
					<ul>
						{#each notes as note, i (i)}<li><Inline text={note} /></li>{/each}
					</ul>
				{:else}
					<p class="line"><Inline text={notes[0] ?? ''} /></p>
				{/if}
			</div>
		</article>
	{/each}
</div>

<style>
	.head {
		padding-block: 96px 64px;
	}

	.kicker {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 28px;
		color: var(--fg-secondary);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.kicker::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--border-default);
	}

	h1 {
		font-size: clamp(34px, 4.6vw, 52px);
		font-weight: 550;
		line-height: 1.06;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}

	h1 span {
		display: block;
		color: var(--fg-faint);
	}

	.release {
		position: relative;
		display: grid;
		grid-template-columns: 200px minmax(0, 1fr);
		gap: 16px 64px;
		padding-block: 56px;
	}

	.release::before {
		content: '';
		position: absolute;
		z-index: 1;
		top: -4px;
		left: 50%;
		width: 100vw;
		height: 9px;
		margin-left: -50vw;
		background: var(--crosses);
		background-repeat: no-repeat;
		pointer-events: none;
	}

	.release:last-child {
		padding-bottom: 96px;
	}

	.meta {
		position: sticky;
		top: calc(var(--strip) + var(--bar-h) + 32px);
		align-self: start;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.version {
		width: fit-content;
		color: var(--fg-default);
		font-family: var(--mono);
		font-size: 20px;
		font-weight: 500;
		line-height: 28px;
		letter-spacing: -0.02em;
		text-decoration: none;
	}

	time {
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.notes {
		max-width: 720px;
	}

	h2 {
		font-size: 26px;
		font-weight: 550;
		line-height: 1.2;
		letter-spacing: -0.025em;
		text-wrap: balance;
	}

	.clip {
		margin-top: 24px;
	}

	ul {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-top: 20px;
		list-style: none;
	}

	li,
	.line {
		color: var(--fg-muted);
		font-size: 15px;
		line-height: 1.6;
		text-wrap: pretty;
	}

	.line {
		margin-top: 12px;
	}

	@media (hover: hover) and (pointer: fine) {
		.version:hover {
			color: var(--brand);
		}
	}

	@media (max-width: 859px) {
		.head {
			padding-block: 72px 48px;
		}

		.release {
			grid-template-columns: minmax(0, 1fr);
			padding-block: 44px;
		}

		.release:last-child {
			padding-bottom: 72px;
		}

		.meta {
			position: static;
			flex-direction: row;
			align-items: baseline;
			gap: 12px;
		}
	}
</style>
