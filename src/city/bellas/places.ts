/** The Círculo de Bellas Artes on the corner of the Calle de Alcalá and the Calle del Marqués de Casa Riera: it fills its plot: the same places as tools/city/bellas.py, from the land register and photographs, in metres on the map. */
import { from } from '../laredo/places'
import type { Spot } from '../thing'

/** About how high the pavement before it lies over the sea of the map where it is lowest. All its other heights count from that sea. */
export const FOOT = 5.5
/** The front on the Calle de Alcalá, from the corner up the street; the one on the Calle del Marqués de Casa Riera, up to the same corner; what stands before that behind a notch, at its lower end. */
export const ALCALA = from([516, -38.64], [487.9, -30.84]), RIERA = from([527.26, 0.9], [516, -38.64]), REAR = from([533.43, 21.37], [528.46, 4.1])
/** What stands on its roofs, in the frame of the front on the Calle de Alcalá: from u to u, from w to w, how high its walls go. The tower; the floors drawn back behind the terrace; the hall in the south. */
export const TURRET = { u: [20.45, 27.95], w: [-11.25, -3.75], top: 65.5 } as const, STEP = { u: [6, 22.65], w: [-32, -3.3], top: 48.5 } as const, HALL = { u: [6.9, 19], w: [-58, -32], top: 41.5 } as const
/** The round wall on the side street that carries the terrace, in the frame of that front: its middle, how wide it is to a side. */
export const DRUM = { u: 17.4, w: -6, r: 6.4, top: 48.5 } as const
/** Its outline: the Calle del Marqués de Casa Riera, the Calle de Alcalá, then back along its neighbours. */
export const CUT: Spot[] = [[533.43, 21.37], [528.46, 4.1], [526.33, 2.86], [527.26, 0.9], [516, -38.64], [487.9, -30.84], [491.7, -19], [499.5, 4.6], [507.5, 28.5]]
/** Where the tables of its café stand in rows before the awning: places at the wall, and the way out from it. */
export const TABLES = [5.9, 11.5, 17, 22.5].map((u) => { const c = Math.cos(ALCALA.turn), n = Math.sin(ALCALA.turn); return { x: ALCALA.from[0] + c * u, z: ALCALA.from[1] + n * u, nx: -n, nz: c } })
