/** What the two fronts of La Gran Peña and its round corner are made of from the street to the cornice: a grey floor with stone rails in its windows, a glazed storey that lies forward on consoles, a terrace, four rows of windows with balconies, between them the pavilions with pillars through three storeys. */
import { small } from '../../../core/small'
import { pediment } from '../../cibeles/masonry'
import { glass, pierced } from '../../jeronimos/gothic'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { between, block, both, carve, curl, glazed, moulding, own, plain, quad, run, slab, teeth } from '../../canalejas/plan'
import { balcony, bars, BEAM, BLIND, BOXES, CORNICE, courses, CREAM, DARK, DOWN, FIRST, FOOT, FORWARD, FOURTH, FRAME, framed, gaps, GLASS, GRANITE, GREY, HALF, LEDGE, light, LID, LONG, PILLARS, PIT, PROUD, rail, ROLLER, SECOND, SMALL, STREET, STRING, TAN, TERRACE, THIRD, UPPER, vase, WHITE } from './plan'

type Ground = (u: number) => number
/** The street: windows between courses of grey stone on a foot of granite with gratings in it, a door under an arch, consoles that carry the great ledge; `doors`: their middles, half as wide as they are. */
export function street(s: Shape, a: number, b: number, windows: readonly Spot[], doors: readonly Spot[], props: readonly number[], low: Ground) {
  const holes = windows.map(([c, half]) => between(c, half, STREET[0], STREET[1])), edges = [a, ...[...holes.map((h): Spot => [h[0], h[1]]), ...doors.map(([c, r]): Spot => [c - r, c + r])].sort((p, q) => p[0] - q[0]).flat(), b], arches = doors.map(([c, r]) => ({ c, foot: DOWN, from: 3.7, r, rise: 0.75 }))
  const wall = doors.length ? (from: number, to: number) => pierced(s, from, to, DOWN, LEDGE[0], arches.filter((h) => h.c > from && h.c < to), DARK, 0.5, GREY) : () => {}
  // The wall behind the courses, in pieces with one kind of opening each.
  const cuts = [a, ...doors.flatMap(([c, r]) => [c - r - 0.3, c + r + 0.3]), b].sort((p, q) => p - q)
  for (let i = 0; i + 1 < cuts.length; i++) { const [p, q] = [cuts[i], cuts[i + 1]]; if (doors.some(([c]) => c > p && c < q)) wall(p, q); else plain(s, p, q, DOWN, LEDGE[0], holes.filter((h) => h[0] > p && h[1] < q), DARK) }
  for (let i = 0; i < edges.length; i += 2) { block(s, edges[i], edges[i + 1], DOWN, FOOT, 0.14, GRANITE, 'kb'); courses(s, edges[i], edges[i + 1], FOOT + 0.24, 4.55, 0.09) }
  for (const [c, half] of windows) {
    const h = between(c, half, STREET[0], STREET[1]); block(s, h[0], h[1], DOWN, FOOT, 0.14, GRANITE, 'kblr'); block(s, h[0], h[1], FOOT, STREET[0], 0.09, GREY, 'kblr'); light(s, h, 0.34, 0, 3, [0.74]); block(s, h[0], h[1], STREET[1] - 0.5, STREET[1], -0.2, ROLLER, 'ktlr', -0.34); rail(s, h[0], h[1], STREET[0], 0.74, -0.14, [], 0.25)
    both((e) => { const u = c + e * half * 0.5, v = Math.max(low(u) + 0.16, 0.02); if (v > 0.6) return; quad(s, u - half * 0.4, u + half * 0.4, v, 0.86, 0.145, PIT); bars(s, u - half * 0.4, u + half * 0.4, v, 0.86 - v, 0.16, 0.13) })
  }
  moulding(s, a, b, [[0.14, FOOT], [0.17, FOOT + 0.02], [0.17, FOOT + 0.16], [0.09, FOOT + 0.24]], GREY, 0, 0, ''); moulding(s, a, b, [[0.09, 4.54], [0.16, 4.58], [0.2, 4.76], [0, 4.8]], GREY, 0, 0, ''); quad(s, a, b, 4.76, LEDGE[0], 0.03, GREY)
  for (const [i, [c, r]] of doors.entries()) {
    const h = { ...arches[i], foot: 3.1 }, foot = low(c); glass(s, h, -0.44, own()); s.box(c - r, 2.95, -0.46, c + r, 3.14, -0.26, FRAME, 'klr'); glazed(s, [c - r, c + r, foot + 0.02, 2.95], -0.44, own(), 2, small ? [] : [0.16], 0.11, FRAME); s.box(c - r, DOWN, -0.5, c + r, foot + 0.03, 0.18, GRANITE, 'kb')
    both((e) => bars(s, c + Math.min(e * 0.12, e * (r - 0.12)), c + Math.max(e * 0.12, e * (r - 0.12)), foot + 0.55, 2.2, -0.36, 0.16)); both((e) => block(s, c + e * r, c + e * (r + 0.24), foot, 3.7, 0.14, GREY, 'kb')); carve(s, 'cartouche', c, 4.86, 0.16, 0.5)
  }
  for (const u of props) { curl(s, u, LEDGE[0], 0.86, 0.95, 0.5, 0.04, GREY); if (!small) for (const d of [-0.16, 0, 0.16]) curl(s, u + d, LEDGE[0], 0.8, 1, 0.08, 0.04, GREY); block(s, u - 0.34, u + 0.34, LEDGE[0] - 0.12, LEDGE[0], 1.02, GREY, 'kt') }
}
/** The great ledge over the street. */
export const ledge = (s: Shape, a: number, b: number) => moulding(s, a, b, [[0, LEDGE[0] - 0.02], [0.98, LEDGE[0]], [1, 5.62], [1.14, 5.68], [1.16, 5.96], [1.24, 6], [1.24, LEDGE[1] - 0.02], [0.4, LEDGE[1] + 0.05]], WHITE, 0, 0, '')
/** The glazed storey: between piers windows as wide as they go, iron bars before them, a beam over them, half of it hidden by an awning if they stand in the sun. */
export function gallery(s: Shape, piers: readonly number[], awning: boolean) {
  const w = FORWARD, [v0, v1] = GLASS, k = 0.2, a = piers[0] - k, b = piers[piers.length - 1] + k; block(s, a, b, LEDGE[1] - 0.05, v0, w, TAN, 'kb'); block(s, a, b, v1, TERRACE[0] + 0.05, w, TAN, 'kt', w - 0.5)
  for (const u of piers) { block(s, u - k, u + k, v0, v1, w + 0.04, TAN, 'ktb', w - 0.4); block(s, u - k - 0.06, u + k + 0.06, v1 - 0.22, v1, w + 0.1, TAN, 'k', w - 0.3); block(s, u - k - 0.03, u + k + 0.03, v0, v0 + 0.2, w + 0.08, TAN, 'kb', w - 0.3) }
  for (let i = 0; i + 1 < piers.length; i++) {
    const [p, q] = [piers[i] + k, piers[i + 1] - k], head = awning ? 8.75 : v1; glazed(s, [p, q, v0, head], w - 0.26, own(), awning ? 4 : 5, small ? [] : awning ? [0.78] : [0.33, 0.6, 0.8], 0.06, FRAME); bars(s, p, q, v0, 0.5, w - 0.06, small ? 0.4 : 0.16)
    if (awning) s.flat([[p, head - 0.04, w - 0.1], [q, head - 0.04, w - 0.1], [q, v1, w - 0.24], [p, v1, w - 0.24]], BLIND).box(p, head - 0.08, w - 0.14, q, head, w - 0.06, BLIND, 'lr')
  }
}
/** The ledge over it, and the floor of the terrace, along a line on the plan. */
export const sill = (s: Shape, line: Spot[]) => run(s, line, [[-0.05, TERRACE[0]], [0.06, TERRACE[0] + 0.02], [0.08, 10.46], [0.2, 10.5], [0.22, 10.62], [0.34, 10.68], [0.36, 10.9], [0.3, TERRACE[1]], [-1.1, TERRACE[1] + 0.01]], WHITE, false)

