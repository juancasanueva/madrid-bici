/** The soft light on the houses round the square, from lamps nobody looks for. */
import type { Thing } from '../thing'
import { fronts } from '../walls'
import { inSquare } from './places'

const STEP = 7.5, BEFORE = 3.4

export function lights(walls: Float32Array): Thing {
  const lamps: Thing['lamps'] = []
  for (const { x0, z0, x1, z1 } of fronts(walls)) {
    const long = Math.hypot(x1 - x0, z1 - z0), ax = (x1 - x0) / long, az = (z1 - z0) / long, n = Math.round(long / STEP)
    // The street lies to the left of the way round a house.
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * long, x = x0 + ax * t + az * BEFORE, z = z0 + az * t - ax * BEFORE; if (inSquare(x, z)) lamps.push({ x, z, high: 8.5, power: 0.24, tone: [1, 0.8, 0.55], reach: 13 }) }
  }
  return { name: 'lights', holes: [], posts: [], room: [], lamps, build: () => {} }
}
