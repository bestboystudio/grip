// The one page schema of the site: what a page of `src/content/<code>/<family>/<group>.json` holds. A file is an
// object of related pages, each under its slug; the slug `index` is the family's hub, or the home page. English is
// the source, and every other language has the same slugs, blocks, and lists with the words translated.
// `node site/i18n.ts check` checks each rule below and says what is wrong and where.
//
// How to write a string. There are three marks, and each one is copied into a translation as it is:
//
//   `⌘C`                    backticks hold a key or code. A key cap: `A`, `⌘C`, `⇧⌘5`, `↩︎`, `Esc`, `Shift`, `Home`.
//                           Anything else is code: `npm test`.
//   **words**               bold, which may hold keys: **It can live on `⇧⌘5`.**
//   [words](use/some-page)  a link: to a page by its family and slug, to a hub by its family alone (use), or to
//                           another site by its full https address.
//
// A page is named without a language or a path. The link goes to the page in the reader's language, or to the
// English one while the page is not translated. There is no other markup: no HTML, no line breaks, no escapes.
// Titles, labels, `description`, and `alt` are plain text.
import type { Locale } from '../../../src/shared/locales.ts';
import { GROUPS, type Group, type Tone } from './benchmark.ts';
import media from './media.json' with { type: 'json' };

export const FAMILIES = [
	'home',
	'features',
	'for',
	'use',
	'guides',
	'vs',
	'european',
	'agents',
	'blog',
	'glossary',
	'wallpapers',
	'benchmark',
	'changelog',
] as const;
export type Family = (typeof FAMILIES)[number];

// The page above each page of a family: its own hub, or for an audience, the use cases it lists.
export const hubOf = (family: Family): Family => (family === 'for' ? 'use' : family);

/** Who wrote every post. The page says it in its own language: `page.author` in `ui.json`. */
export const AUTHOR = 'The Grip team';

// A page's name in links and tools: `use/show-your-agent`, or `use` for a hub.
export const refOf = (family: string, slug: string): string => (slug === 'index' ? family : `${family}/${slug}`);

// The pages with a shape of their own, by name: whatever their English file holds, which their route draws and each
// translation mirrors. Every other page is a `Page` below.
export const OWN_SHAPE: readonly string[] = ['home', 'agents'];

/** A picture or clip of `media.json`, by its name there. */
export type Media = Readonly<{ media: keyof typeof media; alt: string; caption?: string }>;

/** What someone states, the page that states it, and the day it was read there. */
export type Fact = Readonly<{ label: string; value: string; source: string; checked: string }>;

/** A line that states a fact, with the arrow to its page at its end. */
export type Said = Readonly<{ text: string; source: string; checked: string }>;

// The store of facts: `src/content/<code>/facts/<id>.json` is one product, Grip too, and the one place where a fact
// about it is written. Pages name products and keys (`compare` below), and the build hands them the cells.
//
// What a product can state, a key each. Its label is `fact.<key>` in `ui.json`. The benchmark's twelve come first and
// say it in a word or two; `auto_zoom`, `open_source`, and `storage` have room for more than `zoom`, `source`, and
// `where` do.
export const FACT_KEYS = [
	'price',
	'updates',
	'free',
	'account',
	'platforms',
	'where',
	'zoom',
	'screenshots',
	'links',
	'source',
	'support',
	'since',
	'what',
	'capture',
	'annotate',
	'auto_zoom',
	'captions',
	'export',
	'storage',
	'watermark',
	'open_source',
	'entity',
	'country',
	'eu',
	'governing_law',
	'data_region',
	'processing',
] as const;
export type FactKey = (typeof FACT_KEYS)[number];

/** One fact: a few words as the maker states it, what those leave out, the maker's page, and the day it was read. `value`
 *  and `note` sit in a table cell, so each has 80 characters at most, in every language. Platforms are names with commas
 *  between them: "macOS, Windows". A translation keeps every number. */
export type Stated = Readonly<{ value: string; note?: string; source: string; checked: string }>;

