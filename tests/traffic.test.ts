import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Street } from '../src/city/data'
import { green, Roads } from '../src/city/roads'
import { lively } from '../src/city/lively'
import { DWELL, Traffic } from '../src/city/traffic'
import { mix } from '../src/city/driving'

const street = (i: number[], c: [number, number][], more: Partial<Street> = {}): Street => ({ n: 0, k: 'residential', l: 1, o: 1, w: 3.9, f: 0, p: 0, v: 30, b: 0, i, c, ...more })
/** Two streets that cross in the middle, both ways open, and a ring road around them so that nobody runs out of road. */
const town = (signals: number[][] = []) => new Roads([
  street([1, 5, 3], [[-80, 0], [0, 0], [80, 0]], { o: 0, l: 2, w: 7 }),
  street([2, 5, 4], [[0, -80], [0, 0], [0, 80]], { o: 0, l: 2, w: 7 }),
  street([1, 2, 3, 4, 1], [[-80, 0], [0, -80], [80, 0], [0, 80], [-80, 0]], { o: 0, l: 2, w: 7 }),
], signals)

describe('Roads', () => {
  it('keeps to the right on a street open both ways', () => {
    const roads = new Roads([street([1, 2], [[0, 0], [100, 0]], { o: 0, l: 2, w: 7.1 })], [])
    const east = roads.lanes.find((l) => l.to === 2)!, west = roads.lanes.find((l) => l.to === 1)!
    // East is x, south is z: the right hand of somebody going east is south.
    expect(roads.at(east, 50).z).toBeGreaterThan(1)
    expect(roads.at(west, 50).z).toBeLessThan(-1)
  })
  it('gives a one-way street all its lanes in one direction', () => {
    const roads = new Roads([street([1, 2], [[0, 0], [100, 0]], { l: 3, w: 10.3 })], [])
    expect(roads.lanes.map((l) => l.to)).toEqual([2, 2, 2])
    expect(new Set(roads.lanes.map((l) => roads.at(l, 50).z.toFixed(1))).size).toBe(3)
  })
  it('leaves the parked cars their room', () => {
    const roads = new Roads([street([1, 2], [[0, 0], [100, 0]], { p: 1, w: 5.95 })], [])
    // The cars stand on the right, so the traffic moves left.
    expect(roads.at(roads.lanes[0], 50).z).toBeLessThan(-0.8)
  })
  it('leads from every lane into another one, without turning back', () => {
    const roads = town()
    for (const l of roads.lanes) {
      const on = roads.onward(l)
      expect(on.length).toBeGreaterThan(0)
      for (const link of on) expect(link.next!.arc === l.arc && link.next!.to === l.from).toBe(false)
    }
  })
  it('joins the lanes without a gap', () => {
    const roads = town()
    for (const l of roads.lanes) for (const link of roads.onward(l)) {
      const a = roads.at(l, l.long), b = roads.at(link, 0), c = roads.at(link, link.long), d = roads.at(link.next!, 0)
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(0.05)
      expect(Math.hypot(c.x - d.x, c.z - d.z)).toBeLessThan(0.05)
    }
  })
  it('closes a street that leads nowhere, and what leads only there, but not one that leaves the map', () => {
    const ring = [street([1, 5, 3], [[-80, 0], [0, 0], [80, 0]], { o: 0, l: 2, w: 7 }), street([1, 2, 3, 4, 1], [[-80, 0], [0, -80], [80, 0], [0, 80], [-80, 0]], { o: 0, l: 2, w: 7 })]
    const roads = new Roads([...ring, street([5, 6], [[0, 0], [0, 30]]), street([6, 7], [[0, 30], [0, 60]]), street([3, 8], [[80, 0], [1495, 0]])], [])
    const nowhere = roads.lanes.filter((l) => l.to === 6 || l.to === 7), away = roads.lanes.find((l) => l.to === 8)!
    expect(nowhere.map((l) => roads.shut.has(l))).toEqual([true, true])
    expect(roads.shut.size).toBe(2)
    for (const l of roads.lanes) if (!roads.shut.has(l)) for (const link of roads.onward(l)) expect(nowhere).not.toContain(link.next)
    expect(roads.lanes.some((l) => roads.onward(l).some((link) => link.next === away))).toBe(true)
  })
  it('closes a street at the border as well, if it leads back into one that ends in the city', () => {
    const roads = new Roads([street([1, 2], [[1490, 0], [1460, 0]]), street([2, 3], [[1460, 0], [1300, 0]])], [])
    expect(roads.lanes.map((l) => roads.shut.has(l))).toEqual([true, true])
  })
  it('turns around where the only way on is closed', () => {
    const roads = new Roads([street([1, 2], [[0, 0], [80, 0]], { o: 0, l: 2, w: 7 }), street([2, 3], [[80, 0], [120, 0]])], []), east = roads.lanes.find((l) => l.from === 1)!
    expect(roads.onward(east).map((link) => link.next!.to)).toEqual([1])
  })
  it('never shows green to streets that cross', () => {
    const roads = town([[3, 3, 0]])
    const at = roads.lanes.filter((l) => l.to === 5)
    const along = at.find((l) => l.from === 1)!, across = at.find((l) => l.from === 2)!
    expect(along.light).toBeGreaterThanOrEqual(0)
    let a = 0, b = 0
    for (let t = 0; t < 120; t += 0.5) {
      const p = green(along.light, t), q = green(across.light, t)
      expect(p && q).toBe(false)
      a += p ? 1 : 0; b += q ? 1 : 0
    }
    expect(Math.min(a, b)).toBeGreaterThan(40)
  })
})

