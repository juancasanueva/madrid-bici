/** The front of the church, laid out by Fray Alberto de la Madre de Dios: a tall plain gable of pale granite on three arches, the Annunciation in its niche between two windows, the arms of the queen on both sides of a third one, a round window in the gable, balls and a cross on top; behind the arches the porch with its doors. And the narrow brick houses that tie it to the wings. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { dragged, pediment } from '../cibeles/masonry'
import { quad } from '../cortes/plan'
import { eye, opened, own } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { lantern } from '../mayor/arcades'
import { framed, plain, reveal } from '../oriente/opera/plan'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { studded, tiled } from '../villa/brickwork'
import { crowned, WOOD } from '../villa/plan'
import { BAND, barred, BEAM, bow, carve, CHALK, CORNICE, CROSS, DARK, DOOR, fine, GABLE, GOLD, GRANITE, IRON, LINKED, NEW, on, orb, rimmed, screen, SHADED, SMOOTH, WHITE, brim } from './plan'
import { LEVEL } from './places'

/** Half as wide as the front; its wall lies so far behind the pillars at its ends, which begin so far from the middle. */
export const HALF = 5.75, BACK = -0.1, PILLAR = 4.41
/** The three arches: their middle, half as wide, where they spring. How deep the porch goes, where the lantern hangs in it. */
export const ARCHES = [[-3.06, 0.78, 5.22], [0, 1.33, 5.2], [3.06, 0.78, 5.22]] as const, PORCH = -3.5, FLAME = { v: 4.35, w: -1.75 }
const PIER = -0.85, SPLIT = 1.8, CEILING = 6.85

function arches(s: Shape) {
  on(s, 0, 0, 0)
  for (const [i, [c, r, spring]] of ARCHES.entries()) {
    const [a, b] = i === 1 ? [-SPLIT, SPLIT] : i ? [SPLIT, PILLAR] : [-PILLAR, -SPLIT]; cell(s, a, b, LEVEL - 0.4, BAND[0], BACK, arched(c, r, LEVEL - 0.4, spring), BACK - PIER, GRANITE, SMOOTH, fine(20))
    hoop(s, c, spring, r, BACK, 0.05, 0.02, SMOOTH, false, fine(28))
  }
  // Ledges where the arches spring, a step at the foot of the piers.
  for (const e of [-1, 1]) for (const [p, q] of [[1.33, 2.28], [3.84, PILLAR]]) { const [a, b] = [e * p, e * q].sort((x, y) => x - y), o = q === PILLAR ? 0 : 0.05, [l, r] = e > 0 ? [a - 0.05, b + o] : [a - o, b + 0.05]; s.box(l, 5.03, PIER - 0.04, r, 5.2, BACK + 0.06, SMOOTH, '').box(l, LEVEL - 0.3, PIER - 0.04, r, LEVEL + 0.24, BACK + 0.05, SMOOTH, 'b') }
}
function porch(s: Shape) {
  on(s, 0, 0); const side = 4.4, w = PORCH, doors = [[-3.65, -2.45, LEVEL, 3.95], [-1.05, 1.05, LEVEL, 4.75], [2.45, 3.65, LEVEL, 3.95]]
  plain(s, -side, side, LEVEL - 0.2, CEILING, doors, CHALK, w)
  for (const e of [-1, 1]) { s.flat(e < 0 ? [[-side, LEVEL - 0.2, PIER], [-side, LEVEL - 0.2, w], [-side, CEILING, w], [-side, CEILING, PIER]] : [[side, LEVEL - 0.2, w], [side, LEVEL - 0.2, PIER], [side, CEILING, PIER], [side, CEILING, w]], CHALK) }
  s.flat([[-side, CEILING, w], [side, CEILING, w], [side, CEILING, PIER], [-side, CEILING, PIER]], CHALK)
  for (const [i, h] of doors.entries()) {
    reveal(s, h, w, 0.35, SHADED); studded(s, h, w - 0.35, DOOR); framed(s, h, w, 0.22, 0.06, SMOOTH); if (i !== 1) continue
    // A field in a frame of plaster over the middle door, as wide as the arch before it.
    s.box(-1.4, h[3] + 0.22, w, 1.4, h[3] + 0.4, w + 0.14, SMOOTH, 'k'); s.tube(bow(0, 5.35, 1.2, fine(16), w + 0.02), 0.06, SMOOTH, 5)
    s.box(0.32, 2.5, w - 0.3, 0.84, 3.2, w - 0.24, WHITE, 'k')
  }
  s.bar([0, CEILING, FLAME.w], [0, FLAME.v + 0.5, FLAME.w], 0.025, 0.025, IRON); lantern(s, 0, FLAME.v + 0.5, FLAME.w, 0.1, 1.1)
}

