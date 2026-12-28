/** The great round of San Francisco el Grande, the widest dome of Spain: a yellow drum with arched windows and curved props under lead, the dome in sheets of lead between its ribs, a lantern with eight tall windows, a ball and a cross; and about it six chapels, each with a little dome of its own. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { cross } from '../almudena/towers'
import { own, rounded } from '../espana/houses/plan'
import { grid, run, slab } from '../espana/mould'
import { glazed, ledge, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { BASE, belt, bent, DARK, DULL, face as wall, IRON, LEAD, leaded, LIGHT, on, RAILS, SASH, TRIM, WORN, YELLOW } from './plan'
import { ROUND } from './places'

/** The dome: how wide, where it begins, how high it would be without a lantern. */
export const DOME = { r: 18.6, foot: 36.95, high: 13.9 }
/** The lantern: its foot, how wide it is, its windows, its cornice, its cap, the ball, the point of the cross. */
export const LANTERN = { foot: 50.2, r: 4.2, sill: 51.95, head: 56, cornice: 56.6, cap: 58.8, neck: 62.7, ball: 66.9, point: 72.1 }
const FULL = Math.PI * 2, SKIRT = 16.6, TOP = 34.7
/** The chapels: which way from the front to the north, and to the south alike, how far their middles lie out. Over each is a window, between them are props; the towers and the choir hide the rest. */
export const CHAPELS: Spot[] = [[45, 25.3], [90, 24.4], [129, 23.9]]
const PROPS = [67.5, 109.5], rad = (d: number) => (d * Math.PI) / 180
const ball = (s: Shape, v: number, r: number) => s.lathe(Array.from({ length: 11 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / 10) * Math.PI; return [Math.cos(a) * r, v + Math.sin(a) * r] }), 18, DULL)
const circle = (r: number, n: number): Spot[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * FULL; return [Math.sin(a) * r, Math.cos(a) * r] })
/** Half an oval of lead, cut off where it is `neck` wide. */
function cap(s: Shape, r: number, foot: number, high: number, neck: number, ways: number, rows: number, seam: (i: number) => readonly [number, number] | undefined) {
  const end = Math.acos(neck / r); leaded(s, (a, t) => [Math.sin(a) * r * Math.cos(t * end), foot + Math.sin(t * end) * high, Math.cos(a) * r * Math.cos(t * end)], Array.from({ length: ways + 1 }, (_, i) => (i / ways) * FULL), rows, seam)
}

function drum(s: Shape) {
  const from = s.corners
  bent(s, { u: 0, w: 0, r: ROUND }, (t) => {
    const at = (deg: number) => rad(deg) * ROUND, half = at(9), w = { r: 0.98, foot: 27.2, spring: 31 }
    for (const e of [-1, 1]) {
      const put = (a: number, b: number) => { const [p, q] = [e * a, e * b].sort((x, y) => x - y); wall(t, p, q, SKIRT, TOP, 0, YELLOW, 1) }
      let far = 0
      for (const [i, [deg]] of CHAPELS.entries()) {
        const c = e * at(deg); put(far, at(deg) - half); far = at(deg) + half
        cell(t, c - half, c + half, SKIRT, TOP, 0, arched(c, w.r, w.foot, w.spring), 0.5, YELLOW, LIGHT, small ? 6 : 14); rounded(t, c, w.foot, w.spring, w.r, -0.5, own(760 + e, i), SASH, 4)
        hoop(t, c, w.spring, w.r, 0, 0.24, 0.08, LIGHT, false, small ? 10 : 24); for (const k of [-1, 1]) { const [a, b] = [c + k * w.r, c + k * (w.r + 0.24)].sort((x, y) => x - y); t.box(a, w.foot, 0, b, w.spring, 0.08, LIGHT, 'kb') } t.box(c - w.r - 0.36, w.foot - 0.22, 0, c + w.r + 0.36, w.foot, 0.2, LIGHT, 'k')
        // A sunk field about it: a raised edge.
        for (const k of [-1, 1]) t.box(c + k * (half - 0.35) - 0.07, 21, 0, c + k * (half - 0.35) + 0.07, 33.5, 0.06, LIGHT, 'k'); wall(t, c - half + 0.35, c + half - 0.35, 33.4, 33.54, 0.06, LIGHT, 1)
      }
      put(far, Math.PI * ROUND)
      for (const deg of PROPS) { const c = e * at(deg); for (const k of [-1, 1]) t.box(c + k * 1.62 - 0.42, SKIRT, 0, c + k * 1.62 + 0.42, TOP, 0.2, LIGHT, 'kb'); wall(t, c - 1.2, c + 1.2, SKIRT, TOP, 0.12, YELLOW, 1) }
      // Its cornice stands out where no tower is before it, a little more over the props.
      const FORM = (by: number) => [[0, TOP - 0.1], [by + 0.14, TOP - 0.06], [by + 0.14, 35.2], [by + 0.3, 35.32], [by + 0.34, 35.62], [by + 0.44, 35.72], [by + 1.02, 35.88], [by + 1.06, 36.24], [by + 1.4, 36.52], [by + 1.46, 36.82], [-1.2, 36.98]] as const
      const cuts = [44, 61.4, 73.6, 103.4, 115.6, 180].map((d) => at(d)); for (let i = 0; i + 1 < cuts.length; i++) { const [p, q] = [e * cuts[i], e * cuts[i + 1]].sort((x, y) => x - y); belt(t, p, q, FORM(i % 2 ? 0.22 : 0), LIGHT, { step: 1, ends: i % 2 || !i ? 'lr' : '' }) }
    }
    // Between the towers it is bare up to the dome.
    wall(t, -at(44), at(44), TOP - 0.1, 36.9, 0.02, LIGHT, 1); belt(t, -at(44), at(44), [[0.02, 36.2], [0.2, 36.4], [0.24, 36.84], [-1.2, 36.98]], LIGHT, { step: 1 })
  })
  ledge(s, from, BASE, 18)
  // The props: great curves from the wall out to the chapels, covered with lead.
  const curve: Spot[] = [[0.24, 33.6], [0.5, 31.4], [0.86, 29.2], [1.4, 27], [2.2, 25], [3.3, 23.2], [4.5, 21.8], [5.5, 20.7], [6, 19.6], [6.1, 18.6]], wide = 1.18, line = small ? curve.filter((_, i) => !(i % 3)) : curve
  for (const e of [-1, 1]) for (const deg of PROPS) {
    const a = e * rad(deg); on(s, Math.sin(a) * ROUND, Math.cos(a) * ROUND, a)
    slab(s, [[0, SKIRT], [6.1, SKIRT], ...[...line].reverse(), [0, 33.6]], -wide, wide, YELLOW, true)
    grid(s, line.map(([w, v]) => [-1, -0.34, 0.34, 1].map((k): P3 => [k * (wide + 0.16), v + 0.06, w + 0.1])).reverse(), LEAD); if (!small) for (const k of [-1, -0.34, 0.34, 1]) for (let i = 0; i + 1 < line.length; i++) s.bar([k * (wide + 0.14), line[i][1] + 0.08, line[i][0] + 0.12], [k * (wide + 0.14), line[i + 1][1] + 0.08, line[i + 1][0] + 0.12], 0.06, 0.08, DULL, [0, 0.5, 1])
  }
  on(s, 0, 0)
}

