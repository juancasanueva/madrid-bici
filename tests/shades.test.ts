import { describe, expect, it } from 'vitest'
import { C, P } from '../src/city/modules'
import { ONLY } from '../src/city/piece'
import { CELL_, put, reach, street } from './houses'

const { cells } = street(90), key = (c: Float32Array) => `${c[0].toFixed(1)},${c[1].toFixed(1)}`
const houses = (list: { c: Float32Array }[]) => new Set(list.map(({ c }) => c[12]))

describe('shutters', () => {
  it('are closed before some windows of the houses that have them, on no other', () => {
    const open = cells(C.shutter), shut = cells(C.shut), with_ = houses(open)
    expect(shut.length / (shut.length + open.length)).toBeGreaterThan(0.12); expect(shut.length / (shut.length + open.length)).toBeLessThan(0.4)
    for (const h of houses(shut)) expect(with_.has(h)).toBe(true)
    // Both ways: both leaves to, or one ajar.
    const both = shut.filter(({ c }) => c[14] & 8).length; expect(both).toBeGreaterThan(shut.length * 0.3); expect(both).toBeLessThan(shut.length)
  })
  it('cover the whole opening, or leave one leaf ajar out of the wall', () => {
    for (const level of [0, 1]) {
      const leaves = put(C.shut, level).filter((t) => t.part === P.louvre)
      const to = leaves.filter((t) => t.only !== ONLY.open), [a, b] = reach(to, 0), [low, high] = reach(to, 1)
      expect(a).toBeLessThan(-CELL_.open / 2 + 0.03); expect(b).toBeGreaterThan(CELL_.open / 2 - 0.03); expect(low).toBeLessThan(0.05); expect(high).toBeGreaterThan(CELL_.tall - 0.05)
      expect(reach(to, 2)[1]).toBeLessThan(0.02)
      const ajar = leaves.filter((t) => t.only === ONLY.open); expect(reach(ajar, 2)[1]).toBeGreaterThan(0.2); expect(reach(ajar, 0)[0]).toBeGreaterThan(0)
    }
  })
  it('cost less than the window they hide', () => { for (const level of [0, 1]) expect(put(C.shut, level).length).toBeLessThanOrEqual(put(C.shutter, level).length) })
})

describe('blinds of slats', () => {
  const hung = cells(C.drape)
  it('hang from over the opening, over the rail and down before it', () => {
    const list = put(C.drape, 0).filter((t) => t.part === P.awning), [low, high] = reach(list, 1)
    expect(high).toBeGreaterThan(CELL_.tall); expect(low).toBeGreaterThan(0.2); expect(low).toBeLessThan(0.7)
    // Nothing of it goes through the rail, which is a little over a metre high.
    for (const t of list) for (const p of t.at) if (p[2] < CELL_.reach) expect(p[1]).toBeGreaterThan(1.02)
    const [l, r] = reach(list, 0); expect(l).toBeLessThan(-CELL_.open / 2); expect(r).toBeGreaterThan(CELL_.open / 2)
    expect(list.length).toBeLessThan(40)
  })
  it('or straight down before the door, on balconies only and never under an awning', () => {
    const balconies = new Map(cells(C.french, C.eared, C.simple, C.wide, C.shutter).map(({ c }) => [key(c), c])), awnings = new Set(cells(C.toldo).map(({ c }) => key(c)))
    expect(hung.length).toBeGreaterThan(40)
    for (const { c } of hung) { expect(balconies.has(key(c)), key(c)).toBe(true); expect(awnings.has(key(c))).toBe(false); expect(c[10] === balconies.get(key(c))![10] || c[10] < 0.05).toBe(true) }
    const straight = hung.filter(({ c }) => c[10] < 0.05).length; expect(straight).toBeGreaterThan(5); expect(straight).toBeLessThan(hung.length * 0.6)
  })
  it('never through the flowers on the rail', () => {
    const pots = new Set(cells(C.plants).map(({ c }) => key(c))), over = hung.filter(({ c }) => c[10] > 0.1)
    expect(hung.some(({ c }) => pots.has(key(c)))).toBe(true); for (const { c } of over) expect(pots.has(key(c)), key(c)).toBe(false)
  })
  it('on some houses only, and not before every window there', () => {
    const with_ = houses(hung), all = houses(cells(C.french, C.eared, C.simple, C.wide, C.shutter))
    expect(with_.size / all.size).toBeGreaterThan(0.15); expect(with_.size / all.size).toBeLessThan(0.55)
  })
})

describe('awnings', () => {
  it('are held by an arm at each side', () => {
    for (const level of [0, 1]) for (const s of [-1, 1]) {
      const arm = put(C.toldo, level).filter((t) => t.part === P.iron && t.at.every((p) => p[0] * s > CELL_.open / 2))
      expect(arm.length).toBeGreaterThan(1); const [near, far] = reach(arm, 2); expect(near).toBeLessThan(0.1); expect(far).toBeGreaterThan(CELL_.reach + 0.1)
    }
  })
  it('have a hem cut into waves on some houses', () => {
    const cut = put(C.toldo, 0).filter((t) => t.only === ONLY.solid), straight = put(C.toldo, 0).filter((t) => t.only === ONLY.open)
    expect(cut.length).toBeGreaterThan(20); expect(straight.length).toBeGreaterThan(1)
    const all = street(300).cells(C.toldo), waves = houses(all.filter(({ c }) => c[14] & 8)), plain = houses(all.filter(({ c }) => !(c[14] & 8)))
    expect(waves.size).toBeGreaterThan(5); expect(plain.size).toBeGreaterThan(5); for (const h of waves) expect(plain.has(h)).toBe(false)
  })
})
