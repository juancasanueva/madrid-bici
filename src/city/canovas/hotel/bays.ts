/** The bays of the great hotel between its lower balconies and the frieze: bay windows on scrolls the colour of honey, flat bays with garlands under their sills, slim ones with a balcony like a basket. */
import { small } from '../../../core/small'
import { bent, overhead } from '../../cibeles/bank/plan'
import { posts } from '../../cibeles/masonry'
import { bowed, bracket, eye, NIGHT, opened, own, rounded, SASH } from '../../espana/houses/plan'
import { lid, run } from '../../espana/mould'
import { balusters, grille, IRON, moulding, plain } from '../../oriente/opera/plan'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { facet } from '../../wound'
import { carve, FINE, FLOOR, FRIEZE, HONEY, LOW, RAIL, ROUNDED, ROWS, SHADED, UPPER, WALL, WHITE, type Bay } from './plan'

const HALF = [0.5, 1] as const
const block = (s: Shape, u0: number, v0: number, w0: number, u1: number, v1: number, w1: number, what = WHITE) => s.box(u0, v0, w0, u1, v1, w1, what, 'k')

/** A window under a flat arch with its keystone; foot: where it begins. */
export function crowned(s: Shape, c: number, half: number, foot: number, top: number, rise: number, deep: number, seed: number, sides = WHITE) {
  const spring = top - rise
  overhead(s, bent(c, half, spring, rise, small ? 6 : 12), top + 0.001, 0, deep, WALL)
  s.flat([[c - half, foot, 0], [c - half, foot, -deep], [c - half, spring, -deep], [c - half, spring, 0]], sides).flat([[c + half, foot, -deep], [c + half, foot, 0], [c + half, spring, 0], [c + half, spring, -deep]], sides).flat([[c - half, foot, 0], [c + half, foot, 0], [c + half, foot, -deep], [c - half, foot, -deep]], sides)
  rounded(s, c, foot, spring, half, -deep, seed, SASH, 2, rise)
}
/** Fine joints between the courses of ashlar, to both sides of what lies between p and q. */
const courses = (s: Shape, from: number, p: number, q: number, to: number) => { if (small) return; for (let v = LOW + 0.5; v < FRIEZE - 0.3; v += 0.52) for (const [a, b] of [[from, p], [q, to]]) if (b - a > 0.1) s.flat([[a, v, 0.004], [b, v, 0.004], [b, v + 0.018, 0.004], [a, v + 0.018, 0.004]], FINE) }
/** Turned posts let into a wall under a sill, and a strip of carving under them. */
function apron(s: Shape, a: number, b: number, v0: number, v1: number) {
  const c = (a + b) / 2
  block(s, a - 0.06, v1 - 0.12, 0, b + 0.06, v1, 0.09); if (small) return
  // A shallow niche: its back is dark, the posts stand in it.
  s.flat([[a, v0 + 0.52, 0.004], [b, v0 + 0.52, 0.004], [b, v1 - 0.12, 0.004], [a, v1 - 0.12, 0.004]], SHADED); const n = Math.max(2, Math.round((b - a) / 0.24)), k = v1 - v0 - 0.64
  for (let i = 0; i < n; i++) s.lathe([[0.055, 0], [0.09, 0.32], [0.04, 0.72], [0.06, 1]].map(([r, t]) => [r, v0 + 0.52 + t * k] as const), 4, WHITE, a + ((b - a) * (i + 0.5)) / n, 0.02, 1, HALF)
  block(s, a - 0.03, v0 + 0.06, 0, b + 0.03, v0 + 0.44, 0.03); if (b - a > 1) for (let i = 0; i < 5; i++) { const u = c + ((i - 2) / 5) * (b - a); s.box(u - 0.1, v0 + 0.14, 0.03, u + 0.1, v0 + 0.36, 0.055, WHITE, 'kb') }
}
/** A console with a flower on it and buds that hang from it. */
const perched = (s: Shape, u: number, v: number, out: number, k = 1, rich = true) => { block(s, u - 0.17 * k, v - 0.46 * k, 0, u + 0.17 * k, v, out, HONEY); bracket(s, u, v - 0.46 * k, 0.26 * k, 0.34 * k, out * 0.7, HONEY); if (rich) carve(s, 'drop', u, v - 0.62 * k, 0.03, 0.42 * k) }

