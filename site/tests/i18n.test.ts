// The translators' tool as the crews run it: many at the same moment, each a process of its own, here on a copy.
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { promisify } from 'node:util';

const root = mkdtempSync(join(tmpdir(), 'grip-i18n-'));
after(() => rmSync(root, { recursive: true, force: true }));
for (const path of ['package.json', 'src/shared/locales.ts', ...['package.json', 'i18n.ts', 'content.ts', 'rules.ts', 'src/lib', 'src/content/en'].map((path) => `site/${path}`)])
	cpSync(join(import.meta.dirname, '..', '..', path), join(root, path), { recursive: true, filter: (file) => statSync(file).isDirectory() || /\.(?:ts|json)$/u.test(file) });

const site = join(root, 'site');
const at = (path: string): string => join(site, 'src', 'content', path);
const run = async (...args: string[]): Promise<string> => (await promisify(execFile)(process.execPath, [join(site, 'i18n.ts'), ...args])).stdout;
const stamps = (): string[] => Object.keys(JSON.parse(readFileSync(at('pl/_sources.json'), 'utf8')));

const english: Record<string, string> = JSON.parse(readFileSync(at('en/ui.json'), 'utf8'));
mkdirSync(at('pl'));
writeFileSync(at('pl/ui.json'), JSON.stringify(Object.fromEntries(Object.entries(english).map(([key, text]) => [key, `${text} ą`]))));
const lines = Object.keys(english).map((key) => `ui#${key}`);

test('crews that stamp a language at the same moment each keep their stamp, and none reads half a file', async () => {
	const mine = lines.slice(0, 15);
	const said = await Promise.all(mine.flatMap((id) => [run('stamp', 'pl', id), run('status', 'pl')]));
	assert.deepEqual(said.filter((_, i) => i % 2 === 0), mine.map(() => 'Stamped 1 entries of pl\n'));
	assert.deepEqual(stamps(), mine);
});

test('a stamp waits for the run before it, and a run that was killed holds up none', async () => {
	const folder = join(site, 'node_modules', '.cache', 'i18n');
	mkdirSync(folder, { recursive: true });
	const hold = `globalThis.lock = new (require('node:sqlite').DatabaseSync)(${JSON.stringify(join(folder, 'pl.lock'))}); lock.exec('BEGIN EXCLUSIVE'); console.log('held'); setInterval(() => {}, 1000)`;
	const other = spawn(process.execPath, ['-e', hold], { stdio: ['ignore', 'pipe', 'inherit'] });
	await once(other.stdout, 'data');
	writeFileSync(join(folder, 'pl.json'), '{ "half');
	let done = false;
	const waiting = Promise.all([['stamp', 'pl', lines[20] ?? ''], ['repeats', 'pl', '--fix']].map((args) => run(...args).finally(() => (done = true))));
	await new Promise((resolve) => setTimeout(resolve, 500));
	const early = done;
	other.kill('SIGKILL');
	await waiting;
	assert.equal(early, false, 'one of them did not wait');
	assert.ok(stamps().includes(lines[20] ?? ''));
});

test('a file that someone saves in another language stops no check', async () => {
	mkdirSync(at('fr'));
	writeFileSync(at('fr/ui.json'), '{ "half');
	assert.equal(await run('check', 'pl'), 'No problems in pl\n');
	await assert.rejects(run('check', 'fr'), /fr\/ui\.json/u);
});

test('repeats lists what several entries say in the same English words and a language says in several ways, and writes nothing', async () => {
	const [often, once, short] = ['A line that stands in several places', 'A line that is written in one way only', 'Too short to list'];
	const texts = { 'x.a': [often, 'So'], 'x.b': [often, 'Oder so'], 'x.c': [often, 'So'], 'x.d': [once, 'Gleich'], 'x.e': [once, 'Gleich'], 'x.f': [short, 'Kurz'], 'x.g': [short, 'Knapp'], 'x.h': [often, undefined] };
	const side = (i: 0 | 1) => Object.fromEntries(Object.entries(texts).map(([key, pair]) => [key, pair[i]]));
	mkdirSync(at('de'));
	writeFileSync(at('en/ui.json'), JSON.stringify({ ...english, ...side(0) }));
	writeFileSync(at('de/ui.json'), JSON.stringify(side(1)));
	assert.equal(await run('repeats', 'de'), `4 places, 2 translations: ${often}\n  So\n    ui#x.a, ui#x.c\n  Oder so\n    ui#x.b\n1 English texts have more than one translation in de\n`);
	assert.deepEqual(readdirSync(at('de')), ['ui.json']);
	await assert.rejects(run('repeats'), /Usage: .* repeats <code>/u);
});

