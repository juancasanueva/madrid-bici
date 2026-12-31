/** The pavilion that Juan de Villanueva built for the plants of warm countries: in its middle a front the colour of brick dust with a great arch between two pairs of Tuscan columns, to both sides long low wings of granite columns with glass between them, everything under old clay tiles. Behind it a second house, higher up the slope. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { teeth } from '../cortes/plan'
import { lid, oblong, run, slab } from '../espana/mould'
import { glass, pierced, pointed } from '../jeronimos/gothic'
import { lantern, lit, ring } from '../mayor/arcades'
import { DARK as DIM, glazed, LIVELY } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { ORIGIN } from './places'
import { block, both, DARK, fine, GRANITE, on, PALE, placed, SHADED, SMOOTH, WEST, WORN, type Ground } from './plan'
import { tuscan } from './gates'
import { hipped, ridge, slope } from './tiles'

/** Its middle on the front, and how it is turned: a runs to the south along the front, b out of it. */
export const PAVILION = { u: 145.85, w: -1.3, turn: WEST - 0.0151 } as const
const DUST = lit(paint([0.4, 0.2, 0.125], 'plain', { rough: 0.9 })), CREAM = lit(paint([0.53, 0.45, 0.31], 'plain', { rough: 0.9 })), BRONZE = paint([0.04, 0.036, 0.032], 'plain', { rough: 0.45, metal: 0.35 }), WOOD = paint([0.09, 0.05, 0.028], 'plain', { rough: 0.6 }), GLOW = paint([1, 0.78, 0.5], 'lamp', { glow: 1.3 })
/** Heights over the walk before it. */
const P = { step: 0.42, sill: 1.16, beam: 4.3, frieze: 4.72, cornice: 4.98, eaves: 5.2, ridge: 7.25, head: 5.32, band: 5.68, top: 6.35, apex: 8.55 } as const
const HALF = 5.1, DEEP = 9.2, OUT = 0.6, COLUMN = { a: [2.65, 4.15], b: 1.62, r: 0.37 } as const, ARCH = { r: 1.5, from: 3.42 } as const
/** The wings: from the middle to their ends, how many bays. */
const WINGS = [{ e: -1, end: 48.75, bays: 13 }, { e: 1, end: 50.1, bays: 13 }] as const
/** The house behind: where it lies in the same axes, up to where its walls go. */
const REAR = { a0: -29, a1: 28.9, b0: -29, b1: -16.5, eaves: 6.55, ridge: 9.3 } as const
/** Where lanterns hang under the beam. */
const LIGHTS = [-3.4, 3.4] as const
const p = (a: number, b: number): Spot => placed(PAVILION.u, PAVILION.w, PAVILION.turn, a, b)

/** The beam, the frieze and the cornice of the wings, and of the middle. */
const LOW: Spot[] = [[0, P.beam], [0, P.beam + 0.16], [0.03, P.beam + 0.17], [0.03, P.frieze - 0.06], [0.08, P.frieze - 0.04], [0.08, P.frieze], [0.01, P.frieze + 0.02], [0.01, P.cornice - 0.04], [0.1, P.cornice], [0.34, P.cornice + 0.03], [0.34, P.cornice + 0.12], [0.44, P.eaves - 0.03], [0.44, P.eaves]]
const TALL: Spot[] = [[0, P.head], [0, P.head + 0.17], [0.03, P.head + 0.18], [0.03, P.band - 0.06], [0.08, P.band - 0.04], [0.08, P.band + 0.01], [0, P.band + 0.03], [0, P.top - 0.33], [0.1, P.top - 0.28], [0.36, P.top - 0.25], [0.36, P.top - 0.12], [0.44, P.top - 0.06], [0.48, P.top]]

