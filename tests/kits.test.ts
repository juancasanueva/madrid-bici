import { describe, expect, it } from 'vitest'
import { GLASS, glazed, GREAT, lay, mitre, place, stand, stock, straightened, wanted, type Dressed, type Kit } from '../src/city/kits'
import { KINGS, SPOTS } from '../src/city/landmarks'
import { BLOCK, WALL, type City } from '../src/city/data'
import { cupolas, KITS, type Style } from '../src/city/layout'
import { Faces, things } from '../src/city/models'
import { pack } from './files'

const kit: Kit = { over: 1, bays: ['bay'], high: 10, wide: 5 }
// A bay with a cornice one metre deep.
const bay = new Faces().box(-2.5, 0, -0.2, 2.5, 9, 0, [1, 1, 1], [1, 0, 0, 0]).box(-2.5, 9, 0, 2.5, 10, 1, [1, 1, 1], [1, 0, 0, 0]).build()
const shapes = new Map([['bay', bay]])
const wall = (x0: number, z0: number, x1: number, z1: number, top = 12): Dressed => ({ x0, z0, x1, z1, foot: 2, top, kit })
const corners = (fronts: Dressed[]) => {
  const out: number[][] = [], v = [0, 0, 0], p = bay.attributes.position.array
  for (const piece of lay(fronts, shapes).pieces) for (let i = 0; i < p.length; i += 3) { place(piece, p[i], p[i + 1], p[i + 2], v); out.push([...v]) }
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
    const { kinds } = stock([[lay([wall(0, 0, 5, 0)], new Map([['bay', fine]])).pieces, 120]]), [near, far] = kinds[0].shapes
    expect(near!.index!.count).toBe(72); expect(far!.index!.count).toBe(36)
    // Both are drawn from the same corners, and the coarse one throws the shadow.
    expect(far!.attributes.position).toBe(near!.attributes.position); expect(kinds[0].shadow).toBe(1); expect(kinds[0].until[0]).toBe(120)
  })
  it('are kept once, with a record for every place', () => {
    const fronts = [wall(0, 0, 13, 0), wall(13, 0, 13, 10)], { pieces } = lay(fronts, shapes), { kinds, records, of, stride } = stock([[pieces, 120]])
    expect(kinds.length).toBe(1); expect([...of]).toEqual(pieces.map(() => 0)); expect(records.length).toBe(pieces.length * stride * 4)
    const q = bay.attributes.position.array, v = [0, 0, 0]
    pieces.forEach((p, i) => {
      const r = records.subarray(i * stride * 4), c = Math.cos(r[3]), s = Math.sin(r[3])
      for (let k = 0; k < q.length; k += 3) {
        // The same reckoning as in the shader.
        const x = q[k], y = q[k + 1], z = q[k + 2], u = x * r[4] + (x > r[10] ? r[9] * z : x < -r[10] ? -r[8] * z : 0), d = z * r[6]
        place(p, x, y, z, v)
        expect(Math.hypot(r[0] + c * u - s * d - v[0], r[1] + y * r[5] - v[1], r[2] + s * u + c * d - v[2])).toBeLessThan(1e-4)
        // Nothing sticks out of the ball by which it is left out of the picture.
        expect(Math.hypot(v[0] - r[12], v[1] - r[13], v[2] - r[14])).toBeLessThan(r[15] + 1e-3)
      }
    })
  })
  it('stand among single things of other sizes and distances', () => {
    const post = new Faces().box(-1, 0, -1, 1, 4, 1, [1, 1, 1], [1, 0, 0, 0]).build(), one = stand(post, 5, 1, 7, Math.PI / 2, 2), { kinds, records, of, stride } = stock([[lay([wall(0, 0, 5, 0)], shapes).pieces, 120], [[one], 160]]), v = [0, 0, 0]
    expect(kinds.map((k) => k.until[0])).toEqual([120, 160]); expect([...of]).toEqual([0, 1])
    // Things turn as in the façades: x' = x cos - z sin.
    place(one, 1, 4, 0, v)
    v.forEach((a, i) => expect(a).toBeCloseTo([5, 9, 9][i], 5))
    expect([...records.subarray(stride * 4, stride * 4 + 4)].map((a) => +a.toFixed(4))).toEqual([5, 1, 7, 1.5708])
  })
})