/** A balcony of iron on two consoles with a garland between them. */
export function irons(s: Shape, c: number, half: number, v: number, out: number, rich = true) {
  moulding(s, c - half, c + half, [[0, v - 0.2], [out - 0.1, v - 0.18], [out - 0.04, v - 0.1], [out, v - 0.06], [out, v], [0, v + 0.005]], WHITE)
  if (half > 1) for (const e of [-1, 1]) perched(s, c + e * (half - 0.26), v - 0.2, out * 0.72, 0.85, rich)
  if (rich) carve(s, 'swag', c, v - 0.42, 0.04, (half - 0.5) / 1.9)
  const w = out - 0.07, top = v + 1.08; grille(s, c - half + 0.06, c + half - 0.06, v, top, w, 0.15)
  if (!small) s.box(c - half + 0.06, top - 0.2, w - 0.012, c + half - 0.06, top - 0.17, w + 0.012, IRON, 'lr')
  for (const e of [-1, 1]) { const u = c + e * (half - 0.06); for (const y of [v + 0.06, top]) s.box(u - 0.02, y - 0.022, 0, u + 0.02, y + 0.022, w, IRON, 'k'); if (!small) for (let i = 1; i < 4; i++) s.box(u - 0.011, v, (w * i) / 4 - 0.011, u + 0.011, top, (w * i) / 4 + 0.011, IRON, 'tb') }
}
/** A balcony of stone: a slab, piers, turned posts between them; many: into how many fields it is parted. */
export function stones(s: Shape, c: number, half: number, v: number, high: number, out: number, many: number, under = 0.33) {
  moulding(s, c - half, c + half, [[0, v - under], [out - 0.16, v - under], [out - 0.1, v - under + 0.12], [out, v - 0.12], [out, v], [0, v + 0.005]], WHITE)
  const a = c - half + 0.04, b = c + half - 0.04, w = out - 0.2, pier = 0.2, step = (b - a - pier) / many
  for (let i = 0; i <= many; i++) block(s, a + step * i, v, w - 0.13, a + step * i + pier, v + high - 0.12, w + 0.13)
  for (let i = 0; i < many; i++) balusters(s, a + step * i + pier, a + step * (i + 1), v, w, high - 0.04, WHITE, small ? 0.5 : 0.26, 4)
  s.box(a - 0.04, v + high - 0.12, w - 0.2, b + 0.04, v + high, w + 0.2, WHITE, 'b')
  for (const u of [a, b - 0.2]) s.box(u, v, 0, u + 0.2, v + high, w - 0.1, WHITE, 'kb')
}

/** The windows of a flat bay; by: how wide its balconies are to either side; lower: whether the lower one is there; rich: whether there are garlands under them. */
export function flat(s: Shape, { at: c, from, to }: Bay, seed: number, { by = 1.3, lower = true, rich = true } = {}) {
  const h = 1, holes = [...ROWS.map(([a, b]) => [c - h, c + h, a, b]), [c - h, c + h, UPPER, ROUNDED]]
  plain(s, from, to, LOW, FRIEZE, holes, WALL)
  holes.slice(0, 3).forEach((hole, i) => {
    opened(s, hole, 0.32, own(seed, i), WHITE, SASH, 3, [0.72]); block(s, c - h - 0.07, hole[2] - 0.11, 0, c + h + 0.07, hole[2], 0.09)
    if (i) carve(s, 'festoon', c, hole[2] - 0.6, -0.02, 0.6)
  })
  crowned(s, c, h, UPPER, ROUNDED, 0.8, 0.32, own(seed, 4))
  key(s, c); irons(s, c, by, UPPER, 0.62, rich); if (rich) courses(s, from, c - h - 0.08, c + h + 0.08, to)
  if (lower) stones(s, c, by, FLOOR, RAIL - FLOOR, 0.78, 3)
}
/** The keystone over the upper window. */
export const key = (s: Shape, c: number) => bracket(s, c, FRIEZE - 0.18, 0.3, 0.72, 0.3, HONEY)

