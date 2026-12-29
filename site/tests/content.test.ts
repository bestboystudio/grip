// The content of every language against the schema and its English: `node site/i18n.ts check` says the same.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { benchmarked, build, chrome, groupsOf, LANGS, localesOf, pagesOf, product, productsOf, stringsOf } from '../content.ts';
import { against, check, entriesOf, mirror, stamp, TRANSLATED, uncompared, worded } from '../i18n.ts';
import { suits } from '../rules.ts';
import { keep, MARKS, over, picked } from '../src/lib/benchmark.ts';
import type { Locale } from '../../src/shared/locales.ts';
import { eased, fitted, fromTag, joined, localized, loose, phrased, tie } from '../src/lib/locale.ts';
import { compares, FACT_KEYS, metaTitle, parse, tokens, validate, validateProduct, type Block, type FactKey, type Page } from '../src/lib/schema.ts';

for (const lang of ['en', ...TRANSLATED] as const)
	test(`${lang}: every page fits the schema and has the structure of its English`, () => {
		const problems = check(lang);
		assert.equal(problems.length, 0, `\n${problems.join('\n')}`);
	});

test('a mark is a key, code, bold with keys in it, or a link, and nothing else', () => {
	assert.deepEqual(
		parse('Press `⇧⌘5`, run `npm test`, **hold `A`**, [go](use/some-page).').map((mark) => mark.kind),
		['text', 'key', 'text', 'code', 'text', 'bold', 'text', 'link', 'text'],
	);
	for (const key of ['A', 'T', '⌘C', '⇧⌘5', '↩︎', 'Esc', '⌥Space', '⌘,', '⌘+', 'F5', '⌘Ö', 'Home', 'End', 'Ctrl+V', '⌘⇞', ...'⏎⇪▲▼◀▶↖↘⇟⌤'])
		assert.equal(parse(`\`${key}\``)[0]?.kind, 'key', key);
	for (const code of ['npm test', 'grip://record', 'README.md', '--open']) assert.equal(parse(`\`${code}\``)[0]?.kind, 'code', code);
	assert.deepEqual(tokens('**Hold `A`** on [x](use)'), ['**', '](use)', '`A`'].sort());
});

const page = { title: 'A page', description: 'What it says.', lede: 'Press `A` 3 times.', updated: '2026-01-02' };
const says = (problems: readonly string[], ...words: RegExp[]): void => {
	assert.equal(problems.length, words.length, problems.join('\n'));
	for (const [i, word] of words.entries()) assert.match(problems[i] ?? '', word);
};

test('the schema and the mirror name what is wrong and where', () => {
	says(validate(page, 'use', true));
	says(validate({ ...page, updated: 'today' }, 'use', true), /^updated: /u);
	says(validate({ ...page, titel: 'x' }, 'use', true), /^titel: is not a field/u);
	says(validate(page, 'guides', true), /^lede: has 4 words, not 40 to 60/u);
	says(validate(page, 'guides', false));
	says(validate({ ...page, sections: [{ id: 'a', title: 'A', body: [{ lst: ['x'] }] }] }, 'use', true), /^sections\[0\]\.body\[0\]: is no block/u);
	says(validate({ ...page, others: ['auto_zoom'] }, 'features', true));
	says(validate({ ...page, others: ['zooms'] }, 'features', true), /^others\[0\]: is not a key of FACT_KEYS/u);
	says(validate({ ...page, others: ['auto_zoom'] }, 'use', true), /^others: is not a field here/u);
	says(validate({ ...page, related: ['use/a', 'for/agents'], audiences: ['makers'] }, 'use', true));
	says(validate({ ...page, related: ['use/a', 'for/agents'], audiences: ['makers', 'agents'] }, 'use', true), /^related: names for\/agents, and audiences/u);
	says(mirror(page, { ...page, lede: 'Wciśnij `A` 3 razy.' }));
	says(mirror(page, { ...page, lede: 'Wciśnij `B` 3 razy.' }), /^lede: its keys/u);
	says(mirror(page, { ...page, lede: 'Wciśnij `A` trzy razy.' }), /^lede: leaves out the number 3/u);
	says(against({ id: 'use/x#y', file: '', at: 'y', family: 'use', slug: 'y', value: page }, { ...page, updated: '2026-01-03' }), /^updated: is not as in English/u);
	says(mirror({ list: ['a', 'b'] }, { list: ['a'] }), /^list: has 1 items, and in English 2/u);
	says(mirror('by {name}', 'przez {imię}'), /\{name\}/u);
	says(mirror(page, { ...page, metaTitle: 'Short' }));
	says(mirror({ ...page, sections: [{}] }, { ...page, sections: [{ metaTitle: 'x' }] }), /metaTitle: is not in English/u);
	const post = { ...page, author: 'The Grip team', published: '2026-01-02' };
	says(validate(post, 'blog', false, 'a-post'));
	says(validate({ ...post, author: 'Someone' }, 'blog', false, 'a-post'), /^author, published: /u);
	says(validate(page, 'blog', false, 'index'));
	says(validate({ title: 'x'.repeat(61), description: 'y'.repeat(161), hero: {} }, 'home', true, 'index'), /^title with .*: is 68/u, /^description: is 161/u);
	assert.throws(() => stamp('pl', []), /--all/u);
});

