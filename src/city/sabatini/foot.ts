/** The two lowest storeys of the Royal Palace on its north side, where the hill falls away under it: the city data know nothing of their windows. */
import { small } from '../../core/small'
import { framed, glazed, moulding } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { FLOOR } from '../oriente/palace'
import { TERRACE } from './places'
import { BLOCKS, GRANITE, here, IRON, PALE } from './stone'

/** Its corners, seen from the gardens from the left, which is the east, to the right; and the bays between two of them: up to where, and how many. */
export const LINE: Spot[] = [[63.76, 100.92], [40.18, 101.02], [40.2, 106.25], [15.47, 106.46], [15.44, 101.39], [-17.51, 101.54], [-17.49, 106.82], [-42.27, 107.1], [-42.31, 101.75], [-65.79, 101.92]]
export const BAYS: Record<number, [number, number][]> = { 0: [[40.18, 4]], 2: [[29.88, 2], [19.75, 2], [15.47, 1]], 4: [[6.17, 2], [-8.58, 3], [-17.51, 2]], 6: [[-21.79, 1], [-32.19, 2], [-42.27, 2]], 8: [[-65.79, 4]] }
/** Up to the storeys that the palace shows on all its sides. */
export const HIGH = FLOOR - TERRACE
/** Before the wall of the city data. */
const OUT = 0.34

function window_(s: Shape, [a, b, c, d]: number[], own: number, bars: boolean) {
  glazed(s, [a, b, c, d], OUT + 0.01, own, 2, bars ? [0.36, 0.7] : [0.5], 0.05); framed(s, [a, b, c, d], OUT, 0.24, 0.16, PALE, 0.2)
  if (!bars) return
  const n = small ? 5 : 8; for (let i = 1; i < n; i++) { const u = a + ((b - a) * i) / n; s.box(u - 0.013, c, OUT + 0.11, u + 0.013, d, OUT + 0.136, IRON, 'tbk') }
  for (const t of [0.2, 0.5, 0.8]) s.box(a, c + (d - c) * t - 0.016, OUT + 0.1, b, c + (d - c) * t + 0.016, OUT + 0.142, IRON, 'lrk')
}

export const foot: Thing = {
  name: 'foot of the palace', holes: [], room: [], posts: [], lamps: [],
  build(s) {
    let own = 0.17
    for (let i = 0; i + 1 < LINE.length; i++) {
      const [a, b] = [LINE[i], LINE[i + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), turn = Math.atan2(b[1] - a[1], b[0] - a[0])
      // Corners that stand out are cut the one way, those that lie in the other.
      const bend = (k: number) => { const [p, q, r] = [LINE[k - 1], LINE[k], LINE[k + 1]]; return p && r ? Math.sign((q[1] - p[1]) * (r[0] - q[0]) - (q[0] - p[0]) * (r[1] - q[1])) : 0 }, l = bend(i), r = bend(i + 1)
      here(s, a[0], a[1], TERRACE, turn)
      s.flat([[-OUT * l, -0.3, OUT], [long + OUT * r, -0.3, OUT], [long + OUT * r, HIGH, OUT], [-OUT * l, HIGH, OUT]], BLOCKS)
      moulding(s, 0, long, [[OUT + 0.14, -0.3], [OUT + 0.14, 0.55], [OUT + 0.08, 0.66], [OUT, 0.68]], GRANITE, l, r, l ? '' : 'l')
      moulding(s, 0, long, [[OUT, 4.5], [OUT + 0.09, 4.55], [OUT + 0.09, 4.82], [OUT + 0.18, 4.9], [OUT + 0.18, 4.98], [OUT, 5.04]], PALE, l, r, '')
      moulding(s, 0, long, [[OUT, HIGH - 0.4], [OUT + 0.08, HIGH - 0.36], [OUT + 0.08, HIGH - 0.12], [OUT + 0.24, HIGH - 0.04], [OUT + 0.24, HIGH + 0.05], [0, HIGH + 0.12]], PALE, l, r, '')
      let from = a[0]
      for (const [to, n] of BAYS[i] ?? []) {
        for (let k = 0; k < n; k++) {
          const c = Math.abs(from + ((to - from) * (k + 0.5)) / n - a[0]), door = i === 4 && n === 3 && k === 1; own = (own * 7.31 + 0.23) % 1
          window_(s, door ? [c - 0.95, c + 0.95, 0.05, 3.5] : [c - 0.72, c + 0.72, 1.2, 3.7], own, !door); window_(s, [c - 0.62, c + 0.62, 5.7, 7.2], (own * 3.7) % 1, false)
        }
        from = to
      }
    }
    s.stand(0, 0, 0)
  },
}
