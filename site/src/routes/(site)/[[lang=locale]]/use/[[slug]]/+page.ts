import groups from 'content:use';
import { pages } from '#lib/pages.ts';

export const load = pages('use', groups, import.meta.glob('/src/content/*/use/*.json', { import: 'default' }));
