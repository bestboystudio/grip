// The recording shell's one state: which phase the flow is in, from the toolbar alone to the save after
// a recording, and the few flags beside it. Pure: no electron imports, so node:test can run it.
// Contract with the renderers (shell:state `phase`): what each window shows comes from this alone.
//
// Every input is an event, and every event is legal in every phase: it changes the state, or it is a
// no-op the shell logs. electron/shell/recorder.ts derives the windows, shortcuts, and Esc from the state
// (apply) and runs the effects: the engine calls, a question, an alert, onboarding.
//
//   idle -> toolbar | picking -> counting -> launching -> starting -> recording -> stopping -> finishing -> idle
//   launching: shell:start sent, the engine not starting yet. finishing: the engine idle, project.json being
//   written. failed: an alert is up; the picker comes back once it closes.
//   idle | toolbar | picking <-> presenting: one display to draw on while the screen is shared, frozen, blank,
//   or live. No take starts from it: its bar goes back to the toolbar first.
//
// Esc means one thing per phase: a frame drag ends the drag (the next Esc closes the picker); picking closes
// the picker; a countdown goes back to the picker; launching and starting cancel the take; recording turns
// the pen off and does nothing else, since Esc is a common key in the apps being recorded. Presenting, it
// closes the presentation, but not while the screen under it has the mouse (`through`): Esc is the app's then.
import { DRAW_FADE, DRAW_HOLD } from '../../src/engine/overlays/drawings.ts'
import type { Mode } from './url.ts'
import type { RecState } from '../../native/index.d.ts'

export type PhaseKind = 'idle' | 'toolbar' | 'picking' | 'presenting' | 'counting' | 'launching' | 'starting' | 'recording' | 'stopping' | 'finishing' | 'failed'

/** The phase as the renderers see it (shell:state `phase`). `drag`: a frame drag moved the pointer while
 *  picking. `paused`: a recording on hold. `slow`: launching or starting for over 10 s, or stopping or
 *  finishing for over 20 s, so the widget says so. */
export type PhaseView = { kind: PhaseKind; drag?: boolean; paused?: boolean; slow?: boolean }

/** What a take records, resolved once from shell:start: the area kept as a dim backdrop (relative to its
 *  display), the display the pen draws on (null: an iPhone), the display its controls and result card show
 *  on, and where the toolbar was, whose place the controls take. */
export type Take = {
  area: { display: number; rect: { x: number; y: number; w: number; h: number } } | null
  display: number | null
  home: number | null
  at: { x: number; y: number; width: number; height: number } | null
}
/** What a presentation opens on: its display as it is that moment, or the live screen. */
export type Backdrop = 'frozen' | 'live'
/** The picker as it was before a countdown: Esc, a cancel, or a failure puts it back. */
export type Picker = { kind: 'toolbar' } | { kind: 'picking'; mode: Mode; drag: boolean }
/** A take on its way: since when, whether it takes long, a Finish held until it records, and where it goes back. */
type Opening = { since: number; slow: boolean; stop: boolean; take: Take; back: Picker }
type Saving = { since: number; slow: boolean; take: Take }

export type Phase =
  | { kind: 'idle' }
  | { kind: 'toolbar' } // the toolbar alone, nothing frozen
  | { kind: 'picking'; mode: Mode; drag: boolean } // drag: a frame drag moved the pointer (section 8 of the spec)
  | { kind: 'presenting'; display: number; start: Backdrop; through: boolean } // through: the screen under it has the mouse and the keys
  | { kind: 'counting'; from: 'overlay' | 'toolbar'; back: Picker }
  | ({ kind: 'launching' } & Opening)
  | ({ kind: 'starting' } & Opening)
  | { kind: 'recording'; paused: boolean; drawing: boolean; ink: number; asking: boolean; take: Take } // ink: strokes fade out until then (ms); asking: Delete asks
  | ({ kind: 'stopping' } & Saving)
  | ({ kind: 'finishing' } & Saving)
  | { kind: 'failed'; title: string; message: string; back: Picker | { kind: 'idle' } }

/** idle: off; true: the user asked for the recording controls; false: they hid them for this take. */
type Controls = boolean | null

export type State = {
  phase: Phase
  /** The engine's state as it last said. */
  engine: RecState
  controls: Controls
  /** settings.showWidget: the controls show for a take unless the user hid them. */
  showWidget: boolean
  /** The Mac is locked: none of our floating windows shows; the recording goes on. */
  locked: boolean
  /** A quit is decided: no new take, and a take given up goes to idle, not back to the picker. */
  quitting: boolean
  /** A permission lost while recording, for onboarding to fix once the take is over. */
  need: string | null
}

