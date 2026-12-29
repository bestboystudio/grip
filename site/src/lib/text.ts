// The words around the pages, in the page's language: `t('bar.download')`, from `src/content/<code>/ui.json`. A key a
// language has not translated yet reads in English. Call it as the page draws, never as a module loads.
import { page } from '$app/state';
import type strings from '../content/en/ui.json';

export type Key = keyof typeof strings;

type Values = Readonly<Record<string, string>>;
export const fill = (text: string, values: Values): string => text.replace(/\{(\w+)\}/gu, (whole, name: string) => values[name] ?? whole);

export const t = (key: Key, values: Values = {}): string => fill(page.data.ui.strings[key] ?? key, values);
