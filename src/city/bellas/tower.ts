/** The tower of the Círculo de Bellas Artes, square and alike on all sides: one window over the other, dark ledges at its corners, an arch with blue tiles round an arched window, an open room behind columns, steps, a mast; beside it in the south a round one with the stairs. */
import { small } from '../../core/small'
import { block, both, carve, coin, fine, moulding, run, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { outline, type Opening } from '../jeronimos/gothic'
import { from } from '../laredo/places'
import { paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { ALCALA, TURRET } from './places'
import { arched, BRONZE, cap, COLUMN, CREAM, light, onMap, SHADED, TERRACE, TILES, wall } from './plan'

const [L, R] = TURRET.u, [K, F] = TURRET.w, H = (R - L) / 2, M: Spot = [(L + R) / 2, (K + F) / 2]
/** Its four sides, each from left to right as one sees it. */
const corner = ([a, b]: Spot) => onMap(ALCALA, a, b), LINE: Spot[] = [[L, F], [R, F], [R, K], [L, K]]
export const SIDES = { north: from(corner(LINE[0]), corner(LINE[1])), west: from(corner(LINE[1]), corner(LINE[2])), south: from(corner(LINE[2]), corner(LINE[3])), east: from(corner(LINE[3]), corner(LINE[0])) } as const
/** Heights over the sea: the dark ledges, the arched window and the arch about it, the open room, its cornice, the steps over it: how high, how wide to a side. */
export const LEDGES = [49.9, 50.6] as const, WINDOW: Opening = { c: H, foot: 51, from: 52.25, r: 1.5, rise: 1.5 }, ARCH: Opening = { c: H, foot: 50.62, from: 52.35, r: 2.8, rise: 2.8 }, LOGGIA = [56.8, 61.6] as const, EAVES = [62.5, 62.92] as const, STEPS = [[64, 3.62], [65.5, 3.35], [66.35, 2.95], [66.6, 2.75]] as const, MAST = 76
const OPEN = 2.45, POSTS = [-2, -0.67, 0.67, 2] as const

/** One side from the terrace to the open room. */
export function side(s: Shape, kind: keyof typeof SIDES) {
  const c = H, tall = kind === 'north', holes: Hole[] = tall ? [[c - 1.47, c + 1.47, 37.3, 41], [c - 1.47, c + 1.47, 42, 46], [c - 1.47, c + 1.47, 47, 49.6]] : kind === 'west' ? [[c - 1.47, c + 1.47, 37.3, 41]] : []
  wall(s, 0, 2 * c, TERRACE[0], 55.9, holes, CREAM, 0, [ARCH], 0.32); for (const h of holes) light(s, h, { deep: 0.45, cols: 3, rows: [0.3, 0.72], thick: 0.07 }); wall(s, c - 2.85, c + 2.85, ARCH.foot - 0.02, 55.2, [], CREAM, -0.32, [WINDOW], 0.4); arched(s, WINDOW, -0.32, 0.4)
  // Flat strips at the corners, lines between the panels.
  for (const [a, b] of [[0, 1.55], [2 * c - 1.55, 2 * c]] as const) block(s, a, b, TERRACE[0], LEDGES[0], 0.14, CREAM, 'kb'); for (const v of tall ? [41.5, 46.5] : [41.5, 44.2, 47]) moulding(s, 1.55, 2 * c - 1.55, [[0, v - 0.1], [0.1, v - 0.06], [0.1, v + 0.06], [0, v + 0.1]], CREAM, 0, 0, '')
  const t = small ? 4 : 9; dragged(s, outline(ARCH, t), [[0, 0], [0, 0.05], [0.07, 0.07]], CREAM, false); dragged(s, outline(ARCH, t), [[0.07, 0.04], [0.07, 0.1], [0.3, 0.1], [0.3, 0.04]], TILES); dragged(s, outline(ARCH, t), [[0.3, 0], [0.3, 0.13], [0.42, 0.13], [0.44, 0]], CREAM); if (!small) for (const [x, y, n] of outline({ ...ARCH, r: ARCH.r + 0.185, rise: ARCH.rise + 0.185 }, 20).map(([x, y], i): [number, number, number] => [x, y, i])) if (n && n < 41) coin(s, x, y, 0.125, 0.06, CREAM, 6)
  both((e) => { const u = c + e * 2.95, v = 55.12; dragged(s, ring(u, v, 0.27), [[0, 0], [0, 0.1], [0.08, 0.16], [0.16, 0.1], [0.18, 0]], BRONZE, false); coin(s, u, v, 0.06, 0.28, BRONZE, fine(14)); coin(s, u, v, 0.14, 0.1, BRONZE, 8) })
  moulding(s, 0, 2 * c, [[0, 55.62], [0.1, 55.68], [0.16, 55.86], [0.04, 55.92]], CREAM, -1, -1)
  for (const u of POSTS) s.lathe([[0.31, LOGGIA[0]], [0.31, LOGGIA[0] + 0.14], [0.23, LOGGIA[0] + 0.3], [0.2, LOGGIA[1] - 0.55], [0.25, LOGGIA[1] - 0.5], [0.21, LOGGIA[1] - 0.42], [0.32, LOGGIA[1] - 0.16]], fine(12), COLUMN, c + u, -0.5).box(c + u - 0.33, LOGGIA[1] - 0.16, -0.83, c + u + 0.33, LOGGIA[1], -0.17, COLUMN, 't')
  // Three little windows in the first step.
  for (const u of [-1.3, 0, 1.3]) { const w = 3.62 - H; s.box(c + u - 0.42, 62.98, w - 0.05, c + u + 0.42, 63.58, w + 0.01, SHADED, 'kb'); s.box(c + u - 0.34, 63.04, w, c + u + 0.34, 63.52, w + 0.02, BRONZE, 'k') }
}
const ring = (u: number, v: number, r: number): Spot[] => { const n = fine(16); return Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI * (1.5 - (2 * i) / n); return [u + Math.cos(t) * r, v + Math.sin(t) * r] }) }
/** What goes round all four, in the frame of the front on the Calle de Alcalá. */
export function crown(s: Shape) {
  const [u, w] = M, square = (h: number): Spot[] => [[u - h, w - h], [u - h, w + h], [u + h, w + h], [u + h, w - h]], box = (h: number, v0: number, v1: number, skip = 'b') => s.box(u - h, v0, w - h, u + h, v1, w + h, CREAM, skip)
  // The dark ledges, a row of eggs under each; on them women of bronze at the corners.
  for (const [x, y] of [[-1, -1], [-1, 1], [1, 1], [1, -1]] as const) {
    const a: Spot = [u + x * H, w + y * H], left: Spot = x * y < 0 ? [a[0], a[1] - y * 1.62] : [a[0] - x * 1.62, a[1]], right: Spot = x * y < 0 ? [a[0] - x * 1.62, a[1]] : [a[0], a[1] - y * 1.62]; run(s, [left, a, right], [[0, LEDGES[0]], [0.08, LEDGES[0] + 0.04], [0.1, LEDGES[0] + 0.3], [0.24, LEDGES[0] + 0.36], [0.28, LEDGES[0] + 0.46], [0.34, LEDGES[0] + 0.5], [0.36, LEDGES[1]], [-0.2, LEDGES[1] + 0.02]], BRONZE, false); for (const p of [left, right]) { const e = Math.hypot(p[0] - a[0], p[1] - a[1]), flat = Math.abs(p[0] - a[0]) > 0.1; cap(s, p, [(p[0] - a[0]) / e, (p[1] - a[1]) / e], flat ? [0, y] : [x, 0], [[-0.02, 0.1, LEDGES[0] + 0.03, LEDGES[0] + 0.34], [-0.02, 0.33, LEDGES[0] + 0.36, LEDGES[1]]], BRONZE) }
    if (!small) for (const [p, d] of [[left, 1], [right, 1]] as const) for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6, q = [p[0] + (a[0] - p[0]) * t * d, p[1] + (a[1] - p[1]) * t * d], side = Math.abs(p[0] - a[0]) > 0.1; s.lathe([[0, LEDGES[0] + 0.06], [0.08, LEDGES[0] + 0.14], [0.1, LEDGES[0] + 0.26], [0, LEDGES[0] + 0.34]], 6, BRONZE, q[0] + (side ? 0 : x * 0.12), q[1] + (side ? y * 0.12 : 0)) }
    const [px, pz] = onMap(ALCALA, u + x * (H - 0.06), w + y * (H - 0.06)); s.stand(px, 0, pz, ALCALA.turn - Math.atan2(x, y)); s.box(-0.34, LEDGES[1], -0.5, 0.34, LEDGES[1] + 0.3, 0.3, BRONZE, 'b'); carve(s, y > 0 ? (x < 0 ? 'muse_a' : 'muse_d') : x < 0 ? 'muse_c' : 'muse_b', 0, LEDGES[1] + 0.3, 0.05, 1.6); s.stand(ALCALA.from[0], 0, ALCALA.from[1], ALCALA.turn)
  }
  // The open room: a floor, four piers, a lid.
  box(H, 55.9, LOGGIA[0]); for (const x of [-1, 1]) for (const y of [-1, 1]) { const p = [OPEN, H].map((k) => u + x * k).sort((a, b) => a - b), q = [OPEN, H].map((k) => w + y * k).sort((a, b) => a - b); s.box(p[0], LOGGIA[0], q[0], p[1], LOGGIA[1], q[1], CREAM, 'tb') } box(H, LOGGIA[1], EAVES[0], 't'); s.box(u - 1, LOGGIA[0], w - 1, u + 1, LOGGIA[1], w + 1, SHADED, 'tb')
  run(s, square(H), [[0, EAVES[0] - 0.1], [0.1, EAVES[0] - 0.06], [0.16, EAVES[0] + 0.1], [0.3, EAVES[0] + 0.16], [0.34, EAVES[1]], [-0.3, EAVES[1] + 0.02]], CREAM); let v: number = EAVES[1]; for (const [top, h] of STEPS) { box(h, v, top, 'b'); v = top }
  // The mast: a lattice of red and white, a pole on it.
  const top = 72.2, n = Math.round(top - v), e = 0.2; for (let i = 0; i < n; i++) { const what = i % 2 ? WHITE : RED, a = v + i, b = a + 1; for (const [x, y] of [[-e, -e], [e, -e], [e, e], [-e, e]] as const) s.box(u + x - 0.025, a, w + y - 0.025, u + x + 0.025, b, w + y + 0.025, what, 'tb'); if (!small) for (const [p, q] of [[[-e, -e], [e, -e]], [[e, -e], [e, e]], [[e, e], [-e, e]], [[-e, e], [-e, -e]]] as const) s.bar([u + p[0], a, w + p[1]], [u + q[0], b, w + q[1]], 0.025, 0.025, what, [0, 0, 1]) } s.lathe([[0.05, top], [0.03, MAST], [0, MAST]], 5, WHITE, u, w); for (const y of [73, 74.2]) s.bar([u - 0.7, y, w], [u + 0.7, y, w], 0.03, 0.03, WHITE)
}
const RED = paint([0.42, 0.03, 0.025], 'plain', { rough: 0.5 }), WHITE = paint([0.7, 0.7, 0.68], 'plain', { rough: 0.5 })
/** The round tower with the stairs, its axis and how wide it is. */
export const STAIRS = { at: [26, -12.1] as Spot, r: 1.9, top: 60.5 } as const
export function stairs(s: Shape) {
  const { at: [u, w], r, top } = STAIRS, n = fine(28), v0 = TERRACE[0]; s.lathe([[r, v0], [r, 41.4], [r + 0.1, 41.5], [r + 0.1, 41.7], [r, 41.8], [r, 46.4], [r + 0.1, 46.5], [r + 0.1, 46.7], [r, 46.8], [r, 50], [r + 0.14, 50.1], [r + 0.14, 50.3], [r + 0.02, 50.36], [r + 0.02, 51.3], [r + 0.14, 51.36], [r + 0.14, 51.6], [r, 51.7], [r, 55.7], [r + 0.16, 55.8], [r + 0.16, 56], [0, 56.02]], n, CREAM, u, w)
  s.lathe([[1, 56], [1, 59.5]], fine(16), SHADED, u, w).lathe([[0.9, 59.45], [r, 59.45], [r, 60], [r + 0.18, 60.1], [r + 0.2, 60.4], [0, top]], n, CREAM, u, w); const many = 9; for (let i = 0; i < many; i++) { const t = (i / many) * Math.PI * 2; s.lathe([[0.2, 56], [0.15, 56.2], [0.13, 59.1], [0.2, 59.45]], fine(8), COLUMN, u + Math.cos(t) * 1.6, w + Math.sin(t) * 1.6) }
  const [x, z] = onMap(ALCALA, u, w); for (let i = 0; i < 9; i++) { s.stand(x, 0, z, ALCALA.turn + (i / 9) * Math.PI * 2); carve(s, 'festoon', 0, 50.9, r + 0.03, 0.62) } for (const [d, v] of [[-2.2, 38], [-2.9, 43], [-2.2, 48], [-2.9, 53], [-1.5, 53]] as const) { s.stand(x, 0, z, ALCALA.turn + d); s.box(-0.36, v, r - 0.3, 0.36, v + 1.5, r + 0.02, SHADED, 'kb'); s.box(-0.28, v + 0.08, r, 0.28, v + 1.42, r + 0.03, BRONZE, 'k') } s.stand(ALCALA.from[0], 0, ALCALA.from[1], ALCALA.turn)
}
