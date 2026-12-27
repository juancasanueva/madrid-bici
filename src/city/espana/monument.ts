/**
 * The monument to Cervantes, thirty metres of pale stone: he sits before a tower that bears the globe, Don Quijote and Sancho ride ahead of him
 * in bronze, Dulcinea and Aldonza sit on either side. Behind, under a woman with a book, water runs from bowl to bowl into a round basin.
 * Measured in the picture from the air and in photographs from all sides; heights count from the platform it stands on.
 */
import { fall, type Jet } from '../jets'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { arc, grid, grown, lid, oblong, run, slab } from './mould'
import { MONUMENT } from './places'

/** Pale limestone in blocks and in one piece, the same where water has run over it, the grey granite below. */
const BLOCKS = lit(paint([0.56, 0.53, 0.465], 'blocks', { rough: 0.82 })), STONE = lit(paint([0.58, 0.55, 0.485], 'stone', { rough: 0.8 })), HOLLOW = lit(paint([0.5, 0.47, 0.41], 'stone', { rough: 0.85, shade: 0.35 }))
const DAMP = lit(paint([0.36, 0.3, 0.175], 'stone', { rough: 0.45, shade: 0.15 })), MOSS = lit(paint([0.17, 0.15, 0.062], 'stone', { rough: 0.6, shade: 0.2 })), GRANITE = paint([0.34, 0.335, 0.32], 'blocks', { rough: 0.8 }), STEP = paint([0.4, 0.395, 0.375], 'stone', { rough: 0.75 }), PALE = lit(paint([0.6, 0.585, 0.545], 'stone', { rough: 0.75 }))
const POOL = paint([0.05, 0.062, 0.045], 'water', { rough: 0.08 }), RED = lit(paint([0.32, 0.03, 0.022], 'plain', { rough: 0.7 })), BLUE = lit(paint([0.025, 0.045, 0.17], 'plain', { rough: 0.7 }))

/** The film of water on the lobes, white in some places and clear in others. */
const SHEETS = [0.64, 0.5, 0.6, 0.42, 0.66, 0.55, 0.46, 0.62].map((v) => paint([v * 0.95, v, v * 0.99], 'water', { rough: 0.25 }))

/** So high over the pavement in its middle lies the platform; so far to the sides, back and front it reaches. */
export const DECK = { high: 1, u: 8.6, back: -6.5, front: 10.3 }
/** The basin behind: how far back its middle lies, the middle of its rim, the water in it, over the platform. */
export const BASIN = { w: 6.7, r: 6.5, inner: 6.02, water: -0.15 }
/** The bowl of lobes over it: where the water comes up, where it leaves the lobes. */
const BOWL = { from: 3.42, top: 2.1, to: 4.42, edge: 1.2, wall: 3.4, lobes: 17, half: 1.6 }
/** Four square piers stand about the tower, so far from its middle; half as wide. */
const PIER = { at: 2.525, half: 0.875 }
/** Blocks of granite: under the riders, and under the two women. */
const RIDERS = { u: 1.25, back: 11, front: 15.3, high: 0.4 }, WOMEN = [{ u: -7.06, w: 11 }, { u: 7.43, w: 10.85 }] as const
/** Where the drum with Cervantes stands before the tower. */
const DRUM = { w: 5.3, r: 1.15 }

/** An oblong whose sides stand out by p between q before the middle and q behind it. */
const broad = (half: number, back: number, front: number, p: number, q: number): Spot[] => [[-half, front], [half, front], [half, q], [half + p, q], [half + p, -q], [half, -q], [half, back], [-half, back], [-half, -q], [-half - p, -q], [-half - p, q], [-half, q]]
/** One side's points, and the same turned to the other three. */
const four = (side: Spot[]): Spot[] => [0, 1, 2, 3].flatMap((k) => side.map(([u, w]): Spot => (k === 0 ? [u, w] : k === 1 ? [w, -u] : k === 2 ? [-u, -w] : [-w, u])))

