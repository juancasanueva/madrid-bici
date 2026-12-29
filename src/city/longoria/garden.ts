/** What the streets hardly see of the Palacio Longoria: its garden side with a bow in the middle and a round pavilion at each end, the high wing under a gallery of glass, the terraces and the dome of glass over the stairs. */
import { grown, lid, run } from '../espana/mould'
import { plain } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { BACK, LEFT, RIGHT, WING } from './places'
import { ROOFS } from './fronts'
import { DEEP, drum, FLAT, FRAME, filled, FLOOR, low, on, own, paint, quad, reveal, ring, small, STONE, sunk, TILES, wall } from './plan'

/** The terraces, the roof of the rooms along the garden, the walls and the top of the high wing, its gallery. */
export const TERRACE = 10.5, ROOMS = 9.2, WALLS = 13.3, GALLERY = [13.45, 15.1, 15.75] as const, BOX = 15.2
/** The dome of glass over the stairs, the bow towards the garden, the pavilions at its ends; how wide the square block at the end of the high wing is. */
export const DOME = { u: 0, w: -12.4, r: 3.75, top: 13.7 } as const, BOW = { u: -0.33, w: -17.4, r: 4.45, top: 10.4 } as const, PAVILIONS = [{ u: 12.4, w: -29, r: 3.1 }, { u: -12.4, w: -28.7, r: 3.2 }] as const, BLOCK = 5.1

const GLASS = paint([0.17, 0.225, 0.215], 'plain', { rough: 0.22, metal: 0.2 }), PALE = paint([0.52, 0.53, 0.49], 'plain', { rough: 0.6 }), ZINC = paint([0.2, 0.27, 0.235], 'plain', { rough: 0.5, metal: 0.25 })
const lerp = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], far = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Goes round the head of a wall: a cornice that ends in a low parapet. */
const cap = (s: Shape, line: Spot[], v: number, closed: boolean, up = 0.5) => run(s, line, [[0, v - 0.6], [0.06, v - 0.55], [0.1, v - 0.3], [0.32, v - 0.08], [0.45, v], [0.45, v + 0.12], [0.08, v + 0.16], [0.08, v + up], [-0.18, v + up], [-0.18, v - 0.1]], STONE, closed)

/** The rooms along the garden: windows with bowed heads over wide ones, a field of small tiles under each. */
function rooms(s: Shape) {
  for (const line of [[BACK[2], BACK[3], BACK[4]], [BACK[9], BACK[10]]]) {
    for (let i = 0; i + 1 < line.length; i++) {
      const long = wall(s, line[i], line[i + 1]), n = Math.max(1, Math.round(long / 3.1)), d = long / n
      for (let k = 0; k < n; k++) { const c = (k + 0.5) * d; low(s, k * d, (k + 1) * d, DEEP, 4.4, c, 1.16, 0.5, 3.6, own(c, i + 40)); low(s, k * d, (k + 1) * d, 4.4, ROOMS - 0.5, c, 0.72, 5.6, 8, own(c, i + 50)); quad(s, c - 0.5, c + 0.5, 4.75, 5.25, 0.015, TILES); if (!small) s.lathe([[0.16, 0], [0.13, 0.3], [0.11, 2.9], [0.2, 3.5], [0.26, 3.9]], 9, STONE, k * d, 0.2) }
      run(s, [[0, 0], [long, 0]], [[0, 4.05], [0.3, 4.2], [0.34, 4.4], [0, 4.5]], STONE, false)
    }
    cap(s, (on(s, 0, 0), line), ROOMS, false)
  }
  // Ends of it that stand against the neighbours.
  for (const [a, b] of [[BACK[0], BACK[1]], [BACK[1], BACK[2]], [BACK[10], BACK[11]]]) { const long = wall(s, a, b); quad(s, 0, long, DEEP, ROOMS + 0.5, 0, STONE) }
  on(s, 0, 0); lid(s, [WING[3], BACK[1], BACK[2], BACK[3], BACK[4], WING[2]].reverse() as Spot[], ROOMS - 0.05, FLAT); lid(s, [BACK[9], BACK[10], BACK[11], INNER[0]], ROOMS - 0.05, FLAT)
}
/** Where the walls over those rooms go, on the side of the Calle de Pelayo. */
export const INNER: Spot[] = [[-3.44, -15.93], [-16.92, -27.57]]

