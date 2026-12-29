<!-- Onboarding's Open at login: a switch with a face that explains itself, since a quarter of new users turned it
     off. Every press goes through at once: one that did not came across as a trick. Hovered or focused while on, it
     shows its promise, each line ticking off before Grip signs it. The first time it goes off, the promise turns into
     what that costs, with a way to keep it on; after that it just switches. Keys get the same presses and screen
     readers the reason as its description; reduced motion gets no motion. Springs move it on one frame loop that
     sleeps once nothing moves. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { list, number, t } from '../../shared/i18n.ts'
  import { EASE_GLIDE, EASE_OUT, still } from '../../ui/motion.ts'
  import { OPEN_DELAY } from '../../ui/tooltip.ts'

  // `reached`: how far it explained itself, its furthest step, for onboarding's usage counts (electron/usage.ts, EXPLAINED).
  let { checked = $bindable(true), keys, reached = $bindable('none') }: { checked?: boolean; keys: string; reached?: string } = $props()
  const STEPS = ['none', 'promise', 'signed', 'off', 'back_on', 'kept'] // on again with the switch, or with Keep it on
  const reach = (step: string) => STEPS.indexOf(step) > STEPS.indexOf(reached) && !!(reached = step)

  // ponytail: measured once, 0.13 s of CPU in 120 s across all seven processes of a Grip waiting in the menu bar.
  // Measure again when what runs while Grip waits changes (a timer, a poll).
  const cpu = $derived(number(0.001, { style: 'percent', maximumFractionDigits: 1 }))
  // The shortcut lives in Grip's process (electron/shell/recorder.ts): no Grip, no shortcut.
  const pledge = $derived([keys ? t('{keys} works after a restart', { keys }) : t('In the menu bar after a restart'), t('No window at login'), t('No Dock icon'), t('{cpu} CPU while I wait', { cpu })])
  const cost = $derived(keys ? t('After a restart, {keys} does nothing until you open Grip.', { keys }) : t('After a restart, Grip is not in the menu bar until you open it.'))
  const reason = $props.id()

  type Mood = 'plain' | 'calm' | 'alert' | 'sad' | 'sleep' | 'happy'
  let mood = $state<Mood>('plain') // plain: no face until it is first hovered or focused
  let blinking = $state(false)
  let ticked = $state(0) // promises ticked off

  let login: HTMLElement, wrap: HTMLElement, sw: HTMLButtonElement, knob: HTMLElement, face: HTMLElement, say: HTMLElement, line: HTMLElement
  let bubble: HTMLElement, pledgePane: HTMLElement, costPane: HTMLElement, roll: HTMLElement, digits: HTMLElement, sig: SVGPathElement, heart: SVGPathElement, dot: SVGEllipseElement

  type Spring = { x: number; to: number; v: number; k: number; c: number }
  const spring = (x: number, k: number, c: number): Spring => ({ x, to: x, v: 0, k, c })
  const step = (s: Spring, dt: number) => {
    s.v += (-s.k * (s.x - s.to) - s.c * s.v) * dt
    s.x += s.v * dt
  }
  const settled = (s: Spring) => Math.abs(s.x - s.to) < 0.004 && Math.abs(s.v) < 0.004
  const kt = spring(checked ? 1 : 0, 420, 22) // the knob: 1 on, 0 off
  const sc = spring(1, 380, 20) // a press squeezes it
  const lx = spring(0, 260, 24) // where its eyes look
  const ly = spring(0, 260, 24)
  const hop = spring(0, 520, 11)
  const springs = [kt, sc, lx, ly, hop]

  let explained = false // it said what turning it off costs: once is enough
  let awake = false, hovering = false, pressing = false, gone = false
  let cursor: { x: number; y: number } | null = null
  let transient: Mood | null = null, transientUntil = 0
  let openTimer: ReturnType<typeof setTimeout> | undefined, closeTimer: ReturnType<typeof setTimeout> | undefined
  const promising = () => checked && !explained // on, and never turned off: its promise still stands
  const later = (fn: () => void, ms: number) => setTimeout(() => !gone && fn(), ms)

  // What it says: one line beside the switch, crossfading through a 2px blur as the family's tooltips do.
  let lineId = 0
  let backTimer: ReturnType<typeof setTimeout> | undefined
  function swap(text: string) {
    if (line.textContent === text && !line.getAnimations().length) return
    if (still()) return void (line.textContent = text)
    const id = ++lineId
    for (const a of line.getAnimations()) a.cancel()
    const out = line.animate([{ opacity: 1, filter: 'blur(0px)', translate: '0 0' }, { opacity: 0, filter: 'blur(2px)', translate: '0 -4px' }], { duration: 110, easing: EASE_OUT, fill: 'forwards' })
    out.onfinish = () => {
      if (id !== lineId) return
      line.textContent = text
      out.cancel()
      line.animate([{ opacity: 0, filter: 'blur(2px)', translate: '0 4px' }, { opacity: 1, filter: 'blur(0px)', translate: '0 0' }], { duration: 220, easing: EASE_OUT })
    }
  }
  /** Says it for `hold` ms, then goes back to its label. */
  function speak(text: string, hold: number) {
    swap(text)
    clearTimeout(backTimer)
    backTimer = later(() => swap(t('Open at login')), hold)
  }
  function feel(m: Mood, ms: number) {
    transient = m
    transientUntil = performance.now() + ms
    later(kick, ms + 16)
    kick()
  }

  // The pointer on the switch, its words, or its card. The promise opens once the pointer rests there, or the family's
  // tooltip delay after it came, whichever is first: a pointer passing by keeps moving and opens nothing. A card closes
  // a beat after the pointer leaves; what turning it off costs stays up longer.
  const REST_MS = 100
  let enteredAt = 0
  function enter() {
    hovering = awake = true
    enteredAt = performance.now()
    clearTimeout(closeTimer)
    arm()
    kick()
  }
  function arm() {
    clearTimeout(openTimer)
    const wait = Math.min(REST_MS, enteredAt + OPEN_DELAY - performance.now())
    if (promising() && (bubble.hidden || closing)) openTimer = later(() => hovering && promising() && show(pledgePane), wait) // back while it fades: it stays
  }
  function exit() {
    hovering = false
    clearTimeout(openTimer)
    closeTimer = later(hide, pane === costPane ? 1400 : 250)
    kick()
  }
  // Keys: the promise opens at once, as a tooltip does on focus.
  function focus() {
    if (!sw.matches(':focus-visible')) return
    awake = true
    if (promising()) show(pledgePane)
    kick()
  }
  function blur() {
    if (!hovering) hide()
  }

  // Presses: each goes through at once. A press on its words counts too, as on a label.
  function down(e: PointerEvent) {
    if (e.button !== 0) return
    e.preventDefault()
    sw.focus({ focusVisible: false })
    ;(e.currentTarget as Element).setPointerCapture(e.pointerId) // a release off the switch still counts
    pressing = true
    kt.to = checked ? 0.82 : 0.18 // it gives under the press and goes on release
    kick()
  }
  function cancel() {
    if (!pressing) return
    pressing = false
    kt.to = checked ? 1 : 0
    kick()
  }
  function release() {
    if (!pressing) return
    pressing = false
    clearTimeout(openTimer)
    flip()
  }
  // Space and Enter. A pointer's click already went through on its way up.
  function key(e: MouseEvent) {
    if (e.detail === 0) flip()
  }
  const flip = () => (checked ? off() : keep())
  function set(on: boolean) {
    checked = on
    kt.to = on ? 1 : 0
    kick()
  }
  /** Off. The first time, its promise turns into what that costs. */
  function off() {
    set(false)
    if (explained) return quiet()
    explained = true
    reach('off')
    feel('sad', 1600)
    show(costPane)
    speak(t('Okay, it’s off.'), 2400)
  }
  /** On again, and glad of it the first time. */
  function keep(step = 'back_on') {
    set(true)
    hide()
    if (!reach(step)) return quiet()
    hop.v = -190
    feel('happy', 1800)
    hearts()
    speak(t('Yay! Thank you.'), 2200)
  }
  /** After that, a switch like any other: whatever it felt or said last ends with the press. */
  function quiet() {
    transient = null
    clearTimeout(backTimer)
    swap(t('Open at login'))
  }

  function hearts() {
    if (still()) return
    for (let i = 0; i < 4; i++) {
      const h = document.createElement('i')
      h.className = 'heart'
      h.textContent = '♥'
      wrap.append(h)
      const dx = (i - 1.5) * 9 + (Math.random() - 0.5) * 6
      h.animate([{ opacity: 0, transform: 'translate(0, 0) scale(0.4)' }, { opacity: 1, transform: `translate(${dx * 0.4}px, -10px) scale(1)`, offset: 0.25 }, { opacity: 0, transform: `translate(${dx}px, -34px) scale(0.8)` }], { duration: 1000, delay: i * 70, easing: EASE_OUT, fill: 'both' }).onfinish = () => h.remove()
    }
  }

  // Its cards, in the family's tooltip shell. One already up morphs into the next: the old slides off and blurs,
  // the new comes in from the other side, and the shell grows to fit. A card on its way out comes back as it was.
  let pane: HTMLElement | null = null
  let sceneId = 0
  let closing: Animation | null = null
  function show(next: HTMLElement) {
    closing?.cancel()
    closing = null
    if (bubble.hidden) {
      use(next)
      bubble.hidden = false
      if (!still()) bubble.animate([{ opacity: 0, scale: 0.935 }, { opacity: 1, scale: 1 }], { duration: 200, easing: EASE_OUT })
      return
    }
    if (next === pane) return
    const from = pane!, h0 = bubble.offsetHeight
    if (still()) return use(next)
    from.classList.add('leaving')
    use(next, from)
    bubble.animate([{ height: `${h0}px` }, { height: `${bubble.offsetHeight}px` }], { duration: 260, easing: EASE_GLIDE })
    from.animate([{ opacity: 1, translate: '0 0', filter: 'blur(0px)' }, { opacity: 0, translate: '-14px 0', filter: 'blur(2px)' }], { duration: 160, easing: EASE_OUT, fill: 'forwards' }).onfinish = (e) => {
      from.hidden = true
      from.classList.remove('leaving')
      ;(e.target as Animation).cancel()
    }
    next.animate([{ opacity: 0, translate: '14px 0', filter: 'blur(2px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0px)' }], { duration: 240, delay: 40, easing: EASE_OUT, fill: 'backwards' })
  }
  function use(next: HTMLElement, leaving?: HTMLElement) {
    pane = next
    for (const el of [pledgePane, costPane]) if (el !== leaving) el.hidden = el !== next
    if (next === pledgePane) (reach('promise'), void promise())
  }
  function hide() {
    if (bubble.hidden || closing) return
    const done = () => ((bubble.hidden = true), sceneId++, (closing = null))
    if (still()) return done()
    closing = bubble.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.935 }], { duration: 150, easing: EASE_OUT })
    closing.onfinish = done
  }

  // The promise: each line ticks off before the last has settled, the count rolls along, and Grip signs as the
  // last tick lands, so it plays as one motion with no stops. Each tick is its row's CSS (`done`); it plays once.
  const TICK_MS = 280
  // The count is a reel that never stops on the way: it speeds up on `ease-in`, passes a number at each tick, and
  // slows into the last on `ease-out`. Those two leave and arrive at 1.72 times their mean speed, so ramps this long
  // meet the steady part at its own speed, and the reel never jerks.
  const RAMP_MS = TICK_MS * 1.72
  // A row's disc blooms 60 ms after it ticks, and a rolling digit reads some 70 ms before it centers, so each number
  // centers this long after its tick, as the disc swells past full. The count kicks to its peak on that moment.
  const LAND_MS = 200
  const KICK_MS = TICK_MS - 20
  const DIGIT_PX = 20
  function reel(n: number) {
    for (const a of digits.getAnimations()) a.cancel()
    if (still()) return
    const total = 2 * RAMP_MS + (n - 2) * TICK_MS
    const frames = Array.from({ length: n + 1 }, (_, k) => ({
      translate: `0 ${-DIGIT_PX * k}px`,
      offset: k === 0 ? 0 : k === n ? 1 : (RAMP_MS + (k - 1) * TICK_MS) / total,
      easing: k === 0 ? 'ease-in' : k === n - 1 ? 'ease-out' : 'linear',
    }))
    digits.animate(frames, { duration: total, delay: LAND_MS, fill: 'both' })
  }
  // The signature: "Grip" in one stroke that swings into a heart, then the pen comes back to dot the i, and the heart
  // fills and beats. The pen keeps one pace, so each stroke's length sets its time.
  const PEN_MS = 4.6 // per unit of stroke
  function unsign() {
    for (const e of [sig, heart, dot]) for (const a of e.getAnimations()) a.cancel()
    for (const p of [sig, heart]) p.style.strokeDasharray = p.style.strokeDashoffset = `${p.getTotalLength()}`
    dot.style.scale = heart.style.fillOpacity = still() ? '1' : '0'
  }
  function sign() {
    if (still()) return void (sig.style.strokeDashoffset = heart.style.strokeDashoffset = '0')
    const pen = (p: SVGPathElement, delay: number, easing: string) => {
      const length = p.getTotalLength()
      p.animate([{ strokeDashoffset: length }, { strokeDashoffset: 0 }], { duration: length * PEN_MS, delay, easing, fill: 'forwards' })
      return delay + length * PEN_MS
    }
    const lift = pen(heart, pen(sig, 0, 'ease-in'), 'ease-out') + 140
    dot.animate([{ scale: 0 }, { scale: 1 }], { duration: 90, delay: lift, easing: EASE_OUT, fill: 'forwards' })
    const beat = lift + 170
    heart.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], { duration: 240, delay: beat, easing: EASE_OUT, fill: 'forwards' })
    heart.animate([{ scale: 1 }, { scale: 1.35, offset: 0.3 }, { scale: 0.95, offset: 0.6 }, { scale: 1.12, offset: 0.78 }, { scale: 1 }], { duration: 640, delay: beat, easing: EASE_OUT })
  }
  async function promise() {
    const id = ++sceneId
    const alive = () => id === sceneId && pane === pledgePane && !bubble.hidden && !gone
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    unsign()
    ticked = 0
    reel(pledge.length)
    for (let i = 0; i < pledge.length; i++) {
      await wait(i ? TICK_MS : RAMP_MS) // a row ticks as its number passes
      if (!alive()) return
      ticked = i + 1
      // The count kicks as each number passes, done before the next kick so one never cuts another short. Each leg
      // eases on its own, so the peak sits at 35% of the time, on the number's landing.
      if (!still())
        roll.animate([{ scale: 1, filter: 'blur(0px)', easing: EASE_OUT }, { scale: 1.22, filter: 'blur(0.5px)', offset: 0.35, easing: EASE_OUT }, { scale: 1, filter: 'blur(0px)' }], { duration: KICK_MS, delay: LAND_MS - KICK_MS * 0.35 })
    }
    await wait(260)
    if (alive()) (reach('signed'), sign()) // it stayed up long enough to read
  }

  // One frame loop that sleeps once nothing moves: the switch itself takes no CPU when left alone.
  let raf = 0, last = 0
  function kick() {
    if (!raf && !gone) ((last = performance.now()), (raf = requestAnimationFrame(frame)))
  }
  function moodAt(now: number): Mood {
    if (transient && now < transientUntil) return transient
    if (!checked) return awake ? 'sleep' : 'plain'
    if (!awake) return 'plain'
    return hovering || pressing ? 'alert' : 'calm'
  }
  function frame(now: number) {
    raf = 0
    const dt = Math.min(0.033, (now - last) / 1000)
    last = now
    const m = moodAt(now)
    sc.to = pressing ? 0.9 : 1
    const kr = knob.getBoundingClientRect(), kx = kr.left + kr.width / 2, ky = kr.top + kr.height / 2
    if (cursor && (m === 'calm' || m === 'alert')) {
      const ex = cursor.x - kx, ey = cursor.y - ky, ed = Math.hypot(ex, ey) || 1, mag = 1.3 * Math.min(1, ed / 50)
      lx.to = (ex / ed) * mag
      ly.to = (ey / ed) * mag * 0.8
    } else lx.to = ly.to = 0
    const calm = still()
    for (const s of springs) calm ? ((s.x = s.to), (s.v = 0)) : step(s, dt)
    sw.style.transform = `translateY(${hop.x.toFixed(2)}px) scale(${sc.x.toFixed(3)})`
    knob.style.transform = `translateX(${(13 * kt.x).toFixed(2)}px)`
    sw.style.setProperty('--t', Math.min(1, Math.max(0, kt.x)).toFixed(3))
    face.style.transform = `translate(${lx.x.toFixed(2)}px, ${ly.x.toFixed(2)}px)`
    if (mood !== m) mood = m
    if (springs.some((s) => !settled(s))) raf = requestAnimationFrame(frame)
  }

  onMount(() => {
    const unlisten: Array<() => void> = []
    const listen = (el: EventTarget, type: string, fn: (e: any) => void) => (el.addEventListener(type, fn), unlisten.push(() => el.removeEventListener(type, fn)))
    listen(window, 'pointermove', (e: PointerEvent) => ((cursor = { x: e.clientX, y: e.clientY }), awake && kick()))
    listen(document.documentElement, 'pointerleave', () => ((cursor = null), kick()))
    listen(login, 'pointerenter', enter) // its words, the switch, and its card, so the pointer may move onto the card
    listen(login, 'pointerleave', exit)
    listen(login, 'pointermove', () => hovering && arm())
    for (const el of [sw, say]) {
      listen(el, 'pointerdown', down)
      listen(el, 'pointerup', release)
      listen(el, 'pointercancel', cancel)
    }
    // Now and then it blinks, sometimes twice.
    let blinker: ReturnType<typeof setTimeout>
    const blink = () =>
      (blinker = later(() => {
        if ((mood === 'calm' || mood === 'alert') && !still()) {
          blinking = true
          later(() => (blinking = false), 110)
          if (Math.random() < 0.3) later(() => ((blinking = true), later(() => (blinking = false), 100)), 240)
        }
        blink()
      }, 2200 + Math.random() * 3000))
    blink()
    frame((last = performance.now())) // the knob where `checked` puts it, before the first paint
    return () => {
      gone = true
      cancelAnimationFrame(raf)
      clearTimeout(blinker)
      for (const fn of unlisten) fn()
    }
  })
