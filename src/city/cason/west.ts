/** The front of the Casón towards the Academia: a foot of grey granite with a door in either wing, over it four fluted columns before a deep loggia, between two wings with a gable each. */
import { small } from '../../core/small'
import { quad, teeth } from '../cortes/plan'
import { lid, run } from '../espana/mould'
import type { Flag } from '../flag'
import { glazed, moulding, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { at } from './places'
import { BASE, block, both, box, carve, CREAM, DEEP, fronton, GLAZE, GRANITE, GREY, INK, ionic, IRON, LEAF, LEDGE, on, pillar, SHADED, SLAB, SOFT, window, WOOD, YELLOW, ZINC } from './plan'

/** The wings: how far from the middle their own middle lies, half as wide, how far the wall over the foot lies behind it. */
export const WING = { u: 9.5, half: 3.2, back: 0.35 } as const, DOOR = { half: 1.2, head: 4.4 } as const
/** The columns between them: along the front, how far out, how thick, from the deck to the beam; the plane of that beam; the wall at the back of the loggia. */
export const COLUMNS = { u: [-4.4, -1.47, 1.47, 4.4], w: -2.95, r: 0.5, foot: 6.62, head: 14.35 } as const, BEAM = -2.4, REAR = -12.6, CEIL = 14.75
/** Over the wings: the heads of their pillars, the cornice, the block behind the gable. Between them: the cornice over the name, the attic, its cornice. */
export const HEADS = { pillar: 15.25, frieze: 16.4, cornice: 17.4, gable: 1.65, top: 20 } as const, ATTIC = { foot: 16.35, field: 17.15, cornice: 18.05, top: 18.75 } as const
const FOOT = LEDGE[1]
/** The outline of the front on the plan, without its doors: the left wing, what lies between them, the right wing. */
const OUTER = 12.7, INNER = 6.3, GAP = DOOR.half + 0.38, D = WING.u
export const LINES: Spot[][] = [[[-OUTER, -7.9], [-OUTER, 0], [-D - GAP, 0]], [[-D + GAP, 0], [-INNER, 0], [-INNER, -2], [INNER, -2], [INNER, 0], [D - GAP, 0]], [[D + GAP, 0], [OUTER, 0], [OUTER, -8]]]

/** The foot of granite: the walls, a heavy course at their base, the ledge, a bench along the middle. */
function foot(s: Shape) {
  const { half, head } = DOOR, full: Spot[] = [[-OUTER, -7.9], [-OUTER, 0], [-INNER, 0], [-INNER, -2], [INNER, -2], [INNER, 0], [OUTER, 0], [OUTER, -8]]; on(s, 0, 0)
  for (const line of LINES) run(s, line, [[0.22, DEEP], [0.22, 1.72], [0.26, 1.78], [0.28, 1.92], [0.2, 2.02], [0.1, 2.08], [0.1, 2.2], [0, 2.32]], SLAB, false)
  run(s, full, [[0, LEDGE[0] - 0.28], [0.05, LEDGE[0] - 0.26], [0.07, LEDGE[0] - 0.12], [0.2, LEDGE[0]], [0.24, LEDGE[0] + 0.05], [0.24, LEDGE[0] + 0.3], [0.17, LEDGE[1]], [-0.6, LEDGE[1] + 0.01]], SLAB, false)
  quad(s, -INNER, INNER, DEEP, LEDGE[0], -2, GRANITE); block(s, -INNER + 0.05, INNER - 0.05, DEEP, 0.52, -1.35, SLAB, 'k', -2); lid(s, box(-INNER - WING.back, REAR, INNER + WING.back, -1.95), LEDGE[1] - 0.02, SLAB)
  both((e) => {
    on(s, e * D, 0); const hole = [-half, half, -0.02, head]; holed(s, -WING.half, WING.half, DEEP, LEDGE[0], [hole], GRANITE); reveal(s, hole, 0, 0.55, SLAB)
    // The frame of the door, its ledge, two leaves of wood with a lattice under a light with another.
    for (const [a, b, c, d] of [[-half - 0.38, -half, DEEP, head + 0.4], [half, half + 0.38, DEEP, head + 0.4], [-half, half, head, head + 0.4]]) block(s, a, b, c, d, 0.16, SLAB); moulding(s, -half - 0.44, half + 0.44, [[0, head + 0.38], [0.2, head + 0.4], [0.24, head + 0.52], [0.36, head + 0.6], [0.38, head + 0.74], [0, head + 0.82]], SLAB, 0.4, 0.4, '')
    block(s, -half, half, DEEP, 0.2, 0.25, SLAB, 'kb', -0.55); const bar = 3.35; quad(s, -half, half, 0.2, head, -0.5, GLAZE); block(s, -half, half, bar, bar + 0.16, -0.36, WOOD, 'klr', -0.5)
    for (const [a, b] of [[-half, 0], [0, half]]) { for (const [u0, u1] of [[a, a + 0.14], [b - 0.14, b]]) block(s, u0, u1, 0.2, head, -0.38, WOOD, 'ktb', -0.5); for (const [v0, v1] of [[0.2, 0.42], [1.2, 1.36], [bar - 0.12, bar], [head - 0.12, head]]) block(s, a, b, v0, v1, -0.39, WOOD, 'klr', -0.5); block(s, a + 0.14, b - 0.14, 0.42, 1.2, -0.44, LEAF, 'k', -0.5) }
    const step = small ? 0.4 : 0.2; for (let u = -half + step; u < half - 0.05; u += step) s.box(u - 0.011, 1.36, -0.46, u + 0.011, head, -0.44, IRON, 'ktb'); for (let v = 1.36 + step; v < head; v += step) s.box(-half, v - 0.011, -0.46, half, v + 0.011, -0.44, IRON, 'klr')
  }); on(s, 0, 0); for (const [u, turn, l] of [[-OUTER, -1, 7.9], [-INNER, 1, 2], [INNER, -1, 2], [OUTER, 1, 8]] as const) { on(s, u, 0, (turn * Math.PI) / 2); quad(s, turn < 0 ? -l : 0, turn < 0 ? 0 : l, DEEP, LEDGE[0], 0, GRANITE) }
}
/** One wing from the ledge up: grey walls between four pillars with cream heads, a dressed window, beam, cornice, gable, the block behind. */
function wing(s: Shape, e: 1 | -1) {
  const [a, b] = e < 0 ? [-OUTER, -INNER] : [INNER, OUTER], k = WING.back, inn = 0.14, top = HEADS.pillar, u0 = a + inn, u1 = b - inn, outer = e < 0 ? 'l' : 'r', inner = e < 0 ? 'r' : 'l', w = 1.12
  // The walls lie a hand behind the pillars.
  on(s, e * D, -k); const hole = [-0.72, 0.72, 8.1, 10.95]; holed(s, -WING.half + k, WING.half - k, FOOT, top, [hole], GREY); window(s, 0, [0.72, 8.1, 10.95], 5 + e, CREAM, { over: 'gable', apron: 0.92, frame: 0.3, wide: 1.32 }); both((q) => { block(s, q * 1.08, q * 1.3, 7.8, 11.3, 0.12, CREAM); block(s, q * 1.05, q * 1.33, 7.8, 8.05, 0.16, CREAM) }); block(s, -1.1, 1.1, 11.3, 11.75, 0.12, CREAM); if (!small) for (let i = -2; i <= 2; i++) carve(s, 'rosette', i * 0.36, 11.52, 0.12, 0.25)
  on(s, e * (OUTER - k), 0, (e * Math.PI) / 2); quad(s, e < 0 ? -7.9 : 0, e < 0 ? 0 : 7.9, FOOT, top, 0, GREY); on(s, e * (INNER + k), 0, (-e * Math.PI) / 2); quad(s, e < 0 ? 0 : -7.9, e < 0 ? 7.9 : 0, FOOT, top, 0, GREY)
  on(s, 0, 0); pillar(s, [u0, -inn - w, u0 + w, -inn], FOOT, top, GREY, CREAM, e < 0 ? 'lf' : 'lf'); pillar(s, [u1 - w, -inn - w, u1, -inn], FOOT, top, GREY, CREAM, 'fr'); pillar(s, e < 0 ? [u0, -7.9, u0 + w, -7.9 + w] : [u1 - w, -7.9, u1, -7.9 + w], FOOT, top, GREY, CREAM, outer); pillar(s, e < 0 ? [u1 - w, -3.9, u1, -3.9 + w] : [u0, -3.9, u0 + w, -3.9 + w], FOOT, top, GREY, CREAM, inner)
  // Beam, frieze and cornice go all round, the gable stands on them.
  const ring = box(u0, -7.9, u1, -inn), { frieze, cornice, gable } = HEADS; run(s, ring, [[0, top], [0, top + 0.27], [0.04, top + 0.29], [0.04, top + 0.56], [0.12, top + 0.6], [0.12, top + 0.68], [0.02, top + 0.7], [0.02, frieze], [0.08, frieze + 0.04], [0.12, frieze + 0.14], [0.12, frieze + 0.34], [0.52, frieze + 0.38], [0.54, frieze + 0.62], [0.62, frieze + 0.68], [0.7, frieze + 0.9], [0.7, cornice], [0, cornice + 0.02]], CREAM)
  for (const [u, z, turn, l] of [[(u0 + u1) / 2, -inn, 0, u1 - u0], [e < 0 ? u0 : u1, (-inn - 7.9) / 2, (e * Math.PI) / 2, 7.9 - inn]] as const) { on(s, u, z, turn); teeth(s, -l / 2, l / 2, frieze + 0.14, frieze + 0.34, 0.12, 0.3, 0.27, CREAM) } lid(s, box(u0, -7.9, u1, -inn), top, CREAM, true)
  on(s, (u0 + u1) / 2, -inn); fronton(s, WING.half - inn + 0.72, cornice, gable, 0.7, 1.3, CREAM)
  // The block: small pillars at its corners, its own cornice with teeth.
  on(s, 0, 0); const up = box(a + 0.5, -7.9, b - 0.5, -1.15), { top: high } = HEADS; run(s, up, [[0, cornice - 0.1], [0, high - 0.86], [0.05, high - 0.84], [0.07, high - 0.66], [0.07, high - 0.46], [0.36, high - 0.42], [0.38, high - 0.2], [0.46, high - 0.14], [0.5, high], [0, high + 0.03]], CREAM); for (const [u, z] of [[a + 0.5, -1.15], [b - 0.5 - 0.9, -1.15]]) s.box(u - 0.06, cornice, z - 0.9, u + 0.96, high - 0.9, z + 0.06, CREAM, 'b'); on(s, (a + b) / 2, -1.15); teeth(s, -2.7, 2.7, high - 0.66, high - 0.46, 0.07, 0.24, 0.26, CREAM); on(s, 0, 0); lid(s, up, high, ZINC)
}
/** The loggia between them: its walls, its columns, the beam with the name, the attic with three wreaths. */
function loggia(s: Shape) {
  const { foot, head } = COLUMNS, half = INNER + WING.back; on(s, 0, REAR); const hole = [-1.05, 1.05, FOOT, 11.2]; holed(s, -half, half, FOOT, CEIL, [hole], YELLOW); reveal(s, hole, 0, 0.4, SHADED); glazed(s, hole, -0.4, 0.2, 2, [0.72], 0.1, WOOD); quad(s, -1.05, 1.05, FOOT, 9.7, -0.38, WOOD)
  for (const u of [-4.4, -1.47, 1.47, 4.4]) { block(s, u - 0.45, u + 0.45, FOOT, head, 0.16, SOFT); block(s, u - 0.5, u + 0.5, FOOT, FOOT + 0.35, 0.22, SOFT); block(s, u - 0.52, u + 0.52, head - 0.75, head - 0.62, 0.22, SOFT); block(s, u - 0.55, u + 0.55, head - 0.14, head, 0.26, SOFT) }
  both((e) => { on(s, e * half, 0, (-e * Math.PI) / 2); quad(s, e < 0 ? 3.9 : REAR, e < 0 ? -REAR : -3.9, FOOT, CEIL, 0.02, YELLOW); const u = e < 0 ? 8.4 : -8.4; block(s, u - 0.45, u + 0.45, FOOT, CEIL, 0.16, SOFT) })
  // From below: the ceiling, beams across it from the columns to the wall.
  on(s, 0, 0); lid(s, box(-half, REAR, half, BEAM - 1), CEIL, SOFT, true); for (const u of COLUMNS.u) s.box(u - 0.3, head + 0.05, REAR, u + 0.3, CEIL, BEAM - 0.9, SOFT, 'fkt')
  for (const u of COLUMNS.u) ionic(s, u, COLUMNS.w, foot, head, COLUMNS.r, CREAM, { many: 20, mask: true })
  // The beam, seen from before, below and behind; the name on it between two arrows; the cornice with its teeth.
  s.box(-half, head, BEAM - 1.05, half, CEIL + 0.02, BEAM, CREAM, 'flrt'); on(s, 0, BEAM); const { foot: f, field, cornice, top } = ATTIC
  moulding(s, -half, half, [[0, head], [0, head + 0.17], [0.03, head + 0.19], [0.03, head + 0.38], [0.1, head + 0.42], [0.1, head + 0.5], [0.01, head + 0.52], [0.01, 15.42], [0.08, 15.47], [0.12, 15.56], [0.12, 15.74], [0.4, 15.78], [0.42, 15.98], [0.5, 16.06], [0.52, 16.2], [-0.2, f]], CREAM, 0, 0, ''); teeth(s, -half, half, 15.56, 15.74, 0.12, 0.28, 0.25, CREAM)
  write(s, 'MUSEO DEL PRADO   CASON DEL BUEN RETIRO', 0, 14.98, 0.012, 0.24, 0.032, INK, 0.01); for (const [v0, v1] of [[14.92, 14.94], [15.28, 15.3]]) block(s, -4.55, 4.55, v0, v1, 0.03, CREAM); both((e) => { s.bar([e * 4.55, 14.93, 0.02], [e * 4.85, 15.11, 0.02], 0.02, 0.03, CREAM); s.bar([e * 4.55, 15.29, 0.02], [e * 4.85, 15.11, 0.02], 0.02, 0.03, CREAM) })
  quad(s, -half, half, f - 0.05, cornice, -0.2, CREAM); moulding(s, -half, half, [[-0.2, f], [-0.1, f + 0.02], [-0.1, f + 0.18], [-0.2, f + 0.24]], CREAM, 0, 0, '')
  for (const c of [-2.93, 0, 2.93]) { for (const [a, b, d, e] of [[-0.85, 0.85, 0.42, 0.5], [-0.85, 0.85, -0.5, -0.42], [-0.85, -0.77, -0.42, 0.42], [0.77, 0.85, -0.42, 0.42]]) block(s, c + a, c + b, field + 0.1 + d, field + 0.1 + e, -0.14, CREAM, 'k', -0.2); carve(s, 'laurea', c, field + 0.1, -0.2, 0.86) }
  for (const u of [-5.9, -4.4, -1.47, 1.47, 4.4, 5.9]) block(s, u - 0.2, u + 0.2, f + 0.2, cornice, -0.13, CREAM, 'k', -0.2)
  moulding(s, -half, half, [[-0.2, cornice - 0.06], [-0.12, cornice], [-0.1, cornice + 0.2], [0.14, cornice + 0.24], [0.16, cornice + 0.42], [0.24, cornice + 0.5], [0.26, top], [-0.4, top + 0.03]], CREAM, 0, 0, ''); teeth(s, -half, half, cornice, cornice + 0.2, -0.12, 0.04, 0.26, CREAM); on(s, 0, 0); lid(s, box(-half - 0.4, REAR, half + 0.4, BEAM - 0.2), top, ZINC)
}
/** The pole of the flag over the middle. */
const POLE = { w: -4.2, head: 23.9 } as const
export const flying: Flag = (() => { const [x, z] = at(0.05, POLE.w), [px, pz] = at(1.05, POLE.w + 0.45); return { x, y: BASE + POLE.head - 0.2, z, way: [px - x, pz - z], long: 1.9 } })()

export function west(s: Shape) {
  foot(s); both((e) => wing(s, e)); loggia(s); on(s, 0, 0); s.lathe([[0.06, ATTIC.top - 0.1], [0.04, POLE.head], [0.09, POLE.head + 0.02], [0.1, POLE.head + 0.12], [0, POLE.head + 0.2]], small ? 5 : 8, IRON, 0, POLE.w)
}
