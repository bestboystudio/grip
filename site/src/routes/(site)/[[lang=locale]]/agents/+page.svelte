<!-- Grip for coding agents: the review pain first (a pull request read from screenshots beside one with a video), then
     how an agent records its change, where the link goes, how the team's comments come back to the agent, setting it
     up in any agent, the page of each app, the questions, and the close. The one thing to copy is the prompt that sends
     an agent to `static/agents.md`. The words are in `src/content/<code>/agents/index.json`, a shape of its own. -->
<script lang="ts">
	import { asset } from '$app/paths';
	import Arrow from '#lib/Arrow.svelte';
	import { type Beat } from '#lib/BeatLabel.svelte';
	import Cells from '#lib/Cells.svelte';
	import Closing from '#lib/Closing.svelte';
	import Faq from '#lib/Faq.svelte';
	import FeatureRow from '#lib/FeatureRow.svelte';
	import Glow, { type Layer } from '#lib/Glow.svelte';
	import Head from '#lib/Head.svelte';
	import Inline from '#lib/Inline.svelte';
	import Listing from '#lib/Listing.svelte';
	import Media, { clip } from '#lib/Media.svelte';
	import SectionHeading from '#lib/SectionHeading.svelte';
	import { DOWNLOAD_URL, SITE_URL } from '#lib/links.ts';
	import { docHref } from '#lib/nav.ts';
	import { joined, loose } from '#lib/locale.ts';
	import { reveal } from '#lib/reveal.ts';
	import { metaTitle } from '#lib/schema.ts';
	import { fill, t } from '#lib/text.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const hub = $derived(data.page);

	const prompt = $derived(fill(loose(hub.prompt.text), { playbook: `${SITE_URL}/agents.md` }));
	const SERVER = '/Applications/Grip.app/Contents/Resources/grip-mcp';
	const entry = (more = ''): string => `{ "mcpServers": { "grip": { "command": "${SERVER}"${more} } } }`;
	const LINK = 'bestboy.dev/v/x7Kq2mP9aB3c';

	// What the content says of each app: the name its maker uses now, and a line when there is more to know.
	const apps: Readonly<Record<keyof typeof hub.setup.apps, Readonly<{ name: string; note?: string }>>> = $derived(hub.setup.apps);

	// `install` is a link that adds the server in one press, and `file` is where its entry goes by hand.
	type Agent = Readonly<{ key: keyof typeof apps; command: string; install?: string; file?: string }>;

	// Each agent's own way to add a local server, at user scope so Grip works in every project, as `static/agents.md` and
	// the app's own page have it. The last is any other.
	const AGENTS: readonly Agent[] = [
		{ key: 'claude', command: `claude mcp add --scope user grip -- ${SERVER}` },
		{ key: 'codex', command: `codex mcp add grip -- ${SERVER}` },
		{
			key: 'cursor',
			command: entry(),
			install: `cursor://anysphere.cursor-deeplink/mcp/install?name=grip&config=${encodeURIComponent(btoa(JSON.stringify({ command: SERVER })))}`,
			file: '~/.cursor/mcp.json',
		},
		{ key: 'opencode', command: `opencode mcp add grip --global -- ${SERVER}` },
		{ key: 'vscode', command: entry(', "type": "stdio", "args": [], "tools": ["*"]'), file: '~/.copilot/mcp-config.json' },
		{ key: 'gemini', command: `gemini mcp add --scope user grip ${SERVER}` },
		{ key: 'other', command: entry() },
	];

	let agent = $state(AGENTS[0]);
	const app = $derived(apps[agent.key]);
	let copied = $state('');
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function copy(text: string): Promise<void> {
		await navigator.clipboard.writeText(text);
		copied = text;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = ''), 1600);
	}

	const BEATS = ['problem', 'how', 'clicks', 'everywhere', 'review', 'setup', 'faq', 'start'] as const;

	const beat = (id: (typeof BEATS)[number], kicker?: string): Beat => ({
		n: BEATS.indexOf(id) + 1,
		total: BEATS.length,
		...(kicker ? { kicker } : {}),
	});

	$effect(reveal);

	// The light over the pull requests, the landing page's own.
	const HORIZON: readonly Layer[] = [{ box: [0, -0.46, 1, 0.9], peak: [0.42, 0.86], start: 0.18 }];

	const CALL = `record_demo({
  "url": "http://localhost:3000/deployments",
  "title": "Deploy from the list",
  "steps": [
    { "click": "text=Deploy", "say": "Deploy from the list" },
    { "wait": "text=Building" },
    { "wait": "text=Ready", "say": "It updates live" }
  ],
  "share": true
})`;

	const RESULT = `{
  "state": "done",
  "seconds": 4.3,
  "steps": [
    { "index": 1, "label": "Deploy from the list", "ok": true },
    { "index": 2, "label": "wait text=Building", "ok": true },
    { "index": 3, "label": "It updates live", "ok": true }
  ],
  "mp4": "~/Desktop/Deploy from the list.mp4",
  "gif": "~/Desktop/Deploy from the list.gif",
  "link": "https://${LINK}"
}`;

	let showing = $state<'call' | 'result'>('call');

	// The threads the agent reads: when in the video, and who by. The last one is a guest.
	const TIMES = ['0:01', '0:03', '0:04'];
	const PEOPLE = ['anaruiz', 'mayachen'];
	const people = $derived([...PEOPLE, loose(hub.review.guest)]);
	const nameWidth = $derived(Math.max(...people.map((name) => name.length)));
	const version = $derived(loose(hub.review.version).split('{link}'));
