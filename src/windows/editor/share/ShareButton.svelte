<!-- Owner: sharing. The editor top bar's Share button: a popover that shares the video or the whole editable project
     as a link, with upload progress, copy link, and who can watch (anyone with the link, or a private link); signed out,
     it offers sign-in first. Until the account accepted the current Terms and Privacy Policy, it says sharing does.
     It says nothing about upload limits until a share is refused at one. Uploads run in the main process
     (electron/share.ts) and carry on when the popover closes, the window closes, or the app restarts.
     Mount: <ShareButton exportVideo={...} />, where exportVideo(progress?, signal?) exports the open project and resolves
     to the MP4 path (the file must stay until the upload is done), reporting 0..1 progress and stopping when signal aborts. -->
<script lang="ts">
  import type { Account } from '../../../../electron/account.ts'
  import type { Job } from '../../../../electron/share.ts'
  import { doc, save } from '../../../lib/doc.svelte.ts'
  import { invoke, on } from '../../../lib/ipc.ts'
  import { bytes, percent, plural, t } from '../../../shared/i18n.ts'
  import { nextPrivate } from '../../../shared/share.ts'
  import Rich from '../../../ui/Rich.svelte'
  import Select from '../../../ui/Select.svelte'

  const VISIBILITY: { value: 'public' | 'private'; label: string }[] = $derived([
    { value: 'public', label: t('Anyone with the link') },
    { value: 'private', label: t('Private link') },
  ])

  let { exportVideo }: { exportVideo?: (progress?: (p: number) => void, signal?: AbortSignal) => Promise<string> } = $props()

  const uid = $props.id()
  let jobs = $state.raw<Job[]>([])
  let kind = $state<'video' | 'project'>('video')
  let chosen = $state<boolean>() // who could watch the project's last link, or what was picked since; the bundle keeps it
  let exporting = $state<{ p: number; stop: AbortController } | null>(null)
  let error = $state('')
  let toast = $state('')
  let toastTimer: ReturnType<typeof setTimeout> | undefined

  let account = $state.raw<Account | null | undefined>() // undefined until known
  let signing = $state(false)

  invoke('share:jobs').then((all: Job[]) => (jobs = all))
  invoke('account:get').then((a: Account | null) => (account = a))
  $effect(() =>
    on('share:progress', (j: Job) => {
      const rest = jobs.filter((x) => x.id !== j.id)
      jobs = j.state === 'canceled' ? rest : [...rest, j]
    }),
  )
  $effect(() => {
    const path = doc.path
    if (!path) return
    invoke('share:choice', path).then((v?: boolean) => path === doc.path && (chosen = v))
    return on('share:choice', (project: string, v: boolean) => project === path && (chosen = v))
  })
  $effect(() => on('account:changed', (a: Account | null) => (account = a)))

  async function signIn() {
    error = ''
    signing = true
    try {
      account = await invoke('account:sign-in')
    } finally {
      signing = false
    }
  }

  // The date the next share accepts, while the account accepted older ones (docs/api.md, /api/me).
  const terms = $derived(account && account.user.terms !== account.terms ? account.terms : undefined)

  const latest = (k: 'video' | 'project') =>
    jobs.filter((j) => j.kind === k && j.project === doc.path).sort((a, b) => b.createdAt - a.createdAt)[0]
  const job = $derived(latest(kind))
  const busy = (j?: Job) => !!j && !['done', 'failed'].includes(j.state)
  let now = $state(Date.now()) // as of the last open
  // Refused at the monthly limit: trying again before uploads open would only be refused again.
  const refused = (j: Job) => j.state === 'failed' && !!j.opensAt && now < Date.parse(j.opensAt)
  const active = $derived([latest('video'), latest('project')].find(busy))
  const isPrivate = $derived(nextPrivate(job, chosen)) // of the link that shows, and of the next one
  const sent = (j: Job) => (j.size ? Math.min(1, j.sent / j.size) : 0)
  const ring = $derived(exporting ? exporting.p : active ? sent(active) : null) // the trigger's progress
  const plain = (e: unknown) => String((e as Error)?.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

  function flash(text: string) {
    toast = text
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => (toast = ''), 1800)
  }

  async function share() {
    error = ''
    const stop = new AbortController()
    try {
      let path = doc.path
      if (kind === 'video') {
        exporting = { p: 0, stop }
        path = await exportVideo!((p) => exporting && (exporting.p = p), stop.signal)
        exporting = null
      } else await save()
      const opts = { title: doc.project?.name, private: isPrivate, project: doc.path, terms }
      // The link exists (and is on the clipboard) as soon as the server knows the upload; null = canceled first.
      if (!(await invoke('share:upload', path, opts))) return
      flash(t('Link copied'))
    } catch (e) {
      const msg = plain(e)
      // Canceled here: nothing to report. A failed job already says why.
      if (!stop.signal.aborted && !jobs.some((j) => j.note === msg)) error = msg
    } finally {
      exporting = null
    }
  }

  async function copy() {
    if (!job?.link) return
    await invoke('share:copy', job.link)
    flash(t('Link copied'))
  }

  async function setPrivate(value: boolean) {
    error = ''
    try {
      if (!job || job.state === 'failed') return void (await invoke('share:choice', doc.path, (chosen = value)))
      const next: Job = await invoke('share:update', job.id, { private: value })
      // Going private retires the old link: hand out the new one right away.
      if (value && next.link) {
        await invoke('share:copy', next.link)
        flash(t('Private link copied'))
      }
    } catch (e) {
      error = plain(e)
    }
  }

  async function remove() {
    if (!job) return
    const done = job.state === 'done'
    if (done && !confirm(t('Delete this link? Anyone who has it will no longer be able to open it.'))) return
    try {
      await invoke('share:cancel', job.id)
    } catch (e) {
      error = plain(e)
    }
  }

  function toggled(e: ToggleEvent) {
    if (e.newState !== 'open') return
    error = ''
    now = Date.now()
    for (const j of [latest('video'), latest('project')]) if (j?.state === 'done') invoke('share:status', j.id)
  }
