/** The middle of the square: Don Álvaro de Bazán in bronze on white marble, about him hedges of box in the pattern of a star with red and white flowers between them; and by the Calle Mayor a row of white poles, posts of stone and chains. */
import { small } from '../../core/small'
import { square } from '../almudena/plan'
import { along, quad } from '../cortes/plan'
import { run } from '../espana/mould'
import { BOX, clipped, cone, hedge, leaf } from '../leafy'
import { lettered } from '../letters'
import { lit } from '../mayor/arcades'
import { framed } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { ADMIRAL, at, BED, EDGE, HALL } from './places'
import { BASE, FLOOR, IRON, WHITE } from './plan'

type Ground = (x: number, z: number) => number
/** The axes of the bed: its middle under the statue, one side to the east, one to the south. */
export const PLOT = { x: ADMIRAL.x, z: ADMIRAL.z + 0.15, turn: Math.atan2(BED[2][1] - BED[1][1], BED[2][0] - BED[1][0]) }
/** How high the pedestal is, the steps at its foot from the middle. */
export const TOP = 3.72, STEP = 1.85
const MARBLE = lit(paint([0.6, 0.58, 0.525], 'stone', { rough: 0.62 })), KERB = lit(paint([0.56, 0.55, 0.52], 'stone', { rough: 0.75 })), GILT = paint([0.42, 0.28, 0.07], 'plain', { rough: 0.35, metal: 0.7 }), SLAB = lit(paint([0.47, 0.455, 0.42], 'stone', { rough: 0.55 })), POST = lit(paint([0.36, 0.345, 0.315], 'stone', { rough: 0.85 }))
const RED = leaf([0.4, 0.016, 0.03], 0.9), PALE = leaf([0.56, 0.54, 0.46], 0.9), VIOLET = leaf([0.2, 0.05, 0.22], 0.8)

function pedestal(s: Shape) {
  run(s, square(STEP), [[0, -0.6], [0, 0.27], [-0.34, 0.3], [-0.34, 0.6], [-0.66, 0.63]], MARBLE)
  run(s, square(1.2), [[0, 0.6], [0, 1.16], [0.03, 1.18], [0.03, 1.3], [-0.02, 1.36], [-0.05, 1.46], [-0.16, 1.62], [-0.26, 1.74], [-0.24, 1.78], [-0.24, 1.86], [-0.36, 1.92]], MARBLE)
  run(s, square(0.84), [[0, 1.9], [-0.04, 3.02], [-0.01, 3.06], [-0.01, 3.14], [0.05, 3.2], [0.08, 3.28], [0.24, 3.34], [0.27, 3.46], [0.31, 3.54], [0.31, 3.6], [0.02, 3.68], [-0.02, TOP], [-0.84, TOP]], MARBLE)
}
/** What is on its four sides: leaves along the moulding, eggs under the ledge, a slab with a line of gold; on that to the north the name. */
function sides(s: Shape, put: (k: number) => void) {
  for (let k = 0; k < 4; k++) {
    put(k)
    if (!small) { along(-1, 1, 0.2, (u) => s.lathe([[0, 1.36], [0.075, 1.44], [0.07, 1.56], [0, 1.7]], 6, MARBLE, u, 1.03, 0.7, [0.5, 1])); along(-0.8, 0.8, 0.115, (u) => s.lathe([[0, 3.16], [0.04, 3.21], [0, 3.29]], 5, MARBLE, u, 0.89, 1, [0.5, 1])) }
    framed(s, [-0.58, 0.58, 2.06, 2.9], 0.805, 0.045, 0.025, MARBLE); quad(s, -0.58, 0.58, 2.06, 2.9, 0.835, SLAB)
    if (k === 2 && !small) { lettered(s, 'DON', 0, 2.67, 0.836, 0.12, 0.008, 0.2, GILT); lettered(s, 'ALVARO', 0, 2.45, 0.836, 0.14, 0.008, 0.18, GILT); lettered(s, 'DE BAZAN', 0, 2.2, 0.836, 0.14, 0.008, 0.18, GILT) }
  }
}

