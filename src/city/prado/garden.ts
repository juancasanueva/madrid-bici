/** The garden of the Prado Museum: yews clipped like eggs along its galleries, low iron round the lawns, lanterns on tall posts, and red hedges about Murillo. The outlines are those of the street map. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { clipped, hedge, leaf, YEW } from '../leafy'
import { HIGH, lantern, post } from '../oriente/lamps'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { NICHES } from './museum/gallery'
import { by, MUSEUM } from './places'

const IRON = paint([0.018, 0.02, 0.021], 'plain', { rough: 0.5, metal: 0.4 }), BLACK = paint([0.012, 0.013, 0.014], 'plain', { rough: 0.6, metal: 0.2 }), GLARE = paint([1, 0.9, 0.72], 'lamp', { glow: 1.6 })
const BERBERIS = leaf([0.115, 0.034, 0.03], 0.35)

/** The lawns with low iron round them: two along the galleries, two on both sides of the way to the portico. */
export const LAWNS: Spot[][] = [
  [[840.3, 476.5], [849.3, 474.9], [843.1, 434.9], [833.7, 436.3]], [[850.7, 541.2], [859.9, 539.7], [853.4, 500.2], [844.2, 501.6]],
  [[823.2, 523.9], [820.3, 507.1], [818.2, 507.5], [817.6, 503.9], [840.2, 499.8], [843.4, 520.8]], [[815.5, 478.8], [813.2, 479.1], [813.8, 482.7], [837, 479.6], [833.6, 458.4], [812.9, 461.6]],
]
/** One yew beside every niche, as long as the lawn is; how wide and high. */
export const YEWS: Spot[] = NICHES.map((u) => u + 1.33).filter((u) => Math.abs(u) > 14.4 && Math.abs(u) < 51.5).map((u) => by(u, -5)), EGG = { r: 0.82, high: 2.5 }
/** Lanterns between the lawns, about Murillo and beside Goya; the first four carry floodlights for the galleries. */
export const LANTERNS: Spot[] = [by(-15.2, 4), by(15.2, 4), by(-33.6, 4), by(33.6, 4), by(-54.6, 4), by(54.6, 4), by(114.5, -15.6), by(114.5, -26.4), by(142, -15.6), by(142, -26.4), by(-131, -17), by(-131, -26.6)]
/** Two low hedges, one inside the other, in each quarter of Murillo's lawn. */
export const HEDGES: Spot[][] = [
  [[905.4, 612.6], [894.1, 614.5], [894.9, 619.6], [889.7, 620.4], [890.2, 623.9], [895.8, 623], [898.2, 622.4], [900.4, 621.3], [902.2, 619.7], [903.8, 617.8], [904.8, 615.6], [905.4, 613.3]],
  [[906.9, 610.6], [892.1, 613], [892.9, 618.2], [887.4, 619], [888.4, 626], [896.2, 624.7], [898.8, 623.9], [901.3, 622.5], [903.4, 620.7], [905, 618.5], [906.2, 616], [906.9, 613.3]],
  [[876.9, 626.1], [874.5, 626.2], [872, 625.7], [869.8, 624.7], [867.8, 623.3], [866.1, 621.5], [864.9, 619.4], [877.5, 617.3], [878.2, 622.1], [883.4, 621.3], [883.9, 625]],
  [[884.8, 619.3], [885.8, 626.4], [877.1, 627.8], [874.4, 627.8], [871.7, 627.3], [869.2, 626.2], [867, 624.7], [865.2, 622.7], [863.8, 620.4], [862.9, 617.8], [879, 615.2], [879.7, 620.1]],
  [[862.4, 615.4], [878.6, 612.7], [877.8, 607.2], [882.8, 606.5], [881.8, 599.9], [870.6, 601.8], [868, 603.1], [865.8, 604.9], [864.1, 607.1], [862.9, 609.7], [862.3, 612.5]],
  [[871, 603.2], [868.8, 604.4], [866.8, 606.1], [865.3, 608.2], [864.3, 610.6], [863.9, 613.1], [876.6, 611], [875.8, 605.7], [880.7, 605], [880.1, 601.7]],
  [[904.5, 606.4], [893.2, 608.2], [892.5, 603.3], [887, 604.1], [886.5, 600.7], [894.5, 599.4], [897.1, 599.9], [899.3, 600.8], [901.3, 602.1], [903, 603.9], [904.4, 606.1]],
  [[906.7, 608], [891.7, 610.5], [891, 605.3], [885.5, 606.1], [884.5, 599.4], [894.1, 597.8], [897.3, 598.3], [900, 599.5], [902.2, 601], [904.2, 603], [905.7, 605.4]],
]
const TONE: [number, number, number] = [0.62, 0.42, 0.19], GAP = small ? 1.1 : 0.56

