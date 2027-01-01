/** The great pond: a kerb of pale stone round an oblong of water as large as four football grounds, iron between stone posts along it, boats for hire, and on the far shore the landing stage with its parasols, the white hall on the northern one. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { bench, lantern } from '../botanico/walks'
import { grown, lid, oblong, run } from '../espana/mould'
import type { Seat } from '../seats'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, turned, type Spot, type Thing } from '../thing'
import { beside, BOATHOUSE, BEYOND, MONUMENT, POND, RADIUS, SHORE, WALK, WALKED, WATER } from './places'
import { at, both, SMOOTH, WORN, type Ground } from './plan'
import { BLACK } from './walk'
import { glowing, lighted, seated, type Standing } from './walks'

const KERB = paint([0.5, 0.475, 0.425], 'stone', { rough: 0.82 }), WET = paint([0.2, 0.195, 0.16], 'stone', { rough: 0.6, shade: 0.25 }), BLUE = paint([0.025, 0.2, 0.38], 'plain', { rough: 0.3 }), WHITE = paint([0.72, 0.71, 0.67], 'plain', { rough: 0.5 }), INSIDE = paint([0.6, 0.6, 0.57], 'plain', { rough: 0.6, shade: 0.25 })
const OAR = paint([0.42, 0.24, 0.1], 'plain', { rough: 0.6 }), DECK = paint([0.26, 0.2, 0.145], 'plain', { rough: 0.85 }), CLOTH = paint([0.66, 0.63, 0.56], 'cloth', { rough: 0.9 }), PLASTER = paint([0.68, 0.66, 0.61], 'plain', { rough: 0.8 }), SHADE = paint([0.1, 0.095, 0.085], 'plain', { rough: 0.9, shade: 0.5 })

/** Its edge as mouldings want it, against the clock: the north-western corner, down the west, round by the east. */
const RING: Spot[] = [POND[0], POND[3], POND[2], POND[1]].map(([x, z]) => [x, z])
/** The kerb: how high over the walk, how broad; the posts on it, half of one and its height, and one every so many metres; the top rail. */
const LIP = 0.16, BROAD = 0.62, HALF = 0.2, HIGH = 1.08, EVERY = 5.4, RAIL = 0.96, GAP = small ? 0.34 : 0.155
/** How far from the water its middle runs. */
const IN = BROAD / 2
const mix = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** The line in the middle of the kerb, side by side from the north-western corner; the one in the east ends where the floor of the monument begins. */
const middle = grown(RING, IN), eastward = (t: number) => mix(middle[2], middle[3], t)
const clear = (from: number, way: number) => { let t = from; while (Math.hypot(eastward(t)[0] - MONUMENT.x, eastward(t)[1] - MONUMENT.z) > RADIUS + 9.5) t += way; return eastward(t) }
const SIDES: readonly (readonly [Spot, Spot])[] = [[middle[0], middle[1]], [middle[1], middle[2]], [middle[2], clear(0, 0.004)], [clear(1, -0.004), middle[3]], [middle[3], middle[0]]]
/** Where the railing is open: down to the boats, and before the white hall. */
const shore = (x: number, z: number) => Math.abs(x - 1533) < 21 && z < 0 || x > 1586 && z < 34

