/** The Casa de Correos, the house with the clock on the Puerta del Sol. */
import { halo, house, lamp, low, spot, WARM } from '../canalejas/house'
import { on } from '../canalejas/plan'
import type { Cloth, Flag } from '../flag'
import { ledge as above } from '../oriente/opera/plan'
import { region } from '../row'
import { bend, LANE, REAR, SQUARE, STREET, stucco, wall, wing, type Row } from './fronts'
import { middle, POLES, TIP } from './middle'
import { AXIS, BACK, BENDS, CARRETAS, CORREO, CUT, SOL, WING } from './places'
import { CORNICE, STRING } from './plan'
import { roofs } from './roofs'
import { tower } from './tower'

/** Twelve golden stars in a ring on blue. */
const STARS = Array.from({ length: 12 }, (_, i) => [Math.sin((i / 12) * Math.PI * 2) * 0.33, Math.cos((i / 12) * Math.PI * 2) * 0.33])
export const europe: Cloth = (u, v) => STARS.some(([a, b]) => { const [x, y] = [(u - 0.5) * 1.5 - a, v - 0.5 - b], q = Math.atan2(x, y), t = Math.abs(((q / (Math.PI * 2)) * 5 + 10.5) % 1 - 0.5) * 2; return Math.hypot(x, y) < 0.08 - 0.045 * t }) ? [0.85, 0.62, 0.02] : [0.008, 0.025, 0.2]
/** Which way the wind blows along the square. */
const [HERE, THERE] = [spot(SOL, 0, 0), spot(SOL, 0.45, 0.9)], flag = (u: number, long: number, cloth?: Cloth): Flag => { const [x, z] = spot(SOL, u, TIP.w); return { x, y: TIP.v - 0.1, z, way: [THERE[0] - HERE[0], THERE[1] - HERE[1]], long, cloth } }

const walls = (row: Row, b: number): [number, number, number[]][] => { const all = (p: number, q: number) => row.windows.filter((c) => c > p && c < q); return row.gap ? [[WING, row.gap[0], all(WING, row.gap[0])], [row.gap[1], b, all(row.gap[1], b)]] : [[WING, b, all(WING, b)]] }
export const correos = house('Casa de Correos', CUT, 0, (s, ground) => {
  for (const [front, row, plain] of [[SOL, SQUARE, false], [CORREO, LANE, false], [BACK, REAR, true], [CARRETAS, STREET, false]] as const) {
    const foot = low(ground, front, 0), b = front.long - WING
    on(s, front, 0, (f) => { wing(f, 0, false, foot); wing(f, b, true, foot); for (const [p, q, windows] of walls(row, b)) if (plain) stucco(f, p, q, windows, foot); else wall(f, p, q, windows, foot, row.tablets); if (row.gap) middle(f, foot) })
  }
  for (const { at, half } of BENDS) on(s, at, 0, (f) => bend(f, half), 0.3)
  const first = s.corners; tower(s); above(s, first, 0, CORNICE[1] - 1.2, true); roofs(s)
}, () => 'weathered', STRING[1], {
  lamps: [lamp(SOL, AXIS, 1.7, 5.4, 0.55, 12), ...[-8.6, 8.6].map((e) => lamp(SOL, AXIS + e, 1.5, 4.6, 0.35, 10))],
  halos: SQUARE.windows.concat([29.6, 33.65, 37.7]).map((u) => halo(SOL, 0, u, 21.45, 0.62, 0.42, WARM)),
  flags: () => [flag(POLES[0], 1.9, region), flag(POLES[1], 2.1), flag(POLES[2], 1.9, europe)],
})
