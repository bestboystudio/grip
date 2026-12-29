import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { entries, plugin } from './content.ts';

// Prerendered into build/grip, so the worker (`wrangler.jsonc`) serves it under bestboy.dev/grip.
export default defineConfig({
	plugins: [
		plugin(),
		sveltekit({
			adapter: adapter({ pages: 'build/grip', assets: 'build/grip', strict: true }),
			paths: { base: '/grip', relative: false },
			// A route is unseen while its family has no page yet.
			prerender: {
				entries: entries(),
				handleHttpError: 'fail',
				handleMissingId: 'fail',
				handleUnseenRoutes: 'ignore',
			},
		}),
	],
	// The page shows the README's own screenshots, from `.github/readme` outside this folder.
	server: { fs: { allow: ['..'] } },
});