export const initial: State = { phase: { kind: 'idle' }, engine: 'idle', controls: null, showWidget: true, locked: false, quitting: false, need: null }

export type Command = 'stop' | 'pause' | 'resume' | 'toggle-pause' | 'cancel' | 'restart' | 'delete'

export type Event =
  | { type: 'open'; mode: Mode | null } // showPicker: the toolbar alone (null) or a pick; in a take, the controls
  | { type: 'record'; mode: Mode } // the record shortcut or the menu bar icon: a pick, or what the controls would do
  | { type: 'pick'; mode: Mode | null } // the toolbar's modes (shell:pick)
  | { type: 'close' } // closePicker: what the user asked for opens below the picker
  | { type: 'present'; display: number; start: Backdrop } // the toolbar's Present, or Grip opened while the screen is shared
  | { type: 'through'; on: boolean } // presenting: the live screen with no tool, off the bar
  | { type: 'escape' }
  | { type: 'drag'; on: boolean } // shell:dragging
  | { type: 'countdown'; on: boolean; from: 'overlay' | 'toolbar' }
  | { type: 'start'; take: Take; req: unknown }
  | { type: 'engine'; state: RecState; saving: boolean } // saving: project.json is being written
  | { type: 'finished' } // project.json written
  | { type: 'fail'; title: string; message: string; permission?: string }
  | { type: 'dismissed' } // the failure's alert closed
  | { type: 'command'; cmd: Command }
  | { type: 'answer'; delete: boolean } // the Delete question
  | { type: 'draw'; on?: boolean }
  | { type: 'controls'; shown: Controls } // hidden by the user, asked for, or back to the setting
  | { type: 'settings'; showWidget: boolean }
  | { type: 'display' } // the display arrangement changed
  | { type: 'gone' } // an overlay's page crashed
  | { type: 'lock'; on: boolean }
  | { type: 'quit'; on: boolean }
  | { type: 'tick' } // a deadline of due() passed

export type Call = 'stop' | 'cancel' | 'pause' | 'resume' | 'restart'
export type Effect =
  | { call: 'start'; req: unknown }
  | { call: Call }
  | { send: 'end-drag' } // the overlays end the drag in flight
  | { ask: 'delete' }
  | { alert: string; detail: string; dismiss?: true } // dismiss: send `dismissed` once it closes
  | { onboarding: string } // the permission to fix

/** launching or starting this long: the controls say it takes long. */
export const SLOW = 10_000
/** launching or starting this long fails the take; stopping or finishing this long says it takes long. */
export const GIVE_UP = 20_000
/** Strokes drawn before the pen went off fade out on screen for this long. */
const INK = (DRAW_HOLD + DRAW_FADE) * 1000

const IDLE = { kind: 'idle' } as const
const TAKE: PhaseKind[] = ['launching', 'starting', 'recording', 'stopping', 'finishing']
/** A take: from shell:start until its project is written, or it is given up. */
export const inTake = (p: Phase): p is Extract<Phase, { take: Take }> => TAKE.includes(p.kind)
export const takeOf = (p: Phase): Take | null => (inTake(p) ? p.take : null)
/** The toolbar is on screen: alone, picking with no frame drag moving (8.5), or counting down on itself (a
 *  device or a window picked from its menus). */
export const toolbarShown = (p: Phase) => p.kind === 'toolbar' || (p.kind === 'picking' && !p.drag) || (p.kind === 'counting' && p.from === 'toolbar')
/** The picker is open: the toolbar belongs on screen, even while a drag or an overlay's countdown hides it. */
export const pickerOpen = (p: Phase) => p.kind === 'toolbar' || p.kind === 'picking' || p.kind === 'counting'
/** The recording controls are on screen. */
export const widgetShown = (s: State) => inTake(s.phase) && (s.controls ?? s.showWidget)
/** Esc is ours (a global shortcut): see the header. The shell also leaves it while a menu is open or an
 *  overlay's field has the keyboard. */
export const escWanted = (p: Phase) => (p.kind === 'presenting' && !p.through) || p.kind === 'picking' || p.kind === 'counting' || p.kind === 'launching' || p.kind === 'starting' || (p.kind === 'recording' && p.drawing)
/** The pause, delete, and pen shortcuts. */
export const takeKeys = (p: Phase) => p.kind === 'launching' || p.kind === 'starting' || p.kind === 'recording'
/** The camera bubble and speaker notes: while picking and recording. */
export const helpersShown = (p: Phase) => p.kind !== 'idle' && p.kind !== 'presenting' && p.kind !== 'finishing' && p.kind !== 'failed'
/** The picker's mode, kept through its countdown. */
export const modeOf = (p: Phase): Mode | null => (p.kind === 'picking' ? p.mode : (p.kind === 'counting' || p.kind === 'launching') && p.back.kind === 'picking' ? p.back.mode : null)

