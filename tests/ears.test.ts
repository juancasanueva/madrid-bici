import { describe, expect, it } from 'vitest'
import { dice } from '../src/core/dice'
import { blocks, Ears, hear, reaches, side, Voices, type Ear, type Engine, type Hearable, type World } from '../src/ride/ears'

const ear = (over: Partial<Ear> = {}): Ear => ({ x: 0, z: 0, up: 0, heading: 0, ...over })
const table = { of: 'table' as const }
const person = (x: number, z: number, over: Partial<Hearable> = {}): Hearable => ({ x, z, vx: 0, vz: 0, doing: 'stand', seat: null, ...over })
const car = (x: number, z: number, over: Partial<Engine> = {}): Engine => ({ x, z, v: 8, heading: 0, kind: 'sedan', long: 4.4, halted: 0, seed: 0.5, ...over })
const world = (over: Partial<World> = {}): World => ({ walkers: [], cars: [], fountains: [], crowns: [], wall: () => 8, waits: () => false, evening: false, ...over })
/** So many people spread evenly over a disc. */
const crowd = (n: number, r: number, over: Partial<Hearable> = {}) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996, d = r * Math.sqrt((i + 0.5) / n); return person(Math.cos(a) * d, Math.sin(a) * d, over) })
const listen = (ears: Ears, w: World, seconds: number, at = ear(), each: (t: number) => void = () => {}) => {
  const out: { at: number; what: string; x: number; z: number; late: number }[] = []
  for (let t = 0; t < seconds; t += 0.1) { each(t); for (const h of ears.happen(0.1, at, w)) out.push({ at: t, ...h, late: h.late ?? 0 }) }
  return out
}

describe('where a sound is', () => {
  it('falls with the distance and ends', () => {
    expect(reaches(ear(), 2, 0, 5, 60)).toBe(1)
    expect(reaches(ear(), 20, 0, 5, 60)).toBeLessThan(0.26)
    expect(reaches(ear(), 20, 0, 5, 60)).toBeGreaterThan(reaches(ear(), 40, 0, 5, 60))
    expect(reaches(ear(), 61, 0, 5, 60)).toBe(0)
  })
  it('counts the height as well', () => {
    expect(reaches(ear({ up: 80 }), 2, 0, 5, 60)).toBe(0)
  })
  it('is to the right of whoever has it to the right', () => {
    expect(side(ear(), 10, 0)).toBeGreaterThan(0.8)
    expect(side(ear({ heading: Math.PI }), 10, 0)).toBeLessThan(-0.8)
    expect(Math.abs(side(ear(), 0, -10))).toBeLessThan(0.01)
    // What is within reach of the hand has no side worth the name.
    expect(Math.abs(side(ear(), 0.3, 0))).toBeLessThan(0.4)
  })
})

