/** Where things are in the Real Jardín Botánico: u runs from the Paseo del Prado up to the pavilion, w to the south, metres. The same as in tools/city/botanico.py, which lays its ground and writes down its hedges, basins and beds. */
import { turned, type Spot } from '../thing'

export const ORIGIN = { x: 950, z: 787, turn: -0.15 }
/** The walks lean over so much on their way south. */
export const LEAN = 0.0115
export const at = (u: number, w: number): Spot => turned(ORIGIN, u, w)
/** A place on the map in the axes of the garden. */
export const axes = (x: number, z: number): Spot => { const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), a = x - ORIGIN.x, b = z - ORIGIN.z; return [a * c + b * s, b * c - a * s] }
/** On a walk or a wall that goes from north to south: so far along it. */
export const leaning = (v: number, w: number): Spot => at(v + LEAN * w, w)

/** The walls between the terraces, how much lower than the slope the ground lies before each, where that begins; how long the steps through them are. */
export const WALLS = [{ v: 8.6, deep: 0.62, from: -66, run: 2 }, { v: 45, deep: 0.5, from: 8.6, run: 1.6 }, { v: 88.4, deep: 0.95, from: 45, run: 2.8 }] as const
/** The walk from the royal gate to the pavilion, the others that lead through the walls, half their width. */
export const AXIS = { w: -0.6, half: 3.1 }, CROSSINGS = [-111.4, -74.9, -38.3, 36, 73.9, 111.6], MAIN = 1.8
/** All flights of steps. */
export const FLIGHTS = WALLS.flatMap(({ v, run }, k) => [AXIS, ...CROSSINGS.map((w) => ({ w, half: MAIN }))].filter(({ w }) => k < 2 || Math.abs(w) < 100).map(({ w, half }) => ({ wall: k, v, run, w, half })))
