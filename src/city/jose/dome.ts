/** The two domes of San José: over the crossing a square of worn plaster with its corners cut off, a broad roof of slate on it, a lantern clad in slate with a scroll at every corner, a bell-shaped cap, a spire, a ball and an iron cross; over the chapel on the back street a smaller one of the same make. */
import { small } from '../../core/small'
import { cross } from '../almudena/towers'
import { quad } from '../cortes/plan'
import { orb } from '../encarnacion/plan'
import { lid, run, slab } from '../espana/mould'
import { framed } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { cut, octagon } from '../stand'
import type { Spot } from '../thing'
import { tiled } from '../villa/brickwork'
import { DOME, DRUM, HOUSES, SMALL } from './places'
import { block, DARK, eight, LEAD, on, PLASTER, RENDER, sides, SLATE, wall } from './plan'

const TAN = Math.tan(Math.PI / 8)
/** The slate over the crossing and over the chapel, by rings: half as wide, how high; where their lanterns stand, how much smaller the second one is. */
export const SHELL: Spot[] = [[7.85, 27.42], [6.5, 28.35], [4.9, 29.6], [3.4, 30.85], [2.5, 31.8]], LAMP = 32.75, CHAPEL: Spot[] = [[5.25, 17.7], [3.4, 19], [1.85, 20.35]], LESSER = { foot: 21.1, k: 0.73 }

