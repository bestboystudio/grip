<!-- Auto zoom defaults, and the zooms selected on the timeline (edits apply to every selected zoom). -->
<script lang="ts">
  import { autoZoomLook, doc, edit, pickLook, readablePx, selection } from '../../../lib/doc.svelte.ts'
  import { number, plural, t } from '../../../shared/i18n.ts'
  import { screenCrop, type Zoom } from '../../../shared/project.ts'
  import { fileUrl } from '../../../engine/media/index.ts'
  import { LOUPE_SIZE, setAutoZoom } from '../../../engine/zoom/index.ts'
  import { readableLevel } from '../../../engine/scene.ts'
  import Section from '../../../ui/Section.svelte'
  import Segmented from '../../../ui/Segmented.svelte'
  import Slider from '../../../ui/Slider.svelte'
  import Toggle from '../../../ui/Toggle.svelte'

  const project = $derived(doc.project!)
  const auto = $derived(project.style.autoZoom)
  const selected = $derived(project.zooms.filter((z) => selection.ids.includes(z.id)))
  const z = $derived(selected[0])
  const screen = $derived(project.sources.screen)
  const crop = $derived(screenCrop(project)) // the picker shows the part of the screen the video does
  const readable = $derived(readableLevel(project, readablePx())) // where Default level resets to: body text as large as Settings asks (16 px at 1080p unless it asks for more), or 1, no zoom, where it is that large

  const setAuto = (enabled: boolean) => edit((p) => setAutoZoom(p, doc.events, { ...p.style, autoZoom: { ...p.style.autoZoom, enabled } }, autoZoomLook()))
  const setAutoLevel = (level: number, merge?: string) => edit((p) => setAutoZoom(p, doc.events, { ...p.style, autoZoom: { ...p.style.autoZoom, level } }, autoZoomLook()), merge)

  /** Apply a change to every selected zoom. */
  function each(fn: (x: Zoom) => void, merge?: string) {
    const ids = selected.map((x) => x.id)
    edit((p) => p.zooms.filter((x) => ids.includes(x.id)).forEach(fn), merge)
  }
  /** A change to the look (type, size, Liquid): new zooms take it too. */
  function eachLook(fn: (x: Zoom) => void, merge?: string, type = false) {
    each(fn, merge)
    pickLook(z, type)
  }

  // Target picker: a frame of the screen from the middle of the zoom, with the target dot on top.
  const showMiddle = (v: HTMLVideoElement) => {
    if (z) v.currentTime = (z.start + z.end) / 2
  }
  let gesture = 0
  function aimAt(e: PointerEvent, el: HTMLElement) {
    const r = el.getBoundingClientRect()
    const x = crop.x + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * crop.w
    const y = crop.y + Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * crop.h
    each((s) => { s.target = { kind: 'point', x, y } }, `target:${gesture}`)
  }
  function nudge(e: KeyboardEvent) {
    if (z?.target.kind !== 'point') return
    const d = e.shiftKey ? 0.1 : 0.02
    const dx = e.key === 'ArrowLeft' ? -d * crop.w : e.key === 'ArrowRight' ? d * crop.w : 0
    const dy = e.key === 'ArrowUp' ? -d * crop.h : e.key === 'ArrowDown' ? d * crop.h : 0
    if (!dx && !dy) return
    e.preventDefault()
    const { x, y } = z.target
    const c = (v: number, lo: number, size: number) => Math.min(lo + size, Math.max(lo, v))
    each((s) => { s.target = { kind: 'point', x: c(x + dx, crop.x, crop.w), y: c(y + dy, crop.y, crop.h) } })
  }
  const pct = (v: number) => number(v, { style: 'percent' })
  const level = (v: number) => `${number(v, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}×` // 1.65×, 2.0×: the 0.05 steps show
  const css = (v: number) => `${v * 100}%`
</script>