/** The wall of four storeys with their windows; the long balcony reaches from window to window, the others have one of their own. */
export function storeys(s: Shape, a: number, b: number, axes: readonly number[], long: Spot) {
  const rows = [FIRST, SECOND, THIRD, FOURTH] as const, holes = rows.flatMap(([v0, v1]) => axes.map((x) => between(x, 0.64, v0, v1))), free = axes.filter((x) => x < long[0] || x > long[1]); plain(s, a, b, TERRACE[1] - 0.05, CORNICE[0] + 0.05, holes, CREAM)
  for (const h of holes) light(s, h); for (const x of axes) { framed(s, between(x, 0.64, ...FIRST), 0.2, true); framed(s, between(x, 0.64, ...SECOND), 0.2, true); framed(s, between(x, 0.64, ...THIRD), 0.24, false); framed(s, between(x, 0.64, ...FOURTH), 0.26, false) }
  balcony(s, long[0], long[1], LONG, 0.82, axes.filter((x) => x > long[0] && x < long[1])); for (const x of free) balcony(s, x - 1, x + 1, LONG, 0.7, [x]); for (const x of axes) balcony(s, x - 1, x + 1, BOXES, 0.7, [x])
  // Over the third row a bow of stone with leaves in it, a string from one to the next on brackets in pairs; over the fourth garlands.
  const ends = [a, ...axes.flatMap((x) => [x - 1.16, x + 1.16]), b]
  for (const x of axes) { both((e) => curl(s, x + e * 0.78, STRING - 0.1, 0.42, 0.2, 0.2, 0.05, WHITE)); slab(s, [[x - 1.1, STRING + 0.1], [x + 1.1, STRING + 0.1], [x + 0.55, STRING + 0.56], [x - 0.55, STRING + 0.56]], 0, 0.06, WHITE, false, 'k'); bow(s, x, STRING - 0.1, 1.2, 0.92); block(s, x - 0.98, x + 0.98, FOURTH[0] - 0.1, FOURTH[0], 0.16, WHITE); bars(s, x - 0.62, x + 0.62, FOURTH[0], 0.24, -0.06, 0.13) }
  for (let i = 0; i < ends.length; i += 2) { const [p, q] = [ends[i], ends[i + 1]]; if (q - p < 0.1) continue; moulding(s, p, q, [[0, STRING - 0.08], [0.06, STRING - 0.06], [0.1, STRING + 0.06], [0.2, STRING + 0.1], [0.2, STRING + 0.18], [0, STRING + 0.2]], WHITE, 0, 0, ''); if (q - p > 0.8 && !small) for (const d of [-0.24, 0.24]) curl(s, (p + q) / 2 + d, STRING - 0.06, 0.44, 0.16, 0.24, 0, WHITE) }
  for (const x of gaps(axes)) if (x > a + 0.6 && x < b - 0.6) carve(s, 'festoon', x, 24.24, 0.03, 0.36)
}
/** A bow of stone over an opening, leaves in its field. */
const bow = (s: Shape, x: number, v: number, half: number, rise: number) => { pediment(s, x, v, half, rise, 0.34, WHITE, true); carve(s, 'hojas', x, v + 0.42, 0.08, 0.34) }
/** The cornice of a wall and the stone rail on it. */
export function crown(s: Shape, line: Spot[]) { const [v0, v1] = CORNICE; run(s, line, [[-0.02, v0 - 0.16], [0.07, v0 - 0.14], [0.1, v0], [0.3, v0 + 0.08], [0.34, v0 + 0.24], [0.46, v0 + 0.28], [0.52, v1 - 0.06], [0.52, v1], [-0.5, v1 + 0.02]], WHITE, false) }

