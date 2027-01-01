import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { netting } from '../src/city/beyond'
import { within } from '../src/city/espana/planting'
import { Floor } from '../src/city/floor'
import { about, along, ASCENT, beside, BEYOND, BOATHOUSE, COURT, FELIPE, FLOOR, FRONT, LANDING, LOW, MONUMENT, MURILLO, POND, RAMP, rising, RISES, ROUND, SHORE, SIDES, SPAIN, STELE, STEPS, TERRACE, UPPER, WALK, WALKED, WATER } from '../src/city/retiro/places'
import { LINES } from '../src/city/retiro/fence'
import { retiro } from '../src/city/retiro'
import { LONG, MOORED, ROWED, STAGE } from '../src/city/retiro/pond'
import { divided, turned, type Spot } from '../src/city/thing'
import { ground, land, town } from './town'

const floor = new Floor(ground(), land), SLAB = 2, LAWN = 4, SAND = 5, WET = 6, SOIL = 14
const tag = (x: number, z: number) => { floor.at(x, z); return floor.tag }
const inside = (line: readonly Spot[], x: number, z: number) => within([...line], x, z)
/** Heights along a line, a wheel's width apart. */
const ridden = (line: Spot[]) => line.slice(1).flatMap(([x, z], i) => { const [a, b] = line[i], n = Math.ceil(Math.hypot(x - a, z - b) / 0.25); return Array.from({ length: n }, (_, k) => floor.at(a + ((x - a) * k) / n, b + ((z - b) * k) / n)) })

describe('the places of the Retiro', () => {
  it('are written down alike for the build of the city', () => {
    const py = readFileSync('tools/city/retiro.py', 'utf8')
    for (const n of [WALK.x, WALK.z, WALK.turn, WATER, SHORE, WALKED, ...POND.flat(), ...Object.values(BEYOND), ...BOATHOUSE.flat(), MONUMENT.x, MONUMENT.z, -16.2, FLOOR, STEPS.in, STEPS.out, STEPS.fan, ...RISES.flat(), ROUND.x, ROUND.z, ...Object.values(RAMP), LANDING, ...Object.values(UPPER), ...Object.values(TERRACE), ...[COURT, FRONT, ASCENT, ...SIDES].flatMap((b) => Object.values(b)), LOW, ...STELE]) expect(py, `${n}`).toContain(`${n}`)
  })
  it('lead along the walk of the statues and back', () => { for (const [u, w] of [[0, 0], [100, -8], [-140, 9]] as const) { const [a, b] = beside(...along(u, w)); expect(a).toBeCloseTo(u, 6); expect(b).toBeCloseTo(w, 6) } })
})

const things = retiro(town, (x, z) => floor.at(x, z)), posts = things.flatMap((t) => t.posts)
/** How much room there is for a wheel at a place. */
const free = (x: number, z: number) => Math.min(...posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r))

describe('the railing and its gates', () => {
  it('keeps the park and the street apart', () => { for (const line of LINES) for (const [x, z] of divided(line, 0.4)) expect(free(x, z), `${x}, ${z}`).toBeLessThan(0.15) })
  it('lets one ride in under the name of the park, beside it, under the arms of Felipe IV, and by the Puerta de Murillo', () => {
    for (const [gate, u] of [[SPAIN, 0], [SPAIN, -4.5], [SPAIN, 4.5], [FELIPE, 0], [MURILLO, 0]] as const) for (let w = -4; w <= 4; w += 0.5) expect(free(...turned(gate, u, w)), `${gate.z}, ${u}, ${w}`).toBeGreaterThan(0.5)
  })
})

describe('the great pond', () => {
  it('is water as far as it can be seen, level, a little below the walk about it', () => {
    for (const [x, z] of [[1476, 6], [1485, 20], [1495, 60], [1499, 90], [1520, 100], [1600, 60], [1560, 230], [1660, 200]]) { expect(tag(x, z), `${x}, ${z}`).toBe(WET); expect(floor.at(x, z), `${x}, ${z}`).toBeCloseTo(WATER, 1) }
    expect(SHORE - WATER).toBeGreaterThan(0.4)
  })
  it('has a walk of sand along it, on which nothing lies in the way', () => {
    for (let z = 5; z < 250; z += 7) { const x = POND[0][0] + ((z - POND[0][1]) / (POND[3][1] - POND[0][1])) * (POND[3][0] - POND[0][0]) - 5; expect(tag(x, z), `${x}, ${z}`).toBe(SAND); expect(Math.abs(floor.at(x, z) - SHORE), `${x}, ${z}`).toBeLessThan(0.45) }
  })
  it('has its landing stage the right way round: boats on the water, the house behind it on land', () => {
    for (const { x, z } of [...MOORED, ...ROWED]) expect(tag(x, z), `boat at ${x}, ${z}`).toBe(WET)
    for (const u of [-LONG, -6, 6, LONG]) for (const w of [-9.5, -5.2]) expect(tag(...turned(STAGE, u, w)), `house at ${u}, ${w}`).not.toBe(WET)
  })
  it('ends in the east at the floor of the monument', () => {
    for (const [a, r] of [[0, 0], [0, 28], [90, 27], [-90, 27], [180, 21]]) { expect(tag(...about(a, r)), `${a}, ${r}`).toBe(SLAB); expect(floor.at(...about(a, r))).toBeCloseTo(FLOOR, 1) }
    expect(tag(...about(180, 26))).toBe(WET); expect(tag(...about(180, 60))).toBe(WET)
  })
  it('is never covered by the bare land', () => { for (let x = 1465; x < 1500; x += 2) for (let z = 0; z < 100; z += 2) expect(land.at(x, z) - floor.at(x, z), `${x}, ${z}`).toBeLessThan(0.02) })
  it('is left out of the scenery beyond the edge, which goes on about it', () => {
    const rim = JSON.parse(readFileSync('public/city/rim.json', 'utf8'))
    expect(rim.hole).toEqual(Object.values(BEYOND))
    const cells = (hole?: number[]) => netting(rim.xs, rim.zs, 3000, 1800, hole).length / 6
    expect(cells() - cells(rim.hole)).toBe(((BEYOND.x1 - BEYOND.x0) * (BEYOND.z1 - BEYOND.z0)) / 625)
  })
})