/** One way to pay to record for work: what the first year costs, and each year after it, in US dollars. One payment for
 *  good is a `next` of 0, and a free product one plan with both at 0. `fine` says how a price was worked out when the
 *  maker does not state it, or states it in another currency. The cost bars draw a bar for each. */
export type Plan = Readonly<{ how: string; first: number; next: number; fine?: string }>;

export type Product = Readonly<{
	name: string;
	/** Its own site. */
	url?: string;
	/** The company or the person behind it. */
	maker?: string;
	facts: Readonly<Partial<Record<FactKey, Stated>>>;
	plans?: readonly Plan[];
}>;

// The releases: `src/content/<code>/releases/<yyyy-mm>.json` holds a month of them, each under its version, "0.60". The
// changelog and its feed show them newest first, and one with no translation yet reads in English.
//
// Every release a person would notice is there, a patch folded into its minor, and one with nothing for them stays out.
// A note is one change, with the reader as its subject: what they can do now, in plain words and short sentences.
export type Release = Readonly<{
	/** The day its tag shipped. */
	date: string;
	title: string;
	/** What a silent clip of it shows. The clip is `static/media/changelog-<version>.mp4`, its still beside it. */
	clip?: string;
	/** In place of a clip, what a screenshot shows before the change and after it, and where the line between them
	 *  starts, 0 to 100 from the left: `changelog-<version>-before.webp` and `-after.webp`, 1440 by 810. */
	compare?: Readonly<{ before: string; after: string; split: number }>;
	/** One alone is a paragraph. Of several, each leads with a few bold words: "**Eraser.** Press `E` and drag." */
	notes: readonly string[];
}>;

export type Block =
	/** A paragraph. */
	| string
	/** A bullet list. Lead an item with a few bold words when it has a name. An item about another product is a line with
	 *  its source: { "text": "...", "source": "https://...", "checked": "2026-12-26" }. */
	| Readonly<{ list: readonly (string | Said)[] }>
	/** Numbered steps, one action each. */
	| Readonly<{ steps: readonly string[] }>
	| Readonly<{ facts: readonly Fact[] }>
	/** What products state, from the store of facts: a row a key, a column a product, a source on every cell. One product
	 *  alone shows as a list. `start` is for a table too wide to read at once: the products it opens with, while a
	 *  visitor picks others above it and the page's cost bars follow. */
	| Readonly<{ compare: Readonly<{ products: readonly string[]; keys: readonly FactKey[]; start?: readonly string[] }> }>
	/** What the next years cost, a bar for each way to pay (`plans` in the store) for each of these products. */
	| Readonly<{ cost: readonly string[] }>
	/** Every row has as many cells as `head`. `source` and `checked` when its numbers come from one page. */
	| Readonly<{ table: Readonly<{ head: readonly string[]; rows: readonly (readonly string[])[]; source?: string; checked?: string }> }>
	/** A command or a file, copied as it is and never translated. */
	| Readonly<{ code: string }>
	/** What a reader says to an agent, in plain words to copy. It looks like `code`, and a translation puts it in the
	 *  reader's language like any sentence. "\n" starts a new line, and marks have no place in it. */
	| Readonly<{ prompt: string }>
	| Media
	/** A grid of pictures. */
	| Readonly<{ gallery: readonly Media[] }>
	/** A short aside in a box. */
	| Readonly<{ note: string }>
	/** One link on its own line, with an arrow: a page, or an https address. */
	| Readonly<{ link: string; text: string }>;

/** `id` is the section's address (#why) and is the same in every language. */
export type Section = Readonly<{ id: string; title: string; body: readonly Block[] }>;

