/** The long sides of San Jerónimo: the northern aisle of brick and rubble between its piers, the plain southern one, the nave over their roofs, the arms of the transept, all roofs. */
import { small } from '../../../core/small'
import { ring } from '../../alcala/retiro/plan'
import { dragged } from '../../cibeles/masonry'
import { own } from '../../espana/houses/plan'
import { plain } from '../../oriente/opera/plan'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { band, BRICK, coursed, crest, DIM, FINE, FLINT, glass, lace, LEAD, LIME, niches, outline, pier, pierced, pinnacle, pointed, STRIPS, TILES, window_, type Opening } from '../gothic'
import { AISLE, APSE, ARMS, BAYS, CHOIR, CROSSING, DEEP, NAVE, PIERS, shone, WEST } from './plan'

/** Before a wall that looks north or south, u counted from its left end; gives back where a place of the map lies along it. */
function along(s: Shape, north: boolean, z: number, from = WEST, to = CROSSING) {
  if (north) { s.stand(to, 0, z, Math.PI); return (x: number) => to - x }
  s.stand(from, 0, z, 0); return (x: number) => x - from
}
/** Two rows of windows between the piers: pointed ones over a carved field, and round ones under a fan of bricks. */
function northern(s: Shape) {
  const at = along(s, true, AISLE.north), long = CROSSING - WEST, { top } = AISLE
  const high = BAYS.map((x): Opening => ({ c: at(x), foot: 13.6, from: 14.72, r: 0.46, rise: 0.78 })), low = BAYS.map((x): Opening => ({ c: at(x), foot: 7.1, from: 10, r: 0.56, rise: 0.56 }))
  pierced(s, 0, long, DEEP, 12, low, FLINT, 0.45, LIME); pierced(s, 0, long, 12, top, high, FLINT, 0.45, LIME)
  high.forEach((h, i) => { window_(s, h, -0.4, own(41, i), undefined, true, 1); band(s, { ...h, foot: 12.35 }, 0.5, 0.07); s.box(h.c - 0.46, 12.35, 0, h.c + 0.46, 13.55, 0.05, LIME, 'k').box(h.c - 1, 12.2, 0, h.c + 1, 12.36, 0.18, LIME, 'k'); if (!small) for (const [x, y] of [[-0.23, 12.68], [0.23, 12.68], [-0.23, 13.18], [0.23, 13.18]]) ring(s, h.c + x, y, 0.07, 0.17, 0.05, FINE) })
  low.forEach((h, i) => { window_(s, h, -0.4, own(42, i), undefined, false, 3); band(s, h, 0.6, 0.07); s.box(h.c - 1.2, 6.72, 0, h.c + 1.2, 7.1, 0.16, LIME, 'k'); dragged(s, pointed(h.c, h.from, 1.17, 1.17), [[0, 0], [0, 0.025], [0.62, 0.025], [0.62, 0]], BRICK, false) })
  s.box(0, DEEP, 0, long, 6, 0.12, LIME, 'kb')
  lace(s, [0, top], [long, top], 0, 1.1); crest(s, [0, top + 0.12], [long, top + 0.12], 0, 0.95, 0.74)
  for (const x of PIERS) { pier(s, { x0: x - 0.52, x1: x + 0.52, z0: AISLE.north - 0.85, z1: AISLE.north + 0.6 }, DEEP, 17.55, ['w', 'n', 'e']); pinnacle(s, x, AISLE.north - 0.28, 17.8, 24, 0.46); s.stand(0, 0, 0).bar([x, 16.7, AISLE.north - 0.8], [x, 16.62, AISLE.north - 1.5], 0.24, 0.26, FINE, [0, 1, 0], true) }
}
/** Smooth stone, small windows, tiles over the edge. */
function southern(s: Shape) {
  const at = along(s, false, AISLE.south), long = CROSSING - WEST, top = 17.2
  const high = BAYS.map((x) => [at(x) - 0.55, at(x) + 0.55, 13.1, 15]), low = BAYS.map((x): Opening => ({ c: at(x), foot: 7.3, from: 9.8, r: 0.62, rise: 0.62 }))
  pierced(s, 0, long, DEEP, 12, low, LIME, 0.4, DIM); plain(s, 0, long, 12, top, high, LIME); coursed(s, 0, long, 10.6, 13); coursed(s, 0, long, 15.1, top)
  low.forEach((h, i) => { window_(s, h, -0.36, own(43, i), undefined, true, 2); band(s, h, 0.3, 0.05) })
  high.forEach(([a, b, c, d], i) => { const h: Opening = { c: (a + b) / 2, foot: c, from: d - 0.02, r: (b - a) / 2, rise: 0.02 }; glass(s, h, -0.3, own(44, i)); for (const [u0, u1, v0, v1] of [[a, a + 0.07, c, d], [b - 0.07, b, c, d], [a, b, c, c + 0.07], [a, b, d - 0.07, d], [(a + b) / 2 - 0.03, (a + b) / 2 + 0.03, c, d]]) s.box(u0, v0, -0.3, u1, v1, -0.24, STRIPS, 'k'); s.box(a - 0.12, c - 0.14, 0, b + 0.12, c, 0.1, LIME, 'k'); s.flat([[a, d, -0.3], [b, d, -0.3], [b, d, 0], [a, d, 0]], DIM).flat([[a, c, 0], [a, c, -0.3], [a, d, -0.3], [a, d, 0]], DIM).flat([[b, c, -0.3], [b, c, 0], [b, d, 0], [b, d, -0.3]], DIM).flat([[a, c, 0], [b, c, 0], [b, c, -0.3], [a, c, -0.3]], DIM) })
  s.box(0, top - 0.25, 0, long, top + 0.02, 0.28, LIME, 'klr')
}
/** The nave over the aisles: a pointed window in each bay, walls that lean on it with a pinnacle each, blind arches and lace under the eaves. */
function nave(s: Shape, north: boolean) {
  const z = north ? NAVE.north : NAVE.south, wall = north ? FLINT : LIME, e = north ? -1 : 1, { eaves } = NAVE, from = WEST + 1.2, long = CROSSING - from
  shone(s, 18, () => {
    const at = along(s, north, z, from), holes = BAYS.map((x): Opening => ({ c: at(x), foot: 20.1, from: 21.6, r: 0.55, rise: 0.85 }))
    pierced(s, 0, long, 17.5, 23.6, holes, wall, 0.45, LIME); s.flat([[0, 23.6, 0], [long, 23.6, 0], [long, eaves, 0], [0, eaves, 0]], wall)
    holes.forEach((h, i) => { window_(s, h, -0.4, own(north ? 45 : 46, i), undefined, true, 1); band(s, h, 0.36, 0.08) })
    niches(s, 0, long, 24, 25.45); lace(s, [0, 25.75], [long, 25.75], 0.2); crest(s, [0, 26], [long, 26], 0.22, 1, 0.74); s.box(0, 25.4, 0, long, eaves, 0.18, LIME, 'klrb')
    for (const x of PIERS) {
      const a = z + e * 2.3, block = { x0: x - 0.42, x1: x + 0.42, z0: Math.min(a, z), z1: Math.max(a, z) }
      pier(s, block, 17, 20.9, ['w', 'e', north ? 'n' : 's'], north ? LIME : LIME, 0.1); pinnacle(s, x, z + e * 1.75, 21.1, north ? 25.6 : 23.9, 0.42)
      s.stand(0, 0, 0).box(x + 0.7, 19.4, Math.min(z + e * 0.02, z + e * 1.5), x + 2, 21.3, Math.max(z + e * 0.02, z + e * 1.5), LEAD, 'b')
    }
  })
}
/** The arms of the transept: they stand as high as the nave. */
function transept(s: Shape) {
  const { north, south, eaves } = ARMS
  for (const up of [true, false]) {
    const z = up ? north : south, long = CHOIR - CROSSING, wall = up ? FLINT : LIME, at = along(s, up, z, CROSSING, CHOIR), h: Opening = { c: at(994.4), foot: 19.75, from: 21.7, r: 0.75, rise: 1.15 }
    pierced(s, 0, long, DEEP, 24.2, [h], wall, 0.5, LIME); s.flat([[0, 24.2, 0], [long, 24.2, 0], [long, eaves + 0.7, 0], [0, eaves + 0.7, 0]], wall); window_(s, h, -0.45, own(47, up ? 1 : 2), undefined, true, 2); band(s, h, 0.5, 0.1)
    niches(s, 0, long, 23.95, eaves - 0.35); lace(s, [0, eaves - 0.05], [long, eaves - 0.05], 0.2); crest(s, [0, eaves + 0.12], [long, eaves + 0.12], 0.22, 1.05, 0.74)
    if (up) { const low: Opening = { c: at(994.4), foot: 9, from: 11.4, r: 0.55, rise: 0.8 }; band(s, low, 0.45, 0.07); s.flat(outline(low).map(([u, v]): P3 => [u, v, 0.02]).reverse(), DIM) }
    // Over the roofs of the aisles, towards the front.
    s.stand(CROSSING, 0, up ? north : NAVE.south, Math.PI / 2); const side = up ? NAVE.north - north : south - NAVE.south; s.flat([[0, 14, 0], [side, 14, 0], [side, eaves + 0.7, 0], [0, eaves + 0.7, 0]], wall); crest(s, [0, eaves + 0.12], [side, eaves + 0.12], 0.1, 1, 0.74)
    // The great pier at the corner, and what of the aisle's end shows beside it.
    const a = up ? AISLE.north - 0.5 : ARMS.south - 0.5; pier(s, { x0: CROSSING - 0.7, x1: CROSSING + 0.95, z0: a, z1: a + 2.9 }, DEEP, 26.6, up ? ['w', 'n', 'e', 's'] : ['w', 's', 'e', 'n']); pinnacle(s, CROSSING + 0.12, up ? a + 1.05 : a + 1.85, 26.85, 32, 0.6)
  }
  s.stand(0, 0, 0)
}
/** The choir between the towers: five sides with a tall window each. */
function apse(s: Shape) {
  const top = 25.3
  APSE.slice(0, -1).forEach((p, i) => {
    const q = APSE[i + 1], turn = Math.atan2(q[1] - p[1], q[0] - p[0]), long = Math.hypot(q[0] - p[0], q[1] - p[1]), side = i === 0 || i === 4, h: Opening = { c: long / 2, foot: 14.6, from: 18.6, r: i === 2 ? 0.85 : 0.55, rise: i === 2 ? 1.3 : 0.9 }
    s.stand(p[0], 0, p[1], turn); pierced(s, 0, long, DEEP, 21, side ? [] : [h], FLINT, 0.45, LIME); s.flat([[0, 21, 0], [long, 21, 0], [long, top + 0.6, 0], [0, top + 0.6, 0]], FLINT)
    if (!side) { window_(s, h, -0.4, own(48, i), undefined, true, 4); band(s, h, 0.42, 0.08) }
    niches(s, 0, long, 23.6, 25); lace(s, [0, 25.25], [long, 25.25], 0.2); crest(s, [0, top + 0.12], [long, top + 0.12], 0.22, 1, 0.74); s.box(0, DEEP, 0, long, 7.2, 0.14, LIME, 'kb')
  })
  for (const [x, z] of APSE.slice(1, -1)) { const dx = x - 1001, dz = z - 407.6, l = Math.hypot(dx, dz), a = Math.atan2(-dx, dz); s.stand(x + (dx / l) * 0.1, 0, z + (dz / l) * 0.1, a); s.box(-0.42, DEEP, -0.7, 0.42, 22.6, 0.45, LIME, 'kb').flat([[-0.42, 22.6, 0.45], [0.42, 22.6, 0.45], [0.42, 23.6, -0.1], [-0.42, 23.6, -0.1]], FINE); pinnacle(s, x + (dx / l) * 0.18, z + (dz / l) * 0.18, 22.7, 28, 0.32, FINE, a) }
}
/** Brown tiles: over the aisles, the nave, the transept, the choir. */
function roofs(s: Shape) {
  s.stand(0, 0, 0)
  const quad = (a: P3, b: P3, c: P3, d: P3, what = TILES) => s.flat([a, b, c, d], what), { north, south, eaves, ridge } = NAVE, mid = (north + south) / 2, x0 = WEST + 0.3, x1 = CROSSING, high = AISLE.high + 0.25
  quad([x1, 16.85, AISLE.north - 0.05], [x0, 16.85, AISLE.north - 0.05], [x0, high, north], [x1, high, north]); quad([x0, 17.15, AISLE.south + 0.45], [x1, 17.15, AISLE.south + 0.45], [x1, high, south], [x0, high, south]); quad([x0, 17.05, AISLE.south], [x1, 17.05, AISLE.south], [x1, 17.15, AISLE.south + 0.45], [x0, 17.15, AISLE.south + 0.45], DIM)
  quad([CHOIR, eaves, north], [x0, eaves, north], [x0, ridge, mid], [CHOIR, ridge, mid]); quad([x0, eaves, south], [CHOIR, eaves, south], [CHOIR, ridge, mid], [x0, ridge, mid])
  const { roof, ridge: over } = ARMS, c = (CROSSING + CHOIR) / 2, a = ARMS.north, b = ARMS.south, k = 3.4
  quad([CROSSING, roof, a], [CROSSING, roof, b], [c, over, b - k], [c, over, a + k]); quad([CHOIR, roof, b], [CHOIR, roof, a], [c, over, a + k], [c, over, b - k]); s.flat([[CHOIR, roof, a], [CROSSING, roof, a], [c, over, a + k]], TILES).flat([[CROSSING, roof, b], [CHOIR, roof, b], [c, over, b - k]], TILES)
  APSE.slice(0, -1).forEach((p, i) => { const q = APSE[i + 1]; s.flat([[p[0], 25.4, p[1]], [q[0], 25.4, q[1]], [CHOIR, 29.6, mid]], TILES) })
  // The wall of the front looks out behind over the roof.
  const back: Spot[] = [[north, 25], [mid, 30.75], [south, 25]]; s.flat(back.map(([z, v]): P3 => [x0, v, z]).reverse(), LIME)
}
export function sides(s: Shape) { northern(s); southern(s); nave(s, true); nave(s, false); transept(s); apse(s); roofs(s); s.stand(0, 0, 0) }
