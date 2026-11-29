<!-- The recent panel under the menu bar icon (#/recent, electron/shell/recent.ts): every recent capture and
     project as a grid of thumbnails under Finder's date headers, newest first, with a search and a filter.
     A tile reopens its result card, or opens its project in the editor; a screenshot's tile also copies it
     or opens it in the editor, and a recording's opens it there. Each open starts afresh: no search, All,
     at the top. Esc clears the search, then hides the panel; anything used hides it, as a menu closes. -->
<script lang="ts">
  import { onMount, tick } from 'svelte'
  import { invoke, on } from '../../lib/ipc.ts'
  import Icon from '../../ui/Icon.svelte'
  import Segmented from '../../ui/Segmented.svelte'
  import { tooltip } from '../../ui/tooltip.ts'
  import { symbols } from '../../shared/shortcut.ts'
  import { formatTime } from '../recorder/shell.svelte.ts'
  import type { Panel } from '../../../electron/shell/recent.ts'
  import type { Recent } from '../../../electron/shell/captures.ts'

  let {}: { params: URLSearchParams } = $props() // its route has none
  let p = $state<Panel | null>(null)
  let query = $state('')
  let kind = $state<'all' | Recent['kind']>('all')
  let copied = $state('') // the screenshot just copied: its tile says so, then the panel hides
  let leaving: ReturnType<typeof setTimeout> | undefined
  let panel: HTMLElement
  let body: HTMLElement
  let search: HTMLInputElement

  const shown = $derived.by(() => {
    const q = query.trim().toLowerCase()
    return (p?.items ?? []).filter((r) => (kind === 'all' || r.kind === kind) && (!q || `${r.name} ${r.when}`.toLowerCase().includes(q)))
  })
  const groups = $derived.by(() => {
    const out: Array<{ name: string; items: Recent[] }> = []
    for (const r of shown) {
      const last = out.at(-1)
      if (last?.name === r.group) last.items.push(r)
      else out.push({ name: r.group, items: [r] })
    }
    return out
  })
  const keys = $derived(symbols(p?.shortcut ?? '') ?? undefined)

  /** The panel's height, as a menu fits its items: on each open, and as search or the filter changes the list. */
  const fit = () => p && invoke('recent:fit', Math.ceil(panel.getBoundingClientRect().height))

  /** A fresh list, each time the panel opens: it starts afresh, fits its height to the list, and shows. */
  async function load(next: Panel) {
    clearTimeout(leaving)
    p = next
    query = ''
    kind = 'all'
    copied = ''
    await tick()
    body.scrollTop = 0
    search.focus()
    fit() // an unchanged height reports no resize, and the panel shows only once it fits
  }

  /** Hide the panel, then act: a window the action opens comes up over nothing of ours. */
  const go = (channel: string, ...args: unknown[]) => (invoke('recent:hide'), invoke(channel, ...args))
  const open = (r: Recent) => go(r.card ? 'shell:reopen' : 'shell:open-project', r.path)
  const edit = (r: Recent) => go(r.kind === 'shot' ? 'shell:shot-edit' : 'shell:open-project', r.path)
  async function copy(r: Recent) {
    await invoke('shell:shot-copy', r.path)
    copied = r.path
    leaving = setTimeout(() => invoke('recent:hide'), 600)
  }
  function more(el: HTMLElement) {
    const b = el.getBoundingClientRect()
    invoke('recent:more', b.left, b.bottom + 4)
  }

  onMount(() => {
    const off = on('recent:list', load)
    const sized = new ResizeObserver(fit)
    sized.observe(panel)
    invoke('recent:list').then((first: Panel) => void (p ?? load(first)))
    return () => (off(), sized.disconnect())
  })
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key !== 'Escape') return
    if (query) query = ''
    else invoke('recent:hide')
  }}
/>

