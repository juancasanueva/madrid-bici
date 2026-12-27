import { moved } from './moves'
import { opened, type Pack } from './pack'

/** Fetches a file and makes of it what the game wants, beside the main thread: see loader.ts. */
export type Job =
  /** The bytes, unpacked. */
  | { path: string; kind: 'bytes' }
  /** Lists of numbers, see pack.ts. */
  | { path: string; kind: 'pack' }
  /** The same with movements in it, see moves.ts. */
  | { path: string; kind: 'moves'; half: boolean }
  /** A picture ready for the graphics card. */
  | { path: string; kind: 'picture' }
  /** The points of a picture that holds smaller ones in rows, one of these after the other. woven: so many times four grey ones at its head become the four channels of one. */
  | { path: string; kind: 'squares'; wide: number; deep: number; woven?: number }

export interface Squares { data: Uint8Array; count: number }

/** What came of it, and what of that is given away instead of copied. */
export async function take(job: Job, base: string): Promise<{ out: ArrayBuffer | ImageBitmap | Squares | Pack; give: Transferable[] }> {
  const answer = await fetch(new URL(job.path, base))
  if (!answer.ok) throw new Error(`${job.path}: ${answer.status}`)
  if (job.kind === 'bytes') {
    const out = await unpacked(await answer.arrayBuffer())
    return { out, give: [out] }
  }
  if (job.kind === 'pack' || job.kind === 'moves') {
    const pack = opened(await unpacked(await answer.arrayBuffer())), out = job.kind === 'moves' ? moved(pack, job.half) : pack
    return { out, give: Object.values(out.of).map((l) => l.buffer) }
  }
  const image = await createImageBitmap(await answer.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  if (job.kind === 'picture') return { out: image, give: [image] }
  const out = cut(image, job.wide, job.deep, job.woven ?? 0)
  image.close()
  return { out, give: [out.data.buffer] }
}

async function unpacked(body: ArrayBuffer): Promise<ArrayBuffer> {
  const head = new Uint8Array(body, 0, Math.min(body.byteLength, 2))
  // Some servers have unpacked it already.
  if (head[0] !== 0x1f || head[1] !== 0x8b) return body
  return new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

function cut(image: ImageBitmap, wide: number, deep: number, woven: number): Squares {
  const across = image.width / wide, all = across * (image.height / deep), count = all - woven * 3, each = wide * deep * 4
  const pen = new OffscreenCanvas(wide, deep).getContext('2d', { willReadFrequently: true })!, data = new Uint8Array(each * count)
  for (let i = 0; i < all; i++) {
    pen.drawImage(image, -(i % across) * wide, -Math.floor(i / across) * deep)
    const points = pen.getImageData(0, 0, wide, deep).data
    if (i < woven * 4) for (let at = (i >> 2) * each + (i & 3), k = 0; k < each; k += 4) data[at + k] = points[k]
    else data.set(points, (i - woven * 3) * each)
  }
  return { data, count }
}
