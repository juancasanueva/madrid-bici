/** The three square corners of the palace with their round edges, high openings and arches under a pierced parapet, and the two towers with eight sides beside the front. */
import { small } from '../../../core/small'
import { opened, own, rounded } from '../../espana/houses/plan'
import { lid, run } from '../../espana/mould'
import { balusters, column, entablature, framed, IRON, ledge, plain, reveal } from '../../oriente/opera/plan'
import type { Shape } from '../../shape'
import { pediment } from '../masonry'
import { BASE, BELT, bent, buds, carve, CORNERS, cushion, eight, FIRST, FOOT, footing, GRANITE, HALF, leaves, onto, overhead, PALE, pierced, pilaster, SECOND, SIDE, slim, spire, STEEL, STONE, TIN, TOWERS, type Place } from './plan'

/** Of a square corner: the belt over its second storey, its last storey, its cornice and its roof. */
const LOFT = 20.4, HEAD = 28.6, LID = 31.6, PARAPET = 33.2
const THREE = [-1.9, 0, 1.9]

function face(s: Shape, m: Place, q: number, seed: number) {
  onto(s, m, [0, HALF, 0, -HALF][q], [HALF, 0, -HALF, 0][q], q)
  const h = HALF - 0.75, street = q < 2
  if (street) {
    const tall = THREE.map((c) => [c - 0.6, c + 0.6, 1.3, 8.4]), mid = [-0.75, 0.75, 11.9, 15.4], sides = [-1.95, 1.95].map((c) => [c - 0.42, c + 0.42, 16.5, 18.2])
    let from = s.corners
    // Below: three high openings between square posts.
    plain(s, -h, h, BASE, FIRST, tall, STONE); tall.forEach((o, i) => opened(s, o, 0.75, own(seed, i), PALE, STEEL, 2, [0.24, 0.6]))
    for (const c of [-2.85, -0.95, 0.95, 2.85]) { s.box(c - 0.33, 1.3, 0, c + 0.33, 7.9, 0.34, STONE, 'ktb').box(c - 0.42, 7.55, 0, c + 0.42, 7.95, 0.46, PALE, 'k').box(c - 0.38, 1.05, 0, c + 0.38, 1.75, 0.44, PALE, 'k').box(c - 0.24, 7.95, 0, c + 0.24, 8.6, 0.36, PALE, 'k') }
    s.box(-3.35, 0.8, 0, 3.35, 1.15, 0.56, PALE, 'k').box(-3.4, 8.5, 0, 3.4, 8.95, 0.56, PALE, 'k')
    for (const e of [-1, 1]) pilaster(s, e * 4.15 - 0.45, e * 4.15 + 0.45, BASE, FIRST, 0.3, 1)
    ledge(s, from, FOOT, BASE); from = s.corners
    // Above: a window between two columns under a ledge that carries a shield, a small window to either side of it.
    plain(s, -h, h, BELT - 1.2, LOFT, [mid, ...sides], STONE); opened(s, mid, 0.5, own(seed, 5), PALE, STEEL, 2, [0.7]); sides.forEach((o, i) => { opened(s, o, 0.45, own(seed, 6 + i), PALE, STEEL, 1, []); framed(s, o, 0, 0.16, 0.1, PALE, 0.18) })
    framed(s, mid, 0, 0.18, 0.1, PALE); s.box(-1.75, 11.35, 0, 1.75, 11.72, 0.78, PALE, 'k').box(-1.55, 11.1, 0, 1.55, 11.35, 0.5, PALE, 'k'); for (const e of [-1, 1]) { column(s, e * 1.18, 0.42, 11.72, 15.55, 0.19, 'leaves', PALE, small ? 6 : 10); s.box(e * 1.18 - 0.26, 11, 0, e * 1.18 + 0.26, 11.35, 0.66, PALE, 'k') }
    s.box(-1.65, 15.55, 0, 1.65, 15.8, 0.72, PALE, 'k').box(-1.8, 15.8, 0, 1.8, 16.02, 0.88, PALE, 'k'); carve(s, 'escut', 0, 17.05, 0.12, 1.5)
    for (const e of [-1, 1]) { pilaster(s, e * 4.15 - 0.45, e * 4.15 + 0.45, BELT, SECOND, 0.28, 0); pilaster(s, e * 2.95 - 0.3, e * 2.95 + 0.3, BELT, SECOND, 0.12, 0, false) }
    ledge(s, from, FOOT, BELT)
  } else plain(s, -h, h, -4, LOFT, [], STONE)
  // On top three arches between columns, turned posts before them, garlands in the bows.
  const from = s.corners, r = 0.62, spring = 25.9, crown = spring + r
  plain(s, -h, h, LOFT, HEAD, THREE.map((c) => [c - r, c + r, 22.4, crown]), STONE)
  THREE.forEach((c, i) => {
    overhead(s, bent(c, r, spring, r, small ? 6 : 10), crown, 0, 0.6, STONE, [[0, 0], [0, 0.1], [0.14, 0.13], [0.17, 0]]); reveal(s, [c - r, c + r, 22.4, spring], 0, 0.6, STONE); rounded(s, c, 22.4, spring, r, -0.6, own(seed, 11 + i), IRON, 2)
    buds(s, bent(c, 0.86, spring + 0.1, 0.86, small ? 4 : 9).map(([u, v]): [number, number, number] => [u, v, 0.05]), () => 0.13)
  })
  for (const c of [-2.85, -0.95, 0.95, 2.85]) slim(s, c, 0.16, 22.4, 26.1, 0.19)
  s.box(-3.4, 20.95, 0, 3.4, 21.2, 0.5, PALE, 'k'); if (street) balusters(s, -3.3, 3.3, 21.2, 0.3, 1.2, PALE, small ? 0.8 : 0.47, 4); else s.box(-3.3, 21.2, 0, 3.3, 22.4, 0.4, PALE, 'k')
  s.box(-3.35, 27.25, 0, 3.35, 27.4, 0.1, PALE, 'k').box(-3.35, 28.1, 0, 3.35, 28.25, 0.1, PALE, 'k'); leaves(s, -3.25, 3.25, 27.45, 28.05, 0.01)
  for (const e of [-1, 1]) pilaster(s, e * 4.15 - 0.45, e * 4.15 + 0.45, LOFT, HEAD, 0.24, 0)
  ledge(s, from, FOOT, LOFT)
}
function corner(s: Shape, m: Place, seed: number) {
  for (let q = 0; q < 4; q++) face(s, m, q, seed * 10 + q)
  onto(s, m, 0, 0)
  const round = cushion(HALF, 1.05), n = small ? 7 : 12, from = s.corners
  run(s, cushion(HALF, 0.9), footing(0.12), GRANITE)
  run(s, round, entablature(FIRST, BELT, 0.85), PALE); run(s, round, entablature(SECOND, LOFT, 0.9), PALE); run(s, round, entablature(HEAD, LID, 1.3), PALE)
  // The edges: a column three quarters round over every storey, with heavy rings; blocks left rough at the belts.
  for (const [e, f] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const [x, z] = [e * (HALF - 0.62), f * (HALF - 0.62)]
    // The one that stands inside the house shows only over its roof.
    for (const [v0, v1] of e < 0 && f < 0 ? [[LOFT, HEAD]] : [[BASE, FIRST], [BELT, SECOND], [LOFT, HEAD]]) {
      const h = v1 - v0
      s.lathe([[0.86, v0], [0.86, v0 + 0.5], [0.78, v0 + 0.62], [0.72, v0 + 0.75], [0.66, v0 + 0.9], [0.66, v0 + h * 0.34], [0.76, v0 + h * 0.35], [0.76, v0 + h * 0.42], [0.65, v0 + h * 0.43], [0.63, v0 + h * 0.66], [0.74, v0 + h * 0.67], [0.74, v0 + h * 0.74], [0.62, v0 + h * 0.75], [0.6, v1 - 0.8], [0.7, v1 - 0.72], [0.64, v1 - 0.6], [0.84, v1 - 0.2], [0.84, v1]], n, PALE, x, z)
    }
    s.box(x - 0.95 + e * 0.35, HEAD + 0.2, z - 0.95 + f * 0.35, x + 0.95 + e * 0.35, LID, z + 0.95 + f * 0.35, PALE, 't')
    const [X, Z] = [e * (HALF + 0.25), f * (HALF + 0.25)]; s.box(X - 0.62, LID, Z - 0.62, X + 0.62, PARAPET + 0.45, Z + 0.62, PALE, 'b'); spire(s, X, Z, PARAPET + 0.45, 5.4, 0.66)
    for (const [a, b] of [[-e * 0.95, 0], [0, -f * 0.95]]) spire(s, X + a, Z + b, PARAPET, 2.1, 0.26, PALE, 5)
  }
  pierced(s, cushion(HALF + 0.25, 0.01, 1), LID, PARAPET - LID, true); lid(s, cushion(HALF + 0.4, 0.4), LID + 0.02, TIN)
  ledge(s, from, FOOT, LOFT)
}

