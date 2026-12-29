// What the bar and the footer link to, in the page's language. A link to a family shows once the family has its hub,
// and goes to the English one while the reader's language has none.
import { asset } from '$app/paths';
import { page } from '$app/state';
import { BESTBOY_URL, GITHUB_URL, GUIDE_MD, SITE_URL } from './links.ts';
import type { Family, Link as Named } from './schema.ts';
import { t, type Key } from './text.ts';

export type Link = Named & Readonly<{ line?: string; icon?: string; tag?: string; current?: boolean }>;
export type Column = Readonly<{ label?: string; plain?: boolean; links: readonly Link[] }>;
export type Menu = Readonly<{ id: string; title: string; columns: readonly Column[] }>;

export const isExternal = (link: Link): boolean => link.href.startsWith('http');

// The guide in the reader's language, at one of its sections, named by the English anchor.
export const docHref = (section?: string): string => {
	const { href, anchors } = page.data.ui.guide;
	return section ? `${href}#${anchors[section] ?? section}` : href;
};

export const home = (): string => page.data.ui.hubs.home?.href ?? '/';

const hub = (family: Family, title: Key): Link[] => {
	const found = page.data.ui.hubs[family];
	return found ? [{ title: t(title), ...found }] : [];
};

// The brand's switcher: one line each, read top to bottom as one story.
export const apps = (): Menu => ({
	id: 'apps',
	title: 'Grip',
	columns: [
		{
			links: [
				{
					title: 'Tony',
					tag: t('apps.tony.tag'),
					href: `${BESTBOY_URL}/tony`,
					icon: asset('icons/tony.webp'),
					line: t('apps.tony.line'),
				},
				{
					title: 'Grip',
					tag: t('apps.grip.tag'),
					href: home(),
					icon: asset('icons/grip.webp'),
					line: t('apps.grip.line'),
					current: true,
				},
			],
		},
	],
});

// The families in the bar. Those past what fits it stay out of sight, the last first, and the Resources menu and the
// phone's sheet have them all.
export const families = (): Link[] => [
	...hub('features', 'nav.features'),
	...hub('use', 'nav.use'),
	...hub('vs', 'bar.compare'),
	...hub('guides', 'nav.guides'),
	...hub('blog', 'nav.blog'),
];

const part = (id: string, title: Key, line: Key): Link => ({ title: t(title), href: `${home()}#${id}`, line: t(line) });

export const menus = (): Menu[] => [
	{
		id: 'product',
		title: t('bar.product'),
		columns: [
			{
				label: t('menu.record'),
				links: [
					part('capture', 'menu.capture', 'menu.capture.line'),
					part('present', 'menu.present', 'menu.present.line'),
					part('zoom', 'menu.zoom', 'menu.zoom.line'),
					part('captions', 'menu.captions', 'menu.captions.line'),
				],
			},
			{
				label: t('menu.share'),
				links: [
					part('editor', 'menu.editor', 'menu.editor.line'),
					part('look', 'menu.look', 'menu.look.line'),
					part('export', 'menu.export', 'menu.export.line'),
					part('agents', 'menu.agents', 'menu.agents.line'),
				],
			},
		],
	},
	{
		id: 'resources',
		title: t('bar.resources'),
		columns: [
			{
				label: t('menu.docs'),
				links: [
					{ title: t('menu.guide'), href: docHref(), line: t('menu.guide.line') },
					{ title: t('menu.shortcuts'), href: docHref('shortcuts'), line: t('menu.shortcuts.line') },
					...hub('changelog', 'menu.changelog').map((link) => ({ ...link, line: t('menu.changelog.line') })),
				],
			},
			{
				label: t('menu.forAgents'),
				links: [
					...hub('agents', 'menu.gripForAgents').map((link) => ({ ...link, line: t('menu.gripForAgents.line') })),
					// `seo.ts` writes it into the build after the prerender, so it is linked by its full URL, which the
					// prerender's link check skips.
					{ title: 'llms.txt', href: `${SITE_URL}/llms.txt`, line: t('menu.llms.line') },
					{ title: t('menu.oneFile'), href: GUIDE_MD, line: t('menu.oneFile.line') },
				],
			},
			{
				label: t('menu.project'),
				plain: true,
				links: [
					...hub('benchmark', 'nav.benchmark'),
					...hub('guides', 'nav.guides'),
					...hub('blog', 'nav.blog'),
					{ title: t('menu.releases'), href: `${GITHUB_URL}/releases` },
					{ title: t('menu.issues'), href: `${GITHUB_URL}/issues` },
				],
			},
		],
	},
];

export const footer = (): Column[] =>
	[
		{
			label: t('bar.product'),
			links: [
				...hub('features', 'nav.features'),
				...hub('use', 'nav.use'),
				...hub('agents', 'nav.agents'),
				...hub('wallpapers', 'nav.wallpapers'),
			],
		},
		{
			label: t('bar.compare'),
			links: [...hub('vs', 'nav.vs'), ...hub('european', 'nav.european'), ...hub('benchmark', 'nav.benchmark')],
		},
		{
			label: t('footer.learn'),
			links: [
				...hub('guides', 'nav.guides'),
				...hub('blog', 'nav.blog'),
				...hub('glossary', 'nav.glossary'),
				...hub('changelog', 'nav.changelog'),
			],
		},
	].filter(({ links }) => links.length);