test('the line over a headline holds 44 characters in every language', () => {
	for (const english of [true, false])
		for (const family of ['home', 'agents'] as const) {
			const long = (eyebrow: string): string[] => validate({ title: 'A page', description: 'What it says.', hero: { eyebrow } }, family, english, 'index');
			says(long('x'.repeat(44)));
			says(long('x'.repeat(45)), /^hero\.eyebrow: is 45 characters, not 44 at most$/u);
		}
});

test('a search title ends with the app’s name once, whatever ending a language gives it, and its length counts so', () => {
	for (const title of ['Grip for sales', 'Eksport z Gripa', 'Napisy w Gripie', 'Gripin asetukset', 'Grip’i kur', "Grip'i kur", 'GripでGIFを作る', '用Grip录屏']) assert.equal(metaTitle({ title }), title);
	for (const title of ['Record a demo', 'Get a grip', 'MyGrip']) assert.equal(metaTitle({ title }), `${title} - Grip`);
	assert.equal(metaTitle({ title: 'Długi tytuł', metaTitle: 'Zrzuty z Gripa' }), 'Zrzuty z Gripa');
	const long = (title: string): string[] => validate({ ...page, title }, 'use', false);
	says(long(`${'x'.repeat(54)} Gripa`));
	says(long(`${'x'.repeat(55)} Gripa`), /^title \(add a shorter metaTitle\): is 61 characters, not 60/u);
	says(long('x'.repeat(53)));
	says(long('x'.repeat(54)), /^title with " - Grip" .*: is 61 characters, not 60/u);
});

test('a text that a translation left in English is caught, and a name, a spec, or a line both languages share is not', () => {
	const kept = (text: string, lang: Locale = 'pl'): string[] => against({ id: 'ui#x', file: '', at: 'x', value: text }, text, lang);
	for (const text of ['How to do it', 'It’s free, for work too.', '**Pick** [the one you need](use/x).', '$10 per seat a month', 'Say this.\nThen say that again.'])
		says(kept(text), /^the entry: is still in English, so translate it$/u);
	says(kept('How to do it', 'en'));
	for (const text of [
		'PNG, JPG, HEIF, TIFF, GIF, BMP, WebP, PDF, MP4', 'macOS, Windows, iOS, Android, ChromeOS', 'Amazon Web Services, us-west-2', 'Product Engineer, PostHog', 'Grip vs Screen Studio',
		'Punch-in zoom', 'Open source', '{author}, {date}', '`click`, `hover`, `scroll`', '`npm run the whole thing`', '[`⇧⌘3`](https://support.apple.com/guide/mac-help/take-a-screenshot-mh26782/mac)',
		'support.example.com', 'feat(deployments): deploy from the list',
	])
		says(kept(text));
	// A field that a translation copies stays as it is.
	const code = { ...page, sections: [{ id: 'a', title: 'A', body: [{ code: 'say it as it is' }] }] };
	says(against({ id: 'use/x#y', file: '', at: 'y', family: 'use', slug: 'y', value: code }, { ...code, title: 'Strona', description: 'Co mówi.', lede: 'Wciśnij `A` 3 razy.' }, 'pl'));
});

test('a mark that a reader would see as it is, open or italic, is caught in every text, and one beside letters and punctuation is drawn', () => {
	for (const text of ['An **open mark', 'Open `code', '設定**を開く', 'It is *italic*.', '**bold with *italic* in it**', '[a link](use/x y)']) {
		says(worded('ja', text), /^has a mark that does not close, or \*italic\*/u);
		says(worded('ja', { hero: { title: [text] } }), /^hero\.title\[0\]: has a mark/u);
	}
	for (const text of ['これは**「設定」**です', '**設定。**次に', '`⌘C`を**`A`**と[設定](use/x)です', 'record_demoは「最終_本当の最終2」', '`*.mp4`']) says(worded('ja', text));
	assert.deepEqual(parse('**設定。**次に'), [{ kind: 'bold', marks: [{ kind: 'text', text: '設定。' }] }, { kind: 'text', text: '次に' }]);
});