/** A pavilion from the glazed storey up to the small window over its beam; the walls of a box that stands out from the front. */
export function pavilion(s: Shape, c: number, back: number) {
  const P = PROUD, [a, b] = [c - HALF, c + HALF], side = (v0: number, v1: number, w: number, k = HALF, what = CREAM) => s.box(c - k, v0, -back, c + k, v1, w, what, 'fkbt'), low = between(c, 1.22, 7, 9.72)
  side(LEDGE[1] - 0.05, TERRACE[0] + 0.05, P - 0.04, HALF, TAN); plain(s, a, b, LEDGE[1] - 0.05, TERRACE[0] + 0.05, [low], DARK, P - 0.04); light(s, low, 0.3, P - 0.04, 3, [0.72]); for (const [p, q] of [[a, low[0]], [low[1], b]]) courses(s, p, q, 6.95, TERRACE[0], P + 0.03, 0.5, TAN); block(s, a, b, LEDGE[1] - 0.05, 6.95, P + 0.05, TAN, 'kb', P - 0.05); block(s, low[0], low[1], 9.72, TERRACE[0], P + 0.03, TAN, 'ktlr', P - 0.05)
  if (!small) for (let i = -3; i <= 3; i++) { if (!i) continue; const at = (t: number, v: number): Spot => [c + (i + t) * (0.31 + (v - 9.72) * 0.16), v]; slab(s, [at(-0.44, 9.72), at(0.44, 9.72), at(0.44, TERRACE[0] + 0.1), at(-0.44, TERRACE[0] + 0.1)], P, P + 0.09, TAN, false, 'k') }
  carve(s, 'cartela', c, 10.82, P + 0.3, 0.86)
  // Three windows one over the other between two pillars, panels under each.
  const rows = [[11.15, 13.8], [14.95, 17.62], [18.95, 20.95]] as const, wide = 1.28, w = P - 0.16, holes = rows.map(([v0, v1]) => between(c, wide, v0, v1)); side(TERRACE[1], BEAM[0] + 0.1, w); plain(s, a, b, TERRACE[1], BEAM[0] + 0.05, holes, CREAM, w)
  for (const [i, h] of holes.entries()) { light(s, h, 0.3, w, 3, [0.76]); bars(s, h[0], h[1], h[2] + 0.06, 0.56, w - 0.06); if (i) { block(s, h[0], h[1], h[2] - 0.5, h[2], w + 0.06, WHITE, 'klr', w); block(s, h[0], h[1], h[2] - 1.1, h[2] - 0.56, w + 0.1, WHITE, 'klr', w) } }
  both((e) => {
    const u = c + e * 1.84, k = 0.46; block(s, u - k - 0.14, u + k + 0.14, TERRACE[1], PILLARS[0] - 0.14, P + 0.14, CREAM, 'kb', w); block(s, u - k - 0.2, u + k + 0.2, PILLARS[0] - 0.14, PILLARS[0], P + 0.2, WHITE, 'k', w); block(s, u - k - 0.06, u + k + 0.06, PILLARS[0], PILLARS[0] + 0.24, P + 0.12, WHITE, 'kb', w)
    block(s, u - k, u + k, PILLARS[0] + 0.24, PILLARS[1] - 0.94, P + 0.05, CREAM, 'ktb', w); block(s, u - k + 0.03, u + k - 0.03, PILLARS[1] - 0.94, PILLARS[1] - 0.1, P, CREAM, 'ktb', w); moulding(s, u - k, u + k, [[P + 0.05, PILLARS[1] - 1.06], [P + 0.11, PILLARS[1] - 1.02], [P + 0.11, PILLARS[1] - 0.96], [P, PILLARS[1] - 0.94]], WHITE); carve(s, 'capitel', u, PILLARS[1] - 0.92, P - 0.06, 0.98); block(s, u - k - 0.1, u + k + 0.1, PILLARS[1] - 0.1, PILLARS[1], P + 0.3, WHITE, 'kt', w); block(s, c + e * 2.34, c + e * HALF, TERRACE[1], PILLARS[1], P - 0.06, CREAM, 'ktb', w)
  })
  const box = (k: number, out: number): Spot[] => [[c - k, -back], [c - k, out], [c + k, out], [c + k, -back]], [v0, v1] = BEAM
  run(s, box(HALF, P + 0.04), [[-0.2, v0], [0, v0], [0, v0 + 0.16], [0.05, v0 + 0.18], [0.05, v0 + 0.34], [0.1, v0 + 0.38], [0.02, v0 + 0.42], [0.02, v0 + 0.78], [0.08, v0 + 0.8], [0.1, v0 + 1.04], [0.34, v0 + 1.06], [0.36, v0 + 1.2], [0.46, v1 - 0.04], [0.46, v1], [-0.9, v1 + 0.02]], WHITE, false); teeth(s, c - HALF, c + HALF, v0 + 0.84, v0 + 1.05, P + 0.1, P + 0.32, 0.3, WHITE)
  rail(s, c - HALF + 0.16, c + HALF - 0.16, v1, UPPER - v1, P + 0.18, [[c - HALF + 0.36, 0.2], [c + HALF - 0.36, 0.2]]); both((e) => { vase(s, c + e * (HALF - 0.36), UPPER + 0.03, P + 0.18); s.box(Math.min(c + e * (HALF - 0.3), c + e * HALF), v1, -back + 0.6, Math.max(c + e * (HALF - 0.3), c + e * HALF), UPPER, P, WHITE, 'kb') })
  // The small window over it, a ledge on pairs of brackets that bends up in a bow.
  const z = P - 0.5, top = between(c, 0.62, ...SMALL); side(v1, LID[0] + 0.05, z); plain(s, a, b, v1, LID[0] + 0.05, [top], CREAM, z); light(s, top, 0.26, z); framed(s, top, 0.26, false, z); for (const d of [-2.3, -1.9, -1.15, 1.15, 1.9, 2.3]) curl(s, c + d, LID[0], 0.4, 0.26, 0.18, z, WHITE)
  run(s, box(HALF, z), [[-0.1, LID[0]], [0.24, LID[0]], [0.26, LID[0] + 0.14], [0.36, LID[0] + 0.2], [0.42, LID[1] - 0.08], [0.42, LID[1]], [-0.9, LID[1] + 0.02]], WHITE, false)
}