/** A bay window over three storeys; iron: whether the balcony on top of it has bars or turned posts. */
export function bow(s: Shape, { at: c, from, to }: Bay, seed: number, iron: boolean) {
  const out = 0.95, half = 1.5, front = 1, head = 17.6, plan: Spot[] = [[c - half, 0], [c - front, out], [c + front, out], [c + half, 0]]
  plain(s, from, to, LOW, FRIEZE, [[c - half, c + half, LOW, head], [c - 1, c + 1, UPPER, ROUNDED]], WALL)
  crowned(s, c, 1, UPPER, ROUNDED, 0.8, 0.32, own(seed, 9)); key(s, c); courses(s, from, c - half - 0.02, c + half + 0.02, to)
  for (let i = 0; i < 3; i++) facet(s, plan[i], plan[i + 1], (long) => {
    const m = long / 2, r = i === 1 ? 0.76 : 0.24, holes = ROWS.map(([a, b]) => [m - r, m + r, a, b])
    plain(s, 0, long, LOW, head, holes, WALL)
    holes.forEach((hole, k) => {
      if (k === 2 && i === 1) { crowned(s, m, r, hole[2], hole[3], 0.42, 0.24, own(seed, 5)); return }
      opened(s, hole, i === 1 ? 0.24 : 0.16, own(seed, i * 3 + k), WHITE, SASH, i === 1 ? 2 : 1, [0.72])
    })
    for (let k = 0; k < 2; k++) apron(s, m - r, m + r, ROWS[k][1] + 0.04, ROWS[k + 1][0])
    // Flat piers at the edges.
    for (const [a, b] of i === 1 ? [[0, 0.13], [long - 0.13, long]] : i ? [[0, 0.1], [long - 0.1, long]] : [[0, 0.1], [long - 0.1, long]]) s.box(a, LOW, 0, b, head, 0.055, WHITE, 'ktb')
    if (i === 1) { for (const e of [0.12, long - 0.12]) { bracket(s, e, head, 0.26, 0.4, 0.26, HONEY); carve(s, 'drop', e, head - 0.36, 0.06, 0.92) } carve(s, 'swag', m, head - 0.22, 0.07, 0.45) } else if (!small) eye(s, m, head - 0.3, 0.01, 0.19, 0.05, 0.05, HONEY, WHITE)
  })
  // The slab over it, and the one it stands on.
  const over: Spot[] = [[c - half - 0.3, 0], [c - front - 0.16, out + 0.28], [c + front + 0.16, out + 0.28], [c + half + 0.3, 0]]
  run(s, over, [[-0.26, head - 0.02], [0, head + 0.06], [0.02, head + 0.22], [0.08, head + 0.3], [0.08, UPPER], [-0.02, UPPER + 0.004]], WHITE, false); lid(s, over, UPPER, WHITE)
  const foot: Spot[] = [[c - half - 0.42, 0], [c - front - 0.3, out + 0.36], [c + front + 0.3, out + 0.36], [c + half + 0.42, 0]]
  run(s, foot, [[-0.5, LOW - 0.02], [0, LOW], [0.02, LOW + 0.12], [0.1, LOW + 0.2], [0.1, FLOOR - 0.03], [0, FLOOR]], WHITE, false); lid(s, foot, LOW, SHADED, true); lid(s, foot, FLOOR, WHITE)
  ;[...(iron ? [] : [[over, UPPER, 1.05] as const]), [foot, FLOOR, RAIL - FLOOR] as const].forEach(([line, v, high]) => { for (let i = 0; i < 3; i++) facet(s, line[i], line[i + 1], (long) => {
    const pad = i === 1 ? 0.3 : 0.24, a = i === 0 ? 0.1 : pad, b = long - (i === 2 ? 0.1 : pad), w = -0.12
    s.box(-0.02, v, w - 0.12, a, v + high - 0.12, w + 0.12, WHITE, 'kbt').box(b, v, w - 0.12, long + 0.02, v + high - 0.12, w + 0.12, WHITE, 'kbt'); balusters(s, a, b, v, w, high - 0.04, WHITE, small ? 0.5 : 0.25, 4); s.box(-0.06, v + high - 0.12, w - 0.18, long + 0.06, v + high, w + 0.18, WHITE, 'b')
  }) })
  if (iron) for (let i = 0; i < 3; i++) facet(s, over[i], over[i + 1], (long) => grille(s, 0, long, UPPER, UPPER + 1.08, -0.06, 0.15))
}
/** A slim bay: a basket of stone under its lowest window. */
export function narrow(s: Shape, { at: c, from, to }: Bay, seed: number) {
  const h = 0.7, holes = [...ROWS.map(([a, b]) => [c - h, c + h, a, b]), [c - h, c + h, UPPER, ROUNDED]], n = small ? 6 : 10
  plain(s, from, to, LOW, FRIEZE, holes, WALL)
  holes.slice(0, 3).forEach((hole, i) => { opened(s, hole, 0.32, own(seed, i), WHITE, SASH, 2, [0.72]); block(s, c - h - 0.07, hole[2] - 0.11, 0, c + h + 0.07, hole[2], 0.09); if (i) carve(s, 'festoon', c, hole[2] - 0.52, -0.02, 0.44) })
  crowned(s, c, h, UPPER, ROUNDED, 0.6, 0.32, own(seed, 4))
  key(s, c); irons(s, c, 0.92, UPPER, 0.45, false); courses(s, from, c - h - 0.08, c + h + 0.08, to)
  const line = bowed(c, 0.95, 0.8, n); posts(s, line.map(([u, w]): Spot => [c + (u - c) * 0.88, w * 0.88]), FLOOR + 0.13, RAIL - FLOOR, WHITE, small ? 0.4 : 0.25, 0.09)
  s.lathe([[0.5, 7.16], [0.8, 7.32], [0.96, 7.6], [1, 7.72], [1, 7.96], [0, 7.965]], small ? 8 : 14, WHITE, c, 0, 0.84, HALF); s.lathe([[0.02, 6.4], [0.16, 6.52], [0.2, 6.7], [0.34, 6.86], [0.5, 7.16], [0.62, 7.24]], small ? 6 : 10, HONEY, c, 0, 0.84, HALF)
  carve(s, 'drop', c, 6.5, 0.08, 0.5); for (const e of [-1, 1]) carve(s, 'drop', c + e * 0.42, 7.1, 0.1, 0.3)
}
/** The oval window under a lower balcony, and what carries the balcony. */
export function carried(s: Shape, { kind, at: c }: Bay, by = 1.3, rich = true) {
  if (kind === 'narrow') return
  if (kind === 'flat') { for (const e of [-1, 1]) perched(s, c + e * (by - 0.28), LOW, 0.56, 1, rich); if (rich) carve(s, 'swag', c, LOW - 0.28, 0.04, 0.5); eye(s, c, 6.72, 0, 0.24, 0.07, 0.05, WHITE, NIGHT, 1.45); return }
  for (const e of [-1, 1]) { carve(s, 'ancon', c + e * 1.02, LOW - 0.02, 0.02, 0.86); carve(s, 'drop', c + e * 1.02, LOW - 1.92, 0.04, 0.36) }
  carve(s, 'swag', c, LOW - 0.3, 0.06, 0.55); eye(s, c, 6.62, 0, 0.36, 0.08, 0.05, WHITE, NIGHT, 1.4)
}
