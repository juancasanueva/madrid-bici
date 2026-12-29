/** The monument to Columbus: six steps out of the water, a gothic pedestal with a scene in a carved niche on each side and a herald at every corner, a steep roof of stone, a lantern of columns, and the ribbed shaft he stands on. */
import { small } from '../../core/small'
import { cell, hoop, type Opening } from '../almudena/body'
import { Carver, dragged } from '../cibeles/masonry'
import { along, coin, quad } from '../cortes/plan'
import { lid, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { turned, type Spot } from '../thing'
import { ISLAND, RISE, STREET } from './places'

const STONE = lit(paint([0.335, 0.3, 0.25], 'stone', { rough: 0.86 })), WORN = lit(paint([0.255, 0.225, 0.185], 'stone', { rough: 0.88, shade: 0.25 })), DEEP = lit(paint([0.2, 0.175, 0.145], 'stone', { rough: 0.92, shade: 0.5 }))
const STEP = lit(paint([0.2, 0.205, 0.215], 'stone', { rough: 0.62 })), INK = paint([0.09, 0.085, 0.08], 'plain', { rough: 0.8 })
/** The steps, half as wide as they are; how high each of them is; the foot of the pedestal over the street. */
const STEPS = [6.3, 5.8, 5.3, 4.8, 4.3, 3.8], HIGH = 0.25
export const FOOT = STREET + RISE + 0.2 + HIGH * (STEPS.length - 1)
/** Over the foot: the pedestal, its cornice, the parapet, the roof, the lantern, the shaft and the block he stands on. Half as wide as the pedestal is. */
export const BASE = 1.3, CORNICE = 4.72, PARAPET = 5.45, ROOF = 7.65, LANTERN = 10.45, HEAD = 15.05, HALF = 1.65
/** The niche: half as wide, its floor, where its arch begins. */
const NICHE = { half: 0.94, foot: 1.62, from: 2.95, deep: 0.46 }, WALL = 1.52
/** An arch of three lobes, the middle one higher. */
const ARCH: Opening = { c: 0, half: NICHE.half, low: () => NICHE.foot, high: (x) => { const a = Math.abs(x); return a > 0.52 ? NICHE.from + 0.42 * Math.sqrt(Math.max(1 - ((a - 0.52) / 0.42) ** 2, 0)) : NICHE.from + 0.42 + 0.44 * Math.sqrt(Math.max(1 - (x / 0.52) ** 2, 0)) } }
const square = (h: number): Spot[] => [[-h, h], [h, h], [h, -h], [-h, -h]]
/** Eight sides about the middle, the corners so far from it. */
const eight = (r: number): Spot[] => Array.from({ length: 8 }, (_, i): Spot => { const a = -Math.PI / 8 + (i * Math.PI) / 4; return [Math.sin(a) * r, Math.cos(a) * r] })
const bow = (u: number, v: number, r: number, from: number, to: number, w: number, n = 8, tall = 1): P3[] => Array.from({ length: n + 1 }, (_, i): P3 => { const a = from + ((to - from) * i) / n; return [u + Math.cos(a) * r, v + Math.sin(a) * r * tall, w] })

export const carved = new Carver()
const middle = (s: Shape, turn = 0) => s.stand(ISLAND.x, FOOT, ISLAND.z, ISLAND.turn + turn)

/** A leaf that curls out from an edge, and a cross of four leaves on a stalk. */
const leaf = (s: Shape, u: number, v: number, w: number, k: number, what: Paint) => s.lathe([[k * 0.3, v], [k * 0.75, v + k * 0.5], [k * 0.85, v + k * 1.1], [k * 0.4, v + k * 1.6], [0, v + k * 1.75]], small ? 4 : 5, what, u, w)
function cross(s: Shape, u: number, v: number, w: number, k: number, what: Paint) {
  s.lathe([[k * 0.35, v], [k * 0.3, v + k], [k * 0.95, v + k * 1.35], [k * 0.95, v + k * 1.75], [k * 0.35, v + k * 2.1], [k * 0.6, v + k * 2.6], [0, v + k * 3.2]], 4, what, u, w)
}
/** A slender turret that ends in a spire with leaves up its edges. */
function spire(s: Shape, u: number, v: number, w: number, r: number, high: number, what: Paint) {
  const shaft = v + high * 0.42, top = v + high * 0.88, n = small ? 0 : 4
  s.lathe([[r, v], [r, shaft], [r * 1.45, shaft + r * 0.3], [r * 1.45, shaft + r * 0.7], [r * 0.95, shaft + r * 0.9], [r * 0.24, top]], 4, what, u, w)
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const t = (i + 0.5) / n, a = (k * Math.PI) / 2, d = r * (0.95 - 0.71 * t) * 1.05; leaf(s, u + Math.cos(a) * d, shaft + r * 0.9 + (top - shaft - r) * t, w + Math.sin(a) * d, r * 0.34, what) }
  cross(s, u, top - r * 0.2, w, r * 0.55, what)
}
/** A sheaf of arrows; a yoke with its knot: the badges of the two who sent him. */
function arrows(s: Shape, u: number, v: number, w: number) { for (let i = -3; i <= 3; i++) { const a = i * 0.27; s.bar([u - Math.sin(a) * 0.1, v - 0.2, w], [u + Math.sin(a) * 0.26, v + 0.2 - Math.abs(i) * 0.012, w], 0.022, 0.03, STONE) } s.box(u - 0.06, v - 0.09, w, u + 0.06, v - 0.03, w + 0.03, STONE, 'k') }
function yoke(s: Shape, u: number, v: number, w: number) {
  s.tube([[u - 0.13, v + 0.2, w], [u - 0.03, v + 0.1, w], [u - 0.05, v - 0.03, w], [u + 0.05, v - 0.1, w], [u + 0.13, v - 0.21, w]], [0.03, 0.04, 0.034, 0.04, 0.03], STONE, 5)
  s.tube(bow(u + 0.06, v + 0.07, 0.11, -1, 3.4, w), 0.014, STONE, 4).tube(bow(u - 0.06, v - 0.08, 0.11, 2.2, 6.4, w), 0.014, STONE, 4)
}

