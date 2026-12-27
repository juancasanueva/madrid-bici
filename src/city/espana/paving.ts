/** The floor of the Plaza de España: pale slabs cut into triangles, laid in rows about one far point; bands of reddish cobbles and paler ones of small stones between them; a ring about it all, a hollow of pebbles, thin dark lines from one round stone to the next. */
import { abs, atan, float, floor, fract, fwidth, length, max, min, mix, saturate, smoothstep, step, vec2, type Node } from '../../look/tsl'
import { ARCS, HOLLOW, KNOTS, LINES, RING, TRACK } from './places'

/** How deep a row of slabs is, and how long one side of its triangles. */
const ROW = 0.84, SIDE = 1.12

/** Metres off a line of several pieces, and metres along the nearest piece. */
function off(p: Node, line: readonly (readonly [number, number])[]): Node {
  let best: Node = null, run = 0
  for (let i = 1; i < line.length; i++) {
    const [x0, z0] = line[i - 1], [x1, z1] = line[i], long = Math.hypot(x1 - x0, z1 - z0), d = p.sub(vec2(x0, z0)), way = vec2((x1 - x0) / long, (z1 - z0) / long)
    const t = d.dot(way), here = vec2(length(d.sub(way.mul(t.clamp(0, long)))), t.add(run))
    best = best ? mix(best, here, step(here.x, best.x)) : here
    run += long
  }
  return best
}
/** The path for bicycles: how far from its middle, how far along it. */
export const path = (ground: Node) => off(ground, TRACK)

