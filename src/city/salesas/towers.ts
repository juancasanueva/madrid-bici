/** The two low towers at the ends of the church front: pillars with drops at their corners, a round field with the hours, arches for the bells on their sides, a low cap of lead between ribs, a stone vase with a flame. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { coin, quad } from '../cortes/plan'
import { run } from '../espana/mould'
import { plain } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { flame } from './front'
import { CORNICE, DARK, fine, GRANITE, IRON, LEAD, MARBLE, on, SEAM, SHADED, SMOOTH, TOWERED, wall, type Form } from './plan'
import { TOWERS } from './places'

/** From the front back: a little behind the cornice, and as deep as they are. */
const FRONT = -0.35, REAR = -5.75
const { cornice: [low, high], cap, tip } = TOWERED, FOOT = CORNICE[1] + 0.02, PLINTH = FOOT + 0.62
/** Of the cap: how much of its half is left at a part of its height. */
const HALVES: Spot[] = [[0, 1.02], [0.06, 0.97], [0.28, 0.9], [0.54, 0.74], [0.76, 0.52], [0.92, 0.3], [1, 0.16]]

/** What all its sides have: a plinth, a pillar at either end with a head and a drop of leaves under it. */
function corners(s: Shape, l: number) {
  s.box(-0.06, FOOT, 0, l + 0.06, PLINTH, 0.1, SMOOTH, 'kb')
  for (const [a, b] of [[0.05, 0.62], [l - 0.62, l - 0.05]]) {
    const c = (a + b) / 2
    s.box(a, PLINTH, 0, b, low - 0.3, 0.13, GRANITE, 'kbt').box(a - 0.05, PLINTH, 0, b + 0.05, PLINTH + 0.18, 0.18, SMOOTH, 'kb').box(a - 0.06, low - 0.66, 0, b + 0.06, low - 0.52, 0.2, SMOOTH, 'k').box(a - 0.09, low - 0.34, 0, b + 0.09, low - 0.16, 0.24, SMOOTH, 'k')
    if (!small) for (const [i, k] of [0.13, 0.17, 0.15, 0.11, 0.07].entries()) { const y = low - 0.78 - i * 0.2; s.box(c - k, y - 0.09, 0.13, c + k, y + 0.07, 0.2, SMOOTH, 'k') }
  }
}
function tower(s: Shape, [u0, u1]: Spot, e: 1 | -1) {
  const line: Spot[] = [[u0, FRONT], [u1, FRONT], [u1, REAR], [u0, REAR]]
  line.forEach((a, i) => {
    const l = wall(s, a, line[(i + 1) % 4]), c = l / 2; corners(s, l)
    if (i % 2) {
      // The bells hang behind an arch on either side.
      cell(s, 0, l, FOOT, low, 0, arched(c, 0.72, PLINTH + 0.1, PLINTH + 1.3), 0.5, GRANITE, SMOOTH, fine(12)); quad(s, c - 0.72, c + 0.72, PLINTH, low - 0.3, -0.5, DARK); hoop(s, c, PLINTH + 1.3, 0.72, 0, 0.2, 0.08, SMOOTH, false, fine(20))
      for (const k of [-1, 1]) s.box(c + k * 0.84 - 0.12, PLINTH, 0, c + k * 0.84 + 0.12, PLINTH + 1.3, 0.08, SMOOTH, 'kb')
      return
    }
    plain(s, 0, l, FOOT, low, [], GRANITE); if (i) return
    // The hours in a round frame with a bow of stone over it and a leaf under it.
    const v = 15.55; hoop(s, c, v, 0.68, 0, 0.2, 0.13, SMOOTH, true, fine(32)); coin(s, c, v, 0.04, 0.68, MARBLE, fine(24)); hoop(s, c, v, 0.3, 0.04, 0.05, 0.03, SHADED, true, fine(20))
    if (!small) for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; s.bar([c + Math.sin(a) * 0.44, v + Math.cos(a) * 0.44, 0.05], [c + Math.sin(a) * 0.6, v + Math.cos(a) * 0.6, 0.05], 0.05, 0.02, IRON, [0, 0, 1]) }
    for (const [a, r] of [[e * 0.9 + 1.2, 0.3], [e * 2.2, 0.52]]) s.bar([c, v, 0.075], [c + Math.sin(a) * r, v + Math.cos(a) * r, 0.075], 0.045, 0.02, IRON, [0, 0, 1])
    for (const k of [-1, 1]) { s.tube([[c + k * 0.95, v - 0.5, 0.05], [c + k * 1.02, v + 0.2, 0.08], [c + k * 0.8, v + 0.78, 0.1], [c, v + 1.02, 0.12]], 0.075, SMOOTH, 5); s.tube([[c + k * 0.95, v - 0.5, 0.05], [c + k * 0.66, v - 0.86, 0.07], [c, v - 0.9, 0.09]], 0.06, SMOOTH, 5) }
    s.box(c - 0.16, v + 0.86, 0, c + 0.16, v + 1.16, 0.2, SMOOTH, 'k')
  })
  on(s, 0, 0); const form: Form = [[0, low - 0.18], [0.1, low - 0.14], [0.12, low + 0.04], [0.18, low + 0.12], [0.2, low + 0.26], [0.52, low + 0.34], [0.58, low + 0.56], [0.68, high - 0.06], [0.68, high], [-0.1, high + 0.08]]; run(s, line, form, SMOOTH)
  // The cap: four curved fields of lead with a rib on every edge, two over each field.
  const c: Spot = [(u0 + u1) / 2, (FRONT + REAR) / 2], half: Spot = [(u1 - u0) / 2 + 0.05, (FRONT - REAR) / 2 + 0.05], rows = small ? HALVES.filter((_, i) => i % 2 === 0) : HALVES
  const at = (x: number, z: number, [t, r]: Spot): P3 => [c[0] + x * half[0] * r, high + 0.06 + (cap - high) * t, c[1] + z * half[1] * r], rim: Spot[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
  rim.forEach(([ax, az], i) => {
    const [bx, bz] = rim[(i + 1) % 4]
    for (let j = 0; j + 1 < rows.length; j++) { s.flat([at(ax, az, rows[j]), at(bx, bz, rows[j]), at(bx, bz, rows[j + 1]), at(ax, az, rows[j + 1])], LEAD); for (const t of small ? [0] : [0, 0.25, 0.5, 0.75]) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t, k = t ? 0.05 : 0.14; s.bar(at(x, z, rows[j]), at(x, z, rows[j + 1]), k, k * 0.8, SEAM) } }
  })
  on(s, ...c); s.lathe([[0.42, cap - 0.06], [0.42, cap + 0.1], [0.3, cap + 0.16]], 12, SMOOTH); flame(s, 0, cap + 0.12, 0, (tip - cap - 0.12) / 2.1 + 0.18)
}
export const towers = (s: Shape) => { tower(s, TOWERS[0], -1); tower(s, TOWERS[1], 1) }