/** A base: a plinth, a great round roll, a cap. Metres out from the cap, and up. */
const BASE: Spot[] = [[0.5, -1.25], [0.5, 0.54], [0.46, 0.58], [0.42, 0.58], [0.42, 0.7], [0.39, 0.73], [0.3, 0.745], ...Array.from({ length: 11 }, (_, i): Spot => { const a = ((i - 5) / 5) * 1.42; return [0.1 + 0.36 * Math.cos(a) ** 0.8, 1.2 + 0.45 * Math.sin(a)] }), [0.07, 1.665], [0.07, 1.74], [0.03, 1.77], [0, 1.82], [0, 2.03], [0.05, 2.06], [0.05, 2.2], [0, 2.26]]
const FOOT: Spot[] = [[0.13, 2.2], [0.13, 3.0], [0.1, 3.08], [0, 3.14]]
const CORNICE: Spot[] = [[0, 5.24], [0.045, 5.27], [0.045, 5.34], [0.08, 5.38], [0.11, 5.44], [0.19, 5.51], [0.28, 5.56], [0.28, 5.62], [0.32, 5.64], [0.32, 5.86], [0.28, 5.9], [0.28, 5.95], [0.2, 5.97]]
/** Four courses with a groove between each two. */
const COURSES: Spot[] = [[0, 3.14], ...[1, 2, 3].flatMap((k): Spot[] => { const v = 3.14 + (k * 2.1) / 4; return [[0, v - 0.04], [-0.05, v - 0.025], [-0.05, v + 0.025], [0, v + 0.04]] }), [0, 5.24]]

/** The section of the tower so high up: a broad face on every side, a narrow strip set back beside it, and the corner cut off. */
function tower(v: number): Spot[] {
  const t = Math.min(Math.max((v - 8.35) / 11.7, 0), 1), a = 2.9 - 0.61 * t, f = 2.05 - 0.62 * t, g = f + 0.3, d = a - 0.16, e = d - 0.12
  return four([[f, a], [f, d], [g, d], [g, e], [e, g], [d, g], [d, f], [a, f]])
}

/** Platform, steps, the blocks under the riders and the women. */
function ground(s: Shape) {
  const { u, back, front } = DECK, floor = oblong(-u, u, back, front)
  run(s, floor, [[0, -1.5], [0, -0.16], [0.05, -0.14], [0.05, 0]], GRANITE)
  lid(s, grown(floor, 0.05), 0, STEP)
  // Steps between the women, down to the soil; the block of the riders stands in their middle.
  for (let i = 1; i <= 4; i++) s.box(WOMEN[0].u + 1.1, -1.5, front, WOMEN[1].u - 1.1, -0.2 * i, front + 0.42 * i, STEP, 'bk')
  // Its corners are cut out twice.
  const { u: r, back: b, front: f, high } = RIDERS, c = 0.11, block = [[-r, f - 2 * c], [-r + c, f - 2 * c], [-r + c, f - c], [-r + 2 * c, f - c], [-r + 2 * c, f], [r - 2 * c, f], [r - 2 * c, f - c], [r - c, f - c], [r - c, f - 2 * c], [r, f - 2 * c], [r, b], [-r, b]] as Spot[]
  run(s, block, [[0, -1.6], [0, high - 0.02], [-0.02, high]], GRANITE)
  lid(s, grown(block, -0.02), high, STEP)
  for (const { u: m, w } of WOMEN) {
    const at = (half: number) => oblong(m - half, m + half, w - half, w + half)
    run(s, at(1.2), [[0, -1.6], [0, -0.01], [-0.03, 0.02]], GRANITE)
    run(s, at(0.95), [[0.22, 0.02], [0.22, 0.32], [0.17, 0.34], [0.14, 0.44], [0.08, 0.5], [0.05, 0.58], [0.03, 0.6], [0, 0.66]], PALE)
    lid(s, at(1.17), 0.02, STEP)
    run(s, at(0.95), [[0, 0.66], [0, 2.5]], BLOCKS)
    run(s, at(0.95), [[0, 2.5], [0.03, 2.53], [0.03, 2.59], [0.09, 2.66], [0.13, 2.7], [0.13, 2.82], [0.06, 2.86], [0.06, 2.9]], PALE)
    lid(s, at(1.01), 2.9, PALE)
  }
}

/** Up to the ledge the piers stand on: base, body in courses, cornice, the smooth block above. */
function body(s: Shape) {
  const base = broad(5.65, -5.2, 5.7, 0.35, 3.4), wall = broad(4.25, -4.5, 4.5, 0.25, 2.9), low = broad(3.75, -4, 4, 0.3, 1.95)
  run(s, base, BASE, STONE); lid(s, base, 2.26, STONE)
  run(s, wall, FOOT, BLOCKS); run(s, wall, COURSES, BLOCKS); run(s, wall, CORNICE, STONE); lid(s, grown(wall, 0.2), 5.97, STONE)
  run(s, low, [[0.1, 5.97], [0.1, 6.24], [0.06, 6.28], [0.05, 6.36], [0, 6.42]], STONE)
  run(s, low, [[0, 6.42], [-0.17, 8.1], [-0.17, 8.12], [-0.12, 8.15], [-0.12, 8.3], [-0.15, 8.35]], BLOCKS)
  lid(s, grown(low, -0.15), 8.35, STONE)
}

