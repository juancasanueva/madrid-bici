import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { coarser, looks } from '../src/core/coarse'
import { cut, FAR, parted, thinned } from '../src/core/pieces'
import { Shape } from '../src/city/shape'

const PAINT = { tone: [1, 1, 1], feel: [0.5, 0, 0, 0] } as const
/** A front 200 metres long: a wall, and before it a baluster and a ball every metre. */
const front = () => {
  const s = new Shape()
  for (let u = -100; u < 100; u += 2) s.flat([[u, 0, 0], [u + 2, 0, 0], [u + 2, 12, 0], [u, 12, 0]], PAINT)
  for (let u = -100; u < 100; u++) {
    s.lathe([[0.05, 0], [0.08, 0.12], [0.05, 0.25], [0.08, 0.37], [0.05, 0.5]], 10, PAINT, u, 1)
    s.lathe(Array.from({ length: 13 }, (_, i) => [Math.sin((i / 12) * Math.PI) * 0.4 + 0.001, 3 - Math.cos((i / 12) * Math.PI) * 0.4] as const), 28, PAINT, u, 2)
  }
  return s.build()
}
const triangles = (g: THREE.BufferGeometry, many = g.index!.count) => {
  const p = g.attributes.position, i = g.index!, out: string[] = []
  for (let k = 0; k < many; k += 3) out.push([0, 1, 2].map((c) => [0, 1, 2].map((n) => p.getComponent(i.getX(k + c), n).toFixed(3)).join()).join(' '))
  return out
}

describe('a large shape in pieces', () => {
  const whole = front(), pieces = cut(whole)
  it('has every triangle once, wound the same way round', () => {
    expect(pieces.length).toBeGreaterThan(3)
    expect(pieces.flatMap((g) => triangles(g)).sort()).toEqual(triangles(whole).sort())
  })
  it('shares its corners, so that it takes no more room', () => { for (const g of pieces) for (const name of Object.keys(whole.attributes)) expect(g.attributes[name]).toBe(whole.attributes[name]) })
  it('knows for each piece how far it reaches, not for the whole', () => {
    for (const g of pieces) {
      expect(g.boundingBox!.max.x - g.boundingBox!.min.x).toBeLessThan(60)
      const p = new THREE.Vector3()
      for (let k = 0; k < g.index!.count; k++) { p.fromBufferAttribute(g.attributes.position, g.index!.getX(k)); expect(g.boundingBox!.containsPoint(p)).toBe(true); expect(g.boundingSphere!.distanceToPoint(p)).toBeLessThan(1e-3) }
    }
  })
  it('stays whole if it is small', () => expect(cut(new Shape().box(0, 0, 0, 90, 5, 90, PAINT).build())).toHaveLength(1))
})

describe('shapes of every kind in pieces', () => {
  /** A net of 200 by 100 squares; short: its corners are counted in two bytes. */
  const net = (place: (u: number, v: number) => [number, number, number], short: boolean) => {
    const pos: number[] = [], idx: number[] = []
    for (let i = 0; i <= 200; i++) for (let j = 0; j <= 100; j++) pos.push(...place(i, j / 10))
    for (let i = 0; i < 200; i++) for (let j = 0; j < 100; j++) { const a = i * 101 + j; idx.push(a, a + 1, a + 102, a, a + 102, a + 101) }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)).setIndex(new THREE.BufferAttribute(short ? new Uint16Array(idx) : new Uint32Array(idx), 1))
  }
  it.each<[string, (u: number, v: number) => [number, number, number]]>([['flat in x', (u, v) => [1000, v, u]], ['flat in z', (u, v) => [u, v, -800]], ['flat in height', (u, v) => [u, 3, v * 20]]])('keep every triangle once: %s', (_, place) => {
    for (const short of [true, false]) {
      const whole = net(place, short), pieces = cut(whole), p = new THREE.Vector3()
      expect(pieces.length).toBeGreaterThan(1)
      expect(pieces.flatMap((g) => triangles(g)).sort()).toEqual(triangles(whole).sort())
      expect(pieces.every((g) => [...g.index!.array].every((k) => g.boundingBox!.containsPoint(p.fromBufferAttribute(g.attributes.position, k))))).toBe(true)
    }
  })
  it('stay one piece if they are a single small triangle', () => {
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0.01, 0, 0, 0, 0.01, 0]), 3)).setIndex([0, 1, 2])
    expect(cut(g).map((c) => triangles(c))).toEqual([triangles(g)])
  })
})

describe('a piece seen from afar', () => {
  const g = cut(front())[1], drawn = (away: number) => { thinned(g, away); return triangles(g, Math.min(g.drawRange.count, g.index!.count)) }
  const all = triangles(g).length, wall = (t: string) => t.split(' ').every((p) => p.endsWith(',0.000'))
  it('is complete close by', () => expect(drawn(60)).toHaveLength(all))
  it('loses what is thinner there than half a point of the picture, and nothing else', () => {
    const left = drawn(500), was = drawn(0)
    expect(left.length).toBeLessThan(all)
    expect(left.filter(wall)).toHaveLength(was.filter(wall).length)
    // The balls are built of triangles as small, but are large themselves: they lose no more than their poles.
    const ball = (t: string) => { const y = Number(t.split(' ')[0].split(',')[1]); return y > 2.7 && y < 3.3 && !wall(t) }
    expect(left.filter(ball)).toHaveLength(was.filter(ball).length)
    expect(left.filter((t) => !wall(t) && Number(t.split(' ')[0].split(',')[1]) < 2)).toHaveLength(0)
  })
  it('never vanishes whole, even if all of it is thin', () => {
    const s = new Shape()
    for (let u = 0; u < 400; u++) s.lathe([[0.05, 0], [0.08, 0.12], [0.05, 0.25]], 10, PAINT, u / 4, 1)
    for (const g of cut(s.build())) { thinned(g, 900); expect(g.drawRange.count).toBeGreaterThan(0) }
  })
  it('has everything again when one comes back', () => { drawn(900); expect(drawn(20)).toHaveLength(all) })
})

