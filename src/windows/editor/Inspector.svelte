<!-- The inspector: a vertical tab rail and one settings panel. Selecting a zoom on the timeline opens
     the Zoom tab, and a voiceover the Audio tab. Arrow keys move between tabs (ARIA tabs pattern). -->
<script lang="ts">
  import { untrack } from 'svelte'
  import { doc, edit, selection } from '../../lib/doc.svelte.ts'
  import { number, t } from '../../shared/i18n.ts'
  import { defaultStyle, isStill } from '../../shared/project.ts'
  import Icon, { type IconName } from '../../ui/Icon.svelte'
  import Section from '../../ui/Section.svelte'
  import Slider from '../../ui/Slider.svelte'
  import Toggle from '../../ui/Toggle.svelte'
  import { tooltip } from '../../ui/tooltip.ts'
  import Background from './inspector/Background.svelte'
  import Cursor from './inspector/Cursor.svelte'
  import Camera, { ensureCameraAnalysis } from './inspector/Camera.svelte'
  import Zoom from './inspector/Zoom.svelte'
  import Captions from './inspector/Captions.svelte'
  import Audio, { ensureVoice } from './inspector/Audio.svelte'
  import Motion from './inspector/Motion.svelte'
  import TranscriptPanel from './transcript/TranscriptPanel.svelte'
  import Presets from './Presets.svelte'

  const all = $derived([
    { id: 'presets', label: t('Presets'), icon: 'sparkle' },
    { id: 'background', label: t('Background'), icon: 'frame' },
    { id: 'cursor', label: t('Cursor'), icon: 'cursor' },
    { id: 'camera', label: t('Camera'), icon: 'camera' },
    { id: 'zoom', label: t('Zoom'), icon: 'zoom' },
    { id: 'captions', label: t('Captions'), icon: 'captions' },
    { id: 'transcript', label: t('Transcript'), icon: 'transcript' },
    { id: 'audio', label: t('Audio'), icon: 'audio' },
    { id: 'keystrokes', label: t('Keystrokes'), icon: 'command' },
    { id: 'motion', label: t('Animation'), icon: 'motion' },
  ] as const satisfies ReadonlyArray<{ id: string; label: string; icon: IconName }>)
  type Tab = (typeof all)[number]['id']
  // A still (a screenshot) has no cursor, camera, sound, or time: only its look. It remembers its own tab.
  const still = isStill(doc.project!.sources)
  const tabs = $derived(still ? all.filter((x) => x.id === 'presets' || x.id === 'background') : all)
  const key = still ? 'editor.stillTab' : 'editor.tab'

  const saved = localStorage.getItem(key)
  let tab = $state<Tab>(untrack(() => tabs.some((x) => x.id === saved)) ? (saved as Tab) : still ? 'presets' : 'background')
  $effect(() => localStorage.setItem(key, tab))

  // A newly selected zoom or voiceover brings up its settings.
  $effect(() => {
    selection.ids.join()
    untrack(() => {
      const p = doc.project
      if (p?.zooms.some((z) => selection.ids.includes(z.id))) tab = 'zoom'
      else if (p?.voiceovers.some((v) => selection.ids.includes(v.id))) tab = 'audio'
    })
  })

  // Owed camera analysis (an effect on, its matte or face track missing) runs whatever tab is open.
  $effect(() => ensureCameraAnalysis())
  $effect(() => ensureVoice())

  const rail = $state<HTMLButtonElement[]>([])
  function onkeydown(e: KeyboardEvent) {
    const i = tabs.findIndex((x) => x.id === tab)
    const to: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }
    if (!(e.key in to)) return
    e.preventDefault()
    const j = (to[e.key] + tabs.length) % tabs.length
    tab = tabs[j].id
    rail[j]?.focus()
  }

  const st = $derived(doc.project!.style)
  const init = defaultStyle()
  const current = $derived(tabs.find((x) => x.id === tab)!)
</script>

<aside class="inspector">
  <div class="rail" role="tablist" aria-orientation="vertical" aria-label={t('Settings')} tabindex="-1" {onkeydown}>
    {#each tabs as x, i (x.id)}
      <button
        bind:this={rail[i]}
        role="tab"
        id="tab-{x.id}"
        aria-selected={tab === x.id}
        aria-controls="panel"
        tabindex={tab === x.id ? 0 : -1}
        class:on={tab === x.id}
        onclick={() => (tab = x.id)}
        {@attach tooltip(x.label, undefined, 'right')}
      >
        <Icon name={x.icon} size={20} />
      </button>
    {/each}
  </div>

  <div class="panel" id="panel" role="tabpanel" aria-labelledby="tab-{tab}">
    <!-- The transcript and presets bring their own title bar (subtitle export, Save current look) and scroll themselves. -->
    {#if tab !== 'transcript' && tab !== 'presets'}<h2>{current.label}</h2>{/if}
    {#key tab}<div class="content" class:bare={tab === 'transcript' || tab === 'presets'}>
      {#if tab === 'presets'}
        <Presets />
      {:else if tab === 'background'}
        <Background />
      {:else if tab === 'cursor'}
        <Cursor />
      {:else if tab === 'camera'}
        <Camera />
      {:else if tab === 'zoom'}
        <Zoom />
      {:else if tab === 'captions'}
        <Captions />
      {:else if tab === 'transcript'}
        <TranscriptPanel />
      {:else if tab === 'audio'}
        <Audio />
      {:else if tab === 'keystrokes'}
        <Section>
          <Toggle label={t('Show keystrokes')} hint={t('Shortcuts and keys you press appear as keycaps. Password fields are never shown.')} checked={st.keystrokes.visible} onchange={(v) => edit((p) => (p.style.keystrokes.visible = v))} />
          <Slider label={t('Size')} value={st.keystrokes.size} min={0.5} max={2} step={0.05} initial={init.keystrokes.size} disabled={!st.keystrokes.visible} format={(v) => number(v, { style: 'percent' })} onchange={(v, m) => edit((p) => (p.style.keystrokes.size = v), m)} />
        </Section>
      {:else}
        <Motion />
      {/if}
    </div>{/key}
  </div>
</aside>

<style>
  .inspector { flex: none; display: flex; padding-left: var(--gutter); }
  /* In a short window the tabs scroll instead of squashing. */
  .rail { flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; width: 52px; padding: 6px 0; overflow-y: auto; scrollbar-width: none; }
  .rail button {
    flex: none;
    display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 9px;
    background: none; color: var(--fg-faint);
  }
  @media (max-height: 700px) {
    .rail { gap: 2px; }
    .rail button { height: 32px; }
  }
  .rail button:hover { color: var(--fg-default); background: var(--surface-hover); }
  .rail button.on { color: var(--fg-default); background: var(--surface-150); box-shadow: var(--hairline); }
  .panel {
    width: 328px; display: flex; flex-direction: column; min-height: 0; border-radius: var(--radius-lg);
    background: var(--surface-root); box-shadow: var(--hairline);
  }
  h2 { flex: none; margin: 0; padding: 14px 16px 4px; font-size: 13px; font-weight: 600; }
  /* Content fades out under the title instead of being cut by a hard edge when scrolled. */
  /* The scrollbar gutter is always reserved (and counted in the right padding), so controls keep
     their place whether or not a tab overflows. */
  .content {
    flex: 1; min-height: 0; overflow-y: auto; scrollbar-gutter: stable; padding: 0 6px 8px 16px; --label-w: 88px;
    mask-image: linear-gradient(transparent, #000 10px);
  }
  .content.bare { display: flex; flex-direction: column; overflow: hidden; padding: 0 16px; mask-image: none; }
</style>
