/** The three fronts of the Navy headquarters: on the Paseo del Prado, on the Calle de Montalbán and on the Calle de Ruiz de Alarcón. A pavilion on every corner with a coat of arms hung under its balcony, bays between them, and in the middle of the longest the block that carries the tower. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import { balusters } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { arcade, attic, gallery, great, lights, lone, main, merlons, pier, pillar, slot, storeys, strip } from './bays'
import { NE, NW, SE, SW } from './places'
import { ATTIC, block, both, CARVED, carve, corbel, CORNER, cornice, CORNICE, DARK, EAVES, LEDGE, MIDDLE, OUT, PAVILION, PLASTER, PLUM, post, ROW, shelf, SMOOTH, STEP, STONE, STRING, string, TOP, upper, wall, obelisk } from './plan'

/** Its three streets, each from its left corner to its right one as one sees it from outside; how its mouldings meet those of the next at either end. */
export const PASEO: [Spot, Spot] = [NW, SW], MONTALBAN: [Spot, Spot] = [NE, NW], ALARCON: [Spot, Spot] = [SE, NE]
const WEST = 0.942, EAST = 0.916
/** Stands on one of them, so far before its wall; gives back how long it is. */
export function street(s: Shape, [a, b]: [Spot, Spot], out = 0) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: Spot = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return wall(s, [a[0] + n[0] * out, a[1] + n[1] * out], [b[0] + n[0] * out, b[1] + n[1] * out]) }