/** All the shader of the ground has to know of a place on these slabs. `dice` gives a number for a cell. */
export function laid(ground: Node, dice: (cell: Node) => Node) {
  const blur = max(fwidth(ground.x), fwidth(ground.y)).mul(0.6).add(0.004).toVar(), near = smoothstep(0.09, 0.02, blur).toVar()
  const below = (v: Node, edge: Node | number) => smoothstep(float(edge).add(blur), float(edge).sub(blur), v)
  /** Lines thinner than a pixel fade instead of flickering. */
  const line = (v: Node, half: number) => below(abs(v), half).mul(min(float(half * 2.4).div(blur.add(half)), 1))
  const c = ground.sub(vec2(ARCS.x, ARCS.z)), far = length(c).toVar(), way = atan(c.x, c.y.negate()).toVar(), about = length(ground.sub(vec2(RING.x, RING.z))).toVar(), inside = step(about, RING.r + 2.6).toVar()

  // In the circle the rows lie about the far point, outside they run aslant.
  const turn = 0.62, askew = vec2(ground.x.mul(Math.cos(turn)).add(ground.y.mul(Math.sin(turn))), ground.y.mul(Math.cos(turn)).sub(ground.x.mul(Math.sin(turn))))
  const lay = mix(askew, vec2(way.mul(126), far), inside).toVar(), row = floor(lay.y.div(ROW)).toVar(), v = fract(lay.y.div(ROW)).toVar(), u = lay.x.div(SIDE).add(row.mul(0.37)).toVar()
  const left = u.sub(v.mul(0.5)).toVar(), right = u.add(v.mul(0.5)).toVar(), pair = floor(left).toVar()
  /** Not every slab is cut across: some stay whole, outside most of them. */
  const cut = step(dice(vec2(pair, row).add(3.1)), mix(0.3, 0.72, inside)).toVar(), half = floor(right).sub(pair).mul(cut)
  const cell = vec2(pair.mul(2).add(half), row).toVar(), edge = (t: Node) => min(fract(t), float(1).sub(fract(t))).mul(SIDE * 0.9)
  const gap = min(min(v, float(1).sub(v)).mul(ROW), min(edge(left), mix(float(1), edge(right), cut))).toVar()
  const joint = float(1).sub(smoothstep(float(0.004).sub(blur.mul(0.5)), float(0.009).add(blur.mul(1.2)), gap)).mul(min(float(0.018).div(blur.add(0.012)).mul(1.5), 1)).toVar()

  // Bands across the circle, and those round it.
  const at = fract(far.sub(ARCS.first).div(ARCS.next).add(0.5)).sub(0.5).mul(ARCS.next).toVar(), within = below(about, RING.r)
  const solid = below(abs(at), 0.55).mul(within), pale = below(abs(at.sub(ARCS.pale)), 0.45).mul(within)
  const rim = line(about.sub(RING.r + 0.13), 0.17), round = below(abs(about.sub(RING.r + 0.82)), 0.54), last = below(abs(about.sub(RING.last)), 0.36)
  const e = ground.sub(vec2(HOLLOW.x, HOLLOW.z)).div(vec2(HOLLOW.long, HOLLOW.wide)).toVar(), oval = length(e).toVar(), ring = float(1).sub(oval).mul(11.4).toVar(), hollow = below(oval, 1).mul(within).toVar()
  const cobbles = saturate(max(solid, round)).mul(float(1).sub(hollow)).toVar(), lattice = saturate(max(pale, last)).mul(float(1).sub(hollow)).toVar()
  /** Small stones cut like the slabs, a hand long. */
  const q = lay.div(0.19).toVar(), three = min(min(abs(fract(q.y).sub(0.5)), abs(fract(q.x.sub(q.y.mul(0.5))).sub(0.5))), abs(fract(q.x.add(q.y.mul(0.5))).sub(0.5)))
  const mesh = mix(float(0.42), smoothstep(0.4, 0.3, float(0.5).sub(three)).oneMinus(), near).mul(lattice)

  // Bronze set into the paler bands every thirteen metres: a ring and a triangle in it.
  const beat = lay.x.div(13).add(floor(far.sub(ARCS.first).div(ARCS.next).add(0.8)).mul(0.41)), m = vec2(fract(beat).sub(0.5).mul(13), at.sub(ARCS.pale)).toVar(), reach = length(m)
  const tri = max(abs(m.x).mul(0.866).add(m.y.mul(0.5)), m.y.negate())
  const medal = max(line(reach.sub(0.29), 0.035), line(tri.sub(0.1), 0.05).mul(step(reach, 0.28))).mul(pale).mul(float(1).sub(hollow))

  // Lines and round stones.
  const thread = LINES.map((l) => off(ground, l).x).reduce((a, b) => min(a, b)), knot = KNOTS.map(([x, z]) => length(ground.sub(vec2(x, z)))).reduce((a, b) => min(a, b))
  const dark = saturate(max(max(line(thread, 0.13).mul(step(RING.r + 0.6, about)), rim), below(knot, 0.55))).mul(float(1).sub(hollow)).toVar()

  // The hollow: rows of pebbles about its floor, thin brown edges, one row of white studs, a floor of polished ones with pale discs.
  const turn_ = atan(e.y, e.x).mul(9), bed = step(oval, 0.64), brown = max(max(line(ring, 0.12), line(ring.sub(1.5), 0.05)), max(line(ring.sub(3.1), 0.07), line(ring.sub(4.2), 0.08))).mul(hollow)
  const stud = [2.55, 2.85, 3.5].map((k) => length(vec2(fract(turn_.div(0.24)).sub(0.5).mul(0.24), ring.sub(k)))).reduce((a, b) => min(a, b)), studs = mix(float(0.12).mul(below(abs(ring.sub(3)), 0.6)), below(stud, 0.05), near).mul(hollow)
  const disc = [[-824.5, -581.8], [-826, -580.9], [-824.8, -580.6], [-826.1, -579.9], [-827.1, -580.6]].map(([x, z]) => length(ground.sub(vec2(x, z)))).reduce((a, b) => min(a, b)), discs = below(disc, 0.62).mul(hollow)
  return { lay, cell, joint: joint.mul(float(1).sub(max(max(cobbles, lattice), max(dark, hollow)))), cobbles, lattice, mesh, medal, dark, hollow, floor: bed.mul(hollow), brown, studs, discs }
}