/** A lantern of eight sides on its steps, from there to the top of the cross; k: how large, 1 being 13.3 metres high. */
export function lantern(s: Shape, spot: Spot, foot: number, k: number) {
  const r = 1.36 * k, side = r * TAN, y = (v: number) => foot + v * k, eaves = y(3.55); on(s, ...spot)
  run(s, octagon(2.36 * k), [[0, y(-1.15)], [0, y(-0.75)], [0.1 * k, y(-0.7)], [0.14 * k, y(-0.5)], [-0.1 * k, y(-0.42)], [-0.12 * k, y(-0.1)], [-0.02 * k, y(-0.06)], [0, y(0.04)], [-1 * k, y(0.12)]], LEAD)
  eight(s, spot, r, (i) => {
    const h = [-0.3 * k, 0.3 * k, y(0.62), y(2.62)]; quad(s, -side, side, y(-0.05), eaves, 0, SLATE); quad(s, h[0], h[1], h[2], h[3], 0.012, DARK); framed(s, h, 0, 0.09 * k, 0.07 * k, LEAD, 0.08 * k); if (small) return
    for (const v of [1.2, 1.9]) s.box(h[0], y(v), 0.012, h[1], y(v + 0.05), 0.04, LEAD, 'klr'); block(s, -0.02 * k, 0.02 * k, h[2], h[3], 0.05, LEAD, 'k', 0.01); block(s, -0.22 * k, 0.22 * k, y(2.86), y(3.2), 0.07 * k, LEAD); if (i % 2) block(s, -0.1 * k, 0.1 * k, y(2.92), y(3.14), 0.12 * k, SLATE)
  })
  // A pillar banded with slate on every corner, a scroll that leans against its foot.
  eight(s, spot, r / Math.cos(Math.PI / 8), () => {
    s.box(-0.2 * k, y(-0.05), -0.3 * k, 0.2 * k, eaves, 0.14 * k, SLATE, 'kbt'); if (!small) for (const v of [1.45, 2.05, 2.65]) s.box(-0.23 * k, y(v), -0.2 * k, 0.23 * k, y(v + 0.32), 0.18 * k, LEAD, 'k')
    slab(s, (small ? [[0, 0], [1.02, 0], [0.98, 0.42], [0.36, 0.9], [0.12, 1.5], [0, 1.5]] : [[0, 0], [1.02, 0], [1.08, 0.24], [0.98, 0.46], [0.74, 0.54], [0.5, 0.7], [0.36, 1], [0.24, 1.36], [0.1, 1.5], [0, 1.5]]).map(([a, b]): Spot => [a * k, y(b)]), -0.15 * k, 0.15 * k, LEAD, true)
  }, Math.PI / 8)
  // The cornice, the cap with its ribs, the spire that swings out at its foot.
  on(s, ...spot); run(s, octagon(r), [[0, y(3.5)], [0.12 * k, y(3.54)], [0.16 * k, y(3.74)], [0.4 * k, y(3.84)], [0.46 * k, y(4.02)], [0.56 * k, y(4.06)], [0.56 * k, y(4.14)], [-0.2 * k, y(4.2)]], LEAD)
  const cap: Spot[] = [[1.78, 4.16], [1.72, 4.62], [1.5, 5.12], [1.12, 5.62], [0.62, 6.02]], bell = small ? cap.filter((_, i) => i % 2 === 0) : cap; for (let i = 0; i + 1 < bell.length; i++) { const [[a, v], [b, w]] = [bell[i], bell[i + 1]]; eight(s, spot, 0, () => s.flat([[-a * k * TAN, y(v), a * k], [a * k * TAN, y(v), a * k], [b * k * TAN, y(w), b * k], [-b * k * TAN, y(w), b * k]], SLATE)); if (!small) eight(s, spot, 0, () => { const c = k / Math.cos(Math.PI / 8); s.bar([0, y(v) + 0.01, a * c], [0, y(w) + 0.01, b * c], 0.1 * k, 0.09 * k, LEAD, [0, 0.6, 1]) }, Math.PI / 8) }
  on(s, ...spot); run(s, octagon(k), [[-0.42 * k, y(5.95)], [-0.3 * k, y(6.05)], [-0.14 * k, y(6.12)], [-0.14 * k, y(6.24)], [-0.42 * k, y(6.5)], [-0.62 * k, y(7.2)], [-0.75 * k, y(8.4)], [-0.9 * k, y(10.05)]], SLATE)
  s.lathe(([[0.1, 10], [0.2, 10.12], [0.2, 10.22], [0.08, 10.3], [0.06, 10.45]] as const).map(([a, v]) => [a * k, y(v)] as const), small ? 6 : 10, LEAD); orb(s, 0, y(10.8), 0, 0.42 * k, LEAD); cross(s, y(11.18), y(13.3), 0.66 * k, false)
}
/** Slate from ring to ring over a square with its corners cut; lead on its edges. */
function slates(s: Shape, spot: Spot, rings: Spot[], low: number, high: number) {
  on(s, ...spot); const outline = (i: number) => { const t = i / (rings.length - 1), h = rings[i][0]; return cut(h, h * (low + (high - low) * t)) }
  for (let i = 0; i + 1 < rings.length; i++) { const [a, b, v, w] = [outline(i), outline(i + 1), rings[i][1], rings[i + 1][1]]; for (let j = 0; j < 8; j++) { const q = (j + 1) % 8; s.flat([[a[j][0], v, a[j][1]], [a[q][0], v, a[q][1]], [b[q][0], w, b[q][1]], [b[j][0], w, b[j][1]]], SLATE); if (!small) s.bar([a[j][0], v + 0.02, a[j][1]], [b[j][0], w + 0.02, b[j][1]], 0.13, 0.05, LEAD, [a[j][0], Math.hypot(...a[j]), a[j][1]]) } }
}
/** The square over the crossing: plaster that has come off in places, flat pillars at its corners, a cornice, a skirt of tiles about its foot. */
function drum(s: Shape) {
  const { half, cut: by, eaves } = DRUM, line = cut(half, by), foot = 21.6; on(s, ...DOME)
  run(s, line, [[0, foot], [0, eaves - 0.5]], PLASTER); run(s, line, [[0, 24.3], [0.1, 24.34], [0.12, 24.52], [0, 24.6]], PLASTER); run(s, line, [[0, eaves - 0.85], [0.12, eaves - 0.8], [0.16, eaves - 0.5], [0.4, eaves - 0.36], [0.44, eaves - 0.12], [0.58, eaves - 0.06], [0.6, eaves + 0.08], [0, eaves + 0.16]], PLASTER)
  if (!small) for (let i = 0; i < 8; i++) { const [a, b] = [line[i], line[(i + 1) % 8]].map(([u, w]): Spot => [DOME[0] + u, DOME[1] + w]), long = wall(s, a, b); for (const [p, q] of long > 5 ? [[0, 0.7], [long - 0.7, long]] : []) block(s, p, q, 24.6, eaves - 0.84, 0.09, PLASTER); if (long > 5) for (const [u, v, h] of [[long * 0.3, 23.3, 0.5], [long * 0.62, 23.5, 0.36]]) quad(s, u, u + 1.6, v, v + h, 0.012, RENDER) }
  sides(s, DOME, 0, () => tiled(s, [-half - 1.1, 22.55, half + 1.3], [half + 1.1, 22.55, half + 1.3], [half - 0.6, 23.4, half - 0.05], [-half + 0.6, 23.4, half - 0.05]))
}
export function domes(s: Shape) {
  drum(s); slates(s, DOME, SHELL, 0.33, 0.52); on(s, ...DOME); lid(s, octagon(2.45), SHELL[SHELL.length - 1][1], LEAD); lantern(s, DOME, LAMP, 1)
  // The chapel: walls of brown plaster with flat pillars, a cornice, its slate and its lantern.
  const { ring, eaves } = HOUSES.chapel
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], long = wall(s, a as Spot, b as Spot); quad(s, 0, long, 4, eaves - 0.4, 0, RENDER); if (!small) for (const [p, q] of [[0, 0.9], [long - 0.9, long]]) block(s, p, q, 7, eaves - 0.6, 0.1, RENDER) })
  on(s, 0, 0); run(s, [...ring] as Spot[], [[0, eaves - 0.75], [0.12, eaves - 0.7], [0.16, eaves - 0.4], [0.36, eaves - 0.3], [0.4, eaves - 0.08], [0.5, eaves - 0.02], [0.5, eaves + 0.08], [0, eaves + 0.14]], RENDER)
  slates(s, SMALL, CHAPEL, 0.12, 0.5); on(s, ...SMALL); lid(s, octagon(1.8), CHAPEL[CHAPEL.length - 1][1], LEAD); lantern(s, SMALL, LESSER.foot, LESSER.k)
}
