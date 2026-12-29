// Owner: sharing. The Bestboy account Grip shares links with. Sign-in happens in the browser (Google or an email
// code, no password); the platform then opens grip://auth?code=…&state=…, and the code plus this sign-in's PKCE
// verifier buys a token. The token is encrypted with the macOS keychain (safeStorage) in userData/account.json.
//
//   account:get -> Account | null        refreshed from the server; the last known account while offline
//   account:sign-in -> Account | null    opens the browser; null after 10 minutes. Any sign-in this run opened still
//                                        completes when its link comes back later, an older or a timed-out one too
//   account:sign-out                     account:changed (event to every window) -> Account | null
import { app, BrowserWindow, ipcMain, safeStorage, shell, type MenuItemConstructorOptions } from 'electron'
import { createHash, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { api, client } from './upload.ts'
import { hidden, prompt } from './windows.ts'
import { log } from './log.ts'
import { plainError } from './shell/errors.ts'
import { t } from '../src/shared/i18n.ts'

/** The Bestboy platform: links, accounts, teams. STUDIO_SHARE_URL points a dev build at a local one. */
export const SERVER = (process.env.STUDIO_SHARE_URL ?? 'https://bestboy.dev').replace(/\/+$/, '')
/** Grip in every call to it (docs/api.md): browser-like, so its counts break down by macOS version, the same for every
 *  Mac on that version. */
export const USER_AGENT = `Grip/${app.getVersion()} (Macintosh; Mac OS X ${process.getSystemVersion()})`
client.userAgent = USER_AGENT
// The answers electron/upload.ts fakes for its item calls, never in a release a user runs.
const fake = process.env.STUDIO_FAKE_UPLOAD
if ((!app.isPackaged || hidden) && (fake === '5xx' || fake === 'offline' || fake === '401')) client.fake = fake

export interface Account {
  user: { id: string; email: string; name: string; avatar: string | null; terms: string | null } // terms: the date they accepted
  team: { id: string; name: string; plan: string }
  terms: string // the date of the current Terms and Privacy Policy
  // Its `usage` stays unread: Grip says nothing about uploads until the server refuses one (electron/upload.ts).
}

let file = ''
let token = ''
let known: Account | null = null
/** Each sign-in this run opened in the browser, by its state: its PKCE verifier. One that comes back after its wait
 *  ended (10 minutes, or a newer sign-in) still signs in: the browser already told the user they are. */
const flows = new Map<string, string>()
/** Sign-ins waiting for their answer: every one hears the first that completes. */
const waiting = new Set<(a: Account | null) => void>()

/** The token uploads send, or '' when signed out. */
export const accountToken = () => token

function save() {
  const sealed = token ? safeStorage.encryptString(token).toString('base64') : ''
  writeFile(`${file}.tmp`, JSON.stringify({ token: sealed, account: known }))
    .then(() => rename(`${file}.tmp`, file))
    .catch((e) => log(`[share] could not save the account: ${e}`))
}

function emit() {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send('account:changed', known)
}

/** Signed out, here or by the server (a revoked token answers 401). `stale`: the token that was refused, which a
 *  sign-out and sign-in since may have replaced: the new one stays. */
export function forget(stale = token) {
  if (stale !== token) return log('[share] a replaced token was refused: the new sign-in stays')
  log('[share] signed out')
  token = ''
  known = null
  save()
  emit()
}

export async function refresh(): Promise<Account | null> {
  const t = token
  if (!t) return null
  try {
    known = await api(SERVER, t, 'GET', '/api/me', undefined, AbortSignal.timeout(8000))
    save()
    emit()
  } catch (e) {
    if ((e as { status?: number }).status === 401) forget(t)
    // offline: the last known account stays
  }
  return known
}

const b64url = (b: Buffer) => b.toString('base64url')

export function signIn(): Promise<Account | null> {
  const verifier = b64url(randomBytes(32))
  const challenge = b64url(createHash('sha256').update(verifier).digest())
  const state = b64url(randomBytes(16))
  flows.set(state, verifier)
  if (flows.size > 8) flows.delete(flows.keys().next().value!) // a few tries are plenty to keep
  log('[share] sign-in opened in the browser')
  return new Promise((resolve) => {
    const timer = setTimeout(() => done(null), 10 * 60e3)
    const done = (a: Account | null) => {
      clearTimeout(timer)
      waiting.delete(done)
      resolve(a)
    }
    waiting.add(done)
    shell.openExternal(`${SERVER}/login?app=grip&challenge=${challenge}&state=${state}`)
  })
}

/** grip://auth?code=…&state=…, routed here by the app shell. A state no sign-in of this run asked for cannot sign in:
 *  signed out, the user is asked to sign in again, since the browser told them they are. */
export async function completeSignIn(code: string, state: string) {
  const verifier = flows.get(state)
  if (!verifier) {
    log(`[share] a sign-in link no sign-in of this run opened${token ? ', while signed in: ignored' : ''}`)
    if (token) return // the same link opened twice
    const again = await prompt({ type: 'info', message: t('Sign in again'), detail: t('That sign-in started before Grip last opened, so Grip cannot finish it.'), buttons: [t('Sign In'), t('Cancel')], defaultId: 0, cancelId: 1 }, 1)
    if (again === 0) void signIn()
    return
  }
  flows.delete(state)
  let a: Account | null = null
  try {
    const r = await api(SERVER, '', 'POST', '/api/auth/token', { code, verifier })
    token = r.token
    a = await refresh()
    log('[share] signed in')
  } catch (e) {
    log(`[share] sign-in failed: ${(e as Error).message}`)
    void prompt({ type: 'error', message: t('Grip could not sign in'), detail: t('{reason} Try signing in again.', { reason: plainError(e).message }), buttons: [t('OK')] }, 0)
  }
  for (const f of [...waiting]) f(a)
}

export async function signOut() {
  const t = token
  if (t) await api(SERVER, t, 'POST', '/api/auth/logout', undefined, AbortSignal.timeout(5000)).catch(() => {})
  forget(t)
}

/** The menu bar's account items. */
export function accountMenuItems(): MenuItemConstructorOptions[] {
  if (!known) return [{ label: t('Sign In to Share Links…'), click: () => void signIn() }]
  return [
    { label: t('Signed In as {name}', { name: known.user.name }), enabled: false },
    { label: t('Sign Out'), click: () => void signOut() },
  ]
}

export function registerAccount() {
  file = join(app.getPath('userData'), 'account.json')
  try {
    const saved = JSON.parse(readFileSync(file, 'utf8'))
    token = saved.token ? safeStorage.decryptString(Buffer.from(saved.token, 'base64')) : ''
    known = token ? saved.account : null
  } catch {
    // first run, or unreadable: signed out
  }
  ipcMain.handle('account:get', () => refresh())
  ipcMain.handle('account:sign-in', () => signIn())
  ipcMain.handle('account:sign-out', () => signOut())
}
