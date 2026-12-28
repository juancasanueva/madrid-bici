/** The gardens below the palace for the tests: heights and kinds of their ground, and what is built there, in their own axes. */
import { Floor } from '../src/city/floor'
import { sabatini } from '../src/city/sabatini'
import { at, axes, LEVEL } from '../src/city/sabatini/places'
import { Shape } from '../src/city/shape'
import type { Thing } from '../src/city/thing'
import { expect } from 'vitest'
import { ground, land } from './town'

const floor = new Floor(ground(), land)
export const WATER = 6
export const tag = (u: number, w: number) => { floor.at(...at(u, w)); return floor.tag }
export const high = (u: number, w: number) => floor.at(...at(u, w)), pavement = (x: number, z: number) => floor.at(x, z)
export const by = (name: string) => sabatini.find((t) => t.name === name)!
export const built = (t: Thing) => { const s = new Shape(); t.build(s, pavement); return s }, green = (t: Thing) => { const s = new Shape(); t.leafy!(s, pavement); return s }
export type Corner = readonly [u: number, w: number, y: number]
/** Corners in the axes of the gardens, metres over them. */
export const corners = (s: Shape): Corner[] => Array.from({ length: s.corners }, (_, i) => [...axes(s.pos[i * 3], s.pos[i * 3 + 2]), s.pos[i * 3 + 1] - LEVEL] as const)
export const within = (list: Corner[], u0: number, u1: number, w0: number, w1: number) => list.filter(([u, w]) => u > u0 && u < u1 && w > w0 && w < w1)
export const span = (list: Corner[], k: number) => list.reduce(([a, b], p) => [Math.min(a, p[k]), Math.max(b, p[k])], [Infinity, -Infinity])
/** Made of numbers, and of no more faces than so many. */
export const whole = (s: Shape, most: number) => { expect(s.pos.every(Number.isFinite) && s.nor.every(Number.isFinite) && s.tone.every(Number.isFinite)).toBe(true); expect(s.idx.length / 3).toBeGreaterThan(20); expect(s.idx.length / 3).toBeLessThan(most) }