function railing(s: Shape, [a, b]: readonly [Spot, Spot], far: boolean) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(long / EVERY), turn = Math.atan2(b[1] - a[1], b[0] - a[0]), gap = far ? GAP * 2.2 : GAP
  for (let i = 0; i < n; i++) {
    const [p, q] = [mix(a, b, i / n), mix(a, b, (i + 1) / n)], l = long / n, y = SHORE + LIP
    s.stand(p[0], y, p[1], turn)
    const line = oblong(-HALF, HALF, -HALF, HALF); run(s, line, [[0.03, 0], [0.03, 0.14], [0, 0.17], [0, HIGH - 0.16], [0.05, HIGH - 0.12], [0.05, HIGH - 0.03], [0.02, HIGH]], KERB); lid(s, grown(line, 0.02), HIGH, KERB)
    if (shore(...mix(p, q, 0.5))) continue
    for (const v of [0.1, RAIL - 0.16, RAIL]) s.box(HALF, v - 0.018, -0.02, l - HALF, v + 0.018, 0.02, BLACK, 'lr')
    const many = Math.round((l - 2 * HALF) / gap); for (let k = 1; k < many; k++) { const u = HALF + ((l - 2 * HALF) * k) / many; s.box(u - 0.01, 0.1, -0.01, u + 0.01, RAIL, 0.01, BLACK, 'tb') }
  }
}
const edge: Thing = {
  name: 'kerb of the great pond', holes: [], lamps: [], shut: [[...POND] as Spot[], [[BEYOND.x0, BEYOND.z0], [BEYOND.x1, BEYOND.z0], [BEYOND.x1, BEYOND.z1], [BEYOND.x0, BEYOND.z1]]],
  posts: SIDES.flatMap(([a, b]) => fence([a, b], 0.34)).filter((p) => p.x < BEYOND.x0 + 4), room: fence([middle[0], middle[1]], 0.9),
  build(s) {
    s.stand(0, 0, 0)
    // The wall down into the water, green at its foot; slabs on it with a worn edge.
    for (const side of SIDES) { const line = divided([side[0], side[1]], 60), low = line.map(() => SHORE); s.drawn(line, low, [[0.05 - BROAD / 2, -2], [0.05 - BROAD / 2, WATER - SHORE + 0.12]], WET).drawn(line, low, [[0.05 - BROAD / 2, WATER - SHORE + 0.12], [0.05 - BROAD / 2, LIP - 0.2], [-BROAD / 2, LIP - 0.17], [-BROAD / 2, LIP - 0.03], [0.03 - BROAD / 2, LIP], [BROAD / 2 - 0.03, LIP], [BROAD / 2, LIP - 0.03], [BROAD / 2, -0.7]], KERB) }
    SIDES.forEach((side, i) => railing(s, side, i > 0 && i < 4)); s.stand(0, 0, 0)
  },
}

/** A rowing boat, its bow to the front, its floor as deep as its seats want it. */
function boat(s: Shape, oars: boolean) {
  const n = small ? 5 : 8, rib = (t: number, out: number): P3[] => { const wide = 0.74 * Math.sqrt(1 - Math.max(t - 0.32, 0) ** 1.9 / 0.5) * (0.84 + Math.min(t, 0.32) * 0.5) * out, up = 0.44 + Math.max(t - 0.45, 0) ** 2 * 0.75, w = -2.05 + 4.1 * t; return [[-wide, up, w], [-wide * 0.9, 0.1, w - t * 0.06], [-wide * 0.5, -0.12, w - t * 0.16], [wide * 0.5, -0.12, w - t * 0.16], [wide * 0.9, 0.1, w - t * 0.06], [wide, up, w]] }
  const hull = (out: number, what: typeof BLUE, inside: boolean) => { const ribs = Array.from({ length: n + 1 }, (_, i) => rib((i / n) * 0.998, out)); for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const q = [ribs[i][k], ribs[i][k + 1], ribs[i + 1][k + 1], ribs[i + 1][k]]; s.flat(inside ? q : q.reverse(), what) } }
  hull(1, BLUE, false); hull(0.93, INSIDE, true)
  const end = rib(0, 1); s.flat([end[5], end[4], end[3], end[2], end[1], end[0]], BLUE, true)
  // The rim, white and thick, and two thwarts.
  both((e) => s.tube(Array.from({ length: n + 1 }, (_, i) => { const r = rib((i / n) * 0.998, 0.99); return r[e > 0 ? 5 : 0] }), 0.045, WHITE, 5)); s.tube([end[0], end[5]], 0.045, WHITE, 5)
  s.box(-0.66, 0.2, -1.5, 0.66, 0.26, -1.05, WHITE, 'lr').box(-0.72, 0.2, 0.15, 0.72, 0.26, 0.5, WHITE, 'lr').box(-0.5, 0.24, 1.15, 0.5, 0.3, 1.5, WHITE, 'lr')
  if (oars) both((e) => { s.tube([[e * 0.22, 0.62, -0.1], [e * 0.78, 0.5, 0.05], [e * 2.1, -0.1, 0.42]], 0.022, OAR, 4); s.flat([[e * 1.6, 0.16, 0.2], [e * 2.15, -0.1, 0.34], [e * 2.15, -0.14, 0.5], [e * 1.6, 0.1, 0.38]], OAR, true) })
  else both((e) => s.tube([[e * 0.3, 0.3, -1.6], [e * 0.34, 0.34, 1.3]], 0.022, OAR, 4))
}
const inner = grown(RING, -7)
const within = (line: Spot[], [x, z]: Spot) => line.every((a, i) => { const b = line[(i + 1) % line.length]; return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0 })
/** Boats out on the water, each with two seats that look at one another; those that wait at the landing stage, in rows. */
export const ROWED: Standing[] = (() => {
  const r = dice(1887), out: Standing[] = []
  for (let k = 0; k < 900 && out.length < (small ? 16 : 30); k++) { const p: Spot = [POND[0][0] + r.next() * 200, -35 + r.next() * 300]; if (within(inner, p) && !(p[0] > 1572 && p[1] < 30) && Math.hypot(p[0] - MONUMENT.x, p[1] - MONUMENT.z) > 42 && out.every((o) => Math.hypot(o.x - p[0], o.z - p[1]) > 9)) out.push({ x: p[0], z: p[1], turn: r.next() * Math.PI * 2 }) }
  return out
})()
/** The landing stage lies along the eastern shore in its northern corner: u from its middle to the south, w out over the water. */
export const STAGE = { x: 1607, z: 4, turn: Math.atan2(267.6, 77.2) }, LONG = 19
export const MOORED: Standing[] = [0, 1].flatMap((row) => Array.from({ length: 15 }, (_, i) => { const [x, z] = turned(STAGE, -LONG + 1.4 + i * 2.55, 7.4 + row * 5); return { x, z, turn: STAGE.turn + Math.PI + ((i * 7) % 5 - 2) * 0.03 } }))
const boats: Thing = {
  name: 'boats on the great pond', holes: [], posts: [], room: [], lamps: [],
  seats: () => ROWED.flatMap((b) => { const list: Seat[] = []; for (const [w, turn] of [[-1.2, 0], [0.4, Math.PI]] as const) { const [x, z] = turned(b, 0, w), t = b.turn + turn; list.push({ x, z, high: WATER + 0.27, look: Math.atan2(-Math.sin(t), -Math.cos(t)), of: 'boat', with: list, taken: null }) } return list }),
  build(s) { for (const b of ROWED) { s.stand(b.x, WATER, b.z, b.turn); boat(s, true) } for (const b of MOORED) { s.stand(b.x, WATER, b.z, b.turn); boat(s, false) } s.stand(0, 0, 0) },
}

