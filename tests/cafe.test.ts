import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { cafe, GLASS, HEAD, OPEN, OUTLINE, SHUT, TOP } from '../src/city/espana/cafe'
import { DOWN, GROVE, HOLE, loop, LOOPS, pieces, POLE, ROOF } from '../src/city/espana/pieces'
import { within } from '../src/city/espana/planting'
import { BLOCK, WALL, wallTable } from '../src/city/data'
import { FREE, Shape, STUFF } from '../src/city/shape'
import type { Spot, Thing } from '../src/city/thing'
import { pack, unpacked } from './files'
import { land, road, town } from './town'

const ground = (x: number, z: number) => land.at(x, z) + 0.13, FLOOR = ground(-833, -633.6) + 0.03
const built = (thing: Thing) => { const s = new Shape(), panes = thing.build(s, ground) ?? [], mesh = new THREE.Mesh(s.build(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); mesh.updateMatrixWorld(); return { s, panes, mesh } }
const { s: put, panes, mesh } = built(cafe), square = built(pieces)
const hit = (of: THREE.Mesh, from: [number, number, number], to: [number, number, number]) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), l = b.distanceTo(a), found = new THREE.Raycaster(a, b.sub(a).normalize(), 0, l).intersectObject(of)[0]; return found ? { far: found.distance, y: found.point.y, stuff: (of.geometry.attributes.feel.getW(found.face!.a) % 128) - FREE } : undefined }
const inside = (line: Spot[], x: number, z: number) => within(line, x, z)
const middle: Spot = [-837.8, -643.4]
/** No wheel of a bicycle fits between two posts that stand so close. */
const closed = (thing: Thing, line: Spot[]) => { for (let i = 0; i < line.length; i++) for (let t = 0; t < 1; t += 0.05) { const a = line[i], b = line[(i + 1) % line.length], x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (!thing.posts.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 0.35)) return [x, z] } return null }

describe('the café like a whale', () => {
  it('is as large as the street map has it, and round at its corners', () => {
    const xs = OUTLINE.map((p) => p[0]), zs = OUTLINE.map((p) => p[1])
    expect([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)].map(Math.round)).toEqual([-854, -828, -657, -634])
    for (let i = 0; i < OUTLINE.length; i++) { const [a, b, c] = [0, 1, 2].map((k) => OUTLINE[(i + k) % OUTLINE.length]), u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; expect((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)).toBeGreaterThan(0.9) }
    expect(OPEN.length + SHUT.length).toBe(OUTLINE.length + 2)
  })
  it('has a shell of broken tiles without a gap, from the ground to the roof', () => {
    for (const line of [SHUT, OPEN]) for (let i = 1; i + 1 < line.length; i++) {
      const [x, z] = line[i], dx = x - middle[0], dz = z - middle[1], l = Math.hypot(dx, dz), from = (v: number): [number, number, number] => [x + (dx / l) * 6, FLOOR + v, z + (dz / l) * 6], to = (v: number): [number, number, number] => [middle[0], FLOOR + v, middle[1]]
      for (const v of line === SHUT ? [1.62, 3, 4.4] : [HEAD + 0.2, 3.3, 4.4]) expect(hit(mesh, from(v), to(v))?.far, `${x}, ${z}, ${v}`).toBeLessThan(9)
    }
    for (let x = -851; x < -829; x += 1.3) for (let z = -655; z < -635; z += 1.3) if (inside(OUTLINE, x, z) > 2) { const h = hit(mesh, [x, FLOOR + 9, z], [x, FLOOR, z])!; expect(h.y - FLOOR).toBeGreaterThan(TOP - 0.02) }
    expect(hit(mesh, [-840, FLOOR + 3, -620], [...middle.slice(0, 1), FLOOR + 3, -643] as [number, number, number])!.stuff).toBe(STUFF.mosaic)
  })
  it('shows a room behind its glass, never the city through it', () => {
    expect(panes.length).toBeGreaterThan(14)
    for (const p of panes) {
      const m = [0, 1, 2].map((k) => p.reduce((n, q) => n + q[k], 0) / p.length), n = new THREE.Vector3(...p[1]).sub(new THREE.Vector3(...p[0])).cross(new THREE.Vector3(...p[3]).sub(new THREE.Vector3(...p[0]))).normalize()
      expect(hit(mesh, [m[0] + n.x * 3, m[1], m[2] + n.z * 3], [m[0] + n.x * 0.06, m[1], m[2] + n.z * 0.06])).toBeUndefined()
      // One looks at a wall, or out again through another pane.
      for (const side of [-0.7, 0, 0.7]) for (const up of [-0.3, 0, 0.3]) {
        const on = (k: number): [number, number, number] => [m[0] + (n.z * side - n.x) * k, m[1] + up * k, m[2] - (n.z + n.x * side) * k], far = hit(mesh, [m[0], m[1], m[2]], on(14))?.far ?? 99
        let k = 0.8; while (within(OUTLINE, on(k)[0], on(k)[2]) > 0.46) k += 0.05
        if (far > Math.hypot(on(k)[0] - m[0], on(k)[1] - m[1], on(k)[2] - m[2]) + 0.2) expect(Math.min(...GLASS.map(([x, z]) => Math.hypot(x - on(k)[0], z - on(k)[2])))).toBeLessThan(0.75)
      }
      for (const q of p) expect(Math.min(...GLASS.map(([x, z]) => Math.hypot(x - q[0], z - q[2])))).toBeLessThan(0.75)
    }
  })
  it('stands alone: no house of the records is left on its ground, and the one that throws its shadow stays under the shell', () => {
    const { at } = pack('city/roof.bin.gz').of as Record<string, Float32Array>, walls = wallTable(pack('city/walls.bin.gz')), blocks = new Float32Array(unpacked('city/blocks.bin.gz'))
    let many = 0
    for (let i = 0; i < at.length; i += 3) {
      const [x, y, z] = [at[i], at[i + 1], at[i + 2]]
      if (x < -858 || x > -824 || z < -661 || z > -630 || within(OUTLINE, x, z) < -0.3) continue
      many++; expect(within(OUTLINE, x, z), `${x}, ${z}`).toBeGreaterThan(0.2); expect(y - FLOOR).toBeLessThan(TOP - 1.7); expect(y - FLOOR).toBeGreaterThan(HEAD)
    }
    expect(many).toBeGreaterThan(8)
    // Walls there are only those of the one block, which has a number of its own and is drawn without a front.
    const own = new Set<number>()
    for (let o = 0; o < walls.length; o += WALL.width) if (within(OUTLINE, (walls[o + WALL.x0] + walls[o + WALL.x1]) / 2, (walls[o + WALL.z0] + walls[o + WALL.z1]) / 2) > 0) own.add(walls[o + WALL.block])
    expect([...own].map((b) => blocks[b * BLOCK.width + BLOCK.flags] >> 3 > 0)).toEqual([true])
  })
  it('keeps wheels and feet out', () => { expect(closed(cafe, OUTLINE)).toBeNull(); expect(cafe.shut).toEqual([OUTLINE]) })
  it('has a sill to sit on, looking out', () => {
    const seats = cafe.seats!(ground)
    expect(seats.length).toBeGreaterThan(7)
    for (const { x, z, high, look } of seats) { expect(high - ground(x, z)).toBeGreaterThan(0.25); expect(inside(OUTLINE, x + Math.sin(look), z - Math.cos(look))).toBeLessThan(-0.6) }
  })
  it('is made of so many corners and no more', () => { expect(put.corners).toBeLessThan(26000); expect(put.pos.every(Number.isFinite) && put.nor.every(Number.isFinite)).toBe(true) })
})

