/** The porch of the Academia towards the Prado: nine steps, four Doric columns, a beam with its name, a gable with a crucible on its top and a sphinx on either side; behind the columns a wall of white stone with three tall openings behind bronze. */
import { small } from '../../core/small'
import { dragged } from '../cibeles/masonry'
import { quad, teeth } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import type { Flag } from '../flag'
import { moulding, reveal } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { run } from '../espana/mould'
import { at } from './places'
import { BASE, block, both, BRONZE, carve, flutes, GLAZE, GRANITE, INK, IRON, on, SHADED, SLAB, SMOOTH, STONE, ZINC } from './plan'

/** Where its middle stands on the wall towards the Prado; its axes: U to the right as one looks at it from the garden, W out to the garden. */
export const MID = { u: 22.65, w: -14.15 } as const
/** From below: the place before the steps, the floor, the foot of the fluting, the beam, the frieze, the cornice, the gable. */
export const PORCH = { yard: -1.85, floor: -0.2, smooth: 2.15, beam: 7.3, frieze: 8.3, cornice: 9.3, eaves: 9.95, apex: 11.75 } as const
/** Its columns: along the front, how far out, how thick; half of the beam, how far it stands out, half of the cornice. */
export const COLUMNS = { u: [-4.75, -1.6, 1.6, 4.75], w: 2.35, r: 0.5 } as const, HALF = 5.25, OUT = 2.82, WIDE = 5.95
/** The steps: how many, how deep each, where the topmost ends. */
export const STEPS = { many: 9, deep: 0.36, from: 3.15 } as const
export const from = (u: number, w: number): Spot => [MID.u + w, MID.w - u]

