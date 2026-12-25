/** Files of the game, with a running count for the loading line. */
let asked = 0
let come = 0
export const progress = () => (asked ? come / asked : 0)

async function fetched(path: string) {
  asked++
  const answer = await fetch(`./${path}`)
  if (!answer.ok) throw new Error(`${path}: ${answer.status}`)
  const body = await answer.arrayBuffer()
  come++
  return body
}

export async function bytes(path: string): Promise<ArrayBuffer> {
  const body = await fetched(path)
  const head = new Uint8Array(body, 0, 2)
  // Some servers have unpacked it already.
  if (head[0] !== 0x1f || head[1] !== 0x8b) return body
  return new Response(new Blob([body]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
export const floats = async (path: string) => new Float32Array(await bytes(path))
export const words = async (path: string) => new Uint32Array(await bytes(path))
export const json = async <T>(path: string): Promise<T> => JSON.parse(new TextDecoder().decode(await fetched(path)))
export async function picture(path: string): Promise<ImageBitmap> {
  return createImageBitmap(new Blob([await fetched(path)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
}
