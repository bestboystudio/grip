// Closing editor windows without losing edits. A closing editor saves first: ask(win) sends
// "editor:close", and the page answers with why its save failed ('' once everything is on disk).
// Saved: the window closes, or the quit it interrupted resumes once every editor is done. Not saved,
// or no answer in time: the user picks Save Again, Discard Changes, or Cancel; Cancel keeps the window
// open and cancels the quit. An editor edited again after it saved for a quit saves again before it
// goes. Edits are never dropped without asking.
// Pure: no electron imports, so node:test can run it.
import { log } from '../log.ts'
import { t } from '../../src/shared/i18n.ts'

export type Choice = 'save' | 'discard' | 'cancel'

export interface Io<W> {
  ask(win: W): void
  prompt(win: W, error: string): Promise<Choice>
  close(win: W): void
  gone(win: W): boolean
  quitting(): boolean
  quit(): void // resume the quit
  stay(): void // cancel the quit
  /** The window's project, for the log. */
  name(win: W): string
}

export const noAnswer = () => t('The window did not respond, so Grip cannot tell whether they were saved.')

export function editorCloser<W extends object>(io: Io<W>, timeout = 5000) {
  let closable = new WeakSet<W>() // saved or discarded: its next close goes through
  const deciding = new Map<W, (error: string) => void>() // asked to save, until it closes or stays
  const say = (win: W, what: string) => log(`[editor] “${io.name(win)}” ${what}`)

  function request(win: W) {
    let settled = false
    const timer = setTimeout(() => answer(noAnswer()), timeout)
    async function answer(error: string) {
      if (settled) return
      settled = true
      clearTimeout(timer)
      // A prompt that fails (its window went as it opened) keeps the window and its edits, never the
      // quit waiting on an answer that never comes.
      const choice = !error || io.gone(win) ? 'close' : await io.prompt(win, error).catch((e) => (say(win, `could not ask (${e}): kept open`), 'cancel' as const))
      const why = error ? ` after its save failed (${error})` : ''
      if (choice === 'save' && !io.gone(win)) {
        say(win, `saves again${why}`)
        return request(win)
      }
      deciding.delete(win)
      if (choice === 'cancel') {
        say(win, `stays open with its edits${why}${io.quitting() ? ', and the quit is cancelled' : ''}`)
        if (!io.quitting()) return
        io.stay()
        closable = new WeakSet() // editors that saved for this quit stay open: their next close saves again
        return
      }
      closable.add(win)
      const what = io.gone(win) ? 'is gone, with nothing left to save' : choice === 'discard' ? `closes without its unsaved edits${why}` : 'saved its edits'
      if (io.quitting()) {
        say(win, `${what}${deciding.size ? `; the quit waits for ${deciding.size} more` : '; the quit goes on'}`)
        if (!deciding.size) io.quit()
      } else {
        say(win, `${what}, and closes`)
        if (!io.gone(win)) io.close(win)
      }
    }
    deciding.set(win, answer)
    io.ask(win)
  }

  return {
    /** A close event: true lets the window close; otherwise it saves first, then closes or asks. */
    closing(win: W): boolean {
      if (closable.has(win)) return true
      if (!deciding.has(win)) request(win)
      return false
    },
    /** The page's answer to "editor:close". */
    answered: (win: W, error: string) => deciding.get(win)?.(error),
    /** The page changed its project after it answered: the save it answered with is out of date, so the
     *  quit it waits for asks it again. */
    edited(win: W) {
      if (closable.delete(win)) say(win, 'was edited after it saved, so it saves again before it goes')
    },
  }
}
