/** The younger house behind the Palacio de Santa Cruz, from about 1950: granite below, three floors of brick, two towers at its back like the old ones; the bridge that joins both over the lane, and the wall with a gate where the lane ends. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { own, railing } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { framed, glazed, reveal } from '../oriente/opera/plan'
import { shaft } from '../prado/museum/plan'
import { paint, type P3, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { SLATE, ZINC } from '../villa/plan'
import type { Axes } from '../villa/places'
import { at, BACK, BRIDGE, PALACE, YOUNG } from './places'
import { BASE, BRICK, carve, cellar, cornice, DARK, EAVES, gallery, GRANITE, IRON, light, LOWEST, on, PALE, RIDGE, SMOOTH, stones, strip, wall, WOOD } from './plan'
import { eye, spire, storey } from './towers'

type Ground = (x: number, z: number) => number
/** Its corners as one goes round it: along the lane from left to right, then round. */
export const LINE: Spot[] = (() => { const l = [...YOUNG].reverse(); return [l[l.length - 1], ...l.slice(0, -1)] })()
/** Where the granite ends and the bricks begin; the windows of the floors over that, foot and head and half as wide; that of the ground floor, that of the cellar where the street lies low. */
export const TOP = 2.5, FLOORS = [[2.74, 5.36, 0.72], [6.45, 8.35, 0.64], [9.9, 11.5, 0.64]] as const, GROUND = [-0.7, 1.55, 0.72] as const, UNDER = [-3.25, -1.75, 0.6] as const
/** The door on the Calle del Salvador: how high it goes from the street, half as wide as it is. */
export const DOOR = { half: 1.2, high: 3.5 } as const
const FELT = paint([0.075, 0.078, 0.082], 'plain', { rough: 0.9 }), ORANGE = paint([0.62, 0.2, 0.035], 'cloth', { rough: 0.9 })
const lerp = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** An awning before a window, let down halfway. */
function awning(s: Shape, c: number, half: number, v: number) {
  const a = c - half - 0.12, b = c + half + 0.12, w = 0.78, foot = v - 0.72; s.flat([[a, foot, w], [b, foot, w], [b, v, 0.05], [a, v, 0.05]], ORANGE).flat([[a, v, 0.05], [b, v, 0.05], [b, foot, w], [a, foot, w]], ORANGE).flat([[a, foot - 0.17, w], [b, foot - 0.17, w], [b, foot, w], [a, foot, w]], ORANGE)
  for (const [u, k] of [[a, -1], [b, 1]]) { const p: P3[] = [[u, foot, w], [u, v, 0.05], [u, foot, 0.05]]; s.flat(k < 0 ? p : p.reverse(), ORANGE) }
}

/** So far along the way from one corner to another. */
const part = (a: Spot, b: Spot, far: number) => lerp(a, b, far / Math.hypot(b[0] - a[0], b[1] - a[1]))
/** Where the blocks at the corners of its long sides end. */
export const WEST = part(LINE[5], LINE[6], 8.4), EAST = part(LINE[0], LINE[11], 8.5)
/** A place before the door on the street: along the wall from its middle, and out from it. */
export const entry = (u: number, w: number): Spot => { const [a, b] = [WEST, LINE[6]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, z] = part(a, b, l / 2 + u); return [x - ((b[1] - a[1]) / l) * w, z + ((b[0] - a[0]) / l) * w] }

