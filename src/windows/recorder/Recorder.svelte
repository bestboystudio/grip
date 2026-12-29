<!-- Recording toolbar, bottom center of the active display or where it was dragged there: a handle, close,
     the source (one button, with Display / Window / Area / Device in its menu), camera, microphone with a
     live level, and system audio as icons, Present, settings. While another app watches the screen
     (shell.shared), Present says so in words, and the bar is wider by them (SHARED in the shell), as it is
     in a language whose words are longer than English (shell:words): nothing
     opens by itself, since a presentation nobody asked for covered the screen of someone who forgot the
     share. A downloaded update veils it until the user restarts or puts it off (Later, Esc) for a day.
     It only asks: the shell (electron/shell/recorder.ts) starts, stops, and reports the recording. -->
<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { blur, fade } from 'svelte/transition'
  import { dropFiles, invoke, on } from '../../lib/ipc.ts'
  import Icon from './Icon.svelte'
  import { tooltip } from '../../ui/tooltip.ts'
  import ZoomHint from './ZoomHint.svelte'
  import { t } from '../../shared/i18n.ts'
  import { springProgress, type SpringConfig } from '../../engine/motion/spring.ts'
  import {
    ensurePermission,
    inputs,
    meterLevel,
    popup,
    setSettings,
    shell,
    startRequest,
    windowList,
    type Device,
    type MenuItem,
    type Mode,
    type Settings,
    type Target,
    type WindowSource,
  } from './shell.svelte.ts'

  let { params }: { params: URLSearchParams } = $props()

  const MODES: Array<{ id: Mode; label: string; w: number; h: number }> = $derived([
    { id: 'display', label: t('Display'), w: 27.5, h: 21 },
    { id: 'window', label: t('Window'), w: 26.5, h: 20.4 },
    { id: 'area', label: t('Area'), w: 24, h: 24 },
    { id: 'device', label: t('Device'), w: 24, h: 24 },
  ])

  let lists = $state<{ cameras: Device[]; mics: Device[]; devices: Device[] }>({ cameras: [], mics: [], devices: [] })
  let listed = $state(false) // the devices came in, or took too long to wait for
  let level = $state(0)
  let countdown = $state<{ n: number; name: string; zoom: boolean } | null>(null)

  const s = $derived(shell.settings)
  const camera = $derived(lists.cameras.find((c) => c.id === s?.camera))
  const mic = $derived(lists.mics.find((m) => m.id === s?.mic))
  /** The bar at its natural width: what its words need in this language, the longest source's name included, so
   *  picking another source never resizes it. */
  let bar = $state<HTMLElement>()
  $effect(() => {
    if (!bar || !ready || countdown) return
    void MODES // measured again when the language changes
    bar.style.width = 'max-content'
    invoke('shell:words', bar.getBoundingClientRect().width, shell.shared)
    bar.style.width = ''
  })
  /** What the source button names: the mode being picked in, else the one picked last (area before the first). */
  const source = $derived(MODES.find((m) => m.id === (shell.mode ?? s?.mode)) ?? MODES[2])
  const refresh = () =>
    inputs().then((x) => {
      lists = x
      listed = true
    })
  // The shell shows the toolbar once it has drawn itself with its settings and devices (shell:painted):
  // never an empty panel, or a label that changes as it appears.
  const ready = $derived(listed && !!s)
  $effect(() => {
    if (ready) requestAnimationFrame(() => setTimeout(() => invoke('shell:painted'))) // after the frame that draws it
  })
  // Then, once the overlays it loads next are in, the compositor warms up for the first editor (Renderer.warm).
  let warmed = false
  $effect(() => {
    if (!ready || warmed) return
    warmed = true
    requestIdleCallback(() => import('../../engine/gpu/renderer.ts').then(({ Renderer }) => Renderer.warm()).catch((e) => console.warn('[toolbar] GPU warm-up:', e)), { timeout: 3000 })
  })

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  /** A value on a spring (the engine's closed form). A new target mid-glide keeps its velocity, so a
   *  sweep across the bar reads as one motion. */
  class Glide {
    current = $state(0)
    velocity = $state(0) // units per second
    moving = false
    #from = 0
    #to = 0
    #v0 = 0
    #t0 = 0
    #spring: SpringConfig
    constructor(spring: SpringConfig) {
      this.#spring = spring
    }
    #at = (now: number) => this.#from + (this.#to - this.#from) * springProgress((now - this.#t0) / 1000, this.#spring, this.#v0)
    set(to: number, instant: boolean) {
      const now = performance.now()
      const p = this.moving ? this.#at(now) : this.current
      if (instant || (!this.moving && Math.abs(to - p) < 0.5)) {
        this.moving = false
        this.current = to
        this.velocity = 0
        return
      }
      const v = this.moving ? (this.#at(now + 1) - p) * 1000 : 0
      ;[this.#from, this.#to, this.#v0, this.#t0] = [p, to, v / (to - p || 1e-6), now]
      if (this.moving) return
      this.moving = true
      const tick = (t: number) => {
        if (!this.moving) return
        const now = Math.max(t, this.#t0)
        const next = this.#at(now)
        const v = (this.#at(now + 1) - next) * 1000
        this.moving = Math.abs(this.#to - next) > 0.05 || Math.abs(v) > 5
        this.current = this.moving ? next : this.#to
        this.velocity = this.moving ? v : 0
        if (this.moving) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  }
  // Every button's box is 52 px tall, 6 px inside the bar. A bubble keeps 2 px in from its sides, so
  // one beside the locked bubble stays its own drop instead of joining it into one slab.
  const BOX = { top: 6, height: 52, side: 2 }
  /** A box's corner at rest, concentric with the bar's: the window corner less the 6 px inset. */
  const CORNER = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--radius-window')) - BOX.top
  let pointer: { x: number; y: number } | null = null
  /** A highlight under a button that flows to the next one like a drop of liquid: it stretches
   *  behind as it speeds up, thins as it stretches, and settles with a little give. The hover one
   *  also leans toward the pointer. */
  class Pill {
    el = $state<HTMLElement | null>(null)
    x: Glide // center
    w: Glide
    y: Glide // lean
    #magnetic: boolean
    constructor(spring: SpringConfig, magnetic: boolean) {
      this.x = new Glide(spring)
      this.w = new Glide(spring)
      this.y = new Glide(spring)
      this.#magnetic = magnetic
    }
    /** Flow to `el`; it jumps there when it comes from nowhere. */
    to(el: HTMLElement | null) {
      const from = this.el
      this.el = el
      if (!el?.isConnected) return
      const r = el.getBoundingClientRect()
      const cx = r.left - el.parentElement!.getBoundingClientRect().left + r.width / 2
      const lean = (d: number, k: number, max: number) => Math.max(-max, Math.min(max, d * k))
      const pull = this.#magnetic && pointer ? { x: lean(pointer.x - cx, 0.12, 5), y: lean(pointer.y - BOX.top - BOX.height / 2, 0.15, 2.5) } : { x: 0, y: 0 }
      const instant = !from || reduced.matches
      this.x.set(cx + pull.x, instant)
      this.w.set(r.width - 2 * BOX.side, instant)
      this.y.set(pull.y, instant)
    }
    /** The drawn box: longer and thinner with speed, the stretch trailing behind the center, and
     *  its corners rounding off into a round head and a long tail. At rest, the button's box. */
    get box() {
      const v = this.x.velocity
      const flow = 1 - Math.exp(-Math.abs(v) / 1200) // 0 at rest, easing toward 1 with speed
      const stretch = 40 * flow
      const height = BOX.height - 9 * flow
      const head = CORNER + (height / 2 - CORNER) * flow
      const tail = head + stretch * 0.8 * flow
      const [l, r] = v > 0 ? [tail, head] : [head, tail]
      return {
        left: this.x.current - this.w.current / 2 - (v > 0 ? stretch : 0),
        top: BOX.top + (BOX.height - height) / 2 + this.y.current,
        width: this.w.current + stretch,
        height,
        radius: `${l}px ${r}px ${r}px ${l}px / ${head}px`,
      }
    }
  }
  // Unhurried, with a little give as it settles (damping ratio 0.85, 0.6% past): a response of
  // 0.35 s for hover and 0.42 s for the chosen mode, 95% of the way in about 210 ms and 250 ms.
  const hover = new Pill({ stiffness: 322, damping: 30.5, mass: 1 }, true)
  const chosen = new Pill({ stiffness: 224, damping: 25.4, mass: 1 }, false)
  let sourceEl = $state<HTMLElement>()
  $effect(() => {
    const el = (shell.mode && sourceEl) || null
    untrack(() => chosen.to(el))
  })
  // Out of a button (the drag region between groups reads as out of the window): the highlight
  // waits a moment, so crossing a separator flows on instead of popping in again.
  let linger: ReturnType<typeof setTimeout> | undefined
  const leave = () => {
    clearTimeout(linger)
    linger = setTimeout(() => hover.to(null), 90)
  }
  function over(e: PointerEvent) {
    const target = (e.target as Element).closest<HTMLElement>('.close, .source, .mode, .pick, .gear')
    if (!target) return leave()
    clearTimeout(linger)
    hover.to(target)
  }
  /** A press on the handle drags the window (shell:handle). As a drag region, it could show no cursor. */
  function dragHandle(el: HTMLElement) {
    const r = el.getBoundingClientRect()
    invoke('shell:handle', { x: r.x, y: r.y, w: r.width, h: r.height })
    return () => invoke('shell:handle', null)
  }
  function move(e: PointerEvent) {
    pointer = { x: e.clientX, y: e.clientY } // the bar fills the window
    if (hover.el) hover.to(hover.el)
  }
  const SWAP = { amount: 2, duration: 200 }

  // Devices come and go (USB, Continuity): refresh when the picker opens and on every plug.
  $effect(() => {
    if (shell.picking || params.has('preview')) refresh()
  })
  // Live level of the chosen microphone while the picker is on screen. Keyed by id: a list refresh
  // yields a new but equal mic, which must not reopen it.
  const micId = $derived(mic?.id)
  $effect(() => {
    level = 0
    if (!(shell.picking || params.has('preview')) || !micId) return
    // A mic that does not open says why, once per mic; false (a later start or stop came first) is no news.
    invoke('recording:micMonitor', micId).catch((e: Error) => {
      if (silent.has(micId)) return
      silent.add(micId)
      invoke('shell:warn', e.message)
    })
    return () => invoke('recording:micMonitorStop').catch(() => {})
  })
  const silent = new Set<string>()

  onMount(() => {
    refresh()
    setTimeout(() => (listed = true), 300) // a virtual camera's plugin can take seconds to list: show without the devices then
    const offs = [
      on('recording:micLevel', (l: { peak?: number }) => (level = meterLevel(Number(l?.peak) || 0))),
      on('camera:devices', refresh),
      on('shell:escape', () => (countdown = null)), // the shell ended the countdown already
      // Hidden, it shows once it has drawn what came before (this pick's state): never a frame of the last one.
      on('shell:draw', (n: number) => requestAnimationFrame(() => setTimeout(() => invoke('shell:drawn', n)))),
    ]
    return () => offs.forEach((off) => off())
  })

  /** The source's menu. A screen source enters its picking mode, or leaves it when picked again; a device
   *  has no screen to pick on, so its submenu records the one chosen. */
  async function pickSource(el: HTMLElement) {
    const devices: MenuItem[] = lists.devices.length
      ? lists.devices.map((d) => ({ id: d.id, label: d.name }))
      : [
          { label: t('No iPhone or iPad yet'), enabled: false },
          { label: t('Plug one in with a cable, then unlock it'), enabled: false },
        ]
    const id = await popup([...MODES.filter((m) => m.id !== 'device').map((m) => ({ id: m.id, label: m.label, checked: source.id === m.id })), { label: t('Device'), submenu: devices }], el)
    const device = lists.devices.find((d) => d.id === id)
    if (device) {
      invoke('shell:pick', 'device') // the frozen overlays of another source go
      return record(device.name, { kind: 'device', deviceId: device.id })
    }
    if (id) invoke('shell:pick', shell.mode === id ? null : id)
  }

  /** Right-click on the source: the recordable windows as a list, for one that is hidden or hard to point at. */
  async function pickWindow(el: HTMLElement) {
    const list = await windowList()
    const label = (w: WindowSource) => (w.title ? `${w.app} - ${w.title.length > 60 ? `${w.title.slice(0, 59)}…` : w.title}` : w.app)
    const id = await popup(list.length ? list.map((w) => ({ id: String(w.id), label: label(w) })) : [{ label: t('No windows to record'), enabled: false }], el)
    const win = list.find((w) => String(w.id) === id)
    if (!win) return
    invoke('shell:pick', null)
    record(win.app, { kind: 'window', windowId: win.id })
  }

  /** Record a target picked from a menu: the countdown runs here, on the toolbar. */
  async function record(name: string, target: Target) {
    if (s?.countdown) {
      hover.to(null) // its button goes with the countdown
      countdown = { n: 3, name, zoom: target.kind !== 'device' } // an iPhone has no cursor to zoom on
      invoke('shell:countdown', true, 'toolbar') // Esc, a lock, or a quit ends it from the shell (shell:escape)
      const mine = countdown // canceled, or replaced by a newer countdown: this one stops
      while (countdown === mine && mine.n > 0) {
        await new Promise((r) => setTimeout(r, 1000))
        if (countdown === mine) mine.n--
      }
      if (countdown !== mine) return
      countdown = null
    }
    invoke('shell:start', startRequest(target)) // the shell keeps the target (the pen's display)
  }
  const stopCountdown = () => ((countdown = null), invoke('shell:countdown', false, 'toolbar'))

  async function pickInput(kind: 'camera' | 'mic', el: HTMLElement) {
    const list = kind === 'camera' ? lists.cameras : lists.mics
    const current = kind === 'camera' ? camera : mic
    const none = kind === 'camera' ? t('No camera') : t('No microphone')
    const id = await popup(
      [
        { id: 'none', label: none, checked: !current },
        { separator: true },
        ...(list.length ? list.map((d) => ({ id: d.id, label: d.name, checked: d.id === current?.id })) : [{ label: kind === 'camera' ? t('No cameras found') : t('No microphones found'), enabled: false }]),
        ...(kind === 'camera' && current ? [{ separator: true }, { id: 'preview', label: t('Show Camera Preview'), checked: !!s?.showCamera }] : []),
      ],
      el,
    )
    if (!id) return
    if (id === 'preview') return setSettings({ showCamera: !s?.showCamera })
    if (id === 'none') return setSettings({ [kind]: null })
    // Just in time: the system prompt (or System Settings) appears when the user picks a device.
    if (await ensurePermission(kind === 'camera' ? 'camera' : 'microphone')) setSettings({ [kind]: id })
  }

  async function openSettings(el: HTMLElement) {
    if (!s) return
    const toggles: Array<[keyof Settings, string]> = [
      ['countdown', t('Countdown Before Recording')],
      ['showWidget', t('Show Recording Controls', 'checkbox')],
      ['speakerNotes', t('Show Speaker Notes')],
      ['hideDesktopIcons', t('Hide Desktop Icons')],
      ['autoZoom', t('Auto Zoom')],
    ]
    const recent: MenuItem[] = await invoke('shell:recent').catch(() => [])
    const id = await popup(
      [
        ...toggles.map(([id, label]) => ({ id, label, checked: !!s[id] })),
        { separator: true },
        { label: t('Recent'), enabled: recent.length > 0, submenu: recent },
        { id: 'open', label: t('Open Project…') },
        { id: 'settings', label: t('Settings…') },
      ],
      el,
    )
    const r = recent.find((r) => r.id && r.id === id)
    if (r) invoke(r.card ? 'shell:reopen' : 'shell:open-project', id)
    else if (id === 'open') invoke('shell:open-project')
    else if (id === 'settings') invoke('shell:open-settings')
    else if (id) setSettings({ [id]: !s[id as keyof Settings] })
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key !== 'Escape') return
    if (countdown) stopCountdown()
    else if (shell.update) invoke('update:later')
    else invoke('shell:close-picker')
  }}
  onmousedown={(e) => e.preventDefault()}
  ondragover={(e) => e.preventDefault()}
  ondrop={(e) => dropFiles(e).catch((err: Error) => invoke('shell:warn', err.message))}
/>
<!-- The keyboard comes here while the pointer is on the bar: only the key window shows its cursor. A click
     leaves the focus where it was (onmousedown above), as on any Mac button: a key typed over the bar (⇧, ↩)
     ringed the button clicked last, and ↩ pressed it. Tab still moves the focus, and rings it. -->
<svelte:body onpointerenter={() => invoke('shell:hover')} />

{#snippet pill(b: Pill['box'], on: boolean)}
  <span class="pill" class:on style:translate="{b.left}px {b.top}px" style:width="{b.width}px" style:height="{b.height}px" style:border-radius={b.radius}></span>
{/snippet}

<main class="bar hud" bind:this={bar} inert={!!shell.update} onpointerover={over} onpointermove={move} onpointerleave={leave}>
  {#if !ready}
    <!-- Its first frame already has its labels, so none plays its swap as it appears. -->
  {:else if countdown}
    <div class="countdown" role="status">
      <span class="n">{countdown.n}</span>
      <span class="what">{t('Recording {name}…', { name: countdown.name })}</span>
      {#if countdown.zoom}<ZoomHint short />{/if}
      <button class="action" onclick={stopCountdown}>{t('Cancel')}</button>
    </div>
  {:else}
    {@const c = chosen.box}
    {@const h = hover.box}
    <!-- One veil for both: the chosen mode is the hover bubble locked in place, and where the two meet
         they merge like drops instead of adding up to a glare. -->
    <span class="veil">{@render pill(c, !!chosen.el)}{@render pill(h, !!hover.el)}</span>
    <span class="handle" {@attach dragHandle}><Icon name="handle" width={8} height={14} /></span>
    <button class="close" aria-label={t('Close')} onclick={() => invoke('shell:close-picker')} {@attach tooltip(t('Close'), 'Esc')}><span class="circle"><Icon name="close" size={22} stroke={2.4} /></span></button>
    <span class="sep"></span>
    <!-- One button for the four sources: side by side, they made a bar too long to read at a glance. -->
    <button bind:this={sourceEl} class="source" class:on={!!shell.mode} aria-haspopup="menu" aria-pressed={!!shell.mode} onclick={(e) => pickSource(e.currentTarget)} oncontextmenu={(e) => pickWindow(e.currentTarget)}>
      {#key source.id}
        <span class="what" in:blur={SWAP}><span class="icon"><Icon name={source.id} width={source.w} height={source.h} /></span><span class="names">{source.label}{#each MODES as m (m.id)}<span>{m.label}</span>{/each}</span></span>
      {/key}
      <span class="chevron"><Icon name="chevron" width={11} height={6.6} stroke={1.5} /></span>
    </button>
    <span class="sep"></span>
    <button class="pick camera" class:off={!camera} aria-label={camera?.name ?? t('No camera')} onclick={(e) => pickInput('camera', e.currentTarget)} {@attach tooltip(camera?.name ?? t('No camera'))}>
      {#key !camera}<span class="glyph" in:blur={SWAP}><Icon name={camera ? 'camera' : 'camera-off'} size={21} stroke={1.75} /></span>{/key}
    </button>
    <button class="pick mic" class:off={!mic} aria-label={mic?.name ?? t('No microphone')} onclick={(e) => pickInput('mic', e.currentTarget)} {@attach tooltip(mic?.name ?? t('No microphone'))}>
      {#key !mic}<span class="glyph" in:blur={SWAP}><Icon name={mic ? 'mic' : 'mic-off'} width={12} height={17} stroke={1.5} /></span>{/key}
      {#if mic}<span class="meter" aria-hidden="true" transition:fade={{ duration: 180 }}><span style:width="max(3px, {level * 100}%)"></span></span>{/if}
    </button>
    <button class="pick system" class:off={!s?.systemAudio} aria-label={t('Record system audio')} aria-pressed={!!s?.systemAudio} onclick={() => setSettings({ systemAudio: !s?.systemAudio })} {@attach tooltip(s?.systemAudio ? t('Record system audio') : t('No system audio'))}>
      {#key !s?.systemAudio}<span class="glyph" in:blur={SWAP}><Icon name={s?.systemAudio ? 'speaker' : 'speaker-off'} width={20} height={16} stroke={1.5} /></span>{/key}
    </button>
    <span class="sep"></span>
    <!-- The other thing Grip does with a screen: draw on it for the people watching (Present.svelte, whose
         Capture comes back here). They watch already when the screen is shared, and the button says so. -->
    <button class="mode present" class:shared={shell.shared} onclick={() => invoke('shell:present')}>
      <span class="icon"><Icon name="present" size={24} /></span>
      {#if shell.shared}
        <span class="words"><span class="name">{t('Present')}</span><span class="why">{t('Your screen is shared')}</span></span>
      {:else}
        <span class="name">{t('Present')}</span>
      {/if}
    </button>
    <span class="sep"></span>
    <button class="gear" aria-label={t('Recording settings')} onclick={(e) => openSettings(e.currentTarget)} {@attach tooltip(t('Recording settings'))}>
      <Icon name="gear" size={18} />
      <Icon name="chevron" width={11} height={6.6} stroke={1.5} />
    </button>
  {/if}
</main>
{#if shell.update}
  <div class="update hud" role="status" transition:fade={{ duration: 180 }}>
    <span class="note">{t('Grip {version} is ready to install.', { version: shell.update })}</span>
    <button class="action" onclick={() => invoke('update:later')}>{t('Later')}</button>
    <button class="action primary" onclick={() => invoke('update:restart')}>{t('Restart to update')}</button>
  </div>
{/if}

<style>
  .bar {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    padding: 0 10px 0 4px; /* the gear's chevron ends 20 px in */
    border-radius: var(--radius-window);
    background: var(--surface-root);
    box-shadow: var(--hairline);
    color: var(--fg-default);
    -webkit-app-region: drag;
  }
  button {
    -webkit-app-region: no-drag;
    background: none;
    border: 0;
    padding: 0;
    display: flex;
    align-items: center;
    border-radius: calc(var(--radius-window) - 6px); /* concentric: 6 px inside the bar */
  }
  button:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: -2px;
  }
  /* The bar drags anywhere between its buttons, where the window server takes the pointer: no cursor.
     The handle drags it natively too (dragHandle), and shows the hand. */
  .handle {
    -webkit-app-region: no-drag;
    cursor: grab;
    display: grid;
    place-items: center;
    width: 20px;
    height: 52px;
    color: var(--fg-faint);
  }
  .close {
    width: 43px;
    height: 52px;
    justify-content: center;
  }
  .circle {
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--surface-inverse);
    color: var(--fg-inverse);
  }
  .close:hover .circle {
    background: var(--surface-inverse-hover);
  }
  /* Every hover box is 52 px tall, 6 px inside the bar, and the camera, microphone, and system audio
     boxes touch: the highlight moves along one track from button to button without dropping out. */
  .sep {
    width: 0.5px;
    height: 44px;
    margin: 1px 6.25px 0;
    background: var(--border-default);
  }
  .close {
    margin-right: 1.5px;
  }
  /* It takes the room the other boxes leave, and the shell sets the bar's width (TOOLBAR, shell:words). */
  .source {
    flex: auto;
    height: 52px;
    padding: 0 12px 0 14px;
    gap: 8px;
    font-size: 13.2px;
    color: var(--fg-default);
  }
  .source .what {
    flex: auto;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .bar > :global(:not(.source, .countdown)) {
    flex: none;
  }
  /* The name shown, over every name at no height: the button is as wide as its longest one. */
  .names {
    display: grid;
    text-align: start;
    white-space: nowrap;
  }
  .names span {
    height: 0;
    visibility: hidden;
  }
  /* Icons of different widths share one box, so every name starts at the same place. */
  .source .icon {
    display: grid;
    place-items: center;
    width: 28px;
  }
  .chevron {
    display: flex;
    margin-top: 2px;
    color: var(--fg-secondary);
  }
  .mode {
    min-width: 60px;
    height: 52px;
    padding: 0 8px;
    flex-direction: column;
    justify-content: flex-start;
    padding-top: 6.75px;
    gap: 4.15px;
    color: var(--fg-default);
  }
  /* Icons of different heights share one centered box, so the labels line up. */
  .mode .icon {
    display: grid;
    place-items: center;
    height: 24px;
  }
  .mode .name {
    font-size: 10.3px;
    line-height: 13px;
    white-space: nowrap;
    color: var(--fg-secondary);
  }
  /* The hover and chosen-mode bubbles, under the buttons' content (the fixed bar is a stacking
     context). The veil draws both as solid shapes and fades their union to the hover veil's 7%
     (--surface-hover). */
  .veil {
    position: absolute;
    inset: 0;
    z-index: -1;
    opacity: 0.07;
    pointer-events: none;
  }
  .pill {
    position: absolute;
    left: 0;
    top: 0;
    background: var(--color-white);
    opacity: 0;
    pointer-events: none;
    transition: opacity 140ms ease;
  }
  .pill.on {
    opacity: 1;
  }
  /* Wider by SHARED (electron/shell/recorder.ts), which widens the window as much: the words sit beside
     the icon, and the tint is the one Auto zoom takes while on (ZoomHint). */
  .present.shared {
    min-width: 164px;
    flex-direction: row;
    align-items: center;
    padding: 0 12px;
    gap: 10px;
    background: color-mix(in srgb, var(--brand) 16%, transparent);
    box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--brand) 50%, transparent);
  }
  .present.shared:hover {
    background: color-mix(in srgb, var(--brand) 24%, transparent);
  }
  .words {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    white-space: nowrap;
  }
  .words .name {
    font-size: 13.2px;
    line-height: 17px;
    color: var(--fg-default);
  }
  .why {
    font-size: 10.3px;
    line-height: 13px;
    color: var(--brand-text);
  }
  /* An icon each: the device's name is in its menu and its tooltip. */
  .pick {
    position: relative;
    width: 46px;
    height: 52px;
    justify-content: center;
    padding-top: 1.5px;
    color: var(--fg-default);
  }
  .pick.off {
    color: var(--fg-faint);
  }
  .glyph {
    display: flex;
  }
  .mic :global(svg) {
    margin-top: -2.5px;
  }
  .system :global(svg) {
    margin-top: -1px;
  }
  /* Level of the chosen microphone: a faint track under it, the level a dot at silence. */
  .meter {
    position: absolute;
    left: 12px;
    right: 12px;
    top: 42.5px;
    height: 3px;
    border-radius: 1.5px;
    background: var(--control-track);
  }
  .meter span {
    display: block;
    height: 3px;
    border-radius: 1.5px;
    background: var(--fg-secondary);
    transition: width 60ms linear;
  }
  .gear {
    height: 52px;
    padding: 0 10px;
    gap: 6.5px;
    color: var(--fg-secondary);
  }
  .gear :global(svg + svg) {
    margin-top: 2px;
  }
  .countdown {
    flex: 1;
    min-width: 0; /* else a long name widens it past the bar, and Cancel with it */
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    font-size: 14px;
  }
  /* A long app name gives way: the hint and Cancel stay whole on the bar. */
  .countdown > :global(*) {
    flex: none;
  }
  .countdown .what {
    flex: 0 1 auto;
    min-width: 0;
    display: -webkit-box; /* two lines, then an ellipsis */
    overflow: hidden;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow-wrap: anywhere;
  }
  .countdown .n {
    font-size: 30px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    width: 24px;
    text-align: center;
  }
  /* Over the toolbar, which shows through dimmed. */
  .update {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 0 16px;
    border-radius: var(--radius-window);
    background: var(--surface-veil);
    box-shadow: var(--hairline);
    backdrop-filter: blur(2px);
    -webkit-app-region: drag;
  }
  .note {
    margin-right: 6px;
    font-size: 13px;
    text-wrap: balance; /* a long one takes a second line */
  }
  .action {
    -webkit-app-region: no-drag;
    flex: none;
    height: 26px;
    padding: 0 12px;
    border-radius: var(--radius-sm);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    font-size: 13px;
  }
  .action:hover {
    background: var(--surface-hover);
  }
  .action.primary {
    background: var(--surface-inverse);
    color: var(--fg-inverse);
    font-weight: 500;
  }
  .action.primary:hover {
    background: var(--surface-inverse-hover);
  }
</style>
