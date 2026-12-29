/** The two towers of San Isidro, that were never carried as high as they were meant to be: a shaft of granite and white plaster on a plinth, a cornice on paired blocks, a belfry with cut corners and bells behind a cage of iron, a low cap of slate, a point of lead with a cross. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { cross } from '../almudena/towers'
import { along, quad } from '../cortes/plan'
import { bracket } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { ledge, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { BASE, COPPER, CORNICE, cut, DARK, fine, GRANITE, IRON, LEAD, on, PLASTER, RAIL, RIB, SHADED, sides, SLATE, SMOOTH, TOWERED } from './plan'
import { TOWER, TOWERS } from './places'

const SHAFT = TOWER - 0.12, BELFRY = 3.2, CHAMFER = 1.3, OPEN = { half: 0.76, foot: 23.35, spring: 25.2 }, BELL = { half: 0.62, foot: 29.55, spring: 31.25 }
const square = (h: number): Spot[] => [[-h, h], [h, h], [h, -h], [-h, -h]]
/** Half as wide as the cap is at a part of its height. */
const HALVES: Spot[] = [[0, 1], [0.12, 0.99], [0.3, 0.93], [0.5, 0.82], [0.68, 0.67], [0.84, 0.47], [0.95, 0.28], [1, 0.18]]

