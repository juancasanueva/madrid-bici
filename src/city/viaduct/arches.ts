/** The three arches of the bridge, four ribs side by side in each, the slim posts that stand on them, and what they carry: the beams and the slab under the street. */
import { small } from '../../core/small'
import type { Shape } from '../shape'
import { back, bend, COPING, DEEP, EDGED, FEET, GRANITE, on, PALE, SHADY, swept, wall, WORN } from './concrete'
import { ARCHES, EDGE, ENDS, HALF, HIGH, OPEN, RAIL, RIB, RIBS } from './places'

/** The lowest of the slab under the street, of the beams along it and of those across it. */
export const SLAB = HIGH - 1.3, BEAM = SLAB - 0.55, CROSS = SLAB - 0.62
const LINES = RIBS.flatMap((w) => [w, -w])
type Ground = (x: number, z: number) => number

/** One rib: a lower band with a groove along its underside, a wider one over it; granite blocks at its foot. */
function rib(s: Shape, which: number, w: number, deep: (u: number, w: number) => number) {
  const line = bend(which, small ? 24 : 40), low = 0.62, band = 0.52, groove = 0.26
  // What lies in the hill is not built.
  const open = line.filter((p, i) => [line[i - 1], p, line[i + 1]].some((q) => q && q.v + 1.4 > deep(q.u, w))), feet = (e: number) => open.filter((p) => p.v <= FEET + 0.01 && (p.u - ARCHES[which][0]) * e > 0), up = open.filter((p) => p.v >= FEET - 1.6)
  swept(s, up, w, (t) => { const h = t / 2, m = -h + t * band; return [[-low, -h], [-groove, -h], [-groove, -h + 0.2], [groove, -h + 0.2], [groove, -h], [low, -h], [low, m], [RIB, m], [RIB, h], [-RIB, h], [-RIB, m], [-low, m]] }, PALE)
  for (const e of [-1, 1]) {
    const foot = feet(e)
    if (foot.length < 2) continue
    swept(s, foot, w, (t) => { const h = t / 2 + 0.06, x = RIB + 0.05; return [[-x, -h], [x, -h], [x, h], [-x, h]] }, GRANITE)
    // A course of stone ends it.
    const p = foot[e < 0 ? foot.length - 1 : 0], q = { ...p, u: p.u + (e < 0 ? 1 : -1) * p.n[1] * 0.28, v: p.v + Math.abs(p.n[0]) * 0.28 }
    swept(s, e < 0 ? [p, q] : [q, p], w, (t) => { const h = t / 2 + 0.11, x = RIB + 0.1; return [[-x, -h], [x, -h], [x, h], [-x, h]] }, COPING)
    const lid = (at: typeof p, side: number) => { const h = at.thick / 2 + 0.11, x = RIB + 0.1, c = ([a, b]: readonly [number, number]) => [at.u + at.n[0] * b, at.v + at.n[1] * b, w + a] as const, ring = ([[-x, -h], [x, -h], [x, h], [-x, h]] as const).map(c); s.flat(side > 0 ? ring : ring.reverse(), COPING) }
    lid(q, e < 0 ? 1 : -1)
  }
}
/** What stands on the ribs at one place and holds up the street: a plate with a long slot through it on each; short ones are solid. */
function posts(s: Shape, which: number, u: number) {
  const foot = back(which, u) - 0.35, half = 0.22, high = BEAM - foot
  if (high < 0.5) return
  for (const w of LINES) {
    if (high < 2.6) { s.box(u - half, foot, w - RIB + 0.08, u + half, BEAM, w + RIB - 0.08, PALE, 'tb'); continue }
    const slot = 0.2, x = RIB - 0.08, a = foot + 1.15, b = BEAM - 0.75
    s.box(u - half, foot, w - x, u + half, BEAM, w - slot, PALE, 'tb').box(u - half, foot, w + slot, u + half, BEAM, w + x, PALE, 'tb')
    s.box(u - half, foot, w - slot, u + half, a, w + slot, PALE, 'b').box(u - half, b, w - slot, u + half, BEAM, w + slot, PALE, 't')
  }
}
export function arches(s: Shape, ground: Ground) {
  on(s, 0, 0)
  const deep = (u: number, w: number) => { on(s, 0, 0); const [x, , z] = s.place([u, 0, w]); return ground(x, z) }
  ARCHES.forEach(([middle, half], which) => {
    for (const w of LINES) rib(s, which, w, deep)
    for (let k = -3; k <= 3; k++) {
      const u = middle + (k * half) / 4, top = back(which, u)
      posts(s, which, u)
      // Ties from rib to rib, and the beam across under the slab.
      const tie = Math.min(top - 0.12, BEAM - 0.1)
      for (const [a, b] of [[-RIBS[1], -RIBS[0]], [-RIBS[0], RIBS[0]], [RIBS[0], RIBS[1]]]) { if (tie > deep(u, (a + b) / 2) - 0.5) s.box(u - 0.17, tie - 0.75, a + 0.6, u + 0.17, tie, b - 0.6, SHADY, 'fk'); s.box(u - 0.17, CROSS, a + RIB, u + 0.17, SLAB, b - RIB, SHADY, 'fkt') }
    }
  })
  // The slab, in lengths of one bay so that its light can change, and the beams along it over every rib.
  const [from, to] = OPEN, n = 26, long = (to - from) / n
  for (let i = 0; i < n; i++) { const a = from + i * long; for (const [w0, w1] of [[-9.5, -5.8], [-5.8, 0], [0, 5.8], [5.8, 9.5]]) s.flat([[a, SLAB, w0], [a + long, SLAB, w0], [a + long, SLAB, w1], [a, SLAB, w1]], SHADY) }
  for (const w of LINES) for (let i = 0; i < n; i++) s.box(from + i * long, BEAM, w - RIB + 0.1, from + (i + 1) * long, SLAB, w + RIB - 0.1, SHADY, 'lrt')
}