/** One side of the pedestal: the niche with its scene, tracery and badges about it, bundles of thin columns at either side, a band of leaves over all of it. */
function side(s: Shape, k: number) {
  const n = small ? 12 : 24, F = HALF, tube = (line: P3[], r: number) => s.tube(line, r, STONE, small ? 4 : 5)
  middle(s, (k * Math.PI) / 2)
  cell(s, -1.2, 1.2, 1.5, 4.3, WALL, ARCH, NICHE.deep, STONE, WORN, n); quad(s, -1, 1, 1.5, 3.95, WALL - NICHE.deep, WORN)
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [-F, -1.2] : [1.2, F]; quad(s, a, b, 1.42, 4.3, F - 0.09, STONE)
    s.flat(e < 0 ? [[-1.2, 1.5, F - 0.09], [-1.2, 1.5, WALL], [-1.2, 4.3, WALL], [-1.2, 4.3, F - 0.09]] : [[1.2, 1.5, WALL], [1.2, 1.5, F - 0.09], [1.2, 4.3, F - 0.09], [1.2, 4.3, WALL]], STONE)
    for (const [u, r] of [[1.26, 0.045], [1.4, 0.03], [1.53, 0.045]] as const) { tube([[e * u, 1.5, F - 0.06], [e * u, 4.3, F - 0.06]], r); if (!small) s.lathe([[r * 2, 1.42], [r * 2, 1.7], [r * 1.5, 1.76], [r * 1.7, 1.82], [r, 1.88]], 6, STONE, e * u, F - 0.06) }
    tube([[e * 0.94, 1.62, WALL], [e * 0.94, 3, WALL]], 0.035)
    // Ribs that rise from the arch to the band of leaves, and great bows from the sides to the middle.
    tube([[e * 0.52, 3.42, WALL + 0.01], [e * 0.52, 4.3, WALL + 0.01]], 0.03); tube([[e * 1.02, 3.36, WALL + 0.01], [e * 1.02, 4.3, WALL + 0.01]], 0.03); tube([[e * 0.52, 3.42, WALL + 0.01], [e * 1.2, 3.42, WALL + 0.01]], 0.03)
    tube(Array.from({ length: 7 }, (_, i): P3 => { const t = (i / 6) * (Math.PI / 2); return [e * (1.2 - Math.sin(t) * 0.68), 3.42 + (1 - Math.cos(t)) * 0.1 + Math.sin(t) * 0.72, WALL + 0.015] }), 0.028)
    if (!small) (e < 0 ? arrows : yoke)(s, e * 0.77, 3.76, WALL + 0.02)
    // The ogee over the middle lobe, which ends in a tuft of leaves.
    tube([[e * 0.52, 3.46, WALL + 0.03], [e * 0.4, 3.74, WALL + 0.03], [e * 0.2, 3.94, WALL + 0.03], [e * 0.07, 4.04, WALL + 0.03], [0, 4.2, WALL + 0.03]], 0.034)
  }
  leaf(s, 0, 4.1, WALL + 0.03, 0.12, STONE)
  // The edge of the arch, and the lace that hangs into it.
  const edge = Array.from({ length: n + 1 }, (_, i): Spot => { const x = -Math.cos((i / n) * Math.PI) * NICHE.half; return [x, ARCH.high(x)] })
  dragged(s, edge, [[0.012, WALL], [0.012, WALL + 0.05], [0.06, WALL + 0.07], [0.1, WALL]], STONE)
  if (!small) for (let i = 0; i < 15; i++) { const x = -0.86 + (1.72 * i) / 14, v = ARCH.high(x), d = ARCH.high(x + 0.02) - ARCH.high(x - 0.02), a = Math.atan2(d, 0.04); s.tube(bow(x + Math.sin(a) * 0.01, v - 0.01, 0.075, Math.PI + a, Math.PI * 2 + a, WALL - 0.06, 5), 0.014, STONE, 4) }
  // The ledges at its foot, the band of leaves.
  s.box(-F, BASE, WALL - NICHE.deep, F, 1.42, F + 0.02, STONE, 'kblr').box(-1.24, 1.42, WALL - NICHE.deep, 1.24, 1.52, F - 0.03, STONE, 'kb').box(-1.1, 1.52, WALL - NICHE.deep, 1.1, NICHE.foot, WALL + 0.04, STONE, 'kb')
  quad(s, -F, F, 4.3, CORNICE - 0.12, F - 0.07, WORN); s.box(-F, 4.28, F - 0.1, F, 4.33, F, STONE, 'klr')
  along(-F + 0.04, F - 0.04, 0.17, (u) => { s.tube(bow(u, 4.37, 0.062, -0.2, Math.PI + 0.2, F - 0.05, 4, 2.4), 0.02, STONE, 4); if (!small) s.flat([[u - 0.03, 4.36, F - 0.06], [u + 0.03, 4.36, F - 0.06], [u, 4.5, F - 0.02]], STONE) }, 1.5)
  // The parapet: rings with a flower of four leaves in each, and a crest of lilies.
  along(-1.42, 1.42, 0.41, (u) => { hoop(s, u, 5.06, 0.155, HALF - 0.07, 0.035, 0.04, STONE, true, small ? 8 : 16); if (!small) for (let q = 0; q < 4; q++) { const a = (q * Math.PI) / 2; coin(s, u + Math.cos(a) * 0.065, 5.06 + Math.sin(a) * 0.065, HALF - 0.05, 0.05, STONE, 7) } })
  along(-1.42, 1.42, 0.3, (u) => leaf(s, u, PARAPET - 0.02, HALF - 0.1, 0.1, STONE), 1.6)
  if (k === 2) {
    // The year it was put up, cut into the stone.
    const w = 1.93, r = 0.016, at = (u: number, v: number): P3 => [u, v, w], eighty = (u: number) => s.tube(bow(u, 0.72, 0.075, 0, Math.PI * 2, w, 10), r, INK, 4).tube(bow(u, 0.54, 0.1, 0, Math.PI * 2, w, 10), r, INK, 4)
    s.tube([at(-0.46, 0.74), at(-0.38, 0.8), at(-0.38, 0.44)], r, INK, 4); eighty(-0.13); eighty(0.15); s.tube([at(0.52, 0.8), at(0.36, 0.8), at(0.35, 0.65)], r, INK, 4).tube(bow(0.42, 0.55, 0.115, 2.2, -2.3, w, 8), r, INK, 4)
  }
  carved.put(s, k % 2 ? 'caravel' : 'isabel', 0, NICHE.foot, WALL - NICHE.deep + 0.06, 0.97)
}

