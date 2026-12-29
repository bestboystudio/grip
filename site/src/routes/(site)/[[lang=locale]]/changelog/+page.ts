import groups from 'content:changelog';
import { pages } from '#lib/pages.ts';

export const load = pages('changelog', groups, import.meta.glob('/src/content/*/changelog/*.json', { import: 'default' }));
