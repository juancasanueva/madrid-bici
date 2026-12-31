/** The white tower over the portal, from the roofs up: slits beside the arms of the country, a small balcony under three round windows, a frieze, a cornice, and on its corners four tall pinnacles about the pole of the flag. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { lid } from '../espana/mould'
import { balusters, moulding } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { pillar, slot } from './bays'
import { block, both, carve, CARVED, corbel, DARK, MARBLE, obelisk, on, PLUM, ROOF, SHADED, SMOOTH, STONE } from './plan'

/** Its axis, half as wide as it is; its foot on the roofs, the string under the balcony, the round windows, the cornice, the tips of its corners, the top of the pole. */
export const AXIS: Spot = [0, -3.3], HALF = 4, FOOT = 37.1, WAIST = 41.4, LIGHTS = [42.6, 45.5] as const, CROWN = [48.5, 49.3] as const, TIPS = 53.1, MAST = 63.6

/** One of its four sides, seen from outside; shield: it bears the arms. */
function side(s: Shape, seed: number, shield: boolean) {
  const h = HALF, half = 0.56, [low, top] = LIGHTS
  quad(s, -h, h, 34, 38.35, 0, STONE); if (!small) for (let i = -3; i <= 3; i++) if (i !== 0 || !shield) quad(s, i * 1.08 - 0.3, i * 1.08 + 0.3, 37.5, 37.9, 0.012, MARBLE); block(s, -h - 0.06, h + 0.06, 38.1, 38.25, 0.08, SMOOTH, 'k'); block(s, -h - 0.1, h + 0.1, 36.9, 37.15, 0.14, SMOOTH, 'k')
  // The storey of the slits, its corners grooved from top to bottom.
  for (const [a, b] of [[-h, -1.96], [-1.68, 1.68], [1.96, h]]) quad(s, a, b, 38.35, WAIST, 0, STONE); both((e) => { quad(s, e * 1.82 - 0.14, e * 1.82 + 0.14, 38.35, 40.6, -0.2, DARK); quad(s, e * 1.82 - 0.14, e * 1.82 + 0.14, 40.6, WAIST, 0, STONE); if (!small) { block(s, e * 1.82 - 0.24, e * 1.82 + 0.24, 40.62, 41.2, 0.12, CARVED); for (const u of [2.7, 3, 3.3, 3.6]) quad(s, e * u - 0.03, e * u + 0.03, 38.7, 41.1, 0.004, SHADED); for (const u of [0.98, 1.36]) block(s, e * u - 0.09, e * u + 0.09, 38.4, 41.2, 0.09) } })
  if (shield) carve(s, 'blazon', 0, 38.15, 0.02, 1.5)
  moulding(s, -h, h, [[0, WAIST - 0.06], [0.08, WAIST], [0.1, WAIST + 0.12], [0.2, WAIST + 0.16], [0.22, WAIST + 0.28], [0, WAIST + 0.36]], SMOOTH, 1, 1)
  // The balcony on two brackets; the round windows with slender pillars between them, a panel of marble over each.
  quad(s, -h, h, WAIST, low, 0, STONE); block(s, -1.4, 1.4, WAIST + 0.1, WAIST + 0.36, 0.55); both((e) => { corbel(s, e * 1.15, WAIST + 0.14, 0.2, 0.7, 0.4); block(s, e * 0.95, e * 1.4, WAIST + 0.36, low, 0.5, STONE) }); balusters(s, -0.95, 0.95, WAIST + 0.36, 0.3, low - WAIST - 0.36, SMOOTH, 0.3, small ? 4 : 5); block(s, -h - 0.04, h + 0.04, low - 0.14, low, 0.1)
  for (const [i, u] of [-1.82, 0, 1.82].entries()) { const [a, b] = [i ? u - 0.91 : -h, i < 2 ? u + 0.91 : h]; slot(s, a, b, low, 47, u, half, low, top, own(seed, i), 0, 0.36); quad(s, u - half, u + half, 44.2, top, -0.3, PLUM); block(s, u - 0.62, u + 0.62, 46.05, 46.5, 0.03, MARBLE); if (!small) { block(s, u - 0.7, u + 0.7, 45.62, 45.9, 0.12, CARVED); block(s, u - 0.3, u + 0.3, 45.7, 46.02, 0.18, CARVED) } }
  for (const u of [-2.73, -0.91, 0.91, 2.73]) pillar(s, u, 44.7, 46.5, 0.13); if (!small) both((e) => { for (const u of [3.15, 3.35, 3.55]) quad(s, e * u - 0.03, e * u + 0.03, 43, 46.8, 0.004, SHADED) })
  // Frieze and cornice.
  quad(s, -h, h, 47, CROWN[0], 0, STONE); block(s, -h - 0.05, h + 0.05, 47, 47.14, 0.08); if (!small) { for (let i = -4; i <= 4; i++) { block(s, i * 0.86 - 0.24, i * 0.86 + 0.24, 47.5, 48.06, 0.05); quad(s, i * 0.86 - 0.14, i * 0.86 + 0.14, 47.6, 47.96, 0.053, i % 2 ? CARVED : MARBLE) } for (let u = -h; u < h; u += 0.36) s.box(u, 48.2, 0, u + 0.2, 48.5, 0.12, SMOOTH, 'kt') }
  moulding(s, -h, h, [[0, CROWN[0] - 0.02], [0.18, CROWN[0]], [0.24, CROWN[0] + 0.18], [0.6, CROWN[0] + 0.26], [0.72, CROWN[0] + 0.32], [0.78, CROWN[1] - 0.12], [0.7, CROWN[1]], [-0.5, CROWN[1] + 0.02]], SMOOTH, 1, 1)
  // The wall about the flat roof, pierced in narrow slots, higher in the middle.
  for (const [a, b, v] of [[-2.7, -1.9, 50.55], [-1.9, 1.9, 50.95], [1.9, 2.7, 50.55]]) { block(s, a, b, CROWN[1], v, -0.1, STONE, 'b', -0.4); block(s, a - 0.05, b + 0.05, v - 0.12, v + 0.06, -0.04, SMOOTH, '', -0.46) } if (!small) for (let u = -2.4; u < 2.5; u += 0.48) quad(s, u - 0.06, u + 0.06, 49.6, 50.5, -0.096, DARK)
  both((e) => block(s, e * 2.7, e * 3.2, CROWN[1], 50.3, -0.14, STONE, 'b', -0.36))
}

export function tower(s: Shape) {
  const [u, w] = AXIS; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; on(s, u + Math.sin(a) * HALF, w + Math.cos(a) * HALF, a); side(s, 70 + k, k !== 2) }
  on(s, u, w); const h = HALF - 0.05; lid(s, [[-h, h], [h, h], [h, -h], [-h, -h]], CROWN[1] + 0.02, ROOF)
  for (const a of [-1, 1]) for (const b of [-1, 1]) obelisk(s, a * (HALF - 0.62), CROWN[1], b * (HALF - 0.62), TIPS - CROWN[1], 0.6)
  s.box(-1.2, CROWN[1], -1.2, 1.2, 51.2, 1.2, STONE, 'b').lathe([[0.14, 51.2], [0.13, 56], [0.09, MAST], [0.16, MAST + 0.02], [0.16, MAST + 0.12], [0, MAST + 0.24]], small ? 5 : 8, SMOOTH, 0, 0)
}
