/** The Puerta de España: two openings beside a broad one between posts of iron, over it an arch of ironwork with the name of the park and the arms of the city in gold, piers of pale stone to both sides. */
import { small } from '../../core/small'
import { GREAT, leaf, lintel, pier, SLIM, type Pier } from '../alcala/retiro/gate'
import { flame, GILT, IRON, ring, rod, strap } from '../alcala/retiro/plan'
import { band, urn } from '../armeria/iron'
import { slab } from '../espana/mould'
import type { P3, Shape } from '../shape'
import { write } from '../strokes'
import { fence, turned, type Spot, type Thing } from '../thing'
import { SPAIN } from './places'
import { at, both, corners, GRANITE, WHITE, type Ground } from './plan'

/** The great piers, the slender ones at the ends, the posts of iron and half of one. */
export const PIERS: readonly Pier[] = [{ at: -12.8, ...SLIM }, { at: -7.5, ...GREAT }, { at: 7.5, ...GREAT }, { at: 12.8, ...SLIM }], POST = 2.4, HALF = 0.27
/** How high: the name over the way, where the arch of iron springs at its foot, and how far it rises to its middle. */
const PLATE = [4.6, 4.97] as const, SPRING = 5.04, RISE = 0.5, IN = POST - HALF, BROW = 5.69
/** So much higher than over the gate at the Puerta de Alcalá hang the side openings. */
const LIFT = 0.5
/** Leaves, as they stand open: hinge, and how far from square to the gate. */
const LEAVES: readonly (readonly [u: number, open: number, long: number])[] = [[-IN, -0.05, 2], [IN, 0.04, 2], [-POST - HALF, 0.03, 1.72], [POST + HALF, -0.05, 1.72], [-6.24, -0.03, 1.72], [6.24, 0.05, 1.72]]
const hinged = LEAVES.map(([u, open, long]) => { const [x, z] = turned(SPAIN, u, 0); return { x, z, turn: SPAIN.turn - Math.PI / 2 + open, long } })

