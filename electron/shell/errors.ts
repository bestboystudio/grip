// Plain-language messages for system errors. Errors reach the shell as Error objects (main
// process) or as strings from IPC ("Error invoking remote method 'recording:start': Error: ...").
// We read the errno name, the macOS status code, or a known phrase, and say what happened and
// what to do in one line. Pure: no electron imports.
import { t } from '../../src/shared/i18n.ts'
import { localized } from '../../src/shared/messages.ts'
import { accessibilityRow } from '../../src/shared/permission.ts'

/** Same names as the capture engine's permissions (recording:permissions). */
export type Permission = 'screen' | 'accessibility' | 'microphone' | 'camera'

export interface PlainError {
  message: string
  /** Set when the fix is a privacy permission: the shell opens onboarding at that step. */
  permission?: Permission
}

/** A message the tables below know: worded when it is read, in the language Grip speaks then. */
interface Known {
  message: () => string
  permission?: Permission
}

const FULL = () => t('Your disk is full. Free up some space, then try again.')
const DENIED = () => t('Grip is not allowed to use this file or folder. Check its permissions in Finder.')
const SCREEN = () => t('Screen & System Audio Recording is off for Grip. Turn it on in System Settings to record.')
const HTTP = { message: () => t('The server did not answer as expected. Try again later.') }

// errno names (Node), POSIX codes inside NSError, and macOS OSStatus / framework codes.
const CODES: Record<string, Known> = {
  ENOSPC: { message: FULL },
  EDQUOT: { message: FULL },
  '-34': { message: FULL }, // dskFulErr
  '-11807': { message: FULL }, // AVErrorDiskFull
  EACCES: { message: DENIED },
  EPERM: { message: DENIED },
  '-54': { message: DENIED }, // permErr
  '-61': { message: DENIED }, // wrPermErr
  '-5000': { message: DENIED }, // afpAccessDenied
  EROFS: { message: () => t('This disk is read-only. Choose another place to save.') },
  ENOENT: { message: () => t('The file or folder is no longer there. It may have been moved or deleted.') },
  '-43': { message: () => t('The file or folder is no longer there. It may have been moved or deleted.') }, // fnfErr
  EEXIST: { message: () => t('Something with that name already exists. Pick another name.') },
  EBUSY: { message: () => t('Another app is using this file. Close it there, then try again.') },
  EMFILE: { message: () => t('Too many files are open. Quit a few apps, then try again.') },
  ENFILE: { message: () => t('Too many files are open. Quit a few apps, then try again.') },
  ENAMETOOLONG: { message: () => t('The name is too long. Pick a shorter one.') },
  EIO: { message: () => t('The disk reported a read or write error. Check the disk, then try again.') },
  ENOTCONN: { message: () => t('The disk was disconnected. Reconnect it, then try again.') },
  ENOTFOUND: { message: () => t('You seem to be offline. Check your internet connection.') },
  ECONNREFUSED: { message: () => t('The server is not responding. Try again in a moment.') },
  ETIMEDOUT: { message: () => t('The connection timed out. Check your internet connection.') },
  '-3801': { message: SCREEN, permission: 'screen' }, // SCStreamErrorUserDeclined
  '-3815': { message: () => t('The display or window you picked is gone. Pick it again.') }, // SCStreamErrorNoCaptureSource
  '-3821': { message: () => t('macOS stopped the recording. Your recording up to that point is saved.') }, // SCStreamErrorSystemStoppedStream
  '-11801': { message: () => t('Your Mac ran out of memory. Quit a few apps, then try again.') }, // AVErrorOutOfMemory
  '-11804': { message: () => t('Another app is using this camera or microphone. Quit it, then try again.') }, // AVErrorDeviceInUseByAnotherApplication
  '-11814': { message: () => t('The camera or microphone was disconnected. Reconnect it or pick another one.') }, // AVErrorDeviceNotConnected
}

