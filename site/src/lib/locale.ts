// A page's language is the first segment of its path: /grip/pl/use/x is Polish, and a path with no language is English.
// Every other part of a path is the same in every language.
import { DEFAULT_LOCALE, LOCALES, type Locale } from '../../../src/shared/locales.ts';

export const BASE = '/grip';

// The paths write a code in lower case, as in /grip/pt-br. English has no segment.
const SEGMENTS = new Map(
	LOCALES.filter(({ code }) => code !== DEFAULT_LOCALE).map(({ code }) => [code.toLowerCase(), code]),
);

export const fromSegment = (segment: string): Locale | undefined => SEGMENTS.get(segment);

// The language of a served path, and the path within that language: `/use/x`, or nothing for the home page.
export function split(pathname: string): { lang: Locale; path: string } {
	const rest = pathname.slice(BASE.length).replace(/\/$/u, '');
	const [, segment = ''] = rest.split('/');
	const lang = fromSegment(segment);
	return lang ? { lang, path: rest.slice(segment.length + 1) } : { lang: DEFAULT_LOCALE, path: rest };
}

// The language the site has for one a browser asks for: `pl-PL` is Polish, `zh-HK` Traditional Chinese, `nn` Norwegian.
export function fromTag(tag: string): Locale | undefined {
	try {
		const { language, script, region } = new Intl.Locale(tag).maximize();
		const code =
			language === 'zh' ? `zh-${script}`
			: language === 'pt' ? (region === 'BR' ? 'pt-BR' : 'pt-PT')
			: language === 'no' || language === 'nn' ? 'nb'
			: language;
		return LOCALES.find((locale) => locale.code === code)?.code;
	} catch {
		return; // not a language tag
	}
}

// The language a reader picked, in the site's one cookie, which the worker reads before it answers `/grip`. The browser
// writes it at once, so the page they go to knows. Safari drops what a script wrote after a week without a visit, so the
// worker then sends the same cookie back, which stays for a year.
export const PICK = `${BASE}/_language`;
const COOKIE = 'grip_language=';
export const cookie = (lang: Locale): string => `${COOKIE}${lang}; Path=${BASE}; Max-Age=31536000; SameSite=Lax; Secure`;

export function picked(cookies: string): Locale | undefined {
	const code = cookies.split('; ').find((pair) => pair.startsWith(COOKIE))?.slice(COOKIE.length);
	return LOCALES.find((locale) => locale.code === code)?.code;
}

export function pick(lang: Locale): void {
	document.cookie = cookie(lang);
	fetch(PICK, { method: 'POST', keepalive: true }).catch(() => {}); // the browser's own cookie holds for now
}

