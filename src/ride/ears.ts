/** What can be heard where: how loud, from which side, and what happens now and then. Knows nothing of loudspeakers. */
import { stay } from '../city/traffic'

/** Whoever listens; up: metres over the street; aside: how far over or under them that car drives where one street goes over another. */
export interface Ear { x: number; z: number; up: number; heading: number; speed?: number; aside?(car: Engine): number }
interface Spot { x: number; z: number }
export interface Hearable extends Spot { vx: number; vz: number; doing: string; seat: { of: string } | null }
export interface Engine extends Spot { v: number; heading: number; kind: string; long: number; halted: number; seed: number }
export interface World {
  walkers: readonly Hearable[]
  cars: readonly Engine[]
  fountains: readonly Spot[]
  crowns: readonly Spot[]
  /** Metres to the nearest house. */
  wall(x: number, z: number): number
  /** Whether the one who listens is in the way of that car. */
  waits(car: Engine): boolean
  evening: boolean
}
/** loud: 0 to 1; side: -1 to the left, 1 to the right. */
export interface Heard { loud: number; side: number }
export type What = 'glass' | 'cup' | 'air' | 'open' | 'close' | 'step' | 'horn' | 'stroke' | 'siren' | 'blackbird'
/** Something short at a place: loud up to near metres, gone at far; late: seconds until it begins. */
export interface Happening extends Spot { what: What; loud: number; near: number; far: number; late?: number; rate?: number }
interface Dice { next(): number; range(a: number, b: number): number; pick<T>(list: readonly T[]): T; chance(p: number): boolean }

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const apart = (ear: Ear, at: Spot) => Math.hypot(at.x - ear.x, at.z - ear.z, ear.up)

/** All of it up to near, half at twice as far, and nothing from far on. */
export function reaches(ear: Ear, x: number, z: number, near: number, far: number, aside = 0) {
  const d = Math.hypot(x - ear.x, z - ear.z, ear.up, aside)
  return d >= far ? 0 : (near / Math.max(d, near)) * Math.min(1, ((far - d) / far) * 3)
}
export function side(ear: Ear, x: number, z: number) {
  const dx = x - ear.x, dz = z - ear.z
  return (Math.cos(ear.heading) * dx + Math.sin(ear.heading) * dz) / Math.max(Math.hypot(dx, dz, ear.up), 1.5)
}

/** Many like sounds together: their powers add up. full: how much of that makes it as loud as it gets. */
function together<T extends Spot>(ear: Ear, list: readonly T[], near: number, far: number, full: number, weight: (t: T) => number): Heard {
  let sum = 0, right = 0
  for (const t of list) {
    if (Math.abs(t.x - ear.x) > far || Math.abs(t.z - ear.z) > far) continue
    const w = weight(t)
    if (!w) continue
    const p = (w * reaches(ear, t.x, t.z, near, far)) ** 2
    sum += p
    right += p * side(ear, t.x, t.z)
  }
  return { loud: Math.min(Math.sqrt(sum / full), 1), side: sum ? right / sum : 0 }
}

/** The city that never stops, somewhere behind the houses. */
const HUM = 0.24

export function hear(ear: Ear, w: World) {
  const traffic = together(ear, w.cars, 8, 130, 3.2, (c) => (c.kind === 'bus' ? 1.6 : 1) * (0.25 + 0.75 * clamp(c.v / 9)))
  const leaves = together(ear, w.crowns, 7, 45, 5, () => 1), fountain = together(ear, w.fountains, 7, 75, 1, () => 1)
  return {
    people: together(ear, w.walkers, 3, 45, 9, (p) => (p.seat?.of === 'table' ? 0 : p.doing === 'stand' ? 1.2 : 1)),
    terrace: together(ear, w.walkers, 3.2, 64, 5, (p) => (p.seat?.of === 'table' ? 1 : 0)),
    traffic: { loud: Math.min(Math.hypot(HUM, traffic.loud * 0.9), 1), side: traffic.side * 0.5 },
    // Sparrows gather in the trees when the sun goes down; some are in every street.
    sparrows: { loud: clamp((w.evening ? 1 : 0.75) * (0.1 + leaves.loud * 0.9)) * clamp(1 - ear.up / 60), side: leaves.side * 0.5 },
    fountain,
    echo: 0.12 + 0.3 * clamp(1 - (w.wall(ear.x, ear.z) - 3) / 15),
  }
}

