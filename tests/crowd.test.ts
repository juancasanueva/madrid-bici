import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Field, type Town } from '../src/city/data'
import { Crowd, gesture, STAY, standing, zebras, type Ground, type Place, type Walker } from '../src/city/crowd'
import { lively } from '../src/city/lively'
import { asThing, mouthsOf } from '../src/city/mouths'
import { green, Roads } from '../src/city/roads'
import { sol } from '../src/city/sol'
import { pack, unpacked } from './files'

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
    // Over two pictures, for whoever is far off takes one longer step in two.
    for (let i = 0; i < 2; i++) crowd.step(1 / 30, i / 30, nobody, { x: 0, z: 0 }, [])
    for (const w of crowd.walkers.filter((o) => before.get(o)!.x < 9e4)) {
      const b = before.get(w)!, d = Math.hypot(w.x - b.x, w.z - b.z)
      expect(d).toBeLessThan(2 * 2.2 / 30)
      expect(w.walked - b.s).toBeCloseTo(d, 2)
    }
  })
  it('keeps the same pace near and far, whichever pictures one moves at', () => {
    const crowd = people(60)
    crowd.settle({ x: 0, z: 0 })
    const pace = (far: boolean) => {
      const some = crowd.walkers.filter((w) => w.x < 9e4 && !w.lead && w.doing === 'walk' && (Math.hypot(w.x, w.z) > 52) === far)
      return { some, was: some.map((w) => w.walked) }
    }
    const near = pace(false), far = pace(true)
    for (let i = 0; i < 60; i++) crowd.step(1 / 60, i / 60, nobody, { x: 0, z: 0 }, [])
    const mean = (g: typeof near) => g.some.reduce((sum, w, i) => sum + (w.walked - g.was[i]) / w.pace, 0) / g.some.length
    expect(near.some.length).toBeGreaterThan(3)
    expect(far.some.length).toBeGreaterThan(3)
    expect(Math.abs(mean(far) - mean(near))).toBeLessThan(0.25)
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

describe('a busy street', () => {
  /** Pavements of eight metres, the line along the houses one and a half from the wall. */
  const wide: Ground = { wall: (_, z) => 12 - Math.abs(z), road: (_, z) => 4 - Math.abs(z), firm: () => true }
  const lines: [number, number][][] = [[[-150, 10.5], [150, 10.5]], [[150, -10.5], [-150, -10.5]]]
  const street = (n: number, more = {}) => new Crowd({ walks: lines, places: [], crossings: [], ground: wide, poles: [], ...more }, Array.from({ length: n }, (_, i) => 1.15 + (i % 7) * 0.05))

  it('is walked on over the whole width of its pavement', () => {
    const crowd = street(200), at: number[] = []
    crowd.settle({ x: 0, z: 0 })
    run(crowd, 20, (w, clock) => { if (clock > 19.9) at.push(Math.abs(w.z)) })
    const share = (a: number, b: number) => at.filter((d) => d >= a && d < b).length / at.length
    // From the kerb at 4 to the wall at 12.
    for (const [a, b] of [[4.4, 7], [7, 9.5], [9.5, 11.6]]) expect(share(a, b), `${a} to ${b}`).toBeGreaterThan(0.15)
  })
  it('has people who walk side by side at one pace', () => {
    const crowd = street(120)
    crowd.settle({ x: 0, z: 0 })
    let near = 0, all = 0
    run(crowd, 25, (w, clock) => {
      if (!w.lead || clock < 5) return
      const o = w.lead, fx = Math.sin(o.heading), fz = -Math.cos(o.heading), dx = w.x - o.x, dz = w.z - o.z
      all++
      if (Math.hypot(dx, dz) < 1.15 && Math.hypot(dx, dz) > 0.4 && Math.abs(dx * fx + dz * fz) < 0.5) near++
    })
    const led = crowd.walkers.filter((w) => w.lead).length
    expect(led).toBeGreaterThan(10)
    expect(led).toBeLessThan(45)
    expect(near / all).toBeGreaterThan(0.8)
  })
  it('gets as many people as belong there, and leaves the others at home', () => {
    const calm = street(400, { lively: () => 0.1 })
    calm.settle({ x: 0, z: 0 })
    const here = calm.walkers.filter((w) => w.x < 9e4).length
    // Two lines of 268 metres with a person every ten.
    expect(here).toBeGreaterThan(30)
    expect(here).toBeLessThan(85)
  })
  it('draws more people than the quiet street beside it', () => {
    const crowd = street(200, { lively: (_: number, z: number) => (z > 0 ? 1 : 0.1) })
    crowd.settle({ x: 0, z: 0 })
    const busy = () => crowd.walkers.filter((w) => w.x < 9e4 && w.z > 0).length / crowd.walkers.filter((w) => w.x < 9e4).length
    expect(busy()).toBeGreaterThan(0.8)
  })
  it('has no more people at a stop than there is room for', () => {
    const places = [{ x: -30, z: 6, look: 0, room: 4 }, { x: 40, z: 6, look: 0, room: 2 }], crowd = street(300, { places })
    crowd.settle({ x: 0, z: 0 })
    const waiting = places.map((p) => crowd.walkers.filter((w) => w.doing === 'stand' && Math.hypot(w.x - p.x, w.z - p.z) < 3).length)
    for (const [i, n] of waiting.entries()) { expect(n).toBeGreaterThan(0); expect(n).toBeLessThanOrEqual(places[i].room) }
  })
  it('lets nobody appear before the eyes of a rider', () => {
    const crowd = street(160), rider = { x: 0, z: 0, heading: Math.PI / 2, speed: 9 }
    crowd.settle(rider)
    let last = crowd.walkers.map((w) => [w.x, w.z]), came = 0
    for (let clock = 0; clock < 12; clock += 1 / 30) {
      rider.x += 9 / 30
      crowd.step(1 / 30, clock, rider, rider, [])
      crowd.walkers.forEach((w, i) => {
        if (w.x > 9e4 || Math.hypot(w.x - last[i][0], w.z - last[i][1]) < 2) return
        const dx = w.x - rider.x, dz = w.z - rider.z, d = Math.hypot(dx, dz)
        came++
        expect(d, 'near by').toBeGreaterThan(30)
        if (dx / d > 0.5) expect(d, 'ahead').toBeGreaterThan(100)
      })
      last = crowd.walkers.map((w) => [w.x, w.z])
    }
    expect(came).toBeGreaterThan(20)
  })
})

describe('somebody who shows a place to others', () => {
  const square: Ground = { wall: () => 50, road: () => -50, firm: () => true }, place: Place = { x: 12, z: -36, look: 0.6, room: 12, tour: true }
  const crowd = new Crowd({ walks, places: [place], crossings: [], ground: square, poles: [], lively: () => 0.05 }, Array.from({ length: 200 }, () => 1.3)); crowd.settle({ x: 0, z: 0 })
  const group = crowd.walkers.filter((w) => w.tour), guide = group.filter((w) => w.tour === 'guide'), guests = group.filter((w) => w.tour === 'guest')
  it('has as many about them as there is room for, in half a ring, all eyes on the one who speaks', () => {
    expect(guide).toHaveLength(1); expect(guests).toHaveLength(11); const [g] = guide; expect(Math.hypot(g.x - place.x, g.z - place.z)).toBeLessThan(0.01); expect(g.look).toBeCloseTo(place.look, 5); expect(g.phone).toBe(false)
    for (const w of guests) {
      const d = Math.hypot(w.x - g.x, w.z - g.z), to = Math.atan2(g.x - w.x, -(g.z - w.z)), off = Math.atan2(Math.sin(to - w.look), Math.cos(to - w.look)); expect(d).toBeGreaterThan(1.4); expect(d).toBeLessThan(3.4); expect(Math.abs(off)).toBeLessThan(0.3)
      expect(((w.x - g.x) * Math.sin(place.look) - (w.z - g.z) * Math.cos(place.look)) / d, 'before the guide').toBeGreaterThan(0.1); expect(w.with).toBe(null)
      for (const o of group) if (o !== w) expect(Math.hypot(o.x - w.x, o.z - w.z)).toBeGreaterThan(0.55)
    }
  })
  it('speaks most of the time, and nobody else does', () => {
    const said = (w: Walker) => Array.from({ length: 40 }, (_, i) => gesture(w, (i + 0.5) * STAY).kind); expect(said(guide[0]).filter((k) => k === 'talk').length).toBeGreaterThan(24)
    for (const w of guests) { expect(said(w)).not.toContain('talk'); expect(said(w)).toContain('hear') }
  })
  it('goes on for as long as somebody is near, and leaves places where one can stand', () => {
    for (let clock = 0; clock < 20; clock += 1 / 30) crowd.step(1 / 30, clock, nobody, { x: 0, z: 0 }, [])
    expect(crowd.walkers.filter((w) => w.tour)).toHaveLength(12); expect(standing(place)).toHaveLength(12)
  })
  it('is over for whoever leaves: they walk alone again', () => { for (let clock = 0; clock < 3; clock += 1 / 30) crowd.step(1 / 30, clock, nobody, { x: 900, z: 0 }, []); expect(crowd.walkers.filter((w) => w.tour)).toEqual([]) })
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
    const other = new Crowd({ walks, places: [], crossings: [], ground: square, poles: [] }, Array.from({ length: 500 }, () => 1.3))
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
  const field = new Field(pack('city/field.bin.gz').of.near as Uint8Array), roads = new Roads(town.streets, town.signals)
  const ground_: Ground = { wall: (x, z) => field.wall(x, z), road: (x, z) => field.road(x, z), firm: () => true }
  const crossings = zebras(new Float32Array(unpacked('city/paint.bin.gz')), ground_, (x, z) => roads.lightAt(x, z, -1))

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
  it('walks round what stands in the square, and picks ways that lead past it', () => {
    const things = [...sol, ...mouthsOf(town, (x, z) => field.wall(x, z), (x, z) => field.road(x, z)).map(asThing)], poles = things.flatMap((t) => t.posts).filter((p) => Math.abs(p.x + 60) < 170 && Math.abs(p.z - 135) < 170), there = { x: -60, z: 135 }
    const crowd = new Crowd({ walks: town.walks, places: [], crossings, ground: ground_, poles, lively: lively(town) }, Array.from({ length: 500 }, () => 1.3))
    crowd.settle(there)
    // Every quarter of a metre that lies well inside a post.
    const full = new Set<number>(), cell = (x: number, z: number) => Math.floor(x * 4) * 4096 + Math.floor(z * 4)
    for (const p of poles) for (let x = p.x - p.r; x <= p.x + p.r; x += 0.12) for (let z = p.z - p.r; z <= p.z + p.r; z += 0.12) if (Math.hypot(p.x - x, p.z - z) < p.r - 0.2) full.add(cell(x, z))
    const hit = (x: number, z: number) => full.has(cell(x, z))
    let inside = 0, seen = 0, ways = 0, barred = 0
    for (let i = 0; i < 750; i++) {
      crowd.step(1 / 25, i / 25, nobody, there, [])
      for (const w of crowd.walkers) {
        if (w.x > 9e4) continue
        if (i % 50 === 0) { seen++; if (hit(w.x, w.z)) inside++ }
        if (w.doing !== 'roam' || w.lead || w.since > 0.05) continue
        const [gx, gz] = w.goal, far = Math.hypot(gx - w.x, gz - w.z)
        ways++
        for (let d = 2; d < far; d += 0.3) if (hit(w.x + ((gx - w.x) * d) / far, w.z + ((gz - w.z) * d) / far)) { barred++; break }
      }
    }
    expect(inside / seen).toBeLessThan(0.002)
    expect(ways).toBeGreaterThan(50); expect(barred / ways).toBeLessThan(0.03)
  })
  it('fills the Gran Vía more than the streets behind it, and keeps it so', () => {
    const much = lively(town), via = { x: 60, z: -212 }
    const crowd = new Crowd({ walks: town.walks, places: [], crossings, ground: ground_, poles: [], lively: much }, Array.from({ length: 900 }, () => 1.3))
    crowd.settle(via)
    const share = () => { const here = crowd.walkers.filter((w) => w.x < 9e4); return here.filter((w) => much(w.x, w.z) > 0.6).length / here.length }
    expect(share()).toBeGreaterThan(0.6)
    for (let clock = 0; clock < 90; clock += 1 / 20) crowd.step(1 / 20, clock, nobody, via, [])
    expect(share()).toBeGreaterThan(0.55)
  })
  it('is there at once after a jump to another street', () => {
    const crowd = new Crowd({ walks: town.walks, places: [], crossings, ground: ground_, poles: [] }, Array.from({ length: 300 }, () => 1.2)), to = { x: -245, z: -245 }
    crowd.settle({ x: 576, z: -93 })
    crowd.step(1 / 30, 0, nobody, { x: 576, z: -93 }, [])
    crowd.settle(to)
    crowd.makeRoom(to)
    const far = crowd.walkers.map((w) => Math.hypot(w.x - to.x, w.z - to.z))
    // Between 25 and 36, as chance has it.
    expect(far.filter((d) => d < 50).length).toBeGreaterThan(18)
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