describe('Traffic', () => {
  const nobody = { x: 9999, z: 9999, heading: 0, speed: 0 }
  const long = () => 4.4
  const drive = (roads: Roads, count: number, seconds: number, each: (t: Traffic, clock: number) => void) => {
    const traffic = new Traffic(roads, Array(count).fill('sedan'), long, 5)
    traffic.settle({ x: 0, z: 0, heading: 0, speed: 0 }, 0, 400)
    for (let clock = 0; clock < seconds; clock += 1 / 30) { traffic.step(1 / 30, clock, [nobody], { x: 0, z: 0 }); each(traffic, clock) }
    return traffic
  }
  it('keeps a distance to the car in front', () => {
    let least = 99
    drive(town(), 14, 90, (t) => {
      for (const l of t.roads.lanes) for (let i = 1; i < l.cars.length; i++) least = Math.min(least, l.cars[i - 1].s - l.cars[i].s - 4.4)
    })
    expect(least).toBeGreaterThan(0.3)
  })
  it('gets everybody somewhere', () => {
    const gone = new Map<object, number>()
    drive(town([[3, 3, 0]]), 10, 120, (t) => { for (const c of t.cars) gone.set(c, (gone.get(c) ?? 0) + c.v / 30) })
    expect(Math.min(...gone.values())).toBeGreaterThan(60)
  })
  it('waits at a red light', () => {
    drive(town([[3, 3, 0]]), 8, 90, (t, clock) => {
      for (const c of t.cars) if (c.entered === clock && c.from && c.from.light >= 0) expect(green(c.from.light, clock) || c.v > 3).toBe(true)
    })
  })
  it('does not run over a rider who stands in the lane', () => {
    const roads = new Roads([street([1, 2], [[0, 0], [200, 0]])], [])
    const traffic = new Traffic(roads, ['sedan'], long, 5)
    traffic.put(traffic.cars[0], roads.lanes[0], 10)
    for (let i = 0; i < 900; i++) traffic.step(1 / 30, i / 30, [{ x: 120, z: 0, heading: 1.57, speed: 0 }], { x: 0, z: 0 })
    expect(traffic.cars[0].x).toBeGreaterThan(100)
    expect(traffic.cars[0].x + 2.2).toBeLessThan(119.5)
  })
  it('is there at once after a jump, and gone from where it was', () => {
    const map = JSON.parse(readFileSync('public/city/town.json', 'utf8')), roads = new Roads(map.streets, map.signals)
    const traffic = new Traffic(roads, Array(150).fill('sedan'), long, 3), to = { x: -245, z: -245, heading: 0, speed: 0 }
    traffic.settle({ x: 1000, z: -150, heading: 0, speed: 0 }, 16, 400)
    for (let i = 0; i < 300; i++) traffic.step(1 / 30, i / 30, [nobody], { x: 1000, z: -150 })
    traffic.settle(to, 16, 400)
    const far = traffic.cars.map((c) => Math.hypot(c.x - to.x, c.z - to.z))
    expect(far.filter((d) => d < 120).length).toBeGreaterThan(5)
    expect(Math.min(...far)).toBeGreaterThan(12)
    for (const c of traffic.cars) expect(c.lane.cars.filter((o) => o === c).length).toBe(1)
    for (const l of roads.lanes) for (const c of l.cars) expect((c as (typeof traffic.cars)[number]).lane).toBe(l)
  })
  it('leaves the spot where a rider lands, but nobody beside it has to go', () => {
    const map = JSON.parse(readFileSync('public/city/town.json', 'utf8')), roads = new Roads(map.streets, map.signals)
    const traffic = new Traffic(roads, Array(60).fill('sedan'), long, 3), [on, beside] = traffic.cars
    traffic.settle({ x: -205, z: -237.2, heading: 0, speed: 0 }, 60, 400)
    const lane = roads.lanes.find((l) => l.kind === 'primary' && l.long > 40)!
    traffic.put(on, lane, 20); traffic.put(beside, lane, 32)
    // The bonnet is over the rider, who is not in the middle of the car.
    const lost = () => traffic.cars.filter((c) => !c.lane.cars.includes(c)).length, before = lost()
    const rider = { x: on.x + Math.sin(on.heading) * 2, z: on.z - Math.cos(on.heading) * 2 }, was = { x: beside.x, z: beside.z }
    traffic.makeRoom(rider)
    expect(Math.hypot(on.x - rider.x, on.z - rider.z)).toBeGreaterThan(200)
    expect({ x: beside.x, z: beside.z }).toEqual(was)
    expect(lane.cars).not.toContain(on)
    expect(on.lane.cars.filter((o) => o === on).length).toBe(1)
    expect(lost()).toBe(before)
  })
  it('leaves it every time, buses too, however hard another place is to find', () => {
    const map = JSON.parse(readFileSync('public/city/town.json', 'utf8')), roads = new Roads(map.streets, map.signals), rider = { x: -205, z: -237.2 }
    const traffic = new Traffic(roads, Array.from({ length: 150 }, (_, i) => (i % 10 ? 'sedan' : 'bus')), (kind) => (kind === 'bus' ? 12 : 4.4), 3)
    traffic.settle({ ...rider, heading: 0, speed: 0 }, 16, 400)
    const lane = roads.lanes.find((l) => l.long > 30 && Math.hypot(roads.at(l, 35).x - rider.x, roads.at(l, 35).z - rider.z) < 1.5)!
    for (const c of traffic.cars) {
      traffic.put(c, lane, 34)
      traffic.makeRoom(rider)
      expect(Math.hypot(c.x - rider.x, c.z - rider.z)).toBeGreaterThan(100)
    }
  })
  it('gives way in time to a rider who has just landed', () => {
    const roads = new Roads([street([1, 2], [[0, 0], [900, 0]]), street([2, 3], [[900, 0], [1490, 0]])], []), rider = { x: 300, z: 0, heading: 1.57, speed: 0 }
    // A row of cars at full speed: whichever is near when the rider comes down, none may touch the bicycle.
    for (let at = 270; at < 306; at += 1.5) {
      const traffic = new Traffic(roads, ['sedan'], long, 5), [car] = traffic.cars
      traffic.put(car, roads.lanes[0], at)
      car.v = roads.lanes[0].pace
      traffic.makeRoom(rider)
      for (let i = 0; i < 300; i++) { traffic.step(1 / 30, i / 30, [rider], { x: 300, z: 0 }); if (Math.abs(car.x - 300) < 200) expect(Math.abs(car.x - 300) - 2.2).toBeGreaterThan(0.9) }
    }
  })
  it('flows through the real streets of Madrid', () => {
    const map = JSON.parse(readFileSync('public/city/town.json', 'utf8'))
    const roads = new Roads(map.streets, map.signals)
    const kinds = Array.from({ length: 150 }, (_, i) => (i % 25 === 0 ? 'bus' : 'sedan'))
    const traffic = new Traffic(roads, kinds, (k) => (k === 'bus' ? 12 : 4.4), 3), at = { x: 400, z: -90 }
    traffic.settle({ ...at, heading: 0, speed: 0 }, 0, 400)
    let sum = 0, n = 0, crash = 0
    for (let clock = 0; clock < 120; clock += 1 / 30) {
      traffic.step(1 / 30, clock, [nobody], at)
      if (clock < 30) continue
      for (const c of traffic.cars) { sum += c.v; n++ }
      for (const l of new Set(traffic.cars.map((c) => c.lane))) for (let i = 1; i < l.cars.length; i++) if (l.cars[i - 1].s - l.cars[i].s < 3) crash++
    }
    expect(sum / n).toBeGreaterThan(2)
    expect(traffic.cars.filter((c) => c.still > 60).length).toBeLessThan(12)
    expect(crash / n).toBeLessThan(0.002)
  })
})

