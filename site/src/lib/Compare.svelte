<!-- One screenshot before and after a change, the one over the other in Media's flat frame: a handle splits them, the
     old one on its left, both dimmed until a pointer or the keyboard reaches the slider. A native range input over the
     whole frame moves the split: a press anywhere jumps it there and a drag follows, the arrow keys step it, and a
     screen reader reads a slider. Its thumb is the handle's width, so a touch on the handle takes it, where a touch
     screen moves a range only by its thumb; the split then runs from half a thumb in from one edge to half a thumb in
     from the other, as the thumb does. The labels ride the handle: Before left of the
     line and After right of it, at the pointer's height, while the pointer is near the line, a drag holds it, or the
     keyboard moves it, and each only where it fits between the line and the frame's edge. -->
<script lang="ts">
	import { on } from 'svelte/events';
	import { t } from './text.ts';

	type Props = {
		before: string;
		after: string;
		width: number;
		height: number;
		// What each shows, for a screen reader.
		alt: readonly [before: string, after: string];
		// Where the split starts, from 0 (all after) to 100 (all before).
		split?: number;
		// The corner radius in the images' own pixels, so the frame follows the corner at any size.
		r: number;
	};

	let { before, after, width, height, alt, r, split = 50 }: Props = $props();

	const THUMB = 44; // px, --thumb
	const REACH = 14; // px either side of the line where the pointer shows the labels
	const OFFSET = 22; // px from the line to a label: 6px clear of the knob
	const EDGE = 6; // px a label keeps clear of the frame's edge
	const HALF = 9; // px, half a label's height

	let frameWidth = $state(0);
	let frameHeight = $state(0);
	let pointerX = $state<number | null>(null);
	let pointerY = $state<number | null>(null);
	let dragging = $state(false);
	let keyed = $state(false);
	let beforeWidth = $state(0);
	let afterWidth = $state(0);

	const lineX = $derived(THUMB / 2 + ((frameWidth - THUMB) * split) / 100);
	const labeled = $derived(dragging || keyed || (pointerX !== null && Math.abs(pointerX - lineX) <= REACH));
	const labelY = $derived(Math.min(frameHeight - HALF - EDGE, Math.max(HALF + EDGE, pointerY ?? frameHeight / 2)));
	const fits = (room: number, label: number) => room >= OFFSET + label + EDGE;

	function track(event: PointerEvent) {
		pointerX = event.offsetX;
		pointerY = event.offsetY;
	}

	// A drag ends where the pointer lifts, or where the browser takes the touch over to scroll.
	function grab(event: PointerEvent) {
		track(event);
		dragging = true;
		const end = () => {
			dragging = false;
			for (const stop of stops) stop();
		};
		const stops = [on(window, 'pointerup', end), on(window, 'pointercancel', end)];
	}

	// The keyboard shows the labels in the middle of the line; a click that focuses the slider does not.
	function focus(event: FocusEvent & { currentTarget: HTMLInputElement }) {
		keyed = event.currentTarget.matches(':focus-visible');
		if (keyed) pointerY = null;
	}
</script>

<div
	class="compare"
	style:aspect-ratio="{width} / {height}"
	style:border-radius="{(r / width) * 100}% / {(r / height) * 100}%"
	style:--t={split / 100}
	bind:clientWidth={frameWidth}
	bind:clientHeight={frameHeight}
>
	<div class="sides">
		<div class="side">
			<img src={after} {width} {height} alt={alt[1]} loading="lazy" decoding="async" />
		</div>
		<div class="side before">
			<img src={before} {width} {height} alt={alt[0]} loading="lazy" decoding="async" />
		</div>
	</div>
	<input
		type="range"
		min="0"
		max="100"
		step="any"
		bind:value={split}
		aria-label={t('compare.slider')}
		aria-valuetext={t('compare.split', { before: String(Math.round(split)), after: String(100 - Math.round(split)) })}
		onpointermove={track}
		onpointerleave={() => (pointerX = null)}
		onpointerdown={grab}
		onfocus={focus}
		onkeydown={() => (keyed = true)}
		onblur={() => (keyed = false)}
	/>
	<div class="handle" aria-hidden="true">
		<svg viewBox="0 0 16 16"><path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" /></svg>
		<span
			class={['label was', { shown: labeled && fits(lineX, beforeWidth) }]}
			style:top="{labelY}px"
			bind:offsetWidth={beforeWidth}>{t('compare.before')}</span
		>
		<span
			class={['label now', { shown: labeled && fits(frameWidth - lineX, afterWidth) }]}
			style:top="{labelY}px"
			bind:offsetWidth={afterWidth}>{t('compare.after')}</span
		>
	</div>