export type Page = Readonly<{
	/** The H1. A glossary page's term. */
	title: string;
	/** The browser's and the search result's title, when `title` is over 60 characters. " - Grip" goes after either one, and
	 *  counts, unless it names Grip already, in any form a language gives the name: Gripa, w Gripie, Grip'i. */
	metaTitle?: string;
	/** The search result's text, 160 characters at most. */
	description: string;
	/** The first paragraph, the answer first. 40 to 60 words on a guide or a comparison, 50 at most on a glossary page (it
	 *  is the definition), 70 at most elsewhere. */
	lede: string;
	/** The day the page last changed in what it says: 2026-12-26. */
	updated: string;
	/** On a blog post: "The Grip team", and the day it came out. */
	author?: string;
	published?: string;
	/** What shows under the lede. */
	media?: Media;
	sections?: readonly Section[];
	faq?: readonly Readonly<{ question: string; answer: string }>[];
	/** Other pages worth opening from here, by name: "guides/some-guide". */
	related?: readonly string[];
	/** Who the page is for: slugs of the family `for`. This page links to each, and a use case shows on each. */
	audiences?: readonly string[];
	/** The line over the download button at the end, when the usual one does not fit. */
	close?: string;
	/** On a guide that lists every product of the benchmark in one of its groups: the group. `rules.ts` holds the page to it. */
	roundup?: Group;
	/** On a feature: the keys of the store that describe it. After its own parts the page shows what Grip and every other
	 *  product state for them, under a title and an intro from `ui.json`; its own words name no other product. */
	others?: readonly FactKey[];
}>;

/** What the build adds to a page (`content.ts`), so that a page loads nothing but its own group. */
export type Link = Readonly<{ title: string; href: string; hreflang?: Locale }>;
export type Listed = Link & Readonly<{ description: string }>;
export type List = Readonly<{
	family: Family;
	groups: readonly Readonly<{ id: string; title?: string; pages: readonly Listed[] }>[];
}>;
export type Built<P = Page> = Readonly<{
	page: P;
	family: Family;
	/** Every language this page is in. */
	locales: readonly Locale[];
	/** Each page it names, as the reader's language has it. */
	links: Readonly<Record<string, Link>>;
	/** The pages above it, home first, then itself. */
	crumbs: readonly Link[];
	/** The pages it lists without naming them: a hub its family, one group a content file, and an audience its use
	 *  cases, with no groups. */
	lists: readonly List[];
	/** Its days, written the way its language writes them. */
	dates: Readonly<Record<string, string>>;
	/** The products its `compare` and `cost` blocks name, with what they ask for, and each key's label. */
	compared?: Readonly<{
		products: Readonly<Record<string, Compared>>;
		labels: Readonly<Partial<Record<FactKey, string>>>;
		/** For a table that opens with a few: which of its products each group holds. */
		groups?: Readonly<Record<Group, readonly string[]>>;
	}>;
	/** On the changelog: every release, newest first, with its day written out, and its language where that is not the page's. */
	releases?: readonly (Release & Readonly<{ version: string; day: string; lang?: Locale }>)[];
}>;

/** A fact in a table, with the color of its dot, worked out from its English words. */
export type Cell = Stated & Readonly<{ tone?: Tone }>;
export type Compared = Omit<Product, 'facts' | 'maker'> & Readonly<{ hreflang?: Locale; facts: Readonly<Partial<Record<FactKey, Cell>>> }>;

/** The words around the pages: `ui.json`, by key. */
export type Strings = Readonly<Record<string, string>>;

/** What the build gives the bar, the footer, and the 404 of a language. */
export type Ui = Readonly<{
	lang: Locale;
	strings: Strings;
	/** Each family's hub that exists, by the family's name. */
	hubs: Readonly<Partial<Record<Family, Omit<Link, 'title'>>>>;
	/** The languages with a home page, where a page that is in none sends its reader. */
	homes: readonly Locale[];
	/** The guide on GitHub in this language, or the English one, and the copy's anchor for each English one. */
	guide: Readonly<{ href: string; anchors: Readonly<Record<string, string>> }>;
}>;

// A search title ends with the app's name, unless it says it already: a word that starts with Grip is the name with the
// ending its sentence needs.
const SUFFIX = ' - Grip';
export const metaTitle = ({ title, metaTitle: own = title }: Pick<Page, 'title' | 'metaTitle'>): string => (/\bGrip/u.test(own) ? own : `${own}${SUFFIX}`);