/** What stands at one of its corners: a buttress, a twisted column set with pearls, a herald on it, a canopy with spires over his head. */
function corner(s: Shape, k: number) {
  const D = 2.4, n = small ? 6 : 10
  middle(s, Math.PI / 4 + (k * Math.PI) / 2)
  const block = (h: number, back: number, front: number): Spot[] => [[-h, front], [h, front], [h, back], [-h, back]]
  run(s, block(0.36, 1.9, D + 0.36), [[0.05, 0], [0.05, 0.12], [0, 0.2], [0, 0.82], [0.05, 0.86], [0.05, 0.93], [-0.04, 1.02], [-0.04, 1.08]], STONE); run(s, block(0.32, 1.9, D + 0.32), [[0, 1.08], [-0.12, BASE]], STONE); lid(s, block(0.2, 1.9, D + 0.2), BASE, STONE)
  s.lathe([[0.31, 1.24], [0.31, 1.34], [0.25, 1.42], [0.25, 1.5], [0.27, 1.54], [0.19, 1.62]], 8, STONE, 0, D)
  // Its shaft is wrung like a rope.
  const rings = small ? 5 : 14, many = small ? 6 : 16
  s.skin(Array.from({ length: rings + 1 }, (_, j) => { const t = j / rings; return Array.from({ length: many }, (_, i): P3 => { const a = (i / many) * Math.PI * 2, r = 0.165 + (small ? 0 : 0.034 * Math.cos(4 * a - t * 6)); return [Math.sin(a) * r, 1.6 + t * 1.16, D + Math.cos(a) * r] }) }), STONE)
  if (!small) for (let i = 0; i < 22; i++) { const t = (i % 11) / 10.5 + 0.04, a = (i < 11 ? 0 : Math.PI / 2) + (t * 6) / 4 + Math.PI / 4; s.lathe([[0, -0.022], [0.022, 0], [0, 0.022]].map(([r, v]) => [r, 1.6 + t * 1.12 + v] as const), 4, STONE, Math.sin(a) * 0.145, D + Math.cos(a) * 0.145) }
  s.lathe([[0.18, 2.74], [0.215, 2.78], [0.215, 2.82], [0.18, 2.86], [0.2, 2.98], [0.25, 3.06], [0.23, 3.08], [0.29, 3.18], [0.29, 3.22], [0, 3.22]], 8, STONE, 0, D)
  if (!small) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; leaf(s, Math.sin(a) * 0.2, 2.88, D + Math.cos(a) * 0.2, 0.07, STONE) }
  carved.put(s, 'herald', 0, 3.26, D + 0.02, 0.86)
  // A pier behind him that carries the canopy.
  s.box(-0.2, BASE, 1.9, 0.2, 5.5, D - 0.17, STONE, 'kb')
  s.lathe([[0.04, 4.98], [0.3, 4.74]], 6, DEEP, 0, D + 0.02); s.lathe([[0.3, 4.74], [0.42, 4.7], [0.42, 4.84], [0.38, 4.9], [0.38, 5.22], [0.44, 5.28], [0.44, 5.36], [0.3, 5.44], [0.12, 5.6]], 6, STONE, 0, D + 0.02)
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * Math.PI * 2, u = Math.cos(a) * 0.4, w = D + 0.02 - Math.sin(a) * 0.4; if (w < D - 0.3) continue; if (!small) s.tube(bow(0, 0, 0.17, 0, Math.PI, 0, 5, 1.1).map(([x, y]): P3 => [u - Math.sin(a) * x, 4.72 + y, w - Math.cos(a) * x]), 0.026, STONE, 4); leaf(s, u, 5.3, w, 0.1, STONE) }
  for (const [u, w] of [[0.42, 0], [-0.42, 0], [0.22, 0.36], [-0.22, 0.36]]) spire(s, u, 4.7, D + 0.02 + w, 0.06, 1.45, STONE)
  s.lathe([[0.2, 5.4], [0.2, 5.75], [0.25, 5.8], [0.18, 5.88]], n > 6 ? 6 : 4, STONE, 0, D + 0.02); spire(s, 0, 5.8, D + 0.02, 0.11, 1.4, STONE)
}

