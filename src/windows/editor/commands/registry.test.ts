import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { letter } from '../../../lib/letter.ts'
import { ENGLISH, speak } from '../../../shared/i18n.ts'
import { commandFor, commandForMenu, commands, consumesKey, keyOf, registerCommands, run, search, type Command } from './registry.ts'

const ev = (key: string, code: string, mods: { ctrl?: boolean; alt?: boolean; shift?: boolean; meta?: boolean } = {}, repeat = false) =>
  ({ key, code, ctrlKey: !!mods.ctrl, altKey: !!mods.alt, shiftKey: !!mods.shift, metaKey: !!mods.meta, repeat, isComposing: false, target: null }) as unknown as KeyboardEvent

test('shortcut strings follow the typed character, falling back to the physical key', () => {
  assert.equal(keyOf(ev('z', 'KeyZ', { meta: true })), '⌘Z')
  assert.equal(keyOf(ev('Z', 'KeyZ', { meta: true, shift: true })), '⇧⌘Z')
  assert.equal(keyOf(ev('z', 'KeyW', { meta: true })), '⌘Z') // AZERTY: the key labeled Z
  assert.equal(keyOf(ev('я', 'KeyZ', { meta: true })), '⌘Z') // Russian: physical key
  assert.equal(keyOf(ev('ç', 'KeyC', { alt: true })), '⌥C') // ⌥ changes the character
  assert.equal(keyOf(ev('&', 'Digit1')), '1') // AZERTY digit row
  assert.equal(keyOf(ev('ArrowLeft', 'ArrowLeft', { shift: true })), '⇧←')
  assert.equal(keyOf(ev(' ', 'Space')), 'Space')
  assert.equal(keyOf(ev('Backspace', 'Backspace')), '⌫')
  assert.equal(keyOf(ev('ю', 'Period', { meta: true })), '⌘.') // Russian: physical punctuation key
  assert.equal(keyOf(ev('', 'Equal', { meta: true })), '⌘=')
})

test('a letter shortcut goes by what a Latin layout types, and by the key’s place on any other', () => {
  const other = () => false
  const latin = () => true
  const press = (types: string, code: string, layout: () => boolean, mods = {}) => keyOf(ev(types, code, mods), layout)
  // Greek, Bulgarian, Ukrainian, Korean: Q types a sign on two of them, and is Q all the same.
  assert.deepEqual([press(';', 'KeyQ', other), press('ς', 'KeyW', other), press(':', 'KeyQ', other, { shift: true })], ['Q', 'W', '⇧Q'])
  assert.deepEqual([press(',', 'KeyQ', other), press('у', 'KeyW', other)], ['Q', 'W'])
  assert.deepEqual([press('й', 'KeyQ', other), press('я', 'KeyZ', other, { meta: true })], ['Q', '⌘Z'])
  assert.deepEqual([press('ㅂ', 'KeyQ', other), press('ㅈ', 'KeyW', other)], ['Q', 'W'])
  // QWERTZ and AZERTY: the letter on the key, and none where the key types a sign.
  assert.deepEqual([press('z', 'KeyY', latin), press('y', 'KeyZ', latin), press('ü', 'BracketLeft', latin)], ['Z', 'Y', '['])
  assert.deepEqual([press('a', 'KeyQ', latin), press('m', 'Semicolon', latin), press(',', 'KeyM', latin), press('?', 'KeyM', latin, { shift: true })], ['A', 'M', ',', '⇧?'])
  // The layout is asked at the press, so one that changes counts from the next key.
  let greek = false
  const now = () => press(';', 'KeyQ', () => !greek)
  assert.equal(now(), ';')
  greek = true
  assert.equal(now(), 'Q')
  // Dvorak types "." on the place of E, and an accent makes another letter, not the bare one.
  assert.deepEqual([press('.', 'KeyE', latin), press('é', 'KeyW', latin), press('ö', 'KeyO', latin)], ['.', 'é', 'ö'])
  // Turkish: "ı" and "İ" are both its I. With ⌥ the place counts, as ever: a US keyboard types "ı" on ⌥⇧B.
  assert.deepEqual([press('ı', 'KeyI', latin), press('İ', 'Quote', latin, { shift: true }), press('ı', 'KeyB', latin, { alt: true, shift: true })], ['I', '⇧I', '⌥⇧B'])
  // No answer about the layout counts as Latin: a sign runs nothing. (Here the default has no window to ask.)
  const broken = () => { throw new Error('no answer') }
  for (const asked of [broken, (() => undefined) as unknown as () => boolean, undefined]) assert.equal(letter(ev(';', 'KeyQ'), asked), '')
  // What an input method composes is no shortcut.
  for (const e of [{ ...ev('q', 'KeyQ'), isComposing: true }, ev('Process', 'KeyQ')]) assert.equal(letter(e, other), '')
})

