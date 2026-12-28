import { describe, expect, it } from 'vitest'
import { KINGS } from '../src/city/oriente/kings'
import { sabatini } from '../src/city/sabatini'
import { BENDS, deep, MEMORIAL, RUN, SIDES, TREAD } from '../src/city/sabatini/bailen'
import { BLOCK, PLINTHS } from '../src/city/sabatini/north'
import { at, axes, FLIGHTS, GATE, LEVEL, PARTERRES, RAMP, SQUARE, STAIRS, STEPS } from '../src/city/sabatini/places'
import { GREAT, LANTERNS } from '../src/city/sabatini/visitors'
import { LEDGES, STREET } from '../src/city/sabatini/walls'
import type { Spot } from '../src/city/thing'
import { built, by, corners, high, pavement, span, tag, WATER, whole, within } from './sabatini'
import { field, town } from './town'

const posts = [...sabatini.flatMap((t) => t.posts), ...town.trees.map(([x, z]) => ({ x, z, r: 0.3 })), ...KINGS.map(({ x, z }) => ({ x, z, r: 0.7 }))].map((p) => ({ at: axes(p.x, p.z), r: p.r })).filter(({ at: [u, w] }) => Math.abs(u) < 110 && Math.abs(w) < 125)
/** Everything within two metres of a place, found quickly. */
const cells = new Map<string, typeof posts>(); for (const p of posts) { const k = `${Math.floor(p.at[0] / 2)},${Math.floor(p.at[1] / 2)}`; cells.set(k, [...(cells.get(k) ?? []), p]) }
const free = (u: number, w: number) => { let d = 2; const a = Math.floor(u / 2), b = Math.floor(w / 2); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of cells.get(`${a + i},${b + j}`) ?? []) d = Math.min(d, Math.hypot(p.at[0] - u, p.at[1] - w) - p.r); return d }

describe('the walls about the gardens', () => {
  const s = built(by('walls of the gardens')), all = corners(s)
  it('hold the street, and stand over it with a railing to lean on', () => {
    for (let i = 0; i + 1 < STREET.length; i++) {
      const [[u0, w0], [u1, w1]] = [STREET[i], STREET[i + 1]], w = w0 + (w1 - w0) * (w0 < GATE.from && w1 > GATE.to ? 0.1 : 0.5), u = u0 + ((u1 - u0) * (w - w0)) / (w1 - w0), street = high(u + 1.5, w) - LEVEL
      const near = within(all, u - 0.3, u + 1, w - 3.2, w + 3.2), top = span(near, 2)[1]; expect(top - street, `${w}`).toBeGreaterThan(1.1); expect(top - street, `${w}`).toBeLessThan(2.4); expect(span(near, 2)[0]).toBeLessThan(0.01)
    }
  })
  it('stand higher than the ground on both their sides, wherever it falls', () => {
    for (const [a, b] of LEDGES) { const [u, w] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; expect(span(within(all, u - 3, u + 3, w - 0.8, w + 0.4), 2)[1] + LEVEL, `${u}`).toBeGreaterThan(high(u, w - 1) + 0.3) }
    for (const w of [-30, -10, 10, 30]) expect(span(within(all, -73, -69, w - 3, w + 3), 2)[1], `${w}`).toBeGreaterThan(0.85)
    for (const w of [-55, -48]) for (const u of [RAMP.west, RAMP.east]) expect(span(within(all, u - 0.8, u + 0.8, w - 3, w + 3), 2)[1] + LEVEL).toBeGreaterThan(SQUARE + 0.8)
  })
  it('are made of no more faces than they need', () => whole(s, 60_000))
})

