/** The Prado Museum as one thing: all its fronts and roofs, what is carved on it, its lamps, its flag. */
import type { Figure, Stuff } from '../../oriente/figures'
import { by, MUSEUM } from '../places'
import { Shape } from '../../shape'
import { fence, type Spot, type Thing } from '../../thing'
import { blocks, box, houses, HOUSES, plateau, PLOT, wings } from './back'
import { gallery, RUNS } from './gallery'
import { DOORS, EDGE, FOOTING, north, PLANE, STAIRS } from './goya'
import { south } from './murillo'
import { carved, FOOT, NORTH, SOUTH } from './plan'
import { COLUMNS, MAST, portico, ROW } from './portico'
import { roofs } from './roof'

/** What its capitals and consoles are made of, its urns, its great relief; the women and the painters are of white marble. */
const OF: Partial<Record<Figure['name'], Stuff>> = { ionic: 'colmenar', corinth: 'colmenar', ancon: 'colmenar', homage: 'colmenar', vase: 'sandy' }
type Ground = (x: number, z: number) => number
/** The middle of the northern stairs, across. */
export const AXIS = (NORTH.w0 + NORTH.w1) / 2
/** The outline of the stairs before the northern front. */
export const TERRACE: Spot[] = [[NORTH.u0, AXIS + STAIRS.end], [PLANE - EDGE, AXIS + STAIRS.end], [PLANE - EDGE, AXIS + STAIRS.flight + 0.6], [PLANE - FOOTING - 0.7, AXIS + STAIRS.flight + 0.6], [PLANE - FOOTING - 0.7, AXIS + STAIRS.turn - 0.6], [PLANE - EDGE, AXIS + STAIRS.turn - 0.6]]
const both = TERRACE.concat(TERRACE.map(([u, w]): Spot => [u, 2 * AXIS - w]).reverse())

function build(s: Shape, ground: Ground) {
  const land = (u: number, w: number) => ground(...by(u, w)); carved.list = []
  RUNS.forEach((run, i) => gallery(s, run, 300 + i * 20, land)); portico(s, land(0, 0.5) - FOOT); south(s, land); blocks(s, land); north(s, land); wings(s, land); houses(s, land); plateau(s); roofs(s); s.stand(0, 0, 0)
}
export const museum: Thing = {
  name: 'Prado Museum', holes: [],
  posts: [...COLUMNS.map((u) => ({ x: by(u, ROW)[0], z: by(u, ROW)[1], r: 0.8 })), ...fence(both.map(([u, w]) => by(u, w)), 0.5), ...HOUSES.flatMap((h) => fence(h.map(([u, w]) => by(u, w)), 0.6, true)), ...fence(PLOT.map(([u, w]) => by(u, w)), 0.6, true)],
  room: [], shut: [both.map(([u, w]) => by(u, w)), PLOT.map(([u, w]) => by(u, w))],
  lamps: [
    ...[-6.9, 0, 6.9].map((u) => ({ at: by(u, -3.6), high: 7, power: 1.3, reach: 13 })), ...[-3, 3].map((d) => ({ at: by(PLANE + 2, AXIS + d), high: 6.4, power: 1, reach: 11 })),
    ...DOORS.map((d) => ({ at: by(PLANE - EDGE - 1.2, AXIS + d), high: 4.2, power: 0.7, reach: 8 })), { at: by(SOUTH.u1 + 1.6, (SOUTH.w0 + SOUTH.w1) / 2), high: 4.6, power: 0.9, reach: 11 },
  ].map(({ at: [x, z], ...lamp }) => ({ x, z, ...lamp, tone: [1, 0.84, 0.62] as [number, number, number] })),
  build,
  leafy: (s) => box(s),
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: OF[f.name] ?? (/^(muse|shield)_/.test(f.name) ? 'white' : 'weathered'), lit: f.name === 'homage' ? ('ledge' as const) : true })) },
  flags: () => [{ x: by(0, MAST.w)[0], y: FOOT + MAST.top - 0.15, z: by(0, MAST.w)[1], way: [Math.cos(MUSEUM.turn), Math.sin(MUSEUM.turn)].map((v) => v) as Spot, long: 3.6 }],
}
