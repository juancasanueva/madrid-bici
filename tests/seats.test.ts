import { describe, expect, it } from 'vitest'
import { Crowd, gesture, STAY, type Ground } from '../src/city/crowd'
import { filled, seatsOf, type Seat } from '../src/city/seats'

const nobody = { x: 1e6, z: 1e6, heading: 0, speed: 0 }
const ground: Ground = { wall: (_, z) => 12 - Math.abs(z), road: (_, z) => 4 - Math.abs(z), firm: () => true }
const walks: [number, number][][] = [[[-150, 10.5], [150, 10.5]], [[150, -10.5], [-150, -10.5]]]
const make = () => {
  const seats: Seat[] = [], things: { x: number; z: number; r: number }[] = []
  for (let x = -120; x <= 120; x += 12) { seats.push(...seatsOf(x % 24 ? 'bench' : 'table', x, 0.1, 7.5, x)); things.push({ x, z: 7.5, r: 0.7 }) }
  const crowd = new Crowd({ walks, places: [], crossings: [], ground, poles: things, seats }, Array.from({ length: 260 }, (_, i) => 1.1 + (i % 5) * 0.07))
  crowd.settle({ x: 0, z: 0 })
  return { crowd, seats }
}

describe('seats', () => {
  it('stand round their table and look at its middle', () => {
    for (const s of seatsOf('table', 5, 0.2, -3, 0.7)) {
      const far = Math.hypot(s.x - 5, s.z + 3), to = Math.atan2(5 - s.x, -(-3 - s.z))
      expect(far).toBeGreaterThan(0.6); expect(far).toBeLessThan(0.75)
      expect(Math.abs(Math.atan2(Math.sin(to - s.look), Math.cos(to - s.look)))).toBeLessThan(0.02)
      expect(s.high).toBeCloseTo(0.66, 2)
      expect(s.with.length).toBe(4)
    }
  })
  it('of a bench lie side by side and look the same way, away from its back', () => {
    // Without a turn the front of a bench looks south.
    const [a, b, c] = seatsOf('bench', 0, 0, 0, 0)
    for (const s of [a, b, c]) expect(Math.abs(s.look)).toBeCloseTo(Math.PI, 5)
    expect(b.x - a.x).toBeGreaterThan(0.5)
    expect(c.x - b.x).toBeGreaterThan(0.5)
  })
})

