/** The tower of San Ginés: old brick without any ornament, bells in cages of iron high up on all four sides, a roof of slate that bends inwards, a square lantern, a spire, a gilt ball and a cross with a vane. Beside it the dome of the chapel under its sheets of lead. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { bell, bow, DARK, fine, GOLD, IRON, LEAD, SLATE } from '../encarnacion/plan'
import { run } from '../espana/mould'
import { plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { octagon } from '../stand'
import { DOME, HOUSES } from './places'
import { ball, block, both, caged, CREAM, DEEP, eight, footed, iron, OLD, on, RED, wall } from './plan'

/** The tower: its middle, where its bricks end, its eaves, the ledge under its lantern, the lantern's cornice, the foot and the point of the spire, the ball, the tip of the cross. */
export const TOWER = { u: 20.97, w: -19.62, bricks: 34, eaves: 34.85, ledge: 39.9, head: 43.4, spire: 43.95, point: 51.3, ball: 51.85, r: 0.47, cross: 56.7, half: 1.35 } as const
/** The openings of the bells: half as wide, sill, where their arch springs; their cages: half as wide, from, to, how far they stand out. The small caged windows one over another on the Calle de Bordadores. */
export const BELLS = { half: 0.72, sill: 29.9, spring: 31.75 } as const, CAGES = { half: 1.4, from: 29, to: 32.85, out: 0.75 } as const, SLITS = [[4.4, 6.3], [9.4, 11.4], [16, 18.1], [22.1, 24.4]] as const
/** The dome: the drum's top, the dome's top, lantern, cap, spike, ball, cross; half as wide as the lantern. */
export const CUPOLA = { drum: 16.5, r: 3.05, top: 19.45, lantern: 22.15, cap: 23.2, spike: 25.55, ball: 25.9, cross: 28.8, half: 1.05 } as const

const RING = HOUSES.tower.ring as Spot[]
/** The corners of the tower drawn out or in from its middle until they lie so far from it as told, measured along a side. */
const about = (half: number): Spot[] => RING.map(([u, w]) => [TOWER.u + Math.sign(u - TOWER.u) * half, TOWER.w + Math.sign(w - TOWER.w) * half])
const grown = (by: number): Spot[] => RING.map(([u, w]) => [u + Math.sign(u - TOWER.u) * by, w + Math.sign(w - TOWER.w) * by])
/** Four slopes of slate from one square up to the next, strips of lead along their edges. */
function sloped(s: Shape, rings: [Spot[], number][]) { for (let i = 0; i + 1 < rings.length; i++) { const [[a, v0], [b, v1]] = [rings[i], rings[i + 1]]; for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; s.flat([[a[k][0], v0, a[k][1]], [a[j][0], v0, a[j][1]], [b[j][0], v1, b[j][1]], [b[k][0], v1, b[k][1]]], SLATE); s.bar([a[k][0], v0 + 0.03, a[k][1]], [b[k][0], v1 + 0.03, b[k][1]], 0.16, 0.05, LEAD) } } }