/** How a stretch of wall is made: a block at a corner with one window between its corner stones, or what lies between two such, with as many as fit. door: the one on the street; shade: awnings; plain: no balconies; bare: no windows at all; over: those left out, where the bridge comes in. */
interface Stretch { block?: boolean; door?: boolean; shade?: boolean; plain?: boolean; bare?: boolean; over?: (u: number) => boolean }
function stretch(s: Shape, a: Spot, b: Spot, ground: Ground, seed: number, { block = false, door = false, shade = false, plain = false, bare = false, over = () => false }: Stretch = {}) {
  const long = wall(s, a, b), n = bare ? 0 : block ? 1 : door ? 5 : Math.round(long / 3.3), out: Spot = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long], low = (u: number) => { const [p, q] = lerp(a, b, u / long); return ground(...at(p + out[0] * 0.5, q + out[1] * 0.5)) - BASE }
  const axes = Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n), hole = (c: number, [foot, head, half]: readonly [number, number, number]) => [c - half, c + half, foot, head], m = long / 2, gate = low(m)
  const free = axes.filter((c) => !door || Math.abs(c - m) > 0.1), above = FLOORS.flatMap((f, i) => axes.filter((c) => !over(c) && !(door && i === 1 && Math.abs(c - m) < 0.1)).map((c) => ({ i, c, hole: hole(c, f) }))), below = free.filter((c) => low(c) < GROUND[0] - 0.1), deep = free.filter((c) => low(c) < UNDER[0] - 0.3), way = [m - DOOR.half, m + DOOR.half, gate - 0.02, gate + DOOR.high]
  holed(s, 0, long, LOWEST, TOP, [...below.map((c) => hole(c, GROUND)), ...deep.map((c) => hole(c, UNDER)), ...(door ? [way] : [])], GRANITE); holed(s, 0, long, TOP, EAVES[0] + 0.1, above.map((h) => h.hole), BRICK)
  const pane = (h: number[], k: number, wide: number) => { reveal(s, h, 0, 0.3, SMOOTH); glazed(s, h, -0.3, own(k, seed), 2, [0.74], 0.055, WOOD); if (wide) framed(s, h, 0, wide, 0.05, SMOOTH, 0.12) }
  below.forEach((c) => pane(hole(c, GROUND), c + 3, 0.16)); deep.forEach((c) => cellar(s, c, UNDER[0], UNDER[1], UNDER[2]))
  for (const { i, c, hole: h } of above) {
    // In the blocks at the corners the window of the first floor is set between toothed stones, as in the old palace.
    if (!i && block) light(s, c, h[2], h[3], own(c + i, seed), { half: FLOORS[0][2], rail: 'balcony', arch: false }); else pane(h, c + i * 5, 0.2)
    // Beside the balcony of stone over the door they have no balconies of their own.
    if (!i && !block && !plain && !(door && Math.abs(c - m) < 4)) gallery(s, c, FLOORS[0][2] + 0.36, h[2] - 0.04, 0.42); else if (!i && door && Math.abs(c - m) > 0.1) railing(s, [[c - FLOORS[0][2], 0.04], [c + FLOORS[0][2], 0.04]], h[2], 1.02, 0.13)
    if (shade && (Math.round(c * 7) + i * 3) % 5 < 2) awning(s, c, FLOORS[i][2], h[3] - 0.02)
  }
  if (block) for (const [u, k] of [[0, -1], [long, 1]] as const) stones(s, u, TOP + 0.06, EAVES[0], k, 0.9)
  if (door) entrance(s, m, gate, way)
}
/** The door: two flat pairs of columns under a beam that bears a balcony of stone, the arms of the king over that. */
function entrance(s: Shape, m: number, gate: number, way: number[]) {
  reveal(s, way, 0, 0.45, SMOOTH); quad(s, way[0], way[1], way[2], way[3], -0.45, DARK); framed(s, way, 0, 0.26, 0.08, SMOOTH)
  glazed(s, [way[0], way[1], gate + 2.6, way[3]], -0.4, 0.61, 4, [], 0.07, WOOD)
  for (const e of [-1, 1]) { const x = m + e * DOOR.half * 0.5; s.box(x - 0.585, gate, -0.44, x + 0.585, gate + 2.6, -0.4, WOOD, 'kb'); if (!small) for (const [p, q] of [[0.25, 1.05], [1.3, 2.4]]) { framed(s, [x - 0.38, x + 0.38, gate + p, gate + q], -0.4, 0.07, 0.035, WOOD); s.box(x - 0.27, gate + p + 0.11, -0.4, x + 0.27, gate + q - 0.11, -0.375, WOOD, 'k') } s.box(m + e * 0.07 - 0.03, gate + 1.12, -0.4, m + e * 0.07 + 0.03, gate + 1.18, -0.3, IRON, 'k') }
  const cap = TOP - 0.86; for (const e of [-1, 1]) for (const u of [1.72, 2.3]) { const x = m + e * u; s.box(x - 0.25, gate - 0.5, 0, x + 0.25, gate + 0.9, 0.34, SMOOTH, 'kb'); shaft(s, x, 0.08, gate + 0.9, cap - 0.16, 0.2, small ? 8 : 14, SMOOTH, SMOOTH); s.box(x - 0.26, cap - 0.16, 0, x + 0.26, cap, 0.36, SMOOTH, 'k') }
  s.box(m - 2.66, cap, 0, m + 2.66, TOP - 0.3, 0.36, SMOOTH, 'k').box(m - 2.8, TOP - 0.3, 0, m + 2.8, TOP - 0.12, 0.7, SMOOTH, 'k').box(m - 2.9, TOP - 0.12, 0, m + 2.9, TOP, 0.95, SMOOTH, 'k')
  gallery(s, m, 2.8, TOP + 0.05, 0.9); s.box(m - 0.86, 5.95, 0, m + 0.86, 9.2, 0.06, PALE, 'k'); carve(s, 'fleece', m, 6.1, 0.05, 0.74)
}