{#if z}
  <Section title={selected.length > 1 ? plural(selected.length, '{n} zoom selected', '{n} zooms selected') : z.auto ? t('Selected zoom (automatic)') : t('Selected zoom')}>
    <Toggle label={t('Enabled')} checked={z.enabled} onchange={(v) => each((s) => (s.enabled = v))} />
    <Slider label={t('Level')} value={z.level} min={1.1} max={6} step={0.05} initial={auto.level} format={level} onchange={(v, m) => each((s) => (s.level = v), m)} />
    <Segmented
      label={t('Type')}
      value={z.mode ?? 'zoom'}
      onchange={(v) => eachLook((s) => (s.mode = v), undefined, true)}
      options={[
        { value: 'zoom', label: t('Zoom') },
        { value: 'loupe', label: t('Loupe') },
      ]}
    />
    {#if z.mode === 'loupe'}
      <Slider label={t('Size')} value={z.size ?? LOUPE_SIZE.initial} min={LOUPE_SIZE.min} max={LOUPE_SIZE.max} step={10} initial={LOUPE_SIZE.initial} onchange={(v, m) => eachLook((s) => { if (s.mode === 'loupe') s.size = v }, m)} />
      <Toggle label={t('Liquid')} hint={t('The loupe stretches as it moves.')} checked={!!z.liquid} onchange={(v) => eachLook((s) => { if (s.mode === 'loupe') s.liquid = v })} />
    {/if}
    <Toggle label={t('Instant')} hint={t('Cuts in and out instead of animating.')} checked={!!z.instant} onchange={(v) => each((s) => (s.instant = v))} />
  </Section>

  <Section title={t('Target')}>
    <Segmented
      value={z.target.kind}
      onchange={(v) => each((s) => { s.target = v === 'cursor' ? { kind: 'cursor' } : { kind: 'point', x: crop.x + crop.w / 2, y: crop.y + crop.h / 2 } })}
      options={[
        { value: 'cursor', label: t('Follow cursor'), icon: 'cursor' },
        { value: 'point', label: t('Fixed point'), icon: 'target' },
      ]}
    />
    {#if z.target.kind === 'point' && screen}
      <div
        class="picker"
        style:aspect-ratio="{screen.width * crop.w} / {screen.height * crop.h}"
        role="slider"
        tabindex="0"
        aria-label={t('Zoom target')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(((z.target.x - crop.x) / crop.w) * 100)}
        aria-valuetext={t('{x} across, {y} down', { x: pct((z.target.x - crop.x) / crop.w), y: pct((z.target.y - crop.y) / crop.h) })}
        onpointerdown={(e) => {
          gesture++
          e.currentTarget.setPointerCapture(e.pointerId)
          aimAt(e, e.currentTarget)
        }}
        onpointermove={(e) => e.buttons === 1 && aimAt(e, e.currentTarget)}
        onkeydown={nudge}
      >
        <video {@attach showMiddle} src={fileUrl(`${doc.path}/${screen.file}`)} style:object-view-box="inset({css(crop.y)} {css(1 - crop.x - crop.w)} {css(1 - crop.y - crop.h)} {css(crop.x)})" muted playsinline preload="auto" aria-hidden="true"></video>
        <span class="dot" style:left={css((z.target.x - crop.x) / crop.w)} style:top={css((z.target.y - crop.y) / crop.h)}></span>
      </div>
      <p class="hint">{t('Drag the dot, or click anywhere on the preview.')}</p>
    {/if}
  </Section>
{:else}
  <p class="hint empty">{t('Select a zoom on the timeline to set its level, target, and animation.')}</p>
{/if}

<Section title={t('Auto zoom')}>
  <Toggle
    label={t('Zoom on clicks and typing')}
    hint={auto.level > 1 ? t('Automatic zooms are ordinary timeline items you can edit or turn off one by one. Settings has how new recordings zoom.') : t('The text in this recording is large enough to read, so it plays without zooms. Raise the default level to zoom in.')}
    checked={auto.enabled}
    onchange={setAuto}
  />
  <Slider label={t('Default level')} value={auto.level} min={1} max={4} step={0.05} initial={readable} disabled={!auto.enabled} format={(v) => (v > 1 ? level(v) : t('None', 'zoom level'))} onchange={setAutoLevel} />
</Section>

<style>
  .picker { position: relative; margin-top: 8px; border-radius: var(--radius); overflow: hidden; background: #000; box-shadow: var(--hairline); cursor: crosshair; touch-action: none; }
  .picker:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
  video { display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
  .dot {
    position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; pointer-events: none;
    border: 2px solid var(--color-white); background: var(--brand); box-shadow: 0 0 0 1px rgb(0 0 0 / 0.35), 0 2px 6px rgb(0 0 0 / 0.5); /* like the preview marker: reads on light and dark video */
  }
  .hint { margin: 6px 0 0; font-size: 11.5px; color: var(--fg-faint); }
  .hint.empty { margin: 0; padding: 14px 0; box-shadow: var(--hairline-b); font-size: 12px; line-height: 1.45; }
</style>
