/** Three houses side by side on the north side of the Calle de Alcalá: the old customs house, now the Ministry of Finance, the Real Academia de Bellas Artes de San Fernando and the Casino de Madrid. Only their fronts are built by hand, as deep as the first rooms; behind them the houses stay as the land register has them: the same places as tools/city/row.py, from the land register, the picture from the air and photographs, in metres. */
import { turned, type Spot } from '../thing'
import type { Axes } from '../villa/places'

export type Part = { eaves: number; ring: Spot[] }
/** foot: how high the pavement before it lies over the sea of the map, before the customs house at its upper end. u runs along the front to the right as one looks at it from the street, w out to it. */
export interface House { axes: Axes; foot: number; cut: Spot[]; parts: Part[] }
/** A place in the axes of one of them. */
export const spot = ({ axes }: House, u: number, w: number): Spot => turned(axes, u, w)

const A: Spot[] = [[-37.69, 0], [37.69, 0], [38.11, -8.84], [-36.88, -9.02]], F: Spot[] = [[-17.58, 0], [17.58, 0], [18.17, -14], [-16.6, -14]], C: Spot[] = [[-15, 0], [15, 0], [15.04, -10.81], [-14.5, -10.84]]
/** What is cut out of each plot; the parts: how high their walls go over that pavement, their outline. */
export const ADUANA: House = { axes: { x: 109.65, z: 70.6, turn: -0.3692 }, foot: 14.43, cut: A, parts: [{ eaves: 21.4, ring: A }] }
export const FERNANDO: House = { axes: { x: 161.05, z: 50.3, turn: -0.3911 }, foot: 14.87, cut: F, parts: [{ eaves: 18.2, ring: F }, { eaves: 24, ring: [[-17.4, -0.6], [-6.65, -0.6], [-6.3, -14], [-16.6, -14]] }, { eaves: 24, ring: [[8.2, -0.6], [17.4, -0.6], [18, -14], [8.7, -14]] }, { eaves: 25.6, ring: [[-6.3, -7.9], [8.5, -7.9], [8.7, -14], [-6.3, -14]] }] }
export const CASINO: House = { axes: { x: 191.15, z: 37.85, turn: -0.3935 }, foot: 14.9, cut: C, parts: [{ eaves: 21.9, ring: C }, { eaves: 28.2, ring: [[-14.4, -0.4], [-6.8, -0.4], [-6.6, -10.8], [-14.4, -10.8]] }] }