// A number never ends one line with its unit on the next, in Polish, Czech, and Slovak no line ends with a one-letter
// word, in Greek none ends with an elided one, as in άσ’ το, and in Finnish none starts with the noun that a hyphen adds to
// a name, as in App Store -sivu, so the build joins each pair with a no-break space. A word with a digit, such as AGPL-3.0,
// holds together at its hyphens too, and so does a Hungarian one before its ending, as in iOS-re, and every Romanian one, as
// in nu-l and într-[un loc](/x), whose spelling rules keep it on one line; other words may break there, which long compounds
// need. A Korean particle stays with its word after a closing mark, as in ‘공유’를, where a browser breaks even with
// `keep-all`. Code, a link's target, and a string that is all a slug, a day, or an address stay as they are.
export const tie = (lang: Locale, text: string): string => {
	if (/^(?:[a-z\d-]+|\S*\/\S*)$/u.test(text)) return text;
	const before =
		['pl', 'cs', 'sk'].includes(lang) ? /(\d|(?<![\p{L}\p{N}])[aiouwzksv]) /giu
		: lang === 'el' ? /([\d’]) /gu
		: lang === 'fi' ? /(\d) | (?=-\p{L})/gu
		: /(\d) /gu;
	const held =
		lang === 'hu' ? /\S*\d\S*|-(?=\p{Ll}{1,4}(?![\p{L}\d-]))/gu
		: lang === 'ro' ? /\S*\d\S*|-(?=[[*]*\p{L})/gu
		: /\S*\d\S*/gu;
	const tied = text
		.split(/(`[^`]*`|\]\([^)]*\))/u)
		.map((part, i) => (i % 2 ? part : part.replace(before, '$1\u00a0').replace(held, (word) => word.replaceAll('-', '\u2011'))))
		.join('');
	return lang === 'ko' ? tied.replace(/[\p{Pe}\p{Pf}.…%]\**(?=\p{scx=Hangul})/gu, '$&\u2060') : tied;
};

// No browser knows where a Chinese word ends, so a heading or a table's cell with a few of them to a line broke inside
// one. The build marks where its lines may break, and the styles keep the rest whole: between two words, before one that
// opens a phrase, such as 在 or 把, and after 的. A character alone is mostly a part of a word that the dictionary does not
// know, as in 录|屏, so it stays with its neighbors, and a particle, such as 吗 or 内, stays with the word before it.
const HAN = /^\p{Script=Han}+$/u;
const OPENS = /^[在把給给讓让叫用從从跟和與与被對对為为能會会要就還还也都再先才只]$/u;
const PARTICLE = /[的了著着過过們们嗎吗呢吧內内]$/u;
export const phrased = (lang: Locale, text: string): string => {
	if (!lang.startsWith('zh')) return text;
	const words = Array.from(new Intl.Segmenter(lang, { granularity: 'word' }).segment(text), ({ segment }) => segment);
	const ends = (word: string, next = ''): boolean =>
		HAN.test(word) && HAN.test(next) && !OPENS.test(word) &&
		(OPENS.test(next) || ((word.length > 1 || PARTICLE.test(word)) && next.replace(PARTICLE, '').length > (word.endsWith('的') ? 0 : 1)));
	return words.map((word, i) => (ends(word, words[i + 1]) ? `${word}\u200b` : word)).join('');
};

// What the narrow cell of a table holds together. A no-break space holds only what fits a phone's cell: "$18 miesięcznie"
// does not, and would break inside the word (`eased`). A short word stays whole at its hyphen, as Wi-Fi and AGPL-3.0 do,
// and a long compound breaks there (`fitted`, for text with no links, whose targets have hyphens too). A long name in code
// lets go of its Korean particle. Japanese and Chinese put no spaces between words, so none of theirs count here.
const UNSPACED = String.raw`\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}`;
const RUN = new RegExp(`(?:\\]\\([^)]*\\)|[^ ${UNSPACED}])+`, 'gu');
const WORD = new RegExp(`[^\\s${UNSPACED}]+`, 'gu');
const MARKUP = /\]\([^)]*\)|[[`*]/gu; // what no reader sees does not count
export const eased = (text: string): string =>
	text.replace(RUN, (run) =>
		run.replace(MARKUP, '').length < 13 ? run : run.replaceAll('\u00a0', ' ').replace(/`(?=\p{scx=Hangul})/gu, '`\u200b'),
	);
export const fitted = (text: string): string =>
	eased(text).replace(WORD, (word) => (word.length < 13 || /\d/u.test(word) ? word.replaceAll('-', '\u2011') : word));

// The text as it was before `tie` and `phrased`, for where no line wraps by the page's rules: the head, structured data,
// a clipboard, a terminal, a file for machines, the name an event reports.
export const loose = (text: string): string => text.replaceAll('\u00a0', ' ').replaceAll('\u2011', '-').replace(/[\u200b\u2060]/gu, '');

// One text of several that the site puts side by side: the lines of a headline, sentences, a name and its title. Japanese
// and Chinese write no space between them, and a full-width comma and colon with none after; a Japanese sentence that
// follows ！ or ？ takes a full-width space, and a French colon a no-break one before it. An empty last part leaves the text
// ready for the link after it.
const FULL_WIDTH = { ' ': '', ', ': '、', ': ': '：' };
export const joined = (lang: Locale, parts: readonly string[], by: keyof typeof FULL_WIDTH = ' '): string => {
	if (!['ja', 'zh-Hans', 'zh-Hant'].includes(lang)) return parts.join(lang === 'fr' && by === ': ' ? '\u00a0: ' : by);
	const after = (part: string): string => FULL_WIDTH[by] || (lang === 'ja' && /[！？]$/u.test(part) ? '\u3000' : '');
	return parts.map((part, i) => (i < parts.length - 1 ? part + after(part) : part)).join('');
};

// The other way: the served path of `/use/x` in a language.
export const localized = (lang: Locale, path: string): string =>
	`${BASE}${lang === DEFAULT_LOCALE ? '' : `/${lang.toLowerCase()}`}${path}`;