/** The hedges of one side of the star: `a` along it, `b` out from the middle; a frame, a smaller one in it; the third number: how wide the beds in it are. */
const FRAME: Spot[] = [[-4.9, 5.95], [4.9, 5.95], [1.62, 2.67], [-1.62, 2.67]], INNER: Spot[] = [[-2.9, 5.1], [2.9, 5.1], [0.9, 3.1], [-0.9, 3.1]], ROWS = [3.58, 4.1, 4.62], HEM = 6.72
export const CONES: Spot[] = [-1, 1].flatMap((e): Spot[] => [[e * HEM, HEM], [e * HEM, -HEM], [HEM, e * 2.4], [-HEM, e * 2.4], [e * 2.4, HEM], [e * 2.4, -HEM]])
const spun = ([a, b]: Spot, k: number): Spot => at(PLOT, ...(([[a, b], [b, -a], [-a, -b], [-b, a]] as Spot[])[k]))
function green(s: Shape, ground: Ground) {
  s.stand(0, 0, 0); hedge(s, [[-HEM, HEM], [HEM, HEM], [HEM, -HEM], [-HEM, -HEM]].map(([u, w]) => at(PLOT, u, w)), ground, 0.42, 0.44, BOX, { closed: true })
  for (let k = 0; k < 4; k++) {
    hedge(s, FRAME.map((p) => spun(p, k)), ground, 0.32, 0.38, BOX, { closed: true }); hedge(s, INNER.map((p) => spun(p, k)), ground, 0.28, 0.34, BOX, { closed: true })
    for (const b of ROWS) hedge(s, [spun([-(b - 2.58), b], k), spun([b - 2.58, b], k)], ground, 0.6, 0.2, k % 2 ? PALE : RED, { step: 0.5 })
    hedge(s, [spun([2.75, 2.75], k), spun([5.95, 5.95], k)], ground, 0.62, 0.17, k % 2 ? RED : PALE, { step: 0.6 }); hedge(s, [spun([-3.5, 5.52], k), spun([3.5, 5.52], k)], ground, 0.36, 0.16, VIOLET, { step: 0.6 })
  }
  for (const [u, w] of CONES) { const [x, z] = at(PLOT, u, w); clipped(s, x, z, ground(x, z), cone(0.36, 1.15), BOX) }
}
/** Single flowers over the coloured beds. */
const PETALS = [paint([0.62, 0.012, 0.03], 'plain', { rough: 0.7 }), paint([0.78, 0.76, 0.7], 'plain', { rough: 0.7 }), paint([0.5, 0.1, 0.42], 'plain', { rough: 0.7 })]
function flowers(s: Shape, ground: Ground) {
  s.stand(0, 0, 0); let seed = 7; const dice = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
  const put = (p: Spot, k: number, high: number, of: number) => { const [x, z] = spun(p, k), y = ground(x, z) + high, r = (small ? 0.07 : 0.042) * (0.8 + dice() * 0.5), a = dice() * 6.28, tip = (dice() - 0.5) * 0.9; s.flat(Array.from({ length: 5 }, (_, j): P3 => { const t = a - (j / 5) * Math.PI * 2, e = Math.cos(t) * r; return [x + e, y + e * tip, z + Math.sin(t) * r] }), PETALS[of]) }
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < (small ? 50 : 230); i++) { const b = 3.34 + dice() * 1.5, a = (dice() * 2 - 1) * (b - 2.42); put([a, b], k, 0.2 + dice() * 0.05, k % 2 ? 1 : 0) }
    for (let i = 0; i < (small ? 24 : 110); i++) { const d = 2.7 + dice() * 3.3, e = (dice() - 0.5) * 0.55; put([d + e, d - e], k, 0.17 + dice() * 0.05, k % 2 ? 0 : 1); if (i % 2) put([(dice() * 2 - 1) * 3.5, 5.38 + dice() * 0.28], k, 0.16 + dice() * 0.05, 2) }
  }
}