describe('the stairs from the Calle de Bailén', () => {
  const s = built(by('stairs from the Calle de Bailén')), all = corners(s), street = high(STAIRS.outer + 1.5, (GATE.from + GATE.to) / 2) - LEVEL
  it('go down in steps of one height, from the street to the gardens', () => {
    expect(BENDS.at(-1)![0]).toBeCloseTo(RUN, 6); expect(BENDS.at(-1)![1]).toBe(28); expect(deep(0)).toBe(0); expect(deep(RUN)).toBe(28); expect(street / 56).toBeGreaterThan(0.14); expect(street / 56).toBeLessThan(0.17)
    for (const { e, from, end } of SIDES) {
      expect(Math.abs(end - from) - RUN).toBeGreaterThan(3)
      for (let k = 0; k < 10; k++) for (const [u0, u1, head, way, top] of [[STAIRS.middle, STAIRS.outer, from, e, street], [STAIRS.inner, STAIRS.middle, from + e * RUN, -e, street / 2]] as const) {
        const w = head + way * (k + 0.5) * TREAD, y = top - ((k + 1) * street) / 56; expect(within(all, u0 - 0.01, u1 + 0.01, w - TREAD, w + TREAD).some((p) => Math.abs(p[2] - y) < 0.05), `${e}, ${k}, ${u0}`).toBe(true)
      }
    }
  })
  it('have a parapet over every step, on the side where one could fall', () => {
    for (const { e, from } of SIDES) for (let d = 1; d < RUN; d += 1) {
      const w = from + e * d, up = street - (deep(d) * street) / 56, low = street / 2 - (deep(RUN - d) * street) / 56
      // Between two bends the coping runs straight, as the stairs do.
      expect(span(within(all, STAIRS.middle - 0.3, STAIRS.middle + 0.6, w - 4.1, w + 4.1), 2)[1], `${w}`).toBeGreaterThan(up + 0.9); expect(span(within(all, STAIRS.inner - 0.3, STAIRS.inner + 0.6, w - 4.1, w + 4.1), 2)[1], `${w}`).toBeGreaterThan(low + 0.9)
    }
  })
  it('begin at a gate between two pillars with lanterns, and end behind a king on his block', () => {
    const t = by('stairs from the Calle de Bailén'); expect(t.halos).toHaveLength(2); for (const h of t.halos!) { expect(h.y - high(80, -0.4)).toBeGreaterThan(2.4); expect(h.y - high(80, -0.4)).toBeLessThan(3.4) }
    expect(within(all, STAIRS.outer - 2, STAIRS.outer + 1.5, GATE.from + 0.3, GATE.to - 0.3).filter(([, , y]) => y > street + 0.05)).toHaveLength(0)
    const [king] = t.figures!(pavement); expect(axes(king.x, king.z)[0]).toBeCloseTo(MEMORIAL.u, 3); expect(king.y - LEVEL).toBeCloseTo(MEMORIAL.high, 1)
  })
  it('are made of no more faces than they need', () => whole(s, 30_000))
})

describe('the northern steps', () => {
  const t = by('northern steps'), s = built(t), all = corners(s)
  it('climb ten times to the square, the ground just under them', () => {
    for (const [a, b] of FLIGHTS) for (let k = 0; k < 10; k++) {
      const w = STEPS.foot - ((k + 0.5) * (STEPS.foot - STEPS.head)) / 10, y = ((k + 1) * (SQUARE - LEVEL)) / 10; expect(within(all, a - 0.01, b + 0.01, w - 0.2, w + 0.2).some((p) => Math.abs(p[2] - y) < 0.02), `${a}, ${k}`).toBe(true)
      expect(high((a + b) / 2, w) - LEVEL).toBeLessThan(y + 0.05); expect(high((a + b) / 2, w) - LEVEL).toBeGreaterThan(y - 0.24)
    }
  })
  it('lie between two youths with their horses, which walk towards each other', () => {
    const own = t.figures!(pavement); expect(own.map((f) => f.name).sort()).toEqual(['groom_a', 'groom_b'])
    for (const f of own) {
      const [u, w] = axes(f.x, f.z), [a, b] = PLINTHS.find(([p, q]) => u > p && u < q)!; expect(u).toBeCloseTo((a + b) / 2, 3); expect(w).toBeGreaterThan(BLOCK.north); expect(w).toBeLessThan(BLOCK.south); expect(f.y - LEVEL).toBeCloseTo(BLOCK.top, 3)
      const ahead = axes(f.x - Math.sin(f.turn), f.z + Math.cos(f.turn)); expect(Math.sign(ahead[0] - u)).toBe(-Math.sign(u)); expect(ahead[1]).toBeCloseTo(w, 3)
    }
  })
  it('are made of few faces', () => whole(s, 4_000))
})

