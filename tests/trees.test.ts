import * as THREE from 'three/webgpu'
import { describe, expect, it } from 'vitest'
import { crowd, grow, plant, SPECIES } from '../src/city/trees'

const open = { wall: () => 16, avenue: false, tag: 8 }
/** A wall to the west: the place's x is the way to it. */
const beside = { wall: (x: number) => x, avenue: false, tag: 8 }
const name = (t: { kind: number }) => SPECIES[t.kind].name

describe('which tree stands where', () => {
  it('stays where the records have it', () => {
    const t = plant([12.5, -7.25, 1, 0], 3, beside)
    expect([t.x, t.z]).toEqual([12.5, -7.25])
  })
  it('is the same for everybody', () => expect(plant([12, 7, 1, 0], 3, beside)).toEqual(plant([12, 7, 1, 0], 3, beside)))
  it('grows eight to sixteen metres in the street', () => {
    for (let i = 0; i < 300; i++) {
      const t = plant([5, i, 1, 0], i, open), high = SPECIES[t.kind].spec.high * t.size
      expect(high).toBeGreaterThan(7)
      expect(high).toBeLessThan(17)
    }
  })
  it('leans out over the street, away from the house', () => {
    const t = plant([2, 0, 1, 0], 9, beside)
    // The long side of the crown is that of the model's own x.
    expect(Math.cos(t.turn)).toBeGreaterThan(0.85)
  })
  it('keeps the crown out of the house', () => {
    for (let i = 0; i < 200; i++) {
      const t = plant([1.6 + (i % 7) * 0.4, i, 1, 0], i, beside), s = SPECIES[t.kind].spec
      expect((s.wide - s.lean) * t.size * t.wide).toBeLessThan(t.x + 0.9)
    }
  })
  it('plants cypresses where they are known, and no planes in tight streets', () => {
    expect(name(plant([5, 5, 2, 0], 1, open))).toBe('cypress')
    for (const [kind, is] of [[5, 'magnolia'], [6, 'pine'], [7, 'oak'], [8, 'cedar'], [9, 'fir'], [10, 'column'], [11, 'old cedar']] as const) expect(name(plant([5, 5, kind, 0], 1, open))).toBe(is)
    for (let i = 0; i < 200; i++) expect(name(plant([2.2, i, 1, 0], i, beside))).not.toBe('plane')
  })
  it('gives avenues their planes and parks some evergreens', () => {
    const avenue = Array.from({ length: 200 }, (_, i) => name(plant([9, i, 1, 0], i, { ...open, avenue: true })))
    const park = Array.from({ length: 200 }, (_, i) => name(plant([9, i, 1, 0], i, { ...open, tag: 4 })))
    expect(avenue.filter((n) => n === 'plane').length).toBeGreaterThan(120)
    expect(park.filter((n) => n === 'oak').length).toBeGreaterThan(10)
    expect(new Set(park).size).toBeGreaterThan(3)
  })
})

describe('a grown tree', () => {
  const forms = grow(11, SPECIES[0].spec)
  it('comes in four finenesses, each cheaper than the last', () => {
    const sizes = forms.map((f) => f.index!.count / 3)
    expect(sizes[0]).toBeLessThan(6500)
    expect(sizes[1]).toBeLessThan(sizes[0] * 0.5)
    expect(sizes[2]).toBeLessThan(sizes[1] * 0.4)
    expect(sizes[3]).toBeLessThan(150)
  })
  it.each(SPECIES)('a $name keeps nearly all of its leaves and its height a street away, in few pieces', ({ spec, seed }) => {
    const [, , bough, far] = grow(seed, spec), box = (g: typeof far) => { g.computeBoundingBox(); return g.boundingBox! }
    const leaf = (g: typeof far) => { const p = g.attributes.position, own = g.attributes.own, idx = g.index!, at = (i: number) => new THREE.Vector3().fromBufferAttribute(p, idx.getX(i)); let sum = 0; for (let i = 0; i < idx.count; i += 3) if (own.getX(idx.getX(i)) === 1) sum += at(i + 1).sub(at(i)).cross(at(i + 2).sub(at(i))).length() / 2; return sum }
    expect(far.index!.count).toBeLessThan(bough.index!.count * 0.45)
    expect(leaf(far) / leaf(bough)).toBeGreaterThan(0.7); expect(leaf(far) / leaf(bough)).toBeLessThan(1.05)
    expect(Math.abs(box(far).max.y - box(bough).max.y)).toBeLessThan(spec.high * 0.18)
  })
  it('leaves room to walk and ride under the crown', () => {
    const p = forms[0].attributes.position, own = forms[0].attributes.own
    for (let i = 0; i < p.count; i++) if (own.getX(i) === 1) expect(p.getY(i)).toBeGreaterThan(2.1)
  })
})

