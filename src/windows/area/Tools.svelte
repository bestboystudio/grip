<!-- The drawing tools and colors for a screenshot: a column beside the picker's frozen area (with its own
     undo), a row in the editor's toolbar over a still, and a row in the presentation's bar, which adds the
     pointer (no tool), the eraser, and Clear all. The parent holds the strip. -->
<script lang="ts">
  import UiIcon from '../../ui/Icon.svelte'
  import { tooltip } from '../../ui/tooltip.ts'
  import { COLORS, TOOLS, type Tool } from '../../engine/overlays/annotate.ts'
  import { t } from '../../shared/i18n.ts'

  let {
    tool,
    color,
    vertical = false,
    tools = TOOLS,
    off = [],
    onpick,
    onpointer,
    oncolor,
    onundo,
    undoable = false,
    onclear,
    clearable = false,
  }: {
    tool: Tool | null
    color: string
    vertical?: boolean
    tools?: typeof TOOLS
    off?: Tool[] // the ones that cannot work on what lies under them now: they keep their place
    onpick: (t: Tool) => void
    onpointer?: () => void // no tool: the pointer is the screen's
    oncolor: (c: string) => void
    onundo?: () => void
    undoable?: boolean
    onclear?: () => void
    clearable?: boolean
  } = $props()

  const ICONS = { arrow: 'arrow', rect: 'rect', pen: 'pen', text: 'text', blur: 'pixelate', erase: 'eraser' } as const
  const NAMES: Record<Tool, string> = $derived({ arrow: t('Arrow'), rect: t('Rectangle'), pen: t('Pen'), text: t('Text'), blur: t('Pixelate'), erase: t('Eraser') })
  const COLOR_NAMES: Record<string, string> = $derived({ Red: t('Red'), Yellow: t('Yellow'), Green: t('Green'), Blue: t('Blue'), White: t('White'), Black: t('Black') })
  const side = $derived(vertical ? 'right' : 'bottom')
</script>

{#if onpointer}
  <button class="tool" class:row={!vertical} class:on={!tool} aria-pressed={!tool} aria-label={t('Pointer')} onclick={onpointer} {@attach tooltip(t('Pointer'), 'V', side)}><UiIcon name="cursor" /></button>
{/if}
{#each tools as { id, key } (id)}
  <button class="tool" class:row={!vertical} class:on={tool === id} aria-pressed={tool === id} aria-label={NAMES[id]} disabled={off.includes(id)} onclick={() => onpick(id)} {@attach tooltip(NAMES[id], key.toUpperCase(), side)}><UiIcon name={ICONS[id]} /></button>
{/each}
<span class="rule" class:row={!vertical}></span>
<div class="swatches" class:row={!vertical} role="radiogroup" aria-label={t('Color')}>
  {#each COLORS as c (c.value)}
    <button class="swatch" class:row={!vertical} class:dark={c.name === 'Black'} role="radio" aria-checked={color === c.value} aria-label={COLOR_NAMES[c.name]} style:--c={c.value} onclick={() => oncolor(c.value)} {@attach tooltip(COLOR_NAMES[c.name], undefined, side)}></button>
  {/each}
</div>
{#if onundo}
  <span class="rule" class:row={!vertical}></span>
  <button class="tool" class:row={!vertical} aria-label={t('Undo')} disabled={!undoable} onclick={onundo} {@attach tooltip(t('Undo'), '⌘Z', side)}><UiIcon name="undo" /></button>
{/if}
{#if onclear}
  <button class="tool" class:row={!vertical} aria-label={t('Clear all')} disabled={!clearable} onclick={onclear} {@attach tooltip(t('Clear all'), undefined, side)}><UiIcon name="trash" /></button>
{/if}

<style>
  .tool {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--fg-secondary);
  }
  /* In a toolbar row: the size of its other icon buttons. */
  .tool.row {
    width: 28px;
    height: 28px;
  }
  .tool:hover:not(:disabled) {
    background: var(--surface-hover);
    color: var(--fg-default);
  }
  .tool:disabled {
    opacity: 0.35;
  }
  .tool.on {
    background: var(--surface-150);
    box-shadow: var(--hairline);
    color: var(--fg-default);
  }
  .tool:focus-visible,
  .swatch:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: -2px;
  }
  .rule {
    width: 20px;
    height: 0.5px;
    margin: 4px 0;
    background: var(--border-default);
  }
  .rule.row {
    width: 0.5px;
    height: 18px;
    margin: 0 6px;
  }
  /* One column under the tools, each color centered on the tools' axis; in a row, beside them. */
  .swatches {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 4px 0;
  }
  .swatches.row {
    flex-direction: row;
    gap: 6px;
    padding: 0 4px;
  }
  .swatch {
    width: 20px;
    height: 20px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--c);
    box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.25);
  }
  .swatch.row {
    width: 18px;
    height: 18px;
  }
  /* The dark swatch needs a lighter rim to show on the dark strip. */
  .swatch.dark {
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.4);
  }
  .swatch[aria-checked='true'] {
    box-shadow:
      inset 0 0 0 0.5px rgb(255 255 255 / 0.25),
      0 0 0 2px var(--surface-root),
      0 0 0 3.5px var(--fg-default);
  }
  /* The editor's toolbar sits on the window's frame, not on a strip; the presentation's bar says its own. */
  .swatch.row[aria-checked='true'] {
    box-shadow:
      inset 0 0 0 0.5px rgb(255 255 255 / 0.25),
      0 0 0 2px var(--ground, var(--surface-frame)),
      0 0 0 3.5px var(--fg-default);
  }
</style>
