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
