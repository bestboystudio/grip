// Owner: app-shell. One line per decision into main.log: shell phase transitions, work that begins and
// ends, and every quit gate. A witness's "the overlay stayed after quit" is answered from these lines.
// Pure: no electron imports, so node:test can run what logs. electron/main.ts points the sink at main.log.

let sink: (line: string) => void = (line) => console.log(line)

/** Where lines go from now on: main.log in the app, the console (or a test's array) otherwise. */
export const setLogSink = (fn: (line: string) => void) => void (sink = fn)

/** One line, stamped. Never throws: a full disk must not break a quit. */
export function log(line: string) {
  try {
    sink(`${new Date().toISOString()} ${line}`)
  } catch {}
}
