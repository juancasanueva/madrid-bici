/** The Plaza de la Lealtad: the memorial of the second of May in its round garden, and the hotel with its terrace beside it. The same places as tools/city/lealtad.py. */
import { turned, type Spot } from '../thing'

/** The middle of the monument, which looks to the promenade: u runs along its front from north to south, w towards the forecourt. */
export const MONUMENT = { x: 816.05, z: 195.83, turn: Math.PI / 2 + 0.145 }
export const by = (u: number, w: number): Spot => turned(MONUMENT, u, w)

/** The beds of the garden with hedges round them, one half; the other lies opposite, over the axis. Outlines of the street map. */
const HALF: Spot[][] = [
  [[843.5, 198.3], [829.6, 196.4], [830, 192.5], [829.5, 191.7], [827.5, 189], [838.9, 180.2], [840.4, 182.6], [841.8, 185.7], [842.7, 188.4], [843.3, 191.6], [843.7, 194.9]],
  [[825.9, 186.9], [837.3, 178], [835.2, 175.8], [832.6, 173.5], [829.4, 171.5], [826.9, 170.3], [824.6, 169.3], [821.1, 168.5], [818.9, 182.9], [823.4, 183.6]],
  [[816.6, 182.6], [811.5, 181.9], [808.5, 183.8], [800.4, 173.1], [801.7, 172.2], [804.6, 170.8], [806.8, 169.8], [809.9, 168.8], [812.2, 168.3], [815.3, 168], [818.7, 168.1]],
]
const over = ([x, z]: Spot): Spot => { const c = Math.cos(MONUMENT.turn), s = Math.sin(MONUMENT.turn), dx = x - MONUMENT.x, dz = z - MONUMENT.z; return by(-(dx * c + dz * s), -dx * s + dz * c) }
export const BEDS: Spot[][] = [...HALF, ...HALF.map((bed) => bed.map(over))]
/** The round railing, and its gates: the places in it where a way goes through, and how wide. */
export const ROUND: Spot[] = [[785.4, 202.6], [784.5, 196.5], [784.8, 190.3], [786.3, 184.3], [789, 178.8], [792.6, 173.8], [797.2, 169.7], [802.5, 166.5], [808.3, 164.3], [814.4, 163.4], [820.6, 163.6], [826.7, 165.1], [832.4, 167.7], [837.4, 171.4], [841.6, 176], [844.9, 181.3], [847, 187.2], [848, 193.4], [847.6, 199.6], [846.1, 205.7], [843.4, 211.3], [839.7, 216.3], [835, 220.5], [829.6, 223.7], [823.7, 225.7], [817.5, 226.6], [811.2, 226.2], [805.3, 224.6], [799.7, 222], [794.8, 218.2], [790.6, 213.7], [787.5, 208.4]]
export const GATES: { at: Spot; wide: number }[] = [{ at: [820.4, 163.55], wide: 3.4 }, { at: [847.75, 197.6], wide: 4 }, { at: [811.3, 226.2], wide: 4 }, { at: [791.5, 175.3], wide: 3.6 }, { at: [786.8, 207], wide: 3.4 }]

/** The hotel on the southern side: its corners from the street map, the round towers left out; the middles of the towers. */
export const HOTEL = { west: [[820.9, 278], [822.3, 308.2]] as [Spot, Spot], south: [[828.1, 313.8], [876, 312.9]] as [Spot, Spot], north: [[852.5, 263.4], [846.5, 266.8], [840, 268.7], [835.8, 270.1], [830.4, 271.3], [826.3, 272]] as Spot[], towers: [[823.2, 274.9], [825, 311.5]] as [Spot, Spot] }
/** The terrace before it, with a railing on three sides. */
export const TERRACE: Spot[] = [[821.1, 272.9], [788.5, 273.5], [790.4, 314], [823.4, 313.7]]
