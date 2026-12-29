<!-- Owner: transcript. Edit the video by editing its text: the transcript with the word at the
     playhead lit, click a word to seek, select words and press Delete to cut them, double-click a
     word to fix its caption, one-click filler and pause cuts, SRT/VTT export, and transcription. -->
<script module lang="ts">
  import type { Clip, Transcript } from '../../../shared/project.ts'
  import { invoke, listen } from '../../../lib/ipc.ts'
  import { doc, hear } from '../../../lib/doc.svelte.ts'

  type Phase = '' | 'queued' | 'download' | 'transcribe' | 'error'

  // A run outlives the panel (switching tabs, closing the sidebar): its state lives here. Main tells
  // every window how each run goes, so a run an agent started shows here too.
  export const job = $state({ bundle: '', phase: '' as Phase, progress: 0, received: 0, total: 0, error: '' })
  listen('transcript:progress', (p: { bundle: string; phase: Phase; progress?: number; received?: number; total?: number; error?: string }) => {
    if (p.bundle === doc.path) Object.assign(job, { progress: 0, error: '' }, p)
  })

  /** Electron wraps handler errors in "Error invoking remote method ...": keep the reason. */
  const reason = (e: unknown) => String((e as Error)?.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

  /** Transcribe the open project (here and from the Captions tab). The main process writes the file
   *  and sets sources.transcript (a source, not an undoable edit); the editor applies that through
   *  projects:sources. */
  export async function transcribe() {
    const bundle = doc.path
    Object.assign(job, { bundle, phase: 'queued', progress: 0, received: 0, total: 0, error: '' })
    try {
      const t: Transcript | null = await invoke('transcript:run', bundle)
      if (t && doc.path === bundle) hear({ mic: t }) // the voiceovers' words come with projects:sources
      job.phase = ''
    } catch (e) {
      Object.assign(job, { phase: 'error', error: reason(e) })
    }
  }
</script>

<script lang="ts">
  import { edit } from '../../../lib/doc.svelte.ts'
  import { player, seek } from '../../../lib/player.svelte.ts'
  import { mapRange, timeMap, toSource } from '../../../shared/timemap.ts'
  import { bytes, percent, plural, t } from '../../../shared/i18n.ts'
  import { seconds } from '../helpers.ts'
  import {
    deleteWords,
    fillers,
    keptWords,
    longPauses,
    PAUSE_KEEP,
    shortenPauses,
    toSRT,
    toVTT,
    wordAt,
    type Pause,
  } from '../../../engine/transcript/index.ts'

  // doc.transcript is raw (never proxied), so the hot paths below walk plain words.
  const transcript = $derived(doc.transcript)
  const clips = $derived(doc.project ? $state.snapshot(doc.project.clips) : [])
  const edits = $derived(doc.project ? $state.snapshot(doc.project.captionEdits) : {})
  const map = $derived(timeMap(clips))
  const kept = $derived(transcript ? new Set(keptWords(transcript, map)) : new Set<number>())
  const fillerWords = $derived(transcript ? fillers(transcript, map) : [])
  const fillerSet = $derived(new Set(fillerWords))
  // Clicks, key presses, and scrolls: a pause with any of them is the demo, not dead air.
  const activity = $derived(
    doc.events.flatMap((e) => (e.type === 'down' || e.type === 'scroll' || (e.type === 'key' && e.down) ? [e.t] : [])),
  )
  const pauses = $derived(transcript ? longPauses(transcript, map, activity) : [])
  const suggested = $derived(pauses.filter((p) => !p.busy))
  const pauseAfter = $derived(new Map(pauses.map((p) => [p.after, p])))
  const active = $derived(transcript ? wordAt(transcript.words, toSource(map, player.time)) : -1)

  /** Paragraphs at long pauses after a sentence, so 2 hours of speech reads (and renders) in pieces. */
  const paragraphs = $derived.by(() => {
    const out: number[][] = []
    let cur: number[] = []
    transcript?.words.forEach((w, i) => {
      cur.push(i)
      const next = transcript.words[i + 1]
      const sentence = /[.!?…。？！]["'”’»)\]]*$/.test(w.text)
      if (!next || (sentence && (next.start - w.end >= 1 || cur.length >= 60)) || cur.length >= 120) {
        out.push(cur)
        cur = []
      }
    })
    return out
  })

  let model = $state<{ model: boolean; size: number } | null>(null)
  let error = $state('')
  let confirming = $state<'' | 'fillers' | 'pauses'>('')
  let editing = $state(-1)
  let body = $state<HTMLElement>()

  const busyHere = $derived(job.bundle === doc.path && job.phase !== '' && job.phase !== 'error')
  const failedHere = $derived(job.bundle === doc.path && job.phase === 'error')
  const hasAudio = $derived(!!(doc.project?.sources.mic || doc.project?.sources.system || doc.project?.sources.imported || doc.project?.sources.takes?.length))
  /** Word i's caption fix: under its index, or its key in words merged with a voiceover's (Word.key). */
  const at = (i: number) => transcript!.words[i].key ?? String(i)

  // The editor loads the transcript with the project; here we only learn whether the model is downloaded.
  $effect(() => {
    if (!transcript && !model) invoke('transcript:status').then((s) => (model = s))
  })

  // The word at the playhead. Toggled directly: a reactive class on every word would re-run
  // thousands of effects each time the playhead crosses a word.
  let lit: Element | null = null
  $effect(() => {
    void paragraphs // re-light after the words re-render
    const el = active >= 0 ? body?.querySelector(`[data-i="${active}"]`) : null
    lit?.removeAttribute('data-on')
    el?.setAttribute('data-on', '')
    lit = el ?? null
    if (el && player.playing) el.scrollIntoView({ block: 'nearest' })
  })

  const cancel = () => invoke('transcript:cancel', job.bundle)

  /** To the word, or for a word that was cut, to the cut where it was. */
  function seekTo(i: number) {
    const w = transcript!.words[i]
    const out = mapRange(map, w.start, w.end)[0] ?? mapRange(map, w.end, Infinity)[0]
    seek(out ? out[0] : map.duration)
  }

  /** Words (and pause chips) the text selection covers; a word only touched at its edge is not in. */
  function selected(): { words: number[]; pauses: Pause[] } {
    const sel = getSelection()
    if (!body || !sel || sel.isCollapsed || !sel.rangeCount || !body.contains(sel.anchorNode)) return { words: [], pauses: [] }
    const r = sel.getRangeAt(0)
    const inside = (el: Element) => {
      const text = el.firstChild
      if (!r.intersectsNode(el)) return false
      if (r.startContainer === text && r.startOffset === text.textContent!.length) return false
      if (r.startContainer === el && r.startOffset === el.childNodes.length) return false
      return !((r.endContainer === text || r.endContainer === el) && r.endOffset === 0)
    }
    const words = [...body.querySelectorAll('[data-i]')].filter(inside).map((el) => Number((el as HTMLElement).dataset.i))
    const chips = [...body.querySelectorAll('[data-pause]')].filter(inside).map((el) => pauseAfter.get(Number((el as HTMLElement).dataset.pause)))
    return { words, pauses: chips.filter((p): p is Pause => !!p) }
  }

  function onkeydown(e: KeyboardEvent) {
    if ((e.key !== 'Delete' && e.key !== 'Backspace') || editing >= 0 || !transcript) return
    const { words, pauses: gaps } = selected()
    if (!words.length && !gaps.length) return
    e.preventDefault()
    e.stopPropagation()
    edit((p) => {
      p.clips = shortenPauses(deleteWords($state.snapshot(p.clips), transcript.words, words), gaps)
    })
    getSelection()?.removeAllRanges()
  }

  function onclick(e: MouseEvent) {
    if (!getSelection()?.isCollapsed) return // a drag that selected text
    const el = (e.target as Element).closest<HTMLElement>('[data-i], [data-pause]')
    if (el?.dataset.i) seekTo(Number(el.dataset.i))
    else if (el?.dataset.pause) seek(mapRange(map, transcript!.words[Number(el.dataset.pause)].end, Infinity)[0]?.[0] ?? player.time)
  }

  function ondblclick(e: MouseEvent) {
    const el = (e.target as Element).closest<HTMLElement>('[data-i]')
    if (!el) return
    getSelection()?.removeAllRanges()
    editing = Number(el.dataset.i)
  }

  /** Caption fix for one word. Empty, or the original text, removes the fix. */
  function commit(i: number, value: string) {
    if (editing !== i) return
    editing = -1
    const text = value.replace(/\s+/g, ' ').trim()
    if (text === (edits[at(i)] ?? transcript!.words[i].text)) return
    edit((p) => {
      if (!text || text === transcript!.words[i].text) delete p.captionEdits[at(i)]
      else p.captionEdits[at(i)] = text
    })
  }

  function confirm() {
    const w = transcript!.words
    const cut = confirming === 'fillers' ? (c: Clip[]) => deleteWords(c, w, fillerWords) : (c: Clip[]) => shortenPauses(c, suggested)
    edit((p) => {
      p.clips = cut($state.snapshot(p.clips))
    })
    confirming = ''
  }

  function exportAs(format: 'srt' | 'vtt') {
    if (!transcript) return
    const text = (format === 'srt' ? toSRT : toVTT)(transcript, clips, edits)
    invoke('transcript:export', doc.path, format, text).catch((e: unknown) => (error = reason(e)))
  }

  const focus = (el: HTMLInputElement) => {
    el.focus()
    el.select()
  }
</script>

<!-- Lives in the inspector, which shows the "Transcript" title and the side padding. -->
<section class="panel" aria-label={t('Transcript')}>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}

  {#if transcript && !transcript.words.length}
    <div class="state">
      <p class="title">{t('No speech found')}</p>
      <p class="dim">{t('Grip heard no words in this recording, so there is nothing to caption or cut by text.')}</p>
    </div>
  {:else if transcript}
    {#if confirming}
      <div class="bar confirm" role="alertdialog" aria-label={t('Confirm cut')}>
        <span>
          {confirming === 'fillers'
            ? plural(fillerWords.length, 'Cut {n} filler word?', 'Cut {n} filler words?')
            : plural(suggested.length, 'Shorten {n} pause to {keep} s?', 'Shorten {n} pauses to {keep} s?', { keep: PAUSE_KEEP })}
        </span>
        <button class="ghost" onclick={() => (confirming = '')}>{t('Cancel')}</button>
        <button class="primary" onclick={confirm}>{confirming === 'fillers' ? t('Cut', 'filler words') : t('Shorten')}</button>
      </div>
    {:else}
      <div class="bar">
        <button disabled={!fillerWords.length} onclick={() => (confirming = 'fillers')}>{t('Remove filler words ({n})', { n: fillerWords.length })}</button>
        <button disabled={!suggested.length} onclick={() => (confirming = 'pauses')}>{t('Shorten pauses ({n})', { n: suggested.length })}</button>
      </div>
    {/if}

    <div
      class="text"
      class:confirming={!!confirming}
      bind:this={body}
      tabindex="0"
      role="textbox"
      aria-readonly="true"
      aria-multiline="true"
      aria-label={t('Transcript. Select words and press Delete to cut them from the video.')}
      {onkeydown}
      {onclick}
      {ondblclick}
    >
      {#each paragraphs as para (para[0])}
        <p>
          {#each para as i (i)}
            {#if editing === i}
              <input
                class="fix"
                value={edits[at(i)] ?? transcript.words[i].text}
                aria-label={t('Caption text for this word')}
                {@attach focus}
                onkeydown={(e) => {
                  e.stopPropagation()
                  if (e.key === 'Enter') commit(i, e.currentTarget.value)
                  if (e.key === 'Escape') editing = -1
                  if (editing === -1) body?.focus({ preventScroll: true }) // keep editing from the keyboard
                }}
                onblur={(e) => commit(i, e.currentTarget.value)}
              />
            {:else}
              <span
                data-i={i}
                class={['w', !kept.has(i) && 'cut', transcript.words[i].filler && 'filler', at(i) in edits && 'fixed', confirming === 'fillers' && fillerSet.has(i) && 'doomed']}
                title={at(i) in edits ? t('Spoken: {word}', { word: transcript.words[i].text }) : undefined}>{edits[at(i)] ?? transcript.words[i].text}</span
              >
            {/if}
            {#if pauseAfter.has(i)}
              {@const p = pauseAfter.get(i)!}
              {' '}<span
                class={['pause', p.busy && 'busy', confirming === 'pauses' && !p.busy && 'doomed']}
                data-pause={i}
                title={p.busy ? t('Pause with clicks, typing, or scrolling: not suggested. Select it and press Delete to shorten it.') : t('Long pause')}
                >{seconds(p.length, 1)}</span
              >
            {/if}
            {' '}
          {/each}
        </p>
      {/each}
    </div>
    <footer>
      <p>{t('Select words and press Delete to cut them. Double-click a word to fix its caption.')}</p>
      <div class="export" role="group" aria-label={t('Export subtitles')}>
        <span>{t('Export subtitles')}</span>
        <button onclick={() => exportAs('srt')} title={t('Export subtitles as {format}', { format: 'SRT' })}>SRT</button>
        <button onclick={() => exportAs('vtt')} title={t('Export subtitles as {format}', { format: 'WebVTT' })}>VTT</button>
      </div>
    </footer>
  {:else if busyHere}
    <div class="state" aria-live="polite">
      <p class="title">
        {#if job.phase === 'download'}
          {t('Downloading the speech model…')}
        {:else if job.phase === 'transcribe'}
          {t('Transcribing…')}
        {:else}
          {t('Preparing…')}
        {/if}
      </p>
      <!-- Until the first measured step (model loading, the first minute of audio), it just moves. -->
      <div
        class="meter"
        class:waiting={job.progress === 0}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={job.progress ? Math.round(job.progress * 100) : undefined}
      >
        <div style:width={job.progress ? `${job.progress * 100}%` : undefined}></div>
      </div>
      <p class="dim">
        {#if job.phase === 'download'}
          {t('{received} of {total} · once, then it works offline', { received: bytes(job.received), total: bytes(job.total) })}
        {:else if job.phase === 'transcribe'}
          {job.progress ? t('{progress} · on this Mac', { progress: percent(job.progress) }) : t('On this Mac')}
        {:else}
          &nbsp;
        {/if}
      </p>
      <button class="ghost" onclick={cancel}>{t('Cancel')}</button>
    </div>
  {:else if doc.project && !hasAudio}
    <div class="state">
      <p class="title">{t('No voice to transcribe')}</p>
      <p class="dim">{t('This recording has no microphone audio.')}</p>
    </div>
  {:else if doc.project}
    <div class="state">
      <p class="title">{t('Edit by text')}</p>
      <p class="dim">
        {t('Transcribe the recording to cut words by deleting them, remove filler words and long pauses, and export subtitles.')}
        {model && !model.model ? t('It runs on this Mac; the speech model ({size}) downloads once.', { size: bytes(model.size) }) : t('It runs on this Mac.')}
      </p>
      {#if failedHere}
        <p class="error" role="alert">{job.error}</p>
      {/if}
      <button class="primary" onclick={transcribe}>{failedHere ? t('Try again') : t('Transcribe')}</button>
    </div>
  {/if}
</section>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    color: var(--fg-default);
  }
  .export {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 8px;
    color: var(--fg-secondary);
    font-size: 12px;
  }
  .export span {
    flex: 1;
  }
  button {
    height: 24px;
    padding: 0 9px;
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    font-size: 12px;
    white-space: nowrap;
  }
  button:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  button:disabled {
    color: var(--fg-secondary);
    opacity: 0.6;
  }
  button:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: 1px;
  }
  .primary {
    background: var(--surface-inverse);
    box-shadow: none;
    color: var(--fg-inverse);
    font-weight: 500;
  }
  .primary:hover:not(:disabled) {
    background: var(--surface-inverse-hover);
  }
  .ghost {
    background: transparent;
    box-shadow: none;
  }
  .ghost:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 10px 0 12px;
    flex: none;
  }
  .bar button {
    flex: 1 1 auto;
  }
  .confirm span {
    flex: 1;
    font-size: 12px;
  }
  .confirm button {
    flex: none;
  }
  .text {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin: 0 -16px; /* full width: the scrollbar sits at the panel edge */
    padding: 4px 16px 16px;
    box-shadow: var(--hairline-t);
    font-size: 14px;
    line-height: 1.7;
    user-select: text;
    outline: none;
    cursor: text;
  }
  .text:focus-visible {
    box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--brand) 60%, transparent);
  }
  .text p {
    margin: 12px 0 0;
    content-visibility: auto;
    contain-intrinsic-size: auto 120px;
  }
  .text ::selection {
    background: color-mix(in oklab, var(--brand) 30%, transparent);
  }
  .w {
    border-radius: 3px;
    padding: 1px 2px;
    margin: 0 -2px; /* highlight past the glyphs without moving them */
  }
  .w:hover {
    background: var(--surface-hover);
  }
  .w:global([data-on]) {
    background: var(--brand);
    color: var(--color-white);
  }
  .filler {
    text-decoration: underline dotted color-mix(in srgb, var(--warm) 75%, transparent);
    text-underline-offset: 3px;
  }
  .fixed {
    text-decoration: underline dashed var(--brand-text);
    text-underline-offset: 3px;
  }
  .cut {
    color: var(--fg-faint);
    text-decoration: line-through var(--fg-faint);
  }
  .doomed,
  .confirming .pause.doomed {
    background: color-mix(in srgb, var(--error-content) 28%, transparent);
    color: var(--color-white);
  }
  .pause.busy {
    background: none;
    box-shadow: inset 0 0 0 0.5px var(--border-default);
  }
  .pause {
    display: inline-block;
    padding: 0 6px;
    border-radius: var(--radius-xs);
    background: var(--surface-150);
    color: var(--fg-secondary);
    font: 11px/18px var(--font);
    font-variant-numeric: tabular-nums;
    vertical-align: 1px;
  }
  .fix {
    field-sizing: content;
    min-width: 2ch;
    margin: 0 -4px; /* the text stays where the word was, and the line keeps its height */
    padding: 0 3px;
    font: inherit;
    line-height: 1.35;
    color: var(--fg-default);
    background: var(--surface-100);
    border: 1px solid var(--brand);
    border-radius: var(--radius-xs);
    outline: none;
  }
  footer {
    flex: none;
    margin: 0 -16px;
    padding: 10px 16px 2px;
    box-shadow: var(--hairline-t);
    color: var(--fg-secondary);
    font-size: 11px;
    line-height: 1.45;
  }
  footer p {
    margin: 0;
  }
  .state {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 14px 0; /* the title lines up with the other tabs' headings */
  }
  .state p {
    margin: 0;
  }
  .title {
    font-weight: 600;
  }
  .dim {
    color: var(--fg-secondary);
    font-size: 12px;
    line-height: 1.5;
  }
  .state .primary,
  .state .ghost {
    margin-top: 4px;
  }
  .meter {
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: var(--surface-200);
    overflow: hidden;
  }
  .meter div {
    height: 100%;
    background: var(--brand);
    transition: width 120ms linear;
  }
  .waiting div {
    width: 30%;
    animation: waiting 1.2s ease-in-out infinite alternate;
  }
  @keyframes waiting {
    from {
      transform: translateX(-20%);
    }
    to {
      transform: translateX(253%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .waiting div {
      animation: none;
      width: 100%;
      opacity: 0.35;
    }
  }
  .error {
    margin: 10px 0 0;
    color: var(--error-content);
    font-size: 12px;
  }
  .state .error {
    margin: 0;
  }
</style>
