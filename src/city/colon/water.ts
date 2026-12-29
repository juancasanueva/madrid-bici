/** The wall of water before the gardens: under a band of pale stone a film of water falls before dark glass with tall letters into a pool along the street; behind it a second pool runs along the deck and round a terrace with a fountain; the ramp from the north, the round stairs in the south. */
import { small } from '../../core/small'
import { run } from '../espana/mould'
import type { Fountain, Jet } from '../jets'
import { paint, type Paint, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { about, at, DECK, DISC, EDGE, END, FOOT, INNER, line, LOW, NORTH, ORIGIN, OUTER, RAMP, RING, RISE, ROUND, SHORE, STAIRS, WALL } from './places'

type Ground = (x: number, z: number) => number
const PALE = paint([0.6, 0.585, 0.54], 'stone', { rough: 0.62 }), GREY = paint([0.34, 0.34, 0.33], 'stone', { rough: 0.76 }), SLAB = paint([0.4, 0.392, 0.372], 'stone', { rough: 0.8 })
const GLASS = paint([0.008, 0.016, 0.022], 'plain', { rough: 0.12, metal: 0.2 }), POST = paint([0.02, 0.026, 0.03], 'plain', { rough: 0.4, metal: 0.5 }), LETTER = paint([0.2, 0.62, 0.9], 'lamp', { glow: 0.7 }), BRONZE = paint([0.06, 0.052, 0.04], 'plain', { rough: 0.45, metal: 0.5 })
/** The band of stone over the glass: from where the water falls, up to its top; how far it stands out. */
export const BAND = { low: 16.05, high: 17, out: 0.42 }
/** The rims of the pools: how high over the lower water and the deck. */
export const LIP = { low: LOW + 0.56, deck: DECK + 0.4 }
/** Half as wide as the bridge to the terrace, and at which angles it leaves the outer ring and arrives. */
const BRIDGE = 2.6, LEAVES = Math.PI - Math.asin(BRIDGE / RING), LANDS = Math.PI - Math.asin(BRIDGE / ROUND)
const TOP = LOW + RISE, CYAN: [number, number, number] = [0.16, 0.62, 1], WARM: [number, number, number] = [1, 0.86, 0.66]
const on = (s: Shape, y = 0, turn = 0) => s.stand(ORIGIN.x, y, ORIGIN.z, ORIGIN.turn + turn)

/** Letters without feet, one high: how wide, and the lines they are drawn with. */
const bow = (x: number, y: number, rx: number, ry: number, a: number, b: number, n = small ? 7 : 14): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const t = (a + ((b - a) * i) / n) * Math.PI * 2; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry] })
const GLYPHS: Record<string, [number, Spot[][]]> = {
  T: [0.62, [[[0, 0.95], [0.62, 0.95]], [[0.31, 0], [0.31, 0.95]]]], E: [0.5, [[[0.05, 0], [0.05, 1]], [[0.05, 0.95], [0.5, 0.95]], [[0.05, 0.52], [0.46, 0.52]], [[0.05, 0.05], [0.5, 0.05]]]],
  A: [0.72, [[[0.03, 0], [0.36, 1]], [[0.69, 0], [0.36, 1]], [[0.14, 0.32], [0.58, 0.32]]]], R: [0.56, [[[0.05, 0], [0.05, 1]], [[0.05, 0.95], [0.28, 0.95], ...bow(0.28, 0.73, 0.23, 0.22, 0.25, -0.25), [0.05, 0.51]], [[0.26, 0.51], [0.54, 0]]]],
  O: [0.92, [bow(0.46, 0.5, 0.42, 0.46, 0, 1, small ? 12 : 24)]], C: [0.78, [bow(0.46, 0.5, 0.42, 0.46, 0.13, 0.87, small ? 10 : 20)]], N: [0.7, [[[0.05, 0], [0.05, 1]], [[0.05, 1], [0.65, 0]], [[0.65, 0], [0.65, 1]]]],
  D: [0.78, [[[0.05, 0], [0.05, 1]], [[0.05, 0.95], [0.28, 0.95], ...bow(0.28, 0.5, 0.45, 0.45, 0.25, -0.25), [0.05, 0.05]]]], ' ': [0.7, []],
}
export const NAME = 'TEATRO  CENTRO DE ARTE'
const HIGH = 1.28, GAP = 0.62
/** How long the name is, written so high. */
export const LONG = [...NAME].reduce((l, c) => l + GLYPHS[c][0] * HIGH + GAP, -GAP)
function letters(s: Shape, from: number, v: number, w: number) {
  let u = from
  for (const c of NAME) { const [wide, lines] = GLYPHS[c]; for (const l of lines) for (let i = 0; i + 1 < l.length; i++) s.bar([u + l[i][0] * HIGH, v + l[i][1] * HIGH, w], [u + l[i + 1][0] * HIGH, v + l[i + 1][1] * HIGH, w], 0.1, 0.07, LETTER, [0, 0, 1]); u += wide * HIGH + GAP }
}

