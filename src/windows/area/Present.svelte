<!-- Presenting: the overlay of one display while its screen is shown to other people. A slim bar under the menu
     bar picks what lies under the drawing: the screen as it was (Frozen), an empty board (Blank), or the screen
     as it is (Live). Each keeps its own drawing, and one dissolves into the next: every backdrop stays a layer
     of its own with its ink, so a switch only changes two opacities, which the compositor does without a
     repaint. Live's drawing leaves by itself, like the pen's in a recording, and
     with no tool there the overlay lets the mouse and the keys through to the screen (shell:through): only
     the bar takes the mouse, while the pointer is on it. Capture goes to the recorder's toolbar.
     The bar drags by the handle at its left end, and each display keeps where it was left. Its width never
     changes: a tool that cannot work on a backdrop keeps its place, off. -->
<script lang="ts">
  import { untrack } from 'svelte'
  import { COLORS, ERASER, P3, paintShapes, TOOLS, type Shape, type Tool } from '../../engine/overlays/annotate.ts'
  import { DRAW_FADE, DRAW_HOLD } from '../../engine/overlays/drawings.ts'
  import { invoke } from '../../lib/ipc.ts'
  import { digit, letter } from '../../lib/letter.ts'
  import { t } from '../../shared/i18n.ts'
  import UiIcon from '../../ui/Icon.svelte'
  import { consumesKey } from '../editor/commands/registry.ts'
  import Icon from '../recorder/Icon.svelte'
  import Segmented from '../../ui/Segmented.svelte'
  import Marks from './Marks.svelte'
  import Tools from './Tools.svelte'

  type Backdrop = 'frozen' | 'blank' | 'live'

  let {
    display,
    width,
    height,
    top,
    first,
    freeze,
  }: {
    display: number // its id
    width: number // the display, in points
    height: number
    top: number // under the menu bar
    first: ImageData | null // the display as the presentation opened; null: the freeze failed
    freeze: () => Promise<ImageData | null> // the display as it is now, without this overlay
  } = $props()

  const BACKDROPS: Array<{ value: Backdrop; label: string }> = $derived([
    { value: 'frozen', label: t('Frozen') },
    { value: 'blank', label: t('Blank') },
    { value: 'live', label: t('Live') },
  ])

  let frame = $state.raw(untrack(() => first)) // what Frozen shows
  let backdrop = $state<Backdrop>(untrack(() => (first ? 'frozen' : 'live'))) // a freeze that failed opens live
  let tool = $state<Tool | null>(untrack(() => (first ? 'pen' : null))) // to draw at once; on the live screen, nothing is in the way
  let color = $state(COLORS[0].value)
  let ink = $state<Record<Backdrop, Shape[]>>({ frozen: [], blank: [], live: [] })
  let past = $state.raw<Record<Backdrop, Shape[][]>>({ frozen: [], blank: [], live: [] }) // the shapes before each gesture, for undo
  let gesture = 0 // the gesture the last change came from: one undo step each
  let frameCanvas = $state<HTMLCanvasElement>()
  let bar = $state(false) // the pointer is on the bar
  let busy = false // a freeze is on its way

  const TOOLSET = [...TOOLS, ERASER]
  // Pixelating needs pixels under it: only the frozen screen has them.
  const off = $derived<Tool[]>(backdrop === 'frozen' ? [] : ['blur'])
  const through = $derived(backdrop === 'live' && !tool)
  $effect(() => void invoke('shell:through', through, bar))

  // ---- Live ink leaves: DRAW_HOLD s after the last change it fades as one, over DRAW_FADE ----

  let fading = $state(false)
  let drawing = false // a press is down on the drawing
  let hold = 0
  function rest() {
    clearTimeout(hold)
    fading = false
    if (backdrop === 'live' && !drawing && ink.live.length) hold = window.setTimeout(fade, DRAW_HOLD * 1000)
  }
  /** On a timer, not the transition's end: with reduced motion there is no transition to end. */
  function fade() {
    fading = true
    hold = window.setTimeout(() => {
      fading = false
      ink.live = []
      past = { ...past, live: [] }
    }, DRAW_FADE * 1000)
  }
  $effect(() => () => clearTimeout(hold))

  function draw(next: Shape[], g: number) {
    if (g !== gesture) past = { ...past, [backdrop]: [...past[backdrop], $state.snapshot(ink[backdrop])] }
    gesture = g
    ink[backdrop] = next
    rest()
  }
  function undo() {
    const steps = past[backdrop]
    if (!steps.length) return
    ink[backdrop] = steps.at(-1)!
    past = { ...past, [backdrop]: steps.slice(0, -1) }
    gesture = 0
    rest()
  }
  function clear() {
    if (!ink[backdrop].length) return
    past = { ...past, [backdrop]: [...past[backdrop], $state.snapshot(ink[backdrop])] } // its own undo step, after an undo too
    ink[backdrop] = []
    gesture = 0
    rest()
  }

  /** Frozen from the live screen is a new frame with nothing on it; from the board, the frame held, as drawn on. */
  async function show(b: Backdrop) {
    if (b === backdrop || busy) return
    ;(document.activeElement as HTMLElement | null)?.blur() // places text still being typed
    if (b === 'frozen' && (backdrop === 'live' || !frame)) {
      busy = true
      const f = await freeze()
      busy = false
      if (!f) return
      frame = f
      ink.frozen = []
      past = { ...past, frozen: [] }
    }
    backdrop = b
    gesture = 0
    if (b === 'live' ? tool === 'blur' : !tool || (b === 'blank' && tool === 'blur')) tool = 'pen' // a board is to draw on
    rest()
  }

  function key(e: KeyboardEvent) {
    if (consumesKey(e.target, e.key)) return
    const k = letter(e)
    if (e.metaKey && !e.ctrlKey && !e.altKey && k === 'z') return (e.preventDefault(), undo())
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const b = BACKDROPS[Number(e.shiftKey ? e.key : digit(e)) - 1]
    const t = TOOLSET.find((t) => t.key === k && !off.includes(t.id))
    if (b) show(b.value)
    else if (k === 'v') tool = null
    else if (t) tool = t.id
  }

  // ---- The bar's place: its top center, in the display's points; none: under the menu bar, centered ----

  const SPOT = untrack(() => `present.bar@${display}`)
  const SETTLE = 12 // pt: dropped this near its home, it goes home
  type Spot = { x: number; y: number }
  const saved = (): Spot | null => {
    try {
      const s = JSON.parse(localStorage.getItem(SPOT) ?? 'null')
      return Number.isFinite(s?.x) && Number.isFinite(s?.y) ? { x: s.x, y: s.y } : null
    } catch {
      return null
    }
  }
  let spot = $state(saved())
  let barWidth = $state(0)
  let grab: Spot | null = $state(null) // where on the bar the press is, from its place
  const home = $derived({ x: Math.round(width / 2), y: top + 8 })
  /** On the display with the margin it has at home, in whole points, whatever was saved for another arrangement. */
  const place = $derived.by(() => {
    const s = spot ?? home
    const half = Math.ceil(barWidth / 2) + 8
    return { x: Math.round(Math.max(half, Math.min(width - half, s.x))), y: Math.round(Math.max(top + 8, Math.min(height - 48, s.y))) }
  })
  function grabBar(e: PointerEvent) {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    grab = { x: e.clientX - place.x, y: e.clientY - place.y }
  }
  const dragBar = (e: PointerEvent) => grab && (spot = { x: e.clientX - grab.x, y: e.clientY - grab.y })
  function dropBar() {
    if (!grab) return
    grab = null
    spot = Math.hypot(place.x - home.x, place.y - home.y) < SETTLE ? null : place
    if (spot) localStorage.setItem(SPOT, JSON.stringify(spot))
    else localStorage.removeItem(SPOT)
  }

  const paintFrame = (canvas: HTMLCanvasElement) => {
    if (!frame) return
    ;[canvas.width, canvas.height] = [frame.width, frame.height]
    canvas.getContext('2d', P3)!.putImageData(frame, 0, 0)
  }
  /** A backdrop's shapes, painted with the code that paints a screenshot's. Repaints whenever one of them changes.
   *  A backdrop nobody drew on holds no pixels: three canvases the size of a 5K display are 130 MB. */
  const paintInk = (b: Backdrop) => (canvas: HTMLCanvasElement) => {
    const shapes = ink[b]
    const k = devicePixelRatio
    const [w, h] = shapes.length ? [Math.round(width * k), Math.round(height * k)] : [1, 1]
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h] // a resize reallocates: only at the first shape
    const ctx = canvas.getContext('2d', P3)!
    ctx.clearRect(0, 0, w, h)
    paintShapes(ctx, shapes, (b === 'frozen' && frameCanvas) || canvas, k)
  }