// Phrases in messages from Node, the OS, and the native addon.
const PHRASES: Array<[RegExp, Known]> = [
  [/no space left|disk (is )?full|not enough (free )?(disk )?space/i, { message: FULL }],
  [/read-only file system/i, CODES.EROFS],
  // "The user declined TCCs for application, window, display capture" is ScreenCaptureKit's -3801 text.
  [/declined TCC|screen ?(capture|recording)[^.]*(denied|not (allowed|authori[sz]ed|permitted)|permission)/i, { message: SCREEN, permission: 'screen' }],
  [/microphone[^.]*(denied|not (allowed|authori[sz]ed)|permission)/i, { message: () => t('The microphone is off for Grip. Turn it on in System Settings.'), permission: 'microphone' }],
  [/camera[^.]*(denied|not (allowed|authori[sz]ed)|permission)/i, { message: () => t('The camera is off for Grip. Turn it on in System Settings.'), permission: 'camera' }],
  [/accessibility[^.]*(denied|not (allowed|trusted|authori[sz]ed)|permission)/i, { message: () => t('{permission} is off for Grip. Turn it on in System Settings.', { permission: accessibilityRow() }), permission: 'accessibility' }],
  [/operation not permitted|permission denied/i, { message: DENIED }],
  [/no such file or directory/i, CODES.ENOENT],
  // Chromium's network errors (Electron's net module) and HTTP failures (updates, sharing).
  // NETWORK_IO_SUSPENDED: a request made as the Mac sleeps or wakes, before its network is back.
  [/net::ERR_(INTERNET_DISCONNECTED|NAME_NOT_RESOLVED|NAME_RESOLUTION_FAILED|ADDRESS_UNREACHABLE|NETWORK_CHANGED|NETWORK_IO_SUSPENDED)\b/, CODES.ENOTFOUND],
  [/net::ERR_(CONNECTION_TIMED_OUT|TIMED_OUT)\b/, CODES.ETIMEDOUT],
  [/net::ERR_(CONNECTION_REFUSED|CONNECTION_RESET|CONNECTION_CLOSED|EMPTY_RESPONSE)\b/, CODES.ECONNREFUSED],
  [/\bHttpError: [45]\d\d\b/, HTTP],
  [/^fetch failed$/, CODES.ENOTFOUND], // Node's fetch (accounts, sharing), when its cause has no code above
]

/** What the addon says when it needs a permission (native/src/permissions.rs), for each one. */
const NEEDS = ['Screen Recording', 'Accessibility', 'Microphone', 'Camera'].map((p) => `Grip needs ${p} permission. Turn it on in System Settings > Privacy & Security > ${p}.`)

/** What the tables say about `err`, if anything. */
function known(err: unknown): Known | undefined {
  const e = err as { code?: unknown; cause?: { code?: unknown } } | null
  const code = e?.code ?? e?.cause?.code // Node's fetch says why in its cause
  if ((typeof code === 'string' || typeof code === 'number') && CODES[String(code)]) return CODES[String(code)]
  if (Number((err as { statusCode?: unknown } | null)?.statusCode) >= 400) return HTTP // an HTTP error response, never its raw dump
  // A window hands an error back in the reader's language (src/lib/ipc.ts): the permission it asks for still counts.
  const raw = NEEDS.find((m) => rawOf(err).includes(localized(m))) ?? rawOf(err)
  for (const [re, plain] of PHRASES) if (re.test(raw)) return plain
  for (const m of raw.matchAll(/\b(E[A-Z]{2,})\b|(?<![\w.])(-\d{2,5})\b/g)) {
    const hit = CODES[m[1] ?? m[2]]
    if (hit) return hit
  }
}
const rawOf = (err: unknown) => (err instanceof Error ? err.message : String(err ?? ''))

export function plainError(err: unknown): PlainError {
  const hit = known(err)
  if (hit) return { ...hit, message: hit.message() }
  // Else the addon's or the engine's own words, or the original text, minus Electron's IPC wrapper and "Error:" prefixes.
  const text = localized(rawOf(err).replace(/^Error invoking remote method '[^']*':\s*/, '').replace(/^(\w*Error:\s*)+/, '').trim())
  return { message: text ? text.replace(/([^.!?。！？])$/, '$1.') : t('Something went wrong. Try again.') }
}

/** Whether `err` says this Mac is offline: the request never reached the server. */
export const offline = (err: unknown) => known(err) === CODES.ENOTFOUND