describe('a mesh in pieces', () => {
  it('is a group of meshes that look and stand the same', () => {
    const whole = new THREE.Mesh(front(), new THREE.MeshBasicMaterial())
    whole.name = 'wear'; whole.receiveShadow = true; whole.matrixAutoUpdate = false
    const group = parted(whole)
    expect(group.name).toBe('wear')
    expect(group.children.length).toBeGreaterThan(3)
    for (const m of group.children as THREE.Mesh[]) expect([m.material, m.receiveShadow, m.castShadow, m.matrixAutoUpdate]).toEqual([whole.material, true, false, false])
  })
})

describe('the form of a shape for far away', () => {
  const corners = (g: THREE.BufferGeometry, list: ArrayLike<number>) => Array.from(list, (i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, i))
  const spread = (all: THREE.Vector3[]) => { let sum = 0; for (let i = 0; i < all.length; i += 3) sum += all[i + 1].clone().sub(all[i]).cross(all[i + 2].clone().sub(all[i])).length() / 2; return sum }
  const far = (g: THREE.BufferGeometry, side: number) => coarser(g.attributes.position.array, looks(g), g.index!.array, side)
  it('has far fewer triangles, and the wall is still whole', () => {
    const g = front(), left = far(g, 0.45), all = corners(g, left), wall: THREE.Vector3[] = []
    expect(left.length).toBeLessThan(g.index!.count * 0.2)
    for (let i = 0; i < all.length; i += 3) if (all.slice(i, i + 3).every((v) => v.z === 0)) wall.push(...all.slice(i, i + 3))
    expect(spread(wall) / (200 * 12)).toBeGreaterThan(0.99); expect(spread(wall) / (200 * 12)).toBeLessThan(1.01)
  })
  it('leaves no holes in a wall of courses thinner than a box', () => {
    const s = new Shape()
    for (let k = 0; k < 120; k++) s.flat([[0, k / 10, 0], [30, k / 10, 0], [30, (k + 1) / 10, 0], [0, (k + 1) / 10, 0]], PAINT)
    const g = s.build(), left = far(g, 0.45)
    expect(left.length / 3).toBeLessThan(80)
    expect(spread(corners(g, left)) / (30 * 12)).toBeGreaterThan(0.95); expect(spread(corners(g, left)) / (30 * 12)).toBeLessThan(1.001)
  })
  it('keeps every corner in its box, facing the same way and in its own colour', () => {
    const s = new Shape(), RED = { tone: [0.6, 0.1, 0.1], feel: [0.5, 0, 0, 0] } as const
    for (let u = 0; u < 40; u++) s.box(u * 0.3, 0, 0, u * 0.3 + 0.3, 2, 1, u % 2 ? PAINT : RED)
    const g = s.build(), left = far(g, 0.45), { normal, tone } = g.attributes
    expect(left.length).toBeGreaterThan(0)
    for (let i = 0; i < left.length; i += 3) {
      const [a, b, c] = left.slice(i, i + 3), [p, q, r] = corners(g, [a, b, c]), face = q.clone().sub(p).cross(r.clone().sub(p))
      for (const v of [b, c]) { expect(tone.getX(v)).toBe(tone.getX(a)); expect(normal.getX(v)).toBeCloseTo(normal.getX(a), 1) }
      if (face.length() > 0.3) expect(face.dot(new THREE.Vector3().fromBufferAttribute(normal, a))).toBeGreaterThan(0)
    }
  })
  it('draws each face once, from each side', () => { const g = front(), left = far(g, 0.45), all = new Set<string>(); for (let i = 0; i < left.length; i += 3) all.add(left.slice(i, i + 3).join()); expect(all.size).toBe(left.length / 3) })
  it('stays as it is where it is too large for so small boxes', () => { const g = new Shape().box(0, 0, 0, 900, 5, 900, PAINT).build(); expect([...far(g, 0.2)]).toEqual([...g.index!.array]) })
})

describe('a piece with forms for far away', () => {
  const [g] = cut(front(), FAR), drawn = (away: number) => { thinned(g, away); const { start, count } = g.drawRange; expect(start + count).toBeLessThanOrEqual(g.index!.count); return { start, count } }
  it('is drawn as it is close by, in fewer triangles the farther away it is, and as it is again', () => {
    const near = drawn(20), mid = drawn(FAR[0].from + 5), far = drawn(FAR[1].from + 5)
    expect(near.start).toBe(0); expect(mid.start).toBeGreaterThanOrEqual(near.count); expect(mid.count).toBeLessThan(near.count * 0.6); expect(far.count).toBeLessThan(mid.count); expect(far.start).toBe(mid.start + mid.count)
    expect(drawn(20)).toEqual(near)
  })
  it('starts as it is close by', () => { const [first] = cut(front(), FAR); expect(first.drawRange).toEqual({ start: 0, count: drawn(0).count }) })
  it('moves no corner by more than half a point of the picture, seen from where a form begins', () => { for (const { side, from } of FAR) expect(side / from).toBeLessThan(1 / 1000) })
  it('has none where nobody asks for them, nor where there is little to save', () => {
    expect(cut(front())[0].index!.count).toBe(cut(front())[0].drawRange.count)
    const [small] = cut(new Shape().box(0, 0, 0, 9, 5, 9, PAINT).build(), FAR); expect(small.index!.count).toBe(small.drawRange.count)
  })
})
