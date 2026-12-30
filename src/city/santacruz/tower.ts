/** The tower of Santa Cruz, one of the highest of old Madrid: the rose in its deep pointed arch, fields of slanting bricks, a clock on every side, three tall openings for the bells, a crown of white stone. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { coin, quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { lid, run, slab } from '../espana/mould'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { arcade, block, both, BLOCKS, BRICK, cap, DARK, gothic, INK, lattice, on, opened, pointed, RED, roll, sides, STONE, SUNK, WHITE } from './plan'

/** The tower: its middle, half as wide as its walls stand, where the bricks end, how far out and how high the ledge of the crown goes, the wall round its roof. */
export const TOWER = { w: -4.57, half: 4.17, bricks: 47.02, ledge: 49.76, out: 0.6, top: 52.08, wall: 0.18 } as const
/** Its buttresses: from where to where, and in three steps how far they stand out before the wall and where the slope over each of them lies. */
export const BUTTRESS = { from: 3.35, to: 4.46, steps: [{ out: 1.55, foot: 9.9, top: 11 }, { out: 1.15, foot: 17.25, top: 18.6 }, { out: 0.8, foot: 32.2, top: 35.54 }] } as const
/** The deep arch over the rose: half as wide, where it springs and ends, how deep; the rose; the clocks. */
export const ARCH = { half: 2.92, spring: 17.9, apex: 21.2, deep: 0.4 } as const, ROSE = { v: 17.38, r: 2.22 } as const, CLOCK = { v: 29.52, r: 0.75 } as const
/** The openings of the bells: their middles, half as wide, their sill, where their arches spring and end. */
export const BELLS = { at: [-1.52, 0, 1.52], half: 0.46, sill: 36.34, spring: 43.6, apex: 44.45 } as const
/** Where the walls begin that rise out of the roofs. */
const HIDDEN = 14

