import groups from 'content:for';
import { pages } from '#lib/pages.ts';

export const load = pages('for', groups, import.meta.glob('/src/content/*/for/*.json', { import: 'default' }));
