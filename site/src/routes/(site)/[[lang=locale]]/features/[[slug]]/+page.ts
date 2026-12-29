import groups from 'content:features';
import { pages } from '#lib/pages.ts';

export const load = pages('features', groups, import.meta.glob('/src/content/*/features/*.json', { import: 'default' }));