describe('a magnolia', () => {
  const planted = plant([5, 5, 5, 9], 1, { ...open, tag: 5 }), { spec, seed } = SPECIES[planted.kind], forms = grow(seed, spec)
  it('grows where it is known, as high as it is known to be', () => { expect(name(planted)).toBe('magnolia'); expect(spec.high * planted.size).toBeCloseTo(9, 0) })
  it('stands on several stems and hangs low', () => {
    const p = forms[0].attributes.position, own = forms[0].attributes.own, wood: number[] = []
    let low = Infinity, far = 0
    for (let i = 0; i < p.count; i++) {
      if (own.getX(i) === 1) { low = Math.min(low, p.getY(i)); far = Math.max(far, Math.hypot(p.getX(i), p.getZ(i))) }
      if (own.getX(i) === 0 && p.getY(i) > 0.9 && p.getY(i) < 1.1) wood.push(Math.atan2(p.getZ(i), p.getX(i)))
    }
    expect(low).toBeLessThan(1); expect(far).toBeGreaterThan(4); expect(far).toBeLessThan(6.6)
    expect(Math.max(...wood) - Math.min(...wood)).toBeGreaterThan(3)
  })
})

describe('an old cypress', () => {
  const planted = plant([5, 5, 10, 17], 1, { ...open, tag: 4 }), { spec, seed } = SPECIES[planted.kind], forms = grow(seed, spec)
  it('grows as high as it is known to be: a narrow column on a bare foot, dense all round', () => {
    expect(spec.high * planted.size).toBeCloseTo(17, 0); const p = forms[0].attributes.position, own = forms[0].attributes.own, leaves = Array.from({ length: p.count }, (_, i) => i).filter((i) => own.getX(i) === 1), sides = new Set<string>(); let out = 0
    for (const i of leaves) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; expect(Math.hypot(x, z)).toBeLessThan(4.2); if (Math.hypot(x, z) > 3) out++; if (y > 3 && y < 13) sides.add(`${Math.floor(((Math.atan2(z, x) / Math.PI + 1) * 4) % 8)} ${Math.floor(y)}`) } expect(sides.size).toBeGreaterThan(75); expect(out / leaves.length).toBeLessThan(0.05)
    expect(leaves.reduce((m, i) => Math.min(m, p.getY(i)), 99)).toBeGreaterThan(1.2)
  })
  it('costs no more than two of the others', () => { const sizes = forms.map((f) => f.index!.count / 3); expect(sizes[0]).toBeLessThan(16_000); expect(sizes[1]).toBeLessThan(sizes[0] * 0.5); expect(sizes[2]).toBeLessThan(sizes[1] * 0.4) })
})