describe('the walk of the statues', () => {
  it('is sand from the gate to the pond, on both sides of its beds', () => { for (let u = -156; u < 144; u += 3) for (const w of [-8.4, 8.4]) expect(tag(...along(u, w)), `${u}, ${w}`).toBe(SAND) })
  it('has four beds of box with scrolls and rounds, and fourteen kings and queens beside them', () => {
    const { frames, scrolls, shapes, statues } = town.park
    expect(frames).toHaveLength(4); expect(scrolls.length).toBeGreaterThan(40); expect(shapes.length).toBeGreaterThan(20); expect(statues).toHaveLength(14)
    for (const [x, z] of statues) { const [, w] = beside(x, z); expect(Math.abs(w)).toBeGreaterThan(6.5); expect(Math.abs(w)).toBeLessThan(11); expect(tag(x, z), `${x}, ${z}`).toBe(SAND) }
  })
  it('runs between rows of chestnuts, no tree on it', () => {
    const near = town.trees.map((t) => ({ t, at: beside(t[0], t[1]) })).filter(({ at: [u, w] }) => Math.abs(u) < 140 && Math.abs(w) < 20)
    expect(near.length).toBeGreaterThan(130)
    for (const { t, at: [, w] } of near) { expect(Math.abs(w), `${t}`).toBeGreaterThan(11); expect(t[2]).toBe(14) }
  })
})

describe('the ground of the Parterre', () => {
  const { borders, lawns, pools, outline } = town.park
  it('rises gently from the street, and holds the land back in the north, south and east', () => {
    for (const x of [1200, 1245, 1290, 1318]) { expect(floor.at(x, 276)).toBeCloseTo(rising(x), 0); for (const [a, b] of [[270, 262], [370, 377]]) expect(floor.at(x, b) - floor.at(x, a), `${x}, ${b}`).toBeGreaterThan(0.6) }
    expect(floor.at(1384, 300) - floor.at(1360, 306)).toBeGreaterThan(3)
  })
  it('has a way for wheels from the gate through the sunken court and up the ramps to the walks above, no step of it higher than a kerb', () => {
    const round = (a: number): Spot => { const r = (RAMP.in + RAMP.out) / 2, t = (a * Math.PI) / 180; return [ROUND.x + r * Math.cos(t), ROUND.z + r * Math.sin(t)] }
    for (const e of [-1, 1]) {
      const up = Array.from({ length: 18 }, (_, i) => round(e * (84 - i * 4.4)))
      const way = ridden([[1172, 322], [1178, 322], [1186, 322], [1198, 322 + e * 6], [1296, 322 + e * 6], [1313, 322 + e * 20], [1340, 318 + e * 30], ...up, [1377.5, 318], [1383, 318], [1390, 318]])
      way.slice(1).forEach((h, i) => expect(Math.abs(h - way[i]), `${e}, ${i}: ${way[i]} to ${h}`).toBeLessThan(0.13))
      expect(way[way.length - 1] - way[0]).toBeGreaterThan(7)
    }
    expect(floor.at((COURT.x0 + COURT.x1) / 2, 322)).toBeCloseTo(LOW, 1)
  })
  it('is never covered by the bare land', () => { for (let x = 1184; x < 1380; x += 3) for (let z = 268; z < 374; z += 3) if (inside(outline, x, z) > 1) expect(land.at(x, z) - floor.at(x, z), `${x}, ${z}`).toBeLessThan(0.02) })
  it('has borders of flowers about its lawns, pools between them, and sand to walk on', () => {
    expect(borders.length).toBeGreaterThan(18); expect(lawns).toHaveLength(5); expect(pools).toHaveLength(2)
    for (const p of pools) { const [x, z] = [0, 1].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length); expect(tag(x, z)).toBe(WET); expect(floor.at(x, z) - rising(x)).toBeLessThan(0.35) }
    for (const [x, z] of [[1210, 295], [1210, 346], [1283, 295], [1283, 346], [1222, 321], [1265, 270]]) expect(tag(x, z), `${x}, ${z}`).toBe(LAWN)
    for (const [x, z] of [[1245, 312], [1296, 313], [1313, 300], [1313, 340], [1330, 290], [1370, 300]]) expect(tag(x, z), `${x}, ${z}`).toBe(SAND)
    for (const [x, z] of [[STELE[0] - 3, STELE[1]], [1183.6, 290]]) expect(tag(x, z), `${x}, ${z}`).toBe(SOIL)
  })
  it('has no trees but four old ones', () => { expect(town.trees.filter(([x, z]) => x > 1183 && inside(outline, x, z) > 0)).toHaveLength(4) })
})

