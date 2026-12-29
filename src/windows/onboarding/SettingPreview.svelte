<!-- What a recording setting looks like on screen, so nobody has to imagine it. A small desktop, closer
     than true scale so it reads, plays the setting on a loop as it is set: off shows recording without
     it, dimmed, and flipping the switch plays the change. Graphite like the app: color comes only from
     the recording dot. The countdown and the recording controls are
     the real components; the rest are drawings, since a preview must never turn on the camera.
     Decorative: the setting's row describes it to assistive tech. -->
<script lang="ts">
  import { fade } from 'svelte/transition'
  import Countdown, { burst, pop } from '../area/Countdown.svelte'
  import Widget from '../widget/Widget.svelte'
  import type { Settings } from '../recorder/shell.svelte.ts'
  import { t } from '../../shared/i18n.ts'
  import { AUTO_STRENGTH, type AutoStrength, type AutoStyle } from '../../shared/project.ts'

  /** `style` and `strength`: how auto zoom zooms and how far, for its preview. */
  let { kind, on, style = 'camera', strength = 'subtle' }: { kind: keyof Settings; on: boolean; style?: AutoStyle; strength?: AutoStrength } = $props()
  // How far auto zoom goes in on a display whose body text is 11 px in the video at rest.
  const level = $derived(AUTO_STRENGTH[strength] / 11)

  // The countdown's 3-2-1, then a moment of recording, again.
  let count = $state(3)
  $effect(() => {
    if (kind !== 'countdown' || !on) return
    let t: ReturnType<typeof setTimeout>
    const step = () => {
      count = count === 0 ? 3 : count - 1
      t = setTimeout(step, count === 0 ? 1600 : 1000)
    }
    count = 3
    t = setTimeout(step, 1000)
    return () => clearTimeout(t)
  })
</script>

