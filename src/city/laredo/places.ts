/** Gran Vía 1, the house with the round tower behind the Edificio Metrópolis, between the Gran Vía and the Calle del Caballero de Gracia: it fills its plot: the same places as tools/city/laredo.py, from the land register and photographs, in metres on the map. */
import type { Spot } from '../thing'
import type { Round, Straight } from '../wound'

/** About how high the pavement before it lies over the sea of the map where it is lowest. All its other heights count from that sea. */
export const FOOT = 9.9
/** A straight wall from its left corner to its right one, as one sees it from the street, and how long it is. */
export const from = (a: Spot, b: Spot): Straight & { long: number } => ({ from: a, turn: Math.atan2(b[1] - a[1], b[0] - a[0]), long: Math.hypot(b[0] - a[0], b[1] - a[1]) })
/** The front on the Gran Vía, from the tower up the street; the two on the Calle del Caballero de Gracia, down to the tower. */
export const VIA = from([402.44, -106.92], [354.12, -125.73]), GRACIA = from([362.15, -99.17], [399.9, -96.35]), UPPER = from([346.87, -103.17], [362.15, -99.17])
/** The round tower: u runs to the right from the pair of columns in its middle. Where it ends at either side, in degrees from there; the two bits of wall on which the long fronts turn back to it. */
export const TOWER: Round = { x: 403.49, z: -101.14, r: 4.5, turn: -1.41372 }, ENDS = [-113.8, 107.4] as const
export const BACK = [from([399.9, -96.35], [401.05, -97.36]), from([402.83, -105.59], [402.44, -106.92])] as const
/** Its outline: along the Calle del Caballero de Gracia, round the tower, up the Gran Vía. */
export const CUT: Spot[] = [[346.87, -103.17], [362.15, -99.17], [399.9, -96.35], [401.05, -97.36], [402.64, -96.72], [404.35, -96.72], [405.94, -97.36], [407.17, -98.56], [407.87, -100.12], [407.93, -101.84], [407.33, -103.45], [406.17, -104.74], [404.61, -105.5], [402.83, -105.59], [402.44, -106.92], [354.12, -125.73], [348.56, -108.42]]
