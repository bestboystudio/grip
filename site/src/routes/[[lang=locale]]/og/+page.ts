import groups from 'content:home';
import { pages } from '#lib/pages.ts';
import type home from '../../../content/en/home/index.json';

export const load = pages<(typeof home)['index']>(
	'home',
	groups,
	import.meta.glob('/src/content/*/home/*.json', { import: 'default' }),
);
