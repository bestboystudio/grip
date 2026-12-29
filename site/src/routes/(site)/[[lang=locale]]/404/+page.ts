import type { PageLoad } from './$types';

// Each language's 404, which the worker serves for any address under it that has no page (`wrangler.jsonc`). A missing
// page is in no language, so its language menu leads to each home page.
export const load: PageLoad = async ({ parent }) => {
	const { ui } = await parent();
	return { missing: true as const, locales: ui.homes };
};