test('a digit key that types a sign is that sign where a command has it, and its digit where none does', () => {
  const c = (id: string, ...keys: string[]): Command => ({ id, title: id, group: 'G', keys, run: () => {} })
  const off = registerCommands([c('four', '4'), c('six', '6', '⌘6'), c('out', '⌘-'), c('in', '⇧⌘+'), c('e', 'E')])
  const id = (...press: Parameters<typeof ev>) => commandFor(ev(...press))?.id
  assert.equal(id("'", 'Digit4'), 'four') // AZERTY
  assert.deepEqual([id('-', 'Digit6', { meta: true }), id('-', 'Digit6')], ['out', 'six']) // French - PC: its only "-"
  assert.equal(id('+', 'Digit1', { meta: true, shift: true }), 'in') // Swiss
  assert.equal(id("'", 'Quote'), undefined, 'a sign on a key of its own is no digit')
  assert.equal(id('.', 'KeyE'), undefined) // Dvorak
  assert.equal(id('Process', 'Digit4'), undefined, 'composing')
  // US and German, with and without Shift.
  assert.deepEqual([id('4', 'Digit4'), id('$', 'Digit4', { shift: true }), id('-', 'Minus', { meta: true }), id('-', 'Slash', { meta: true })], ['four', undefined, 'out', 'out'])
  assert.deepEqual([keyOf(ev('4', 'Digit4')), keyOf(ev('$', 'Digit4', { shift: true })), id('/', 'Digit7', { shift: true }), id('0', 'Digit0', { shift: true, meta: true })], ['4', '⇧4', undefined, undefined]) // ⇧0 is "=" in German, and "0" with ⌘ held
  const own = registerCommands([c('quote', "'")])
  assert.equal(id("'", 'Digit4'), 'quote')
  own()
  off()
})

