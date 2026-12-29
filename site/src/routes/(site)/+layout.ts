import { split } from '#lib/locale.ts';
import type { Ui } from '#lib/schema.ts';
import type { LayoutLoad } from './$types';

const files = import.meta.glob<Ui>('/src/content/*/ui.json', { import: 'default' });

// The language comes from the address, not from the route: a missing page hydrates with no route at all. A page is in
// English alone unless its own load says otherwise.
export const load: LayoutLoad = async ({ url }) => {
	const read = files[`/src/content/${split(url.pathname).lang}/ui.json`] ?? files['/src/content/en/ui.json'];
	if (!read) throw new Error('The site has no English words');
	return { ui: await read(), locales: ['en'] as App.PageData['locales'] };
};
