/** The front of the old church of the friars, today the chamber of the Senate: four fluted pillars with heads of leaves, a doorway between columns under a broken bow with the royal arms, a round window, over the cornice an upper storey with the name of the house, its gable, a tall point of stone at each end. Its walls and its roof of zinc go back from there. */
import { small } from '../../core/small'
import { cell, disc, hoop } from '../almudena/body'
import { pediment, posts } from '../cibeles/masonry'
import { coin, quad } from '../cortes/plan'
import { barred, DARK, fine, orb } from '../encarnacion/plan'
import { bracket } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import type { Flag } from '../flag'
import { column, entablature, framed, moulding, pane, reveal, strip } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { at, HOUSES } from './places'
import { BACK, BASE, block, both, carve, DEEP, GRANITE, INK, leaves, on, rails, ROSY, sash, SEAM, SLAB, SMOOTH, STEEL, STONE, wall, ZINC } from './plan'

/** Its middle on the long front; half as wide; the ground before its door. */
export const CENTRE = 7.8, HALF = 9.8, GROUND = -1.5
/** Its pillars to either side, half as wide, foot, neck, head; the cornice on them, the attic, the upper storey with half its width, the gable. */
export const PILLARS = [3.92, 8.95], PILLAR = { half: 0.5, foot: 1.1, neck: 8.62, head: 9.78 } as const, CROWN = [9.75, 10.85] as const, ATTIC = 13.2, UPPER = { half: 4.35, top: 17.5, w: 0 } as const, GABLE = { half: 5.3, tip: 20.3, out: 1.45 } as const
/** The door, the round window, the points of stone: foot, neck, the top of the ball. */
export const DOOR = { half: 1.2, foot: -1.4, head: 2.3 } as const, ROUND = { v: 6.75, r: 1.2 } as const, POINT = { foot: 14.45, neck: 17, top: 17.8 } as const, SIDE = 6.35
const STEP = 0.2

/** A flat pillar with flutes on a pedestal of granite. */
function pillar(s: Shape, u: number) {
  const { half, foot, neck, head } = PILLAR; s.box(u - half - 0.24, DEEP, 0, u + half + 0.24, 0.56, 0.5, GRANITE, 'kb').box(u - half - 0.32, 0.56, 0, u + half + 0.32, 0.75, 0.58, SLAB, 'k')
  s.box(u - half - 0.14, 0.75, 0, u + half + 0.14, 0.92, 0.36, STONE, 'k').box(u - half - 0.08, 0.92, 0, u + half + 0.08, foot, 0.3, STONE, 'k'); block(s, u - half, u + half, foot, neck, 0.13)
  const n = small ? 3 : 6, p = (half * 2) / n; for (let i = 0; i <= n; i++) s.box(Math.max(u - half + i * p - 0.035, u - half), foot + 0.12, 0.12, Math.min(u - half + i * p + 0.035, u + half), neck - 0.1, 0.19, STONE, 'k'); block(s, u - half, u + half, foot, foot + 0.16, 0.2); block(s, u - half - 0.03, u + half + 0.03, neck - 0.12, neck, 0.21)
  block(s, u - half, u + half, neck, head, 0.12); carve(s, 'capital', u, neck, 0.12, (head - neck) / 1.22)
}
/** The line of the cornice: it steps out over every pillar. */
const stepped = (out: number, half: number): Spot[] => { const line: Spot[] = [[-HALF, 0]]; for (const u of [-PILLARS[1], -PILLARS[0], ...PILLARS]) line.push([u - half, 0], [u - half, out], [u + half, out], [u + half, 0]); return [...line, [HALF, 0]] }

