/** The Banco de España as one thing: what is built, what is carved on it, the railing before its long fronts, its lamps, its flags. */
import { small } from '../../../core/small'
import { ahead } from '../masonry'
import { Shape } from '../../shape'
import { fence, type Spot, type Thing } from '../../thing'
import { corner } from './corner'
import { arches, bare, middle, pavilion } from './fronts'
import { carved, FLOOR, FOOT, GRANITE, IRON, PARTS, quiet, STEEL, footing, cornices, WALLS, type Part } from './plan'
import { roof } from './roof'

/** A place before a wall: metres from its left end, and out from it. */
export const beside = (wall: number, u: number, w: number): Spot => { const { left: [x, z], turn } = WALLS[wall]; return [x + u * Math.cos(turn) - w * Math.sin(turn), z + u * Math.sin(turn) + w * Math.cos(turn)] }
/** The railing before the bays with arches keeps people from the wall. */
const OUT = 1.75
export const RAILS: { wall: number; from: number; to: number }[] = PARTS.flatMap((list, wall) => list.filter((p) => p.kind === 'arches').map(({ from, to }) => ({ wall, from: from + 0.2, to: to - 0.2 })))
const DOORS: { wall: number; at: number; part: Part }[] = PARTS.flatMap((list, wall) => list.filter((p) => p.kind === 'corner' || p.kind === 'middle' || p.kind === 'pavilion').map((part) => ({ wall, at: (part.from + part.to) / 2, part })))

function railing(s: Shape, ground: (x: number, z: number) => number, { wall, from, to }: (typeof RAILS)[number]) {
  const fields = Math.round((to - from) / 2.1), step = (to - from) / fields, n = small ? 4 : 10, here = (u: number, w = OUT) => ground(...beside(wall, u, w)), high = 1.25
  ahead(s, WALLS[wall], 0)
  for (let i = 0; i <= fields; i++) {
    const u = from + step * i, y = here(u); s.lathe([[0.11, y - 0.3], [0.11, y + 0.42], [0.06, y + 0.55], [0.085, y + 0.95], [0.05, y + 1.1], [0.05, y + 1.62], [0.1, y + 1.7], [0.001, y + 1.95]], small ? 4 : 6, IRON, u, OUT)
    if (i === fields) break
    const v = u + step, z = here(v); s.bar([u, y + 0.05, OUT], [v, z + 0.05, OUT], 0.34, 0.5, GRANITE); for (const h of [0.42, 0.95, 1.42]) s.bar([u, y + h, OUT], [v, z + h, OUT], 0.035, 0.045, STEEL)
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = u + step * t, b = y + (z - y) * t; s.box(x - 0.012, b + 0.3, OUT - 0.012, x + 0.012, b + 0.3 + high, OUT + 0.012, STEEL, 'tb'); s.flat([[x - 0.04, b + 0.3 + high, OUT], [x + 0.04, b + 0.3 + high, OUT], [x, b + 0.5 + high, OUT]], STEEL, true) }
    if (!small) for (const e of [-1, 1]) { const m = u + step * (0.5 + e * 0.25), b = y + (z - y) * (0.5 + e * 0.25); s.tube([[m, b + 0.45, OUT + 0.02], [m + e * 0.3, b + 0.55, OUT + 0.02], [m + e * 0.32, b + 0.8, OUT + 0.02], [m, b + 0.88, OUT + 0.02], [m - e * 0.2, b + 0.72, OUT + 0.02]], 0.018, STEEL, 4) }
  }
  for (const u of [from, to]) { const [y, z] = [here(u), here(u, 0.3)]; for (const h of [0.05, 0.42, 0.95, 1.42]) s.bar([u, z + h, 0.3], [u, y + h, OUT], 0.04, h < 0.1 ? 0.4 : 0.05, h < 0.1 ? GRANITE : STEEL) }
}

function build(s: Shape, ground: (x: number, z: number) => number) {
  carved.list = []
  WALLS.forEach((wall, i) => PARTS[i].forEach((part, k) => {
    const seed = i * 11 + k * 3 + 100, first = part.from <= 0.01, last = part.to >= wall.long - 0.01, grounds = (u: number) => ground(...beside(i, u, 0.8)) - FOOT, l = first ? wall.l : 0, r = last ? wall.r : 0
    ahead(s, wall, FOOT, part.by)
    if (part.kind === 'arches') arches(s, part, seed, grounds); else if (part.kind === 'pavilion') pavilion(s, part, seed, grounds); else if (part.kind === 'middle') middle(s, part, seed, grounds); else if (part.kind === 'corner') corner(s, part, seed, grounds, i === 5, l, r); else if (part.kind === 'quiet') { footing(s, part, l, r); quiet(s, part, seed, grounds); cornices(s, part, l, r) } else bare(s, part, l, r)
  }))
  roof(s)
  // The flagpoles behind the arms.
  for (const { wall, at, part } of DOORS) if (part.kind === 'middle') { ahead(s, WALLS[wall], FOOT); s.lathe([[0.1, 20], [0.05, POLE]], 6, STEEL, at, POLES) }
  for (const r of RAILS) railing(s, ground, r)
  s.stand(0, 0, 0)
}
const POLE = 31.5, POLES = -1.6
const line = ({ wall, from, to }: (typeof RAILS)[number], w: number): Spot[] => [beside(wall, from, w), beside(wall, to, w)]

export const bank: Thing = {
  name: 'Banco de España', holes: [], posts: RAILS.flatMap((r) => fence(line(r, OUT), 0.3)), shut: RAILS.map((r) => [beside(r.wall, r.from, OUT + 0.25), beside(r.wall, r.to, OUT + 0.25), beside(r.wall, r.to, -0.4), beside(r.wall, r.from, -0.4)]), room: RAILS.flatMap((r) => fence(line(r, OUT), 0.5)),
  lamps: DOORS.filter(({ part }) => part.kind !== 'pavilion').map(({ wall, at }) => { const [x, z] = beside(wall, at, 1.4); return { x, z, high: 5.2, power: 1.1, tone: [1, 0.84, 0.62] as const, reach: 14 } }),
  halos: DOORS.filter(({ part }) => part.kind === 'corner').flatMap(({ wall, at }) => ([[0, 4.85], [-0.82, 3.1], [0.82, 3.1]] as const).map(([d, v]) => { const [x, z] = beside(wall, at + d, 0.55); return { x, y: FOOT + FLOOR + v, z, r: 0.55, tone: [0.8, 0.62, 0.42] as [number, number, number] } })),
  build,
  figures: (ground) => { if (!carved.list.length) build(new Shape(), ground); return carved.list.map((f) => ({ ...f, of: 'chalk' as const, lit: 'ledge' as const })) },
  flags: () => DOORS.filter(({ part }) => part.kind === 'middle').map(({ wall, at }) => { const [x, z] = beside(wall, at, POLES); return { x, y: FOOT + POLE - 0.15, z, way: [-0.76, 0.65] as [number, number], long: 3.4 } }),
}
