/** Scrolled brackets of stone. */
import { small } from '../../core/small'
import { slab } from '../espana/mould'
import type { P3, Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { along, PALE } from './iron'

/** A bracket that hangs from v downwards against the wall at w, so high: a roll at its top, a smaller one at its foot. */
export function ancon(s: Shape, u: number, v: number, w: number, high: number, wide = 0.1, what: Paint = PALE) {
  const k = high, big: Spot[] = along(small ? 4 : 7, (t): Spot => { const a = Math.PI * (0.5 - t * 0.95); return [w + 0.2 * k + Math.cos(a) * 0.13 * k, v - 0.14 * k + Math.sin(a) * 0.13 * k] }), less: Spot[] = along(small ? 3 : 5, (t): Spot => { const a = Math.PI * (0.35 - t * 0.85); return [w + 0.07 * k + Math.cos(a) * 0.075 * k, v - 0.9 * k + Math.sin(a) * 0.075 * k] })
  slab(s, [[w, v], ...big, [w + 0.12 * k, v - 0.42 * k], [w + 0.06 * k, v - 0.7 * k], ...less, [w, v - k]], u - wide, u + wide, what, true, 'k')
  if (!small) for (const e of [-1, 1]) s.tube(along(8, (t): P3 => { const a = Math.PI * 0.5 - t * Math.PI * 2.6, r = 0.1 * k * (1 - t * 0.75); return [u + e * wide, v - 0.14 * k + Math.sin(a) * r, w + 0.2 * k + Math.cos(a) * r] }), 0.016 * k, what, 4)
}