/** A window of the front: laths before its lower part, bars all over it. */
function window(s: Shape, hole: number[], seed: number) { opened(s, hole, 0.42, seed, SMOOTH, WOOD, 2, [0.72]); screen(s, hole, -0.2, 0.62); barred(s, hole, -0.07, 0.16) }
function storeys(s: Shape) {
  on(s, 0, BACK); const low = [-3.14, 3.14].map((c) => [c - 0.86, c + 0.86, 7.71, 10.7]), high = [-0.92, 0.92, 12.23, 15.42], niche = [-0.95, 0.95, 7.62, 10.74]
  plain(s, -PILLAR, PILLAR, BAND[0], BEAM + 0.1, [...low, high, niche], GRANITE); for (const [i, h] of [...low, high].entries()) window(s, h, own(311, i))
  // The Annunciation: a frame about the niche, scrolls beside its foot, a round pediment.
  cell(s, niche[0], niche[1], niche[2], niche[3], 0, arched(0, 0.68, 7.77, 9.87), 0.3, SMOOTH, SHADED, fine(18)); quad(s, -0.7, 0.7, 7.7, 10.6, -0.3, SHADED); carve(s, 'annuncia', 0, 7.77, -0.27)
  framed(s, niche, 0, 0.28, 0.12, SMOOTH); hoop(s, 0, 9.87, 0.68, 0, 0.1, 0.05, SMOOTH, false, fine(26)); s.box(-1.75, BAND[1] - 0.02, 0, 1.75, niche[2], 0.16, SMOOTH, 'kb')
  for (const e of [-1, 1]) { const line: Spot[] = [[1.2, 7.6], [1.72, 7.6], [1.76, 7.8], [1.62, 7.98], [1.48, 8.1], [1.38, 8.45], [1.32, 8.95], [1.3, 9.3], [1.2, 9.3]]; slab(s, line.map(([u, v]): Spot => [e * u, v]), 0, 0.08, SMOOTH, false, 'k') }
  pediment(s, 0, 11.02, 1.66, 0.96, 0.46, SMOOTH, true); s.box(-1.3, 10.98, 0, 1.3, 11.06, 0.16, SMOOTH, 'k')
  // The arms of Margaret of Austria on both sides, white under a crown with a golden ball.
  for (const e of [-1, 1]) { const c = e * 3.12, size = 1.28; s.box(c - 0.82, 11.95, 0, c + 0.82, 14.72, 0.035, WHITE, 'k'); carve(s, 'escut', c, 13.02, 0.03, size); crowned(s, c, 13.02, 0.03, size, WHITE, GOLD); if (!small) s.tube([[c - 0.62, 13.6, 0.08], [c - 0.74, 13, 0.1], [c - 0.5, 12.3, 0.1], [c, 12.02, 0.12], [c + 0.5, 12.3, 0.1], [c + 0.74, 13, 0.1], [c + 0.62, 13.6, 0.08]], 0.045, WHITE, 5) }
  // Two small blocks under the band.
  for (const e of [-1, 1]) s.box(e * 1.65 - 0.1, BAND[0] - 0.3, 0, e * 1.65 + 0.1, BAND[0], 0.16, SMOOTH, 'kt')
}
/** From one side of the front round to the other. */
const ROUND: Spot[] = [[-HALF, -1.05], [-HALF, 0.03], [HALF, 0.03], [HALF, -1.05]]
function top(s: Shape) {
  on(s, 0, 0)
  for (const e of [-1, 1]) {
    const [a, b] = [e * PILLAR, e * HALF].sort((x, y) => x - y); s.box(a, LEVEL - 0.4, -1.05, b, BEAM + 0.1, 0.03, GRANITE, 'bt').box(a - 0.04, LEVEL - 0.4, -0.2, b + 0.04, LEVEL + 0.32, 0.08, SMOOTH, 'kb').box(a - 0.05, BEAM - 0.3, -1.05, b + 0.05, BEAM - 0.12, 0.09, SMOOTH, '')
  }
  run(s, ROUND, [[-0.14, BAND[0]], [0.05, BAND[0] + 0.02], [0.07, BAND[0] + 0.2], [0.13, BAND[0] + 0.27], [0.13, BAND[1]], [-0.14, BAND[1] + 0.02]], SMOOTH, false)
  run(s, ROUND, [[-0.14, BEAM], [0.05, BEAM], [0.05, BEAM + 0.28], [0.12, BEAM + 0.32], [0.12, BEAM + 0.38], [0.02, BEAM + 0.4], [0.02, BEAM + 1.1], [0.1, BEAM + 1.14], [0.14, BEAM + 1.22], [0.42, BEAM + 1.28], [0.45, BEAM + 1.4], [0.49, CORNICE], [-0.4, CORNICE + 0.04]], SMOOTH, false)
  // The gable: a field with a round window, a cornice that climbs over it.
  const rise = (GABLE - 0.4 - CORNICE) / (HALF + 0.49), v = 18.26
  s.flat([[-HALF, CORNICE, -0.02], [HALF, CORNICE, -0.02], [0, CORNICE + HALF * rise, -0.02]], GRANITE).flat([[HALF, CORNICE, -1], [-HALF, CORNICE, -1], [0, CORNICE + HALF * rise, -1]], NEW)
  dragged(s, [[-HALF - 0.49, CORNICE], [0, GABLE - 0.4], [HALF + 0.49, CORNICE]], [[0, -1.05], [0, 0.1], [0.08, 0.14], [0.12, 0.4], [0.24, 0.45], [0.32, 0.5], [0.35, 0.5], [0.36, -1.05]], SMOOTH)
  eye(s, 0, v, -0.02, 0.75, 0.22, 0.1, SMOOTH, DARK)
  for (let i = 0, n = small ? 4 : 8; i < n; i++) { const a = (i / n) * Math.PI, p = (k: number): P3 => [Math.cos(a) * 0.75 * k, v + Math.sin(a) * 0.75 * k, 0.02]; s.bar(p(-1), p(1), 0.025, 0.025, IRON, [0, 0, 1]) } if (!small) s.tube(Array.from({ length: 17 }, (_, i): P3 => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * 0.4, v + Math.sin(a) * 0.4, 0.02] }), 0.016, IRON, 4)
  for (const e of [-1, 1]) { const u = e * 5.07; s.box(u - 0.4, CORNICE + 0.3, -0.5, u + 0.4, 18.3, 0.3, SMOOTH, 'b').box(u - 0.3, 18.3, -0.4, u + 0.3, 18.78, 0.2, SMOOTH, 'b'); orb(s, u, 18.78, -0.1, 0.36) }
  // The cross on its small block.
  const p = GABLE + 0.62, c = -0.3, m = p + (CROSS - p) * 0.66; s.box(-0.5, GABLE - 0.5, c - 0.42, 0.5, GABLE + 0.2, c + 0.42, SMOOTH, 'b').box(-0.34, GABLE + 0.2, c - 0.3, 0.34, p - 0.1, c + 0.3, SMOOTH, 'b').box(-0.42, p - 0.1, c - 0.36, 0.42, p, c + 0.36, SMOOTH)
  s.box(-0.1, p, c - 0.09, 0.1, CROSS - 0.12, c + 0.09, SMOOTH, 'b').box(-0.56, m - 0.1, c - 0.09, 0.56, m + 0.1, c + 0.09, SMOOTH)
  s.box(-0.17, CROSS - 0.14, c - 0.13, 0.17, CROSS, c + 0.13, SMOOTH).box(-0.16, p, c - 0.13, 0.16, p + 0.14, c + 0.13, SMOOTH, 'b'); for (const e of [-1, 1]) s.box(e * 0.62 - 0.08, m - 0.17, c - 0.13, e * 0.62 + 0.08, m + 0.17, c + 0.13, SMOOTH)
}

