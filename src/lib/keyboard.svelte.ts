// The signs of the user's own keyboard, for the global shortcuts a window shows (src/shared/shortcut.ts). Svelte
// tracks the read behind each one, as it does with the language. Chromium tells no page that the layout changed,
// so a window reads it again when the user comes back to it. No answer leaves the US signs.
import { useKeyboard } from '../shared/shortcut.ts'

type Keyboard = { getLayoutMap(): Promise<ReadonlyMap<string, string>> }

let signs = $state.raw<ReadonlyMap<string, string>>(new Map())
useKeyboard(() => signs)

export async function loadKeyboard() {
  signs = await (navigator as Navigator & { keyboard: Keyboard }).keyboard.getLayoutMap().catch(() => signs)
}
addEventListener('focus', loadKeyboard)
document.addEventListener('visibilitychange', loadKeyboard)
