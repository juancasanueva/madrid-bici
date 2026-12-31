import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { Crowd } from '../src/city/crowd'
import { aboveGround, apart, beneath, crossed, deck, lifted, passes, reached, ridden, rooted, tier, tierAt } from '../src/city/levels'
import { Floor } from '../src/city/floor'
import type { Pole } from '../src/city/props'
import { Roads } from '../src/city/roads'
import { Traffic } from '../src/city/traffic'
import { Bike } from '../src/ride/bike'
import { Shape } from '../src/city/shape'
import { Streets } from '../src/city/streets'
import { bridge } from '../src/city/viaduct'
import { SLAB } from '../src/city/viaduct/arches'
import { HALOS, PLACES } from '../src/city/viaduct/lamps'
import { ARCHES, at, BRIDGE, EDGE, ENDS, HALF, HIGH, LAMPS, OPEN, OUT, own, PATHS, RAIL, RIBS, ROAD, TOWERS, WALK } from '../src/city/viaduct/places'
import { measured, near, highest } from './solid'
import { field, ground, land, town } from './town'

const floor = new Floor(ground(), land)
/** How high somebody is who goes along a street. */
const stands = (x: number, z: number, up: boolean) => (tier(x, z, up) > 0 ? deck.floor(x, z) : floor.at(x, z))
const over = town.streets.filter((s) => s.u)

test('two streets go over the bridge, one each way, and nothing joins them with what drives below', () => {
  expect(over).toHaveLength(2)
  expect(new Set(over.map((s) => town.names[s.n]))).toEqual(new Set(['Calle de Bailén']))
  const nodes = new Set(over.flatMap((s) => s.i)), below = town.streets.filter((s) => town.names[s.n] === 'Calle de Segovia')
  expect(below.length).toBeGreaterThan(0)
  for (const s of below) for (const i of s.i) expect(nodes.has(i)).toBe(false)
})

test('the street runs level across the valley', () => {
  for (const w of [-8.5, -3.2, 3.2, 8.5]) {
    let last = NaN
    for (let u = -130; u <= 120; u += 0.5) {
      const [x, z] = at(u, w), y = stands(x, z, true)
      if (u > -112 && u < 104) expect(Math.abs(y - HIGH), `${u},${w}`).toBeLessThan(0.45)
      // Neither a step nor a climb where the street comes onto the bridge.
      if (!Number.isNaN(last)) expect(Math.abs(y - last), `${u},${w}`).toBeLessThan(0.16)
      last = y
    }
  }
})

test('under it the valley lies as deep as it is', () => {
  const [x, z] = at(0, 0)
  expect(HIGH - stands(x, z, false)).toBeGreaterThan(21.5)
  // Everywhere under the arches there is room for whoever walks there.
  for (let u = OPEN[0] + 0.5; u < OPEN[1]; u += 2) for (let w = -9.5; w < 10; w += 1.9) expect(HIGH - stands(...at(u, w), false), `${u},${w}`).toBeGreaterThan(5)
})

test('the Calle de Segovia goes through beneath, and nothing of the other street lies in the valley', () => {
  let road = 0
  for (let u = -40; u < 42; u += 0.5) {
    const [x, z] = at(u, 0)
    if (field.road(x, z) > 0) { road += 0.5; expect(Math.abs(u), `${u}`).toBeLessThan(9) }
  }
  expect(road).toBeGreaterThan(5.5)
})

test('carriageway and pavement go on from the street onto the bridge without a jog', () => {
  for (const [end, way] of [[OPEN[0], -1], [OPEN[1], 1]] as const) for (const side of [-1, 1]) for (let d = 0.75; d < 10; d += 0.5) {
    expect(floor.at(...at(end + way * d, side * (ROAD - 0.2))), `${end},${d}`).toBeCloseTo(HIGH, 1)
    expect(floor.at(...at(end + way * d, side * (ROAD + 0.2))), `${end},${d}`).toBeCloseTo(HIGH + 0.13, 1)
    // The field of the city is a little coarse, but it knows the same kerb.
    expect(field.road(...at(end + way * d, side * (ROAD - 0.8)))).toBeGreaterThan(0); expect(field.road(...at(end + way * d, side * (ROAD + 0.9)))).toBeLessThan(0)
  }
})

