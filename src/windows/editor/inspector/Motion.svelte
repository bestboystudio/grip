<!-- How things move: the zoom camera, the cursor, and motion blur. Each is one tuned preset per option,
     not raw spring or smoothing constants. -->
<script lang="ts">
  import { autoZoomLook, doc, edit } from '../../../lib/doc.svelte.ts'
  import { number, t } from '../../../shared/i18n.ts'
  import { defaultStyle, type Style } from '../../../shared/project.ts'
  import { setAutoZoom } from '../../../engine/zoom/index.ts'
  import Section from '../../../ui/Section.svelte'
  import Segmented from '../../../ui/Segmented.svelte'
  import Slider from '../../../ui/Slider.svelte'

  const st = $derived(doc.project!.style)
  const hasEvents = $derived(!!doc.project!.sources.events)
  const init = defaultStyle()

  const screenHints: Record<Style['screenAnimation'], string> = $derived({
    focused: t('Settles quickly, so the content is easy to follow and read.'),
    smooth: t('Glides slowly in and out, for a more cinematic feel.'),
  })
  const cursorHints: Record<Style['cursor']['animation'], string> = $derived({
    smooth: t('Glides along a soft path, still hitting every click exactly.'),
    medium: t('Removes the shake, keeps quick moves quick.'),
    rapid: t('Only removes hand tremor.'),
    none: t('Moves exactly as recorded.'),
  })
</script>

<Section title={t('Screen')}>
  <Segmented
    ariaLabel={t('Screen animation')}
    value={st.screenAnimation}
    onchange={(v) => edit((p) => setAutoZoom(p, doc.events, { ...p.style, screenAnimation: v }, autoZoomLook()))}
    options={[
      { value: 'focused', label: t('Focused') },
      { value: 'smooth', label: t('Smooth', 'screen animation') },
    ]}
  />
  <p class="hint">{screenHints[st.screenAnimation]}</p>
</Section>

<Section title={t('Cursor')}>
  <Segmented
    ariaLabel={t('Cursor animation')}
    value={st.cursor.animation}
    disabled={!hasEvents}
    onchange={(v) => edit((p) => (p.style.cursor.animation = v))}
    options={[
      { value: 'smooth', label: t('Smooth', 'cursor animation') },
      { value: 'medium', label: t('Medium', 'cursor animation') },
      { value: 'rapid', label: t('Rapid') },
      { value: 'none', label: t('None', 'cursor animation') },
    ]}
  />
  <p class="hint">{hasEvents ? cursorHints[st.cursor.animation] : t('This video was imported without cursor data.')}</p>
</Section>

<Section title={t('Motion blur')}>
  <Slider
    label={t('Amount')}
    value={st.motionBlur}
    initial={init.motionBlur}
    format={(v) => (v === 0 ? t('Off', 'motion blur') : number(v, { style: 'percent' }))}
    onchange={(v, m) => edit((p) => (p.style.motionBlur = v), m)}
  />
  <p class="hint">{t('Blurs fast cursor and zoom moves along their real path, like a film camera.')}</p>
</Section>

<style>
  .hint { margin: 4px 0 0; color: var(--fg-faint); font-size: 11.5px; line-height: 1.4; }
</style>
