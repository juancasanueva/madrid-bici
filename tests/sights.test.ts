import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CUT } from '../src/city/granvia/places'
import { at, HOUSES } from '../src/city/jose/places'
import { groves, netting, unseen } from '../src/city/beyond'
import { BLOCK, Field, H, W, WALL, wallTable, type Town } from '../src/city/data'
import { outline, SPOTS } from '../src/city/landmarks'
import { HOUSE } from '../src/city/layout'
import { pack, unpacked } from './files'

const field = new Field(pack('city/field.bin.gz').of.near as Uint8Array)
const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town

describe('landmarks', () => {
  it('block the way in their middle, but for the gate of the passage', () => {
    for (const s of SPOTS.filter((s) => outline(s.name).length)) {
      if (s.name === 'cib_gate') expect(field.wall(s.x, s.z), s.name).toBeGreaterThan(1)
      else expect(field.wall(s.x, s.z), s.name).toBeLessThan(0)
    }
  })
  it('let a rider through the passage beside the Palacio de Cibeles, from gate to gate', () => {
    const [north, south] = SPOTS.filter((s) => s.name === 'cib_gate')
    for (let t = -0.05; t <= 1.05; t += 0.02) expect(field.wall(north.x + (south.x - north.x) * t, north.z + (south.z - north.z) * t), t.toFixed(2)).toBeGreaterThan(1)
  })
  it('let a rider into the Plaza Mayor through the houses', () => {
    expect(town.gates.length + town.arches.length).toBeGreaterThan(18)
    for (const [x0, z0, x1, z1] of town.gates) for (const t of [0.1, 0.5, 0.9]) expect(field.wall(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)).toBeGreaterThan(0.6)
  })
})

describe('façades', () => {
  it('have no slits at short steps of the wall', () => {
    const walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))
    // The Casa de Correos once let the sky through beside its door.
    const own = [] as number[][]
    for (let i = 0; i < walls.length; i += WALL.width) if (blocks[walls[i] * BLOCK.width + BLOCK.flags] >> 3 === HOUSE.correos && walls[i + WALL.kind] === 0) own.push([...walls.subarray(i + 1, i + 5)])
    const row = own.filter(([x0, z0, x1, z1]) => Math.max(z0, z1) < 169 && Math.min(x0, x1) > -122 && Math.max(x0, x1) < -75)
    expect(row.length).toBeGreaterThanOrEqual(2)
    const open = row.filter(([, , x1, z1]) => !own.some(([x0, z0]) => Math.hypot(x0 - x1, z0 - z1) < 0.03))
    expect(open.length).toBeLessThanOrEqual(1)
  })
})

describe('fronts beside another house', () => {
  it('reach up to it', () => {
    // Calle de Alcalá, where half a metre was open once: on both sides of San José the houses begin at its corners.
    const walls = wallTable(pack('city/walls.bin.gz')), [left] = HOUSES.left.ring, right = HOUSES.block.ring[1]
    for (const [u, w] of [left, right]) {
      const [x, z] = at(u, w)
      // The priest's house on its left is built by hand as well.
      let best = Math.min(...CUT.parroco.map(([a, b]) => Math.hypot(a - x, b - z)))
      for (let i = 0; i < walls.length; i += WALL.width) if (walls[i + WALL.kind] === 0) for (const [a, b] of [[walls[i + 1], walls[i + 2]], [walls[i + 3], walls[i + 4]]] as const) best = Math.min(best, Math.hypot(a - x, b - z))
      expect(best, `${u}, ${w}`).toBeLessThan(0.1)
    }
  })
})

describe('the city beyond', () => {
  it('leaves out only walls that look away from every corner of the map', () => {
    // East of the map: a wall that looks east, one that looks west to it, one that looks north, past which its corner sees it.
    expect(unseen(1600, 0, 1, 0)).toBe(true); expect(unseen(1600, 0, -1, 0)).toBe(false); expect(unseen(1600, 300, 0, -1)).toBe(false); expect(unseen(1600, 1000, 0, 1)).toBe(true)
    const seen = (x: number, z: number, nx: number, nz: number) => [-1500, 1500].some((a) => [-900, 900].some((b) => (a - x) * nx + (b - z) * nz > 0))
    for (let i = 0; i < 400; i++) { const a = i * 2.4, x = Math.cos(i) * (1600 + i), z = Math.sin(i) * (1200 + i); expect(unseen(x, z, Math.cos(a), Math.sin(a)), String(i)).toBe(!seen(x, z, Math.cos(a), Math.sin(a))) }
  })
  it('has every tree once, in groves that lie close together', () => {
    const trees = Float32Array.from({ length: 900 }, (_, i) => (i % 3 === 1 ? 20 : Math.sin(i * 7.1) * 2200)), all = groves(trees)
    expect(all.length).toBeGreaterThan(20)
    const spots = all.flatMap((g) => Array.from({ length: g.length / 4 }, (_, i) => [...g.slice(i * 4, i * 4 + 3)].join()))
    expect(spots.sort()).toEqual(Array.from({ length: 300 }, (_, i) => [...trees.slice(i * 3, i * 3 + 3)].join()).sort())
    for (const g of all) for (const c of [0, 2]) { const v = Array.from({ length: g.length / 4 }, (_, i) => g[i * 4 + c]); expect(Math.max(...v) - Math.min(...v)).toBeLessThanOrEqual(500) }
  })
  const rim = JSON.parse(readFileSync('public/city/rim.json', 'utf8'))
  it('has ground all around but none in the area itself', () => {
    const idx = netting(rim.xs, rim.zs), n = rim.xs.length
    let covered = 0
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => [rim.xs[idx[i + k] % n], rim.zs[Math.floor(idx[i + k] / n)]])
      const x = (a[0] + b[0] + c[0]) / 3, z = (a[1] + b[1] + c[1]) / 3
      expect(Math.abs(x) < W / 2 && Math.abs(z) < H / 2).toBe(false)
      covered += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
    }
    expect(covered).toBeCloseTo((2 * rim.far) ** 2 - W * H, -1)
  })
  it('has a height for every crossing of its lines', () => {
    expect(pack('city/rim.land.bin.gz').of.high.length).toBe(rim.xs.length * rim.zs.length)
  })
})

describe('trees', () => {
  it('stand neither on the road nor in houses, and fill the Retiro', () => {
    const wrong = town.trees.filter(([x, z]) => field.road(x, z) > 0.6 || field.wall(x, z) < -0.6)
    expect(wrong.length).toBe(0)
    expect(town.trees.filter(([x, z]) => x > 900 && z > 0).length).toBeGreaterThan(900)
  })
})