test('who is on the bridge and who is under it never meet; before it and beside it there is one street', () => {
  const [x, z] = at(-10, 3)
  expect(tier(x, z, true)).toBe(1); expect(tier(x, z)).toBe(-1); expect(apart(1, -1)).toBe(true); expect(apart(1, 1)).toBe(false); expect(apart(0, -1)).toBe(false); expect(apart()).toBe(false)
  expect(tierAt(x, z, HIGH)).toBe(1); expect(tierAt(x, z, -24)).toBe(-1)
  expect(crossed(...at(OPEN[0] - 1, 0))).toBe(false); expect(crossed(...at(0, HALF + 1))).toBe(false); expect(crossed(...at(-17.6, HALF + 1))).toBe(true)
  // At its solid ends one is on the bridge, whoever comes from below stands before its walls.
  expect(tierAt(...at(ENDS[0] + 2, 0), HIGH)).toBe(1); expect(tierAt(...at(-95, 0), HIGH)).toBe(0)
})

test('the parapet keeps wheels on the bridge, the balconies on the towers are open to them', () => {
  expect(deck.wall(...at(0, 0))).toBeGreaterThan(9)
  expect(deck.wall(...at(0, 9.4))).toBeLessThan(0.1)
  expect(deck.wall(...at(-17.65, 10.4))).toBeGreaterThan(1)
  expect(deck.wall(...at(-17.65, 12.2))).toBeLessThan(0)
  expect(deck.road(...at(5, 0))).toBeCloseTo(ROAD); expect(deck.road(...at(5, 8))).toBeLessThan(0)
  const [u, w] = own(...at(12.3, -4.5))
  expect(u).toBeCloseTo(12.3); expect(w).toBeCloseTo(-4.5)
})

test('no lamp, tree or bench of the valley stands where the bridge is', () => {
  for (const [name, list] of [['tree', town.trees], ['lamp', town.lamps], ['bench', town.benches], ['bin', town.bins]] as const) for (const [x, z] of list) { const [u, w] = own(x, z); expect(Math.abs(w) < HALF && u > ENDS[0] && u < ENDS[1], `${name} ${u},${w}`).toBe(false) }
})

const world = (posts: Pole[] = []) => ridden({ floor: (x, z) => floor.at(x, z), wall: (x, z) => field.wall(x, z), road: (x, z) => field.road(x, z) }, () => posts)
/** Rides from one place of the bridge towards another, wherever that leads. */
function ride(from: [number, number], to: [number, number], high: number | undefined, seconds: number, posts: Pole[] = []) {
  const bike = new Bike(world(posts)), [x, z] = at(...from), [a, b] = at(...to)
  bike.place(x, z, Math.atan2(a - x, -(b - z)), high)
  const heights: number[] = []
  for (let t = 0; t < seconds; t += 1 / 60) { bike.step(1 / 60, { go: 1, brake: 0, steer: 0, sprint: true }); heights.push(bike.y) }
  const [u, w] = own(bike.x, bike.z)
  return { u, w, bike, heights }
}

test('one rides over the bridge from street to street without going down', () => {
  const { u, heights } = ride([-110, 4], [110, 4], undefined, 24)
  expect(u).toBeGreaterThan(80)
  for (const y of heights) expect(Math.abs(y - HIGH)).toBeLessThan(0.5)
})

test('one rides through under the arch along the Calle de Segovia', () => {
  const { w, heights } = ride([1, -70], [1, 70], undefined, 16)
  expect(w).toBeGreaterThan(25)
  expect(Math.max(...heights)).toBeLessThan(HIGH - 15)
})

test('neither the parapet nor the walls of the bridge let a bicycle through', () => {
  const above = ride([-40, 0], [-30, 20], HIGH, 8)
  expect(Math.abs(above.w)).toBeLessThan(9.44); expect(above.bike.y).toBeCloseTo(HIGH, 0)
  // At its solid ends, too.
  expect(Math.abs(ride([-66, 0], [-60, 14], HIGH, 8).w)).toBeLessThan(9.44)
  // Down in the valley one stands before the towers and before the end of the bridge.
  expect(ride([8, 2.9], [30, 2.9], undefined, 8).u).toBeLessThan(15.2)
  // Between two feet there is a way.
  expect(ride([8, 5.8], [30, 5.8], undefined, 8).u).toBeGreaterThan(21)
  const end = ride([30, 4], [80, 4], undefined, 10)
  expect(end.u).toBeLessThan(54); expect(end.bike.y).toBeLessThan(HIGH - 4)
})

