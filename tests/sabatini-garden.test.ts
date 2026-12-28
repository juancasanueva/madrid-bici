import { describe, expect, it } from 'vitest'
import { KINGS } from '../src/city/oriente/kings'
import { LILIES } from '../src/city/sabatini'
import { HIGH as LOWER_FLOORS } from '../src/city/sabatini/foot'
import { CYPRESSES, rings } from '../src/city/sabatini/hedges'
import { at, axes, BASIN, FRONT, INNER, KEYS, LEVEL, OUTER, PARTERRES, REACH, SCREEN, TERRACE } from '../src/city/sabatini/places'
import { BENCHES, HIGH as POOL, PILLARS, STAR } from '../src/city/sabatini/pool'
import { HIGH as OVER, LOWER, UPPER, ZONE, ZONES } from '../src/city/sabatini/terrace'
import { built, by, corners, green, pavement, span, tag, WATER, whole, within } from './sabatini'
import { field } from './town'

describe('the terrace before the palace', () => {
  const s = built(by('terrace of the palace')), all = corners(s)
  it('stands over the court with a balustrade along it, as high as a hand', () => {
    const [low, top] = span(all, 2); expect(low).toBeLessThan(0); expect(top).toBeGreaterThan(OVER + 0.98); expect(top).toBeLessThan(OVER + 1.1); expect(OVER).toBeCloseTo(TERRACE - LEVEL, 5)
    for (let u = -68; u < 68; u += 4) if (!ZONES.some((c) => Math.abs(u + c) < ZONE.half + 2)) expect(within(all, u - 2, u + 2, FRONT.w - 0.3, FRONT.w + 0.6).some(([, , y]) => y > OVER + 0.95), `${u}`).toBe(true)
  })
  it('is reached from the court by two double flights: down from a landing to both sides, and on up to the terrace', () => {
    for (const c of ZONES) for (const e of [-1, 1]) for (const [line, from, to] of [[LOWER, ZONE.deep, ZONE.deep * 2], [UPPER, 0, ZONE.deep]] as const) for (let i = 0; i + 1 < line.length; i++) {
      const [[a, m], [b, n]] = [line[i], line[i + 1]], u = -c - (e * (a + b)) / 2, near = within(all, u - 0.4, u + 0.4, FRONT.w - to - 0.02, FRONT.w - from + 0.02).filter(([, , y]) => Math.abs(y - (m + n) / 2) < 0.4)
      expect(near.length, `${c}, ${e * a}`).toBeGreaterThan(0)
    }
    expect(UPPER.at(-1)![1]).toBe(OVER); expect(LOWER.at(-1)![1]).toBe(0)
    // No step higher than a foot lifts itself.
    for (const line of [LOWER, UPPER]) for (let i = 0; i + 1 < line.length; i++) expect(Math.abs(line[i + 1][1] - line[i][1]) / 7).toBeLessThan(0.17)
  })
  it('is made of no more faces than it needs', () => whole(s, 60_000))
})

describe('the lower storeys of the palace over the terrace', () => {
  const s = built(by('foot of the palace')), all = corners(s)
  it('reach from the terrace up to the floor of the old front', () => { const [low, top] = span(all, 2); expect(low + LEVEL).toBeLessThan(TERRACE + 0.05); expect(top).toBeGreaterThan(OVER + LOWER_FLOORS - 0.1) })
  it('stand a little before the walls of the map, so that these never show through', () => { for (const [u, w] of all) if (u > -60 && u < 58 && w < 101) expect(field.wall(...at(u, w)), `${u}, ${w}`).toBeGreaterThan(-0.4) })
  it('are made of no more faces than they need', () => whole(s, 40_000))
})

