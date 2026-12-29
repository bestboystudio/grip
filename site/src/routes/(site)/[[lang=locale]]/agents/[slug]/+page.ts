import groups from 'content:agents';
import { pages } from '#lib/pages.ts';

export const load = pages('agents', groups, import.meta.glob('/src/content/*/agents/*.json', { import: 'default' }));