// What a search result shows of them.
function measure(title: string, field: string, description: string): string[] {
	return [
		...(title.length > 60 ? [`${field}: is ${title.length} characters, not 60 at most`] : []),
		...(description.length > 160 ? [`description: is ${description.length} characters, not 160 at most`] : []),
	];
}

// The short line over the headline of a page with a shape of its own (`hero.eyebrow`), one line on a phone.
const EYEBROW = 44;

// Inline marks.

export type Mark =
	| Readonly<{ kind: 'text' | 'key' | 'code'; text: string }>
	| Readonly<{ kind: 'bold'; marks: readonly Mark[] }>
	| Readonly<{ kind: 'link'; to: string; marks: readonly Mark[] }>;

const MARKS = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^()\s]+)\)/gu;
const KEY =
	/^(?:[⌃⌥⇧⌘]+|(?:[⌃⌥⇧⌘]*|Ctrl\+)(?:[\p{Lu}\d]|[,./;'\\[\]=+-]|[←↑→↓▲▼◀▶↖↘⇞⇟↩⏎⌤⌫⌦⎋⇥⇪␣]\uFE0E?|F\d{1,2}|Esc|Return|Enter|Delete|Space|Tab|Shift|Option|Command|Control|Fn|Home|End))$/u;

export function parse(text: string): Mark[] {
	const marks: Mark[] = [];
	let at = 0;
	for (const match of text.matchAll(MARKS)) {
		const [whole, tick, bold, label = '', to = ''] = match;
		if (match.index > at) marks.push({ kind: 'text', text: text.slice(at, match.index) });
		if (tick) marks.push({ kind: KEY.test(tick) ? 'key' : 'code', text: tick });
		else if (bold) marks.push({ kind: 'bold', marks: parse(bold) });
		else marks.push({ kind: 'link', to, marks: parse(label) });
		at = match.index + whole.length;
	}
	if (at < text.length) marks.push({ kind: 'text', text: text.slice(at) });
	return marks;
}

export const isExternal = (to: string): boolean => to.startsWith('https://');

// Whether something of a mark is left in the words, where a reader sees it: one that does not close, or *italic*.
export const loose = (marks: readonly Mark[]): boolean =>
	marks.some((mark) => ('marks' in mark ? loose(mark.marks) : mark.kind === 'text' && /[`*]|\]\(/u.test(mark.text)));

// The words alone, for structured data.
export const plain = (text: string): string => words(parse(text));
const words = (marks: readonly Mark[]): string =>
	marks.map((mark) => ('marks' in mark ? words(mark.marks) : mark.text)).join('');

// What a translation keeps as it is: each link's target, each key and piece of code, and how many bold runs.
export function tokens(text: string): string[] {
	const list = (marks: readonly Mark[]): string[] =>
		marks.flatMap((mark) => {
			if (mark.kind === 'text') return [];
			if (mark.kind === 'bold') return ['**', ...list(mark.marks)];
			if (mark.kind === 'link') return [`](${mark.to})`, ...list(mark.marks)];
			return [`\`${mark.text}\``];
		});
	return list(parse(text)).sort();
}

// The validator. Each check adds what is wrong to `problems`, with the field it is in, and a field that holds no words to
// `copied`: a translation has it as it is in English.

type Check = (value: unknown, at: string, problems: string[], copied: string[]) => void;

const copy =
	(check: Check): Check =>
	(value, at, problems, copied) => {
		copied.push(at);
		check(value, at, problems, copied);
	};

const string =
	(rule?: (value: string) => string | undefined): Check =>
	(value, at, problems) => {
		if (typeof value !== 'string' || !value.trim()) return void problems.push(`${at}: needs text`);
		if (value !== value.trim() || /[\n\t]|<\/?[a-z]/iu.test(value))
			problems.push(`${at}: has a space at an end, a line break, or HTML`);
		const wrong = rule?.(value);
		if (wrong) problems.push(`${at}: ${wrong}`);
	};

const matching = (pattern: RegExp, what: string): Check => copy(string((value) => (pattern.test(value) ? undefined : `is not ${what}: ${value}`)));

const list =
	(item: Check, least = 1): Check =>
	(value, at, problems, copied) => {
		if (!Array.isArray(value) || value.length < least) return void problems.push(`${at}: needs a list of ${least} or more`);
		value.forEach((entry, i) => item(entry, `${at}[${i}]`, problems, copied));
	};

// A list that names each thing once: a table or a row of bars has no place for the same one twice.
const set =
	(item: Check): Check =>
	(value, at, problems, copied) => {
		list(item)(value, at, problems, copied);
		if (Array.isArray(value)) for (const twin of new Set(value.filter((entry, i) => value.indexOf(entry) !== i))) problems.push(`${at}: names ${twin} twice`);
	};

// A key ending in `?` may be left out; a key that is in no rule is a typo.
const object =
	(rules: Readonly<Record<string, Check>>): Check =>
	(value, at, problems, copied) => {
		if (typeof value !== 'object' || value === null || Array.isArray(value)) return void problems.push(`${at}: needs an object`);
		const fields = value as Record<string, unknown>;
		const under = (key: string): string => (at ? `${at}.${key}` : key);
		for (const [rule, check] of Object.entries(rules)) {
			const key = rule.replace('?', '');
			if (key in fields) check(fields[key], under(key), problems, copied);
			else if (key === rule) problems.push(`${under(key)}: is missing`);
		}
		for (const key of Object.keys(fields))
			if (!(key in rules) && !(`${key}?` in rules)) problems.push(`${under(key)}: is not a field here`);
	};

const count = (value: string): number => plain(value).split(/\s+/u).length;
const bare = string((value) => (/`|\*\*|\]\(/u.test(value) ? 'is plain text, with no marks' : undefined));
const marked = string; // `worded` of `i18n.ts` looks for a loose mark, in this and every other text
const day = matching(/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])$/u, 'a day as 2026-12-26');
const web = matching(/^https:\/\/[^\s"&<>]+$/u, 'an https address with no & " < or >');
const slug = matching(/^[a-z\d]+(?:-[a-z\d]+)*$/u, 'a slug: lower-case words with hyphens');
const ref = matching(/^[a-z]+(?:\/[a-z\d]+(?:-[a-z\d]+)*)?$/u, 'a page named by its family and slug');
const target: Check = (value, at, problems, copied) => (typeof value === 'string' && isExternal(value) ? web : ref)(value, at, problems, copied);
const factKey = matching(new RegExp(`^(?:${FACT_KEYS.join('|')})$`, 'u'), 'a key of FACT_KEYS');
const picture = matching(new RegExp(`^(?:${Object.keys(media).join('|')})$`, 'u'), 'a name in media.json');

const shown = { media: picture, alt: bare, 'caption?': marked() };
const said = object({ text: marked(), source: web, checked: day });
const item: Check = (value, at, problems, copied) => (typeof value === 'string' ? marked() : said)(value, at, problems, copied);
const amount: Check = (value, at, problems) => void (typeof value === 'number' && value >= 0 ? 0 : problems.push(`${at}: needs an amount in dollars`));
const BLOCKS: Readonly<Record<string, Check>> = {
	list: object({ list: list(item) }),
	steps: object({ steps: list(marked()) }),
	facts: object({ facts: list(object({ label: marked(), value: marked(), source: web, checked: day })) }),
	compare: object({ compare: object({ products: set(slug), keys: set(factKey), 'start?': set(slug) }) }),
	cost: object({ cost: set(slug) }),
	table: (value, at, problems, copied) => {
		object({ table: object({ head: list(marked()), rows: list(list(marked())), 'source?': web, 'checked?': day }) })(value, at, problems, copied);
		const { head, rows } = (value as { table: { head?: unknown[]; rows?: unknown[][] } | null }).table ?? {};
		if (Array.isArray(rows)) rows.forEach((row, i) => {
			if (row?.length !== head?.length) problems.push(`${at}.table.rows[${i}]: has ${row?.length} cells, not ${head?.length}`);
		});
	},
	code: object({ code: copy((value, at, problems) => void (typeof value === 'string' && value.trim() ? 0 : problems.push(`${at}: needs code`))) }),
	// A line break is a space to the rule of plain text, so one at an end is still caught.
	prompt: object({ prompt: (value, at, problems, copied) => bare(typeof value === 'string' ? value.replaceAll('\n', ' ') : value, at, problems, copied) }),
	media: object(shown),
	gallery: object({ gallery: list(object(shown)) }),
	note: object({ note: marked() }),
	link: object({ link: target, text: bare }),
};
const block: Check = (value, at, problems, copied) => {
	if (typeof value === 'string') return marked()(value, at, problems, copied);
	const kind = Object.keys(value ?? {}).find((key) => key in BLOCKS);
	if (kind) BLOCKS[kind]?.(value, at, problems, copied);
	else problems.push(`${at}: is no block. A block is a string or has one of ${Object.keys(BLOCKS).join(', ')}`);
};

// What is wrong with a page, in the order of its fields; nothing when it is right. The word counts hold for the
// English page alone: another language needs more words or fewer to say the same.
export function validate(value: unknown, family: Family, english: boolean, name = '', copied: string[] = []): string[] {
	const problems: string[] = [];
	const own = OWN_SHAPE.includes(refOf(family, name));
	const [least, most] = family === 'guides' || family === 'vs' ? [40, 60] : family === 'glossary' ? [1, 50] : [1, 70];
	const shape = { title: bare, 'metaTitle?': bare, description: bare };
	if (own) object(shape)(Object.fromEntries(Object.entries(value ?? {}).filter(([key]) => /^(?:title|metaTitle|description)$/u.test(key))), '', problems, copied);
	else object({
		...shape,
		lede: marked((value) => {
			const n = count(value);
			return english && (n < least || n > most) ? `has ${n} words, not ${least} to ${most}` : undefined;
		}),
		updated: day,
		'author?': copy(bare),
		'published?': day,
		'media?': object(shown),
		'sections?': list(object({ id: slug, title: bare, body: list(block) })),
		'faq?': list(object({ question: bare, answer: marked() })),
		'related?': set(ref),
		'audiences?': set(slug),
		'close?': bare,
		'roundup?': matching(new RegExp(`^(?:${Object.keys(GROUPS).join('|')})$`, 'u'), 'a group of benchmark.ts'),
		...(family === 'features' ? { 'others?': set(factKey) } : {}),
	})(value, '', problems, copied);
	if (problems.length) return problems;
	const page = value as Page;
	const suffixed = metaTitle(page).endsWith(SUFFIX) ? ` with "${SUFFIX}"` : '';
	problems.push(...measure(metaTitle(page), page.metaTitle ? `metaTitle${suffixed}` : `title${suffixed} (add a shorter metaTitle)`, page.description));
	if (own) {
		const eyebrow = (value as { hero?: { eyebrow?: string } }).hero?.eyebrow ?? '';
		return eyebrow.length > EYEBROW ? [...problems, `hero.eyebrow: is ${eyebrow.length} characters, not ${EYEBROW} at most`] : problems;
	}
	const ids = page.sections?.map(({ id }) => id) ?? [];
	for (const id of ids)
		if (ids.indexOf(id) !== ids.lastIndexOf(id) || ['others', 'faq', 'start', 'related', 'main'].includes(id)) problems.push(`sections: the id ${id} is taken`);
	for (const audience of page.audiences ?? [])
		if (page.related?.includes(refOf('for', audience))) problems.push(`related: names ${refOf('for', audience)}, and audiences links there too, so leave it out here`);
	if (family === 'blog' && name !== 'index' && !(page.author === AUTHOR && page.published))
		problems.push(`author, published: a blog post has both, and the author is "${AUTHOR}"`);
	return problems;
}

// What is wrong with a product of the store.
export function validateProduct(value: unknown, english: boolean, copied: string[] = []): string[] {
	const problems: string[] = [];
	const few = (most: number): Check => string((value) => (/`|\*\*|\]\(/u.test(value) ? 'is plain text, with no marks' : value.length > most ? `is ${value.length} characters, not ${most} at most` : undefined));
	object({
		name: copy(bare),
		'url?': web,
		'maker?': copy(bare),
		// The company's name is its own.
		facts: object(Object.fromEntries(FACT_KEYS.map((key) => [`${key}?`, object({ value: key === 'entity' ? copy(few(80)) : few(80), 'note?': few(80), source: web, checked: day })]))),
		'plans?': list(object({ how: bare, first: amount, next: amount, 'fine?': bare })),
	})(value, '', problems, copied);
	if (problems.length) return problems;
	const { facts, plans = [] } = value as Product;
	const ways = plans.map(({ how }) => how);
	return [
		...ways.flatMap((how, i) => (ways.indexOf(how) < i ? [`plans[${i}].how: "${how}" is a plan above, and each bar needs a name of its own`] : [])),
		...(english && plans.length && !facts.price ? ['plans: a bar links to the page of the price, and facts.price is missing'] : []),
		...plans.flatMap(({ first, fine }, i) =>
			english && first && !fine && !facts.price?.value.includes('$') ? [`plans[${i}].fine: is missing, and the price is "${facts.price?.value}": say how it came to dollars`] : [],
		),
	];
}