test('a sign is itself on any key where a command has it, and its key’s place where none does', () => {
  // Zoom in's own keys, read from the source: its runes keep the table out of Node.
  const [, keys, extra] = /c\('zoomIn'.*?\[(.*?)\], (.*)\)/.exec(readFileSync(new URL('../timeline/actions.svelte.ts', import.meta.url), 'utf8'))!
  const zoomIn = keys.match(/[^', ]+/g)!
  assert.deepEqual([zoomIn[0], /shown: 1\b/.test(extra)], ['⌘+', true], 'the menu shows the one that every keyboard below types')
  const c = (id: string, ...keys: string[]): Command => ({ id, title: id, group: 'G', keys, run: () => {} })
  const off = registerCommands([c('out', '⌘-'), c('open', '⌘['), c('close', '⌘]')])
  const id = (...press: Parameters<typeof ev>) => commandFor(ev(...press))?.id
  assert.equal(id('+', 'BracketRight', { meta: true }), 'close', 'no command has "+": the place')
  const own = registerCommands([c('in', ...zoomIn)])
  // US: "+" is ⇧ and "=", and with ⌘ held macOS says "=" for it.
  assert.equal(keyOf(ev('+', 'Equal', { meta: true, shift: true })), '⇧⌘+')
  assert.deepEqual([id('+', 'Equal', { meta: true, shift: true }), id('=', 'Equal', { meta: true, shift: true })], ['in', 'in'])
  assert.deepEqual([id('=', 'Equal', { meta: true }), id('-', 'Minus', { meta: true }), id('-', 'Minus', { meta: true, shift: true })], ['in', 'out', undefined])
  assert.deepEqual([id('[', 'BracketLeft', { meta: true }), id(']', 'BracketRight', { meta: true })], ['open', 'close'])
  // German and Spanish have "+" on the place of "]", AZERTY on ⇧ and "=", which is on the place of "/", and "-" on that of "=".
  assert.equal(id('+', 'BracketRight', { meta: true }), 'in')
  assert.deepEqual([id('+', 'Slash', { meta: true, shift: true }), id('=', 'Slash', { meta: true }), id('-', 'Equal', { meta: true }), id('_', 'Equal', { meta: true, shift: true })], ['in', 'in', 'out', undefined])
  assert.equal(id('*', 'BracketRight', { meta: true, shift: true }), undefined, 'German ⇧ and "+", but AZERTY has its "*" there')
  own()
  off()
})

test('a key that an input method takes reaches no handler of a window', () => {
  // The guard of every window, read from the source: Node cannot run the entry.
  const guard = /^addEventListener\('keydown', (.+), true\)$/m.exec(readFileSync(new URL('../../../main.ts', import.meta.url), 'utf8'))![1]
  const stopped = (key: string, isComposing: boolean, keyCode: number) => {
    let n = 0
    new Function('e', `(${guard})(e)`)({ key, isComposing, keyCode, stopImmediatePropagation: () => n++ })
    return n === 1
  }
  assert.deepEqual([stopped('Enter', true, 229), stopped('Escape', true, 229), stopped('ArrowDown', true, 229)], [true, true, true])
  assert.deepEqual([stopped('Enter', false, 229), stopped('Escape', false, 229)], [true, true], 'an input method with a window of its own')
  assert.deepEqual([stopped('Enter', false, 13), stopped('Escape', false, 27)], [false, false], 'the next one is the user’s')
  assert.equal(stopped('لا', false, 229), false, 'one key of an Arabic keyboard types two letters: it is B')
})

test('registry: replace by id, unregister, enabled, repeat', () => {
  let n = 0
  const off = registerCommands([
    { id: 'a', title: 'Cut at playhead', group: 'Clip', keys: ['C'], run: () => n++ },
    { id: 'b', title: 'Step forward', group: 'Playback', keys: ['→'], repeat: true, run: () => (n += 10) },
    { id: 'c', title: 'Disabled', group: 'X', keys: ['D'], enabled: () => false, run: () => (n += 100) },
  ])
  assert.equal(commandFor(ev('c', 'KeyC'))?.id, 'a')
  assert.equal(commandFor(ev('c', 'KeyC', {}, true)), undefined, 'one-shot edits ignore key repeat')
  assert.equal(commandFor(ev('ArrowRight', 'ArrowRight', {}, true))?.id, 'b')
  assert.equal(commandFor(ev('d', 'KeyD')), undefined)
  assert.equal(run('c'), false)
  assert.equal(run('a'), true)
  assert.equal(n, 1)
  const off2 = registerCommands([{ id: 'a', title: 'Other', group: 'Clip', run: () => {} }])
  assert.equal(commands().filter((c) => c.id === 'a').length, 1)
  off()
  off2()
  assert.equal(commands().length, 0)
})

test('shortcuts stay off in text fields; other controls keep their keys only when keyboard-focused', () => {
  const el = (tagName: string, attrs: { type?: string; role?: string; keyboard?: boolean; editable?: boolean } = {}) =>
    ({ tagName, type: attrs.type, isContentEditable: !!attrs.editable, getAttribute: (n: string) => (n === 'role' ? (attrs.role ?? null) : null), matches: () => !!attrs.keyboard }) as unknown as EventTarget
  const text = el('INPUT', { type: 'text' })
  for (const key of [' ', 'z', 'ArrowLeft', 'Backspace']) assert.ok(consumesKey(text, key), `text field takes ${key}`)
  assert.ok(consumesKey(el('DIV', { editable: true }), 'c'))
  assert.ok(consumesKey(el('TEXTAREA'), ' '))
  // The transcript: Delete cuts selected words there, never the clip under the playhead.
  assert.ok(consumesKey(el('DIV', { role: 'textbox' }), 'Delete'))
  assert.ok(!consumesKey(el('DIV', { role: 'textbox' }), ' '))
  // Clicked controls: Space plays, arrows step.
  assert.ok(!consumesKey(el('BUTTON'), ' '))
  assert.ok(!consumesKey(el('INPUT', { type: 'radio' }), 'ArrowRight'))
  assert.ok(!consumesKey(el('INPUT', { type: 'range' }), 'ArrowLeft'))
  assert.ok(!consumesKey(el('SELECT'), ' '))
  // Keyboard-focused controls keep their own keys, and only those.
  assert.ok(consumesKey(el('BUTTON', { keyboard: true }), ' '))
  assert.ok(!consumesKey(el('BUTTON', { keyboard: true }), 'ArrowLeft'))
  assert.ok(consumesKey(el('INPUT', { type: 'radio', keyboard: true }), 'ArrowRight'))
  assert.ok(consumesKey(el('INPUT', { type: 'range', keyboard: true }), 'ArrowLeft'))
  assert.ok(consumesKey(el('INPUT', { type: 'checkbox', keyboard: true }), ' '))
  assert.ok(!consumesKey(el('INPUT', { type: 'checkbox', keyboard: true }), 'c'))
  assert.ok(!consumesKey(el('CANVAS', { keyboard: true }), ' '))
  assert.equal(commandFor({ ...ev('z', 'KeyZ', { meta: true }), target: text } as KeyboardEvent), undefined)
})

test('Edit menu items run what their shortcut runs, and leave text fields native', () => {
  const off = registerCommands([
    { id: 'undo', title: 'Undo', group: 'Edit', keys: ['⌘Z'], run: () => {} },
    { id: 'redo', title: 'Redo', group: 'Edit', keys: ['⇧⌘Z'], run: () => {} },
    { id: 'cut', title: 'Cut', group: 'Edit', keys: ['⌘X'], run: () => {} },
    { id: 'all', title: 'Select all', group: 'Edit', keys: ['⌘A'], enabled: () => false, run: () => {} },
  ])
  const body = { tagName: 'BODY', isContentEditable: false, getAttribute: () => null, matches: () => false } as unknown as EventTarget
  const text = { ...body, tagName: 'INPUT', type: 'text' } as unknown as EventTarget
  assert.equal(commandForMenu('undo', body)?.id, 'undo')
  assert.equal(commandForMenu('redo', body)?.id, 'redo')
  assert.equal(commandForMenu('cut', null)?.id, 'cut')
  assert.equal(commandForMenu('undo', text), undefined, 'a text field undoes its typing')
  assert.equal(commandForMenu('selectAll', body), undefined, 'nothing to select: native')
  assert.equal(commandForMenu('paste', body), undefined, 'no command: native')
  assert.equal(commandForMenu('toString', body), undefined)
  off()
})

test('search ranks title prefixes, then word starts, then anywhere', () => {
  const c = (title: string, group = 'G'): Command => ({ id: title, title, group, run: () => {} })
  const list = [c('Paste'), c('Set speed 2×', 'Clip'), c('Speed up typing'), c('Apply speed to all clips')]
  assert.deepEqual(search(list, 'speed').map((x) => x.title), ['Speed up typing', 'Set speed 2×', 'Apply speed to all clips'])
  assert.deepEqual(search(list, 'clip 2').map((x) => x.title), ['Set speed 2×'])
  assert.equal(search(list, '').length, 4)
  assert.equal(search(list, 'zzz').length, 0)
})

test('a command is found by its translated name, accents or not, and by its English one', () => {
  const catalog = { 'Cut at playhead': 'Wytnij w miejscu głowicy', Delete: 'Usuń', 'Set speed {speed}×': 'Ustaw prędkość {speed}×', 'Fit timeline': 'Dopasuj oś czasu', 'Edit::menu': 'Edycja' }
  speak(() => ({ ...ENGLISH, locale: 'pl', catalog }))
  const off = registerCommands((t) => [
    { id: 'cut', title: t('Cut at playhead'), group: t('Edit', 'menu'), hint: t('split the selected track'), run: () => {} },
    { id: 'delete', title: t('Delete'), group: t('Edit', 'menu'), run: () => {} },
    { id: 'speed', title: t('Set speed {speed}×', { speed: 1.5 }), group: t('Clip'), run: () => {} },
    { id: 'fit', title: t('Fit timeline'), group: t('Timeline'), run: () => {} },
  ])
  const found = (q: string) => search(commands(), q).map((c) => c.id)
  assert.equal(commands()[2].title, 'Ustaw prędkość 1,5×', 'the menu shows the translation')
  assert.deepEqual([found('wytnij'), found('cut'), found('split')], [['cut'], ['cut'], ['cut']])
  assert.deepEqual([found('usuń'), found('usun'), found('delete')], [['delete'], ['delete'], ['delete']])
  assert.deepEqual([found('1,5'), found('speed 1.5')], [['speed'], ['speed']])
  assert.deepEqual([found('edycja'), found('edit')], [['cut', 'delete'], ['cut', 'delete']], 'the section counts in both')
  off()
  speak(() => ENGLISH)
  const c = (id: string, title: string) => ({ id, title, group: 'G', run: () => {} })
  const ids = (list: Command[], q: string) => search(list, q).map((x) => x.id)
  assert.deepEqual(ids([c('inside', 'Подрезать'), c('word', 'Вид резать')], 'резать'), ['word', 'inside'], 'a word starts after a space in every alphabet')
  // Turkish capitals: İ and I are two letters, and neither is lost.
  const tr = [c('a', 'İptal'), c('b', 'Işık')]
  assert.deepEqual(['iptal', 'ışık', 'isik'].map((q) => ids(tr, q)), [['a'], ['b'], ['b']])
})