/** Of a tower: its rows from below upwards. */
const LOW = 27.4, HIGH = 35.2, WALK = 37, CROWN = 39.3
function tower(s: Shape, m: Place, seed: number) {
  const h = SIDE * Math.tan(Math.PI / 8), ring = eight(SIDE), n = small ? 6 : 9
  onto(s, m, 0, 0); run(s, ring, footing(0.1), GRANITE)
  let from = s.corners
  for (let q = 0; q < 8; q++) {
    const a = (q * Math.PI) / 4; onto(s, { ...m, turn: m.turn - a }, 0, SIDE)
    const one = [-0.62, 0.62, 1.7, 7.4], two = [-0.55, 0.55, 11.5, 14.1], three = [-0.5, 0.5, 16.7, 18.3], pair = [[-1.02, -0.14, 30.8, 34], [0.14, 1.02, 30.8, 34]]
    // The three that stand inside the house have no windows.
    const out = q < 3 || q > 5
    plain(s, -h, h, BASE, FIRST, out ? [one] : [], STONE)
    if (out) { opened(s, one, 0.5, own(seed, q), PALE, STEEL, 2, [0.38, 0.74]); framed(s, one, 0, 0.2, 0.14, PALE, 0.24); pediment(s, 0, 7.7, 1.02, 0.85, 0.42, PALE, q % 2 === 0); s.box(-0.8, 7.55, 0, 0.8, 7.72, 0.22, PALE, 'k') }
    ledge(s, from, FOOT, BASE); from = s.corners
    plain(s, -h, h, FIRST, LOFT, out ? [two, three] : [], STONE)
    if (out) { opened(s, two, 0.45, own(seed, q + 10), PALE, STEEL, 2, [0.66]); framed(s, two, 0, 0.18, 0.12, PALE, 0.22); opened(s, three, 0.4, own(seed, q + 20), PALE, STEEL, 1, []); framed(s, three, 0, 0.16, 0.1, PALE); carve(s, 'escut', 0, 15.35, 0.06, 0.95) }
    ledge(s, from, FOOT, BELT); from = s.corners
    // A blind storey with a great shield on every side, then two openings between small columns.
    plain(s, -h, h, LOFT, LOW + 1.6, [], STONE); framed(s, [-1.12, 1.12, 21.6, 26.4], 0, 0.14, 0.07, PALE); s.box(-1.26, 21.45, 0, 1.26, 21.6, 0.07, PALE, 'k'); carve(s, 'escut', 0, 24, 0.08, 1.9)
    plain(s, -h, h, LOW + 1.6, HIGH, pair, STONE); pair.forEach((o, i) => opened(s, o, 0.6, own(seed, q * 3 + i + 40), PALE, STEEL, 1, [0.7])); for (const c of [-1.22, 0, 1.22]) slim(s, c, 0.1, 30.7, 34.3, 0.13)
    s.box(-1.5, 30.35, 0, 1.5, 30.7, 0.36, PALE, 'k').box(-1.5, 34.3, 0, 1.5, 34.6, 0.3, PALE, 'k')
    // The crown: a panel with a shield on every side, a small point over it.
    s.box(-h, WALK, -0.2, h, CROWN - 0.2, 0.1, PALE, 'b').box(-h, CROWN - 0.2, -0.3, h, CROWN, 0.2, PALE, ''); carve(s, 'escut', 0, 38.25, 0.08, 1.2); spire(s, 0, -0.05, CROWN, 2.5, 0.3, PALE, 5)
    ledge(s, from, FOOT, LOFT); from = s.corners
  }
  onto(s, m, 0, 0)
  for (const [x, z] of eight(SIDE - 0.02)) {
    for (const [v0, v1] of [[BASE, FIRST], [BELT, SECOND], [LOFT, LOW], [LOW + 1.6, HIGH]]) s.lathe([[0.42, v0], [0.42, v0 + 0.4], [0.31, v0 + 0.6], [0.29, v1 - 0.6], [0.4, v1 - 0.15], [0.4, v1]], n, PALE, x, z)
    const k = 1 + 0.05 / SIDE; s.lathe([[0.5, WALK - 0.1], [0.5, CROWN + 0.3], [0.56, CROWN + 0.36], [0.56, CROWN + 0.5], [0, CROWN + 0.52]], small ? 4 : 8, PALE, x * k, z * k); spire(s, x * k, z * k, CROWN + 0.5, 5.6, 0.46)
  }
  run(s, ring, entablature(FIRST, BELT, 0.75), PALE); run(s, ring, entablature(SECOND, LOFT, 0.75), PALE); run(s, ring, entablature(LOW, LOW + 1.6, 0.9), PALE); run(s, ring, entablature(HIGH, WALK, 1.1), PALE); lid(s, eight(SIDE + 0.4), WALK + 0.05, TIN)
  ledge(s, from, FOOT, LOFT)
}
export function corners(s: Shape) { CORNERS.forEach((m, i) => corner(s, m, 700 + i * 31)); TOWERS.forEach((m, i) => tower(s, m, 900 + i * 57)) }
