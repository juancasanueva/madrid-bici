/** Small lights in the basin of the king, like stars in the water. */
import { dice } from '../../core/dice'
import { paint } from '../shape'
import type { Thing } from '../thing'
import { BASIN } from './places'

const LIGHT = paint([0.86, 0.94, 1], 'lamp', { glow: 16 })

export const stars: Thing = {
  name: 'stars', holes: [], posts: [], room: [],
  lamps: [0, 1, 2, 3].map((k) => ({ x: BASIN.x + Math.cos(k * 1.57 + 0.6) * 6.4, z: BASIN.z + Math.sin(k * 1.57 + 0.6) * 4.4, high: 0.5, power: 0.14, tone: [0.86, 0.93, 1], reach: 5 })),
  build(s, ground) {
    const rnd = dice(1759)
    s.stand(0, 0, 0)
    // Between the foot of the monument and the rim, thicker towards the rim; each floats where the water is.
    for (let i = 0; i < 150; i++) {
      const a = rnd.next() * Math.PI * 2, r = 0.5 + 0.43 * Math.sqrt(rnd.next()), x = BASIN.x + Math.cos(a) * 9.2 * r, z = BASIN.z + Math.sin(a) * 6.2 * r, k = rnd.range(0.022, 0.042), y = ground(x, z)
      s.lathe([[k, y + 0.002], [k * 0.7, y + 0.024], [0, y + 0.034]], 6, LIGHT, x, z)
    }
  },
}
