/** The long front of the Senate on its garden: pale stone and cream plaster, three floors, blocks of stone at its ends and in its middle, there the porch of four columns with the three arches of its balcony over it. The walls round the corner on the Calle del Reloj and along the back belong to it. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { quad, teeth } from '../cortes/plan'
import { run } from '../espana/mould'
import type { Flag } from '../flag'
import { balusters, column, framed, glazed, moulding, reveal, strip } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { holed } from '../villa/brickwork'
import { at, HOUSES } from './places'
import { above, BACK, BASE, BEAM, below, block, both, CORNICE, DEEP, EAVES, GRANITE, HIGH, leaves, LEDGE, LOW, MAIN, middle, on, PLASTER, PLINTH, rails, ROSY, sash, SASH, SHADED, SLAB, SMOOTH, STEEL, STONE, TOP, wall, WOOD } from './plan'

/** How far the blocks of stone stand out; from where to where they go; the middle of the porch, its doors and columns to either side of it. */
export const OUT = 0.18, BLOCKS = [[17.6, 22.1], [40.5, 58.3], [77.8, 84.6]] as const, AXIS = 49.4, DOORS = [-3.2, 0, 3.2], COLUMNS = [-4.8, -1.6, 1.6, 4.8]
/** The windows from the old church on; the porch takes the place of three. */
export const BAYS = [20, 24, 27.67, 31.35, 35, 38.7, 42.3, 56.5, 60.55, 64.4, 68.2, 72, 75.9, 81.1]
/** The porch: half as wide, how far it stands before the wall, its columns' middle there; its doors; the arches of the balcony. */
export const PORCH = { half: 5.35, out: 1.02, w: 0.56, upper: 0.98 } as const, DOOR = { half: 0.86, foot: 0.02, head: 3.4 } as const, ARCH = { half: 0.87, floor: 5.02, spring: 8.02, deep: 0.5, room: 2.3 } as const
const corner = HOUSES.front.ring[2], [OUTER, BEHIND] = [HOUSES.side.ring[2], HOUSES.back.ring[2]] as Spot[]
/** The foot of the walls on the plan, blocks and all: along the front, round the corner, up the Calle del Reloj; with the porch or without. */
export const line = (porch = 0): Spot[] => [[17.6, OUT], [22.1, OUT], [22.1, 0], [40.5, 0], [40.5, OUT], ...(porch ? ([[AXIS - PORCH.half, OUT], [AXIS - PORCH.half, OUT + porch], [AXIS + PORCH.half, OUT + porch], [AXIS + PORCH.half, OUT]] as Spot[]) : []), [58.3, OUT], [58.3, 0], [77.8, 0], [77.8, OUT], [84.6, OUT], corner, OUTER, BEHIND]

