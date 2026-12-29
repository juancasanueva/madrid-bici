/** Over the palace: slopes of round tiles behind the cornice, inside them a flat roof with lanterns that let the light of the north into the halls, long sheds of glass; the plain walls at its back. */
import { small } from '../../core/small'
import { along, quad } from '../cortes/plan'
import { paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { CLAY, tiled } from '../villa/brickwork'
import { gabled, slope } from '../villa/far'
import { HOUSES } from './places'
import { at3, BRICK, CORNICE, DEEP, GLASS, METAL, on, wall, WHITE } from './plan'

const RING = HOUSES.palace.ring as Spot[], GRAVEL = paint([0.3, 0.29, 0.27], 'plain', { rough: 0.95 })
/** Where the tiles end inside, how high; the lanterns on the flat roof: the first, how far apart, how many, their top. */
export const RIDGE = 19.9, DEPTH = 6.3, LANTERNS = { from: 24.6, step: 8.5, many: 6, w: -11.5, top: 21.4 } as const
const INNER: Spot[] = [[7.2, -DEPTH], [72.6, -DEPTH], [72.3, -44], [62.9, -44.2], [36.1, -43.1], [25.3, -43], [25.1, -40], [11.9, -40.7]]

export function roofs(s: Shape) {
  // The walls at the back, plain brick, those of the main block as high as the slopes end.
  RING.forEach((a, i) => { if (i < 2 || i === 9) return; const l = wall(s, a, RING[(i + 1) % 10]), high = i < 4 ? CORNICE : RIDGE + 0.3; if (i === 8) { s.flat([[0, 0, 0], [l, 0, 0], [l, CORNICE, 0], [13.2, high, 0], [0, high, 0]], BRICK); return } quad(s, 0, l, DEEP, high, 0, BRICK); if (!small && l > 9) for (let u = 2.4; u < l - 1.4; u += 4.3) for (const v of [7.2, 12]) s.box(u - 0.6, v, 0, u + 0.6, v + 1.9, 0.03, GLASS, 'k') })
  on(s, 0, 0); const o = 0.82, v = CORNICE, put = small ? slope : tiled, p = (u: number, w: number, y = v) => at3([u, w], y)
  put(s, p(-o, o), p(78.9 + o, o), p(INNER[1][0], -DEPTH, RIDGE), p(INNER[0][0], -DEPTH, RIDGE)); put(s, p(4.8, -41.3), p(-o, o), p(INNER[0][0], -DEPTH, RIDGE), p(11.9, -40.7, RIDGE)); put(s, p(78.9 + o, o), p(78.6 + o, -44), p(72.3, -44, RIDGE), p(72.6, -DEPTH, RIDGE)); for (const [a, b] of [[p(-o, o), p(7.2, -DEPTH, RIDGE)], [p(78.9 + o, o), p(72.6, -DEPTH, RIDGE)]]) s.bar([a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], 0.24, 0.15, CLAY)
  // The arm beside the garden has a roof with a ridge of its own.
  const top = 18.95; put(s, p(78.6 + o, -44), p(78.5 + o, -57.8), p(74.6, -53.4, top), p(74.75, -44, top)); slope(s, p(70.2, -57.8), p(68.3, -44), p(74.75, -44, top), p(74.6, -53.4, top)); slope(s, p(78.5 + o, -57.8), p(70.2, -57.8), p(74.6, -53.4, top), p(74.6, -53.4, top)); s.flat([p(78.6 + o, -44), p(72.3, -44, RIDGE), p(68.3, -44, RIDGE), p(68.3, -44, 16)], BRICK, true); s.bar(p(74.75, -44, top + 0.05), p(74.6, -53.4, top + 0.05), 0.22, 0.14, CLAY)
  // Inside: gravel, a white rim, six lanterns with gables of tiles between them, sheds of glass.
  s.flat(INNER.map((q) => at3(q, RIDGE - 0.02)), GRAVEL); for (const [i, a] of INNER.entries()) { if (i > 1 && i < 7) continue; const b = INNER[(i + 1) % 8]; s.bar([a[0], RIDGE + 0.12, a[1]], [b[0], RIDGE + 0.12, b[1]], 0.3, 0.36, WHITE) }
  const { from, step, many, w, top: high } = LANTERNS; for (let i = 0; i < many; i++) { const u = from + i * step; s.box(u - 1.5, RIDGE - 0.1, w - 4, u + 1.5, high - 0.35, w + 4, WHITE, 'b').box(u - 1.65, high - 0.35, w - 4.15, u + 1.65, high, w + 4.15, METAL); if (i + 1 < many) gabled(s, [u + 1.7, w - 4.2, u + step - 1.7, w + 4.2], RIDGE + 0.1, RIDGE + 1.1, 'w', false, 0, WHITE) }
  for (const m of [-23.4, -28.6]) { const [a, b] = [21, 66], h = RIDGE + 1.5; s.flat([p(a, m + 2, RIDGE), p(b, m + 2, RIDGE), p(b, m, h), p(a, m, h)], GLASS).flat([p(b, m - 2, RIDGE), p(a, m - 2, RIDGE), p(a, m, h), p(b, m, h)], GLASS); for (const u of [a, b]) s.flat([p(u, m - 2, RIDGE), p(u, m + 2, RIDGE), p(u, m, h)], WHITE, true); along(a, b, 2.2, (u) => { s.bar(p(u, m + 2, RIDGE + 0.03), p(u, m, h + 0.03), 0.07, 0.05, WHITE); s.bar(p(u, m - 2, RIDGE + 0.03), p(u, m, h + 0.03), 0.07, 0.05, WHITE) }) }
}
