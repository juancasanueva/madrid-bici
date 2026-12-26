/** The tables of the bars: a row along the front, and on the squares two or three, one behind the other. */
import { dice } from '../core/dice'

/** The middle of a front on the ground, and the way out of it. */
export interface Front { x: number; z: number; nx: number; nz: number }
export interface Table extends Front {
  turn: number
  /** Which of the bar's colours, and the size of its parasol, 0 without one. */
  colour: number; shade: number
}
export interface Room { wall(x: number, z: number): number; road(x: number, z: number): number; firm(x: number, z: number): boolean }

/** From the houses to the first row, so that people pass between; from the arcades of a square a step more. Then from table to table. */
const FIRST = 4.3, ARCADE = 5.6, NEXT = 2.75
/** The best places first: rows from the houses and places along them. */
const PLACES = [[0, 0], [0, 1], [1, 0], [0, -1], [1, 1], [1, -1], [2, 0], [2, 1], [2, -1]]
/** So many bays of an arcade are one bar, and then so many are left free. */
const BAR = 6, FREE = 2
const COLOURS = 8
/** Round a square with arcades all have the same cloth, cream. */
const CREAM = 7

export function terraces(bars: Front[], arcades: Front[], room: Room): Table[] {
  const out: Table[] = []
  const table = (f: Front, first: number, d: number, u: number, colour: number, shade: number, turn: number) => {
    const far = first + d * NEXT, at = (by: number): [number, number] => [f.x + f.nx * by + f.nz * u * NEXT, f.z + f.nz * by - f.nx * u * NEXT], [x, z] = at(far)
    // Away from every house, not only from this one, and from the kerb; further rows only where the square goes on behind them.
    if (room.wall(x, z) < first - 0.4 + d * (NEXT - 0.35) || room.road(x, z) > -1.7 - d * 0.6 || !room.firm(x, z)) return
    if (d && room.wall(...at(far + 4)) < 6) return
    out.push({ x, z, nx: f.nx, nz: f.nz, turn, colour, shade })
  }
  bars.forEach((f, i) => {
    const r = dice(i + 77)
    if (!r.chance(0.66)) return
    const shades = r.chance(0.72), colour = Math.floor(Math.abs(Math.sin(Math.round(f.x / 7) * 3.1 + Math.round(f.z / 7) * 7.7)) * 7.99) % COLOURS, many = 1 + Math.floor(r.next() ** 1.4 * 8), turn = Math.atan2(-f.nx, f.nz)
    for (const [d, u] of PLACES.slice(0, many)) table(f, FIRST, d, u, colour, shades ? r.range(0.92, 1) : 0, turn + r.range(-0.4, 0.4))
  })
  // Bay by bay along the arcades, as long as they stand in one row.
  let bar = 0, bay = 0
  arcades.forEach((f, i) => {
    const last = arcades[i - 1]
    if (!last || Math.hypot(last.x - f.x, last.z - f.z) > 6 || last.nx * f.nx + last.nz * f.nz < 0.9) { bar++; bay = 0 } else if (++bay >= BAR + FREE) { bar++; bay = 0 }
    const r = dice(bar * 31 + 5)
    if (bay >= BAR || !r.chance(0.7)) return
    const rows = r.chance(0.35) ? 3 : 2, own = dice(i + 901), turn = Math.atan2(-f.nx, f.nz)
    for (let d = 0; d < rows; d++) table(f, ARCADE, d, 0, CREAM, own.range(0.92, 1), turn + own.range(-0.4, 0.4))
  })
  return out
}
