/** The two towers of San Francisco el Grande, one like the other: a yellow shaft with stones at its corners, a belfry behind bars, a cap of lead with the cross of Jerusalem, a ball and a cross. */
import { small } from '../../core/small'
import { square } from '../almudena/plan'
import { arched, cell, hoop } from '../almudena/body'
import { cross } from '../almudena/towers'
import { quad } from '../cortes/plan'
import { quoins } from '../espana/houses/plan'
import { run } from '../espana/mould'
import { framed, ledge } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { BASE, DARK, DULL, IRON, jerusalem, leaded, LIGHT, on, SEAM, WORN, YELLOW } from './plan'
import { TOWERS } from './places'

/** The course and the ledge round the shaft, the foot and the cornice of the belfry, the foot of the cap and of what stands on it, the ball, the point of the cross. */
export const TOWER = { course: 29.6, ledge: 32.2, belfry: 34.3, cornice: 39.6, cap: 41.3, neck: 45.2, ball: 48.75, point: 51.5 }
const SHAFT = 3.3, BELFRY = 3.12, OPEN = { r: 0.86, foot: 34.9, spring: 37.55 }

/** All four sides, one after the other. */
const sides = (s: Shape, u: number, w: number, half: number, side: (k: number) => void) => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; on(s, u + Math.sin(a) * half, w + Math.cos(a) * half, a); side(k) } }
/** Half as wide as the cap is at a part of its height: a skirt, then a round shoulder. */
const HALVES: Spot[] = [[0, 2.75], [0.08, 2.52], [0.2, 2.36], [0.4, 2.24], [0.62, 1.96], [0.8, 1.52], [0.93, 0.98], [1, 0.6]]
const bulge = (t: number) => { let i = 0; while (i + 2 < HALVES.length && HALVES[i + 1][0] < t) i++; const [a, b] = [HALVES[i], HALVES[i + 1]]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]) }
/** A square with round corners. */
const soft = (a: number): Spot => { const c = Math.cos(a), z = Math.sin(a), k = 1 / (Math.abs(c) ** 7 + Math.abs(z) ** 7) ** (1 / 7); return [z * k, c * k] }

