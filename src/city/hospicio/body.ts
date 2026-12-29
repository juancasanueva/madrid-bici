/** What stands behind the front of the Hospicio: its other walls, the roofs of tiles about a strip of zinc, two towers with open arches, the chapel under its drum with eight sides and a spire of slate. */
import { low as bow } from '../cibeles/masonry'
import { SLATE } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { framed, pane } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { eaves, ridged } from '../villa/brickwork'
import { TAKEN } from './front'
import { BODY, DRUM, EIGHT, LONG, MIDDLE, TOWERS, YARD } from './places'
import { arched, both, cell, CREAM, DARK, eight, flank, hipped, hoop, lid, on, own, PINK, plain, quad, small, STONE, TOP, wall, WALL, window } from './plan'

/** Height of the towers: the band under their arches, the arches, the wall, the tip of the roof. */
export const TOWER = { foot: 17.42, spring: 19.3, half: 0.6, top: 20.9, tip: 22.9 } as const
/** The roofs: how much they rise, how far in from the wall the tiles end. */
export const RISE = 2.35, DEEP = 5.2
/** The chapel: up to where its long wall, the rooms under the drum, its gable go. */
export const CHAPEL = { nave: 9.1, ridge: 11.8, square: 10.3, gable: 8.7, point: 12.3, end: 6 } as const
/** The drum: from where, its band, its cornice; the slate over it, the lantern, the spire, the ball, the rod. */
export const DRUMMED = { band: 12.7, top: 17.3, slate: 19.5, lantern: 22.2, spire: 25.4, tip: 28.4 } as const
const LINK = 10.6, INNER = YARD[1]
const LEAD = paint([0.13, 0.145, 0.155], 'plain', { rough: 0.5, metal: 0.25 })

const L: Spot[] = [[-36.7, 0], [38.09, 0], [37.54, -49.2], [INNER, -49.05], [INNER, -LONG + 0.2], [-34.2, -LONG + 0.25]]
function walls(s: Shape) {
  const [, B, C, D, E, F, G, H, I, J] = BODY, rows = [[1.7, 3.4], [6.4, 8.2]] as (readonly [number, number])[], spread = (l: number, gap: number) => { const n = Math.round(l / gap); return Array.from({ length: n }, (_, i) => ((i + 0.5) * l) / n) }
  // The lane, that falls towards the back; the court of the school behind; the end wall on the garden.
  flank(s, B, C, -1.7, TOP, { at: spread(49.2, 4.45), rows, seed: 200, over: 0, base: 0.7 }); flank(s, C, [INNER, -49.05], -1.5, TOP, { at: [3.4, 8.7, 14, 18], rows: [[1.6, 3.7], [6.3, 8.3]], half: 0.56, seed: 230, over: 0 }); flank(s, J, BODY[0], -0.4, TOP, { at: [4.2, 10.4], rows, seed: 240, over: 0 })
  flank(s, [INNER, -49.05], D, -0.6, LINK, { at: [3, 7], rows: [[6.2, 7.7]], seed: 250 })
  // Behind the front, towards the garden: the left tower stands flush with it.
  const back = [2.6, 6.2, 27.2, 31.2]; flank(s, I, J, -0.2, TOP, { at: back, rows: [[1.7, 3.5], [6.3, 8.1]], seed: 260, over: 0 }); const at = [11.8, 15.7, 19.6]; wall(s, I, J); for (const u of at) for (const [c, d] of [[1.7, 3.5], [6.3, 8.1], [13.6, 15]]) { s.box(u - 0.62, c - 0.12, 0, u + 0.62, d + 0.12, 0.05, CREAM, 'k'); pane(s, [u - 0.5, u + 0.5, c, d], 0.055, own(u, c)); s.box(u - 0.03, c, 0.05, u + 0.03, d, 0.09, DARK, 'ktb') }
  // The chapel along the garden: blind arches on a foot of white, round windows over them; the square under the drum; what lies behind it.
  { const l = wall(s, H, I), n = 5; plain(s, 0, l, -0.4, CHAPEL.nave, [], WALL); for (let i = 0; i < n; i++) { const c = 1.9 + (i * (l - 3.8)) / (n - 1), r = 1.15; cell(s, c - 1.6, c + 1.6, 0.05, 5.1, 0.24, arched(c, r, 0.05, 3.3), 0.2, WALL, WALL, small ? 6 : 12); s.box(c - 1.6, 5.1, 0, c + 1.6, 5.2, 0.24, WALL, 'k'); both((e) => s.box(c + e * (r + 0.225) - 0.225, 0, 0, c + e * (r + 0.225) + 0.225, 1.5, 0.27, CREAM, 'k')); if (i % 2) { hoop(s, c, 6.9, 0.62, 0, 0.12, 0.05, CREAM, true, small ? 10 : 20); s.flat(Array.from({ length: 14 }, (_, k): P3 => { const a = (k / 14) * Math.PI * 2; return [c + Math.cos(a) * 0.62, 6.9 + Math.sin(a) * 0.62, 0.012] }), DARK) } } s.box(0, CHAPEL.nave - 0.5, 0, l, CHAPEL.nave - 0.34, 0.07, CREAM, 'k').box(0, CHAPEL.nave - 0.16, 0, l, CHAPEL.nave, 0.24, CREAM, 'k') }
  flank(s, [G[0], G[1]], H, -0.2, CHAPEL.nave, { band: undefined, over: 0.3, ends: 0 })
  { const split = -44.9, a: Spot = [F[0] + 0.11, split], l = flank(s, a, G, -0.4, CHAPEL.square, { band: 5, ends: 0.9, over: 0 }), c = l / 2; for (const [p, q] of [[1.6, 4.4], [5.6, 9.3]]) { framed(s, [c - 1.5, c + 1.5, p, q], 0, 0.1, 0.03, CREAM); quad(s, c - 1.5, c + 1.5, p, q, 0.012, WALL) } s.box(-0.1, CHAPEL.square - 0.34, 0, l + 0.1, CHAPEL.square, 0.3, CREAM, 'k'); flank(s, F, a, -0.4, CHAPEL.end, { at: [2.4, 6.8], rows: [[2.2, 3.4]], seed: 270, band: undefined }) }
  flank(s, E, F, -0.4, CHAPEL.end, { seed: 280, band: undefined, at: [2.2, 10.6], rows: [[1.5, 3]] }); flank(s, D, E, -0.4, CHAPEL.end, { seed: 285, band: undefined })
  // The court in the middle, seen only from the air.
  const [u0, u1, w0, w1] = YARD, ring: Spot[] = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]]; ring.forEach((a, i) => { const l = wall(s, a, ring[(i + 1) % 4]); quad(s, 0, l, 0, i === 1 ? TOP : LINK, 0, PINK); for (const u of spread(l, 3)) for (const v of [2, 6.6]) { pane(s, [u - 0.5, u + 0.5, v, v + 1.7], 0.012, own(u, i)); s.box(u - 0.62, v - 0.1, 0, u + 0.62, v, 0.06, CREAM, 'k') } })
  on(s, 0, 0); lid(s, ring.slice().reverse(), 0.05, STONE)
}
/** The cornice of plaster about the other sides, as the stone one runs along the front. */
const round = (s: Shape) => { on(s, 0, 0); run(s, [BODY[1], BODY[2], [INNER, -49.05]], [[0.05, 11.62], [0.3, 11.72], [0.42, 11.86], [0.48, 11.98], [0.5, 12.12], [-0.1, 12.16]], CREAM, false); run(s, [BODY[8], BODY[9], BODY[0]], [[0.05, 11.62], [0.3, 11.72], [0.42, 11.86], [0.48, 11.98], [0.5, 12.12], [-0.1, 12.16]], CREAM, false) }

