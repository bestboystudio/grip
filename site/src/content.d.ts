declare module 'content:*' {
	// The group each slug of a family is in (`content.ts`).
	const groups: Readonly<Record<string, string>>;
	export default groups;
}

declare module 'content:hints' {
	// How each language says that a page is in it too, and names the button that closes the line.
	const hints: Readonly<Partial<Record<import('../../src/shared/locales.ts').Locale, Readonly<{ text: string; close: string }>>>>;
	export default hints;
}
