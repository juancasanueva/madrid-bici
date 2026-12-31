/** The two pairs of towers beside the middle arch: tall slabs with narrow slots from the granite up to the street, a balcony on each, and the pillars that stand in line with them under it. */
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { BEAM, SLAB } from './arches'
import { COPING, DEEP, EDGED, GRANITE, IRON, on, PALE, round, SHADY, slotted } from './concrete'
import { OUT, RIB, RIBS, TOWERS } from './places'

/** From the inner face of the outer ribs to the front, which stands a little behind the balcony. */
const INNER = 7.95, FRONT = OUT - 0.2
/** Where the granite ends, where the slots begin and end. */
const BASE = -20.4, SLOTS = [-18.6, -6.4] as const, FOOT = -28
const PLINTH = 0.14

/** Two flat bands beside every slot stand a little before the wall. */
function bands(s: Shape, long: number, slots: Spot[], v0: number, v1: number) {
  const edges = [0, ...slots.flat(), long]
  for (let i = 0; i + 1 < edges.length; i += 2) { const [a, b] = [edges[i], edges[i + 1]], in_ = Math.min((b - a) * 0.22, 0.16); if (b - a > 0.5) s.box(a + (i ? in_ : 0), v0, 0, b - (i + 2 < edges.length ? in_ : 0), v1, 0.09, EDGED, 'kb') }
}
/** Iron crosses behind which one climbed up inside. */
function lattice(s: Shape, [a, b]: Spot, v0: number, v1: number) {
  for (let v = v0 + 0.3; v + 1.1 < v1; v += 1.1) s.bar([a, v, -0.2], [b, v + 1.1, -0.2], 0.03, 0.03, IRON, [0, 0, 1]).bar([a, v, -0.2], [b, v, -0.2], 0.03, 0.03, IRON, [0, 0, 1])
}
export function towers(s: Shape) {
  for (const [a, b] of TOWERS) {
    for (const side of [-1, 1]) {
      const [w0, w1] = side > 0 ? [INNER, FRONT] : [-FRONT, -INNER]
      round(s, a - PLINTH, w0 - PLINTH, b + PLINTH, w1 + PLINTH, (long) => { s.flat([[0, FOOT, 0], [long, FOOT, 0], [long, BASE, 0], [0, BASE, 0]], GRANITE).box(-0.06, BASE - 0.3, 0, long + 0.06, BASE, 0.06, COPING, 'k') })
      on(s, 0, 0).flat([[a - PLINTH, BASE, w1 + PLINTH], [b + PLINTH, BASE, w1 + PLINTH], [b + PLINTH, BASE, w0 - PLINTH], [a - PLINTH, BASE, w0 - PLINTH]], COPING)
      round(s, a, w0, b, w1, (long, k) => {
        // To the front one slot, to the arches two; none where the pillars behind it stand.
        const front = k === (side > 0 ? 0 : 2), rear = k === (side > 0 ? 2 : 0), slots: Spot[] = front ? [[long / 2 - 0.27, long / 2 + 0.27]] : rear ? [] : [[long * 0.24, long * 0.24 + 0.5], [long * 0.62, long * 0.62 + 0.5]]
        slotted(s, long, BASE, SLAB + 0.3, slots, SLOTS[0], SLOTS[1], 0.55, PALE)
        if (rear) return
        bands(s, long, slots, BASE, SLOTS[1] + 0.9)
        if (front) { lattice(s, slots[0], SLOTS[0], SLOTS[1]); s.box(long / 2 - 0.62, BASE, 0.09, long / 2 + 0.62, BASE + 1.5, 0.2, EDGED, 'kb').box(long / 2 - 0.24, BASE + 0.45, 0.2, long / 2 + 0.24, BASE + 1.1, 0.205, DEEP, 'k') }
      })
    }
    // Under the street: pillars over the inner ribs, and beams that tie them together.
    for (const w of [-RIBS[0], RIBS[0]]) {
      round(s, a + 0.1, w - RIB, b - 0.1, w + RIB, (long, k) => { s.flat([[0, FOOT, 0], [long, FOOT, 0], [long, BASE, 0], [0, BASE, 0]], GRANITE); slotted(s, long, BASE, SLAB, k % 2 ? [[long / 2 - 0.2, long / 2 + 0.2]] : [[long * 0.32, long * 0.68]], SLOTS[0], SLOTS[1], 0.4, PALE) })
    }
    on(s, 0, 0)
    for (const v of [-13.2, BEAM - 0.7]) for (const [p, q] of [[-INNER, -RIBS[0] - RIB], [-RIBS[0] + RIB, RIBS[0] - RIB], [RIBS[0] + RIB, INNER]]) for (const u of [a + 0.5, b - 0.5]) s.box(u - 0.22, v, p, u + 0.22, v + (v < -10 ? 0.9 : SLAB - v), q, SHADY, 'fk')
  }
}