describe('Traffic on the busy streets', () => {
  const nobody = { x: 9999, z: 9999, heading: 0, speed: 0 }, map = JSON.parse(readFileSync('public/city/town.json', 'utf8')), much = lively(map)
  const via = { x: 60, z: -212, heading: 0, speed: 0 }, long = (kind: string) => (kind === 'bus' ? 12 : 4.4)
  const kinds = mix(240)

  it('has taxis and buses among everything else', () => {
    const share = (like: RegExp) => kinds.filter((k) => like.test(k)).length / kinds.length
    expect(share(/^taxi/)).toBeGreaterThan(0.2)
    expect(share(/^taxi/)).toBeLessThan(0.4)
    expect(share(/^bus/)).toBeGreaterThan(0.06)
    expect(new Set(kinds).size).toBeGreaterThan(8)
  })
  it('gathers on the Gran Vía, with many taxis and buses, and stays there', () => {
    const roads = new Roads(map.streets, map.signals), traffic = new Traffic(roads, kinds, long, 9, { lively: much, stops: map.stops })
    const here = () => traffic.cars.filter((c) => Math.hypot(c.x - via.x, c.z - via.z) < 200 && much(c.x, c.z) > 0.6)
    traffic.settle(via, 16, 400)
    const first = here()
    expect(first.length).toBeGreaterThan(28)
    for (let clock = 0; clock < 90; clock += 1 / 20) traffic.step(1 / 20, clock, [nobody], via)
    const later = here()
    expect(later.length).toBeGreaterThan(22)
    for (const list of [first, later]) {
      expect(list.filter((c) => /^(taxi|bus)/.test(c.kind)).length / list.length).toBeGreaterThan(0.33)
      expect(list.filter((c) => c.kind === 'bus').length).toBeGreaterThan(1)
    }
  })
  it('lets a bus halt at its stop, for a while, and drive on; other cars pass by', () => {
    // Eastwards, so the pavement with the stop lies south.
    const line = () => new Roads([street([1, 2], [[0, 0], [400, 0]], { k: 'primary', w: 7, v: 50 }), street([2, 3], [[400, 0], [1490, 0]], { k: 'primary', w: 7, v: 50 })], [])
    const ride = (kind: string) => {
      const roads = line(), traffic = new Traffic(roads, [kind], long, 5, { stops: [[200, 5.5, 0, 'Plaza'], [120, -5.5, 0, 'across the street']] }), [c] = traffic.cars
      traffic.put(c, roads.lanes.find((l) => l.index === 0)!, 40)
      const still = new Map<number, number>()
      for (let clock = 0; clock < 70 && c.s < 380; clock += 1 / 30) { traffic.step(1 / 30, clock, [nobody], { x: 200, z: 0 }); if (c.v < 0.1) still.set(Math.round(c.x), (still.get(Math.round(c.x)) ?? 0) + 1 / 30) }
      return { still: [...still], end: c.x }
    }
    const bus = ride('bus')
    expect(bus.still.length).toBe(1)
    expect(Math.abs(bus.still[0][0] - 200)).toBeLessThan(7)
    expect(bus.still[0][1]).toBeGreaterThan(DWELL * 0.5)
    expect(bus.still[0][1]).toBeLessThan(DWELL * 2)
    expect(bus.end).toBeGreaterThan(300)
    expect(ride('sedan').still).toEqual([])
  })
  it('finds the stops of the town beside its lanes', () => {
    const traffic = new Traffic(new Roads(map.streets, map.signals), ['bus'], long, 1, { stops: map.stops })
    let found = 0
    for (const [lane, list] of traffic.halts) for (const s of list) { found++; expect(lane.index).toBe(0); expect(s).toBeGreaterThan(5); expect(s).toBeLessThan(lane.long) }
    expect(found).toBeGreaterThan(80)
  })
  it('is not held up for good by halting buses', () => {
    const roads = new Roads(map.streets, map.signals), traffic = new Traffic(roads, kinds, long, 9, { lively: much, stops: map.stops })
    traffic.settle(via, 16, 400)
    let sum = 0, n = 0, crash = 0
    for (let clock = 0; clock < 150; clock += 1 / 20) {
      traffic.step(1 / 20, clock, [nobody], via)
      if (clock < 40) continue
      for (const c of traffic.cars) { sum += c.v; n++ }
      for (const l of new Set(traffic.cars.map((c) => c.lane))) for (let i = 1; i < l.cars.length; i++) if (l.cars[i - 1].s - l.cars[i].s < 3) crash++
    }
    expect(sum / n).toBeGreaterThan(1.8)
    expect(traffic.cars.filter((c) => c.still > 60).length).toBeLessThan(12)
    expect(crash / n).toBeLessThan(0.002)
  })
})

