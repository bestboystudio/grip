import groups from 'content:european';
import { pages } from '#lib/pages.ts';

export const load = pages('european', groups, import.meta.glob('/src/content/*/european/*.json', { import: 'default' }));
