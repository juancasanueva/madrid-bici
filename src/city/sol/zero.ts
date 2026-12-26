/** Kilometre zero: a slab in the pavement before the clock, from which the roads of Spain are measured, in a star of two kinds of granite. */
import { paint, type P3 } from '../shape'
import { letter } from '../strokes'
import type { Thing } from '../thing'
import { ZERO } from './places'

const PINK = paint([0.36, 0.265, 0.215], 'stone', { rough: 0.62 }), GREY = paint([0.15, 0.155, 0.16], 'stone', { rough: 0.6 }), RED = paint([0.17, 0.045, 0.035], 'stone', { rough: 0.35 }), SAND = paint([0.36, 0.32, 0.26], 'stone', { rough: 0.7 }), STEEL = paint([0.3, 0.31, 0.33], 'stone', { rough: 0.5 }), JOINT = paint([0.05, 0.048, 0.045], 'plain', { rough: 0.9 }), BRASS = paint([0.8, 0.6, 0.27], 'plain', { rough: 0.25, metal: 0.92 })
/** The country, roughly, a metre from west to east; up is north. */
const SPAIN: [number, number][] = [[-0.47, 0.33], [-0.36, 0.4], [-0.12, 0.37], [0.06, 0.36], [0.2, 0.28], [0.34, 0.24], [0.5, 0.22], [0.49, 0.13], [0.34, 0.03], [0.24, -0.1], [0.27, -0.2], [0.2, -0.32], [0.08, -0.38], [-0.1, -0.41], [-0.21, -0.49], [-0.29, -0.4], [-0.34, -0.36], [-0.3, -0.2], [-0.33, -0.06], [-0.26, 0.08], [-0.24, 0.17], [-0.43, 0.2]]

export const zero: Thing = {
  name: 'zero',
  holes: [],
  posts: [],
  room: [{ ...ZERO, r: 1.9 }],
  lamps: [],
  build(s, ground) {
    // u runs east, v north; each kind lies a hair over the one below.
    s.stand(0, 0, 0)
    const at = (u: number, v: number, up: number): P3 => { const x = ZERO.x + u, z = ZERO.z - v; return [x, ground(x, z) + up, z] }
    const ring = (r0: number, r1: number, up: number, what: ReturnType<typeof paint>, from = 0, to = 1, n = 64) => { for (let i = 0; i < n; i++) { const a = (from + ((to - from) * i) / n) * Math.PI * 2, b = (from + ((to - from) * (i + 1)) / n) * Math.PI * 2, p = (r: number, t: number) => at(Math.cos(t) * r, Math.sin(t) * r, up); s.flat(r0 > 0 ? [p(r0, a), p(r1, a), p(r1, b), p(r0, b)] : [p(0, 0), p(r1, a), p(r1, b)], what) } }
    const R = 0.92, RIM = 1.62
    // The star: points of pink between grey, sixteen in all.
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, b = ((i + 1) / 16) * Math.PI * 2, m = (a + b) / 2, p = (r: number, t: number) => at(Math.cos(t) * r, Math.sin(t) * r, 0.007)
      s.flat([p(R, a), p(RIM, m), p(R, b)], i % 2 ? PINK : GREY).flat([p(R, a), p(RIM, m - Math.PI / 16 - Math.PI / 16), p(RIM, m)], i % 2 ? GREY : PINK)
    }
    ring(0.72, R, 0.009, PINK); ring(0.5, 0.72, 0.009, GREY); ring(0.36, 0.5, 0.011, RED)
    for (const [r, n, r0] of [[R, 16, 0.72], [0.72, 10, 0.5]]) { ring(r - 0.004, r + 0.004, 0.012, JOINT); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), p = (q: number, o: number) => at(c * q - d * o, d * q + c * o, 0.012); s.flat([p(r0, -0.003), p(r, -0.003), p(r, 0.003), p(r0, 0.003)], JOINT) } }
    ring(0, 0.36, 0.011, STEEL, 0.5, 1); ring(0, 0.36, 0.011, SAND, 0, 0.5)
    // Cut in triangles from its middle, which sees every corner.
    SPAIN.forEach(([u, v], i) => { const [a, b] = SPAIN[(i + 1) % SPAIN.length], p = (x: number, y: number) => at(x * 0.3, 0.125 + y * 0.24, 0.013); s.flat([p(0, 0), p(a, b), p(u, v)], RED) })
    s.flat([at(-0.2, 0.124, 0.015), at(0.2, 0.124, 0.015), at(0.2, 0.13, 0.015), at(-0.2, 0.13, 0.015)], BRASS)
    ring(0.012, 0.02, 0.015, BRASS)
    letter(s, 'KM 0', 0.085, 0.012, BRASS, (u, v) => at(u, 0.24 + v, 0.016))
    letter(s, 'ORIGEN DE LAS CARRETERAS RADIALES', 0.075, 0.012, BRASS, (u, v) => { const a = Math.PI / 2 - u / 0.43; return at(Math.cos(a) * (0.392 + v), Math.sin(a) * (0.392 + v), 0.014) })
  },
}