</script>

<svelte:window onkeydown={key} />

<div class="present">
  <div class="layer stages" class:live={backdrop === 'live'}>
    {#each BACKDROPS as b (b.value)}
      <div class="layer stage" class:on={backdrop === b.value}>
        {#if b.value === 'frozen'}
          <canvas bind:this={frameCanvas} class="layer" {@attach paintFrame}></canvas>
        {:else if b.value === 'blank'}
          <div class="layer board"></div>
        {/if}
        <canvas class="layer" class:fading={b.value === 'live' && fading} style:--fade="{DRAW_FADE}s" {@attach paintInk(b.value)}></canvas>
      </div>
    {/each}
  </div>
  {#if !through}
    <div
      class="layer"
      role="presentation"
      onpointerdowncapture={() => ((drawing = true), rest())}
      onpointerup={() => ((drawing = false), rest())}
      onpointercancel={() => ((drawing = false), rest())}
    >
      <Marks shapes={ink[backdrop]} {tool} {color} {width} {height} onchange={draw} />
    </div>
  {/if}
  <div class="bar" role="group" aria-label={t('Presentation')} bind:offsetWidth={barWidth} style:left="{place.x}px" style:top="{place.y}px" onpointerenter={() => (bar = true)} onpointerleave={() => (bar = false)}>
    <span class="handle" class:held={!!grab} role="presentation" onpointerdown={grabBar} onpointermove={dragBar} onpointerup={dropBar} onpointercancel={dropBar} onlostpointercapture={dropBar}><Icon name="handle" width={8} height={14} /></span>
    <button class="capture" onclick={() => invoke('shell:pick', null)}><UiIcon name="frame" size={16} />{t('Capture')}</button>
    <span class="rule"></span>
    <Segmented ariaLabel={t('Backdrop')} options={BACKDROPS} value={backdrop} onchange={show} />
    <span class="rule"></span>
    <Tools {tool} {color} tools={TOOLSET} {off} onpick={(t) => (tool = t)} onpointer={() => (tool = null)} oncolor={(c) => (color = c)} onundo={undo} undoable={past[backdrop].length > 0} onclear={clear} clearable={ink[backdrop].length > 0} />
    <span class="rule"></span>
    <button class="close" aria-label={t('Close')} onclick={() => invoke('shell:close-picker')}><span class="circle"><UiIcon name="close" size={12} /></span></button>
  </div>
</div>

<style>
  .present {
    position: fixed;
    inset: 0;
    cursor: default;
    user-select: none;
  }
  .layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  /* A backdrop and its ink, one dissolving into the next. Only opacity moves: no layer repaints.
     The next one comes in over the last, which stays whole under it until it is in: two layers both half
     there let the live screen flash through. To the live screen nothing comes in, so the last one fades. */
  .stages {
    --dissolve: 320ms; /* a whole screen changing: longer than a control, and the curve spends most of it settling */
    isolation: isolate;
    pointer-events: none;
  }
  .stage {
    opacity: 0;
    transition: opacity 0s linear var(--dissolve);
  }
  .stages.live .stage {
    transition: opacity var(--dissolve) var(--ease-out);
  }
  .stages .stage.on {
    z-index: 1;
    opacity: 1;
    transition: opacity var(--dissolve) var(--ease-out);
  }
  /* The board: the theme's ground, with a faint grid of dots to draw along. */
  .board {
    background:
      radial-gradient(circle, var(--border-default) 1px, transparent 1.5px) 0 0 / 24px 24px,
      var(--surface-root);
  }
  .fading {
    opacity: 0;
    transition: opacity var(--fade) var(--ease-out);
  }
  .bar {
    --ground: var(--surface-root);
    position: absolute;
    translate: round(-50%, 1px) 0; /* its width follows its labels: the left edge stays on a whole point */
    display: flex;
    align-items: center;
    gap: 2px;
    height: 40px;
    padding: 0 6px;
    border-radius: var(--radius-lg); /* concentric: 6 px buttons inside 6 px padding */
    background: var(--surface-root);
    box-shadow: var(--hairline), var(--shadow-pop); /* the hairline: the board under it has its color */
    color: var(--fg-default);
    white-space: nowrap;
  }
  .handle {
    display: grid;
    place-items: center;
    width: 18px;
    height: 28px;
    color: var(--fg-faint);
    cursor: grab;
    touch-action: none;
  }
  .handle.held {
    cursor: grabbing;
  }
  .rule {
    width: 0.5px;
    height: 18px;
    margin: 0 6px;
    background: var(--border-default);
  }
  .capture {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 8px 0 6px;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--fg-secondary);
    font-size: 12px;
    font-weight: 500;
  }
  .capture:hover {
    background: var(--surface-hover);
    color: var(--fg-default);
  }
  .close {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
  }
  .circle {
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--surface-inverse);
    color: var(--fg-inverse);
  }
  .close:hover .circle {
    background: var(--surface-inverse-hover);
  }
  .capture:focus-visible,
  .close:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: -2px;
  }
</style>
