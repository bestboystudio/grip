<!-- Every page written in the schema of `schema.ts`, whatever its family: the crumbs, the title and its answer, a
     picture, the parts, the pages it lists, the questions, where to go next, and the download. A family differs by what
     its content holds, not by a component of its own. -->
<script lang="ts">
	import Arrow from './Arrow.svelte';
	import Cost from './Cost.svelte';
	import Ending from './Ending.svelte';
	import Facts from './Facts.svelte';
	import Head from './Head.svelte';
	import Inline from './Inline.svelte';
	import { BESTBOY_URL } from './links.ts';
	import Listing from './Listing.svelte';
	import { eased, joined, split } from './locale.ts';
	import Media from './Media.svelte';
	import { media } from './media.ts';
	import Picks from './Picks.svelte';
	import Questions from './Questions.svelte';
	import { compares, isExternal, metaTitle, plain, refOf, type Block, type Built, type Family, type Link, type Media as Picture } from './schema.ts';
	import { t } from './text.ts';

	let { page, family, links, crumbs, lists, dates, compared }: Built = $props();

	const self = $derived(crumbs.at(-1)?.href ?? '');
	const { lang, path } = $derived(split(self));
	const own = $derived(lists.find((list) => list.family === family));
	const hub = $derived(Boolean(own));
	const story = $derived((family === 'guides' || family === 'blog') && !hub);
	const byline = $derived(
		page.author && page.published
			? t('page.written', { author: t('page.author'), date: dates[page.published] ?? '' })
			: story
				? t('page.updated', { date: dates[page.updated] ?? '' })
				: undefined,
	);

	// Where to go next, one list a family, in the order the page names them, each once.
	const related = $derived(
		Map.groupBy(
			[...new Set([...(page.related ?? []), ...(page.audiences ?? []).map((audience) => refOf('for', audience))])].flatMap(
				(ref) => (links[ref] ? [{ ref, ...links[ref] }] : []),
			),
			({ ref }) => ref.split('/')[0] as Exclude<Family, 'home'>,
		),
	);

	// What shows of a long table, which its reader picks, and the cost bars follow.
	let shown = $derived(compares(page).find(({ start }) => start)?.start);

	const named = (ids: readonly string[]) =>
		ids.flatMap((id) => {
			const found = compared?.products[id];
			return found ? [{ ...found, id }] : [];
		});
	// A page that is itself a list of products.
	const listed = $derived(family === 'guides' || family === 'benchmark' ? named(compares(page)[0]?.products ?? []) : []);

	const bestboy = { '@type': 'Organization', name: 'Bestboy', url: BESTBOY_URL };
	const jsonld = $derived([
		{
			'@type': 'BreadcrumbList',
			itemListElement: crumbs.map(({ title, href }, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: title,
				item: `${BESTBOY_URL}${href}`,
			})),
		},
		...(story
			? [
					{
						'@type': 'Article',
						headline: page.title,
						description: page.description,
						url: `${BESTBOY_URL}${self}`,
						datePublished: page.published,
						dateModified: page.updated,
						author: page.author ? { '@type': 'Organization', name: page.author } : bestboy,
						publisher: bestboy,
					},
				]
			: []),
		...(family === 'glossary' && !hub
			? [
					{
						'@type': 'DefinedTerm',
						name: page.title,
						description: plain(page.lede),
						url: `${BESTBOY_URL}${self}`,
						inDefinedTermSet: `${BESTBOY_URL}${crumbs.at(-2)?.href}`,
					},
				]
			: []),
		...(listed.length > 2
			? [
					{
						'@type': 'ItemList',
						name: page.title,
						numberOfItems: listed.length,
						itemListElement: listed.map(({ id, name, url }, i) => ({
							'@type': 'ListItem',
							position: i + 1,
							name,
							url: links[`vs/${id}`] ? `${BESTBOY_URL}${links[`vs/${id}`]?.href}` : url,
						})),
					},
				]
			: []),
		...(page.faq
			? [
					{
						'@type': 'FAQPage',
						mainEntity: page.faq.map(({ question, answer }) => ({
							'@type': 'Question',
							name: question,
							acceptedAnswer: { '@type': 'Answer', text: plain(answer) },
						})),
					},
				]
			: []),
	]);

	// On a feature: Grip and every other product that states one of its keys, one a line.
	const others = $derived(page.others && compared ? table({ products: Object.keys(compared.products), keys: page.others }) : undefined);

	const site = (source: string): string => new URL(source).hostname.replace(/^www\./u, '');
	const wide = (body: readonly Block[]): boolean =>
		body.some(
			(block) =>
				typeof block === 'object' &&
				('table' in block || 'gallery' in block || 'cost' in block || ('compare' in block && block.compare.products.length > 1)),
		);

	// A `compare` block's rows and columns, and the line under it: the days its facts were read, and what its dash means
	// when a product states nothing on a key.
	function table({ products: ids, keys }: ReturnType<typeof compares>[number]) {
		const products = named(ids);
		const stated = keys.flatMap((key) => products.flatMap(({ facts }) => facts[key] ?? []));
		const days = stated.map(({ checked }) => checked).sort();
		const [from = '', to = ''] = [days[0], days.at(-1)].map((day) => dates[day ?? '']);
		return {
			products,
			rows: keys.map((key) => ({ key, label: compared?.labels[key] ?? key })),
			legend: joined(lang, [
				from === to ? t('compare.checked', { date: to }) : t('compare.between', { from, to }),
				...(stated.length < keys.length * products.length ? [t('compare.none')] : []),
			]),
		};
	}
