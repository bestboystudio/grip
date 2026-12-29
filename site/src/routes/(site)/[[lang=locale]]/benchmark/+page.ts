import groups from 'content:benchmark';
import { pages } from '#lib/pages.ts';

export const load = pages('benchmark', groups, import.meta.glob('/src/content/*/benchmark/*.json', { import: 'default' }));
