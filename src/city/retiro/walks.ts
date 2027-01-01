/** What all the walks of the park have: lamps and benches, where they stand in the way and who sits there. */
import type { Lamp } from '../../light/lamps'
import type { Seat } from '../seats'
import { turned, type Halo, type Spot } from '../thing'

export interface Standing { x: number; z: number; turn: number }
/** How high the flame of a lamp is. */
export const FLAME = 3.32
const TONE: [number, number, number] = [0.62, 0.42, 0.19]

export const lighted = (places: Spot[]) => ({
  lamps: places.map(([x, z]): Lamp => ({ x, z, high: FLAME, power: 0.8, tone: [1, 0.76, 0.47], reach: 20 })),
  posts: places.map(([x, z]) => ({ x, z, r: 0.2 })), room: places.map(([x, z]) => ({ x, z, r: 0.7 })),
})
/** The glow about them; y: how high the ground lies. */
export const glowing = (places: Spot[], y: (x: number, z: number) => number): Halo[] => places.map(([x, z]) => ({ x, y: y(x, z) + FLAME, z, r: 0.6, tone: TONE }))
/** Benches without a back for three: who sits there looks to the front. */
export const seated = (benches: Standing[]) => ({
  posts: benches.flatMap((b) => [-0.6, 0, 0.6].map((d) => { const [x, z] = turned(b, d, 0); return { x, z, r: 0.3 } })), room: benches.map(({ x, z }) => ({ x, z, r: 1.3 })),
  seats: (ground: (x: number, z: number) => number) => benches.flatMap((b) => {
    const list: Seat[] = [], [fx, fz] = [-Math.sin(b.turn), Math.cos(b.turn)]
    for (const d of [-0.55, 0, 0.55]) { const [x, z] = turned(b, d, -0.02); list.push({ x, z, high: ground(b.x, b.z) + 0.45, look: Math.atan2(fx, -fz), of: 'bench', with: list, taken: null }) }
    return list
  }),
})
