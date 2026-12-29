// The export eval's page (eval.ts opens it in a hidden window): one project's export jobs through the export engine
// of the checkout at ?root, each file sent to the eval's /write, then window.__res.
type Job = { name: string; quality: string; size: number; codec: string; cut?: [number, number]; cache?: boolean }

const q = new URLSearchParams(location.search)
const [root, bundle] = [q.get('root')!, q.get('bundle')!]
const jobs: Job[] = JSON.parse(q.get('jobs')!)
const engine = (path: string) => import(/* @vite-ignore */ `/@fs${root}/src/${path}`)
const w = window as unknown as { __res: unknown }
export {} // a module, so it may await at its top level

try {
  const [{ exportProject }, { defaultOptions }, { fileUrl }, { removeOutputRange }, { migrate }] = await Promise.all(['engine/export/index.ts', 'engine/export/options.ts', 'engine/media/index.ts', 'shared/timemap.ts', 'shared/migrate.ts'].map(engine))
  // The window's encoder (main's native one): an engine from before it encoded in the page and takes none.
  const { encoders } = await engine('lib/encode.ts').catch(() => ({ encoders: undefined }))
  const project = migrate(await (await fetch(fileUrl(`${bundle}/project.json`))).json()) // as the editor opens it
  // One cache for the page's jobs, in memory: what the chunk store on disk holds between exports.
  const map = new Map<string, Uint8Array>()
  let puts = 0
  const cache = { get: async (k: string) => map.get(k) ?? null, put: async (k: string, b: Uint8Array) => (puts++, map.set(k, b.slice()), true), has: async (ks: string[]) => ks.map((k) => map.has(k)) }
  const send = async (url: string, body?: Uint8Array) => {
    const res = await fetch(url, { method: 'POST', body: body?.slice() })
    if (!res.ok) throw new Error(`${url}: ${await res.text()}`)
  }
  // The studio export's own frames, one every 10 s, for the eval to hold the file against: the base's export is no
  // truth for the pixels (eval.ts MIN_SAME). The canvas reads back through a 2D context, as the frame was drawn.
  let canvas: HTMLCanvasElement
  const dump = (i: number) => {
    const c = new OffscreenCanvas(canvas.width, canvas.height)
    const g = c.getContext('2d')!
    g.drawImage(canvas, 0, 0)
    const px = new Uint8Array(g.getImageData(0, 0, c.width, c.height).data.buffer)
    return send(`/write?f=frame-${i}-${c.width}x${c.height}.rgba&pos=0&size=${px.length}`, px)
  }
  const dumping = encoders && {
    ...encoders,
    canvas: (w: number, h: number) => (canvas = encoders.canvas(w, h)),
    open: async (...a: Parameters<typeof encoders.open>) => {
      const s = await encoders.open(...a)
      return { ...s, add: async (i: number, last: boolean) => (i % 600 === 0 && (await dump(i)), s.add(i, last)) }
    },
  }
  const results = []
  for (const j of jobs) {
    const p = structuredClone(project)
    if (j.cut) p.clips = removeOutputRange(p.clips, ...j.cut)
    const options = { ...defaultOptions(), size: j.size, codec: j.codec, quality: j.quality, maxMB: 0 }
    const [before, t0] = [puts, performance.now()]
    const size = await exportProject(
      { id: j.name, name: j.name, bundle, options, dest: 'file', path: '', state: 'running', progress: 0, phase: 'Starting', project: p },
      { write: (pos: number, data: Uint8Array) => send(`/write?f=${j.name}&pos=${pos}`, data), progress: () => {} },
      j.cache ? cache : undefined,
      j.name === 'head-studio' ? dumping : encoders,
    )
    const ms = performance.now() - t0
    await send(`/write?f=${j.name}&size=${size}`)
    results.push({ name: j.name, ms: Math.round(ms), encoded: puts - before })
  }
  w.__res = { ok: true, results }
} catch (e) {
  w.__res = { ok: false, error: String(e instanceof Error ? e.stack : e) }
}
