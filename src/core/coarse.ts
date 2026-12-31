/** The same shape for far away: corners that lie closer together than can be told apart become one, and what is left without a face goes. */
import { BufferAttribute, BufferGeometry } from 'three/webgpu'

type Numbers = ArrayLike<number>
/** What tells corners apart that lie side by side: the way they look in quarters, everything else in steps of so much of its range. */
const STEPS: Record<string, number> = { normal: 1.5, uv: 24 }, USUAL = 24
/** The most boxes along x, y and z: together they make one whole number. */
const X = 2048, Y = 1024, Z = 2048

/** A number for each corner: the same for those that face the same way in the same colour. */
export function looks(g: BufferGeometry): Int32Array {
  const many = g.attributes.position.count, out = new Int32Array(many)
  for (const [name, a] of Object.entries(g.attributes)) {
    if (name === 'position') continue
    const all = a.array as Numbers, size = a.itemSize, wide = a.normalized ? 1 / (all instanceof Int8Array ? 127 : all instanceof Uint8Array ? 255 : all instanceof Int16Array ? 32767 : 65535) : 1, step = (STEPS[name] ?? USUAL) * wide, parts = name === 'normal' ? 3 : size
    for (let i = 0, k = 0; i < many; i++, k += size) { let h = out[i]; for (let c = 0; c < parts; c++) h = Math.imul(h ^ ((all[k + c] * step + 512.5) | 0), 0x9e3779b1); out[i] = h ^ (h >>> 15) }
  }
  return out
}

/** Room to look corners up by their box and look, used again and again; and for every corner of the shape in which round it was last asked for, its box and where it was found: most are shared by several triangles. */
let slots = new Int32Array(0), codes = new Int32Array(0), asked = new Int32Array(0), boxes = new Int32Array(0), own = new Int32Array(0), round = 0

/**
 * Triangles between corners of the shape itself, one of each look for each box of `side` metres, the nearest to its middle.
 * No corner moves out of its box: a wall of thin courses stays whole, while a bar thinner than a box is gone.
 */
export function coarser(p: Numbers, look: Int32Array, idx: Numbers, side: number): Uint32Array<ArrayBuffer> {
  const many = idx.length, per = 1 / side
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
  for (let i = 0; i < many; i++) { const k = idx[i] * 3, x = p[k], y = p[k + 1], z = p[k + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z }
  // The boxes lie alike for all pieces of the city.
  const cx = Math.floor(x0 * per), cy = Math.floor(y0 * per), cz = Math.floor(z0 * per)
  if (Math.floor(x1 * per) - cx >= X || Math.floor(y1 * per) - cy >= Y || Math.floor(z1 * per) - cz >= Z) return Uint32Array.from(idx)
  let size = 1024
  while (size < many) size *= 2
  if (slots.length < size) { slots = new Int32Array(size); codes = new Int32Array(size) }
  if (asked.length < look.length) { asked = new Int32Array(look.length); boxes = new Int32Array(look.length); own = new Int32Array(look.length) }
  const mask = size - 1; round++
  slots.fill(-1, 0, size)
  for (let i = 0; i < many; i++) {
    const v = idx[i]; if (asked[v] === round) continue
    asked[v] = round
    const k = v * 3, l = look[v], x = p[k] * per - cx, y = p[k + 1] * per - cy, z = p[k + 2] * per - cz, code = (x << 21) | (y << 11) | z
    let h = Math.imul(code ^ l, 0x9e3779b1); h = (h ^ (h >>> 15)) & mask
    while (slots[h] >= 0 && (codes[h] !== code || look[slots[h]] !== l)) h = (h + 1) & mask
    const was = slots[h]
    if (was < 0) { slots[h] = v; codes[h] = code }
    else { const q = was * 3, mx = (x | 0) + 0.5, my = (y | 0) + 0.5, mz = (z | 0) + 0.5; if (Math.abs(x - mx) + Math.abs(y - my) + Math.abs(z - mz) < Math.abs(p[q] * per - cx - mx) + Math.abs(p[q + 1] * per - cy - my) + Math.abs(p[q + 2] * per - cz - mz)) slots[h] = v }
    boxes[v] = code; own[v] = h
  }
  const out = new Uint32Array(many); let n = 0
  for (let i = 0; i < many; i += 3) {
    const u = idx[i], v = idx[i + 1], w = idx[i + 2], a = boxes[u], b = boxes[v], c = boxes[w]
    if (a === b || b === c || c === a) continue
    out[n] = slots[own[u]]; out[n + 1] = slots[own[v]]; out[n + 2] = slots[own[w]]; n += 3
  }
  return out.slice(0, n)
}

/** A shape of its own that shares the corners of another, for far away. */
export function afar(g: BufferGeometry, side: number): BufferGeometry {
  const out = new BufferGeometry(), { position } = g.attributes, list = coarser(position.array, looks(g), g.index!.array, side)
  for (const name of Object.keys(g.attributes)) out.setAttribute(name, g.attributes[name])
  return out.setIndex(new BufferAttribute(position.count < 65536 ? new Uint16Array(list) : list, 1))
}