test('a prompt is plain words on lines of their own, which a translation writes anew and a reader copies as they are', () => {
	const asked = (prompt: unknown): Page => ({ ...page, sections: [{ id: 'a', title: 'A', body: [{ prompt }] }] }) as Page;
	const from = { id: 'use/x#y', file: '', at: 'y', family: 'use', slug: 'y', value: asked('Film it.\nKeep it under 30 seconds.') } as const;
	says(validate(from.value, 'use', true));
	says(validate(asked('Film it.\n'), 'use', true), /\.prompt: has a space at an end/u);
	says(validate(asked('Run `npm test`.'), 'use', true), /\.prompt: is plain text, with no marks/u);
	says(validate(asked(' '), 'use', true), /\.prompt: needs text/u);
	says(against(from, asked('Nagraj to w 30 sekund.')));
	says(against(from, asked('Nagraj to.\nMa być krótkie.')), /\.prompt: leaves out the number 30/u);
	says(worded('pl', asked('Nagraj to dla ciebie.')), /\.prompt: “ciebie”/u);
	for (const lang of LANGS)
		for (const [ref, { page }] of pagesOf(lang)) {
			const prompts = (value: unknown): string[] => [...JSON.stringify(value).matchAll(/"prompt":"((?:[^"\\]|\\.)*)"/gu)].map(([, prompt = '']) => prompt);
			assert.deepEqual(prompts(build(lang, ref).page), prompts(page), `${lang}: ${ref}`);
		}
});

test('a product states each fact with its source and day, and a translation keeps them and every number', () => {
	const fact = { value: 'From $8 a month', source: 'https://example.com/price', checked: '2026-01-02' };
	const product = (own: object): object => ({ name: 'Example', url: 'https://example.com', facts: { price: { ...fact, ...own } } });
	says(validateProduct(product({}), true));
	says(validateProduct(product({ source: undefined }), true), /source/u);
	says(validateProduct(product({ checked: undefined }), true), /checked/u);
	// A cell of a table is as narrow in every language.
	for (const english of [true, false]) {
		says(validateProduct(product({ value: 'x'.repeat(80), note: 'x'.repeat(80) }), english));
		says(validateProduct(product({ value: 'x'.repeat(81), note: 'x'.repeat(82) }), english), /^facts\.price\.value: is 81 characters, not 80 at most$/u, /^facts\.price\.note: is 82 characters, not 80 at most$/u);
	}
	const mirrored = (own: object): string[] => against({ id: 'facts/example', file: '', at: 'example', value: product({}) }, product(own));
	says(mirrored({ value: 'Od $8 miesięcznie' }));
	says(mirrored({ value: 'Od 8 $ za 1 miesiąc' }));
	says(mirrored({ value: 'Od 8 $ za 2 miesiące' }), /has the numbers/u);
	says(mirrored({ value: 'Od ośmiu dolarów' }), /leaves out the number 8/u);
	says(mirrored({ source: 'https://example.com/cennik' }), /source: is not as in English/u);
	says(mirrored({ checked: '2026-01-03' }), /checked: is not as in English/u);
});

test('a fact may write a month as its number and add the 1 of “per user”, and any other number is still caught', () => {
	const wrote = (english: string, own: string): string[] =>
		against({ id: 'facts/example', file: '', at: 'example', value: { note: english } }, { note: own }, 'ja');
	for (const [english, ...right] of [
		['December 15, 2026', '2026年12月15日', '15.12.2026', '15 grudnia 2026', '15 tháng 12, 2026'],
		['December 12, 2026', '2026年12月12日', '12. Dezember 2026'],
		['January 5, 2026', '2026年1月5日', '2026年01月5日', '5.1.2026', '5.01.2026'],
		['From October 7 to December 3', '10月7日から12月3日まで', '7.10. bis 3. Dezember'],
		['$8 per user a month', '1ユーザーあたり月額$8', '1ユーザー1か月$8', '$8/1ユーザー', '每位用戶$8'],
		['1 device, 10 GB per user', '1台、1ユーザー10 GB'],
	] as const)
		for (const own of right) says(wrote(english, own));
	for (const [english, ...wrong] of [
		['December 15, 2026', '2026年11月15日', '2026年12月16日', '2027年12月15日', '2026年12月', '2026年12月12日15日'],
		['December 5, 2026', '2026年012月5日'],
		['In 2026', '2026年12月'],
		['$8 per user a month', '1ユーザーあたり月額$9', '1ユーザーあたり', '月額$1.8', '月額$1,8', '月額$8.1', '月額$18', '月額$1 8', '2ユーザーで$8'],
		['500 MB per user', '1 500 MB', '1.500 MB', '1’500 MB', '1-500 MB'],
		['Free on Apple silicon', '$1', '1 €', 'M1で無料', '1%'],
		['1 device, 8 GB', '1台、1.8 GB', '8 GB'],
	] as const)
		for (const own of wrong) says(wrote(english, own), /has the numbers|leaves out the number/u);
});

