import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BLOCK, KERB, wallTable } from '../src/city/data'
import { towersOf } from '../src/city/great'
import { pierced } from '../src/city/hole'
import { asThing, mouthsOf } from '../src/city/mouths'
import { FREE, Shape, STUFF } from '../src/city/shape'
import { sol } from '../src/city/sol'
import { lights } from '../src/city/sol/lights'
import { BASIN, inSquare, MARIBLANCA, NEON, STATION } from '../src/city/sol/places'
import { BASE, net, onShell, SHELLS } from '../src/city/sol/station'
import { stylesOf } from '../src/city/layout'
import { fence, turned } from '../src/city/thing'
import { fronts } from '../src/city/walls'
import { pack, unpacked } from './files'
import { ground, land, road, town, wall } from './town'

const high = (x: number, z: number) => land.at(x, z) + KERB
const built = (name: string) => { const thing = sol.find((t) => t.name === name)!, s = new Shape(), panes = thing.build(s, high) ?? []; return { thing, s, panes } }

describe('everything in the Puerta del Sol', () => {
  it('stands on the pavement, off the houses, and keeps off everything else there', () => {
    const all = [...sol, ...mouthsOf(town, wall, road).map(asThing)]
    for (const thing of sol) {
      for (const p of thing.posts) { expect(wall(p.x, p.z), `${thing.name} ${p.x} ${p.z}`).toBeGreaterThan(p.r); expect(road(p.x, p.z), `${thing.name} ${p.x} ${p.z}`).toBeLessThan(0) }
      for (const other of all) if (other !== thing) { let room = Infinity; for (const p of thing.posts) for (const q of other.posts) room = Math.min(room, Math.hypot(p.x - q.x, p.z - q.z) - p.r - q.r); expect(room, `${thing.name} and ${other.name}`).toBeGreaterThan(0) }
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
  it('has no place inside where somebody could be set down', () => {
    const { posts } = built('station').thing
    for (const shell of SHELLS) for (let i = 1; i < 20; i++) for (let k = -10; k <= 10; k++) {
      const [half, , back] = onShell(shell, i / 20, 0), [x, z] = turned({ ...STATION, turn: Math.atan2(-1, -0.036) }, (half * k) / 10, back)
      expect(posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.35), `${k} ${back}`).toBe(true)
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

describe('the houses round the square', () => {
  const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz')), styles = stylesOf(blocks, walls), all = fronts(walls)
  const theirs = all.filter((f) => inSquare((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2) && !(blocks[f.block * BLOCK.width + BLOCK.flags] >> 3))
  it('are all of pale plaster, no two neighbours alike, without turrets', () => {
    expect(new Set(theirs.map((f) => blocks[f.block * BLOCK.width + BLOCK.plot])).size).toBeGreaterThan(8)
    for (const f of theirs) { const { wall: w, plain } = styles[f.block]; for (const k of [16, 8, 0]) expect((w >> k) & 255).toBeGreaterThan(180); expect(plain).toBe(true) }
    expect(towersOf({ blocks, walls } as any, styles, all).some((t) => inSquare(t.x, t.z))).toBe(false)
  })
  it('are lit from the square, not from inside', () => {
    const { lamps } = lights(walls)
    expect(lamps.length).toBeGreaterThan(20); expect(lamps.length).toBeLessThan(90)
    for (const l of lamps) expect(wall(l.x, l.z), `${l.x} ${l.z}`).toBeGreaterThan(1)
  })
  it('leave the rest of the city its colours', () => { expect(styles.filter((s) => s.plain).length / styles.length).toBeLessThan(0.01) })
})

it('the neon sign stands on the roof of number 11, looks to the square and is as wide as its frame', () => {
  const { at, faces } = pack('city/roof.bin.gz').of as { at: Float32Array; faces: Uint32Array }, { s } = built('neon'), [c, d] = [Math.cos(NEON.turn), Math.sin(NEON.turn)]
  const over = (x: number, z: number) => { let y = -1e9; for (let t = 0; t < faces.length; t += 3) { const [a, b, e] = [0, 1, 2].map((i) => faces[t + i] * 3), k = (at[b + 2] - at[e + 2]) * (at[a] - at[e]) + (at[e] - at[b]) * (at[a + 2] - at[e + 2]); if (Math.abs(k) < 1e-6) continue; const u = ((at[b + 2] - at[e + 2]) * (x - at[e]) + (at[e] - at[b]) * (z - at[e + 2])) / k, v = ((at[e + 2] - at[a + 2]) * (x - at[e]) + (at[a] - at[e]) * (z - at[e + 2])) / k; if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, at[a + 1] * u + at[b + 1] * v + at[e + 1] * (1 - u - v)) } return y }
  for (const u of [-10, -5, 0, 5, 10]) expect(over(NEON.x + u * c, NEON.z + u * d)).toBeCloseTo(NEON.roof, 0)
  // Towards the middle of the square.
  expect(-d * (-95 - NEON.x) + c * (137 - NEON.z)).toBeGreaterThan(30)
  for (let i = 0; i < s.pos.length; i += 3) { const u = (s.pos[i] - NEON.x) * c + (s.pos[i + 2] - NEON.z) * d, v = s.pos[i + 1] - NEON.roof; expect(Math.abs(u)).toBeLessThan(NEON.wide / 2 + 0.3); expect(v).toBeLessThan(NEON.high + 0.2); expect(v).toBeGreaterThan(-0.7) }
})

it('the small lights lie in the water of the basin, between its rim and the monument', () => {
  const { s } = built('stars'), ring = town.ponds.find((r) => r.some(([x, z]) => Math.hypot(x - BASIN.x, z - BASIN.z) < 11))!, king = [-130.3, 147.8]
  const inside = (x: number, z: number) => ring.reduce((odd, [ax, az], i) => { const [bx, bz] = ring[(i + 1) % ring.length]; return az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax ? !odd : odd }, false)
  expect(s.pos.length).toBeGreaterThan(1000)
  for (let i = 0; i < s.pos.length; i += 3) { const [x, z] = [s.pos[i], s.pos[i + 2]]; expect(inside(x, z), `${x} ${z}`).toBe(true); expect(Math.hypot(x - king[0], z - king[1])).toBeGreaterThan(2) }
})

it('the station and the Mariblanca are sights to be found, from where one can ride', () => {
  const sights = JSON.parse(readFileSync('public/city/places.json', 'utf8')).sights as { name: string; x: number; z: number; near: number }[]
  for (const [name, at, room] of [['La Ballena de Sol', STATION, 8], ['La Mariblanca', MARIBLANCA, 3]] as const) {
    const s = sights.find((s) => s.name === name)!
    expect(Math.hypot(s.x - at.x, s.z - at.z), name).toBeLessThan(10)
    expect(s.near).toBeGreaterThan(room)
  }
})