describe('the lamps and the guided groups', () => {
  it('stand on open ground', () => {
    for (const [u, w] of [...LANTERNS, ...GREAT]) { expect(tag(u, w), `${u}, ${w}`).not.toBe(WATER); expect(field.wall(...at(u, w))).toBeGreaterThan(1); for (const t of sabatini) if (!/^(lanterns|candelabra)/.test(t.name)) for (const p of t.posts) { const [a, b] = axes(p.x, p.z); expect(Math.hypot(a - u, b - w) - p.r, `${t.name}: ${u}, ${w}`).toBeGreaterThan(0.2) } }
    for (const t of sabatini) for (const { x, z } of t.tours ?? []) expect(free(...axes(x, z)), `${axes(x, z)}`).toBeGreaterThan(0.8)
  })
})

describe('a ride through the gardens', () => {
  // Everywhere a wheel comes from the walk along the basin, a quarter of a metre at a time.
  const step = 0.25, seen = new Set<string>(), jumps: string[] = [], key = (i: number, j: number) => `${i},${j}`
  const open = (i: number, j: number) => free(i * step, j * step) > 0.32 && field.wall(...at(i * step, j * step)) > 0.32
  const start: Spot = [19.5, 0], stack: [number, number][] = [[Math.round(start[0] / step), Math.round(start[1] / step)]]; seen.add(key(...stack[0]))
  while (stack.length) {
    const [i, j] = stack.pop()!, y = high(i * step, j * step)
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const p = i + a, q = j + b, k = key(p, q); if (seen.has(k) || !open(p, q)) continue
      const u = p * step, w = q * step
      // From the square one gets everywhere in the city: far enough.
      if (w < -62 || w > 120 || Math.abs(u) > 100) continue
      if (Math.abs(high(u, w) - y) > 0.3) { jumps.push(`${u}, ${w}`); continue }
      seen.add(k); stack.push([p, q])
    }
  }
  const reached = (u: number, w: number) => seen.has(key(Math.round(u / step), Math.round(w / step)))
  it('goes by the walks, into the mazes, about the basin and into the court', () => { for (const [u, w] of [[19.5, 20], [-19.5, 0], [0, -34], [0, 34.8], [64, 0], [-66, 10], [-66, 60], [0, 60], [60, 70], ...PARTERRES.map(([a, b]): Spot => [a + 3.75, b]), [68, -30]] as Spot[]) expect(reached(u, w), `${u}, ${w}`).toBe(true) })
  it('comes from the square in the north by the way down', () => { expect(reached((RAMP.west + RAMP.east) / 2, -48)).toBe(true); expect(reached(0, -50)).toBe(true) })
  it('never drops over a wall or a step, and never gets wet', () => {
    expect(jumps).toEqual([])
    for (const k of seen) { const [i, j] = k.split(',').map(Number), u = i * step, w = j * step; if (Math.abs(u) < 11 && Math.abs(w) < 27) expect(tag(u, w), `${u}, ${w}`).not.toBe(WATER) }
  })
  it('stays off the stairs of stone, which are for feet', () => { for (const [u, w] of [[72.5, -8], [76, 8], [72, -0.4], [0, 93]] as const) expect(reached(u, w), `${u}, ${w}`).toBe(false) })
})
