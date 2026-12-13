<!-- One screenshot before and after a change, the one over the other in Media's flat frame: a handle splits them, the
     old one on its left, each with its label, both dimmed until a pointer or the keyboard reaches the slider. A native range input over the whole frame moves the split: a press
     anywhere jumps it there and a drag follows, the arrow keys step it, and a screen reader reads a slider. Its thumb
     is the handle's width, so a touch on the handle takes it, where a touch screen moves a range only by its thumb;
     the split then runs from half a thumb in from one edge to half a thumb in from the other, as the thumb does. -->
<script lang="ts">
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
</script>

<div
	class="compare"
	style:aspect-ratio="{width} / {height}"
	style:border-radius="{(r / width) * 100}% / {(r / height) * 100}%"
	style:--t={split / 100}
>
	<div class="sides">
		<div class="side">
			<img src={after} {width} {height} alt={alt[1]} loading="lazy" decoding="async" />
			<span class="tag after">After</span>
		</div>
		<div class="side before">
			<img src={before} {width} {height} alt={alt[0]} loading="lazy" decoding="async" />
			<span class="tag">Before</span>
		</div>
	</div>
	<input
		type="range"
		min="0"
		max="100"
		step="any"
		bind:value={split}
		aria-label="Before and after"
		aria-valuetext="{Math.round(split)}% before, {100 - Math.round(split)}% after"
	/>
	<div class="handle" aria-hidden="true">
		<svg viewBox="0 0 16 16"><path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" /></svg>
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

	.tag {
		position: absolute;
		bottom: 12px;
		left: 12px;
		padding: 3px 8px;
		border-radius: 999px;
		background: rgb(0 0 0 / 0.56);
		color: #fff;
		font-size: 12px;
		font-weight: 550;
		line-height: 16px;
		backdrop-filter: blur(8px);
	}

	.tag.after {
		right: 12px;
		left: auto;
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

	input:focus-visible + .handle svg {
		outline: 2px solid var(--brand);
		outline-offset: 2px;
	}
</style>
