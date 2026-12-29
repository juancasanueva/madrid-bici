/** The tower of the Lujanes from the fifteenth century with its house, and beside them the two houses of the same family, one with a door like a horseshoe: brick, plaster and field stones, dark eaves, roofs of round tiles. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { before, own, quoins, street } from '../espana/houses/plan'
import { grown, slab } from '../espana/mould'
import { framed } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { bands, BEAMS, chimney, eaves, GREY, holed, horseshoe, light, OLD, PALE, panel, pierced, PIPE, PLANKS, PLASTER, RUBBLE, roofed, steps, studded, type Dress } from './brickwork'
import { HOUSE, LEFT, LUJAN, RIGHT, TORRE, TOWER, at, type Axes } from './places'
import { arm, carve, on, SHADED, SMOOTH } from './plan'

/** How high over the sea the foot of the tower lies, that of its house, that of the other two. */
export const HIGH = 5.75, MIDDLE = 5.2, LOW = 4.75
/** The eaves of the tower and of the storey that stands on it, metres over its foot, and its top over the sea. */
export const LEDGE = 15.4, SECOND = 17.75, APEX = HIGH + 20.1
/** The door like a horseshoe: its middle along the wall, half as wide at its foot and in its middle, how high that lies. */
export const HORSE = { c: 4.05, jamb: 1.08, r: 1.38, mid: 2.3, base: LOW } as const
/** Lanterns: along a wall, its height; and the long stones over the granite door. */
export const LIGHTS: [house: 0 | 1, u: number, v: number][] = [[0, 5.55, 4.2], [0, 11.2, 4.2], [1, 0.4, 4.1], [1, 18.1, 4.4]], SPLIT = small ? 6 : 8
const walls = (house: Axes, line: Spot[]) => street(line.map(([u, w]) => at(house, u, w)), true)

function tower(s: Shape) {
  const list = walls(TORRE, TOWER), top = LEDGE + 0.1
  list.forEach((wall, i) => {
    before(s, wall, HIGH); const l = wall.long, front = i === 0, lane = i === 3
    // Windows over one another, the higher the smaller; on the south side only over the roof of the house.
    const windows: number[][] = front ? [[4.05, 4.95, 0.35, 0.8], [4, 5, 2.15, 3.95], [4.02, 4.98, 5.7, 7.35], [4.16, 4.84, 8.95, 10.05], [4.2, 4.8, 11.95, 12.85]] : i === 1 ? [[5.1, 5.8, 9.6, 10.7], [5.15, 5.75, 12.2, 13.1]] : lane ? [[4.6, 5.3, 6.1, 7.3], [4.65, 5.25, 9.6, 10.6], [4.7, 5.2, 12.4, 13.2]] : []
    if (lane) {
      // The old door to the tower: a pointed horseshoe of great stones, its wood full of studs.
      const c = l - 2.7, edge = horseshoe(c, -1, 0.72, 0.92, 1.75, small ? 10 : 20).map(([u, v], k, a): Spot => [u, v + (v > 1.75 ? 0.32 * (1 - Math.abs(u - c) / 0.92) * (k > 0 && k < a.length - 1 ? 1 : 0) : 0)])
      pierced(s, c - 1.9, c + 1.9, -1, 4.2, edge, 0.55, RUBBLE); dragged(s, edge, [[0, 0], [0, 0.06], [0.62, 0.05], [0.64, 0]], GREY, false); studded(s, [c - 1, c + 1, -1, 3.1], -0.5, PLANKS, false)
      holed(s, 0, c - 1.9, -1, 4.2, [], RUBBLE); holed(s, c + 1.9, l, -1, 4.2, [], RUBBLE); holed(s, 0, l, 4.2, top, windows, OLD)
    } else { holed(s, 0, l, -1, 4.2, windows, RUBBLE); holed(s, 0, l, 4.2, top, windows, OLD) }
    if (i !== 2) bands(s, 1.05, l - 1.05, i === 1 ? 8.6 : 4.75, LEDGE - 0.25, windows)
    windows.forEach((h, k) => light(s, h, own(k, 13 + i), { arch: k ? OLD : undefined, sill: k > 0, bars: front && k === 1, stone: OLD }))
    // Great stones at the corners of its foot.
    if (i !== 1) { quoins(s, 0, -1, 2.6, 1.1, 0.05, GREY, -1, 0.3); quoins(s, l, -1, 2.6, 1.1, 0.05, GREY, 1, 0.3) }
  })
  on(s, TORRE, HIGH); steps(s, TOWER, LEDGE, 4, 0.12, 0.085); const upper = grown(TOWER, -0.28)
  // A skirt of tiles, then a lower storey a little further in, with a row of blind pointed panels on every side.
  roofed(s, TOWER, LEDGE + 0.49, 0.32, 0.3, 0.4); const base = LEDGE + 0.6
  walls(TORRE, upper).forEach((wall) => {
    before(s, wall, HIGH); const l = wall.long; holed(s, 0, l, base, SECOND, [], OLD); const c = l / 2
    for (let k = -2; k <= 2; k++) { const u = c + k * 0.52, v = base + 0.4; slab(s, [[u - 0.16, v], [u + 0.16, v], [u + 0.16, v + 0.78], [u, v + 1.06], [u - 0.16, v + 0.78]], 0, 0.03, PLASTER, false, 'k') }
    framed(s, [c - 1.38, c + 1.38, base + 0.26, base + 1.6], 0, 0.07, 0.05, OLD)
  })
  on(s, TORRE, HIGH); steps(s, upper, SECOND - 0.05, 3, 0.11, 0.09); roofed(s, upper, SECOND + 0.27, APEX - HIGH - SECOND - 0.3, 4.2, 0.42); s.lathe([[0.02, APEX - HIGH - 0.1], [0.012, APEX - HIGH + 0.08]], 5, BEAMS, 0, -5.15)
}