function roofs(s: Shape) {
  const deep = DEEP, mid = -LONG / 2, seam = 1.75; hipped(s, L, TOP + 0.05, RISE, deep, 0.68, [{ long: 'u', from: -30.5, to: 31.5, a: mid - seam, b: mid + seam }, { long: 'w', from: -43.8, to: -9.4, a: 23.7, b: 32.3 }], [MIDDLE - TAKEN, MIDDLE + TAKEN])
  hipped(s, [[8.7, -LONG + 0.4], [INNER + 0.4, -LONG + 0.4], [INNER + 0.4, YARD[3]], [8.7, YARD[3]]], LINK, 1.5, 3.2, 0.4, []); hipped(s, [[9.4, YARD[2]], [INNER + 0.4, YARD[2]], [INNER + 0.4, -48.9], [9.4, -48.9]], LINK, 1.9, 4.3, 0.4, [])
  // Dormers towards the back and the lane.
  on(s, 0, 0); for (const u of [22, 26.4, 30.8]) dormer(s, u, -47.1, Math.PI); for (const w of [-22, -30, -38]) dormer(s, 35.9, w, Math.PI / 2)
}
function dormer(s: Shape, u: number, w: number, turn: number) {
  on(s, u, w, turn); const v = TOP + 0.45; s.box(-0.7, v - 0.3, -2, 0.7, v + 1, 0, CREAM, 'kb'); pane(s, [-0.48, 0.48, v + 0.12, v + 0.86], 0.01, own(u, w)); s.box(-0.03, v + 0.12, 0, 0.03, v + 0.86, 0.04, DARK, 'ktb'); slab(s, [[-0.95, v + 0.98], [0.95, v + 0.98], [0, v + 1.42]], -2.6, 0.18, LEAD)
}