/** Slopes of slate over its four wings about a flat roof in the middle, a window in them over each window below; the corners on the lane stand out and have a hipped roof of their own. */
const RECT: Spot[] = [[-30.9, -44.9], [30.56, -44.9], [31.21, -76.95], [-31.58, -79.08]]
export const FLAT = 15.1, HIGH = RIDGE - 0.9
function roof(s: Shape) {
  on(s, 0, 0); const up = 4.4, foot = EAVES[1] + 0.08
  run(s, LINE, [[0.5, EAVES[1] - 0.02], [0.6, EAVES[1]], [0.61, EAVES[1] + 0.12], [0.45, EAVES[1] + 0.14]], ZINC)
  run(s, RECT, [[0.5, foot], [0.5 - up, HIGH]], SLATE); run(s, RECT, [[0.55 - up, HIGH - 0.03], [0.5 - up, HIGH + 0.06], [-5.2, HIGH + 0.06], [-5.3, HIGH - 0.02]], ZINC); run(s, RECT, [[-5.25, HIGH], [-7.6, FLAT]], SLATE)
  const inner: Spot[] = RECT.map(([u, w]): Spot => [u - Math.sign(u) * 7.55, w + (w < -60 ? 7.55 : -7.55)]); lid(s, inner, FLAT + 0.02, FELT)
  // The hipped roofs over the two corners on the lane.
  for (const [u0, u1] of [[LINE[0][0] - 0.5, -22.35 + 0.5], [22.2 - 0.5, 30.54 + 0.5]]) {
    const w0 = -43.07 + 0.5, m = (u0 + u1) / 2, half = (u1 - u0) / 2, v = foot + 0.03, top = v + half * ((HIGH - foot) / up), ridge = w0 - half, end = -53.5
    s.flat([[u0, v, w0], [u1, v, w0], [m, top, ridge]], SLATE).flat([[u1, v, w0], [u1, v, end], [m, top, end], [m, top, ridge]], SLATE).flat([[u0, v, end], [u0, v, w0], [m, top, ridge], [m, top, end]], SLATE).flat([[u1, v, end], [u0, v, end], [m, top, end]], SLATE)
    if (!small) for (const [p, q] of [[[u0, v, w0], [m, top, ridge]], [[u1, v, w0], [m, top, ridge]], [[m, top, ridge], [m, top, end]]] as [P3, P3][]) s.bar(p, q, 0.1, 0.06, ZINC)
  }
}
/** The windows in the slate over a stretch of wall. */
const eyes = (s: Shape, a: Spot, b: Spot, n: number, seed: number) => { const long = wall(s, a, b); for (let i = 0; i < n; i++) { const c = ((i + 0.5) * long) / n; eye(s, c, own(c, seed)) } }

