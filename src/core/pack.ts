/** Reads the lists of numbers that tools/assets/pack.py has packed: steps from one number to the next, their low bytes first. */
export const KINDS = { f32: Float32Array, u32: Uint32Array, u16: Uint16Array, i16: Int16Array, u8: Uint8Array, i8: Int8Array }
export type Numbers = Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer> | Uint16Array<ArrayBuffer> | Int16Array<ArrayBuffer> | Uint8Array<ArrayBuffer> | Int8Array<ArrayBuffer>
export interface Pack { of: Record<string, Numbers>; about: any }

/** many things of so many numbers each; planes: bytes of a step, for each of them; grain: what 1 stands for; row: places in a row of a map. */
interface List { name: string; kind: keyof typeof KINDS; many: number; wide: number; planes: number[]; grain?: number; row?: number }

export function opened(file: ArrayBuffer): Pack {
  const all = new Uint8Array(file)
  if (new TextDecoder().decode(all.subarray(0, 4)) !== 'PACK') throw new Error('This is not a pack')
  const size = new DataView(file).getUint32(4, true), { lists, about } = JSON.parse(new TextDecoder().decode(all.subarray(8, 8 + size))) as { lists: List[]; about: any }
  const of: Record<string, Numbers> = {}
  let at = 8 + size
  if (all.length !== lists.reduce((s, l) => s + l.many * l.planes.reduce((a, b) => a + b, 0), at)) throw new Error('The pack was cut off')
  for (const { name, kind, many, wide, planes, grain, row } of lists) {
    const out = new KINDS[kind](many * wide) as Numbers
    // Numbers without a grain are told bit by bit.
    const to = kind === 'f32' && !grain ? new Int32Array(out.buffer) : out
    planes.forEach((deep, c) => {
      const step = steps(all, at, many, deep)
      at += many * deep
      if (row) for (let i = 0, along = 0; i < many; i++) { along = i % row ? along + step(i) : step(i); to[i * wide + c] = i < row ? along : (along + to[(i - row) * wide + c]) }
      else if (grain) for (let i = 0, last = 0; i < many; i++) { last += step(i); to[i * wide + c] = last * grain }
      else for (let i = 0, last = 0; i < many; i++) { last = (last + step(i)) | 0; to[i * wide + c] = last }
    })
    if (row && grain) for (let i = 0; i < to.length; i++) to[i] *= grain
    of[name] = out
  }
  return { of, about }
}

/** The steps of a list, put together from their bytes. */
function steps(all: Uint8Array, at: number, many: number, deep: number): (i: number) => number {
  const signed = (code: number) => (code >>> 1) ^ -(code & 1), b = at + many, c = b + many, d = c + many
  if (deep === 1) return (i) => signed(all[at + i])
  if (deep === 2) return (i) => signed(all[at + i] | (all[b + i] << 8))
  if (deep === 3) return (i) => signed(all[at + i] | (all[b + i] << 8) | (all[c + i] << 16))
  return (i) => signed(all[at + i] | (all[b + i] << 8) | (all[c + i] << 16) | (all[d + i] << 24))
}
