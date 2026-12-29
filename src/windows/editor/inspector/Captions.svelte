<!-- Caption style. The words come from the transcript (Transcript tab); fixes to them live there too. -->
<script lang="ts">
  import { doc, edit } from '../../../lib/doc.svelte.ts'
  import { percent, t } from '../../../shared/i18n.ts'
  import { CAPTION_FONTS, defaultStyle, type Style } from '../../../shared/project.ts'
  import Section from '../../../ui/Section.svelte'
  import Segmented from '../../../ui/Segmented.svelte'
  import Select from '../../../ui/Select.svelte'
  import Slider from '../../../ui/Slider.svelte'
  import Toggle from '../../../ui/Toggle.svelte'
  import ColorPicker from '../../../ui/ColorPicker.svelte'
  import { job, transcribe } from '../transcript/TranscriptPanel.svelte'

  type C = Style['captions']
  const c = $derived(doc.project!.style.captions)
  const init = defaultStyle().captions
  const set = <K extends keyof C>(k: K) => (v: C[K], merge?: string) => edit((p) => { p.style.captions[k] = v }, merge)
  const off = $derived(!c.visible)

  /** Asking for captions here means wanting to see them. */
  function generate() {
    if (!c.visible) set('visible')(true)
    transcribe()
  }

  // A font goes by its own name, but for the two that Grip names.
  const named: Record<string, string> = $derived({ 'system-ui': t('System', 'font'), 'Arial Rounded MT Bold': t('Rounded', 'font') })
  const fonts = $derived(CAPTION_FONTS.map((f) => ({ ...f, label: named[f.value] ?? f.label })))
  const known = $derived(fonts.some((f) => f.value === c.font) ? fonts : [...fonts, { value: c.font, label: c.font }])
</script>

<Section>
  <Toggle label={t('Show captions')} checked={c.visible} onchange={set('visible')} />
  {#if !doc.transcript}
    {@const s = doc.project!.sources}
    {#if job.bundle === doc.path && job.phase && job.phase !== 'error'}
      <p class="note">
        {#if job.phase === 'download'}{job.progress ? t('Downloading the speech model · {pct}.', { pct: percent(job.progress) }) : t('Downloading the speech model…')}
        {:else}{job.progress ? t('Transcribing · {pct}.', { pct: percent(job.progress) }) : t('Transcribing…')}{/if}
        {t('Captions appear when it is done.')}
      </p>
    {:else if s.mic || s.system || s.imported || s.takes?.length}
      <p class="note">{t('Captions come from the transcript, made on this Mac. Fix their words in the Transcript tab.')}</p>
      {#if job.bundle === doc.path && job.phase === 'error'}<p class="note error" role="alert">{job.error}</p>{/if}
      <button class="btn" onclick={generate}>{t('Transcribe')}</button>
    {:else}
      <p class="note">{t('This recording has no voice to caption.')}</p>
    {/if}
  {:else if !doc.transcript.words.length}
    <p class="note">{t('Grip heard no words in this recording, so there is nothing to caption.')}</p>
  {/if}
</Section>

<Section title={t('Text')}>
  <Select label={t('Font')} value={c.font} options={known} disabled={off} onchange={set('font')} />
  <Slider label={t('Size')} value={c.size} min={20} max={120} step={1} initial={init.size} disabled={off} onchange={set('size')} />
  <ColorPicker label={t('Color')} value={c.color} disabled={off} swatches={['#ffffff', '#ffd60a', '#64d2ff', '#30d158', '#ff9f0a', '#000000']} onchange={(v, m) => set('color')(v, m)} />
</Section>

<Section title={t('Layout')}>
  <Segmented label={t('Position')} value={c.position} disabled={off} onchange={set('position')} options={[{ value: 'bottom', label: t('Bottom') }, { value: 'top', label: t('Top') }]} />
  <Segmented label={t('Show')} value={c.mode} disabled={off} onchange={set('mode')} options={[{ value: 'line', label: t('Line') }, { value: 'word', label: t('Word') }]} />
  <Segmented label={t('Animation')} value={c.animation} disabled={off} onchange={set('animation')} options={[{ value: 'appear', label: t('Appear') }, { value: 'fade', label: t('Fade') }, { value: 'slide', label: t('Slide') }]} />
</Section>

<style>
  .note { margin: 4px 0 0; font-size: 11.5px; line-height: 1.45; color: var(--fg-faint); }
  .error { color: var(--error-content); }
  .btn { align-self: flex-start; margin-top: 8px; }
</style>