/** A balcony on brackets of leaves: its floor lies on the string, posts of stone under a rail. */
export function balcony(s: Shape, c: number, half: number, many: number, out = 0.95) {
  const v = STRING[1], edge: Spot[] = [[c - half, 0], [c - half, out], [c + half, out], [c + half, 0]]
  shelf(s, edge, [[-0.28, v - 0.5], [-0.16, v - 0.38], [-0.14, v - 0.26], [0, v - 0.18], [0.02, v - 0.02], [-0.04, v]], SMOOTH)
  for (let i = 0; i < many; i++) corbel(s, c - half + 0.32 + (i * (2 * half - 0.64)) / (many - 1), v - 0.42, 0.24, 1.2, out - 0.18)
  const high = 0.95, wide = (2 * half) / (many - 1); for (let i = 0; i + 1 < many; i++) balusters(s, c - half + i * wide + 0.16, c - half + (i + 1) * wide - 0.16, v, out - 0.2, high, SMOOTH, small ? 0.6 : 0.26, small ? 4 : 5)
  for (let i = 0; i < many; i++) { const u = c - half + i * wide; block(s, u - 0.18, u + 0.18, v, v + high + 0.04, out - 0.02, SMOOTH, 'b', out - 0.38) } both((e) => block(s, c + e * half, c + e * (half - 0.16), v, v + high, out - 0.3, SMOOTH, 'kb'))
}
/** The low storey on top of a pavilion: small square windows, a flat band, obelisks on its corners. */
function crowned(s: Shape, u0: number, u1: number, places: number[], top: number, l = 0, r = 0) {
  const w = 0.2, v = EAVES[1], a = u0 - w * l, b = u1 + w * r, foot = v + 1.05, head = foot + 0.95; let from = a
  for (const c of places) { quad(s, from, c - 0.55, v, top - 0.55, w, STONE); quad(s, c - 0.55, c + 0.55, v, foot, w, STONE); quad(s, c - 0.55, c + 0.55, head, top - 0.55, w, STONE); quad(s, c - 0.55, c + 0.55, foot, head, w - 0.3, DARK); for (const e of [-1, 1]) s.flat(e < 0 ? [[c - 0.55, foot, w], [c - 0.55, foot, w - 0.3], [c - 0.55, head, w - 0.3], [c - 0.55, head, w]] : [[c + 0.55, foot, w - 0.3], [c + 0.55, foot, w], [c + 0.55, head, w], [c + 0.55, head, w - 0.3]], SMOOTH); block(s, c - 0.03, c + 0.03, foot, head, w - 0.24, PLUM, 'ktb', w - 0.3); block(s, c - 0.7, c + 0.7, head, head + 0.16, w + 0.1, SMOOTH, 'k', w); block(s, c - 0.66, c + 0.66, foot - 0.12, foot, w + 0.1, SMOOTH, 'k', w); from = c + 0.55 }
  quad(s, from, b, v, top - 0.55, w, STONE); block(s, a, b, top - 0.55, top - 0.36, w + 0.14, SMOOTH, 'k', w); block(s, a, b, top - 0.36, top, w + 0.03, SMOOTH, 'kb', w - 0.4); if (!small) for (let u = a + 0.3; u < b - 0.3; u += 0.7) block(s, u, u + 0.3, top - 0.28, top - 0.1, w + 0.07, CARVED, 'k', w)
  const n = places.length; for (let i = 0; i <= n; i++) { const u = i === 0 ? a + 0.45 : i === n ? b - 0.45 : (places[i - 1] + places[i]) / 2, edge = i === 0 || i === n; if (edge) obelisk(s, u, top - 0.3, w - 0.4, 2.1, 0.5); else { block(s, u - 0.24, u + 0.24, v, top - 1.1, w + 0.16, SMOOTH, 'kb', w); obelisk(s, u, top - 1.1, w + 0.02, 0.95, 0.2) } }
}
/** A corner pavilion between u0 and u1 about c, one window wide or three. */
function pavilion(s: Shape, u0: number, u1: number, c: number, many: 1 | 3, seed: number, l = 0, r = 0) {
  const a = u0 - STEP * l, b = u1 + STEP * r, k = many > 1 ? 1.34 : 1.12, open = 1.72 * k + 0.1, crown = many > 1 ? 14.3 : ROW, side = open + (many > 1 ? 1.5 : 0.62), pitch = 3.85
  // The great arch, a small light on either side over it, the arms between them.
  great(s, c - open, c + open, c, own(seed, 1), { k, top: crown, hooded: open }); quad(s, a, c - open, LEDGE[1] - 0.03, ROW, 0, STONE); quad(s, c + open, b, LEDGE[1] - 0.03, ROW, 0, STONE); quad(s, c - open, c + open, crown, STRING[0], 0, STONE); if (!small) both((e) => { pier(s, c + e * (open + 0.18), 0.62); corbel(s, c + e * (open + 0.12), 11.3, 0.16, 0.5, 0.2) })
  lone(s, a, c - open, c - side, own(seed, 2)); lone(s, c + open, b, c + side, own(seed, 3)); carve(s, 'armada', c, many > 1 ? 13.95 : 13.3, 0.02, many > 1 ? 1.08 : 1)
  string(s, a, b, l, r); balcony(s, c, many > 1 ? 2.1 : 1.85, 3); both((e) => post(s, c + e * (many > 1 ? 1.75 : 1.5), STRING[1], 0.62))
  // The main floor and the round lights over it.
  const cuts = many > 1 ? [a, c - pitch / 2, c + pitch / 2, b] : [a, b]
  for (let i = 0; i < many; i++) { const m = c + (i - (many - 1) / 2) * pitch, mid = i === (many - 1) / 2; main(s, cuts[i], cuts[i + 1], m, own(seed, 4 + i), { sill: !mid, half: mid ? 1.12 : 0.95, pillars: many > 1 ? 1.42 : 1.6 }); attic(s, cuts[i], cuts[i + 1], m, own(seed, 8 + i), mid ? 0.95 : 0.82); if (i) corbel(s, cuts[i], CORNICE[0] + 0.05, 0.4, 1.6, 0.62) }
  // A flat strip on either end, giant, and a pair of pillars over it.
  for (const [e, end] of [[1, a], [-1, b]] as const) { const inner = (e > 0 ? l : r) === 0; block(s, end, end + e * 0.95, STRING[1], CORNICE[0], 0.12, STONE, inner ? 'kt' : 'kt', inner ? -STEP - 0.02 : 0); block(s, end, end + e * 0.95, LEDGE[1], STRING[0], 0.08, STONE, 'kt', inner ? -STEP - 0.02 : 0); corbel(s, end + e * 0.5, CORNICE[0] + 0.05, 0.42, 1.5, 0.62, 0.1); if (!small) corbel(s, end + e * 0.5, 14.4, 0.2, 0.8, 0.2, 0.06) }
  cornice(s, a, b, l, r); const lamps = many > 1 ? [c - pitch, c, c + pitch] : [c]; gallery(s, a - OUT * l, b + OUT * r, lamps, seed + 11, { half: 0.52, r: 0.46 }); upper(s, a, b, l, r)
  for (const e of [-1, 1]) for (const d of [0.42, 1.3]) strip(s, e < 0 ? a + d - OUT * l : b - d + OUT * r, 0.3); for (let i = 1; i < many; i++) strip(s, cuts[i], 0.42); if (many < 2) both((e) => strip(s, c + e * 1.35, 0.3))
  // The side of what stands before the bays.
  if (!l) s.flat([[a, LEDGE[1], -STEP - 0.02], [a, LEDGE[1], 0], [a, EAVES[1], 0], [a, EAVES[1], -STEP - 0.02]], STONE); if (!r) s.flat([[b, LEDGE[1], 0], [b, LEDGE[1], -STEP - 0.02], [b, EAVES[1], -STEP - 0.02], [b, EAVES[1], 0]], STONE)
  crowned(s, a, b, many > 1 ? [c - pitch, c, c + pitch] : [c - 1.9, c, c + 1.9], TOP, l, r)
}

