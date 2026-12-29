<!-- Picture-in-picture camera: look, position, and on-device effects. Layout changes over time live
     on the timeline; these settings apply to every layout. -->
<script lang="ts" module>
  import { doc } from '../../../lib/doc.svelte.ts'
  import { invoke, listen } from '../../../lib/ipc.ts'
  import { owesCameraAnalysis, reason } from '../helpers.ts'

  // Background removal and face follow need the camera analysis (matte and face track). It runs after
  // recording; when it is missing (interrupted by quitting, or failed) and either effect is on, the
  // editor runs it (the main process dedupes a run in progress, and answers at once with the reason for
  // one that failed before on the same file). State is per window, so it survives switching inspector tabs.
  const analysis = $state({ progress: null as number | null, failed: '' })
  let tried = ''
  listen('camera:progress', (e: { bundle: string; progress: number }) => e.bundle === doc.path && (analysis.progress = e.progress))
  listen('camera:analyzed', (e: { bundle: string; error?: string; aborted?: boolean }) => {
    if (e.bundle !== doc.path) return
    analysis.progress = null
    analysis.failed = e.error ?? ''
    if (e.aborted) tried = '' // stopped by a quit: the next ask runs it again
  })

  /** Start the camera analysis if an effect needs it. Once per project unless `retry` (a toggle), which
   *  also runs one that failed before. */
  export function ensureCameraAnalysis(retry = false) {
    if (!owesCameraAnalysis(doc.project) || (tried === doc.path && !retry)) return
    tried = doc.path
    analysis.failed = ''
    analysis.progress ??= 0
    invoke('camera:analyze', doc.path, retry).catch((e) => {
      analysis.progress = null
      analysis.failed = reason(e)
    })
  }
</script>

<script lang="ts">
  import { edit } from '../../../lib/doc.svelte.ts'
  import { number, percent, t } from '../../../shared/i18n.ts'
  import { defaultStyle, type CameraPosition, type Style } from '../../../shared/project.ts'
  import Section from '../../../ui/Section.svelte'
  import Segmented from '../../../ui/Segmented.svelte'
  import Slider from '../../../ui/Slider.svelte'
  import Toggle from '../../../ui/Toggle.svelte'
  import Select from '../../../ui/Select.svelte'
  import { tooltip } from '../../../ui/tooltip.ts'
  import { importFile } from '../files.ts'
  import { fileUrl } from '../../../engine/media/index.ts'
  import { GRADE, GRADES, parseCube } from '../../../engine/gpu/lut.ts'

  type C = Style['camera']
  const source = $derived(doc.project!.sources.camera)
  const c = $derived(doc.project!.style.camera)
  const init = defaultStyle().camera
  const set = <K extends keyof C>(k: K) => (v: C[K], merge?: string) => edit((p) => { p.style.camera[k] = v }, merge)
  const off = $derived(c.visible === false)
  const corners: Array<[CameraPosition, string]> = $derived([
    ['top-left', t('Top left')],
    ['top-right', t('Top right')],
    ['bottom-left', t('Bottom left')],
    ['bottom-right', t('Bottom right')],
  ])
  const name = $props.id()
  let error = $state('')

  function shape(v: C['shape']) {
    edit((p) => {
      p.style.camera.shape = v
      if (v === 'circle') p.style.camera.aspect = 1 // a circle is square by definition
    })
  }

  // Color: none, a built-in grade, or a .cube in the bundle (shown by its file name).
  const LOAD = 'load'
  const grades: Record<string, string> = $derived({ warm: t('Warm'), cool: t('Cool'), vivid: t('Vivid'), film: t('Film'), mono: t('Black & white') })
  const colors = $derived([
    { value: '', label: t('Natural') },
    ...Object.entries(GRADES).map(([id, g]) => ({ value: GRADE + id, label: grades[id] ?? g.label })),
    ...(c.lut && !c.lut.startsWith(GRADE) ? [{ value: c.lut, label: c.lut.split('/').pop()! }] : []),
    { value: LOAD, label: t('Load .cube LUT…') },
  ])

  function color(v: string) {
    error = ''
    if (v === LOAD) void loadLut()
    else set('lut')(v || undefined)
  }

  const analyzed = $derived(!!source?.matte && !!source?.faces)
  const analysisHint = (done?: string) =>
    analyzed ? done
    : analysis.failed ? t('Camera analysis failed: {reason}', { reason: analysis.failed })
    : analysis.progress !== null ? t('Analyzing the camera… {pct}', { pct: percent(analysis.progress) })
    : t('Applies once the camera analysis finishes.')

  async function loadLut() {
    error = ''
    try {
      const file = await importFile('lut', '.cube')
      if (!file) return
      // Read it now, so a LUT the renderer cannot use says why instead of silently doing nothing.
      const res = await fetch(fileUrl(`${doc.path}/${file}`))
      parseCube(await res.text())
      set('lut')(file)
    } catch (e) {
      error = String((e as Error).message)
    }
  }