/** The solid ends of the bridge: walls down to the hill on both sides and before the arches, with flat pillars, stouter ones where they begin and end. */
export function ends(s: Shape) {
  const top = SLAB + 0.3, FOOT = -17
  for (const [from, to, stout] of [[-74, OPEN[0], [ENDS[0] + 0.4, OPEN[0] - 2.7]], [OPEN[1], RAIL[1] + EDGE.half, [OPEN[1], ENDS[1] - 4]]] as const) {
    for (const side of [-1, 1]) {
      const long = side > 0 ? wall(s, [from, HALF], [to, HALF]) : wall(s, [to, -HALF], [from, -HALF]), at = (u: number) => (side > 0 ? u - from : to - u)
      s.flat([[0, FOOT, 0], [long, FOOT, 0], [long, top, 0], [0, top, 0]], PALE)
      for (const u of stout) { const [a, b] = [at(u), at(u + 2.7)].sort((p, q) => p - q); s.box(a, FOOT, 0, b, top, 0.62, PALE, 'kbt').box(a + 0.95, -14, 0.62, b - 0.95, -5.4, 0.63, DEEP, 'kbt').box(a - 0.1, FOOT, 0, b + 0.1, -13.6, 0.72, GRANITE, 'kb') }
      const [a, b] = [stout[0] + 2.7, stout[1]]
      for (let i = 1; i < 3; i++) { const u = at(a + ((b - a) * i) / 3); s.box(u - 0.3, FOOT, 0, u + 0.3, top, 0.16, EDGED, 'kbt') }
    }
    // Towards the arch.
    const inner = from === -74 ? wall(s, [to, HALF], [to, -HALF]) : wall(s, [from, -HALF], [from, HALF])
    s.flat([[0, FOOT, 0], [inner, FOOT, 0], [inner, top, 0], [0, top, 0]], WORN)
    for (const w of LINES) s.box(HALF + w - RIB - 0.1, FOOT, 0, HALF + w + RIB + 0.1, top, 0.35, PALE, 'kbt')
  }
}