test('what stands in the valley stops nobody on the bridge, and the other way round', () => {
  const [x, z] = at(0, 4), post = (of: -1 | 1): Pole[] => [{ x, z, r: 0.6, at: of }]
  expect(ride([-30, 4], [30, 4], HIGH, 8, post(-1)).u).toBeGreaterThan(12)
  expect(ride([-30, 4], [30, 4], HIGH, 8, post(1)).u).toBeLessThan(12)
  expect(world(post(1)).posts(x, z, -24)).toHaveLength(0); expect(world(post(1)).posts(x, z, HIGH)).toHaveLength(1)
})

test('lamps, trees and all else that stands in the valley stand down there, for riders above and below', () => {
  // As the game knows them: where they are, and nothing of the bridge.
  const lone = [...town.lamps, ...town.trees, ...town.bins, ...[[5.2, 3.8], [3.5, -7.8], [4, 7.9], [4.1, 9.7]].map(([u, w]) => at(u, w))].map(([x, z]): Pole => ({ x, z, r: 0.35 })), poles = rooted(lone, (x, z) => floor.at(x, z))
  const under = poles.filter((p) => crossed(p.x, p.z))
  expect(under.length).toBeGreaterThan(1); for (const p of under) expect(p.at).toBe(-1)
  // Right beside it, too, where wheels on the bridge reach over the edge.
  expect(rooted([{ x: at(5, 10.4)[0], z: at(5, 10.4)[1], r: 0.6 }], (x, z) => floor.at(x, z))[0].at).toBe(-1)
  for (const p of under) { const [u, w] = own(p.x, p.z); expect(ride([u - 9, w], [u + 9, w], HIGH, 6, poles.filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < 1)).u, `${u},${w}`).toBeGreaterThan(u + 3) }
  // Whoever rides below runs into it; what belongs to the bridge stays on it, and all others are met as ever.
  const [u, w] = [5.2, 3.8], [x, z] = at(u, w)
  expect(world(poles).posts(x, z, floor.at(x, z)).some((p) => p.x === x && p.z === z)).toBe(true)
  expect(rooted([{ x, z, r: 0.2, at: 1 }], (a, b) => floor.at(a, b))[0].at).toBe(1)
  for (const p of poles) if (Math.abs(own(p.x, p.z)[1]) > 16) expect(p.at).toBeUndefined()
  for (const spot of [at(-60, 8), at(-90, 8), at(64, -8)]) expect(rooted([{ x: spot[0], z: spot[1], r: 0.2 }], (a, b) => floor.at(a, b))[0].at).toBeUndefined()
})

test('who walks over the bridge stays on it and on the pavement before it and behind it', () => {
  const plain = { wall: (x: number, z: number) => field.wall(x, z), road: (x: number, z: number) => field.road(x, z), firm: (x: number, z: number) => { floor.at(x, z); return [2, 3, 8].includes(floor.tag) } }
  const height = (x: number, z: number) => (crossed(x, z) ? deck.floor(x, z) : floor.at(x, z))
  for (const [u, w] of [[0, 0], [-60, 0]] as const) {
    const crowd = new Crowd({ walks: PATHS, places: [], crossings: [], ground: aboveGround(plain), poles: [], lively: () => 0.16 }, Array.from({ length: 40 }, (_, i) => 1.1 + (i % 7) * 0.06), 6), [x, z] = at(u, w)
    crowd.settle({ x, z })
    let most = 0, far = 0, longest = 0
    const was = crowd.walkers.map(() => ({ x: 0, z: 0, i: 0 }))
    for (let i = 0; i < 30 * 150; i++) {
      crowd.step(1 / 30, i / 30, { x, z, heading: 0, speed: 0 }, { x, z }, [])
      if (i % 5) continue
      let deck_ = 0
      for (const [k, o] of crowd.walkers.entries()) if (o.x < 9e4) {
        const [a, b] = own(o.x, o.z), q = was[k]
        // Nobody treads on the spot, either.
        if (Math.hypot(o.x - q.x, o.z - q.z) > 1.2) was[k] = { x: o.x, z: o.z, i }
        longest = Math.max(longest, i - was[k].i)
        expect(Math.abs(height(o.x, o.z) - WALK), `${a},${b}`).toBeLessThan(0.45); expect(Math.abs(b), `${a},${b}`).toBeLessThan(OUT); expect(deck.road(o.x, o.z), `${a},${b}`).toBeLessThan(0.3)
        far = Math.max(far, Math.abs(a)); if (crossed(o.x, o.z)) deck_++
      }
      most = Math.max(most, deck_)
    }
    expect(most, `${u}`).toBeGreaterThan(7); expect(far).toBeLessThan(100); expect(longest / 30).toBeLessThan(15)
  }
})