/** A great parasol, its cloth a little drawn in between the ribs. */
function parasol(s: Shape, r: number, high: number) {
  s.lathe([[0.05, 0], [0.05, high + 0.5]], 6, WHITE)
  const n = 8, rim = (i: number, v: number, k = 1): P3 => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.cos(a) * r * k, v, -Math.sin(a) * r * k] }
  for (let i = 0; i < n; i++) s.flat([rim(i, high), rim(i + 1, high), rim(i + 1, high + 0.52, 0.12), rim(i, high + 0.52, 0.12)], CLOTH, true).flat([rim(i, high - 0.22), rim(i + 1, high - 0.22), rim(i + 1, high), rim(i, high)], CLOTH, true)
}
function landing(s: Shape) {
  s.stand(STAGE.x, WATER, STAGE.z, STAGE.turn).box(-LONG, 0.22, 2, LONG, 0.42, 5.2, DECK).box(-3, 0.22, 5.2, 3, 0.42, 16, DECK, 'k').box(-LONG, 0.22, -3.7, LONG, 0.42, 2, DECK, 'f')
  for (const u of [-15, -7.5, 0, 7.5, 15]) { s.stand(...lifted(u, 3.4), STAGE.turn + u); parasol(s, 2.6, 2.5) }
  for (const w of [8.5, 13.5]) { s.stand(...lifted(0, w), STAGE.turn + w); parasol(s, 2.4, 2.5) }
  // The low white house behind it, where one pays.
  s.stand(STAGE.x, SHORE, STAGE.z, STAGE.turn).box(-LONG, -0.5, -9.5, LONG, 2.9, -5, PLASTER, 'b').box(-LONG - 0.3, 2.9, -9.9, LONG + 0.3, 3.15, -4.4, WHITE, '')
  for (let i = 0; i < 12; i++) s.box(-LONG + 1 + i * 3.1, 0.9 - (i % 4 ? 0 : 0.9), -5, -LONG + 2.9 + i * 3.1, 2.4, -4.97, SHADE, 'k')
}
const lifted = (u: number, w: number): [number, number, number] => { const [x, z] = turned(STAGE, u, w); return [x, WATER + 0.42, z] }