/** One stretch of wall from its granite to its top, with windows of three floors. */
function stretch(s: Shape, u0: number, u1: number, bays: number[], seed: number, { foot = DEEP, cream = false, bare = [] as number[][], attic = [] as number[] } = {}) {
  const holes = [...bays.flatMap((c) => [LOW, MAIN, HIGH].map(([half, sill, head]) => [c - half, c + half, sill, head])), ...attic.map((c) => [c - HIGH[0], c + HIGH[0], HIGH[1], HIGH[2]]), ...bare]
  holed(s, u0, u1, foot, PLINTH, holes, GRANITE); holed(s, u0, u1, PLINTH, LEDGE[1], holes, STONE); holed(s, u0, u1, LEDGE[1], BEAM, holes, cream ? PLASTER : STONE); holed(s, u0, u1, BEAM, CORNICE[1], [], STONE); holed(s, u0, u1, CORNICE[1], TOP, holes, STONE)
  bays.forEach((c, i) => { below(s, c, seed + i); middle(s, c, seed + 30 + i); above(s, c, seed + 60 + i) }); attic.forEach((c, i) => above(s, c, seed + 90 + i))
}
/** What runs along all of it: the edge of the granite, the ledge over the ground floor, the beam, the cornice, that of the attic, the wall over it with its railing. */
function courses(s: Shape) {
  on(s, 0, 0); const plain = line(), low = line(PORCH.out), high = line(PORCH.upper)
  const stop = plain.findIndex(([u]) => u === 58.3), left: Spot[] = [...plain.slice(0, stop), [AXIS - PORCH.half, OUT]], right: Spot[] = [[AXIS + PORCH.half, OUT], ...plain.slice(stop)]
  for (const part of [left, right]) run(s, part, [[0.06, DEEP], [0.06, PLINTH - 0.05], [0, PLINTH]], GRANITE, false)
  run(s, low, [[0, LEDGE[0]], [0.05, 4.37], [0.05, 4.54], [0.11, 4.58], [0.13, 4.66], [0.2, 4.7], [0.23, 4.78], [0.23, 4.87], [0, LEDGE[1]]], STONE, false); run(s, plain, [[0, LEDGE[1]], [0.05, LEDGE[1]], [0.05, 5.06], [0, 5.07]], STONE, false)
  run(s, high, [[0, BEAM], [0.04, BEAM + 0.01], [0.04, 9.6], [0.08, 9.62], [0.08, 9.84], [0.14, 9.88], [0.15, 9.96], [0.03, 9.99], [0.03, 10.22], [0.1, 10.28], [0.15, 10.38], [0.44, 10.46], [0.46, 10.62], [0.55, 10.74], [0.57, 10.84], [0, CORNICE[1]]], STONE, false)
  run(s, plain, [[0, EAVES[0]], [0.05, 12.52], [0.07, 12.62], [0.2, 12.68], [0.25, 12.8], [0, EAVES[1]]], STONE, false); run(s, plain, [[0, 13.46], [0.05, 13.48], [0.05, TOP], [-0.45, TOP], [-0.45, 12.9]], STONE, false)
  const back = plain.map(([u, w]): Spot => [u, w - 0.3]).filter((_, i) => i > 0); rails(s, [back[0], back[back.length - 4], back[back.length - 3]].map(([u, w], i): Spot => [u - (i === 2 ? 0.3 : 0), Math.min(w, -0.2)]), TOP, [0.32, 0.66], small ? 6 : 2.6)
}