</script>

{#if !source}
  <p class="note">{t('This recording has no camera.')}</p>
{:else}
  <Section>
    <Toggle label={t('Show camera')} checked={!off} onchange={(v) => set('visible')(v)} />
    <Slider label={t('Size')} value={c.size} min={120} max={720} step={1} initial={init.size} disabled={off} onchange={set('size')} />
    <Segmented
      label={t('Shape')}
      iconOnly
      value={c.shape}
      disabled={off}
      onchange={shape}
      options={[
        { value: 'circle', label: t('Circle', 'camera shape'), icon: 'circle' },
        { value: 'rounded', label: t('Rounded', 'camera shape'), icon: 'rounded' },
        { value: 'square', label: t('Square'), icon: 'square' },
      ]}
    />
    {#if c.shape !== 'circle'}
      <Segmented
        label={t('Aspect')}
        value={c.aspect}
        disabled={off}
        onchange={set('aspect')}
        options={[
          { value: 1, label: '1:1' },
          { value: 4 / 3, label: '4:3' },
          { value: 16 / 9, label: '16:9' },
          { value: 3 / 4, label: '3:4' },
        ]}
      />
    {/if}
    {#if c.shape === 'rounded'}
      <Slider label={t('Roundness')} value={c.radius} min={0} max={Math.round(c.size / 2)} step={1} initial={init.radius} disabled={off} onchange={set('radius')} />
    {/if}
    <Slider label={t('Shadow')} value={c.shadow} initial={init.shadow} disabled={off} format={(v) => number(v, { style: 'percent' })} onchange={set('shadow')} />
    <Toggle label={t('Mirror')} checked={c.mirror} disabled={off} onchange={set('mirror')} />
  </Section>

  <Section title={t('Position')}>
    <div class="row" class:off>
      <span class="label" id="{name}-pos">{t('Corner')}</span>
      <div class="corners" role="radiogroup" aria-labelledby="{name}-pos">
        {#each corners as [pos, label] (pos)}
          <label class="corner {pos}" class:on={c.position === pos} {@attach tooltip(label)}>
            <input type="radio" {name} checked={c.position === pos} disabled={off} aria-label={label} onchange={() => set('position')(pos)} />
          </label>
        {/each}
      </div>
      <span class="tip">{t('or drag it in the preview')}</span>
    </div>
    <Slider label={t('Margin')} value={c.inset} min={0} max={200} step={1} initial={init.inset} disabled={off} onchange={set('inset')} />
  </Section>

  <Section title={t('Effects')}>
    <Toggle
      label={t('Remove background')}
      hint={analysisHint()}
      checked={c.removeBackground}
      disabled={off}
      onchange={(v) => (set('removeBackground')(v), ensureCameraAnalysis(true))}
    />
    <Toggle
      label={t('Follow face')}
      hint={analysisHint(t('Keeps your face centered in the frame.'))}
      checked={c.followFace}
      disabled={off}
      onchange={(v) => (set('followFace')(v), ensureCameraAnalysis(true))}
    />
    <Toggle label={t('Hide when silent')} hint={t('Shows the camera only while you speak.')} checked={c.hideWhenSilent} disabled={off || !doc.project!.sources.mic} onchange={set('hideWhenSilent')} />
    <Select label={t('Color')} value={c.lut ?? ''} options={colors} disabled={off} onchange={color} />
    {#if error}<p class="error" role="alert">{error}</p>{/if}
  </Section>
{/if}

<style>
  .note { margin: 14px 0 0; padding: 10px 12px; border-radius: var(--radius); background: var(--control-track); box-shadow: var(--hairline); color: var(--fg-secondary); font-size: 12px; }
  .row { display: flex; align-items: center; gap: 6px; min-height: 30px; }
  .row.off { opacity: 0.4; pointer-events: none; }
  .label { flex: none; width: var(--label-w, 92px); color: var(--fg-secondary); font-size: 12px; }
  .tip { color: var(--fg-faint); font-size: 11.5px; }
  .corners { position: relative; flex: none; width: 64px; height: 40px; border-radius: var(--radius); background: var(--control-track); box-shadow: var(--hairline); }
  .corner { position: absolute; width: 18px; height: 12px; border-radius: var(--radius-xs); background: var(--surface-150); }
  .corner:hover { background: var(--surface-200); }
  .corner.on { background: var(--brand); }
  .corner:has(input:focus-visible) { outline: 2px solid var(--brand); outline-offset: 1px; }
  .corner input { position: absolute; opacity: 0; width: 0; height: 0; margin: 0; }
  .top-left { left: 4px; top: 4px; }
  .top-right { right: 4px; top: 4px; }
  .bottom-left { left: 4px; bottom: 4px; }
  .bottom-right { right: 4px; bottom: 4px; }
  .error { margin: 0; font-size: 12px; color: var(--error-content); }
</style>