/** The house beside the tower, u along its front from there: its door between great stones, seven long ones spread like a fan over it. */
function house(s: Shape) {
  const [front, south, back] = walls(TORRE, HOUSE), l = front.long, c = 8.2, top = 8.35
  const upper = [1.9, c, 14.9].map((m) => [m - 0.5, m + 0.5, 5.25, 6.95]), lower = [[1.4, 2.4, 1.45, 3.15], [4.25, 4.95, 1.6, 2.6], [14.4, 15.4, 1.45, 3.1]], cellar = [[1.55, 2.25, 0.1, 0.5], [14.5, 15.2, -0.1, 0.35]], holes = [...upper, ...lower, ...cellar], gate = [c - 2.2, c + 2.2, -1, 4.95]
  before(s, front, MIDDLE); holed(s, 0, l, 0.75, top, [...upper, ...lower, [gate[0], gate[1], 0.75, 4.95]], OLD); holed(s, 0, gate[0], -1, 0.75, cellar, GREY); holed(s, gate[1], l, -1, 0.75, cellar, GREY)
  bands(s, 0.35, l - 0.35, 0.95, 7.1, [...upper, ...lower, gate], { pitch: 0.95, high: 0.6 }); panel(s, 0.3, l - 0.3, 7.3, 8)
  holes.forEach((h, k) => light(s, h, own(k, 31), { arch: h[3] > 1 ? OLD : undefined, sill: h[3] > 1, bars: h[3] < 4 }))
  // The door.
  const door = [c - 1.18, c + 1.18, -1, 2.85]; holed(s, gate[0], gate[1], -1, 4.95, [door], GREY, 0.07); for (const e of [-1, 1]) { const u = c + e * 2.2, p: P3[] = [[u, -1, 0.07], [u, -1, 0], [u, 4.95, 0], [u, 4.95, 0.07]]; s.flat(e > 0 ? p : p.reverse(), GREY) }
  for (const e of [-1, 1]) { const u = c + e * 1.18, p: P3[] = [[u, -1, 0.07], [u, -1, -0.45], [u, 2.85, -0.45], [u, 2.85, 0.07]]; s.flat(e < 0 ? p : p.reverse(), SMOOTH) } s.flat([[door[0], 2.85, -0.45], [door[1], 2.85, -0.45], [door[1], 2.85, 0.07], [door[0], 2.85, 0.07]], SHADED)
  for (let i = 0; i < SPLIT; i++) { const u = (k: number, wide: number) => c + ((k / SPLIT) * 2 - 1) * wide; slab(s, [[u(i, 1.24) + 0.012, 2.85], [u(i + 1, 1.24) - 0.012, 2.85], [u(i + 1, 1.92) - 0.02, 4.3], [u(i, 1.92) + 0.02, 4.3]], 0.07, 0.11, PALE, false, 'k') }
  studded(s, door, -0.45); s.box(gate[0] - 0.1, 4.93, 0, gate[1] + 0.1, 5.06, 0.2, BEAMS, 'k'); s.box(door[0] - 0.1, -1, -0.4, door[1] + 0.1, 0.36, 0.16, SMOOTH, 'kb'); carve(s, 'escut', c, 4.3, 0.12, 0.78)
  eaves(s, -0.02, l + 0.3, top + 0.2, 0.62); for (const u of [5.05, 11.6]) s.box(u - 0.05, 0.4, 0.03, u + 0.05, top, 0.13, PIPE, 'ktb')
  before(s, south, MIDDLE); holed(s, 0, south.long, -1, top + 0.2, [], OLD); before(s, back, MIDDLE); holed(s, 0, back.long, -1, top + 0.2, [], OLD)
  on(s, TORRE, MIDDLE); roofed(s, HOUSE, top + 0.2, 2, 3.9, 0.66, [1, 3]); chimney(s, 17.6, -0.9, top + 1.4, 1.5)
}

