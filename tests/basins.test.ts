import { describe, expect, it } from 'vitest'
import { BASIN, BIRTH, birth, CLOUD, cloud, STEP } from '../src/city/espana/fountains'
import { run } from '../src/city/espana/mould'
import { paint, Shape } from '../src/city/shape'
import { inside } from '../src/city/streets'
import { turned, type Spot } from '../src/city/thing'
import { land, town } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13, both = [cloud, birth]
const built = (thing: typeof cloud) => { const s = new Shape(); thing.build(s, ground); return s }
const area = (line: Spot[]) => line.reduce((sum, [x, y], i) => { const [u, v] = line[(i + 1) % line.length]; return sum + (x * v - u * y) / 2 }, 0)
/** The basin on the map. */
const rim = BASIN.map(([u, w]) => turned(BIRTH, u, w))

describe('the marble cloud and the birth of water', () => {
  it('are whole: no corner without a place, none far from its fountain', () => {
    for (const thing of both) {
      const s = built(thing), { x, z } = thing.room[0]
      expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite), thing.name).toBe(true)
      let far = 0; for (let i = 0; i < s.pos.length; i += 3) far = Math.max(far, Math.hypot(s.pos[i] - x, s.pos[i + 2] - z))
      expect(far, thing.name).toBeLessThan(12); expect(s.idx.length / 3, thing.name).toBeLessThan(30000)
    }
  })
  it('stand on the pavement on every side, however it falls', () => {
    for (const [thing, line, out] of [[cloud, Array.from({ length: 24 }, (_, i): Spot => [CLOUD.x + Math.sin(i * 0.2618) * 7.65, CLOUD.z + Math.cos(i * 0.2618) * 7.65]), 0.5], [birth, BASIN.map(([u, w]) => turned(BIRTH, u * 1.03, w * 1.03)), 1.3]] as [typeof cloud, Spot[], number][]) {
      const s = built(thing)
      for (const [x, z] of line) {
        let low = Infinity, high = -Infinity
        for (let i = 0; i < s.pos.length; i += 3) if (Math.hypot(s.pos[i] - x, s.pos[i + 2] - z) < out) { low = Math.min(low, s.pos[i + 1]); high = Math.max(high, s.pos[i + 1]) }
        expect(low, `${thing.name} ${x}`).toBeLessThan(ground(x, z)); expect(high, `${thing.name} ${x}`).toBeGreaterThan(ground(x, z))
      }
    }
  })
  it('let the water fall down, and into their own basin', () => {
    for (const thing of both) for (const { a, b, top } of thing.jets!(ground)[0].jets) {
      expect(top).toBeGreaterThan(0); expect(b[1]).toBeLessThan(a[1] + 0.05)
      if (thing === cloud) expect(Math.hypot(b[0] - CLOUD.x, b[2] - CLOUD.z)).toBeLessThan(CLOUD.pool)
      else expect(inside(rim, b[0], b[2])).toBe(true)
    }
  })
  it('have a basin that runs against the clock, with corners where the rounds meet the bows', () => {
    expect(Math.abs(area(BASIN))).toBeGreaterThan(180); expect(Math.sign(area(BASIN))).toBe(Math.sign(area([[-1, 1], [1, 1], [1, -1], [-1, -1]])))
    expect(Math.max(...BASIN.map(([u]) => u))).toBeCloseTo(10.35, 1); expect(Math.max(...BASIN.map(([, w]) => w))).toBeCloseTo(6.6, 1)
  })
  it('seat people on the rim only where their feet reach the step', () => {
    const seats = birth.seats!(ground)
    expect(seats.length).toBeGreaterThan(5)
    for (const { x, z, high } of seats) { expect(high - ground(x, z)).toBeGreaterThan(0.35); expect(high - ground(x, z)).toBeLessThan(0.9) }
  })
  it('have two maidens on the old stone, back to back', () => {
    const list = birth.figures!(ground)
    expect(list.map((f) => f.name)).toEqual(['nymph', 'nymph'])
    expect(Math.abs(Math.cos(list[0].turn - list[1].turn) + 1)).toBeLessThan(1e-6)
    for (const { x, z } of list) expect(inside(rim, x, z)).toBe(true)
  })
  it('keep riders out, and no tree grows in the water', () => {
    for (const thing of both) for (const line of thing.shut!) for (const tree of town.trees as unknown as number[][]) expect(inside(line, tree[0], tree[1])).toBe(false)
    expect(birth.posts.length).toBeGreaterThan(40); expect(cloud.posts[0].r).toBe(CLOUD.rim)
  })
})

describe('a moulding that follows the ground', () => {
  const square: Spot[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]], what = paint([1, 1, 1], 'stone'), draw = (lift?: (u: number, w: number) => number) => { const s = new Shape(); run(s, square, [[0, 0], [0, 1]], what, true, lift); return s.pos }
  it('lies level unless told otherwise, and rises with it else', () => {
    const level = draw(), risen = draw((u) => u * 0.5)
    for (let i = 0; i < level.length; i += 3) { expect(level[i + 1] === 0 || level[i + 1] === 1).toBe(true); expect(risen[i + 1]).toBeCloseTo(level[i + 1] + level[i] * 0.5, 6) }
  })
})

describe('the step round the birth of water', () => {
  it('never folds over itself: one turn about the middle, the same way all along', () => {
    let turn = 0
    STEP.forEach(([u, w], i) => { const [p, q] = STEP[(i + 1) % STEP.length], d = Math.atan2(u * q - w * p, u * p + w * q); turn += d; expect(Math.sign(d), `${u}, ${w}`).toBe(Math.sign(area(BASIN))) })
    expect(Math.abs(turn)).toBeCloseTo(Math.PI * 2, 6); expect(Math.abs(area(STEP))).toBeGreaterThan(Math.abs(area(BASIN)) + 40)
  })
})