</script>

<div class="login" bind:this={login}>
  <span class="say" bind:this={say} aria-live="polite"><span bind:this={line}>{t('Open at login')}</span></span>
  <div class="wrap" bind:this={wrap}>
    <button class="sw" bind:this={sw} role="switch" aria-checked={checked} aria-label={t('Open at login')} aria-describedby={reason} data-mood={mood} onclick={key} onfocus={focus} onblur={blur}>
      <span class="knob" bind:this={knob}><span class="face" class:blink={blinking} bind:this={face}><i class="eye l"></i><i class="eye r"></i></span></span>
    </button>
    <!-- Its cards show what its description says. Keys reach "Keep it on" by pressing the switch itself. -->
    <div class="bubble" bind:this={bubble} aria-hidden="true" hidden>
      <div class="pane" bind:this={pledgePane}>
        <div class="bhead">
          <span>{t('My promise')}</span>
          <b class="count"
            ><span class="roll" bind:this={roll}
              ><span class="digits" bind:this={digits} style:translate="0 {-DIGIT_PX * ticked}px">{#each Array(pledge.length + 1) as _, n (n)}<span>{n}</span>{/each}</span></span
            >/{pledge.length}</b
          >
        </div>
        <ul class="pledge">
          {#each pledge as words, i (i)}
            <li class:done={i < ticked}>
              <svg class="tick" viewBox="0 0 12 12"
                ><circle class="halo" cx="6" cy="6" r="6" /><circle class="ring" cx="6" cy="6" r="5.4" /><circle class="disc" cx="6" cy="6" r="6" /><path d="M3.6 6.2 5.3 7.8 8.5 4.4" /></svg
              >{words}
            </li>
          {/each}
        </ul>
        <div class="sign">
          <span>{t('Signed,')}</span>
          <!-- The hand is upright, slanted by its group; the heart and the dot sit where the slant puts the tail's end
               (50, 18.5) and the i's top (27.4, 7.6). -->
          <svg class="sig" viewBox="-2 0 66 30"
            ><g transform="translate(5 0) skewX(-14)"
              ><path
                bind:this={sig}
                d="M15 5.5C13.5 2.8 9.5 1.8 6.6 3.6 3.2 5.8 1.8 11 2.6 15 3.4 19 6.8 21 10.2 20.2 13.4 19.4 15.2 16.4 15.5 13.4C15.7 11.6 13.5 11 11.2 12.6 13.5 12.4 16.5 12.4 18.6 12.2C19.6 12 20 10.6 21 10.6 22 10.6 22.6 11.6 22.6 13 22.6 15.6 22.2 18 22.6 19.4C23 20.6 25 19.6 26.8 12.2 26.2 14.6 25.8 17.4 26.1 19 26.4 20.6 28.4 20 29.6 17.8C30.3 16.4 30.9 14 31.3 12 31 17 30.6 23 30.2 28C30.4 24 30.8 18 31.2 15.4 32.2 12.2 36.6 11.2 37.6 13.8 38.6 16.6 35.6 20.4 31.6 19.2C37 20.4 45 20.4 50 18.5"
              /></g
            ><g transform="translate(50.39 18.5) rotate(-8)"
              ><path class="heart" bind:this={heart} d="M0 0C-2.6-2-4-4-3.4-5.8-2.8-7.6-.4-7.6 0-5.4 .4-7.6 2.8-7.6 3.4-5.8 4-4 2.6-2 0 0Z" /></g
            ><ellipse class="dot" bind:this={dot} cx="30.51" cy="7.6" rx="0.8" ry="0.8" /></svg
          >
        </div>
      </div>
      <div class="pane" bind:this={costPane} hidden>
        <div class="bhead"><span>{t('Off at login')}</span></div>
        <p class="why">{cost}</p>
        <div class="bfoot">{t('On, I wait in the menu bar at {cpu} CPU.', { cpu })}</div>
        <button class="keep" tabindex="-1" onclick={() => keep('kept')}>{t('Keep it on')}</button>
      </div>
    </div>
  </div>
  <span class="reason" id={reason}>{checked ? list(pledge) : cost}</span>
</div>

<style>
  /* Beside Continue, which sets it as onboarding ends. */
  .login {
    margin: 0 24px 0 auto;
    display: flex;
    align-items: center;
    color: var(--fg-secondary);
    font-size: 13px;
  }
  /* Its words press it, as a label does, up to the switch with no gap between. */
  .say {
    padding-right: 10px;
    white-space: nowrap; /* its words grow to the left: the switch stays put */
    cursor: pointer;
  }
  .say span {
    display: inline-block;
  }
  .wrap {
    position: relative;
    width: 32px;
    height: 19px;
  }
  /* The track fills with blue as the knob goes, so a knob held halfway sits on a half-blue track. */
  .sw {
    --t: 1;
    position: absolute;
    inset: 0;
    padding: 0;
    border: 0;
    border-radius: 10px;
    background: color-mix(in srgb, var(--brand) calc(var(--t) * 100%), var(--surface-200));
    box-shadow: var(--hairline);
  }
  .sw:focus-visible {
    outline: 2px solid var(--brand);
    outline-offset: 2px;
  }
  .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 15px;
    height: 15px;
    border-radius: 50%;
    background: var(--color-white);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
  }
  .face {
    position: absolute;
    inset: 0;
  }

  /* Its eyes: none until the pointer first comes close, then each mood draws them its own way. */
  .eye {
    position: absolute;
    top: 5.6px;
    width: 2.4px;
    height: 3.4px;
    border-radius: 50%;
    background: var(--color-grey-900);
    transform-origin: 50% 60%;
    transition: transform 70ms var(--ease-out);
  }
  .eye.l {
    left: 3.9px;
  }
  .eye.r {
    left: 8.7px;
  }
  .sw[data-mood='plain'] .eye {
    transform: scaleY(0);
  }
  .face.blink .eye {
    transform: scaleY(0.12);
  }
  .sw[data-mood='alert'] .eye {
    top: 5.1px;
    width: 2.8px;
    height: 3.9px;
  }
  .sw[data-mood='sad'] .eye {
    top: 6.4px;
    width: 3.4px;
    height: 1.3px;
    border-radius: 1px;
  }
  .sw[data-mood='sad'] .eye.l {
    rotate: -22deg;
  }
  .sw[data-mood='sad'] .eye.r {
    rotate: 22deg;
  }
  .sw:is([data-mood='sleep'], [data-mood='happy']) .eye {
    width: 3.4px;
    height: 1.9px;
    border: 0 solid var(--color-grey-900);
    background: none;
  }
  .sw[data-mood='sleep'] .eye {
    top: 6px;
    border-bottom-width: 1.2px;
    border-radius: 0 0 2px 2px;
  }
  .sw[data-mood='happy'] .eye {
    top: 5.4px;
    border-top-width: 1.2px;
    border-radius: 2px 2px 0 0;
  }
  .wrap > :global(.heart) {
    position: absolute;
    top: -2px;
    left: 19px;
    color: var(--brand-text);
    font-size: 10px;
    font-style: normal;
    line-height: 1;
    pointer-events: none;
  }

  /* Its cards, in the family's tooltip shell over the switch. The pointer may move onto one: it is part of the switch. */
  .bubble {
    position: absolute;
    right: -10px;
    bottom: calc(100% + 12px);
    width: 196px;
    padding: 8px 10px 9px;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: var(--surface-150);
    box-shadow: var(--shadow-pop);
    transform-origin: calc(100% - 26px) 100%;
  }
  .pane:global(.leaving) {
    position: absolute;
    top: 8px;
    right: 10px;
    left: 10px;
  }
  .bhead {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: var(--fg-default);
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
  }
  .bhead b {
    font: 500 12px/16px var(--mono);
  }
  /* The count rolls like an odometer: its digits stand in a column that slides up, faded at the edges. */
  .count {
    display: flex;
  }
  .roll {
    height: 20px;
    margin: -2px 0;
    overflow: hidden;
    mask-image: linear-gradient(transparent, #000 25%, #000 75%, transparent);
  }
  .digits {
    display: block;
  }
  .digits span {
    display: block;
    line-height: 20px;
  }
  .bfoot {
    color: var(--fg-secondary);
    font-size: 11.5px;
  }
  .why {
    margin: 6px 0 3px;
    color: var(--fg-default);
    font-size: 12px;
    line-height: 16px;
  }
  .keep {
    width: 100%;
    height: 26px;
    margin-top: 8px;
    border: 0;
    border-radius: var(--radius-sm);
    background: var(--surface-inverse);
    color: var(--fg-inverse);
    font-size: 12px;
    font-weight: 500;
  }
  .keep:hover {
    background: var(--surface-inverse-hover);
  }
  .reason {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .pledge {
    margin: 8px 0 4px;
    padding: 0;
    list-style: none;
  }
  .pledge li {
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 19px;
    color: var(--fg-muted);
    font-size: 12px;
    line-height: 1.3;
  }
  /* A tick: the ring gives, a blue disc blooms out of it and settles, the check draws itself, and a halo ripples
     away as the row lights up. Each part starts before the one before it ends. */
  .pledge li.done {
    color: var(--fg-default);
    animation: lit 320ms var(--ease-out) 120ms backwards;
  }
  .tick {
    flex: none;
    width: 12px;
    height: 12px;
    overflow: visible;
  }
  .tick circle {
    transform-box: fill-box;
    transform-origin: center;
  }
  .ring {
    fill: none;
    stroke: var(--border-strong);
    stroke-width: 1.2;
  }
  .disc {
    fill: var(--brand);
    transform: scale(0);
  }
  .halo {
    fill: none;
    stroke: var(--brand-text);
    stroke-width: 1;
    opacity: 0;
  }
  .tick path {
    fill: none;
    stroke: var(--color-white);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 9;
    stroke-dashoffset: 9;
  }
  .done .ring {
    animation: give 300ms var(--ease-out);
  }
  .done .disc {
    transform: none;
    animation: bloom 460ms var(--ease-out) 60ms backwards;
  }
  .done .halo {
    animation: ripple 640ms var(--ease-out) 140ms;
  }
  .done .tick path {
    stroke-dashoffset: 0;
    animation: draw 260ms var(--ease-out) 170ms backwards;
  }
  @keyframes lit {
    from {
      color: var(--fg-muted);
    }
  }
  @keyframes give {
    40% {
      transform: scale(0.8);
    }
  }
  @keyframes bloom {
    0% {
      transform: scale(0);
    }
    55% {
      transform: scale(1.2);
    }
    80% {
      transform: scale(0.94);
    }
    100% {
      transform: scale(1);
    }
  }
  @keyframes ripple {
    from {
      opacity: 0.7;
      transform: scale(1);
    }
    to {
      opacity: 0;
      transform: scale(2);
    }
  }
  @keyframes draw {
    from {
      stroke-dashoffset: 9;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pledge * {
      animation: none !important;
    }
  }
  .sign {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    margin-top: 4px;
    padding-top: 6px;
    box-shadow: var(--hairline-t);
    color: var(--fg-secondary);
    font-size: 11.5px;
  }
  /* Its baseline sits on the text's; the G and the p's tail reach into the padding above and below. */
  .sig {
    display: block;
    width: 66px;
    height: 30px;
    margin: -6px 0 -6.5px -2px;
    overflow: visible;
  }
  .sig path {
    fill: none;
    stroke: var(--brand-text);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .sig .heart {
    fill: var(--brand-text);
  }
  .sig .heart,
  .dot {
    transform-box: fill-box;
    transform-origin: center;
  }
  .dot {
    fill: var(--brand-text);
    rotate: -40deg;
  }
</style>
