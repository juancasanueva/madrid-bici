/** Where things stand in the Plaza Mayor, metres on the map: read from the cadastre and OpenStreetMap, heights from photographs. The same numbers as tools/city/mayor.py. */
import { KERB } from '../map'
import type { Spot } from '../thing'

/** The fronts, from corner to corner: north-west, north-east, south-east, south-west. */
export const CORNERS: Spot[] = [[-477.1, 256.5], [-356.4, 250.2], [-351.3, 334.2], [-471.9, 340.8]]
/** How high the pavement lies, over the sea of the map. */
export const FLOOR = 11.85 + KERB
/** Over the pavement: the first floor and the cornice; the ridge over the cornice. */
export const LOW = 6.3, HIGH = 19.6, RIDGE = 4
/** How high a floor is. */
export const UP = (HIGH - LOW) / 3
/** How deep the house in front is, and how much of that is open below. */
export const DEEP = 5.5, OPEN = 4.9
/** Half as wide as a way in under a great arch. */
export const HALF = 2.5
/** Half of what a great arch takes from the front, two windows. */
const ARCH = 3.3
/** The bakers' and the butchers' house, metres along their side: a tower at each end, nine windows between them. */
const HOUSES = [{ name: 'panaderia', side: 0, from: 39.6 }, { name: 'carniceria', side: 2, from: 43.97 }] as const
/** How wide one is, and a bay under its towers. */
const LONG = 41.2, TOWER = 5
/** An ordinary bay. */
const WIDE = 3.4

export interface Side { name: string; x: number; z: number; turn: number; long: number; /** A place u to the right along the front and w before it. */ at(u: number, w: number): Spot }
/** The four fronts, each from its left end as seen from the square. */
export const SIDES: Side[] = CORNERS.map(([x, z], k) => {
  const [bx, bz] = CORNERS[(k + 1) % 4], turn = Math.atan2(bz - z, bx - x), c = Math.cos(turn), s = Math.sin(turn)
  return { name: ['north', 'east', 'south', 'west'][k], x, z, turn, long: Math.hypot(bx - x, bz - z), at: (u, w) => [x + u * c - w * s, z + u * s + w * c] }
})
/** The corner before side k, w before (or, less than nothing, behind) both its fronts. */
export function corner(k: number, w: number): Spot {
  const a = SIDES[(k + 3) % 4], b = SIDES[k], bend = (b.turn - a.turn) / 2, [x, z] = b.at(Math.tan(Math.atan2(Math.sin(bend), Math.cos(bend))) * w, w)
  return [x, z]
}
/** A place on the map as seen from a side: metres along it, and before its front. */
export function on(side: number, x: number, z: number): Spot { const s = SIDES[side], dx = x - s.x, dz = z - s.z, c = Math.cos(s.turn), k = Math.sin(s.turn); return [dx * c + dz * k, dz * c - dx * k] }
/** Where a line w before a front begins and ends at the corners, metres along the side. */
export const reach = (side: number, w: number): [number, number] => [on(side, ...corner(side, w))[0], on(side, ...corner((side + 1) % 4, w))[0]]

/** A way in: which side, metres along it, how wide. */
export type Way = [side: number, u: number, wide: number]
/** Where a way opens in the back wall of the arcade, half as wide. */
export const half = (wide: number) => (wide > 4 ? HALF : wide / 2)

/** One bay of a front: pillars with a lintel, a round arch, or one of the great arches over the ways in. */
export interface Bay { u0: number; u1: number; make: 'lintel' | 'round' | 'great'; house?: 'panaderia' | 'carniceria'; tower?: boolean; middle?: boolean }

/** All bays of a side from left to right. */
export function bays(side: number, ways: Way[]): Bay[] {
  const { long } = SIDES[side], fixed: Bay[] = []
  for (const h of HOUSES) if (h.side === side) {
    const wide = (LONG - 2 * TOWER) / 9
    for (let i = 0, u = h.from; i < 11; i++) { const w = i % 10 ? wide : TOWER; fixed.push({ u0: u, u1: u + w, make: 'round', house: h.name, ...(i % 10 ? {} : { tower: true }), ...(i === 5 ? { middle: true } : {}) }); u += w }
  }
  // At the corners one goes through the arcade, and under the Panadería through one of its arches.
  for (const [k, u, wide] of ways) if (k === side && wide > 4 && u > 6 && u < long - 6) fixed.push({ u0: u - ARCH, u1: u + ARCH, make: 'great' })
  fixed.sort((a, b) => a.u0 - b.u0)
  const out: Bay[] = []
  let from = 0
  for (const b of [...fixed, { u0: long, u1: long, make: 'lintel' } as Bay]) {
    const room = b.u0 - from, n = Math.round(room / WIDE)
    for (let i = 0; i < n; i++) out.push({ u0: from + (room * i) / n, u1: from + (room * (i + 1)) / n, make: 'lintel' })
    if (b.u1 > b.u0) out.push(b)
    from = b.u1
  }
  return out
}

/** The four great lamps with their round benches, from the picture from the air. */
export const LAMPS = [{ x: -440.9, z: 279.1 }, { x: -390.3, z: 276.4 }, { x: -388.2, z: 310.8 }, { x: -439.1, z: 314.1 }]

/** Whether a place lies in the square or under the houses round it, or right behind them. */
export const inMayor = (x: number, z: number) => SIDES.every((_, k) => on(k, x, z)[1] > -DEEP - 1.3)