/** The porch: doors of dark wood between columns, a beam on them, the balcony with its arches. */
function porch(s: Shape) {
  on(s, AXIS, OUT); const { half, out, w } = PORCH, { half: d, foot, head } = DOOR
  for (const c of DOORS) {
    const hole = [c - d, c + d, foot, head]; reveal(s, hole, 0, 0.55, SHADED); framed(s, hole, 0, 0.2, 0.09, STONE); s.box(c - d - 0.24, DEEP, 0, c + d + 0.24, foot, 0.5, SLAB, 'kb')
    // The middle one stands open on the glass of the hall.
    if (c) leaves(s, hole, 0.5, 2, small ? 3 : 6); else { glazed(s, hole, -0.55, 0.789, 2, [0.72], 0.06, STEEL); both((e) => { s.box(e > 0 ? d - 0.09 : -d, foot, -0.5, e > 0 ? d : -d + 0.09, head, 0.16, WOOD, 'kb') }) }
  }
  block(s, -half, half, 3.93, LEDGE[0] + 0.02, out, STONE, 'k'); block(s, -half + 0.02, half - 0.02, 3.72, 3.95, 0.1)
  s.flat([[-half, LEDGE[1] - 0.005, out], [half, LEDGE[1] - 0.005, out], [half, LEDGE[1] - 0.005, 0], [-half, LEDGE[1] - 0.005, 0]], SLAB); if (!small) for (let u = -half + 0.45; u < half; u += 0.89) s.box(u - 0.17, 4.43, out + 0.05, u + 0.17, 4.56, out + 0.13, STONE, 'kt')
  for (const c of COLUMNS) {
    s.box(c - 0.47, DEEP, 0, c + 0.47, 0.42, w + 0.47, GRANITE, 'kb').box(c - 0.43, 0.42, 0, c + 0.43, 0.5, w + 0.43, GRANITE, 'k'); block(s, c - 0.3, c + 0.3, 0.5, 3.95, w - 0.12); column(s, c, w, 0.5, 3.95, 0.32, 'plain', STONE, small ? 6 : 12)
    s.box(c - 0.44, LEDGE[1] - 0.02, 0, c + 0.44, 5.78, w + 0.4, STONE, 'kb').box(c - 0.5, 5.7, 0, c + 0.5, 5.9, w + 0.46, STONE, 'k'); if (!small) s.box(c - 0.3, 5.15, w + 0.4, c + 0.3, 5.6, w + 0.42, SMOOTH, 'k')
    block(s, c - 0.27, c + 0.27, 5.9, BEAM, w - 0.1); column(s, c, w, 5.9, BEAM + 0.01, 0.29, 'rolled', STONE, small ? 6 : 12)
  }
  block(s, -half, half, BEAM, CORNICE[0], PORCH.upper, STONE, 'kt'); s.flat([[-half, CORNICE[1], PORCH.upper], [half, CORNICE[1], PORCH.upper], [half, CORNICE[1], 0], [-half, CORNICE[1], 0]], SLAB); teeth(s, -half + 0.1, half - 0.1, 10.29, 10.42, PORCH.upper, PORCH.upper + 0.3, 0.3, STONE)
  loggia(s)
}
/** Behind the arches: a room open to the square, three doors of glass at its back. */
function loggia(s: Shape) {
  const { half, floor, spring, deep, room } = ARCH, mid = [-4.8, -1.6, 1.6, 4.8], back = -deep - room, top = 9.3
  DOORS.forEach((c, i) => {
    cell(s, mid[i], mid[i + 1], LEDGE[1], BEAM, 0, arched(c, half, floor, spring), deep, STONE, SHADED, small ? 8 : 18); hoop(s, c, spring, half, 0, 0.21, 0.07, STONE, false); both((e) => block(s, c + e * (half - 0.03), c + e * (half + 0.42), spring - 0.17, spring, 0.12, STONE, ''))
    balusters(s, c - 1.12, c + 1.12, floor - 0.02, 0.3, 0.86, STONE, small ? 0.6 : 0.34, small ? 4 : 7)
    const hole = [c - 0.62, c + 0.62, floor, 7.75]; quad(s, mid[i], hole[0], floor, top, back, PLASTER); quad(s, hole[1], mid[i + 1], floor, top, back, PLASTER); quad(s, hole[0], hole[1], hole[3], top, back, PLASTER)
    glazed(s, hole, back - 0.06, 0.789, 2, [0.75], 0.06, SASH); framed(s, hole, back, 0.18, 0.07, STONE); moulding(s, c - 0.95, c + 0.95, strip(8.05, 8.3, 0.2).map(([o, v]) => [o + back, v] as const), STONE, 0, 0, '')
  })
  const [a, b] = [mid[0], mid[3]]; s.flat([[a, floor, 0], [b, floor, 0], [b, floor, back], [a, floor, back]], SLAB).flat([[a, top, back], [b, top, back], [b, top, -deep], [a, top, -deep]], SMOOTH).flat([[a, floor, -deep], [a, floor, back], [a, top, back], [a, top, -deep]], PLASTER).flat([[b, floor, back], [b, floor, -deep], [b, top, -deep], [b, top, back]], PLASTER)
  both((e) => quad(s, e < 0 ? -PORCH.half : 4.8, e < 0 ? -4.8 : PORCH.half, LEDGE[1], BEAM, 0, STONE)); for (const c of [-1.6, 1.6]) quad(s, c - 0.75, c + 0.75, floor, top, -deep - 0.001, SHADED)
}

