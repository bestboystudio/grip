<!-- What the years ahead cost, a `cost` block of a page (src/lib/schema.ts): one bar for each way to pay for the
     `products` (their `plans` in the store of facts), all on one scale, the most any of them costs in five years, so a
     bar grows as the years do. Where a visitor picks what a table shows, `shown` follows the pick: a bar keeps its
     length while others come and go, and each row slides open or shut. Each name links to the price it was read from,
     and under the bars stands how a price was worked out where its maker does not state it. The page is built at
     three years, so the bars are there before any script runs. -->
<script lang="ts">
	import { quintOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { slide } from 'svelte/transition';
	import { page } from '$app/state';
	import { over } from './benchmark.ts';
	import type { Compared } from './schema.ts';

	type Props = { products: readonly (Compared & Readonly<{ id: string }>)[]; shown?: readonly string[] };

	let { products, shown }: Props = $props();

	const MAX = 5;
	const id = $props.id();
	let years = $state(3);

	const all = $derived(
		products.flatMap((product) => (product.plans ?? []).map((plan) => ({ product, plan, free: over(plan, MAX) === 0 }))),
	);
	const rows = $derived(all.filter(({ product }) => shown?.includes(product.id) ?? true));
	const top = $derived(Math.max(1, ...all.map(({ plan }) => over(plan, MAX))));
	// quintOut is the curve of `--ease`, cubic-bezier(0.22, 1, 0.36, 1).
	const fold = $derived({ duration: prefersReducedMotion.current ? 0 : 240, easing: quintOut });
	const lang = $derived(page.data.ui.lang);
	// The sign first in every language, as the makers write the prices beside the sums.
	const dollars = (amount: number) => `$${amount.toLocaleString(lang, { maximumFractionDigits: 0 })}`;
	const span = $derived(years.toLocaleString(lang, { style: 'unit', unit: 'year', unitDisplay: 'long' }));
</script>

<div class="row">
	<label for={id}>{span}</label>
	<input {id} type="range" min="1" max={MAX} step="1" bind:value={years} />
</div>
<dl>
	{#each rows as { product, plan, free } (`${product.id} ${plan.how}`)}
		<div class="row" transition:slide={fold}>
			<dt>
				<a href={product.facts.price?.source} rel="noopener">{product.name}</a>
				<small>{plan.how}</small>
			</dt>
			<dd class="bar" class:free style:--part={over(plan, years) / top} aria-hidden="true"><i></i></dd>
			<dd class="sum" class:free>{dollars(over(plan, years))}</dd>
		</div>
	{/each}
</dl>
{#each new Set(rows.flatMap(({ plan }) => plan.fine ?? [])) as fine (fine)}
	<p class="fine-print">{fine}</p>
{/each}

<style>
	/* A row a grid of its own, on the same columns, so it can slide open and shut, and the slider starts where the bars do. */
	.row {
		display: grid;
		grid-template-columns: 240px minmax(0, 1fr) 96px;
	}

	label {
		font-size: 15px;
		font-weight: 550;
		font-variant-numeric: tabular-nums;
	}

	input {
		grid-column: 2 / -1;
		align-self: center;
		width: 220px;
		max-width: 100%;
		margin: 0;
		accent-color: var(--fg-default);
	}

	dl .row {
		border-top: 1px solid var(--border-subtle);
	}

	dt,
	dd {
		padding-block: 13px;
	}

	/* A long plan name keeps clear of its bar. */
	dt {
		padding-right: 16px;
		font-size: 14px;
		font-weight: 500;
		line-height: 20px;
	}

	dt a {
		text-decoration: none;
	}

	small {
		display: block;
		color: var(--fg-muted);
		font-size: 12px;
		font-weight: 400;
		line-height: 18px;
		text-wrap: balance;
	}

	.bar {
		display: flex;
		align-items: center;
	}

	.bar i {
		display: block;
		width: max(2px, calc(var(--part) * 100%));
		height: 8px;
		border-radius: 4px;
		background: var(--border-strong);
		transition: width 320ms var(--ease);
	}

	.sum {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		font-size: 15px;
		font-weight: 550;
		font-variant-numeric: tabular-nums;
	}

	.free i {
		background: var(--success);
	}

	.free.sum {
		color: var(--success);
	}

	@media (hover: hover) and (pointer: fine) {
		dt a:hover {
			color: var(--brand);
		}
	}

	@media (max-width: 1023px) {
		.row {
			grid-template-columns: 150px minmax(0, 1fr) 76px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bar i {
			transition: none;
		}
	}
</style>
