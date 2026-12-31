/** The two fronts of the Palacio de la Equitativa, on the Calle de Sevilla and on the Calle de Alcalá: bays in five groups between strips of blocks, the middle one of three round a great arch; heads of elephants and pairs of brackets that carry a balcony as long as the front. */
import { small } from '../../core/small'
import { grooved, posts } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { GAP, lengths, storeys, street, top, type Kind } from './bays'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { LEFT, RIGHT, SOUTH, WEST } from './places'
import { abacus, arm, BAND, block, BRONZE, carve, corbels, CORNICE, courses, CREAM, GOLD, GRANITE, GREEN, IMPOST, LEDGE, OUT, PLINTH, RAIL, SLAB, STEP, TOP, torch, wall } from './plan'

/** Each from its left end to its right one as one sees it from outside, and how many bays its groups have. */
export const SEVILLA: { line: [Spot, Spot]; groups: number[]; corner: 1 | -1 } = { line: [SOUTH, LEFT], groups: [1, 5, 3, 5, 1], corner: 1 }, ALCALA: typeof SEVILLA = { line: [RIGHT, WEST], groups: [1, 4, 3, 4, 1], corner: -1 }
/** How wide the strips are at the ends and between the groups. */
export const END = 1.5, STRIP = 0.85
export interface Bay { u0: number; u1: number; c: number; kind: Kind; group: number; door: boolean }
/** A front laid out: its strips and its bays. */
export function laid({ line: [a, b], groups, corner }: typeof SEVILLA) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), many = groups.reduce((p, q) => p + q, 0), wide = (long - 2 * END - STRIP * (groups.length - 1)) / many, strips: Spot[] = [[0, END]], bays: Bay[] = []
  groups.forEach((n, g) => {
    const from = strips[g][1]; for (let i = 0; i < n; i++) { const u0 = from + i * wide; bays.push({ u0, u1: u0 + wide, c: u0 + wide / 2, kind: g !== 2 ? 'flat' : i === 1 ? 'full' : 'narrow', group: g, door: g === (corner > 0 ? 0 : groups.length - 1) }) }
    const end = from + n * wide; strips.push([end, g === groups.length - 1 ? long : end + STRIP])
  })
  return { long, wide, strips, bays }
}

/** Where a head of an elephant looks out: on every strip between two groups, on both sides of the great arch, and beside the round corner. */
export function heads(f: ReturnType<typeof laid>, corner: number) { const mid = f.bays.find((b) => b.kind === 'full')!; return [...f.strips.slice(1, -1).map(([a, b]) => (a + b) / 2), mid.u0, mid.u1, corner > 0 ? f.long - END / 2 : END / 2] }
/** Where the arms with their globes hang: on every pier between two bays, and on the strips. */
export const arms = (f: ReturnType<typeof laid>) => [...f.strips.slice(1, -1).map(([a, b]) => (a + b) / 2), ...f.bays.slice(1).filter((b, i) => b.group === f.bays[i].group && (b.kind !== 'flat' || i % 2 === 0)).map((b) => b.u0)]
/** How far before the wall the balustrade stands. */
export const EDGE = OUT - 0.26

/** A plate of bronze on a pier, nothing on it. */
export function plate(s: Shape, u: number, half = 0.34) { block(s, u - half, u + half, 1.55, 2.75, 0.13, BRONZE); block(s, u - half + 0.05, u + half - 0.05, 1.62, 2.2, 0.145, GRANITE); block(s, u - half - 0.04, u + half + 0.04, 2.75, 2.81, 0.17, BRONZE); if (!small) s.flat([[u - half * 0.7, 2.81, 0.15], [u + half * 0.7, 2.81, 0.15], [u + 0.08, 2.97, 0.15], [u - 0.08, 2.97, 0.15]], BRONZE) }
/** An urn, green and gold, on a post of the parapet. */
export function urn(s: Shape, u: number, w: number, v = TOP) {
  const n = small ? 6 : 10; block(s, u - 0.26, u + 0.26, v, v + 0.22, w + 0.26, CREAM, 'b', w - 0.26)
  s.lathe([[0.2, v + 0.22], [0.09, v + 0.32], [0.09, v + 0.4], [0.24, v + 0.58], [0.3, v + 0.82]], n, GREEN, u, w).lathe([[0.3, v + 0.82], [0.33, v + 0.86], [0.33, v + 0.94], [0.27, v + 0.98]], n, GOLD, u, w).lathe([[0.27, v + 0.98], [0.12, v + 1.12], [0.07, v + 1.2], [0.1, v + 1.28], [0.06, v + 1.4], [0, v + 1.5]], n, GREEN, u, w)
}
/** The parapet over the cornice: a low wall with panels, a post here and there. */
export function parapet(s: Shape, u0: number, u1: number, stops: number[], urns: number[]) {
  const [v, w] = [CORNICE[1], 0]; quad(s, u0, u1, v - 0.02, TOP - 0.16, w, CREAM); block(s, u0, u1, TOP - 0.16, TOP, w + 0.1, CREAM, 'b', w - 0.35); s.flat([[u1, v, w - 0.35], [u0, v, w - 0.35], [u0, TOP, w - 0.35], [u1, TOP, w - 0.35]], CREAM)
  if (!small) for (let i = 0; i + 1 < stops.length; i++) { const [a, b] = [stops[i] + 0.45, stops[i + 1] - 0.45]; if (b - a > 0.8) for (const [p, q, y, z] of [[a, b, v + 0.12, v + 0.18], [a, b, TOP - 0.3, TOP - 0.24], [a, a + 0.06, v + 0.18, TOP - 0.3], [b - 0.06, b, v + 0.18, TOP - 0.3]]) block(s, p, q, y, z, w + 0.04, CREAM, 'k', w) }
  for (const u of stops) block(s, u - 0.32, u + 0.32, v, TOP, w + 0.12, CREAM, 'kb'); for (const u of urns) urn(s, u, w - 0.1)
}

