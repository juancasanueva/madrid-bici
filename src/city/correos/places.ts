/** The Casa de Correos, the house with the clock on the Puerta del Sol: it stands free between four streets and fills its plot: the same places as tools/city/correos.py, from the land register and photographs, in metres on the map. */
import { from } from '../laredo/places'
import type { Spot } from '../thing'
import type { Round } from '../wound'

/** About how high the pavement before it lies over the sea of the map where it is lowest. All its other heights count from that sea. */
export const FOOT = 7.7
/** Its fronts from their left corner to their right one, as one sees them from the street: on the square, on the Calle del Correo, behind and on the Calle de Carretas. */
export const SOL = from([-76.43, 164.9], [-143.29, 172.59]), CORREO = from([-144.35, 173.99], [-138.92, 221.36]), BACK = from([-137.52, 222.41], [-70.73, 214.88]), CARRETAS = from([-69.67, 213.5], [-75.07, 166.02])
/** The round corners between them, which stand back a little: u runs to both sides from the middle of each; how far, in degrees. */
const bend = (x: number, z: number, r: number, left: number, right: number) => ({ at: { x, z, r, turn: ((left + right) * Math.PI) / 360 } as Round, half: ((left - right) / 2) * (Math.PI / 180) * r })
export const BENDS = [bend(-143.248, 173.757, 0.874, 178.6, 77.2), bend(-137.817, 221.31, 0.852, 88, -15.5), bend(-70.901, 213.617, 1.023, -7.4, -94.3), bend(-76.184, 166.042, 0.845, 269.9, 165.9)]
/** On the square: how wide the pieces at its corners are, where the middle begins and ends, and how far the walls between stand back. */
export const WING = 7.14, MIDDLE = [27.13, 40.18] as const, BACKWARD = 0.27, AXIS = 33.65
/** The clock tower, seen from the square: the wide foot behind the gable, the square shaft, the middle of the cage for the bells. From u to u, from w to w, how high over the sea. */
export const BASE = { u: [27.15, 40.15], w: [-8.4, -0.4], top: 31 } as const, SHAFT = { u: [31.05, 36.15], w: [-5.45, -0.4], top: 38.2 } as const, CAGE = { u: 33.6, w: -2.92, r: 1.75, floor: 38.4, top: 45.3 } as const
/** The court, which a roof of glass covers; it runs round the same way as the outline. */
export const COURT: Spot[] = [[-126.3, 206.8], [-85.5, 202.2], [-87.9, 180.65], [-128.7, 185.2]]
/** Its outline. */
export const CUT: Spot[] = [[-76.43, 164.9], [-76.39, 165.22], [-75.96, 165.23], [-75.58, 165.45], [-75.37, 165.82], [-75.34, 166.04], [-75.07, 166.02], [-69.67, 213.5], [-69.88, 213.54], [-69.94, 213.97], [-70.18, 214.34], [-70.55, 214.58], [-70.77, 214.63], [-70.73, 214.88], [-137.52, 222.41], [-137.59, 222.13], [-138.02, 222.14], [-138.4, 221.93], [-138.63, 221.56], [-138.67, 221.34], [-138.92, 221.36], [-144.35, 173.99], [-144.1, 173.95], [-144.09, 173.52], [-143.87, 173.14], [-143.49, 172.92], [-143.27, 172.88], [-143.29, 172.59]]
