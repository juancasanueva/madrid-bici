/** Where one can sit: the chairs round a table, benches, the rail in a bus shelter; and where one stays at a counter, on a stool or on one's feet. */
import type { Walker } from './crowd'

export interface Seat {
  /** Where the hips are, how high the seat lies, and the way one looks. */
  x: number; z: number; high: number; look: number
  of: 'table' | 'bench' | 'ledge' | 'shelter' | 'counter' | 'boat'
  /** A place to stand at: then it lies as high as the floor. */
  stands?: boolean
  /** Under the lamps of a hall. */
  lit?: boolean
  /** All seats of the same table or bench, this one too. */
  with: Seat[]
  taken: Walker | null
}
/** Middles of the seats as the models have them, metres to the right and to the front; hips rest a finger further back. */
const CHAIRS = [[-0.18, -0.59], [-0.585, 0.205], [0.22, 0.58], [0.595, -0.18]], BACK = 0.01
const ROWS = { bench: { at: [-0.6, 0, 0.6], z: -0.1, high: 0.45 }, shelter: { at: [-1.25, -0.6, 0.05], z: -0.4, high: 0.482 } }

/** The seats of a thing that stands at a place; turn as in the façades: x' = x cos - z sin. */
export function seatsOf(of: 'table' | 'bench' | 'shelter', x: number, y: number, z: number, turn: number): Seat[] {
  const c = Math.cos(turn), s = Math.sin(turn)
  const seat = (u: number, v: number, fu: number, fv: number, high: number): Seat => ({ x: x + u * c - v * s, z: z + u * s + v * c, high: y + high, look: Math.atan2(fu * c - fv * s, -(fu * s + fv * c)), of, with: [], taken: null })
  const list = of === 'table'
    ? CHAIRS.map(([u, v]) => { const l = Math.hypot(u, v); return seat(u * (1 + BACK / l), v * (1 + BACK / l), -u / l, -v / l, 0.46) })
    : ROWS[of].at.map((u) => seat(u, ROWS[of].z, 0, 1, ROWS[of].high))
  for (const o of list) o.with = list
  return list
}
/** How much of the seats is taken, where a street is as busy as that. */
export const filled = (of: Seat['of'], much: number) => (of === 'table' ? 0.32 + 0.4 * Math.min(much * 1.6, 1) : of === 'ledge' ? 0.2 + 0.5 * much : of === 'boat' ? 1 : of === 'counter' ? 0.25 + 0.5 * much : of === 'bench' ? 0.08 + 0.42 * much : 0.12 + 0.4 * much)
