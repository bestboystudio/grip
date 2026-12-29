// What the English pages about other products must hold, past the schema: `node site/i18n.ts check en` runs these, and
// each line it prints says what to write. A page about someone else's product is fair when each line about it is what
// its maker states, with the page that says so, and useful when it says who should pick which.
import { benchmarked, groupsOf, known, product, productsOf } from './content.ts';
import { GROUPS } from './src/lib/benchmark.ts';
import { compares, costs, plain, type Family, type Page, type Said } from './src/lib/schema.ts';

// The guides that set products side by side, by their content file. A how-to has no rule of its own.
export const ROUNDUPS: readonly string[] = ['cost', 'does', 'fit'];

const items = (page: Page, id: string): readonly (string | Said)[] =>
	(page.sections ?? []).find((section) => section.id === id)?.body.flatMap((block) => (typeof block === 'object' && 'list' in block ? block.list : [])) ?? [];

// A part whose every line names its source.
function sourced(page: Page, id: string, least: number, most = Infinity, start = ''): string[] {
	const lines = items(page, id);
	const range = most === Infinity ? `${least} lines or more` : `${least} to ${most} lines`;
	return [
		...(lines.length < least || lines.length > most ? [`sections: the part "${id}" needs a list of ${range}, not ${lines.length}`] : []),
		...lines.flatMap((line, i) => {
			const text = typeof line === 'string' ? line : line.text;
			return [
				...(typeof line === 'string' ? [`sections: ${id}: line ${i + 1} needs its source: { "text", "source", "checked" }`] : []),
				...(text.startsWith(start) ? [] : [`sections: ${id}: line ${i + 1} does not start with "${start}"`]),
			];
		}),
	];
}

const asked = (page: Page, least: number, most: number): string[] => {
	const count = page.faq?.length ?? 0;
	return count < least || count > most ? [`faq: has ${count} questions, not ${least} to ${most}`] : [];
};

// Grip and one other product: `vs/<id>`, by the product's name in the store. `name` is what its title says.
function versus(slug: string, page: Page, name?: string): string[] {
	const them = productsOf('en').get(slug);
	if (!them) return [`is named after no product: en/facts/${slug}.json does not exist`];
	const first = compares(page)[0]?.products ?? [];
	const titles = [page.title, page.metaTitle ?? ''];
	const wanted = name ?? `Grip vs ${them.name}`;
	return [
		...(first[0] === 'grip' && first[1] === slug ? [] : [`sections: the first "compare" sets grip beside ${slug}, in that order`]),
		...(titles.some((title) => title.includes(wanted)) ? [] : [`title: neither it nor metaTitle says "${wanted}"`]),
		...sourced(page, 'pick-them', 2),
		...sourced(page, 'pick-grip', 2),
		...asked(page, 3, 6),
	];
}

// Whether a text says a product's name, as a word of its own.
const says = (text: string, name: string): boolean => new RegExp(`(?<![\\p{L}\\d])${RegExp.escape(name)}(?![\\p{L}\\d])`, 'u').test(text);

// Grip in place of one product from outside the EU: `european/<id>`. It holds what a comparison does, and a statement
// about the other product in its parts is a cell of a table or a line with its source, never a loose sentence.
const PARTS = ['where', 'data', 'job'];
function european(slug: string, page: Page): string[] {
	const them = productsOf('en').get(slug);
	if (!them) return versus(slug, page);
	const sections = page.sections ?? [];
	return [
		...versus(slug, page, `European alternative to ${them.name}`),
		...PARTS.flatMap((id) => (sections.some((section) => section.id === id) ? [] : [`sections: needs the part "${id}"`])),
		...sections
			.filter(({ id }) => PARTS.includes(id))
			.flatMap(({ id, body }) =>
				body
					.flatMap((block) => (typeof block === 'string' ? block : 'list' in block ? block.list : 'steps' in block ? block.steps : 'note' in block ? block.note : []))
					.filter((text) => typeof text === 'string' && says(plain(text), them.name))
					.map((text) => `sections: ${id}: says something about ${them.name} with no source, so make it a "compare" or a line { "text", "source", "checked" }: ${text}`),
			),
	];
}

// A feature's own words name no other product: what the others do is in the table under them (`others`). What every Mac
// comes with is no other product, since a page shows that way first.
const ON_EVERY_MAC = ['grip', 'quicktime', 'macos-screenshot'];
function feature(page: Page): string[] {
	const words = plain(JSON.stringify(page));
	return [
		...[...productsOf('en')].flatMap(([id, { name }]) => (!ON_EVERY_MAC.includes(id) && says(words, name) ? [`names ${name}, and only the table of "others" names another product`] : [])),
		...(page.others ?? []).flatMap((key) => (product('grip').facts[key] ? [] : [`others: Grip states no ${key}, and it comes first in the table`])),
	];
}