describe('Where nobody may drive', () => {
  const map = JSON.parse(readFileSync('public/city/town.json', 'utf8')), roads = new Roads(map.streets, map.signals)
  // Around the first and the third, streets go on in a tunnel or belong to walkers.
  it.each([['Plaza Mayor', -414, 295, 58], ['Puerta del Sol', -100, 140, 50], ['Plaza de España', -880, -470, 0], ['Paseo del Prado', 760, 250, 0]])('no car leaves its street around %s', (_, x, z, free) => {
    for (const l of roads.lanes) l.cars.length = 0
    const traffic = new Traffic(roads, mix(260), (k) => (k === 'bus' ? 12 : 4.4), 9, { lively: lively(map), stops: map.stops }), at = { x, z, heading: 0, speed: 0 }
    traffic.settle(at, 16, 400)
    let over = 0, within = 0
    for (let i = 0; i < 20 * 150; i++) {
      traffic.step(0.05, i * 0.05, [], at)
      for (const c of traffic.cars) {
        // Over the border of the map they may go.
        if (c.s > c.lane.long + 0.5 && Math.abs(c.x) < 1440 && Math.abs(c.z) < 840) over++
        if (Math.hypot(c.x - x, c.z - z) < free) within++
      }
    }
    expect([over, within]).toEqual([0, 0])
  })
  it('keeps the great streets that leave the map', () => {
    const long = (l: (typeof roads.lanes)[number]) => l.long, sum = (ls: typeof roads.lanes) => ls.map(long).reduce((a, b) => a + b, 0)
    expect(sum([...roads.shut])).toBeLessThan(sum(roads.lanes) * 0.04)
    for (const l of roads.shut) expect(l.kind).not.toBe('trunk')
  })
})
