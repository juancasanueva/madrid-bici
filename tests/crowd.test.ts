import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { Field, type Town } from '../src/city/data'
import { Crowd, gesture, STAY, zebras, type Ground, type Walker } from '../src/city/crowd'
import { green, Roads } from '../src/city/roads'

const nobody = { x: 1e6, z: 1e6, heading: 0, speed: 0 }
/** A street from west to east, eight metres wide, with pavements of four metres and a zebra in the middle. */
const ground: Ground = { wall: (_, z) => 8 - Math.abs(z), road: (_, z) => 4 - Math.abs(z), firm: () => true }
const walks: [number, number][][] = [[[-150, 6], [150, 6]], [[150, -6], [-150, -6]]]
const bars = [-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap((z) => [1, 0, z, 0, 3.6, 0.5])
const people = (n: number, light = -1, ground_ = ground) => new Crowd({ walks, places: [], crossings: zebras(new Float32Array(bars), ground_, () => light), ground: ground_, poles: [] }, Array.from({ length: n }, () => 1.3))
const run = (crowd: Crowd, seconds: number, each: (c: Walker, clock: number) => void, rider = nobody) => {
  for (let clock = 0; clock < seconds; clock += 1 / 30) { crowd.step(1 / 30, clock, rider, { x: 0, z: 0 }, []); for (const w of crowd.walkers) if (w.x < 9e4) each(w, clock) }
}

describe('zebras', () => {
  it('finds one crossing in its bars, with both ends on the pavement', () => {
    const [z, ...more] = zebras(new Float32Array(bars), ground, () => -1)
    expect(more.length).toBe(0)
    expect(ground.road(z.a[0], z.a[1])).toBeLessThan(-0.3)
    expect(ground.road(z.b[0], z.b[1])).toBeLessThan(-0.3)
    expect(Math.sign(z.a[1])).toBe(-Math.sign(z.b[1]))
  })
  it('drops bars that do not lead from kerb to kerb', () => {
    expect(zebras(new Float32Array(bars), { ...ground, road: () => 3 }, () => -1)).toEqual([])
  })
})

describe('Crowd', () => {
  it('keeps to the pavement except on the zebra', () => {
    const crowd = people(40)
    crowd.settle({ x: 0, z: 0 })
    run(crowd, 60, (w) => {
      expect(Math.abs(w.z)).toBeLessThan(8)
      if (ground.road(w.x, w.z) > 0.25) expect(Math.abs(w.x)).toBeLessThan(3)
    })
  })
  it('steps off the kerb only while the cars have red', () => {
    const crowd = people(60, 0)
    crowd.settle({ x: 0, z: 0 })
    const on = new Set<Walker>()
    let crossed = 0
    run(crowd, 150, (w, clock) => {
      const out = ground.road(w.x, w.z) > 0.3
      if (out && !on.has(w)) { crossed++; on.add(w); expect(green(0, clock), `${w.doing} ${w.x.toFixed(1)} ${w.z.toFixed(1)} ${w.since.toFixed(1)}`).toBe(false) }
      if (ground.road(w.x, w.z) < -0.2) on.delete(w)
    })
    expect(crossed).toBeGreaterThan(3)
  })
  it('walks at a human pace and moves its legs with the way', () => {
    const crowd = people(20)
    crowd.settle({ x: 0, z: 0 })
    const before = new Map(crowd.walkers.map((w) => [w, { x: w.x, z: w.z, s: w.walked }]))
    run(crowd, 1 / 30, () => {})
    for (const w of crowd.walkers.filter((o) => before.get(o)!.x < 9e4)) {
      const b = before.get(w)!, d = Math.hypot(w.x - b.x, w.z - b.z)
      expect(d).toBeLessThan(2.2 / 30)
      expect(w.walked - b.s).toBeCloseTo(d, 2)
    }
  })
  it('walks around lamp posts', () => {
    const crowd = new Crowd({ walks, places: [], crossings: [], ground, poles: [{ x: 10, z: 6, r: 0.2 }, { x: -20, z: -6, r: 0.2 }] }, Array.from({ length: 24 }, () => 1.3))
    crowd.settle({ x: 0, z: 0 })
    let nearest = 9
    run(crowd, 40, (w, clock) => { if (clock > 3) nearest = Math.min(nearest, Math.hypot(w.x - 10, w.z - 6), Math.hypot(w.x + 20, w.z + 6)) })
    expect(nearest).toBeGreaterThan(0.3)
  })
  it('gets out of the way of a bicycle on the pavement', () => {
    const crowd = people(1)
    crowd.settle({ x: 0, z: 0 })
    const w = crowd.walkers[0]
    Object.assign(w, { x: 10, z: 6 })
    let nearest = 9
    const rider = { x: 0, z: 6, heading: Math.PI / 2, speed: 4 }
    for (let t = 0; t < 4; t += 1 / 30) { rider.x += 4 / 30; crowd.step(1 / 30, t, rider, { x: 0, z: 0 }, []); nearest = Math.min(nearest, Math.hypot(w.x - rider.x, w.z - rider.z)) }
    expect(nearest).toBeGreaterThan(0.55)
  })
  it('stays near the rider, and appears out of sight', () => {
    const crowd = people(30)
    crowd.settle({ x: 0, z: 0 })
    for (const w of crowd.walkers) w.x += 1000
    crowd.step(1 / 30, 0, nobody, { x: 0, z: 0 }, [])
    const here = crowd.walkers.filter((w) => w.x < 9e4)
    expect(here.length).toBeGreaterThan(20)
    for (const w of here) { expect(Math.hypot(w.x, w.z)).toBeLessThan(136); expect(Math.hypot(w.x, w.z)).toBeGreaterThan(57) }
  })
})

describe('people who have met', () => {
  const square: Ground = { wall: () => 50, road: () => -50, firm: () => true }
  const crowd = new Crowd({ walks, places: [], crossings: [], ground: square, poles: [] }, Array.from({ length: 200 }, () => 1.3))
  crowd.settle({ x: 0, z: 0 })
  const pairs = crowd.walkers.filter((w) => w.with).map((w) => [w, w.with!] as const)
  it('stand an arm\'s length apart and look at each other', () => {
    expect(pairs.length).toBeGreaterThan(9)
    for (const [a, b] of pairs) {
      expect(b.with).toBe(a)
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(1.3)
      const to = Math.atan2(b.x - a.x, -(b.z - a.z)), off = Math.atan2(Math.sin(to - a.look), Math.cos(to - a.look))
      expect(Math.abs(off)).toBeLessThan(0.6)
    }
  })
  it('take turns: one talks while the other listens, and they change over between two attitudes', () => {
    for (const [a, b] of pairs.slice(0, 12)) {
      const kinds = new Set<string>()
      let last = gesture(a, 0)
      for (let t = 0; t < 60; t += 1 / 30) {
        const x = gesture(a, t), y = gesture(b, t)
        expect([x.kind, y.kind].sort()).toEqual(['hear', 'talk'])
        expect(x.part).toBeGreaterThanOrEqual(0)
        expect(x.part).toBeLessThan(1)
        if (x.kind !== last.kind) { expect(x.part).toBeLessThan(0.01); expect(last.part).toBeGreaterThan(0.99) }
        kinds.add(x.kind)
        last = x
      }
      expect(kinds.size).toBe(2)
    }
  })
  it('stop talking when the other has gone, but only when the round is over, so that nobody jumps from one attitude to another', () => {
    const [a, b] = pairs[0]
    let last = gesture(a, 100), left = false
    for (let t = 100; t < 100 + STAY * 1.5; t += 1 / 30) {
      if (!left && last.part > 0.4 && last.part < 0.6) { b.x += 60; left = true }
      const now = gesture(a, t)
      if (now.kind !== last.kind) { expect(now.part).toBeLessThan(0.01); expect(last.part).toBeGreaterThan(0.99) }
      last = now
    }
    expect(left).toBe(true)
    for (let t = 200; t < 200 + STAY * 2; t += 1) expect(gesture(a, t).kind).toBe('wait')
    b.x -= 60
  })
  it('begin to talk with the next round when they meet in the middle of one', () => {
    const [a, b] = pairs[1]
    b.x += 60
    let last = gesture(a, 300), back = false
    for (let t = 300; t < 300 + STAY * 2.5; t += 1 / 30) {
      const now = gesture(a, t)
      if (!back) expect(now.kind).toBe('wait')
      if (!back && t > 300 + STAY && now.part > 0.4 && now.part < 0.6) { b.x -= 60; back = true; expect(gesture(a, t).kind).toBe('wait') }
      if (now.kind !== last.kind) { expect(back).toBe(true); expect(now.part).toBeLessThan(0.01) }
      last = now
    }
    expect(last.kind).not.toBe('wait')
  })
  it('count at once where they are placed anew, for nobody saw them before', () => {
    const other = new Crowd({ walks, places: [], crossings: [], ground: square, poles: [] }, Array.from({ length: 200 }, () => 1.3))
    other.settle({ x: 0, z: 0 })
    const seen = new Set<string>()
    for (const w of other.walkers.filter((o) => o.doing === 'stand')) {
      const before = gesture(w, 50).kind === 'wait'
      other.makeRoom(w, 0.01)
      const now = gesture(w, 50).kind === 'wait'
      expect(now).toBe(!w.with)
      seen.add(`${before} ${now}`)
    }
    // Some lose company by it and others find it.
    expect(seen).toContain('false true')
    expect(seen).toContain('true false')
  })
  it('leaves whoever stands alone waiting', () => {
    const alone = crowd.walkers.find((w) => w.doing === 'stand' && !w.with)!
    expect(gesture(alone, 3).kind).toBe('wait')
  })
})

describe('Crowd on the map of Madrid', () => {
  const town: Town = JSON.parse(readFileSync('public/city/town.json', 'utf8'))
  const open = (name: string) => { const b = gunzipSync(readFileSync(`public/city/${name}.bin.gz`)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
  const field = new Field(new Uint8Array(open('field'))), roads = new Roads(town.streets, town.signals)
  const ground_: Ground = { wall: (x, z) => field.wall(x, z), road: (x, z) => field.road(x, z), firm: () => true }
  const crossings = zebras(new Float32Array(open('paint')), ground_, (x, z) => roads.lightAt(x, z, -1))

  it('knows the zebras of the town', () => { expect(crossings.length).toBeGreaterThan(200) })
  it('fills the Puerta del Sol, keeps people out of the houses and moving', () => {
    const crowd = new Crowd({ walks: town.walks, places: [], crossings, ground: ground_, poles: [] }, Array.from({ length: 260 }, () => 1.3)), sol = { x: -110, z: 150 }
    crowd.settle(sol)
    let inside = 0, road = 0, all = 0
    const from = crowd.walkers.map((w) => w.walked)
    for (let clock = 0; clock < 40; clock += 1 / 30) {
      crowd.step(1 / 30, clock, nobody, sol, [])
      for (const w of crowd.walkers) { all++; if (field.wall(w.x, w.z) < 0.1) inside++; if (w.doing !== 'cross' && field.road(w.x, w.z) > 0.6) road++ }
    }
    expect(inside / all).toBeLessThan(0.002)
    expect(road / all).toBeLessThan(0.01)
    const moved = crowd.walkers.filter((w, i) => w.walked - from[i] > 15).length
    expect(moved).toBeGreaterThan(130)
  })
  it('is there at once after a jump to another street', () => {
    const crowd = new Crowd({ walks: town.walks, places: [], crossings, ground: ground_, poles: [] }, Array.from({ length: 300 }, () => 1.2)), to = { x: -245, z: -245 }
    crowd.settle({ x: 576, z: -93 })
    crowd.step(1 / 30, 0, nobody, { x: 576, z: -93 }, [])
    crowd.settle(to)
    crowd.makeRoom(to)
    const far = crowd.walkers.map((w) => Math.hypot(w.x - to.x, w.z - to.z))
    expect(far.filter((d) => d < 50).length).toBeGreaterThan(25)
    expect(Math.min(...far)).toBeGreaterThan(7)
  })
  it('makes room where a rider lands', () => {
    const crowd = new Crowd({ walks: town.walks, places: [], crossings: [], ground: ground_, poles: [] }, Array.from({ length: 300 }, () => 1.2))
    const at = { x: -110, z: 140 }
    crowd.settle(at)
    crowd.makeRoom(at)
    expect(Math.min(...crowd.walkers.map((w) => Math.hypot(w.x - at.x, w.z - at.z)))).toBeGreaterThan(7)
  })
})
