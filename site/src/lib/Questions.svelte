<!-- The questions of a page that reads as a document (app.css `.page-part`): its title beside them, the first one open.
     An answer may hold the marks of `schema.ts`. The home page has its own, Faq.svelte. -->
<script lang="ts">
	import Inline from './Inline.svelte';
	import type { Link } from './schema.ts';

	type Props = {
		faqs: readonly Readonly<{ question: string; answer: string }>[];
		title: string;
		links: Readonly<Record<string, Link>>;
	};

	let { faqs, title, links }: Props = $props();
</script>

<section id="faq" class="wrap page-part" aria-labelledby="faq-title">
	<div class="faq">
		<h2 id="faq-title">{title}</h2>
		<div>
			{#each faqs as { question, answer }, i (i)}
				<details open={i === 0}>
					<summary>
						<span class="idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
						<span class="q">{question}</span>
						<span class="plus" aria-hidden="true"></span>
					</summary>
					<p><Inline text={answer} {links} /></p>
				</details>
			{/each}
		</div>
	</div>
</section>

<style>
	.faq {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
		gap: 24px 64px;
		align-items: start;
	}

	/* The first question's padding would leave its title below its parts' titles. */
	@media (min-width: 1024px) {
		.faq > div {
			margin-top: -17px;
		}
	}

	details + details {
		border-top: 1px solid var(--border-default);
	}

	summary {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr) 16px;
		gap: 16px;
		align-items: center;
		min-height: 64px;
		padding: 16px 0;
		list-style: none;
		cursor: pointer;
		-webkit-user-select: none;
		user-select: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	.idx {
		color: var(--fg-faint);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 24px;
		font-variant-numeric: tabular-nums;
	}

	.q {
		font-size: 16px;
		font-weight: 500;
		line-height: 24px;
		text-wrap: pretty;
	}

	.plus {
		position: relative;
		justify-self: end;
		width: 12px;
		height: 12px;
	}

	.plus::before,
	.plus::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 0;
		width: 12px;
		height: 1.5px;
		margin-top: -0.75px;
		border-radius: 1px;
		background: var(--fg-muted);
		transition: rotate 200ms var(--ease);
	}

	.plus::after {
		rotate: 90deg;
	}

	details[open] .plus::after {
		rotate: 0deg;
	}

	p {
		max-width: 560px;
		padding: 0 0 24px 40px;
		color: var(--fg-muted);
		font-size: 15px;
		line-height: 1.65;
		text-wrap: pretty;
	}

	@media (max-width: 1023px) {
		.faq {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