/** How high the arch lies at a place across the way, its foot at `v`. */
const bow = (u: number, v: number) => v + RISE * (1 - Math.min(Math.abs(u) / IN, 1) ** 2)
const bowed = (v: number, n = small ? 10 : 24): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const u = -IN + (2 * IN * i) / n; return [u, bow(u, v)] })
/** A plate with a star cut out of it, through which one sees the sky. */
function pierced(s: Shape, u: number, half: number, v0: number, v1: number) {
  const top = (x: number) => bow(x, v1), low = (x: number) => bow(x, v0), m = (v0 + v1) / 2 + bow(u, 0), n = 12
  const star = (i: number): P3 => { const a = (i / n) * Math.PI * 2, r = i % 2 ? 0.032 : 0.06; return [u + Math.cos(a) * r, m + Math.sin(a) * r, 0] }
  const rim = (i: number): P3 => { const a = (i / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), k = Math.max(Math.abs(c), Math.abs(d)), x = u + (c / k) * half, y = d / k; return [x, y > 0.99 ? top(x) : y < -0.99 ? low(x) : m + (y > 0 ? y * (top(x) - m) : -y * (low(x) - m)), 0] }
  for (let i = 0; i < n; i++) s.flat([star(i), rim(i), rim(i + 1), star(i + 1)], IRON, true)
}
/** The arms of the city, gilded: a shield with a raised edge, a wreath in its foot, a crown of towers. */
function arms(s: Shape, v: number) {
  const shield: Spot[] = [[0, 0], [0.1, 0.03], [0.23, 0.12], [0.3, 0.26], [0.31, 0.55], [0.36, 0.72], [0.27, 0.78], [-0.27, 0.78], [-0.36, 0.72], [-0.31, 0.55], [-0.3, 0.26], [-0.23, 0.12], [-0.1, 0.03]].map(([a, b]): Spot => [a, v + b])
  slab(s, shield, -0.05, 0.05, GILT)
  both((e) => {
    const w = e * 0.056
    band(s, [...shield, shield[0]].map(([a, b]) => [a * 0.93, v + 0.4 + (b - v - 0.4) * 0.94] as const), w, 0.035, GILT)
    ring(s, 0, v + 0.17, w, 0.1, 0.03, GILT, 0.06)
    // A tree with a bear at it on one half, a winged beast on the other, both no more than hinted at.
    s.box(0.1, v + 0.32, Math.min(0, e * 0.07), 0.14, v + 0.5, Math.max(0, e * 0.07), GILT).lathe([[0, v + 0.49], [0.07, v + 0.54], [0.08, v + 0.6], [0, v + 0.67]], 7, GILT, 0.12, e * 0.03)
    s.tube([[0.21, v + 0.31, e * 0.05], [0.2, v + 0.42, e * 0.065], [0.17, v + 0.52, e * 0.06]], [0.02, 0.032, 0.016], GILT, 5)
    s.tube([[-0.2, v + 0.34, e * 0.05], [-0.15, v + 0.45, e * 0.065], [-0.1, v + 0.5, e * 0.06], [-0.11, v + 0.6, e * 0.06], [-0.17, v + 0.62, e * 0.055]], [0.016, 0.034, 0.026, 0.02, 0.01], GILT, 5)
  })
  s.lathe([[0.19, v + 0.79], [0.2, v + 0.84], [0.17, v + 0.87], [0.25, v + 1]], 12, GILT, 0, 0, 0.5).lathe([[0.21, v + 1], [0.15, v + 0.86]], 12, GILT, 0, 0, 0.5)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s.box(Math.cos(a) * 0.235 - 0.045, v + 0.97, Math.sin(a) * 0.115 - 0.02, Math.cos(a) * 0.235 + 0.045, v + 1.1, Math.sin(a) * 0.115 + 0.02, GILT, 'b') }
}
/** Over the middle way. */
function arch(s: Shape) {
  // The plate with the name, a shell of gold at each end.
  s.box(-IN, PLATE[0], -0.035, IN, PLATE[1], 0.035, IRON, 'lr')
  for (const back of [false, true]) {
    const w = back ? -0.04 : 0.04; write(s, 'PARQUE DE MADRID', 0, PLATE[0] + 0.07, w, 0.235, 0.032, GILT, 0.008, back)
    both((e) => { for (let i = -2; i <= 2; i++) s.tube([[e * 1.84, PLATE[0] + 0.19, w], [e * (1.84 + Math.cos(i * 0.5) * 0.13), PLATE[0] + 0.19 + Math.sin(i * 0.5) * 0.16, w * 1.3]], [0.01, 0.026], GILT, 4) })
  }
  // Upright bars with curls on them up to the first bow.
  for (let i = 1, n = small ? 10 : 20; i < n; i++) {
    const u = -IN + (2 * IN * i) / n, top = bow(u, SPRING); s.box(u - 0.011, PLATE[1], -0.011, u + 0.011, top, 0.011, IRON, 'tb')
    if (!small) for (const e of [-1, 1]) band(s, [0, 0.25, 0.5, 0.75, 1].map((t) => { const a = Math.PI * (0.05 + 1.3 * t), r = 0.05 * (1 - t * 0.3); return [u + e * (0.055 - Math.cos(a) * r), PLATE[1] + 0.12 + Math.sin(a) * r * 1.5] as const }), 0, 0.016, IRON)
  }
  flame(s, 0, PLATE[1] + 0.04, 0.34)
  // Three bows: curls between the first two, stars between the next, and a plate that rises in steps above a moulding of gold.
  for (const [v, t] of [[SPRING, 0.05], [SPRING + 0.24, 0.05], [SPRING + 0.48, 0.05]]) { const line = bowed(v); for (let i = 0; i + 1 < line.length; i++) s.bar([line[i][0], line[i][1], 0], [line[i + 1][0], line[i + 1][1], 0], 0.07, t, IRON) }
  for (let i = 0, n = small ? 14 : 28; i < n; i++) { const u = -IN + (2 * IN * (i + 0.5)) / n, v = bow(u, SPRING + 0.12); ring(s, u, v, 0, 0.052, 0.022, IRON, 0.085, small ? 5 : 8); if (!small) strap(s, [[u - IN / n, v - 0.1], [u + IN / n, v + 0.1]], 0.01, 0.014) }
  const many = 17, half = IN / many
  if (small) { const line = bowed(SPRING + 0.36); strap(s, line, 0, 0.2); for (let i = 0; i < many; i++) { const u = -IN + half * (2 * i + 1); ring(s, u, bow(u, SPRING + 0.36), 0.01, 0.03, 0.03, GILT, 0.03, 5) } } else for (let i = 0; i < many; i++) pierced(s, -IN + half * (2 * i + 1), half, SPRING + 0.25, SPRING + 0.47)
  const brow = bowed(SPRING + 0.56); for (let i = 0; i + 1 < brow.length; i++) s.bar([brow[i][0], brow[i][1], 0], [brow[i + 1][0], brow[i + 1][1], 0], 0.13, 0.085, GILT)
  const high = 6.44, head: Spot[] = [...bowed(SPRING + 0.6), [IN, BROW + 0.06], [1.5, 6.1], [1.32, 6.15], [1.3, 6.25], [1.05, 6.29], [0.5, high], [-0.5, high], [-1.05, 6.29], [-1.3, 6.25], [-1.32, 6.15], [-1.5, 6.1], [-IN, BROW + 0.06]]
  slab(s, head, -0.045, 0.045, IRON)
  // Scrolls that climb to the arms.
  both((e) => {
    const roll = (u: number, v: number, r: number, from: number, turns: number, thick: number) => { const n = small ? 8 : 16; s.tube(Array.from({ length: n + 1 }, (_, i): P3 => { const t = i / n, a = from + e * turns * Math.PI * 2 * t, d = r * (1 - 0.8 * t); return [e * u + Math.cos(a) * d, v + Math.sin(a) * d, 0] }), thick, IRON, 5) }
    roll(0.86, high + 0.1, 0.17, Math.PI / 2, 1.3, 0.035); roll(0.47, high + 0.62, 0.11, -Math.PI / 2, 1.3, 0.03); roll(1.25, 6.35, 0.09, Math.PI / 2, 1.2, 0.022)
    s.tube([[e * 0.86, high + 0.27, 0], [e * 0.66, high + 0.24, 0], [e * 0.52, high + 0.38, 0], [e * 0.47, high + 0.51, 0]], [0.035, 0.04, 0.04, 0.03], IRON, 5)
    for (let i = 0; i < 4; i++) s.tube([[e * (0.72 - i * 0.05), high + 0.06 + i * 0.1, 0.02], [e * (0.58 - i * 0.05), high + 0.1 + i * 0.12, 0.03]], [0.012, 0.03], GILT, 4)
    for (const w of [0.03, -0.03]) ring(s, e * 0.86, high + 0.1, w, 0.045, 0.05, GILT, 0.045, 6)
  })
  arms(s, high)
}
/** An upright: four bars with rings and crosses between them on a shut foot, over it scrolls and a star. */
function post(s: Shape, u: number) {
  const d = 0.17, h = HALF - 0.03
  s.box(u - HALF - 0.05, -0.3, -d - 0.07, u + HALF + 0.05, 0.05, d + 0.07, GRANITE, 'b').box(u - HALF, 0.05, -d, u + HALF, 0.68, d, IRON, 'b').box(u - HALF - 0.02, 0.68, -d - 0.02, u + HALF + 0.02, 0.73, d + 0.02, IRON)
  both((e) => { ring(s, u, 0.37, e * (d + 0.004), 0.08, 0.026, GILT, 0.14); both((k) => s.box(u + e * h - 0.028, 0.7, k * (d - 0.03) - 0.028, u + e * h + 0.028, BROW, k * (d - 0.03) + 0.028, IRON, 'tb')) })
  for (const w of [d - 0.03, -d + 0.03]) {
    for (const x of [-0.09, 0, 0.09]) s.box(u + x - 0.008, 0.73, w - 0.008, u + x + 0.008, BROW - 0.5, w + 0.008, IRON, 'tb')
    for (const v of [1.05, 2.35, 2.75, 4.35, BROW - 0.5, BROW - 0.28]) s.box(u - h, v - 0.018, w - 0.018, u + h, v + 0.018, w + 0.018, IRON, 'lr')
    for (const [v, n] of [[0.89, 3], [2.55, 3], [4.6, 3], [4.9, 3]] as const) for (let i = 0; i < n; i++) ring(s, u - h + (2 * h * (i + 0.5)) / n, v, w, 0.055, 0.02, IRON, 0.11, small ? 5 : 8)
  }
  s.box(u - HALF, BROW - 0.24, -d, u + HALF, BROW - 0.05, d, IRON).box(u - HALF - 0.05, BROW - 0.05, -d - 0.05, u + HALF + 0.05, BROW, d + 0.05, GILT).box(u - HALF - 0.03, BROW, -d - 0.03, u + HALF + 0.03, BROW + 0.05, d + 0.03, IRON, 'b')
  for (const x of [-0.13, 0.13]) for (const w of [d + 0.004, -d - 0.004]) for (const [p, q] of [[0.05, 0.02], [0.02, 0.05]]) s.flat([[u + x - p, BROW - 0.145, w], [u + x, BROW - 0.145 - q, w], [u + x + p, BROW - 0.145, w], [u + x, BROW - 0.145 + q, w]], GILT, true)
  const foot = BROW + 0.05, tip = foot + 0.5
  both((e) => { s.tube([[u + e * 0.25, foot + 0.02, 0], [u + e * 0.2, foot + 0.1, 0], [u + e * 0.08, foot + 0.22, 0], [u + e * 0.05, tip, 0]], 0.015, IRON, 4); ring(s, u + e * 0.14, foot + 0.08, 0, 0.055, 0.018, IRON, 0.055, 7); ring(s, u + e * 0.09, foot + 0.27, 0, 0.04, 0.016, IRON, 0.04, 7) })
  // The star: a compass with one long point.
  rod(s, u, tip - 0.2, tip + 0.1, 0.38, 0.012)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.1 : 0.17, c = Math.cos(a), d = Math.sin(a); s.flat([[u - d * 0.022, tip + c * 0.022, 0], [u + c * r, tip + d * r, 0], [u + d * 0.022, tip - c * 0.022, 0]], GILT, true) }
  ring(s, u, tip, 0, 0.09, 0.016, GILT, 0.09, 10)
}