test('repeats --fix gives each text the translation most places use, the first one on a tie, where it passes check in all of them', async () => {
	const [most, tie, long, old] = ['It comes with every Mac for free', 'Press the shortcut and speak', 'Nothing leaves your own computer', 'What to know before you start'];
	const fact = { source: 'https://example.com/price', checked: '2026-01-02' };
	const page = { title: 'An example page', description: 'What it says.', lede: most, updated: '2026-01-02', sections: [{ id: 'a', title: 'First', body: [{ list: ['One, two', tie] }] }] };
	for (const lang of ['en', 'cs']) for (const family of ['facts', 'use']) mkdirSync(at(`${lang}/${family}`), { recursive: true });
	writeFileSync(at('en/ui.json'), JSON.stringify({ ...english, 'y.1': most, 'y.2': tie, 'y.3': long, 'y.4': long, 'y.5': old, 'y.6': old }));
	writeFileSync(at('en/facts/example.json'), JSON.stringify({ name: 'Example', facts: { price: { value: most, note: long, ...fact } } }));
	writeFileSync(at('en/use/example.json'), JSON.stringify({ 'example-page': page }));
	// Files as people write them: no two are laid out the same way.
	const files = {
		'ui.json': `{ "y.1": "S Macem", "y.2": "První",\n\n  "y.3": "${'x'.repeat(81)}", "y.4": "${'x'.repeat(81)}",\n  "y.5": "Staré",\n  "y.6": "Nové"}`,
		'facts/example.json': `{\n\t"name": "Example",\n\t"facts": { "price": { "value": "Zdarma, \\"hned\\" {[Macem,", "note": "Krátce", "source" : "${fact.source}", "checked": "${fact.checked}" } }\n}\n`,
		'use/example.json': `{\n    "example-page": {\n        "title": "Druhý", "description": "Co říká.",\n        "lede": "Zdarma, \\"hned\\" {[Macem,",\n        "updated": "2026-01-02",\n        "sections": [ { "id": "a", "title": "Za prvé", "body": [ { "list": [ "Jedna, dvě",\n            "Druhý" ] } ] } ]\n    }\n}\n`,
	};
	const read = () => Object.fromEntries(Object.keys(files).map((file) => [file, readFileSync(at(`cs/${file}`), 'utf8')]));
	for (const [file, text] of Object.entries(files)) writeFileSync(at(`cs/${file}`), text);
	await run('stamp', 'cs', ...['1', '2', '3', '4', '6'].map((n) => `ui#y.${n}`), 'facts/example', 'use/example#example-page');
	const stamped = readFileSync(at('cs/_sources.json'), 'utf8');

	const left = [
		`not fixed, 3 places: ${long} => ${'x'.repeat(81)} (cs/facts/example.json: example: facts.price.note: is 81 characters, not 80 at most)`,
		`not fixed, 2 places: ${old} => Staré (only stale entries have it, such as ui#y.5: translate them again first)`,
	];
	assert.equal(await run('repeats', 'cs', '--fix'), [
		`3 places: ${most} => Zdarma, \\"hned\\" {[Macem,`, left[0], `2 places: ${tie} => První`, left[1], '2 English texts have one translation in cs now, and 2 are not fixed\n',
	].join('\n'));
	assert.deepEqual(read(), {
		...files,
		'ui.json': files['ui.json'].replace('"S Macem"', '"Zdarma, \\"hned\\" {[Macem,"'),
		// Its title says the same word in Czech and something else in English.
		'use/example.json': files['use/example.json'].replace('"Druhý" ]', '"První" ]'),
	});
	assert.equal(readFileSync(at('cs/_sources.json'), 'utf8'), stamped);
	assert.equal(await run('repeats', 'cs', '--fix'), `${left.join('\n')}\n0 English texts have one translation in cs now, and 2 are not fixed\n`);
	await assert.rejects(run('repeats', 'cs', '--fxi'), /Usage: /u);
});

test('repeats sees a short heading that four entries or more share, and no other short text', async () => {
	const page = (title: string, cell: string) => ({ title: 'x', description: 'x', lede: 'x', updated: '2026-01-02', sections: [{ id: 'a', title, body: [{ list: [cell] }] }] });
	const pages = (own: readonly (readonly [string, string])[]) => JSON.stringify(Object.fromEntries(own.map(([title, cell], i) => [`page-${i}`, page(title, cell)])));
	const [four, three] = ['Four of these', 'Three of these'];
	mkdirSync(at('it/use'), { recursive: true });
	writeFileSync(at('en/use/heads.json'), pages([...Array(4).fill([four, four]), ...Array(3).fill([three, three])]));
	const own = (second: string) => pages([['Uno', 'a'], [second, 'b'], ['Uno', 'c'], ['Uno', 'd'], ['Tre', 'e'], ['Altri', 'f'], ['Tre', 'g']]);
	writeFileSync(at('it/use/heads.json'), own('Due'));
	const ids = [0, 1, 2, 3, 4, 5, 6].map((i) => `use/heads#page-${i}`);
	await run('stamp', 'it', ...ids);
	assert.equal(await run('repeats', 'it'), `4 places, 2 translations: ${four}\n  Uno\n    ${[ids[0], ids[2], ids[3]].join(', ')}\n  Due\n    ${ids[1]}\n1 English texts have more than one translation in it\n`);
	assert.equal(await run('repeats', 'it', '--fix'), `4 places: ${four} => Uno\n1 English texts have one translation in it now, and 0 are not fixed\n`);
	assert.equal(readFileSync(at('it/use/heads.json'), 'utf8'), own('Uno'));
});