function middle(s: Shape, y: number, ground: Ground) {
  const [ca, cb] = COLUMN.a, b = COLUMN.b, w = OUT, hole = { c: 0, foot: P.step, from: ARCH.from, r: ARCH.r, rise: ARCH.r }
  // The terrace before it: three steps on both sides, a ramp up to the door.
  const front = 2.5, edge = HALF + 0.1; s.box(-edge, -0.7, w - 0.2, edge, P.step, front, SMOOTH, 'kb')
  both((e) => { for (let i = 1; i <= 2; i++) block(s, e * edge, e * (edge + i * 0.34), -0.7, P.step - i * 0.14, front, SMOOTH, 'kb', w) })
  s.flat([[-1.5, 0.01, front + 3.4], [1.5, 0.01, front + 3.4], [1.5, P.step + 0.01, front], [-1.5, P.step + 0.01, front]], WORN); both((e) => { const line: P3[] = [[e * 1.5, -0.3, front + 3.4], [e * 1.5, -0.3, front], [e * 1.5, P.step + 0.01, front], [e * 1.5, 0.01, front + 3.4]]; s.flat(e > 0 ? line : line.slice().reverse(), WORN) })
  pierced(s, -HALF, HALF, P.step - 0.3, P.top, [hole], DUST, 0.5, PALE, w); ring(s, 0, ARCH.r, ARCH.from, 0.32, w, 0.09, PALE, fine(20))
  // Flat pillars behind the columns and beside the arch, the band where that begins.
  both((e) => { for (const [a0, a1] of [[1.62, 2.02], [2.42, 2.9], [3.9, HALF + 0.04]]) block(s, e * a0, e * a1, P.step, P.head, w + 0.09, PALE, 'kb', w); block(s, e * (ARCH.r - 0.04), e * 2.42, ARCH.from - 0.24, ARCH.from, w + 0.16, PALE, '', w - 0.1); block(s, e * ARCH.r, e * HALF, P.step, P.step + 0.5, w + 0.13, SMOOTH, 'kb', w) })
  // Glass in the arch, a door of wood under it.
  glass(s, hole, w - 0.5, LIVELY); const back = w - 0.5
  dragged(s, pointed(0, ARCH.from, ARCH.r, ARCH.r, fine(16)), [[0.02, back], [0.02, back + 0.1], [-0.1, back + 0.1], [-0.1, back]], WOOD, false); both((e) => block(s, e * (ARCH.r - 0.1), e * ARCH.r, P.step, ARCH.from, back + 0.1, WOOD, 'kb', back))
  s.box(-ARCH.r, ARCH.from - 0.08, back, ARCH.r, ARCH.from + 0.08, back + 0.12, WOOD, 'klr'); for (const a of [-0.8, 0.8]) s.box(a - 0.05, P.step, back, a + 0.05, ARCH.from, back + 0.1, WOOD, 'kb')
  for (let i = 1; i < 6; i++) { const t = (i / 6) * Math.PI; s.bar([Math.cos(t) * 0.45, ARCH.from + Math.sin(t) * 0.45, back + 0.03], [Math.cos(t) * (ARCH.r - 0.06), ARCH.from + Math.sin(t) * (ARCH.r - 0.06), back + 0.03], 0.05, 0.05, WOOD) }
  for (const [a0, a1] of [[-0.74, -0.03], [0.03, 0.74]]) { s.box(a0, P.step, back, a1, 2.95, back + 0.07, WOOD, 'kb'); for (const [v0, v1] of [[0.62, 1.3], [1.45, 2.8]]) s.box(a0 + 0.12, v0, back + 0.07, a1 - 0.12, v1, back + 0.085, BRONZE, 'kb') }
  // Two pairs of columns, and over each pair the beam comes forward.
  both((e) => { for (const a of COLUMN.a) tuscan(s, e * a, b, P.step, P.head, COLUMN.r) })
  const near = ca - 0.44, far = cb + 0.44, reach = b + 0.42, line: Spot[] = [[-HALF, w - 1.2], [-HALF, w + 0.09], [-far, w + 0.09], [-far, reach], [-near, reach], [-near, w + 0.09], [near, w + 0.09], [near, reach], [far, reach], [far, w + 0.09], [HALF, w + 0.09], [HALF, w - 1.2]]
  run(s, line, TALL, SMOOTH, false)
  both((e) => {
    const box: Spot[] = e > 0 ? [[near, w], [near, reach], [far, reach], [far, w]] : [[-far, w], [-far, reach], [-near, reach], [-near, w]]; lid(s, box, P.head, SHADED, true)
    const o = 0.36, wide: Spot[] = box.map(([a, c], i) => [a + (i === 0 || i === 1 ? -o : o), c + (i === 1 || i === 2 ? o : 0)]); lid(s, wide, P.top - 0.25, SHADED, true)
    // Brackets under its cornice, and a little roof of tiles that leans on the wall.
    for (const [c0, c1] of [[e * near, e * far]]) teeth(s, Math.min(c0, c1), Math.max(c0, c1), P.band + 0.32, P.top - 0.25, reach - 0.01, reach + 0.3, 0.36, SMOOTH)
    const [a0, a1] = [Math.min(e * near, e * far) - 0.55, Math.max(e * near, e * far) + 0.55]; slope(s, [a0, P.top + 0.02, reach + 0.55], [a1, P.top + 0.02, reach + 0.55], [a0, P.top + 0.62, w], [a1, P.top + 0.62, w], e); s.flat([[a0, P.top + 0.02, w], [a0, P.top + 0.02, reach + 0.55], [a0, P.top + 0.62, w]], SMOOTH).flat([[a1, P.top + 0.02, reach + 0.55], [a1, P.top + 0.02, w], [a1, P.top + 0.62, w]], SMOOTH)
  })
  lid(s, [[-HALF - 0.4, w - 1.2], [-HALF - 0.4, w + 0.5], [HALF + 0.4, w + 0.5], [HALF + 0.4, w - 1.2]], P.top - 0.25, SHADED, true); teeth(s, -near + 0.5, near - 0.5, P.band + 0.32, P.top - 0.25, w + 0.08, w + 0.38, 0.36, SMOOTH)
  // The gable: its field, its slopes; tiles from there back to the house behind, over walls of cream plaster.
  const tip = P.apex, end = HALF + 0.5; slab(s, [[-end + 0.1, P.top], [end - 0.1, P.top], [0, tip - 0.12]], w - 0.3, w, DUST, false, 'k')
  dragged(s, [[-end, P.top], [0, tip - 0.36], [end, P.top]], ([[-0.06, 0], [-0.06, 0.1], [0.02, 0.13], [0.02, 0.34], [0.1, 0.38], [0.2, 0.46], [0.28, 0.5], [0.3, 0.44], [0.3, 0]] as const).map(([o, c]) => [o, w + c] as const), SMOOTH)
  const back_ = REAR.b1 - 6, eaves = P.top + 0.05, over = end + 0.12; slope(s, [over, eaves, w + 0.55], [over, eaves, back_], [0, tip, w + 0.55], [0, tip, back_], 2); slope(s, [-over, eaves, back_], [-over, eaves, w + 0.55], [0, tip, back_], [0, tip, w + 0.55], 4); ridge(s, [0, tip, w + 0.55], [0, tip, back_])
  both((e) => {
    const x = e * HALF, rear = REAR.b1, foot = Math.min(...[-3, -10, -16].map((c) => ground(...p(e * (HALF + 0.6), c)))) - y - 0.6
    s.flat(e > 0 ? [[x, foot, w - 0.3], [x, foot, rear], [x, eaves, rear], [x, eaves, w - 0.3]] : [[x, foot, rear], [x, foot, w - 0.3], [x, eaves, w - 0.3], [x, eaves, rear]], CREAM)
    s.box(Math.min(x, x + e * 0.5), P.top - 0.12, rear, Math.max(x, x + e * 0.5), P.top + 0.04, w - 0.6, SMOOTH, 'fk'); s.box(Math.min(x, x + e * 0.4), P.top - 0.3, rear, Math.max(x, x + e * 0.4), P.top - 0.12, w - 0.6, SMOOTH, 'fk')
  })
  for (const a of LIGHTS) lantern(s, a, 3.62, 1.0, 0.5, 0.9)
}

