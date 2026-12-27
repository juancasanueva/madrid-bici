import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { BASIN, DECK, monument, OUTLINE, water } from '../src/city/espana/monument'
import { grid, lid, run, slab } from '../src/city/espana/mould'
import { MONUMENT } from '../src/city/espana/places'
import { Land } from '../src/city/map'
import { FREE, paint, Shape, STUFF, type P3 } from '../src/city/shape'
import { turned, type Spot } from '../src/city/thing'
import { bare } from '../src/light/bake'

const FOOT = -6.46, land = () => FOOT, DECK_AT = FOOT + DECK.high
const put = new Shape(); monument.build(put, land)
const shape = put.build(), mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); mesh.updateMatrixWorld()
const at = (u: number, v: number, w: number) => { const [x, z] = turned(MONUMENT, u, w); return new THREE.Vector3(x, DECK_AT + v, z) }
/** Back to the axes of the monument. */
const own = (x: number, z: number): Spot => { const c = Math.cos(MONUMENT.turn), s = Math.sin(MONUMENT.turn), dx = x - MONUMENT.x, dz = z - MONUMENT.z; return [dx * c + dz * s, -dx * s + dz * c] }
const seen = (from: THREE.Vector3, to: THREE.Vector3) => new THREE.Raycaster(from, to.clone().sub(from).normalize()).intersectObject(mesh)[0]
const cube = (make: (s: Shape) => void) => { const s = new Shape(); make(s); return s.build() }
/** How much of a shape's surface has its corners in the order in which its normals look. */
const right = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, n = g.attributes.normal, I = g.index!.array, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Vector3()
  let good = 0, all = 0
  for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(p, I[i]); b.fromBufferAttribute(p, I[i + 1]).sub(a); c.fromBufferAttribute(p, I[i + 2]).sub(a); b.cross(c); m.set(0, 0, 0); for (const k of [0, 1, 2]) m.add(a.fromBufferAttribute(n, I[i + k])); const l = b.length(); all += l; if (b.dot(m) > 0) good += l }
  return good / all
}

