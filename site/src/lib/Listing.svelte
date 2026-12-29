<!-- The pages a hub or an audience lists (`List` in `schema.ts`): each group's heading beside its pages, a line each with
     its title, what it is about, and an arrow. A list of another family says whose it is over each heading. -->
<script lang="ts">
	import Arrow from './Arrow.svelte';
	import type { Family, List } from './schema.ts';
	import { t } from './text.ts';

	let { lists, family }: { lists: readonly List[]; family?: Family } = $props();
</script>

{#each lists as { family: listed, groups } (listed)}
	{@const name = t(`nav.${listed as Exclude<Family, 'home'>}`)}
	{#each groups as { id, title, pages } (id)}
		<section id="{listed}-{id}" class="wrap page-part" aria-labelledby="{listed}-{id}-title">
			<div class="group">
				<div class="heading">
					{#if title && listed !== family}<p>{name}</p>{/if}
					<h2 id="{listed}-{id}-title">{title ?? name}</h2>
				</div>
				<ul>
					{#each pages as { title, href, hreflang, description } (href)}
						<li>
							<h3><a class="arrow-link" {href} {hreflang}>{title}<span class="tail">&NoBreak;<Arrow class="ahead" /></span></a></h3>
							<p>{description}</p>
						</li>
					{/each}
				</ul>
			</div>
		</section>
	{/each}
{/each}

<style>
	/* On the columns of the page's other parts. */
	.group {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: 20px 64px;
		align-items: start;
	}

	.heading p {
		margin-bottom: 10px;
		color: var(--fg-secondary);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	ul {
		list-style: none;
	}

	li {
		position: relative;
		padding-block: 18px;
	}

	/* The first title stands on the line of the heading beside it. */
	li:first-child {
		padding-top: 3px;
	}

	li:last-child {
		padding-bottom: 0;
	}

	li + li {
		border-top: 1px solid var(--border-default);
	}

	h3 {
		font-size: 17px;
		line-height: 24px;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}

	.arrow-link {
		font-size: inherit;
	}

	.arrow-link :global(.ahead) {
		margin-left: 10px;
	}

	/* The whole line opens the page. */
	.arrow-link::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	li p {
		max-width: 560px;
		margin-top: 4px;
		color: var(--fg-muted);
		font-size: 15px;
		line-height: 1.6;
		text-wrap: pretty;
	}

	/* A long group keeps its heading in sight. */
	@media (min-width: 1024px) {
		.heading {
			position: sticky;
			top: calc(var(--strip) + var(--bar-h) + 32px);
		}
	}

	@media (max-width: 1023px) {
		.group {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
