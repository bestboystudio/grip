<!-- Drawing on a screenshot, the pointer side of what annotate.ts paints. It lies over the image (the
     picker's frozen area, the editor's still, a presentation) and turns each gesture into the next list of
     shapes: a tool draws, and a drag moves a rectangle, a text, or a pixelated box. An arrow moves only by its
     points: a drag on one moves it, and a drag on the dot in the middle of a stretch adds one there. A pen
     stroke never moves: strokes cross, and a press on one is the start of the next. The eraser takes away
     each shape it passes over, whole. The parent paints the shapes and keeps one undo step per gesture id. -->
<script module lang="ts">
  let gestures = 0 // across instances: an editor reopened never reuses the undo step of an older gesture
</script>

<script lang="ts">
  import { arrowHandles, dragHandle, FONT, FONT_FAMILY, handleAt, moved, shapeAt, tiny, type Arrow, type P, type Shape, type Tool } from '../../engine/overlays/annotate.ts'
  import { t } from '../../shared/i18n.ts'

  let {
    shapes,
    tool,
    color,
    width,
    height,
    onchange,
  }: {
    shapes: Shape[]
    tool: Tool | null
    color: string
    width: number // the image, in points
    height: number
    onchange: (next: Shape[], gesture: number) => void
  } = $props()

  const REACH = 7 // px: a handle takes the pointer this far from its center, a line 5 px past its edge
  const ERASER = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='7' fill='%23fff' fill-opacity='.35' stroke='%23000' stroke-opacity='.55' stroke-width='3'/%3E%3Ccircle cx='10' cy='10' r='7' fill='none' stroke='%23fff' stroke-width='1.5'/%3E%3C/svg%3E") 10 10, crosshair`

  let layer = $state<HTMLElement>()
  let w = $state(0) // the layer's own px: text and handles follow its scale
  let selected = $state(-1) // the shape last drawn, moved, or clicked; an arrow shows its handles
  let hovered = $state(-1)
  let hot = $state(-1) // the handle under the pointer
  let typing = $state<{ at: P; text: string } | null>(null)
  let cursor = $state('') // over a shape or a handle; else the tool's
  type Drag = { gesture: number; base: Shape[]; i: number; from: P; handle: number; draft: Shape | null; changed: boolean }
  let drag: Drag | null = null
  let erasing = 0 // the gesture id of the eraser's press, while it is down
  const shaping = $derived(tool !== null && tool !== 'erase') // a tool that draws: shapes answer the pointer

  /** The arrow showing its handles: the one under the pointer, else the one selected. */
  const arrow = $derived.by(() => {
    const i = shapes[hovered]?.kind === 'arrow' ? hovered : selected
    return shapes[i]?.kind === 'arrow' ? { i, s: shapes[i] as Arrow } : null
  })

  /** Where `e` is on the image, in its points, and how many points one screen px is there. */
  function at(e: PointerEvent): P & { pt: number } {
    const r = layer!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * width, y: ((e.clientY - r.top) / r.height) * height, pt: width / r.width }
  }
  /** A pen point, with a stylus's pressure; a mouse's ink goes by its speed (paintStroke). */
  const ink = (e: PointerEvent) => {
    const { x, y } = at(e)
    return { x, y, ...(e.pointerType === 'pen' && { p: e.pressure }) }
  }
  const measurer = new OffscreenCanvas(1, 1).getContext('2d')!
  measurer.font = `600 ${FONT}px ${FONT_FAMILY}`
  const measure = (line: string) => measurer.measureText(line).width
  /** The handle of the shown arrow under p, or -1. */
  const handleUnder = (p: P & { pt: number }) => (arrow && shaping ? handleAt(arrow.s, p, REACH * p.pt) : -1)
  /** The shape under p that a press takes hold of, or -1: any but a pen stroke. */
  const held = (list: Shape[], p: P & { pt: number }) => shapeAt(list, p, measure, 5 * p.pt, (s) => s.kind !== 'pen')
  const toolCursor = () => (tool === 'erase' ? ERASER : tool === 'text' ? 'text' : tool ? 'crosshair' : '')

  /** The shape under the eraser goes, as part of its press's one undo step. */
  function erase(p: P & { pt: number }) {
    const i = shapeAt(shapes, p, measure, 5 * p.pt)
    if (i < 0) return
    selected = hovered = -1
    onchange(($state.snapshot(shapes) as Shape[]).toSpliced(i, 1), erasing)
  }

  function commitText() {
    if (typing && !tiny({ kind: 'text', color, ...typing })) {
      const next = [...$state.snapshot(shapes), { kind: 'text', color, at: typing.at, text: typing.text } as Shape]
      selected = next.length - 1
      onchange(next, ++gestures)
    }
    typing = null
  }

  function down(e: PointerEvent) {
    e.stopPropagation() // the image is drawn on, never dragged under it
    e.preventDefault() // keeps the focus where it is (the text box), not on the page
    if (e.button !== 0 || !tool) return
    commitText()
    const p = at(e)
    if (tool === 'erase') {
      erasing = ++gestures
      layer!.setPointerCapture(e.pointerId)
      return erase(p)
    }
    const base = $state.snapshot(shapes) as Shape[]
    const handle = handleUnder(p)
    const i = handle >= 0 ? arrow!.i : held(base, p)
    if (handle < 0 && base[i]?.kind === 'arrow') return void (selected = i) // its handles stay; it never moves whole
    if (i < 0 && tool === 'text') {
      selected = -1
      typing = { at: { x: p.x, y: p.y }, text: '' }
      return
    }
    const draft: Shape | null = i >= 0 ? null : tool === 'pen' ? { kind: 'pen', color, points: [ink(e)] } : { kind: tool as 'arrow' | 'rect' | 'blur', color, a: { x: p.x, y: p.y }, b: { x: p.x, y: p.y } }
    drag = { gesture: ++gestures, base, i: i >= 0 ? i : base.length, from: p, handle, draft, changed: false }
    selected = i
    cursor = handle >= 0 ? 'grabbing' : i >= 0 ? 'move' : ''
    layer!.setPointerCapture(e.pointerId)
  }

  function move(e: PointerEvent) {
    const p = at(e)
    if (erasing) return erase(p)
    if (!drag) {
      hot = handleUnder(p)
      hovered = hot >= 0 ? arrow!.i : shaping ? held(shapes, p) : -1
      cursor = hot >= 0 ? 'grab' : hovered < 0 ? '' : shapes[hovered].kind === 'arrow' ? 'default' : 'move'
      return
    }
    const { base, i, draft } = drag
    let next: Shape
    if (draft?.kind === 'pen') {
      for (const c of e.getCoalescedEvents?.() ?? [e]) draft.points.push(ink(c))
      next = { ...draft, points: [...draft.points] }
    } else if (draft && draft.kind !== 'text') next = { ...draft, b: { x: p.x, y: p.y } }
    else if (!drag.changed && Math.hypot(p.x - drag.from.x, p.y - drag.from.y) < p.pt) return // a click, not a drag
    else if (drag.handle >= 0) next = dragHandle(base[i] as Arrow, drag.handle, { x: p.x, y: p.y }, 4 * p.pt)
    else next = moved(base[i], p.x - drag.from.x, p.y - drag.from.y)
    if (draft && draft.kind !== 'pen') drag.draft = next // a pen's points grow in place: it hands out copies
    if (draft && tiny(next) && !drag.changed) return
    drag.changed = true
    onchange([...base.slice(0, i), next, ...base.slice(i + 1)], drag.gesture)
  }

  function up() {
    erasing = 0
    if (!drag) return
    const { base, i, draft, gesture, changed } = drag
    drag = null
    if (draft && !tiny(draft)) {
      selected = i
      if (!changed) onchange([...base, draft], gesture) // a pen's dot
    } else if (draft) {
      selected = -1
      if (changed) onchange(base, gesture) // drawn back down to nothing
    }
    cursor = ''
    hot = -1
  }