/** The piers: flat strips up each side with a groove between, a frieze, a cornice, a small obelisk in a bowl. */
function piers(s: Shape, side: (k: number) => void) {
  const { at, half: h } = PIER, groove: Spot[] = four([[-h, h], [-0.12, h], [-0.12, h - 0.09], [0.04, h - 0.09], [0.04, h]])
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const on = (line: Spot[]) => line.map(([u, w]): Spot => [a * at + u, b * at + w]), plain = on(oblong(-h, h, -h, h)), peak = on(oblong(-0.18, 0.18, -0.18, 0.18))
    run(s, plain, [[0.1, 8.33], [0.1, 8.5], [0.06, 8.54], [0.03, 8.62], [-0.1, 8.64]], STONE)
    run(s, on(groove), [[0, 8.6], [0, 12.42]], BLOCKS)
    run(s, plain, [[-0.1, 12.4], [0.03, 12.41], [0.03, 12.47], [0.08, 12.52], [0.1, 12.6], [0.02, 12.62], [0.02, 13.14], [0.07, 13.2], [0.09, 13.28], [0.19, 13.38], [0.22, 13.4], [0.22, 13.58], [0.17, 13.65], [0.06, 13.67], [0.06, 13.78], [0, 13.8], [0, 13.92], [-0.12, 13.96], [-0.12, 14.05]], STONE)
    lid(s, grown(plain, -0.12), 14.05, STONE)
    // Rolls of stone lie on two of its edges.
    for (const m of [-1, 1]) slab(s, Array.from({ length: 10 }, (_, i): Spot => [a * at + m * (h - 0.14) + Math.cos((i / 10) * Math.PI * 2) * 0.15, 14 + Math.sin((i / 10) * Math.PI * 2) * 0.15]), b * at - h + 0.04, b * at + h - 0.04, STONE)
    run(s, peak, [[0.02, 14.04], [0.02, 14.12], [0.1, 14.2], [0.2, 14.32], [0.22, 14.34], [0.22, 14.42], [0.06, 14.46], [0.06, 14.52], [-0.05, 15.24]], STONE)
    lid(s, grown(peak, -0.05), 15.24, STONE)
  }
  // Beside each a strip set back against the tower.
  for (const k of [0, 1, 2, 3]) { side(k); for (const m of [-1, 1]) { const u = m * (at - h - 0.07); s.box(u - 0.09, 8.35, 2.5, u + 0.09, 12.5, at + h - 0.16, STONE, 'bkt') } }
  side(0)
}

