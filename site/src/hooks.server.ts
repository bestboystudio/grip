// Each prerendered page says its language on the root, where no component can write.
import type { Handle } from '@sveltejs/kit/hooks';
import { split } from '#lib/locale.ts';

export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', split(event.url.pathname).lang),
	});
