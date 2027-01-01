/** The roofs of the Palacio de la Equitativa, and the storeys of today that were set back on them: plain pale stone and glass; and its walls to the yards behind. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { lid } from '../espana/mould'
import { pane } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { HOUSES } from './places'
import { BAND, block, CORNICE, courses, CREAM, DARK, IMPOST, LEDGE, on, PLASTER, ROOF, SLAB, strip, TOP, wall } from './plan'

/** A storey set back: windows as wide as told in a plain wall along the edges that face a street, plain walls elsewhere. */
function storey(s: Shape, { ring, eaves }: { ring: Spot[]; eaves: number }, from: number, open: number, seed: number) {
  on(s, 0, 0); lid(s, ring, eaves - 0.25, ROOF)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], long = wall(s, a, b); if (i >= open) { quad(s, 0, long, from, eaves, 0, PLASTER); return }
    const foot = from + 0.75, head = eaves - 0.75, n = Math.max(1, Math.round(long / 3.5)), wide = long / n
    quad(s, 0, long, from, foot, 0, CREAM); quad(s, 0, long, head, eaves - 0.3, 0, CREAM); block(s, 0, long, eaves - 0.3, eaves, 0.28, CREAM, '', -0.4)
    for (let k = 0; k < n; k++) { const u = k * wide, h = long < 3 ? long * 0.3 : 1.15, c = u + wide / 2; quad(s, u, c - h, foot, head, 0, CREAM); quad(s, c + h, u + wide, foot, head, 0, CREAM); pane(s, [c - h, c + h, foot, head], -0.18, own(seed + i, k)); if (small) continue; s.flat([[c - h, head, -0.18], [c + h, head, -0.18], [c + h, head, 0], [c - h, head, 0]], CREAM).flat([[c - h, foot, -0.18], [c - h, head, -0.18], [c - h, head, 0], [c - h, foot, 0]], CREAM).flat([[c + h, foot, 0], [c + h, head, 0], [c + h, head, -0.18], [c + h, foot, -0.18]], CREAM); for (const x of [c - h + 0.03, c, c + h - 0.03]) block(s, x - 0.03, x + 0.03, foot, head, -0.12, DARK, 'ktb', -0.18) }
  })
}
/** One of its narrow sides, in the same courses as its fronts. */
function side(s: Shape, long: number) {
  strip(s, 0, long, -1.1); courses(s, 0, long, IMPOST[1], SLAB[0] - 0.05, 0.09); block(s, 0, long, SLAB[0] - 0.05, SLAB[1], 0.16); block(s, 0, long, BAND[0] - 0.14, BAND[0] + 0.06, 0.13); block(s, 0, long, BAND[1] - 0.04, LEDGE, 0.16)
  quad(s, 0, long, CORNICE[0] - 0.01, TOP, 0, CREAM); block(s, 0, long, CORNICE[0], CORNICE[0] + 0.3, 0.14); block(s, 0, long, CORNICE[1] - 0.3, CORNICE[1], 0.3)
}
export function roofs(s: Shape) {
  const { house, step, top } = HOUSES, streets = 10; on(s, 0, 0); lid(s, house.ring as Spot[], CORNICE[1] + 0.1, ROOF)
  // The yards behind: plain walls from the ground up; stone where it steps out before the houses beside it.
  house.ring.forEach((a, i) => { if (i < streets) return; const long = wall(s, a as Spot, house.ring[(i + 1) % house.ring.length] as Spot); if (i === streets || i === house.ring.length - 1) side(s, long); else quad(s, 0, long, -1.5, TOP, 0, PLASTER)
    block(s, 0, long, TOP - 0.02, TOP + 0.06, 0.06, CREAM, 'b', -0.3) })
  storey(s, step as { ring: Spot[]; eaves: number }, CORNICE[1], 6, 1500); storey(s, top as { ring: Spot[]; eaves: number }, step.eaves - 0.3, 6, 1540)
}