describe('an old cedar', () => {
  const planted = plant([5, 5, 11, 21], 1, { ...open, tag: 4 }), { spec, seed } = SPECIES[planted.kind], forms = grow(seed, spec)
  it('is a dense cone twenty metres high on a foot one can walk under', () => {
    expect(spec.high * planted.size).toBeCloseTo(21, 0); const p = forms[0].attributes.position, own = forms[0].attributes.own, leaves = Array.from({ length: p.count }, (_, i) => i).filter((i) => own.getX(i) === 1), far = (y0: number, y1: number) => leaves.filter((i) => p.getY(i) > y0 && p.getY(i) < y1).reduce((m, i) => Math.max(m, Math.hypot(p.getX(i), p.getZ(i))), 0), sides = new Set<string>()
    expect(far(5, 9)).toBeGreaterThan(5); expect(far(12, 14)).toBeLessThan(far(5, 9) * 0.85); expect(far(18, 20)).toBeLessThan(3); expect(leaves.reduce((m, i) => Math.min(m, p.getY(i)), 99)).toBeGreaterThan(2.3)
    for (const i of leaves) if (p.getY(i) > 5 && p.getY(i) < 15) sides.add(`${Math.floor(((Math.atan2(p.getZ(i), p.getX(i)) / Math.PI + 1) * 4) % 8)} ${Math.floor(p.getY(i))}`); expect(sides.size).toBeGreaterThan(75)
  })
  it('keeps its boughs beside a house: they lie over the roof', () => { const near = plant([0.4, 5, 11, 20], 1, beside), far = plant([0.4, 5, 1, 0], 1, beside); expect(near.wide).toBeGreaterThanOrEqual(0.8); expect(far.wide).toBeLessThan(0.8); expect(spec.high * near.size).toBeCloseTo(20, 0) })
  it('costs no more than three of the others', () => { const sizes = forms.map((f) => f.index!.count / 3); expect(sizes[0]).toBeLessThan(24_000); expect(sizes[1]).toBeLessThan(sizes[0] * 0.5); expect(sizes[2]).toBeLessThan(sizes[1] * 0.4) })
})

describe('a cedar', () => {
  const planted = plant([5, 5, 8, 15], 1, { ...open, tag: 4 }), { spec, seed } = SPECIES[planted.kind], forms = grow(seed, spec)
  it('grows where it is known, as high as it is known to be', () => { expect(name(planted)).toBe('cedar'); expect(spec.high * planted.size).toBeCloseTo(15, 0) })
  it('is widest low down and ends in a point', () => {
    const p = forms[0].attributes.position, own = forms[0].attributes.own, far = (a: number, b: number) => { let most = 0; for (let i = 0; i < p.count; i++) if (own.getX(i) === 1 && p.getY(i) > a * spec.high && p.getY(i) < b * spec.high) most = Math.max(most, Math.hypot(p.getX(i), p.getZ(i))); return most }
    expect(far(0.2, 0.4)).toBeGreaterThan(5); expect(far(0.6, 0.7)).toBeLessThan(far(0.2, 0.4) * 0.8); expect(far(0.93, 1.05)).toBeLessThan(4.2)
  })
  it('costs no more than the others', () => { const sizes = forms.map((f) => f.index!.count / 3); expect(sizes[0]).toBeLessThan(9000); expect(sizes[1]).toBeLessThan(sizes[0] * 0.5); expect(sizes[2]).toBeLessThan(sizes[1] * 0.4) })
})

