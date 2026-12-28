/** What the square before the cathedral is furnished with. */
import { small } from '../../core/small'
import { fence, type Thing } from '../thing'
import { GRANITE, here, IRON, PALE, point } from './iron'
import { at, SQUARE } from './places'

/** The parapet over the park: where it runs, from where to where, and from pillar to pillar. */
export const PARAPET = { u: SQUARE.west - 0.2, from: 1.2, to: 50.6, step: 6.175 }
const HIGH = 1.16

export const parapet: Thing = {
  name: 'parapet over the park', holes: [], room: [], lamps: [],
  posts: fence([at(PARAPET.u, PARAPET.from), at(PARAPET.u, PARAPET.to)], 0.3),
  build(s, ground) {
    const { u, from, to, step } = PARAPET, long = to - from, n = Math.round(long / step)
    // Seen from the square: its left end lies in the south.
    here(s, u, to, ground(...at(u, (from + to) / 2)), -Math.PI / 2)
    s.box(0, -0.6, -0.2, long, 0.42, 0.2, GRANITE, 'b').box(0, 0.42, -0.24, long, 0.5, 0.24, PALE, '')
    for (let i = 0; i <= n; i++) {
      const c = (i / n) * long
      s.box(c - 0.3, -0.6, -0.3, c + 0.3, 1.22, 0.3, GRANITE, 'b').box(c - 0.36, 1.22, -0.36, c + 0.36, 1.34, 0.36, PALE).lathe([[0.12, 1.34], [0.14, 1.4], [0.24, 1.5], [0.27, 1.63], [0.22, 1.78], [0.1, 1.87], [0, 1.89]], small ? 7 : 12, PALE, c, 0)
      if (i === n) continue
      const a = c + 0.3, b = c + long / n - 0.3, many = Math.round((b - a) / (small ? 0.3 : 0.15))
      s.box(a, HIGH - 0.04, -0.03, b, HIGH, 0.03, IRON, 'lr').box(a, 0.6, -0.018, b, 0.63, 0.018, IRON, 'lr')
      for (let k = 1; k < many; k++) { const x = a + ((b - a) * k) / many; s.box(x - 0.01, 0.5, -0.01, x + 0.01, HIGH, 0.01, IRON, 'tb'); if (!small && k % 2) point(s, x, HIGH, 0, 0.12, IRON) }
    }
    s.stand(0, 0, 0)
  },
}