describe('what stands about the circle', () => {
  it('has three sculptures of one tube without an end', () => {
    for (const [, , wide, high, seed] of LOOPS) {
      const line = loop(wide, high, seed), ys = line.map((p) => p[1])
      expect(Math.hypot(...line[0].map((v, k) => v - line[line.length - 1][k]))).toBeLessThan(1e-6)
      expect(Math.min(...ys)).toBeCloseTo(0.06); expect(Math.max(...ys)).toBeCloseTo(high - 0.06)
      for (const [x, , z] of line) expect(Math.hypot(x, z)).toBeLessThan(wide * 1.5)
      // No kinks: each piece runs on nearly as the last one did.
      for (let i = 1; i + 1 < line.length; i++) { const u = line[i].map((v, k) => v - line[i - 1][k]), v = line[i + 1].map((w, k) => w - line[i][k]); expect((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v)).toBeGreaterThan(0.7) }
    }
    for (const [x, z] of LOOPS) expect(town.beds.some(([, edge]) => within(edge, x, z) > 1.5), `${x}, ${z}`).toBe(true)
  })
  it('leads down between two walls, step by step', () => {
    for (const [x, z] of HOLE) { expect(town.beds.every(([, edge]) => within(edge, x, z) < 0)).toBe(true); expect(road(x, z)).toBeLessThan(-3) }
    const y = ground(...DOWN.from), on = (t: number): Spot => [DOWN.from[0] + (DOWN.to[0] - DOWN.from[0]) * t, DOWN.from[1] + (DOWN.to[1] - DOWN.from[1]) * t]
    let last = Infinity
    for (let t = 0.03; t < 0.97; t += 0.03) { const [x, z] = on(t), h = hit(square.mesh, [x, y + 3, z], [x, y - 6, z])!; expect(h.y).toBeLessThan(last + 0.005); expect(last === Infinity || last - h.y < 0.36).toBe(true); last = h.y }
    expect(y - last).toBeCloseTo(DOWN.deep, 0)
    expect(closed(pieces, HOLE)).toBeNull(); expect(closed(pieces, ROOF)).toBeNull()
  })
  it('has a pole for the flag taller than the trees beside it, and a grove in its round wall', () => {
    expect(POLE.high).toBeGreaterThan(12)
    const green = new Shape(); pieces.leafy!(green, ground)
    for (let i = 0; i < green.pos.length; i += 3) expect(Math.hypot(green.pos[i] - GROVE.x, green.pos[i + 2] - GROVE.z)).toBeLessThan(GROVE.r + 0.1)
  })
  it('stays off the carriageway and is light', () => { for (const { x, z, r } of pieces.posts) expect(road(x, z), `${x}, ${z}`).toBeLessThan(-r); expect(square.s.corners).toBeLessThan(20000) })
})
