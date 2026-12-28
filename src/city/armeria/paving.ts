/** The floor of the great court of the Royal Palace: panels of pale setts in frames of dark slabs, the same on all sides of its middle, a ring for each great lamp, and a pale way along the arcades. Before the cathedral: fine grey ground, parted by bands of granite. */
import { abs, float, fwidth, length, max, min, mix, smoothstep, step, vec2, type Node } from '../../look/tsl'
import { ORIGIN } from './places'

/** Half as wide as the middle row of panels lies from the middle of the court, and that middle. */
const MIDDLE = -74
/** The bands before the cathedral: from, to; those that run south, by their distance from the axis or on one side only, those along the railing, and short pieces: u from, to, w from, to. */
const SOUTH = [[2.4, 4.4], [35.2, 37], [41.2, 43]], ALONG = [[0.1, 1.7], [7.6, 9.2], [20.3, 21.9], [26.8, 28.3], [40.3, 41.7]]
const SHORT = [[-55.4, -53.8, 21.9, 26.8], [-23.8, -22.2, 21.9, 26.8], [-17.4, -15.8, 21.9, 26.8], [15.4, 17, 21.9, 26.8], [22.3, 23.9, 21.9, 26.8], [53.2, 54.8, 21.9, 26.8], [-57.1, -55.5, 1.7, 7.6], [-67.3, -65.8, 0, 60]]

/** All the shader of the ground has to know of a place there; each of these is one or nothing, and soft at its edge. */
export function flags(ground: Node) {
  const c = Math.cos(ORIGIN.turn), s = Math.sin(ORIGIN.turn), d = ground.sub(vec2(ORIGIN.x, ORIGIN.z)), p = vec2(d.x.mul(c).add(d.y.mul(s)), d.y.mul(c).sub(d.x.mul(s))).toVar()
  const blur = max(fwidth(ground.x), fwidth(ground.y)).mul(0.6).add(0.008).toVar()
  const below = (v: Node, edge: Node | number) => smoothstep(float(edge).add(blur), float(edge).sub(blur), v)
  const from = (v: Node, a: number, b: number) => below(abs(v.sub((a + b) / 2)), (b - a) / 2)
  const court = step(p.y, 0)
  // The court is folded over both its axes; then every panel over its own.
  const a = abs(p.x).toVar(), q = abs(p.y.sub(MIDDLE)).toVar(), outer = step(11, a), far = step(11, q), own = vec2(mix(a, abs(a.sub(26.65)), outer), mix(q, abs(q.sub(31.6)), far)).toVar()
  const half = vec2(mix(9.1, 13.55, outer), mix(8.9, 18.6, far)).toVar()
  const inside = (by: number) => below(max(own.x.sub(half.x), own.y.sub(half.y)), -by)
  const field = inside(0), inner = inside(1.8), cross = below(min(own.x, own.y), 0.9)
  const plate = (by: number) => below(max(own.x.sub(mix(4, 5.4, outer)), own.y.sub(mix(3.9, 6.95, far))), -by), ringed = outer.mul(far)
  const core = plate(1.9).mul(float(1).sub(ringed)), frame = mix(plate(0), below(length(own), 4.1), ringed)
  const panel = max(inner.mul(float(1).sub(max(cross, frame))), core)
  // The way along the arcades, bent inwards at both ends.
  const bent = (u0: number, u1: number, q0: number, q1: number, end: number) => below(max(a.sub(u1), q.sub(q1)), 0).mul(float(1).sub(below(max(a.sub(u0), q.sub(q0)), 0))).mul(float(1).sub(below(a, end)))
  const way = bent(46.1, 50.2, 56, 60.4, 15), edge = bent(44.4, 52.2, 54.3, 62.3, 13.2)
  const pale = max(panel, way).mul(court), dark = max(field, edge).mul(float(1).sub(max(panel, way))).mul(court)
  const bands = [...SOUTH.map(([u, v]) => from(a, u, v)), ...ALONG.map(([u, v]) => from(p.y, u, v)), ...SHORT.map(([u0, u1, w0, w1]) => from(p.x, u0, u1).mul(from(p.y, w0, w1)))].reduce((x, y) => max(x, y)).mul(float(1).sub(court))
  return { p, court, pale, dark, bands }
}
