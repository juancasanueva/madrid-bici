/** Flags that hang from poles which lean out from a wall: red with white stars, that of the country, crimson, blue with a ring of stars. */
import { small } from '../../core/small'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { WHITE } from './plan'

export type Kind = 'red' | 'spain' | 'crimson' | 'europe'
const RED = paint([0.42, 0.01, 0.018], 'cloth', { rough: 0.85 }), GOLD = paint([0.78, 0.43, 0.02], 'cloth', { rough: 0.85 }), CRIMSON = paint([0.2, 0.008, 0.05], 'cloth', { rough: 0.85 }), STAR = paint([0.7, 0.7, 0.68], 'cloth', { rough: 0.85 }), BLUE = paint([0.008, 0.035, 0.24], 'cloth', { rough: 0.85 })

/** A pole from `foot` to `tip` and its cloth, which falls in folds, `high` from its upper edge; i: a number of its own. */
export function banner(s: Shape, foot: P3, tip: P3, kind: Kind, i: number, high = 2.35) {
  s.tube([foot, tip], 0.026, WHITE, 5)
  const cols = small ? 8 : 18, rows = small ? 4 : 8, at = (t: number, q: number): P3 => { const fold = Math.sin(t * 9.5 + i * 2 + q * 1.1) * 0.13 * (0.35 + q * 0.65), k = 1 - t * 0.62; return [foot[0] + (tip[0] - foot[0]) * k + fold, foot[1] + (tip[1] - foot[1]) * k - q * high * (1 - t * 0.12), foot[2] + (tip[2] - foot[2]) * k + Math.cos(t * 9.5 + i) * 0.05 * q] }
  const strip = (t0: number, t1: number, what: Paint) => { const n = Math.max(2, Math.round(cols * (t1 - t0))); s.sheet(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, c) => at(t0 + ((t1 - t0) * c) / n, 1 - j / rows))), what) }
  if (kind === 'spain') { strip(0, 0.25, RED); strip(0.25, 0.75, GOLD); strip(0.75, 1, RED); return }
  strip(0, 1, kind === 'red' ? RED : kind === 'europe' ? BLUE : CRIMSON); if (small) return
  // Seven stars, twelve in a ring, or the shield of the town.
  const starred = kind !== 'crimson', many = kind === 'red' ? 7 : kind === 'europe' ? 12 : 1
  for (let k = 0; k < many; k++) {
    const turn = (k / 12) * Math.PI * 2, [x, y, z] = kind === 'europe' ? at(0.5 + Math.sin(turn) * 0.2, 0.5 - Math.cos(turn) * 0.27) : at(0.3 + (k % 4) * 0.12 + (k > 3 ? 0.06 : 0), 0.42 + (k > 3 ? 0.16 : 0)), r = starred ? 0.075 : 0.2
    for (const e of [-1, 1]) s.flat(Array.from({ length: 10 }, (_, j): P3 => { const a = (j / 10) * Math.PI * 2, d = j % 2 && starred ? r * 0.42 : r; return [x + e * 0.03, y + Math.cos(a) * d, z + e * Math.sin(a) * d] }), kind === 'europe' ? GOLD : STAR)
  }
}