test('a translation writes the thousands of a number as its language does, and a changed number is caught', () => {
	const wrote = (lang: Locale, value: string, exact = false): string[] =>
		against({ id: exact ? 'facts/example' : 'ui#x', file: '', at: 'x', value: exact ? { note: 'Up to 1,500, not 20,000' } : 'Up to 1,500, not 20,000' }, exact ? { note: value } : value, lang);
	const right: [Locale, ...string[]][] = [
		['es', '1500 20.000', '1.500 20 000'], ['et', '1500 20 000'], ['hu', '1500 20 000'], ['pt-PT', '1500 20 000', '1500 20\u00a0000'],
		['pl', '1500 20 000', '1 500 20 000'], ['de', '1.500 20.000'], ['fr', '1\u202f500 20\u202f000', '1 500 20 000'], ['ja', '1,500 20,000'], ['en', '1,500 20,000'],
	];
	for (const [lang, ...texts] of right)
		for (const text of texts) {
			says(wrote(lang, text));
			says(wrote(lang, text, true));
			says(wrote(lang, text.replace('5', '6')), /leaves out the number (?:1, )?500$/u);
			says(wrote(lang, `${text} 3`, true), /has the numbers/u);
		}
	// Whole only where the language writes it so, and nowhere with five digits.
	for (const lang of ['de', 'fr', 'ja', 'en'] as const) says(wrote(lang, '1500 20,000'), /leaves out the number 1, 500/u);
	for (const lang of LANGS) says(wrote(lang, '1,500 20000'), /leaves out the number 20, 000/u);
	says(wrote('es', '15000 20.000'), /leaves out the number 1, 500/u);
	says(wrote('es', '150 20.000'), /leaves out the number 1, 500/u);
	// What `Intl` writes passes in every language.
	for (const lang of LANGS) says(wrote(lang, [1500, 20000].map((number) => new Intl.NumberFormat(lang).format(number)).join(' / ')));
});

test('a translation that names another product, key, or maker is caught', () => {
	const body = [{ compare: { products: ['grip', 'loom'], keys: ['price', 'zoom'], start: ['grip'] } }, { cost: ['grip', 'loom'] }, { gallery: [{ media: 'agent-edit', alt: 'A' }] }];
	const from = { id: 'use/x#y', file: '', at: 'y', family: 'use', slug: 'y', value: { ...page, sections: [{ id: 'a', title: 'A', body }] } } as const;
	const changed = (was: string, now: string): string[] => against(from, JSON.parse(JSON.stringify(from.value).replace(was, now)));
	says(changed('"title":"A"', '"title":"Ą"'));
	says(changed('"products":["grip","loom"]', '"products":["grip","cap"]'), /^sections\[0\]\.body\[0\]\.compare\.products\S*: is not as in English/u);
	says(changed('"price","zoom"', '"zoom","price"'), /compare\.keys/u, /compare\.keys/u);
	says(changed('"start":["grip"]', '"start":["loom"]'), /compare\.start/u);
	says(changed('"cost":["grip","loom"]', '"cost":["grip","cap"]'), /cost/u);
	says(changed('agent-edit', 'agent-cut'), /gallery\[0\]\.media/u);
	const loom = entriesOf('en').get('facts/loom');
	assert.ok(loom);
	says(against(loom, { ...(loom.value as object), name: 'Krosno' }), /^name: is not as in English/u);
});

// The fields that hold words. Every string of every English entry gets a letter more: what the check lets through is one
// of these, so a new field fails here until it is in this list or the schema says that a translation copies it.
const WORDS = [
	'title', 'metaTitle', 'description', 'lede', 'close', 'media.alt', 'media.caption', 'faq[].question', 'faq[].answer', 'sections[].title',
	...['', '.list[]', '.list[].text', '.steps[]', '.facts[].label', '.facts[].value', '.table.head[]', '.table.rows[][]', '.alt', '.caption', '.gallery[].alt', '.gallery[].caption', '.note', '.text', '.prompt'].map((field) => `sections[].body[]${field}`),
	'facts.*.value', 'facts.*.note', 'plans[].how', 'plans[].fine',
	'notes[]', 'clip', 'compare.before', 'compare.after',
];
test('a translator can change words, and the check stands before every other field', () => {
	const strings = (value: unknown, at = ''): string[] =>
		typeof value === 'string' ? [at]
		: typeof value === 'object' && value !== null ? Object.entries(value).flatMap(([key, entry]) => strings(entry, Array.isArray(value) ? `${at}[${key}]` : at ? `${at}.${key}` : key))
		: [];
	const more = (value: unknown): unknown =>
		typeof value === 'string' ? `${value}x`
		: Array.isArray(value) ? value.map(more)
		: typeof value === 'object' && value !== null ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, more(entry)]))
		: value;
	const words = new Set<string>();
	for (const entry of entriesOf('en').values()) {
		if (/^(?:ui#|home\/|agents\/index#)/u.test(entry.id)) continue;
		const caught = new Set(against(entry, more(entry.value)).map((problem) => problem.split(': ')[0]));
		for (const at of strings(entry.value)) if (!caught.has(at)) words.add(at.replace(/\[\d+\]/gu, '[]').replace(/^facts\.\w+/u, 'facts.*'));
	}
	assert.deepEqual([...words].filter((field) => !WORDS.includes(field)), []);
});

