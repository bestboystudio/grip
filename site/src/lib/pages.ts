// How a page gets its content: its group alone, in its language alone, as a chunk the family's pages share. A route
// of a family is two small files, as `use/[[slug]]` is.
import { error } from '@sveltejs/kit';
import { DEFAULT_LOCALE, type Locale } from '../../../src/shared/locales.ts';
import type { Built, Family, Page } from './schema.ts';

type Params = Readonly<{ lang?: Locale; slug?: string }>;

// `groups` is `content:<family>`, the group each slug is in, and `files` every file of the family. Vite needs a
// glob spelled out where it is used, so a route passes its own.
export const pages =
	<P = Page>(family: Family, groups: Readonly<Record<string, string>>, files: Readonly<Record<string, () => Promise<unknown>>>) =>
	async ({ params }: { params: Params }): Promise<Built<P>> => {
		const { lang = DEFAULT_LOCALE, slug = 'index' } = params;
		// The hub is at the family's own address alone.
		const group = params.slug === 'index' ? undefined : groups[slug];
		const found = await files[`/src/content/${lang}/${family}/${group}.json`]?.();
		const built = (found as Readonly<Record<string, Built<P>>> | undefined)?.[slug];
		if (!built) error(404, 'Not found');
		return built;
	};