describe('the hedges', () => {
  it('close four mazes about four fountains, with drums of cypress at every path', () => {
    PARTERRES.forEach(([u, w], i) => {
      const s = green(by(`maze ${i + 1}`)), all = corners(s); whole(s, 45_000)
      expect(span(all, 0)[0]).toBeGreaterThan(u - REACH.west - 1.5); expect(span(all, 0)[1]).toBeLessThan(u + REACH.east + 1.6); expect(span(all, 1)[0]).toBeGreaterThan(w - REACH.north - 1.6); expect(span(all, 1)[1]).toBeLessThan(w + REACH.south + 1.6)
      for (const [a, b, r, tall] of CYPRESSES) { const own = all.filter(([p, q, y]) => y > 1.2 && Math.hypot(p - u - a, q - w - b) < r + 0.35); expect(span(own, 2)[1], `${a}, ${b}`).toBeGreaterThan(tall * 0.9) }
      // Nothing hangs over the four ways to the fountain.
      for (const [a, b] of [[7.5, 0], [-7.5, 0], [0, 7.5], [0, -7.5]]) expect(within(all, u + a - 0.5, u + a + 0.5, w + b - 0.5, w + b + 0.5), `${a}, ${b}`).toHaveLength(0)
    })
  })
  it('lie as rings within each other, a hand of ground between them', () => {
    const list = rings(13, 13); expect(list.length).toBe(5)
    for (const ring of list) for (const [p, q] of ring) { expect(Math.min(p, q)).toBeGreaterThan(1); expect(Math.max(p, q)).toBeLessThanOrEqual(13) }
  })
  it('hide the wall of the terrace from the gardens, higher than a rider', () => { const all = corners(green(by('high hedge'))); expect(span(all, 2)[1]).toBeGreaterThan(2.5); expect(span(all, 0)[0]).toBeLessThan(SCREEN.west + 1); expect(span(all, 0)[1]).toBeGreaterThan(SCREEN.east - 1) })
  it('stand in two lines about the basin, open at both ends', () => {
    const all = corners(green(by('hedges about the basin')))
    for (const [half, w] of [[INNER.half, 0], [OUTER.half, 0]] as const) for (const e of [-1, 1]) expect(all.some(([u, q, y]) => Math.abs(Math.abs(u) - half) < 1.1 && Math.sign(u) === e && Math.abs(q - w) < 2 && y > 0.55), `${e * half}`).toBe(true)
    for (const w of [OUTER.north + 0.4, OUTER.south - 0.4, INNER.north - 0.4, INNER.south + 0.4]) expect(within(all, -0.9, 0.9, w - 0.3, w + 0.3), `${w}`).toHaveLength(0)
    for (const [u, w] of KEYS) expect(within(all, u, u + 2.9, w, w + 11.6).length).toBeGreaterThan(200)
  })
  it('have lilies between them, off the kings and off the water', () => {
    expect(LILIES).toHaveLength(10)
    for (const [kind, line] of LILIES) { expect(kind).toBe('lily'); for (const [x, z] of line) { const [u, w] = axes(x, z); expect(Math.abs(u) < OUTER.half && w > OUTER.north && w < OUTER.south).toBe(true); expect(Math.abs(u) < BASIN.half && w > BASIN.north && w < BASIN.south).toBe(false) } }
    for (const { x, z } of KINGS) { const [u, w] = axes(x, z); if (Math.abs(u) > 16 || Math.abs(w) > 32) continue; for (const [, line] of LILIES) { const own = line.map(([a, b]) => axes(a, b)), us = own.map((p) => p[0]), ws = own.map((p) => p[1]); expect(u > Math.min(...us) - 0.5 && u < Math.max(...us) + 0.5 && w > Math.min(...ws) - 0.5 && w < Math.max(...ws) + 0.5, `${u}, ${w}`).toBe(false) } }
  })
})

describe('the basin and the small fountains', () => {
  const s = built(by('basin of the gardens')), all = corners(s)
  it('has a rim about all its water', () => {
    for (let w = BASIN.north + 4; w < BASIN.south - 3.5; w += 2.5) for (const e of [-1, 1]) expect(within(all, e * 9.2 - 0.7, e * 9.2 + 0.7, w - 2, w + 2).some(([, , y]) => Math.abs(y - POOL.rim) < 0.06), `${e}, ${w}`).toBe(true)
    for (let u = -5; u <= 5; u += 2.5) for (const w of [BASIN.north - 0.3, BASIN.south + 0.3]) expect(within(all, u - 2, u + 2, w - 0.8, w + 0.8).some(([, , y]) => Math.abs(y - POOL.rim) < 0.06), `${u}, ${w}`).toBe(true)
  })
  it('has water that leaps from three balls in it and from a star in each maze', () => {
    const jets = by('basin of the gardens').jets!(pavement); expect(jets.length).toBeGreaterThanOrEqual(PILLARS.length + PARTERRES.length)
    for (const [u, w] of [...PILLARS, ...PARTERRES]) expect(jets.some((j) => { const [a, b] = axes(j.x, j.z); return Math.hypot(a - u, b - w) < 0.6 }), `${u}, ${w}`).toBe(true)
    for (const [u, w] of PILLARS) expect(tag(u, w)).toBe(WATER)
    for (const [u, w] of PARTERRES) expect(within(all, u - 3, u + 3, w - 3, w + 3).some(([, , y]) => y > STAR.over - 0.1)).toBe(true)
  })
  it('is looked at from benches of stone, the feet on open ground', () => {
    const seats = by('basin of the gardens').seats!(pavement); expect(seats.length).toBeGreaterThanOrEqual(BENCHES.length)
    for (const p of seats) { const [u, w] = axes(p.x + Math.sin(p.look) * 0.62, p.z - Math.cos(p.look) * 0.62); expect(tag(u, w), `${axes(p.x, p.z)}`).not.toBe(WATER); expect(p.high - pavement(p.x, p.z)).toBeGreaterThan(0.3); expect(p.high - pavement(p.x, p.z)).toBeLessThan(0.62) }
  })
  it('is made of no more faces than it needs', () => whole(s, 45_000))
})
