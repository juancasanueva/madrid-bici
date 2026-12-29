import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { ADMIRAL, at, axes, BED, BODY, CISNEROS, CORNER, COURT, HALL, HOUSE, LEFT, LUJAN, RIGHT, SETTS, SPIRE, SPIRES, TORRE, TOWER, WING, type Axes } from '../src/city/villa/places'
import type { Spot } from '../src/city/thing'
import { villa } from '../src/city/villa'
import { BASE, CROWN, EAVES, FLOOR, HEADS, SPIRED, STORM } from '../src/city/villa/plan'
import { ARCHWAY, CROSSING, LOGGIAS, TALLEST } from '../src/city/villa/cisneros'
import { APEX, HORSE, SPLIT } from '../src/city/villa/lujanes'
import { COLUMNS, NOBLE, PORTALS, WINDOWS } from '../src/city/villa/hall'
import { Shape, STUFF } from '../src/city/shape'
import { CONES, PLOT, POLES, STONES, TOP } from '../src/city/villa/square'
import { pack, unpacked } from './files'
import { field, ground, land } from './town'

const floor = new Floor(ground(), land), SETT = 1, SLABS = 2, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const HOUSES: [string, Axes, Spot[][], number][] = [['town hall', HALL, [BODY], 18], ['Lujanes', TORRE, [TOWER, HOUSE], 17.4], ['Luján', LUJAN, [LEFT, RIGHT], 8.8], ['Cisneros', CISNEROS, [CORNER, WING], 17]]

describe('the axes of the Plaza de la Villa', () => {
  it('run along the front of every house and out into the square, and back again', () => { for (const [name, a] of HOUSES) { const [u, w] = axes(a, ...at(a, 7, 12)); expect(u, name).toBeCloseTo(7, 6); expect(w).toBeCloseTo(12, 6); expect(Math.hypot(at(a, 0, 14)[0] - ADMIRAL.x, at(a, 0, 14)[1] - ADMIRAL.z), name).toBeLessThan(Math.hypot(a.x - ADMIRAL.x, a.z - ADMIRAL.z)) } })
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/villa.py', 'utf8'); for (const [, a] of HOUSES) for (const n of [a.x, a.z, a.turn]) expect(py).toContain(String(n)); expect(py).toContain(String(SPIRE)); expect(py).toContain(`(${ADMIRAL.x}, ${ADMIRAL.z})`)
    for (const line of [BODY, SPIRES, COURT, TOWER, HOUSE, LEFT, RIGHT, CORNER, WING, BED, SETTS]) for (const [u, w] of line) expect(py, `${u}, ${w}`).toContain(`(${u}, ${w})`)
  })
})

describe('the ground of the Plaza de la Villa', () => {
  it('has a bed of flowers about the admiral where there was a lawn, slabs about it and setts in the square', () => {
    for (const [x, z] of [[-671.2, 330], [-677, 322], [-666, 321]]) expect(tag(x, z), `${x}, ${z}`).toBe(SOIL)
    for (const [x, z] of [[-671, 334.4], [-662.4, 325], [-680, 325]]) expect(tag(x, z), `${x}, ${z}`).toBe(SLABS)
    for (const [x, z] of [[-676, 303], [-668, 298], [-672, 338.6]]) expect(tag(x, z), `${x}, ${z}`).toBe(SETT)
  })
  it('lets nobody through its houses, and through under the bridge', () => {
    for (const [name, a, rooms] of HOUSES) for (const room of rooms) { const u = room.reduce((s, p) => s + p[0], 0) / room.length, w = room.reduce((s, p) => s + p[1], 0) / room.length; expect(field.wall(...at(a, u, w)), name).toBeLessThan(0) }
    expect(field.wall(-691.6, 343.6)).toBeGreaterThan(0); expect(field.wall(ADMIRAL.x, ADMIRAL.z - 12)).toBeGreaterThan(4)
  })
  it('keeps of the four houses only what throws shade: what is seen of them is built', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))
    for (const [name, a, rooms, top] of HOUSES) {
      let many = 0, high = 0
      for (let o = 0; o < walls.length; o += WALL.width) {
        const [u, w] = axes(a, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2); if (!rooms.some((r) => within(r, u, w) > 0.35)) continue
        const b = walls[o + WALL.block] * BLOCK.width; many++; high = Math.max(high, blocks[b + BLOCK.high]); expect(blocks[b + BLOCK.flags] >> 3, `${name} ${u}, ${w}`).toBeGreaterThanOrEqual(40)
      }
      expect(many, name).toBeGreaterThan(3); expect(high, name).toBeGreaterThanOrEqual(top - 0.1)
    }
  })
})

