/** The railing round the Retiro, as far as it is seen from the Plaza de la Independencia: black bars with points on a low wall of brick and granite. */
import { small } from '../../../core/small'
import type { Shape } from '../../shape'
import { divided, fence, type Spot, type Thing } from '../../thing'
import { RAILING, walked } from '../places'
import { BRICK, GRANITE, IRON, ring, rod, SMOOTH, type Ground } from './plan'

const WALL = 0.5, COPING = 0.66, TOP = 2.55
export const STRETCH = 4.2
/** Farther from the square than this it is built of fewer pieces. */
const NEAR = 95
/** The two lines, each led on to the outer pier it ends at. */
export const LINES: Spot[][] = [[...RAILING[0], walked(0, 12.3)], [walked(0, -12.3), ...RAILING[1]]]
const MIDDLE = walked(0, 0)

/** From one place to the next, the ground rising by `lift`. gap: from bar to bar. */
export function stretch(s: Shape, a: Spot, b: Spot, ground: Ground, fine: boolean, gap = fine ? 0.125 : 0.25) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), y = ground(...a), lift = ground(...b) - y, on = (u: number) => (lift * u) / long
  s.stand(a[0], y, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]))
  // The wall: brick between blocks of granite, a slab over it.
  s.bar([0, WALL / 2 - 0.3, 0], [long, WALL / 2 - 0.3 + lift, 0], 0.34, WALL + 0.6, BRICK).bar([0, (WALL + COPING) / 2, 0], [long, (WALL + COPING) / 2 + lift, 0], 0.46, COPING - WALL, SMOOTH)
  s.box(-0.32, -0.6, -0.22, 0.32, WALL, 0.22, GRANITE, 'tb')
  for (const v of [COPING + 0.12, TOP - 0.34, TOP - 0.12, TOP]) s.bar([0, v, 0], [long, v + lift, 0], 0.036, 0.026, IRON)
  // A stouter upright with a stay behind it.
  s.box(-0.028, COPING, -0.028, 0.028, TOP + 0.2, 0.028, IRON, 'b').lathe([[0.02, TOP + 0.2], [0.05, TOP + 0.25], [0.035, TOP + 0.32], [0.001, TOP + 0.4]], 5, IRON)
  if (fine) s.tube([[0, COPING + 1.05, -0.02], [0, COPING + 0.7, -0.16], [0, COPING + 0.02, -0.21]], 0.014, IRON, 4)
  const n = Math.max(2, Math.round(long / gap))
  for (let i = 1; i < n; i++) {
    const u = (long * i) / n, v = on(u)
    rod(s, u, COPING + v, TOP + 0.07 + v, i % 2 ? 0.2 : 0.12, 0.0115, IRON, 2)
    if (fine && i < n - 1 && i % 2) ring(s, u + long / n, TOP - 0.23 + v, 0, 0.075, 0.016, IRON, 0.085, 8)
  }
}
const pieces = LINES.flatMap((line) => { const p = divided(line, STRETCH); return p.slice(1).map((b, i): [Spot, Spot] => [p[i], b]) })

export const railing: Thing = {
  name: 'railing of the Retiro', holes: [], lamps: [],
  posts: LINES.flatMap((line) => fence(line, 0.28)), room: LINES.flatMap((line) => fence(line, 0.7)),
  build(s, ground) { for (const [a, b] of pieces) stretch(s, a, b, ground, !small && Math.hypot(a[0] - MIDDLE[0], a[1] - MIDDLE[1]) < NEAR); s.stand(0, 0, 0) },
}
