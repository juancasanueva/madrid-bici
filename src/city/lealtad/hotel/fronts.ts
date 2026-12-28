/** The fronts of the hotel, storey over storey: arches with faces in their keystones, balconies of turned posts and of iron, consoles in pairs with garlands between them under the great balcony, dormers in the slate. */
import { small } from '../../../core/small'
import { bent, jambs, overhead } from '../../cibeles/bank/plan'
import { grooved, low } from '../../cibeles/masonry'
import { buds } from '../../cibeles/palace/plan'
import { bracket, eye, NIGHT, opened, own, rounded, SASH } from '../../espana/houses/plan'
import { grid, slab } from '../../espana/mould'
import { balusters, glazed, grille, IRON, moulding, pane, plain, reveal } from '../../oriente/opera/plan'
import { THIN, type P3, type Paint, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { ARCH, BLACK, carve, CLOTH, CREAM, DECK, EAVES, FLOOR, GOLD, GRANITE, GREAT, HALF, HONEY, JOINT, LEAD, PALE, RAIL, RIDGE, ROOF, ROWS, SEAM, SHADED, SILL, SLAB, SLATE, SPRING, TOP, WHITE, type Front } from './plan'

type Form = readonly (readonly [number, number])[]
/** How far the wall goes down into the ground, wherever the street runs. */
export const DEEP = -4
const FOOT: Form = [[0.16, DEEP], [0.16, 0.72], [0.1, 0.84], [0, 0.88]]
const BELT: Form = [[0, SLAB - 0.35], [0.05, SLAB - 0.33], [0.05, SLAB], [0.16, SLAB + 0.06], [0.2, SLAB + 0.3], [0.28, SLAB + 0.4], [0.28, FLOOR], [0, FLOOR + 0.02]]
const FIRST: Form = [[0, SLAB], [0.7, SLAB], [0.74, SLAB + 0.14], [0.82, SLAB + 0.22], [0.86, SLAB + 0.42], [0.92, FLOOR - 0.04], [0.92, FLOOR], [0, FLOOR + 0.01]]
const DECKS: Form = [[0, GREAT - 0.05], [0.96, GREAT], [0.98, GREAT + 0.14], [1.06, GREAT + 0.22], [1.12, GREAT + 0.42], [1.12, DECK], [0, DECK + 0.01]]
const LINE: Form = [[0, GREAT - 0.3], [0.06, GREAT - 0.28], [0.06, GREAT], [0.2, GREAT + 0.1], [0.26, GREAT + 0.3], [0.34, GREAT + 0.4], [0.34, DECK], [0, DECK + 0.02]]
export const CORNICE: Form = [[0, EAVES], [0.08, EAVES + 0.02], [0.1, EAVES + 0.2], [0.24, EAVES + 0.34], [0.3, EAVES + 0.5], [0.46, EAVES + 0.58], [0.5, ROOF - 0.04], [0.5, ROOF], [-1.1, ROOF + 0.06]]
const RIM: Form = [[0, 0], [0, 0.035], [0.13, 0.035], [0.13, 0]]

/** Dark lines between the courses of the ground floor. */
const joints = (s: Shape, a: number, b: number, v0: number, v1: number) => { const step = small ? 1 : 0.5; for (let v = v0; v < v1; v += step) s.flat([[a, v, 0.005], [b, v, 0.005], [b, v + 0.04, 0.005], [a, v + 0.04, 0.005]], JOINT) }
/** A sill that stands out on two curls, with a low railing of iron. */
function perch(s: Shape, c: number, v: number, half: number, high: number, curls: boolean) {
  const out = 0.36
  moulding(s, c - half, c + half, [[0, v - 0.27], [0.1, v - 0.25], [0.15, v - 0.14], [out - 0.03, v - 0.09], [out, v - 0.02], [out, v], [0, v + 0.01]], PALE)
  if (curls && !small) for (const e of [-1, 1]) bracket(s, c + e * (half - 0.24), v - 0.25, 0.17, 0.3, 0.2, PALE)
  grille(s, c - half + 0.06, c + half - 0.06, v, v + high, out - 0.06, 0.13); if (!small) s.box(c - half + 0.06, v + high - 0.17, out - 0.07, c + half - 0.06, v + high - 0.145, out - 0.05, IRON, 'lr')
  for (const e of [-1, 1]) { const u = c + e * (half - 0.06); for (const y of [v + 0.06, v + high]) s.box(u - 0.018, y - 0.022, 0, u + 0.018, y + 0.022, out - 0.04, IRON, 'k') }
}
/** A console: a square block with a flower on it, a scroll, a fluted shaft on a ledge, buds that hang from it. */
export function console_(s: Shape, u: number, out = 0.86) {
  const h = 0.26
  s.box(u - h, GREAT - 0.72, 0, u + h, GREAT, out, PALE, 'k').box(u - h - 0.04, GREAT - 0.1, 0, u + h + 0.04, GREAT, out + 0.05, PALE, 'k')
  slab(s, small ? [[0, 18.6], [0.16, 18.6], [out * 0.8, GREAT - 0.72], [0, GREAT - 0.72]] : [[0, 18.55], [0.14, 18.55], [0.26, 18.66], [0.3, 18.84], [0.27, 19.04], [0.34, 19.24], [out * 0.62, 19.4], [out * 0.86, GREAT - 0.72], [0, GREAT - 0.72]], u - 0.19, u + 0.19, PALE, true, 'k')
  s.box(u - 0.19, 17.62, 0, u + 0.19, 18.56, 0.11, PALE, 'kt').box(u - 0.25, 17.5, 0, u + 0.25, 17.62, 0.17, PALE, 'k')
  if (!small) { for (const d of [-0.1, 0, 0.1]) s.flat([[u + d - 0.02, 17.7, 0.115], [u + d + 0.02, 17.7, 0.115], [u + d + 0.02, 18.45, 0.115], [u + d - 0.02, 18.45, 0.115]], SHADED); buds(s, [[u, GREAT - 0.38, out]], () => 0.13, PALE) }
  carve(s, 'drop', u, 17.48, 0.02, 0.5)
}
/** Two of them between two bays, a field and a garland between them. */
function pair(s: Shape, m: number) {
  for (const e of [-1, 1]) console_(s, m + e * 0.7)
  s.box(m - 0.42, 17.7, 0, m + 0.42, 18.75, 0.035, PALE, 'k'); carve(s, 'swag', m, 19.22, 0.1, 0.4)
}

/** An awning of blue cloth over an arch, as round as the arch. */
export function awning(s: Shape, c: number, r: number) {
  const n = small ? 6 : 12, m = small ? 3 : 5, cloth: Paint = { tone: CLOTH.tone, feel: [CLOTH.feel[0], CLOTH.feel[1], CLOTH.feel[2], CLOTH.feel[3] + THIN] }, at = (i: number, j: number, k = 1): P3 => { const a = Math.PI * (1 - i / n), b = (j / m) * 1.36; return [c + Math.cos(a) * r * k, SPRING - 0.1 + Math.sin(a) * r * Math.cos(b) * k, 0.06 + Math.sin(a) * r * Math.sin(b) * k * 1.05] }
  grid(s, Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => at(i, m - j))), cloth)
  for (let i = 0; i < n; i++) { const [p, q] = [at(i, m), at(i + 1, m)]; s.flat([[p[0], p[1] - 0.2, p[2]], [q[0], q[1] - 0.2, q[2]], q, p], cloth) }
}
/** A door of iron and glass with gilded garlands under a fan of bars, deep in its arch. */
function gate(s: Shape, c: number, foot: number, r: number) {
  const w = -0.7, n = small ? 8 : 16, fan = bent(c, r, SPRING, r, n), top = 3.3
  s.flat([...fan.map(([u, v]): P3 => [u, v, w]).reverse()], BLACK); s.box(c - r, top, w, c + r, SPRING, w + 0.08, BLACK, 'klr')
  if (!small) for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; s.bar([c + Math.cos(a) * 0.3, SPRING + Math.sin(a) * 0.3, w + 0.03], [c + Math.cos(a) * r, SPRING + Math.sin(a) * r, w + 0.03], 0.025, 0.03, IRON, [0, 0, 1]) }
  s.tube(Array.from({ length: 13 }, (_, i): P3 => { const a = -0.5 + (i / 12) * (Math.PI + 1); return [c + Math.cos(a) * 0.34, SPRING + 0.44 + Math.sin(a) * 0.38, w + 0.08] }), 0.05, GOLD, 5)
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [c - r, c] : [c, c + r]; pane(s, [a + 0.12, b - 0.12, foot + 0.55, top - 0.25], w + 0.02, 0.789)
    for (const [p, q, y0, y1] of [[a, a + 0.12, foot, top], [b - 0.12, b, foot, top], [a + 0.12, b - 0.12, foot, foot + 0.55], [a + 0.12, b - 0.12, top - 0.25, top]]) s.box(p, y0, w, q, y1, w + 0.09, BLACK, 'k')
    const m = (a + b) / 2; if (!small) for (const d of [-0.28, -0.1, 0.1, 0.28]) s.box(m + d - 0.012, foot + 0.55, w + 0.03, m + d + 0.012, top - 0.25, w + 0.055, IRON, 'ktb')
    s.tube([[m - 0.38, 2.75, w + 0.12], [m - 0.2, 2.52, w + 0.14], [m, 2.45, w + 0.14], [m + 0.2, 2.52, w + 0.14], [m + 0.38, 2.75, w + 0.12]], [0.03, 0.045, 0.055, 0.045, 0.03], GOLD, 5); for (const d of [-0.38, 0.38]) s.tube([[m + d, 2.78, w + 0.11], [m + d, 2.3, w + 0.11]], [0.045, 0.02], GOLD, 5)
  }
}
/** What is in an arch of the ground floor: a window, one behind an awning, a window down to the terrace, a door. */
export type Opening = 'window' | 'awning' | 'glass' | 'door'
/** An arch of the ground floor between a and b. */
export function arched(s: Shape, a: number, b: number, c: number, r: number, what: Opening, seed: number, ground: number) {
  const foot = what === 'door' ? ground : what === 'glass' ? 0.62 : SILL, deep = what === 'door' ? 0.7 : 0.42, n = small ? 7 : 14
  for (const [p, q, l, m] of [[a, c - r, 0, 0], [c + r, b, 0, 0]]) if (q - p > 0.05) { plain(s, p, q, DEEP, SLAB, [], CREAM); joints(s, p, q, 1.25, SPRING + 0.6); moulding(s, p, q, FOOT, GRANITE, l, m, '') }
  plain(s, c - r, c + r, DEEP, foot, [], what === 'door' ? GRANITE : CREAM); if (what === 'window' || what === 'awning') moulding(s, c - r, c + r, FOOT, GRANITE, 0, 0, '')
  overhead(s, bent(c, r, SPRING, r, n), SLAB, 0, deep, CREAM, [[0, 0], [0, 0.03], [0.05, 0.05], [0.24, 0.05], [0.24, 0]], HONEY); jambs(s, [c - r, c + r, foot, SPRING], 0, deep, HONEY)
  if (what === 'door') gate(s, c, foot + 0.02, r)
  else {
    rounded(s, c, foot, SPRING, r, -deep, own(seed, 1), SASH, 2)
    if (!small) { for (const d of [-0.52, 0.52]) s.box(c + d * r - 0.05, foot, -deep, c + d * r + 0.05, SPRING + r * 0.8, -deep + 0.06, SASH, 'ktb'); s.box(c - r, 2.55, -deep, c + r, 2.65, -deep + 0.06, SASH, 'klr') }
    for (const e of [-1, 1]) s.box(c + e * (r - 0.05) - 0.06, foot, -deep, c + e * (r - 0.05) + 0.06, SPRING, -deep + 0.09, SASH, 'ktb')
    if (what === 'awning') awning(s, c, r + 0.12)
  }
  // The keystone with its face, and what hangs from it to both sides.
  s.flat([[c - 0.2, SPRING + r - 0.12, 0.06], [c + 0.2, SPRING + r - 0.12, 0.06], [c + 0.28, SLAB, 0.06], [c - 0.28, SLAB, 0.06]], HONEY); carve(s, 'mask', c, 5.36, 0.08, 0.74)
  if (r > 1.1) for (const e of [-1, 1]) carve(s, 'swag', c + e * 0.78, 5.52, 0.03, 0.27)
}

