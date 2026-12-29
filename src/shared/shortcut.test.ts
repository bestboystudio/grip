import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ENGLISH, speak } from './i18n.ts'
import { acceleratorOf, notation, pressed, symbols, takesAppKeys, useKeyboard } from './shortcut.ts'

const press = (code: string, mods = '') => ({ code, metaKey: mods.includes('⌘'), altKey: mods.includes('⌥'), shiftKey: mods.includes('⇧'), ctrlKey: mods.includes('⌃') })

test('a key press becomes a global shortcut, by the key’s place, in macOS notation', () => {
  assert.equal(acceleratorOf(press('Enter', '⌥⌘')), 'Alt+Command+Return')
  assert.equal(acceleratorOf(press('Digit4', '⇧⌘')), 'Shift+Command+4')
  assert.equal(acceleratorOf(press('KeyA', '⌃⌥⇧⌘')), 'Control+Alt+Shift+Command+A') // ⌥ types "ą": the place counts
  assert.equal(acceleratorOf(press('F5')), 'F5')
  assert.equal(acceleratorOf(press('ShiftLeft', '⇧')), '') // still holding modifiers
  assert.equal(acceleratorOf(press('Digit4', '⌘')), 'Command+4') // one modifier is enough with ⌘ or ⌃
  assert.equal(acceleratorOf(press('KeyC', '⌃')), 'Control+C')
  assert.equal(acceleratorOf(press('KeyA', '⌥')), null) // types "ą"
  assert.equal(acceleratorOf(press('KeyA', '⇧⌥')), null)
  assert.equal(acceleratorOf(press('KeyA')), null)
  for (const [code, mods, shown] of [['Enter', '⌥⌘', '⌥⌘↩'], ['Digit4', '⌘', '⌘4'], ['Digit4', '⇧⌘', '⇧⌘4'], ['Backspace', '⌃⌥', '⌃⌥⌫'], ['Slash', '⇧⌘', '⇧⌘/'], ['F12', '', 'F12']]) {
    assert.equal(symbols(acceleratorOf(press(code, mods))!), shown)
  }
})

test('only accelerators Grip makes pass', () => {
  assert.equal(symbols('Command+Alt+Return'), '⌥⌘↩') // any order, shown in macOS order
  for (const bad of ['Shift+A', 'Alt+A', 'Command+Command+K', 'Super+Alt+K', 'Alt+Command+', 'Alt+Command+Enter', 'Alt+Command+ą', '']) assert.equal(symbols(bad), null, bad)
})

test('every key shows as it goes down, and a shortcut on other apps’ keys is told apart', () => {
  assert.equal(pressed(press('MetaLeft', '⌘')), '⌘')
  assert.equal(pressed(press('Digit4', '⇧⌘')), '⇧⌘4')
  assert.equal(pressed(press('KeyA', '⌥')), '⌥A') // refused, shown all the same
  assert.equal(pressed(press('Space', '⌃')), '⌃Space')
  assert.deepEqual(['Command+4', 'Control+C', 'Shift+Command+4', 'F5', 'Shift+F5'].map(takesAppKeys), [true, true, false, false, false])
})

test('Space reads as a word in the reader’s language, and macOS’s shortcuts are still found by the same notation', () => {
  speak(() => ({ ...ENGLISH, locale: 'de', catalog: { 'Space::key': 'Leertaste' } }))
  const got = [symbols('Control+Space'), pressed(press('Space', '⌃')), notation('Control+Space'), symbols('Alt+Command+Return')]
  speak(() => ENGLISH)
  assert.deepEqual(got, ['⌃Leertaste', '⌃Leertaste', '⌃Space', '⌥⌘↩'])
})

test('a shortcut shows the sign of the key it lands on, on the user’s own keyboard', () => {
  // What each key types with no modifier, by place, as macOS's own layouts have it (navigator.keyboard.getLayoutMap).
  const places = ['Backquote', ...[...'1234567890'].map((d) => `Digit${d}`), 'Minus', 'Equal', ...[...'QWERTYUIOP'].map((l) => `Key${l}`), 'BracketLeft', 'BracketRight',
    ...[...'ASDFGHJKL'].map((l) => `Key${l}`), 'Semicolon', 'Quote', 'Backslash', ...[...'ZXCVBNM'].map((l) => `Key${l}`), 'Comma', 'Period', 'Slash']
  const on = (row: string, ...shortcuts: string[]) => {
    const keys = new Map([...row].map((sign, i) => [places[i], sign]))
    assert.equal(keys.size, places.length)
    useKeyboard(() => keys)
    return shortcuts.map((s) => (s.includes('+') ? symbols(s) : pressed(press(s, '⌥⌘')))).join(' ')
  }
  const signs = ['Alt+Command+.', 'Alt+Command+;', "Alt+Command+'", 'Alt+Command+[', 'Alt+Command+]', 'Alt+Command+\\', 'Alt+Command+`']
  try {
    assert.equal(on("`1234567890-=qwertyuiop[]asdfghjkl;'\\zxcvbnm,./", ...signs, 'Semicolon'), "⌥⌘. ⌥⌘; ⌥⌘' ⌥⌘[ ⌥⌘] ⌥⌘\\ ⌥⌘` ⌥⌘;")
    assert.equal(on('<1234567890ß´qwertzuiopü+asdfghjklöä#yxcvbnm,.-', ...signs, 'Semicolon'), '⌥⌘. ⌥⌘Ö ⌥⌘Ä ⌥⌘Ü ⌥⌘+ ⌥⌘# ⌥⌘< ⌥⌘Ö')
    // Where a key types the character, the shortcut lands on that one: ";" and "'" on AZERTY, "'" on a Spanish keyboard.
    assert.equal(on('<&é"\'(§è!çà)-azertyuiop^$qsdfghjklmù`wxcvbn,;:=', ...signs, 'Period'), "⌥⌘: ⌥⌘; ⌥⌘' ⌥⌘^ ⌥⌘$ ⌥⌘` ⌥⌘< ⌥⌘:")
    assert.equal(on("<1234567890'¡qwertyuiop`+asdfghjklñ´çzxcvbnm,.-", ...signs, 'Semicolon'), "⌥⌘. ⌥⌘Ñ ⌥⌘' ⌥⌘` ⌥⌘+ ⌥⌘Ç ⌥⌘< ⌥⌘Ñ")
    // The keypad types digits and = / * - on any keyboard, a key with a name keeps it, and macOS's shortcuts are matched by the US signs.
    assert.equal(on('<&é"\'(§è!çà)-azertyuiop^$qsdfghjklmù`wxcvbn,;:=', 'Shift+Command+5', 'Command+/', 'Alt+Command+Return', 'Control+Space', 'Command+F5'), '⇧⌘5 ⌘/ ⌥⌘↩ ⌃Space ⌘F5')
    assert.equal(notation('Alt+Command+.'), '⌥⌘.')
  } finally {
    useKeyboard(() => new Map())
  }
})
