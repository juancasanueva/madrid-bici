/** The carved shield on the round corners: an empty oval in a wreath of leaves and flowers, tied with a ribbon, garlands under it. */
import { small } from '../../core/small'
import type { P3, Shape } from '../shape'
import { both, CREAM, fine, PLASTER } from './plan'

/** k: metres from its middle to the outer edge of the wreath at its side. */
export function shield(s: Shape, c: number, v: number, w: number, k: number) {
  const n = fine(28), rx = k * 0.7, ry = k * 0.86, at = (a: number, l: number, d: number): P3 => [c + Math.cos(a) * rx * l, v + Math.sin(a) * ry * l, w + d]
  s.flat(Array.from({ length: n }, (_, i) => at((i / n) * Math.PI * 2, 0.98, k * 0.05)), PLASTER)
  // The wreath swells towards its top, where flowers are, and thins to its foot, where its ends cross.
  const thick = (a: number) => k * (0.1 + 0.07 * (0.5 + 0.5 * Math.sin(a))), line = Array.from({ length: n + 1 }, (_, i) => (i / n) * Math.PI * 2 - Math.PI / 2)
  s.tube(line.map((a) => at(a, 1, k * 0.05)), line.map(thick), CREAM, small ? 5 : 8)
  if (!small) for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + ((i + 0.5) / 46) * Math.PI * 2, up = Math.cos(a) >= 0 ? 1 : -1, t = thick(a); for (const [l, d] of [[1 + (t / rx) * 0.75, 0.1], [1 - (t / rx) * 0.75, 0.1], [1, 0.19]] as const) { const p = at(a, l, k * d + (d > 0.15 ? t * 0.3 : t * 0.2)), q = at(a + up * 0.16, l + (l > 1 ? 0.12 : l < 1 ? -0.08 : 0), k * d + t * 0.55), m = at(a + up * 0.02, l + 0.09, k * d + t * 0.1), o = at(a + up * 0.02, l - 0.09, k * d + t * 0.1); s.flat([p, up > 0 ? o : m, q, up > 0 ? m : o], i % 3 ? CREAM : PLASTER, true) } }
  // Its ribbon flies out to both sides; bunches of fruit on garlands under it.
  s.box(c - k * 0.2, v + ry * 1.06, w, c + k * 0.2, v + ry * 1.3, w + k * 0.2, CREAM, 'k')
  both((e) => {
    s.tube(Array.from({ length: 8 }, (_, i): P3 => { const t = i / 7; return [c + e * k * (0.18 + t * 0.92), v + ry * (1.2 - 0.12 * Math.sin(t * Math.PI * 2) - t * 0.34), w + k * 0.05] }), k * 0.045, CREAM, 5)
    s.tube(Array.from({ length: 7 }, (_, i): P3 => { const t = i / 6; return [c + e * k * (0.12 + t * 0.85), v - ry * (1.12 + 0.12 * Math.sin(t * Math.PI)) + t * t * k * 0.3, w + k * 0.07] }), Array.from({ length: 7 }, (_, i) => k * (0.05 + 0.1 * Math.sin((i / 6) * Math.PI))), CREAM, 6)
    s.lathe([[0, -0.1], [k * 0.09, -0.04], [k * 0.09, 0.04], [0, 0.1]].map(([r, y]) => [r, y * k * 1.2 + v - ry * 1.1] as [number, number]), 7, PLASTER, c + e * k * 0.1, w + k * 0.1)
  })
}
