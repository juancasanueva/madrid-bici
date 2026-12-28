import { describe, expect, it } from 'vitest'
import { BOX, clipped, drum, hedge } from '../src/city/leafy'
import { BEDS, garden, inset, LAWNS, TABLES } from '../src/city/oriente/garden'
import { own } from '../src/city/oriente/places'
import { Shape } from '../src/city/shape'
import { PLOT, sorted, sprouting } from '../src/city/sprigs'
import { divided } from '../src/city/thing'

const posts = garden.flatMap((thing) => thing.posts.map((p) => { const [u, w] = own(p.x, p.z); return { u, w, r: p.r } }))
/** Whether anything stands in a box of the garden, from and to along u and w. */
const taken = (u0: number, u1: number, w0: number, w1: number) => posts.filter((p) => p.u + p.r > u0 && p.u - p.r < u1 && p.w + p.r > w0 && p.w - p.r < w1)
const inside = (u: number, w: number, ring: number[][]) => ring.reduce((odd, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return b > w !== d > w && u < ((c - a) * (w - b)) / (d - b) + a ? !odd : odd }, false)

describe('the green of the Plaza de Oriente', () => {
  it('draws a bed in by the same distance on every side', () => {
    const [a, b, c, d] = inset([[0, 0], [10, 0], [10, 6], [0, 6]], 1)
    for (const [got, want] of [[a, [1, 1]], [b, [9, 1]], [c, [9, 5]], [d, [1, 5]]]) got.forEach((v, i) => expect(v).toBeCloseTo(want[i]))
  })
  it('keeps the scrolls inside their beds and the drums at their edges or corners', () => {
    for (const bed of BEDS) {
      for (const line of bed.scrolls) for (const [u, w] of line) expect(inside(u, w, bed.edge), `${bed.name}: ${u.toFixed(1)}, ${w.toFixed(1)}`).toBe(true)
      for (const [u, w, r] of bed.drums) {
        const near = divided([...bed.edge, bed.edge[0]], 0.2).reduce((d, [a, b]) => Math.min(d, Math.hypot(a - u, b - w)), Infinity)
        expect(near, `${bed.name}: drum at ${u}, ${w}`).toBeLessThan(r + 0.6)
      }
    }
  })
  it('leaves the ways open: the middle, those between the beds, those along the lawns', () => {
    expect(taken(-60, 14, -12.5, 12.5)).toEqual([])
    for (const side of [1, -1]) {
      const across = (w0: number, w1: number) => (side > 0 ? [w0, w1] : [-w1, -w0]) as [number, number]
      expect(taken(-14, -12.1, ...across(15, 60))).toEqual([])
      expect(taken(10.9, 12.4, ...across(15, 60))).toEqual([])
      expect(taken(-50, 40, ...across(36.2, 39.8))).toEqual([])
      expect(taken(-50, 40, ...across(57, 62))).toEqual([])
    }
    // The way in to the small fountains.
    expect(taken(-33.1, -32.1, -36, -31)).toEqual([])
  })
  it('lets nobody ride through a hedge', () => {
    for (const bed of BEDS) { const line = divided([...bed.edge, ...(bed.open ? [] : [bed.edge[0]])], 0.25); for (const [u, w] of line) expect(Math.min(...posts.map((p) => Math.hypot(p.u - u, p.w - w) - p.r)), `${bed.name} at ${u.toFixed(1)}, ${w.toFixed(1)}`).toBeLessThan(0.75) }
  })
  it('puts the table trees in the strip before the lawns', () => {
    for (const [u, w] of TABLES) { expect(Math.abs(w)).toBeGreaterThan(41.5); expect(Math.abs(w)).toBeLessThan(44.5); expect(LAWNS.some(([a, b]) => u >= a - 0.5 && u <= b + 0.5)).toBe(true) }
  })
  it('ends in faces that look along its line, not up: the leaves would smear there', () => {
    for (const line of [[[0, 0], [4, 0]], [[1, 5], [1, 2]]] as [number, number][][]) {
      const s = hedge(new Shape(), line, 0, 0.8, 0.6, BOX), [a, b] = line, l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      for (const e of [-1, 1]) {
        const end = e < 0 ? a : b, own: number[] = []
        for (let t = 0; t < s.idx.length; t += 3) if (s.idx.slice(t, t + 3).every((i) => ((s.pos[i * 3] - end[0]) * d[0] + (s.pos[i * 3 + 2] - end[1]) * d[1]) * e > 0.01)) own.push(...s.idx.slice(t, t + 3))
        expect(own.length).toBeGreaterThanOrEqual(21)
        for (const i of own) expect((s.nor[i * 3] * d[0] + s.nor[i * 3 + 2] * d[1]) * e, `${end}`).toBeGreaterThan(0.9)
      }
    }
  })
  it('builds hedges and drums that face outwards', () => {
    for (const s of [hedge(new Shape(), [[0, 0], [4, 0], [4, 3]], 0, 0.8, 0.6, BOX), hedge(new Shape(), [[0, 0], [4, 0], [4, 3], [0, 3]], 0, 0.8, 0.6, BOX, { closed: true }), clipped(new Shape(), 1, 1, 0, drum(1.5, 2), BOX)]) {
      let wrong = 0, whole = 0
      for (let i = 0; i < s.idx.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => s.pos.slice(s.idx[i + k] * 3, s.idx[i + k] * 3 + 3)), u = b.map((v, k) => v - a[k]), v = c.map((q, k) => q - a[k])
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = s.nor.slice(s.idx[i] * 3, s.idx[i] * 3 + 3)
        whole += Math.hypot(...n)
        if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) wrong += Math.hypot(...n)
      }
      // Where a hedge turns, slivers fold in its inner corner.
      expect(wrong / whole).toBeLessThan(0.005)
      expect(s.pos.every(Number.isFinite)).toBe(true)
    }
  })
})

describe('sprigs', () => {
  const s = hedge(new Shape(), [[0.5, 0.5], [4.5, 0.5]], 0, 0.8, 0.6, BOX), faces = sorted([s]), plot = faces.plots.get('0,0')!
  it('stand on the green, as many as asked for, the same every time', () => {
    const all = sprouting(plot, 100, 1e6)
    // Four metres of hedge, some two metres of face about it.
    expect(all.length).toBeGreaterThan(600); expect(all.length).toBeLessThan(1000)
    for (const { at } of all) { expect(at[1]).toBeGreaterThan(-0.05); expect(at[1]).toBeLessThan(0.75); expect(Math.abs(at[2] - 0.5)).toBeLessThan(0.55) }
    expect(sprouting(plot, 100, 1e6)).toEqual(all)
  })
  it('grow thinner everywhere rather than stop where there is too much green', () => {
    const all = sprouting(plot, 400, 300)
    expect(all.length).toBeLessThanOrEqual(300); expect(all.length).toBeGreaterThan(290)
    expect(Math.max(...all.map((p) => p.at[0]))).toBeGreaterThan(4); expect(Math.min(...all.map((p) => p.at[0]))).toBeLessThan(1)
  })
  it('know what they grow on', () => { const [first] = sprouting(plot, 100, 10); faces.kinds[first.kind].tone.forEach((c, k) => expect(c).toBeCloseTo(BOX.tone[k], 6)); expect(PLOT).toBeGreaterThan(2) })
})