/** A low wall that stands about r from the round, between two angles: outside and inside, from so deep up to so high. */
const ring = (s: Shape, r: number, a: number, b: number, wide: number, low: number, high: number, what: Paint, n = 24) => {
  const l = about(r, a, b, small ? n / 2 : n)
  run(s, l, [[wide / 2, low], [wide / 2, high - 0.04], [wide / 2 - 0.04, high], [-wide / 2 + 0.04, high], [-wide / 2, high - 0.04], [-wide / 2, low]], what, false)
  for (const [p, e] of [[l[0], 1], [l[l.length - 1], -1]] as const) { const c = Math.hypot(...p), k = [p[0] / c, p[1] / c], x = (d: number, v: number) => [p[0] + k[0] * d, v, p[1] + k[1] * d] as const; s.flat(e > 0 ? [x(wide / 2, high), x(-wide / 2, high), x(-wide / 2, low), x(wide / 2, low)] : [x(-wide / 2, high), x(wide / 2, high), x(wide / 2, low), x(-wide / 2, low)], what, true) }
}
/** A wall from one place to another on the plan, its top from y0 to y1. */
const wall = (s: Shape, a: Spot, b: Spot, y0: number, y1: number, low: number, what: Paint, wide = 0.36) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = (-(b[1] - a[1]) / l) * wide * 0.5, q = ((b[0] - a[0]) / l) * wide * 0.5
  const A = [a[0] + p, a[1] + q], B = [b[0] + p, b[1] + q], C = [b[0] - p, b[1] - q], D = [a[0] - p, a[1] - q], face = (m: number[], n: number[], f: number, g: number) => s.flat([[m[0], low, m[1]], [n[0], low, n[1]], [n[0], g, n[1]], [m[0], f, m[1]]], what, true)
  face(A, B, y0, y1); face(C, D, y1, y0); face(B, C, y1, y1); face(D, A, y0, y0); s.flat([[A[0], y0, A[1]], [B[0], y1, B[1]], [C[0], y1, C[1]], [D[0], y0, D[1]]], what, true)
}

/** The sides that wheels keep off, all on the axes of the round. */
const north = NORTH + 0.9, SHORES: Spot[] = [[SHORE, north], [SHORE, -RING], [-BRIDGE, -RING], [-BRIDGE, -ROUND * 0.936]]
const RIMS: Spot[][] = [line(OUTER + 0.2), line(INNER + 0.6), [[-OUTER, NORTH], [SHORE, NORTH]], SHORES, about(RING + 0.1, END, LEAVES, 30), [[BRIDGE, -RING], [BRIDGE, -ROUND * 0.936]], about(ROUND - 0.1, -LANDS, LANDS, 30), [...about(INNER, END, END + 0.01, 1).slice(0, 1), ...about(OUTER + 0.3, END, END + 0.01, 1).slice(0, 1)],
  [[RAMP.left - 0.1, NORTH], [RAMP.left - 0.1, RAMP.foot + 1]], about(DISC - 0.1, STAIRS[1], 1.12, 8), ...STAIRS.map((a): Spot[] => [[Math.sin(a) * DISC, Math.cos(a) * DISC], [Math.sin(a) * (FOOT + 0.1), Math.cos(a) * (FOOT + 0.1)]])]
const map = (l: Spot[]) => l.map(([u, w]) => at(u, w))
export const lines = RIMS.map(map)