test('no way of those who walk leads through the walls of the bridge, up or down', () => {
  let close = 0
  for (const line of town.walks) for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5))
    let last = NaN
    for (let k = 0; k <= n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n, [u, w] = own(x, z)
      if (Math.abs(w) > 30 || u < -100 || u > 100) { last = NaN; continue }
      close++
      // Nor onto its solid ends, where only those walk who go over it.
      if (u < OPEN[0] || u > OPEN[1]) expect(beneath(x, z), `${u.toFixed(1)},${w.toFixed(1)}`).toBeGreaterThan(0.4)
      const y = floor.at(x, z)
      if (!Number.isNaN(last)) expect(Math.abs(y - last), `${u.toFixed(1)},${w.toFixed(1)}`).toBeLessThan(0.9)
      last = y
    }
  }
  expect(close).toBeGreaterThan(100)
})

test('a car in the valley neither waits for who rides above it, nor one above for who rides below', () => {
  const below = { up: false }, up = { up: true }, car = (u: number, w: number, lane: { up: boolean }) => { const [x, z] = at(u, w); return { x, z, lane } }
  for (const w of [-60, -30, -13, -10.5, 0, 10.5, 14, 40]) { expect(passes(1, car(0, w, below)), `${w}`).toBe(true); expect(passes(-1, car(0, w, below)), `${w}`).toBe(false) }
  // On the street before the bridge and behind it cars are up there already, whatever their lane is called.
  for (const u of [-100, -72, -60, 60, 90]) { expect(passes(1, car(u, 3, below)), `${u}`).toBe(false); expect(passes(-1, car(u, 3, below)), `${u}`).toBe(true) }
  expect(passes(1, car(10, 3, up))).toBe(false); expect(passes(-1, car(10, 3, up))).toBe(true); expect(passes(0, car(10, 30, below))).toBe(false)

  // Somebody stands at the parapet right over the lane of the Calle de Segovia: the car comes through all the same.
  const roads = new Roads(town.streets, town.signals), lane = roads.lanes.find((l) => { const [a, b] = [0, l.long - 8].map((s) => roads.at(l, s)); return !l.up && !crossed(a.x, a.z) && crossed(b.x, b.z) })!
  const comes = (of: -1 | 1) => {
    const traffic = new Traffic(new Roads(town.streets, town.signals), ['sedan'], () => 4.4, 5), [c] = traffic.cars, on = traffic.roads.lanes[roads.lanes.indexOf(lane)], spots: [number, number][] = []
    for (let s = 0; s < lane.long; s += 0.5) { const p = roads.at(lane, s); spots.push([p.x, p.z]) }
    const i = spots.findIndex((p) => crossed(...p)), [x, z] = spots[i + 2]
    traffic.put(c, on, Math.max(i * 0.5 - 26, 1)); c.v = 8
    let least = 1e9, slowest = 1e9
    for (let k = 0; k < 150; k++) { traffic.step(1 / 30, k / 30, [{ x, z, heading: 0, speed: 0, at: of }], { x, z }); const d = Math.hypot(c.x - x, c.z - z); least = Math.min(least, d); if (d < 25) slowest = Math.min(slowest, c.v) }
    return { least, slowest }
  }
  expect(comes(1).least).toBeLessThan(1); expect(comes(1).slowest).toBeGreaterThan(3); expect(comes(-1).least).toBeGreaterThan(1.5)
})