/** The doorway: columns, a beam, a bow that is broken for the arms. */
function doorway(s: Shape) {
  const { half, foot, head } = DOOR, hole = [-half, half, foot, head]; reveal(s, hole, 0, 0.85, SMOOTH); leaves(s, hole, 0.8, 2, small ? 3 : 7); framed(s, hole, 0, 0.42, 0.12, STONE); if (!small) framed(s, [-half - 0.1, half + 0.1, foot, head + 0.1], 0.1, 0.12, 0.05, STONE)
  s.box(-3.3, DEEP, 0, 3.3, foot, 1.75, SLAB, 'kb').box(-3.6, DEEP, 0, 3.6, foot - 0.13, 2.1, SLAB, 'kb')
  both((e) => { const u = e * 2.05; s.box(u - 0.42, foot, 0, u + 0.42, foot + 0.55, 1.05, STONE, 'kb'); block(s, u - 0.32, u + 0.32, foot + 0.55, 3.55, 0.2); column(s, u, 0.62, foot + 0.55, 3.55, 0.29, 'plain', STONE, small ? 6 : 12) })
  moulding(s, -2.5, 2.5, entablature(3.52, 4.6, 0.42, 0.95).map(([o, v]) => [Math.max(o, 0), v] as const), STONE, 0.12, 0.12)
  // The bow: part of a circle over the whole width, its middle left out.
  const r = 3.75, m = 2.38, n = fine(8), bow = (from: number, to: number, k: number): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const u = from + ((to - from) * i) / n; return [u, m + Math.sqrt((r - k) ** 2 - u * u * ((r - k) / r) ** 2)] })
  both((e) => { const [a, b] = e > 0 ? [0.92, 2.96] : [-2.96, -0.92], up = bow(a, b, 0), down = bow(a, b, 0.34); slab(s, [...up, ...down.reverse()], 0, 1.18, STONE, false, 'k'); slab(s, [[a, 4.58], [b, 4.58], ...bow(a, b, 0.3).reverse()], 0, 0.5, SMOOTH, false, 'k'); const over = bow(a, b, -0.03); for (let i = 0; i < n; i++) s.flat([[over[i][0], over[i][1], 1.24], [over[i + 1][0], over[i + 1][1], 1.24], [over[i + 1][0], over[i + 1][1], 0], [over[i][0], over[i][1], 0]], ZINC) })
  s.box(-0.5, 4.6, 0, 0.5, 4.86, 0.95, STONE, 'k'); carve(s, 'royal', 0, 4.84, 0.62, 0.66)
}
/** The wall with its two orders of openings, the cornice, the attic. */
function low(s: Shape) {
  const { half, foot, head } = DOOR, holes = [[-half, half, foot, head], ...[-1, 1].map((e) => [e * SIDE - 0.7, e * SIDE + 0.7, 0.6, 2.9])]; holed(s, -HALF, HALF, DEEP, 0.2, holes, GRANITE); holed(s, -HALF, HALF, 0.2, 4.5, holes, STONE); holed(s, -HALF, -3, 4.5, CROWN[1], [], STONE); holed(s, 3, HALF, 4.5, CROWN[1], [], STONE); quad(s, -3, 3, 9.3, CROWN[1], 0, STONE)
  const { v, r } = ROUND; cell(s, -3, 3, 4.5, 9.3, 0, disc(0, v, r), 0.8, STONE, SMOOTH, small ? 10 : 24); pane(s, [-r - 0.1, r + 0.1, v - r - 0.1, v + r + 0.1], -0.8, 0.7); hoop(s, 0, v, r, 0, 0.27, 0.12, STONE); s.box(-0.04, v - r, -0.79, 0.04, v + r, -0.72, STEEL, 'ktb').box(-r, v - 0.04, -0.79, r, v + 0.04, -0.72, STEEL, 'klr'); bracket(s, 0, 9.16, 0.42, 0.82, 0.3, STONE)
  doorway(s); for (const u of PILLARS) both((e) => pillar(s, e * u))
  both((e) => { const c = e * SIDE, hole = [c - 0.7, c + 0.7, 0.6, 2.9]; sash(s, hole, 700 + e, { deep: 0.4, often: 0 }); framed(s, hole, 0, 0.2, 0.08, STONE); barred(s, hole, 0.04, 0.14); block(s, c - 0.98, c + 0.98, 0.36, 0.6, 0.14); moulding(s, c - 1.02, c + 1.02, strip(3.24, 3.52, 0.26), STONE, 0.4, 0.4)
    moulding(s, Math.min(e * 4.5, e * 8.4), Math.max(e * 4.5, e * 8.4), strip(4.2, 4.55, 0.16), STONE); framed(s, [c - 0.95, c + 0.95, 5.85, 7.85], 0, 0.11, 0.05, STONE); quad(s, c - 0.95, c + 0.95, 5.85, 7.85, 0.012, SMOOTH) })
  run(s, stepped(STEP, 0.62), entablature(CROWN[0], CROWN[1], 0.52), STONE, false)
  // The attic: a panel, windows with slats, a scroll over every pillar.
  quad(s, -HALF, HALF, CROWN[1], ATTIC, 0, STONE); for (const u of PILLARS) both((e) => { const c = e * u; block(s, c - 0.52, c + 0.52, CROWN[1], ATTIC - 0.2, 0.16); bracket(s, c, ATTIC - 0.22, 0.44, 1.25, 0.34, STONE) })
  framed(s, [-2.75, 2.75, 11.4, 12.55], 0, 0.14, 0.06, STONE); both((e) => { const c = e * SIDE; quad(s, c - 0.42, c + 0.42, 11.6, 12.35, 0.01, DARK); framed(s, [c - 0.42, c + 0.42, 11.6, 12.35], 0, 0.13, 0.07, STONE); if (!small) for (let v2 = 11.66; v2 < 12.32; v2 += 0.11) s.flat([[c - 0.42, v2, 0.05], [c + 0.42, v2, 0.05], [c + 0.42, v2 + 0.08, 0.015], [c - 0.42, v2 + 0.08, 0.015]], SMOOTH); for (const d of [-1.12, 1.12]) framed(s, [c + d - 0.2, c + d + 0.2, 11.5, 12.45], 0, 0.07, 0.04, STONE) })
  run(s, stepped(0.16, 0.52), [[0, 12.95], [0.05, 12.97], [0.08, 13.05], [0.3, 13.1], [0.34, 13.2], [0, 13.28]], STONE, false); s.flat([[-HALF, 13.27, 0.05], [HALF, 13.27, 0.05], [HALF, 13.27, -2.4], [-HALF, 13.27, -2.4]], SLAB)
}
/** What stands on it: the storey with the name, its scrolls and points, the gable. */
function high(s: Shape) {
  const { half, top } = UPPER, foot = ATTIC + 0.05, depth = 2.4; s.box(-half, foot, -depth, half, top, 0, STONE, 'bt'); block(s, -half - 0.08, half + 0.08, foot, 13.7, 0.12)
  both((e) => { const c = e * 3.85; block(s, c - 0.42, c + 0.42, 13.7, 16.55, 0.16); if (!small) { block(s, c - 0.27, c + 0.27, 14, 16.2, 0.2, SMOOTH); framed(s, [e * 3.05 - 0.16, e * 3.05 + 0.16, 14.1, 16.2], 0, 0.06, 0.04, STONE) } }); framed(s, [-2.6, 2.6, 14, 16.2], 0, 0.12, 0.06, STONE); quad(s, -2.6, 2.6, 14, 16.2, 0.014, SMOOTH)
  if (!small) write(s, 'SENADO', 0, 14.72, 0.02, 0.68, 0.11, INK, 0.05, false, 0.42); moulding(s, -half, half, entablature(16.5, top, 0.6, 0.1), STONE, 1, 1)
  // The scrolls that run down from it to the points over the outer pillars.
  both((e) => {
    const n = fine(12), [a, b] = [half - 0.05, PILLARS[1] - 0.45], line = Array.from({ length: n + 1 }, (_, i): Spot => { const t = (i / n) * (Math.PI / 2); return [e * (b - (b - a) * Math.cos(t - Math.PI / 2 + Math.PI / 2)), 13.95 + 2.5 * (1 - Math.sin(t))] })
    slab(s, [[e * a, foot], [e * b, foot], ...line.slice().reverse()], -0.75, -0.02, STONE); for (let i = 0; i < n; i++) { const [p, q] = [line[i], line[i + 1]]; s.bar([p[0], p[1] + 0.08, -0.38], [q[0], q[1] + 0.08, -0.38], 0.95, 0.18, STONE) }
    const u = e * PILLARS[1], { foot: f, neck } = POINT; s.box(u - 0.62, foot, -1.05, u + 0.62, 14.2, 0.2, STONE, 'b').box(u - 0.7, 14.2, -1.13, u + 0.7, f, 0.28, STONE); const m = -0.42, p = (k: number, v: number): P3[] => [[u - k, v, m + k], [u + k, v, m + k], [u + k, v, m - k], [u - k, v, m - k]]
    s.box(u - 0.46, f, m - 0.46, u + 0.46, f + 0.2, m + 0.46, STONE, 'b'); const [x, y] = [p(0.38, f + 0.2), p(0.22, neck)]; for (let i = 0; i < 4; i++) s.flat([x[i], x[(i + 1) % 4], y[(i + 1) % 4], y[i]], STONE); s.box(u - 0.28, neck, m - 0.28, u + 0.28, neck + 0.1, m + 0.28, STONE); orb(s, u, neck + 0.1, m, 0.29, STONE)
  })
  pediment(s, 0, top, GABLE.half, GABLE.tip - top - 0.1, GABLE.out, STONE); coin(s, 0, top + 1.45, 0.08, 0.5, SMOOTH, fine(16)); hoop(s, 0, top + 1.45, 0.42, 0.07, 0.1, 0.05, STONE)
}
/** The roofs of zinc: the small one of the gable, the great one over the chamber. */
function roofs(s: Shape) {
  const zinc = (half: number, eaves: number, ridge: number, front: number, back: number) => both((e) => {
    const p = (k: number, w: number): P3 => [e * half * k, ridge + (eaves - ridge) * k, w]; s.flat(e > 0 ? [p(1, front), p(1, back), p(0, back), p(0, front)] : [p(1, back), p(1, front), p(0, front), p(0, back)], ZINC, true); s.box(Math.min(e * half, e * (half - 0.16)), eaves - 0.12, back, Math.max(e * half, e * (half - 0.16)), eaves + 0.02, front, ZINC)
    const n = Math.max(2, Math.round((front - back) / (small ? 1.8 : 0.62))); for (let i = 0; i <= n; i++) { const w = back + ((front - back) * i) / n, [a, b] = [p(1, w), p(0, w)]; s.bar([a[0], a[1] + 0.02, w], [b[0], b[1] + 0.02, w], 0.045, 0.06, SEAM) }
  })
  zinc(GABLE.half + 0.12, UPPER.top + 0.36, GABLE.tip + 0.04, GABLE.out + 0.08, -4.6); quad(s, -5, 5, 13, 13.2, -4.6, STONE); s.box(-UPPER.half + 0.02, 13.2, -4.4, UPPER.half - 0.02, UPPER.top + 0.3, -2.3, STONE, 'bf')
  zinc(HALF - 0.4, 13.35, 16.9, -2.4, -36); s.flat([[-HALF + 0.4, 13.3, -36], [0, 16.9, -36], [HALF - 0.4, 13.3, -36]], ROSY, true); s.flat([[-HALF + 0.4, 13.3, -2.38], [HALF - 0.4, 13.3, -2.38], [0, 16.9, -2.38]], STONE)
}
/** The narrow piece at its left with its balustrade, the plain walls towards the Calle de Bailén. */
function flank(s: Shape) {
  const bay = HOUSES.bay.ring as Spot[], walls: [Spot, Spot][] = [[bay[3], bay[0]], [bay[0], bay[1]]]; walls.forEach(([a, b], i) => { const l = wall(s, a, b), c = l / 2, holes = [[c - 0.55, c + 0.55, 0.6, 2.7], [c - 0.55, c + 0.55, 5.6, 7.4]]; holed(s, 0, l, DEEP - 1.4, 0.2, [], GRANITE); holed(s, 0, l, 0.2, CROWN[1], holes, STONE); holes.forEach((h, k) => { sash(s, h, 740 + i * 7 + k); framed(s, h, 0, 0.17, 0.06, STONE, 0.14) }) })
  on(s, 0, 0); const line = [bay[3], bay[0], bay[1]]; run(s, line, entablature(CROWN[0], CROWN[1], 0.45), STONE, false); run(s, line, strip(4.2, 4.55, 0.16), STONE, false); s.flat([bay[0], bay[1], bay[2], bay[3]].map(([u, w]): P3 => [u, CROWN[1], w]), SLAB); posts(s, [[-4, -6.6], [-4, -0.2], [-2, -0.2]], CROWN[1], 0.95, STONE)
  // Seven metres and more under the square at the back: windows of five floors in plaster.
  const west: Spot[] = [[0, -39.7], [0, -36], [0, -22.3], [-1.7, -15.8], [-2, 0]]; for (let i = 0; i + 1 < west.length; i++) {
    const l = wall(s, west[i], west[i + 1]), low = i === 3 ? CROWN[1] : BACK, n = Math.round(l / 4.2), holes: number[][] = []; if (l > 5 && i < 3) for (let k = 0; k < n; k++) for (const v of [-5.4, -1.6, 2.4, 6.4, 10]) { const c = ((k + 0.5) * l) / n; holes.push([c - 0.55, c + 0.55, v, v + 1.6]) }
    if (i < 3) holed(s, 0, l, BACK, -7.4, [], GRANITE); holed(s, 0, l, i < 3 ? -7.4 : low, 13.3, holes, i < 3 ? ROSY : STONE); holes.forEach((h, k) => { sash(s, h, 800 + i * 40 + k, { deep: 0.2, side: ROSY }); if (!small) framed(s, h, 0, 0.13, 0.03, STONE, 0.1) })
  }
}
/** The flag over the gable. */
const MAST = 28.6
export const over: Flag = (() => { const [x, z] = at(CENTRE + 0.1, -2.6), [px, pz] = at(CENTRE + 1.1, -2.1); return { x, y: BASE + MAST - 0.2, z, way: [px - x, pz - z], long: 2.7 } })()

export function church(s: Shape) {
  on(s, CENTRE, 0); low(s); high(s); roofs(s); s.tube([[0, UPPER.top, -2.6], [0, MAST, -2.6]], [0.07, 0.04], STEEL, small ? 4 : 8); rails(s, [[5, -4.4], [9.2, -4.4], [9.2, -12]], 13.3, [0.5, 1]); flank(s)
}
