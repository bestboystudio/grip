import { ask } from './ipc.ts'

type Press = Pick<KeyboardEvent, 'key' | 'code' | 'altKey' | 'isComposing'>
/** An input method takes the key for the text it composes: no shortcut. */
const composes = (e: Press) => e.isComposing || e.key === 'Process'

/** The letter a key press is, for every shortcut in a window ('' for none): the one it types on a layout of
 *  Latin letters, the key's place (QWERTY) on any other, as macOS does for ⌘ shortcuts. A sign typed by a letter
 *  key says neither: "," is on M in AZERTY and on Q in Bulgarian, so the layout is asked, as the Mac has it at
 *  that press (no event tells a page that it changed). */
export function letter(e: Press, latin: () => boolean = () => ask('shell:latin')): string {
  if (composes(e)) return ''
  if (/^[a-z]$/i.test(e.key)) return e.key.toLowerCase()
  if (/^[ıİ]$/.test(e.key) && !e.altKey) return 'i' // both are the I of a Turkish reader
  const place = /^Key([A-Z])$/.exec(e.code)?.[1].toLowerCase() ?? ''
  // ⌥ types another character on any layout, and a letter of another alphabet comes from that alphabet's.
  if (!place || e.altKey || /^(?!\p{Script=Latin})\p{L}/u.test(e.key)) return place
  try {
    return latin() === false ? place : ''
  } catch {
    return '' // no answer: a sign runs nothing
  }
}

/** The digit a key press is ('' for none): the one it types, else the key's place, since AZERTY types "é" on 2. */
export const digit = (e: Press): string => (composes(e) ? '' : /^\d$/.test(e.key) ? e.key : (/^Digit(\d)$/.exec(e.code)?.[1] ?? ''))