describe('storeys on a front', () => {
  // Three storeys of one metre's depth: a ground floor of 4, floors of 3, a cornice of 2.
  const storey = (high: number) => new Faces().box(-2.5, 0, -0.2, 2.5, high, 0, [1, 1, 1], [1, 0, 0, 0]).build()
  const parts = new Map([['shop', storey(4)], ['floor', storey(3)], ['pier', storey(3)], ['cornice', storey(2)]])
  const tall: Kit = { over: 1, bays: [], high: 0, wide: 5, odd: true, stack: { foot: [{ bays: ['shop'], high: 4 }], body: [{ bays: ['floor'], high: 3, ends: 'pier' }], head: [{ bays: ['cornice'], high: 2 }] } }
  const face = (long: number, top: number, from?: number): Dressed => ({ x0: 0, z0: 0, x1: long, z1: 0, foot: 1, top, from, kit: tall })
  const rows = (f: Dressed) => {
    const v = [0, 0, 0]
    return lay([f], parts).pieces.map((p) => {
      const name = [...parts].find(([, g]) => g === p.shape)![0], q = p.shape.attributes.position.array, ys: number[] = []
      for (let i = 0; i < q.length; i += 3) { place(p, q[i], q[i + 1], q[i + 2], v); ys.push(v[1]) }
      return { name, low: Math.min(...ys), top: Math.max(...ys) }
    })
  }
  it('fill the height without a gap: ground floor and cornice in their own size, floors as many as fit', () => {
    // 21 metres in all, so 15 between for floors of three: a front of 15 metres has three bays.
    const all = rows(face(15, 22)), low = [...new Set(all.map((r) => r.low.toFixed(3)))].map(Number).sort((a, b) => a - b)
    expect(low).toEqual([1, 5, 8, 11, 14, 17, 20])
    expect(Math.max(...all.map((r) => r.top))).toBeCloseTo(22, 4)
    expect(all.filter((r) => r.name === 'floor').length).toBe(5); expect(all.filter((r) => r.name === 'pier').length).toBe(10)
  })
  it('stretch the floors a little where the height does not divide', () => {
    const all = rows(face(5, 23)), tops = all.map((r) => r.top), lows = all.map((r) => r.low)
    for (const t of tops) if (t < 22.99) expect(lows.some((l) => Math.abs(l - t) < 1e-3)).toBe(true)
  })
  it('leave out what a lower part of the house hides', () => {
    const all = rows(face(15, 22, 11))
    expect(Math.min(...all.map((r) => r.low))).toBeCloseTo(11, 4)
    expect(all.some((r) => r.name === 'shop')).toBe(false)
  })
  it('come in odd numbers where the front has a middle', () => {
    expect(rows(face(20, 22)).filter((r) => r.name === 'cornice').length % 2).toBe(1)
  })
  it('do not run on over a step in height, or where another roof begins', () => {
    expect(straightened([face(10, 22, 1), { ...face(10, 22, 11), x0: 10, x1: 20 }]).length).toBe(2)
  })
})

describe('window panes', () => {
  it('know where they are in their window, and no two bays are alike', () => {
    const pane = new Faces().quad([1, 2, 0], [3, 2, 0], [3, 5, 0], [1, 5, 0], [0, 0, 0], [0.1, 0, 0, GLASS]).build()
    glazed(pane)
    const t = pane.attributes.tone.array
    expect([t[0], t[1], t[3], t[4], t[6], t[7]]).toEqual([0, 0, 1, 0, 1, 1])
    const one: Kit = { over: 1, bays: ['bay'], high: 6, wide: 4 }
    const { records, stride } = stock([[lay([{ x0: 0, z0: 0, x1: 8, z1: 0, foot: 0, top: 6, kit: one }], new Map([['bay', pane]])).pieces, 120]]), own = (i: number) => records[i * stride * 4 + 7]
    expect(own(0)).toBeGreaterThanOrEqual(0); expect(own(0)).toBeLessThan(1); expect(own(0)).not.toBeCloseTo(own(1), 3)
  })
})

describe('the models file', () => {
  it('has every landmark, king and bay that is asked for', () => {
    const names = new Set(things(pack('models/landmarks.bin.gz')).keys())
    const asked = [...SPOTS.map((s) => s.name), 'rail', 'king', ...[...Object.values(KITS), ...Object.values(GREAT)].flat().flatMap(wanted)]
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