{#snippet menubar(recording = false)}
  <div class="menubar">
    <i></i><i class="short"></i><i class="short"></i>
    <span class="push"></span>
    {#if recording}<b class="rec"></b>{/if}
    <i class="short"></i>
  </div>
{/snippet}

{#snippet app(lines = [62, 84, 48, 72])}
  <div class="app">
    <div class="lights"><i></i><i></i><i></i></div>
    <div class="lines">{#each lines as width (width)}<i style:width="{width}%"></i>{/each}</div>
  </div>
{/snippet}

<!-- Auto zoom's desktop: a field the cursor clicks and types in, then a button it clicks once. -->
{#snippet desk()}
  {@render menubar(true)}
  {@render app([44, 62])}
  <span class="field"><b></b></span>
  <span class="target"></span>
  <i class="ring a"></i><i class="ring b"></i>
  <svg class="cursor" viewBox="0 0 12 18" aria-hidden="true"><path d="M1 1v14l3.6-3.4 2.3 5.4 2.3-1-2.3-5.3H12z" /></svg>
{/snippet}

<!-- --m: a lens magnifies 2x at least, as the planner's lenses do. -->
<div class="stage {kind}" class:off={!on} style:--z={level} style:--m={Math.max(2, level)} inert>
  {#if kind === 'countdown'}
    {@render menubar(!on || count === 0)}
    {@render app()}
    {#if on && count > 0}
      <div class="center" in:pop out:burst><Countdown {count} /></div>
    {/if}
  {:else if kind === 'showWidget'}
    {@render menubar(true)}
    {@render app()}
    {#if on}<div class="widget-at" transition:fade={{ duration: 200 }}><Widget params={new URLSearchParams('preview')} /></div>{/if}
  {:else if kind === 'showCamera'}
    {@render menubar(true)}
    <span class="notch"></span>
    {@render app()}
    {#if on}
      <div class="bubble" transition:fade={{ duration: 200 }}>
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle class="head" cx="32" cy="26" r="11" />
          <path class="body" d="M10 64c2-14 11-21 22-21s20 7 22 21z" />
        </svg>
      </div>
    {/if}
  {:else if kind === 'speakerNotes'}
    {@render menubar(true)}
    {@render app()}
    {#if on}
      <div class="notes" transition:fade={{ duration: 200 }}>
        <p>{t('Hi, I’m Sam. In the next minute I’ll show you how to share a project with your team. First, open the project and press Share. Pick who can see it, then copy the link. That’s it: they can watch it right away, and leave comments.')}</p>
      </div>
    {/if}
  {:else if kind === 'hideDesktopIcons'}
    {@render menubar(true)}
    <div class="icons">
      {#each ['folder', 'doc', 'folder', 'doc'] as icon, i (i)}<span class={icon}><i></i><b></b></span>{/each}
    </div>
  {:else if kind === 'autoZoom'}
    <!-- A new desktop per choice: its loops start together, so a lens shows what the screen under it does. -->
    {#key `${on} ${style} ${strength}`}
      <div class="screen" class:zooms={on && style !== 'glass'}>{@render desk()}</div>
      {#each on && style !== 'camera' ? (style === 'glass' ? ['a', 'b'] : ['b']) : [] as at (at)}
        <div class="lens {at}"><div class="screen">{@render desk()}</div></div>
      {/each}
    {/key}
  {/if}
</div>

<style>
  /* A desktop: a graphite wallpaper lit from the top left, a menu bar, one app window. */
  .stage {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    border-radius: var(--radius-sm);
    --wallpaper: radial-gradient(130% 110% at 10% -10%, rgb(255 255 255 / 0.2), transparent 60%), linear-gradient(165deg, #4a4a4f, #2a2a2e 60%, #212124);
    background: var(--wallpaper);
    box-shadow: var(--hairline);
    transition: filter 300ms;
  }
  .stage.off {
    filter: grayscale(1) brightness(0.55);
  }
  .screen {
    position: absolute;
    inset: 0;
  }
  .menubar {
    position: absolute;
    inset: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 5px;
    height: 9px;
    padding: 0 7px;
    background: rgb(0 0 0 / 0.22);
  }
  .menubar i {
    width: 14px;
    height: 3px;
    border-radius: 1.5px;
    background: rgb(255 255 255 / 0.55);
  }
  .menubar i.short {
    width: 8px;
    background: rgb(255 255 255 / 0.35);
  }
  .push {
    flex: 1;
  }
  .rec {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--record);
    animation: fade-in 300ms both;
  }
  .app {
    position: absolute;
    top: 19%;
    left: 13%;
    width: 74%;
    height: 66%;
    border-radius: 6px;
    background: #1e1e22;
    box-shadow:
      0 0 0 0.5px rgb(255 255 255 / 0.12),
      0 8px 20px rgb(0 0 0 / 0.35);
  }
  .lights {
    display: flex;
    gap: 3px;
    padding: 6px 7px;
  }
  .lights i {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.18);
  }
  .lines {
    display: grid;
    gap: 6px;
    padding: 6px 14px;
  }
  .lines i {
    height: 5px;
    border-radius: 2.5px;
    background: rgb(255 255 255 / 0.1);
  }

  /* Countdown: the real circle over the screen, at half size. */
  .center {
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% -50%;
    zoom: 0.5;
  }

  /* Recording controls: the real widget, where it opens. The blur stands in for the HUD vibrancy. */
  .widget-at {
    position: absolute;
    bottom: 9%;
    left: 50%;
    width: 316px;
    height: 48px;
    translate: -50% 0;
    zoom: 0.6;
    contain: layout; /* holds the widget's position: fixed */
    border-radius: var(--radius-lg);
    backdrop-filter: blur(24px) saturate(1.6);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
  }

  /* Camera bubble: the real one's ring and shadow, in its corner, with a stand-in for you. */
  /* The camera bubble sits right under the camera, in the notch. */
  .notch {
    position: absolute;
    top: 0;
    left: 42%;
    width: 16%;
    height: 9px;
    border-radius: 0 0 3px 3px;
    background: #000;
  }
  .bubble {
    position: absolute;
    top: 12px;
    left: 37.5%;
    width: 25%;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 50%;
    background: radial-gradient(circle at 30% 20%, #7a7a80, #46464b);
    box-shadow:
      0 0 0 1.5px rgb(255 255 255 / 0.2),
      0 6px 16px rgb(0 0 0 / 0.38);
  }
  .bubble svg {
    width: 100%;
    height: 100%;
    animation: nod 3.2s ease-in-out infinite;
  }
  .head {
    fill: #d6d6da;
  }
  .body {
    fill: #2c2c30;
  }

  /* Speaker notes: the prompter under the menu bar, scrolling. */
  .notes {
    position: absolute;
    top: 12%;
    left: 50%;
    width: 56%;
    height: 34%;
    translate: -50% 0;
    overflow: hidden;
    border-radius: 6px;
    background: rgb(28 28 30 / 0.72);
    backdrop-filter: blur(16px);
    box-shadow:
      0 0 0 0.5px rgb(255 255 255 / 0.16),
      0 8px 20px rgb(0 0 0 / 0.35);
  }
  .notes p {
    margin: 0;
    padding: 0 9px;
    mask-image: linear-gradient(transparent, #000 30%, #000 70%, transparent);
    color: #fff;
    font-size: 9px;
    font-weight: 500;
    line-height: 1.4;
    animation: scroll 14s linear infinite;
  }

  /* Hide desktop icons: they leave while you record, and come back after. */
  .icons {
    position: absolute;
    top: 15%;
    right: 5%;
    display: grid;
    gap: 9px;
    animation: hide 4.8s ease-in-out infinite;
  }
  .icons span {
    display: grid;
    justify-items: center;
    gap: 3px;
  }
  .icons i {
    width: 20px;
    height: 15px;
    border-radius: 2px;
    background: linear-gradient(#cfcfd4, #a4a4ab);
  }
  .icons .doc i {
    width: 14px;
    height: 18px;
    background: #f3f3f5;
  }
  .icons b {
    width: 22px;
    height: 3px;
    border-radius: 1.5px;
    background: rgb(255 255 255 / 0.7);
  }
  .hideDesktopIcons .rec {
    animation: recording 4.8s ease-in-out infinite;
  }
  .hideDesktopIcons.off :is(.icons, .rec) {
    animation: none; /* they stay through the recording */
  }

  /* Auto zoom: the cursor clicks a field and types in it (a), then clicks a button once (b). The camera
     glides in on the work, stays, and is out before the cursor leaves. A lens rises over a spot and
     magnifies it, and the picture stays still. With both, the camera takes the work and a lens the click.
     Off plays the clicks and the typing alone. */
  .autoZoom {
    --a-x: 0.37;
    --a-y: 0.605;
    --b-x: 0.73;
    --b-y: 0.38;
    container-type: size; /* cqw and cqh: the cursor's way and a lens's picture are in the stage's size */
  }
  .autoZoom .screen {
    transform-origin: calc(var(--a-x) * 100%) calc(var(--a-y) * 100%);
  }
  .screen.zooms {
    animation: zoom 8s infinite;
  }
  .field {
    position: absolute;
    top: 56%;
    left: 20%;
    width: 34%;
    height: 9%;
    border-radius: 3px;
    background: rgb(255 255 255 / 0.05);
    box-shadow: inset 0 0 0 0.5px rgb(255 255 255 / 0.28);
  }
  .field b {
    position: absolute;
    top: 50%;
    left: 7%;
    width: 72%;
    height: 3px;
    margin-top: -1.5px;
    border-radius: 1.5px;
    background: rgb(255 255 255 / 0.8);
    animation: type 8s linear infinite;
  }
  .target {
    position: absolute;
    top: 34%;
    left: 66%;
    width: 14%;
    height: 8%;
    border-radius: 3px;
    background: var(--brand);
  }
  .target::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 25%;
    width: 50%;
    height: 2.5px;
    margin-top: -1.25px;
    border-radius: 1.25px;
    background: rgb(255 255 255 / 0.9);
  }
  .ring {
    position: absolute;
    top: calc(var(--a-y) * 100%);
    left: calc(var(--a-x) * 100%);
    width: 16px;
    height: 16px;
    margin: -8px 0 0 -8px;
    border-radius: 50%;
    box-shadow: 0 0 0 1.5px rgb(255 255 255 / 0.85);
    opacity: 0;
    animation: click 8s ease-out infinite;
  }
  .ring.b {
    top: calc(var(--b-y) * 100%);
    left: calc(var(--b-x) * 100%);
    animation-delay: 3.6s; /* the second click, 45% of the loop after the first */
  }
  .cursor {
    position: absolute;
    top: calc(var(--a-y) * 100%);
    left: calc(var(--a-x) * 100%);
    width: 9px;
    fill: #000;
    stroke: #fff;
    stroke-width: 1.2;
    stroke-linejoin: round;
    animation: point 8s infinite;
  }
  /* The lens holds a second desktop, magnified about the lens's middle. */
  .lens {
    position: absolute;
    top: calc(var(--y) * 100%);
    left: calc(var(--x) * 100%);
    width: 60px;
    height: 60px;
    margin: -30px 0 0 -30px;
    overflow: hidden;
    border-radius: 50%;
    box-shadow: 0 6px 14px rgb(0 0 0 / 0.5);
    opacity: 0;
    scale: 0.78;
  }
  .lens.a {
    --x: var(--a-x);
    --y: var(--a-y);
    animation: lens-a 8s var(--ease-out) infinite;
  }
  .lens.b {
    --x: var(--b-x);
    --y: var(--b-y);
    animation: lens-b 8s var(--ease-out) infinite;
  }
  .lens::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / 0.32),
      inset 0 1px 0 rgb(255 255 255 / 0.4),
      inset 0 -4px 8px rgb(0 0 0 / 0.3);
  }
  .lens .screen {
    inset: auto;
    top: calc(30px - var(--y) * var(--m) * 100cqh);
    left: calc(30px - var(--x) * var(--m) * 100cqw);
    width: 100cqw;
    height: 100cqh;
    background: var(--wallpaper);
    transform-origin: 0 0;
    scale: var(--m);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes nod {
    50% {
      translate: 0 1.5px;
      rotate: 1.5deg;
    }
  }
  @keyframes scroll {
    from {
      translate: 0 40%;
    }
    to {
      translate: 0 -100%;
    }
  }
  @keyframes hide {
    0%,
    30%,
    100% {
      opacity: 1;
      scale: 1;
    }
    40%,
    88% {
      opacity: 0;
      scale: 0.92;
    }
  }
  @keyframes recording {
    0%,
    30%,
    96%,
    100% {
      opacity: 0;
    }
    36%,
    88% {
      opacity: 1;
    }
  }
  @keyframes zoom {
    0%,
    9% {
      scale: 1;
      translate: 0 0;
      animation-timing-function: cubic-bezier(0.3, 0, 0, 1); /* the video's camera curve, in and out */
    }
    17%,
    43% {
      scale: var(--z);
      translate: calc((0.5 - var(--a-x)) * 100%) calc((0.5 - var(--a-y)) * 100%);
      animation-timing-function: cubic-bezier(0.3, 0, 0, 1);
    }
    52%,
    100% {
      scale: 1;
      translate: 0 0;
    }
  }
  @keyframes click {
    0%,
    12.5% {
      opacity: 0;
      scale: 0.5;
    }
    14% {
      opacity: 1;
      scale: 0.9;
    }
    24%,
    100% {
      opacity: 0;
      scale: 1.7;
    }
  }
  @keyframes type {
    0%,
    16% {
      clip-path: inset(0 100% 0 0 round 1.5px);
    }
    40%,
    94% {
      clip-path: inset(0 0 0 0 round 1.5px);
    }
    97%,
    100% {
      clip-path: inset(0 100% 0 0 round 1.5px);
    }
  }
  @keyframes point {
    0% {
      translate: 50cqw 30cqh;
      opacity: 0;
    }
    3% {
      opacity: 1;
      animation-timing-function: cubic-bezier(0.45, 0, 0.2, 1);
    }
    12%,
    46% {
      translate: 0 0;
      opacity: 1;
      animation-timing-function: cubic-bezier(0.45, 0, 0.2, 1);
    }
    56%,
    92% {
      translate: calc((var(--b-x) - var(--a-x)) * 100cqw) calc((var(--b-y) - var(--a-y)) * 100cqh);
      opacity: 1;
    }
    97%,
    100% {
      translate: calc((var(--b-x) - var(--a-x)) * 100cqw) calc((var(--b-y) - var(--a-y)) * 100cqh);
      opacity: 0;
    }
  }
  @keyframes lens-a {
    0%,
    9.5% {
      opacity: 0;
      scale: 0.78;
    }
    13%,
    44% {
      opacity: 1;
      scale: 1;
    }
    47%,
    100% {
      opacity: 0;
      scale: 0.78;
    }
  }
  @keyframes lens-b {
    0%,
    54% {
      opacity: 0;
      scale: 0.78;
    }
    57.5%,
    72% {
      opacity: 1;
      scale: 1;
    }
    75%,
    100% {
      opacity: 0;
      scale: 0.78;
    }
  }

  /* Reduced motion: each setting holds its telling frame. */
  @media (prefers-reduced-motion: reduce) {
    .stage *,
    .stage *::after {
      animation: none !important;
    }
    .screen.zooms {
      scale: var(--z);
      translate: calc((0.5 - var(--a-x)) * 100%) calc((0.5 - var(--a-y)) * 100%);
    }
    .lens.a {
      opacity: 1;
      scale: 1;
    }
    .hideDesktopIcons:not(.off) .icons {
      opacity: 0;
    }
  }
</style>
