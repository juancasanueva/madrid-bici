/** What stands on the tower of the Casa de Allende against the sky: a cone of slate with four dormers, a ring with balls, a white lantern with six sides, a second roof of slate, an obelisk with a ball and a needle. */
import { small } from '../../../core/small'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { FOOT, TOWER } from '../places'
import { both, fine, glazed, LEAD, own, quad, run, slab } from '../plan'
import { CORNICE, SLATE, WHITE, ZINC } from './plan'

const SKIRT = CORNICE[1] + 0.04
/** From here on is built at the axis, turned by so many degrees to the right of the middle. */
const at = (s: Shape, a: number) => s.stand(TOWER.x, FOOT, TOWER.z, TOWER.turn - (a * Math.PI) / 180)
/** A ball on a stalk with a point. */
const finial = (s: Shape, u: number, v: number, w: number, r: number) => s.lathe([[r * 0.7, v], [r * 0.4, v + r * 0.6], [r * 0.9, v + r * 1.3], [r, v + r * 1.9], [r * 0.7, v + r * 2.6], [r * 0.22, v + r * 3], [r * 0.14, v + r * 4.6], [0, v + r * 6]], fine(8), ZINC, u, w)
/** A lattice of thin laths that cross, white before the dark. */
function lattice(s: Shape, a: number, b: number, c: number, d: number, w: number, gap: number) {
  const t = 0.02, g = small ? gap * 1.7 : gap, wide = b - a, high = d - c
  for (let k = -high + g / 2; k < wide; k += g) { const x0 = Math.max(k, 0), x1 = Math.min(k + high, wide); if (x1 - x0 < 0.04) continue; for (const [p, q, y0, y1, z] of [[a + x0, a + x1, c + x0 - k, c + x1 - k, w], [b - x0, b - x1, c + x0 - k, c + x1 - k, w + 0.01]]) s.flat([[p - t, y0, z], [p + t, y0, z], [q + t, y1, z], [q - t, y1, z]], WHITE, true) }
}
function dormer(s: Shape) {
  const w = 3.02, half = 0.47, v0 = 31.5, v1 = 34.05, hood = Array.from({ length: fine(12) + 1 }, (_, i): Spot => { const a = (i / fine(12)) * Math.PI; return [Math.cos(a) * (half + 0.16), v1 + Math.sin(a) * 0.5] })
  s.box(-half, v0, 1.2, half, v1, w, WHITE, 'kb'); quad(s, -half + 0.13, half - 0.13, v0 + 0.85, v1 - 0.15, w + 0.004, SLATE); lattice(s, -half + 0.13, half - 0.13, v0 + 0.85, v1 - 0.15, w + 0.02, 0.24); s.box(-half - 0.05, v0 + 0.66, w - 0.1, half + 0.05, v0 + 0.78, w + 0.09, WHITE, 'k')
  slab(s, hood, 1.1, w + 0.14, LEAD); slab(s, hood.map(([u, v]): Spot => [u * 0.72, v1 + 0.02 + (v - v1) * 0.66]), w + 0.1, w + 0.19, WHITE, false, 'k'); both((e) => finial(s, e * (half + 0.1), v1 + 0.02, w, 0.075)); finial(s, 0, v1 + 0.46, w - 0.2, 0.15)
}
/** An outline with six equal sides, a corner at either end; so far out to its corners. */
const six = (r: number): Spot[] => Array.from({ length: 6 }, (_, k): Spot => { const a = ((-30 + 60 * -k) * Math.PI) / 180; return [-Math.sin(a) * r, Math.cos(a) * r] })

export function spire(s: Shape) {
  const n = fine(26); at(s, 0)
  s.lathe([[4.5, CORNICE[1] - 0.02], [3.72, SKIRT + 0.1]], n, LEAD).lathe([[3.72, SKIRT + 0.1], [3.4, SKIRT + 0.42], [3.06, 32.3], [2.5, 33.6], [2, 34.8], [1.6, 35.9], [1.34, 36.6]], n, SLATE)
  for (const a of [0, 90, 180, 270]) { at(s, a); dormer(s) }
  at(s, 0); s.lathe([[1.34, 36.5], [1.62, 36.6], [1.66, 36.82], [1.42, 36.95], [1.28, 37.2], [1.16, 37.7], [1.02, 37.9], [1.04, 38.1], [1, 38.25]], fine(20), ZINC)
  for (let k = 0; k < 6; k++) { at(s, 60 * k); finial(s, 0, 36.86, 1.42, 0.15) }
  // The lantern: panes behind laths and slate by turns, posts at its corners.
  for (let k = 0; k < 6; k++) { at(s, 60 * k); const w = 0.85 * Math.cos(Math.PI / 6), h = 0.425; if (k % 2) quad(s, -h, h, 38.2, 40.3, w, SLATE); else { quad(s, -h, h, 38.2, 40.3, w - 0.02, WHITE); glazed(s, [-0.26, 0.26, 38.55, 40.05], w - 0.01, own(), 1, [], 0.02, WHITE); lattice(s, -0.26, 0.26, 38.55, 40.05, w + 0.03, 0.2) } at(s, 60 * k + 30); s.box(-0.1, 38.2, 0.7, 0.1, 40.3, 0.92, WHITE, 'kb'); finial(s, 0, 41.05, 0.98, 0.12) }
  at(s, 0); run(s, six(0.86), [[0, 40.2], [0.12, 40.28], [0.14, 40.5], [0.3, 40.66], [0.32, 40.9], [0.12, 41.1], [-0.1, 41.3]], ZINC); run(s, six(0.76), [[0, 41.25], [-0.2, 41.7], [-0.3, 42.35]], SLATE)
  s.lathe([[0.3, 42.25], [0.5, 42.25], [0.66, 42.36], [0.68, 42.55], [0.5, 42.7], [0.6, 43], [0.62, 43.3], [0.5, 43.5], [0.52, 43.75]], fine(14), ZINC).lathe([[0.5, 43.7], [0.36, 45.8], [0.22, 48]], 8, WHITE).lathe([[0.22, 47.95], [0.33, 48.05], [0.24, 48.2], [0.4, 48.45], [0.46, 48.7], [0.38, 48.97], [0.12, 49.15], [0.05, 49.3], [0.03, 50], [0, 50.8]], fine(12), ZINC)
  s.stand(0, 0, 0)
}
