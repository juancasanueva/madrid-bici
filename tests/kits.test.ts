import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { lay, lumps, mitre, straightened, type Dressed, type Kit } from '../src/city/kits'
import { KINGS, SPOTS } from '../src/city/landmarks'
import { BLOCK, WALL, type City } from '../src/city/data'
import { cupolas, KITS, type Style } from '../src/city/layout'
import { Faces } from '../src/city/models'

const kit: Kit = { over: 1, bays: ['bay'], high: 10, wide: 5 }
// A bay with a cornice one metre deep.
const bay = new Faces().box(-2.5, 0, -0.2, 2.5, 9, 0, [1, 1, 1], [1, 0, 0, 0]).box(-2.5, 9, 0, 2.5, 10, 1, [1, 1, 1], [1, 0, 0, 0]).build()
const shapes = new Map([['bay', bay]])
const wall = (x0: number, z0: number, x1: number, z1: number, top = 12): Dressed => ({ x0, z0, x1, z1, foot: 2, top, kit })
const corners = (fronts: Dressed[]) => {
  const out: number[][] = [], v = [0, 0, 0], p = bay.attributes.position.array
  for (const piece of lay(fronts, shapes).pieces) for (let i = 0; i < p.length; i += 3) { piece.place(p[i], p[i + 1], p[i + 2], v); out.push([...v]) }
  return out
}

describe('bays on a front', () => {
  it('fill it from end to end and from foot to top', () => {
    // Looking along +x with the street to the north: outside is at -z.
    const pts = corners([wall(0, 0, 13, 0)])
    expect(Math.min(...pts.map((p) => p[0]))).toBeCloseTo(0, 4); expect(Math.max(...pts.map((p) => p[0]))).toBeCloseTo(13, 4)
    expect(Math.min(...pts.map((p) => p[1]))).toBeCloseTo(2, 4); expect(Math.max(...pts.map((p) => p[1]))).toBeCloseTo(12, 4)
    expect(Math.min(...pts.map((p) => p[2]))).toBeCloseTo(-1, 4)
  })
  it('meet at the corners, outer and inner', () => {
    const outer = [wall(0, 0, 10, 0), wall(10, 0, 10, 10)], inner = [wall(0, 0, 10, 0), wall(10, 0, 10, -10)]
    expect(mitre(outer[0], outer[1])).toBeCloseTo(1); expect(mitre(inner[0], inner[1])).toBeCloseTo(-1)
    // The edge of the cornice of both walls ends in one point.
    for (const [fronts, x, z] of [[outer, 11, -1], [inner, 9, -1]] as const) for (const f of [0, 1]) {
      const own = corners([...fronts]).slice(f * 2 * bay.attributes.position.count, (f + 1) * 2 * bay.attributes.position.count)
      expect(own.some((p) => Math.hypot(p[0] - x, p[2] - z) < 0.01 && p[1] > 11)).toBe(true)
    }
  })
  it('run on over the small recesses of the records', () => {
    const steps = [wall(0, 0, 6, 0), wall(6, 0, 6, 0.4), wall(6, 0.4, 8, 0.4), wall(8, 0.4, 8, 0), wall(8, 0, 20, 0), wall(20, 0, 20, 9)]
    expect(straightened(steps).map((f) => [f.x0, f.z0, f.x1, f.z1])).toEqual([[0, 0, 20, 0], [20, 0, 20, 9]])
    expect(straightened([wall(0, 0, 6, 0), wall(6, 0, 12, 0, 30)]).length).toBe(2)
  })
  it('lose only fine things from afar', () => {
    const fine = new Faces().box(-1, 0, 0, 1, 3, 1, [1, 1, 1], [1, 0, 0, 0]).box(0, 0, 1, 0.03, 3, 1.03, [0, 0, 0], [1, 0, 0, 0]).build()
    const [lump] = lumps(lay([wall(0, 0, 5, 0)], new Map([['bay', fine]])).pieces)
    expect(lump.near.index!.count).toBe(72); expect(lump.far.index!.count).toBe(36)
  })
})

describe('the models file', () => {
  it('has every landmark, king and bay that is asked for', () => {
    const file = gunzipSync(readFileSync('public/models/landmarks.glb.gz')), names = new Set(JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString()).nodes.map((n: { name: string }) => n.name))
    const asked = [...SPOTS.map((s) => s.name), 'rail', 'king', ...Object.values(KITS).flat().flatMap((k) => [...k.bays, ...(k.pier ? [k.pier[0]] : [])])]
    expect(asked.filter((n) => !names.has(n))).toEqual([])
    expect(KINGS.length).toBeGreaterThan(20)
  })
})

describe('cupolas', () => {
  // A house of twelve metres by ten, walked round with the street at the left hand.
  const house = (year: number, short = 0) => {
    const ring = short ? [[0, 0], [12 - short, 0], [12, short], [12, 10], [0, 10]] : [[0, 0], [12, 0], [12, 10], [0, 10]]
    const walls = new Float32Array(ring.length * WALL.width)
    ring.forEach((p, i) => walls.set([0, ...p, ...ring[(i + 1) % ring.length], 0, 20, i < ring.length - 2 ? 0 : 1], i * WALL.width))
    const blocks = new Float32Array(BLOCK.width)
    blocks[BLOCK.year] = year; blocks[BLOCK.floors] = 6; blocks[BLOCK.flags] = 1; blocks[BLOCK.high] = 20
    return cupolas({ walls, blocks } as unknown as City, [{ manner: 'stone', seed: 0.5 } as Style])
  }
  it('stand on the outer corner of an old house, within its walls', () => {
    for (const short of [0, 3]) {
      const found = house(1920, short)
      expect(found.length).toBe(1)
      expect(found[0].x).toBeGreaterThan(6); expect(found[0].x).toBeLessThan(12 - 2.4); expect(found[0].z).toBeLessThan(5); expect(found[0].z).toBeGreaterThan(2.4)
    }
  })
  it('leave newer houses alone', () => expect(house(1970).length).toBe(0))
})