// A page that sets several products side by side, and one that lists a whole group of the benchmark (`roundup`): each
// product of the group in the table and in a part of its own, and every other one in the part "out", with the fact that
// leaves it out.
const NUMBERS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function roundup(page: Page): string[] {
	const first = compares(page)[0]?.products ?? [];
	const problems = [
		...(first.includes('grip') && first.length > 2 ? [] : ['sections: the first "compare" sets grip beside two others or more']),
		...sourced(page, 'pick', 3, 5, 'Pick '),
		...asked(page, 3, 5),
	];
	if (!page.roundup) return problems;
	const all = benchmarked();
	const inside = all.filter((id) => GROUPS[page.roundup as keyof typeof GROUPS](product(id)));
	const outside = all.filter((id) => !inside.includes(id));
	const parts = (page.sections ?? []).map(({ id }) => id).filter((id) => all.includes(id));
	const count = NUMBERS[inside.length] ?? String(inside.length);
	const out = items(page, 'out');
	return [
		...problems,
		...(first.join() === inside.join() ? [] : [`sections: the first "compare" lists ${first.join(', ')}, and the ${page.roundup} group of the benchmark is ${inside.join(', ')}`]),
		...(parts.join() === inside.join() ? [] : [`sections: needs a part for each of ${inside.join(', ')}, in that order, and no other product`]),
		...inside.flatMap((id) => (plain(page.lede).includes(product(id).name) ? [] : [`lede: does not name ${product(id).name}`])),
		...([String(all.length), count].every((number) => new RegExp(`\\b${number}\\b`, 'iu').test(page.lede)) ? [] : [`lede: does not say that ${count} of the ${all.length} are in it`]),
		...outside.flatMap((id, i) => {
			const [{ name, facts }, line] = [product(id), out[i]];
			const said = typeof line === 'object' && line.text.includes(name) && Object.values(facts).some(({ source }) => source === line.source);
			return said ? [] : [`sections: out: line ${i + 1} says why ${name} is not in the list, with the source of one of its facts`];
		}),
		...(out.length > outside.length ? [`sections: out: has ${out.length} lines for ${outside.length} products`] : []),
	];
}

// A guide to someone else's license: from their own pages, and in neutral words.
function license(page: Page): string[] {
	const text = JSON.stringify(page);
	const sources = new Set(text.match(/https:\/\/[^\s"()]+/gu)?.filter((source) => !source.includes('bestboystudio/grip')));
	const loose = plain(text)
		.split(/(?<=[.?!”])\s|","|":"/u)
		.filter((sentence) => /lifetime updates|updates for life/iu.test(sentence) && !/\b(?:never|not|no)\b/iu.test(sentence));
	return [
		...(sources.size > 3 ? [] : [`links ${sources.size} pages of the maker, and a license guide needs more than 3`]),
		...(text.match(/\b(?:revoked|killed|took away)\b/giu) ?? []).map((word) => `says "${word}", and a license guide takes no side`),
		...loose.map((sentence) => `promises updates for life: ${sentence}`),
		...asked(page, 3, 6),
	];
}

// The table every comparison starts from: a page for each product in it, and its size in the words.
function benchmark(page: Page): string[] {
	const all = benchmarked();
	return [
		...all.flatMap((id) => (id === 'grip' || known(`vs/${id}`) ? [] : [`compares ${id}, which has no page vs/${id}`])),
		...(says(page.description, String(all.length)) && says(page.lede, String(all.length)) ? [] : [`description, lede: one of them does not say that ${all.length} products are in the table`]),
	];
}

export function suits({ family, group, slug, page }: Readonly<{ family: Family; group: string; slug: string; page: Page }>): string[] {
	const priced = costs(page).flatMap((id) => (productsOf('en').get(id)?.plans ? [] : [`draws what ${id} costs, and en/facts/${id}.json has no "plans"`]));
	if (family === 'benchmark') return [...priced, ...benchmark(page)];
	if (slug === 'index' || !groupsOf(family).includes(group)) return priced;
	// People look for a Windows app "for Mac", so such a page may lead with that.
	if (family === 'vs') return [...priced, ...versus(slug, page, group === 'windows' ? productsOf('en').get(slug)?.name : undefined)];
	if (family === 'european') return [...priced, ...european(slug, page)];
	if (family === 'features') return [...priced, ...feature(page)];
	if (family === 'guides' && ROUNDUPS.includes(group)) return [...priced, ...roundup(page)];
	if (family === 'guides' && group === 'license') return [...priced, ...license(page)];
	return priced;
}
