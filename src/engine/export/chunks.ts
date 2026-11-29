// Export in chunks. The output's frames split into runs of CHUNK_SECONDS on one grid, each a closed GOP that
// starts on a keyframe, keyed by what its frames show: every frame's scene and motion samples, never its output
// time. A chunk encoded once (by the background renderer, electron/prerender.ts, or an earlier export) joins the
// next export again as bytes, so an export encodes only what changed since. Separate encoder sessions with one
// config write the same decoder config, which is what lets their chunks share a track.
// The AAC track is one continuous encode (AAC frames overlap, so it cannot restart mid-stream), cached in parts of
// CHUNK_SECONDS so an export reads it as it goes. No DOM, no Node: tests run it in Node.

import { EncodedPacket } from 'mediabunny'
import { sceneAt, type Prepared } from '../scene.ts'
import { motionAt } from '../compose.ts'

/** Output seconds per chunk: the export's keyframe interval, so each chunk is one closed GOP. */
export const CHUNK_SECONDS = 2

/** Where chunks live between exports (electron/prerender.ts keeps them on disk, keyed per app build). */
export interface ChunkCache {
  get(key: string): Promise<Uint8Array | null>
  /** False when the cache refused it (the disk is low). */
  put(key: string, bytes: Uint8Array): Promise<boolean>
  has(keys: string[]): Promise<boolean[]>
}

/** Frame ranges [from, to) of the chunks of `n` frames at `fps`.
 *  ponytail: one global grid, so a cut that is not a multiple of CHUNK_SECONDS shifts every chunk after it and
 *  those encode again (the background renderer hides it). Chunks anchored at each clip's start would reuse them. */
export function chunkRanges(n: number, fps: number): Array<[number, number]> {
  const size = Math.round(CHUNK_SECONDS * fps)
  return Array.from({ length: Math.ceil(n / size) }, (_, k) => [k * size, Math.min(n, (k + 1) * size)])
}

export async function hashText(text: string): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('')
}

// Numbers to a millionth: a source time reached through a cut differs in its last bits (2 + 13/30 against 73/30).
// Two values that round apart only cost a miss; two that round together differ by nothing anyone can see.
const steady = (_: string, v: unknown) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)

/** The key of frames [from, to): what each one shows, and `salt` (the encoder's settings and the media it reads). */
export function chunkKey(p: Prepared, from: number, to: number, fps: number, salt: string): Promise<string> {
  const parts = [salt]
  for (let i = from; i < to; i++) {
    const { t, ...scene } = sceneAt(p, i / fps)
    parts.push(JSON.stringify([scene, motionAt(p, i / fps) ?? 0], steady))
  }
  return hashText(parts.join('\n'))
}

type Config = VideoDecoderConfig | AudioDecoderConfig

/** A decoder config as JSON: equal strings, interchangeable streams. */
export function configJSON(c: Config): string {
  const d = c.description
  const bytes = !d ? null : ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength) : new Uint8Array(d)
  const v = c as VideoDecoderConfig
  const a = c as AudioDecoderConfig
  return JSON.stringify({
    codec: c.codec,
    ...(v.codedWidth ? { codedWidth: v.codedWidth, codedHeight: v.codedHeight, colorSpace: v.colorSpace ?? null } : {}),
    ...(a.sampleRate ? { sampleRate: a.sampleRate, numberOfChannels: a.numberOfChannels } : {}),
    description: bytes && Array.from(bytes),
  })
}

function parseConfig(json: string): Config {
  const c = JSON.parse(json)
  if (c.description) c.description = new Uint8Array(c.description)
  else delete c.description
  if (c.colorSpace === null) delete c.colorSpace
  return c
}

export interface Chunk {
  config: Config
  packets: EncodedPacket[]
}

/** Packets and their config as one buffer: a little-endian u32 header length, the header, then the packet bytes.
 *  Timestamps are stored relative to `origin` seconds, so a chunk can land anywhere its frames recur. */
export function packChunk({ config, packets }: Chunk, origin: number): Uint8Array {
  const head = new TextEncoder().encode(JSON.stringify({ config: configJSON(config), packets: packets.flatMap((p) => [p.type === 'key' ? 1 : 0, p.timestamp - origin, p.duration, p.byteLength]) }))
  const out = new Uint8Array(4 + head.length + packets.reduce((s, p) => s + p.byteLength, 0))
  new DataView(out.buffer).setUint32(0, head.length, true)
  out.set(head, 4)
  let at = 4 + head.length
  for (const p of packets) out.set(p.data, at), (at += p.byteLength)
  return out
}

/** packChunk's buffer back, or null when it is not one. */
export function unpackChunk(bytes: Uint8Array, origin: number): Chunk | null {
  try {
    const len = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(0, true)
    const head = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + len)))
    const packets: EncodedPacket[] = []
    let at = 4 + len
    for (let i = 0; i < head.packets.length; i += 4) {
      const [key, ts, duration, size] = head.packets.slice(i, i + 4)
      packets.push(new EncodedPacket(bytes.slice(at, at + size), key ? 'key' : 'delta', origin + ts, duration))
      at += size
    }
    return at === bytes.length ? { config: parseConfig(head.config), packets } : null
  } catch {
    return null
  }
}

/** A cache in memory, for checks. */
export function memoryCache(): ChunkCache & { map: Map<string, Uint8Array>; puts: number } {
  const map = new Map<string, Uint8Array>()
  const c = {
    map,
    puts: 0,
    get: async (k: string) => map.get(k) ?? null,
    put: async (k: string, b: Uint8Array) => (c.puts++, map.set(k, b), true),
    has: async (ks: string[]) => ks.map((k) => map.has(k)),
  }
  return c
}