function shaft(s: Shape, e: number, k: number) {
  const { cornice: [low] } = TOWERED, h = SHAFT, { half, foot, spring } = OPEN, n = fine(12)
  // The plinth, as high as the rail between the towers.
  quad(s, -h - 0.1, h + 0.1, CORNICE[1] - 0.6, RAIL - 0.2, 0.14, GRANITE); for (const x of [-1, 1]) s.box(x * (h - 0.62) - 0.72, CORNICE[1], 0, x * (h - 0.62) + 0.72, RAIL - 0.22, 0.26, SMOOTH, 'kb')
  // Pillars of granite at the corners, fields of plaster in two rows, a frame of stone with two openings over one another.
  const ring = e > 0 && k !== 2, slot = [-0.5, 0.5, 19.95, 21.8]
  plain(s, -h, h, RAIL - 0.2, 22.6, ring ? [] : [slot], PLASTER); cell(s, -h, h, 22.6, low, 0, arched(0, half, foot, spring), 0.6, PLASTER, SMOOTH, n); quad(s, -half, half, foot, spring + half, -0.6, DARK)
  for (const x of [-1, 1]) s.box(x * (h - 0.62) - 0.62, RAIL - 0.1, 0, x * (h - 0.62) + 0.62, low - 0.34, 0.12, GRANITE, 'kbt').box(x * (h - 0.62) - 0.68, RAIL - 0.1, 0, x * (h - 0.62) + 0.68, RAIL + 0.22, 0.17, SMOOTH, 'kb').box(x * (h - 0.62) - 0.7, low - 0.4, 0, x * (h - 0.62) + 0.7, low - 0.2, 0.2, SMOOTH, 'k')
  s.box(-h + 1.24, 22.02, 0, -1.14, 22.2, 0.06, SMOOTH, 'klr').box(1.14, 22.02, 0, h - 1.24, 22.2, 0.06, SMOOTH, 'klr').box(-h + 1.24, RAIL - 0.12, 0, h - 1.24, RAIL + 0.1, 0.1, SMOOTH, 'klr')
  for (const x of [-1, 1]) s.box(x * 0.96 - 0.17, RAIL, 0, x * 0.96 + 0.17, 22.3, 0.07, SMOOTH, 'kb').box(x * (half + 0.14) - 0.14, foot, 0, x * (half + 0.14) + 0.14, spring, 0.1, SMOOTH, 'kb').box(x * (half + 0.4) - 0.14, 24.6, 0, x * (half + 0.4) + 0.14, spring + 0.9, 0.07, SMOOTH, 'k'); hoop(s, 0, spring, half, 0, 0.28, 0.1, SMOOTH, false, n * 2)
  s.box(-1.42, 22.4, 0, 1.42, 22.72, 0.36, SMOOTH, 'k').box(-half - 0.28, 22.72, 0, half + 0.28, foot, 0.08, SMOOTH, 'k'); for (const x of [-0.96, 0.96]) bracket(s, x, 22.4, 0.24, 0.55, 0.28, SMOOTH)
  if (ring) { s.box(-0.8, 19.55, 0, 0.8, 22.1, 0.03, PLASTER, 'kb'); hoop(s, 0, 20.9, 0.6, 0.03, 0.12, 0.09, SHADED, true, fine(24)) } else { reveal(s, slot, 0, 0.4, SMOOTH); quad(s, slot[0], slot[1], slot[2], slot[3], -0.4, DARK); s.box(-0.8, slot[3], 0, 0.8, slot[3] + 0.3, 0.05, SMOOTH, 'k') }
  if (!small) s.box(-0.62, 21.95, 0, 0.62, 22.3, 0.05, PLASTER, 'k')
}
function belfry(s: Shape) {
  const { belfry: v, head: [top] } = TOWERED, { half, foot, spring } = BELL, w = BELFRY - CHAMFER, n = fine(12)
  cell(s, -w, w, v - 0.2, top, 0, arched(0, half, foot, spring), 0.55, PLASTER, SMOOTH, n)
  for (const x of [-1, 1]) s.box(x * (w - 0.3) - 0.3, v, 0, x * (w - 0.3) + 0.3, top - 0.3, 0.1, SMOOTH, 'kbt').box(x * (w - 0.3) - 0.34, top - 0.34, 0, x * (w - 0.3) + 0.34, top - 0.16, 0.16, SMOOTH, 'k').box(x * (half + 0.13) - 0.13, foot, 0, x * (half + 0.13) + 0.13, spring, 0.09, SMOOTH, 'kb').box(x * (half + 0.36) - 0.13, 30.9, 0, x * (half + 0.36) + 0.13, 32.05, 0.07, SMOOTH, 'k')
  hoop(s, 0, spring, half, 0, 0.26, 0.09, SMOOTH, false, n * 2); s.box(-half - 0.26, foot - 0.2, 0, half + 0.26, foot, 0.12, SMOOTH, 'k').box(-half - 0.5, 32.05, 0, half + 0.5, 32.25, 0.12, SMOOTH, 'k')
  // A bell on its beam, and the cage before it.
  s.lathe([[0, 30.25], [0.36, 30.25], [0.33, 30.4], [0.25, 30.75], [0.2, 31], [0, 31.08]], 12, COPPER, 0, -1.1).box(-0.62, 31.05, -1.2, 0.62, 31.25, -1, SHADED, '')
  const o = 0.42, x = half + 0.22, y0 = foot - 0.3, y1 = 32.2; along(-x, x, 0.24, (u) => s.box(u - 0.014, y0, o - 0.014, u + 0.014, y1, o + 0.014, IRON, 'tb')); for (let i = 0, m = small ? 4 : 9; i <= m; i++) { const q = y0 + ((y1 - y0) * i) / m; s.box(-x, q - 0.015, o - 0.012, x, q + 0.015, o + 0.012, IRON, 'lr'); for (const e of [-1, 1]) s.box(e * x - 0.013, q - 0.013, 0, e * x + 0.013, q + 0.013, o, IRON, 'kf') }
}