function tower(s: Shape, [u0, u1, w1, w0]: readonly number[], flush: boolean) {
  const { foot, spring, half, top, tip } = TOWER, line: Spot[] = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]], low = TOP - 0.2
  line.forEach((a, i) => {
    const l = wall(s, a, line[(i + 1) % 4]), n = i % 2 ? 3 : 5, near = l / n; plain(s, 0, l, i === 2 && flush ? TOP - 0.6 : low, foot, [], PINK)
    for (let k = 0; k < n; k++) { const c = (k + 0.5) * near; cell(s, c - near / 2, c + near / 2, foot, top, 0, arched(c, half, foot, spring), 0.55, PINK, CREAM, small ? 6 : 12); quad(s, c - half, c + half, foot, spring + half, -0.55, DARK); hoop(s, c, spring, half, 0, 0.16, 0.06, CREAM, false, small ? 8 : 16); s.box(c - 0.03, foot, -0.5, c + 0.03, spring + half, -0.44, DARK, 'ktb') }
    for (let k = 0; k <= n; k++) { const [a, b] = [k ? (k - 0.5) * near + half : 0, k < n ? (k + 0.5) * near - half : l]; s.box(a, spring - 0.14, 0, b, spring + 0.04, 0.08, CREAM, k && k < n ? 'k' : 'k') }
    s.box(-0.04, foot - 0.36, 0, l + 0.04, foot, 0.09, CREAM, 'k'); for (const [p, q] of [[0, 0.32], [l - 0.32, l]]) s.box(p, low + 2.2, 0, q, foot - 0.36, 0.03, CREAM, 'ktb'); s.box(0, low + 2, 0, l, low + 2.7, 0.03, CREAM, 'kb'); s.box(0, top - 0.42, 0, l, top - 0.3, 0.06, CREAM, 'k'); eaves(s, 0, l, top, 0.75, small ? 1.2 : 0.42)
  })
  hipped(s, line, top + 0.04, tip - top, (w1 - w0) / 2 - 0.05, 0.82)
}

function chapel(s: Shape) {
  const { nave, ridge, square, gable, point, end } = CHAPEL; ridged(s, [-0.5, -34.6, 9.2, -LONG + 0.2], nave + 0.02, ridge, 'w', 0.45, [0, 0.1])
  hipped(s, [[-3.7, -34.55], [10.9, -34.55], [10.9, -44.9], [-3.7, -44.9]], square, 0.95, 1.7, 0.45, [])
  // The gable at its end with a round light; the low rooms before it with two small arches under a gable of their own.
  const w = -49.02, [a, b] = [9.7, -0.3], l = wall(s, [a, w], [b, w]), c = l / 2; s.flat([[0, end, 0], [l, end, 0], [l, gable, 0], [c, point, 0], [0, gable, 0]], WALL); hoop(s, c, 10.1, 0.48, 0, 0.16, 0.06, CREAM, true, 18); s.flat(Array.from({ length: 14 }, (_, k): P3 => { const t = (k / 14) * Math.PI * 2; return [c + Math.cos(t) * 0.48, 10.1 + Math.sin(t) * 0.48, 0.012] }), DARK)
  both((e) => s.bar([c + e * (l / 2 + 0.3), gable - 0.05, 0.08], [c, point + 0.12, 0.08], 0.4, 0.3, CREAM)); s.box(-0.3, gable - 0.42, 0, l + 0.3, gable - 0.12, 0.2, CREAM, 'k'); on(s, 0, 0); ridged(s, [b, w, a, -44.9], gable, point, 'w', 0.4, [0.24, 0]); wall(s, [b, w], [b, -44.9]); quad(s, 0, 4.12, end, gable + 0.1, 0, WALL)
  hipped(s, [[8.6, -45], [8.57, -54.47], [-3.83, -54.34], [-3.75, -45]], end, 2.1, 4.6, 0.45, []); wall(s, [7.2, -53.9], [2.2, -53.9]); s.flat([[0, end - 0.1, 0], [5, end - 0.1, 0], [5, 7.4, 0], [2.5, 8.7, 0], [0, 7.4, 0]], WALL); both((e) => { s.bar([2.5 + e * 2.75, 7.3, 0.06], [2.5, 8.8, 0.06], 0.4, 0.2, CREAM); const m = 2.5 + e * 0.62; quad(s, m - 0.36, m + 0.36, 6.4, 7.3, 0.012, DARK); s.flat(bow(m, 7.3, 0.36, 0.34, 8).map(([x, y]): P3 => [x, y, 0.012]), DARK); framed(s, [m - 0.36, m + 0.36, 6.4, 7.3], 0, 0.1, 0.04, CREAM) }); slab(s, [[-0.25, 7.36], [2.5, 8.86], [5.25, 7.36], [5.25, 7.5], [2.5, 9.02], [-0.25, 7.5]], -3.2, 0.24, LEAD)
}

