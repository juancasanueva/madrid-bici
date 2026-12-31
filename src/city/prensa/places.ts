/** The Palacio de la Prensa on the Plaza del Callao: a tower of brick over a wing along the Gran Vía, behind both the hall of the cinema, low and with a round end: the same places as tools/city/prensa.py, from the land register, the picture from the air and photographs, in metres on the map. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'
import type { Round } from '../wound'

/** Its places are those of the map. */
export const PRENSA: Axes = { x: 0, z: 0, turn: 0 }
/** How high the pavement before the tower lies over the sea of the map. */
export const FOOT = 17.2

/** Corners of its walls, as if they were sharp: where the Calle de Tudescos ends the wing, the western end of the wing on the Gran Vía, where that meets the tower, the corner of the tower on the Calle de Miguel Moya, the end of the tower there; the far end of the cinema on both streets. */
export const NORTH: Spot = [-296.9, -299.1], WEST: Spot = [-312.13, -287.17], ELBOW: Spot = [-288.55, -267.03], EAST: Spot = [-269.88, -265.52], BACK: Spot = [-268.7, -279.1], HALL: Spot[] = [[-268.3, -283.8], [-265.9, -317], [-270.8, -319.4]]

export interface Bend { round: Round; from: Spot; to: Spot; long: number }
/** The corner q between the walls from p and to o, made round: its axis, where the walls end that lead to it, how long it is. */
export function bend(p: Spot, q: Spot, o: Spot, r: number): Bend {
  const way = (a: Spot, b: Spot): Spot => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, a = way(p, q), b = way(q, o), t0 = Math.atan2(a[1], a[0]); let t1 = Math.atan2(b[1], b[0])
  while (t1 > t0) t1 -= Math.PI * 2; while (t1 <= t0 - Math.PI * 2) t1 += Math.PI * 2
  const half = (t0 - t1) / 2, l = r * Math.tan(half), from: Spot = [q[0] - a[0] * l, q[1] - a[1] * l], to: Spot = [q[0] + b[0] * l, q[1] + b[1] * l]
  return { round: { x: from[0] + Math.sin(t0) * r, z: from[1] - Math.cos(t0) * r, r, turn: (t0 + t1) / 2 }, from, to, long: 2 * half * r }
}
/** The round corners: of the wing in the west, where wing and tower meet, of the tower in the east; of the tower high over the wing. */
export const LEFT = bend(NORTH, WEST, ELBOW, 1.3), SOFT = bend(WEST, ELBOW, EAST, 4), PROW = bend(ELBOW, EAST, BACK, 2.21)
/** The tower over the wing: its western side stands on the roof of that. */
export const HIGH: Spot[] = [[-288.62, -278.2], [-289.62, -267.12]], PEAK = bend(HIGH[0], HIGH[1], EAST, 2.21), REAR: Spot[] = [[-268.55, -284.7], [-276.5, -284.4], [-277, -279.6]]
/** The storeys over the wing, drawn back behind its parapet. */
export const STEP: Spot[] = [[-300, -291.9], [-305.3, -287], [-289.1, -273.2]]
/** The middle of a wall from p to q, half as long as it is, how it is turned. */
export const laid = (p: Spot, q: Spot) => ({ x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, half: Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, turn: Math.atan2(q[1] - p[1], q[0] - p[0]) })
/** The three walls on the streets: the wing on the Gran Vía, the front of the tower, its side on the Calle de Miguel Moya; the end of the wing. */
export const WING = laid(LEFT.to, SOFT.from), FRONT = laid(SOFT.to, PROW.from), SIDE = laid(PROW.to, BACK), END = laid(NORTH, LEFT.from)
export const place = (wall: { x: number; z: number; turn: number }, u: number, w: number): Spot => turned(wall, u, w)
/** All of it on the ground. */
export const OUTLINE: Spot[] = [NORTH, LEFT.from, LEFT.to, SOFT.from, SOFT.to, PROW.from, PROW.to, BACK, ...HALL]
/** How high its parts go over that pavement. */
export const HEIGHTS = { hall: 16.4, wing: 35.6, step: 41.6, core: 50.4, tower: 57.4 } as const
