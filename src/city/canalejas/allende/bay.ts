/** The narrow front of the Casa de Allende on the square: the door of the house under a small pediment, a bay of wood over two storeys, a window under a low arch, a pair with a twisted column between, and two more such columns against the sky. Then its roofs. */
import { small } from '../../../core/small'
import { pediment } from '../../cibeles/masonry'
import { lid } from '../../espana/mould'
import { pierced, window_ } from '../../jeronimos/gothic'
import { vase } from '../../jose/plan'
import { coursed, square } from '../../row/plan'
import type { Shape } from '../../shape'
import { CUT, FOOT, SQUARE } from '../places'
import { ball, barley, before, between, BLACK, block, both, carve, coin, DECK, fine, glazed, GRANITE, guard, IRON, JOINT, LEAD, LOW, own, plain, quad, reveal, run, sash, type Hole } from '../plan'
import { BAY, BRICK, brackets, CAPS, EVEN, frieze, ledge, NECK, oriel, OUT, PLINTH, RAIL, SASH, SECOND, SHADED, SLAB, SLATE, STONE, TIMBER, TOP, WHITE, ZINC } from './plan'
import { flat } from './tower'

const A = -0.12, B = SQUARE.long
export function bay(s: Shape, low: (u: number) => number) {
  const { c, door, eaves, top } = BAY, gate = between(door, 0.72, LOW, 3.55), over = between(c, 0.92, 5.35, 6.6); plain(s, A, B, LOW, CAPS[1], [gate, over], JOINT)
  coursed(s, A, B, PLINTH, CAPS[0], [square(door, 0.98, LOW, 4.9), square(c, 1.06, 4.6, 6.75)], 0.09, 0.5, STONE, 0.05); for (const [a, b] of [[A, gate[0]], [gate[1], B]]) { block(s, a, b, LOW, PLINTH - 0.1, 0.18, GRANITE, 'kb'); block(s, a, b, PLINTH - 0.1, PLINTH, 0.14, GRANITE) }
  s.flat([[A, LOW, -0.9], [A, LOW, 0], [A, top, 0], [A, top, -0.9]], EVEN)
  // The door: two leaves of dark wood under panes, a step, its frame and pediment.
  const y = low(door); reveal(s, gate, 0, 0.45, SHADED); s.box(gate[0], LOW, -0.5, gate[1], y + 0.14, 0.04, GRANITE, 'kb'); quad(s, gate[0], gate[1], y + 0.14, 2.75, -0.45, TIMBER); glazed(s, [gate[0], gate[1], 2.75, 3.55], -0.44, own(), 2, [], 0.06, TIMBER); both((e) => { for (const [a, b] of [[y + 0.35, 1.05], [1.2, 2.55]]) block(s, door + e * 0.1, door + e * 0.62, a, b, -0.41, TIMBER, 'k', -0.45) }); block(s, door - 0.03, door + 0.03, y + 0.14, 2.75, -0.38, TIMBER, 'k', -0.45)
  both((e) => block(s, door + e * 0.72, door + e * 0.98, PLINTH, 3.55, 0.16, STONE)); block(s, door - 0.98, door + 0.98, 3.55, 3.95, 0.18, STONE); coin(s, door, 3.75, 0.2, 0.13, SHADED, fine(12)); pediment(s, door, 3.95, 1.12, 0.72, 0.4, STONE); both((e) => ball(s, door + e * 0.8, 4.4, 0.16, 0.14, STONE)); s.lathe([[0.16, 4.62], [0.16, 4.8], [0.1, 4.86], [0.02, 5.6]], 4, STONE, door, 0.16); sash(s, over, 0.3, 2, [0.72], STONE, SASH); block(s, over[0] - 0.14, over[1] + 0.14, 5.2, 5.35, 0.14, STONE); block(s, over[0] - 0.14, over[1] + 0.14, 6.6, 6.74, 0.14, STONE)
  ledge(s, A, B, CAPS, 0.2); quad(s, A, B, CAPS[1], SLAB[0], 0.1, STONE); frieze(s, A, B, [7.15, 7.7]); ledge(s, A, B, SLAB, OUT - 0.06, STONE, 'lr')
  // The bay of wood.
  const wide = between(c, 1.08, SLAB[1], 14.72); plain(s, A, B, SLAB[1], NECK, [wide], EVEN); reveal(s, wide, 0, 0.12, STONE); quad(s, wide[0], wide[1], wide[2], wide[3], -0.12, SHADED); oriel(s, c, 1.05); both((e) => { flat(s, c + e * 1.72, 0.3, SLAB[1] + 0.1, NECK); carve(s, 'arms', c + e * 1.72, 12.2, 0.15, 0.42) })
  guard(s, [[c - 1.35, 0.04], [c - 1.35, OUT - 0.16], [c + 1.35, OUT - 0.16], [c + 1.35, 0.04]], SLAB[1], RAIL, [0.2, 0.5, 0.8], [0.36, 0.64]); block(s, A, B, NECK, SECOND[0], 0.14, STONE, 'kt'); frieze(s, A, B, [NECK + 0.1, SECOND[0]], 0.14, 0.66); ledge(s, A, B, SECOND, OUT - 0.1, STONE, 'lr')
  // A window under a low arch with a balcony; a pair with a twisted column between.
  const bow = { c, foot: SECOND[1] + 0.05, from: 17.55, r: 1.02, rise: 0.5 }; pierced(s, A, B, SECOND[1], TOP[0], [bow], STONE, 0.34, SHADED); window_(s, bow, -0.34, 0.789, SASH, true, 2); guard(s, [[c - 1.2, 0.04], [c - 1.2, OUT - 0.2], [c + 1.2, OUT - 0.2], [c + 1.2, 0.04]], SECOND[1], RAIL, [0.2, 0.5, 0.8], [0.36, 0.64]); both((e) => { flat(s, c + e * 1.72, 0.3, SECOND[1], TOP[0], 0.14); coin(s, c + e * 1.72, 17.4, 0.17, 0.2, STONE, fine(12)) }); ledge(s, A, B, [18.9, 19.2], 0.4, STONE, 'lr')
  const pair = [-1, 1].map((e): Hole => between(c + e * 0.68, 0.5, 19.55, 21.5)); plain(s, A, B, 19.2, eaves, pair, STONE); for (const h of pair) { sash(s, h, 0.34, 2, [0.72], SHADED, SASH); guard(s, [[h[0], 0.05], [h[1], 0.05]], 19.5, 0.5, [], [0.5], 0.13) } barley(s, c, 0.08, 19.5, 21.75, 0.15, STONE, 1.8); both((e) => { block(s, c + e * 1.46, c + e * 1.98, 19.35, 21.9, 0.1, STONE); for (const v of [19.9, 20.6, 21.3]) carve(s, 'frieze', c + e * 1.72, v, 0.1, 1.15) }); block(s, c - 1.3, c + 1.3, 21.55, 21.78, 0.12, STONE)
  brackets(s, [c - 1.72, c - 1.05, c, c + 1.05, c + 1.72], eaves, 0.5, 0.42, 0.28); ledge(s, A, B, [eaves, 22.7], 0.62, STONE, 'lr')
  // The parapet: heads in rounds, a vase, a column of its own at either end.
  block(s, A, B, 22.7, top, 0.06, STONE, 'b', -0.45); block(s, A, B, top - 0.16, top, 0.14, STONE, '', -0.52); both((e) => { carve(s, e < 0 ? 'medal_a' : 'medal_b', c + e * 0.8, 23.5, 0.06, 0.62); const u = c + e * 1.85; s.box(u - 0.34, 22.7, -0.5, u + 0.34, top + 0.2, 0.16, STONE, 'b'); carve(s, 'arms', u, 23.6, 0.16, 0.45); barley(s, u, -0.16, top + 0.2, 27.6, 0.24, STONE, 2); ball(s, u, 27.6, -0.16, 0.34, STONE) }); vase(s, c, top, -0.15, 1.05, STONE)
}
/** One more such column on the other side of the tower, the flat roofs, the end towards the lower house beside it, a small turret behind. */
export function roofs(s: Shape) {
  s.stand(0, FOOT, 0); lid(s, CUT.allende, 22.52, DECK); const [x, z] = [219.05, 179.76], turn = Math.atan2(174.49 - z, 218.89 - x), long = Math.hypot(174.49 - z, 218.89 - x); s.stand(x, FOOT, z, turn); plain(s, 0, long, -2, 22.45, [], BRICK); block(s, 0, long, 21.9, 22.5, 0.05, STONE, 'k', -0.3)
  const [px, pz] = before({ from: [218.89, 174.49], turn: Math.atan2(173.8 - 174.49, 201.77 - 218.89) }, 16.35, -0.75); s.stand(px, FOOT, pz, 0); s.box(-0.36, 22.4, -0.36, 0.36, 24.6, 0.36, STONE, 'b').box(-0.44, 24.4, -0.44, 0.44, 24.6, 0.44, STONE); barley(s, 0, 0, 24.6, 27.6, 0.24, STONE, 2); ball(s, 0, 27.6, 0, 0.34, STONE)
  s.stand(208.2, FOOT, 182.6, 0.1); const half = 1.3, ring: [number, number][] = [[-half, half], [half, half], [half, -half], [-half, -half]]; s.box(-half, 21, -half, half, 25.9, half, BRICK, 'b'); for (let k = 0; k < 4; k++) { s.stand(208.2, FOOT, 182.6, 0.1 + (k * Math.PI) / 2); quad(s, -0.5, 0.5, 24, 25.4, half + 0.01, BLACK); block(s, -0.62, 0.62, 23.84, 24, half + 0.08, STONE, 'k', half); s.box(-0.03, 24, half, 0.03, 25.4, half + 0.03, IRON, 'k') } s.stand(208.2, FOOT, 182.6, 0.1)
  run(s, ring, [[0, 25.7], [0.2, 25.8], [0.5, 26], [0.52, 26.15], [-0.05, 26.3]], STONE); run(s, ring, [[0.45, 26.15], [-0.3, 26.9], [-0.95, 28.3]], SLATE); s.lathe([[0.5, 28.2], [0.56, 28.35], [0.42, 28.5], [0.46, 28.8], [0.3, 29], [0.12, 31.4], [0.2, 31.5], [0.22, 31.7], [0.06, 31.9], [0, 32.8]], small ? 6 : 10, ZINC).lathe([[0.3, 29], [0.12, 31.4]], 8, WHITE); s.box(-0.02, 32.6, -0.02, 0.02, 33.2, 0.02, LEAD)
  s.stand(0, 0, 0)
}