describe('hear', () => {
  it('hears many voices where many people are, few where few are', () => {
    const busy = hear(ear(), world({ walkers: crowd(260, 40) })).people.loud, quiet = hear(ear(), world({ walkers: crowd(6, 40) })).people.loud
    expect(busy).toBeGreaterThan(0.7)
    expect(busy).toBeLessThanOrEqual(1)
    expect(quiet).toBeLessThan(0.25)
    expect(quiet).toBeGreaterThan(0)
    expect(hear(ear(), world()).people.loud).toBe(0)
  })
  it('hears a terrace from where its tables stand', () => {
    const seated = crowd(20, 5, { doing: 'sit', seat: table }).map((p) => ({ ...p, x: p.x - 12 })), h = hear(ear(), world({ walkers: seated }))
    expect(h.terrace.loud).toBeGreaterThan(0.4)
    expect(h.terrace.side).toBeLessThan(-0.5)
    // Those at the tables are not also among the voices of the street.
    expect(h.people.loud).toBeLessThan(h.terrace.loud / 2)
    expect(hear(ear(), world({ walkers: seated.map((p) => ({ ...p, seat: { of: 'bench' as const } })) })).terrace.loud).toBe(0)
  })
  it('hears the terraces all around from the middle of a great square', () => {
    const seated = Array.from({ length: 100 }, (_, i) => person(Math.cos(i / 16) * 36, Math.sin(i / 16) * 36, { doing: 'sit', seat: table })), h = hear(ear(), world({ walkers: seated }))
    expect(h.terrace.loud).toBeGreaterThan(0.25)
    expect(h.terrace.loud).toBeLessThan(0.6)
  })
  it('never loses the city, which grows with the traffic', () => {
    const none = hear(ear(), world()).traffic.loud, many = hear(ear(), world({ cars: Array.from({ length: 24 }, (_, i) => car(i * 8 - 96, 9)) })).traffic.loud
    expect(none).toBeGreaterThan(0.1)
    expect(many).toBeGreaterThan(none * 1.8)
  })
  it('leaves the voices below on the flight in', () => {
    const w = world({ walkers: [...crowd(300, 40), ...crowd(30, 10, { doing: 'sit', seat: table })] }), high = hear(ear({ up: 120 }), w)
    expect(high.people.loud).toBeLessThan(0.05)
    expect(high.terrace.loud).toBeLessThan(0.05)
    expect(high.traffic.loud).toBeGreaterThan(0.1)
  })
  it('has more birds under trees, and the nearest fountain', () => {
    const crowns = Array.from({ length: 30 }, (_, i) => ({ x: (i % 6) * 8 - 20, z: Math.floor(i / 6) * 8 - 16 })), h = hear(ear(), world({ crowns, fountains: [{ x: 14, z: 0 }, { x: 300, z: 0 }] }))
    expect(h.sparrows.loud).toBeGreaterThan(hear(ear(), world()).sparrows.loud * 2)
    expect(hear(ear(), world({ crowns, evening: true })).sparrows.loud).toBeGreaterThan(h.sparrows.loud)
    expect(h.fountain.loud).toBeGreaterThan(0.3)
    expect(h.fountain.side).toBeGreaterThan(0.8)
    expect(hear(ear(), world({ fountains: [{ x: 300, z: 0 }] })).fountain.loud).toBe(0)
  })
  it('echoes between houses, not on a wide square', () => {
    expect(hear(ear(), world({ wall: () => 4 })).echo).toBeGreaterThan(hear(ear(), world({ wall: () => 30 })).echo * 1.8)
  })
})

describe('Voices', () => {
  it('hears a car on the street far below or above as far away as it is, not beside the wheels', () => {
    const [beside] = new Voices(1).of(ear({ aside: () => 0 }), [car(4, 0)]), [below] = new Voices(1).of(ear({ aside: () => 22 }), [car(4, 0)]), [plain] = new Voices(1).of(ear(), [car(4, 0)])
    expect(beside).toEqual(plain); expect(below.loud).toBeLessThan(plain.loud * 0.5); expect(below.loud).toBeGreaterThan(0); expect(below.dull).toBeGreaterThan(plain.dull)
    // The nearer one is heard first where there is a voice for only one.
    const [low, near] = [car(1, 0, { seed: 0.1 }), car(12, 0, { seed: 0.9 })]
    expect(new Voices(1).of(ear({ aside: (c) => (c === low ? 22 : 0) }), [low, near])[0].car).toBe(near); expect(new Voices(1).of(ear(), [low, near])[0].car).toBe(low)
  })
  it('gives the nearest vehicles a voice each and lets them keep it', () => {
    const cars = [car(5, 0), car(10, 0), car(15, 0), car(200, 0)], voices = new Voices(3), first = voices.of(ear(), cars).map((v) => v.car)
    expect(new Set(first)).toEqual(new Set(cars.slice(0, 3)))
    // They change their order, but nobody changes voice.
    cars[0].x = 16; cars[2].x = 6
    expect(voices.of(ear(), cars).map((v) => v.car)).toEqual(first)
    // One drives away, another comes: only that voice changes hands.
    cars[1].x = 300; cars[3].x = 9
    const now = voices.of(ear(), cars).map((v) => v.car)
    expect(now).toContain(cars[3])
    expect(now.filter((c, i) => c === first[i]).length).toBe(2)
  })
  it('makes buses loud, electric taxis quiet, and those that stand quieter than those that drive', () => {
    const loud = (over: Partial<Engine>) => { const v = new Voices(1).of(ear(), [car(8, 0, over)])[0]; return Math.hypot(v.motor, v.roll) }
    expect(loud({ kind: 'bus' })).toBeGreaterThan(loud({}))
    expect(loud({ kind: 'taxiev' })).toBeLessThan(loud({}))
    expect(loud({ v: 0 })).toBeLessThan(loud({}))
    expect(loud({ kind: 'taxiev', v: 0 })).toBeLessThan(0.01)
  })
  it('sounds higher as it comes and lower as it goes', () => {
    const rate = (x: number) => new Voices(1).of(ear(), [car(x, 0, { heading: Math.PI / 2, v: 14 })])[0].shift
    expect(rate(-10)).toBeGreaterThan(1.03)
    expect(rate(10)).toBeLessThan(0.97)
  })
})