/** The tower itself, from the ledge to the block under the globe. */
function shaft(s: Shape) {
  // Every face leans a little; cut into stretches the corners stay sharp.
  const rings = [8.35, 14.2, 20.05].map((v) => ({ v, line: tower(v) })), top = tower(20.05), A = 2.29, f = 1.55, d = A - 0.16, g = 1.83
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < top.length; i++) { const [a, b] = [rings[j], rings[j + 1]], k = (i + 1) % top.length, p = (r: typeof a, m: number): P3 => [r.line[m][0], r.v, r.line[m][1]]; s.flat([p(a, i), p(a, k), p(b, k), p(b, i)], BLOCKS) }
  run(s, top, [[0, 20.05], [0.03, 20.08], [0.03, 20.15], [0.08, 20.2], [0.08, 20.3], [0.03, 20.34], [0, 20.36], [0, 21.36]], STONE)
  const crown = four([[f, A], [f, d], [g, d], [d, g], [d, f], [A, f]])
  run(s, crown, [[-0.2, 21.34], [0.05, 21.36], [0.05, 21.46], [0.1, 21.52], [0.12, 21.6], [0.2, 21.72], [0.29, 21.8], [0.29, 21.86], [0.33, 21.9], [0.33, 22.14], [0.37, 22.2], [0.37, 22.32], [0.3, 22.38], [0.1, 22.42]], STONE)
  lid(s, grown(crown, 0.1), 22.42, STONE)
  // Above the cornice a block like a cross, with a ball in each of its corners.
  run(s, oblong(-1.86, 1.86, -1.86, 1.86), [[0, 22.4], [0, 22.78], [-0.06, 22.84], [-0.16, 23.32], [-0.2, 23.34]], STONE); lid(s, oblong(-1.66, 1.66, -1.66, 1.66), 23.34, STONE)
  const cross = four([[1.12, 1.7], [1.12, 1.12]])
  run(s, cross, [[0, 23.33], [0, 23.46], [-0.06, 23.5], [-0.1, 23.94], [-0.04, 23.97], [-0.04, 24.06], [-0.08, 24.1]], STONE); lid(s, grown(cross, -0.08), 24.1, STONE)
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) s.lathe([[0.12, 23.34], [0.12, 23.4], ...Array.from({ length: 9 }, (_, i): Spot => { const t = -1.1 + (i / 8) * (Math.PI / 2 + 1.1); return [Math.max(Math.cos(t) * 0.27, 0), 23.65 + Math.sin(t) * 0.27] })], 16, STONE, a * 1.4, b * 1.4)
  s.lathe([[1.2, 24.05], [1.05, 24.9], [0.85, 25.8], [0.66, 26.5], [0.6, 27.0]], 20, HOLLOW)
  s.lathe(Array.from({ length: 21 }, (_, i): Spot => { const t = (i / 20 - 0.5) * Math.PI; return [Math.max(Math.cos(t) * 1.16, 0), 28.02 + Math.sin(t) * 1.16] }), 44, STONE)
}
/** Round the coat of arms: a frame, and a small pillar with three grooves on either side. */
function frieze(s: Shape, side: (k: number) => void) {
  for (const k of [0, 1, 2, 3]) {
    side(k)
    const w = 2.29
    for (const [a, b] of [[[-0.62, 20.42, w], [0.62, 20.42, w]], [[-0.62, 21.3, w], [0.62, 21.3, w]], [[-0.62, 20.42, w], [-0.62, 21.3, w]], [[0.62, 20.42, w], [0.62, 21.3, w]]] as [P3, P3][]) s.bar(a, b, 0.05, 0.05, STONE, [0, 0, 1], true)
    for (const m of [-1, 1]) { const u = m * 1.02; for (const g of [-1, 0, 1]) s.box(u + g * 0.13 - 0.05, 20.5, w - 0.02, u + g * 0.13 + 0.05, 21.22, w + 0.06, STONE, 'k'); s.box(u - 0.22, 20.36, w, u + 0.22, 20.5, w + 0.08, STONE, 'k').box(u - 0.22, 21.22, w, u + 0.22, 21.36, w + 0.08, STONE, 'k') }
  }
  side(0)
}

/** The front: a base of its own, a drum with the cross of the Trinitarians, a seat with wings. */
function seat(s: Shape) {
  const { w, r } = DRUM, round = (form: Spot[]) => form.map(([o, v]): Spot => [r + o, v]), turn = (line: Spot[], what = STONE) => s.lathe(line, 48, what, 0, w, 1, [0.5, 1])
  run(s, oblong(-2.15, 2.15, 4.8, 7), BASE, STONE); lid(s, oblong(-2.15, 2.15, 4.8, 7), 2.26, STONE)
  for (const m of [-1, 1]) s.box(Math.min(m * 2.15, m * 2.7), 0.5, 5, Math.max(m * 2.15, m * 2.7), 2.26, 6.35, STONE, 'bk')
  const beside = oblong(-2.08, 2.08, 4.3, 5.6)
  run(s, beside, FOOT, STONE); run(s, beside, [[0, 3.14], [0, 5.24]], STONE); run(s, beside, CORNICE, STONE); lid(s, grown(beside, 0.2), 5.97, STONE)
  turn(round([...FOOT, [0, 5.24], ...CORNICE.slice(1)])); s.lathe([[r + 0.2, 5.97], [0, 5.97]], 48, STONE, 0, w)
  s.lathe([[1.2, 5.96], [1.2, 6.2], [1.14, 6.24], [1.1, 6.32], [1.04, 6.36], [1.02, 6.42], [1.02, 6.78], [1.05, 6.81], [1.05, 6.87], [1.0, 6.9], [0, 6.9]], 44, STONE, 0, w)
  // The cross lies on the round of the drum: red upright, blue across, its arms wider at their ends.
  const on = (u: number, v: number): P3 => [u, v, w + Math.sqrt(r * r - u * u) + 0.006]
  for (const m of [-1, 1]) {
    const tall: [number, number][] = [[-0.028, 0], [0.028, 0], [0.085, m * 0.2], [-0.085, m * 0.2]], flat: [number, number][] = [[m * 0.028, -0.028], [m * 0.2, -0.085], [m * 0.2, 0.085], [m * 0.028, 0.028]]
    const put = (q: [number, number][], what = RED) => s.flat((m > 0 ? q : [...q].reverse()).map(([u, v]) => on(u, 4.98 + v)), what)
    put(tall); put(flat, BLUE)
  }
  // Wings of stone at his back, their upper edge hollowed out.
  for (const m of [-1, 1]) {
    const wing: Spot[] = [[0.95, 5.96], [1.98, 5.96], [1.98, 6.3], [1.9, 6.38], [1.8, 6.48], [1.77, 6.62], [1.77, 8.2], ...Array.from({ length: 6 }, (_, i): Spot => { const a = ((5 - i) / 5) * 1.35; return [1.78 - Math.cos(a) * 0.46 + 0.0, 8.68 - Math.sin(a) * 0.47] }), [1.27, 8.68], [0.95, 8.68]]
    slab(s, wing.map(([u, v]): Spot => [m * u, v]), 3.5, 4.55, STONE)
    s.box(Math.min(m * 0.95, m * 1.27), 5.96, 4.4, Math.max(m * 0.95, m * 1.27), 8.72, 4.95, STONE, 'bk')
  }
}

