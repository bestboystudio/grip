<!-- The card after a recording or a screenshot, bottom right of the display (#/result?bundle=<path>
     or ?shot=<path>[&saved], then [&reopened], electron/shell/recorder.ts showResult), and again from
     Recent Captures (reopened: nothing copied or saved yet). A recording copies as an MP4 that fits
     under 20 MB or a GIF under 10 MB, ready to paste anywhere, or shares as a link, each styled like
     the project (plain by default, as it was on screen); or it opens in the editor. Exports keep
     running if the card closes. A new screenshot is already on the clipboard (or on the Desktop);
     Edit styles it in the editor, with a background or a preset, for a post. Either card leaves by
     itself a few seconds after it shows or its copy is done; a reopened one stays until used.
     Drag the picture into another app to drop the file. -->
<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { invoke, on } from '../../lib/ipc.ts'
  import { fileUrl } from '../../engine/media/index.ts'
  import { defaultOptions, megabytes, type ExportOptions, type JobInfo } from '../../engine/export/options.ts'
  import Icon from '../../ui/Icon.svelte'
  import { bytes, clock, percent, t } from '../../shared/i18n.ts'

  let { params }: { params: URLSearchParams } = $props()
  const query = untrack(() => params) // a window's route never changes
  const bundle = query.get('bundle') ?? ''
  let shot = $state(query.get('shot') ?? '')
  let saved = $state(query.has('saved')) // the file is on the Desktop
  let finder = $state('') // Finder's own icon, on Open
  if (query.has('shot')) invoke('shell:finder-icon').then((url: string) => (finder = url))
  /** What the card did, checked next to the title: a new screenshot is copied or saved already. */
  let did = $state<'copied' | 'saved' | ''>(query.has('reopened') ? '' : query.has('saved') ? 'saved' : 'copied')

  // One tuned preset per button. Copy: an MP4 that pastes into Slack, Discord, WhatsApp, or Mail.
  // GIF: under GitHub's 10 MB, for READMEs and issues.
  const PRESETS: Record<'mp4' | 'gif', ExportOptions> = {
    mp4: { ...defaultOptions(), maxMB: 20 },
    gif: { ...defaultOptions(), format: 'gif', size: 720, fps: 15, maxMB: 10 },
  }

  let job = $state<JobInfo | null>(null)
  const seen = new Map<string, JobInfo>() // updates can arrive before enqueue answers
  let duration = $state(0)
  let hovered = $state(false)
  let card: HTMLElement
  let picture = $state<HTMLVideoElement | HTMLImageElement>()

  const active = $derived(!!job && ['queued', 'running', 'uploading'].includes(job.state))
  const file = $derived(shot || (job?.state === 'done' && job.dest !== 'share' ? job.path : ''))
  const close = () => window.close()

  // The card fits its height to its content, and shows then: only once the picture has its size, so
  // it never appears at one size and jumps to another.
  let sized = false
  const fit = () => sized && invoke('shell:fit', Math.ceil(card.getBoundingClientRect().height))
  const pictureSized = () => {
    sized = true
    fit()
  }

  onMount(() => {
    const refit = new ResizeObserver(fit)
    refit.observe(card)
    const off = on('export:update', (j: JobInfo) => {
      seen.set(j.id, j)
      if (j.id === job?.id) job = j
    })
    return () => {
      refit.disconnect()
      off()
    }
  })

  // The card leaves a few seconds after it has nothing left to do: a screenshot once it is copied or
  // saved, a recording once it shows (unless reopened) or its copy or link is done. The pointer on it,
  // an export under way, or a failure to read holds it. A recording's card that stayed until closed
  // sat over the user's work after every take.
  // A link's sign-in in the browser holds it too: the job it starts reports here, not as a notification.
  let asking = $state(false)
  const settled = $derived(!asking && (shot ? !!did : job ? ['done', 'canceled'].includes(job.state) : !query.has('reopened')))
  $effect(() => {
    if (!settled || hovered) return
    const timer = setTimeout(close, 4000)
    return () => clearTimeout(timer)
  })

  async function run(dest: 'clipboard' | 'share', options: ExportOptions) {
    if (active || asking) return
    asking = true
    try {
      // null: canceled, such as a link's sign-in left unfinished in the browser
      const queued: JobInfo[] | null = await invoke('export:enqueue', [{ bundle, options, dest, quiet: true }])
      if (!queued) return
      job = seen.get(queued[0].id) ?? queued[0]
    } catch (e) {
      job = { state: 'failed', error: (e as Error).message } as JobInfo
    } finally {
      asking = false
    }
  }

  async function edit() {
    await invoke('shell:open-project', bundle)
    close()
  }

  async function editShot() {
    await invoke('shell:shot-edit', shot)
    close()
  }

  async function copyShot() {
    await invoke('shell:shot-copy', shot)
    did = 'copied'
  }

  async function saveShot() {
    shot = (await invoke('shell:shot-save', shot)) ?? shot
    saved = true
    did = 'saved'
  }

  /** Dragging the picture drops its file: the screenshot, or the last copied export. */
  function drag(e: DragEvent) {
    e.preventDefault()
    if (!file || !picture) return
    // The drag image: the picture as it shows, drawn now (the drag must start in this event).
    const c = document.createElement('canvas')
    const w = picture instanceof HTMLVideoElement ? picture.videoWidth : picture.naturalWidth
    const h = picture instanceof HTMLVideoElement ? picture.videoHeight : picture.naturalHeight
    c.width = 160
    c.height = Math.max(1, Math.round((160 * h) / Math.max(w, 1)))
    c.getContext('2d')!.drawImage(picture, 0, 0, c.width, c.height)
    invoke('shell:drag', file, c.toDataURL('image/png'))
  }

  function status(j: JobInfo): string {
    const gif = j.options?.format === 'gif'
    if (j.state === 'failed') return j.error ?? t('The export failed.')
    if (j.state === 'canceled') return t('Cancelled')
    if (j.state === 'done') {
      const size = bytes(j.bytes ?? 0)
      return j.dest === 'share' ? t('Link copied') : gif ? t('GIF copied · {size}. Paste it anywhere.', { size }) : t('Video copied · {size}. Paste it anywhere.', { size })
    }
    if (j.state === 'uploading') return t('Uploading…')
    if (j.state === 'queued') return t('Waiting…', 'export queue')
    // A refit says more than what is being made.
    const doing = j.phase === 'Fitting the size limit' ? t('Fitting under {size}', { size: megabytes(j.options.maxMB) }) : gif ? t('Making the GIF') : j.dest === 'share' ? t('Making the link') : t('Making the video')
    return `${doing} · ${percent(j.progress)}`
  }
