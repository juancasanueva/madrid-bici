/** The dome of the Salesas: a round drum of pale plaster with eight windows, a shell of lead between ribs, a lantern with eight lights under a swelling cap, a ball and a double cross. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { cross } from '../almudena/towers'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { ledge } from '../oriente/opera/plan'
import { glazed } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { BASE, COPPER, CREAM, DARK, DOMED, eight, fine, LEAD, on, SEAM, SMOOTH, WOOD } from './plan'
import { DOME } from './places'

const FAR = 6.6, LAMP = 1.6, ROUND = small ? 28 : 56
const { drum, cornice: [low, high], foot, sill, lantern: [eaves, over], cap, neck, ball, cross: point } = DOMED

/** Ribs from below upwards along a curve that is turned about the middle. */
function ribs(s: Shape, line: Spot[], many: number, wide: number, thick: number) {
  for (let k = 0; k < many; k++) { const a = ((k + 0.5) / many) * Math.PI * 2, at = ([r, y]: Spot): P3 => [Math.sin(a) * r, y, Math.cos(a) * r]; for (let j = 0; j + 1 < line.length; j++) s.bar(at(line[j]), at(line[j + 1]), wide, thick, SEAM, [Math.sin(a), 0.4, Math.cos(a)]) }
}
export function dome(s: Shape) {
  const [u, w] = DOME, from = s.corners; on(s, u, w)
  s.lathe([[FAR + 0.25, drum - 2.2], [FAR + 0.25, drum + 1.3], [FAR + 0.1, drum + 1.45], [FAR, drum + 1.5], [FAR, low - 0.3]], ROUND, CREAM)
  s.lathe([[FAR, low - 0.36], [FAR + 0.12, low - 0.32], [FAR + 0.14, low - 0.08], [FAR + 0.24, low], [FAR + 0.28, low + 0.18], [FAR + 0.62, low + 0.32], [FAR + 0.7, high - 0.1], [FAR + 0.7, high], [FAR + 0.2, high + 0.08]], ROUND, SMOOTH)
  eight(s, DOME, FAR, (k) => {
    const v = 22.1; quad(s, -0.62, 0.62, 20.4, v, 0.02, DARK); glazed(s, [-0.62, 0.62, 20.4, v], 0.02, own(71, k), 2, [0.35, 0.7], 0.05, WOOD); s.flat(Array.from({ length: fine(12) + 1 }, (_, i): P3 => { const a = (i / fine(12)) * Math.PI; return [Math.cos(a) * 0.62, v + Math.sin(a) * 0.62, 0.02] }), DARK)
    hoop(s, 0, v, 0.62, 0, 0.18, 0.12, SMOOTH, false, fine(20)); for (const e of [-1, 1]) s.box(e * 0.71 - 0.09, 20.4, -0.1, e * 0.71 + 0.09, v, 0.12, SMOOTH, 'kb'); s.box(-0.95, 20.18, -0.15, 0.95, 20.4, 0.2, SMOOTH, 'k')
  })
  // Between the windows two flat pillars side by side.
  eight(s, DOME, FAR, () => { for (const e of [-0.62, 0.62]) s.box(e - 0.32, drum + 1.45, -0.12, e + 0.32, low - 0.34, 0.12, CREAM, 'kbt').box(e - 0.36, low - 0.62, -0.12, e + 0.36, low - 0.34, 0.18, SMOOTH, 'k') }, Math.PI / 8)
  // The shell, a little drawn out over the gutter.
  on(s, u, w); const n = small ? 8 : 18, end = Math.acos(2.05 / 6.75), rise = (foot - high - 0.35) / Math.sin(end), shell: Spot[] = [[7.15, high + 0.02], [6.9, high + 0.14], ...Array.from({ length: n + 1 }, (_, i): Spot => { const a = (i / n) * end; return [Math.cos(a) * 6.75, high + 0.35 + Math.sin(a) * rise] })]
  s.lathe(shell, ROUND, LEAD); ribs(s, shell.filter((_, i) => i > 1 && (small ? i % 3 === 2 : i % 2 === 0)), 16, 0.13, 0.1); if (!small) for (const j of [6, 10, 14]) { const [r, y] = shell[j]; s.lathe([[r + 0.01, y - 0.05], [r + 0.03, y], [r - 0.02, y + 0.05]], ROUND, SEAM) }
  // The lantern on its step.
  s.lathe([[2.15, foot - 0.25], [2.2, foot], [2.2, foot + 0.12], [1.95, foot + 0.2], [1.9, sill - 0.2], [2, sill - 0.14], [2, sill], [LAMP - 0.2, sill + 0.03]], fine(32), SMOOTH); s.lathe([[LAMP - 0.1, sill], [LAMP - 0.1, eaves]], fine(32), CREAM)
  eight(s, DOME, LAMP - 0.08, () => { quad(s, -0.33, 0.33, sill + 0.15, eaves - 0.55, 0.02, DARK); s.box(-0.02, sill + 0.15, 0, 0.02, eaves - 0.55, 0.05, WOOD, 'kbt'); hoop(s, 0, eaves - 0.55, 0.33, 0, 0.08, 0.06, SMOOTH, false, fine(10)); s.flat(Array.from({ length: fine(8) + 1 }, (_, i): P3 => { const a = (i / fine(8)) * Math.PI; return [Math.cos(a) * 0.33, eaves - 0.55 + Math.sin(a) * 0.33, 0.02] }), DARK) })
  eight(s, DOME, LAMP, () => { s.box(-0.16, sill, -0.2, 0.16, eaves - 0.2, 0.18, SMOOTH, 'kb').box(-0.2, sill, -0.2, 0.2, sill + 0.22, 0.24, SMOOTH, 'kb').box(-0.21, eaves - 0.34, -0.2, 0.21, eaves - 0.12, 0.25, SMOOTH, 'k') }, Math.PI / 8)
  on(s, u, w); s.lathe([[LAMP, eaves - 0.14], [LAMP + 0.18, eaves - 0.1], [LAMP + 0.2, eaves + 0.2], [LAMP + 0.3, eaves + 0.28], [LAMP + 0.42, eaves + 0.42], [LAMP + 0.46, over], [LAMP + 0.1, over + 0.06]], fine(36), SMOOTH)
  const swell: Spot[] = [[1.5, over + 0.04], [1.72, over + 0.3], [1.74, over + 0.55], [1.5, over + 0.84], [1.05, over + 1.06], [0.62, cap - 0.02]]; s.lathe(swell, fine(32), LEAD); ribs(s, swell, 8, 0.12, 0.1)
  s.lathe([[0.62, cap - 0.06], [0.72, cap + 0.02], [0.72, cap + 0.16], [0.5, cap + 0.24], [0.36, cap + 0.5], [0.3, cap + 0.86], [0.2, neck - 0.16], [0.28, neck - 0.08], [0.28, neck + 0.04], [0.12, neck + 0.16]], fine(20), LEAD); ledge(s, from, BASE, high)
  s.lathe(Array.from({ length: 9 }, (_, i): Spot => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 0.42, (neck + ball) / 2 + 0.08 + Math.sin(a) * 0.46] }), fine(18), COPPER); cross(s, ball, point, 0.62, true)
}
