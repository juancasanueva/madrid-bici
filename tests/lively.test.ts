import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { by, walked } from '../src/city/alcala/places'
import type { Town } from '../src/city/data'
import { busyName, lively } from '../src/city/lively'
import { by as before } from '../src/city/prado/places'

const town: Town = JSON.parse(readFileSync('public/city/town.json', 'utf8'))
const much = lively(town)
/** How busy a street is on average along its middle. */
const along = (name: string) => {
  const n = town.names.indexOf(name), spots = town.streets.filter((s) => s.n === n).flatMap((s) => s.c)
  return spots.reduce((sum, [x, z]) => sum + much(x, z), 0) / spots.length
}

describe('how busy a street is', () => {
  it('knows every street it names, so that none is spelt wrong', () => {
    for (const name of ['Gran Vía', 'Plaza de la Puerta del Sol', 'Plaza de Callao', 'Calle Preciados', 'Calle del Carmen', 'Calle de la Montera', 'Calle del Arenal', 'Plaza Mayor', 'Calle Mayor', 'Calle de Fuencarral', 'Calle de Alcalá']) {
      expect(town.names, name).toContain(name)
      expect(busyName(name), name).toBeGreaterThan(0.4)
    }
  })
  it('is many times higher on the Gran Vía than in a back street without shops', () => {
    expect(along('Gran Vía')).toBeGreaterThan(0.9)
    expect(along('Calle del Marqués de Santa Ana')).toBeLessThan(along('Gran Vía') / 3)
    const quiet = town.streets.filter((s) => s.k === 'residential' && !busyName(town.names[s.n])).flatMap((s) => s.c).map(([x, z]) => much(x, z)).sort((a, b) => a - b)
    expect(quiet[Math.floor(quiet.length / 2)]).toBeLessThan(0.2)
  })
  it('reaches from house to house, over both pavements', () => {
    // The Gran Vía beside the Telefónica: middle and both sides.
    const s = town.streets.filter((o) => town.names[o.n] === 'Gran Vía' && o.w > 8)
    for (const { c, w } of s) for (let i = 0; i + 1 < c.length; i++) {
      const [a, b] = [c[i], c[i + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (long < 20) continue
      const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, nx = -(b[1] - a[1]) / long, nz = (b[0] - a[0]) / long
      for (const side of [-1, 1]) expect(much(x + nx * side * (w / 2 + 3), z + nz * side * (w / 2 + 3))).toBeGreaterThan(0.7)
    }
  })
  it('knows where people wait before the Prado Museum', () => {
    // Before the portico and before the northern stairs there are crowds; along the galleries and about Murillo it is calmer.
    for (const [x, z] of [before(0, 14), before(8, 6), before(-116, -14)]) expect(much(x, z)).toBeGreaterThan(0.7)
    for (const [x, z] of [before(-34, 5), before(34, 5), before(112, -12)]) { expect(much(x, z)).toBeGreaterThan(0.35); expect(much(x, z)).toBeLessThan(0.6) }
  })
  it('knows the squares that no street leads across', () => {
    for (const [x, z] of [[-414, 295], [-440, 310], [150, 382], walked(20, 8), walked(10, 0)]) expect(much(x, z)).toBeGreaterThan(0.6)
    // About the Puerta de Alcalá and up the avenue behind the gate of the Retiro it is calmer.
    for (const [x, z] of [by(0, 9), by(0, -9), walked(60, 9), walked(100, -8)]) { expect(much(x, z)).toBeGreaterThan(0.3); expect(much(x, z)).toBeLessThan(0.6) }
  })
  it('is never nothing, not even off the map', () => { expect(much(1e5, 0)).toBeGreaterThan(0) })
})
