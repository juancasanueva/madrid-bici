import { describe, expect, it } from 'vitest'
import { CORNICE, FLOOR, FRONT, palace, RAIL, SKYLINE, TORCHES } from '../src/city/oriente/palace'
import { at, ORIGIN, own } from '../src/city/oriente/places'
import { things } from '../src/city/models'
import { KERB } from '../src/city/map'
import { Shape } from '../src/city/shape'
import { pack } from './files'
import { land, wall } from './town'

const s = new Shape()
palace.build(s, (x, z) => land.at(x, z) + KERB)
const corners = Array.from({ length: s.corners }, (_, i) => { const [u, w] = own(s.pos[i * 3], s.pos[i * 3 + 2]); return [u, s.pos[i * 3 + 1], w] as const })
const middle = FRONT[2], centre = (middle.from + middle.to) / 2

describe('the east front of the palace', () => {
  it('is laid out as the walls of the city data stand', () => {
    for (const { from, to, u } of FRONT) for (const t of [0.15, 0.5, 0.85]) {
      const w = from + (to - from) * t
      expect(wall(...at(u - 1.5, w)), `inside at ${w}`).toBeLessThan(0); expect(wall(...at(u + 2, w)), `outside at ${w}`).toBeGreaterThan(0)
    }
  })
  it('steps forward in the middle and at both ends', () => {
    const [north, , mid, , south] = FRONT
    for (const long of [FRONT[1], FRONT[3]]) for (const out of [north, mid, south]) expect(out.u).toBeGreaterThan(long.u)
  })
  it('has the royal arms in its middle, higher than all else', () => {
    const top = corners.reduce((a, b) => (b[1] > a[1] ? b : a))
    expect(top[2]).toBeCloseTo(centre, 0); expect(top[1]).toBeGreaterThan(FLOOR + RAIL + 4)
  })
  it('carries kings and urns on its balustrade, each king on a plinth and with his face to the square', () => {
    const kings = palace.figures!()
    expect(kings).toHaveLength(SKYLINE.filter((p) => p.king).length); expect(kings).toHaveLength(8); expect(SKYLINE.length - kings.length).toBeGreaterThanOrEqual(8)
    const along = SKYLINE.filter((p) => p.king).map((p) => p.w - centre).sort((p, q) => p - q)
    along.slice(2, 6).forEach((w, i) => expect(w + along[5 - i], `king ${i}`).toBeCloseTo(0, 1))
    for (const k of kings) { expect(k.y).toBeCloseTo(FLOOR + RAIL + 0.42); expect(Math.sin(k.turn - ORIGIN.turn)).toBeCloseTo(-1); expect(own(k.x, k.z)[0]).toBeGreaterThan(-117) }
    SKYLINE.forEach((p, i) => SKYLINE.slice(i + 1).forEach((q) => expect(Math.hypot(p.u - q.u, p.w - q.w)).toBeGreaterThan(2)))
  })
  it('has its door on the axis of the square, on the pavement and not in the air, with a lamp on either side one cannot ride through', () => {
    const low = corners.filter(([, y]) => y < 3)
    const [a, b] = [Math.min(...low.map((p) => p[2])), Math.max(...low.map((p) => p[2]))]
    expect((a + b) / 2).toBeCloseTo(centre, 1); expect(b - a).toBeLessThan(8)
    expect(Math.min(...low.map((p) => p[1]))).toBeLessThan(land.at(...at(middle.u + 2, centre)) + KERB)
    expect(TORCHES).toHaveLength(2)
    for (const [x, z] of TORCHES) { expect(wall(x, z)).toBeGreaterThan(0.5); expect(palace.posts.some((p) => p.x === x && p.z === z)).toBe(true) }
  })
  it('adds nothing between the door and the cornice but columns, and stays light', () => {
    expect(Math.min(...corners.filter(([, y]) => y > 12).map(([u]) => u))).toBeGreaterThan(-117.5)
    expect(corners.some(([, y]) => y > FLOOR + CORNICE)).toBe(true)
    expect(s.idx.length / 3).toBeLessThan(40000)
    for (const list of [s.pos, s.nor, s.tone, s.feel]) expect(list.every(Number.isFinite)).toBe(true)
  })
})

describe('the bays of the palace', () => {
  const all = things(pack('models/landmarks.bin.gz'))
  it.each(['royal_a', 'royal_b'])('let no daylight through their joints: %s', (name) => {
    const { position: place, normal } = all.get(name)!.attributes
    const behind = Array.from({ length: place.count }, (_, i) => i).filter((i) => place.getZ(i) < -0.6 && normal.getZ(i) > 0.9)
    const x = behind.map((i) => place.getX(i)), y = behind.map((i) => place.getY(i))
    expect(Math.max(...x) - Math.min(...x)).toBeCloseTo(5.6, 1); expect(Math.min(...y)).toBeCloseTo(0, 1); expect(Math.max(...y)).toBeGreaterThan(9.9)
  })
})
