import groups from 'content:glossary';
import { pages } from '#lib/pages.ts';

export const load = pages('glossary', groups, import.meta.glob('/src/content/*/glossary/*.json', { import: 'default' }));