describe('mouldings', () => {
  const P = paint([1, 1, 1]), square: Spot[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
  it('look outwards, whatever they go round', () => {
    expect(right(cube((s) => run(s, square, [[0, 0], [0.2, 0.5], [0, 1]], P)))).toBe(1)
    const box = new THREE.Box3().setFromBufferAttribute(cube((s) => run(s, square, [[0, 0], [0.2, 0.5]], P)).attributes.position as THREE.BufferAttribute)
    expect([box.min.x, box.max.x, box.min.z, box.max.z].map((v) => +v.toFixed(5))).toEqual([-1.2, 1.2, -1.2, 1.2])
    const g = cube((s) => run(s, square, [[0, 0], [0, 1]], P)), p = g.attributes.position, n = g.attributes.normal
    for (let i = 0; i < p.count; i++) expect(p.getX(i) * n.getX(i) + p.getZ(i) * n.getZ(i)).toBeGreaterThan(0.99)
  })
  it('have lids that look up, and slabs that look away from their middle', () => {
    const g = cube((s) => lid(s, [[-1, 1], [0.5, 1], [0.5, 0], [1, 0], [1, -1], [-1, -1]], 2, P))
    expect(right(g)).toBe(1); expect(g.attributes.normal.getY(0)).toBe(1)
    for (const across of [false, true]) for (const points of [square, [...square].reverse()]) {
      const slabbed = cube((s) => slab(s, points, -0.5, 0.5, P, across)), p = slabbed.attributes.position, n = slabbed.attributes.normal
      expect(right(slabbed)).toBe(1)
      for (let i = 0; i < p.count; i++) expect(p.getX(i) * n.getX(i) + p.getY(i) * n.getY(i) + p.getZ(i) * n.getZ(i)).toBeGreaterThan(0.4)
    }
    expect(right(cube((s) => grid(s, [0, 1].map((v) => [0, 1, 2].map((u): P3 => [u, v, 0])), P)))).toBe(1)
  })
})

describe('the monument to Cervantes', () => {
  it('is closed all round and from above, as high as thirty metres', () => {
    for (let v = 0.3; v < 29; v += 0.7) for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2 + 0.05, hit = seen(at(Math.sin(a) * 30, v, Math.cos(a) * 30), at(0, v, 0))
      expect(hit, `${v.toFixed(1)} m up, side ${k}`).toBeTruthy(); expect(hit.distance).toBeLessThan(30)
    }
    for (let u = -8.4; u < 8.5; u += 0.4) for (let w = -6.3; w < 10.2; w += 0.4) { const hit = seen(at(u, 40, w), at(u, 0, w)); expect(hit, `${u}, ${w}`).toBeTruthy(); expect(40 - hit.distance, `${u}, ${w}`).toBeGreaterThan(-0.01) }
    shape.computeBoundingBox()
    expect(shape.boundingBox!.max.y - DECK_AT).toBeGreaterThan(28.9); expect(shape.boundingBox!.max.y - DECK_AT).toBeLessThan(30)
    expect(right(shape)).toBeGreaterThan(0.995)
  })
  it('carries every statue on stone, and all of them look outwards', () => {
    const all = monument.figures!(land), many = (name: string) => all.filter((f) => f.name === name).length
    for (const name of ['cervantes', 'quixote', 'sancho', 'dulcinea', 'aldonza', 'literature', 'resting', 'warrior', 'gypsy', 'rogues']) expect(many(name), name).toBe(1)
    expect(many('arms')).toBe(4); expect(many('helm') + many('plume') + many('jar')).toBe(5)
    for (const f of all) {
      expect(f.lit).toBe(true)
      const [u, w] = own(f.x, f.z), front: Spot = [-Math.sin(f.turn), Math.cos(f.turn)], out = (f.x - MONUMENT.x) * front[0] + (f.z - MONUMENT.z) * front[1]
      expect(out, f.name).toBeGreaterThan(0.5)
      if (f.name === 'arms') continue
      // A hand's breadth before its middle, as the seated ones have their feet there.
      const from = at(u, f.y - DECK_AT + 0.35, w); from.x += front[0] * 0.3; from.z += front[1] * 0.3
      const hit = seen(from, from.clone().setY(-100))
      if (f.name !== 'resting' && f.name !== 'warrior') expect(hit.distance - 0.35, f.name).toBeLessThan(0.12)
    }
    const spot = (name: string) => own(...(({ x, z }) => [x, z] as const)(all.find((f) => f.name === name)!))
    // He looks to the south-west, his knight and squire ahead of him, the knight on the left as one sees them.
    expect(spot('quixote')[1]).toBeGreaterThan(spot('cervantes')[1] + 6); expect(spot('quixote')[0]).toBeLessThan(spot('sancho')[0]); expect(spot('dulcinea')[0]).toBeLessThan(-6); expect(spot('aldonza')[0]).toBeGreaterThan(6)
  })
  it('lets its water fall from bowl to bowl and never beside them', () => {
    const jets = water(DECK_AT)
    expect(jets.length).toBeGreaterThan(110); expect(jets.length).toBeLessThan(220)
    for (const { a, b, top } of jets) {
      const [u, w] = own(b[0], b[2]), far = Math.hypot(u, -w - BASIN.w), v = b[1] - DECK_AT
      expect(top).toBeGreaterThan(0); expect(-w).toBeGreaterThan(5)
      expect(far).toBeLessThan(BASIN.inner - 0.5)
      // Every drop ends in water: that of the basin, of the great bowl or of the half bowl.
      expect(Math.min(...[BASIN.water, 2.02, 3.24].map((h) => Math.abs(h - v)))).toBeLessThan(0.03)
      const hit = seen(new THREE.Vector3(b[0], b[1] + 0.05, b[2]), new THREE.Vector3(b[0], b[1] - 5, b[2]))
      expect(hit.distance).toBeLessThan(0.12)
      expect(put.feel[hit.face!.a * 4 + 3] % FREE).toBe(STUFF.water)
      expect(a[1]).toBeGreaterThanOrEqual(b[1])
    }
  })
  it('shines in the evening, its water does not', () => {
    let stone = 0, bright = 0
    for (let i = 0; i < put.corners; i++) { const of = put.feel[i * 4 + 3]; if (of % FREE === STUFF.water) expect(of).toBeGreaterThanOrEqual(FREE); else { stone++; if (of < FREE) bright++ } }
    expect(bright / stone).toBeGreaterThan(0.85)
  })
  it('stops wheels all round, and nobody is put on it', () => {
    const { posts, shut } = monument
    for (const [x, z] of shut![0]) { const [u, w] = own(x, z); expect(Math.abs(u)).toBeLessThan(DECK.u + 0.1); expect(Math.min(...posts.map((p) => Math.hypot(p.x - x, p.z - z) - p.r))).toBeLessThan(0) ; expect(w).toBeGreaterThan(-14) }
    posts.forEach((p, i) => { const q = posts[(i + 1) % posts.length]; expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(p.r + q.r) })
    // Everything it is built of near the ground stands inside.
    const line = OUTLINE.map(([u, w]) => ({ u, w })), inside = (u: number, w: number) => { let odd = false; for (let i = 0, j = line.length - 1; i < line.length; j = i++) if (line[i].w > w !== line[j].w > w && u < ((line[j].u - line[i].u) * (w - line[i].w)) / (line[j].w - line[i].w) + line[i].u) odd = !odd; return odd }
    for (let i = 0; i < put.corners; i++) if (put.pos[i * 3 + 1] < DECK_AT + 1) { const [u, w] = own(put.pos[i * 3], put.pos[i * 3 + 2]); expect(inside(u * 0.98, w * 0.98), `${u.toFixed(2)}, ${w.toFixed(2)}`).toBe(true) }
  })
})

describe('the land under what is built', () => {
  it('lies just below the pavement everywhere, so that no hole counts as height nought', () => {
    const grid_ = new Land(new Float32Array(0)), high = new Float32Array(grid_.cols * grid_.rows).map((_, i) => (i % 7) - (i % 5) * 2), field = new Land(high), g = bare(field), p = g.attributes.position
    expect(p.count).toBe(high.length)
    for (let i = 0; i < p.count; i += 997) expect(p.getY(i)).toBeCloseTo(field.at(p.getX(i), p.getZ(i)) - 0.3, 1)
  })
})