function great(s: Shape) {
  const { r, foot, high } = DOME, n = small ? 32 : 64; on(s, 0, 0)
  run(s, circle(r + 0.5, n), [[0, foot - 0.1], [0, foot + 0.22], [-0.7, foot + 0.42]], DULL)
  cap(s, r, foot, high, 4.6, n, small ? 7 : 14, (i) => (i % 4 ? (small ? undefined : [0.05, 0.045]) : [0.3, 0.1]))
  // A light railing at its foot, for those who look after it.
  const line = circle(r + 1.75, small ? 24 : 60); line.forEach(([u, w], i) => { const [p, q] = line[(i + 1) % line.length]; s.box(u - 0.02, foot, w - 0.02, u + 0.02, foot + 1, w + 0.02, RAILS, 'tb'); for (const v of [0.5, 1]) s.bar([u, foot + v, w], [p, foot + v, q], 0.035, 0.035, RAILS) })
}

function lantern(s: Shape) {
  const { foot, r, sill, head, cornice, cap: over, neck } = LANTERN, n = small ? 24 : 48; on(s, 0, 0)
  run(s, circle(5, n), [[-1.4, foot - 1.1], [0, foot - 0.62], [0.08, foot - 0.5], [0.08, foot - 0.34], [0.22, foot - 0.2], [0.22, foot], [-1.2, foot + 0.02]], WORN)
  const rail = circle(5.1, 24); rail.forEach(([u, w], i) => {
    const [p, q] = rail[(i + 1) % 24], y = (v: number): number => foot + v; s.box(u - 0.025, foot, w - 0.025, u + 0.025, y(1.35), w + 0.025, RAILS, 'tb'); for (const v of [0.08, 1.32]) s.bar([u, y(v), w], [p, y(v), q], 0.045, 0.045, RAILS)
    if (!small) s.bar([u, y(0.08), w], [p, y(1.32), q], 0.03, 0.03, RAILS).bar([u, y(1.32), w], [p, y(0.08), q], 0.03, 0.03, RAILS)
  })
  const from = s.corners
  bent(s, { u: 0, w: 0, r }, (t) => {
    const step = (FULL * r) / 8, half = 0.7
    for (let i = 0; i < 8; i++) {
      const c = (i - 4) * step, hole = [c - half, c + half, sill, head], ends = [c - step / 2, c + step / 2]
      wall(t, ends[0], ends[1], foot, sill, 0, LIGHT, 0.5); wall(t, ends[0], ends[1], head, cornice, 0, YELLOW, 0.5); wall(t, ends[0], c - half, sill, head, 0, YELLOW, 0.5); wall(t, c + half, ends[1], sill, head, 0, YELLOW, 0.5)
      reveal(t, hole, 0, 0.3, LIGHT); glazed(t, hole, -0.3, own(780, i), 3, [0.2, 0.4, 0.6, 0.8], 0.06, IRON)
      for (const k of [-1, 1]) { const u = c + step / 2 + k * 0.37; t.box(u - 0.27, sill, 0, u + 0.27, cornice, 0.1, LIGHT, 'kbt').box(u - 0.3, sill, 0, u + 0.3, sill + 0.22, 0.14, LIGHT, 'kb').box(u - 0.3, cornice - 0.5, 0, u + 0.3, cornice - 0.34, 0.15, LIGHT, 'k') }
    }
    belt(t, -step * 4, step * 4, [[0.05, foot], [0.05, sill - 0.3], [0.16, sill - 0.22], [0.2, sill - 0.06], [0, sill]], LIGHT, { step: 0.5, ends: '' })
    belt(t, -step * 4, step * 4, [[0.1, cornice - 0.02], [0.1, cornice + 0.36], [0.18, cornice + 0.44], [0.06, cornice + 0.5], [0.06, cornice + 1], [0.16, cornice + 1.1], [0.22, cornice + 1.34], [0.5, cornice + 1.5], [0.54, cornice + 1.72], [0.66, cornice + 1.96], [0.68, cornice + 2.1], [-0.4, over]], LIGHT, { step: 0.5, ends: '' })
  })
  ledge(s, from, BASE, foot, true); on(s, 0, 0)
  cap(s, 4.06, over - 0.06, neck - over + 0.2, 1.1, n, small ? 4 : 8, (i) => (i % 6 ? undefined : [0.12, 0.05]))
  s.lathe([[1.2, neck - 0.04], [1.32, neck + 0.14], [1.28, neck + 0.32], [0.98, neck + 0.46], [0.82, neck + 0.9], [0.56, neck + 1.6], [0.36, neck + 2.4], [0.24, LANTERN.ball - 0.9]], 20, DULL); ball(s, LANTERN.ball, 1); cross(s, LANTERN.ball + 0.92, LANTERN.point, 1.05, false)
}