export function front(s: Shape, f: typeof SEVILLA, low: (u: number, w: number) => number, seed: number) {
  const { long, strips, bays } = laid(f); wall(s, f.line[0], f.line[1])
  const lies = (u: number) => Math.min(low(u, 1), PLINTH - 0.2)
  bays.forEach((b, i) => { street(s, b.u0, b.u1, b.c, b.kind, seed + i, lies(b.c), b.door); storeys(s, b.u0, b.u1, b.c, seed + 40 + i); top(s, b.u0, b.u1, b.c, seed + 80 + i) })
  // The strips: blocks from the street to the parapet.
  for (const [a, b] of strips) {
    const l = lies((a + b) / 2); quad(s, a, b, l - 0.4, CORNICE[0], 0, CREAM); block(s, a, b, l - 0.4, PLINTH - 0.14, 0.15, GRANITE, 'kb'); block(s, a, b, PLINTH - 0.14, PLINTH, 0.12)
    courses(s, a, b, PLINTH, IMPOST[0], 0.09); block(s, a, b, IMPOST[0], IMPOST[1] - 0.1, 0.13); block(s, a, b, IMPOST[1] - 0.1, IMPOST[1], 0.19)
    if (small) block(s, a, b, SLAB[1], BAND[0] - 0.14, STEP, CREAM, 'ktb'); else grooved(s, a, b, SLAB[1], BAND[0] - 0.14, STEP, CREAM, GAP, 0, 0.62); block(s, a + 0.08, b - 0.08, BAND[0] + 0.06, BAND[1] - 0.04, 0.06); block(s, a, b, LEDGE, CORNICE[0], STEP, CREAM, 'ktb')
  }
  lengths(s, 0, long)
  // What carries the balcony: elephants, brackets two by two.
  const beasts = heads(laid(f), f.corner); for (const u of beasts) carve(s, 'elefante', u, IMPOST[1] - 0.01, 0.02, 0.9)
  const piers = bays.slice(1).filter((b, i) => b.group === bays[i].group).map((b) => b.u0).filter((u) => beasts.every((x) => Math.abs(x - u) > 0.1)); for (const u of [...piers, f.corner > 0 ? END / 2 : long - END / 2]) { corbels(s, u); abacus(s, u, 0.44) } for (const u of beasts) abacus(s, u, 0.58)
  for (const u of arms(laid(f))) arm(s, u); for (const u of [...piers.filter((_, i) => i % 2 === 0), ...beasts]) plate(s, u)
  // The balustrade with a post over each of them, torches in the middle and on the strips.
  const inner = [...piers, ...beasts].sort((a, b) => a - b), stops = [...[0.2, long - 0.2].filter((u) => inner.every((x) => Math.abs(x - u) > 0.8)), ...inner].sort((a, b) => a - b); for (let i = 0; i + 1 < stops.length; i++) posts(s, [[stops[i] + 0.34, EDGE], [stops[i + 1] - 0.34, EDGE]], SLAB[1], RAIL - SLAB[1], CREAM, small ? 0.75 : 0.36, 0.13)
  for (const u of stops) { block(s, u - 0.36, u + 0.36, SLAB[1], RAIL + 0.02, EDGE + 0.16, CREAM, 'b', EDGE - 0.16) } for (const u of beasts) torch(s, u, EDGE)
  for (const u of [0.13, long - 0.13]) block(s, u - 0.13, u + 0.13, SLAB[1], RAIL, EDGE - 0.1, CREAM, 'kb')
  parapet(s, 0, long, [0.4, ...strips.slice(1, -1).map(([a, b]) => (a + b) / 2), long - 0.4], [...strips.slice(1, -1).map(([a, b]) => (a + b) / 2), f.corner > 0 ? long - 0.5 : 0.5])
}