export function tower(s: Shape, place: Spot) {
  const [u, w] = place, e = Math.sign(u), { cornice: [low, high], belfry: foot, head: [eaves, over], cap, neck, cross: point } = TOWERED
  sides(s, place, SHAFT, (k) => shaft(s, e, k)); on(s, u, w)
  run(s, square(SHAFT), [[0.1, RAIL - 0.22], [0.3, RAIL - 0.2], [0.34, RAIL - 0.06], [0.1, RAIL + 0.02]], SMOOTH)
  run(s, square(SHAFT), [[0, low - 0.24], [0.14, low - 0.2], [0.16, low], [0.16, low + 0.3], [0.62, low + 0.34], [0.66, low + 0.66], [0.78, low + 0.76], [0.92, low + 0.94], [0.96, high], [-0.4, high + 0.05]], SMOOTH)
  sides(s, place, SHAFT, () => { const n = small ? 4 : 6; for (let i = 0; i < n; i++) for (const d of [-0.15, 0.15]) { const x = -SHAFT + ((i + 0.5) * SHAFT * 2) / n + d; s.box(x - 0.1, low + 0.04, 0.1, x + 0.1, low + 0.33, 0.58, SMOOTH, 'kt') } })
  // The plinth of the belfry, with a few turned posts in the middle of every side.
  on(s, u, w); run(s, square(3.42), [[0, high], [0, foot - 0.2], [0.09, foot - 0.16], [0.11, foot - 0.02], [-0.6, foot]], SMOOTH)
  sides(s, place, 3.42, () => { s.box(-0.9, high + 0.2, 0, 0.9, foot - 0.26, 0.012, SHADED, 'k'); for (const x of [-1.9, 1.9]) s.box(x - 0.6, high + 0.08, 0, x + 0.6, foot - 0.22, 0.08, GRANITE, 'k'); if (!small) for (let i = 0; i < 5; i++) s.lathe([[0.05, 0], [0.085, 0.3], [0.045, 0.75], [0.07, 1]].map(([r, t]) => [r, high + 0.2 + t * (foot - high - 0.46)] as const), 5, SMOOTH, -0.72 + i * 0.36, 0.05) })
  on(s, u, w); const from = s.corners, line = cut(BELFRY, CHAMFER); sides(s, place, BELFRY, () => belfry(s)); on(s, u, w)
  // The cut corners: granite with a sunk field.
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, far = (BELFRY * 2 - CHAMFER) / Math.SQRT2, half = CHAMFER / Math.SQRT2; on(s, u + Math.sin(a) * far, w + Math.cos(a) * far, a); quad(s, -half, half, foot - 0.2, eaves, 0, GRANITE); for (const x of [-1, 1]) s.box(x * (half - 0.16) - 0.16, foot, 0, x * (half - 0.16) + 0.16, eaves - 0.2, 0.1, SMOOTH, 'kbt') }
  on(s, u, w); run(s, line, [[0.02, foot], [0.16, foot + 0.02], [0.16, foot + 0.2], [0.02, foot + 0.28]], SMOOTH)
  run(s, line, [[0, eaves - 0.2], [0.12, eaves - 0.16], [0.14, eaves + 0.16], [0.24, eaves + 0.24], [0.5, eaves + 0.36], [0.54, eaves + 0.56], [0.62, eaves + 0.7], [0.62, over], [-0.5, over + 0.06]], SMOOTH); ledge(s, from, BASE, foot)
  // The cap: slate over all eight sides, ribs of lead between them.
  const rows = small ? HALVES.filter((_, i) => i % 2 === 0 || i === 7) : HALVES, rim = cut(BELFRY - 0.14, CHAMFER - 0.05), at = ([x, z]: Spot, [t, r]: Spot): P3 => [x * r, over + 0.02 + (cap - over) * t, z * r]
  rim.forEach((a, i) => { const b = rim[(i + 1) % 8]; for (let j = 0; j + 1 < rows.length; j++) { s.flat([at(a, rows[j]), at(b, rows[j]), at(b, rows[j + 1]), at(a, rows[j + 1])], SLATE); s.bar(at(a, rows[j]), at(a, rows[j + 1]), 0.12, 0.07, RIB) } })
  run(s, cut(0.62, 0.25), [[0.16, cap - 0.16], [0.2, cap], [0.12, cap + 0.1], [0, cap + 0.4], [-0.14, cap + 0.8], [-0.2, cap + 1.5], [-0.12, cap + 1.56], [-0.12, cap + 1.7], [-0.28, cap + 1.8], [-0.34, neck - 0.5], [-0.28, neck - 0.44], [-0.28, neck - 0.3], [-0.42, neck - 0.2], [-0.5, neck + 0.1]], LEAD)
  s.lathe([[0, neck], [0.13, neck + 0.12], [0, neck + 0.28]], 8, LEAD); s.box(-0.022, neck, -0.022, 0.022, point - 1.2, 0.022, IRON, 'b'); cross(s, point - 1.6, point, 0.42, true)
}
export const towers = (s: Shape) => { for (const place of TOWERS) tower(s, place) }
