import groups from 'content:agents';
import { pages } from '#lib/pages.ts';
import type agents from '../../../../content/en/agents/index.json';

export const load = pages<(typeof agents)['index']>(
	'agents',
	groups,
	import.meta.glob('/src/content/*/agents/*.json', { import: 'default' }),
);