/** One wing, seen from its front: columns on a sill of granite, glass in bronze between them. */
function wing(s: Shape, { e, end, bays }: (typeof WINGS)[number], y: number, ground: Ground) {
  const from = HALF, corner = 0.95, [a0, a1] = [Math.min(e * from, e * end), Math.max(e * from, e * end)], step = (end - from - corner) / bays, set = -0.3, wall = -0.82
  // The last pillar, square and plain; the sill, with a block under every column.
  block(s, e * (end - corner), e * end, -0.8, P.beam, 0.06, GRANITE, 'kb', wall - 0.2)
  s.box(a0, -0.8, wall, a1, P.sill - 0.14, 0, GRANITE, 'kbtlr').box(a0, P.sill - 0.14, wall, a1, P.sill, 0.05, SMOOTH, 'kblr').box(a0, -0.8, 0, a1, 0.2, 0.06, SMOOTH, 'kblr')
  for (let i = 0; i < bays; i++) {
    const c = e * (from + step * i), d = e * (from + step * (i + 1)), [u0, u1] = [Math.min(c, d), Math.max(c, d)], lively = (i * 7 + (e > 0 ? 3 : 0)) % 5 < 3
    block(s, d - 0.38, d + 0.38, -0.8, P.sill - 0.1, 0.09, SMOOTH, 'kb', -0.05); block(s, d - 0.42, d + 0.42, P.sill - 0.14, P.sill + 0.02, 0.13, SMOOTH, 'kb', -0.6)
    tuscan(s, d, set, P.sill + 0.02, P.beam, 0.29, SMOOTH, fine(16))
    glazed(s, [u0, u1, P.sill, P.beam], wall, lively ? LIVELY : DIM, small ? 2 : 4, small ? [0.5] : [0.33, 0.67], 0.06, BRONZE)
  }
  s.flat([[a0, P.beam, wall], [a1, P.beam, wall], [a1, P.beam, 0], [a0, P.beam, 0]], SHADED)
  // Beam and cornice go round the end; there and behind the walls are of cream plaster.
  const line: Spot[] = e > 0 ? [[from, 0], [end, 0], [end, -DEEP]] : [[-end, -DEEP], [-end, 0], [-from, 0]]; run(s, line, LOW, SMOOTH, false)
  const x = e * end, side = (b0: number, b1: number, v0: number, v1: number) => s.flat(e > 0 ? [[x, v0, b1], [x, v0, b0], [x, v1, b0], [x, v1, b1]] : [[x, v0, b0], [x, v0, b1], [x, v1, b1], [x, v1, b0]], CREAM); side(-DEEP, wall - 0.2, -1, P.beam)
  s.box(Math.min(x, x + e * 0.05), -1, -DEEP, Math.max(x, x + e * 0.05), 0.75, wall - 0.2, SMOOTH, 'b'); s.box(Math.min(x, x + e * 0.06), -1, -DEEP, Math.max(x, x + e * 0.06), P.beam, -DEEP + 0.6, SMOOTH, 'b')
  // A round window high in the end wall.
  const disc = (r: number, o: number, what: typeof PALE) => s.flat(Array.from({ length: fine(20) }, (_, i): P3 => { const t = (i / fine(20)) * Math.PI * 2; return [x + e * o, 3 + Math.sin(t) * r, -DEEP / 2 + Math.cos(t) * r * -e] }), what); disc(0.78, 0.03, PALE); disc(0.58, 0.045, DARK)
  // Tiles; panes set into the slope that looks to the hill.
  const eaves = P.eaves + 0.02, box = [e > 0 ? from - 0.3 : -end - 0.5, e > 0 ? end + 0.5 : -from + 0.3, -DEEP - 0.5, 0.5] as const; hipped(s, box, eaves, P.ridge, { left: e < 0, right: e > 0 }, e + 3)
  const h = (box[3] - box[2]) / 2, mid = (box[3] + box[2]) / 2, over = (b: number) => eaves + (P.ridge - eaves) * ((b - box[2]) / h), many = 10
  for (let i = 0; i < many; i++) {
    const c = e * (from + 3.4 + (i * (end - from - 11.4)) / (many - 1)), [u0, u1] = [c - 1.35, c + 1.35], b0 = mid - 2.9, b1 = mid - 0.12, up = 0.24, q = (a: number, b: number, l: number): P3 => [a, over(b) + l, b]
    s.flat([q(u1, b0, up), q(u0, b0, up), q(u0, b1, up), q(u1, b1, up)], paint([0.1, 0.14, 0.16], 'plain', { rough: 0.12, metal: 0.4 })); for (let k = 0; k <= 4; k++) { const a = u0 + ((u1 - u0) * k) / 4; s.bar(q(a, b0, up), q(a, b1, up), 0.06, 0.08, LEAD_) } for (const b of [b0, (b0 + b1) / 2, b1]) s.bar(q(u0, b, up), q(u1, b, up), 0.06, 0.08, LEAD_)
    s.flat([q(u1, b0, -0.1), q(u0, b0, -0.1), q(u0, b0, up), q(u1, b0, up)], LEAD_); for (const [a, k] of [[u0, -1], [u1, 1]]) s.flat(k > 0 ? [q(a, b1, -0.1), q(a, b0, -0.1), q(a, b0, up), q(a, b1, up)] : [q(a, b0, -0.1), q(a, b1, -0.1), q(a, b1, up), q(a, b0, up)], LEAD_)
  }
  // Behind: a row of round arches with glass.
  const [bx, bz] = p(0, -DEEP); s.stand(bx, y, bz, ORIGIN.turn + PAVILION.turn + Math.PI)
  const foot = Math.min(...[10, 25, 42].map((a) => ground(...p(e * a, -DEEP - 0.8)))) - y, [r0, r1] = [-a1, -a0], n = 9, holes = Array.from({ length: n }, (_, i) => ({ c: r0 + ((i + 0.5) * (r1 - r0)) / n, foot: foot + 0.12, from: foot + 2, r: 0.8, rise: 0.8 }))
  pierced(s, r0, r1, foot - 0.6, P.beam + 0.1, holes, CREAM, 0.3, PALE); run(s, [[r0, 0], [r1, 0]], [[0, P.beam + 0.1], [0.06, P.beam + 0.14], [0.06, P.beam + 0.4], [0.2, P.eaves - 0.2], [0.4, P.eaves - 0.12], [0.42, P.eaves]], SMOOTH, false)
  holes.forEach((hole, i) => { glass(s, hole, -0.3, i % 3 ? DIM : LIVELY); ring(s, hole.c, hole.r, hole.from, 0.16, 0, 0.04, PALE, fine(10)); s.box(hole.c - 0.04, hole.foot, -0.3, hole.c + 0.04, hole.from + 0.75, -0.24, BRONZE, 'kb').box(hole.c - 0.8, hole.from - 0.04, -0.3, hole.c + 0.8, hole.from + 0.04, -0.24, BRONZE, 'klr') })
}
const LEAD_ = paint([0.3, 0.32, 0.33], 'plain', { rough: 0.45, metal: 0.4 })

