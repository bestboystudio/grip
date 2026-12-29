import groups from 'content:guides';
import { pages } from '#lib/pages.ts';

export const load = pages('guides', groups, import.meta.glob('/src/content/*/guides/*.json', { import: 'default' }));
