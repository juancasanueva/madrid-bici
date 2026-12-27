import { describe, expect, it } from 'vitest'
import { Crowd, type Ground } from '../src/city/crowd'
import { oriente } from '../src/city/oriente'
import { at } from '../src/city/oriente/places'
import { shut } from '../src/city/shut'
import type { Spot } from '../src/city/thing'

describe('closed grounds', () => {
  it('are told from open ones, also where a corner points inwards', () => {
    const angle: Spot[] = [[0, 0], [20, 0], [20, 5], [5, 5], [5, 20], [0, 20]], closed = shut([angle, [[-30, -30], [-20, -30], [-20, -20], [-30, -20]]])
    for (const [x, z] of [[2, 2], [18, 3], [3, 18], [-25, -25]]) expect(closed(x, z), `${x} ${z}`).toBe(true)
    for (const [x, z] of [[10, 10], [21, 2], [-1, 5], [-19, -25], [400, 400]]) expect(closed(x, z), `${x} ${z}`).toBe(false)
  })
  it('in the Plaza de Oriente are the beds, the basins, the ramps and the lifts, not the ways between them', () => {
    const closed = shut(oriente.flatMap((t) => [...t.holes, ...(t.shut ?? [])]))
    for (const [u, w] of [[30, -24], [30, 24], [0, 25], [0, -25], [39, 0], [0, 7.5], [0, -7.5], [51.5, 36], [51.9, -36], [55.4, -40.6], [54.7, 39.7], [-58.3, 25], [-58.3, -38], [60.5, -25]]) expect(closed(...at(u, w)), `${u} ${w}`).toBe(true)
    for (const [u, w] of [[20, 0], [-20, 0], [-60, 0], [12, 25], [12, -25], [70, 0], [-80, 30], [-13, 24], [0, 42]]) expect(closed(...at(u, w)), `${u} ${w}`).toBe(false)
  })
  it('have nobody in them, however full the square around is', () => {
    const closed = shut([[[-15, -15], [15, -15], [15, 15], [-15, 15]]]), ground: Ground = { wall: () => 50, road: () => -50, firm: (x, z) => !closed(x, z) }
    const crowd = new Crowd({ walks: [], places: [], crossings: [], ground, poles: [] }, Array.from({ length: 400 }, () => 1.3))
    crowd.settle({ x: 0, z: 0 })
    const there = crowd.walkers.filter((w) => w.x < 9e4)
    expect(there.length).toBeGreaterThan(50); expect(there.filter((w) => closed(w.x, w.z) && !w.lead)).toEqual([])
  })
})