test('a car beside the bridge or before its end wall is known to be below or above, not both', () => {
  // The bonnet of one just coming out from under the edge, and one above right over the wall.
  for (const w of [10.2, -10.6, 12, -15]) expect(tier(...at(3, w)), `${w}`).toBe(-1)
  expect(tier(...at(OPEN[0] - 1.5, 3), true)).toBe(1); expect(tier(...at(OPEN[1] + 1.5, 3), true)).toBe(1)
  // On the street over the solid ends one meets everybody who comes along it.
  for (const u of [-60, -54, 56, 70]) expect(tier(...at(u, 3)), `${u}`).toBe(0)
  expect(tier(...at(3, 30))).toBe(0); expect(tier(...at(-95, 3))).toBe(0)
})

test('the street one is on is known by its height, for its name and for setting out anew', () => {
  const streets = new Streets(town.names, town.streets), low = floor.at(...at(1, 2))
  for (const w of [-4, 0, 2, 6]) {
    const [x, z] = at(1, w)
    expect(streets.label(x, z, 0, reached(x, z, HIGH))[0], `${w}`).toBe('Calle de Bailén'); expect(streets.label(x, z, 0, reached(x, z, low))[0], `${w}`).toBe('Calle de Segovia')
    // Whoever sets out anew does so on the street they were on.
    const wide = (y: number) => streets.near(x, z, (s) => s.w > 3 && reached(x, z, y)(s))!
    expect(streets.list[wide(HIGH).street].u, `${w}`).toBe(1); expect(streets.list[wide(low).street].u, `${w}`).toBeUndefined()
  }
  // From the slope beside the bridge, too, nobody is put up there.
  const [x, z] = at(-30, 18); expect(streets.list[streets.near(x, z, (s) => s.w > 3 && reached(x, z, floor.at(x, z))(s))!.street].u).toBeUndefined()
  // Where the bridge ends the street goes on, and one stays where one is.
  for (const [u, w] of [[78, 3.3], [79, -3.2], [-72, 3.3], [-69, -3.2], [69, 3.2], [-50, 3.2], [100, 3.2]]) { const [a, b] = at(u, w), s = streets.near(a, b, (s) => s.w > 3 && reached(a, b, HIGH)(s))!; expect(Math.hypot(s.x - a, s.z - b), `${u},${w}`).toBeLessThan(1.5); expect(streets.label(a, b, 0, reached(a, b, HIGH))[0]).toBe('Calle de Bailén') }
  // High on the slope behind its end wall one is not on the bridge either.
  { const [a, b] = at(-66, 12), y = floor.at(a, b); expect(y).toBeGreaterThan(-6); expect(tierAt(a, b, y)).toBe(0); expect(streets.label(a, b, 0, reached(a, b, y))[0]).toBe('Cuesta de Ramón'); expect(streets.list[streets.near(a, b, (s) => s.w > 3 && reached(a, b, y)(s))!.street].u).toBeUndefined(); expect(world().wall(a, b, y)).toBeGreaterThan(0); expect(world().wall(...at(-66, 9.8), y)).toBeLessThan(0) }
  // Before the bridge both the street and the bridge are there to go on.
  const [a, b] = at(-80, 3); expect(streets.label(a, b, 0, reached(a, b, HIGH))[0]).toBe('Calle de Bailén')
  expect(streets.label(...at(1, 2), 0)).toHaveLength(2)
})

test('the parapet goes on as far as the ground beside the street lies lower', () => {
  for (let u = -110; u < 104; u += 0.5) for (const side of [-1, 1]) {
    if (TOWERS.some(([a, b]) => u > a - 1 && u < b + 1)) continue
    if (u > RAIL[0] && u < RAIL[1]) { expect(world().wall(...at(u, side * EDGE.w), HIGH), `${u},${side}`).toBeLessThan(0.05); continue }
    const out = at(u, side * 10.6)
    if (field.wall(...at(u, side * 10)) > 0.35) expect(HIGH - floor.at(...out), `${u},${side}`).toBeLessThan(0.62)
  }
})