/** The round corner and the back: the same windows along the Calle del Reloj, small plain ones in rose plaster over the courts behind. */
function rest(s: Shape) {
  const a: Spot = [84.6, OUT], runs: [Spot, Spot, number[]][] = [[a, corner, [5]], [corner, OUTER, [3.2, 7.4, 11.6, 15.8, 20, 23.6]], [OUTER, BEHIND, [4.8]]]
  runs.forEach(([p, q, bays], i) => { const l = wall(s, p, q); stretch(s, 0, l, bays, 140 + i * 20, { foot: -5.4 }) })
  const ring = HOUSES.back.ring as Spot[]; for (let i = 2; i < 6; i++) {
    const l = wall(s, ring[i], ring[i + 1]), n = Math.max(1, Math.round(l / 3.9)), rows = [-5.6, -1.9, 1.7, 5.6, 9.2], holes: number[][] = []; for (let k = 0; k < n; k++) for (const v of rows) { const c = ((k + 0.5) * l) / n; if (l > 3) holes.push([c - 0.5, c + 0.5, v, v + (v > 5 ? 1.6 : 1.35)]) }
    holed(s, 0, l, BACK, -7.4, [], GRANITE); holed(s, 0, l, -7.4, 12.9, holes, ROSY); quad(s, 0, l, 12.9, TOP, 0, STONE); holes.forEach((h, k) => { sash(s, h, 300 + i * 90 + k, { deep: 0.2, side: ROSY }); if (!small) framed(s, h, 0, 0.13, 0.03, STONE, 0.1) })
  }
  on(s, 0, 0); run(s, ring.slice(2, 7), [[0, 12.7], [0.3, 12.86], [0.34, 13], [0, 13.05]], STONE, false)
}

/** Where the flag of the balcony hangs from its pole, and the pole that leans out through the middle arch. */
const POLE = { foot: [0, 5.2, -0.6], head: [-0.55, 8.5, 1.55] } as const
export const hung: Flag = (() => { const [u, v, w] = POLE.head, [x, z] = at(AXIS + u, OUT + w), [px, pz] = at(AXIS + u + 0.35, OUT + w + 1); return { x, y: BASE + v - 0.05, z, way: [px - x, pz - z], long: 1.7 } })()

export function front(s: Shape) {
  BLOCKS.forEach(([a, b], i) => { on(s, 0, OUT); const mine = BAYS.filter((c) => c > a && c < b); stretch(s, a, i === 1 ? AXIS - PORCH.half : b, mine.filter((c) => i !== 1 || c < AXIS), i * 20, {}); if (i === 1) { stretch(s, AXIS + PORCH.half, b, mine.filter((c) => c > AXIS), 29); middlePiece(s) } })
  on(s, 0, 0); [[22.1, 40.5], [58.3, 77.8]].forEach(([a, b], i) => stretch(s, a, b, BAYS.filter((c) => c > a && c < b), 7 + i * 40, { cream: true }))
  // Where the blocks step out of the wall.
  for (const [u, e] of [[17.6, -1], [22.1, 1], [40.5, -1], [58.3, 1], [77.8, -1]]) { if (e > 0) wall(s, [u, OUT], [u, 0]); else wall(s, [u, 0], [u, OUT]); quad(s, 0, OUT, DEEP, TOP, 0, STONE) }
  courses(s); porch(s); rest(s); on(s, AXIS, OUT); s.tube([[...POLE.foot], [...POLE.head]], [0.035, 0.022], SASH, small ? 4 : 7); for (const c of [-3.2, 3.2]) s.tube([[c, 5.2, -0.6], [c - 0.55, 8.5, 1.55]], [0.035, 0.022], SASH, small ? 4 : 7)
}
/** The wall of the middle between the outer windows: round the doors, over them; the attic over the porch with its flat pillars. */
function middlePiece(s: Shape) {
  on(s, AXIS, OUT); const { half } = PORCH, doors = DOORS.map((c) => [c - DOOR.half, c + DOOR.half, DOOR.foot, DOOR.head]), highs = DOORS.map((c) => [c - HIGH[0], c + HIGH[0], HIGH[1], HIGH[2]])
  holed(s, -half, half, DEEP, PLINTH, doors, STONE); holed(s, -half, half, PLINTH, LEDGE[1], doors, STONE); quad(s, -half, half, BEAM, CORNICE[1], 0, STONE); holed(s, -half, half, CORNICE[1], TOP, highs, STONE); DOORS.forEach((c, i) => above(s, c, 410 + i)); for (const c of COLUMNS) block(s, c - 0.42, c + 0.42, CORNICE[1], EAVES[0], 0.05)
}
