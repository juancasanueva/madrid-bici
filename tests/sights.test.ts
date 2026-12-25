import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { netting } from '../src/city/beyond'
import { BLOCK, Field, H, W, WALL, type Town } from '../src/city/data'
import { outline, SPOTS } from '../src/city/landmarks'
import { HOUSE } from '../src/city/layout'

const unpacked = (name: string) => { const b = gunzipSync(readFileSync(`public/city/${name}.bin.gz`)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
const field = new Field(new Uint8Array(unpacked('field')))
const town = JSON.parse(readFileSync('public/city/town.json', 'utf8')) as Town

describe('landmarks', () => {
  it('leave the arches of the Puerta de Alcalá open and its piers closed', () => {
    const posts = outline('alcala')
    const room = (x: number) => Math.min(...Array.from({ length: 21 }, (_, i) => Math.min(...posts.map((p) => Math.hypot(p.x - x, p.z - (i - 10))) ) - 0.45))
    for (const middle of [0, -9.6, 9.6]) expect(room(middle)).toBeGreaterThan(1)
    for (const pier of [4.8, -4.8, 15, -15]) expect(room(pier)).toBeLessThan(0.45)
  })
  it('block the way in their middle, but for the gate', () => {
    for (const s of SPOTS.filter((s) => outline(s.name).length)) {
      if (s.name === 'alcala' || s.name === 'cib_gate') expect(field.wall(s.x, s.z), s.name).toBeGreaterThan(1)
      else expect(field.wall(s.x, s.z), s.name).toBeLessThan(0)
    }
  })
  it('let a rider through the passage beside the Palacio de Cibeles, from gate to gate', () => {
    const [north, south] = SPOTS.filter((s) => s.name === 'cib_gate')
    for (let t = -0.05; t <= 1.05; t += 0.02) expect(field.wall(north.x + (south.x - north.x) * t, north.z + (south.z - north.z) * t), t.toFixed(2)).toBeGreaterThan(1)
  })
  it('let a rider into the Plaza Mayor through the houses', () => {
    expect(town.gates.length).toBeGreaterThan(10)
    for (const [x0, z0, x1, z1] of town.gates) for (const t of [0.1, 0.5, 0.9]) expect(field.wall(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)).toBeGreaterThan(0.6)
  })
})

describe('façades', () => {
  it('have no slits at short steps of the wall', () => {
    const walls = new Float32Array(unpacked('walls')), blocks = new Float32Array(unpacked('blocks'))
    // The Casa de Correos once let the sky through beside its door.
    const own = [] as number[][]
    for (let i = 0; i < walls.length; i += WALL.width) if (blocks[walls[i] * BLOCK.width + BLOCK.flags] >> 3 === HOUSE.correos && walls[i + WALL.kind] === 0) own.push([...walls.subarray(i + 1, i + 5)])
    const row = own.filter(([x0, z0, x1, z1]) => Math.max(z0, z1) < 169 && Math.min(x0, x1) > -122 && Math.max(x0, x1) < -75)
    expect(row.length).toBeGreaterThanOrEqual(2)
    const open = row.filter(([, , x1, z1]) => !own.some(([x0, z0]) => Math.hypot(x0 - x1, z0 - z1) < 0.03))
    expect(open.length).toBeLessThanOrEqual(1)
  })
})

describe('fronts beside a taller neighbour', () => {
  it('reach up to it', () => {
    // Calle de Alcalá 2814: half a metre between two houses was open.
    const walls = new Float32Array(unpacked('walls'))
    let best = 9
    for (let i = 0; i < walls.length; i += WALL.width) if (walls[i + WALL.kind] === 0) for (const [x, z] of [[walls[i + 1], walls[i + 2]], [walls[i + 3], walls[i + 4]]] as const)
      if (z < -104.4 && z > -105) best = Math.min(best, Math.hypot(x - 512.43, z + 104.86))
    expect(best).toBeLessThan(0.1)
  })
})

describe('the city beyond', () => {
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
    expect(new Float32Array(unpacked('rim.land')).length).toBe(rim.xs.length * rim.zs.length)
  })
})

describe('trees', () => {
  it('stand neither on the road nor in houses, and fill the Retiro', () => {
    const wrong = town.trees.filter(([x, z]) => field.road(x, z) > 0.6 || field.wall(x, z) < -0.6)
    expect(wrong.length).toBe(0)
    expect(town.trees.filter(([x, z]) => x > 900 && z > 0).length).toBeGreaterThan(900)
  })
})