/** Lamps in the bed that light the pedestal. */
export const SPOTS: Spot[] = [[-2.35, -2.35], [2.35, -2.35], [2.35, 2.35], [-2.35, 2.35]]
const RIM = [...BED].reverse()
export const admiral: Thing = {
  name: 'Don Álvaro de Bazán', holes: [], room: [{ ...ADMIRAL, r: 11 }], shut: [BED], posts: [{ ...ADMIRAL, r: STEP + 0.2 }, ...fence(RIM, 0.3, true)],
  lamps: SPOTS.map(([u, w]) => { const [x, z] = at(PLOT, u, w); return { x, z, high: 0.5, power: 0.34, reach: 8, tone: [1, 0.86, 0.66] } }),
  tours: [{ x: -671.4, z: 314.6, look: 0, room: 9, tour: true }, { x: -680.4, z: 303, look: Math.PI / 2, room: 7, tour: true }],
  build(s, ground) {
    const y = ground(ADMIRAL.x, ADMIRAL.z), here = (k = 0) => { s.stand(ADMIRAL.x, y, ADMIRAL.z, PLOT.turn - (k * Math.PI) / 2) }; here(); pedestal(s); sides(s, here)
    // A kerb of white stone that follows the ground.
    s.stand(0, 0, 0); run(s, RIM, [[0, -0.3], [0, 0.17], [-0.03, 0.2], [-EDGE + 0.02, 0.2], [-EDGE, 0.17], [-EDGE, -0.1]], KERB, true, ground); flowers(s, ground)
    for (const [u, w] of SPOTS) { const [x, z] = at(PLOT, u, w); s.stand(x, ground(x, z), z, PLOT.turn + Math.atan2(-u, w) + Math.PI); s.box(-0.02, 0, -0.02, 0.02, 0.3, 0.02, IRON, 'tb').box(-0.14, 0.28, -0.1, 0.14, 0.46, 0.08, IRON) }
    s.stand(0, 0, 0)
  },
  leafy: green,
  figures: (ground) => [{ name: 'bazan', x: ADMIRAL.x, y: ground(ADMIRAL.x, ADMIRAL.z) + TOP + 0.1, z: ADMIRAL.z, turn: Math.PI + PLOT.turn, size: 1, of: 'umber' }],
}

/** Along the kerb of the Calle Mayor, at x so far from it: posts of stone with chains, behind them the poles. */
const kerb = (x: number, by: number): Spot => [x + by * 0.23, 284.4 - 0.235 * (x + 684) + by * 0.97]
export const POLES = Array.from({ length: 7 }, (_, i) => kerb(-684.5 + i * 2.1, 3.4)), STONES = Array.from({ length: 5 }, (_, i) => kerb(-685 + i * 2.3, 1)), TALL = 8.6
export const poles: Thing = {
  name: 'poles before the town hall', holes: [], lamps: [], room: [...POLES, ...STONES].map(([x, z]) => ({ x, z, r: 1.4 })), posts: [...POLES.map(([x, z]) => ({ x, z, r: 0.14 })), ...fence(STONES, 0.24)],
  build(s, ground) {
    for (const [x, z] of POLES) { s.stand(x, ground(x, z), z).lathe([[0.16, -0.05], [0.16, 0.05], [0.085, 0.09], [0.075, 3], [0.045, TALL], [0.07, TALL + 0.02], [0.07, TALL + 0.09], [0, TALL + 0.13]], small ? 6 : 12, WHITE) }
    for (const [x, z] of STONES) { s.stand(x, ground(x, z), z).lathe([[0.24, -0.1], [0.24, 0.16], [0.19, 0.2], [0.17, 0.26], [0.16, 0.74], [0.2, 0.78], [0.2, 0.84], [0.17, 0.88], [0.19, 0.95], [0.13, 1.05], [0, 1.09]], small ? 8 : 16, POST) }
    s.stand(0, 0, 0); for (let i = 0; i + 1 < STONES.length; i++) { const [a, b] = [STONES[i], STONES[i + 1]], n = small ? 5 : 9; s.tube(Array.from({ length: n + 1 }, (_, k): P3 => { const t = k / n, x = a[0] + (b[0] - a[0]) * (0.08 + t * 0.84), z = a[1] + (b[1] - a[1]) * (0.08 + t * 0.84); return [x, ground(a[0], a[1]) * (1 - t) + ground(b[0], b[1]) * t + 0.8 - Math.sin(t * Math.PI) * 0.34, z] }), 0.024, IRON, 5) }
  },
}

/** Baskets of flowers on the long balcony of the town hall and on those beside it. */
export function baskets(s: Shape) {
  s.stand(0, 0, 0); for (const [from, to, n] of [[-6.8, -4.3, 5], [-0.9, 1.2, 4], [4.1, 6.8, 5], [13.8, 16.6, 5], [-16.6, -13.8, 5]] as const) for (let i = 0; i < n; i++) { const u = from + ((to - from) * (i + 0.5)) / n, r = 0.27 + ((i * 7) % 5) * 0.025, [x, z] = at(HALL, u, 1.02); clipped(s, x, z, BASE + FLOOR + 0.24 + (i % 2) * 0.12, [[0.02, 0], [r * 0.8, 0.1], [r, 0.3], [r * 0.85, 0.5], [r * 0.4, 0.62], [0.01, 0.66]], i % 3 === 0 ? leaf([0.34, 0.02, 0.05], 0.9) : i % 3 === 1 ? leaf([0.1, 0.16, 0.035], 0.9) : leaf([0.4, 0.2, 0.3], 0.9), { foot: 0 }) }
}