describe('people on seats', () => {
  it('sit where a seat is, one on each, and leave some free', () => {
    const { crowd, seats } = make(), sitting = crowd.walkers.filter((w) => w.doing === 'sit')
    expect(sitting.length).toBeGreaterThan(20)
    expect(seats.filter((s) => s.taken).length).toBe(sitting.length)
    expect(sitting.length).toBeLessThan(seats.length)
    expect(new Set(sitting.map((w) => w.seat)).size).toBe(sitting.length)
    for (const w of sitting) { expect(w.seat!.taken).toBe(w); expect([w.x, w.z]).toEqual([w.seat!.x, w.seat!.z]); expect(w.heading).toBeCloseTo(w.seat!.look, 6) }
    // Rather with others than alone.
    const tables = [...new Set(seats.filter((s) => s.of === 'table').map((s) => s.with))].map((t) => t.filter((s) => s.taken).length)
    expect(tables.filter((n) => n > 1).length).toBeGreaterThan(tables.filter((n) => n === 1).length)
  })
  it('stay seated, whoever walks or rides by', () => {
    const { crowd } = make(), before = crowd.walkers.filter((w) => w.doing === 'sit').map((w) => ({ w, x: w.x, z: w.z, look: w.heading }))
    const rider = { x: -60, z: 6, heading: Math.PI / 2, speed: 5 }
    for (let clock = 0; clock < 20; clock += 1 / 30) { rider.x += 5 / 30; crowd.step(1 / 30, clock, rider, { x: 0, z: 0 }, []) }
    for (const { w, x, z, look } of before) expect([w.doing, w.x, w.z, w.heading, w.rest]).toEqual(['sit', x, z, look, 1])
  })
  it('free their seat when they go where the rider is', () => {
    const { crowd, seats } = make()
    crowd.settle({ x: 0, z: 0 })
    expect(seats.filter((s) => s.taken).length).toBe(crowd.walkers.filter((w) => w.doing === 'sit').length)
    for (const s of seats) if (s.taken) expect(s.taken.seat).toBe(s)
    // Whoever is far off all seats leaves them empty.
    crowd.settle({ x: 5000, z: 0 })
    expect(seats.every((s) => !s.taken)).toBe(true)
  })
  it('drink, read, lean on the table, or talk in turns, and change only between two rounds', () => {
    const { crowd } = make(), sitting = crowd.walkers.filter((w) => w.doing === 'sit'), kinds = new Set<string>()
    for (const w of sitting) {
      let last = gesture(w, 0)
      const own = new Set<string>()
      for (let t = 0; t < STAY * 5; t += 0.05) {
        const now = gesture(w, t)
        if (now.kind !== last.kind) { expect(now.part).toBeLessThan(0.02); expect(['sit', 'chat']).toContain(now.kind); expect(['sit', 'chat']).toContain(last.kind) }
        own.add(now.kind); kinds.add(now.kind)
        last = now
      }
      if (w.seat!.of !== 'table') { expect(own).not.toContain('lean'); expect(own).not.toContain('sip') }
    }
    for (const k of ['sit', 'chat', 'lean', 'sip', 'read']) expect(kinds).toContain(k)
    // Of those at one table only one talks at a time.
    for (const table of new Set(sitting.map((w) => w.seat!.with))) for (let t = 0; t < STAY * 6; t += 0.37) expect(table.filter((s) => s.taken && gesture(s.taken, t).kind === 'chat').length).toBeLessThan(2)
  })
  it('never appear before the eyes of a rider', () => {
    const { crowd } = make(), rider = { x: -60, z: 0, heading: Math.PI / 2, speed: 9 }
    crowd.settle(rider)
    let last = crowd.walkers.map((w) => w.seat)
    for (let clock = 0; clock < 10; clock += 1 / 30) {
      rider.x += 9 / 30
      crowd.step(1 / 30, clock, rider, rider, [])
      crowd.walkers.forEach((w, i) => { if (w.seat && w.seat !== last[i] && w.x - rider.x > 0 && Math.abs(w.z) < w.x - rider.x) expect(w.x - rider.x).toBeGreaterThan(95) })
      last = crowd.walkers.map((w) => w.seat)
    }
  })
})

describe('people at a counter', () => {
  const bar = () => {
    const seats: Seat[] = []
    for (let k = 0; k < 12; k++) { const list: Seat[] = []; for (let i = 0; i < 4; i++) list.push({ x: k * 6 - 33 + i * 0.9, z: 7.5, high: 0.1, look: 0, of: 'counter', stands: i < 3, with: list, taken: null }); seats.push(...list) }
    const crowd = new Crowd({ walks, places: [], crossings: [], ground, poles: [], seats }, Array.from({ length: 160 }, (_, i) => 1.1 + (i % 5) * 0.07))
    crowd.settle({ x: 0, z: 0 })
    return { seats, there: crowd.walkers.filter((w) => w.seat) }
  }
  it('stay where they are, standing or on a stool, more of them the busier it is', () => {
    const { seats, there } = bar()
    expect(there.length).toBeGreaterThan(seats.length * 0.25); expect(there.length).toBeLessThan(seats.length)
    expect(filled('counter', 1)).toBeGreaterThan(filled('counter', 0.2)); expect(filled('counter', 1)).toBeLessThan(0.9)
    for (const w of there) expect([w.doing, w.rest, w.x, w.z]).toEqual(['sit', 1, w.seat!.x, w.seat!.z])
  })
  it('stand as people in the street do, and talk one at a time', () => {
    const { there } = bar(), kinds = new Set<string>()
    for (const w of there) for (let t = 0; t < STAY * 6; t += 0.31) {
      const { kind } = gesture(w, t)
      if (w.seat!.stands) { kinds.add(kind); expect(['wait', 'talk', 'hear']).toContain(kind) } else expect(['sit', 'chat', 'read', 'lean', 'sip']).toContain(kind)
    }
    expect([...kinds].sort()).toEqual(['hear', 'talk', 'wait'])
    for (const one of new Set(there.map((w) => w.seat!.with))) for (let t = 0; t < STAY * 6; t += 0.37) expect(one.filter((s) => s.taken && ['talk', 'chat'].includes(gesture(s.taken, t).kind)).length).toBeLessThan(2)
  })
})