/** The steep roof: courses of slabs that draw in from the square of the pedestal to the eight sides of the lantern, with leaves up its edges. */
function roof(s: Shape) {
  middle(s)
  const many = small ? 5 : 9, at = (t: number, v: number, more = 0): P3[] => { const h = 0.8 + 0.78 * (1 - t) ** 1.55 + more, c = 0.03 + t * (h * 0.5858 - 0.03); return ([[-h + c, h], [h - c, h], [h, h - c], [h, -h + c], [h - c, -h], [-h + c, -h], [-h, -h + c], [-h, h - c]] as Spot[]).map(([u, w]): P3 => [u, v, w]) }
  const from = PARAPET - 0.25, rise = ROOF - from
  for (let j = 0; j < many; j++) {
    const a = at(j / many, from + (rise * j) / many, 0.05), b = at((j + 1) / many, from + (rise * (j + 1)) / many - 0.015, 0.05)
    for (let i = 0; i < 8; i++) { const q = (i + 1) % 8; s.flat([a[i], a[q], b[q], b[i]], i % 2 ? WORN : STONE); }
    for (let i = 0; i < 4; i++) { const p = b[i * 2 + 1], q = b[(i * 2 + 2) % 8]; leaf(s, (p[0] + q[0]) / 2, p[1] - 0.1, (p[2] + q[2]) / 2, 0.11 - j * 0.004, STONE) }
  }
}
/** The lantern: eight bundles of columns under pointed arches about a dark core, a wreath of small round turrets with leaves over them. */
function lantern(s: Shape) {
  middle(s)
  run(s, eight(0.9), [[0, ROOF - 0.1], [0.05, ROOF], [0.05, ROOF + 0.18], [-0.02, ROOF + 0.26], [-0.02, ROOF + 0.36]], STONE); lid(s, eight(0.9), ROOF + 0.36, STONE)
  run(s, eight(0.42), [[0, ROOF + 0.3], [0, 9.75]], DEEP); lid(s, eight(0.86), 9.62, DEEP, true)
  for (let i = 0; i < 8; i++) {
    middle(s, Math.PI / 8 + (i * Math.PI) / 4); const r = 0.78, foot = ROOF + 0.36
    s.lathe([[0.15, foot], [0.15, foot + 0.12], [0.1, foot + 0.2], [0.12, foot + 0.26], [0.08, foot + 0.32]], small ? 5 : 8, STONE, 0, r)
    for (const [u, w, thick] of small ? [[0, 0, 0.09]] : [[0, 0.05, 0.058], [-0.075, -0.02, 0.045], [0.075, -0.02, 0.045]]) s.tube([[u, foot + 0.2, r + w], [u, 9.3, r + w]], thick, STONE, 6)
    s.lathe([[0.1, 9.22], [0.13, 9.28], [0.11, 9.34], [0.15, 9.5], [0.17, 9.56]], small ? 5 : 8, STONE, 0, r)
    // One of the round turrets over it.
    s.lathe([[0.14, 9.5], [0.19, 9.64], [0.19, 9.74], [0.165, 9.78], [0.165, 10.16], [0.21, 10.24], [0.21, 10.33], [0.15, LANTERN - 0.02], [0, LANTERN]], small ? 6 : 10, STONE, 0, r + 0.02)
    leaf(s, 0, LANTERN - 0.05, r + 0.06, 0.13, STONE); if (!small) for (const e of [-1, 1]) leaf(s, e * 0.12, LANTERN - 0.06, r, 0.09, STONE)
    // The arch to the next one, and a shield behind it.
    middle(s, (i * Math.PI) / 4); const w = 0.86 * Math.cos(Math.PI / 8), h = 0.86 * Math.sin(Math.PI / 8)
    cell(s, -h, h, 9.2, 9.7, w, { c: 0, half: 0.24, low: () => 9.2, high: (x) => 9.3 + 0.3 * Math.sqrt(Math.max(1 - Math.abs(x) / 0.24, 0)) }, 0.16, STONE, WORN, small ? 4 : 8)
    leaf(s, 0, LANTERN - 0.08, w + 0.02, 0.1, STONE); if (i % 2) s.box(-0.13, 8.45, 0.36, 0.13, 8.85, 0.43, WORN, 'k')
  }
  middle(s); run(s, eight(0.86), [[0, 9.7], [0.05, 9.76], [0.05, 9.84], [0, 9.9], [0, 10.16], [0.07, 10.26], [0.07, 10.36], [0, 10.4]], STONE); lid(s, eight(0.86), 10.4, STONE)
}
/** The shaft: eight ribs side by side, two rings about its foot, a wide head with eight sides, and the drum under his feet. */
function shaft(s: Shape) {
  middle(s); const per = small ? 2 : 6, many = 8 * per
  const ring = (v: number, r: number, deep = 0.075): P3[] => Array.from({ length: many }, (_, i) => { const a = (i / many) * Math.PI * 2, q = Math.abs(Math.sin(4 * a)); return [Math.sin(a) * r * (1 - deep + deep * q * 1.4), v, Math.cos(a) * r * (1 - deep + deep * q * 1.4)] })
  run(s, eight(0.62), [[0.06, 10.36], [0.06, 10.56], [0, 10.66], [0, 10.8], [-0.06, 10.9]], STONE)
  s.skin([ring(10.85, 0.56), ring(12, 0.555)], STONE).skin([ring(12, 0.55), ring(13.2, 0.535), ring(14.3, 0.52)], STONE)
  for (const v of small ? [11.95] : [11.12, 11.42, 11.95]) run(s, eight(0.555), [[0, v], [0.04, v + 0.03], [0.04, v + 0.08], [0, v + 0.12]], STONE)
  if (!small) for (let i = 0; i < 8; i++) { middle(s, Math.PI / 8 + (i * Math.PI) / 4); s.tube(bow(0, 14, 0.13, 0, Math.PI, 0.53, 5, 1.6), 0.02, STONE, 4); leaf(s, 0, 14.42, 0.6, 0.12, STONE) }
  middle(s); run(s, eight(0.54), [[0, 14.24], [0.05, 14.29], [0.05, 14.36], [0.02, 14.4], [0.05, 14.52], [0.22, 14.7], [0.3, 14.74], [0.3, 14.9], [0.26, 14.94], [0.26, HEAD]], STONE); lid(s, eight(0.83), HEAD, STONE)
  s.lathe([[0.54, HEAD], [0.54, HEAD + 0.12], [0.46, HEAD + 0.18], [0.46, HEAD + 0.3], [0, HEAD + 0.3]], small ? 10 : 20, WHITE)
  carved.put(s, 'colon', 0, HEAD + 0.36, 0, 0.95)
}
const WHITE = lit(paint([0.68, 0.665, 0.62], 'plain', { rough: 0.6 }))

