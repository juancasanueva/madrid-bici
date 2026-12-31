/** What the bridge is made of, and how things are put on it: u runs south along it, w to the west, heights count from the sea of the map. */
import { lit } from '../mayor/arcades'
import { paint, unit, type P3, type Paint, type Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { ARCHES, BRIDGE, THICK } from './places'

export const { on, wall } = inside(BRIDGE, 0)
/** Painted concrete, the same in the shade and where rain runs down; the granite of the feet; dark iron and bright steel. */
export const PALE = lit(paint([0.6, 0.575, 0.51], 'stone', { rough: 0.86 })), EDGED = lit(paint([0.64, 0.615, 0.55], 'stone', { rough: 0.86 })), WORN = lit(paint([0.47, 0.45, 0.395], 'stone', { rough: 0.9 })), SHADY = lit(paint([0.42, 0.4, 0.355], 'plain', { rough: 0.92, shade: 0.35 })), DEEP = lit(paint([0.07, 0.068, 0.062], 'plain', { rough: 0.95, shade: 0.7 }))
export const GRANITE = lit(paint([0.4, 0.385, 0.35], 'blocks', { rough: 0.86 })), COPING = lit(paint([0.46, 0.445, 0.405], 'stone', { rough: 0.85 }))
export const IRON = paint([0.02, 0.022, 0.021], 'plain', { rough: 0.45, metal: 0.4 }), STEEL = paint([0.5, 0.51, 0.5], 'plain', { rough: 0.3, metal: 0.8 })

/** The bend of an arch, a superellipse steeper at its feet: how high its middle line is at the top, and where it begins. */
export const CROWN = -4.55, SPRING = -24
const FLAT = 2.15, STEEP = 1.15
/** Granite up to here, concrete above. */
export const FEET = -19.2

export interface Step { u: number; v: number; /** Out of the bend. */ n: readonly [number, number]; thick: number }
/** An arch from its left foot to its right one: the places of its middle line, which way it bends, how thick it is. */
export function bend(which: number, steps = 40): Step[] {
  const [middle, half] = ARCHES[which], a = half - THICK[1] / 2, line = Array.from({ length: steps + 1 }, (_, i): [number, number, number] => {
    const t = Math.PI * (1 - i / steps), c = Math.cos(t), s = Math.max(Math.sin(t), 0)
    return [middle + a * Math.sign(c) * Math.abs(c) ** (2 / FLAT), SPRING + (CROWN - SPRING) * s ** (2 / STEEP), THICK[0] + (THICK[1] - THICK[0]) * (1 - s ** 1.4)]
  })
  // Straight down into the ground.
  line.unshift([middle - a, SPRING - 3.5, THICK[1]]); line.push([middle + a, SPRING - 3.5, THICK[1]])
  return line.map(([u, v, thick], i) => { const p = line[Math.max(i - 1, 0)], q = line[Math.min(i + 1, line.length - 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return { u, v, thick, n: [-(q[1] - p[1]) / l, (q[0] - p[0]) / l] } })
}
/** How high the back of an arch lies at a place along the bridge. */
export function back(which: number, u: number): number {
  const line = bend(which).map(({ u: x, v, n, thick }): Spot => [x + (n[0] * thick) / 2, v + (n[1] * thick) / 2])
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (u >= a[0] && u <= b[0] && b[0] > a[0]) return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]) }
  return SPRING
}
/** Drawn along a bend: the section goes round against the clock as one looks along it, metres beside its middle and out of the bend; smooth along the bend, sharp across it. */
export function swept(s: Shape, line: Step[], w: number, section: (thick: number) => (readonly [number, number])[], what: Paint) {
  const rings = line.map(({ thick }) => section(thick)), many = rings[0].length
  for (let e = 0; e < many; e++) {
    const k = line.map((p, i) => {
      const a = rings[i][e], b = rings[i][(e + 1) % many], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, side = (b[1] - a[1]) / l, out = -(b[0] - a[0]) / l, n: P3 = unit([p.n[0] * out, p.n[1] * out, side])
      return [a, b].map(([x, y]) => s.corner([p.u + p.n[0] * y, p.v + p.n[1] * y, w + x], n, what))
    })
    for (let i = 0; i + 1 < k.length; i++) s.idx.push(k[i][0], k[i + 1][0], k[i + 1][1], k[i][0], k[i + 1][1], k[i][1])
  }
}
/** A wall that long with slots in it: what is before one is the frame of `wall`. slots: from and to; low, top: where they begin and end; deep: metres into the wall. */
export function slotted(s: Shape, long: number, v0: number, v1: number, slots: Spot[], low: number, top: number, deep: number, what: Paint) {
  let from = 0
  const face = (a: number, b: number, c: number, d: number, w = 0, of = what) => s.flat([[a, c, w], [b, c, w], [b, d, w], [a, d, w]], of)
  for (const [a, b] of slots) {
    if (a > from) face(from, a, v0, v1)
    face(a, b, v0, low); face(a, b, top, v1); face(a, b, low, top, -deep, DEEP)
    s.flat([[a, low, 0], [a, low, -deep], [a, top, -deep], [a, top, 0]], SHADY).flat([[b, low, -deep], [b, low, 0], [b, top, 0], [b, top, -deep]], SHADY).flat([[a, low, 0], [b, low, 0], [b, low, -deep], [a, low, -deep]], WORN).flat([[a, top, -deep], [b, top, -deep], [b, top, 0], [a, top, 0]], SHADY)
    from = b
  }
  if (from < long) face(from, long, v0, v1)
}
/** All four sides of what stands on so much ground, from u0, w0 to u1, w1, seen from outside: f gets how long a side is and which one it is, first the one to the west. */
export function round(s: Shape, u0: number, w0: number, u1: number, w1: number, f: (long: number, side: number) => void) {
  const ring: Spot[] = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]]
  ring.forEach((a, i) => f(wall(s, a, ring[(i + 1) % 4]), i))
}