/** The house behind, with a lantern where the two roofs meet. */
function rear(s: Shape, y: number, ground: Ground) {
  const { a0, a1, b0, b1, eaves } = REAR, line = oblong(a0, a1, b0, b1), low = Math.min(...[-20, 0, 20].map((a) => ground(...p(a, b1 + 1.2)))) - y - 0.8
  run(s, line, [[0.05, low], [0.05, low + 1.6], [0, low + 1.65], [0, eaves - 0.55]], CREAM); run(s, line, [[0, eaves - 0.55], [0.05, eaves - 0.5], [0.05, eaves - 0.36], [0.2, eaves - 0.28], [0.36, eaves - 0.24], [0.4, eaves - 0.04], [0.42, eaves]], SMOOTH); lid(s, [[a0 - 0.4, b1 + 0.4], [a1 + 0.4, b1 + 0.4], [a1 + 0.4, b0 - 0.4], [a0 - 0.4, b0 - 0.4]], eaves - 0.2, SHADED, true)
  hipped(s, [a0 - 0.5, a1 + 0.5, b0 - 0.5, b1 + 0.5], eaves + 0.02, REAR.ridge, { left: true, right: true }, 5)
  // Tall windows to the yard on both sides of the passage.
  for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const c = e * (8 + i * 3.7), hole = [c - 0.75, c + 0.75, low + 1.7, low + 4.3]; s.box(hole[0] - 0.16, hole[2] - 0.12, b1, hole[1] + 0.16, hole[3] + 0.16, b1 + 0.05, PALE, 'k'); glazed(s, hole, b1 + 0.06, i % 2 ? DIM : LIVELY, 2, [0.4, 0.75], 0.05, BRONZE) }
  const n = 8, r = 0.95, foot = REAR.ridge - 1.4, h = foot + 2.3, b = b1 - 5.6; s.lathe([[r + 0.1, foot], [r + 0.1, h - 1.35], [r + 0.2, h - 1.3], [r + 0.2, h - 1.2], [r, h - 1.18]], n, PALE, 0, b); s.lathe([[r - 0.08, h - 1.18], [r - 0.08, h - 0.1]], n, GLOW, 0, b); for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; s.bar([Math.cos(t) * r, h - 1.2, b + Math.sin(t) * r], [Math.cos(t) * r, h - 0.1, b + Math.sin(t) * r], 0.12, 0.12, PALE, [Math.cos(t), 0, Math.sin(t)]) }
  s.lathe([[r, h - 0.12], [r + 0.22, h - 0.05], [r + 0.22, h + 0.06], [0.12, h + 0.62], [0.1, h + 0.8], [0.16, h + 0.9], [0, h + 1.06]], n, LEAD_, 0, b)
}