</div>

<style>
	.compare {
		--thumb: 44px;
		--x: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--t));
		position: relative;
		isolation: isolate;
		width: 100%;
		overflow: hidden;
		background: var(--surface-elevated);
		box-shadow: 0 0 0 1px var(--ring-faint);
	}

	.sides,
	.side {
		position: absolute;
		inset: 0;
	}

	/* Dimmed until a pointer comes over the slider or the keyboard reaches it, so the bright frame answers the
	   pointer. The two sides dim as one layer: each dimmed alone, the new one would show through the old. A touch
	   screen has no hover to bring it back, so there it stays bright. */
	@media (hover: hover) and (pointer: fine) {
		.sides {
			opacity: 0.7;
			transition: opacity 180ms var(--ease);
		}

		.compare:hover .sides,
		.compare:has(input:focus-visible) .sides {
			opacity: 1;
		}
	}

	.before {
		clip-path: inset(0 calc(100% - var(--x)) 0 0);
	}

	img {
		display: block;
		width: 100%;
		height: auto;
	}

	input {
		position: absolute;
		z-index: 1;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: ew-resize;
		appearance: none;
		touch-action: pan-y;
	}

	input::-webkit-slider-thumb {
		width: var(--thumb);
		height: 100%;
		appearance: none;
	}

	input::-moz-range-thumb {
		width: var(--thumb);
		height: 100%;
		border: 0;
	}

	/* The split's line, and on it a knob the size of the thumb's reach. */
	.handle {
		position: absolute;
		top: 0;
		bottom: 0;
		left: var(--x);
		width: 2px;
		margin-left: -1px;
		background: #fff;
		box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.12), 0 0 8px rgb(0 0 0 / 0.18);
		pointer-events: none;
	}

	.handle svg {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 32px;
		height: 32px;
		padding: 8px;
		border-radius: 999px;
		background: #fff;
		box-shadow:
			0 0 0 0.5px rgb(0 0 0 / 0.12),
			0 2px 8px rgb(0 0 0 / 0.24);
		color: #181817;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
		max-width: none;
		translate: -50% -50%;
	}

	/* A pill that blurs in from beside the line and settles, quicker away than in. Both sit on the screenshot, not the
	   page, so they look the same in either theme: a light pill with a ring vanished into light screenshots. */
	.label {
		position: absolute;
		padding: 0 6px;
		border-radius: 999px;
		box-shadow:
			inset 0 0 0 0.5px rgb(255 255 255 / 0.14),
			0 1px 3px 0 rgb(0 0 0 / 0.1),
			0 1px 2px -1px rgb(0 0 0 / 0.1);
		color: #fff;
		font-size: 11px;
		font-weight: 500;
		line-height: 18px;
		white-space: nowrap;
		opacity: 0;
		filter: blur(4px);
		translate: var(--drift) -50%;
		transition:
			opacity 120ms ease-in,
			filter 120ms ease-in,
			translate 120ms ease-in;
	}

	.label.was {
		--drift: 6px;
		right: 22px;
		background: #181817;
	}

	.label.now {
		--drift: -6px;
		left: 22px;
		background: var(--brand);
	}

	.label.shown {
		opacity: 1;
		filter: blur(0);
		translate: 0 -50%;
		transition-duration: 220ms;
		transition-timing-function: cubic-bezier(0.23, 1, 0.32, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.label {
			filter: none;
			translate: 0 -50%;
		}
	}

	input:focus-visible + .handle svg {
		outline: 2px solid var(--brand);
		outline-offset: 2px;
	}
</style>
