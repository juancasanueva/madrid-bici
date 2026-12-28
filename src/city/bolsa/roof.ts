/** The roofs of the Bolsa, seen from the air and over the street from far away: slopes of zinc over the front and both wings, the low roof of the hall, and over its middle a drum with a roof of glass, round at its end. */
import { small } from '../../core/small'
import { grown, lid, run } from '../espana/mould'
import { paint, type Shape } from '../shape'
import type { Spot } from '../thing'
import { BODY } from './places'
import { EAVES, HALL, on, PALE, SEAM, SHADED, ZINC } from './plan'

/** How far in the slopes reach, and up to where. */
const SLOPE = 2.6, RIDGE = 20.1, FOOT = EAVES[1] + 0.05
const GLASS = paint([0.17, 0.215, 0.235], 'plain', { rough: 0.18, metal: 0.15 })
/** The three long parts, each from its left front corner against the clock as the crow sees it. */
const PARTS: Spot[][] = [
  [[-32.5, 0.2], [-24.6, -2.3], [-24.6, -12], [-15.2, -35.9], [-15.3, -40.8], [-20.4, -40.7], [-45.2, -9.9]],
  [[24.6, -2.3], [32.5, 0.2], [47.6, -21.3], [24.1, -41], [14.9, -40.6], [15, -36.4], [24.6, -12]],
  [[-24.7, -3.6], [24.7, -3.6], [24.7, -12], [-24.7, -12]],
]
/** The drum over the hall. */
const N = small ? 6 : 12, DRUM: Spot[] = [[-9, -17], [9, -17], ...Array.from({ length: N + 1 }, (_, i): Spot => { const a = (Math.PI * i) / N; return [Math.cos(a) * 9, -42 - Math.sin(a) * 9] })]

export function roofs(s: Shape) {
  on(s, 0, 0)
  for (const ring of PARTS) { run(s, ring, [[-0.35, FOOT], [-SLOPE, RIDGE]], ZINC); lid(s, grown(ring, -SLOPE), RIDGE, ZINC); run(s, ring, [[-0.36, HALL.top - 0.4], [-0.36, FOOT + 0.02]], SHADED) }
  lid(s, [[-24.4, -11.8], [24.4, -11.8], [15, -36.4], ...BODY.slice(8, 18), [-15.2, -35.9]], HALL.top - 0.15, ZINC)
  // The drum: a wall with a band of panes, a ledge, the glass between ribs up to a ridge that is glazed as well.
  run(s, DRUM, [[0, HALL.top - 0.3], [0, 14.9]], PALE); run(s, DRUM, [[-0.08, 14.9], [-0.08, 16.4]], GLASS); run(s, DRUM, [[0, 16.4], [0, 16.7], [0.3, 16.8], [0.34, 17], [-0.1, 17.05]], PALE); run(s, DRUM, [[-0.1, 17.04], [-4.6, 18.9]], GLASS); lid(s, grown(DRUM, -4.6), 18.9, GLASS)
  if (small) return
  for (let w = -19; w > -42; w -= 2.3) for (const e of [-1, 1]) s.bar([e * 8.9, 17.1, w], [e * 4.4, 18.96, w], 0.1, 0.12, SEAM).box(e * 9 - 0.12, 14.9, w - 0.12, e * 9 + 0.12, 16.4, w + 0.12, PALE, 'tb')
}