const feet = PIERS.map((p) => corners(SPAIN, [p.at - p.half - 0.07, p.at + p.half + 0.07, -p.back - 0.07, p.front + 0.07]))
/** The ends of the gate, where the railing begins. */
export const ENDS: readonly [Spot, Spot] = [turned(SPAIN, -13.4, -0.1), turned(SPAIN, 13.4, -0.1)]
function build(s: Shape, ground: Ground) {
  at(s, ground, SPAIN.x, SPAIN.z, SPAIN.turn)
  for (const p of PIERS) { pier(s, p, undefined, WHITE); urn(s, p.at, p.eaves + 0.46, (p.out + p.r - p.back) / 2, p.columns.length > 1 ? 1.35 : 1.05, WHITE.smooth, 16) }
  both((e) => post(s, e * POST)); arch(s)
  for (const [a, b] of [[PIERS[0].at + SLIM.shaft, PIERS[1].at - GREAT.shaft], [PIERS[1].at + GREAT.shaft, -POST - HALF], [POST + HALF, PIERS[2].at - GREAT.shaft], [PIERS[2].at + GREAT.shaft, PIERS[3].at - SLIM.shaft]]) lintel(s, a, b, LIFT)
  for (const u of [6.27, 6.52]) both((e) => s.box(e * u - 0.03, 0.02, -0.04, e * u + 0.03, 4.58, 0.04, IRON, 'tb'))
  // Beside the great piers the way is shut: two leaves that are never opened.
  both((e) => { const [x, z] = turned(SPAIN, e * 8.52, 0); s.stand(x, ground(x, z), z, SPAIN.turn + (e < 0 ? Math.PI : 0)); leaf(s, 1.83, 4.48); const [p, q] = turned(SPAIN, e * 12.3, 0); s.stand(p, ground(p, q), q, SPAIN.turn + (e < 0 ? 0 : Math.PI)); leaf(s, 1.83, 4.48) })
  for (const { x, z, turn, long } of hinged) { s.stand(x, ground(x, z), z, turn); leaf(s, long, 4.48) }
  s.stand(0, 0, 0)
}
export const spain: Thing = {
  name: 'Puerta de España of the Retiro', holes: [], shut: feet,
  posts: [...feet.flatMap((f) => fence(f, 0.3, true)), ...[-POST, POST].map((u) => { const [x, z] = turned(SPAIN, u, 0); return { x, z, r: 0.3 } }), ...hinged.flatMap((m) => fence([[0.1, 0], [m.long - 0.05, 0]].map(([u, w]) => turned(m, u, w)), 0.1)), ...[-1, 1].flatMap((e) => fence([turned(SPAIN, e * 8.6, 0), turned(SPAIN, e * 12.2, 0)], 0.2))],
  room: [...feet.flatMap((f) => fence(f, 0.6, true)), ...fence([turned(SPAIN, -12, 0), turned(SPAIN, 12, 0)], 1.6)],
  lamps: [-7.5, 7.5].flatMap((u) => [1, -1].map((w) => { const [x, z] = turned(SPAIN, u, w * 2.6); return { x, z, high: 0.4, power: 0.5, tone: [1, 0.8, 0.55] as [number, number, number], reach: 11 } })),
  build,
}