const pavement = (x: number, z: number) => land.at(x, z) + 0.13
type Point = readonly [number, number, number]
/** The corners of a thing in the axes of a house: across, over its base, out to the square. */
const measured = (s: Shape, a: Axes, base: number): Point[] => Array.from({ length: s.corners }, (_, i) => { const [u, w] = axes(a, s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1] - base, w] as const })
/** The highest roof or wall over a place, or nothing. */
function over(s: Shape, all: Point[], u: number, w: number) {
  let top = -Infinity
  for (let i = 0; i < s.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[s.idx[i + k]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-6) continue
    const p = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (w - c[2])) / d, q = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (w - c[2])) / d; if (p < 0 || q < 0 || p + q > 1) continue
    top = Math.max(top, p * a[1] + q * b[1] + (1 - p - q) * c[1])
  }
  return top
}

describe('the old town hall', () => {
  const hall = villa.find((t) => t.name === 'Casa de la Villa')!; let s: Shape, all: Point[]
  beforeAll(() => { s = new Shape(); hall.build(s, pavement); all = measured(s, HALL, BASE) })

  it('stands on its plot, as high as its spires, in no more than it needs', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(20_000); expect(s.corners).toBeLessThan(170_000)
    // The flags lean out over the balcony in the middle.
    for (const [u, v, w] of all) if (within(BODY, u, w) < (Math.abs(u + 2.55) < 1.7 && v > 3.4 ? -2.4 : -1.45)) throw new Error(`${u}, ${v}, ${w} stands in the street`)
    // Nothing a rider could strike stands out further than the piers of the doors.
    for (const [u, v, w] of all) if (v < 2.4 && within(BODY, u, w) < -0.75) throw new Error(`${u}, ${v}, ${w} is in the way`)
    expect(all.reduce((m, p) => Math.max(m, p[1]), 0)).toBeCloseTo(STORM, 1)
  })
  it('goes down into the ground on every side, as far as the street falls', () => {
    BODY.forEach((a, i) => { const b = BODY[(i + 1) % BODY.length]; for (const t of [0.1, 0.5, 0.9]) { const u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t, low = all.filter((p) => Math.abs(within(BODY, p[0], p[2])) < 0.3).reduce((m, p) => Math.min(m, p[1]), 0); expect(low, `${u}, ${w}`).toBeLessThan(pavement(...at(HALL, u, w)) - BASE - 0.1) } })
  })
  it('has seven bays between two towers: five windows and two great doors', () => {
    expect(NOBLE.map((c) => Math.round(c * 10) / 10)).toEqual([-21.4, -15.2, -5.1, 0, 5.1, 15.2, 21.4]); expect(PORTALS).toEqual([-10.15, 10.15]); expect(WINDOWS.length).toBeGreaterThanOrEqual(7)
    // Glass behind every window of the first floor, set back into the wall; an open way in under both doors.
    const glass = all.filter((_, i) => s.feel[i * 4 + 3] === STUFF.glass)
    for (const c of NOBLE) expect(glass.filter(([u, v, w]) => Math.abs(u - c) < 0.85 && v > FLOOR - 0.1 && v < 7 && w < -0.2 && w > -0.6).length, `${c}`).toBeGreaterThanOrEqual(4)
    for (const c of PORTALS) for (let i = 0; i < s.idx.length; i += 3) { const p = [0, 1, 2].map((k) => all[s.idx[i + k]]); if (p.every(([u, v, w]) => w > -0.3 && w < 1 && Math.abs(u - c) < 1.2 && v > 0.2 && v < 3.6)) throw new Error(`the door at ${c} is walled up`); if (p.every(([u, v, w]) => w > -0.1 && w < 0.1 && Math.abs(u - c) < 1.5 && v > 4 && v < 6.3) && s.tone[s.idx[i] * 3] > s.tone[s.idx[i] * 3 + 1] * 1.6) throw new Error(`brick before the round window at ${c}`) }
  })
  it('is closed to the rain: slate over all of it, higher towers at three of its corners with spires over them', () => {
    expect(SPIRED).toHaveLength(3)
    for (const [u, w] of [[-14, -3], [0, -2], [12, -5], [20, -15], [-22, -15], [0, -28], [0, -16], [-10, -20], [10, -20]]) { const v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(EAVES[0]); expect(v, `${u}, ${w}`).toBeLessThan(CROWN[0]) }
    SPIRES.forEach(([u, w], i) => { expect(over(s, all, u + 1.9, w + 1.9), `${u}`).toBeGreaterThan(CROWN[1]); expect(all.filter((p) => Math.hypot(p[0] - u, p[2] - w) < 0.6).reduce((m, p) => Math.max(m, p[1]), 0), `${u}`).toBeCloseTo(HEADS[i], 0) })
  })
  it('has a loggia of six columns over the Calle Mayor, open to the air', () => {
    expect(COLUMNS).toHaveLength(6); const [a, b] = [BODY[1], BODY[2]], l = Math.hypot(b[0] - a[0], b[1] - a[1])
    for (const c of COLUMNS) { const u = a[0] + ((b[0] - a[0]) * c) / l, w = a[1] + ((b[1] - a[1]) * c) / l; expect(all.filter((p) => p[1] > 5 && p[1] < 8 && Math.hypot(p[0] - u, p[2] - w) < 0.95).length, `${c}`).toBeGreaterThan(10) }
  })
  it('bears coats of arms over its doors and on its towers, all of them on its walls', () => {
    for (const other of villa.slice(1)) other.build(new Shape(), pavement); const arms = hall.figures!(pavement).map((f) => ({ ...f, at: axes(HALL, f.x, f.z) })); expect(arms.filter((f) => f.name === 'royal' && f.y - BASE < 9)).toHaveLength(2); expect(arms.length).toBeGreaterThanOrEqual(20)
    for (const f of arms) { const own = Math.min(Math.abs(within(BODY, ...f.at)), ...SPIRED.map((t) => Math.abs(within(t, ...f.at)))); expect(own, `${f.name} ${f.at}`).toBeLessThan(0.5) }
  })
  it('has lanterns that throw light on its front, and is kept clear of the things of the street', () => {
    expect(hall.lamps.length).toBeGreaterThanOrEqual(4); for (const l of hall.lamps) expect(Math.abs(within(BODY, ...axes(HALL, l.x, l.z)))).toBeLessThan(2.4)
    for (const [u, w] of BODY) expect(hall.room.some((p) => { const [a, b] = axes(HALL, p.x, p.z); return Math.hypot(a - u, b - w) < p.r + 0.3 })).toBe(true)
  })
})

