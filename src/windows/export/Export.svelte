<!-- Owner: export. Hidden export window. #/export?job=<id> runs one job from electron/export.ts; a crash
     here fails that job and nothing else, and main deletes the partial file. #/export?prerender=1 encodes the
     chunks the next export of a saved project needs (electron/prerender.ts), then asks main to close it.
     Both read and fill main's chunk cache. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { invoke } from '../../lib/ipc.ts'
  import { encoders } from '../../lib/encode.ts'
  import { exportProject, prerenderProject } from '../../engine/export/index.ts'
  import { OPTIONS_KEY, jobOptions, type JobSpec } from '../../engine/export/options.ts'
  import type { ChunkCache } from '../../engine/export/chunks.ts'
  import type { Project } from '../../shared/project.ts'

  let { params }: { params: URLSearchParams } = $props()
  let status = $state('Starting')

  // Send exactly the bytes in view: structured clone would copy a view's whole buffer.
  const exact = (data: Uint8Array) => (data.byteOffset || data.byteLength !== data.buffer.byteLength ? data.slice() : data)
  const cache: ChunkCache = {
    get: (key) => invoke('chunks:get', key),
    put: (key, bytes) => invoke('chunks:put', key, exact(bytes)),
    has: (keys) => invoke('chunks:has', keys),
  }

  async function prerender() {
    const job: { bundle: string; project: Project } | null = await invoke('prerender:job')
    if (!job) return
    // What the next export will ask for: the last export's settings, or a share link's when those skip the cache.
    const saved = JSON.parse(localStorage.getItem(OPTIONS_KEY) ?? 'null')
    const file = jobOptions('file', saved)
    const options = file.format === 'mp4' && !file.maxMB ? file : jobOptions('share', saved)
    status = 'Rendering ahead'
    const { encoded, frames } = await prerenderProject({ ...job, options }, cache, encoders)
    console.info(`[prerender] ${job.bundle}: ${encoded} of ${frames} frames encoded`)
  }

  onMount(async () => {
    if (params.has('prerender')) {
      await prerender().catch((e) => console.error('[prerender]', e))
      return invoke('prerender:done').catch(() => {})
    }
    const id = params.get('job') ?? ''
    try {
      const job: JobSpec = await invoke('export:job', id)
      let sent = 0
      const size = await exportProject(
        job,
        {
          write: (position, data) => invoke('export:write', id, position, exact(data)),
          progress: (p, phase) => {
            status = `${phase} ${Math.floor(p * 100)}%`
            const now = performance.now()
            if (now - sent < 200 && p < 0.99) return
            sent = now
            void invoke('export:progress', id, p, phase).catch(() => {})
          },
        },
        cache,
        encoders,
      )
      status = 'Saving'
      await invoke('export:done', id, size)
    } catch (e) {
      console.error(e)
      status = 'Failed'
      await invoke('export:fail', id, e instanceof Error ? e.message : String(e)).catch(() => {})
    }
  })
</script>

<main>{status}</main>

<style>
  main {
    height: 100vh;
    padding: 16px;
    background: var(--surface-frame);
    font-variant-numeric: tabular-nums;
  }
</style>
