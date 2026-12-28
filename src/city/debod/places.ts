/** The hill of the Templo de Debod, laid in the axes of the temple: the same places as tools/city/debod.py, those of the street map, in metres. */
import { turned, type Spot } from '../thing'

/** The door of the temple: u runs along its front to the north, w from the door through the gates to the east. */
export const ORIGIN = { x: -1280, z: -672.9, turn: -1.780939793703697 }
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** The axes of a place on the map. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), dx = x - ORIGIN.x, dz = z - ORIGIN.z; return [dx * c + dz * s, dz * c - dx * s] }

/** How high the pavement of the square lies; over it the water, the rims of the pools, the causeway to the temple and the terrace it stands on. */
export const LEVEL = 5.35
export const HIGH = { water: 0.25, rim: 0.5, causeway: 0.47, terrace: 1.07 }
/** The causeway with the two gates, and the terrace: one steps up to it before the door. */
export const CAUSEWAY: Spot[] = [[-6.46, 2.95], [-6.54, 9.3], [-7.85, 62.8], [8.3, 63.05], [6.87, 9.4], [6.78, 2.95]]
export const TERRACE: Spot[] = [[-16.02, 5.35], [-6.46, 5.35], [-6.46, 2.95], [6.78, 2.95], [6.78, 5.4], [16.83, 5.4], [14.57, -25.8], [-14.25, -25.8]]
/** The pool about the causeway: its rim from outside, and its water. */
export const POOL: { outer: Spot[]; water: Spot[] } = { outer: [[-16.38, 9.25], [-21.26, 78.7], [21.58, 78.6], [17.08, 9.25]], water: [[-15.54, 9.28], [-20.07, 77.55], [20.38, 77.5], [15.86, 9.26]] }
/** The basin behind the temple ends in half a round. */
const bow = (r: number): Spot[] => Array.from({ length: 21 }, (_, i): Spot => { const a = (i / 20) * Math.PI; return [0.22 + Math.cos(a) * r, -65.7 - Math.sin(a) * r] })
export const BASIN: { outer: Spot[]; water: Spot[]; spout: Spot } = { outer: [[-13.4, -35.8], [13.79, -35.8], ...bow(11.5)], water: [[-12.26, -36.9], [12.69, -36.9], ...bow(10.35)], spout: [0, -65.1] }
/** The gates: how far before the door. */
export const GATES = { inner: 29.6, outer: 49.9 }
/** The edge of the square, from the viewpoint in the west round by the north; the wood stands beyond. */
export const EDGE: Spot[] = [
  [19.7, -94.5], [18.7, -87], [17.8, -80.6], [20.8, -73.1], [21.5, -67], [23.4, -54.3], [26, -42.2], [24.9, -32.2], [25.2, -21.9], [26.8, -7.6], [29.9, 13.5], [34, 32.8], [35.3, 48.4], [38.1, 66.4], [41.2, 80.4], [45.2, 88.4], [43, 96.1], [37.2, 101.8],
  [-34, 101.1], [-37.4, 94.3], [-40.2, 83.5], [-40.8, 75.2], [-37.9, 58.4], [-34.7, 40.7], [-30.1, 24.3], [-27.4, -0.7], [-25.1, -25.8], [-22.4, -38.5], [-23.4, -53], [-21.6, -66], [-20, -75.8], [-19.8, -81.9], [-21.6, -90], [-17.9, -95.3], [-13.6, -94.2], [15, -93.9],
]
/** Steps: four from the causeway up to the terrace, from w to w, and four up to the causeway from both sides, from u out to u. */
export const RISE = { steps: 4, top: 2.95, foot: 4.35 }
export const SIDES: Spot[] = [[6.83, 8.39], [-6.46, -8.63]], SIDE: Spot = [5.4, 8.23]
/** The stairs from the street: along the outside of the wall under the lawn, down from arms of the square at both ends to a landing before the memorial, which stands in a recess, and nine steps more. */
export const STAIRS = { wall: 105.6, recess: [-4.35, 4.53] as Spot, front: 107.4, to: 112.9, half: 7.6, top: 30, end: 35, tread: 0.36, rise: 0.15, flight: 6, flights: 4, last: 9 }
/** How deep the landing lies under the square. */
export const LANDING = STAIRS.flight * STAIRS.flights * STAIRS.rise
/** Where the flights begin, metres in from their top, and how long the landings between them are. */
export const REST = (STAIRS.top - STAIRS.half - STAIRS.flights * STAIRS.flight * STAIRS.tread) / (STAIRS.flights - 1)
/** How deep one stands under the square on the stairs, on the treads as they are laid. */
export function descent(u: number) {
  const { top, tread, rise, flight, flights } = STAIRS, off = top - Math.abs(u); let deep = 0
  for (let k = 0; k < flights; k++) { const way = off - k * (flight * tread + REST); if (way > 0) deep = (k * flight + Math.min(Math.floor(way / tread + 1e-6) + 1, flight)) * rise }
  return deep
}