</script>

<Head
	title={metaTitle(page)}
	description={page.description}
	{path}
	feed={family === 'blog' ? 'blog' : undefined}
	{jsonld}
/>

{#snippet text(value: string)}<Inline text={value} {links} />{/snippet}

{#snippet arrow(link: Link)}
	<a class="arrow-link" href={link.href} hreflang={link.hreflang}>{link.title}<span class="tail">&NoBreak;<Arrow class="ahead" /></span></a>
{/snippet}

{#snippet shot(picture: Picture, eager = false)}
	<figure>
		<Media {...media(picture.media)} alt={picture.alt} {eager} flat />
		{#if picture.caption}<figcaption>{@render text(picture.caption)}</figcaption>{/if}
	</figure>
{/snippet}

{#snippet from(source: string, checked: string)}
	<a class="from" href={source} rel="noopener">{t('page.checked', { site: site(source), date: dates[checked] ?? '' })}</a>
{/snippet}

{#snippet proof(source: string, checked: string)}
	{@const label = t('page.checked', { site: site(source), date: dates[checked] ?? '' })}
	<span class="tail">&NoBreak;<a class="source-arrow" href={source} rel="noopener" title={label} aria-label={label}><Arrow /></a></span>
{/snippet}

{#snippet draw(block: Block)}
	{#if typeof block === 'string'}
		<p>{@render text(block)}</p>
	{:else if 'list' in block}
		<ul class="lines">
			{#each block.list as item, i (i)}
				{#if typeof item === 'string'}
					<li>{@render text(item)}</li>
				{:else}
					<li>{@render text(item.text)}{@render proof(item.source, item.checked)}</li>
				{/if}
			{/each}
		</ul>
	{:else if 'steps' in block}
		<ol class="steps">
			{#each block.steps as step, i (i)}<li><span>{@render text(step)}</span></li>{/each}
		</ol>
	{:else if 'facts' in block}
		<dl class="facts">
			{#each block.facts as { label, value, source, checked }, i (i)}
				<div>
					<dt>{@render text(label)}</dt>
					<dd>{@render text(value)}{@render from(source, checked)}</dd>
				</div>
			{/each}
		</dl>
	{:else if 'compare' in block}
		{@const { products, rows, legend } = table(block.compare)}
		{#if products.length > 1}
			{#if block.compare.start && compared && shown}
				<Picks table={block.compare} {compared} bind:shown />
				<Facts {products} {rows} {shown} />
			{:else}
				<Facts {products} {rows} />
			{/if}
			<p class="legend">{legend}</p>
		{:else}
			<dl class="facts">
				{#each rows as { key, label } (key)}
					{@const fact = products[0]?.facts[key]}
					{#if fact}
						<div>
							<dt>{label}</dt>
							<dd>
								{fact.value}{#if fact.note}<small>{fact.note}</small>{/if}{@render from(fact.source, fact.checked)}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
	{:else if 'cost' in block}
		<Cost products={named(block.cost)} {shown} />
	{:else if 'gallery' in block}
		<div class="gallery">
			{#each block.gallery as picture, i (i)}{@render shot(picture)}{/each}
		</div>
	{:else if 'table' in block}
		{@const { head, rows, source, checked } = block.table}
		<!-- A wide table scrolls in its own box, which the keyboard can reach. -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="table" role="region" aria-label={joined(lang, head.map(plain), ', ')} tabindex="0">
			<table>
				<thead>
					<tr>{#each head as cell, i (i)}<th scope="col">{@render text(cell)}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each rows as row, i (i)}
						<tr>{#each row as cell, j (j)}<td>{@render text(eased(cell))}</td>{/each}</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if source && checked}{@render from(source, checked)}{/if}
	{:else if 'code' in block}
		<pre><code>{block.code}</code></pre>
	{:else if 'prompt' in block}
		<pre><code>{block.prompt}</code></pre>
	{:else if 'media' in block}
		{@render shot(block)}
	{:else if 'note' in block}
		<p class="note">{@render text(block.note)}</p>
	{:else if isExternal(block.link)}
		<a class="arrow-link" href={block.link} rel="noopener">{block.text}<span class="tail">&NoBreak;<Arrow class="ahead" /></span></a>
	{:else if links[block.link]}
		{@render arrow({ ...links[block.link], title: block.text } as Link)}
	{/if}
{/snippet}

<section class="wrap page-head" data-place="head">
	<nav class="kicker" aria-label={t('page.breadcrumb')}>
		{#each crumbs as { title, href, hreflang }, i (href)}
			{#if i < crumbs.length - 1}
				<a {href} {hreflang}>{title}</a><i aria-hidden="true">/</i>
			{:else}
				<span aria-current="page">{title}</span>
			{/if}
		{/each}
	</nav>
	<h1>{page.title}</h1>
	<p class="lede">{@render text(page.lede)}</p>
	{#if byline}<p class="checked">{byline}</p>{/if}
	{#if own && own.groups.length > 3}
		<nav class="contents" aria-label={t('page.contents')}>
			{#each own.groups as { id, title } (id)}<a href="#{family}-{id}">{title}</a>{/each}
		</nav>
	{/if}
	{#if page.media}<div class="shot">{@render shot(page.media, true)}</div>{/if}
</section>

<Listing {lists} {family} />

{#each page.sections as { id, title, body } (id)}
	<section {id} class="wrap page-part" aria-labelledby="{id}-title">
		<div class={['split', { wide: wide(body) }]}>
			<h2 id="{id}-title">{title}</h2>
			<div class="body">
				{#each body as block, i (i)}{@render draw(block)}{/each}
			</div>
		</div>
	</section>
{/each}

{#if others}
	<section id="others" class="wrap page-part" aria-labelledby="others-title">
		<div class="split wide">
			<h2 id="others-title">{t('others.title')}</h2>
			<div class="body">
				<p>{t('others.intro')}</p>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div class="table others" role="region" aria-labelledby="others-title" tabindex="0">
					<table>
						<thead>
							<tr>
								<td></td>
								{#each others.rows as { key, label } (key)}<th scope="col">{label}</th>{/each}
							</tr>
						</thead>
						<tbody>
							{#each others.products as { id, name, facts } (id)}
								<tr>
									<th scope="row">{name}</th>
									{#each others.rows as { key } (key)}
										{@const fact = facts[key]}
										<td>
											{#if fact}
												{fact.value}{#if fact.note}<small>{fact.note}{@render proof(fact.source, fact.checked)}</small>{:else}{@render proof(fact.source, fact.checked)}{/if}
											{:else}
												<span aria-hidden="true">-</span><span class="sr-only">{t('compare.missing')}</span>
											{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
				<p class="legend">{others.legend}</p>
			</div>
		</div>
	</section>
{/if}

{#if page.faq}<Questions faqs={page.faq} {links} title={t('page.questions')} />{/if}

{#if related.size}
	<section id="related" class="wrap page-part" aria-label={t('page.related')}>
		<div class="pair">
			{#each related as [name, pages] (name)}
				<div>
					<h2>{t(`nav.${name}`)}</h2>
					<ul>
						{#each pages as { ref, ...link } (ref)}<li>{@render arrow(link)}</li>{/each}
					</ul>
				</div>
			{/each}
		</div>
	</section>
{/if}

<Ending title={page.close ?? t('close.title')} />

<style>
	ul,
	ol {
		list-style: none;
	}

	/* The page's own name is the longest crumb, so it alone may take two lines, split evenly. */
	.kicker span {
		white-space: normal;
		text-wrap: balance;
	}

	/* A long hub's groups, under its lede. */
	.contents {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 20px;
		max-width: 840px;
		margin-top: 32px;
	}

	.contents a {
		color: var(--fg-secondary);
		font-size: 14px;
		line-height: 24px;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 3px;
	}

	.shot {
		margin-top: 48px;
	}

	figure {
		margin: 0;
	}

	figcaption {
		margin-top: 16px;
		color: var(--fg-muted);
		font-size: 13px;
		line-height: 1.55;
		text-wrap: pretty;
	}

	/* A part with its title beside its text, as the questions have theirs. A table takes the column's whole width. */
	.split {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: 20px 64px;
		align-items: baseline;
	}

	.wide {
		grid-template-columns: minmax(0, 1fr);
	}

	.body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 20px;
		color: var(--fg-muted);
		font-size: 16px;
		line-height: 1.65;
	}

	.body p {
		max-width: 640px;
		text-wrap: pretty;
	}

	.body p + p {
		margin-top: -4px;
	}

	.lines {
		margin-top: 0;
	}

	.steps {
		display: grid;
		gap: 14px;
		max-width: 640px;
		counter-reset: n;
	}

	.steps li {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr);
		gap: 16px;
		counter-increment: n;
		text-wrap: pretty;
	}

	.steps li::before {
		content: counter(n, decimal-leading-zero);
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 26.4px;
		font-variant-numeric: tabular-nums;
	}

	.facts div {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
		gap: 2px 24px;
		padding: 14px 0;
		border-top: 1px solid var(--border-subtle);
		font-size: 15px;
		line-height: 24px;
	}

	.facts div:first-child {
		padding-top: 0;
		border-top: 0;
	}

	dt {
		color: var(--fg-default);
		font-weight: 500;
	}

	dd small,
	td small {
		text-wrap: balance;
		display: block;
		font-size: 13px;
		line-height: 20px;
	}

	.body .legend {
		margin-top: 0;
		color: var(--fg-faint);
		font-size: 12px;
		line-height: 18px;
	}

	/* Three pictures a row at the page's full width, two on a phone. */
	.gallery {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, max(148px, 28%)), 1fr));
		gap: 28px 24px;
	}

	.gallery figcaption {
		margin-top: 10px;
	}

	.from {
		display: block;
		width: fit-content;
		margin-top: 2px;
		color: var(--fg-faint);
		font-size: 12px;
		line-height: 18px;
		text-decoration-color: var(--border-default);
		text-underline-offset: 3px;
	}

	/* Room for the touch area of an arrow at its edge, which would scroll it by a few pixels, and for its focus ring. */
	.table {
		margin-inline: -8px;
		padding-inline: 8px;
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 14px;
		line-height: 22px;
	}

	th,
	td {
		min-width: 112px;
		padding: 12px 24px 12px 0;
		border-top: 1px solid var(--border-subtle);
		text-align: left;
		vertical-align: top;
		text-wrap: pretty;
	}

	th:last-child,
	td:last-child {
		padding-right: 0;
	}

	th {
		border-top: 0;
		padding-top: 0;
		color: var(--fg-secondary);
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 400;
	}

	td:first-child,
	tbody th {
		color: var(--fg-default);
	}

	/* What the others do: a product a line, its name beside what it states. */
	.others thead td {
		border-top: 0;
		padding-top: 0;
	}

	.others tbody th {
		width: 30%;
		padding-top: 12px;
		border-top: 1px solid var(--border-subtle);
		font-family: inherit;
		font-size: inherit;
		font-weight: 500;
	}

	.note,
	pre {
		max-width: 640px;
		margin: 0;
		padding: 14px;
		border-radius: 10px;
		background: var(--surface-well);
		box-shadow: inset 0 0 0 0.5px var(--border-default);
		font-size: 15px;
	}

	pre {
		overflow-x: auto;
		font-size: 13px;
		line-height: 20px;
	}

	pre code {
		font-size: inherit;
	}

	/* On the edges of the parts above it. */
	.pair {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: 40px 64px;
	}

	.pair h2 {
		font-size: 17px;
		line-height: 1.4;
		letter-spacing: -0.01em;
	}

	.pair ul {
		display: grid;
		gap: 10px;
		margin-top: 16px;
	}

	.pair .arrow-link {
		color: var(--fg-secondary);
		font-weight: 500;
	}

	@media (hover: hover) and (pointer: fine) {
		.contents a:hover,
		.from:hover,
		.pair .arrow-link:hover {
			color: var(--fg-default);
		}
	}

	@media (max-width: 1023px) {
		.split {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 859px) {
		.shot {
			margin-top: 36px;
		}

		/* A long word breaks at a syllable before it makes the table scroll. */
		th,
		td {
			hyphens: auto;
			hyphenate-limit-chars: 14 5 5;
		}
	}

	@media (max-width: 699px) {
		.pair {
			grid-template-columns: minmax(0, 1fr);
		}

		th,
		td {
			padding-right: 16px;
		}
	}
</style>
