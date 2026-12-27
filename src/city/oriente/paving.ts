/** The floor of the Plaza de Oriente: pale slabs, along the garden on the side of the opera in rings about the monument; dotted lines of white stones, dark bands, fields of warm stone before the palace, a star before its gate, pebbles in zigzag round the basins. */
import { abs, atan, float, fract, fwidth, length, max, min, mix, sin, smoothstep, step, vec2, type Node } from '../../look/tsl'
import { FORE, GRATES, ORIGIN, OVAL, ROUND, WAY } from './places'

/** Where the rings begin to count as the lay of the stones. */
const EAST = 20
/** Metres along the ring that stands for all: slabs in the rings are as wide there as before the palace. */
const RING = 72

/** All the shader of the ground has to know of a place on these slabs. */
export function laid(ground: Node) {
  const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), d = ground.sub(vec2(ORIGIN.x, ORIGIN.z)), p = vec2(d.x.mul(c).add(d.y.mul(s)), d.y.mul(c).sub(d.x.mul(s))).toVar()
  const u = p.x, w = p.y, far = length(p).toVar(), way = atan(w, max(u, 0.01)).toVar(), wide = abs(w).toVar(), east = step(EAST, u)
  const blur = max(fwidth(ground.x), fwidth(ground.y)).mul(0.6).add(0.006).toVar()
  /** One where a distance is below another, and soft at the edge. */
  const below = (v: Node, edge: Node | number) => smoothstep(float(edge).add(blur), float(edge).sub(blur), v)
  const from = (v: Node, a: number, b: number) => below(abs(v.sub((a + b) / 2)), (b - a) / 2)
  /** White stones of a hand's length and more, one step after the other along a line; from afar they run together. */
  const dots = (off: Node, along: Node, size = 0.2, next = 0.82) => below(abs(off), size).mul(mix(below(abs(fract(along.div(next)).sub(0.5)).mul(next), size), (size * 2) / next, smoothstep(0.12, 0.4, blur)))
  const line = (off: Node, half = 0.09) => below(abs(off), half).mul(min(float(half * 2).div(blur.add(half)), 1))
  const { long } = ROUND, e = vec2(u.sub(ROUND.u).div(long), w.div(ROUND.wide)).toVar(), oval = length(e).toVar(), arch = oval.sub(1).mul(19.4), over = atan(e.y, max(e.x, 0.001)).mul(19.6), ahead = step(ROUND.u, u)

  const white = [
    dots(wide.sub(WAY), u).mul(max(from(u, -103.6, -65.5), from(u, -56, -16))),
    dots(arch, over).mul(ahead).mul(step(WAY, wide)), dots(u.sub(ROUND.u), w).mul(below(wide, ROUND.wide)),
    max(dots(min(abs(u.sub(FORE.u0)), abs(u.sub(FORE.u1))), w).mul(from(w, FORE.w0, FORE.w1)), dots(min(abs(w.sub(FORE.w0)), abs(w.sub(FORE.w1))), u).mul(from(u, FORE.u0, FORE.u1))),
    dots(wide.sub(12.35), u).mul(from(u, -103.6, -94)),
    dots(u.add(79), w, 0.3, 1.45).mul(from(wide, 40, 57)),
    dots(far.sub(74.5), way.mul(74.5), 0.36, 1.62).mul(east).mul(below(abs(way), 0.262)),
    dots(abs(abs(way).sub(0.308)).mul(far).sub(1.35), far).mul(east).mul(from(far, 60, 73)),
  ].reduce((a, b) => max(a, b))
  // Before the palace the bands run with the street, on the other side in rings and rays.
  const west = float(1).sub(east), street = west.mul(step(40, wide))
  const dark = [
    max(line(u.add(94.7)), line(u.add(65.4))).mul(west), line(wide.sub(40), 0.14).mul(from(u, -95, -65)),
    [-87.2, -83.2, -74.9, -71].map((k) => line(u.sub(k), 0.13)).reduce((a, b) => max(a, b)).mul(street), line(abs(wide.sub(63.5)).sub(6.5), 0.13).mul(street).mul(step(-95, u)),
    [62.4, 67, 80.6].map((k) => line(far.sub(k), 0.12)).reduce((a, b) => max(a, b)).mul(east),
    line(abs(fract(way.div(0.0698)).sub(0.5)).mul(0.0698).mul(far), 0.24).mul(from(far, 70.6, 80.6)).mul(east).mul(0.75), line(abs(fract(way.div(0.1396)).sub(0.5)).mul(0.1396).mul(far), 0.08).mul(from(far, 60, 70.6)).mul(east),
  ].reduce((a, b) => max(a, b))
  const field = [below(oval, 1).mul(ahead).mul(step(WAY, wide)), from(u, FORE.u1, -95).mul(from(wide, 12.5, 26)), from(u, -112, -96.4).mul(from(w, 25, 62)), from(u, -113.5, -104).mul(from(w, -39, -27))].reduce((a, b) => max(a, b)).mul(west)
  const star = p.sub(vec2(-99.4, -0.15)).toVar(), reach = length(star), fold = abs(fract(atan(star.y, star.x).div(Math.PI / 4)).sub(0.5)).oneMinus().sub(0.5).mul(Math.PI / 4), gate = below(max(abs(star.x), abs(star.y)), 3.9)
  const rays = below(sin(fold).mul(reach), max(float(0.42).sub(reach.mul(0.1)), 0)).mul(step(reach, 4.2)).mul(gate)
  // The pebbles: warm ones, and grey ones in zigzag lines, three rows about the basins.
  const about = length(vec2(u.div(OVAL.u), w.div(OVAL.w))).sub(1).mul(11), pebbles = step(about, 3.4).mul(step(abs(u), 30)).mul(step(4.7, max(abs(u), 0))), zig = abs(fract(atan(w, u).mul(11.5 / 1.3)).sub(0.5)).mul(1.1).add(about).div(0.62)
  const grey = pebbles.mul(below(abs(fract(zig).sub(0.5)).mul(0.62), 0.14)).mul(from(about, 0.5, 3))
  const grate = GRATES.map(([u0, w0, u1, w1]) => from(u, u0, u1).mul(from(w, w0, w1))).reduce((a, b) => max(a, b))
  /** The place as the stones lie: along the axes, or along the rings. */
  const lay = mix(p, vec2(way.mul(RING), far), east)
  return { p, lay, white, dark: max(dark, grey), warm: max(field, gate), pale: rays, pebbles, grate }
}