/** What the overlays are: the picker (one per display, frozen, taking the mouse), the click-through backdrop
 *  of a recording (the dim around its area, the pen, strokes fading out), the one display presented on, or closed. */
export function overlaysFor(p: Phase): 'none' | 'picker' | 'backdrop' | 'present' {
  if (p.kind === 'presenting') return 'present'
  const picker = (b: Picker) => (b.kind === 'picking' && b.mode !== 'device' ? 'picker' : 'none')
  if (p.kind === 'picking') return picker(p)
  if (p.kind === 'counting' || p.kind === 'launching') return picker(p.back)
  if (p.kind === 'starting' || p.kind === 'stopping') return p.take.area ? 'backdrop' : 'none'
  if (p.kind === 'recording') return p.take.area || p.drawing || p.ink ? 'backdrop' : 'none'
  return 'none'
}

export function view(s: State): PhaseView {
  const p = s.phase
  return {
    kind: p.kind,
    ...(p.kind === 'picking' && p.drag && { drag: true }),
    ...(p.kind === 'recording' && p.paused && { paused: true }),
    ...('slow' in p && p.slow && { slow: true }),
  }
}

/** When the state next changes by itself (a `tick` then): a take slow to start or save, or ink done fading. */
export function due(s: State): number | null {
  const p = s.phase
  if (p.kind === 'launching' || p.kind === 'starting') return p.since + (p.slow ? GIVE_UP : SLOW)
  if ((p.kind === 'stopping' || p.kind === 'finishing') && !p.slow) return p.since + GIVE_UP
  if (p.kind === 'recording' && p.ink) return p.ink
  return null
}

type Result = { state: State; effects: Effect[] }

