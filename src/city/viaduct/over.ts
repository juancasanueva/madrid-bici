/** The bridge as the light knows it: what lies on it takes neither the lamps nor the leaves of the valley, and what lies beneath sees less of the sky. */
import { Fn, If, float, floor, max, min, select, smoothstep, sqrt, vec2, vec3, type Node } from '../../look/tsl'
import { BRIDGE, EDGE, ENDS, HALF, HIGH, LAMPS, OPEN, OUT, RAISED, ROAD, WALK } from './places'

const C = Math.cos(BRIDGE.turn), S = Math.sin(BRIDGE.turn)
/** The lowest of what lies all along under the street. */
const SOFFIT = HIGH - 1.7
const own = (xz: Node): Node => { const d = xz.sub(vec2(BRIDGE.x, BRIDGE.z)); return vec2(d.x.mul(C).add(d.y.mul(S)), d.y.mul(C).sub(d.x.mul(S))) }
/** True on the street that goes over the other one, and for all that stands on it. */
const over = (at: Node, [from, to]: readonly [number, number]): Node => { const p = own(at.xz); return at.y.greaterThan(HIGH - 0.4).and(p.y.abs().lessThan(OUT + 0.4)).and(p.x.greaterThan(from)).and(p.x.lessThan(to)) }
export const aloft = (at: Node): Node => over(at, OPEN)
/** The same with its solid ends, where the land on the map lies lower than the street, too. */
export const raised = (at: Node): Node => over(at, RAISED)
/** Metres into the carriageway and to the parapet, as the field tells them of all other streets. */
export const kerbs = (at: Node, field: Node): Node => { const side = own(at.xz).y.abs(); return select(aloft(at), vec2(float(ROAD).sub(side), max(float(EDGE.w - EDGE.half).sub(side), 0)), field) }
/** How much of the open sky the bridge leaves to a place below it, 1 anywhere else. */
export const beneath = (at: Node): Node => Fn(() => {
  const open = float(1).toVar(), p = own(at.xz).toVar()
  If(at.y.lessThan(SOFFIT).and(p.y.abs().lessThan(70)).and(p.x.abs().lessThan(130)), () => {
    const h = max(float(SOFFIT).sub(at.y), 0.4).toVar(), part = (from: Node): Node => from.div(sqrt(from.mul(from).add(h.mul(h))))
    const across = part(float(HALF).sub(p.y)).add(part(float(HALF).add(p.y))).mul(0.5), along = part(float(ENDS[1]).sub(p.x)).add(part(p.x.sub(ENDS[0]))).mul(0.5)
    open.subAssign(across.mul(along).max(0).mul(0.93))
  })
  return open
})()
/** 0 where the street above stands before the sun, 1 anywhere else. sun: the way to it. */
export const sunny = (at: Node, sun: Node): Node => Fn(() => {
  const lit = float(1).toVar()
  If(at.y.lessThan(SOFFIT), () => {
    const p = own(at.xz.add(sun.xz.mul(float(SOFFIT).sub(at.y).div(max(sun.y, 0.05))))).toVar(), soft = 0.4
    const over = smoothstep(HALF + soft, HALF - soft, p.y.abs()).mul(smoothstep(ENDS[0] - soft, ENDS[0] + soft, p.x)).mul(smoothstep(ENDS[1] + soft, ENDS[1] - soft, p.x))
    lit.subAssign(over)
  })
  return lit
})()
const TONE = [1, 0.74, 0.45], POWER = 0.62, REACH = 15
/** Light of the lamps on the bridge, of which there is a row on either side. */
export const shining = (at: Node, normal: Node): Node => {
  const p = own(at.xz).toVar(), n = vec3(normal.x.mul(C).add(normal.z.mul(S)), normal.y, normal.z.mul(C).sub(normal.x.mul(S))).toVar()
  const step_ = p.x.sub(LAMPS.from).div(LAMPS.apart).toVar(), first = floor(step_.add(0.5)).toVar(), rise = float(WALK + LAMPS.high).sub(at.y).toVar(), sum = float(0).toVar()
  for (const next of [0, 1]) for (const side of [-1, 1]) {
    const u = first.add(select(step_.greaterThan(first), next, -next)).mul(LAMPS.apart).add(LAMPS.from).sub(p.x), w = float(side * LAMPS.w).sub(p.y), d2 = u.mul(u).add(w.mul(w)).toVar(), far2 = max(d2.add(rise.mul(rise)), 0.8).toVar(), rim = max(float(1).sub(d2.div(REACH * REACH)), 0)
    // Above them there is less: they keep their light from going up.
    sum.addAssign(rim.mul(rim).mul(min(float(LAMPS.high * LAMPS.high).div(far2), 7)).mul(max(vec3(u, rise, w).dot(n).div(sqrt(far2)), 0).add(0.07)).mul(select(rise.greaterThan(-0.3), 1, 0.25)))
  }
  return vec3(...TONE).mul(sum.mul(POWER))
}
