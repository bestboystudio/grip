// How Grip talks, in the English content: no hype, no stock phrase, no dash, no exclamation mark. This list is the one
// source of truth. Rewrite a sentence it catches the way a friend would say it; a synonym is no better.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { entriesOf, texts } from '../i18n.ts';

const PHRASES = [
	'seamless', 'seamlessly', 'effortless', 'effortlessly', 'unlock', 'unleash', 'elevate', 'empower', 'supercharge',
	'game-changer', 'game-changing', 'revolutionize', 'revolutionary', 'cutting-edge', 'state-of-the-art', 'next-level',
	'world-class', 'best-in-class', 'robust', 'leverage', 'streamline', 'delve', 'harness', 'powerful', 'intuitive',
	'user-friendly', 'blazing', 'lightning-fast', 'stunning', 'magical', 'magically', 'simply', 'comprehensive',
	'landscape', 'realm', 'testament', 'tapestry', 'embark', 'journey', 'crucial', 'pivotal', 'moreover', 'furthermore',
	'additionally', "in today's", 'fast-paced', "whether you're", 'say goodbye to', 'look no further',
	'at the end of the day', "it's worth noting", 'more than just', 'the ultimate', 'take your', 'to the next level',
	'in conclusion', 'deep dive', 'dive in',
];
const BANNED = new RegExp(`(?<![\\p{L}\\d])(?:${PHRASES.join('|')})(?![\\p{L}\\d])|[\\u2013\\u2014!]`, 'giu');

export const caught = (text: string): string[] => text.replaceAll('’', "'").match(BANNED) ?? [];

test('the English content reads as a friend talks', () => {
	const found = [...entriesOf('en').values()].flatMap(({ file, at, value }) =>
		[...texts(value)].flatMap(([field, text]) =>
			caught(text).map((phrase) => `${file}: ${[at, field].filter(Boolean).join(': ')}: “${phrase}”`),
		),
	);
	assert.equal(found.length, 0, `\n${found.join('\n')}`);
});

test('the guard reads whole words in either apostrophe', () => {
	assert.deepEqual(caught('Whether you’re new! A journeyman \u2014 Simply'), ["Whether you're", '!', '\u2014', 'Simply']);
	assert.deepEqual(caught('You take yours, and it is simple.'), []);
});