/** The two houses further on. */
function low(s: Shape) {
  const [first, , rear, joint] = walls(LUJAN, LEFT), top = 8.1; before(s, first, LOW); let l = first.long
  { const door = [1.65, 3.55, -1, 2.35], tall = [2.6, 7.4].map((m) => [m - 0.52, m + 0.52, 4.05, 6.1]), rest = [[7.05, 8.05, 1.5, 2.5], [0.35, 0.95, 4.4, 5.6]], holes = [...tall, ...rest, [9.4, 9.95, 4.4, 5.6]]
    holed(s, 0, l, 0.95, top, [...holes, [door[0], door[1], 0.95, 2.35]], OLD); holed(s, 0, l, -1, 0.95, [[door[0], door[1], -1, 0.95]], GREY); studded(s, door, -0.3); framed(s, door, 0, 0.18, 0.06, BEAMS); for (const e of [0, 1]) s.box(e ? door[1] - 0.01 : door[0] - 0.02, -1, -0.32, e ? door[1] + 0.02 : door[0] + 0.01, 2.35, 0, BEAMS, 'tb'); s.box(door[0], 2.34, -0.32, door[1], 2.36, 0, BEAMS, 'lr')
    bands(s, 0.25, l - 0.2, 1.1, 6.5, [...holes, door], { pitch: 1.05, high: 0.68 }); panel(s, 0.2, l - 0.2, 6.75, 7.75)
    holes.forEach((h, k) => light(s, h, own(k, 47), { arch: OLD, rail: k < 2, sill: k > 1, bars: k === 2 })); eaves(s, 0, l, top + 0.18, 0.55); s.box(4.95, 0.3, 0.03, 5.05, top, 0.13, PIPE, 'ktb') }
  before(s, joint, LOW); holed(s, 0, joint.long, -1, top + 0.18, [], OLD); before(s, rear, LOW); holed(s, 0, rear.long, -1, top + 0.18, [], OLD)
  const [arch, bent, end, behind, party] = walls(LUJAN, RIGHT), high = 8.75
  before(s, arch, LOW); l = arch.long
  { const { c, jamb, r, mid } = HORSE, edge = horseshoe(c, -1, jamb, r, mid), tall = [3.3, 5.9, 8.65].map((m) => [m - 0.52, m + 0.52, 4.95, 7.2]), slim = [0.6, 1.25, 4.95, 7.2], lower = [[0.35, 1.35, 1.75, 3.7], [8.55, 9.55, 1.45, 3.75]], cellar = [[0.55, 1.2, 0.1, 0.95], [6.4, 7.3, 0, 1.4], [8.75, 9.35, 0.15, 0.8]], holes = [...tall, slim, ...lower, ...cellar], a = c - 1.95, b = c + 1.95
    pierced(s, a, b, -1, 4.55, edge, 0.42, OLD); holed(s, 0, a, -1, 1.45, holes, GREY); holed(s, b, l, -1, 1.45, holes, GREY); holed(s, 0, a, 1.45, 4.55, holes, OLD); holed(s, b, l, 1.45, 4.55, holes, OLD); holed(s, 0, l, 4.55, high, holes, OLD)
    // Wedges of brick round the arch, a field of brick about it that stands out by the depth of one, stones at its foot.
    dragged(s, edge.slice(1, -1), [[0, 0], [0, 0.05], [0.72, 0.05], [0.74, 0]], OLD, false); framed(s, [a + 0.05, b - 0.05, 1.45, 4.42], 0, 0.09, 0.05, OLD); for (const e of [-1, 1]) s.box(e < 0 ? c - jamb - 0.5 : c + jamb, -1, 0, e < 0 ? c - jamb : c + jamb + 0.5, 1.5, 0.08, GREY, 'kb')
    studded(s, [c - r, c + r, -1, mid + r], -0.38, PLANKS, false)
    for (const [x0, x1, y0, y1] of [[0.25, 6.4, 7.85, 8.35], [6.9, l - 0.25, 7.85, 8.35], [1.75, 2.3, 7.05, 7.6], [4.35, 4.85, 7.05, 7.6], [7.05, 7.6, 7.05, 7.6], [1.75, 2.3, 5.85, 6.35], [4.35, 4.85, 5.85, 6.35], [7.05, 7.6, 5.85, 6.35], [0.15, 1.85, 4.1, 4.75], [7.8, l - 0.2, 4.2, 4.75], [6.25, 7.35, 3.55, 4.2]]) panel(s, x0, x1, y0, y1)
    slab(s, [[6.8, 3.6], [7.08, 3.88], [6.8, 4.16], [6.52, 3.88]], 0.03, 0.05, PALE, false, 'k'); s.box(6.5, 2.5, 0, 7, 3.1, 0.03, paint([0.5, 0.52, 0.56], 'plain', { rough: 0.4 }), 'k')
    holes.forEach((h, k) => light(s, h, own(k, 61), { arch: k < 6 ? OLD : undefined, rail: k < 3, sill: k === 3, cage: k === 5, bars: k === 4 || k > 5 } as Dress)); eaves(s, -0.02, l + 0.05, high + 0.18, 0.62); s.box(7.35, 1, 0.03, 7.45, high, 0.13, PIPE, 'ktb') }
  before(s, bent, LOW); l = bent.long
  { const tall = [1.7, 4.9].map((m) => [m - 0.5, m + 0.5, 4.95, 7.15]), lower = [1.7, 4.9].map((m) => [m - 0.5, m + 0.5, 1.75, 3.5]), holes = [...tall, ...lower]
    holed(s, 0, l, -1.2, 1.45, [], GREY); holed(s, 0, l, 1.45, high, holes, OLD); for (const [x0, x1, y0, y1] of [[0.25, l - 0.25, 7.8, 8.35], [2.85, 3.75, 5.9, 6.5], [2.85, 3.75, 4.3, 4.85], [0.2, 0.75, 4.3, 4.85], [2.85, 3.75, 2.4, 3]]) panel(s, x0, x1, y0, y1)
    holes.forEach((h, k) => light(s, h, own(k, 83), { arch: OLD, rail: k < 2, bars: k > 1 })); eaves(s, 0, l + 0.02, high + 0.18, 0.62) }
  for (const w of [end, behind, party]) { before(s, w, LOW); holed(s, 0, w.long, -1.2, high + 0.18, [], OLD) }
  on(s, LUJAN, LOW); roofed(s, LEFT, top + 0.18, 1.75, 3, 0.58, [1, 3]); roofed(s, RIGHT, high + 0.18, 1.75, 2.9, 0.66, [2, 4]); chimney(s, 8.4, -3, high + 1.2, 1.7); chimney(s, -7.6, -3.4, top + 1.1, 1.5)
}

export function lujanes(s: Shape) {
  tower(s); house(s); low(s)
  for (const [h, u, v] of LIGHTS) { const [wall, y] = lamp(h, u); before(s, wall.wall, y); arm(s, wall.u, v) }
}
/** Which wall a lantern hangs on, and where; along the first house, or along both of the others. */
function lamp(h: 0 | 1, u: number) { if (!h) return [{ wall: walls(TORRE, HOUSE)[0], u }, MIDDLE] as const; const a = walls(LUJAN, LEFT)[0]; return [u < a.long ? { wall: a, u } : { wall: walls(LUJAN, RIGHT)[0], u: u - a.long }, LOW] as const }
/** Where the lanterns are on the map, and how high over the sea. */
export const flames = () => LIGHTS.map(([h, u, v]) => { const [{ wall, u: k }, y] = lamp(h, u), c = Math.cos(wall.turn), n = Math.sin(wall.turn); return { x: wall.left[0] + c * k - n * 1, z: wall.left[1] + n * k + c * 1, y: y + v + 0.4 } })