test('cars drive over the bridge, and none of them brakes for who rides beneath it', () => {
  const roads = new Roads(town.streets, town.signals), lanes = roads.lanes.filter((l) => l.up)
  expect(lanes.length).toBeGreaterThan(3)
  // They keep to the carriageway all the way across.
  for (const l of lanes) for (let i = 0; i < l.pts.length; i += 2) if (crossed(l.pts[i], l.pts[i + 1])) expect(deck.road(l.pts[i], l.pts[i + 1])).toBeGreaterThan(0.95)
  const lane = lanes.find((l) => l.long > 90)!, [x, z] = at(0, own(lane.pts[0], lane.pts[1])[1])
  /** How far along the bridge a car comes while somebody stands in its way, there or beneath. */
  const comes = (of: -1 | 1) => {
    const traffic = new Traffic(new Roads(town.streets, town.signals), ['sedan'], () => 4.4, 5), [car] = traffic.cars
    traffic.put(car, traffic.roads.lanes[roads.lanes.indexOf(lane)], lane.long * 0.1)
    const way = Math.sign(own(...lane.pts.slice(-2) as [number, number])[0])
    let most = -1e3
    for (let i = 0; i < 600; i++) { traffic.step(1 / 30, i / 30, [{ x, z, heading: 0, speed: 0, at: of }], { x, z }); most = Math.max(most, own(car.x, car.z)[0] * way) }
    return most
  }
  expect(comes(1)).toBeLessThan(-2); expect(comes(-1)).toBeGreaterThan(30)
})

const shape = new Shape(), panes = bridge.build(shape, (x, z) => floor.at(x, z))!, corners = measured(shape, BRIDGE, 0), lies = (u: number, w: number) => land.at(...at(u, w))
/** Heights at which something is met straight over a place. */
function above(u: number, w: number) {
  const out: number[] = []
  for (let i = 0; i < shape.idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => corners[shape.idx[i + k]]), d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
    if (Math.abs(d) < 1e-6 || Math.max(a[0], b[0], c[0]) < u || Math.min(a[0], b[0], c[0]) > u) continue
    const p = ((b[2] - c[2]) * (u - c[0]) + (c[0] - b[0]) * (w - c[2])) / d, q = ((c[2] - a[2]) * (u - c[0]) + (a[0] - c[0]) * (w - c[2])) / d
    if (p >= 0 && q >= 0 && p + q <= 1) out.push(p * a[1] + q * b[1] + (1 - p - q) * c[1])
  }
  return out.sort((a, b) => a - b)
}

test('three arches span the valley, four ribs side by side in each, highest in the middle', () => {
  for (const [middle, half] of ARCHES) for (const w of [...RIBS, ...RIBS.map((r) => -r)]) {
    // The underside of the rib, from the top down to both sides.
    const low = [0, 0.3, 0.6, 0.85].map((t) => Math.min(...[-1, 1].map((e) => above(middle + e * t * half, w + 0.45).filter((y) => y > -23).at(0)!)))
    expect(low[0]).toBeGreaterThan(-5.3); expect(low[0]).toBeLessThan(-4.8)
    for (let i = 1; i < low.length; i++) expect(low[i], `${middle},${w},${i}`).toBeLessThan(low[i - 1] - 0.5)
  }
  // Between the ribs one looks up to the slab under the street.
  for (const u of [-37.7, 2.6, 39]) for (const w of [-5.8, 0.4, 5.8]) expect(above(u, w)[0]).toBeCloseTo(SLAB, 1)
})

test('there is a slab under every place of the street on the bridge, and nothing of the valley shows through', () => {
  for (let u = OPEN[0] + 0.4; u < OPEN[1]; u += 1.3) for (let w = -9.3; w < 9.5; w += 1.55) expect(above(u, w).some((y) => y > SLAB - 0.01 && y < SLAB + 0.01), `${u},${w}`).toBe(true)
})

test('it stands on the ground: feet, towers and walls go down into it', () => {
  for (const [a, b] of TOWERS) for (const w of [...RIBS, OUT - 0.4]) for (const e of [-1, 1]) expect(Math.min(...near(corners, (a + b) / 2, e * w, 2.2).map((p) => p[1]))).toBeLessThan(lies((a + b) / 2, e * w))
  for (const u of [-66, -60, -54, 56, 62, 68]) for (const w of [-HALF, HALF]) expect(Math.min(...near(corners, u, w, 9).map((p) => p[1]))).toBeLessThan(lies(u, w * 1.05))
})