describe('the lawns of the park', () => {
  it('are those of the street map, with sand between them', () => {
    for (const [x, z] of [[1226, 126], [1340, 0], [1300, 410], [1230, 460]]) expect(tag(x, z), `${x}, ${z}`).toBe(LAWN)
    for (const [x, z] of [[1264, 96], [1290, 206], [1410, 318], [1440, 318]]) expect(tag(x, z), `${x}, ${z}`).toBe(SAND)
  })
})

describe('what stands in the Parterre', () => {
  const ramp = (e: number) => Array.from({ length: 18 }, (_, i): Spot => { const a = (e * (84 - i * 4.4) * Math.PI) / 180, r = (RAMP.in + RAMP.out) / 2; return [ROUND.x + r * Math.cos(a), ROUND.z + r * Math.sin(a)] })
  it('leaves the ways open: from the gate along the lawns in the middle, past the stone of the writer, up both ramps to the walks above', () => {
    for (const e of [-1, 1]) for (const [x, z] of divided([[1174, 322], [1186, 322], [1198, 321.5 + e * 5.5], [1296, 320 + e * 5], [1311, 319.8 + e * 5], [1314, 319.5 + e * 7], [1332.7, 318.5 + e * 7], [1332.7, 318.5 + e * 26], [1334.5, 318.5 + e * 30], [1342, 318.3 + e * 30.5], ...ramp(e), [1376, 318], [1386, 318]], 0.5)) expect(free(x, z), `${x}, ${z}`).toBeGreaterThan(0.45)
  })
  it('leaves a way round both pools and between the beds to the sides', () => {
    for (const line of [[[1245, 274], [1244.6, 284.5]], [[1245, 313], [1245.2, 304.4]], [[1245.5, 327], [1246, 335.5]], [[1246, 363], [1246.2, 355]], [[1194, 276.9], [1229, 290]], [[1194, 315], [1231, 301]]] as Spot[][]) for (const [x, z] of divided(line, 0.5)) expect(free(x, z), `${x}, ${z}`).toBeGreaterThan(0.45)
  })
  it('keeps wheels from falling off its walls and into its pools', () => {
    for (const [x, z] of divided([[1190, 269], [1349.6, 266.4]], 0.5)) expect(Math.min(free(x, z), free(x, z - 0.3))).toBeLessThan(0.3)
    for (const pool of town.park.pools) for (const [x, z] of divided([...pool, pool[0]], 0.4)) expect(free(x, z), `${x}, ${z}`).toBeLessThan(0.2)
  })
  it('has its benches and lamps on sand or slabs, clear of the beds and of each other', () => {
    const own = things.find((t) => t.name === 'lamps and benches of the Parterre')!
    for (const { x, z } of own.room) { expect([SAND, SLAB], `${x}, ${z}: ${tag(x, z)}`).toContain(tag(x, z)); expect(own.room.filter((o) => Math.hypot(o.x - x, o.z - z) < 1.9), `${x}, ${z}`).toHaveLength(1) }
  })
  it('grows its cones in the borders of flowers', () => {
    const cones = things.find((t) => t.name === 'box and yew of the Parterre')!.room
    expect(cones.length).toBeGreaterThan(150); expect(cones.length).toBeLessThan(330)
    for (const { x, z } of cones) expect(tag(x, z), `${x}, ${z}`).toBe(SOIL)
  })
  it('raises a terrace beside the court behind the gate, with steps down into it', () => {
    for (const z of [310, 335]) expect(floor.at(1176, z) - LOW, `${z}`).toBeGreaterThan(0.6)
    for (const { x0, x1, z0, z1 } of SIDES) { const x = (x0 + x1) / 2, out = z0 < 320 ? z0 : z1, into = z0 < 320 ? z1 : z0; expect(floor.at(x, out) - floor.at(x, into)).toBeGreaterThan(0.6) }
  })
})

describe('the sights of the Retiro', () => {
  it('are found where one can ride to', () => {
    const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }
    for (const name of ['Parterre del Retiro', 'Paseo de las Estatuas', 'Estanque Grande del Retiro']) { const s = sights.find((q) => q.name === name)!; expect(s, name).toBeTruthy(); expect(s.x).toBeLessThan(1488); expect(divided([[s.x - s.near * 0.6, s.z], [s.x, s.z]], 1).some(([x, z]) => x < 1487 && free(x, z) > 0.6), name).toBe(true) }
  })
})
