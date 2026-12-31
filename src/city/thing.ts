/** Things built in code that stand free in the streets, each with all that the rest of the city has to know of it. */
import type { Lamp } from '../light/lamps'
import type { Place } from './crowd'
import type { Hole } from './hole'
import type { Flag } from './flag'
import type { Fountain } from './jets'
import type { Figure } from './oriente/figures'
import type { Pole } from './props'
import type { Seat } from './seats'
import type { P3, Shape } from './shape'

/** A lamp seen in the haze of the evening: how far its glow reaches, and its colour. */
export interface Halo { x: number; y: number; z: number; r: number; tone: [number, number, number] }

export interface Thing {
  name: string
  /** Where the pavement is open. */
  holes: Hole[]
  /** What wheels and feet keep out of. */
  posts: Pole[]
  /** Grounds inside it that nobody can walk into: nobody is put there. Its holes count without being named. */
  shut?: Spot[][]
  /** A hall behind glass that nobody enters: one never looks out through its panes. */
  closed?: boolean
  /** So many metres away nobody makes it out any more, small as it is and among trees: there it is left out. */
  until?: number
  /** What it takes from other things of the street. */
  room: Pole[]
  lamps: Lamp[]
  halos?: Halo[]
  seats?: (ground: (x: number, z: number) => number) => Seat[]
  /** Where somebody shows it to others. */
  tours?: Place[]
  /** Puts it together, where it belongs on the map; gives back its panes of clear glass, their corners against the clock as seen from outside. ground: how high the pavement lies at a place. */
  build(s: Shape, ground: (x: number, z: number) => number): P3[][] | void
  /** What is painted on its walls: corners that carry their place in the sheet of frescoes, see mayor/fresco.ts. */
  painted?(s: Shape): void
  /** What is green and clipped about it, see leafy.ts. */
  leafy?(s: Shape, ground: (x: number, z: number) => number): void
  /** Its statues, see oriente/figures.ts. */
  figures?(ground: (x: number, z: number) => number): Figure[]
  /** Flags that fly from its poles, see flag.ts. */
  flags?(ground: (x: number, z: number) => number): Flag[]
  /** Its water, where it leaps and falls. */
  jets?(ground: (x: number, z: number) => number): Fountain[]
}

export type Spot = [number, number]
/** A place u to the right of a thing and w before it, on the map. */
export const turned = (m: { x: number; z: number; turn: number }, u: number, w: number): Spot => [m.x + u * Math.cos(m.turn) - w * Math.sin(m.turn), m.z + u * Math.sin(m.turn) + w * Math.cos(m.turn)]

/** A line with a point at least every so many metres, its corners kept. */
export function divided(line: Spot[], step: number): Spot[] {
  const out: Spot[] = [line[0]]
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) }
  return out
}

/** Posts of radius r along a line of places, so close that no wheel fits between two. */
export function fence(line: Spot[], r: number, closed = false): Pole[] {
  const out: Pole[] = [], step = r * 1.7
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[(i + 1) % line.length], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step))
    for (let k = 0; k < n; k++) out.push({ x: ax + ((bx - ax) * k) / n, z: az + ((bz - az) * k) / n, r })
  }
  if (!closed) out.push({ x: line[line.length - 1][0], z: line[line.length - 1][1], r })
  return out
}
