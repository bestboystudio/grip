// The pictures and clips a page can show (`media.json`), each with the size and corner its frame needs (Media.svelte):
// the README's own screenshots (`image`), and the clips (`clip`) and pictures (`file`) of `static/media`. A picture is a
// WebP unless its name ends in .avif: a dark one whose soft ramps come out stepped there (`scripts/bands.ts`) is a 10-bit
// AVIF, with film grain of half a level that the decoder adds back (SVT-AV1, crf 7).
import { asset } from '$app/paths';
import capture from '../../../.github/readme/capture.webp';
import editor from '../../../.github/readme/editor.webp';
import present from '../../../.github/readme/present.webp';
import sizes from './media.json';

const IMAGES: Readonly<Record<string, string>> = { capture, editor, present };

export type Shown = Readonly<{
	src?: string;
	clip?: Readonly<{ src: string; still: string }>;
	width: number;
	height: number;
	r: number;
	crop?: readonly [number, number, number, number];
}>;

export function media(name: keyof typeof sizes): Shown {
	const { image, clip, file, ...box } = sizes[name] as Omit<Shown, 'src' | 'clip'> & { image?: string; clip?: string; file?: string };
	return clip
		? { ...box, clip: { src: asset(`media/${clip}.mp4` as 'media/loupe.mp4'), still: asset(`media/${clip}.webp` as 'media/loupe.webp') } }
		: { ...box, src: file ? asset(`media/${file.endsWith('.avif') ? file : `${file}.webp`}` as 'media/loupe.webp') : IMAGES[image ?? ''] };
}
