<!-- Recording widget: timer, pen, pause/resume, restart, finish, delete. Floats over everything, drags
     anywhere, stays out of the recording. Restart and delete ask first: both throw the take away.
     The pen draws on the recorded display; what it draws is in the video and fades out after a moment.
     Before the recording runs it turns and offers Cancel alone, and once it stops it says it saves, with
     nothing to press; each says so when it takes long (the shell's `slow`).
     #/widget?preview: a recording in progress that acts on nothing, for Settings to show.
     #/widget?fail (STUDIO_FAKE_WIDGET_FAIL=1): the page fails as it mounts, for main's way back from
     controls that never come up. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { invoke } from '../../lib/ipc.ts'
  import Icon from '../recorder/Icon.svelte'
  import { tooltip } from '../../ui/tooltip.ts'
  import { shell } from '../recorder/shell.svelte.ts'
  import { clock, t } from '../../shared/i18n.ts'
  import { symbols } from '../../shared/shortcut.ts'
  import { paintDot } from './dot.ts'

  let { params }: { params: URLSearchParams } = $props()

  const preview = $derived(params.has('preview'))
  const shown = Date.now()
  let now = $state(shown)
  let confirm = $state<'cancel' | 'restart' | null>(null)

  // Run as the component is made, so mount() throws and nothing shows: controls that never come up.
  $effect.pre(() => {
    if (params.has('fail')) throw new Error('The recording controls failed as they mounted (STUDIO_FAKE_WIDGET_FAIL).')
  })

  const kind = $derived(preview ? 'recording' : shell.phase.kind)
  const starting = $derived(kind === 'launching' || kind === 'starting')
  const saving = $derived(kind === 'stopping' || kind === 'finishing')
  const slow = $derived(!preview && !!shell.phase.slow)
  const paused = $derived(!preview && (!!shell.phase.paused || shell.status === 'paused'))
  const finishKeys = $derived(symbols(shell.settings?.recordShortcutTaken ? '' : (shell.settings?.recordShortcut ?? ''))) // only keys that work
  const seconds = $derived(preview ? (now - shown) / 1000 : shell.elapsed + (shell.at ? Math.max(0, now - shell.at) / 1000 : 0))
  const run = (cmd: string) => invoke('shell:command', cmd)

  // The dot is alight while recording, and cools to the still logo gradient when paused (like the picker's Record
  // button) or with Reduce Motion.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const hot = $derived((preview || shell.status === 'recording') && !calm)
  let heat = 0 // outlives glow's re-runs: pausing cools the dot down instead of snapping it
  function glow(canvas: HTMLCanvasElement) {
    const target = hot ? 1 : 0
    // Few samples, scaled up smoothly to 3x: soft like Tony's 4 × 4 mesh, sharp-edged on any display.
    const n = 6
    const small = new OffscreenCanvas(n, n).getContext('2d')!
    const img = small.createImageData(n, n)
    canvas.width = canvas.height = 36
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    let last = performance.now()
    let raf = 0
    const paint = (now: number) => {
      heat += (target - heat) * (1 - Math.exp(-4 * Math.min(0.1, (now - last) / 1000)))
      last = now
      paintDot(img.data, n, now / 1000, heat)
      small.putImageData(img, 0, 0)
      ctx.drawImage(small.canvas, 0, 0, 36, 36)
      if (target || heat > 0.002) raf = requestAnimationFrame(paint)
    }
    paint(last)
    return () => cancelAnimationFrame(raf)
  }

  onMount(() => {
    const tick = setInterval(() => (now = Date.now()), 200)
    return () => clearInterval(tick)
  })

  function confirmed() {
    if (confirm) run(confirm)
    confirm = null
  }

  /** Right-click: hide the controls for this recording. Main only hides them (shell:hide-widget), and the menu
   *  bar brings them back. */
  async function menu(e: MouseEvent) {
    if (preview) return
    const items = [{ id: 'hide', label: t('Hide Recording Controls') }]
    if ((await invoke('shell:popup', items, e.clientX, e.clientY)) === 'hide') invoke('shell:hide-widget')
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (confirm = null)} oncontextmenu={menu} />

<main class="widget hud">
  {#if starting || saving}
    <span class="spin" aria-hidden="true"></span>
    <span class="say" role="status">{starting ? (slow ? t('Grip is taking long to start') : t('Starting…')) : slow ? t('Still saving your recording…') : t('Saving…')}</span>
    {#if starting}<button class="text" onclick={() => run('cancel')}>{t('Cancel')}</button>{/if}
  {:else if confirm}
    <span class="say">{confirm === 'cancel' ? t('Delete recording?') : t('Start over?')}</span>
    <button class="text" onclick={() => (confirm = null)}>{confirm === 'cancel' ? t('Keep', 'Delete recording?') : t('Keep', 'Start over?')}</button>
    <button class="text danger" onclick={confirmed}>{confirm === 'cancel' ? t('Delete') : t('Restart', 'recording')}</button>
  {:else}
    <canvas class="dot" aria-hidden="true" {@attach glow}></canvas>
    <span class="time" role="timer" aria-label={t('Recording time')}>{clock(seconds)}</span>
    <span class="sep"></span>
    <button
      class:on={shell.drawing}
      aria-label={t('Draw on screen')}
      aria-pressed={shell.drawing}
      {@attach shell.drawing ? tooltip(t('Stop drawing'), 'Esc') : tooltip(t('Draw on screen'), '⌥⇧⌘D')}
      disabled={paused || (!preview && shell.inkDisplay === null)}
      onclick={() => invoke('shell:draw')}><Icon name="pen" size={18} stroke={1.7} /></button
    >
    <button aria-label={paused ? t('Resume') : t('Pause')} {@attach tooltip(paused ? t('Resume') : t('Pause'), '⌥⇧⌘P')} onclick={() => run('toggle-pause')}>
      <Icon name={paused ? 'play' : 'pause'} size={18} />
    </button>
    <button aria-label={t('Restart', 'recording')} {@attach tooltip(t('Restart', 'recording'))} onclick={() => (confirm = 'restart')}><Icon name="restart" size={18} stroke={1.8} /></button>
    <button class="stop" aria-label={t('Finish recording')} {@attach tooltip(t('Finish'), finishKeys || undefined)} onclick={() => run('stop')}><Icon name="stop" size={20} /></button>
    <button aria-label={t('Delete recording')} {@attach tooltip(t('Delete'), '⌥⇧⌘⌫')} onclick={() => (confirm = 'cancel')}><Icon name="trash" size={18} stroke={1.7} /></button>
  {/if}
</main>

<style>
  .widget {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 8px 0 16px;
    border-radius: var(--radius-window);
    background: var(--surface-root);
    box-shadow: var(--hairline);
    color: var(--fg-default);
    -webkit-app-region: drag;
  }
  .dot,
  .spin {
    width: 12px;
    height: 12px;
    margin-right: 8px;
    border-radius: 50%;
  }
  /* Starting or saving: a ring turns where the dot is; it holds still with Reduce Motion (theme.css). */
  .spin {
    border: 1.5px solid var(--surface-200);
    border-top-color: var(--fg-default);
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  .time {
    flex: 1;
    font-size: 15px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.2px;
  }
  .sep {
    width: 0.5px;
    height: 24px;
    margin: 0 6.25px;
    background: var(--border-default);
  }
  button {
    -webkit-app-region: no-drag;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 0;
    border-radius: calc(var(--radius-window) - 7px); /* concentric: 7 px inside the widget */
    background: none;
    color: var(--fg-secondary);
  }
  button:hover:not(:disabled) {
    background: var(--surface-hover);
    color: var(--fg-default);
  }
  button:active:not(:disabled) {
    background: var(--surface-150);
  }
  button:disabled {
    opacity: 0.35;
  }
  button:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: -2px;
  }
  button.on,
  button.on:hover:not(:disabled) {
    background: var(--surface-150);
    box-shadow: var(--hairline);
    color: var(--record);
  }
  .stop {
    color: var(--record);
  }
  .stop:hover:not(:disabled) {
    color: var(--record-hover);
  }
  .say {
    flex: 1;
    font-size: 13px;
    font-weight: 500;
  }
  .text {
    width: auto;
    height: 28px;
    padding: 0 12px;
    margin-left: 4px;
    border-radius: var(--radius-sm);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    font-size: 13px;
    color: var(--fg-default);
  }
  .text:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  .danger {
    background: var(--error-bg);
    box-shadow: none;
    color: var(--error-content);
  }
  .danger:hover:not(:disabled) {
    background: var(--error-bg-hover);
    color: var(--error-content);
  }
</style>