export function reduce(s: State, e: Event, now: number): Result {
  const r = step(s, e, now)
  // A permission lost while recording is fixed once the take is over: onboarding over the recording would
  // tear its controls down (O4).
  const need = r.state.need
  return need && !inTake(r.state.phase) ? { state: { ...r.state, need: null }, effects: [...r.effects, { onboarding: need }] } : r
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const recording = (take: Take, paused = false): Phase => ({ kind: 'recording', paused, drawing: false, ink: 0, asking: false, take })
const penOff = (p: Extract<Phase, { kind: 'recording' }>, now: number): Phase => ({ ...p, drawing: false, ink: now + INK })

function step(s: State, e: Event, now: number): Result {
  const p = s.phase
  const none: Result = { state: s, effects: [] }
  const to = (phase: Phase, ...effects: Effect[]): Result => (same(phase, p) && !effects.length ? none : { state: { ...s, phase }, effects })
  const set = (patch: Partial<State>, ...effects: Effect[]): Result => ({ state: { ...s, ...patch }, effects })
  /** Where a take given up before it records goes: the picker it came from, or nothing once Grip quits. */
  const back = (b: Picker | { kind: 'idle' }): Phase => (s.quitting ? IDLE : b)
  const picks = p.kind === 'toolbar' || (p.kind === 'picking' && !p.drag)

  switch (e.type) {
    case 'open':
      if (inTake(p)) return s.controls === true ? none : set({ controls: true })
      // Counting down, mid-drag, an alert up, or presenting: the picker would open under or over it.
      if (p.kind === 'counting' || p.kind === 'failed' || p.kind === 'presenting' || (p.kind === 'picking' && p.drag)) return none
      return to(e.mode === null ? { kind: 'toolbar' } : { kind: 'picking', mode: e.mode, drag: false })
    case 'record':
      if (p.kind === 'idle' || p.kind === 'toolbar') return to({ kind: 'picking', mode: e.mode, drag: false })
      if (p.kind === 'presenting') return to(IDLE) // the way out when Esc is the app's
      if (!inTake(p)) return none // picking already, mid-drag, counting down, or an alert up
      if (!widgetShown(s)) return set({ controls: true }) // the way back to hidden controls
      // What the controls would do (O6): Finish, Cancel before it records, nothing while it saves.
      if (p.kind === 'recording') return step(s, { type: 'command', cmd: 'stop' }, now)
      if (p.kind === 'launching' || p.kind === 'starting') return step(s, { type: 'command', cmd: 'cancel' }, now)
      return none
    case 'present':
      return p.kind === 'idle' || picks ? to({ kind: 'presenting', display: e.display, start: e.start, through: false }) : none
    case 'through':
      return p.kind === 'presenting' && p.through !== e.on ? to({ ...p, through: e.on }) : none
    case 'pick':
      if (!picks && p.kind !== 'presenting') return none // D18: never once a take is on its way
      return to(e.mode === null ? { kind: 'toolbar' } : { kind: 'picking', mode: e.mode, drag: false })
    case 'close':
      return p.kind === 'toolbar' || p.kind === 'picking' || p.kind === 'presenting' || p.kind === 'counting' || p.kind === 'failed' ? to(IDLE) : none
    case 'escape':
      if (p.kind === 'picking' && p.drag) return to({ ...p, drag: false }, { send: 'end-drag' })
      if (p.kind === 'picking' || p.kind === 'toolbar' || p.kind === 'presenting') return to(IDLE)
      if (p.kind === 'counting') return to(back(p.back))
      if (p.kind === 'launching' || p.kind === 'starting') return to(back(p.back), { call: 'cancel' }) // D1
      if (p.kind === 'recording' && p.drawing) return to(penOff(p, now))
      return none
    case 'drag':
      return p.kind === 'picking' ? to({ ...p, drag: e.on }) : none
    case 'countdown':
      if (e.on) return picks ? to({ kind: 'counting', from: e.from, back: p }) : none
      return p.kind === 'counting' ? to(back(p.back)) : none
    case 'start': {
      // One take at a time, from the picker only (D11): a second start is an error the shell logs.
      const from = p.kind === 'counting' ? p.back : picks ? p : null
      if (!from) return none
      if (s.quitting) return to(IDLE) // a countdown that ended into a quit: nothing starts
      return { state: { ...s, controls: null, phase: { kind: 'launching', since: now, slow: false, stop: false, take: e.take, back: from } }, effects: [{ call: 'start', req: e.req }] }
    }
    case 'engine':
      return engine(s, e.state, e.saving, now)
    case 'finished':
      return p.kind === 'stopping' || p.kind === 'finishing' ? to(IDLE) : none
    case 'fail': {
      const say: Effect = { alert: e.title, detail: e.message }
      const opening = p.kind === 'launching' || p.kind === 'starting'
      if (inTake(p) && !opening) {
        if (e.permission) return set({ need: e.permission }) // O4: the recording goes on
        return p.kind === 'finishing' ? to(IDLE, say) : set({}, say) // a save that failed ends the take
      }
      const stop: Effect[] = opening ? [{ call: 'cancel' }] : []
      if (e.permission) return to(IDLE, ...stop, { onboarding: e.permission }) // the picker goes before onboarding shows
      if (p.kind === 'failed') return none // the first failure's alert is up
      // Back to the picker it came from once the alert closes (D8); after Finish, to the toolbar alone.
      const was = opening ? (p.stop ? ({ kind: 'toolbar' } as const) : p.back) : p.kind === 'counting' ? p.back : p.kind === 'picking' ? { ...p, drag: false } : p.kind === 'toolbar' ? p : IDLE
      return to({ kind: 'failed', title: e.title, message: e.message, back: back(was) as Picker | typeof IDLE }, ...stop, { ...say, dismiss: true })
    }
    case 'dismissed':
      return p.kind === 'failed' ? to(back(p.back)) : none
    case 'command':
      return command(s, e.cmd, now)
    case 'answer':
      if (p.kind !== 'recording' || !p.asking) return none // it ended meanwhile
      return to({ ...p, asking: false }, ...(e.delete ? [{ call: 'cancel' } as const] : []))
    case 'draw': {
      if (p.kind !== 'recording') return none
      const on = e.on ?? !p.drawing
      if (on === p.drawing || (on && (p.paused || p.take.display === null))) return none // no pen for an iPhone
      return to(on ? { ...p, drawing: true } : penOff(p, now))
    }
    case 'controls':
      return !inTake(p) || e.shown === s.controls ? none : set({ controls: e.shown })
    case 'settings':
      // D19: the setting applies at once, mid-take too, over a hide.
      return e.showWidget === s.showWidget ? none : set({ showWidget: e.showWidget, controls: null })
    case 'display':
    case 'gone':
      // A countdown on a display that moved or whose overlay is gone counts on nothing (D14); a drag on a
      // destroyed overlay never sends its end.
      if (p.kind === 'counting' && p.from === 'overlay') return to(back(p.back))
      if (p.kind === 'presenting') return to(IDLE) // its display moved, or its page went with what was drawn
      return p.kind === 'picking' ? to({ ...p, drag: false }) : none
    case 'lock':
      if (e.on === s.locked) return none
      // A countdown would start on a locked screen.
      return set({ locked: e.on, phase: e.on && p.kind === 'counting' ? back(p.back) : p })
    case 'quit':
      return e.on === s.quitting ? none : set({ quitting: e.on })
    case 'tick':
      if (p.kind === 'launching' || p.kind === 'starting') {
        if (now - p.since >= GIVE_UP) return step(s, { type: 'fail', title: 'Grip couldn’t start recording.', message: 'It took too long to start. Try again, or record without the camera or microphone.' }, now) // D4
        return p.slow || now - p.since < SLOW ? none : to({ ...p, slow: true })
      }
      if (p.kind === 'stopping' || p.kind === 'finishing') return p.slow || now - p.since < GIVE_UP ? none : to({ ...p, slow: true })
      return p.kind === 'recording' && p.ink && now >= p.ink ? to({ ...p, ink: 0 }) : none
  }
}

/** The engine moved to `state`; `saving`: a finished recording's project.json is being written. */
function engine(s: State, state: RecState, saving: boolean, now: number): Result {
  const p = s.phase
  const at = (phase: Phase, ...effects: Effect[]): Result => ({ state: { ...s, engine: state, phase }, effects })
  const keep = (): Result => (state === s.engine ? { state: s, effects: [] } : at(p))
  switch (state) {
    case 'starting':
      return p.kind === 'launching' ? at({ ...p, kind: 'starting' }) : keep() // recording: a restart opens the take again
    case 'recording':
    case 'paused': {
      const paused = state === 'paused'
      if (p.kind === 'launching' || p.kind === 'starting') {
        // A Finish held while it started goes now.
        return p.stop ? at({ kind: 'stopping', since: now, slow: false, take: p.take }, { call: 'stop' }) : at(recording(p.take, paused))
      }
      if (p.kind === 'recording') return at(paused && p.drawing ? penOff({ ...p, paused }, now) : { ...p, paused })
      if (p.kind === 'stopping') return at(recording(p.take, paused)) // the stop did not take: the controls come back
      if (inTake(p)) return keep()
      // A take given up (Esc, Cancel, a failure) that the engine opened anyway: it goes too.
      return state === s.engine ? { state: s, effects: [{ call: 'cancel' }] } : at(p, { call: 'cancel' })
    }
    case 'stopping':
      return p.kind === 'recording' ? at({ kind: 'stopping', since: now, slow: false, take: p.take }) : keep()
    case 'idle':
      if (p.kind === 'starting') return at(p.back) // the start failed or was cancelled: its rejection says which
      if (p.kind === 'recording') return at(IDLE) // a restart that failed ends the take (N1)
      if (p.kind === 'stopping') return at(saving ? { ...p, kind: 'finishing' } : IDLE)
      if (p.kind === 'finishing' && !saving) return at(IDLE)
      return keep()
  }
}

function command(s: State, cmd: Command, now: number): Result {
  const p = s.phase
  const none: Result = { state: s, effects: [] }
  const call = (c: Call): Result => ({ state: s, effects: [{ call: c }] })
  const opening = p.kind === 'launching' || p.kind === 'starting'
  switch (cmd) {
    case 'stop':
      if (opening) return p.stop ? none : { state: { ...s, phase: { ...p, stop: true } }, effects: [] } // held until it records
      // One stop: a second one, or a click while it saves, does nothing (O6).
      return p.kind === 'recording' ? { state: { ...s, phase: { kind: 'stopping', since: now, slow: false, take: p.take } }, effects: [{ call: 'stop' }] } : none
    case 'cancel':
    case 'delete':
      // Nothing is recorded yet: no question. Cancel wins over a held Finish.
      if (opening) return { state: { ...s, phase: s.quitting ? IDLE : p.back }, effects: [{ call: 'cancel' }] }
      if (p.kind !== 'recording') return none
      if (cmd === 'cancel') return call('cancel') // the controls asked already
      // Delete asks once, however often the shortcut repeats while the question is up.
      return p.asking ? none : { state: { ...s, phase: { ...p, asking: true } }, effects: [{ ask: 'delete' }] }
    case 'pause':
    case 'resume':
    case 'toggle-pause': {
      if (p.kind !== 'recording') return none // D17: the engine takes these only while it records
      const pause = cmd === 'pause' || (cmd === 'toggle-pause' && !p.paused)
      return pause === p.paused ? none : call(pause ? 'pause' : 'resume')
    }
    case 'restart':
      return p.kind === 'recording' ? call('restart') : none
  }
}
