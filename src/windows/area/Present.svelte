<!-- Presenting: the overlay of one display while its screen is shown to other people. A slim bar under the menu
     bar picks what lies under the drawing: the screen as it was (Frozen), an empty board (Blank), or the screen
     as it is (Live). Each keeps its own drawing. Live's leaves by itself, like the pen's in a recording, and
     with no tool there the overlay lets the mouse and the keys through to the screen (shell:through): only
     the bar takes the mouse, while the pointer is on it. Capture goes to the recorder's toolbar. -->
<script lang="ts">
  import { untrack } from 'svelte'
  import { COLORS, letter, P3, paintShapes, TOOLS, type Shape, type Tool } from '../../engine/overlays/annotate.ts'
  import { DRAW_FADE, DRAW_HOLD } from '../../engine/overlays/drawings.ts'
  import { invoke } from '../../lib/ipc.ts'
  import UiIcon from '../../ui/Icon.svelte'
  import Segmented from '../../ui/Segmented.svelte'
  import Marks from './Marks.svelte'
  import Tools from './Tools.svelte'

  type Backdrop = 'frozen' | 'blank' | 'live'

  let {
    width,
    height,
    top,
    first,
    start,
    freeze,
  }: {
    width: number // the display, in points
    height: number
    top: number // under the menu bar
    first: ImageData | null // the display as the presentation opened, when it opened frozen
    start: 'frozen' | 'live'
    freeze: () => Promise<ImageData | null> // the display as it is now, without this overlay
  } = $props()

  const BACKDROPS: Array<{ value: Backdrop; label: string }> = [
    { value: 'frozen', label: 'Frozen' },
    { value: 'blank', label: 'Blank' },
    { value: 'live', label: 'Live' },
  ]

  let frame = $state.raw(untrack(() => first)) // what Frozen shows
  let backdrop = $state<Backdrop>(untrack(() => (first ? start : 'live'))) // a freeze that failed opens live
  let tool = $state<Tool | null>(untrack(() => (first && start === 'frozen' ? 'pen' : null))) // asked to draw, or only opened
  let color = $state(COLORS[0].value)
  let ink = $state<Record<Backdrop, Shape[]>>({ frozen: [], blank: [], live: [] })
  let past = $state.raw<Record<Backdrop, Shape[][]>>({ frozen: [], blank: [], live: [] }) // the shapes before each gesture, for undo
  let gesture = 0 // the gesture the last change came from: one undo step each
  let frameCanvas = $state<HTMLCanvasElement>()
  let bar = $state(false) // the pointer is on the bar
  let busy = false // a freeze is on its way

  // Pixelating needs pixels under it: only the frozen screen has them.
  const tools = $derived(backdrop === 'frozen' ? TOOLS : TOOLS.filter((t) => t.id !== 'blur'))
  const through = $derived(backdrop === 'live' && !tool)
  $effect(() => void invoke('shell:through', through, bar))

  // ---- Live ink leaves: DRAW_HOLD s after the last change it fades as one, over DRAW_FADE ----

  let fading = $state(false)
  let drawing = false // a press is down on the drawing
  let hold = 0
  function rest() {
    clearTimeout(hold)
    fading = false
    if (backdrop === 'live' && !drawing && ink.live.length) hold = window.setTimeout(() => (fading = true), DRAW_HOLD * 1000)
  }
  function faded() {
    if (!fading) return
    fading = false
    ink.live = []
    past = { ...past, live: [] }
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
    if (ink[backdrop].length) draw([], 0)
    gesture = 0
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
    if (e.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return
    const k = letter(e)
    if (e.metaKey && !e.ctrlKey && !e.altKey && k === 'z') return (e.preventDefault(), undo())
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const b = BACKDROPS[Number(e.key) - 1]
    const t = tools.find((t) => t.key === k)
    if (b) show(b.value)
    else if (k === 'v') tool = null
    else if (t) tool = t.id
  }

  const paintFrame = (canvas: HTMLCanvasElement) => {
    if (!frame) return
    ;[canvas.width, canvas.height] = [frame.width, frame.height]
    canvas.getContext('2d', P3)!.putImageData(frame, 0, 0)
  }
  /** The backdrop's shapes, painted with the code that paints a screenshot's. Repaints whenever one changes. */
  function paintInk(canvas: HTMLCanvasElement) {
    const k = devicePixelRatio
    const w = Math.round(width * k)
    const h = Math.round(height * k)
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h] // a resize reallocates: only once
    const ctx = canvas.getContext('2d', P3)!
    ctx.clearRect(0, 0, w, h)
    paintShapes(ctx, ink[backdrop], (backdrop === 'frozen' && frame && frameCanvas) || canvas, k)
  }
</script>

<svelte:window onkeydown={key} />

<div class="present">
  {#if backdrop === 'frozen' && frame}
    <canvas bind:this={frameCanvas} class="layer" {@attach paintFrame}></canvas>
  {:else if backdrop === 'blank'}
    <div class="layer board"></div>
  {/if}
  <canvas class="layer" class:fading style:--fade="{DRAW_FADE}s" ontransitionend={faded} {@attach paintInk}></canvas>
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
  <div class="bar" role="group" aria-label="Presentation" style:top="{top + 8}px" onpointerenter={() => (bar = true)} onpointerleave={() => (bar = false)}>
    <button class="capture" onclick={() => invoke('shell:pick', null)}><UiIcon name="frame" size={16} />Capture</button>
    <span class="rule"></span>
    <Segmented ariaLabel="Backdrop" options={BACKDROPS} value={backdrop} onchange={show} />
    <span class="rule"></span>
    <Tools {tool} {color} {tools} onpick={(t) => (tool = t)} onpointer={() => (tool = null)} oncolor={(c) => (color = c)} onundo={undo} undoable={past[backdrop].length > 0} onclear={clear} clearable={ink[backdrop].length > 0} />
    <span class="rule"></span>
    <button class="close" aria-label="Close" onclick={() => invoke('shell:close-picker')}><span class="circle"><UiIcon name="close" size={12} /></span></button>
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
  canvas {
    pointer-events: none;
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
    left: 50%;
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