export function monument(s: Shape) {
  carved.list = []
  middle(s); STEPS.forEach((h, i) => { const top = HIGH * (i - STEPS.length + 1); run(s, square(h), [[0, i ? top - HIGH : top - 0.9], [0, top - 0.03], [-0.02, top], [-0.54, top]], STEP) }); lid(s, square(3.3), 0, STEP)
  run(s, square(1.88), [[0.1, 0], [0.1, 0.1], [0.02, 0.18], [0, 1], [0.05, 1.05], [0.05, 1.12], [-0.12, 1.24], [-0.2, BASE]], STONE)
  for (let k = 0; k < 4; k++) { side(s, k); corner(s, k) }
  middle(s); run(s, square(HALF), [[-0.08, CORNICE - 0.14], [0.02, CORNICE - 0.12], [0.1, CORNICE - 0.03], [0.1, CORNICE + 0.05], [-0.07, CORNICE + 0.12], [-0.07, 5.28], [0, 5.32], [0, 5.4], [-0.06, PARAPET], [-0.24, PARAPET], [-0.24, PARAPET - 0.3]], STONE)
  roof(s); lantern(s); shaft(s); s.stand(0, 0, 0)
}
/** Its statues: white marble at the top, the grey stone of the pedestal under it. */
export const statues = (): Figure[] => carved.list.map((f): Figure => ({ ...f, of: f.name === 'colon' ? 'marble' : 'gothic', lit: true }))
export const outline = (h = STEPS[0]): Spot[] => square(h).map(([u, w]) => turned(ISLAND, u, w))