test('a product’s plans hold for every way to pay, and a cost block names one that has none', () => {
	const priced = (value: string, ...plans: object[]) => validateProduct({ name: 'Example', facts: { price: { value, source: 'https://example.com', checked: '2026-01-02' } }, plans }, true);
	const [free, once, yearly] = [{ how: 'Free', first: 0, next: 0 }, { how: '$15 once', first: 14.99, next: 0 }, { how: '$8 a month', first: 96, next: 96 }];
	for (const [plan, after] of [[free, 0], [once, 14.99], [yearly, 480]] as const) {
		says(priced('$8 a month', plan));
		assert.equal(over(plan, 5), after, plan.how);
	}
	says(priced('$8 a month', free, once, yearly));
	says(priced('Free on Windows', free));
	says(priced('$8 a month', once, once), /^plans\[1\]\.how: .* is a plan above/u);
	says(priced('$8 a month', { how: 'x', first: -1 }), /^plans\[0\]\.first: needs an amount/u, /^plans\[0\]\.next: is missing/u);
	says(priced('$8 a month'), /^plans: needs a list of 1/u);
	says(priced('€8 a month', yearly), /^plans\[0\]\.fine: is missing/u);
	says(priced('€8 a month', { ...yearly, fine: 'At the rate of that day.' }));
	says(validateProduct({ name: 'Example', facts: {}, plans: [free] }, true), /^plans: .* facts\.price is missing/u);

	const costing = (...cost: string[]): Page => ({ ...page, sections: [{ id: 'cost', title: 'Cost', body: [{ cost }] }] });
	const drawn = (...ids: string[]) => suits({ family: 'blog', group: 'index', slug: 'index', page: costing(...ids) });
	says(drawn('grip', 'loom'));
	says(drawn('grip', 'nobody'), /^draws what nobody costs, and en\/facts\/nobody\.json has no "plans"/u);
	says(validate(costing('grip', 'grip'), 'use', true), /cost: names grip twice/u);
});

test('a table names products of the store, and keys that one of them states', () => {
	says(uncompared({ products: ['grip', 'loom'], keys: ['price'] }));
	says(uncompared({ products: ['grip', 'nobody'], keys: ['price'] }), /nobody/u);
	says(uncompared({ products: ['kap'], keys: ['governing_law'] }), /governing_law/u);
	for (const key of FACT_KEYS) assert.ok(stringsOf('en')?.[`fact.${key}`], `ui.json has no fact.${key}`);
	// A label or a heading goes to the page that shows it, never to every page.
	assert.deepEqual(Object.keys(chrome('en').strings).filter((key) => /^(?:fact|group)\./u.test(key)), []);
});