function walls(s: Shape) {
  const { half, sill, spring } = BELLS, { bricks: top } = TOWER
  RING.forEach((a, i) => {
    const l = wall(s, a, RING[(i + 1) % 4]), c = l / 2, west = i === 1, slits = west ? SLITS.map(([v0, v1]) => [c - 0.6, c + 0.4, v0 + 0.1, v1 - 0.12]) : [], n = fine(12), line = bow(c, spring, half, n, 0)
    plain(s, 0, l, DEEP, top, [...slits, [c - half, c + half, sill, spring + half]], OLD); line.slice(0, -1).forEach((p, k) => { const q = line[k + 1]; s.flat([p, q, [q[0], spring + half, 0], [p[0], spring + half, 0]], OLD); s.flat([[p[0], p[1], -0.7], [q[0], q[1], -0.7], q, p], OLD) })
    reveal(s, [c - half, c + half, sill, spring], 0, 0.7, OLD); quad(s, c - half, c + half, sill, spring + half, -1.6, DARK); s.flat([[c - half, sill, -0.7], [c + half, sill, -0.7], [c + half, sill, -1.6], [c - half, sill, -1.6]], OLD); bell(s, c, spring - 0.95, -0.72, 0.82); s.box(c - half, spring - 0.02, -0.82, c + half, spring + 0.16, -0.6, IRON)
    slits.forEach((h, k) => caged(s, h, 60 + k, { rim: 0, arch: false })); block(s, c - 1.5, c + 1.5, spring + half + 0.42, spring + half + 0.52, 0.05, OLD); if (west) footed(s, 0, l, 2.3)
    // A cage of iron before the bell, carried by four struts.
    const { half: h, from, to, out } = CAGES, bars = (put: (t: number) => void, wide: number) => { const m = Math.max(2, Math.round(wide / (small ? 0.45 : 0.2))); for (let k = 0; k <= m; k++) put(k / m) }
    bars((t) => { const u = c - h + 2 * h * t; s.box(u - 0.018, from, out - 0.018, u + 0.018, to, out + 0.018, IRON, 'tb'); s.box(u - 0.018, from - 0.02, 0, u + 0.018, from + 0.02, out, IRON, 'k') }, 2 * h); both((e) => bars((t) => s.box(c + e * h - 0.018, from, out * t - 0.018, c + e * h + 0.018, to, out * t + 0.018, IRON, 'tb'), out))
    for (let k = 0; k <= 6; k++) { const v = from + ((to - from) * k) / 6; s.box(c - h, v - 0.022, out - 0.022, c + h, v + 0.022, out + 0.022, IRON); both((e) => s.box(c + e * h - 0.022, v - 0.022, 0, c + e * h + 0.022, v + 0.022, out, IRON, 'k')) } for (const t of [-1, -0.34, 0.34, 1]) s.bar([c + t * h, from - 1.05, 0.02], [c + t * h, from, out], 0.045, 0.045, IRON)
  })
  on(s, 0, 0); const v = top; run(s, RING, [[0, v - 0.02], [0.07, v], [0.07, v + 0.16], [0.16, v + 0.18], [0.16, v + 0.32], [0.27, v + 0.36], [0.27, v + 0.5], [0.4, v + 0.58], [0.46, v + 0.7], [0.58, v + 0.72], [0.6, v + 0.84], [0, v + 0.86]], RED)
}
function slate(s: Shape) {
  on(s, 0, 0); const { u, w, eaves, ledge, head, spire, point, half } = TOWER, out = 0.62, bend = small ? [0, 0.3, 0.65, 1] : [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1], wide = 3.45 + out, inner = half + 0.12
  sloped(s, bend.map((t): [Spot[], number] => { const k = (1 - t) ** 1.55; return [t ? about(inner + (wide - inner) * k) : grown(out), eaves + (ledge - eaves) * t] }))
  // A small dormer in every slope, a ball on its gable.
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, r = 2.55; on(s, u + Math.sin(a) * r, w + Math.cos(a) * r, a); s.box(-0.34, 37.3, -1.1, 0.34, 38.35, 0, SLATE, 'kb'); quad(s, -0.22, 0.22, 37.45, 38.25, 0.012, DARK); s.flat([[-0.34, 38.35, 0], [0.34, 38.35, 0], [0, 38.78, 0]], SLATE); for (const e of [-1, 1]) s.flat((e > 0 ? [[0.44, 38.28, 0.08], [0.44, 38.28, -1.1], [0, 38.84, -1.1], [0, 38.84, 0.08]] : [[-0.44, 38.28, -1.1], [-0.44, 38.28, 0.08], [0, 38.84, 0.08], [0, 38.84, -1.1]]) as P3[], LEAD); ball(s, 0, 38.98, 0, 0.13, LEAD) }
  on(s, 0, 0); const box = about(half); run(s, about(half), [[0.1, ledge - 0.05], [0.3, ledge], [0.32, ledge + 0.1], [0.04, ledge + 0.22]], LEAD); for (let k = 0; k < 4; k++) { const l = wall(s, box[k], box[(k + 1) % 4]); quad(s, 0, l, ledge, head, 0, SLATE); for (const [a, b, c, d] of [[0, 0.2, ledge, head], [l - 0.2, l, ledge, head], [0.2, l - 0.2, head - 0.25, head], [0.2, l - 0.2, ledge + 0.1, ledge + 0.35]]) s.box(a, c, 0, b, d, 0.06, LEAD, 'k'); if (!small) s.box(0.55, ledge + 0.75, 0, l - 0.55, head - 0.6, 0.04, SLATE, 'k') }
  on(s, 0, 0); run(s, box, [[0.05, head - 0.02], [0.14, head + 0.06], [0.3, head + 0.14], [0.5, head + 0.24], [0.58, head + 0.4], [0.62, spire], [0, spire + 0.02]], LEAD); sloped(s, [[about(half + 0.6), spire], [about(1.32), spire + 0.55], [about(1.02), spire + 1.25], [about(0.05), point]])
  ball(s, u, TOWER.ball, w, TOWER.r, GOLD); iron(s, u, TOWER.ball + 0.4, w, TOWER.cross - TOWER.ball - 0.4, true)
}
/** The dome over the chapel: eight sides of brick, lead in eight bent sheets, a lantern of pale plaster, a cap, a ball and a cross. */
function dome(s: Shape) {
  const { u, w, r } = DOME, { drum, r: wide, top, lantern: head, cap, spike, ball: up, cross, half } = CUPOLA, far = r * Math.cos(Math.PI / 8) - 0.12, ring = octagon(far).map(([a, b]): Spot => [u + a, w + b]), side = 2 * far * Math.tan(Math.PI / 8)
  eight(s, [u, w], far, () => { quad(s, -side / 2, side / 2, 11.9, drum - 0.3, 0, RED); if (!small) s.box(-side / 2, 13.6, 0, side / 2, 13.75, 0.06, RED, 'klr') }); on(s, 0, 0); run(s, ring, [[0, drum - 0.55], [0.08, drum - 0.52], [0.08, drum - 0.38], [0.2, drum - 0.34], [0.2, drum - 0.2], [0.34, drum - 0.16], [0.36, drum], [-0.3, drum + 0.03]], RED)
  const steps = fine(12), line = Array.from({ length: steps + 1 }, (_, i): Spot => { const a = (i / steps) * Math.PI * 0.5; return [half + 0.18 + (wide - half - 0.18) * Math.cos(a), drum + 0.12 + (top - drum - 0.12) * Math.sin(a) ** 0.92] }); s.lathe([[wide + 0.12, drum], [wide + 0.08, drum + 0.14], ...line], small ? 16 : 40, LEAD, u, w)
  for (let k = 0; k < (small ? 8 : 16); k++) { const a = ((k + 0.5) * Math.PI) / (small ? 4 : 8); s.tube(line.map(([x, y]): P3 => [u + Math.sin(a) * (x + 0.01), y, w + Math.cos(a) * (x + 0.01)]), 0.045, LEAD, 4) }
  // The lantern: a post at every edge, an opening between two of them, scrolls of lead at its foot.
  const f = half * Math.cos(Math.PI / 8), b = 2 * f * Math.tan(Math.PI / 8); s.lathe([[half + 0.3, top - 0.05], [half + 0.24, top + 0.22], [half + 0.06, top + 0.3]], 16, LEAD, u, w)
  eight(s, [u, w], f, (k) => { const hole = [-0.15, 0.15, top + 0.75, head - 0.5]; plain(s, -b / 2, b / 2, top, head, [hole], CREAM); reveal(s, hole, 0, 0.16, CREAM); quad(s, hole[0], hole[1], hole[2], hole[3], -0.16, DARK); for (const e of [-1, 1]) s.box(e * (b / 2 - 0.07) - 0.07, top + 0.3, 0, e * (b / 2 - 0.07) + 0.07, head - 0.3, 0.05, CREAM, 'k'); if (k % 2 === 0) s.tube([[0, top + 0.85, 0.04], [0, top + 0.66, 0.24], [0, top + 0.36, 0.3], [0, top + 0.1, 0.52]], 0.075, LEAD, 5) })
  on(s, 0, 0); const small_ = octagon(f).map(([a, c]): Spot => [u + a, w + c]); run(s, small_, [[0, head - 0.3], [0.06, head - 0.28], [0.06, head - 0.18], [0.16, head - 0.1], [0.2, head], [0, head + 0.02]], CREAM); s.lathe([[half + 0.16, head], [half * 0.92, head + 0.35], [half * 0.62, head + 0.72], [0.34, cap - 0.12], [0.3, cap], [0.36, cap + 0.05], [0.36, cap + 0.14], [0.24, cap + 0.2], [0.13, cap + 0.9], [0.05, spike], [0.05, up - 0.2]], small ? 8 : 16, LEAD, u, w); ball(s, u, up, w, 0.31, GOLD); iron(s, u, up + 0.25, w, cross - up - 0.25, true)
}
export function tower(s: Shape) { walls(s); slate(s); dome(s); on(s, 0, 0) }