</script>

<main class="card hud" bind:this={card} onpointerenter={() => (hovered = true)} onpointerleave={() => (hovered = false)}>
  <div class="picture" class:grab={!!file} draggable={!!file} ondragstart={drag} role="img" aria-label={shot ? t('Screenshot') : t('Recording', 'one take')}>
    {#if shot}
      <img bind:this={picture} src={fileUrl(shot)} alt="" onload={pictureSized} onerror={pictureSized} />
    {:else}
      <video
        bind:this={picture}
        src={fileUrl(`${bundle}/sources/screen.mp4`)}
        muted
        preload="auto"
        onloadedmetadata={(e) => {
          duration = e.currentTarget.duration
          e.currentTarget.currentTime = Math.min(0.5, duration / 2) // past a black first frame
          pictureSized()
        }}
        onerror={pictureSized}
      ></video>
      <!-- A recording's actions sit over its picture, shown while the pointer is on the card. -->
      <div class="overlay">
        <button class="btn primary" disabled={active || asking} onclick={() => run('clipboard', PRESETS.mp4)} title={t('Copy an MP4 under {size}, to paste anywhere', { size: bytes(PRESETS.mp4.maxMB * 1e6) })}><Icon name="copy" size={16} />{t('Copy')}</button>
        <button class="btn" disabled={active || asking} onclick={() => run('clipboard', PRESETS.gif)} title={t('Copy a GIF under {size}', { size: bytes(PRESETS.gif.maxMB * 1e6) })}><Icon name="image" size={16} />GIF</button>
        <button class="btn" disabled={active || asking} onclick={() => run('share', defaultOptions())} title={t('Upload and copy a link')}><Icon name="link" size={16} />{t('Link')}</button>
        <button class="btn" onclick={edit} title={t('Open in the editor')}><Icon name="edit" size={16} />{t('Edit')}</button>
      </div>
    {/if}
    <button class="close" aria-label={t('Close')} onclick={close}><Icon name="close" size={14} /></button>
  </div>

  <div class="title">
    <span>{shot ? t('Screenshot') : t('Recording', 'one take')}</span>
    {#if shot}
      {#if did}<span class="meta ok"><Icon name="check" size={14} />{did === 'saved' ? t('Saved to Desktop') : t('Copied to clipboard')}</span>{/if}
    {:else if duration}
      <span class="meta">{clock(duration)}</span>
    {/if}
  </div>

  {#if shot}
    <div class="actions">
      {#if did !== 'copied'}
        <button class="btn" onclick={copyShot}><Icon name="copy" size={16} />{t('Copy')}</button>
      {/if}
      {#if saved}
        <button class="btn" onclick={() => invoke('shell:reveal', shot)} title={t('Show in Finder')}><img class="app" src={finder || undefined} alt="" />{t('Open')}</button>
      {:else}
        <button class="btn" onclick={saveShot}><Icon name="download" size={16} />{t('Save to Desktop')}</button>
      {/if}
      <button class="btn" onclick={editShot} title={t('Style it in the editor: a background, a preset, a shape for posts')}><Icon name="edit" size={16} />{t('Edit')}</button>
    </div>
  {:else if job}
    <div class="status" class:failed={job.state === 'failed'} role="status">
      {#if active}<div class="bar"><span style:width="{Math.max(2, job.progress * 100)}%"></span></div>{/if}
      <span class="text">
        {#if job.state === 'done'}<Icon name="check" size={14} />{/if}
        {#if job.state === 'done' && job.url}
          {t('Link copied')} ·<a href={job.url} target="_blank" rel="noreferrer">{job.url.replace(/^https?:\/\//, '')}</a>
        {:else}
          {status(job)}
        {/if}
      </span>
    </div>
  {/if}
</main>

<style>
  :global(body) {
    background: transparent;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 8px 8px 10px;
    color: var(--fg-default);
    background: var(--surface-root);
    border-radius: var(--radius-window);
    box-shadow: var(--hairline);
  }
  .picture {
    position: relative;
    display: grid;
    place-items: center;
    max-height: 200px;
    overflow: hidden;
    border-radius: calc(var(--radius-window) - 8px); /* concentric: 8 px inside the card */
    background: rgb(0 0 0 / 0.35);
    box-shadow: var(--hairline);
  }
  .picture.grab {
    cursor: grab;
  }
  .picture:has(.overlay) {
    min-height: 100px; /* room for the actions over a very wide recording */
  }
  img,
  video {
    display: block;
    max-width: 100%;
    max-height: 200px;
    object-fit: contain;
    pointer-events: none;
  }
  .close {
    position: absolute;
    top: 6px;
    right: 6px;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--surface-veil);
    color: var(--fg-default);
    box-shadow: var(--hairline);
  }
  .close:hover {
    background: var(--surface-hover);
    color: var(--fg-default);
  }
  .title {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 0 4px;
    font-size: 13px;
    font-weight: 600;
  }
  .meta {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 400;
    font-size: 12px;
    color: var(--fg-secondary);
    font-variant-numeric: tabular-nums;
  }
  .meta.ok :global(svg) {
    color: var(--success);
    align-self: center;
  }
  .actions {
    display: flex;
    flex-wrap: wrap; /* names too long for one row take a second */
    gap: 6px;
  }
  .actions .btn {
    flex: 1;
    height: 30px;
    padding: 0 8px;
    gap: 5px;
  }
  .app {
    flex: none;
    width: 16px;
    height: 16px;
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: repeat(2, minmax(100px, max-content));
    place-content: center;
    gap: 8px;
    background: rgb(0 0 0 / 0.5);
    opacity: 0;
    transition: opacity 150ms var(--ease-out);
  }
  .card:hover .overlay,
  .overlay:has(:focus-visible) {
    opacity: 1;
  }
  .overlay .btn {
    height: 30px;
    gap: 5px;
  }
  /* Dark like the close button, so they read over any picture, and opaque while disabled too. */
  .overlay .btn:is(:not(.primary), :disabled) {
    opacity: 1;
    background: var(--surface-veil);
    box-shadow: var(--hairline);
  }
  .overlay .btn:disabled {
    color: var(--fg-faint);
  }
  .overlay .btn:not(.primary):hover {
    background: var(--surface-hover);
  }
  .status {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 0 4px;
    font-size: 12px;
    color: var(--fg-secondary);
  }
  .status.failed {
    color: var(--error-content);
  }
  .text {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    text-wrap: pretty;
  }
  .text:has(a) {
    flex-wrap: wrap; /* the link goes under words too long to stand beside it */
    white-space: nowrap;
  }
  .text :global(svg) {
    flex: none;
    color: var(--success);
  }
  .text a {
    color: var(--fg-default);
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .text a:hover {
    text-decoration: underline;
  }
  .bar {
    height: 3px;
    border-radius: 1.5px;
    background: var(--surface-200);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    border-radius: 1.5px;
    background: var(--brand);
    transition: width 200ms linear;
  }
</style>