// `check` runs the rules over every page of these kinds; this shows that a page that breaks one is caught.
test('a page about other products is caught when it is one-sided, unsourced, or out of step with the store', () => {
	const caught = (ref: string, change: (page: Page) => object): string[] => {
		const entry = pagesOf('en').get(ref);
		assert.ok(entry, ref);
		return suits({ ...entry, page: { ...entry.page, ...change(entry.page) } });
	};
	const without = (id: string) => ({ sections }: Page) => ({ sections: sections?.filter((section) => section.id !== id) });
	const bare = (id: string) => ({ sections }: Page) => ({
		sections: sections?.map((section) => (section.id === id ? { ...section, body: [{ list: ['Pick it.', 'Pick it.', 'Pick it.'] }] } : section)),
	});
	says(caught('vs/loom', without('pick-them')), /"pick-them" needs a list of 2/u);
	says(caught('vs/loom', bare('pick-grip')), /line 1 needs its source/u, /line 2/u, /line 3/u);
	says(caught('vs/loom', () => ({ title: 'Two recorders', metaTitle: undefined })), /says "Grip vs Loom"/u);
	says(caught('vs/loom', () => ({ faq: [] })), /^faq: has 0 questions, not 3 to 6/u);
	says(caught('guides/open-source-screen-recorders-mac', () => ({ roundup: 'free' })).slice(0, 1), /the free group of the benchmark is/u);
	says(caught('guides/open-source-screen-recorders-mac', without('out')), ...benchmarked().slice(6).map(() => /^sections: out: line \d+ says why/u));
	says(caught('guides/screen-studio-lifetime-license', () => ({ close: 'They took away the license.' })), /says "took away"/u);
	says(caught('guides/screen-studio-lifetime-license', () => ({ close: 'You get lifetime updates.' })), /promises updates for life/u);
	says(caught('benchmark', () => ({ lede: 'A table.', description: 'A table.' })), /does not say that \d+ products/u);
	says(caught('features/auto-zoom', () => ({ close: 'Zoom as Loom does.' })), /^names Loom, /u);
	// Grip comes first in the table of `others`, so a key it states nothing for is caught, whichever that is by now.
	const unstated = FACT_KEYS.find((key) => !product('grip').facts[key]);
	assert.ok(unstated, 'Grip states every key, so nothing shows that the rule works');
	says(caught('features/auto-zoom', () => ({ others: [unstated] })), new RegExp(`^others: Grip states no ${unstated}`, 'u'));
	says(caught('features/auto-zoom', () => ({ close: 'QuickTime does not zoom.' })));

	// A European alternative, made from the comparison with the same product.
	const versus = pagesOf('en').get('vs/loom')?.page as Page;
	const line = { text: 'Loom keeps it in the cloud.', source: 'https://www.loom.com/pricing', checked: '2026-01-02' };
	const table = versus.sections?.find(({ id }) => id === 'facts')?.body ?? [];
	const european = (own: Readonly<Record<string, readonly Block[]>>, title = 'A European alternative to Loom') => {
		const parts: Readonly<Record<string, readonly Block[]>> = { where: table, data: [{ list: [line] }], job: ['Both record a call.'], ...own };
		const sections = Object.entries(parts).map(([id, body]) => ({ id, title: id, body }));
		const picks = versus.sections?.filter(({ id }) => id.startsWith('pick-')) ?? [];
		return suits({ family: 'european', group: 'video', slug: 'loom', page: { ...versus, title, sections: [...sections, ...picks] } });
	};
	says(european({}));
	says(european({}, 'Another recorder'), /says "European alternative to Loom"/u);
	says(european({ data: [line.text] }), /^sections: data: says something about Loom with no source/u);
	says(european({ job: [{ list: [line.text] }] }), /^sections: job: says something about Loom with no source/u);
	says(european({ where: [{ list: [line] }] }), /the first "compare" sets grip beside loom/u);
});

test('a feature page sets Grip first, then every product that states one of its keys, each once and by name', () => {
	const page = pagesOf('en').get('features/auto-zoom')?.page;
	assert.ok(page?.others?.length);
	const { products = {}, labels } = build('en', 'features/auto-zoom').compared ?? {};
	const [first, ...rest] = Object.keys(products);
	assert.equal(first, 'grip');
	const stating = [...productsOf('en')].filter(([id, { facts }]) => id !== 'grip' && page.others?.some((key) => facts[key]));
	assert.deepEqual(rest, stating.sort(([, a], [, b]) => a.name.localeCompare(b.name, 'en')).map(([id]) => id));
	for (const key of page.others) assert.ok(labels?.[key], key);
	assert.equal(build('en', 'features/arrow').compared, undefined);
});

test('the benchmark reads at a glance, and a pick of its products goes through the address and back', () => {
	const table = compares(pagesOf('en').get('benchmark')?.page as Page)[0];
	assert.ok(table?.start);
	assert.equal(keep(table.start, '?ref=x&compare=cap', table), '?ref=x');
	assert.equal(keep(['grip', 'loom'], '?ref=x', table), '?ref=x&compare=grip+loom');
	assert.deepEqual(picked('?ref=x&compare=grip+loom+nope', table), ['grip', 'loom']);
	assert.deepEqual(picked('?compare=nope', table), table.start);
	const facts = table.products.map((id) => ({ id, facts: product(id).facts }));
	for (const key of table.keys)
		for (const { id, facts: { [key]: fact } } of facts)
			for (const words of key === 'platforms' ? (fact?.value.split(', ') ?? []) : [fact?.value ?? ''])
				assert.match(words, /^\S+(?: \S+){0,2}$/u, `${id}'s ${key} is not one to three words: “${words}”. More words go in its note`);
	// A green or red answer that no product gives is a typo, and the dot it was meant for stays gray.
	for (const [key, { good = [], bad = [] }] of Object.entries(MARKS))
		for (const value of [...good, ...bad])
			assert.ok(facts.some(({ facts }) => facts[key as FactKey]?.value === value), `no product answers ${value} for ${key}`);
});

test('no language has a long dash, and Polish addresses the reader with a capital letter', () => {
	says(worded('de', { lede: 'Drück `A` \u2013 fertig.', sections: [{ title: 'Gut\u2014so' }] }), /^lede: /u, /^sections\[0\]\.title: /u);
	says(worded('pl', { a: 'Napisz do Ciebie i Twój zespół', b: 'jak ci pasuje, on was zna, a wy nie, wtyka, stwój' }));
	says(worded('pl', { a: 'to dla ciebie i twoich, waszymi' }), /“ciebie”/u, /“twoich”/u, /“waszymi”/u);
	says(worded('cs', { a: 'ty a wam' }));
});

