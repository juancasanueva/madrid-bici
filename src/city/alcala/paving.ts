/** The floors of the Plaza de la Independencia: firm sand between the beds of the island, pale slabs about the gate, small pale setts where one steps onto the island; behind the railing of the Retiro slabs of granite that lie apart in a bed of pebbles, with white marks among them. */
import { abs, float, floor, fract, fwidth, length, max, min, mix, smoothstep, step, vec2, type Node } from '../../look/tsl'
import { APRON, GATE, GREY, PARK, SETTS } from './places'

const edges = (ground: Node) => {
  const blur = max(fwidth(ground.x), fwidth(ground.y)).mul(0.6).add(0.004).toVar()
  /** One where a distance is below another, and soft at the edge. */
  const below = (v: Node, edge: Node | number) => smoothstep(float(edge).add(blur), float(edge).sub(blur), v)
  const from = (v: Node, a: number, b: number) => below(abs(v.sub((a + b) / 2)), (b - a) / 2)
  return { blur, below, from }
}

/** On the island: the place as seen from the gate, how much of it is slabs and how much setts; the rest is sand. ragged: a number between nought and one that frays the edge of the sand. */
export function isle(ground: Node, ragged: Node) {
  const { below } = edges(ground), c = Math.cos(GATE.turn), s = Math.sin(GATE.turn), d = ground.sub(vec2(GATE.x, GATE.z)), p = vec2(d.x.mul(c).add(d.y.mul(s)), d.y.mul(c).sub(d.x.mul(s))).toVar()
  const off = max(abs(p.x).sub(APRON.side), max(p.y.sub(APRON.east), p.y.add(APRON.west).negate())), fray = ragged.sub(0.5).mul(0.12)
  return { p, slabs: below(off, fray), setts: max(step(SETTS.east, p.y), step(p.y, -SETTS.west)) }
}

/** The square of the Retiro: x to the right and y inwards from its gate; slab: one on a slab; cell: which one; white: the marks of white stone. */
export function court(ground: Node) {
  const { blur, below, from } = edges(ground), c = Math.cos(PARK.turn), s = Math.sin(PARK.turn), d = ground.sub(vec2(PARK.x, PARK.z)), p = vec2(d.x.mul(c).add(d.y.mul(s)).negate(), d.x.mul(s).sub(d.y.mul(c))).toVar(), v = p.x, a = p.y
  // Slabs in rows across the way, every second row moved by half; between them two hands of pebbles.
  const wide = 1.42, deep = 0.92, row = floor(a.div(deep)), x = v.div(wide).add(fract(row.mul(0.5))), cell = vec2(floor(x), row).toVar()
  const gap = min(min(fract(x), float(1).sub(fract(x))).mul(wide).sub(0.13), min(fract(a.div(deep)), float(1).sub(fract(a.div(deep)))).mul(deep).sub(0.1)), slab = mix(below(gap.negate(), 0), 0.68, smoothstep(0.1, 0.45, blur)).toVar()
  const dash = (along: Node, next: number, long: number) => below(abs(fract(along.div(next)).sub(0.5)).mul(next), long / 2), aside = abs(v).toVar()
  const line = (off: Node, half: number) => below(abs(off), half).mul(min(float(half * 2).div(blur.add(half)), 1))
  // Two triangles before the pool: an upright side, one along the way, and the slope between them.
  const e = a.sub(14.6), f = float(6.2).sub(aside), inside = step(-0.1, e).mul(step(-0.1, f)).mul(step(e.add(f.mul(1.24)), 3.1))
  const triangle = max(max(line(e, 0.11), line(f, 0.11)), line(e.add(f.mul(1.24)).sub(2.95).div(1.59), 0.11)).mul(inside)
  const white = max(triangle, max(
    max(line(aside.sub(6.35), 0.1).mul(from(a, 8, 28)).mul(dash(a.add(0.4), 4.6, 3.1)), line(a.sub(7.2), 0.11).mul(below(aside, 6.4)).mul(dash(v, 3.1, 1.5))),
    max(line(a.sub(10), 0.1), line(a.sub(12.6), 0.1)).mul(below(aside, 5.2)).mul(dash(v, 1.7, 0.72)),
  ))
  return { p, slab, cell, white }
}

/** Whether a bed lies on the island, and whether it is one of the grey ones next to the gate. */
export function planted(ground: Node) {
  const c = Math.cos(GATE.turn), s = Math.sin(GATE.turn), d = ground.sub(vec2(GATE.x, GATE.z)), u = d.x.mul(c).add(d.y.mul(s)), w = d.y.mul(c).sub(d.x.mul(s))
  return { here: step(length(d), 62), grey: step(length(vec2(u.div(GREY.u), w.div(GREY.w))), 1) }
}