/** A short iron post whose head parts into two horns, one of a long row; a bar runs from each to the next. */
function horns(s: Shape, [x, z]: Spot, [a, b]: Spot, y: number, up: number) {
  const l = Math.hypot(a - x, b - z) || 1, dx = (a - x) / l, dz = (b - z) / l, at = (u: number, v: number): P3 => [x + dx * u, y + v, z + dz * u], side: P3 = [-dz, 0, dx]
  s.bar(at(0, -0.1), at(0, 0.27), 0.022, 0.022, IRON, side).bar(at(0, 0.13), [a, up + 0.13, b], 0.016, 0.016, IRON, side)
  for (const e of [-1, 1]) for (const [p, q] of small ? [[at(0, 0.24), at(e * 0.11, 0.33)]] : [[at(0, 0.23), at(e * 0.075, 0.33)], [at(e * 0.075, 0.33), at(e * 0.14, 0.275)]]) s.bar(p, q, 0.016, 0.016, IRON, side)
}

export const garden: Thing = {
  name: 'the garden of the Prado Museum', holes: [],
  posts: [...LANTERNS.map(([x, z]) => ({ x, z, r: 0.27 })), ...YEWS.map(([x, z]) => ({ x, z, r: EGG.r })), ...LAWNS.flatMap((line) => fence(line, 0.3, true)), ...HEDGES.flatMap((line) => fence(line, 0.35, true))],
  room: [...LANTERNS.map(([x, z]) => ({ x, z, r: 2 })), ...YEWS.map(([x, z]) => ({ x, z, r: 1.2 }))], shut: [...LAWNS, ...HEDGES],
  lamps: LANTERNS.map(([x, z], i): Lamp => ({ x, z, high: HIGH + 0.2, power: i < 4 ? 0.95 : 0.7, tone: [1, 0.78, 0.5], reach: i < 4 ? 24 : 20 })),
  build(s, ground) {
    LANTERNS.forEach(([x, z], i) => {
      s.stand(x, ground(x, z), z, MUSEUM.turn); post(s, HIGH, 1); lantern(s, 0, HIGH, 0); if (i > 3) return
      // Two floodlights on a bracket look at the wall.
      s.bar([-0.36, HIGH - 0.75, -0.06], [0.36, HIGH - 0.75, -0.06], 0.03, 0.03, IRON)
      for (const e of [-1, 1]) s.box(e * 0.36 - 0.17, HIGH - 0.72, -0.3, e * 0.36 + 0.17, HIGH - 0.46, 0.06, BLACK).flat([[e * 0.36 + 0.14, HIGH - 0.69, -0.304], [e * 0.36 - 0.14, HIGH - 0.69, -0.304], [e * 0.36 - 0.14, HIGH - 0.49, -0.304], [e * 0.36 + 0.14, HIGH - 0.49, -0.304]], GLARE)
    })
    s.stand(0, 0, 0)
    for (const lawn of LAWNS) { const line = divided([...lawn, lawn[0]], GAP); for (let i = 0; i + 1 < line.length; i++) horns(s, line[i], line[i + 1], ground(...line[i]), ground(...line[i + 1])) }
  },
  leafy(s, ground) {
    YEWS.forEach(([x, z], i) => { const h = EGG.high * (0.95 + 0.08 * Math.sin(i * 2.3)), n = small ? 7 : 12; clipped(s, x, z, ground(x, z), Array.from({ length: n }, (_, k): [number, number] => { const t = k / (n - 1); return [Math.max(EGG.r * Math.sin(Math.PI * (0.16 + 0.84 * t ** 1.05)) ** 0.8, 0.01), t * h] }), YEW, { n: small ? 14 : 26 }) })
    // They follow the ground side by side: each piece of the outline has its own height.
    for (const ring of HEDGES) { const line = [...ring, ring[0]]; for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]], parts = divided([p, q], 3); for (let k = 0; k + 1 < parts.length; k++) hedge(s, [parts[k], parts[k + 1]], Math.min(ground(...parts[k]), ground(...parts[k + 1])) - 0.02, 0.5, 0.42, BERBERIS, { step: small ? 1.5 : 0.75 }) } }
  },
  halos: [],
}
/** The glow about each lantern. */
export const glowing = (ground: (x: number, z: number) => number): Thing['halos'] => LANTERNS.map(([x, z]) => ({ x, y: ground(x, z) + HIGH + 0.26, z, r: 0.75, tone: TONE }))
