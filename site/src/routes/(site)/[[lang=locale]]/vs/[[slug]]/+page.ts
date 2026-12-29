import groups from 'content:vs';
import { pages } from '#lib/pages.ts';

export const load = pages('vs', groups, import.meta.glob('/src/content/*/vs/*.json', { import: 'default' }));
