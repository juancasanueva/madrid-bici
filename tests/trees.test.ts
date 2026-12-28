import { describe, expect, it } from 'vitest'
import { grow, plant, SPECIES } from '../src/city/trees'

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
    for (const [kind, is] of [[5, 'magnolia'], [6, 'pine'], [7, 'oak'], [8, 'cedar'], [9, 'fir']] as const) expect(name(plant([5, 5, kind, 0], 1, open))).toBe(is)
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
  it('comes in three finenesses, each cheaper than the last', () => {
    const sizes = forms.map((f) => f.index!.count / 3)
    expect(sizes[0]).toBeLessThan(6500)
    expect(sizes[1]).toBeLessThan(sizes[0] * 0.5)
    expect(sizes[2]).toBeLessThan(sizes[1] * 0.4)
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

describe('a cedar', () => {
  const planted = plant([5, 5, 8, 15], 1, { ...open, tag: 4 }), { spec, seed } = SPECIES[planted.kind], forms = grow(seed, spec)
  it('grows where it is known, as high as it is known to be', () => { expect(name(planted)).toBe('cedar'); expect(spec.high * planted.size).toBeCloseTo(15, 0) })
  it('is widest low down and ends in a point', () => {
    const p = forms[0].attributes.position, own = forms[0].attributes.own, far = (a: number, b: number) => { let most = 0; for (let i = 0; i < p.count; i++) if (own.getX(i) === 1 && p.getY(i) > a * spec.high && p.getY(i) < b * spec.high) most = Math.max(most, Math.hypot(p.getX(i), p.getZ(i))); return most }
    expect(far(0.2, 0.4)).toBeGreaterThan(5); expect(far(0.6, 0.7)).toBeLessThan(far(0.2, 0.4) * 0.8); expect(far(0.93, 1.05)).toBeLessThan(4.2)
  })
  it('costs no more than the others', () => { const sizes = forms.map((f) => f.index!.count / 3); expect(sizes[0]).toBeLessThan(9000); expect(sizes[1]).toBeLessThan(sizes[0] * 0.5); expect(sizes[2]).toBeLessThan(sizes[1] * 0.4) })
})