describe('what happens', () => {
  it('clinks where people sit at tables, and nowhere else', () => {
    const seated = crowd(24, 6, { doing: 'sit', seat: table }).map((p) => ({ ...p, x: p.x + 9 })), heard = listen(new Ears(dice(1)), world({ walkers: seated }), 60).filter((h) => h.what === 'glass' || h.what === 'cup')
    expect(heard.length).toBeGreaterThan(15)
    expect(heard.length).toBeLessThan(120)
    for (const h of heard) expect(seated.some((p) => Math.hypot(p.x - h.x, p.z - h.z) < 1)).toBe(true)
    expect(listen(new Ears(dice(1)), world({ walkers: crowd(24, 6) }), 60).some((h) => h.what === 'glass' || h.what === 'cup')).toBe(false)
  })
  it('hears a bus halt, open its doors and close them before it leaves', () => {
    const bus = car(12, -5, { kind: 'bus', v: 0, seed: 0.31 }), w = world({ cars: [bus] })
    const heard = listen(new Ears(dice(1)), w, 30, ear(), (t) => { bus.halted = t < 5 ? 0 : t < 16 ? t - 5 : 0 }).filter((h) => ['air', 'open', 'close'].includes(h.what))
    expect(heard.map((h) => h.what)).toEqual(['air', 'open', 'close'])
    expect(heard[1].at + heard[1].late).toBeGreaterThan(heard[0].at)
    expect(heard[2].at).toBeGreaterThan(9)
    expect(heard[2].at).toBeLessThan(13)
    for (const h of heard) expect([h.x, h.z]).toEqual([12, -5])
    bus.x = 200
    expect(listen(new Ears(dice(1)), w, 30, ear(), (t) => { bus.halted = t < 5 ? 0 : t < 16 ? t - 5 : 0 }).some((h) => h.what === 'open')).toBe(false)
  })
  it('hears the steps of who walks past, in their own time', () => {
    const w = person(2, 0, { doing: 'walk', vx: 0, vz: 1.4 }), heard = listen(new Ears(dice(1)), world({ walkers: [w, person(-2, 0), person(30, 0, { doing: 'walk', vz: 1.4 })] }), 20).filter((h) => h.what === 'step')
    expect(heard.length).toBeGreaterThan(30)
    expect(heard.length).toBeLessThan(46)
    for (const h of heard) expect(h.x).toBe(2)
  })
  it('is honked at when it holds up a driver for long, once in a while', () => {
    const held = car(0, 7, { v: 0 }), w = world({ cars: [held], waits: (c) => c === held }), heard = listen(new Ears(dice(1)), w, 12).filter((h) => h.what === 'horn')
    expect(heard.length).toBe(1)
    expect(heard[0].at).toBeGreaterThan(4)
    expect(heard[0].z).toBe(7)
    expect(listen(new Ears(dice(1)), { ...w, waits: () => false }, 12).filter((h) => h.what === 'horn').length).toBe(0)
  })
  it('now and then hears bells and a siren from afar', () => {
    const heard = listen(new Ears(dice(1), [{ x: 200, z: 0 }]), world({ cars: [car(80, 0)] }), 600), strokes = heard.filter((h) => h.what === 'stroke')
    expect(strokes.length).toBeGreaterThan(20)
    for (const s of strokes) expect(s.x).toBe(200)
    expect(heard.filter((h) => h.what === 'siren').length).toBeGreaterThan(0)
    expect(heard.filter((h) => h.what === 'siren').length).toBeLessThan(6)
    // Out of hearing of every tower there are none.
    expect(listen(new Ears(dice(1), [{ x: 3000, z: 0 }]), world(), 600).some((h) => h.what === 'stroke')).toBe(false)
  })
})

describe('blocks', () => {
  it('is whoever stands before a car that wants to go on', () => {
    const waiting = car(0, 0, { v: 0 })
    expect(blocks({ x: 0, z: -5 }, waiting)).toBe(true)
    expect(blocks({ x: 0, z: 5 }, waiting)).toBe(false)
    expect(blocks({ x: 3, z: -5 }, waiting)).toBe(false)
    expect(blocks({ x: 0, z: -5 }, { ...waiting, v: 5 })).toBe(false)
    // A bus that stands at its stop is not in a hurry yet.
    expect(blocks({ x: 0, z: -9 }, { ...waiting, kind: 'bus', long: 12, halted: 6 })).toBe(false)
    expect(blocks({ x: 0, z: -9 }, { ...waiting, kind: 'bus', long: 12 })).toBe(true)
  })
})
