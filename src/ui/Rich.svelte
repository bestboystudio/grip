<!-- A translated sentence with controls or marks inside it. The string names each as a tag, so a translation can
     move it: text={t('Turned it on? <restart>Restart Grip</restart> to apply it.')}, and a snippet of that name
     draws it: {#snippet restart(text)}<button onclick={…}>{text}</button>{/snippet}. -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import { parts } from '../shared/i18n.ts'

  let { text, ...tags }: { text: string; [tag: string]: string | Snippet<[string]> } = $props()
</script>

{#each parts(text) as p, i (i)}{@const tag = p.tag && tags[p.tag]}{#if typeof tag === 'function'}{@render tag(p.text)}{:else}{p.text}{/if}{/each}
