/** What stands behind the front of San José: the nave under its tiles, the terraces on the houses beside it with a little belfry of three bells, the arms of the crossing, and on the Calle del Marqués de Valdeiglesias a wall with an iron gate before a yard with yellow houses about it. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { barred, bell } from '../encarnacion/plan'
import { own } from '../espana/houses/plan'
import { lid } from '../espana/mould'
import { framed, glazed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { chimney, ridged, tiled } from '../villa/brickwork'
import { HOUSES } from './places'
import { block, BRICK, CORNICE, DARK, DECK, DOWN, EAVES, GRANITE, IRON, ledge, LEAD, MUD, on, PALE, PLASTER, RED, RENDER, SLATE, SLATS, wall, WOOD, YELLOW } from './plan'

/** The ridge of the nave, the roofs of the arms, the eaves of the houses about the yard; the wall before the yard: its foot, its top, its two grilles and its gate, counted from its left end. */
export const RIDGE = 25.7, ARMS = 24.3, YARD = { foot: 0.6, top: 5.35, holes: [[0.75, 2.45, 2.5, 4.5], [4.1, 6, 1.2, 4.55], [7.4, 8.75, 2.6, 4.45]] }

/** Plain walls of one part to the yards behind, all but those left out, with a few small windows. */
function plainly(s: Shape, ring: readonly (readonly number[])[], from: number, to: number, skip: number[], what: Paint, windows = true) {
  ring.forEach((a, i) => { if (skip.includes(i)) return; const b = ring[(i + 1) % ring.length], long = wall(s, a as Spot, b as Spot), many = windows ? Math.floor(long / 4.4) : 0; quad(s, 0, long, from, to, 0, what); if (small) return
    for (let k = 0; k < many; k++) { const c = ((k + 0.5) * long) / many, h = [c - 0.45, c + 0.45, to - 2.5, to - 1.1]; if (h[2] < from + 0.4) continue; glazed(s, h, 0.012, own(83 + i, k), 2, [0.5], 0.05, WOOD); framed(s, h, 0, 0.1, 0.05, PALE) } })
}
/** The terraces over the houses on the street, what was built on them later. */
function terraces(s: Shape) {
  on(s, 0, 0); const top = EAVES[1] - 0.05
  for (const ring of [HOUSES.left.ring, HOUSES.right.ring, HOUSES.block.ring]) lid(s, [...ring] as Spot[], top, DECK)
  // On the left a room under a sloping roof of tiles.
  plain(s, -11.6, -6.6, top, 23, [[-10.6, -9.2, 20.2, 21.9], [-8.4, -7.4, top, 21.4]], PLASTER, -14.6); for (const [k, h] of [[0, [-10.6, -9.2, 20.2, 21.9]], [1, [-8.4, -7.4, top, 21.4]]] as const) glazed(s, [...h], -14.7, own(89, k), 2, [0.6], 0.05, WOOD)
  tiled(s, [-12, 22.85, -14.2], [-6.3, 22.85, -14.2], [-6.3, 25.4, -27.6], [-12, 25.4, -27.6]); const side = wall(s, [-11.6, -27.6], [-11.6, -14.6]); s.flat([[0, 12, 0], [side, 12, 0], [side, 22.95, 0], [0, 25.4, 0]], PLASTER); on(s, 0, 0); s.flat([[-6.6, 18, -27.6], [-11.6, 18, -27.6], [-11.6, 25.3, -27.6], [-6.6, 25.3, -27.6]], PLASTER); s.flat([[-11.3, 21.7, -11.9], [-7, 21.7, -11.9], [-7, 22.5, -14.6], [-11.3, 22.5, -14.6]], LEAD, true); for (const u of [-11.2, -9.2, -7.1]) s.box(u - 0.04, top, -12, u + 0.04, 21.72, -11.92, WOOD, 'tb'); chimney(s, -10.6, -24, 24.6, 1.9)
  // On the right a house with a gable of plaster, three bells before it under a beam, a chimney with a red hood.
  const [a, b, w, eaves, ridge] = [6.7, 11.7, -9.4, 21.9, 23.6], m = (a + b) / 2; s.flat([[a, top, w], [b, top, w], [b, eaves, w], [m, ridge - 0.05, w], [a, eaves, w]], PLASTER); ledge(s, a, b, [21.2, 21.4], PLASTER, { w, out: 0.1 }); ridged(s, [a, -22, b, w], eaves, ridge, 'w', 0.35, [0, 0.3]); for (const [p, q] of [[[b, w], [b, -22]], [[a, -22], [a, w]]] as [Spot, Spot][]) { const long = wall(s, p, q); quad(s, 0, long, 14, eaves + 0.05, 0, PLASTER) } on(s, 0, 0); s.flat([[b, 14, -22], [a, 14, -22], [a, eaves, -22], [m, ridge - 0.05, -22], [b, eaves, -22]], PLASTER)
  for (const u of [a + 0.2, b - 0.25]) s.box(u - 0.14, top, w + 1.3, u + 0.14, 21.6, w + 1.6, PLASTER, 'b'); s.box(a, 21.45, w + 1.32, b, 21.7, w + 1.58, WOOD).box(a - 0.1, 21.7, w + 1, b + 0.05, 21.82, w + 1.9, LEAD); for (const [u, k] of [[7.5, 0.8], [8.6, 0.6], [9.7, 0.62], [10.8, 0.86]]) { bell(s, u, 21.4 - k * 1.05, w + 1.45, k); s.box(u - 0.05, 21.2, w + 1.4, u + 0.05, 21.46, w + 1.5, IRON, 'tb') }
  s.box(6.2, top, -7.4, 6.9, 22.6, -6.7, PLASTER, 'b').box(6.1, 23.3, -7.5, 7, 23.42, -6.6, RED); for (const [u, q] of [[6.25, -7.35], [6.85, -7.35], [6.25, -6.75], [6.85, -6.75]]) s.box(u - 0.04, 22.6, q - 0.04, u + 0.04, 23.3, q + 0.04, IRON, 'tb')
  // Low walls about the terrace of the house that stands forward.
  s.box(16.4, top, -13.6, 16.8, 20, 1.5, PLASTER, 'b').box(16.35, 20, -13.65, 16.85, 20.08, 1.5, BRICK).box(11.9, top, -13.9, 16.6, 20, -13.6, PLASTER, 'b').box(11.9, 20, -13.95, 16.6, 20.08, -13.55, BRICK).box(13.2, top, -9.6, 14, 21.2, -8.9, PLASTER, 'b')
}
/** The wall on the back street, its gate and its grilles of small hearts, and the yard behind it. */
function yard(s: Shape) {
  const long = wall(s, [-26.7, -55.5], [-28.4, -43.6]), { foot, top, holes } = YARD, deep = 0.45; plain(s, 0, long, foot, top, holes, MUD); for (const h of holes) reveal(s, h, 0, deep, MUD)
  tiled(s, [-0.05, top - 0.02, 0.28], [long + 0.05, top - 0.02, 0.28], [long + 0.05, top + 0.36, -0.55], [-0.05, top + 0.36, -0.55]); quad(s, 0, long, top - 0.14, top - 0.02, 0.06, WOOD)
  on(s, 0, 0); const back = wall(s, [-27.9, -43.6], [-26.2, -55.5]); plain(s, 0, back, foot, top + 0.3, holes.map(([a, b, c, d]) => [back - b, back - a, c, d]), YELLOW); wall(s, [-26.7, -55.5], [-28.4, -43.6])
  const mark = (u: number, v: number, k: number) => s.tube([[u, v - k, -0.2], [u - k * 0.9, v + k * 0.2, -0.2], [u - k * 0.45, v + k * 0.75, -0.2], [u, v + k * 0.3, -0.2], [u + k * 0.45, v + k * 0.75, -0.2], [u + k * 0.9, v + k * 0.2, -0.2], [u, v - k, -0.2]], 0.011, IRON, 3)
  holes.forEach(([a, b, c, d], i) => { barred(s, [a, b, c, d], -0.2, i === 1 ? 0.15 : 0.24); if (small) return; if (i === 1) { s.box(a, 3.75, -0.24, b, 3.82, -0.16, IRON, 'lr'); for (const r of [0.28, 0.17]) s.tube(Array.from({ length: 13 }, (_, k): P3 => { const q = (k / 12) * Math.PI * 2; return [(a + b) / 2 + Math.cos(q) * r * 1.5, 4.18 + Math.sin(q) * r, -0.18] }), 0.014, IRON, 3) } else for (let u = a + 0.12; u < b; u += 0.24) for (let v = c + 0.18; v < d; v += 0.34) mark(u, v, 0.08) })
  // The houses about it: yellow, blinds before their windows, dark eaves; the door to the parish.
  const { ring, eaves } = HOUSES.back, faces: [number, number, number][] = [[4, 1, 0], [5, 0, 2]]
  for (const [i, far, seed] of faces) { const [a, b] = [ring[i], ring[(i + 1) % ring.length]], l = wall(s, a as Spot, b as Spot), many = far ? 2 : 3, hs = Array.from({ length: many }, (_, k) => { const c = ((k + 0.5) * l) / many; return [c - 0.6, c + 0.6, 7.6, 9.1] }), door = far ? [] : [[l / 2 - 0.9, l / 2 + 0.9, 1.4, 4.2]]
    plain(s, 0, l, 0.6, eaves, [...hs, ...door], YELLOW); hs.forEach((h, k) => { reveal(s, h, 0, 0.2, YELLOW); quad(s, h[0], h[1], h[2], h[3], -0.18, k % 2 ? DARK : SLATS); if (!small) for (let v = h[2] + 0.1; v < h[3]; v += 0.13) quad(s, h[0], h[1], v, v + 0.03, -0.17, WOOD) }); if (seed === 2) { const h = door[0]; reveal(s, h, 0, 0.4, GRANITE); block(s, h[0], h[1], h[2], h[3], -0.32, WOOD, 'k', -0.4); framed(s, h, 0, 0.24, 0.14, PALE) } }
  // Their gable on the street under a deep eave of wood.
  const end = wall(s, [-26.5, -62.4], [-26.7, -55.5]); plain(s, 0, end, 0.6, eaves + 0.3, [[2.6, 3.7, 5.9, 8.2]], YELLOW); reveal(s, [2.6, 3.7, 5.9, 8.2], 0, 0.25, YELLOW); glazed(s, [2.6, 3.7, 5.9, 8.2], -0.22, own(97, 1), 2, [0.6], 0.05, WOOD); barred(s, [2.5, 3.8, 5.9, 6.9], 0.14, 0.13); quad(s, 0, end, 0.6, 2.7, 0.02, MUD)
  on(s, 0, 0); ridged(s, [-26.6, -62.35, 15.5, -55.5], eaves, 12.4, 'u', 0.85, [0.8, 0]); ridged(s, [-18.5, -55.5, 15.7, -43.9], eaves, 13, 'u', 0.6, [0.5, 0]); s.flat([[-18.5, eaves - 0.1, -55.6], [-18.5, eaves - 0.1, -43.9], [-18.5, 12.9, -49.7]], YELLOW, true); s.flat([[-26.6, eaves, -62.35], [-26.6, eaves, -55.5], [-26.6, 12.3, -58.9]], YELLOW, true)
}
export function roofs(s: Shape) {
  terraces(s); yard(s)
  // The nave: its walls over the houses, tiles on it, small dormers for the light.
  for (const [a, b] of [[[6.4, -1.4], [6.4, -29]], [[-6.4, -29], [-6.4, -1.4]]] as [Spot, Spot][]) { const long = wall(s, a, b); quad(s, 0, long, 15, HOUSES.nave.eaves, 0, PLASTER); ledge(s, 0, long, [HOUSES.nave.eaves - 0.45, HOUSES.nave.eaves], PLASTER, { out: 0.25 }); if (!small) for (const q of [0.24, 0.5, 0.76]) { const c = long * q, h = [c - 0.5, c + 0.5, 20.3, 21.5]; quad(s, h[0], h[1], h[2], h[3], 0.012, DARK); framed(s, h, 0, 0.12, 0.06, PLASTER) } }
  on(s, 0, 0); ridged(s, [-6.4, -28.9, 6.4, -1.5], HOUSES.nave.eaves + 0.05, RIDGE, 'w', 0.45, [0, 0]); if (!small) for (const e of [-1, 1]) for (const w of [-9, -18]) { s.box(e * 3.6 - 0.5, 24, w - 0.45, e * 3.6 + 0.5, 24.9, w + 0.45, PLASTER, 'bt'); quad(s, e * 3.6 - 0.32, e * 3.6 + 0.32, 24.15, 24.75, w + 0.46, DARK); ridged(s, [e * 3.6 - 0.5, w - 0.5, e * 3.6 + 0.5, w + 0.5], 24.88, 25.15, 'w', 0.12, [0.05, 0.12]) }
  // The arms of the crossing under the dome, and what leans on them.
  const { arms, east, side, west, link, porch } = HOUSES; plainly(s, arms.ring, 10, arms.eaves, [], RENDER, false); on(s, 0, 0); for (const [a, b] of [[-12, -4.6], [4.6, 12]]) { ledge(s, a, b, [arms.eaves - 0.5, arms.eaves + 0.02], RENDER, { w: -29, out: 0.3 }); ridged(s, [a, -43.9, b, -29], arms.eaves + 0.05, ARMS, 'u', 0.4, a < 0 ? [0.35, 0] : [0, 0.35]) } for (const [a, b] of [[[-12, -43.9], [-12, -29]], [[12, -29], [12, -43.9]]] as [Spot, Spot][]) { const long = wall(s, a, b); s.flat([[0, arms.eaves, 0], [long, arms.eaves, 0], [long / 2, ARMS - 0.05, 0]], RENDER); ledge(s, 0, long, [arms.eaves - 0.5, arms.eaves + 0.02], RENDER, { out: 0.3 }) }
  plainly(s, east.ring, DOWN, east.eaves, [0, 2, 3], PLASTER); plainly(s, side.ring, DOWN, side.eaves, [0, 3], PLASTER); plainly(s, west.ring, 8, west.eaves, [0, 1], PLASTER, false); plainly(s, link.ring, 4, link.eaves, [1, 3], YELLOW, false); on(s, 0, 0)
  tiled(s, [16.9, east.eaves, -13.9], [16.9, east.eaves, -29], [11.7, 17.6, -29], [11.7, 17.6, -13.9]); lid(s, [[6.4, -13.9], [11.75, -13.9], [11.75, -29], [6.4, -29]], 17.6, DECK); lid(s, [...side.ring] as Spot[], side.eaves, DECK); lid(s, [...west.ring] as Spot[], west.eaves, DECK); tiled(s, [-14.9, link.eaves, -32.3], [-11.9, link.eaves, -32.3], [-11.9, link.eaves + 1.6, -43.9], [-14.9, link.eaves + 1.6, -43.9])
  // The low rooms before the chapel, on the street, under slate.
  const [p, q] = [porch.ring[3], porch.ring[0]] as [Spot, Spot], l = wall(s, p, q); plain(s, 0, l, 0.4, porch.eaves, [[7.6, 8.9, 4.6, 5.6]], MUD); reveal(s, [7.6, 8.9, 4.6, 5.6], 0, 0.3, MUD); quad(s, 7.6, 8.9, 4.6, 5.6, -0.28, DARK); barred(s, [7.6, 8.9, 4.6, 5.6], -0.1, 0.16); ledge(s, 0, l, [porch.eaves - 0.12, porch.eaves + 0.06], WOOD, { out: 0.3 }); s.flat([[0, porch.eaves + 0.05, 0.32], [l, porch.eaves + 0.05, 0.32], [l, 10.4, -4.1], [0, 10.4, -4.1]], SLATE)
  for (const [i, [near, far]] of [[0, [porch.eaves, 10.4]], [2, [10.4, porch.eaves]]] as const) { const long = wall(s, porch.ring[i] as Spot, porch.ring[i + 1] as Spot); s.flat([[0, 0.4, 0], [long, 0.4, 0], [long, far, 0], [0, near, 0]], YELLOW) }
  // The back of the front, down to the roofs of its neighbours.
  const { left } = HOUSES, k = wall(s, left.ring[3] as Spot, left.ring[0] as Spot); quad(s, 0, k, 10, CORNICE[0] - 1.3, 0, PLASTER); const { block: fore } = HOUSES, z = wall(s, fore.ring[1] as Spot, fore.ring[2] as Spot); quad(s, 0, z, DOWN, EAVES[1], 0, PLASTER)
}