/** The middle of the front on the Calle de Montalbán: three tall windows between slender columns on one long balcony, small lights beside them; what is over the portal carries the tower. */
export const COLUMNS = [-4.8, -1.6, 1.6, 4.8]
function middle(s: Shape, c: number) {
  const a = c - MIDDLE, b = c + MIDDLE, wide = 5.05
  for (const m of [-3.2, 0, 3.2]) lights(s, c + m - 1.6, c + m + 1.6, [c + m - 0.58, c + m + 0.58], 31 + m, 0.36); both((e) => { const [p, q] = e < 0 ? [a, c - 4.8] : [c + 4.8, b]; lone(s, p, q, c + e * 6.45, own(37, e + 2), 0.42) })
  string(s, a, b); balcony(s, c, wide, 4, 1.1)
  for (const [i, m] of [-3.2, 0, 3.2].entries()) { main(s, c + m - 1.6, c + m + 1.6, c + m, own(41, i), { sill: false, half: 1.2, pillars: 0 }); attic(s, c + m - 1.6, c + m + 1.6, c + m, own(43, i), 0.92) }
  for (const u of COLUMNS) { pillar(s, c + u, 20.6, 23.4, 0.2); s.lathe([[0.2, 23.8], [0.24, 23.95], [0.18, 24.05], [0.17, 25.9], [0.26, 26.05], [0.3, 26.5]], small ? 6 : 8, SMOOTH, c + u, 0.04, 1, [0.5, 1]); corbel(s, c + u, CORNICE[0] + 0.05, 0.4, 1, 0.6); post(s, c + u * 0.97, STRING[1], 0.72, 1.75) }
  // The narrow windows of three storeys beside them, a flat giant pillar on either end.
  both((e) => { const [p, q] = e < 0 ? [a, c - 4.8] : [c + 4.8, b], m = c + e * 6.45; slot(s, p, q, STRING[1] - 0.02, ATTIC, m, 0.56, 17.7, 21.5, own(47, e + 2)); block(s, m - 0.85, m + 0.85, 17.5, 17.7, 0.24); block(s, m - 0.7, m + 0.7, 21.75, 21.95, 0.14, CARVED); block(s, m - 0.55, m + 0.55, 22.3, 23.1, 0.07, CARVED); slot(s, p, q, ATTIC - 0.01, CORNICE[0], m, 0.5, 24.3, 25.9, own(48, e + 2)); block(s, m - 0.75, m + 0.75, 24.12, 24.3, 0.2)
    const u = c + e * (MIDDLE - 0.42); block(s, u - 0.42, u + 0.42, LEDGE[1], CORNICE[0], 0.2, STONE, 'kt', -STEP - 0.02); corbel(s, u, CORNICE[0] + 0.05, 0.44, 1.5, 0.62, 0.16); corbel(s, c + e * 5.6, CORNICE[0] + 0.05, 0.3, 0.9, 0.5) })
  cornice(s, a, b); const five = [-2, -1, 0, 1, 2].map((i) => c + i * 1.57); gallery(s, a, c - 5, [c - 6.45], 53); gallery(s, c - 5, c + 5, five, 54, { half: 0.44, rounds: [-4, -2, 0, 2, 4].map((i) => c + i * 0.785), r: 0.4 }); gallery(s, c + 5, b, [c + 6.45], 55); upper(s, a, b)
  for (const u of [5, 7.4, 7.95]) both((e) => strip(s, c + e * u, u > 6 ? 0.22 : 0.34)); if (!small) for (const u of [0.785, 2.36]) both((e) => strip(s, c + e * u, 0.14))
  s.flat([[a, LEDGE[1], -STEP - 0.02], [a, LEDGE[1], 0], [a, EAVES[1], 0], [a, EAVES[1], -STEP - 0.02]], STONE).flat([[b, LEDGE[1], 0], [b, LEDGE[1], -STEP - 0.02], [b, EAVES[1], -STEP - 0.02], [b, EAVES[1], 0]], STONE); crowned(s, a, b, [c - 2.95, c, c + 2.95], 37.2)
}