/** The white rose: eight wheels with lobes of their own round a small one, points between them, all before dark glass. */
function rose(s: Shape) {
  const { v, r } = ROSE, w = -ARCH.deep, at = (a: number, d: number): Spot => [Math.cos(a) * d, v + Math.sin(a) * d], n = 8
  coin(s, 0, v, w + 0.02, r, DARK, fine(40)); hoop(s, 0, v, r - 0.2, w + 0.02, 0.28, 0.24, WHITE, true, fine(40)); hoop(s, 0, v, r - 0.34, w + 0.02, 0.08, 0.14, STONE, true, fine(32)); hoop(s, 0, v, 0.36, w + 0.02, 0.13, 0.16, WHITE, true, fine(16))
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * Math.PI * 2, [c, y] = at(a, 1.26); hoop(s, c, y, 0.38, w + 0.02, 0.12, 0.16, WHITE, true, fine(16))
    if (!small) for (let i = 0; i < 6; i++) { const b = a + (i / 6) * Math.PI * 2; hoop(s, c + Math.cos(b) * 0.26, y + Math.sin(b) * 0.26, 0.085, w + 0.02, 0.045, 0.1, STONE, true, 8) }
    const g = (k / n) * Math.PI * 2; for (const [d, q] of [[1.68, 0.13], [0.72, 0.12]]) { const [x, z] = at(g, d); hoop(s, x, z, q, w + 0.02, 0.07, 0.12, STONE, true, 8) }
  }
}
/** The clock in its ring of bricks: a white face, strokes for the hours, two hands. */
function clock(s: Shape) {
  const { v, r } = CLOCK; hoop(s, 0, v, r, 0, 0.3, 0.16, RED, true, fine(28)); coin(s, 0, v, 0.1, r + 0.02, WHITE, fine(28)); hoop(s, 0, v, r - 0.05, 0.1, 0.05, 0.03, INK, true, fine(24))
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, p = (d: number): P3 => [Math.sin(a) * d, v + Math.cos(a) * d, 0.115]; s.bar(p(r - 0.24), p(r - 0.08), i % 3 ? 0.035 : 0.065, 0.02, INK, [0, 0, 1]) }
  for (const [a, l, t] of [[1.35, 0.36, 0.06], [3.75, 0.56, 0.04]]) s.bar([0, v, 0.13], [Math.sin(a) * l, v + Math.cos(a) * l, 0.13], t, 0.025, INK, [0, 0, 1])
}
/** The three openings of the bells with their orders of brick, slats of stone, a star of stone in their heads. */
function bells(s: Shape) {
  const { at, half, sill, spring, apex } = BELLS, H = TOWER.half, edges = [-H, -0.76, 0.76, H], top = 45.2
  at.forEach((c, i) => {
    opened(s, edges[i], edges[i + 1], sill, top, 0, gothic(c, half, sill, spring, apex), 0.5, BRICK, SUNK, fine(10)); quad(s, c - half, c + half, sill, apex, -0.75, DARK)
    roll(s, [[c - half - 0.05, sill + 0.7], ...pointed(c, half + 0.05, spring, apex + 0.05, fine(12)), [c + half + 0.05, sill + 0.7]], 0.02, 0.075, RED); roll(s, pointed(c, half + 0.22, spring, apex + 0.3, fine(12)), 0.02, 0.07, RED)
    slab(s, [[-0.5, sill + 0.75], [-0.5, sill], [0.1, sill], [0.1, sill + 0.08]], c - half, c + half, WHITE, true); const n = small ? 4 : 7, h = (spring - 0.35 - sill - 0.9) / n
    for (let k = 0; k < n; k++) { const v = sill + 1.15 + k * h; slab(s, [[-0.62, v + h * 0.52], [-0.62, v + h * 0.4], [-0.16, v - 0.06], [-0.12, v + 0.03]], c - half, c + half, WHITE, true, 'k') }
    const v = spring + 0.12; block(s, c - half, c + half, spring - 0.32, spring - 0.2, -0.12, WHITE, 'k', -0.32); for (let k = 0; k < (small ? 3 : 5); k++) { const a = Math.PI / 2 + (k / (small ? 3 : 5)) * Math.PI * 2; hoop(s, c + Math.cos(a) * 0.19, v + Math.sin(a) * 0.19, 0.1, -0.24, 0.05, 0.1, WHITE, true, 8) } hoop(s, c, v, 0.33, -0.24, 0.12, 0.09, WHITE, true, fine(14))
  })
}
/** The crown: white ribs that lean out of the wall, pointed arches between them, over it a wall with small openings round the roof. */
function crown(s: Shape) {
  const { half: H, bricks: v, ledge, out, top, wall: o } = TOWER, many = small ? 7 : 14, L = H + out, p = (2 * L) / many
  s.flat([[-H, v, 0], [H, v, 0], [H + 0.34, 49.4, 0.34], [-H - 0.34, 49.4, 0.34]], STONE); block(s, -H - 0.1, H + 0.1, v, v + 0.14, 0.1, WHITE, 'k')
  for (let i = 0; i <= many; i++) { const k = i / many, foot = -H + 2 * H * k, head = -L + 2 * L * k, u = Math.min(Math.max(foot * 0.5 + head * 0.5, -H + 0.02), H - 0.02); slab(s, [[0, v + 0.14], [0.12, v + 0.14], [0.2, v + 1.25], [0.42, v + 1.75], [out, v + 1.95], [out, v + 2.4], [0, v + 2.4]], u - 0.085, u + 0.085, WHITE, true) }
  for (let i = 0; i < many; i++) { const c = -L + (i + 0.5) * p; opened(s, c - p / 2, c + p / 2, v + 1.9, ledge - 0.24, out, gothic(c, p * 0.34, v + 1.9, v + 2, v + 2.32), 0.3, WHITE, STONE, small ? 4 : 6) }
  // The wall about the roof, with a rail and small pointed openings.
  const n = small ? 8 : 15, P = H + o, q = (2 * P - 0.7) / n, foot = ledge + 0.95; block(s, -P, P, ledge, foot, o, BLOCKS, 'k'); for (const [a, b] of [[-P, -P + 0.35], [P - 0.35, P]]) quad(s, a, b, foot, top - 0.2, o, STONE)
  for (let i = 0; i < n; i++) { const c = -P + 0.35 + (i + 0.5) * q; opened(s, c - q / 2, c + q / 2, foot, top - 0.2, o, gothic(c, q * 0.3, foot + 0.06, foot + 0.55, foot + 0.82), 0.26, STONE, STONE, 4) } quad(s, -P + 0.26, P - 0.26, foot, top - 0.2, o - 0.26, STONE)
}
/** What stands on one side of the tower over the roofs: its buttresses, the field with the clock, small arches, bells, a frieze, the crown. */
function high(s: Shape, front: boolean) {
  const { half: H, bricks } = TOWER, { from, to, steps } = BUTTRESS, last = steps[2]
  quad(s, -H, H, front ? ARCH.apex + 0.1 : HIDDEN, BELLS.sill, 0, BRICK); quad(s, -H, H, 45.2, bricks, 0, BRICK)
  both((e) => { const [a, b] = [e * from, e * to], v0 = front ? steps[1].foot : HIDDEN; block(s, a, b, v0, last.foot, last.out, BRICK, 'kb'); for (let i = 0; i < 3; i++) cap(s, a, b, last.foot + i * 1.1, last.foot + i * 1.1 + (i < 2 ? 0.75 : 1.14), 0, last.out - i * 0.24) ; for (let i = 0; i < 2; i++) block(s, a, b, last.foot + i * 1.1 + 0.3, last.foot + (i + 1) * 1.1, last.out - 0.24 - i * 0.24, WHITE, 'kb') })
  const f = 2.72, bare = (u: number, v: number) => Math.hypot(u, v - CLOCK.v) < CLOCK.r + 0.32; lattice(s, [-f, f, 26.35, 32.35], f / 3, 0.66, 0.11, 0.09, bare)
  if (!small) for (let i = 0; i < 6; i++) for (let j = 0; j < 19; j++) { const c = -f + (i + (j % 2 ? 1 : 0.5)) * (f / 3), v = 26.4 + 0.33 * (j + 0.05); if (c > f - 0.2 || v < 26.5 || v > 32.2 || bare(c, v)) continue; s.flat([[c - 0.19, v, 0.03], [c, v - 0.135, 0.03], [c + 0.19, v, 0.03], [c, v + 0.135, 0.03]], SUNK) }
  for (const [a, b, c, d] of [[-f - 0.16, f + 0.16, 26.18, 26.34], [-f - 0.16, f + 0.16, 32.36, 32.52], [-f - 0.16, -f, 26.34, 32.36], [f, f + 0.16, 26.34, 32.36], [-from, from, 32.62, 32.74], [-from, from, 35.02, 35.2], [-from, from, 35.42, 35.56]]) block(s, a, b, c, d, 0.1, RED)
  clock(s); const n = small ? 9 : 17, p = (2 * from - 0.3) / n
  for (let i = 0; i < n; i++) { const c = -from + 0.15 + (i + 0.5) * p; quad(s, c - p * 0.26, c + p * 0.26, 33.25, 34.2, 0.012, SUNK); s.flat([[c - p * 0.26, 34.2, 0.012], [c + p * 0.26, 34.2, 0.012], [c, 34.5, 0.012]], SUNK); roll(s, [[c - p / 2 + 0.03, 33.2], [c - p / 2 + 0.03, 34.2], [c, 34.62], [c + p / 2 - 0.03, 34.2], [c + p / 2 - 0.03, 33.2]], 0.03, 0.045, RED, 4) } arcade(s, -from, from, 34.66, 35.02, 26, 0.09)
  bells(s); arcade(s, -2.75, 2.75, 45.34, 45.98, 13, 0.1); arcade(s, -2.75, 2.75, 45.9, 46.62, 13, 0.16); block(s, -2.95, 2.95, 46.62, 46.78, 0.16, RED); both((e) => block(s, e * 2.95, e * 2.75, spring_, 46.7, 0.06, RED)); crown(s)
}
const spring_ = BELLS.spring - 0.05