/** The windows of four storeys over one another. */
export function storeys(s: Shape, a: number, b: number, c: number, half: number, seed: number) {
  const holes = ROWS.map(([p, q]) => [c - half, c + half, p, q]), bow = 0.26
  plain(s, a, b, SLAB, DECK, holes, WHITE)
  holes.forEach((h, i) => {
    opened(s, h, 0.3, own(seed, i + 2), PALE, SASH, 2, [0.7])
    if (i < 3) { for (const e of [0, 1]) s.box(h[e] - (e ? 0 : 0.11), h[2], 0, h[e] + (e ? 0.11 : 0), h[3] + 0.12, 0.035, PALE, 'kb'); s.box(h[0], h[3], 0, h[1], h[3] + 0.12, 0.035, PALE, 'klr') }
    else overhead(s, low(c, h[3] - bow, half, bow, small ? 5 : 9), h[3] + 0.001, 0, 0.29, WHITE, RIM, PALE)
    if (i) perch(s, c, h[2], half + 0.26, i === 3 ? 0.52 : 0.74, i !== 3)
  })
}
/** The small window behind the great balcony. */
export function attic(s: Shape, a: number, b: number, c: number, half: number, seed: number) {
  const hole = [c - half, c + half, 21.3, 22.42]
  plain(s, a, b, DECK, EAVES, [hole], WHITE); opened(s, hole, 0.26, own(seed, 7), PALE, SASH, 2, []); s.box(hole[0] - 0.1, hole[3], 0, hole[1] + 0.1, hole[3] + 0.12, 0.05, PALE, 'k')
}
/** A low wall under a rail, with turned posts where there is a window behind it. */
export function rail(s: Shape, from: number, to: number, open: [number, number][], v: number, high: number, w: number, wall = WHITE, cap = PALE) {
  let u = from
  for (const [a, b] of [...open, [to, to]] as [number, number][]) {
    if (a > u) s.box(u, v, w - 0.15, a, v + high - 0.14, w + 0.15, wall, 'b').box(u - 0.03, v + high - 0.14, w - 0.19, a + 0.03, v + high, w + 0.19, cap, '')
    if (b > a) balusters(s, a, b, v, w, high, cap, small ? 0.6 : 0.36)
    u = b
  }
}

