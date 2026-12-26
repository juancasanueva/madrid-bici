import { describe, expect, it } from 'vitest'
import { KERB } from '../src/city/data'
import { pierced } from '../src/city/hole'
import { asThing, mouthsOf } from '../src/city/mouths'
import { FREE, Shape, STUFF } from '../src/city/shape'
import { sol } from '../src/city/sol'
import { STATION } from '../src/city/sol/places'
import { BASE, net, SHELLS } from '../src/city/sol/station'
import { fence } from '../src/city/thing'
import { ground, land, road, town, wall } from './town'

const high = (x: number, z: number) => land.at(x, z) + KERB
const built = (name: string) => { const thing = sol.find((t) => t.name === name)!, s = new Shape(), panes = thing.build(s, high) ?? []; return { thing, s, panes } }

describe('everything in the Puerta del Sol', () => {
  it('stands on the pavement, off the houses, and keeps off everything else there', () => {
    const all = [...sol, ...mouthsOf(town, wall, road).map(asThing)]
    for (const thing of sol) {
      for (const p of thing.posts) { expect(wall(p.x, p.z), `${thing.name} ${p.x} ${p.z}`).toBeGreaterThan(p.r); expect(road(p.x, p.z), `${thing.name} ${p.x} ${p.z}`).toBeLessThan(0) }
      for (const other of all) if (other !== thing) for (const p of thing.posts) for (const q of other.posts) expect(Math.hypot(p.x - q.x, p.z - q.z), `${thing.name} and ${other.name}`).toBeGreaterThan(p.r + q.r)
    }
  })
  it('is whole: numbers everywhere, faces that show their front to their normals, and not too much of it', () => {
    for (const { name } of sol) {
      const { s, panes } = built(name)
      expect([s.pos, s.nor, s.tone, s.feel, panes.flat(2)].every((list) => list.every(Number.isFinite)), name).toBe(true)
      expect(s.idx.length / 3, name).toBeLessThan(40000)
      let wrong = 0
      for (let t = 0; t < s.idx.length; t += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => s.idx[t + k] * 3), u = [0, 1, 2].map((k) => s.pos[b + k] - s.pos[a + k]), v = [0, 1, 2].map((k) => s.pos[c + k] - s.pos[a + k])
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n)
        if (l > 1e-7 && (n[0] * s.nor[a] + n[1] * s.nor[a + 1] + n[2] * s.nor[a + 2]) / l < -0.05) wrong++
      }
      expect(wrong, name).toBe(0)
    }
  })
})

it('a fence leaves no gap for a bicycle, open or closed', () => {
  const line: [number, number][] = [[0, 0], [4, 0], [4, 3]]
  for (const closed of [false, true]) { const posts = fence(line, 0.3, closed); for (let i = 0; i + (closed ? 0 : 1) < posts.length; i++) { const p = posts[i], q = posts[(i + 1) % posts.length]; expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(0.6) } }
  expect(fence(line, 0.3).some((p) => p.x < 3 && p.z > 0.8)).toBe(false)
  expect(fence(line, 0.3, true).some((p) => p.x < 3 && p.z > 0.8)).toBe(true)
})

describe('the station under the dome', () => {
  it('lies where the map has it, high at the mouth and low at the far end', () => {
    const { s, panes } = built('station'), y = high(STATION.x, STATION.z), xs = panes.flat().map((p) => p[0]), top = (x0: number, x1: number) => Math.max(...panes.flat().filter((p) => p[0] > x0 && p[0] < x1).map((p) => p[1])) - y
    expect(Math.max(...xs)).toBeCloseTo(-26.8, 0); expect(Math.min(...xs)).toBeGreaterThan(-51.5)
    expect(top(-34, -27)).toBeGreaterThan(4.6); expect(top(-50, -44)).toBeLessThan(3.8)
    expect(Math.min(...s.pos.filter((_, i) => i % 3 === 1))).toBeLessThan(y - 5)
  })
  it('is a closed net: every bar but those at the rim holds two panes', () => {
    for (const shell of SHELLS) {
      const { panes, bars } = net(shell), key = (a: readonly number[], b: readonly number[]) => [a, b].map((p) => p.map((v) => v.toFixed(3)).join()).sort().join(' '), count = new Map<string, number>()
      for (const p of panes) p.forEach((a, i) => { const k = key(a, p[(i + 1) % 3]); count.set(k, (count.get(k) ?? 0) + 1) })
      for (const [a, b] of bars) { const n = count.get(key(a, b)); const rim = Math.max(a[1], b[1]) < BASE + 0.02 || (a[2] === b[2] && (Math.abs(a[2] + shell.from) < 0.01 || Math.abs(a[2] + shell.to) < 0.01)); expect(n).toBe(rim ? 1 : 2) }
      expect(panes.length).toBeGreaterThan(100)
    }
  })
  it('opens the pavement under itself, stairs and hall', () => {
    const { thing } = built('station'), cut = pierced(ground(), thing.holes)
    expect(thing.holes.length).toBe(2)
    expect(cut.idx.length).not.toBe(ground().idx.length)
  })
})

describe('the benches', () => {
  const thing = sol.find((t) => t.name === 'benches')!, seats = thing.seats!(high)
  it('have seats for many, on the slab, looking away from it', () => {
    expect(seats.length).toBeGreaterThan(100)
    for (const s of seats) {
      expect(s.high - high(s.x, s.z)).toBeCloseTo(0.45, 5)
      const near = (x: number, z: number) => Math.min(...thing.posts.map((p) => Math.hypot(p.x - x, p.z - z)))
      expect(near(s.x, s.z)).toBeLessThan(0.45)
      // The knees are farther from the middle of the bench than the hips; at the inner corner of a bench the other arm is near.
      expect(near(s.x + Math.sin(s.look) * 0.6, s.z - Math.cos(s.look) * 0.6), `${s.x} ${s.z}`).toBeGreaterThan(near(s.x, s.z))
    }
  })
  it('leave everybody his place', () => { seats.forEach((a, i) => seats.forEach((b, k) => { if (i < k) expect(Math.hypot(a.x - b.x, a.z - b.z), `${a.x} ${a.z}`).toBeGreaterThan(0.38) })) })
})

describe('the awnings', () => {
  const { s } = built('awnings')
  it('hang higher than anybody reaches and lower than the balconies, clear of every house', () => {
    let cloth = 0
    for (let i = 0; i < s.pos.length / 3; i++) if (s.feel[i * 4 + 3] === STUFF.cloth + FREE) {
      const [x, y, z] = [s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]], up = y - high(x, z)
      cloth++
      expect(up).toBeGreaterThan(4); expect(up).toBeLessThan(6.2); expect(wall(x, z), `${x} ${z}`).toBeGreaterThan(0.3)
    }
    expect(cloth).toBeGreaterThan(1000)
  })
  it('have an upper and a lower face', () => {
    let up = 0, down = 0
    for (let i = 0; i < s.pos.length / 3; i++) if (s.feel[i * 4 + 3] === STUFF.cloth + FREE && Math.abs(s.nor[i * 3 + 1]) > 0.9) s.nor[i * 3 + 1] > 0 ? up++ : down++
    expect(up).toBeGreaterThan(500); expect(Math.abs(up - down) / up).toBeLessThan(0.2)
  })
})
