// The hero's headline is under test. The worker gives each visitor one of these lines, the same one on every visit,
// and writes it into the page before the browser gets it (`worker/index.ts`). Every event the page reports names the
// line (`track.ts`), so Logdash shows the downloads each one earns per hero it showed. `current` is the line the
// page is built with, the one the Open Graph image shows, and the control.
// To end the test, write the winner into `current` and delete the others.
export const HEADLINES = {
	current: ['Professional recordings', 'and screenshots within seconds.'],
	alternative: ['The overpowered alternative', 'to your Mac’s recording shortcut.'],
	adjectives: ['Fast, beautiful, overpowered.', 'Your Mac’s new recording shortcut.'],
	// Its hyphens are non-breaking ones, so a narrow screen never breaks the name of the keys.
	replace: ['Replace Shift\u2011Command\u20115', 'with something overpowered.'],
} as const;

export type Headline = keyof typeof HEADLINES;

export const NAMES = Object.keys(HEADLINES) as Headline[];

// The line this visitor reads: the one the worker wrote into the page, which a visit keeps as it moves between
// pages. Where no worker ran (the build, the dev server) it is the page's own, and no event names one.
export function shown(): Headline {
	const name = typeof document === 'undefined' ? undefined : document.documentElement.dataset.headline;
	return NAMES.find((known) => known === name) ?? 'current';
}
