// What the site works out to compare products: which short answers get a dot and its color, the groups people search
// by, what the years cost, and the pick a visitor keeps in the address. The facts and the words are in `src/content`;
// a group and a dot come from a product's English facts, so nothing here names a product.
import type { FactKey, Plan, Product } from './schema.ts';

// How a cell shows its fact, the same way for every product: a price leads with its headline, platforms stand one a
// line, each after its glyph, a year is set in mono, and a mark is a short answer after a dot, green on the answers in
// `good`, red on those in `bad`, and gray on the rest. A key that is in neither list is plain words.
//
// A value stays a few words. A note says only what its value leaves out, and a row's notes all say the same kind of
// thing: a price's the other ways to pay, a platform's the macOS it needs, a license's name, an account's what it is
// needed for, updates' what happens after them, share links' limits, screenshots' extras, support's the other ways to
// reach the maker. A value that says it all has no note.
// The price is what recording for work costs with no limits, since most recordings are made for work: a free plan that
// is only for personal use, or that caps the videos, is in its own row.
const LEADS: Readonly<Partial<Record<FactKey, 'price' | 'platforms' | 'year'>>> = {
	price: 'price',
	platforms: 'platforms',
	since: 'year',
};
export const MARKS: Readonly<Partial<Record<FactKey, Readonly<{ good?: readonly string[]; bad?: readonly string[] }>>>> = {
	updates: { good: ['Always free'] },
	free: { good: ['Everything'], bad: ['None'] },
	account: { good: ['None'], bad: ['Required'] },
	where: { good: ['On device'], bad: ['Cloud'] },
	zoom: { good: ['Clicks, typing', 'Clicks', 'Automatic'], bad: ['None', 'Coming soon'] },
	screenshots: { good: ['Yes'], bad: ['No'] },
	links: { good: ['Included'], bad: ['None'] },
	source: { good: ['Open'], bad: ['Closed'] },
	support: {},
};
export const kindOf = (key: FactKey) => LEADS[key] ?? (MARKS[key] ? 'mark' : undefined);

export type Tone = 'good' | 'bad';
export function toneOf(key: FactKey, value: string): Tone | undefined {
	const { good, bad } = MARKS[key] ?? {};
	return good?.includes(value) ? 'good' : bad?.includes(value) ? 'bad' : undefined;
}

// What people search a recorder by, in the order the quick picks show them: a table's quick picks and the round-ups
// share them (`roundup` in `schema.ts`). A product is free when one of its plans never costs a thing, and it needs no
// subscription when one of its plans costs nothing after the first year.
const good =
	(key: FactKey) =>
	({ facts }: Product): boolean =>
		toneOf(key, facts[key]?.value ?? '') === 'good';
export const GROUPS = {
	'open-source': good('source'),
	free: ({ plans = [] }) => plans.some(({ first, next }) => first + next === 0),
	'no-subscription': ({ plans = [] }) => plans.some(({ next }) => next === 0),
	'no-account': good('account'),
	zoom: good('zoom'),
} satisfies Readonly<Record<string, (product: Product) => boolean>>;
export type Group = keyof typeof GROUPS;

// What a way to pay has cost in all after a number of whole years, in US dollars at the prices its price fact links to.
export const over = ({ first, next }: Plan, years: number): number => first + next * (years - 1);

// A visitor's pick from a long table lives in the page's address, ?compare=grip+cap, so a comparison can be shared.
// `products` are the table's and `start` the ones it opens with. A name that is no product of it is dropped, and the
// pick the table opens with leaves the address clean.
type Table = Readonly<{ products: readonly string[]; start?: readonly string[] }>;
export function picked(search: string, { products, start = products }: Table): readonly string[] {
	const ids = new URLSearchParams(search).get('compare')?.split(' ') ?? [];
	const known = products.filter((id) => ids.includes(id));
	return known.length ? known : start;
}

export function keep(shown: readonly string[], search: string, { products, start = products }: Table): string {
	const params = new URLSearchParams(search);
	if (shown.length === start.length && start.every((id) => shown.includes(id))) params.delete('compare');
	else params.set('compare', products.filter((id) => shown.includes(id)).join(' '));
	return params.size ? `?${params}` : '';
}