/** Where the water of the lobes runs: from the upper rim, first flat, then ever steeper; q from 0 to 1. */
const dome = (a: number, q: number, up = 0): P3 => { const t = (q * Math.PI) / 2, r = BOWL.from + (BOWL.to - BOWL.from) * Math.sin(t) + up * Math.sin(t), v = BOWL.edge + (BOWL.top - BOWL.edge) * Math.cos(t) + up * Math.cos(t); return [Math.sin(a) * r, v, BASIN.w + Math.cos(a) * r] }
/** The middle of a lobe, radians from the middle of the bowl. */
const lobe = (i: number) => ((i + 0.5) / BOWL.lobes - 0.5) * 2 * BOWL.half

/** The back, seen from there: the woman with the book, a trough like a capital, a half bowl, the great bowl of lobes, the basin. */
function fountain(s: Shape) {
  // Her pedestal, with a round block on it and rolled arms beside her.
  const block = oblong(-1.33, 1.33, 4, 5.2)
  run(s, block, [...FOOT, [0, 6.12], [0.05, 6.16], [0.05, 6.24], [0.1, 6.28], [0.1, 6.46], [0.05, 6.5]], STONE); lid(s, grown(block, 0.05), 6.5, STONE)
  s.lathe([[0.94, 6.5], [0.94, 6.62], [0.88, 6.66], [0.85, 6.72], [0.85, 6.86], [0.82, 6.9], [0, 6.9]], 36, STONE, 0, 4.42)
  for (const m of [-1, 1]) slab(s, [[3.4, 6.5], [4.75, 6.5], [4.72, 7.3], ...Array.from({ length: 10 }, (_, i): Spot => { const a = -1.9 + (i / 9) * 4.4; return [4.72 + Math.cos(a) * 0.2, 7.56 + Math.sin(a) * 0.2] }), [3.4, 7.74]], Math.min(m * 1.02, m * 1.32), Math.max(m * 1.02, m * 1.32), STONE, true)
  // A trough with a roll of ribs before it, and a spiral at each end.
  s.box(-1.2, 6.0, 5.1, 1.2, 6.26, 5.86, DAMP, 'k')
  for (let i = 0; i < 15; i++) { const u = -0.98 + (i / 14) * 1.96; s.tube([[u, 5.76, 5.3], [u, 5.8, 5.55], [u, 5.9, 5.75], [u, 6.04, 5.87], [u, 6.2, 5.88]], [0.05, 0.066, 0.072, 0.072, 0.05], i % 4 ? DAMP : MOSS, 6) }
  for (const m of [-1, 1]) {
    slab(s, Array.from({ length: 14 }, (_, i): Spot => [m * 1.2 + Math.cos((i / 14) * Math.PI * 2) * 0.2, 6.03 + Math.sin((i / 14) * Math.PI * 2) * 0.2]), 5.1, 5.9, STONE)
    s.tube(Array.from({ length: 20 }, (_, i): P3 => { const a = Math.PI / 2 - m * (i / 19) * Math.PI * 4, r = 0.19 - 0.15 * (i / 19); return [m * 1.2 + Math.cos(a) * r, 6.03 + Math.sin(a) * r, 5.905] }), 0.022, STONE, 5)
  }
  // Below it a panel with a frame, a square boss in its middle, a foot of mouldings.
  run(s, oblong(-0.8, 0.8, 4.9, 5.42), [[0.24, 3.2], [0.24, 3.36], [0.2, 3.4], [0.16, 3.5], [0.08, 3.56], [0.06, 3.64], [0, 3.7]], MOSS)
  s.box(-0.8, 3.7, 4.9, -0.42, 6, 5.42, DAMP, 'bkt').box(0.42, 3.7, 4.9, 0.8, 6, 5.42, DAMP, 'bkt').box(-0.42, 3.7, 4.9, 0.42, 4.1, 5.42, DAMP, 'bklr').box(-0.42, 5.25, 4.9, 0.42, 6, 5.42, DAMP, 'klrt').box(-0.42, 4.1, 5.2, 0.42, 5.25, 5.3, MOSS, 'bklrt')
  run(s, oblong(-0.3, 0.3, 5.2, 5.48), [[0.06, 4.24], [0.06, 5.12]], DAMP); lid(s, oblong(-0.36, 0.36, 5.2, 5.54), 5.12, DAMP); s.flat([[-0.36, 4.24, 5.2], [0.36, 4.24, 5.2], [0.36, 4.24, 5.54], [-0.36, 4.24, 5.54]], DAMP)
  s.box(-0.22, 4.4, 5.54, 0.22, 4.96, 5.6, DAMP, 'k')
  // The half bowl, fluted below, between two blocks.
  s.lathe([[0.45, 2.2], [0.6, 2.32], [0.95, 2.5], [1.3, 2.78], [1.46, 3.04], [1.52, 3.16], [1.52, 3.28], [1.46, 3.33], [1.38, 3.3], [1.34, 3.2]], 44, MOSS, 0, 5.3)
  for (let i = 0; i < 17; i++) { const a = ((i + 0.5) / 17 - 0.5) * Math.PI, p = (r: number, v: number): P3 => [Math.sin(a) * r, v, 5.3 + Math.cos(a) * r]; s.tube([p(0.62, 2.3), p(0.97, 2.48), p(1.31, 2.76), p(1.46, 3.02)], [0.04, 0.06, 0.08, 0.05], DAMP, 5) }
  s.lathe([[1.38, 3.24], [0, 3.24]], 36, POOL, 0, 5.3)
  for (const m of [-1, 1]) s.box(Math.min(m * 1.3, m * 1.78), 2.2, 4.6, Math.max(m * 1.3, m * 1.78), 3.36, 5.5, DAMP, 'bk').box(Math.min(m * 1.4, m * 3.05), 1.6, 4.8, Math.max(m * 1.4, m * 3.05), 2.72, 6.2, DAMP, 'bk')
  // Two walls sweep up to her pedestal in a hollow curve, with a band along their edge.
  for (const m of [-1, 1]) {
    const bend = Array.from({ length: 13 }, (_, i): Spot => { const a = (i / 12) * 1.36; return [m * (3.62 - 2.0 * Math.cos(a)), 5.24 - 2.0 * Math.sin(a)] })
    slab(s, [[m * 1.3, 2.2], [m * 3.42, 2.2], ...bend.slice().reverse(), [m * 1.62, 5.4], [m * 1.3, 5.4]], 4.4, 5.12, STONE)
    for (let i = 0; i + 1 < bend.length; i++) { const [a, b] = [bend[i], bend[i + 1]]; s.bar([a[0] - m * 0.05, a[1] - 0.05, 4.8], [b[0] - m * 0.05, b[1] - 0.05, 4.8], 0.8, 0.16, STONE) }
  }

  // The great bowl: a wall in the water, a hollow under the lobes, a skin of stone, and over it the water in tongues between ropes of leaves.
  const { from, top, to, edge, wall, lobes, half } = BOWL, inner = arc(wall, BASIN.w, half, 60)
  run(s, inner, [[0.12, -0.7], [0.12, 0.12], [0.05, 0.2], [0, 0.24], [0, 0.52], [0.05, 0.56], [0.05, 0.66], [0, 0.7], [0, 0.98]], DAMP, false)
  run(s, inner, [[0, 0.98], [0.2, 0.96], [0.55, 1.0], [to - wall - 0.02, edge - 0.03]], MOSS, false)
  run(s, inner, Array.from({ length: 9 }, (_, i): Spot => { const [, v, w] = dome(0, i / 8); return [w - BASIN.w - wall, v] }), MOSS, false)
  run(s, inner, [[from - wall, top], [-0.06, top + 0.02], [-0.1, 1.9]], MOSS, false)
  s.flat([...arc(wall - 0.04, BASIN.w, half, 40).map(([u, w]): P3 => [u, top - 0.08, w]), [wall - 0.04, top - 0.08, 4.9], [0.04 - wall, top - 0.08, 4.9]], POOL)
  // Where it ends a block of stone closes it against the base.
  for (const m of [-1, 1]) s.box(Math.min(m * 3.2, m * 4.12), -0.7, 5, Math.max(m * 3.2, m * 4.12), 1.92, 6.72, DAMP, 'bk')
  const step = (2 * half) / lobes
  for (let i = 0; i < lobes; i++) {
    const rows = 9, cols = 15, wide = (q: number) => step * 0.44 * (q < 0.8 ? 1 : Math.sqrt(Math.max(1 - ((q - 0.8) / 0.2) ** 2, 0.02)))
    // Rows from the edge upwards, in threads that run down side by side.
    for (let k = 0; k < cols; k++) grid(s, Array.from({ length: rows }, (_, j) => { const q = 1 - (j / (rows - 1)) ** 1.3; return [k, k + 1].map((c): P3 => dome(lobe(i) + (c / cols - 0.5) * 2 * wide(q), q, 0.02 + 0.02 * Math.cos((c / cols - 0.5) * Math.PI))) }), SHEETS[(i * 5 + k * 3 + ((i * k) % 3)) % SHEETS.length])
  }
  for (let i = 0; i <= lobes; i++) { const a = (i / lobes - 0.5) * 2 * half; s.tube([0, 0.3, 0.55, 0.75, 0.88, 0.96, 1].map((q) => dome(a, q, 0.015)), [0.06, 0.055, 0.065, 0.08, 0.1, 0.085, 0.05], i % 2 ? MOSS : DAMP, 6) }
  s.tube(arc(from - 0.03, BASIN.w, half, 60).map(([u, w]): P3 => [u, top + 0.02, w]), 0.065, MOSS, 6)

  // The basin: a rim in many steps, wider towards the ground.
  const rim = arc(BASIN.r, BASIN.w, 1.6, 72)
  run(s, rim, [[0.6, -1.6], [0.6, -0.78], [0.56, -0.73], [0.5, -0.73], [0.5, -0.6], [0.44, -0.55], [0.33, -0.5], [0.27, -0.4], [0.27, -0.3], [0.31, -0.26], [0.36, -0.24], [0.36, -0.14], [0.3, -0.08], [0.2, -0.03], [0.05, 0], [-0.38, 0], [-0.44, -0.03], [-0.48, -0.09], [-0.48, -0.8]], PALE, false)
  s.flat(arc(BASIN.inner + 0.01, BASIN.w, 1.6, 48).map(([u, w]): P3 => [u, BASIN.water, w]), POOL)
}