describe('the ahuehuete', () => {
  const planted = plant([5, 5, 13, 25], 1, { ...open, tag: 4 }), { spec, seed } = SPECIES[planted.kind], forms = grow(seed, spec)
  type Ring = { at: THREE.Vector3; r: number; along: number; sway: number }
  /** The pieces of wood of a form, each a row of rings. */
  const wood = (g: THREE.BufferGeometry) => {
    const { position: p, own, uv } = g.attributes, tubes: Ring[][] = []
    for (let i = 0; i < p.count; i++) {
      if (own.getX(i) !== 0) continue
      const from = i, along = uv.getY(i), spots: THREE.Vector3[] = []
      // A ring ends where it began.
      do spots.push(new THREE.Vector3().fromBufferAttribute(p, i)); while (uv.getX(i) < 1 && ++i < p.count)
      const at = spots.slice(1).reduce((m, q) => m.add(q), new THREE.Vector3()).divideScalar(spots.length - 1)
      if (along === 0) tubes.push([])
      tubes.at(-1)!.push({ at, r: at.distanceTo(spots[0]), along, sway: own.getZ(from) })
    }
    return tubes
  }
  const still = (t: Ring[]) => t.at(-1)!.sway === 0
  it('grows where it is known, as high as it is known to be', () => { expect(name(planted)).toBe('ahuehuete'); expect(spec.high * planted.size).toBeCloseTo(25, 0) })
  it.each([0, 1, 2, 3])('has six trunks that all rise into the crown, in form %i', (f) => {
    const arms = wood(forms[f]).filter(still)
    expect(arms).toHaveLength(6)
    for (const a of arms) { expect(a[0].at.y).toBeCloseTo(0, 1); expect(a.at(-1)!.at.y).toBeGreaterThan(spec.high * 0.62) }
  })
  it.each([0, 1, 2])('has no limb thicker than the trunk it leaves, in form %i', (f) => {
    const tubes = wood(forms[f]), arms = wood(forms[0]).filter(still), limbs = tubes.filter((t) => !still(t)).filter((t) => t[0].r > 0.07)
    expect(limbs.length).toBeGreaterThan(spec.limbs * 0.7)
    for (const [{ at, r }] of limbs) {
      // The trunk nearest by, between two of its rings.
      let best = Infinity, thick = 0
      for (const a of arms) for (let i = 1; i < a.length; i++) {
        const line = new THREE.Line3(a[i - 1].at, a[i].at), t = line.closestPointToPointParameter(at, true), d = line.at(t, new THREE.Vector3()).distanceTo(at)
        if (d < best) { best = d; thick = THREE.MathUtils.lerp(a[i - 1].r, a[i].r, t) }
      }
      if (best < 0.05) expect(r).toBeLessThan(thick)
    }
  })
  it.each([0, 1, 2])('has leaves all round and at every height, with no hole to see through, in form %i', (f) => {
    const { position: p, own } = forms[f].attributes, many = new Map<string, number>(), cells = 12 * 6
    for (let i = 0; i < p.count; i++) {
      const h = (p.getY(i) / spec.high - 0.22) / 0.6
      if (own.getX(i) !== 1 || h < 0 || h >= 1) continue
      const key = `${Math.floor((Math.atan2(p.getZ(i), p.getX(i)) / Math.PI + 1) * 6) % 12} ${Math.floor(h * 6)}`
      many.set(key, (many.get(key) ?? 0) + 1)
    }
    const all = [...many.values()], mean = all.reduce((m, n) => m + n, 0) / cells
    expect(all.filter((n) => n > mean * 0.25).length / cells).toBeGreaterThan(0.95)
  })
  it('costs no more than five of the others', () => { const sizes = forms.map((g) => g.index!.count / 3); expect(sizes[0]).toBeLessThan(40_000); expect(sizes[1]).toBeLessThan(sizes[0] * 0.5); expect(sizes[2]).toBeLessThan(sizes[1] * 0.4) })
})

describe('trees that stand close together', () => {
  const wood = Array.from({ length: 49 }, (_, i) => [100 + (i % 7) * 6, 100 + Math.floor(i / 7) * 6, 0, 0]), row = Array.from({ length: 12 }, (_, i) => [500 + i * 7, 0, 0, 0])
  const near = crowd([...wood, ...row, [900, 900, 0, 0]])
  it('are taken for a wood in its midst', () => expect(near[24]).toBeGreaterThan(1.4))
  it('hide less of one another at its edge', () => { expect(near[0]).toBeLessThan(near[24]); expect(near[0]).toBeGreaterThanOrEqual(1) })
  it('are left as they are along a street and where they stand alone', () => { for (let i = 49; i < near.length; i++) expect(near[i]).toBe(1) })
})