export const pavilion = (lies: Ground): Thing => {
  const lamps = LIGHTS.map((a) => p(a, 1)), high = 3.62
  return {
    name: 'Villanueva pavilion', holes: [], closed: true,
    posts: [...[-1, 1].flatMap((e) => [...COLUMN.a.map((a) => p(e * a, COLUMN.b)), p(e * (HALF - 0.4), 1), p(e * (HALF + 0.3), 1.4)].map(([x, z]) => ({ x, z, r: 0.55 }))), ...[-1.2, 0, 1.2].map((a) => { const [x, z] = p(a, 0.9); return { x, z, r: 0.7 } })],
    room: [-4, 0, 4].map((a) => { const [x, z] = p(a, 2.4); return { x, z, r: 3 } }),
    lamps: lamps.map(([x, z]) => ({ x, z, high, power: 0.55, tone: [1, 0.76, 0.48], reach: 15 })), halos: lamps.map(([x, z]) => ({ x, y: lies(...p(0, 5)) + high - 0.25, z, r: 0.6, tone: [0.62, 0.42, 0.19] })),
    build(s, ground) {
      const y = ground(...p(0, 4)); on(s, PAVILION.u, PAVILION.w, y, PAVILION.turn); middle(s, y, ground)
      for (const w of WINGS) { on(s, PAVILION.u, PAVILION.w, y, PAVILION.turn); wing(s, w, y, ground) }
      on(s, PAVILION.u, PAVILION.w, y, PAVILION.turn); rear(s, y, ground); s.stand(0, 0, 0)
    },
  }
}
