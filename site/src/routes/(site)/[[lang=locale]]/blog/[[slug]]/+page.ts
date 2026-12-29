import groups from 'content:blog';
import { pages } from '#lib/pages.ts';

export const load = pages('blog', groups, import.meta.glob('/src/content/*/blog/*.json', { import: 'default' }));