</script>

<button class="trigger" popovertarget="{uid}-share" style:anchor-name="--{uid}-share" aria-label={ring !== null ? t('Sharing, {progress}', { progress: percent(ring) }) : t('Share')}>
  {#if ring !== null}
    <svg class="ring" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" />
      <circle cx="7" cy="7" r="5.5" class="fill" pathLength="100" stroke-dasharray="{ring * 100} 100" />
    </svg>
  {:else}
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
      <path d="M6.6 9.4a3 3 0 0 0 4.2 0l2.3-2.3a3 3 0 0 0-4.2-4.2l-.9.9" />
      <path d="M9.4 6.6a3 3 0 0 0-4.2 0L2.9 8.9a3 3 0 0 0 4.2 4.2l.9-.9" />
    </svg>
  {/if}
  {t('Share')}
</button>

<div id="{uid}-share" class="pop drop" popover ontoggle={toggled} style:position-anchor="--{uid}-share">
  <div class="head">
    <h2>{t('Share')}</h2>
    {#if toast}<span class="toast" role="status">{toast}</span>{/if}
  </div>

  <div class="seg" role="tablist" aria-label={t('What to share')}>
    <button role="tab" aria-selected={kind === 'video'} onclick={() => (kind = 'video')}>{t('Video')}</button>
    <button role="tab" aria-selected={kind === 'project'} onclick={() => (kind = 'project')}>{t('Project')}</button>
  </div>

  <div class="body">
    {#if exporting}
      <div class="row status">
        <span>{t('Exporting the video…')}</span>
        <span class="num">{percent(exporting.p)}</span>
      </div>
      <div class="bar"><div style:width="{exporting.p * 100}%"></div></div>
      <div class="row actions"><button class="text" onclick={() => exporting?.stop.abort()}>{t('Cancel')}</button></div>
    {:else if !job && account === null}
      <p class="lead">{t('Links live on bestboy.dev and need an account. Sign in once, in your browser.')}</p>
      <button class="primary wide" onclick={signIn} disabled={signing}>{signing ? t('Finish signing in with your browser…') : t('Sign in')}</button>
    {:else if !job}
      {#if kind === 'project'}<p class="lead">{t('Send the editable project. It opens in Grip with every edit intact.')}</p>{/if}
      <button class="primary wide" onclick={share} disabled={kind === 'video' && !exportVideo}>{t('Create link')}</button>
      {#if kind === 'video' && !exportVideo}<p class="hint">{t('Video export is not available yet.')}</p>{/if}
    {:else}
      <!-- A failed upload's link never plays: the server dropped the item or never got all of it. -->
      {#if job.link && job.state !== 'failed'}
        <div class="link">
          <span class="url" title={job.link}>{job.link.replace(/^https?:\/\//, '')}</span>
          <button class="primary" onclick={copy}>{t('Copy')}</button>
        </div>
      {/if}

      {#if job.state === 'preparing'}
        <p class="status">{t('Packing the project…')}</p>
        <div class="bar indeterminate"><div></div></div>
      {:else if job.state === 'uploading' || job.state === 'waiting'}
        <div class="row status">
          <span>
            {job.state === 'waiting'
              ? t('Paused · {sent} of {size}', { sent: bytes(job.sent), size: bytes(job.size) })
              : t('Uploading · {sent} of {size}', { sent: bytes(job.sent), size: bytes(job.size) })}
          </span>
          <span class="num">{percent(sent(job))}</span>
        </div>
        <div class="bar" class:paused={job.state === 'waiting'}><div style:width="{sent(job) * 100}%"></div></div>
        {#if job.note}<p class="hint">{job.note}</p>{/if}
        <p class="hint">{t('The link already works and shows the progress. Keep editing; the upload continues in the background.')}</p>
      {:else if job.state === 'processing'}
        <p class="status">{t('Finishing…')}</p>
        <div class="bar indeterminate"><div></div></div>
      {:else if job.state === 'done'}
        <div class="row status">
          <span>
            {job.kind === 'video' && job.remote
              ? `${plural(job.remote.views ?? 0, '{n} view', '{n} views')} · ${plural(job.remote.comments ?? 0, '{n} comment', '{n} comments')}`
              : t('Ready · {size}', { size: bytes(job.size) })}
          </span>
          <button class="text" onclick={() => invoke('share:open', job.id)}>{t('Open in browser')}</button>
        </div>
      {:else if job.state === 'failed'}
        <p class="error">{job.note}</p>
      {/if}

      {#if !refused(job)}
        <div class="row actions">
          {#if busy(job)}
            <button class="text" onclick={remove}>{t('Cancel upload')}</button>
          {:else}
            <button class="text" onclick={share} disabled={kind === 'video' && !exportVideo}>{job.state === 'failed' ? t('Try again') : t('New link')}</button>
            {#if job.state === 'done'}<button class="text danger" onclick={remove}>{t('Delete link')}</button>{/if}
          {/if}
        </div>
      {/if}
    {/if}
    {#if terms && !exporting && !(job && (busy(job) || refused(job)))}
      <p class="hint">
        <Rich text={t('Sharing accepts the <terms>Terms</terms> and <privacy>Privacy Policy</privacy>.')}>
          {#snippet terms(text)}<a href="https://bestboy.dev/terms" target="_blank">{text}</a>{/snippet}
          {#snippet privacy(text)}<a href="https://bestboy.dev/privacy" target="_blank">{text}</a>{/snippet}
        </Rich>
      </p>
    {/if}
    {#if error}<p class="error" role="alert">{error}</p>{/if}
  </div>

  <div class="visibility">
    <Select label={t('Visibility')} icon={isPrivate ? 'lock' : 'globe'} value={isPrivate ? 'private' : 'public'} options={VISIBILITY} onchange={(v) => setPrivate(v === 'private')} />
    <small>{isPrivate ? t('Only your team, and people you send this exact link to.') : t('Anyone you send the link to can watch, no account needed.')}</small>
  </div>
</div>

<style>
  .trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 11px 0 9px;
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    font-weight: 500;
    white-space: nowrap;
  }
  .trigger:hover {
    background: var(--surface-hover);
  }
  .ring {
    transform: rotate(-90deg);
    fill: none;
    stroke-width: 2;
    stroke: var(--surface-200);
  }
  .ring .fill {
    stroke: var(--brand);
    stroke-linecap: round;
    transition: stroke-dasharray 0.2s;
  }

  .pop {
    inset: auto;
    top: anchor(bottom);
    right: anchor(right);
    position-try-fallbacks: flip-block;
    margin: 8px 0 0;
    width: 320px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-lg);
    background: var(--surface-elevated);
    color: var(--fg-default);
    box-shadow: var(--shadow-pop);
    overflow: hidden;
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 14px 8px;
  }
  h2 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
  }
  .toast {
    font-size: 12px;
    color: var(--success);
  }

  .seg {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2px;
    margin: 0 14px;
    padding: 2px;
    border-radius: var(--radius);
    background: var(--control-track);
    box-shadow: var(--hairline);
  }
  .seg button {
    min-height: 24px;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--fg-secondary);
    font-weight: 500;
  }
  .seg button:hover {
    background: var(--surface-hover);
    color: var(--fg-default);
  }
  .seg button[aria-selected='true'] {
    background: var(--surface-150);
    color: var(--fg-default);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.3), var(--hairline);
  }

  .body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 14px;
  }
  .lead {
    margin: 0;
    color: var(--fg-secondary);
  }
  .status {
    margin: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap; /* a button too long for its line takes the next one */
    align-items: center;
    justify-content: space-between;
    gap: 2px 8px;
  }
  .num {
    font-variant-numeric: tabular-nums;
    color: var(--fg-secondary);
  }
  .hint {
    margin: 0;
    font-size: 12px;
    color: var(--fg-secondary);
  }
  .hint a {
    color: var(--fg-default);
    text-decoration: underline var(--fg-muted);
    text-underline-offset: 2px;
  }
  .hint a:hover {
    text-decoration-color: currentColor;
  }
  .error {
    margin: 0;
    font-size: 12px;
    color: var(--error-content);
  }

  button.primary {
    min-height: 28px;
    padding: 4px 12px;
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--surface-inverse);
    color: var(--fg-inverse);
    font-weight: 500;
  }
  button.primary:hover:not(:disabled) {
    background: var(--surface-inverse-hover);
  }
  button.wide {
    width: 100%;
  }
  button:disabled {
    opacity: 0.45;
  }
  button.text {
    height: 22px;
    padding: 0 4px;
    margin: 0 -4px;
    border: 0;
    border-radius: var(--radius-xs);
    background: none;
    color: var(--fg-default);
    font-weight: 500;
    white-space: nowrap;
  }
  button.text:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  button.text.danger {
    color: var(--error-content);
  }
  button.text.danger:hover {
    background: var(--error-bg);
  }
  .actions {
    justify-content: flex-start;
    gap: 2px 16px;
  }

  .link {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 3px 3px 10px;
    border-radius: calc(var(--radius-sm) + 3px); /* concentric around the Copy button, 3 px in */
    background: var(--control-track);
    box-shadow: var(--hairline);
  }
  .url {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--mono);
    font-size: 12px;
    user-select: text;
  }

  .bar {
    height: 4px;
    border-radius: 2px;
    background: var(--surface-200);
    overflow: hidden;
  }
  .bar > div {
    height: 100%;
    border-radius: 2px;
    background: var(--brand);
    transition: width 0.2s linear;
  }
  .bar.paused > div {
    background: var(--warm);
  }
  .bar.indeterminate > div {
    width: 35%;
    animation: slide 1.1s ease-in-out infinite;
  }
  @keyframes slide {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(290%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .bar.indeterminate > div {
      animation: none;
      width: 100%;
      opacity: 0.5;
    }
  }

  .visibility {
    display: grid;
    gap: 4px;
    padding: 10px 14px 12px;
    background: var(--control-track);
    box-shadow: var(--hairline-t);
  }
  .visibility small {
    font-size: 12px;
    text-wrap: pretty;
    color: var(--fg-secondary);
  }
  :focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: 2px;
  }
</style>
