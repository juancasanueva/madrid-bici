/** The round corner of the Palacio de la Equitativa between its two fronts: three arches on the street with heads of elephants between them, four columns of pink granite over the balcony, a tablet of marble under a dark relief, two storeys of windows over them and the cornice. */
import { small } from '../../core/small'
import { cell, arched, hoop } from '../almudena/body'
import { posts } from '../cibeles/masonry'
import { curl, quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { column, framed, glazed, moulding, pane, plain, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { lengths, street } from './bays'
import { EDGE } from './fronts'
import { LEFT, RIGHT } from './places'
import { abacus, arm, BAND, belly, block, both, BRONZE, carve, CARVED, CORNICE, courses, CREAM, deg, fine, GAP, GRANITE, GREEN, GREY, IMPOST, LEAF, LEDGE, MARBLE, PINK, PLINTH, RAIL, SHADED, SLAB, spray, torch, UMBER, wall, wound } from './plan'

/** Where its columns stand, its side windows, and how far the wall goes round, along it. */
export const COLUMNS = [deg(26), deg(72)] as const, SIDE = deg(49), ROUNDS = deg(112)
/** The columns from foot to head; the second band of leaves on them. */
export const ORDER = { foot: SLAB[1], drum: 9.55, shaft: 11.9, neck: 17.85, head: 18.8, r: 0.29, w: 0.36 }, WAIST = [18.8, 19.55] as const
/** The tablet between them, nothing written on it: half as wide, foot, where its bow springs. */
export const TABLET = { half: 0.62, foot: 9.75, spring: 13.7 }

/** One of the columns: its base, a drum wrapped in leaves of bronze, the shaft, a dark head. */
function pillar(s: Shape, u: number) {
  const { foot, drum, shaft, neck, head, r, w } = ORDER, n = small ? 7 : 14
  block(s, u - 0.44, u + 0.44, foot, foot + 0.75, w + 0.44); block(s, u - 0.5, u + 0.5, foot + 0.75, foot + 0.85, w + 0.5)
  s.lathe([[r * 1.45, foot + 0.85], [r * 1.5, foot + 0.95], [r * 1.35, foot + 1.02], [r * 1.18, foot + 1.08], [r * 1.25, foot + 1.16], [r * 1.12, drum]], n, BRONZE, u, w)
  s.lathe([[r * 1.12, drum], [r * 1.13, shaft - 0.14], [r * 1.24, shaft - 0.1], [r * 1.24, shaft - 0.02], [r, shaft]], n, BRONZE, u, w)
  if (!small) for (let k = 0; k < 5; k++) for (let i = 0; i < 7; i++) { const a = ((i + (k % 2) / 2) / 7) * Math.PI - 0.1, x = Math.cos(a), z = Math.sin(a), y = drum + 0.12 + k * 0.42, R = r * 1.15; s.flat([[u + x * R, y, w + z * R], [u + x * R - z * 0.1, y + 0.2, w + z * R + x * 0.1], [u + x * (R + 0.05), y + 0.36, w + z * (R + 0.05)], [u + x * R + z * 0.1, y + 0.2, w + z * R - x * 0.1]], LEAF, true) }
  s.lathe([[r, shaft], [r, shaft + 2], [r * 0.93, shaft + 4], [r * 0.86, neck]], n, PINK, u, w)
  column(s, u, w, neck - r * 1.4, head, r, 'leaves', BRONZE, n)
}
/** Joints between the blocks of the wall, but not where something is cut out of it. */
function joints(s: Shape, u0: number, u1: number, v0: number, v1: number, cut: number[][], high = 0.56) {
  if (small) return; const n = Math.round((v1 - v0) / high), h = (v1 - v0) / n
  for (let i = 1; i < n; i++) { const v = v0 + i * h; let from = u0; for (const [a, b] of [...cut.filter(([, , c, d]) => v > c - 0.03 && v < d + 0.03).sort((p, q) => p[0] - q[0]), [u1, u1]]) { if (a - from > 0.05) quad(s, from, a, v - 0.018, v + 0.018, 0.006, GAP); from = b } }
}
/** Between two columns at the side: a door to the balcony, over it a window in an arch with an iron balcony of its own. */
function side(s: Shape, c: number, e: number, seed: number) {
  const u0 = c - 1.42, u1 = c + 1.42, half = 0.5, door = [c - half, c + half, SLAB[1] + 0.02, 11.35], foot = 13.05, spring = 15.95, v1 = 12.4
  plain(s, u0, u1, SLAB[1], v1, [door], CREAM); reveal(s, door, 0, 0.36, CREAM); glazed(s, door, -0.36, own(seed, 1), 2, small ? [] : [0.3, 0.78], 0.05, GREEN); framed(s, door, 0, 0.16, 0.06, CREAM); block(s, c - 0.13, c + 0.13, 11.3, 11.85, 0.18, CARVED)
  cell(s, u0, u1, v1, WAIST[0], 0, arched(c, half, foot, spring), 0.36, CREAM, CREAM, fine(12))
  // The window with its bow: panes and a rim of green wood.
  pane(s, [c - half, c + half, foot, spring + half], -0.38, own(seed, 2)); for (const u of [c - half + 0.05, c, c + half - 0.05]) block(s, u - 0.04, u + 0.04, foot, spring + (u === c ? half : 0.1), -0.3, GREEN, 'ktb', -0.37); for (const v of [foot + 0.8, spring]) block(s, c - half, c + half, v - 0.035, v + 0.035, -0.31, GREEN, 'klr', -0.37)
  hoop(s, c, spring, half + 0.02, 0, 0.26, 0.12, CREAM, false); both((k) => { block(s, c + k * (half + 0.15) - 0.15, c + k * (half + 0.15) + 0.15, foot, spring - 0.14, 0.06); block(s, c + k * (half + 0.17) - 0.19, c + k * (half + 0.17) + 0.19, spring - 0.14, spring, 0.13); curl(s, c + k * 0.55, 12.72, 0.6, 0.42, 0.2, 0, CARVED) }); block(s, c - 0.12, c + 0.12, spring + half - 0.04, spring + half + 0.5, 0.2, CARVED)
  for (const [k, a, b] of [[0.08, 12.72, 12.86], [0, 12.86, foot]]) block(s, c - 0.82 + k, c + 0.82 - k, a, b, 0.56 - k); belly(s, c, 0.74, foot, 0.46)
  joints(s, u0, u1, SLAB[1], WAIST[0], [[door[0] - 0.17, door[1] + 0.17, door[2], 11.6], [c - 0.86, c + 0.86, 12.6, spring + 0.85]])
}
/** The middle: a tablet of marble in a frame of pink stone under a bow, a band of keys over it, and over that a dark relief. */
function tablet(s: Shape) {
  const { half, foot, spring } = TABLET, [c] = COLUMNS, u = c, n = fine(14)
  cell(s, -u, u, SLAB[1], WAIST[0], 0, arched(0, half + 0.3, foot, spring), 0.2, CREAM, CREAM, n); quad(s, -half - 0.3, half + 0.3, foot, spring + half + 0.3, -0.2, PINK)
  // The marble with its round head, a little before the pink.
  const line = Array.from({ length: n + 1 }, (_, i): [number, number, number] => { const a = (i / n) * Math.PI; return [Math.cos(a) * half, spring + Math.sin(a) * half, -0.15] }); s.flat([[-half, foot + 0.12, -0.15], [half, foot + 0.12, -0.15], ...line], MARBLE); hoop(s, 0, spring, half, -0.17, 0.08, 0.06, CREAM, false); both((e) => block(s, e * (half + 0.04) - 0.04, e * (half + 0.04) + 0.04, foot + 0.12, spring, -0.11, CREAM, 'ktb', -0.2))
  hoop(s, 0, spring, half + 0.32, 0, 0.3, 0.14, CREAM, false); both((e) => { block(s, e * (half + 0.47) - 0.17, e * (half + 0.47) + 0.17, foot, spring - 0.16, 0.07); block(s, e * (half + 0.47) - 0.2, e * (half + 0.47) + 0.2, spring - 0.16, spring, 0.15) })
  block(s, -u + 0.5, u - 0.5, SLAB[1], foot - 0.16, 0.14); block(s, -u + 0.5, u - 0.5, foot - 0.16, foot, 0.2)
  curl(s, 0, spring + half + 1.05, 0.8, 0.3, 0.3, 0, CARVED)
  // A band of keys between the columns.
  const y = 15.2; block(s, -u + 0.3, u - 0.3, y - 0.06, y, 0.09); block(s, -u + 0.3, u - 0.3, y + 0.42, y + 0.5, 0.11); if (!small) for (let k = 0; k < 9; k++) { const a = -u + 0.36 + (k * (2 * u - 0.72)) / 9, w = 0.03, d = (2 * u - 0.72) / 9; if (Math.abs(a + d / 2) < 0.2) continue; for (const [p, q, g, h] of [[0.02, d - 0.05, 0.3, 0.35], [0.02, 0.06, 0.07, 0.3], [0.02, d * 0.6, 0.07, 0.12], [d * 0.45, d * 0.6, 0.12, 0.22]]) block(s, a + p, a + q, y + g, y + h, w, CARVED) }
  // The relief: a plate with cut corners, leaves and a shield on it, dark as bronze.
  const m = 17.15, H = 0.92, W = 0.98, k = 0.2
  for (const [p, g, w, of] of [[0, 0, 0.1, BRONZE], [0.1, 0.1, 0.05, UMBER]] as const) { block(s, -W + k + p, W - k - p, m - H + g, m + H - g, w + (g ? 0.06 : 0), of); block(s, -W + p, W - p, m - H + k + g, m + H - k - g, w + (g ? 0.06 : 0), of) }
  carve(s, 'cartouche', 0, m, 0.12, 0.86); joints(s, -u, u, SLAB[1], WAIST[0], [[-half - 0.85, half + 0.85, SLAB[1], spring + half + 1.1], [-u, u, y - 0.1, y + 0.55], [-W - 0.05, W + 0.05, m - H - 0.05, m + H + 0.05]])
}

export function corner(s: Shape, low: number, seed: number) {
  const [a, b] = COLUMNS, E = ROUNDS
  wound(s, (s) => {
    // The street: a gate in the middle, a window on either side, blocks beyond them.
    street(s, -a, a, 0, 'gate', seed, low, true); both((e) => street(s, Math.min(e * a, e * b), Math.max(e * a, e * b), e * SIDE, 'narrow', seed + 3 + e, low))
    both((e) => { const [p, q] = e < 0 ? [-E, -b] : [b, E]; quad(s, p, q, low - 0.4, SLAB[1], 0, CREAM); block(s, p, q, low - 0.4, PLINTH - 0.14, 0.13, GRANITE, 'kb'); block(s, p, q, PLINTH - 0.14, PLINTH, 0.1); courses(s, p, q, PLINTH, IMPOST[0], 0.07); block(s, p, q, IMPOST[0], IMPOST[1] - 0.1, 0.11); block(s, p, q, IMPOST[1] - 0.1, IMPOST[1], 0.17) })
    for (const u of [-b, -a, a, b]) { carve(s, 'elefante', u, IMPOST[1] - 0.01, 0.02, 0.84); abacus(s, u, 0.5); arm(s, u) }
    lengths(s, -E, E)
    const line = Array.from({ length: 25 }, (_, i): [number, number] => [-deg(101) + (deg(202) * i) / 24, EDGE]), part = (p: number, q: number) => [[p, EDGE] as [number, number], ...line.filter(([u]) => u > p + 0.05 && u < q - 0.05), [q, EDGE] as [number, number]]
    for (const [p, q] of [[-deg(101), -b - 0.28], [-b + 0.28, -a - 0.28], [-a + 0.28, a - 0.28], [a + 0.28, b - 0.28], [b + 0.28, deg(101)]]) posts(s, part(p, q), SLAB[1], RAIL - SLAB[1], CREAM, small ? 0.6 : 0.28, 0.13)
    for (const u of [-b, -a, a, b]) { block(s, u - 0.29, u + 0.29, SLAB[1], RAIL + 0.02, EDGE + 0.16, CREAM, 'b', EDGE - 0.16); torch(s, u, EDGE) }
    // Two storeys behind the columns.
    tablet(s); both((e) => { side(s, e * SIDE, e, seed + 10 + e); const [p, q] = e < 0 ? [-E, -SIDE - 1.42] : [SIDE + 1.42, E]; quad(s, p, q, SLAB[1], WAIST[0], 0, CREAM); joints(s, p, q, SLAB[1], WAIST[0], []) })
    for (const u of [-b, -a, a, b]) pillar(s, u)
    // The band on their heads: leaves between four blocks that stand out as they do.
    const [v0, v1] = WAIST, edge = ORDER.w + 0.3; moulding(s, -E, E, [[0.1, v0], [0.16, v0 + 0.03], [0.16, v0 + 0.12], [0.1, v0 + 0.14], [0.1, v1 - 0.16], [0.18, v1 - 0.12], [0.24, v1 - 0.02], [0, v1]], CREAM)
    for (const u of [-b, -a, a, b]) { block(s, u - 0.36, u + 0.36, v0, v1 - 0.14, edge); block(s, u - 0.44, u + 0.44, v1 - 0.14, v1, edge + 0.08) } const leaf = 1.45, runs = (p: number, q: number, v: number, w: number, size: number) => { const n = Math.max(1, Math.round((q - p) / (0.4 * size))); for (let i = 0; i < n; i++) carve(s, 'frieze', p + ((i + 0.5) * (q - p)) / n, v, w, (q - p) / n / 0.4) }
    for (const [p, q] of [[-b + 0.4, -a - 0.4], [-a + 0.4, a - 0.4], [a + 0.4, b - 0.4]]) runs(p, q, (v0 + v1) / 2, 0.1, leaf)
    // The third storey: a wide window between fluted brackets, narrower ones at the sides.
    const holes = [[-SIDE - 0.46, -SIDE + 0.46, 19.75, 21.5], [-0.64, 0.64, 19.75, 21.5], [SIDE - 0.46, SIDE + 0.46, 19.75, 21.5]]; plain(s, -E, E, v1, BAND[0], holes, GREY)
    holes.forEach((h, i) => { reveal(s, h, 0, 0.3, CREAM); glazed(s, h, -0.3, own(seed, 20 + i), i === 1 ? 2 : 1, [], 0.05, GREEN); framed(s, h, 0, 0.16, 0.07, CREAM) })
    for (const u of [-b, -a, a, b]) { block(s, u - 0.25, u + 0.25, v1, BAND[0], 0.12); block(s, u - 0.21, u + 0.21, 20.8, BAND[0] - 0.12, 0.3); block(s, u - 0.28, u + 0.28, BAND[0] - 0.14, BAND[0], 0.36); curl(s, u, 20.85, 0.62, 0.26, 0.36, 0.1, CARVED); curl(s, u, v1 + 0.62, 0.6, 0.34, 0.36, 0.1, CARVED); if (!small) for (const x of [-0.12, 0, 0.12]) quad(s, u + x - 0.025, u + x + 0.025, 20.95, 21.65, 0.303, SHADED) }
    // The carved band; over it pairs of windows with a pillar of pink stone in each.
    quad(s, -E, E, BAND[0], BAND[1], 0.02, CARVED); runs(-E + 0.2, E - 0.2, (BAND[0] + BAND[1]) / 2, 0.02, 1.7)
    const tops = [-1, 0, 1].flatMap((e) => { const h = e ? 0.4 : 0.52; return [-1, 1].map((k) => { const c = e * SIDE + k * (h + 0.09); return [c - h, c + h, LEDGE + 0.16, 25.15] }) }); plain(s, -E, E, BAND[1], CORNICE[0], tops, CREAM)
    tops.forEach((h, i) => { reveal(s, h, 0, 0.32, CREAM); glazed(s, h, -0.32, own(seed, 30 + i), 1, small ? [] : [0.7], 0.05, GREEN) })
    for (const c of [-SIDE, 0, SIDE]) { s.lathe([[0.13, LEDGE + 0.1], [0.1, LEDGE + 0.24], [0.085, 24.75]], small ? 5 : 9, PINK, c, 0.05).lathe([[0.085, 24.75], [0.13, 24.8], [0.1, 24.86], [0.18, 25.06]], small ? 5 : 9, CREAM, c, 0.05); block(s, c - 0.19, c + 0.19, 25.05, 25.17, 0.24); const g = c ? 0.98 : 1.22; block(s, c - g, c + g, 25.17, 25.3, 0.09); both((k) => block(s, c + k * (g - 0.1) - 0.08, c + k * (g - 0.1) + 0.08, LEDGE, 25.17, 0.07)) }
    for (const u of [-b, -a, a, b]) both((k) => spray(s, u + k * 0.12, k as 1 | -1)); both((k) => spray(s, k * 0.75, k as 1 | -1))
  })
  // The narrow walls between it and its two fronts.
  for (const [p, q] of [[LEFT, [-3.1, -1.14]], [[3.1, -1.14], RIGHT]] as const) { const long = wall(s, [...p], [...q]); quad(s, 0, long, low - 0.4, CORNICE[0] + 0.7, 0, CREAM); courses(s, 0, long, PLINTH, IMPOST[0], 0.07); block(s, 0, long, IMPOST[0], IMPOST[1], 0.12); joints(s, 0, long, IMPOST[1], CORNICE[0], []) }
}
