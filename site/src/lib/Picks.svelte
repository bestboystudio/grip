<!-- What shows of a table too wide to read at once, a `compare` block with a `start` (src/lib/schema.ts): quick picks by
     what people search for, then a toggle for each product. Every product is in the page; the rest only hide, and the
     last one shown stays. The pick is kept in the page's address, and since the page is built before anyone asks for
     it, a shared pick is read once it runs. -->
<script lang="ts">
	import { replaceState } from '$app/navigation';
	import { onMount } from 'svelte';
	import { keep, picked, type Group } from './benchmark.ts';
	import type { Block, Built } from './schema.ts';
	import { t } from './text.ts';

	type Props = {
		table: Extract<Block, { compare: unknown }>['compare'];
		compared: NonNullable<Built['compared']>;
		shown: readonly string[];
	};

	let { table, compared, shown = $bindable() }: Props = $props();

	onMount(() => {
		shown = picked(location.search, table);
	});

	// In the table's order, whatever order they were pressed in.
	function show(ids: readonly string[]) {
		shown = table.products.filter((id) => ids.includes(id));
		replaceState(`${location.pathname}${keep(shown, location.search, table)}${location.hash}`, {});
	}

	// A quick pick shows exactly its group, and is pressed while the table shows that group and no other product.
	const quick = $derived([
		{ id: 'all', label: t('pick.all', { count: String(table.products.length) }), ids: table.products },
		...Object.entries(compared.groups ?? {}).map(([id, ids]) => ({ id, label: t(`pick.${id as Group}`), ids })),
	]);
	const only = (ids: readonly string[]): boolean => ids.length === shown.length && ids.every((id) => shown.includes(id));
</script>

<div>
	<div class="pick quick" role="group" aria-label={t('pick.groups')}>
		<span>{t('pick.show')}</span>
		{#each quick as { id, label, ids } (id)}
			<button type="button" aria-pressed={only(ids)} onclick={() => show(ids)}>{label}</button>
		{/each}
	</div>
	<div class="pick" role="group" aria-label={t('pick.products')}>
		{#each table.products as id (id)}
			<button
				type="button"
				aria-pressed={shown.includes(id)}
				disabled={shown.length === 1 && shown.includes(id)}
				onclick={() => show(shown.includes(id) ? shown.filter((other) => other !== id) : [...shown, id])}
				>{compared.products[id]?.name}</button
			>
		{/each}
	</div>
</div>

<style>
	/* The quick picks: a second, lighter row above the products, with no ring until one is in hand. */
	.quick {
		align-items: center;
		gap: 4px;
		margin: 0 0 0 -9px; /* a name on the second line starts where the products do */
	}

	.quick + .pick {
		margin-top: 12px;
	}

	.quick span {
		margin: 0 6px 0 9px;
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.quick button {
		height: 24px;
		padding: 0 9px;
		box-shadow: none;
		font-size: 12px;
	}
</style>
