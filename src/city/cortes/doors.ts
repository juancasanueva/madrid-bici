/** The door of the Congreso, opened on great days only: two leaves of golden bronze in a frame of pale stone, five fields on each, with wreaths, the arms of the country, a handle, and rows of studs. */
import { small } from '../../core/small'
import { ancon } from '../armeria/brackets'
import { edged } from '../armeria/walls'
import { dragged } from '../cibeles/masonry'
import { reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import { along, BRASS, coin, COPPER, PALE, quad, WORN } from './plan'

export const DOOR = { half: 1, top: 4 }
const DEEP = 0.42
/** The fields of a leaf from below upwards, and what each bears. */
const FIELDS = [[0.2, 0.86, 'wreath'], [1.06, 1.42, 'handle'], [1.62, 2.62, 'arms'], [2.82, 3.14, 'bud'], [3.32, 3.84, 'wreath']] as const

/** A stud: four faces that meet in a point. */
function stud(s: Shape, u: number, v: number, w: number, r = 0.022) {
  const tip: P3 = [u, v, w + r * 1.1], at = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]): P3 => [u + x * r, v + y * r, w]); for (let i = 0; i < 4; i++) s.flat([at[i], at[(i + 1) % 4], tip], BRASS)
}
function wreath(s: Shape, u: number, v: number, w: number, r: number) {
  const n = small ? 8 : 14; for (const e of [-1, 1]) s.tube(Array.from({ length: n / 2 + 1 }, (_, i): P3 => { const a = -Math.PI / 2 + (e * i * Math.PI * 0.9) / (n / 2); return [u + Math.cos(a) * r, v + Math.sin(a) * r, w + 0.012] }), Array.from({ length: n / 2 + 1 }, (_, i) => 0.032 - i * 0.002), WORN, 4)
  for (const e of [-1, 1]) s.tube([[u, v - r, w + 0.02], [u + e * 0.05, v - r - 0.06, w + 0.015], [u + e * 0.03, v - r - 0.12, w + 0.01]], 0.012, WORN, 3)
}
/** The arms: a shield in quarters under a crown, between two pillars. */
function arms(s: Shape, u: number, v: number, w: number) {
  const shield = (k: number, d: number, what = WORN) => s.flat([[-0.13, 0.17], [-0.13, -0.05], [-0.09, -0.14], [0, -0.19], [0.09, -0.14], [0.13, -0.05], [0.13, 0.17]].map(([x, y]): P3 => [u + x * k, v + y * k, w + d]), what)
  shield(1.15, 0.012); shield(1, 0.02, BRASS); s.box(u - 0.008, v - 0.17, w + 0.02, u + 0.008, v + 0.17, w + 0.03, WORN, 'k').box(u - 0.13, v - 0.01, w + 0.02, u + 0.13, v + 0.006, w + 0.03, WORN, 'k'); for (const [x, y] of [[-0.07, 0.09], [0.07, 0.09], [-0.06, -0.08], [0.06, -0.08]]) coin(s, u + x, v + y, w + 0.026, 0.03, WORN, 6)
  s.box(u - 0.14, v + 0.21, w, u + 0.14, v + 0.25, w + 0.045, WORN, 'k'); for (const x of [-0.11, -0.055, 0, 0.055, 0.11]) s.tube([[u + x, v + 0.25, w + 0.03], [u + x * 1.25, v + 0.32, w + 0.035], [u + x * 0.2, v + 0.385, w + 0.03]], 0.011, WORN, 3)
  coin(s, u, v + 0.41, w + 0.035, 0.022, WORN, 6)
  for (const e of [-1, 1]) { const x = u + e * 0.225; s.box(x - 0.022, v - 0.18, w, x + 0.022, v + 0.17, w + 0.035, WORN, 'k').box(x - 0.038, v - 0.22, w, x + 0.038, v - 0.18, w + 0.045, WORN, 'k').box(x - 0.038, v + 0.17, w, x + 0.038, v + 0.2, w + 0.045, WORN, 'k'); s.bar([x - 0.05, v - 0.06, w + 0.045], [x + 0.05, v + 0.02, w + 0.045], 0.05, 0.02, WORN, [0, 0, 1]) }
}
function leaf(s: Shape, a: number, b: number, w: number) {
  const c = (a + b) / 2, [u0, u1] = [a + 0.17, b - 0.17]
  s.box(a, 0, w - 0.1, b, DOOR.top, w, BRASS, 'kb')
  for (const [v0, v1, what] of FIELDS) {
    // A sunk field in a raised frame of its own.
    quad(s, u0, u1, v0, v1, w + 0.003, WORN); quad(s, u0 + 0.055, u1 - 0.055, v0 + 0.055, v1 - 0.055, w + 0.006, what === 'arms' ? COPPER : BRASS)
    dragged(s, [[u0, v0], [u0, v1], [u1, v1], [u1, v0], [u0, v0]].map(([x, y]) => [x, y]), [[-0.05, w + 0.004], [-0.035, w + 0.03], [0, w + 0.034], [0.02, w]], BRASS, false); const m = (v0 + v1) / 2
    if (what === 'wreath') wreath(s, c, m, w + 0.006, 0.12); else if (what === 'arms') arms(s, c, m - 0.05, w + 0.01)
    else if (what === 'handle') s.tube([[c - 0.15, m + 0.04, w], [c - 0.15, m + 0.02, w + 0.07], [c - 0.1, m - 0.05, w + 0.09], [c + 0.1, m - 0.05, w + 0.09], [c + 0.15, m + 0.02, w + 0.07], [c + 0.15, m + 0.04, w]], 0.018, WORN, 5)
    else { s.tube([[c - 0.17, m, w + 0.012], [c - 0.08, m, w + 0.012], [c, m, w + 0.012], [c + 0.08, m, w + 0.012], [c + 0.17, m, w + 0.012]], [0.004, 0.03, 0.045, 0.03, 0.004], WORN, 5) }
  }
  if (small) return
  for (const u of [a + 0.07, b - 0.07]) along(0.06, DOOR.top - 0.04, 0.15, (_, i) => stud(s, u, 0.1 + i * 0.15, w)); for (const v of [0.1, 0.96, 1.52, 2.72, 3.23, 3.92]) along(a + 0.16, b - 0.16, 0.11, (u) => stud(s, u, v, w))
}
/** Built on the wall behind the columns, from the floor upwards. */
export function door(s: Shape) {
  const { half, top } = DOOR, wide = 0.42
  reveal(s, [-half, half, 0, top], 0, DEEP, PALE); leaf(s, -half, -0.012, -DEEP); leaf(s, 0.012, half, -DEEP); s.box(-0.045, 0, -DEEP, 0.045, top, -DEEP + 0.03, BRASS, 'kb')
  dragged(s, [[-half, 0], [-half, top], [half, top], [half, 0]], [[0, 0], [0, 0.06], [0.06, 0.09], [0.12, 0.09], [0.14, 0.14], [0.28, 0.15], [0.31, 0.21], [wide, 0.22], [wide, 0]], PALE, false)
  // The frieze over it, two scrolls at its ends, the ledge at the height of the string course.
  s.box(-half - wide, top + wide, 0, half + wide, 4.72, 0.12, PALE, 'ktb'); for (const e of [-1, 1]) { s.box(e * 1.66 - 0.19, 0, 0, e * 1.66 + 0.19, 4.72, 0.1, PALE, 'ktb'); ancon(s, e * 1.66, 4.72, 0.1, 0.95, 0.13, PALE) }
  edged(s, -1.95, 1.95, 0, [[0.12, 4.7], [0.2, 4.76], [0.24, 4.86], [0.5, 4.9], [0.52, 5.02], [0.6, 5.12], [0, 5.18]], PALE)
}