</script>

<Head title={metaTitle(hub)} description={hub.description} path="/agents" />

{#snippet copyIcon()}
	<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
		<rect x="5.25" y="5.25" width="8" height="8" rx="2" />
		<path d="M10.75 3.25v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5" />
	</svg>
{/snippet}

{#snippet paste()}
	<div class="paste">
		<p class="paste-label">{hub.prompt.label}</p>
		<div class="paste-body">
			<p class="prompt">{prompt}</p>
			<button class="button primary small copy" type="button" onclick={() => copy(prompt)}>
				{@render copyIcon()}
				<span aria-live="polite">{copied === prompt ? hub.prompt.copied : hub.prompt.copy}</span>
			</button>
		</div>
	</div>
{/snippet}

{#snippet strings(code: string)}
	{#each code.split(/("[^"]*")/u) as part, index (index)}{#if index % 2}<span class="s">{part}</span
			>{:else}{part}{/if}{/each}
{/snippet}

<section class="hero" aria-labelledby="hero-title" data-place="hero">
	<div class="wrap intro">
		<a class="eyebrow" href="#setup">
			<span>{hub.hero.eyebrow}</span>
			<Arrow class="ahead" />
		</a>
		<h1 id="hero-title">
			<span>{hub.hero.title[0]}</span>
			<span class="quiet">{hub.hero.title[1]}</span>
		</h1>
		<p class="lede">{hub.hero.lede}</p>
		<div class="start">
			{@render paste()}
			<p class="or">
				<span>{hub.hero.or}</span>
				{#each AGENTS.slice(0, -1) as item (item.key)}
					<a class="chip" href="#setup" onclick={() => (agent = item)}>{apps[item.key].name}</a>
				{/each}
			</p>
		</div>
		<p class="fine">
			{#each hub.hero.fine as line, i (line)}{i ? ' ' : ''}<span>{line}</span>{/each}
		</p>
	</div>
	<div class="plate beat" data-seam>
		<div class="gl" aria-hidden="true">
			<Glow layers={HORIZON} opacity={0.85} />
		</div>
		<div class="wrap">
			<div class="compare">
				<div class="side">
					<p class="side-label"><Inline text={hub.pr.today.label} /></p>
					<article class="pr" aria-label={hub.pr.today.alt}>
						<header class="pr-head">
							<p class="pr-title">{hub.pr.title} <span>#482</span></p>
							<p class="pr-meta">
								<span class="state">{hub.pr.today.state}</span>
								<span>{hub.pr.today.opened}</span>
								<span class="diff"><span class="add">+412</span> −38</span>
							</p>
						</header>
						<div class="pr-body">
							<p><Inline text={hub.pr.body} /></p>
							<div class="shots">
								{#each ['before', 'after'] as const as shot, i (shot)}
									<figure
										class="shot"
										style:--light="url({asset(`media/agents-${shot}-light.webp`)})"
										style:--dark="url({asset(`media/agents-${shot}-dark.webp`)})"
									>
										<figcaption>{t(`compare.${shot}`)}</figcaption>
										<span class="still" role="img" aria-label={hub.pr.today.stills[i]}></span>
									</figure>
								{/each}
							</div>
							<div class="review">
								<span class="avatar" aria-hidden="true">AR</span>
								<div>
									<p class="who"><Inline text={hub.pr.today.review} /></p>
									<p>{hub.pr.today.comment}</p>
								</div>
							</div>
						</div>
						<p class="pr-foot"><span class="dot"></span>{hub.pr.today.status}</p>
					</article>
				</div>
				<div class="side">
					<p class="side-label"><Inline text={hub.pr.grip.label} /></p>
					<article class="pr" aria-label={hub.pr.grip.alt}>
						<header class="pr-head">
							<p class="pr-title">{hub.pr.title} <span>#482</span></p>
							<p class="pr-meta">
								<span class="state">{hub.pr.grip.state}</span>
								<span>{hub.pr.grip.opened}</span>
								<span class="diff"><span class="add">+412</span> −38</span>
							</p>
						</header>
						<div class="pr-body">
							<p><Inline text={hub.pr.body} /></p>
							<Media
								clip={clip('hero')}
								width={2304}
								height={1440}
								r={36}
								flat
								alt={hub.pr.grip.clip}
							/>
							<p class="link"><span class="url">{LINK}</span> {hub.pr.grip.link}</p>
							<div class="review">
								<span class="avatar" aria-hidden="true">AR</span>
								<div>
									<p class="who"><Inline text={hub.pr.grip.review} /></p>
									<p>{hub.pr.grip.comment}</p>
								</div>
							</div>
						</div>
						<p class="pr-foot"><span class="dot done"></span>{hub.pr.grip.status}</p>
					</article>
				</div>
			</div>
			<p class="caption">{hub.pr.caption}</p>
		</div>
	</div>
</section>

<SectionHeading
	id="problem"
	beat={beat('problem', hub.problem.kicker)}
	split
	title={hub.problem.title}
	quiet={hub.problem.quiet}
	description={hub.problem.description}
>
	{#snippet after()}
		<Cells items={hub.problem.cells} />
	{/snippet}
</SectionHeading>

<SectionHeading
	id="how"
	beat={beat('how', hub.how.kicker)}
	split
	title={hub.how.title}
	quiet={hub.how.quiet}
	description={hub.how.description}
>
	{#snippet after()}
		<Cells items={hub.how.cells} ordered />
	{/snippet}
</SectionHeading>

<FeatureRow
	id="clicks"
	beat={beat('clicks', hub.clicks.kicker)}
	title={hub.clicks.title}
	body={hub.clicks.body}
	href={docHref('agents')}
	linkLabel={hub.clicks.more}
	checks={hub.clicks.checks}
>
	<div class="code">
		<div class="code-head">
			<button
				class="tab"
				type="button"
				aria-pressed={showing === 'call'}
				onclick={() => (showing = 'call')}>{hub.clicks.call}</button
			>
			<button
				class="tab"
				type="button"
				aria-pressed={showing === 'result'}
				onclick={() => (showing = 'result')}>{hub.clicks.result}</button
			>
		</div>
		<div class="panes">
			<pre class:off={showing !== 'call'}>{@render strings(CALL)}</pre>
			<pre class:off={showing !== 'result'}>{@render strings(RESULT)}</pre>
		</div>
	</div>
</FeatureRow>

<SectionHeading
	id="everywhere"
	beat={beat('everywhere', hub.everywhere.kicker)}
	split
	title={hub.everywhere.title}
	quiet={hub.everywhere.quiet}
	description={hub.everywhere.description}
>
	{#snippet after()}
		<Cells items={hub.everywhere.cells} />
	{/snippet}
</SectionHeading>

<FeatureRow
	id="review"
	beat={beat('review', hub.review.kicker)}
	mirrored
	title={hub.review.title}
	body={hub.review.body}
	href={docHref('agents')}
	linkLabel={hub.review.more}
	checks={hub.review.checks}
>
	<div class="code term">
		<p class="code-head path">~/acme/storefront</p>
		<pre><span class="you">› {fill(loose(hub.review.ask), { link: LINK })}</span>

<b>●</b> get_feedback
  <i>└</i> {loose(hub.review.open)}{#each hub.review.comments as comment, i (i)}
    <i>{TIMES[i]}</i>  <span style="display: inline-block; min-width: {nameWidth}ch">{people[i]}</span>  {loose(comment)}{/each}
<b>●</b> {fill(loose(hub.review.fixed), { file: 'app/deployments/list.tsx' })}
<b>●</b> record_demo  <em>✓ ✓ ✓ ✓</em>  4.6 s
  <i>└</i> {version[0]}<span class="u">{LINK}</span>{version[1]}
<b>●</b> reply_feedback  {loose(hub.review.replied)}</pre>
	</div>
</FeatureRow>

<SectionHeading
	id="setup"
	beat={beat('setup', hub.setup.kicker)}
	split
	title={hub.setup.title}
	quiet={hub.setup.quiet}
	description={hub.setup.description}
>
	{#snippet after()}
		<div class="bench rise">
			<div class="setup">
				<div>
					<p class="col-label">{hub.setup.does}</p>
					<div class="code term">
						<p class="code-head path">~/acme/storefront</p>
						<pre><span class="you">› {prompt}</span>

<b>●</b> Fetch bestboy.dev/grip/agents.md
<b>●</b> {loose(hub.setup.missing)}
  <i>└ {loose(hub.setup.signed)}</i>
<b>●</b> claude mcp add --scope user grip -- /Applications/Grip.app/…/grip-mcp
  <i>└ {loose(hub.setup.next)}</i>
<b>●</b> grip record_demo &lt; demo.json
  <i>└</i> <em>✓</em> click Deploy  <em>✓</em> wait Building  <em>✓</em> wait Ready  <i>4.3 s</i>
  <i>└</i> <span class="u">{LINK}</span>
<b>●</b> {loose(hub.setup.added)}</pre>
					</div>
				</div>
				<div>
					<p class="col-label">{hub.setup.yourself}</p>
					<div class="code">
						<div class="code-head">
							<div class="tabs" role="group" aria-label={hub.setup.agents}>
								{#each AGENTS as item (item.key)}
									<button
										class="tab"
										type="button"
										aria-pressed={agent.key === item.key}
										onclick={() => (agent = item)}>{apps[item.key].name}</button
									>
								{/each}
							</div>
							<button
								class="button secondary small copy"
								type="button"
								aria-label={fill(hub.setup.copy, { agent: app.name })}
								onclick={() => copy(agent.command)}
							>
								{@render copyIcon()}
								<span aria-live="polite">{copied === agent.command ? hub.prompt.copied : hub.prompt.copy}</span>
							</button>
						</div>
						{#if agent.file}
							<p class="pane-actions">
								{#if agent.install}
									<a class="button primary small" href={agent.install}>{fill(hub.setup.add, { agent: app.name })}</a>
								{/if}
								<span>{fill(agent.install ? hub.setup.file : hub.setup.paste, { file: agent.file })}</span>
							</p>
						{/if}
						<pre class="command">{#each agent.command.split('/') as part, index (index)}{#if index}<wbr />/{/if}{part}{/each}</pre>
						{#if app.note}<p class="pane-note">{app.note}</p>{/if}
						<p class="pane-note">
							{joined(data.ui.lang, [hub.setup.needs, ''])}<a href={DOWNLOAD_URL}>{t('cta.download')}</a>
						</p>
					</div>
				</div>
			</div>
		</div>
	{/snippet}
</SectionHeading>

<Listing lists={data.lists} />

<Faq beat={beat('faq')} title={hub.faq.title} faqs={hub.faq.questions} another={hub.faq.another} ask={hub.faq.ask} />

<Closing beat={beat('start')} title={hub.start.title} sub={hub.start.sub}>
	<div class="close-paste rise">
		{@render paste()}
	</div>
</Closing>

<style>
	/* The opening, as the landing page's hero enters: each part rises out of a blur in turn. */
	.intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding-top: 72px;
		padding-bottom: 64px;
	}

	.intro > *,
	.plate .wrap {
		animation:
			blur-in calc(var(--duration) * var(--pace)) var(--enter-ease) calc(var(--delay) * var(--pace))
				backwards,
			unblur calc(var(--duration) * var(--pace) * 0.705) var(--unblur-ease)
				calc(var(--delay) * var(--pace)) backwards;
	}

	.eyebrow {
		--rise: 3px;
		--blur: 8px;
		--duration: 1200ms;
		--delay: 250ms;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 30px; /* two lines on a phone in a language with longer words */
		padding: 5px 11px 5px 12px;
		border-radius: 15px;
		box-shadow: inset 0 0 0 1px var(--border-subtle);
		color: var(--fg-secondary);
		font-size: 13px;
		font-weight: 500;
		text-decoration: none;
	}

	.eyebrow :global(.ahead) {
		width: 11px;
		height: 11px;
		color: var(--fg-faint);
		rotate: 135deg;
	}

	h1 {
		--rise: 4px;
		--blur: 12px;
		--duration: 1400ms;
		--delay: 0ms;
		max-width: 1000px;
		margin-top: 24px;
		font-size: clamp(38px, 5.2vw, 68px);
		font-weight: 550;
		line-height: 1.02;
		letter-spacing: -0.04em;
		text-wrap: balance;
	}

	h1 span {
		display: block;
	}

	.quiet {
		color: var(--fg-faint);
	}

	.lede {
		--rise: 3px;
		--blur: 10px;
		--duration: 1300ms;
		--delay: 150ms;
		max-width: 640px;
		margin-top: 24px;
		color: var(--fg-muted);
		font-size: 19px;
		line-height: 1.55;
		text-wrap: pretty;
	}

	.start {
		--rise: 3px;
		--blur: 8px;
		--duration: 1300ms;
		--delay: 300ms;
		width: 100%;
		max-width: 880px;
		margin-top: 32px;
	}

	.fine {
		--rise: 3px;
		--blur: 8px;
		--duration: 1300ms;
		--delay: 300ms;
		margin-top: 16px;
		margin-left: -0.6em;
		clip-path: inset(-1em -1em -1em 0.6em);
		color: var(--fg-muted);
		font-size: 13px;
		line-height: 1.55;
	}

	/* Each item leads with its dot, and the line starts one dot early behind the clip, so no line starts or ends on a
	   dot however the items wrap. */
	.fine span {
		white-space: nowrap;
	}

	.fine span::before {
		content: '·';
		display: inline-block;
		width: 0.6em;
	}

	/* The one thing to copy. */
	.paste {
		border-radius: 16px;
		background: var(--surface-elevated);
		box-shadow:
			0 0 0 1px var(--ring-faint),
			0 2px 4px rgb(0 0 0 / 0.08);
	}

	.paste-label {
		padding: 12px 18px 0;
		color: var(--fg-muted);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.paste-body {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 8px 10px 12px 18px;
	}

	.prompt {
		flex: 1;
		min-width: 0;
		font-family: var(--mono);
		font-size: 14px;
		font-variant-ligatures: none;
		line-height: 1.6;
	}

	.copy {
		flex: none;
		min-width: 88px;
		border: 0;
		font-family: inherit;
		cursor: pointer;
	}

	.copy svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	.or {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 6px;
		margin-top: 16px;
		color: var(--fg-muted);
		font-size: 13px;
	}

	.or > span {
		margin-right: 4px;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		height: 28px;
		padding: 0 11px;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--border-subtle);
		color: var(--fg-secondary);
		font-weight: 500;
		text-decoration: none;
	}

	/* The two pull requests on the landing page's lit plate. */
	.plate {
		--seam: linear-gradient(
			90deg,
			transparent 4%,
			#1957fa 18%,
			#6365cd 32%,
			#9e6594 44%,
			#d35351 58%,
			#ed3e11 70%,
			#fb8400 82%,
			transparent 96%
		);
		isolation: isolate;
		padding: 64px 0;
	}

	.plate .wrap {
		--rise: 6px;
		--blur: 8px;
		--duration: 1400ms;
		--delay: 350ms;
	}

	.gl {
		position: absolute;
		z-index: -1;
		inset: 0 calc(50% - var(--col) / 2);
		color: var(--panel);
		pointer-events: none;
	}

	.compare {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
	}

	.side {
		display: flex;
		flex-direction: column;
	}

	.side-label {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 14px;
		color: var(--fg-secondary);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.side-label::after {
		content: '';
		flex: 1;
		height: 1px;
		margin-left: 4px;
		background: var(--border-default);
	}

	.side-label :global(strong) {
		color: var(--fg-default);
		font-weight: 500;
	}

	.pr {
		display: flex;
		flex: 1;
		flex-direction: column;
		overflow: hidden;
		border-radius: 14px;
		background: var(--surface-elevated);
		box-shadow:
			0 0 0 1px var(--ring-faint),
			0 2px 4px rgb(0 0 0 / 0.08),
			0 32px 64px -24px rgb(0 0 0 / 0.45);
	}

	.pr-head {
		padding: 16px 18px 14px;
		border-bottom: 1px solid var(--border-default);
	}

	.pr-title {
		font-size: 15px;
		font-weight: 550;
		line-height: 1.4;
		letter-spacing: -0.01em;
	}

	.pr-title span {
		color: var(--fg-faint);
		font-weight: 400;
	}

	.pr-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
		margin-top: 8px;
		color: var(--fg-muted);
		font-size: 12px;
		line-height: 22px;
	}

	.state {
		padding: 0 9px;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--border-default);
		color: var(--fg-default);
		font-weight: 550;
	}

	.diff {
		font-family: var(--mono);
	}

	.add {
		color: var(--success);
	}

	.pr-body {
		display: grid;
		flex: 1;
		align-content: start;
		gap: 14px;
		padding: 16px 18px 18px;
	}

	/* The screenshots take the height the video beside them leaves, so both cards end together. */
	.pr-body:has(.shots) {
		grid-template-rows: auto 1fr auto;
	}

	.pr-body p {
		color: var(--fg-prose);
		font-size: 13px;
		line-height: 1.55;
		text-wrap: pretty;
	}

	.pr-body :global(code) {
		padding: 1px 5px;
		border-radius: 5px;
		background: var(--surface-well);
		box-shadow: inset 0 0 0 0.5px var(--border-default);
		font-family: var(--mono);
		font-size: 12px;
	}

	.shots {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.shot {
		display: flex;
		flex-direction: column;
		margin: 0;
	}

	/* A screenshot in the page's theme, as `Media` picks a clip's still. */
	.still {
		flex: 1;
		aspect-ratio: 4 / 5;
		border-radius: 8px;
		background: var(--dark) 0 0 / cover var(--surface-well);
		box-shadow: 0 0 0 1px var(--ring-faint);
	}

	:global(:root[data-theme='light']) .still {
		background-image: var(--light);
	}

	@media (prefers-color-scheme: light) {
		:global(:root:not([data-theme])) .still {
			background-image: var(--light);
		}
	}

	figcaption,
	.link {
		font-family: var(--mono);
		font-size: 11px;
	}

	figcaption {
		margin-bottom: 6px;
		color: var(--fg-muted);
		line-height: 18px;
	}

	.pr-body .link {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 10px;
		color: var(--fg-muted);
		font-size: 12px;
	}

	.url {
		color: var(--fg-default);
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 3px;
	}

	.review {
		display: grid;
		grid-template-columns: 26px minmax(0, 1fr);
		gap: 10px;
		padding-top: 14px;
		border-top: 1px solid var(--border-default);
	}

	.avatar {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		background: var(--surface-hover);
		color: var(--fg-secondary);
		font-size: 10px;
		font-weight: 600;
	}

	.pr-body .who {
		color: var(--fg-muted);
		font-size: 12px;
	}

	.who :global(strong) {
		color: var(--fg-default);
		font-weight: 550;
	}

	.pr-body .who + p {
		margin-top: 2px;
	}

	.pr-foot {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-top: auto;
		padding: 11px 18px;
		border-top: 1px solid var(--border-default);
		background: var(--surface-well);
		color: var(--fg-muted);
		font-family: var(--mono);
		font-size: 12px;
	}

	.dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--fg-faint);
	}

	.dot.done {
		background: var(--success);
	}

	.caption {
		max-width: 560px;
		margin: 24px auto 0;
		color: var(--fg-muted);
		font-size: 13px;
		line-height: 1.55;
		text-align: center;
		text-wrap: balance;
	}

	/* Code and terminals: a card like the page's screenshots, its head a strip of tabs or the folder it runs in. */
	.code {
		width: 100%;
		overflow: hidden;
		border-radius: 12px;
		background: var(--surface-elevated);
		box-shadow: 0 0 0 1px var(--ring-faint);
	}

	.code-head {
		display: flex;
		align-items: center;
		gap: 8px;
		min-height: 41px;
		padding: 6px;
		border-bottom: 1px solid var(--border-default);
	}

	.path {
		padding-inline: 14px;
		color: var(--fg-muted);
		font-family: var(--mono);
		font-size: 12px;
	}

	.tabs {
		display: flex;
		flex: 1;
		flex-wrap: wrap;
		gap: 2px;
		min-width: 0;
	}

	.tab {
		height: 28px;
		padding: 0 11px;
		border: 0;
		border-radius: 7px;
		background: transparent;
		color: var(--fg-muted);
		font: inherit;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
	}

	.tab[aria-pressed='true'] {
		background: var(--surface-hover);
		color: var(--fg-default);
	}

	pre {
		margin: 0;
		padding: 18px 20px 20px;
		overflow-x: auto;
		color: var(--fg-muted);
		font-family: var(--mono);
		font-size: 12.5px;
		line-height: 1.75;
	}

	/* Both tabs share one cell, so the card keeps the taller one's height and never jumps. */
	.panes {
		display: grid;
	}

	.panes > pre {
		grid-area: 1 / 1;
		min-width: 0; /* a long line scrolls inside the card */
	}

	.off {
		visibility: hidden;
	}

	/* The line a reader copies or would type: whole at any width. */
	pre.command,
	.you {
		white-space: pre-wrap;
	}

	pre :global(.s),
	.command,
	.you,
	.term b {
		color: var(--fg-default);
	}

	.term b {
		font-weight: 400;
	}

	.term i {
		color: var(--fg-faint);
		font-style: normal;
	}

	.term em {
		color: var(--success);
		font-style: normal;
	}

	.term .u {
		color: var(--fg-default);
		text-decoration: underline;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 3px;
	}

	/* The setup, on a band of panel the width of the column, like the landing page's formats. */
	.bench {
		margin: 72px calc(-1 * max(var(--pad), env(safe-area-inset-left))) 0;
		padding: 64px max(var(--pad), env(safe-area-inset-left));
		border-top: 1px solid var(--frame);
		background: var(--panel);
	}

	.setup {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 40px;
		max-width: 920px;
		margin: 0 auto;
	}

	.col-label {
		margin-bottom: 12px;
		color: var(--fg-secondary);
		font-family: var(--mono);
		font-size: 12px;
		line-height: 16px;
	}

	.code-head .copy {
		align-self: flex-start;
	}

	.pane-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 14px;
		padding: 18px 20px 0;
		color: var(--fg-muted);
		font-size: 13px;
	}

	.pane-note {
		padding: 0 20px 18px;
		color: var(--fg-muted);
		font-size: 13px;
		line-height: 1.55;
	}

	.pane-note a {
		color: var(--fg-default);
		font-weight: 500;
		text-decoration-color: var(--border-strong);
		text-underline-offset: 3px;
	}

	.close-paste {
		flex: 1 1 100%;
		max-width: 880px;
	}

	@media (hover: hover) and (pointer: fine) {
		.eyebrow:hover {
			box-shadow: inset 0 0 0 1px var(--border-default);
			color: var(--fg-default);
		}

		.eyebrow:hover :global(.ahead) {
			translate: 0 2px;
		}

		.chip:hover,
		.tab:hover {
			color: var(--fg-default);
		}

		.chip:hover {
			box-shadow: inset 0 0 0 1px var(--border-default);
		}

		.pane-note a:hover {
			text-decoration-color: var(--fg-default);
		}
	}

	@media (max-width: 1023px) {
		.intro {
			padding-top: 56px;
		}

		.compare {
			grid-template-columns: minmax(0, 1fr);
			gap: 48px;
		}

		.bench {
			margin-top: 48px;
			padding-block: 40px;
		}
	}

	@media (max-width: 859px) {
		.lede {
			font-size: 17px;
		}
	}

	@media (max-width: 639px) {
		.plate {
			padding: 40px 0;
		}

		.paste-body {
			flex-direction: column;
			align-items: stretch;
			gap: 12px;
		}

		.prompt {
			font-size: 13px;
		}

		.paste .copy {
			height: 40px;
		}

		.bench {
			padding: 32px 12px;
		}

		.code-head {
			flex-wrap: wrap;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.intro > *,
		.plate .wrap {
			animation: fade-in 400ms ease backwards;
		}
	}
</style>
