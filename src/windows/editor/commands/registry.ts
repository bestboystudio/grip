// The editor's command registry: every action the editor offers, reachable from the ⌘K menu and
// from its keyboard shortcuts. Any part of the editor adds its own:
//
//   $effect(() => registerCommands((t) => [{ id: 'crop', title: t('Crop…'), group: t('Project'), keys: ['⌥C'], run: crop }]))
//
// The table is a function of t (the file still imports t, so scripts/i18n.ts finds the strings): it runs in the
// active language, and once more in English, and the menu finds a command by either name.
//
// Shortcuts use macOS notation, modifiers in macOS order (⌃⌥⇧⌘) then the key: 'C', '⇧⌘Z', '⌫', '⇧←',
// 'Space', '1'. Letters are matched by what a Latin layout types, and by the physical key on any
// other (src/lib/letter.ts). A sign is itself where a command has it, else its key's digit or place.
// Shortcuts stay inactive while a text field has focus.
import { digit, letter } from '../../../lib/letter.ts'
import { t } from '../../../shared/i18n.ts'

/** What names a command in the menu. */
interface Words {
  title: string
  group: string // section in the ⌘K menu
  hint?: string // dim text after the title
}

export interface Command extends Words {
  id: string
  english?: Words // the same in English, for the search (registerCommands fills it in)
  keys?: string[]
  shown?: number // how many of the keys the menu shows, from the first: 2 without it
  run: () => void
  enabled?: () => boolean // hidden from the menu and shortcut ignored when false
  repeat?: boolean // keeps firing while the key is held (stepping), off for one-shot edits
}

/** t(), in the active language or in English. */
export type Say = typeof t
const english: Say = (text, ...args) => text.replace(/\{(\w+)\}/g, (_, name) => String((args[0] as Record<string, string | number>)[name]))

let list: Command[] = []

/** Add commands (replacing ones with the same id). Returns a function that removes them. */
export function registerCommands(table: Command[] | ((t: Say) => Command[])): () => void {
  const plain = typeof table === 'function' ? table(english) : []
  const cmds = typeof table === 'function' ? table(t).map((c, i) => ({ ...c, english: plain[i] })) : table
  const ids = new Set(cmds.map((c) => c.id))
  list = [...list.filter((c) => !ids.has(c.id)), ...cmds]
  return () => (list = list.filter((c) => !cmds.includes(c)))
}

export const commands = () => list
export const isEnabled = (c: Command) => c.enabled?.() ?? true

/** Run a command by id if it exists and is enabled. */
export function run(id: string): boolean {
  const c = list.find((c) => c.id === id)
  if (!c || !isEnabled(c)) return false
  c.run()
  return true
}

const PUNCTUATION: Record<string, string> = {
  Equal: '=', Minus: '-', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
  Backslash: '\\', Backquote: '`',
}
const NAMED: Record<string, string> = {
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Backspace: '⌫', Delete: '⌦', Escape: '⎋',
  Enter: '↩', Tab: '⇥', ' ': 'Space', Home: '↖', End: '↘', PageUp: '⇞', PageDown: '⇟',
}

