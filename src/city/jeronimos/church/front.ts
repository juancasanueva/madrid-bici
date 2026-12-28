/** The front of San Jerónimo: the gable with its rose, the great porch before it, and the carved door inside. */
import { small } from '../../../core/small'
import { dragged } from '../../cibeles/masonry'
import { bent } from '../../cibeles/palace/plan'
import { slab } from '../../espana/mould'
import { eye } from '../../espana/houses/plan'
import { ring } from '../../alcala/retiro/plan'
import { moulding, plain } from '../../oriente/opera/plan'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { band, BRICK, cap, carve, coursed, crest, DIM, FINE, FLINT, GREY, IRON, lace, LIME, LIMEWASH, outline, pier, pierced, pinnacle, pointed, window_, type Opening } from '../gothic'
import { AISLE, CHURCH, DEEP, FLOOR, shone, WEST } from './plan'

/** Half as wide as the gable between its corners, as the porch, as the opening of the porch; how far the porch stands before the wall, how thick its front is. */
const GABLE = 5, PORCH = 6.95, MOUTH = 5.5, OUT = 4.1, THICK = 0.95
/** Where the great arch begins and how high it rises; the ledge of its piers; the balustrade over it from, to; the caps of its piers; the top of the gable. */
const ARCH = { from: 10.7, rise: 2.4 }, LEDGE = 13.9, STRING = 15, RAIL = 16.55, CAPS = 19, APEX = 30.75, SHOULDER = 28.1
/** Up to here the stone of the porch is granite. */
const FOOT = 9.7
const before = (s: Shape) => s.stand(CHURCH.x, 0, CHURCH.z, CHURCH.turn)
const great = (r = MOUTH, n = small ? 12 : 26): Spot[] => bent(0, r, ARCH.from, ARCH.rise + (r - MOUTH), n)

const WOOD = paint([0.03, 0.017, 0.011], 'plain', { rough: 0.55 }), OAK = paint([0.075, 0.042, 0.026], 'plain', { rough: 0.5 }), ROSE = paint([0.03, 0.026, 0.024], 'plain', { rough: 0.5, shade: 0.2 }), CARVED = { ...FINE, tone: [0.52, 0.46, 0.375] }

