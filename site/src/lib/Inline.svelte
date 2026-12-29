<!-- A string of `src/content` with its marks drawn (`schema.ts`): keys as caps, code, bold, and links.
     A long path in code may break before a slash, and a copy of it does not show that.
     `links` holds each page the string may name, as the build resolved it (`content.ts`). -->
<script lang="ts">
	import { isExternal, parse, type Link, type Mark } from './schema.ts';

	let { text, links = {} }: { text: string; links?: Readonly<Record<string, Link>> } = $props();
</script>

{#snippet draw(marks: readonly Mark[])}
	{#each marks as mark, i (i)}{#if mark.kind === 'key'}<kbd>{mark.text}</kbd
			>{:else if mark.kind === 'code'}<code
				>{#each mark.text.split(/\b(?=\/\w)/u) as step, i (i)}{#if i}<wbr />{/if}{step}{/each}</code
			>{:else if mark.kind === 'bold'}<strong
				>{@render draw(mark.marks)}</strong
			>{:else if mark.kind === 'link'}<a
				href={isExternal(mark.to) ? mark.to : links[mark.to]?.href}
				hreflang={links[mark.to]?.hreflang}
				rel={isExternal(mark.to) ? 'noopener' : undefined}>{@render draw(mark.marks)}</a
			>{:else}{mark.text}{/if}{/each}
{/snippet}

{@render draw(parse(text))}

<style>
	strong {
		color: var(--fg-default);
		font-weight: 550;
	}

	a {
		color: var(--fg-default);
		text-decoration-color: var(--border-strong);
		text-underline-offset: 3px;
	}

	@media (hover: hover) and (pointer: fine) {
		a:hover {
			text-decoration-color: var(--fg-default);
		}
	}
</style>