function tower(s: Shape, u: number, w: number) {
  sides(s, u, w, SHAFT, () => {
    quad(s, -SHAFT, SHAFT, 15, TOWER.ledge - 0.6, 0, YELLOW); for (const e of [-1, 1]) quoins(s, e * SHAFT, 15, TOWER.course, 1.5, 0.05, WORN, e as 1 | -1, 0.42)
    const hole = [-0.34, 0.34, 24.6, 25.6]; s.box(hole[0], hole[2], -0.02, hole[1], hole[3], 0.006, DARK, 'k'); framed(s, hole, 0, 0.1, 0.05, WORN)
  })
  on(s, u, w)
  run(s, square(SHAFT), [[0, TOWER.course], [0.08, TOWER.course + 0.04], [0.08, TOWER.course + 0.2], [0.18, TOWER.course + 0.3], [0, TOWER.course + 0.38]], WORN)
  run(s, square(SHAFT), [[0, 31.2], [0.1, 31.26], [0.1, 31.55], [0.42, 31.78], [0.48, TOWER.ledge - 0.1], [0.42, TOWER.ledge], [0, TOWER.ledge + 0.06]], WORN)
  run(s, square(SHAFT - 0.02), [[0, TOWER.ledge], [0, 33.9], [0.06, 33.94], [0.1, 34.1], [0.06, TOWER.belfry - 0.04], [-0.3, TOWER.belfry]], WORN)
  const from = s.corners
  sides(s, u, w, BELFRY, () => {
    const { r, foot, spring } = OPEN, h = BELFRY, top = TOWER.cornice, n = small ? 6 : 12
    if (!small) for (const e of [-1, 0, 1]) s.box(e * 2.1 - 0.62, 32.6, SHAFT - h, e * 2.1 + 0.62, 33.7, SHAFT - h + 0.02, WORN, 'k')
    cell(s, -h, h, TOWER.belfry - 0.3, top, 0, arched(0, r, foot, spring), 0.7, YELLOW, LIGHT, n); quad(s, -r - 0.1, r + 0.1, foot - 0.1, spring + r + 0.1, -0.7, DARK)
    hoop(s, 0, spring, r, 0, 0.26, 0.09, LIGHT, false, n * 2); for (const e of [-1, 1]) { const [a, b] = [e * r, e * (r + 0.26)].sort((p, q) => p - q); s.box(a, foot, 0, b, spring, 0.09, LIGHT, 'kb') } s.box(-r - 0.36, foot - 0.2, 0, r + 0.36, foot, 0.2, WORN, 'k')
    // Flat pillars, two at either side, under one beam.
    for (const e of [-1, 1]) for (const [c, half, out] of [[2.76, 0.36, 0.13], [1.92, 0.3, 0.13]]) s.box(e * c - half, TOWER.belfry, 0, e * c + half, top - 0.5, out, LIGHT, 'kb').box(e * c - half - 0.05, top - 0.5, 0, e * c + half + 0.05, top - 0.34, out + 0.06, LIGHT, 'k').box(e * c - half - 0.02, top - 0.34, 0, e * c + half + 0.02, top, out + 0.02, LIGHT, 'k')
    // Bars that stand out before the opening like a cage.
    const out = 0.34; for (let i = 0, m = small ? 4 : 9; i <= m; i++) { const x = -r - 0.05 + ((r * 2 + 0.1) * i) / m; s.box(x - 0.014, foot + 0.1, out - 0.014, x + 0.014, spring + 0.32, out + 0.014, IRON, 'tb') } for (let i = 0, m = small ? 3 : 7; i <= m; i++) { const v = foot + 0.12 + ((spring + 0.18 - foot) * i) / m; s.box(-r - 0.06, v - 0.016, out - 0.012, r + 0.06, v + 0.016, out + 0.016, IRON, 'lr'); for (const e of [-1, 1]) s.box(e * (r + 0.05) - 0.014, v - 0.014, 0, e * (r + 0.05) + 0.014, v + 0.014, out, IRON, 'kf') }
  })
  on(s, u, w); const v = TOWER.cornice
  run(s, square(BELFRY), [[0.16, v - 0.02], [0.16, v + 0.24], [0.22, v + 0.3], [0.1, v + 0.36], [0.1, v + 0.72], [0.2, v + 0.8], [0.26, v + 0.98], [0.58, v + 1.1], [0.6, v + 1.26], [0.7, v + 1.42], [0.72, v + 1.52], [-0.4, v + 1.6]], LIGHT); ledge(s, from, BASE, TOWER.belfry)
  run(s, square(2.82), [[0, v + 1.52], [0, TOWER.cap], [-0.3, TOWER.cap + 0.03]], WORN)
  const { cap, neck } = TOWER, n = small ? 24 : 48; leaded(s, (a, t) => { const [x, z] = soft(a), k = bulge(t); return [x * k, cap + (neck - cap) * t, z * k] }, Array.from({ length: n + 1 }, (_, i) => -Math.PI / 4 + (i / n) * Math.PI * 2), small ? 7 : 12, (i) => (i % (n / 4) ? (i % 3 || small ? undefined : [0.045, 0.035]) : [0.16, 0.06]))
  sides(s, u, w, 2.12, () => jerusalem(s, 0, 43.05, 0, 0.78, SEAM, 0.16)); on(s, u, w)
  run(s, square(0.5), [[0.32, neck - 0.1], [0.36, neck + 0.12], [0.24, neck + 0.2], [0.02, neck + 0.42], [-0.06, neck + 0.9], [0.1, neck + 1], [0.1, neck + 1.12], [-0.1, neck + 1.3], [-0.24, neck + 1.9], [-0.36, TOWER.ball - 0.3]], DULL)
  s.lathe(Array.from({ length: 9 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 0.46, TOWER.ball + Math.sin(a) * 0.46] }), 14, DULL); cross(s, TOWER.ball + 0.4, TOWER.point, 0.62, u > 0)
}
export const towers = (s: Shape) => { for (const [u, w] of TOWERS) tower(s, u, w) }