const grooves = (s: Shape, a: number, b: number, v0: number, v1: number) => grooved(s, a, b, v0, v1, 0.055, WHITE, SEAM, 0, 0.52)
/** The strips at the ends: courses of ashlar with narrow windows between them, a round window with a wreath on top. */
function strip(s: Shape, f: Front, [a, b]: readonly [number, number], tier: 'crown' | 'body' | 'foot') {
  const c = (a + b) / 2, wide = Math.min(b - a - 0.5, 2.4), p = c - wide / 2, q = c + wide / 2, h = 0.42, seed = f.seed * 17 + Math.round(a)
  if (tier === 'crown') {
    plain(s, a, b, DECK, EAVES, [], WHITE); eye(s, c, 22.1, 0, 0.4, 0.16, 0.12, PALE, NIGHT, 1.15)
    if (!small) buds(s, Array.from({ length: 17 }, (_, i): P3 => { const t = -0.6 + (i / 16) * (Math.PI + 1.2); return [c + Math.cos(t) * 0.68, 22.1 + Math.sin(t) * 0.76, 0.02] }), () => 0.12, PALE)
  } else if (tier === 'body') {
    const rows = [[7.5, 9.3], [11.2, 12.8], [14.7, 16.4], [18.1, 19.6]], holes = rows.map(([y0, y1]) => [c - h, c + h, y0, y1])
    plain(s, a, b, SLAB, DECK, holes, WHITE); holes.forEach((hole, i) => { opened(s, hole, 0.28, own(seed, i), PALE, SASH, 1, [0.7]); s.box(hole[0] - 0.16, hole[2] - 0.16, 0, hole[1] + 0.16, hole[2], 0.2, PALE, 'k') })
    grooves(s, p, c - h - 0.12, FLOOR + 0.1, 16.95); grooves(s, c + h + 0.12, q, FLOOR + 0.1, 16.95)
    moulding(s, a, b, [[0, 17], [0.05, 17], [0.05, 17.12], [0.12, 17.18], [0.16, 17.3], [0, 17.34]], PALE, 0, 0, ''); moulding(s, a, b, BELT, PALE, 0, 0, '')
    if (!small) for (const [, y] of rows.slice(0, 3)) for (const e of [-1, 0, 1]) s.flat([[c + e * 0.3 - 0.13, y + 0.02, 0.04], [c + e * 0.3 + 0.13, y + 0.02, 0.04], [c + e * 0.42 + 0.17, y + 0.62, 0.04], [c + e * 0.42 - 0.17, y + 0.62, 0.04]], PALE)
  } else {
    const holes = [[c - 0.5, c + 0.5, 1.2, 2.5], [c - 0.5, c + 0.5, 3.4, 4.5]]
    plain(s, a, b, DEEP, SLAB, holes, CREAM); moulding(s, a, b, FOOT, GRANITE, 0, 0, ''); holes.forEach((hole, i) => { opened(s, hole, 0.3, own(seed, i + 9), HONEY, SASH, 2, []); if (!i) for (let k = 1; k < 6; k++) { const u = hole[0] + k / 6; s.box(u - 0.012, hole[2], -0.1, u + 0.012, hole[3], -0.076, IRON, 'ktb') } })
    joints(s, a, c - 0.55, 1.25, 5.3); joints(s, c + 0.55, b, 1.25, 5.3)
  }
}