/** One column without a base: smooth as high as a man reaches, fluted above. */
function pillar(s: Shape, u: number) {
  const { w, r } = COLUMNS, { floor, smooth, beam } = PORCH, n = fine(18), neck = beam - 0.62; s.lathe([[r, floor], [r, smooth], [r - 0.02, smooth + 0.03]], n, STONE, u, w); flutes(s, u, w, smooth, neck, r - 0.02, r * 0.84, 20, STONE)
  s.lathe([[r * 0.84, neck], [r * 0.87, neck + 0.03], [r * 0.87, neck + 0.07], [r * 0.9, neck + 0.1], [r * 1.02, neck + 0.18], [r * 1.18, neck + 0.27], [r * 1.25, neck + 0.33], [r * 1.2, neck + 0.37]], n, STONE, u, w); s.box(u - r * 1.28, neck + 0.36, w - r * 1.28, u + r * 1.28, beam, w + r * 1.28, STONE)
}
/** The wall behind them: three openings between flat pillars, a beam, a long field with branches of laurel. */
function inner(s: Shape) {
  const { floor, beam } = PORCH, foot = 1.35, head = 4.55, w = 0.56, OPEN = [[-3, 0.68, foot], [0, 0.95, floor], [3, 0.68, foot]] as const
  let u = -HALF + 0.55; for (const [c, half, low] of OPEN) { block(s, u, c - half, floor, head, w); u = c + half; if (low > floor) { block(s, c - half, c + half, floor, low, w + 0.02, SLAB); block(s, c - half - 0.1, c + half + 0.1, low - 0.12, low, w + 0.12) } }
  block(s, u, HALF - 0.55, floor, head, w); block(s, -HALF + 0.55, HALF - 0.55, head, beam, w)
  for (const [c, half, low] of OPEN) {
    reveal(s, [c - half, c + half, low, head], w, 0.36, SHADED); quad(s, c - half, c + half, low, head, w - 0.36, GLAZE); const t = w - 0.24, step = small ? 0.34 : 0.17
    // Bronze: crossed bars in a frame; in the middle two leaves of them.
    for (const [a, b] of c ? [[c - half, c + half]] : [[-half, 0], [0, half]]) { for (const e of [a, b - 0.09]) s.box(e, low, t - 0.05, e + 0.09, head, t + 0.05, BRONZE, 'ktb'); for (const v of [low, low + (head - low) * 0.32, head - 0.12]) s.box(a, v, t - 0.05, b, v + 0.12, t + 0.05, BRONZE, 'klr'); for (let q = a + 0.09 + step / 2; q < b - 0.09; q += step) s.box(q - 0.013, low, t - 0.02, q + 0.013, head, t + 0.02, BRONZE, 'ktb'); for (let v = low + 0.12 + step / 2; v < head - 0.12; v += step) s.box(a, v - 0.013, t - 0.02, b, v + 0.013, t + 0.02, BRONZE, 'klr') }
  }
  // Pairs of flat pillars between the openings, one at each end.
  for (const [c, half] of [[-1.67, 0.21], [-2.06, 0.13], [1.67, 0.21], [2.06, 0.13], [-1.27, 0.13], [1.27, 0.13], [-4.12, 0.2], [4.12, 0.2]]) { block(s, c - half, c + half, 1.35, 4.3, w + 0.1); block(s, c - half - 0.03, c + half + 0.03, 4.3, 4.42, w + 0.14); block(s, c - half - 0.02, c + half + 0.02, floor, 1.35, w + 0.12, SLAB) }
  const a = HALF - 0.55; moulding(s, -a, a, [[w, 4.42], [w + 0.12, 4.44], [w + 0.12, 4.62], [w + 0.17, 4.64], [w + 0.17, 4.82], [w + 0.26, 4.9], [w + 0.32, 5.04], [w + 0.05, 5.1]], STONE, 0, 0, '')
  moulding(s, -a, a, [[w, 6.15], [w + 0.06, 6.16], [w + 0.08, 6.26], [w + 0.24, 6.38], [w + 0.28, 6.5], [w, 6.56]], STONE, 0, 0, ''); if (!small) for (let i = -4; i <= 4; i++) { const c = i * 1.02, v = 5.62; carve(s, 'rosette', c, v, w + 0.005, 0.66); s.tube([[c - 0.5, v + 0.3, w + 0.04], [c - 0.36, v - 0.05, w + 0.08], [c, v - 0.32, w + 0.1], [c + 0.36, v - 0.05, w + 0.08], [c + 0.5, v + 0.3, w + 0.04]], 0.045, STONE, 5) }
  // The short walls that come forward at both ends, their edges flat pillars.
  both((e) => { block(s, e * (HALF - 0.55), e * (HALF + 0.05), -3, floor + 1.55, 1.25, SLAB); block(s, e * (HALF - 0.52), e * (HALF + 0.02), floor + 1.55, beam, 1.2); block(s, e * (HALF - 0.58), e * (HALF + 0.08), beam - 0.32, beam - 0.12, 1.28); block(s, e * (HALF - 0.56), e * (HALF + 0.06), beam - 0.12, beam, 1.32) })
}
/** The beam, the frieze with the name between grooved blocks, the cornice, the gable. */
function gable(s: Shape) {
  const { beam, frieze, cornice, eaves, apex } = PORCH, round: Spot[] = [[-HALF, 0], [-HALF, OUT], [HALF, OUT], [HALF, 0]]
  run(s, round, [[0, beam], [0, beam + 0.42], [0.04, beam + 0.44], [0.04, frieze - 0.14], [0.11, frieze - 0.12], [0.11, frieze], [0, frieze + 0.01], [0, cornice], [0.06, cornice + 0.02], [0.1, cornice + 0.14], [0.52, cornice + 0.16], [0.52, cornice + 0.38], [0.6, cornice + 0.42], [0.7, eaves - 0.06], [0.7, eaves], [0, eaves + 0.05]], STONE, false)
  // From below: the inner faces of the beams, the ceiling between them.
  const inn = HALF - 0.95, deep = OUT - 0.95; for (const [a, b, c, d] of [[-HALF, deep, HALF, OUT], [-HALF, 0, -inn, deep], [inn, 0, HALF, deep]]) s.flat([[a, beam, b], [c, beam, b], [c, beam, d], [a, beam, d]], STONE)
  s.flat([[inn, beam, deep], [-inn, beam, deep], [-inn, frieze - 0.15, deep], [inn, frieze - 0.15, deep]], SHADED); both((e) => s.flat(e < 0 ? [[-inn, beam, deep], [-inn, beam, 0], [-inn, frieze - 0.15, 0], [-inn, frieze - 0.15, deep]] : [[inn, beam, 0], [inn, beam, deep], [inn, frieze - 0.15, deep], [inn, frieze - 0.15, 0]], SHADED)); s.flat([[-inn, frieze - 0.15, 0], [inn, frieze - 0.15, 0], [inn, frieze - 0.15, deep], [-inn, frieze - 0.15, deep]], SHADED)
  if (!small) for (const u of [-3.1, -1.05, 1.05, 3.1]) s.box(u - 0.14, frieze - 0.34, 0, u + 0.14, frieze - 0.14, deep, STONE, 'fkt')
  // The board with the name in a frame, three grooved blocks beside it, the pegs below them.
  const b = 2.95, y = [frieze + 0.13, cornice - 0.1]; for (const [u0, u1, v0, v1] of [[-b, b, y[0], y[0] + 0.05], [-b, b, y[1] - 0.05, y[1]], [-b, -b + 0.05, y[0], y[1]], [b - 0.05, b, y[0], y[1]]]) s.box(u0, v0, OUT, u1, v1, OUT + 0.035, STONE, 'k'); write(s, 'REAL ACADEMIA ESPAÑOLA', 0, frieze + 0.33, OUT + 0.004, 0.33, 0.052, INK, 0.014)
  both((e) => { for (const c of [3.45, 4.9]) for (let i = -1; i <= 1; i++) s.box(e * c + i * 0.2 - 0.07, frieze + 0.02, OUT, e * c + i * 0.2 + 0.07, cornice - 0.03, OUT + 0.05, STONE, 'kb') }); teeth(s, -HALF, HALF, cornice + 0.02, cornice + 0.16, OUT, OUT + 0.44, 0.78, STONE)
  // The gable: its field, the slopes of the cornice, the roof behind them.
  s.flat([[-HALF, eaves, OUT - 0.05], [HALF, eaves, OUT - 0.05], [HALF, eaves + 0.2, OUT - 0.05], [0, apex - 0.06, OUT - 0.05], [-HALF, eaves + 0.2, OUT - 0.05]], SMOOTH)
  const line: Spot[] = [[-WIDE, eaves], [0, apex - 0.05], [WIDE, eaves]]; dragged(s, line, ([[-0.1, 0], [-0.1, 0.12], [0, 0.16], [0, 0.5], [0.1, 0.56], [0.13, 0.66], [0.26, 0.7], [0.28, 0.6], [0.28, 0]] as const).map(([a, o]) => [a, OUT + o] as const), STONE)
  both((e) => s.flat(e < 0 ? [[-WIDE, eaves + 0.24, 0], [-WIDE, eaves + 0.24, OUT + 0.1], [0, apex + 0.19, OUT + 0.1], [0, apex + 0.19, 0]] : [[0, apex + 0.19, 0], [0, apex + 0.19, OUT + 0.1], [WIDE, eaves + 0.24, OUT + 0.1], [WIDE, eaves + 0.24, 0]], ZINC))
  if (!small) for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26; both((e) => { const u = e * WIDE * (1 - k), v = eaves + (apex - 0.05 - eaves) * k; s.box(u - 0.05, v - 0.02, OUT + 0.1, u + 0.05, v + 0.08, OUT + 0.44, STONE, 'k') }) }
  // What stands on it: a block at each end with a sphinx, one on the top with the crucible, all looking out over the garden.
  both((e) => { block(s, e * 4.65, e * 5.85, eaves, eaves + 0.62, OUT + 0.45, STONE, 'k', OUT - 0.75); block(s, e * 4.58, e * 5.92, eaves + 0.62, eaves + 0.74, OUT + 0.52, STONE, '', OUT - 0.82); carve(s, 'sphinx', e * 5.25, eaves + 0.74, OUT - 0.18, 0.92) })
  block(s, -0.5, 0.5, apex - 0.1, apex + 0.42, OUT + 0.35, STONE, 'k', OUT - 0.65); block(s, -0.56, 0.56, apex + 0.42, apex + 0.52, OUT + 0.41, STONE, '', OUT - 0.71); carve(s, 'crucible', 0, apex + 0.52, OUT - 0.15, 0.95)
}
/** The floor, the steps down to the garden, blocks that step down at both ends, two rails of iron. */
function stairs(s: Shape) {
  const { yard, floor } = PORCH, { many, deep, from: w0 } = STEPS, rise = (floor - yard) / many, side = HALF + 0.6, foot = yard - 1.2; block(s, -side, side, foot, floor, w0, SLAB, 'k')
  for (let i = 1; i < many; i++) block(s, -side, side, foot, floor - i * rise, w0 + i * deep, SLAB, 'kb', w0 + (i - 1) * deep)
  both((e) => { for (let i = 0; i < 3; i++) block(s, e * side, e * (side + 0.75), foot, floor + 0.25 - i * 0.55, w0 + 0.25 + i * 1.05, GRANITE, 'kb', i ? w0 + 0.25 + (i - 1) * 1.05 : 0) })
  for (const u of [-1.75, 1.75]) { const p = (k: number, h: number): [number, number, number] => [u, floor - k * rise + h, w0 + k * deep]; s.bar(p(0, 0.92), p(many - 1, 0.92), 0.05, 0.05, IRON); for (const k of [0, 4, many - 1]) s.box(u - 0.04, floor - k * rise - 0.1, w0 + k * deep - 0.05, u + 0.04, floor - k * rise + 0.95, w0 + k * deep + 0.05, IRON, 'b') }
}
/** The pole of the flag behind the top of the gable. */
const POLE = { w: 1.45, foot: 11.6, head: 18.9 } as const
export const flying: Flag = (() => { const [x, z] = at(...from(0.1, POLE.w)), [px, pz] = at(...from(1.1, POLE.w + 0.5)); return { x, y: BASE + POLE.head - 0.25, z, way: [px - x, pz - z], long: 2.4 } })()

export function porch(s: Shape) {
  on(s, MID.u, MID.w, Math.PI / 2); stairs(s); inner(s); for (const u of COLUMNS.u) pillar(s, u); gable(s)
  s.lathe([[0.07, POLE.foot], [0.045, POLE.head], [0.1, POLE.head + 0.02], [0.12, POLE.head + 0.12], [0, POLE.head + 0.22]], small ? 5 : 8, IRON, 0, POLE.w)
}