/** The shortcut string a key event produces, e.g. '⇧⌘Z'. */
export function keyOf(e: Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'altKey' | 'shiftKey' | 'metaKey' | 'isComposing'>, latin?: () => boolean): string {
  const held = (e.ctrlKey ? '⌃' : '') + (e.altKey ? '⌥' : '') + (e.shiftKey ? '⇧' : '') + (e.metaKey ? '⌘' : '')
  let k = NAMED[e.key] ?? letter(e, latin).toUpperCase()
  // A sign some command has comes before the key's place: "French - PC" has its only "-" on 6, German "+" on "]".
  const sign = held === '⇧⌘' && e.key === '=' ? '+' : e.key // with ⌘ held, macOS says "=" for the "+" of a US keyboard
  if (!k && list.some((c) => c.keys?.includes(held + sign))) k = sign
  k ||= digit(e)
  if (!k) k = /^[0-9=\-[\];',./\\`]$/.test(e.key) ? e.key : (PUNCTUATION[e.code] ?? e.key)
  return held + k
}

/** The parts of an element consumesKey reads (duck-typed, so it runs in tests without a DOM). */
type Focused = Pick<HTMLElement, 'tagName' | 'isContentEditable' | 'getAttribute' | 'matches'> & { type?: string }

const ACTIVATES = /^( |Enter)$/
const MOVES = /^(Arrow|Home$|End$|Page)/
const BUTTON_INPUTS = ['checkbox', 'button', 'submit', 'reset', 'color', 'file']

/** Whether the focused element needs this key itself. Text fields take every key, and read-only
 *  text (the transcript) its deletion and caret keys. Other controls take their keys (Space and
 *  Return, arrows for sliders, radios, and lists) only while focused from the keyboard: after a
 *  click, Space still plays and arrows still step. */
export function consumesKey(target: EventTarget | null, key: string): boolean {
  const el = target as Focused | null
  if (!el?.tagName) return false
  const tag = el.tagName
  const role = el.getAttribute('role') ?? ''
  const type = (el.type ?? '').toLowerCase()
  if (el.isContentEditable || tag === 'TEXTAREA' || (tag === 'INPUT' && type !== 'range' && type !== 'radio' && !BUTTON_INPUTS.includes(type))) return true
  if (role === 'textbox') return MOVES.test(key) || key === 'Backspace' || key === 'Delete'
  if (!el.matches(':focus-visible')) return false
  if (tag === 'SELECT' || type === 'range' || type === 'radio' || /^(tab|option|radio|slider|menuitem\w*)$/.test(role)) return MOVES.test(key) || ACTIVATES.test(key)
  return ACTIVATES.test(key) && (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || /^(button|switch|checkbox)$/.test(role))
}

/** The command a key event triggers, if any. */
export function commandFor(e: KeyboardEvent): Command | undefined {
  if (e.isComposing || consumesKey(e.target, e.key)) return
  const k = keyOf(e)
  return list.find((c) => c.keys?.includes(k) && (!e.repeat || c.repeat) && isEnabled(c))
}

/** The Edit menu items (electron/shell/menu.ts) and the keys of their shortcuts ('Z' is with ⇧). */
const MENU_KEYS = new Map(Object.entries({ undo: 'z', redo: 'Z', cut: 'x', copy: 'c', paste: 'v', selectAll: 'a' }))

/** What an Edit menu item does with `target` focused: the command its shortcut runs there, or none
 *  where the shortcut is not the editor's (text fields edit natively). */
export function commandForMenu(item: string, target: EventTarget | null): Command | undefined {
  const key = MENU_KEYS.get(item)
  if (!key) return
  const e = { key, code: `Key${key.toUpperCase()}`, shiftKey: key === 'Z', metaKey: true, ctrlKey: false, altKey: false, repeat: false, isComposing: false, target }
  return commandFor(e as unknown as KeyboardEvent)
}

/** Text as the search compares it: no case and no accents, so "usun" finds "Usuń" and "isik" "Işık". */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('ı', 'i')

/** Commands matching a query, in the active language or in English, best first: every word must appear; title
 *  prefix, then word starts, rank higher. */
export function search(cmds: Command[], query: string): Command[] {
  const q = fold(query.trim())
  if (!q) return cmds
  const words = q.split(/\s+/)
  const starts = words.map((w) => new RegExp(`(^|[^\\p{L}\\p{N}])${RegExp.escape(w)}`, 'u'))
  const score = (c: Words, keys = '') => {
    const title = fold(c.title)
    const hay = fold(`${title} ${c.group} ${c.hint ?? ''} ${keys}`)
    return !words.every((w) => hay.includes(w)) ? Infinity : title.startsWith(q) ? 0 : starts.every((r) => r.test(title)) ? 1 : 2
  }
  return cmds
    .map((c, i) => ({ c, i, score: Math.min(...[c, c.english ?? c].map((w) => score(w, c.keys?.join(' ')))) }))
    .filter((s) => s.score < Infinity)
    .sort((a, b) => a.score - b.score || a.i - b.i)
    .map((s) => s.c)
}