/** Which way each side looks: 0 the front, 1 to the left of Cervantes' eyes, 2 the back, 3 the other. */
const facing = (side: number) => MONUMENT.turn + (side * Math.PI) / 2
const before = (side: number, u: number, w: number): Spot => turned({ ...MONUMENT, turn: facing(side) }, u, w)

/** All its water, on the map: drips from the trough, from the half bowl, bubbles along the upper rim, and the fall from every lobe. */
export function water(deck: number): Jet[] {
  const at = (u: number, v: number, w: number): [number, number, number] => { const [x, z] = before(2, u, w); return [x, deck + v, z] }, out: Jet[] = [], some = (i: number) => Math.sin(i * 12.9) ** 2
  for (let i = 0; i < 14; i++) { const u = -0.9 + (i / 13) * 1.8; out.push(fall(at(u, 5.82, 5.8), at(u, 3.24, 5.95 + some(i) * 0.12), 0.1 + 0.16 * some(i), true)) }
  for (let i = 0; i < 26; i++) { const a = ((i + 0.5) / 26 - 0.5) * 2.9, s = Math.sin(a), c = Math.cos(a); out.push(fall(at(s * 1.53, 3.2, 5.3 + c * 1.53), at(s * 1.58, BOWL.top - 0.08, 5.3 + c * 1.58), 0.12 + 0.2 * some(i), true)) }
  for (let i = 0; i < BOWL.lobes; i++) {
    const a = lobe(i), p = (r: number, v: number, d = 0) => at(Math.sin(a + d) * r, v, BASIN.w + Math.cos(a + d) * r), step = BOWL.half / BOWL.lobes
    out.push({ a: p(3.18, BOWL.top - 0.06), b: p(3.24, BOWL.top - 0.08), top: 0.16 + 0.06 * some(i), share: 0.22 })
    for (let k = 0; k < 6; k++) { const d = ((k + 0.5) / 6 - 0.5) * step * 1.15; out.push(fall(p(BOWL.to + 0.02, BOWL.edge + 0.02, d), p(BOWL.to + 0.3 + 0.1 * some(i + k * 3), BASIN.water, d * 1.15), 0.3 + 0.3 * some(i * 5 + k), true)) }
    out.push(fall(p(BOWL.to + 0.02, BOWL.edge + 0.02), p(BOWL.to + 0.36, BASIN.water), 0.22))
  }
  return out
}