/** The house between the front and a wing: on the left with a door to the forecourt, on the right with a barred window. */
function link(s: Shape, e: 1 | -1) {
  const back = -0.25; on(s, 0, back); const [a, b] = e < 0 ? [-8.4, -HALF] : [HALF, 7.45], c = e < 0 ? -7.02 : 6.6, high = e < 0 ? [c - 0.64, c + 0.64, 6.6, 9] : [c - 0.54, c + 0.54, 6.6, 9], low = e < 0 ? [c - 0.62, c + 0.62, LEVEL, 4.8] : [c - 0.52, c + 0.52, 3.2, 4.85]
  plain(s, a, b, LEVEL - 0.3, LINKED, [high, low], NEW); opened(s, high, 0.35, own(317, e), SMOOTH, WOOD, 2, [0.5]); screen(s, high, -0.15, 0.55); barred(s, high, -0.05); rimmed(s, high)
  if (e < 0) { reveal(s, low, 0, 0.3, SMOOTH); quad(s, low[0], low[1], low[2], low[3], -0.3, DOOR); if (!small) for (const u of [low[0] + 0.03, c + 0.02]) for (let v = low[2] + 0.1; v < low[3] - 0.15; v += 0.12) s.box(u + 0.04, v, -0.3, u + 0.53, v + 0.07, -0.26, DOOR, 'klr'); rimmed(s, low, 0.16, 0.05, 0) }
  else { opened(s, low, 0.35, own(319, 1), SMOOTH, WOOD, 2, [0.5]); barred(s, low, -0.05); rimmed(s, low) }
  s.box(a, LEVEL - 0.2, 0, e < 0 ? low[0] - 0.16 : b, LEVEL + 0.5, 0.05, SMOOTH, 'kblr'); brim(s, [[a, 0], [b, 0]], LINKED, false, NEW)
  // Its roof leans back to the wall of the church.
  tiled(s, [a - 0.6, LINKED + 0.02, 0.5], [b + (e > 0 ? 0.6 : 0), LINKED + 0.02, 0.5], [b + (e > 0 ? 0.6 : 0), LINKED + 2.3, -6], [a - 0.6, LINKED + 2.3, -6])
}
export function front(s: Shape) { arches(s); porch(s); storeys(s); top(s); for (const e of [-1, 1] as const) link(s, e) }