const AIR = 343
/** Metres up to which a vehicle is as loud as it gets, and from which on it is not heard. */
const BESIDE = 5, GONE = 65
/** How loud the engine of each is where it stands and where it drives, and its tyres; the rest are cars with petrol. */
const LOUD: Record<string, [number, number, number]> = { bus: [0.5, 1.5, 1.3], van: [0.22, 0.85, 1.1], taxiev: [0, 0, 0.95] }, CAR = [0.13, 0.7, 1]
/** One of the vehicles near by, as one hears it: pitch is that of its engine, shift what comes and goes with its way. */
export interface Voice extends Heard { car: Engine | null; motor: number; roll: number; pitch: number; shift: number; dull: number }

/** The few vehicles that sound for themselves; each keeps its voice as long as it is among the nearest. */
export class Voices {
  private readonly slots: (Engine | null)[]
  constructor(count: number) { this.slots = Array(count).fill(null) }

  of(ear: Ear, cars: readonly Engine[]): Voice[] {
    const { slots } = this, worth = (c: Engine) => reaches(ear, c.x, c.z, BESIDE, GONE, ear.aside?.(c)) * (c.kind === 'bus' ? 1.8 : 1) * (slots.includes(c) ? 1.25 : 1)
    const best = cars.map((car) => ({ car, much: worth(car) })).filter((o) => o.much > 0).sort((a, b) => b.much - a.much).slice(0, slots.length).map((o) => o.car)
    slots.forEach((c, i) => { if (c && !best.includes(c)) slots[i] = null })
    for (const c of best) if (!slots.includes(c)) slots[slots.indexOf(null)] = c
    return slots.map((c) => this.voice(ear, c))
  }

  private voice(ear: Ear, car: Engine | null): Voice {
    if (!car) return { car, loud: 0, side: 0, motor: 0, roll: 0, pitch: 1, shift: 1, dull: 1 }
    const aside = ear.aside?.(car), loud = reaches(ear, car.x, car.z, BESIDE, GONE, aside), [idle, drives, tyres] = LOUD[car.kind] ?? CAR, d = Math.max(Math.hypot(apart(ear, car), aside ?? 0), 1), dx = (car.x - ear.x) / d, dz = (car.z - ear.z) / d
    const own = ear.speed ?? 0, away = (Math.sin(car.heading) * car.v - Math.sin(ear.heading) * own) * dx - (Math.cos(car.heading) * car.v - Math.cos(ear.heading) * own) * dz
    // Every few metres a second the next gear brings the engine down again.
    const gear = car.kind === 'bus' ? 4.2 : 5, high = car.v < 1.2 ? (car.v / 1.2) * 0.3 : 0.3 + ((car.v - 1.2) % gear) / gear
    return { car, loud, side: side(ear, car.x, car.z), motor: loud * (idle + (drives - idle) * clamp(car.v / 5)), roll: loud * tyres * clamp(car.v / 13) ** 1.4, pitch: 1 + high * (car.kind === 'bus' ? 0.55 : 1), shift: AIR / (AIR + away), dull: clamp(d / GONE) }
  }
}

/** Whether somebody on a bicycle keeps that car from driving on; a bus at its stop does not want to yet. */
export function blocks(rider: Spot, car: Engine) {
  const dx = rider.x - car.x, dz = rider.z - car.z, ahead = dx * Math.sin(car.heading) - dz * Math.cos(car.heading)
  return car.v < 0.5 && !car.halted && ahead > car.long / 2 && ahead < car.long / 2 + 7 && Math.abs(dx * Math.cos(car.heading) + dz * Math.sin(car.heading)) < 1.7
}

/** Metres of a step. */
const STEP = 0.74
/** Seconds a driver has patience, and those until the next one loses it. */
const PATIENCE = 5, PEACE = 14
/** The doors begin to close so many seconds before the bus leaves; the recording lasts as long. */
const CLOSING = 5
const sits = (p: Hearable) => p.seat?.of === 'table'

/** What is heard once in a while. Ask it a few times a second. */
export class Ears {
  private readonly buses = new WeakMap<Engine, 'stands' | 'leaves'>()
  private readonly feet = new WeakMap<Hearable, number>()
  private held = 0
  private quiet = 0
  /** Seconds until bells, a siren, a horn far away and a blackbird are due. */
  private bells: number
  private siren: number
  private horn: number
  private bird: number

  constructor(private readonly dice: Dice, private readonly towers: readonly Spot[] = []) {
    this.bells = dice.range(35, 60); this.siren = dice.range(80, 150); this.horn = dice.range(15, 40); this.bird = dice.range(4, 12)
  }

  happen(dt: number, ear: Ear, w: World): Happening[] {
    const out: Happening[] = []
    this.tables(dt, ear, w, out)
    this.stops(ear, w, out)
    this.steps(dt, ear, w, out)
    this.drivers(dt, ear, w, out)
    this.afar(dt, ear, w, out)
    return out
  }