/** What nobody can walk on: the platform with what stands before it, and the basin. In the axes of the monument. */
const ROUND: Spot[] = arc(BASIN.r + 0.6, BASIN.w, 1.6, 24).map(([u, w]): Spot => [-u, -w])
export const OUTLINE: Spot[] = [[-DECK.u, DECK.front], [WOMEN[0].u - 1.2, 12.2], [WOMEN[0].u + 1.2, 12.2], [-RIDERS.u, 12.1], [-RIDERS.u, RIDERS.front], [RIDERS.u, RIDERS.front], [RIDERS.u, 12.1], [WOMEN[1].u - 1.2, 12.1], [WOMEN[1].u + 1.2, 12.05], [DECK.u, DECK.front], [DECK.u, DECK.back], ...ROUND, [-DECK.u, DECK.back]]
const onMap = OUTLINE.map(([u, w]) => turned(MONUMENT, u, w))
/** The platform, on the map's height. */
const deck = (land: (x: number, z: number) => number) => land(MONUMENT.x, MONUMENT.z) + DECK.high

export const monument: Thing = {
  name: 'Cervantes',
  holes: [], lamps: [],
  shut: [onMap],
  posts: fence(onMap, 0.42, true),
  room: [{ x: MONUMENT.x, z: MONUMENT.z, r: 12 }],
  build(s, land) {
    const foot = deck(land), side = (k: number) => void s.stand(MONUMENT.x, foot, MONUMENT.z, facing(k))
    side(0)
    ground(s); body(s); piers(s, side); shaft(s); frieze(s, side); seat(s)
    side(2)
    fountain(s)
    s.stand(0, 0, 0)
  },
  figures(land) {
    const foot = deck(land), out: Figure[] = []
    const put = (name: Figure['name'], of: Figure['of'], k: number, u: number, v: number, w: number, turn = 0, size = 1) => { const [x, z] = before(k, u, w); out.push({ name, x, y: foot + v, z, turn: facing(k) + turn, size, of, lit: true }) }
    put('cervantes', 'white', 0, 0, 6.9, 4.42)
    put('quixote', 'patina', 0, -0.68, RIDERS.high, 12.9); put('sancho', 'patina', 0, 0.72, RIDERS.high, 13.2)
    put('dulcinea', 'sandy', 0, WOMEN[0].u, 2.9, WOMEN[0].w - 0.25); put('aldonza', 'sandy', 0, WOMEN[1].u, 2.9, WOMEN[1].w - 0.25)
    put('gypsy', 'sandstone', 3, 0, 8.35, 2.95); put('rogues', 'sandstone', 1, 0, 8.35, 2.95)
    put('literature', 'marble', 2, 0, 6.9, 4.05)
    put('resting', 'marble', 2, -2.55, 3.3, 4.8); put('warrior', 'marble', 2, 2.55, 3.3, 4.8)
    for (const k of [0, 1, 2, 3]) put('arms', 'marble', k, 0, 20.85, 2.29, 0, 0.8)
    // Five parts of the world about the globe: two look to the front, one straight back.
    const parts = ['helm', 'plume', 'jar', 'plume', 'helm'] as const
    ;[-0.63, 0.63, 1.88, Math.PI, -1.88].forEach((a, i) => put(parts[i], 'marble', 0, Math.sin(a) * 0.72, 24.1, Math.cos(a) * 0.72, -a, 1.08))
    return out
  },
  jets: (land) => { const [x, z] = before(2, 0, BASIN.w); return [{ x, z, jets: water(deck(land)) }] },
}
