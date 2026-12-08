<!-- Onboarding and settings (#/onboarding?page=welcome|permissions|shortcut|settings[&need=<permission>]).
     Welcome, then permissions: each with a one-line reason, live status, a request button that
     shows the system prompt the first time and System Settings after that, and a way back from a
     revoked permission (`need`). Then the record shortcut: none until the user types one, or skips; its description
     says Grip shares usage stats. Settings puts recording options and shortcuts first, then the same
     permission list with every allowed one folded into a single row. Each recording option plays on a
     small desktop beside the list while it is pointed at or focused. -->
<script lang="ts">
  import { onMount, untrack } from 'svelte'
  import { invoke, on } from '../../lib/ipc.ts'
  import Icon, { type IconName } from '../recorder/Icon.svelte'
  import { ensurePermission, setSettings, shell, type Permission, type PermissionStatus, type Settings } from '../recorder/shell.svelte.ts'
  import appIcon from '../../../build/icon.png'
  import { acceleratorOf, modifiersOf, pressed, symbols, takesAppKeys, type Press } from '../../shared/shortcut.ts'
  import type { AutoStrength, AutoStyle } from '../../shared/project.ts'
  import Segmented from '../../ui/Segmented.svelte'
  import LoginSwitch from './LoginSwitch.svelte'
  import SettingPreview from './SettingPreview.svelte'

  let { params }: { params: URLSearchParams } = $props()

  const ROWS: Array<{ id: Permission; title: string; reason: string; icon: IconName; required?: boolean }> = [
    { id: 'screen', title: 'Screen Recording', reason: 'So Grip can record your screen, with the sound your Mac plays.', icon: 'screen', required: true },
    { id: 'accessibility', title: 'Accessibility', reason: 'Shows your keystrokes, and fits the window you record to size.', icon: 'accessibility' },
    { id: 'microphone', title: 'Microphone', reason: 'Records your voice.', icon: 'mic' },
    { id: 'camera', title: 'Camera', reason: 'Records you in a bubble next to your screen.', icon: 'camera' },
  ]
  const NEED: Record<Permission, string> = {
    screen: 'Screen Recording is off for Grip, so it can’t record. Turn it back on below, and you can go on.',
    accessibility: 'Accessibility is off for Grip, so your keystrokes won’t show. Turn it back on below.',
    microphone: 'The microphone is off for Grip. Turn it back on below.',
    camera: 'The camera is off for Grip. Turn it back on below.',
  }
  const TOGGLES: Array<[keyof Settings, string, string]> = [
    ['countdown', 'Countdown', '3, 2, 1 before the recording starts.'],
    ['showWidget', 'Recording controls', 'A small timer with pause, restart, finish, and delete.'],
    ['showCamera', 'Camera preview', 'Your camera in a bubble while you record.'],
    ['speakerNotes', 'Speaker notes', 'A prompter only you can see while you record.'],
    ['hideDesktopIcons', 'Hide desktop icons', 'Keeps a busy desktop out of your recordings.'],
  ]
  let previewed = $state(0) // the recording option the preview plays: the last one pointed at or focused
  // Auto zoom: how it zooms and how far, each with what the preview's caption says of it.
  const STYLES: Array<{ value: AutoStyle; label: string; title?: string; says: string }> = [
    { value: 'camera', label: 'Camera', says: 'The picture moves in on your work.' },
    { value: 'glass', label: 'Glass', says: 'A lens magnifies your work, and the picture stays still.' },
    { value: 'both', label: 'Both', title: 'Camera and glass', says: 'The picture moves in on your work, and a lens shows single clicks.' },
  ]
  const STRENGTHS: Array<{ value: AutoStrength; label: string; says: string }> = [
    { value: 'subtle', label: 'Subtle', says: 'It goes in a little.' },
    { value: 'balanced', label: 'Balanced', says: 'It goes in enough to read small labels.' },
    { value: 'close', label: 'Close', says: 'It goes in close, for fine print.' },
  ]
  const zooms = $derived(!!shell.settings?.autoZoom)
  const zoomStyle = $derived(STYLES.find((o) => o.value === shell.settings?.autoZoomStyle) ?? STYLES[0])
  const zoomStrength = $derived(STRENGTHS.find((o) => o.value === shell.settings?.autoZoomStrength) ?? STRENGTHS[0])
  const SHORTCUTS = [
    ['Pause or resume', '⌥⇧⌘P'],
    ['Delete recording', '⌥⇧⌘⌫'],
    ['Start or stop the prompter', '⌥⌘.'],
  ]

  // The route is fixed for the window's life: read it once.
  const query = untrack(() => Object.fromEntries(params))
  let page = $state(query.page ?? 'welcome')
  let explained = $state('none') // how far the login switch explained itself (LoginSwitch.svelte)
  // Each onboarding page reached counts once (electron/usage.ts); Settings is no step. Each also says how far the
  // switch explained itself, for a close before the end.
  $effect(() => void (page !== 'settings' && invoke('usage:setup', page, explained)))
  const need = (query.need ?? null) as Permission | null
  // From the capture engine; rows it does not report are not shown.
  let status = $state<Partial<Record<Permission, PermissionStatus>> | null>(null)
  let asked = $state<Permission[]>([]) // requested this session
  const screenOk = $derived(status?.screen === 'granted')
  // Screen Recording turned on while this window is open: macOS applies it only after a relaunch.
  let screenWas: PermissionStatus | undefined
  const screenNew = $derived(screenOk && screenWas !== undefined && screenWas !== 'granted' && need !== 'screen') // the banner says it then
  const shown = $derived(ROWS.filter((r) => status?.[r.id]))
  // Settings folds what is allowed, with nothing more to say, into one row: only what needs the user keeps a full row.
  const folded = $derived(page === 'settings' ? shown.filter((r) => status?.[r.id] === 'granted' && !(r.id === 'screen' && screenNew)) : [])

  // Live status: permissions change in System Settings, not here.
  onMount(() => {
    const poll = () =>
      invoke('recording:permissions').then(
        (s) => ((screenWas ??= s?.screen), (status = s)),
        () => (status = {}),
      )
    poll()
    const t = setInterval(poll, 1000)
    return () => clearInterval(t)
  })

  // Asked for and not answered yet: the camera's and microphone's system prompt stays up until the user answers.
  let asking = $state<Permission[]>([])
  async function request(p: Permission) {
    asked = [...asked, p]
    asking = [...asking, p]
    try {
      if (await ensurePermission(p)) status = { ...status, [p]: 'granted' }
    } finally {
      asking = asking.filter((a) => a !== p)
    }
  }

  // Open at login: onboarding proposes it and sets it as it ends; Settings shows and sets macOS's own, read
  // again each time the window comes back (from System Settings' Login Items, say).
  let atLogin = $state(true)
  const readLoginItem = () => invoke('shell:login-item').then((on) => (atLogin = on))
  if (query.page === 'settings') readLoginItem()

  // Agents: how an agent app adds Grip's tools (electron/agents.ts), each one copied with a click.
  let agents = $state<{ command: string; config: string } | null>(null)
  if (query.page === 'settings') invoke('agents:setup').then((s) => (agents = s))
  let copied = $state('')
  let uncopy: ReturnType<typeof setTimeout> | undefined
  async function copy(what: string, text: string) {
    await invoke('share:copy', text)
    copied = what
    clearTimeout(uncopy)
    uncopy = setTimeout(() => (copied = ''), 1500)
  }
  const finish = () => invoke('shell:finish-onboarding', atLogin, explained)

  // The record shortcut is the user's, none until they pick one: click it, type a new one (Esc keeps the
  // old one, ⌫ removes it).
  let typingKeys = $state(false)
  let keysNote = $state('') // why the last one typed can't be used
  let held = $state('') // the keys down while listening, shown as they go down
  const caps = (keys: string) => keys.match(/[⌃⌥⇧⌘]|.+/gu) ?? [] // one cap a key
  const savedKeys = $derived(symbols(shell.settings?.recordShortcut ?? '') ?? '')
  // Another app took the saved keys first (at launch): they do nothing, so nothing shows them as set.
  const taken = $derived(!!savedKeys && !!shell.settings?.recordShortcutTaken)
  const recordKeys = $derived(taken ? '' : savedKeys)

  // While the field listens, macOS's own shortcuts are off everywhere: main lets it listen only with the
  // window in front, and stops it when the window blurs, closes, or crashes.
  function listen() {
    if (typingKeys) return
    typingKeys = true
    keysNote = ''
    held = ''
    // Pressing the current one records it, not opens the picker.
    invoke('shell:shortcut', null).then((ok) => ok || (typingKeys = false))
  }
  function stopListening() {
    if (!typingKeys) return
    typingKeys = false
    keysNote = ''
    invoke('shell:shortcut', shell.settings?.recordShortcut)
  }
  // Onboarding's step listens from the moment it opens, wherever focus is in the window, until keys are set.
  function toShortcut() {
    page = 'shortcut'
    if (!recordKeys) listen()
  }
  // Away from the window, macOS's shortcuts are back: listening stops, and onboarding's step listens again on
  // the way back.
  function away() {
    held = ''
    stopListening()
  }
  function back() {
    if (page === 'shortcut' && !recordKeys) listen()
    if (page === 'settings') readLoginItem()
  }
  function stepKeys(e: KeyboardEvent) {
    if (!typingKeys) return
    if (e.type === 'keyup') held = modifiersOf(e)
    else if (page === 'shortcut') typeKeys(e) // Settings' field takes its own
  }
  function typeKeys(e: KeyboardEvent) {
    if (!typingKeys || (e.key === 'Tab' && !e.metaKey && !e.ctrlKey && !e.altKey)) return // Tab moves on
    e.preventDefault()
    if (e.key === 'Escape') return stopListening()
    if (e.key === 'Backspace' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) return void ((typingKeys = false), use(''))
    typed(e)
  }
  // Presses with ⌘ or ⌃ come from Grip instead of the page: Chromium keeps the ones macOS reserves from it.
  onMount(() => on('shell:typed', typed))
  async function typed(press: Press) {
    if (!typingKeys) return
    held = pressed(press) // each key as it goes down, the ones that make no shortcut too
    const keys = acceleratorOf(press)
    keysNote = keys === null ? `Add ⌘ or ⌃: ${held} alone types text.` : ''
    if (!keys) return // only modifiers so far, or keys that type text
    typingKeys = false
    use(keys)
  }
  // macOS's own screenshot and recording keys, one switch away: most people already reach for them.
  // Off leaves none.
  const MACOS_KEYS = 'Shift+Command+5'
  async function use(keys: string) {
    const ok = await invoke('shell:shortcut', keys)
    keysNote = !ok
      ? `Another app uses ${symbols(keys)}. Try another.`
      : ok === 'macos'
        ? `Grip takes ${symbols(keys)} over from macOS until you quit Grip.`
        : takesAppKeys(keys)
          ? `Saved. Other apps lose ${symbols(keys)} while Grip runs.`
          : ''
  }
</script>

{#snippet needBanner()}
  {#if need && status}
    {#if status[need] !== 'granted'}
      <div class="banner" role="alert">{NEED[need]}</div>
    {:else if need === 'screen'}
      <!-- Allowed, yet recording was refused: macOS applies a new grant only after a relaunch, and
           can keep a stale one after an update. -->
      <div class="banner" role="alert">
        Screen Recording is on for Grip, but macOS refused to record. <button class="link" onclick={() => invoke('shell:relaunch')}>Restart Grip</button>
        to apply it. Still refused? Turn Grip off and on again in
        <button class="link" onclick={() => invoke('recording:openPermissionSettings', 'screen')}>System Settings</button>.
      </div>
    {/if}
  {/if}
{/snippet}

{#snippet permissionList()}
  <ul class="rows">
    {#each shown.filter((r) => !folded.includes(r)) as row (row.id)}
      {@const s = status?.[row.id]}
      <li class:need={need === row.id && s !== 'granted'}>
        <span class="tile"><Icon name={row.icon} size={20} /></span>
        <div class="text">
          <div class="title">{row.title}{#if row.required}<span class="tag">Required</span>{/if}</div>
          <div class="reason">{row.reason}</div>
          {#if row.id === 'screen' && (screenNew || (s !== 'granted' && asked.includes('screen')))}
            <div class="reason">
              {screenNew ? 'macOS applies it after a restart.' : 'Turned it on? macOS applies it after a restart.'}
              <button class="link" onclick={() => invoke('shell:relaunch')}>Restart Grip</button>
            </div>
          {/if}
        </div>
        {#if s === 'granted'}
          <span class="ok"><Icon name="check" size={15} stroke={2.2} />Allowed</span>
        {:else if s === 'restricted'}
          <span class="reason">Set by your organization</span>
        {:else if s === 'notDetermined' && asking.includes(row.id)}
          <!-- macOS's prompt is up: one answer away. -->
          <button class="button ask" disabled aria-busy="true" aria-label="Waiting for your answer to macOS about {row.title}">Waiting…</button>
        {:else if s}
          <button class="button" class:ask={s === 'notDetermined'} aria-label="{s === 'notDetermined' ? 'Allow' : 'Open System Settings for'} {row.title}" onclick={() => request(row.id)}
            >{s === 'notDetermined' ? 'Allow' : 'Open System Settings'}</button
          >
        {/if}
      </li>
    {/each}
    {#if folded.length}
      <li>
        <span class="stack">{#each folded as row (row.id)}<span><Icon name={row.icon} size={15} /></span>{/each}</span>
        <div class="text">
          <div class="title">{folded.length === shown.length ? 'All permissions allowed' : `${folded.length} more allowed`}</div>
          <div class="reason">{folded.map((r) => r.title).join(', ')}</div>
        </div>
      </li>
    {/if}
  </ul>
{/snippet}

<svelte:window onkeydown={stepKeys} onkeyup={stepKeys} onblur={away} onfocus={back} />

<main class="window">
  <div class="titlebar">{#if page === 'settings'}<span class="name">Settings</span>{/if}</div>
  {#if page === 'welcome'}
    <section class="welcome">
      <img src={appIcon} alt="" width="128" height="128" />
      <h1>Welcome to Grip</h1>
      <p>Record your screen once. Grip adds the smooth cursor and the captions for you, and the zooms when you turn them on.</p>
      <button class="button primary" onclick={() => ((page = 'permissions'), setSettings({ welcomed: true }))}>Get Started</button>
    </section>
  {:else if page === 'permissions'}
    <section class="body">
      <h2>Let Grip see your screen</h2>
      <p class="lead">That is the one thing it needs. The rest is up to you.</p>
      {@render needBanner()}
      {@render permissionList()}
    </section>
    <footer>
      <!-- No way past without Screen Recording: Grip can do nothing without it. -->
      <span class="reason">{#if !screenOk}Turn on Screen Recording, and you are ready.{/if}</span>
      <button class="button primary" disabled={!screenOk} onclick={toShortcut}>Continue</button>
    </footer>
  {:else if page === 'shortcut'}
    <!-- People reach for different keys, macOS's screenshot ones among them: Grip presets none and
         waits for theirs. While it listens, the field reads as an input waiting for them: a caret,
         and each key as it goes down. -->
    <section class="welcome">
      <button class="caps" aria-label={typingKeys ? 'Recording shortcut: press your keys' : `Recording shortcut: ${recordKeys || 'none'}. Change`} onclick={listen}>
        {#if typingKeys}
          {#each caps(held) as key (key)}<kbd>{key}</kbd>{/each}
          <span class="slot"><span class="caret"></span>{#if !held}Press your shortcut{/if}</span>
        {:else if recordKeys}
          {#each caps(recordKeys) as key (key)}<kbd>{key}</kbd>{/each}
        {:else}
          <kbd class="empty">Set a shortcut</kbd>
        {/if}
      </button>
      <h1>Pick your shortcut</h1>
      <p>
        Press the keys you like to reach for. They open Grip from any app. macOS’s screenshot keys work too. Grip shares
        usage stats, never what you record. Turn it off in Settings.
      </p>
      <p class="after" role="status">
        {#if keysNote}{keysNote}
        {:else if !typingKeys && recordKeys}Saved. {recordKeys} is yours. Click the keys to change them.
        {:else if status?.accessibility && status.accessibility !== 'granted'}macOS’s own keys reach Grip with
          <button class="link" onclick={() => request('accessibility')}>Accessibility</button> on.
        {:else if typingKeys && recordKeys}Press the new keys, or Esc to keep {recordKeys}.{/if}
      </p>
    </section>
    <footer>
      <span>{#if !recordKeys}<button class="link" onclick={finish}>Skip for now</button>{/if}</span>
      <LoginSwitch bind:checked={atLogin} bind:reached={explained} keys={recordKeys} />
      <button class="button primary" disabled={!recordKeys} onclick={finish}>Continue</button>
    </footer>
  {:else}
    <section class="body scroll">
      {@render needBanner()}
      <h3>Recording</h3>
      <div class="recording">
        <ul class="rows compact">
          {#each TOGGLES as [key, title, reason], i (key)}
            <li class:current={i === previewed} onpointerenter={() => (previewed = i)} onfocusin={() => (previewed = i)}>
              <label>
                {title}
                <input type="checkbox" role="switch" aria-describedby="why-{key}" checked={!!shell.settings?.[key]} onchange={(e) => setSettings({ [key]: e.currentTarget.checked })} />
              </label>
              <span id="why-{key}" hidden>{reason}</span>
            </li>
          {/each}
        </ul>
        <figure class="preview" aria-hidden="true">
          <SettingPreview kind={TOGGLES[previewed][0]} on={!!shell.settings?.[TOGGLES[previewed][0]]} />
          <figcaption>
            <div class="title">{TOGGLES[previewed][1]}</div>
            <div class="reason">{TOGGLES[previewed][2]}</div>
          </figcaption>
        </figure>
      </div>
      <h3>Auto zoom</h3>
      <div class="zoom">
        <ul class="rows compact">
          <li>
            <label class="switch">
              <span class="text">
                <span class="title">Auto zoom</span>
                <span class="reason">Grip moves in where you click and type.</span>
              </span>
              <input type="checkbox" role="switch" checked={zooms} onchange={(e) => setSettings({ autoZoom: e.currentTarget.checked })} />
            </label>
          </li>
          <li class="pick" class:waits={!zooms}>
            <span>Style</span>
            <Segmented ariaLabel="Style" options={STYLES} value={zoomStyle.value} disabled={!zooms} onchange={(autoZoomStyle) => setSettings({ autoZoomStyle })} />
          </li>
          <li class="pick" class:waits={!zooms}>
            <span>Strength</span>
            <Segmented ariaLabel="Strength" options={STRENGTHS} value={zoomStrength.value} disabled={!zooms} onchange={(autoZoomStrength) => setSettings({ autoZoomStrength })} />
          </li>
        </ul>
        <!-- The caption alone says what a style and a strength do, so it is read out when a choice changes it. -->
        <figure class="preview">
          <SettingPreview kind="autoZoom" on={zooms} style={zoomStyle.value} strength={zoomStrength.value} />
          <figcaption aria-live="polite">
            <div class="title">{zooms ? (zoomStyle.title ?? zoomStyle.label) : 'Off'}</div>
            <div class="reason">{zooms ? `${zoomStyle.says} ${zoomStrength.says}` : 'New recordings play as you recorded them.'}</div>
          </figcaption>
        </figure>
      </div>
      <h3>Keyboard shortcuts</h3>
      <ul class="rows compact">
        <li>
          <div class="text">
            <div class="title">New recording, or finish</div>
            <!-- macOS's own shortcuts reach this field while it listens, with Accessibility on; Grip turns off the one it takes. -->
            <div class="reason" role="status">
              {keysNote ||
                (!typingKeys
                  ? taken
                    ? `Another app took ${savedKeys} first, so it does nothing. Click it to pick other keys.`
                    : recordKeys
                      ? 'Works in any app. Click it to change it.'
                      : 'Opens Grip from any app. Click to set one.'
                  : (savedKeys ? 'Press the new keys, or ⌫ to remove them. ' : 'Press the new keys. ') +
                    (status?.accessibility === 'granted' ? 'macOS’s screenshot keys work too.' : 'To use macOS’s own, allow Accessibility below.'))}
            </div>
          </div>
          <button
            class="keys"
            class:typing={typingKeys}
            class:taken={taken && !typingKeys}
            class:empty={!(typingKeys ? held : savedKeys)}
            aria-label="New recording shortcut: {taken ? `${savedKeys}, taken by another app` : recordKeys || 'none'}. Change"
            title="Click to change"
            onclick={listen}
            onkeydown={typeKeys}
            onblur={stopListening}>{typingKeys ? held || 'Type a shortcut' : savedKeys || 'Set a shortcut'}</button
          >
        </li>
        <li>
          <label class="switch">
            <span class="text">
              <span class="title">Record with ⇧⌘5</span>
              <span class="reason">Opens Grip instead of macOS’s screenshot toolbar.</span>
            </span>
            <input type="checkbox" role="switch" checked={shell.settings?.recordShortcut === MACOS_KEYS && !taken} onchange={(e) => use(e.currentTarget.checked ? MACOS_KEYS : '')} />
          </label>
        </li>
        {#each SHORTCUTS as [label, keys] (label)}
          <li>
            <div class="text"><div class="title">{label}</div></div>
            <kbd>{keys}</kbd>
          </li>
        {/each}
      </ul>
      <h3>General</h3>
      <ul class="rows compact">
        <li>
          <label class="switch">
            <span class="text">
              <span class="title">Open at login</span>
              <span class="reason">Grip waits in the menu bar, so it opens at once.</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={atLogin}
              onchange={(e) => {
                const input = e.currentTarget // macOS has the last word (held back in System Settings, or a dev run)
                invoke('shell:login-item', input.checked).then((on) => (input.checked = atLogin = on))
              }}
            />
          </label>
        </li>
        <li>
          <label class="switch">
            <span class="text">
              <span class="title">Share usage stats</span>
              <span class="reason">Like a finished recording, with your account when signed in. Never what you record.</span>
            </span>
            <input type="checkbox" role="switch" checked={shell.settings?.usageCounts !== false} onchange={(e) => setSettings({ usageCounts: e.currentTarget.checked })} />
          </label>
        </li>
      </ul>
      <h3>Agents</h3>
      <p class="note">Agent apps can list, cut, zoom, caption, export, and share your projects with Grip’s tools.</p>
      {#if agents}
        <ul class="rows compact">
          {#each [['Claude Code', agents.command], ['Other agent apps', agents.config]] as [title, code] (title)}
            <li>
              <div class="text">
                <div class="title">{title}</div>
                <pre class="code">{code}</pre>
              </div>
              <button class="button copy" onclick={() => copy(title, code)}>{copied === title ? 'Copied' : 'Copy'}</button>
            </li>
          {/each}
        </ul>
      {/if}
      <!-- Last: onboarding is where permissions come first, and an allowed one needs nothing here. -->
      <h3>Permissions</h3>
      {@render permissionList()}
    </section>
  {/if}
</main>

<style>
  :global(body) {
    background: var(--surface-frame);
  }
  .window {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
  }
  /* The window drags by its title bar only: macOS gives a drag region's scroll wheel to the window,
     so a page that drags everywhere never scrolls. */
  .titlebar {
    position: absolute;
    inset: 0 0 auto;
    height: 40px;
    -webkit-app-region: drag;
  }
  /* The window's name, in line with the traffic lights (macOS centers them at y 18, ending at x 72). */
  .name {
    display: block;
    padding-left: 84px;
    font-size: 13px;
    font-weight: 600;
    line-height: 36px;
  }
  .welcome {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 0 80px 40px;
    text-align: center;
  }
  .welcome img {
    margin-bottom: 18px;
    filter: drop-shadow(0 12px 24px rgb(0 0 0 / 0.35));
  }
  h1 {
    margin: 0 0 10px;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: -0.3px;
  }
  .welcome p {
    margin: 0 0 30px;
    font-size: 14px;
    line-height: 1.5;
    color: var(--fg-secondary);
  }
  /* The record shortcut as key caps, one per key: a click types new ones. */
  .caps {
    display: flex;
    gap: 10px;
    margin-bottom: 28px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-lg);
    background: none;
    color: var(--fg-default);
  }
  .caps kbd {
    display: grid;
    place-items: center;
    min-width: 64px;
    height: 64px;
    padding: 0 16px;
    border-radius: var(--radius-lg);
    box-shadow:
      var(--hairline),
      0 3px 0 var(--color-grey-950);
    font-size: 26px;
    font-weight: 500;
    letter-spacing: 0;
  }
  .caps:hover kbd {
    background: var(--surface-hover);
  }
  .caps .empty {
    color: var(--fg-secondary);
    font-size: 15px;
  }
  /* Listening: an input waiting for keys, ringed in the focus blue, its caret blinking like the family's. */
  .slot {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 64px;
    height: 64px;
    padding: 0 20px;
    border-radius: var(--radius-lg);
    background: var(--surface-well);
    box-shadow: inset 0 0 0 1.5px var(--brand);
    color: var(--fg-muted);
    font-size: 15px;
  }
  .caret {
    width: 2px;
    height: 24px;
    border-radius: 1px;
    background: var(--brand);
    animation: blink 1.1s steps(1) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .caret {
      animation: none;
    }
  }
  .welcome .after {
    min-height: 17px; /* a note coming and going never moves the page */
    margin: 0;
    font-size: 12px;
  }
  .body {
    flex: 1;
    margin-top: 36px; /* under the title bar: it scrolls where it shows */
    padding: 16px 40px 0;
    mask-image: linear-gradient(transparent, #000 16px); /* rows scroll away under a fade, not a cut */
    min-height: 0;
    overflow-y: auto; /* a banner and hints never push Continue off the window */
  }
  .scroll {
    overflow-y: auto;
    padding-bottom: 32px;
  }
  h2 {
    margin: 0 0 6px;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.2px;
  }
  h3 {
    margin: 26px 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--fg-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  h3:first-child {
    margin-top: 0;
  }
  .lead {
    margin: 0 0 22px;
    color: var(--fg-secondary);
    font-size: 13px;
  }
  .banner {
    margin: 14px -16px 16px; /* as wide as the list under it */
    padding: 10px 16px;
    border-radius: var(--radius-lg);
    background: color-mix(in srgb, var(--warm) 12%, transparent);
    box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--warm) 35%, transparent);
    color: var(--warm);
    font-size: 13px;
    line-height: 1.45;
  }
  .banner .link {
    color: inherit;
    font: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .rows {
    margin: 0 -16px; /* bleeds by the row padding: icons and text line up with the heading */
    padding: 0;
    list-style: none;
    overflow: hidden; /* the need marker follows the corners */
    border-radius: var(--radius-lg);
    background: var(--surface-root);
    box-shadow: var(--hairline);
  }
  .rows li {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 64px;
    padding: 12px 16px;
  }
  .rows.compact li {
    min-height: 44px;
  }
  /* Recording: short rows, and beside them a preview of the one pointed at. The row is its label.
     The rows share the preview's height, and its caption keeps room for its longest text, so pointing
     at a row never moves the page. */
  .recording,
  .zoom {
    display: grid;
    grid-template-columns: 1fr 264px;
    gap: 12px;
    margin: 0 -16px;
  }
  :is(.recording, .zoom) .rows {
    display: flex;
    flex-direction: column;
    margin: 0;
  }
  :is(.recording, .zoom) li {
    flex: 1;
  }
  .recording figcaption .reason {
    min-height: 2lh;
  }
  /* Auto zoom: its switch, then how it zooms and how far, which wait while it is off. */
  .zoom .pick {
    display: grid;
    grid-template-columns: 62px 1fr;
  }
  .pick > span {
    font-size: 13px;
    font-weight: 600;
  }
  .pick.waits > span {
    opacity: 0.4; /* as its disabled control */
  }
  .zoom figcaption .reason {
    min-height: 3lh;
  }
  .recording li {
    padding: 0;
  }
  .recording li.current {
    background: var(--surface-hover);
  }
  .switch {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 14px;
  }
  .switch .reason {
    display: block;
  }
  .recording label {
    display: flex;
    flex: 1;
    align-self: stretch;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    font-size: 13px;
    font-weight: 600;
  }
  .preview {
    margin: 0;
    padding: 6px; /* concentric: the stage's corners are the card's less this */
    border-radius: var(--radius-lg);
    background: var(--surface-root);
    box-shadow: var(--hairline);
  }
  figcaption {
    padding: 10px 6px 4px;
  }
  .rows li + li {
    box-shadow: var(--hairline-t);
  }
  .rows li.need {
    box-shadow: inset 3px 0 0 var(--warm);
  }
  .rows li + li.need {
    box-shadow: inset 3px 0 0 var(--warm), var(--hairline-t);
  }
  .tile {
    display: grid;
    place-items: center;
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: var(--radius);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    color: var(--fg-default);
  }
  /* The allowed permissions, overlapping like a stack of avatars. */
  .stack {
    display: flex;
    flex: none;
    padding-left: 8px;
  }
  .stack span {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    margin-left: -8px;
    border-radius: 50%;
    background: var(--surface-100);
    box-shadow:
      0 0 0 2px var(--surface-root),
      var(--hairline);
    color: var(--fg-default);
  }
  .text {
    flex: 1;
    min-width: 0;
  }
  .title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
  }
  .tag {
    padding: 1px 6px;
    border-radius: var(--radius-xs);
    background: var(--surface-150);
    color: var(--fg-default);
    font-size: 10.5px;
    font-weight: 600;
  }
  .reason {
    margin-top: 2px;
    font-size: 12px;
    color: var(--fg-secondary);
  }
  .note {
    margin: -2px 0 10px;
    color: var(--fg-secondary);
    font-size: 13px;
  }
  /* What to copy, in mono on a well, like a share link. */
  .code {
    margin: 6px 0 0;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    background: var(--control-track);
    box-shadow: var(--hairline);
    font-family: var(--mono);
    font-size: 12px;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere; /* a long path breaks where it must, the command's words stay whole */
    user-select: text;
  }
  .copy {
    min-width: 76px; /* Copy and Copied take the same room */
  }
  .ask {
    min-width: 88px; /* Allow and Waiting… take the same room */
  }
  .ok {
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--success);
    font-size: 13px;
    font-weight: 500;
  }
  .button {
    flex: none;
    height: 28px;
    padding: 0 14px;
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    font-size: 13px;
    font-weight: 500;
  }
  .button:hover:not(:disabled) {
    background: var(--surface-hover);
  }
  .button.primary {
    height: 32px;
    padding: 0 20px;
    background: var(--surface-inverse);
    box-shadow: none;
    color: var(--fg-inverse);
  }
  .button.primary:hover:not(:disabled) {
    background: var(--surface-inverse-hover);
  }
  .button:disabled {
    opacity: 0.4;
  }
  .button:focus-visible,
  .link:focus-visible,
  .keys:focus-visible,
  .keys.typing,
  .caps:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: 2px;
  }
  .link {
    border: 0;
    padding: 0;
    background: none;
    color: var(--fg-default);
    font-size: 12px;
    text-decoration: underline; /* same color as the text around it: the underline marks it */
    text-underline-offset: 2px;
  }
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 40px 28px;
  }
  footer .link {
    font-size: 13px;
    color: var(--fg-secondary);
  }
  input[role='switch'] {
    appearance: none;
    flex: none;
    position: relative;
    width: 32px;
    height: 19px;
    margin: 0;
    border-radius: 10px;
    background: var(--surface-200);
    box-shadow: var(--hairline);
  }
  input[role='switch']::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: var(--color-white);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
    transition: transform 180ms var(--ease-out);
  }
  input[role='switch']:checked {
    background: var(--brand);
  }
  input[role='switch']:checked::after {
    transform: translateX(13px);
    background: var(--color-white);
  }
  kbd,
  .keys {
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    background: var(--surface-100);
    box-shadow: var(--hairline);
    font: 13px var(--font);
    letter-spacing: 1px;
  }
  /* The one shortcut to change: a key cap that takes a click. */
  .keys {
    flex: none;
    border: 0;
    color: var(--fg-default);
  }
  .keys:hover {
    background: var(--surface-hover);
  }
  .keys.empty {
    color: var(--fg-secondary);
    letter-spacing: 0;
  }
  /* Saved, but another app has the keys: they do nothing. */
  .keys.taken {
    color: var(--warm);
  }
</style>