/** The wall of the nave with its window, the rose and the cresting along the gable. */
function gable(s: Shape) {
  before(s)
  const tall: Opening = { c: 0, foot: 19.2, from: 21.4, r: 0.84, rise: 1.2 }
  shone(s, STRING, () => {
    before(s); pierced(s, -GABLE - 0.1, GABLE + 0.1, 14.6, 24.6, [tall], FLINT, 0.55, LIME)
    s.flat([[-GABLE - 0.1, 24.6, 0], [GABLE + 0.1, 24.6, 0], [GABLE + 0.1, SHOULDER, 0], [0, APEX, 0], [-GABLE - 0.1, SHOULDER, 0]], FLINT)
    band(s, tall, 0.55, 0.12); s.box(-1.5, 18.95, 0, 1.5, 19.2, 0.26, LIME, 'k')
    eye(s, 0, 27, 0, 1.45, 0.42, 0.2, LIME, ROSE)
    // Tracery in the rose: eight petals about a small ring.
    ring(s, 0, 27, 0.09, 0.42, 0.09, FINE); if (!small) for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; ring(s, Math.cos(a) * 0.95, 27 + Math.sin(a) * 0.95, 0.09, 0.33, 0.075, FINE, 0.33, 8); s.bar([Math.cos(a + 0.39) * 0.45, 27 + Math.sin(a + 0.39) * 0.45, 0.09], [Math.cos(a + 0.39) * 1.45, 27 + Math.sin(a + 0.39) * 1.45, 0.09], 0.06, 0.06, FINE, [0, 0, 1]) }
    for (const e of [0, 1]) { const [a, b]: [Spot, Spot] = e ? [[0, APEX], [GABLE, SHOULDER]] : [[-GABLE, SHOULDER], [0, APEX]]; lace(s, a, b, 0, 1.1); crest(s, [a[0], a[1] + 0.12], [b[0], b[1] + 0.12], 0, 0.9) }
    s.box(-0.2, APEX, -0.2, 0.2, APEX + 0.9, 0.2, FINE, 'b').box(-0.09, APEX + 0.9, -0.09, 0.09, 33.2, 0.09, FINE, 'b').box(-0.5, 32.25, -0.08, 0.5, 32.45, 0.08, FINE)
  })
  window_(s, tall, -0.5, 0.31, undefined, true, 4)
  s.tube([[0.35, APEX - 1, -1.2], [0.35, 36.6, -1.2]], 0.035, IRON, 4)
}
/** The two corners of the nave, the walls that lead from them to the piers of the porch, and those piers. */
function corners(s: Shape) {
  for (const e of [-1, 1]) {
    const at = (a: number, b: number, w0: number, w1: number) => { const [p, q] = e < 0 ? [-b, -a] : [a, b]; return { x0: WEST - w1, x1: WEST - w0, z0: CHURCH.z + p, z1: CHURCH.z + q } }
    shone(s, STRING, () => {
      pier(s, at(GABLE, 6.75, -1.6, 0.95), STRING - 0.4, 28); const spur = at(5.35, 6.7, 0.95, 2.7); pier(s, spur, LEDGE, 21.2, ['n', 's']); s.stand(0, 0, 0)
      s.flat([[spur.x0, 21.5, spur.z1], [spur.x1, 22.6, spur.z1], [spur.x1, 22.6, spur.z0], [spur.x0, 21.5, spur.z0]], LIME); s.flat([[spur.x0, 21.4, spur.z1], [spur.x1, 21.4, spur.z1], [spur.x1, 22.6, spur.z1], [spur.x0, 21.5, spur.z1]], LIME).flat([[spur.x1, 21.4, spur.z0], [spur.x0, 21.4, spur.z0], [spur.x0, 21.5, spur.z0], [spur.x1, 22.6, spur.z0]], LIME)
      const shaft = at(4.75, PORCH - 0.12, 2.25, OUT - 0.1); pier(s, shaft, LEDGE, CAPS, ['w', 'n', 's', 'e'], LIME, 0.2)
      // Two blind lights on each of its faces.
      if (!small) { before(s); for (const c of [5.3, 6.28]) { const h: Opening = { c: e * c, foot: LEDGE + 0.7, from: CAPS - 1.1, r: 0.3, rise: 0.45 }; dragged(s, outline(h, 4), [[0, OUT - 0.1], [0, OUT - 0.02], [0.09, OUT + 0.02], [0.13, OUT - 0.1]], FINE, false) } }
      const [ax, az] = [(shaft.x0 + shaft.x1) / 2, (shaft.z0 + shaft.z1) / 2]; pinnacle(s, ax, az, CAPS + 0.25, 26.6, 0.62)
      pinnacle(s, WEST + 0.28, CHURCH.z + e * 5.88, 28.25, 33.9, 0.6)
    })
    // The ledge of the piers goes round their three sides.
    cap(s, at(4.72, PORCH, 2.2, OUT), LEDGE - 0.14, 0.22)
  }
}
/** Panels of open stone between posts, with crosses on the rail. */
function balustrade(s: Shape) {
  before(s)
  const half = 4.7, n = 9, d = (half * 2) / n, w = OUT - 0.12
  moulding(s, -half, half, [[OUT - 0.02, STRING - 0.5], [OUT + 0.05, STRING - 0.4], [OUT + 0.22, STRING - 0.1], [OUT + 0.22, STRING + 0.06], [w, STRING + 0.1]], FINE, 0, 0, '')
  s.box(-half, STRING + 0.08, w - 0.1, half, STRING + 0.24, w + 0.1, FINE, 'lrb').box(-half, RAIL - 0.16, w - 0.13, half, RAIL, w + 0.13, FINE, 'lr')
  for (let i = 0; i <= n; i++) { const u = -half + d * i; s.box(u - 0.09, STRING + 0.2, w - 0.11, u + 0.09, RAIL - 0.1, w + 0.11, FINE, 'tb') }
  const v0 = STRING + 0.24, h = RAIL - 0.16 - v0
  if (small) { for (let i = 0; i < n; i++) ring(s, -half + d * (i + 0.5), v0 + h / 2, w, 0.4, 0.14, FINE, 0.42); return }
  for (let i = 0; i < n; i++) for (const e of [-1, 1]) {
    const c = -half + d * (i + 0.5) + e * d * 0.225, r = d * 0.2
    for (const o of [0.05, -0.05]) { ring(s, c, v0 + h * 0.29, w + o, r, 0.055, FINE, h * 0.25); ring(s, c, v0 + h * 0.75, w + o, r, 0.055, FINE, h * 0.21) }
    ring(s, c, v0 + h * 0.29, w, r * 0.45, 0.05, FINE); s.box(c - 0.03, v0 + h * 0.5, w - 0.05, c + 0.03, v0 + h, w + 0.05, FINE, 'tb')
  }
  crest(s, [-half + 0.2, RAIL], [half - 0.2, RAIL], w, 0.72, 1.1)
}
/** The wall of the porch with its arch and what hangs from it, the vault behind it with its ribs, the whitewashed walls. */
function porch(s: Shape) {
  before(s)
  const line = great(), top = STRING - 0.4
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [-PORCH, -MOUTH] : [MOUTH, PORCH], u = e * PORCH
    s.flat([[a, DEEP, OUT], [b, DEEP, OUT], [b, FOOT, OUT], [a, FOOT, OUT]], GREY).flat([[a, FOOT, OUT], [b, FOOT, OUT], [b, top, OUT], [a, top, OUT]], LIME); coursed(s, a, b, FOOT, LEDGE - 0.3, OUT)
    // Its outer side, and the jamb of the opening.
    const wall = (u_: number, w0: number, w1: number, v0: number, v1: number, right: boolean, what: typeof LIME) => s.flat(right ? [[u_, v0, w1], [u_, v0, w0], [u_, v1, w0], [u_, v1, w1]] : [[u_, v0, w0], [u_, v0, w1], [u_, v1, w1], [u_, v1, w0]], what)
    wall(u, 0, OUT, DEEP, FOOT, e > 0, GREY); wall(u, 0, OUT, FOOT, STRING, e > 0, LIME); wall(e * MOUTH, OUT - THICK, OUT, DEEP, FOOT, e < 0, GREY); wall(e * MOUTH, OUT - THICK, OUT, FOOT, ARCH.from, e < 0, LIME); wall(e * MOUTH, 0, OUT - THICK, DEEP, ARCH.from, e < 0, LIMEWASH)
    s.box(e < 0 ? -PORCH - 0.12 : MOUTH - 0.12, DEEP, OUT - THICK, e < 0 ? -MOUTH + 0.12 : PORCH + 0.12, FLOOR + 0.5, OUT + 0.12, GREY, 'b')
    // Slim shafts carry the arch and the ribs of the vault.
    for (const w of [OUT - 0.12, OUT - THICK - 0.12, 0.2]) for (const k of small ? [0] : [-0.1, 0.1]) s.lathe([[0.13, FLOOR], [0.13, FLOOR + 0.5], [0.07, FLOOR + 0.6], [0.07, ARCH.from - 0.45], [0.1, ARCH.from - 0.4], [0.08, ARCH.from - 0.3], [0.17, ARCH.from - 0.05], [0.17, ARCH.from + 0.08]], small ? 5 : 7, LIME, e * (MOUTH - 0.1), w + k)
  }
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]]
    s.flat([[p[0], p[1], OUT], [q[0], q[1], OUT], [q[0], top, OUT], [p[0], top, OUT]], LIME)
    for (const [w0, w1, what] of [[OUT - THICK, OUT, LIME], [0, OUT - THICK, LIMEWASH]] as const) s.flat([[p[0], p[1], w0], [q[0], q[1], w0], [q[0], q[1], w1], [p[0], p[1], w1]], what)
    s.flat([[0, ARCH.from, 0.02], [q[0], q[1], 0.02], [p[0], p[1], 0.02]], LIMEWASH)
  }
  dragged(s, line, [[0, OUT - 0.02], [0, OUT + 0.08], [0.2, OUT + 0.16], [0.3, OUT + 0.05], [0.5, OUT + 0.05], [0.58, OUT + 0.16], [0.78, OUT + 0.18], [0.85, OUT]], FINE)
  for (const e of [-1, 1]) s.box(e < 0 ? -6.5 : 5.36, ARCH.from - 0.3, OUT - 0.1, e < 0 ? -5.36 : 6.5, ARCH.from - 0.12, OUT + 0.18, FINE, 'k').box(e < 0 ? -6.42 : 5.42, ARCH.from - 0.12, OUT - 0.1, e < 0 ? -5.42 : 6.42, ARCH.from + 0.02, OUT + 0.24, FINE, 'k')
  // Lace along the arch: a drop of three leaves at every step.
  const cusps = great(MOUTH - 0.02, small ? 16 : 30)
  for (let i = 0; i + 1 < cusps.length; i++) { const [a, b] = [cusps[i], cusps[i + 1]], m: Spot = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: Spot = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], on = (t: number, k: number): Spot => [m[0] + (b[0] - a[0]) * t + n[0] * k, m[1] + (b[1] - a[1]) * t + n[1] * k]; slab(s, [on(-0.5, 0), on(-0.42, 0.16), on(-0.2, 0.15), on(-0.14, 0.3), on(0, 0.42), on(0.14, 0.3), on(0.2, 0.15), on(0.42, 0.16), on(0.5, 0)], OUT - 0.2, OUT - 0.02, FINE) }
  // Ribs across the vault, from corner to corner and along its crown.
  const deep = OUT - THICK - 0.1, vault = great(MOUTH - 0.06, small ? 10 : 20), rib = (from: number, to: number) => s.tube(vault.map(([u, v]): P3 => [u, v - 0.02, from + (to - from) * (0.5 - u / MOUTH / 2)]), 0.085, FINE, 5)
  rib(0.15, deep); rib(deep, 0.15); rib(0.12, 0.12); s.tube([[0, ARCH.from + ARCH.rise - 0.05, 0.1], [0, ARCH.from + ARCH.rise - 0.05, deep]], 0.07, FINE, 5)
  s.lathe([[0.001, 12.72], [0.2, 12.76], [0.3, 12.9], [0.2, 13.08]], 8, FINE, 0, (0.15 + deep) / 2)
  // The roof of the porch behind the balustrade, its floor, a step before it.
  s.flat([[-5.4, STRING, OUT - 0.12], [5.4, STRING, OUT - 0.12], [5.4, STRING, 0], [-5.4, STRING, 0]], DIM)
  s.flat([[-PORCH, FLOOR, OUT + 0.1], [PORCH, FLOOR, OUT + 0.1], [PORCH, FLOOR, -0.6], [-PORCH, FLOOR, -0.6]], GREY).box(-MOUTH, FLOOR - 0.5, OUT, MOUTH, FLOOR, OUT + 0.45, GREY, 'kb')
}
/** The door: a round arch in five orders, a carved field over the lintel, an ogee with a cross, slim pinnacles on both sides, two coats of arms. */
function portal(s: Shape) {
  before(s)
  const half = 1.42, lintel = 8.15, spring = 8.45, r = 1.72, n = small ? 5 : 9, w = 0.03
  plain(s, -MOUTH, MOUTH, DEEP, ARCH.from, [[-half, half, FLOOR, lintel]], LIMEWASH, 0.02)
  // Two leaves of dark wood with panels.
  s.flat([[-half, FLOOR, 0.02], [-half, FLOOR, -0.5], [-half, lintel, -0.5], [-half, lintel, 0.02]], DIM).flat([[half, FLOOR, -0.5], [half, FLOOR, 0.02], [half, lintel, 0.02], [half, lintel, -0.5]], DIM).flat([[-half, lintel, -0.5], [half, lintel, -0.5], [half, lintel, 0.02], [-half, lintel, 0.02]], DIM).flat([[-half, FLOOR, -0.5], [half, FLOOR, -0.5], [half, lintel, -0.5], [-half, lintel, -0.5]], WOOD)
  for (const e of [-1, 1]) for (let i = 0; i < (small ? 2 : 4); i++) for (const k of [0.4, 1.02]) { const h = (lintel - FLOOR) / (small ? 2 : 4); s.box(e * k - 0.26, FLOOR + h * i + 0.1, -0.5, e * k + 0.26, FLOOR + h * (i + 1) - 0.08, -0.4, OAK, 'k').box(e * k - 0.15, FLOOR + h * i + 0.21, -0.4, e * k + 0.15, FLOOR + h * (i + 1) - 0.19, -0.36, WOOD, 'k') }
  s.box(-half - 0.3, lintel, 0, half + 0.3, spring, 0.24, CARVED, 'k')
  slab(s, [...bent(0, r, spring, r, n * 2)], 0, 0.07, CARVED, false, 'k'); carve(s, 'relief_a', 0, spring + 0.12, 0.08, 1.5)
  for (let i = 0; i < 5; i++) { const k = r - 0.12 + i * 0.32, out = 0.1 + i * 0.075, h: Opening = { c: 0, foot: FLOOR, from: spring, r: k, rise: k }; dragged(s, outline(h, n), [[0, w], [0, w + out], [0.09, w + out + 0.07], [0.2, w + out + 0.02], [0.24, w + out - 0.05], [0.34, w + out - 0.02], [0.34, w]], i % 2 ? CARVED : FINE, false) }
  // The outer arch swings up to a point under a cross.
  const over = r + 1.55, swing: Spot[] = [[-over, spring], ...bent(0, over, spring, over * 0.94, n * 2).filter(([u]) => u < -0.95), [-0.62, 11.95], [-0.3, 12.35], [-0.08, 12.95]], mirror = swing.map(([u, v]): Spot => [-u, v]).reverse()
  for (const half_ of [swing, mirror]) dragged(s, half_, [[0, w], [0, w + 0.42], [0.14, w + 0.48], [0.2, w]], FINE)
  s.box(-0.14, 12.8, 0, 0.14, 13.1, 0.5, FINE, 'k').box(-0.32, 13.0, 0.1, 0.32, 13.14, 0.42, FINE)
  if (!small) for (const [k, u, v] of [[0.3, 0, 11.75], [0.17, -0.42, 11.55], [0.17, 0.42, 11.55]]) ring(s, u, v, 0.35, k, 0.07, FINE)
  if (!small) for (const e of [0, 1]) for (const [a, b] of (e ? mirror : swing).slice(2).map((p, i, all): [Spot, Spot] => [p, all[i + 1] ?? p]).filter(([p, q]) => p !== q)) s.lathe([[0.001, -0.02], [0.11, 0.05], [0.07, 0.16], [0.001, 0.24]].map(([q, y]) => [q, (a[1] + b[1]) / 2 + 0.14 + y] as const), 5, FINE, (a[0] + b[0]) / 2, 0.3)
  // Slim shafts with spires, a ledge between them, the shields.
  for (const e of [-1, 1]) {
    const u = e * 3.72
    for (const [v0, v1, h] of [[FLOOR, 8.4, 0.19], [8.4, 10.6, 0.15], [10.6, 11.9, 0.11]]) s.box(u - h, v0, 0, u + h, v1, h * 1.7, FINE, 'kb').box(u - h - 0.05, v1 - 0.16, 0, u + h + 0.05, v1, h * 1.7 + 0.05, FINE, 'k')
    s.flat([[u - 0.13, 11.9, 0.2], [u + 0.13, 11.9, 0.2], [u, 12.9, 0.08]], FINE).flat([[u + 0.13, 11.9, 0.2], [u + 0.13, 11.9, 0], [u, 12.9, 0.08]], FINE).flat([[u - 0.13, 11.9, 0], [u - 0.13, 11.9, 0.2], [u, 12.9, 0.08]], FINE)
    s.box(e < 0 ? -3.72 : 0.7, 12.3, 0, e < 0 ? -0.7 : 3.72, 12.42, 0.16, FINE, 'k'); carve(s, 'escut', e * 2.2, 11.95, 0.1, 0.52)
  }
}
/** The iron gate across the mouth of the porch, its middle open. */
function gate(s: Shape) {
  before(s)
  const w = OUT - 0.5, top = 7.15, gap = small ? 0.32 : 0.155, bars = (a: number, b: number) => { const n = Math.round((b - a) / gap); for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; s.box(u - 0.012, FLOOR, w - 0.012, u + 0.012, top, w + 0.012, IRON, 'tb').flat([[u - 0.03, top, w], [u + 0.03, top, w], [u, top + 0.16, w]], IRON, true) } for (const v of [FLOOR + 0.12, FLOOR + 1, top - 0.14]) s.box(a, v - 0.022, w - 0.02, b, v + 0.022, w + 0.02, IRON, 'lr') }
  bars(-MOUTH + 0.05, -1.5); bars(1.5, MOUTH - 0.05)
  for (const u of [-3.4, -1.5, 1.5, 3.4]) s.box(u - 0.04, FLOOR, w - 0.04, u + 0.04, top + 0.25, w + 0.04, IRON, 'b')
  // Its two leaves, folded back into the porch.
  for (const e of [-1, 1]) for (let i = 0; i < (small ? 4 : 9); i++) { const k = (i + 1) * (small ? 0.32 : 0.155); s.box(e * 1.5 - 0.012, FLOOR + 0.05, w - k - 0.012, e * 1.5 + 0.012, top, w - k + 0.012, IRON, 'tb') } for (const e of [-1, 1]) for (const v of [FLOOR + 0.12, FLOOR + 1, top - 0.14]) s.box(e * 1.5 - 0.02, v - 0.022, w - 1.42, e * 1.5 + 0.02, v + 0.022, w, IRON, 'k')
}
/** The fronts of the aisles: brick and rubble under a slope with crosses, a blind window, a pier with a pinnacle at the corner. */
function aisles(s: Shape) {
  const outside = AISLE.south - CHURCH.z + 0.1, inner = PORCH - 0.05, { top, high } = AISLE
  for (const e of [-1, 1]) {
    before(s)
    const [a, b] = e < 0 ? [-outside, -inner] : [inner, outside], [va, vb] = e < 0 ? [top + 0.2, high] : [high, top + 0.2], c = e * 8.75
    s.flat([[a, DEEP, 0], [b, DEEP, 0], [b, vb, 0], [a, va, 0]], FLINT)
    lace(s, [a, va], [b, vb], 0); crest(s, [a, va + 0.1], [b, vb + 0.1], 0, 0.85)
    s.box(c - 0.42, 12.9, 0, c + 0.42, 14.55, 0.03, LIME, 'k'); dragged(s, pointed(c, 14.55, 0.42, 0.18), [[0, 0], [0, 0.05], [0.32, 0.05], [0.32, 0]], BRICK)
    if (e > 0) { const h: Opening = { c, foot: 6.9, from: 7.7, r: 0.32, rise: 0.32 }; dragged(s, outline(h, 4), [[0, 0], [0, 0.05], [0.34, 0.05], [0.34, 0]], BRICK, false); s.box(c - 0.31, 6.9, 0, c + 0.31, 7.7, 0.02, DIM, 'k') }
    const z = e < 0 ? AISLE.north - 0.85 : AISLE.south - 1.05, block = { x0: WEST - 0.5, x1: WEST + 1.3, z0: z, z1: z + 1.9 }
    pier(s, block, DEEP, 18.3, e < 0 ? ['w', 'n', 'e', 's'] : ['w', 's', 'n', 'e']); pinnacle(s, WEST + 0.4, z + 0.95, 18.55, 24.8, 0.6)
  }
}
/** Shields over the great arch. */
const shields = (s: Shape) => { before(s); for (const e of [-1, 1]) carve(s, 'escut', e * 4.75, 13.75, OUT, 0.55) }

export function front(s: Shape) {
  gable(s); corners(s); balustrade(s); porch(s); portal(s); shields(s); aisles(s); gate(s); s.stand(0, 0, 0)
}