</script>

<div
  bind:this={layer}
  bind:clientWidth={w}
  class="marks"
  style:cursor={cursor || toolCursor() || null}
  role="presentation"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onpointerleave={() => drag || (hovered = hot = -1)}
>
  {#if arrow && shaping}
    <!-- Its points show while it is selected too; the dots that add one only while the pointer is on it. -->
    {@const { points, adds } = arrowHandles(arrow.s)}
    {#each [...points, ...(hovered === arrow.i ? adds : [])] as q, h (h)}
      {@const add = h >= points.length}
      <span
        class="handle"
        class:mid={h > 0 && h < points.length - 1}
        class:add
        class:hot={add && hot === h}
        style:left="{(q.x / width) * 100}%"
        style:top="{(q.y / height) * 100}%"
      ></span>
    {/each}
  {/if}
  {#if typing}
    <!-- Enter places the text, ⇧↩ starts a new line; clicking anywhere else places it too. -->
    {@const f = w / width}
    <textarea
      class="type"
      style:left="{(typing.at.x / width) * 100}%"
      style:top="{(typing.at.y / height) * 100}%"
      style:color
      style:font="600 {FONT * f}px/{FONT * 1.25 * f}px {FONT_FAMILY}"
      rows={typing.text.split('\n').length}
      spellcheck="false"
      aria-label={t('Text')}
      bind:value={typing.text}
      {@attach (el) => el.focus()}
      onpointerdown={(e) => e.stopPropagation()}
      onblur={commitText}
      onkeydown={(e) => {
        if (e.key !== 'Enter' || e.shiftKey) return
        e.preventDefault()
        commitText()
      }}
    ></textarea>
  {/if}
</div>

<style>
  .marks {
    position: absolute;
    inset: 0;
    touch-action: none;
  }
  /* An arrow's handles: its ends light, ringed in the brand, on any image; a point it passes through the
     brand, ringed in light; and, faint until the pointer is on one, the middles of its stretches, where a
     drag adds a point. */
  .handle {
    position: absolute;
    width: 10px;
    height: 10px;
    margin: -5px 0 0 -5px;
    border-radius: 50%;
    background: #fff;
    box-shadow:
      0 0 0 1.5px var(--brand),
      0 1px 4px rgb(0 0 0 / 0.4);
    pointer-events: none;
  }
  .handle.mid,
  .handle.add.hot {
    width: 8px;
    height: 8px;
    margin: -4px 0 0 -4px;
    background: var(--brand);
    box-shadow:
      0 0 0 1.5px #fff,
      0 1px 4px rgb(0 0 0 / 0.4);
  }
  .handle.add:not(.hot) {
    width: 7px;
    height: 7px;
    margin: -3.5px 0 0 -3.5px;
    background: rgb(255 255 255 / 0.55);
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.25);
  }
  .type {
    position: absolute;
    min-width: 40px;
    margin: 0;
    padding: 0;
    border: 0;
    outline: 1px dashed rgb(255 255 255 / 0.7);
    outline-offset: 3px;
    background: none;
    resize: none;
    overflow: hidden;
    field-sizing: content;
    text-shadow: 0 0.5px 3px rgb(0 0 0 / 0.3);
    caret-color: currentColor;
  }
</style>
