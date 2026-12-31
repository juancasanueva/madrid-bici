/** The street on the bridge: asphalt, kerbs, slabs and paint, of the same stuff as the ground of the city but apart from it, for the ground there is the valley. */
import type { Mesh } from '../data'
import { at, EDGE, ENDS, HALF, HIGH, OPEN, OUT, ROAD, TOWERS, WALK } from './places'

/** What the ground is made of, see tools/city/build.py. */
const TAR = 0, EDGING = 7, SLABS = 8, FACE = 9
/** How wide the stone along the kerb is. */
const STONE = 0.28

/** Laid between the open ends of the bridge, squares short enough for the light to follow it. */
export function surface(): Mesh {
  const pos: number[] = [], tag: number[] = [], idx: number[] = []
  const add = (corners: [u: number, y: number, w: number][], of: number) => {
    const k = tag.length
    for (const [u, y, w] of corners) { const [x, z] = at(u, w); pos.push(x, y, z); tag.push(of) }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  /** Seen from above; w to the right as one looks south to north. */
  const lay = (u0: number, u1: number, w0: number, w1: number, y: number, of: number) => add([[u0, y, w0], [u0, y, w1], [u1, y, w1], [u1, y, w0]], of)
  const [from, to] = OPEN, n = 12, long = (to - from) / n
  for (let i = 0; i < n; i++) {
    const a = from + i * long, b = a + long
    for (const [w0, w1] of [[-ROAD, 0], [0, ROAD]]) lay(a, b, w0, w1, HIGH, TAR)
    for (const side of [-1, 1]) {
      const w = side * ROAD, e = side * (ROAD + STONE), o = side * (HALF - 0.05), [e0, e1] = side < 0 ? [e, w] : [w, e], [o0, o1] = side < 0 ? [o, e] : [e, o]
      add(side < 0 ? [[b, HIGH, w], [a, HIGH, w], [a, WALK, w], [b, WALK, w]] : [[a, HIGH, w], [b, HIGH, w], [b, WALK, w], [a, WALK, w]], FACE)
      lay(a, b, e0, e1, WALK, EDGING); lay(a, b, o0, o1, WALK, SLABS)
    }
  }
  // Out onto the balconies.
  for (const [a, b] of TOWERS) for (const side of [-1, 1]) { const [w0, w1] = side < 0 ? [-OUT + EDGE.half, -HALF + 0.05] : [HALF - 0.05, OUT - EDGE.half]; lay(a, b, w0, w1, WALK, SLABS) }
  return { pos: new Float32Array(pos), tag: new Float32Array(tag), idx: new Uint32Array(idx), info: { points: tag.length, index: idx.length, width: 1, groups: [[0, idx.length]] } }
}

/** What is painted on it from one end of the two streets to the other, as in the paint of the city: kind, x, z, turn, how long, how wide. Two lines in the middle, broken ones between the lanes, arrows, and the signs that bicycles share them. */
export function paint(): Float32Array {
  const out: number[] = [], [from, to] = ENDS
  const put = (kind: number, u: number, w: number, long: number, wide: number, back = false) => { const [x, z] = at(u, w), [p, q] = at(u + (back ? -1 : 1), w); out.push(kind, x, z, Math.atan2(q - z, p - x), long, wide) }
  for (let u = from; u < to; u += 8.6) { const long = Math.min(8.6, to - u); for (const w of [-0.16, 0.16]) put(0, u + long / 2, w, long, 0.12) }
  for (let u = from + 1; u + 2 < to; u += 5.5) for (const w of [-3.2, 3.2]) put(0, u + 1, w, 2, 0.12)
  // Southwards one drives on the west side, northwards on the east side.
  for (const u of [-46, 40]) { put(3, u, 4.9, 2.4, 1.7); put(3, -u - 4, -4.9, 2.4, 1.7, true) }
  return new Float32Array(out)
}