/** The front of the tower between its buttresses: the rose under the great arch, over it eight strips of slanting bricks and a frieze of crosses. */
function front(s: Shape) {
  const { half: H } = TOWER, { from, to, steps } = BUTTRESS, { half, spring, apex, deep } = ARCH, n = fine(24), foot = 8.6
  opened(s, -H, H, foot, apex + 0.1, 0, gothic(0, half, foot, spring, apex), deep, BRICK, SUNK, n); quad(s, -half, half, foot, apex, -deep, BRICK); rose(s)
  for (const [r, w, t] of [[0, 0, 0.1], [0.28, 0.02, 0.09], [-0.26, -0.24, 0.1]]) roll(s, [[-half - r, foot + 1.5], ...pointed(0, half + r, spring, apex + r * 1.15, n), [half + r, foot + 1.5]], w, t, RED); both((e) => block(s, e * 2.1, e * half, 12.2, 12.38, 0.12, WHITE, 'k', -deep))
  // The strips begin over the arch.
  const f = 2.84, over = (u: number, v: number) => Math.abs(u) < half + 0.3 && v < Math.hypot(0, high_(u)) + 0.42; lattice(s, [-f, f, 20.35, 24.55], f / 8, 0.4, 0.075, 0.07, over)
  for (let i = 0; i <= 8; i++) { const u = -f + (i * f) / 4; block(s, u - 0.06, u + 0.06, Math.max(20.3, high_(u) + 0.36), 24.6, 0.1, RED) } for (const [v0, v1] of [[24.6, 24.76], [24.95, 25.05], [25.9, 26.04]]) block(s, -from, from, v0, v1, 0.1, RED)
  for (let i = 0; i < 9; i++) { const c = -f + ((i + 0.5) * f) / 4.5; block(s, c - 0.06, c + 0.06, 25.14, 25.82, 0.08, RED); block(s, c - 0.18, c + 0.18, 25.4, 25.55, 0.08, RED); if (i) block(s, c - f / 4.5 / 2 - 0.05, c - f / 4.5 / 2 + 0.05, 25.05, 25.9, 0.08, RED) }
  // The buttresses in steps: brick over a foot of white stone.
  both((e) => { const [a, b] = [e * from, e * to], [low, mid, top] = steps; block(s, a, b, low.foot, mid.foot, mid.out, BRICK, 'kb'); cap(s, a, b, mid.foot, mid.top, top.out, mid.out); block(s, a, e * (to + 0.06), -0.9, low.foot, low.out, BLOCKS, 'kb'); block(s, a, e * (to + 0.12), -0.9, 6.9, low.out + 0.08, BLOCKS, 'kb'); cap(s, a, e * (to + 0.06), low.foot, low.top, mid.out, low.out); block(s, a, e * (to + 0.2), -0.9, 0.95, low.out + 0.18, BLOCKS, 'kb') })
}
const high_ = (u: number) => { const { half, spring, apex } = ARCH, x = Math.min(Math.abs(u), half), t = apex - spring, r = (half * half + t * t) / (2 * half); return spring + Math.sqrt(Math.max(r * r - (x + r - half) ** 2, 0)) }

export function tower(s: Shape) {
  const { w, half: H, ledge, out, top, wall: o } = TOWER
  sides(s, [0, w], H, (k) => { high(s, k === 0); if (k === 0) front(s) }); on(s, 0, 0)
  const ring = (r: number): Spot[] => [[-r, w + r], [r, w + r], [r, w - r], [-r, w - r]]
  run(s, ring(H + out), [[-0.3, ledge - 0.26], [0, ledge - 0.24], [0.12, ledge - 0.2], [0.14, ledge - 0.06], [0.06, ledge], [-out + o - 0.02, ledge + 0.12]], WHITE); run(s, ring(H + o), [[0, top - 0.22], [0.1, top - 0.18], [0.12, top - 0.04], [0.04, top], [-0.32, top], [-0.34, top - 0.2], [-0.26, top - 0.22]], STONE); lid(s, ring(H + o - 0.2), ledge + 0.5, STONE)
}