/** Which openings a front has in its arches, one after the other; the first balcony goes all along it, or every bay has one of its own. */
export interface Look { arches: Opening[]; joined: boolean; ground: (u: number) => number }
export function crown(s: Shape, f: Front) {
  const [a, b] = [f.strips[0][1], f.strips[1][0]], half = f.pitch / 2, m = 1.02
  f.bays.forEach((c, i) => attic(s, c - half, c + half, c, 0.6, f.seed * 100 + i))
  for (const e of f.strips) strip(s, f, e, 'crown')
  const [p, q] = [-f.over[0], f.long + f.over[1]]
  if (f.over[0]) plain(s, p, 0, GREAT, EAVES, [], WHITE); if (f.over[1]) plain(s, f.long, q, GREAT, EAVES, [], WHITE)
  moulding(s, p, q, CORNICE, WHITE, 0, 0, 'lr'); moulding(s, a, b, DECKS, PALE); moulding(s, p, a, LINE, PALE, 0, 0, ''); moulding(s, b, q, LINE, PALE, 0, 0, '')
  rail(s, a + 0.02, b - 0.02, f.bays.map((c) => [c - m, c + m]), DECK, TOP - DECK, 0.92); for (const [u, e] of [[a, 1], [b, -1]]) s.box(u + (e > 0 ? 0 : -0.3), DECK, 0, u + (e > 0 ? 0.3 : 0), TOP, 0.78, WHITE, 'kb')
}
export function body(s: Shape, f: Front, { joined }: Look) {
  const half = f.pitch / 2, [a, b] = [f.strips[0][1], f.strips[1][0]], m = 1.3
  f.bays.forEach((c, i) => {
    storeys(s, c - half, c + half, c, HALF, f.seed * 100 + i); if (i) pair(s, c - half)
    if (joined) return
    moulding(s, c - half, c - m - 0.1, BELT, PALE, 0, 0, ''); moulding(s, c + m + 0.1, c + half, BELT, PALE, 0, 0, ''); moulding(s, c - m - 0.1, c + m + 0.1, FIRST, PALE)
    rail(s, c - m - 0.04, c + m + 0.04, [[c - m + 0.26, c + m - 0.26]], FLOOR, RAIL - FLOOR, 0.74); for (const e of [-1, 1]) s.box(c + e * (m - 0.11) - 0.15, FLOOR, 0, c + e * (m - 0.11) + 0.15, RAIL, 0.6, WHITE, 'kb')
  })
  console_(s, a + 0.34); console_(s, b - 0.34)
  if (joined) { moulding(s, a, b, FIRST, PALE); rail(s, a + 0.02, b - 0.02, f.bays.map((c) => [c - 1.15, c + 1.15]), FLOOR, RAIL - FLOOR, 0.74); for (const u of [a, b - 0.3]) s.box(u, FLOOR, 0, u + 0.3, RAIL, 0.6, WHITE, 'kb') }
  for (const e of f.strips) strip(s, f, e, 'body')
  // Into the round of the towers.
  for (const [p, q] of [[-f.over[0], 0], [f.long, f.long + f.over[1]]]) if (q > p) { plain(s, p, q, SLAB, DECK, [], WHITE); moulding(s, p, q, BELT, PALE, 0, 0, '') }
}
export function foot(s: Shape, f: Front, { arches, ground }: Look) {
  const half = f.pitch / 2
  f.bays.forEach((c, i) => { arched(s, c - half, c + half, c, ARCH, arches[i], f.seed * 100 + i, ground(c)); for (const m of i ? [c - half - 0.36, c - half + 0.36] : [c - half + 0.36]) bracket(s, m, SLAB, 0.3, 0.62, 0.62, HONEY) })
  bracket(s, f.strips[1][0] - 0.36, SLAB, 0.3, 0.62, 0.62, HONEY); for (const e of f.strips) strip(s, f, e, 'foot')
  for (const [p, q] of [[-f.over[0], 0], [f.long, f.long + f.over[1]]]) if (q > p) { plain(s, p, q, DEEP, SLAB, [], CREAM); joints(s, p, q, 1.25, 5.3); moulding(s, p, q, FOOT, GRANITE, 0, 0, '') }
}