/** The bridge: a flat bow of granite over the lane, walls of brick with three windows, a roof of slate. */
export const SPAN = { from: BACK, to: LINE[2][1], foot: 5.3, floor: 6.35, eaves: 9.75, ridge: 11.7 } as const
function bridge(s: Shape) {
  const [a, b] = BRIDGE, { from, to, foot, floor, eaves, ridge } = SPAN, long = from - to, n = small ? 6 : 14, bow = (t: number) => foot - 0.75 + 0.75 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))
  for (const [p, q] of [[[b, from], [b, to]], [[a, to], [a, from]]] as [Spot, Spot][]) {
    wall(s, p, q); const holes = [0.2, 0.5, 0.8].map((t) => [t * long - 0.6, t * long + 0.6, 7.15, 9.1])
    slab(s, [...Array.from({ length: n + 1 }, (_, i): Spot => [(i / n) * long, bow(i / n)]), [long, floor], [0, floor]], -0.3, 0, GRANITE); holed(s, 0, long, floor, eaves, holes, BRICK)
    for (const [i, h] of holes.entries()) { reveal(s, h, 0, 0.26, SMOOTH); glazed(s, h, -0.26, own(i, p[0]), 2, [0.74], 0.055, WOOD); framed(s, h, 0, 0.18, 0.05, SMOOTH, 0.1) }
    s.box(0, floor - 0.1, 0, long, floor + 0.12, 0.08, SMOOTH, 'klr').box(0, eaves - 0.2, 0, long, eaves - 0.04, 0.14, SMOOTH, 'klr').box(0, eaves - 0.04, 0, long, eaves + 0.1, 0.3, SMOOTH, 'klr')
  }
  on(s, 0, 0); const m = (a + b) / 2, o = 0.36
  for (let i = 0; i < n; i++) { const [t, r] = [i / n, (i + 1) / n], [p, q] = [to + t * long, to + r * long]; s.flat([[a, bow(t), p], [b, bow(t), p], [b, bow(r), q], [a, bow(r), q]], SMOOTH) }
  s.flat([[a - o, eaves + 0.1, to], [a - o, eaves + 0.1, from], [m, ridge, from], [m, ridge, to]], SLATE).flat([[b + o, eaves + 0.1, from], [b + o, eaves + 0.1, to], [m, ridge, to], [m, ridge, from]], SLATE).bar([m, ridge, to], [m, ridge, from], 0.12, 0.08, ZINC)
}