/** The bow in the middle: three doors, three windows, a terrace behind a balustrade. */
function bow(s: Shape) {
  const { u, w, r, top } = BOW, ways = [-1, 0, 1].map((k) => k * 0.92), end = 2.1 * r, base = () => on(s, u, w, Math.PI)
  base(); drum(s, r, -end, end, DEEP, top, ways.flatMap((a) => [[a * r - 0.85, a * r + 0.85, 0.3, 3.5], [a * r - 0.75, a * r + 0.75, FLOOR[1], 8.4]]), STONE)
  for (const [i, a] of ways.entries()) for (const [half, foot, head] of [[0.85, 0.3, 3.5], [0.75, FLOOR[1], 8.4]] as const) { const q = r - sunk(half, r), t = Math.PI + a; on(s, u + Math.sin(t) * q, w + Math.cos(t) * q, t); reveal(s, [-half, half, foot, head], 0, 0.4, STONE); filled(s, [-half, half, foot, head], -0.4, own(i, foot), foot < 1 ? 0.05 : 0.3) }
  base(); const line = ring(r, -end, end, small ? 18 : 40); run(s, line, [[0, 4.0], [0.3, 4.3], [0.42, 4.7], [0.42, FLOOR[1] - 0.05], [0, FLOOR[1]]], STONE, false)
  run(s, line, [[0, top - 0.6], [0.1, top - 0.4], [0.4, top - 0.12], [0.55, top], [0.55, top + 0.14], [0.1, top + 0.16]], STONE, false); lid(s, ring(r + 0.12, -Math.PI * r, Math.PI * r, 24).slice(0, -1), top + 0.15, FLAT)
  run(s, line, [[0.42, top + 0.78], [0.42, top + 0.92], [0.18, top + 0.92], [0.18, top + 0.78], [0.42, top + 0.78]], STONE, false); const n = small ? 14 : 44; for (let i = 0; i <= n; i++) { const a = -2.1 + (4.2 * i) / n; s.tube([[Math.sin(a) * (r + 0.3), top + 0.14, Math.cos(a) * (r + 0.3)], [Math.sin(a) * (r + 0.3), top + 0.8, Math.cos(a) * (r + 0.3)]], 0.06, STONE, small ? 3 : 5) }
}
/** A round pavilion on three columns, a low roof of zinc with a ring of small windows. */
function pavilion(s: Shape, { u, w, r }: { u: number; w: number; r: number }) {
  const ways = [-1, 0, 1].map((k) => k * 0.62), end = Math.PI * r, base = () => on(s, u, w, Math.PI)
  base(); drum(s, r, -end, end, 4.4, 8.5, ways.map((a) => [a * r - 0.66, a * r + 0.66, 5.5, 7.8]), STONE); s.lathe([[0.3, 3.3], [1.4, 3.5], [r - 0.35, 4.0], [r + 0.08, 4.3], [r + 0.08, 4.5]], small ? 14 : 30, STONE)
  for (const [i, a] of ways.entries()) { const q = r - sunk(0.66, r), t = Math.PI + a; on(s, u + Math.sin(t) * q, w + Math.cos(t) * q, t); reveal(s, [-0.66, 0.66, 5.5, 7.8], 0, 0.3, STONE); filled(s, [-0.66, 0.66, 5.5, 7.8], -0.3, own(i, u), 0.12) }
  base(); for (const a of [-0.9, 0, 0.9]) s.lathe([[0.2, -1], [0.17, 0.4], [0.13, 2.8], [0.3, 3.7]], small ? 6 : 10, STONE, Math.sin(a) * (r - 0.5), Math.cos(a) * (r - 0.5))
  const k = small ? 16 : 32; s.lathe([[r, 8.2], [r + 0.1, 8.4], [r + 0.42, 8.62], [r + 0.5, 8.7], [r + 0.5, 8.82]], k, STONE).lathe([[r + 0.5, 8.82], [r, 9.1], [r - 0.5, 9.3], [r - 0.62, 9.36]], k, ZINC).lathe([[r - 0.62, 9.3], [r - 0.62, 9.62]], k, FRAME).lathe([[r - 0.5, 9.6], [r - 0.55, 9.72], [r - 1.4, 10.02], [0.4, 10.25], [0, 10.27]], k, ZINC)
}
/** The high wing: small square windows, on it a square block with a point at each corner and a long gallery of glass. */
function wing(s: Shape) {
  const line = [WING[1], WING[0], WING[3], WING[2]], t = (a: Spot, b: Spot, d: number) => lerp(a, b, d / far(a, b)), mid: Spot[] = [t(WING[1], WING[0], BLOCK), t(WING[2], WING[3], BLOCK)]
  for (let i = 0; i < 4; i++) { const long = wall(s, line[i], line[(i + 1) % 4]), n = i === 2 ? 6 : 0, holes = Array.from({ length: n }, (_, k) => { const c = ((k + 0.5) * long) / n; return [c - 0.5, c + 0.5, 10.4, 11.8] }); plain(s, 0, long, i === 2 ? ROOMS - 0.1 : TERRACE - 0.1, WALLS, holes, STONE); for (const h of holes) { reveal(s, h, 0, 0.3, STONE); filled(s, h, -0.3, own(h[0], 60), 0.2) } }
  on(s, 0, 0); cap(s, line, WALLS, true, 0.15)
  // The gallery: a low house of glass between pale ribs.
  const g = grown([mid[0], WING[0], WING[3], mid[1]], -0.25), long = far(g[0], g[1]), n = small ? 5 : 14, [v0, v1, v2] = GALLERY, ridge: Spot[] = [lerp(g[0], g[3], 0.5), lerp(g[1], g[2], 0.5)]
  run(s, g, [[0, WALLS], [0, v0]], PALE); run(s, g, [[-0.04, v0], [-0.04, v1]], GLASS); lid(s, line, WALLS + 0.02, FLAT)
  for (const [a, b, r0, r1] of [[g[0], g[1], ridge[0], ridge[1]], [g[2], g[3], ridge[1], ridge[0]]]) { s.flat([[a[0], v1, a[1]], [b[0], v1, b[1]], [r1[0], v2, r1[1]], [r0[0], v2, r0[1]]], GLASS); for (let i = 0; i <= n; i++) { const p = lerp(a, b, i / n), q = lerp(r0, r1, i / n); s.tube([[p[0], v0, p[1]], [p[0], v1, p[1]], [q[0], v2 + 0.02, q[1]]], 0.045, PALE, small ? 3 : 4) } }
  for (const [a, b, c] of [[g[1], g[2], ridge[1]], [g[3], g[0], ridge[0]]]) s.flat([[a[0], v1, a[1]], [b[0], v1, b[1]], [c[0], v2, c[1]]], GLASS); for (const v of small ? [v1] : [v0, (v0 + v1) / 2, v1]) for (const [a, b] of [[g[0], g[1]], [g[2], g[3]]]) s.tube([[a[0], v, a[1]], [b[0], v, b[1]]], 0.05, PALE, 4); if (long < 5) throw new Error('no room for the gallery')
  // The block.
  const box: Spot[] = [WING[1], mid[0], mid[1], WING[2]]; run(s, box, [[-0.05, WALLS], [-0.05, BOX - 0.4], [0.02, BOX - 0.38], [0.1, BOX - 0.2], [0.35, BOX], [0.35, BOX + 0.12], [-0.1, BOX + 0.15]], STONE); lid(s, box, BOX + 0.14, FLAT)
  for (const p of grown(box, -0.1)) s.lathe([[0.17, BOX + 0.12], [0.2, BOX + 0.3], [0.12, BOX + 0.38], [0.19, BOX + 0.62], [0.13, BOX + 0.85], [0.05, BOX + 1.1], [0, BOX + 1.32]], small ? 5 : 8, STONE, ...p)
}
/** The dome over the stairs: glass between ribs, on a low ring of stone. */
function dome(s: Shape) {
  const { u, w, r, top } = DOME, n = small ? 12 : 24, form = (k: number): Spot => { const a = (k / 6) * (Math.PI / 2); return [Math.cos(a) * r, TERRACE + 0.7 + Math.sin(a) * (top - TERRACE - 0.7)] }, line = Array.from({ length: 7 }, (_, k) => form(k)); on(s, u, w)
  s.lathe([[r + 0.1, TERRACE - 0.05], [r + 0.1, TERRACE + 0.5], [r + 0.22, TERRACE + 0.58], [r + 0.22, TERRACE + 0.7], [r - 0.1, TERRACE + 0.72]], n, STONE).lathe(line, n, GLASS)
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; s.tube(line.slice(0, 6).map(([o, v]) => [Math.sin(a) * o, v + 0.02, Math.cos(a) * o]), 0.035, ZINC, small ? 3 : 4) } s.lathe([[0.5, top - 0.08], [0.45, top + 0.1], [0.14, top + 0.2], [0.1, top + 0.5], [0, top + 0.7]], small ? 6 : 10, ZINC)
}

export function garden(s: Shape) {
  rooms(s); bow(s); for (const p of PAVILIONS) pavilion(s, p); wing(s); dome(s)
  // The walls over the rooms, the terraces between them and the roofs of the fronts.
  const back = wall(s, ...(INNER as [Spot, Spot])); quad(s, 0, back, ROOMS - 0.1, TERRACE + 0.4, 0, STONE); const gap = wall(s, WING[2], INNER[0]); quad(s, 0, gap, ROOMS - 0.1, TERRACE + 0.4, 0, STONE)
  on(s, 0, 0); cap(s, [WING[2], ...INNER], TERRACE + 0.1, false); const inner = ([a, b]: Spot[], e: number): Spot[] => { const l = far(a, b), n: Spot = [((b[1] - a[1]) / l) * e, (-(b[0] - a[0]) / l) * e], d = ROOFS.deep - 0.1; return [[a[0] + n[0] * d, a[1] + n[1] * d], [b[0] + n[0] * d, b[1] + n[1] * d]] }, [r, l] = [inner(RIGHT, 1), inner(LEFT, -1)]
  lid(s, [l[1], l[0], r[0], r[1], WING[0], WING[3], WING[2], ...INNER], TERRACE, FLAT)
}
