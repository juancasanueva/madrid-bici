/** The strip of garden before the Hospicio: a railing of plain bars on a low wall of granite, its gate open towards the portal, ivy under the small trees, blocks of pale stone to sit on. */
import { small } from '../../core/small'
import { along } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { within } from '../espana/planting'
import { run } from '../espana/mould'
import { clipped, leaf } from '../leafy'
import { row } from '../oriente/seating'
import { paint, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, BEDS, GATE, HOSPICE, RAILING } from './places'
import { IRON } from './plan'

type Ground = (x: number, z: number) => number
/** The wall: half as thick, how high; the bars over it. */
export const WALLED = { half: 0.17, high: 0.42 } as const, BARS = 1.95
const GRANITE = paint([0.3, 0.292, 0.275], 'stone', { rough: 0.84 }), PALE = paint([0.52, 0.505, 0.47], 'stone', { rough: 0.6 }), IVY = [leaf([0.03, 0.07, 0.022], 0.35), leaf([0.042, 0.092, 0.026], 0.6)]
/** How far out the railing lies at a place of the front. */
export const out = (u: number) => { const i = Math.max(1, RAILING.findIndex(([a]) => a >= u)), [a, b] = [RAILING[i - 1], RAILING[i]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]) }
/** Both stretches of it, to the left and to the right of the gate. */
export const STRETCHES: Spot[][] = [[...RAILING.filter(([u]) => u < GATE[0]), [GATE[0], out(GATE[0])]], [[GATE[1], out(GATE[1])], ...RAILING.filter(([u]) => u > GATE[1])]]
/** The blocks of stone at the edge of the ivy: middle, u and w; how long. */
export const SEATS: Spot[] = [[-24, 2.42], [-17.5, 3.1], [-10.6, 3.95], [-1.4, 5.35], [13.7, 9.05], [18.9, 10], [24.2, 11.1]], BLOCK = { long: 1.7, deep: 0.5, high: 0.46 } as const

/** Bars along a stretch, posts at its corners and every two and a half metres. */
function bars(s: Shape, line: Spot[], ground: Ground) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.5)), turn = HOSPICE.turn + Math.atan2(b[1] - a[1], b[0] - a[0])
    for (let k = 0; k < n; k++) {
      const p = (t: number): Spot => at(a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n), [x, z] = p(k), [x1, z1] = p(k + 1), y = ground(x, z) + WALLED.high, drop = ground(x1, z1) + WALLED.high - y, long = l / n
      s.stand(x, y, z, turn); const lift = (u: number) => (drop * u) / long
      for (const v of [0.12, BARS - 0.14]) s.bar([0, v, 0], [long, v + drop, 0], 0.05, 0.03, IRON); s.box(-0.028, -0.05, -0.028, 0.028, BARS + 0.02, 0.028, IRON, 'b')
      along(0.02, long - 0.02, small ? 0.26 : 0.13, (u) => s.box(u - 0.01, lift(u) - 0.02, -0.01, u + 0.01, lift(u) + BARS, 0.01, IRON, small ? 'tbk' : 'b'))
    }
  }
}
/** Leaves of the gate, swung in: hinge, how long, their foot over the ground. */
const LEAF = 2
const leaves = (s: Shape, ground: Ground) => { for (const u of GATE) { const w = out(u) - 0.05, [x, z] = at(u, w); s.stand(x, ground(x, z) + 0.06, z, HOSPICE.turn - Math.PI / 2); const top = WALLED.high + BARS - 0.1; for (const v of [0.05, 0.9, top - 0.05]) s.box(0, v - 0.025, -0.018, LEAF, v + 0.025, 0.018, IRON, ''); for (const q of [0, LEAF]) s.box(q - 0.03, 0, -0.03, q + 0.03, top, 0.03, IRON, 'b'); along(0.06, LEAF - 0.06, small ? 0.26 : 0.13, (q) => s.box(q - 0.01, 0.05, -0.01, q + 0.01, top, 0.01, IRON, 'tb')) } }
const seat = (u: number) => Math.atan2(out(u + 0.5) - out(u - 0.5), 1)