/** Where the lane meets the street in the west: a low wall of granite with fields of brick from house to house, its gate open. */
export const GATE = { u: 30.2, from: BACK, to: LINE[5][1], open: [-37.1, -41.4], high: 1.95 } as const
export function closing(ground: Ground) { const [p, q] = GATE.open; return { y: Math.min(ground(...at(GATE.u, p)), ground(...at(GATE.u, q))) - BASE } }
function lane(s: Shape, ground: Ground) {
  const { u, from, to, open: [p, q], high } = GATE, { y } = closing(ground)
  for (const [w0, w1] of [[from, p], [q, to]]) {
    s.stand(0, 0, 0); const long = wall(s, [u + 0.2, w0], [u + 0.2, w1]); s.box(0, y - 0.5, -0.4, long, y + 0.55, 0, GRANITE, 'b').box(0, y + 0.55, -0.36, long, y + high - 0.18, -0.04, BRICK, 'tb').box(0, y + high - 0.18, -0.46, long, y + high, 0.06, SMOOTH)
  }
  for (const w of [p, q]) { on(s, u, w); s.box(-0.32, y - 0.5, -0.32, 0.32, y + 2.5, 0.32, GRANITE, 'b').box(-0.42, y + 2.5, -0.42, 0.42, y + 2.66, 0.42, SMOOTH); s.lathe([[0.15, y + 2.66], [0.13, y + 2.73], [0.09, y + 2.78], ...Array.from({ length: 9 }, (_, i): [number, number] => { const a = -1.2 + (i * (Math.PI / 2 + 1.2)) / 8; return [i < 8 ? Math.cos(a) * 0.27 : 0, y + 3.04 + Math.sin(a) * 0.27] })], small ? 8 : 16, SMOOTH) }
  // Its leaves stand open into the lane.
  for (const [w, e] of [[p - 0.34, 1], [q + 0.34, -1]]) {
    on(s, u - 0.1, w, e * 0.12); for (const v of [0.12, 0.7, 2]) s.box(-2, y + v, -0.02, 0, y + v + 0.05, 0.02, IRON); const n = small ? 7 : 16
    for (let i = 0; i <= n; i++) { const x = -2 + (i * 2) / n; s.box(x - 0.012, y + 0.1, -0.012, x + 0.012, y + 2.12 + 0.18 * Math.sin((i / n) * Math.PI), 0.012, IRON, 'b') }
  }
}

/** The two towers, each in its own axes: the corners of the house are not quite square. */
const corner = (a: Spot, c: Spot, by: number): Axes => { const [x, z] = at((a[0] + c[0]) / 2, (a[1] + c[1]) / 2); return { x, z, turn: PALACE.turn + by } }
export const TOWERS = [{ axes: corner(LINE[6], LINE[8], 0.0345), half: 4.2, seen: [1, 2] }, { axes: corner(LINE[9], LINE[11], 0.033), half: 4.25, seen: [2, 3] }]

export function young(s: Shape, ground: Ground) {
  const l = LINE, west = WEST, east = EAST, bridged = (u: number) => l[2][0] + u > BRIDGE[0] - 1.1 && l[2][0] + u < BRIDGE[1] + 1.1
  // Along the lane, up the Calle del Salvador, round by the back, and along the Calle de Santo Tomás.
  stretch(s, l[0], l[1], ground, 3, { block: true }); stretch(s, l[1], l[2], ground, 4, { bare: true }); stretch(s, l[2], l[3], ground, 5, { plain: true, over: bridged }); stretch(s, l[3], l[4], ground, 6, { bare: true }); stretch(s, l[4], l[5], ground, 7, { block: true })
  stretch(s, l[5], west, ground, 11, { block: true, shade: true }); stretch(s, west, l[6], ground, 12, { door: true, shade: true }); stretch(s, l[6], l[7], ground, 13, { block: true, shade: true })
  stretch(s, l[7], l[8], ground, 17, { block: true }); stretch(s, l[8], l[9], ground, 18); stretch(s, l[9], l[10], ground, 19, { block: true }); stretch(s, l[10], l[11], ground, 23, { block: true }); stretch(s, l[11], east, ground, 24); stretch(s, east, l[0], ground, 25, { block: true })
  on(s, 0, 0); run(s, LINE, strip([TOP - 0.14, TOP + 0.06], 0.08), SMOOTH); run(s, LINE, cornice(EAVES), SMOOTH)
  roof(s); eyes(s, l[2], l[3], 13, 31); eyes(s, west, l[6], 5, 33); eyes(s, l[8], l[9], 14, 35); eyes(s, l[11], east, 6, 37); for (const [i, j] of [[0, 1], [4, 5]]) eyes(s, l[i], l[j], 1, 39 + i)
  TOWERS.forEach(({ axes, half, seen }, i) => { const f = inside(axes, BASE); storey(s, [0, 0], seen, 5 + i * 2, f, half); spire(s, [0, 0], 7 + i, f, half) })
  bridge(s); lane(s, ground); s.stand(0, 0, 0)
}