/** Every row of tiles, wall and lid is closed from above over a house. */
const covered = (s: Shape, all: Point[], line: Spot[], least: number, most: number) => {
  const n = line.length, mid: Spot = [line.reduce((a, p) => a + p[0], 0) / n, line.reduce((a, p) => a + p[1], 0) / n]
  for (const p of line) for (const t of [0.15, 0.35, 0.55, 0.8, 0.98]) { const u = p[0] + (mid[0] - p[0]) * t, w = p[1] + (mid[1] - p[1]) * t, v = over(s, all, u, w); expect(v, `${u}, ${w}`).toBeGreaterThan(least); expect(v, `${u}, ${w}`).toBeLessThan(most) }
}

describe('the tower of the Lujanes and the houses beside it', () => {
  const thing = villa.find((t) => t.name === 'Torre de los Lujanes')!; let s: Shape, tower: Point[], low: Point[]
  beforeAll(() => { s = new Shape(); thing.build(s, pavement); tower = measured(s, TORRE, 0); low = measured(s, LUJAN, 0) })

  it('stand on their plots, in no more than they need', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(10_000); expect(s.corners).toBeLessThan(70_000)
    tower.forEach((p, i) => { const q = low[i], far = Math.max(...[TOWER, HOUSE].map((r) => within(r, p[0], p[2])), ...[LEFT, RIGHT].map((r) => within(r, q[0], q[2]))); if (far < (p[1] - pavement(...at(TORRE, p[0], p[2])) < 2.6 ? -0.3 : -1.3)) throw new Error(`${p} stands in the street`) })
  })
  it('are closed to the rain, the tower twice as high as the houses', () => {
    covered(s, tower, TOWER, 21, APEX + 0.1); covered(s, tower, HOUSE, 13, 17.4); covered(s, low, LEFT, 12, 15.6); covered(s, low, RIGHT, 12, 16.4)
    expect(tower.filter(([u, , w]) => within(TOWER, u, w) > 3).reduce((m, p) => Math.max(m, p[1]), 0)).toBeGreaterThan(APEX - 0.1)
  })
  it('go down into the ground along the whole street', () => { for (const [a, ls, all] of [[TORRE, [TOWER, HOUSE], tower], [LUJAN, [LEFT, RIGHT], low]] as const) for (const l of ls) for (const t of [0.1, 0.5, 0.9]) { const u = l[0][0] + (l[1][0] - l[0][0]) * t, w = l[0][1] + (l[1][1] - l[0][1]) * t; expect(all.filter((p) => Math.abs(within(l, p[0], p[2])) < 0.1).reduce((m, p) => Math.min(m, p[1]), 99)).toBeLessThan(pavement(...at(a, u, w)) - 0.1) } })
  it('have a door like a horseshoe: narrower at its foot than over it', () => {
    expect(HORSE.jamb).toBeLessThan(HORSE.r * 0.9); const [a, b] = [RIGHT[0], RIGHT[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = a[0] + ((b[0] - a[0]) * HORSE.c) / l, w = a[1] + ((b[1] - a[1]) * HORSE.c) / l
    // The rim of the opening at the height of its middle and at its foot.
    const wide = (v0: number, v1: number) => low.filter((p) => p[1] - HORSE.base > v0 && p[1] - HORSE.base < v1 && Math.abs(p[0] - u) < 1.6 && Math.abs(p[2] - w) < 0.35).map((p) => p[0] - u); expect(Math.max(...wide(HORSE.mid - 0.25, HORSE.mid + 0.25))).toBeGreaterThan(HORSE.r - 0.05)
    expect(SPLIT).toBeGreaterThanOrEqual(6)
  })
  it('have lanterns on their walls', () => { expect(thing.lamps.length).toBeGreaterThanOrEqual(3); expect(thing.figures!(pavement).some((f) => f.name === 'escut')).toBe(true) })
})

describe('the house of Cisneros', () => {
  const thing = villa.find((t) => t.name === 'Casa de Cisneros')!; let s: Shape, all: Point[]
  beforeAll(() => { s = new Shape(); thing.build(s, pavement); all = measured(s, CISNEROS, 0) })

  it('stands on its plot, its tower over its wing', () => {
    expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite)).toBe(true); expect(s.corners).toBeGreaterThan(10_000); expect(s.corners).toBeLessThan(70_000)
    covered(s, all, CORNER, 20, TALLEST); covered(s, all, WING, 16, 20.4)
  })
  it('has three round arches at the top of its tower', () => { expect(LOGGIAS).toHaveLength(3); const glass = all.filter((p, i) => s.feel[i * 4 + 3] === STUFF.glass && p[1] > 17 && p[1] < 20 && p[2] > -1); for (const u of LOGGIAS) expect(glass.filter((p) => Math.abs(p[0] - CORNER[0][0] - u) < 0.75).length, `${u}`).toBeGreaterThan(6) })
  it('is joined to the town hall by an arch one can ride under', () => {
    // From wall to wall: the town hall on one side, the house on the other.
    const [n, h] = CROSSING.near, hall = axes(HALL, ...n), own = axes(CISNEROS, ...h); expect(Math.abs(within(BODY, ...hall))).toBeLessThan(0.6); expect(Math.abs(within(WING, ...own))).toBeLessThan(0.6)
    const map: Point[] = Array.from({ length: s.corners }, (_, i) => [s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]] as const), under = (x: number, z: number) => { const t: number[] = []; for (let i = 0; i < s.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => map[s.idx[i + k]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-6) continue; const p = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, q = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (p >= 0 && q >= 0 && p + q <= 1) t.push(p * a[1] + q * b[1] + (1 - p - q) * c[1]) } return Math.min(...t) }
    for (const x of [-690.6, -692, -693.6]) { const z = 343.8, v = under(x, z) - pavement(x, z); expect(v, `${x}`).toBeGreaterThan(3.6); expect(v, `${x}`).toBeLessThan(6) }
    expect(ARCHWAY.r * 2).toBeGreaterThan(4); for (const x of [-687, -692, -697]) expect(field.wall(x, 343.8), `${x}`).toBeGreaterThan(1)
  })
  it('has a door between two columns with lanterns on both sides', () => { expect(thing.lamps.length).toBeGreaterThanOrEqual(3); for (const l of thing.lamps) expect(Math.max(...[CORNER, WING].map((r) => within(r, ...axes(CISNEROS, l.x, l.z))))).toBeGreaterThan(-2.4) })
})