export const strip: Thing = {
  name: 'garden strip of the Hospicio', holes: [], lamps: [], shut: BEDS.map((bed) => bed.map((p) => at(...p))),
  posts: [...STRETCHES.flatMap((l) => fence(l.map((p) => at(...p)), 0.3)), ...GATE.flatMap((u) => fence([at(u, out(u)), at(u, out(u) - LEAF)], 0.3)), ...SEATS.flatMap(([u, w]) => { const a = seat(u), d = 0.6; return [-d, 0, d].map((k) => { const [x, z] = at(u + Math.cos(a) * k, w + Math.sin(a) * k); return { x, z, r: 0.36 } }) })],
  room: [...STRETCHES.flatMap((l) => fence(l.map((p) => at(...p)), 0.9)), ...[1, 3].map((k) => { const [x, z] = at((GATE[0] + GATE[1]) / 2, out(4.7) + k); return { x, z, r: 2 } })],
  build(s, ground) {
    const lift = (u: number, w: number) => ground(...at(u, w)), { half, high } = WALLED
    s.stand(HOSPICE.x, 0, HOSPICE.z, HOSPICE.turn); for (const l of STRETCHES) run(s, l, [[-half, high], [-half, -0.3], [half, -0.3], [half, high - 0.03], [half - 0.03, high], [0.03 - half, high], [-half, high - 0.03]].slice(2).concat([[-half, -0.3]]) as Spot[], GRANITE, false, lift)
    for (const l of STRETCHES) for (const [end, next] of [[l[0], l[1]], [l[l.length - 1], l[l.length - 2]]]) { const [x, z] = at(...end), a = HOSPICE.turn + Math.atan2(next[1] - end[1], next[0] - end[0]); s.stand(x, ground(x, z), z, a); s.box(-0.02, -0.3, -half - 0.02, 0.3, high + 0.015, half + 0.02, GRANITE, 'b') }
    for (const l of STRETCHES) bars(s, l, ground); leaves(s, ground)
    for (const [u, w] of SEATS) { const [x, z] = at(u, w), { long, deep, high: h } = BLOCK; s.stand(x, ground(x, z), z, HOSPICE.turn + seat(u)); s.box(-long / 2, 0.06, -deep / 2, long / 2, h, deep / 2, PALE, 'b').box(-long / 2 + 0.06, -0.1, -deep / 2 + 0.06, long / 2 - 0.06, 0.06, deep / 2 - 0.06, GRANITE, 'tb') }
    s.stand(0, 0, 0)
  },
  leafy(s, ground) {
    // Cushions of ivy, closer than they are wide, wherever a bed has room for one.
    const step = small ? 1.05 : 0.78
    for (const bed of BEDS) { const us = bed.map(([u]) => u), ws = bed.map(([, w]) => w); let i = 0
      for (let u = Math.min(...us); u < Math.max(...us); u += step) for (let w = Math.min(...ws); w < Math.max(...ws); w += step) {
        const k = own(++i, u), r = 0.52 + 0.24 * k, p: Spot = [u + (own(i, 3) - 0.5) * 0.4, w + (own(3, i) - 0.5) * 0.4]; if (within(bed, ...p) < r * 0.62) continue
        const [x, z] = at(...p), high = 0.2 + 0.16 * own(w, i); clipped(s, x, z, ground(x, z) - 0.04, [[r, 0], [r * 0.98, high * 0.5], [r * 0.8, high * 0.86], [r * 0.45, high * 1.02], [0.01, high * 1.06]], IVY[i % 2], { n: small ? 7 : 10 })
      } }
  },
  seats: (ground) => SEATS.filter((_, i) => i % 3 !== 1).flatMap(([u, w]) => row(ground, u, w, Math.PI + seat(u), BLOCK.long, BLOCK.high, { back: 0.02, from: HOSPICE })),
}