function build(s: Shape, ground: Ground) {
  const n = small ? 14 : 28, street = Math.min(...line(OUTER + 1).map(([u, w]) => ground(...at(u, w)))) - 0.4
  on(s)
  // The pool along the street, in its rim of stone.
  run(s, line(OUTER, n), [[0.46, street], [0.46, LIP.low - 0.04], [0.42, LIP.low], [0.03, LIP.low], [0, LIP.low - 0.04], [0, LOW - 0.4]], PALE, false)
  // The glass, its posts, and the band over it.
  run(s, line(WALL, n), [[0, LOW - 0.4], [0, BAND.low + 0.02]], GLASS, false); run(s, line(WALL, n), [[0.12, LOW - 0.3], [0.12, TOP + 0.1], [0, TOP + 0.12]], PALE, false)
  run(s, line(WALL, n), [[0, BAND.low], [BAND.out - 0.05, BAND.low], [BAND.out, BAND.low + 0.05], [BAND.out, BAND.high - 0.05], [BAND.out - 0.05, BAND.high], [INNER - WALL + 0.04, BAND.high], [INNER - WALL, BAND.high - 0.05], [INNER - WALL, DECK - 0.4]], PALE, false)
  const every = small ? 4.8 : 2.4
  for (let w = NORTH + every / 2; w < 0; w += every) s.box(-WALL - 0.035, TOP, w - 0.03, -WALL, BAND.low, w + 0.03, POST, 'krbt')
  for (let a = -Math.PI / 2; a < END; a += every / WALL) { const [[u, w]] = about(WALL, a, a + 0.1, 1); s.lathe([[0.045, TOP], [0.045, BAND.low]], 4, POST, u, w) }
  // The letters stand before the glass, behind the water.
  { const [x, z] = at(-WALL, NORTH / 2 - LONG / 2); s.stand(x, 0, z, ORIGIN.turn + Math.PI / 2); letters(s, 0, TOP + 0.16, 0.16); on(s) }
  // The wall closes at both its ends.
  for (const [p, q] of [[[-OUTER - 0.46, NORTH - 0.18], [-INNER, NORTH - 0.18]], [about(INNER, END, END + 1, 1)[0], about(OUTER + 0.46, END, END + 1, 1)[0]]] as [Spot, Spot][]) wall(s, p, q, BAND.high, BAND.high, street, PALE, 0.4)
  // The rims of the upper pool: along the deck, round the outside, along the bridge and about the terrace.
  const low = DECK - 0.5, high = LIP.deck
  wall(s, [SHORE, NORTH - 0.18], [SHORE, -RING + 0.19], high, high, low, PALE, 0.4); wall(s, [-INNER, NORTH - 0.18], [SHORE + 0.2, NORTH - 0.18], high, high, street, PALE, 0.4); wall(s, [SHORE + 0.2, -RING], [-BRIDGE + 0.19, -RING], high, high, low, PALE, 0.4)
  for (const e of [-1, 1]) wall(s, [e * BRIDGE, -RING - (e > 0 ? -0.6 : -0.19)], [e * BRIDGE, -ROUND * 0.936 - 0.1], high, high, low, PALE, 0.4)
  ring(s, RING, END, LEAVES, 0.44, low, high, PALE, 40); ring(s, ROUND, -LANDS, LANDS, 0.4, low, DECK + 0.3, PALE, 40)
  // Behind the wall the end of the pools is closed as well.
  { const [a, b] = [about(RING - 0.2, END, END + 1, 1)[0], about(INNER + 0.1, END, END + 1, 1)[0]]; wall(s, a, b, high, high, low, PALE, 0.4) }
  // The ramp between its sides, the stairs between theirs.
  const foot = ground(...at(0, RAMP.foot - 0.4))
  for (const [u, over] of [[RAMP.left - 0.18, 0.34], [RAMP.right + 0.18, 0.16]]) wall(s, [u, NORTH + 0.1], [u, RAMP.foot], DECK + over, foot + over, street - 0.4, PALE)
  wall(s, [RAMP.right, NORTH], [EDGE + 0.4, NORTH], DECK + 0.16, DECK + 0.16, street, PALE)
  const rises = 12, deep = (FOOT - DISC) / rises, rise = (DECK - LOW) / rises, [a, b] = STAIRS
  for (let i = 0; i < rises; i++) { const r = DISC + deep * i, v = DECK - rise * i; run(s, about(r, a, b, small ? 6 : 14), [[deep, v - rise - 0.02], [deep, v - rise * 0.5 - 0.03], [deep + 0.02, v - rise * 0.5 - 0.02], [deep + 0.02, v - rise * 0.5 - 0.005], [deep, v - rise * 0.5], [-0.01, v - rise * 0.5]], SLAB, false) }
  for (const t of STAIRS) { const p = (r: number): Spot => [Math.sin(t) * r, Math.cos(t) * r]; wall(s, p(DISC - 0.2), p(DISC + 0.8), DECK + 0.5, DECK + 0.5, street, PALE, 0.5); wall(s, p(DISC + 0.8), p(FOOT + 0.2), DECK + 0.5, LOW + 0.62, street, PALE, 0.5) }
  ring(s, DISC, STAIRS[1], 1.12, 0.4, street, DECK + 0.42, PALE, 10)
  // On the terrace a basin of its own, low and round, with a tall jet and a wreath of small ones.
  on(s, DECK)
  s.lathe([[2.5, -0.2], [2.5, 0.4], [2.44, 0.46], [2.16, 0.46], [2.1, 0.4], [2.1, 0]], small ? 24 : 48, GREY); s.lathe([[2.12, 0.33], [0, 0.33]], small ? 24 : 48, WATER)
  s.lathe([[0.5, 0], [0.5, 0.5], [0.42, 0.56], [0.12, 0.58], [0.1, 0.72], [0, 0.72]], small ? 10 : 18, BRONZE)
  s.stand(0, 0, 0)
}
const WATER = paint([0.05, 0.1, 0.095], 'water', { rough: 0.06 })
/** Round its middle. */
const round = (r: number, n: number, by = 0): Spot[] => Array.from({ length: n }, (_, i): Spot => { const a = ((i + by) / n) * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r] })