  private tables(dt: number, ear: Ear, w: World, out: Happening[]) {
    const { dice } = this, near = w.walkers.filter((p) => sits(p) && apart(ear, p) < 22)
    if (!near.length || !dice.chance(dt * Math.min(near.length * 0.045, 1.3))) return
    const p = dice.pick(near)
    out.push({ what: dice.chance(0.4) ? 'glass' : 'cup', x: p.x, z: p.z, loud: dice.range(0.25, 0.75), near: 2.5, far: 30, rate: dice.range(0.9, 1.12) })
  }

  private stops(ear: Ear, w: World, out: Happening[]) {
    for (const c of w.cars) {
      if (c.kind !== 'bus') continue
      const was = this.buses.get(c), at = { x: c.x, z: c.z, near: 6, far: 55 }
      if (!c.halted) { if (was) this.buses.delete(c); continue }
      if (apart(ear, c) > 55) continue
      if (!was) {
        this.buses.set(c, 'stands')
        // Whoever comes by later finds the doors open.
        if (c.halted < 1.5) out.push({ what: 'air', ...at, loud: 0.55 }, { what: 'open', ...at, loud: 0.8, late: 0.9 })
      } else if (was === 'stands' && c.halted > stay(c) - CLOSING) { this.buses.set(c, 'leaves'); out.push({ what: 'close', ...at, loud: 0.7 }) }
    }
  }

  private steps(dt: number, ear: Ear, w: World, out: Happening[]) {
    if (ear.up > 3) return
    for (const p of w.walkers) {
      if (Math.abs(p.x - ear.x) > 8 || Math.abs(p.z - ear.z) > 8) continue
      const v = Math.hypot(p.vx, p.vz)
      if (v < 0.4) continue
      const gone = (this.feet.get(p) ?? this.dice.next()) + (v * dt) / STEP
      this.feet.set(p, gone % 1)
      if (gone >= 1) out.push({ what: 'step', x: p.x, z: p.z, loud: this.dice.range(0.14, 0.3), near: 1.3, far: 9, rate: this.dice.range(0.92, 1.08) })
    }
  }

  private drivers(dt: number, ear: Ear, w: World, out: Happening[]) {
    this.quiet -= dt
    this.horn -= dt
    const held = w.cars.find((c) => Math.abs(c.x - ear.x) < 14 && Math.abs(c.z - ear.z) < 14 && w.waits(c))
    this.held = held ? this.held + dt : 0
    if (held && this.held > PATIENCE && this.quiet <= 0) { this.quiet = PEACE; this.held = 0; out.push({ what: 'horn', x: held.x, z: held.z, loud: 0.7, near: 5, far: 140 }) }
    if (this.horn > 0) return
    this.horn = this.dice.range(25, 80)
    // Somebody is always in a hurry, one street further.
    const some = w.cars.filter((c) => { const d = apart(ear, c); return d > 45 && d < 170 && c.kind !== 'bus' })
    if (some.length) { const c = this.dice.pick(some); out.push({ what: 'horn', x: c.x, z: c.z, loud: 0.6, near: 9, far: 220, rate: this.dice.range(0.92, 1.1) }) }
  }

  private afar(dt: number, ear: Ear, w: World, out: Happening[]) {
    const { dice } = this
    this.bells -= dt
    if (this.bells < 0) {
      this.bells = dice.range(130, 260)
      const near = this.towers.filter((t) => Math.hypot(t.x - ear.x, t.z - ear.z) < 480).sort((a, b) => Math.hypot(a.x - ear.x, a.z - ear.z) - Math.hypot(b.x - ear.x, b.z - ear.z))[0]
      if (near) {
        const count = Math.round(dice.range(11, 17)), rate = 0.86 + ((Math.abs(near.x * 7 + near.z * 13) % 100) / 100) * 0.3
        for (let i = 0; i < count; i++) out.push({ what: 'stroke', x: near.x, z: near.z, loud: dice.range(0.5, 0.62), near: 45, far: 700, late: i * 1.06 + dice.range(0, 0.03), rate })
      }
    }
    this.siren -= dt
    if (this.siren < 0) { this.siren = dice.range(180, 330); const a = dice.range(0, Math.PI * 2); out.push({ what: 'siren', x: ear.x + Math.cos(a) * 260, z: ear.z + Math.sin(a) * 260, loud: 0.8, near: 45, far: 600 }) }
    this.bird -= dt
    if (this.bird < 0) {
      this.bird = dice.range(7, 20)
      const near = w.crowns.filter((t) => Math.abs(t.x - ear.x) < 32 && Math.abs(t.z - ear.z) < 32)
      if (near.length > 5) { const t = dice.pick(near); out.push({ what: 'blackbird', x: t.x, z: t.z, loud: 0.5, near: 7, far: 60, rate: dice.range(0.96, 1.05) }) }
    }
  }
}
