// Owner: camera. "camera:*" IPC channels and post-recording camera analysis.
//   camera:list() -> CameraDevice[]   webcams, Continuity Cameras, iPhone/iPad screens (kind 'ios'), with formats
//   camera:analyze(bundle, retry?)    (re)run the analysis, e.g. for a project recorded before it existed;
//                                     `retry` runs one that failed before on the same file
// Broadcasts to every window:
//   camera:devices (CameraDevice[])                       a camera or iPhone/iPad was plugged in or out
//   camera:progress ({ bundle, progress })                analysis progress, 0..1
//   camera:analyzed ({ bundle, matte, faces } | { bundle, error } | { bundle, aborted: true })
//     On success sources.camera.matte/.faces are in project.json (updateProject), and open editors
//     already got them through projects:sources. `error` also comes at once for an analysis that failed
//     before (failedBefore). `aborted`: a quit stopped it, and the next open runs it again.
// Each analysis is analysis work (electron/work.ts): a quit names it and aborts it.
import { BrowserWindow, ipcMain } from 'electron'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { failedBefore, rememberFailure } from './audio.ts'
import { log } from './log.ts'
import { native } from './native.ts'
import { localized } from '../src/shared/messages.ts'
import type { Project } from '../src/shared/project.ts'
import { bundleArg, projectEvents, readProject, updateProject } from './projects.ts'
import { begin } from './work.ts'

const running = new Map<string, Promise<void>>()

function broadcast(channel: string, payload: unknown) {
  for (const w of BrowserWindow.getAllWindows()) if (!w.isDestroyed()) w.webContents.send(channel, payload)
}

export function registerCamera() {
  ipcMain.handle('camera:list', () => native.listCameras())
  ipcMain.handle('camera:analyze', (_e, bundle: unknown, retry: unknown) => analyzeCamera(bundleArg(bundle), retry === true))
  // AVFoundation's first discovery takes ~60 ms: a worker thread pays it now, before the toolbar asks,
  // and the watch, which would wait for the same setup on the main thread, comes after it.
  const watch = () => native.watchCameras(() => void native.listCameras().then((list) => broadcast('camera:devices', list)))
  native.listCameras().then(watch, watch)
  // An analysis cut short (quit, crash) or a recording that never had one finishes on the next open.
  projectEvents.on('opened', (bundle: string, p: Project) => {
    if (p.sources.camera && !(p.sources.camera.matte && p.sources.camera.faces)) void analyzeCamera(bundle)
  })
}

/** Called by recording.ts after a recording with a camera stops. Runs in the background; never
 *  throws. A second call for the same bundle while one runs returns the running one. A camera file it
 *  failed on before is skipped unless `retry` (failedBefore). */
export function analyzeCamera(bundle: string, retry = false): Promise<void> {
  bundle = resolve(bundle)
  let job = running.get(bundle)
  if (!job) {
    job = analyze(bundle, retry).finally(() => running.delete(bundle))
    running.set(bundle, job)
  }
  return job
}

async function analyze(bundle: string, retry: boolean) {
  const name = basename(bundle, '.grip')
  const said = (line: string) => log(`[camera] “${name}”: analysis ${line}`)
  const abort = new AbortController()
  let work: ReturnType<typeof begin> | undefined
  let file: string | undefined
  let outcome = 'done'
  try {
    const camera = (await readProject(bundle)).sources.camera
    if (!camera) return
    file = camera.file
    const before = retry ? null : await failedBefore(bundle, file, 'camera')
    if (before !== null) {
      said(`skipped, it failed before: ${before}`)
      return broadcast('camera:analyzed', { bundle, error: localized(before) })
    }
    work = begin('analysis', name, { path: bundle, abort: () => abort.abort() })
    // Work that begins after a confirmed quit is aborted on the next microtask, and the addon never
    // hears an abort that came before the call.
    await Promise.resolve()
    abort.signal.throwIfAborted()
    said('started')
    const out = await native.analyzeCamera(
      join(bundle, camera.file),
      join(bundle, dirname(camera.file)),
      (progress) => broadcast('camera:progress', { bundle, progress }),
      abort.signal,
    )
    const result = { matte: relative(bundle, out.matte), faces: relative(bundle, out.faces) }
    // Patched under the projects lock: an editor autosave in between keeps the new fields.
    let applied = false
    await updateProject(bundle, (p) => {
      if (p.sources.camera?.file !== camera.file) return // the camera source changed meanwhile
      Object.assign(p.sources.camera, result)
      applied = true
    })
    await rememberFailure(bundle, camera.file, 'camera', null)
    said(applied ? 'done' : 'done, but the camera source changed meanwhile')
    if (applied) broadcast('camera:analyzed', { bundle, ...result })
  } catch (e) {
    if (abort.signal.aborted) {
      said((outcome = 'aborted'))
      return broadcast('camera:analyzed', { bundle, aborted: true }) // the editor's progress never sticks
    }
    const error = e instanceof Error ? e.message : String(e)
    said((outcome = `failed: ${error}`))
    if (file) await rememberFailure(bundle, file, 'camera', error)
    broadcast('camera:analyzed', { bundle, error: localized(error) })
  } finally {
    work?.end(outcome)
  }
}
