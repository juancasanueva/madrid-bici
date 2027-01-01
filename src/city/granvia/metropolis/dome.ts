/** The dome of the Edificio Metrópolis: round slates, eight round windows, gold at its foot, about its shoulders and as a crown on its top, and the winged woman who stands on that, of our own design. */
import { small } from '../../../core/small'
import type { Shape } from '../../shape'
import { LOW, TOWER } from '../places'
import { both, coin, fine, glazed, own, slab } from '../../canalejas/plan'
import type { Spot } from '../../thing'
import { bronze, GOLD, gold, OUT, PARAPET, SHADED, SLATE, STONE, ZINC } from './plan'

/** Its outline: so far from its axis, so high. */
export const OUTLINE = [[4.95, 28.6], [4.9, 29.4], [4.84, 30.5], [4.7, 32], [4.53, 33], [4.3, 33.85], [3.97, 34.5], [3.55, 35.4], [3.15, 35.87], [2.62, 36.3]] as const
/** From here on is built at the axis, turned by so many degrees to the right of the middle. */
const at = (s: Shape, a: number) => s.stand(TOWER.x, LOW.metropolis, TOWER.z, TOWER.turn - (a * Math.PI) / 180)

/** A round window in a dark frame with ears, a tuft of gold on it. */
function eye(s: Shape) {
  const v = 32.1, w = 4.98, r = 0.44, n = fine(20), circle = (q: number, by = 0): Spot[] => Array.from({ length: n }, (_, i): Spot => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * q, v + by + Math.sin(a) * q] })
  slab(s, circle(r + 0.26), 4.2, w, ZINC, false, 'k'); slab(s, circle(r + 0.13), w, w + 0.08, ZINC, false, 'k'); coin(s, 0, v, w + 0.09, r, SLATE, n); glazed(s, [-0.3, 0.3, v - 0.3, v + 0.3], w + 0.095, own(), 2, [], 0.02, ZINC)
  both((e) => { s.box(Math.min(e * 0.62, e * 0.98), v - 0.2, 4.3, Math.max(e * 0.62, e * 0.98), v + 0.26, w - 0.05, ZINC, 'k'); s.lathe([[0, v - 0.42], [0.1, v - 0.34], [0.07, v - 0.22], [0, v - 0.18]], fine(8), GOLD, e * 0.72, w + 0.02) })
  s.box(-0.5, v + 0.62, 4.1, 0.5, v + 0.78, w + 0.08, ZINC, 'k'); s.box(-0.62, v + 0.78, 4.1, 0.62, v + 0.88, w + 0.14, ZINC, 'k'); gold(s, 'shell', 0, v + 0.78, w + 0.06, 0.5); gold(s, 'scrolls', 0, v - 0.66, w + 0.02, 0.34)
}
export function dome(s: Shape) {
  const n = fine(56); at(s, 0)
  // The low wall it rises from, a gutter on that.
  s.lathe([[OUT.parapet, 27.9], [OUT.parapet, PARAPET - 0.2], [OUT.parapet + 0.1, PARAPET - 0.14], [OUT.parapet + 0.1, PARAPET], [4.9, PARAPET + 0.04]], n, STONE)
  s.lathe(OUTLINE.map(([r, v]) => [r, v] as const), n, SLATE)
  // Zinc with standing seams about its shoulders, a foot for the crown.
  s.lathe([[3.18, 35.84], [3.24, 35.9], [3.1, 36.08], [2.72, 36.34], [2.3, 36.56], [2.3, 36.66], [2.22, 36.7], [2.2, 36.9], [1.9, 36.96], [1.9, 37.1]], n, ZINC)
  if (!small) for (let k = 0; k < 48; k++) { at(s, k * 7.5); s.bar([0, 36.08, 3.08], [0, 36.58, 2.3], 0.05, 0.05, ZINC, [0, 0.8, 0.6]) }
  for (let k = 0; k < 8; k++) {
    at(s, 45 * k); if (k) { eye(s); gold(s, 'rocaille', 0, 29.05, 4.88, 0.92) } gold(s, 'strand', 0, 35, 0); gold(s, 'diadem', 0, 36.94, 0)
    at(s, 45 * k + 22.5); gold(s, 'bow', 0, 35, 0); if (k && k < 7) gold(s, 'torch', 0, PARAPET + 0.02, 5, 1)
  }
  at(s, 0); s.lathe([[1.9, 37.09], [1.76, 37.11], [1.6, 37.6], [1.5, 38.34]], fine(28), SHADED).lathe([[1.5, 38.28], [1.74, 38.3], [1.76, 38.42], [1.5, 38.5]], fine(32), GOLD)
  s.lathe([[1.52, 38.48], [1.3, 38.66], [1.05, 38.95], [0.78, 39.2], [0.7, 39.3], [0, 39.34]], fine(28), ZINC); bronze(s, 'flight', 0, 39.64, 0, 1.68); s.stand(0, 0, 0)
}