/** Slate that leans back from the cornice, a window with a round top over every bay; behind the ridge it falls to the flat roof of tools/city/marks.py. */
export function mansard(s: Shape, f: Front) {
  const [p, q] = [-f.over[0] - 1, f.long + f.over[1] + (f.over[1] ? 1 : 0)], line: Spot[] = [[-0.95, ROOF], [-1.5, 25.4], [-2.1, 26.6], [-2.75, RIDGE]]
  for (let i = 0; i + 1 < line.length; i++) { const [[w0, v0], [w1, v1]] = [line[i], line[i + 1]]; s.flat([[p, v0, w0], [q, v0, w0], [q, v1, w1], [p, v1, w1]], SLATE) }
  s.flat([[p, RIDGE, -2.75], [q, RIDGE, -2.75], [q, 26.3, -5], [p, 26.3, -5]], LEAD).box(p, RIDGE - 0.12, -2.95, q, RIDGE + 0.08, -2.65, LEAD, 'lrb')
  s.box(p, ROOF, -1.1, q, ROOF + 0.22, -0.86, LEAD, 'klrb')
  // The end that no tower takes in: the side of the house.
  for (const [u, e, open] of [[0, -1, !f.over[0]], [f.long, 1, !f.over[1]]] as const) if (open) {
    const side: P3[] = [[u, ROOF, -0.9], [u, 25.4, -1.45], [u, 26.6, -2.05], [u, RIDGE + 0.05, -2.7], [u, 26.3, -5], [u, 21, -5], [u, 21, 0], [u, ROOF, 0]]
    s.flat(e > 0 ? side.slice().reverse() : side, WHITE); const wall: P3[] = [[u, DEEP, -5], [u, DEEP, 0], [u, 21, 0], [u, 21, -5]]; s.flat(e > 0 ? wall.slice().reverse() : wall, WHITE)
  }
  f.bays.forEach((c, i) => {
    const half = 0.74, foot = ROOF + 0.3, head = 26.05, w = -0.98, bow = low(c, head + 0.18, half + 0.08, 0.3, small ? 4 : 8)
    s.box(c - half, ROOF, -2.8, c - 0.5, head + 0.2, w, LEAD, 'kbt').box(c + 0.5, ROOF, -2.8, c + half, head + 0.2, w, LEAD, 'kbt').box(c - 0.5, ROOF, w - 0.3, c + 0.5, foot, w, LEAD, 'kblr')
    glazed(s, [c - 0.5, c + 0.5, foot, head], w - 0.16, own(f.seed * 100 + i, 11), 2, small ? [] : [0.66], 0.05, SASH); reveal(s, [c - 0.5, c + 0.5, foot, head], w, 0.16, SASH)
    bow.slice(1).forEach((b, k) => { const a = bow[k]; s.flat([[a[0], a[1], w + 0.12], [b[0], b[1], w + 0.12], [b[0], b[1], -3], [a[0], a[1], -3]], LEAD).flat([[a[0], head, w + 0.1], [b[0], head, w + 0.1], [b[0], b[1], w + 0.1], [a[0], a[1], w + 0.1]], LEAD) })
  })
  // Seams in the lead, a chimney or two behind it.
  if (!small) for (const u of f.bays.slice(1, -1).filter((_, i) => i % 3 === 0)) s.box(u + 1.2, 26.2, -4.6, u + 2.3, 28.5, -3.7, SHADED, 'b').box(u + 1.1, 28.5, -4.7, u + 2.4, 28.68, -3.6, WHITE, '')
}
/** A roof of iron and glass over the doors, hung from the wall on rods. */
export function canopy(s: Shape, a: number, b: number, v: number, out: number) {
  const n = Math.max(2, Math.round((b - a) / (small ? 1.6 : 0.62))), glass = 0.55
  s.box(a, v, out - 0.12, b, v + 0.26, out, BLACK, '').box(a, v, 0, a + 0.1, v + 0.24, out, BLACK, 'k').box(b - 0.1, v, 0, b, v + 0.24, out, BLACK, 'k').box(a, v + 0.2, 0, b, v + 0.34, 0.08, BLACK, 'k')
  s.flat([[a, v + 0.24, out], [b, v + 0.24, out], [b, v + glass, 0], [a, v + glass, 0]], { tone: [0.2, 0.23, 0.24], feel: [0.14, 0.2, 0, BLACK.feel[3]] }, true)
  for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; s.bar([u, v + 0.26, out], [u, v + glass + 0.02, 0], 0.035, 0.05, BLACK) }
  if (!small) { const m = Math.round((b - a) / 0.3); for (let i = 0; i < m; i++) { const u = a + ((i + 0.5) * (b - a)) / m; s.flat([[u - 0.1, v, out - 0.03], [u, v - 0.14, out - 0.03], [u + 0.1, v, out - 0.03]], BLACK, true); s.tube([[u - 0.09, v + 0.06, out + 0.02], [u, v + 0.18, out + 0.02], [u + 0.09, v + 0.06, out + 0.02]], 0.014, GOLD, 4) } }
  for (const u of [a + 0.25, (a + b) / 2, b - 0.25]) { s.bar([u, v + 0.25, out - 0.3], [u, 5.25, 0.05], 0.035, 0.035, BLACK); s.lathe([[0.001, 5.1], [0.08, 5.16], [0.08, 5.32], [0.001, 5.4]], 6, BLACK, u, 0.06) }
}
