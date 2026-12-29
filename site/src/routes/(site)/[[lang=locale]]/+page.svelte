<!-- Grip's landing page: the hero shows Grip's editor playing a take and what people say about theirs, then beat by beat how a
     take becomes one (auto-zoom, captions, the editor, the look, capture, presenting, how fast it opens, export), the bugs it
     designs out, why it is safe to rely on, the questions, and the close. The words are in `src/content`, and every
     claim and number comes from the README and the guide. -->
<script lang="ts">
	import Arrow from '#lib/Arrow.svelte';
	import BeatLabel, { type Beat } from '#lib/BeatLabel.svelte';
	import Cells from '#lib/Cells.svelte';
	import Closing from '#lib/Closing.svelte';
	import Faq from '#lib/Faq.svelte';
	import FeatureRow from '#lib/FeatureRow.svelte';
	import GitHubIcon from '#lib/GitHubIcon.svelte';
	import { still } from '#lib/Editor.svelte';
	import Head from '#lib/Head.svelte';
	import Hero from '#lib/Hero.svelte';
	import Media, { clip } from '#lib/Media.svelte';
	import Quotes from '#lib/Quotes.svelte';
	import { reveal } from '#lib/reveal.ts';
	import SectionHeading from '#lib/SectionHeading.svelte';
	import StageLight from '#lib/StageLight.svelte';
	import { BESTBOY_URL, DOWNLOAD_URL, GITHUB_URL, LICENSE_URL } from '#lib/links.ts';
	import { docHref } from '#lib/nav.ts';
	import { media } from '#lib/media.ts';
	import { metaTitle } from '#lib/schema.ts';
	import { t } from '#lib/text.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const home = $derived(data.page);

	const BEATS = [
		'love',
		'how',
		'zoom',
		'captions',
		'editor',
		'look',
		'capture',
		'present',
		'speed',
		'export',
		'agents',
		'bugs',
		'open',
		'faq',
		'start',
	] as const;

	const beat = (id: (typeof BEATS)[number], kicker?: string): Beat => ({
		n: BEATS.indexOf(id) + 1,
		total: BEATS.length,
		...(kicker ? { kicker } : {}),
	});

	$effect(reveal);

	// Grip opens in 8 ms; each bar sets that against a familiar moment, drawn to scale.
	const SPEEDS = [8, 20, 100, 800];
	const speed = $derived(home.speed.rows.map((row, i) => ({ ...row, ms: SPEEDS[i] ?? 0 })));
	const longest = Math.max(...SPEEDS);

	// The formats clip's three windows, in its pixels: strip.html at 2x, cropped to them. The page shows only the
	// windows, on its own stage, with their labels in its own type.
	const STRIP = [76, 72, 2406, 688] as const;
	const formats = [
		{ ratio: '16:9', where: 'YouTube', x: 0, width: 1224, icon: [16, 11] },
		{ ratio: '1:1', where: 'LinkedIn', x: 1278, width: 688, icon: [12, 12] },
		{ ratio: '9:16', where: 'Reels', x: 2018, width: 388, icon: [9, 14] },
	] as const;
	const WINDOW_RADIUS = 16;
	const windowsMask = `url("data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STRIP[2]} ${STRIP[3]}">${formats
			.map(({ x, width }) => `<rect x="${x}" width="${width}" height="${STRIP[3]}" rx="${WINDOW_RADIUS}"/>`)
			.join('')}</svg>`,
	)}")`;
	let formatWindows = $state<HTMLElement[]>([]);
	let formatsLit = $state(false);

	// What search engines and assistants read: the app, free, and the questions above word for word. No rating or
	// review: Grip has none to cite.
	const jsonld = $derived([
		{
			'@type': 'SoftwareApplication',
			name: 'Grip',
			description: home.description,
			url: `${BESTBOY_URL}${data.ui.hubs.home?.href}`,
			downloadUrl: DOWNLOAD_URL,
			operatingSystem: 'macOS 15 or later',
			processorRequirements: 'Apple silicon',
			applicationCategory: 'MultimediaApplication',
			offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
			license: LICENSE_URL,
			isAccessibleForFree: true,
			publisher: { '@type': 'Organization', name: 'Bestboy', url: BESTBOY_URL },
			sameAs: [GITHUB_URL],
		},
		{
			'@type': 'FAQPage',
			mainEntity: home.faq.questions.map(({ question, answer }) => ({
				'@type': 'Question',
				name: question,
				acceptedAnswer: { '@type': 'Answer', text: answer },
			})),
		},
	]);