// What is wrong with a release in the file of its month.
export function validateRelease(value: unknown, version: string, month: string, copied: string[] = []): string[] {
	const problems: string[] = [];
	const several = ((value as Release | null)?.notes?.length ?? 0) > 1;
	object({
		date: day,
		title: bare,
		'clip?': bare,
		'compare?': object({
			before: bare,
			after: bare,
			split: (value, at, problems) => void (typeof value === 'number' && value > 0 && value < 100 ? 0 : problems.push(`${at}: needs a number between 0 and 100`)),
		}),
		notes: list(marked((note) => (several && !note.startsWith('**') ? 'leads with a few bold words, as each of several notes does' : undefined))),
	})(value, '', problems, copied);
	if (problems.length) return problems;
	const { date, clip, compare } = value as Release;
	return [
		...(/^\d+\.\d+$/u.test(version) ? [] : ['is no version: two numbers, as in 0.60']),
		...(date.startsWith(month) ? [] : [`date: ${date} is not in ${month}, the month of its file`]),
		...(clip && compare ? ['clip, compare: a release shows one of them'] : []),
	];
}

const blocks = (page: Page): Exclude<Block, string>[] =>
	(page.sections ?? []).flatMap(({ body }) => body.flatMap((block) => (typeof block === 'object' ? [block] : [])));

// What a page's `compare` blocks ask for, and the products its cost bars draw.
export const compares = (page: Page): Extract<Block, { compare: unknown }>['compare'][] =>
	blocks(page).flatMap((block) => ('compare' in block ? [block.compare] : []));
export const costs = (page: Page): string[] => [...new Set(blocks(page).flatMap((block) => ('cost' in block ? block.cost : [])))];

// Every page a page names.
export function refs(page: Page): string[] {
	const found = new Set([...(page.related ?? []), ...(page.audiences ?? []).map((audience) => refOf('for', audience))]);
	const read = (value: unknown, key?: string): void => {
		if (typeof value === 'string') {
			if (key === 'code') return;
			if (key === 'link') found.add(value);
			else for (const [, to = ''] of value.matchAll(/\]\(([^()\s]+)\)/gu)) found.add(to);
		} else if (typeof value === 'object' && value !== null)
			for (const [key, entry] of Object.entries(value)) read(entry, key);
	};
	read([page.lede, page.media, page.sections, page.faq]);
	return [...found].filter((to) => !isExternal(to));
}