/** The dome of a chapel: a ring of stone, a low round of lead, a small lantern with eight openings, its cap with a ball and a cross. */
function chapel(s: Shape, a: number, far: number) {
  const r = 4.35, n = small ? 16 : 32, foot = 18.1, top = 21.3, q = 1.62; on(s, Math.sin(a) * far, Math.cos(a) * far, a)
  run(s, circle(r, n), [[0.1, 17.2], [0.1, foot - 0.4], [0.24, foot - 0.3], [0.28, foot - 0.06], [-0.2, foot]], TRIM); cap(s, r, foot - 0.04, 3.55, 1.85, n, small ? 3 : 6, (i) => (i % 2 ? undefined : [0.05, 0.045]))
  run(s, circle(q + 0.24, n), [[0, top - 0.4], [0, top + 0.06], [-0.24, top + 0.1]], WORN)
  const m = 8, ring = circle(1, m * 4)
  for (let i = 0; i < m; i++) {
    // Two of four parts of the round are open, two are a pier.
    const [b, c, d] = [ring[i * 4], ring[(i * 4 + 2) % 32], ring[(i * 4 + 4) % 32]].map(([u, w]): Spot => [u * q, w * q]), mid: Spot = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]
    run(s, [c, [ring[(i * 4 + 3) % 32][0] * q, ring[(i * 4 + 3) % 32][1] * q], d], [[0.02, top], [0.02, 25.3]], LIGHT, false); if (!small) run(s, [c, d], [[0.09, top], [0.09, 25.1], [0.02, 25.1]], LIGHT, false)
    s.flat([[b[0] * 0.8, top, b[1] * 0.8], [c[0] * 0.8, top, c[1] * 0.8], [c[0] * 0.8, 25.3, c[1] * 0.8], [b[0] * 0.8, 25.3, b[1] * 0.8]], DARK); run(s, [b, c], [[0.02, top], [0.02, top + 0.62], [-0.3, top + 0.64]], LIGHT, false); run(s, [b, c], [[-0.3, 24.8], [0.02, 24.82], [0.02, 25.3]], LIGHT, false); s.box(mid[0] - 0.02, top + 0.6, mid[1] - 0.02, mid[0] + 0.02, 24.85, mid[1] + 0.02, SASH, 'tb')
  }
  run(s, circle(q, n), [[0.02, 25.2], [0.12, 25.26], [0.12, 25.5], [0.34, 25.66], [0.4, 25.86], [-0.1, 25.96]], LIGHT); cap(s, q + 0.12, 25.92, 1.5, 0.3, small ? 16 : 24, small ? 3 : 5, (i) => (i % 3 ? undefined : [0.05, 0.03]))
  s.lathe([[0.34, 27.36], [0.3, 27.5], [0.14, 27.62], [0.07, 28.1]], 10, DULL); ball(s, 28.3, 0.3); cross(s, 28.55, 30.2, 0.5, false)
}
export function dome(s: Shape) {
  drum(s); great(s); lantern(s); for (const e of [-1, 1]) for (const [deg, far] of CHAPELS) chapel(s, e * rad(deg), far); on(s, 0, 0)
}