/** The arches of the Paseo: a wider one over the gate, between two piers with a panel, a diamond of stone and the head of a beast. */
function overGate(s: Shape, c: number) {
  great(s, c - 2.75, c + 2.75, c, own(61, 1), { k: 1.12, hooded: 2.32 })
  both((e) => {
    const m = c + e * 3.55, [p, q] = [c + e * 2.75, c + e * 4.35].sort((x, y) => x - y); quad(s, p, q, LEDGE[1] - 0.03, ROW, 0, STONE); pier(s, c + e * 2.42, 0.86); pier(s, c + e * 4.5, 0.86)
    block(s, m - 0.62, m + 0.62, LEDGE[1], 7.4, 0.26); block(s, m - 0.56, m + 0.56, 7.4, 10.1, 0.18, STONE); block(s, m - 0.42, m + 0.42, 7.75, 9.75, 0.24); block(s, m - 0.68, m + 0.68, 10.1, 10.3, 0.3); block(s, m - 0.56, m + 0.56, 10.3, 10.55, 0.22)
    const eight: Spot[] = [[-0.58, -0.3], [-0.3, -0.62], [0.3, -0.62], [0.58, -0.3], [0.58, 0.3], [0.3, 0.62], [-0.3, 0.62], [-0.58, 0.3]]; slab(s, eight.map(([x, y]): Spot => [m + x, 11.25 + y]), 0, 0.2, SMOOTH, false, 'k')
    for (let i = 0; i < 8; i++) { const [x0, y0] = eight[i], [x1, y1] = eight[(i + 1) % 8]; s.flat([[m + x0 * 0.68, 11.25 + y0 * 0.68, 0.205], [m + x1 * 0.68, 11.25 + y1 * 0.68, 0.205], [m, 11.25, 0.34]], CARVED) }
    carve(s, 'fiera', m, 12.35, 0.02, 1)
  })
  for (const [i, u] of [-10.72, -6.5, 6.5, 10.72].entries()) great(s, c + (Math.abs(u) > 8 ? (u < 0 ? -12.97 : 8.6) : u < 0 ? -8.6 : 4.35), c + (Math.abs(u) > 8 ? (u < 0 ? -8.6 : 12.97) : u < 0 ? -4.35 : 8.6), c + u, own(62, i)); both((e) => pier(s, c + e * 8.6))
}

export function fronts(s: Shape) {
  // The Paseo.
  let long = street(s, PASEO), c = long / 2; overGate(s, c); storeys(s, CORNER, long - CORNER, 6, 100); string(s, CORNER, long - CORNER); cornice(s, CORNER, long - CORNER); upper(s, CORNER, long - CORNER)
  street(s, PASEO, STEP); pavilion(s, 0, CORNER, CORNER / 2, 1, 200, WEST, 0); pavilion(s, long - CORNER, long, long - CORNER / 2, 1, 210)
  // The Calle de Montalbán.
  long = street(s, MONTALBAN); c = long / 2; for (const [a, b, k] of [[PAVILION, c - MIDDLE, 300], [c + MIDDLE, long - PAVILION, 340]]) { arcade(s, a, b, 5, k); storeys(s, a, b, 5, k); string(s, a, b); cornice(s, a, b); upper(s, a, b) }
  street(s, MONTALBAN, STEP); pavilion(s, 0, PAVILION, PAVILION / 2, 3, 220, EAST, 0); pavilion(s, long - PAVILION, long, long - PAVILION / 2, 3, 230, 0, WEST); middle(s, c)
  // The Calle de Ruiz de Alarcón.
  long = street(s, ALARCON); arcade(s, CORNER, long - CORNER, 4, 400); storeys(s, CORNER, long - CORNER, 4, 400); string(s, CORNER, long - CORNER); cornice(s, CORNER, long - CORNER); upper(s, CORNER, long - CORNER)
  street(s, ALARCON, STEP); pavilion(s, 0, CORNER, CORNER / 2, 1, 240); pavilion(s, long - CORNER, long, long - CORNER / 2, 1, 250, 0, EAST)
  // The back, against which the next house leans.
  long = wall(s, SW, SE); quad(s, -STEP, long + STEP, -1.5, EAVES[1], 0, PLASTER)
}
export { merlons }