export const wallOfWater: Thing = {
  name: 'wall of water at Colón', holes: [], room: [],
  posts: [...lines.flatMap((l) => fence(l, 0.34)), ...fence(map(round(2.3, 14)), 0.5, true)],
  shut: [map([...line(OUTER, 10), ...line(INNER, 10).reverse()]), map([[-INNER, NORTH], [SHORE, NORTH], [SHORE, -RING], [-INNER, -RING]]), map([[-INNER, -RING], [-BRIDGE, -RING], ...about(ROUND, -LANDS, LANDS, 24), ...about(RING, LEAVES, END, 20), ...about(INNER, END, -Math.PI / 2, 8)])],
  // Blue in the pool under the glass, as in the evenings there; warm about the round terrace.
  lamps: [
    ...divided(line(WALL + 1.3, 10), small ? 6 : 4).map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 1, power: 0.8, reach: 6.5, tone: CYAN } }),
    ...round(9.1, 6, 0.5).map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 0.6, power: 0.4, reach: 6, tone: CYAN } }), ...round(2.9, 3).map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 1, power: 0.55, reach: 8, tone: WARM } }),
  ],
  build,
  jets: (): Fountain[] => {
    const [x, z] = at(0, 0), [a, b] = at(-WALL, NORTH / 2), high = BAND.low + 0.02, y = DECK + 0.72, water = DECK + 0.33, edge = divided(line(WALL + BAND.out - 0.09, 16), 1.6), many = small ? 7 : 12
    return [
      { x: a, z: b, jets: edge.slice(0, -1).filter((_, i) => i % (small ? 4 : 2) === 0).map(([u, w]): Jet => { const p = at(u, w), q = at(u * 1.012, w); return { a: [p[0], high, p[1]], b: [q[0], TOP, q[1]], top: (high - TOP) / 4, share: 0.22, fine: true, wide: small ? 6 : 3 } }), curtains: [{ line: map(edge), y: high, foot: TOP }] },
      { x, z, jets: [{ a: [x, y, z], b: [x + 0.2, water, z + 0.1], top: 4.6 }, ...round(1, many).map(([u, w]): Jet => { const p = at(u * 1.9, w * 1.9), q = at(u * 0.6, w * 0.6); return { a: [p[0], water + 0.05, p[1]], b: [q[0], water, q[1]], top: 1.5, share: 0.3, fine: true } })] },
    ]
  },
}