describe('the middle of the square', () => {
  const thing = villa.find((t) => t.name === 'Don Álvaro de Bazán')!, poles = villa.find((t) => t.name.startsWith('poles'))!; let s: Shape, green: Shape
  const beyond = (q: Shape) => { for (let i = 0; i < q.corners; i++) { const d = within(BED, q.pos[i * 3], q.pos[i * 3 + 2]); if (d < -0.06) throw new Error(`${q.pos.slice(i * 3, i * 3 + 3)} lies outside the bed by ${-d}`) } }
  beforeAll(() => { s = new Shape(); thing.build(s, pavement); green = new Shape(); thing.leafy!(green, pavement) })

  it('has the admiral in bronze on his pedestal, facing the Calle Mayor', () => {
    const [f] = thing.figures!(pavement); expect(f.name).toBe('bazan'); expect(f.y).toBeCloseTo(pavement(ADMIRAL.x, ADMIRAL.z) + TOP + 0.1, 3); expect(Math.cos(f.turn)).toBeLessThan(-0.95)
    // The stone reaches up to his feet and down into the ground.
    const own = Array.from({ length: s.corners }, (_, i) => i).filter((i) => Math.hypot(s.pos[i * 3] - ADMIRAL.x, s.pos[i * 3 + 2] - ADMIRAL.z) < 2.65).map((i) => s.pos[i * 3 + 1]); expect(own.reduce((m, y) => Math.max(m, y), -99)).toBeCloseTo(f.y - 0.1, 2); expect(own.reduce((m, y) => Math.min(m, y), 99)).toBeLessThan(pavement(ADMIRAL.x, ADMIRAL.z) - 0.4)
  })
  it('has hedges and flowers in its bed, and none beside it', () => {
    expect(s.pos.every(Number.isFinite) && green.pos.every(Number.isFinite)).toBe(true); expect(s.corners).toBeLessThan(40_000); expect(green.corners).toBeGreaterThan(3000); expect(green.corners).toBeLessThan(40_000); beyond(s); beyond(green)
    for (const p of CONES) expect(within(BED, ...at(PLOT, ...p))).toBeGreaterThan(0.4)
    const red = Array.from({ length: green.corners }, (_, i) => green.tone.slice(i * 3, i * 3 + 3)).filter(([r, g]) => r > g * 4).length; expect(red).toBeGreaterThan(300)
  })
  it('lets nobody ride through the flowers, and everybody round them', () => {
    const stopped = (x: number, z: number) => villa.some((t) => t.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.32)) || field.wall(x, z) < 0.32
    BED.forEach((a, i) => { const b = BED[(i + 1) % 4]; for (let t = 0; t <= 1; t += 0.05) expect(stopped(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)).toBe(true) })
    // From the Calle Mayor beside the poles into the square, round the bed, and out under the bridge.
    const step = 0.4, seen = new Set<string>(), queue: Spot[] = [[-664, 284]], reached = (x: number, z: number) => [...seen].some((k) => { const [i, j] = k.split(' ').map(Number); return Math.hypot(i * step - x, j * step - z) < 1 })
    while (queue.length) { const [x, z] = queue.pop()!, k = `${Math.round(x / step)} ${Math.round(z / step)}`; if (seen.has(k) || x < -712 || x > -648 || z < 280 || z > 352 || stopped(Math.round(x / step) * step, Math.round(z / step) * step)) continue; seen.add(k); for (const [a, b] of [[step, 0], [-step, 0], [0, step], [0, -step]]) queue.push([x + a, z + b]) }
    for (const [x, z] of [[-682, 325], [-661, 325], [-671, 337], [-692, 343.8], [-700, 343.8]]) expect(reached(x, z), `${x}, ${z}`).toBe(true)
    expect(reached(-671, 322)).toBe(false)
  })
  it('has poles and posts of stone beside the Calle Mayor, off the road, and visitors where they stand free', () => {
    expect(POLES).toHaveLength(7); for (const [x, z] of [...POLES, ...STONES]) { expect(field.road(x, z), `${x}, ${z}`).toBeLessThan(-0.6); expect(field.wall(x, z), `${x}, ${z}`).toBeGreaterThan(0.5) }
    const q = new Shape(); poles.build(q, pavement); expect(q.pos.every(Number.isFinite)).toBe(true)
    for (const { x, z } of thing.tours!) { expect(field.wall(x, z), `${x}, ${z}`).toBeGreaterThan(2); expect(within(BED, x, z)).toBeLessThan(-1.5) }
  })
})
