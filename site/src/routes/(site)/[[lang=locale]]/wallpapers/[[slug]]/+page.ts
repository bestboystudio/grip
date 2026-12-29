import groups from 'content:wallpapers';
import { pages } from '#lib/pages.ts';

export const load = pages('wallpapers', groups, import.meta.glob('/src/content/*/wallpapers/*.json', { import: 'default' }));
