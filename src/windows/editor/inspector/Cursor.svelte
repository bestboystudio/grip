<!-- The cursor is redrawn from the event stream, so every setting here is a free, reversible edit. -->
<script lang="ts">
  import { doc, edit } from '../../../lib/doc.svelte.ts'
  import { number, t } from '../../../shared/i18n.ts'
  import { defaultStyle, type Style } from '../../../shared/project.ts'
  import Section from '../../../ui/Section.svelte'
  import Segmented from '../../../ui/Segmented.svelte'
  import Slider from '../../../ui/Slider.svelte'
  import Toggle from '../../../ui/Toggle.svelte'

  type C = Style['cursor']
  const c = $derived(doc.project!.style.cursor)
  const hasEvents = $derived(!!doc.project!.sources.events)
  const init = defaultStyle().cursor
  const set = <K extends keyof C>(k: K) => (v: C[K], merge?: string) => edit((p) => { p.style.cursor[k] = v }, merge)
  const off = $derived(!c.visible || !hasEvents)
</script>

{#if !hasEvents}
  <p class="note">{t('This video was imported without cursor data, so its cursor is part of the picture and cannot be restyled.')}</p>
{/if}

<Section>
  <Toggle label={t('Show cursor', 'switch')} checked={c.visible} disabled={!hasEvents} onchange={set('visible')} />
  <Slider label={t('Size')} value={c.size} min={0.5} max={4} step={0.05} initial={init.size} disabled={off} format={(v) => `${number(v, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}×`} onchange={set('size')} />
  <Segmented
    label={t('Style')}
    value={c.set ?? 'system'}
    disabled={off}
    onchange={set('set')}
    options={[
      { value: 'system', label: t('System', 'cursor') },
      { value: 'builtin', label: t('Crisp') },
      { value: 'touch', label: t('Touch') },
    ]}
  />
</Section>

<Section title={t('Movement')}>
  <Toggle label={t('Hide when idle')} hint={t('Fades the cursor out while it rests.')} checked={c.hideIdle} disabled={off} onchange={set('hideIdle')} />
  <Toggle label={t('Loop position')} hint={t('Returns to where it started by the last frame, for looping videos.')} checked={c.loop} disabled={off} onchange={set('loop')} />
</Section>

<Section title={t('Clicks')}>
  <Segmented
    stacked
    ariaLabel={t('Click effect')}
    value={c.click}
    disabled={!hasEvents}
    onchange={set('click')}
    options={[
      { value: 'none', label: t('None', 'click effect') },
      { value: 'swell', label: t('Swell') },
      { value: 'wave', label: t('Wave') },
      { value: 'circle', label: t('Circle', 'click effect') },
      { value: 'focus', label: t('Focus') },
    ]}
  />
  <!-- Click effects and sounds play with the cursor hidden too, so they stay switchable. -->
  <Toggle label={t('Click sound')} checked={c.clickSound} disabled={!hasEvents} onchange={set('clickSound')} />
</Section>

<Section title={t('Drawings')}>
  <Toggle
    label={t('Show drawings')}
    hint={t('Lines you drew on screen while recording.')}
    checked={doc.project!.style.drawings.visible}
    disabled={!hasEvents}
    onchange={(v) => edit((p) => { p.style.drawings.visible = v })}
  />
</Section>

<style>
  .note { margin: 14px 0 0; padding: 10px 12px; border-radius: var(--radius); background: var(--control-track); box-shadow: var(--hairline); color: var(--fg-secondary); font-size: 12px; line-height: 1.45; }
</style>