test('what wheels and feet can reach of it in the valley they are kept from', () => {
  for (const [u, y, w] of corners) {
    const [x, z] = at(u, w), high = y - floor.at(x, z)
    if (u > OPEN[0] + 0.1 && u < OPEN[1] - 0.1 && high > 0.05 && high < 1.9 && y < HIGH - 4) expect(beneath(x, z), `${u},${y},${w}`).toBeLessThan(0.35)
  }
  // And the Calle de Segovia is free of it, higher than a bus.
  for (let u = -13; u < 14; u += 1.5) for (let w = -14; w <= 14; w += 1.4) { const [x, z] = at(u, w), y = above(u, w)[0]; expect(beneath(x, z)).toBeGreaterThan(0.9); if (field.road(x, z) > 0 && y !== undefined) expect(y - floor.at(x, z)).toBeGreaterThan(4.6) }
})

test('nothing but its lamps stands where one rides and walks on it, a railing and glass go along both edges', () => {
  for (const [u, y, w] of corners) if (y > WALK + 0.06 && y < WALK + 2.6 && u > ENDS[0] && u < ENDS[1] && Math.abs(w) < HALF - 0.8) expect(PLACES.some(([a, b]) => Math.hypot(a - u, b - w) < 0.45), `${u},${y},${w}`).toBe(true)
  for (const side of [-1, 1]) for (let u = ENDS[0] + 1; u < ENDS[1]; u += 2.7) {
    const edge = corners.filter((p) => Math.abs(p[0] - u) < 2.4 && p[2] * side > HALF - 0.8)
    expect(edge.filter((p) => p[1] > WALK + 0.9).length, `${u}`).toBeGreaterThan(8)
  }
  const long = panes.reduce((sum, p) => sum + Math.hypot(p[1][0] - p[0][0], p[1][2] - p[0][2]), 0)
  expect(long).toBeGreaterThan((ENDS[1] - ENDS[0]) * 2); for (const p of panes) { const [u, w] = own(p[0][0], p[0][2]); expect(deck.wall(...at(u, w))).toBeLessThan(0.45); expect(p[2][1] - p[0][1]).toBeCloseTo(1.88, 1) }
})

test('its lamps stand in two rows, three lanterns on each, and stop only those on the bridge', () => {
  expect(PLACES).toHaveLength(18); expect(HALOS).toHaveLength(54)
  for (const [u, w] of PLACES) { expect(Math.abs(w)).toBeGreaterThan(ROAD + 0.4); expect(highest(near(corners, u, w, 0.4))).toBeGreaterThan(WALK + LAMPS.high + 0.8) }
  for (const p of bridge.posts) expect(p.at === 1).toBe(crossed(p.x, p.z))
})

test('every face of it looks the way it is lit', () => {
  let wrong = 0
  const { pos, nor, idx } = shape
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => idx[i + k] * 3), u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k])
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n)
    if (l > 1e-5 && (n[0] * nor[a] + n[1] * nor[a + 1] + n[2] * nor[a + 2]) / l < 0.1) wrong++
  }
  expect(wrong).toBe(0)
})

test('it is found as a sight by whoever rides over it and by whoever rides under it', () => {
  const { sights } = JSON.parse(readFileSync('public/city/places.json', 'utf8')) as { sights: { name: string; x: number; z: number; near: number }[] }, s = sights.find((q) => q.name === 'Viaducto de Segovia')!
  for (const u of [-25, 0, 25]) for (const w of [-3.2, 3.2]) { const [x, z] = at(u, w); expect(Math.hypot(x - s.x, z - s.z)).toBeLessThan(s.near) }
})

test('an eye on the bridge is as low as in any street, not aloft over the valley', () => {
  const eye = (u: number, w: number, y: number) => { const [x, z] = at(u, w); return lifted({ x, y, z }, (a, b) => land.at(a, b)) }
  // From one end to the other, on its solid ends, too, where the land on the map lies lower.
  for (let u = -110; u < 104; u += 2) for (const w of [-8, -3, 3, 8]) expect(Math.abs(eye(u, w, HIGH + 1.7) - 1.7), `${u},${w}`).toBeLessThan(0.7)
  expect(eye(0, 0, land.at(...at(0, 0)) + 1.7)).toBeCloseTo(1.7); expect(eye(0, 40, land.at(...at(0, 40)) + 25)).toBeCloseTo(25); expect(eye(0, 0, HIGH + 30)).toBeCloseTo(30)
})
