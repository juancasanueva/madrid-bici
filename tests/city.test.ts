import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Field, H, Land, W, WALL, wallTable, type Mesh } from '../src/city/data'
import { Floor } from '../src/city/floor'
import { fronts } from '../src/city/layout'
import { dice } from '../src/core/dice'
import { pack, unpacked } from './files'

const mesh = (pos: number[], tag: number[], idx: number[]): Mesh => ({ pos: new Float32Array(pos), tag: new Float32Array(tag), idx: new Uint32Array(idx), info: { points: tag.length, index: idx.length, width: 1, groups: [[0, idx.length]] } })

describe('Floor', () => {
  const land = new Land(new Float32Array((W / 5 + 1) * (H / 5 + 1)).fill(3))
  // A sloping carriageway with a pavement slab over a part of it.
  const floor = new Floor(mesh([0, 0, 0, 40, 4, 0, 40, 4, 40, 0, 0, 40, 10, 2, 10, 20, 2, 10, 20, 2, 20, 10, 2, 20], [0, 0, 0, 0, 2, 2, 2, 2], [0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6]), land)
  it('follows the slope of the face underfoot', () => expect(floor.at(5, 30)).toBeCloseTo(0.5))
  it('takes the upper of two faces and says what it is made of', () => {
    expect(floor.at(12, 15)).toBeCloseTo(2)
    expect(floor.tag).toBe(2)
    floor.at(5, 30)
    expect(floor.tag).toBe(0)
  })
  it('falls back to the land where nothing is built', () => {
    expect(floor.at(-500, 200)).toBeCloseTo(3)
    expect(floor.tag).toBe(-1)
  })
})

describe('Land', () => {
  it('blends the four heights around a place', () => {
    const grid = new Float32Array((W / 5 + 1) * (H / 5 + 1))
    grid[1] = 10
    const land = new Land(grid)
    expect(land.at(-W / 2 + 2.5, -H / 2)).toBeCloseTo(5)
    expect(land.at(-W / 2 + 2.5, -H / 2 + 2.5)).toBeCloseTo(2.5)
  })
  it('holds its edge outside the map', () => expect(new Land(new Float32Array((W / 5 + 1) * (H / 5 + 1)).fill(7)).at(-9999, 9999)).toBeCloseTo(7))
})

describe('Field', () => {
  it('unpacks both distances in metres', () => {
    const data = new Uint8Array(W * H * 2)
    for (let i = 0; i < data.length; i += 2) { data[i] = 128 + 16; data[i + 1] = 128 + 40 }
    const field = new Field(data)
    expect(field.road(10, 10)).toBeCloseTo(2)
    expect(field.wall(10, 10)).toBeCloseTo(5)
  })
})

describe('fronts', () => {
  const wall = (block: number, x0: number, z0: number, x1: number, z1: number, to = 20, kind = 0) => [block, x0, z0, x1, z1, 0, to, kind]
  it('joins wall pieces in one line and keeps corners', () => {
    const made = fronts(new Float32Array([...wall(1, 0, 0, 5, 0), ...wall(1, 5, 0, 9, 0), ...wall(1, 9, 0, 9, 6)]))
    expect(made.map((f) => [f.x0, f.z0, f.x1, f.z1])).toEqual([[0, 0, 9, 0], [9, 0, 9, 6]])
  })
  it('leaves courtyard walls out and houses apart', () => {
    const made = fronts(new Float32Array([...wall(1, 0, 0, 5, 0), ...wall(2, 5, 0, 9, 0), ...wall(2, 9, 0, 9, 6, 20, 1)]))
    expect(made.map((f) => f.block)).toEqual([1, 2])
  })
})

describe('Zebras on the map of Madrid', () => {
  const paint = new Float32Array(unpacked('city/paint.bin.gz'))
  const bars: { x: number; z: number; c: number; s: number; long: number; wide: number }[] = []
  for (let i = 0; i < paint.length; i += 6) if (paint[i] === 1) bars.push({ x: paint[i + 1], z: paint[i + 2], c: Math.cos(paint[i + 3]), s: Math.sin(paint[i + 3]), long: paint[i + 4] / 2, wide: paint[i + 5] / 2 })
  type Bar = (typeof bars)[number]
  /** Whether two bars lie across each other: no side of either one parts them. */
  const across = (a: Bar, b: Bar) => {
    const x = b.x - a.x, z = b.z - a.z, c = Math.abs(a.c * b.c + a.s * b.s), s = Math.abs(a.c * b.s - a.s * b.c)
    return Math.abs(x * a.c + z * a.s) < a.long + b.long * c + b.wide * s && Math.abs(z * a.c - x * a.s) < a.wide + b.long * s + b.wide * c
      && Math.abs(x * b.c + z * b.s) < b.long + a.long * c + a.wide * s && Math.abs(z * b.c - x * b.s) < b.wide + a.long * s + a.wide * c
  }
  it('are there', () => expect(bars.length).toBeGreaterThan(2500))
  it('never lie across each other', () => {
    let hits = 0
    for (let i = 0; i < bars.length; i++) for (let j = i + 1; j < bars.length; j++) if (Math.abs(bars[i].x - bars[j].x) < 4 && Math.abs(bars[i].z - bars[j].z) < 4 && across(bars[i], bars[j])) hits++
    expect(hits).toBe(0)
  })
})

describe('dice', () => {
  it('gives everybody the same city', () => {
    const a = dice(7), b = dice(7), c = dice(8)
    const list = [a.next(), a.next()]
    expect([b.next(), b.next()]).toEqual(list)
    expect(c.next()).not.toBe(list[0])
  })
})

it('the kerbs of the whole city have no crumbs of a centimetre, which cost pictures everywhere', () => {
  const { at, tag, faces } = pack('city/ground.bin.gz').of as { at: Float32Array; tag: Float32Array; faces: Uint32Array }
  let all = 0, crumbs = 0
  for (let i = 0; i < faces.length; i += 3) {
    if (tag[faces[i]] !== 9) continue
    const [a, b, c] = [faces[i] * 3, faces[i + 1] * 3, faces[i + 2] * 3], long = (p: number, q: number) => Math.hypot(at[p] - at[q], at[p + 2] - at[q + 2])
    all++
    if (Math.max(long(a, b), long(b, c), long(c, a)) < 0.02) crumbs++
  }
  expect(all).toBeGreaterThan(20000)
  expect(crumbs / all).toBeLessThan(0.02)
})

it('the packed ground and roofs are whole', () => {
  const meta = JSON.parse(readFileSync('public/city/meta.json', 'utf8'))
  for (const name of ['ground', 'roof']) {
    const { at, tag, faces } = pack(`city/${name}.bin.gz`).of, { points, index, width } = meta[name]
    expect([at.length, tag.length, faces.length]).toEqual([points * 3, points * width, index])
    expect(faces.reduce((a: number, b: number) => Math.max(a, b), 0)).toBe(points - 1)
  }
  expect(wallTable(pack('city/walls.bin.gz')).length).toBe(meta.walls * WALL.width)
})