test('every page of a hub is under one heading', () => {
	for (const lang of LANGS)
		for (const [ref, { family, slug }] of pagesOf(lang)) {
			if (slug !== 'index' || family === 'home') continue;
			const list = build(lang, ref).lists.find((list) => list.family === family);
			const listed = list?.groups.flatMap(({ pages }) => pages) ?? [];
			assert.equal(listed.length, [...pagesOf(lang).values()].filter((page) => page.family === family && page.slug !== 'index').length, `${lang}: ${ref}`);
			assert.deepEqual(list?.groups.map(({ id }) => id) ?? [], groupsOf(family).filter((id) => list?.groups.some((group) => group.id === id)));
		}
});

test('a number stays with the word after it, so does a one-letter word in Polish, Czech, and Slovak, an elided one in Greek, and a name before a hyphen in Finnish, but in code', () => {
	assert.equal(tie('en', 'Under 1 GB, `sleep 5 min`'), 'Under 1\u00a0GB, `sleep 5 min`');
	assert.equal(tie('pl', 'z 20 000 słów'), 'z\u00a020\u00a0000\u00a0słów');
	assert.equal(tie('pl', 'A w domu i `grip w x` o (z nim)'), 'A\u00a0w\u00a0domu i\u00a0`grip w x` o\u00a0(z\u00a0nim)');
	assert.equal(tie('sk', 'Klikni a ukáž to v okne'), 'Klikni a\u00a0ukáž to v\u00a0okne');
	assert.equal(tie('en', 'I saw a dog'), 'I saw a dog');
	assert.equal(tie('el', 'Το μοντάζ άσ’ το στο Grip, απ’ όσα'), 'Το μοντάζ άσ’\u00a0το στο Grip, απ’\u00a0όσα');
	assert.equal(tie('en', 'The makers’ page'), 'The makers’ page');
	assert.equal(tie('fi', 'App Store -sivu - ja `grip -x` 20 MB'), 'App Store\u00a0-sivu - ja `grip -x` 20\u00a0MB');
	assert.equal(tie('ko', '‘공유’를 (예)**로** 50%로 [‘줄’](use/x)을 `a.b`에서'), '‘공유’\u2060를 (예)**\u2060로** 50%\u2060로 [‘줄’](use/x)\u2060을 `a.b`에서');
	assert.equal(loose(tie('ko', '‘공유’를')), '‘공유’를');
});

test('a Chinese heading breaks between phrases, and never inside a word, also one the dictionary does not know', () => {
	const breaks = (lang: Locale, text: string): string => phrased(lang, text).replaceAll('\u200b', '|');
	assert.equal(breaks('zh-Hant', '一張時間對照表，字幕不再跑掉'), '一張|時間|對照表，字幕|不再|跑掉');
	assert.equal(breaks('zh-Hant', '「166 張桌布」，給截圖和影片當背景'), '「166 張桌布」，給截圖|和影片當背景');
	assert.equal(breaks('zh-Hans', '在看不见的窗口里用 Grip 录屏'), '在看不见的|窗口里|用 Grip 录屏');
	assert.equal(breaks('zh-Hans', '录屏里的鼠标，能剪掉吗'), '录屏里的|鼠标，能剪掉吗');
	assert.equal(breaks('zh-Hant', '5 個工作天內回覆'), '5 個工作天內|回覆');
	assert.equal(loose(phrased('zh-Hans', '在看不见的窗口里')), '在看不见的窗口里');
	assert.equal(phrased('ja', '見えないウィンドウで録画'), '見えないウィンドウで録画');
	const { page } = build('zh-Hant', 'agents/cursor');
	const own = pagesOf('zh-Hant').get('agents/cursor')?.page;
	assert.deepEqual([page.title, page.close], [own?.title, own?.close].map((text) => phrased('zh-Hant', text ?? '')));
	const table = build('zh-Hans', 'european/descript').compared;
	assert.ok(table?.labels.what?.includes('\u200b') && table.products.grip?.facts.what?.value.includes('\u200b'), 'a table has a label and a fact that say where they break');
});

test('texts the site puts side by side have a space between them, but in Japanese and Chinese, whose marks are full-width', () => {
	assert.equal(joined('en', ['One.', 'Two.']), 'One. Two.');
	assert.equal(joined('ko', ['하나,', '둘']), '하나, 둘');
	for (const lang of ['ja', 'zh-Hans', 'zh-Hant'] as const) {
		assert.equal(joined(lang, ['一。', '二。', '三']), '一。二。三');
		assert.equal(joined(lang, ['Grip', '一'], ': '), 'Grip：一');
		assert.equal(joined(lang, ['一', '二'], ', '), '一、二');
	}
	assert.equal(joined('ja', ['何？', '']), '何？\u3000');
	assert.equal(joined('zh-Hans', ['何？', '']), '何？');
	assert.equal(joined('en', ['What?', '']), 'What? ');
	assert.equal(joined('fr', ['Grip', 'Blog'], ': '), 'Grip\u00a0: Blog');
});