<main bind:this={panel} aria-label="Recent captures">
  <header>
    <label class="search">
      <Icon name="search" size={16} />
      <input
        bind:this={search}
        bind:value={query}
        placeholder="Search captures"
        aria-label="Search captures"
        spellcheck="false"
        onkeydown={(e) => e.key === 'Enter' && shown[0] && open(shown[0])}
      />
    </label>
    <Segmented
      ariaLabel="Show"
      options={[
        { value: 'all', label: 'All' },
        { value: 'recording', label: 'Recordings' },
        { value: 'shot', label: 'Screenshots' },
      ]}
      value={kind}
      onchange={(v) => (kind = v)}
    />
  </header>

  <div class="body" bind:this={body}>
    {#each groups as g (g.name)}
      <section>
        <h2>{g.name}</h2>
        <div class="grid">
          {#each g.items as r (r.path)}
            <div class="tile" title={r.name}>
              <button class="open" onclick={() => open(r)} aria-label="{r.name}, {r.when}">
                <span class="pic">
                  <Icon name={r.kind === 'shot' ? 'image' : 'camera'} size={18} />
                  <img loading="lazy" decoding="async" src="media://thumb/{encodeURIComponent(r.path)}?v={r.version}" alt="" />
                  {#if r.duration}<span class="dur">{formatTime(r.duration)}</span>{/if}
                </span>
                <span class="name">{r.name}</span>
                <span class="meta">{r.when}</span>
              </button>
              {#if r.card}
                <span class="acts">
                  {#if r.kind === 'shot'}
                    <button aria-label="Copy" onclick={() => copy(r)} {@attach tooltip('Copy')}><Icon name={copied === r.path ? 'check' : 'copy'} size={14} /></button>
                  {/if}
                  <button aria-label="Edit" onclick={() => edit(r)} {@attach tooltip('Edit')}><Icon name="edit" size={14} /></button>
                </span>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {:else}
      <p class="empty">
        {#if !p?.items.length}Your screenshots and recordings show up here.
        {:else if query.trim()}No captures match “{query.trim()}”.
        {:else}No {kind === 'shot' ? 'screenshots' : 'recordings'} yet.{/if}
      </p>
    {/each}
  </div>

  <footer>
    <button class="btn primary" onclick={() => go('recent:record')} {@attach tooltip('Record or take a screenshot', keys)}><span class="dot"></span>New Recording</button>
    <button class="icon-btn" onclick={() => go('shell:open-project')} {@attach tooltip('Open Project…')}><Icon name="folder" /></button>
    <button class="icon-btn" aria-label="More" onclick={(e) => more(e.currentTarget)}><Icon name="more" /></button>
  </footer>
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    color: var(--fg-default);
    background: var(--surface-root);
    border-radius: var(--radius-lg);
    box-shadow: var(--hairline);
    overflow: hidden;
  }
  header {
    display: grid;
    gap: 8px;
    padding: 10px 10px 4px;
  }
  .search {
    position: relative;
    display: flex;
    align-items: center;
    height: 28px;
    border-radius: var(--radius);
    background: var(--surface-well);
    box-shadow: var(--hairline);
    color: var(--fg-muted);
  }
  .search :global(svg) {
    position: absolute;
    left: 7px;
    pointer-events: none;
  }
  .search:focus-within {
    box-shadow: inset 0 0 0 0.5px var(--border-strong);
  }
  input {
    width: 100%;
    height: 100%;
    padding: 0 10px 0 28px;
    border: 0;
    outline: 0;
    background: none;
    font-size: 12.5px;
  }
  input::placeholder {
    color: var(--fg-faint);
  }
  .body {
    flex: 1;
    min-height: 0;
    max-height: 480px;
    overflow-y: auto;
    padding: 0 10px 10px;
  }
  h2 {
    position: sticky;
    top: 0;
    z-index: 1;
    margin: 0;
    padding: 8px 2px 6px;
    background: var(--surface-root);
    font-size: 11px;
    line-height: 14px;
    font-weight: 600;
    color: var(--fg-secondary);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px 8px;
  }
  .tile {
    position: relative;
    min-width: 0;
  }
  .open {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
    padding: 0;
    border: 0;
    border-radius: var(--radius);
    background: none;
    text-align: left;
  }
  .pic {
    position: relative;
    display: grid;
    place-items: center;
    width: 100%;
    height: 74px; /* 16:10 at a third of the panel, on whole pixels: the panel fits its height to them */
    border-radius: var(--radius);
    overflow: hidden;
    background: var(--surface-well);
    color: var(--fg-faint);
  }
  /* The hairline over the picture, which would cover one drawn under it. */
  .pic::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: var(--hairline);
    pointer-events: none;
  }
  .open:hover .pic::after {
    box-shadow: inset 0 0 0 1px var(--fg-faint);
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .dur {
    position: absolute;
    left: 4px;
    bottom: 4px;
    padding: 0 4px;
    border-radius: var(--radius-xs);
    background: var(--surface-veil);
    box-shadow: var(--hairline);
    font: 500 10px/14px var(--mono);
    color: var(--fg-default);
  }
  .name,
  .meta {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 1px;
  }
  .name {
    font-size: 11.5px;
    line-height: 14px;
    font-weight: 500;
  }
  .meta {
    margin-top: -5px;
    font-size: 10.5px;
    line-height: 13px;
    color: var(--fg-muted);
    font-variant-numeric: tabular-nums;
  }
  .acts {
    position: absolute;
    top: 4px;
    right: 4px;
    display: none;
    gap: 2px;
    padding: 2px;
    border-radius: var(--radius);
    background: var(--surface-veil);
    box-shadow: var(--hairline);
  }
  .tile:hover .acts,
  .tile:focus-within .acts {
    display: flex;
  }
  .acts button {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--fg-secondary);
  }
  .acts button:hover {
    background: var(--surface-hover);
    color: var(--fg-default);
  }
  .empty {
    margin: 0;
    padding: 40px 16px;
    text-align: center;
    font-size: 12px;
    color: var(--fg-muted);
    text-wrap: balance;
  }
  footer {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 8px 8px 8px 10px;
    box-shadow: var(--hairline-t);
  }
  footer .btn.primary {
    margin-right: auto;
    height: 28px;
  }
  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: var(--record);
  }
</style>