/** The white hall on the northern shore: columns in two rows between two square ends, a flat roof with a parapet. */
const HALL = (() => { const [[ax, az], [bx, bz], [cx, cz], [dx, dz]] = BOATHOUSE; return { x: (ax + bx + cx + dx) / 4, z: (az + bz + cz + dz) / 4, turn: Math.atan2(cz - dz, cx - dx), half: Math.hypot(cx - dx, cz - dz) / 2, deep: Math.hypot(ax - dx, az - dz) / 2 } })()
function hall(s: Shape) {
  const { half, deep } = HALL, floor = 0.34, top = 3.9
  s.stand(HALL.x, SHORE, HALL.z, HALL.turn)
  const base = oblong(-half, half, -deep, deep); run(s, base, [[0, -2.4], [0, 0.16], [0.08, 0.2], [0.08, floor]], KERB); lid(s, grown(base, 0.08), floor, KERB)
  both((e) => { const [a, b] = [e * (half - 0.4), e * (half - 3.4)].sort((x, y) => x - y); s.box(a, floor, -deep + 1, b, top, deep - 0.9, PLASTER, 'b').box((a + b) / 2 - 0.55, floor, deep - 0.9, (a + b) / 2 + 0.55, 2.9, deep - 0.87, SHADE, 'k') })
  const n = 10; for (let i = 0; i < n; i++) for (const w of [deep - 1.3, -deep + 1.4]) { const u = -half + 4.1 + ((2 * half - 8.2) * i) / (n - 1); s.box(u - 0.27, floor, w - 0.27, u + 0.27, floor + 0.2, w + 0.27, PLASTER, 'b').lathe([[0.22, floor + 0.2], [0.21, floor + 1.4], [0.18, top - 0.2], [0.24, top - 0.12], [0.24, top]], 10, PLASTER, u, w) }
  const roof = oblong(-half + 0.3, half - 0.3, -deep + 0.9, deep - 0.8); lid(s, roof, top, SHADE, true); run(s, roof, [[0, top], [0, top + 0.5], [0.3, top + 0.56], [0.36, top + 0.7], [0.05, top + 0.74], [0.05, top + 1.15], [0.12, top + 1.18], [0.12, top + 1.28]], PLASTER); lid(s, grown(roof, 0.12), top + 1.28, PLASTER)
}

/** Along the western shore: a row of lamps at the far side of the walk, benches between them that look over the water. */
const WEST = { dx: (POND[3][0] - POND[0][0]) / 279, dz: (POND[3][1] - POND[0][1]) / 279 }, west = (d: number, out: number): Spot => [POND[0][0] + WEST.dx * d - WEST.dz * out, POND[0][1] + WEST.dz * d + WEST.dx * out]
const open = ([x, z]: Spot) => Math.abs(beside(x, z)[1]) > 9, LAMPS = Array.from({ length: 11 }, (_, i) => west(8 + i * 26, WALKED - 0.9)).filter(open), TURN = Math.atan2(WEST.dz, WEST.dx) - Math.PI
const BENCHES: Standing[] = Array.from({ length: 30 }, (_, i) => i).filter((i) => i % 3).map((i) => west(4 + i * 8.9, WALKED - 1.5)).filter(open).map(([x, z]) => ({ x, z, turn: TURN }))
const beyond: Spot[] = [[1560, -38], [1585, -46], [1626, 8], [1634, 40], [1690, 190], [1648, 250], [1600, 266], [1570, 276]]

export const pond = (lies: Ground): Thing[] => [
  edge, boats,
  { name: 'landing stage and hall of the great pond', holes: [], posts: [], room: [], lamps: [], halos: glowing(beyond, lies), build(s, ground) { landing(s); hall(s); for (const [x, z] of beyond) { at(s, ground, x, z); lantern(s, BLACK) } s.stand(0, 0, 0) } },
  {
    name: 'lamps and benches at the great pond', until: 230, holes: [], halos: glowing(LAMPS, lies), ...lighted(LAMPS), ...seated(BENCHES), posts: [...lighted(LAMPS).posts, ...seated(BENCHES).posts], room: [...lighted(LAMPS).room, ...seated(BENCHES).room],
    build(s, ground) { for (const [x, z] of LAMPS) { at(s, ground, x, z, WALK.turn); lantern(s, BLACK) } for (const b of BENCHES) { at(s, ground, b.x, b.z, b.turn); bench(s, SMOOTH, WORN) } s.stand(0, 0, 0) },
  },
]