test('a cell holds a short word at its hyphen and a number to its unit, and lets go of what is too long for it', () => {
	assert.equal(fitted('E-Mail, Wi-Fi, AGPL\u20113.0'), 'E\u2011Mail, Wi\u2011Fi, AGPL\u20113.0');
	assert.equal(fitted('Cloudflare-Rechenzentrum in der EU'), 'Cloudflare-Rechenzentrum in der EU');
	assert.equal(fitted('Bis zu 10\u00a0MB'), 'Bis zu 10\u00a0MB');
	assert.equal(fitted('$18\u00a0miesięcznie'), '$18 miesięcznie');
	assert.equal(eased('z\u00a0`huggingface.co`, [10\u00a0MB](https://example.com/file-size)'), 'z `huggingface.co`, [10\u00a0MB](https://example.com/file-size)');
	assert.equal(eased('`DO_NOT_TRACK`으로도 `.grip`을'), '`DO_NOT_TRACK`\u200b으로도 `.grip`을');
	assert.equal(fitted('無料プランは10\u00a0MBまで、Wi-Fiが必要です'), '無料プランは10\u00a0MBまで、Wi\u2011Fiが必要です');
});

test('a word with a digit never breaks at its hyphen, nor a Hungarian one before its ending, nor a Romanian one, and a name, a day, an address, and code stay as they are', () => {
	assert.equal(tie('pl', 'Na AGPL-3.0, w 2-godzinnym nagraniu'), 'Na AGPL\u20113.0, w\u00a02\u2011godzinnym nagraniu');
	assert.equal(tie('de', 'Bildschirm-Aufnahme als **MP4-Datei** - 3-2-1'), 'Bildschirm-Aufnahme als **MP4\u2011Datei** - 3\u20112\u20111');
	assert.equal(tie('en', 'AGPL-3.0'), 'AGPL\u20113.0');
	assert.equal(tie('hu', 'iOS-re, e-mailben, `grip-re` MP4-fájl képernyőkép-mappa - és'), 'iOS\u2011re, e-mailben, `grip-re` MP4\u2011fájl képernyőkép-mappa - és');
	assert.equal(tie('ro', 'Dă-mi-l într-[un loc](/ro/use/x-y), `git-lfs`-ul - e-mailul'), 'Dă\u2011mi\u2011l într\u2011[un loc](/ro/use/x-y), `git-lfs`\u2011ul - e\u2011mailul');
	assert.equal(tie('en', '[AGPL-3.0](https://example.com/agpl-3.0) and `sleep-1 x`'), '[AGPL\u20113.0](https://example.com/agpl-3.0) and `sleep-1 x`');
	for (const name of ['2026-01-02', 'discord-20-mb', '/grip/use/mac-14', 'https://example.com/en-us/102618']) assert.equal(tie('en', name), name);
	for (const text of ['Na AGPL-3.0, w 2-godzinnym nagraniu', '3-2-1']) assert.equal(loose(tie('pl', text)), text);
	const alts = (value: unknown): string[] => [...JSON.stringify(value).matchAll(/"alt":"((?:[^"\\]|\\.)*)"/gu)].map(([, alt = '']) => alt);
	assert.deepEqual(alts(build('en', 'home').page), alts(pagesOf('en').get('home')?.page));
	for (const lang of localesOf('home')) assert.deepEqual(build(lang, 'home').locales, localesOf('home'), lang);
});

test('a table links Grip to the home page of its own language', () => {
	for (const lang of LANGS)
		for (const [ref, { family, slug }] of pagesOf(lang)) {
			if (family === 'home' || (family === 'agents' && slug === 'index')) continue;
			const grip = build(lang, ref).compared?.products['grip'];
			if (grip) assert.equal(grip.url, localized(pagesOf(lang).has('home') ? lang : 'en', ''), `${lang}: ${ref}`);
		}
});

test('a browser’s language finds the site’s', () => {
	const pairs = { 'pl-PL': 'pl', pl: 'pl', 'en-GB': 'en', pt: 'pt-BR', 'pt-AO': 'pt-PT', 'zh-HK': 'zh-Hant', 'zh-CN': 'zh-Hans', zh: 'zh-Hans', 'nn-NO': 'nb', no: 'nb' };
	for (const [tag, code] of Object.entries(pairs)) assert.equal(fromTag(tag), code, tag);
	for (const tag of ['he', 'xx', '*', 'C.UTF-8']) assert.equal(fromTag(tag), undefined, tag);
});