function drum(s: Shape) {
  const { band, top, slate, lantern, spire, tip } = DRUMMED, r = EIGHT - 0.35, side = 2 * r * Math.tan(Math.PI / 8), h = side / 2, ring = (far: number): Spot[] => Array.from({ length: 8 }, (_, k): Spot => { const a = ((k - 0.5) * Math.PI) / 4, q = far / Math.cos(Math.PI / 8); return [DRUM[0] + Math.sin(a) * q, DRUM[1] + Math.cos(a) * q] })
  eight(s, DRUM, r, (k) => {
    plain(s, -h, h, CHAPEL.square - 0.4, band, [], WALL); both((e) => s.box(e > 0 ? h - 0.72 : -h, CHAPEL.square - 0.4, 0, e > 0 ? h : 0.72 - h, band - 0.4, 0.06, CREAM, 'kb')); if (k % 2 === 0) s.box(-0.7, 11.1, 0, 0.7, 11.8, 0.02, DARK, 'k')
    const hole = [-0.72, 0.72, 13.5, 15.4]; plain(s, -h, h, band, top, [hole], WALL); if (k % 2) quad(s, -0.72, 0.72, 13.5, 15.4, -0.12, WALL); else window(s, hole, 300 + k, 0.2, 0, CREAM); framed(s, hole, 0, 0.42, 0.09, CREAM)
    // Flat strips at the corners and beside the window, up to a beam of their own.
    both((e) => { s.box(e > 0 ? h - 0.5 : -h, band, 0, e > 0 ? h : 0.5 - h, top - 0.45, 0.16, CREAM, 'k'); s.box(e * 1.36 - 0.22, band, 0, e * 1.36 + 0.22, top - 1.1, 0.12, CREAM, 'k') }); s.box(-1.75, top - 1.1, 0, 1.75, top - 0.85, 0.24, CREAM, 'k')
  })
  on(s, 0, 0); const line = ring(r); run(s, line, [[0.06, band - 0.42], [0.08, band - 0.22], [0.26, band - 0.1], [0.28, band + 0.06], [0, band + 0.14]], CREAM); run(s, line, [[0.16, top - 0.5], [0.2, top - 0.36], [0.2, top - 0.2], [0.5, top - 0.06], [0.56, top + 0.08], [-0.2, top + 0.14]], CREAM)
  // Slate up to the lantern, the lantern of eight sides in slate, a hat, a spire that draws in, a ball and a rod.
  const cone = (from: number, v0: number, to: number, v1: number) => { const a = ring(from), b = ring(to); a.forEach((p, k) => { const q = a[(k + 1) % 8], c = b[(k + 1) % 8], d = b[k]; s.flat([[p[0], v0, p[1]], [q[0], v0, q[1]], [c[0], v1, c[1]], [d[0], v1, d[1]]], SLATE); s.bar([p[0], v0 + 0.03, p[1]], [d[0], v1 + 0.03, d[1]], 0.12, 0.07, LEAD) }) }
  cone(r + 0.5, top + 0.12, 1.25, slate); cone(1.25, slate, 1.12, slate + 0.5); run(s, ring(1.15), [[0, slate + 0.45], [0.18, slate + 0.5], [0.18, slate + 0.62], [0, slate + 0.7]], LEAD); eight(s, DRUM, 0.92, () => { quad(s, -0.382, 0.382, slate + 0.6, lantern, 0, SLATE); s.box(-0.24, slate + 0.95, 0, 0.24, lantern - 0.42, 0.05, DARK, 'k') }); on(s, 0, 0)
  run(s, ring(0.92), [[0, lantern - 0.3], [0.1, lantern - 0.2], [0.34, lantern - 0.06], [0.36, lantern + 0.08], [0, lantern + 0.24]], LEAD); on(s, ...DRUM); s.lathe([[0.95, lantern + 0.18], [0.62, lantern + 0.42], [0.62, lantern + 0.72], [0.74, lantern + 0.76], [0.74, lantern + 0.88], [0.44, lantern + 1.02], [0.26, lantern + 1.9], [0.15, spire - 0.35], [0.06, spire - 0.2]], small ? 6 : 8, SLATE)
  s.lathe([[0.05, spire - 0.2], [0.05, spire - 0.05], [0.2, spire + 0.02], [0.27, spire + 0.24], [0.2, spire + 0.44], [0.04, spire + 0.52], [0.03, tip - 0.3], [0.05, tip - 0.25], [0, tip]], small ? 7 : 12, LEAD)
}

export function body(s: Shape) { walls(s); round(s); roofs(s); tower(s, TOWERS[0], true); tower(s, TOWERS[1], false); chapel(s); drum(s); on(s, 0, 0) }

