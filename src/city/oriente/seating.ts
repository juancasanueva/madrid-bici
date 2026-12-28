/** Rows of seats on benches of the garden. */
import type { Seat } from '../seats'
import { turned } from '../thing'
import { ORIGIN } from './places'

/** Seats of one bench: its middle, how long it is, the turn against the axes of the garden (0: one looks to the south), how high; both: one sits on either side; from: another place whose axes count. */
export function row(ground: (x: number, z: number) => number, u: number, w: number, turn: number, long: number, high: number, { back = 0, both = false, step = 0.68, of = 'ledge' as Seat['of'], from = ORIGIN as { x: number; z: number; turn: number } } = {}): Seat[] {
  const list: Seat[] = [], n = Math.max(1, Math.floor((long - 0.2) / step)), c = Math.cos(turn), s = Math.sin(turn)
  for (const side of both ? [1, -1] : [1]) for (let i = 0; i < n; i++) {
    const a = (i - (n - 1) / 2) * step + (both ? side * 0.09 : 0), b = back * side, [x, z] = turned(from, u + a * c - b * s, w + a * s + b * c), way = turn + from.turn + (side > 0 ? 0 : Math.PI)
    list.push({ x, z, high: ground(x, z) + high, look: Math.atan2(-Math.sin(way), -Math.cos(way)), of, with: list, taken: null })
  }
  return list
}
