<!-- A real screenshot or clip from Grip in the screenshot frame: its own corner radius, a hairline ring, and a shadow
     unless it lies flat on the page.
     A clip plays muted in a loop only while it is the clip most on screen; a press on its button pauses or plays it,
     and under reduced motion it holds its still until someone presses play. -->
<script module lang="ts">
	import { asset } from '$app/paths';

	export type Clip = Readonly<{ src: string; still: string }>;

	// A clip from `static/media` (see `media.sh`) with its still. Every clip is the app's light take in either theme of
	// the page, as the app looks on the stage it sits on.
	export const clip = (name: 'hero' | 'loupe' | 'captions' | 'macbook' | 'formats'): Clip => ({
		src: asset(`media/${name}.mp4`),
		still: asset(`media/${name}.webp`),
	});

	// Only the clip most in view plays, the hero's editor among them (`follow`, then `start` to play on a press): Chrome
	// takes two playing at once for a video call and holds the whole page to 60 Hz while they play, so a scroll on a
	// 120 Hz display drops every other frame. Another clip takes over once it shows a fifth more of itself than the
	// playing one, so two clips in view at a like share do not trade back and forth.
	const SWITCH = 0.2;
	const clips = new Map<HTMLVideoElement, { share: number; held: () => boolean }>();
	let playing: HTMLVideoElement | null = null;
	let seen: IntersectionObserver | null = null;

	export function start(media: HTMLVideoElement | null): void {
		playing = media;
		for (const other of clips.keys()) if (other !== media) other.pause();
		if (media?.paused) media.play().catch(() => {});
	}

	function choose(): void {
		let most: HTMLVideoElement | null = null;
		let top = 0;
		for (const [media, { share, held }] of clips)
			if (!held() && share > top) [most, top] = [media, share];
		const current = playing ? clips.get(playing) : undefined;
		const keep = current && !current.held() && current.share > 0 && current.share + SWITCH >= top;
		start(keep ? playing : most);
	}

	export function follow(media: HTMLVideoElement, held: () => boolean): () => void {
		seen ??= new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting, intersectionRatio } of entries) {
					const clip = clips.get(target as HTMLVideoElement);
					if (clip) clip.share = isIntersecting ? intersectionRatio : 0;
				}
				choose();
			},
			{ threshold: Array.from({ length: 21 }, (_, step) => step / 20) },
		);
		clips.set(media, { share: 0, held });
		seen.observe(media);
		return () => {
			seen?.unobserve(media);
			clips.delete(media);
			if (playing === media) playing = null;
		};
	}
</script>

<script lang="ts">
	import { t } from './text.ts';

	type Props = {
		// An image, or else a clip.
		src?: string;
		clip?: Clip;
		width: number;
		height: number;
		alt: string;
		// The corner radius in the media's own pixels, so the frame follows the corner at any size.
		r: number;
		// The window's box (x, y, width, height) inside media that draws more around it, such as a baked shadow.
		crop?: readonly [number, number, number, number];
		eager?: boolean;
		flat?: boolean;
	};

	let { src, clip, width, height, alt, r, crop, eager = false, flat = false }: Props = $props();

	const box = $derived(crop ?? [0, 0, width, height]);
	let paused = $state(true);
	let held = $state(false);
	let video = $state<HTMLVideoElement>();

	function watch(media: HTMLVideoElement): () => void {
		held = matchMedia('(prefers-reduced-motion: reduce)').matches;
		return follow(media, () => held);
	}

	function toggle(): void {
		held = !paused;
		if (held) video?.pause();
		else if (video) start(video);
	}
</script>

<div
	class={['frame', { held, flat }]}
	style:aspect-ratio="{box[2]} / {box[3]}"
	style:border-radius="{(r / box[2]) * 100}% / {(r / box[3]) * 100}%"
>
	{#if clip}
		<video
			bind:this={video}
			bind:paused
			{@attach watch}
			src={clip.src}
			poster={clip.still}
			{width}
			{height}
			style:width="{(width / box[2]) * 100}%"
			style:margin="{(-box[1] / box[2]) * 100}% 0 0 {(-box[0] / box[2]) * 100}%"
			muted
			loop
			playsinline
			disablepictureinpicture
			preload={eager ? 'auto' : 'none'}
			aria-label={alt}
		></video>
		<button
			class="toggle"
			type="button"
			aria-label={t(paused ? 'media.play' : 'media.pause')}
			onclick={toggle}
		>
			<svg viewBox="0 0 16 16" aria-hidden="true">
				{#if paused}
					<path d="M5 3.4v9.2a.6.6 0 0 0 .92.5l7.1-4.6a.6.6 0 0 0 0-1L5.92 2.9A.6.6 0 0 0 5 3.4Z" />
				{:else}
					<rect x="4" y="3" width="2.6" height="10" rx=".8" />
					<rect x="9.4" y="3" width="2.6" height="10" rx=".8" />
				{/if}
			</svg>
		</button>
	{:else}
		<img
			{src}
			{width}
			{height}
			{alt}
			loading={eager ? 'eager' : 'lazy'}
			decoding={eager ? 'sync' : 'async'}
			style:width="{(width / box[2]) * 100}%"
			style:margin="{(-box[1] / box[2]) * 100}% 0 0 {(-box[0] / box[2]) * 100}%"
		/>
	{/if}
</div>

<style>
	/* Opaque before the media loads, so a stage light's shadow cast under the frame never shows through it. Its own
	   stacking context, so the rounded clip sits on the frame's own layer: clipped from outside one, a playing video
	   can lose its corners in Safari. */
	.frame {
		position: relative;
		isolation: isolate;
		width: 100%;
		overflow: hidden;
		background: var(--surface-elevated);
		box-shadow:
			0 0 0 1px var(--ring-faint),
			0 2px 4px rgb(0 0 0 / 0.08),
			0 32px 64px -24px rgb(0 0 0 / 0.45);
	}

	.flat {
		box-shadow: 0 0 0 1px var(--ring-faint);
	}

	img,
	video {
		display: block;
		max-width: none;
		height: auto;
	}

	.toggle {
		position: absolute;
		right: 12px;
		bottom: 12px;
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		padding: 0;
		border: 0;
		border-radius: 999px;
		background: rgb(0 0 0 / 0.56);
		color: #fff;
		backdrop-filter: blur(8px);
		cursor: pointer;
		opacity: 0;
		transition: opacity 180ms var(--ease);
	}

	.toggle svg {
		width: 14px;
		height: 14px;
		fill: currentColor;
	}

	.held .toggle,
	.toggle:focus-visible {
		opacity: 1;
	}

	@media (hover: hover) and (pointer: fine) {
		.frame:hover .toggle {
			opacity: 1;
		}

		.toggle:hover {
			background: rgb(0 0 0 / 0.72);
		}
	}

	@media (pointer: coarse) {
		.toggle {
			opacity: 1;
		}

		.toggle::after {
			content: '';
			position: absolute;
			inset: -6px;
		}
	}
</style>