</script>

<Head title={metaTitle(home)} description={home.description} path="" {jsonld} />

<!-- The hero editor's still, which shows until its take plays. -->
<svelte:head>
	<link rel="preload" as="image" href={still} fetchpriority="high" />
</svelte:head>

<div class="first">
	<Hero {...home.hero} tested={data.ui.lang === 'en'}>
		<div class="actions">
			<a class="button primary" href={DOWNLOAD_URL}>
				{@render apple()}
				{t('cta.download')}
			</a>
			<a class="button secondary" href={GITHUB_URL}>
				<GitHubIcon size={16} />
				{t('cta.star')}
			</a>
		</div>
	</Hero>
</div>

<SectionHeading
	id="love"
	beat={beat('love', home.love.kicker)}
	split
	title={home.love.title}
	quiet={home.love.quiet}
	description={home.love.description}
>
	{#snippet after()}
		<Quotes quotes={home.love.quotes} />
	{/snippet}
</SectionHeading>

<SectionHeading
	id="how"
	beat={beat('how', home.how.kicker)}
	split
	title={home.how.title}
	quiet={home.how.quiet}
	description={home.how.description}
>
	{#snippet after()}
		<Cells items={home.how.cells} ordered />
	{/snippet}
</SectionHeading>

<FeatureRow
	id="zoom"
	beat={beat('zoom', home.zoom.kicker)}
	title={home.zoom.title}
	body={home.zoom.body}
	href={docHref('polished-by-default')}
	linkLabel={home.zoom.more}
	checks={home.zoom.checks}
>
	<Media {...media('loupe')} alt={home.zoom.alt} />
</FeatureRow>

<FeatureRow
	id="captions"
	beat={beat('captions', home.captions.kicker)}
	mirrored
	title={home.captions.title}
	body={home.captions.body}
	href={docHref('polished-by-default')}
	linkLabel={home.captions.more}
	checks={home.captions.checks}
>
	<Media {...media('captions')} alt={home.captions.alt} />
</FeatureRow>

<FeatureRow
	id="editor"
	beat={beat('editor', home.editor.kicker)}
	title={home.editor.title}
	body={home.editor.body}
	href={docHref('edit-a-video-like-a-doc')}
	linkLabel={home.editor.more}
	checks={home.editor.checks}
>
	<Media {...media('editor')} alt={home.editor.alt} />
</FeatureRow>

<FeatureRow
	id="look"
	beat={beat('look', home.look.kicker)}
	mirrored
	title={home.look.title}
	body={home.look.body}
	href={docHref('make-it-yours')}
	linkLabel={home.look.more}
	checks={home.look.checks}
>
	<Media {...media('macbook')} alt={home.look.alt} />
</FeatureRow>

<FeatureRow
	id="capture"
	beat={beat('capture', home.capture.kicker)}
	title={home.capture.title}
	body={home.capture.body}
	href={docHref('capture-in-one-keystroke')}
	linkLabel={home.capture.more}
	checks={home.capture.checks}
>
	<Media {...media('capture')} alt={home.capture.alt} />
</FeatureRow>

<FeatureRow
	id="present"
	beat={beat('present', home.present.kicker)}
	mirrored
	title={home.present.title}
	body={home.present.body}
	href={docHref('present-on-a-call')}
	linkLabel={home.present.more}
	checks={home.present.checks}
>
	<Media {...media('present')} alt={home.present.alt} />
</FeatureRow>

<section id="speed" class="beat flush" aria-labelledby="speed-title">
	<div class="wrap">
		<BeatLabel {...beat('speed', home.speed.kicker)} />
		<div class="speed">
			<p class="reading rise">
				<span class="ms"><span class="eight">8</span><span class="unit">ms</span></span>
				<span class="from">{home.speed.from}</span>
			</p>
			<div class="rise">
				<h2 id="speed-title">
					<span>{home.speed.title}</span>
				</h2>
				<p class="sub">{home.speed.description}</p>
			</div>
		</div>
		<figure class="chart">
			<figcaption class="rise">{home.speed.chart}</figcaption>
			<ul>
				{#each speed as row, index (row.name)}
					<li class={['rise', { grip: index === 0 }]} style:--share={row.ms / longest}>
						<span class="who"><span class="name">{row.name}</span> {row.note}</span>
						<span class="track">
							<span class="bar" aria-hidden="true"></span>
							{row.ms} ms
						</span>
					</li>
				{/each}
			</ul>
		</figure>
	</div>
</section>

<SectionHeading
	id="export"
	beat={beat('export', home.export.kicker)}
	split
	title={home.export.title}
	quiet={home.export.quiet}
	description={home.export.description}
>
	{#snippet after()}
		<div class="formats">
			<StageLight side="right" casters={formatWindows} bind:lit={formatsLit} />
			<div class={['strip', 'rise', { lit: formatsLit }]} style:--windows={windowsMask}>
				<ul aria-hidden="true">
					{#each formats as { ratio, where, x, width, icon }, index (ratio)}
						<li style:left="{(x / STRIP[2]) * 100}%" style:width="{(width / STRIP[2]) * 100}%">
							<span
								class="window"
								bind:this={formatWindows[index]}
								style:aspect-ratio="{width} / {STRIP[3]}"
								style:border-radius="{(WINDOW_RADIUS / width) * 100}% / {(WINDOW_RADIUS / STRIP[3]) * 100}%"
							></span>
							<span class="label">
								<i style:width="{icon[0]}px" style:height="{icon[1]}px"></i>{ratio}
								<span class="where">{where}</span>
							</span>
						</li>
					{/each}
				</ul>
				<Media
					clip={clip('formats')}
					width={2560}
					height={880}
					crop={STRIP}
					r={WINDOW_RADIUS}
					alt={home.export.alt}
				/>
			</div>
		</div>
	{/snippet}
</SectionHeading>

<SectionHeading
	id="agents"
	beat={beat('agents', home.agents.kicker)}
	split
	title={home.agents.title}
	quiet={home.agents.quiet}
	description={home.agents.description}
>
	<a class="arrow-link more" href={data.ui.hubs.agents?.href} hreflang={data.ui.hubs.agents?.hreflang}>
		{home.agents.more}<span class="tail">&NoBreak;<Arrow class="ahead" /></span>
	</a>
	{#snippet after()}
		<Cells items={home.agents.cells} />
	{/snippet}
</SectionHeading>

<SectionHeading
	id="bugs"
	beat={beat('bugs', home.bugs.kicker)}
	split
	title={home.bugs.title}
	quiet={home.bugs.quiet}
	description={home.bugs.description}
>
	{#snippet after()}
		<Cells items={home.bugs.cells} ordered four />
	{/snippet}
</SectionHeading>

<SectionHeading
	id="open"
	beat={beat('open')}
	title={home.open.title}
	quiet={home.open.quiet}
>
	<div class="buttons">
		<a class="button secondary small" href={GITHUB_URL}>
			<GitHubIcon size={14} />
			{t('cta.star')}
		</a>
		<a class="button secondary small" href="{GITHUB_URL}/blob/main/AGENTS.md">{home.open.rules}</a>
	</div>
	{#snippet after()}
		<Cells items={home.open.cells} />
	{/snippet}
</SectionHeading>

<Faq
	beat={beat('faq')}
	title={home.faq.title}
	faqs={home.faq.questions}
	another={home.faq.another}
	ask={home.faq.ask}
/>

<Closing
	beat={beat('start')}
	title={home.start.title}
	sub={home.start.description}
>
	<div class="close-actions rise">
		<div class="actions">
			<a class="button primary" href={DOWNLOAD_URL}>
				{@render apple()}
				{t('cta.download')}
			</a>
			<a class="button secondary" href={docHref()}>{t('cta.docs')}</a>
		</div>
		<p class="fine">{#each home.start.fine as line, i (line)}{i ? ' ' : ''}<span>{line}</span>{/each}</p>
	</div>
</Closing>

{#snippet apple()}
	<svg
		class="apple"
		viewBox="4 3.1 14.8 18.2"
		width="13"
		height="16"
		aria-hidden="true"
		fill="currentColor"
	>
		<path
			d="M16.37 12.73c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.97.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74s1.78.74 3 .72c1.24-.02 2.02-1.12 2.78-2.23.88-1.28 1.24-2.52 1.26-2.58-.03-.01-2.4-.92-2.42-3.69ZM14.1 5.98c.63-.77 1.06-1.83.94-2.89-.91.04-2.02.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28Z"
		/>
	</svg>
{/snippet}

<style>
	.apple {
		translate: 0 -1.5px;
	}

	/* Room for the offer of another language, which lies over the top of an English page (`Notice.svelte`). */
	.first {
		padding-top: 16px;
	}

	.actions {
		--rise: 3px;
		--blur: 8px;
		--duration: 1300ms;
		--delay: 300ms;
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	.fine {
		--rise: 3px;
		--blur: 8px;
		--duration: 1300ms;
		--delay: 300ms;
		margin-top: 16px;
		margin-left: -0.6em;
		clip-path: inset(-1em -1em -1em 0.6em);
		color: var(--fg-muted);
		font-size: 13px;
		line-height: 1.55;
		text-wrap: balance;
	}

	/* Each item leads with its dot, and the line starts one dot early behind the clip, so no line starts or ends on a
	   dot however the items wrap. */
	.fine span {
		white-space: nowrap;
	}

	.fine span::before {
		content: '·';
		display: inline-block;
		width: 0.6em;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 12px;
	}

	.more {
		margin-top: 20px;
	}

	.flush {
		padding-bottom: 0;
	}

	.speed {
		display: grid;
		grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
		gap: 32px 80px;
		align-items: center;
	}

	.reading {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	/* The page's one poster numeral, painted like the quotes' marks, with no light behind it. No letter-spacing: it would
	   narrow the 8's box past its ink, and the paint, clipped to that box, would cut its right side. */
	.ms {
		display: flex;
		align-items: baseline;
		gap: 0.02em;
		margin: -0.06em 0 -0.1em -0.05em;
		font-size: clamp(160px, 22vw, 300px);
		font-weight: 550;
		line-height: 1;
	}

	.eight {
		background: var(--painting);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}

	.unit {
		color: var(--fg-faint);
		font-size: 0.32em;
		letter-spacing: -0.03em;
	}

	.from {
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.speed h2 {
		font-size: clamp(34px, 4.6vw, 52px);
		font-weight: 550;
		line-height: 1.06;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}

	.speed h2 span {
		display: block;
	}

	.sub {
		max-width: 560px;
		margin-top: 20px;
		color: var(--fg-muted);
		font-size: 18px;
		line-height: 1.55;
		text-wrap: pretty;
	}

	.chart {
		margin: 72px calc(-1 * max(var(--pad), env(safe-area-inset-left))) 0;
		padding: 40px max(var(--pad), env(safe-area-inset-left));
		border-top: 1px solid var(--frame);
	}

	figcaption {
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 24px;
	}

	.chart ul {
		display: grid;
		gap: 20px;
		margin-top: 28px;
		list-style: none;
	}

	.chart li {
		display: grid;
		grid-template-columns: 200px minmax(0, 1fr);
		gap: 8px 24px;
		align-items: center;
	}

	.who {
		display: flex;
		flex-direction: column;
		gap: 2px;
		color: var(--fg-faint);
		font-size: 13px;
		line-height: 1.4;
	}

	.name {
		color: var(--fg-muted);
		font-size: 17px;
		font-weight: 550;
		letter-spacing: -0.01em;
	}

	.track {
		display: flex;
		align-items: center;
		gap: 14px;
		color: var(--fg-muted);
		font-family: var(--mono);
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}

	/* To scale against the longest moment, which ends with its value at the edge. The floor only keeps Grip's sliver
	   visible on a phone, where a wider one would draw it as long as the hummingbird's. */
	.bar {
		flex: none;
		width: max(3px, calc((100% - 6ch - 14px) * var(--share)));
		height: 10px;
		border-radius: 3px;
		background: var(--border-default);
	}

	.grip .name,
	.grip .track {
		color: var(--fg-default);
	}

	.grip .bar {
		height: 14px;
		background: var(--painting);
	}

	/* The formats stand on a lit stage like the features' windows, across the whole column. */
	.formats {
		position: relative;
		margin: 72px calc(-1 * max(var(--pad), env(safe-area-inset-left))) 0;
		padding: 64px max(var(--pad), env(safe-area-inset-left));
		border-top: 1px solid var(--frame);
	}

	.strip {
		position: relative;
		max-width: 1120px;
		margin: 0 auto;
		padding-bottom: 40px;
	}

	/* The clip shows only its windows; the stage shows between them. */
	.strip :global(.frame) {
		mask: var(--windows) 0 0 / 100% 100% no-repeat;
	}

	/* Each window's ring and shadow sit under the clip, so a shadow never falls on the window beside it. */
	.strip ul {
		position: absolute;
		inset: 0;
		list-style: none;
	}

	.strip li {
		position: absolute;
		top: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;
	}

	.window {
		width: 100%;
		box-shadow:
			0 0 0 1px var(--ring-faint),
			0 2px 4px rgb(0 0 0 / 0.08),
			0 32px 64px -24px rgb(0 0 0 / 0.45);
	}

	/* Lit, the stage draws the windows' long shadows, which a CSS shadow draws in steps. */
	.lit .window {
		box-shadow:
			0 0 0 1px var(--ring-faint),
			0 2px 4px rgb(0 0 0 / 0.08);
	}

	.label {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--fg-default);
		font-family: var(--mono);
		font-size: 13px;
		line-height: 20px;
		white-space: nowrap;
	}

	.label i {
		box-sizing: border-box;
		border: 1.5px solid var(--fg-muted);
		border-radius: 3px;
	}

	.where {
		color: var(--fg-muted);
	}

	@media (max-width: 1023px) {
		.chart {
			margin-top: 48px;
			padding-block: 32px;
		}

		.formats {
			margin-top: 48px;
			padding-block: 40px;
		}
	}

	@media (max-width: 859px) {
		.sub {
			font-size: 17px;
		}

		.speed {
			grid-template-columns: minmax(0, 1fr);
			gap: 32px;
		}
	}

	@media (max-width: 559px) {
		.chart li {
			grid-template-columns: minmax(0, 1fr);
		}

		.formats {
			padding: 32px 12px;
		}

		/* The 9:16 window is too narrow here for its platform beside its ratio. */
		.where {
			display: none;
		}

		.strip {
			padding-bottom: 32px;
		}

		.strip li {
			gap: 12px;
		}
	}
</style>
