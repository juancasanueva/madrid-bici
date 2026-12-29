/** The door of the old Colegio Imperial beside San Isidro, carved about 1720 as Pedro de Ribera did: a frame that breaks at its corners, over it a window between pillars that swell and scrolls of fruit, a cornice that curls up at both ends. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { opened, railing } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import type { Shape } from '../shape'
import { turned, type Spot } from '../thing'
import { studded } from '../villa/brickwork'
import { carve, fine, GRANITE, OAK, SHADED, SMOOTH, WOOD } from './plan'
import { SCHOOL } from './places'

/** The pavement before it; half as wide as the door, how high it is; the window over it. */
export const STREET = 3.95, GATE = { half: 1.25, high: 4.1 }, OVER = [-0.72, 0.72, 5.5, 8.1], OUT = 0.5
/** A broken line about an opening, as the frames of that time go: in at its shoulders, out at its ears. */
const ears = (half: number, foot: number, top: number, by: number): Spot[] => [[-half, foot], [-half, top - 0.9], [-half - by, top - 0.9], [-half - by, top], [-half * 0.55, top], [-half * 0.55, top + by], [half * 0.55, top + by], [half * 0.55, top], [half + by, top], [half + by, top - 0.9], [half, top - 0.9], [half, foot]]

export function school(s: Shape) {
  const [x, z] = turned(SCHOOL, 0, 0); s.stand(x, STREET, z, SCHOOL.turn); const { half, high } = GATE, w = OUT
  // What it is all set on stands out from the plastered house: pillars, a beam between the two storeys, the wall about the window.
  for (const e of [-1, 1]) {
    s.box(e * 2.1 - 0.85, -0.4, 0, e * 2.1 + 0.85, high + 0.9, w - 0.16, GRANITE, 'kb'); s.box(e * 2.28 - 0.42, 0.0, 0, e * 2.28 + 0.42, 0.95, w + 0.14, SMOOTH, 'kb').box(e * 2.28 - 0.3, 0.95, 0, e * 2.28 + 0.3, high + 0.1, w + 0.02, GRANITE, 'kb').box(e * 2.28 - 0.42, high + 0.1, 0, e * 2.28 + 0.42, high + 0.9, w + 0.14, SMOOTH, 'k')
    carve(s, 'drop', e * 2.28, high - 0.2, w + 0.02, 0.62)
    // The pillars beside the window: narrow at the foot, wide at the breast.
    s.box(e * 1.5 - 0.78, 5.05, 0, e * 1.5 + 0.78, 8.7, w - 0.22, GRANITE, 'kb'); slab(s, [[e * 1.62 - 0.13, 5.4], [e * 1.62 + 0.13, 5.4], [e * 1.62 + 0.3, 7.1], [e * 1.62 + 0.2, 7.25], [e * 1.62 + 0.3, 7.5], [e * 1.62 + 0.3, 8.05], [e * 1.62 - 0.3, 8.05], [e * 1.62 - 0.3, 7.5], [e * 1.62 - 0.2, 7.25], [e * 1.62 - 0.3, 7.1]], 0, w + 0.08, SMOOTH, false, 'k'); s.box(e * 1.62 - 0.36, 8.05, 0, e * 1.62 + 0.36, 8.7, w + 0.16, SMOOTH, 'k')
    carve(s, 'bust', e * 1.62, 7.1, w + 0.12, 0.55)
    // Scrolls that carry it out to both sides.
    slab(s, [[e * 2.28, 5.1], [e * 3.05, 5.1], [e * 3.1, 5.45], [e * 2.86, 5.8], [e * 2.62, 6.3], [e * 2.62, 7], [e * 2.46, 7.4], [e * 2.28, 7.5]], 0, w - 0.1, SMOOTH, false, 'k'); carve(s, 'festoon', e * 2.6, 6.2, w - 0.08, 0.4)
  }
  s.box(-half, high, 0, half, high + 0.9, w - 0.16, GRANITE, 'k').box(-half, high - 0.02, -0.02, half, high, w - 0.16, SHADED, 'kt').box(-OVER[1], 5.05, 0, OVER[1], OVER[2], w - 0.22, GRANITE, 'k').box(OVER[0], OVER[3], 0, OVER[1], 8.7, w - 0.22, GRANITE, 'k')
  // The door of dark wood with a wicket, and a broken moulding all about it.
  studded(s, [-half, half, 0.12, high], 0.05, OAK); s.box(-half - 0.3, -0.3, 0, half + 0.3, 0.12, w + 0.3, SMOOTH, 'kb')
  for (const [g, out] of [[0.13, 0.2], [0.36, 0.06]]) { const line = ears(half + g, 0.12, high + g, 0.2); for (let i = 0; i + 1 < line.length; i++) s.bar([line[i][0], line[i][1], w - 0.16], [line[i + 1][0], line[i + 1][1], w - 0.16], 0.22, out * 2, SMOOTH, [0, 0, 1]) }
  carve(s, 'cartouche', 0, high + 0.05, w - 0.05, 0.8)
  run(s, [[-2.9, w - 0.16], [2.9, w - 0.16]], [[0, 4.9], [0.1, 4.94], [0.14, 5.08], [0.4, 5.18], [0.46, 5.32], [0.3, 5.42], [-0.3, 5.46]], SMOOTH, false); for (const e of [-1, 1]) s.box(e > 0 ? 2.88 : -3.2, 4.94, 0, e > 0 ? 3.2 : -2.88, 5.42, w + 0.2, SMOOTH, 'k')
  // The window, its balcony, the shell over it, the cornice that curls.
  quad(s, OVER[0], OVER[1], OVER[2], OVER[3], 0.02, SHADED); s.box(OVER[0], OVER[2], 0, OVER[0] + 0.02, OVER[3], w - 0.22, SHADED, 'kl').box(OVER[1] - 0.02, OVER[2], 0, OVER[1], OVER[3], w - 0.22, SHADED, 'kr')
  const [px, pz] = turned(SCHOOL, 0, 0.3); s.stand(px, STREET, pz, SCHOOL.turn); opened(s, OVER, 0.24, 0.37, SHADED, WOOD, 2, [0.35, 0.7]); s.stand(x, STREET, z, SCHOOL.turn)
  railing(s, [[-1.15, w], [-1.15, w + 0.42], [1.15, w + 0.42], [1.15, w]], 5.46, 0.95, 0.12); carve(s, 'shell', 0, OVER[3] - 0.05, w, 0.7)
  const n = fine(14), arch = (r: number): Spot[] => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 - 1, a = Math.abs(t); return [t * 2.05, r + (a < 0.55 ? Math.cos((a / 0.55) * 1.35) * 0.95 : a < 0.8 ? 0.2 : 0.2 + (a - 0.8) * 2.2)] })
  for (const [r, thick, out] of [[8.7, 0.2, 0.24], [8.9, 0.16, 0.5], [9.06, 0.1, 0.62]]) { const line = arch(r); for (let i = 0; i < n; i++) s.bar([line[i][0], line[i][1], (w + out) / 2], [line[i + 1][0], line[i + 1][1], (w + out) / 2], w + out, thick, SMOOTH) }
  const crown = arch(8.78); slab(s, [[-2.05, 8.6], [2.05, 8.6], ...[...crown].reverse()], 0, w - 0.1, GRANITE, false, 'k'); if (!small) for (const e of [-1, 1]) s.tube([[e * 2.08, 9.4, 0], [e * 2.08, 9.4, w + 0.5]], 0.2, SMOOTH, 10)
  carve(s, 'escut', 0, 8.95, w + 0.1, 0.34)
}
