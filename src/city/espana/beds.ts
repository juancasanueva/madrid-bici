/** Edges of pale granite about the beds of the Plaza de España, as high as a seat, and the benches of red wood that lie on three of them. */
import { small } from '../../core/small'
import type { Town } from '../data'
import type { Seat } from '../seats'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { RING } from './places'
import { within } from './planting'

type Bed = Town['beds'][number]
type Ground = (x: number, z: number) => number

const STONE = paint([0.53, 0.52, 0.485], 'stone', { rough: 0.72 }), JOINT = paint([0.2, 0.19, 0.17], 'plain', { rough: 0.95 }), WOOD = paint([0.2, 0.062, 0.034], 'plain', { rough: 0.6 }), STEEL = paint([0.1, 0.1, 0.098], 'plain', { rough: 0.45, metal: 0.6 })
/** The section of an edge: metres in from the outline, and up from the pavement. */
export const EDGE = { wide: 0.5, high: 0.43 }
/** It stands a little before the outline, or the earth behind it would show through. */
const FORM: Spot[] = [[-0.06, -0.2], [-0.085, 0.02], [-0.08, 0.37], [-0.055, 0.415], [-0.015, EDGE.high], [EDGE.wide - 0.07, EDGE.high], [EDGE.wide - 0.03, 0.41], [EDGE.wide, 0.36], [EDGE.wide, 0.12]]
/** So far their lawns and their soil lie above the pavement, see LIFT in tools/city/espana.py. */
const LIFT = 0.3
/** Banks of planted earth, rows of shrubs, beds of nothing but flowers and those about the Puerta de Alcalá have no such edge. */
export const edged = ([kind]: Bed) => kind === 'lawn' || kind === 'shrub' || kind === 'meadow'

/** Where an edge of stone lies on a bed: nothing may grow through it. */
export function hemmed(list: Bed[]) {
  const boxes = list.filter(edged).map(([, edge]) => ({ edge, x0: Math.min(...edge.map((p) => p[0])), x1: Math.max(...edge.map((p) => p[0])), z0: Math.min(...edge.map((p) => p[1])), z1: Math.max(...edge.map((p) => p[1])) }))
  // A tuft is so wide itself.
  return (x: number, z: number) => boxes.some((b) => { if (x < b.x0 - 0.3 || x > b.x1 + 0.3 || z < b.z0 - 0.3 || z > b.z1 + 0.3) return false; const d = within(b.edge, x, z); return d > -0.3 && d < EDGE.wide + 0.16 })
}

/** The way to the left of a closed line at each of its points, and how far it has to go for its corners to stay as wide. */
function across(line: Spot[]): Spot[] {
  const n = line.length
  return line.map((p, i) => {
    const a = line[(i + n - 1) % n], b = line[(i + 1) % n], u = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, v = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
    const d0: Spot = [(p[0] - a[0]) / u, (p[1] - a[1]) / u], d1: Spot = [(b[0] - p[0]) / v, (b[1] - p[1]) / v], more = 1 / Math.max(1 + d0[0] * d1[0] + d0[1] * d1[1], 0.6)
    // Seen from above with z to the south, the left of (dx, dz) is (dz, -dx).
    return [(d0[1] + d1[1]) * more, -(d0[0] + d1[0]) * more]
  })
}

/** How high the pavement lies along an outline: as it is outside, or as the bed would have it; without the steps of single triangles. */
export function foot(line: Spot[], ground: Ground): number[] {
  const out = across(line), n = line.length, raw = line.map(([x, z], i) => Math.min(ground(x - out[i][0] * 0.25, z - out[i][1] * 0.25), ground(x + out[i][0] * 0.9, z + out[i][1] * 0.9) - LIFT))
  return raw.map((v, i) => (raw[(i + n - 1) % n] + v * 2 + raw[(i + 1) % n]) / 4)
}

/** Draws a section round an outline that runs against the clock, its bends smooth and its corners sharp. */
export function round(s: Shape, edge: Spot[], ground: Ground, form: Spot[], what: Paint, step = 1.25) {
  const line = divided([...edge, edge[0]], step).slice(0, -1), low = foot(line, ground), side = across(line), n = line.length
  const at = (i: number, [d, y]: Spot): P3 => [line[i][0] + side[i][0] * d, low[i] + y, line[i][1] + side[i][1] * d]
  const way = (i: number): Spot => { const a = line[i], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, own = way(i), normal = (k: number, other: Spot): Spot => { const c = own[0] * other[0] + own[1] * other[1]; if (c < 0.86) return own; const l = Math.hypot(side[k][0], side[k][1]) || 1; return [side[k][0] / l, side[k][1] / l] }
    const na = normal(i, way((i + n - 1) % n)), nb = normal(j, way(j))
    for (let k = 0; k + 1 < form.length; k++) {
      const [d0, y0] = form[k], [d1, y1] = form[k + 1], l = Math.hypot(d1 - d0, y1 - y0), out = -(y1 - y0) / l, up = (d1 - d0) / l
      const [a, b, c, d] = [s.corner(at(i, form[k]), [na[0] * out, up, na[1] * out], what), s.corner(at(j, form[k]), [nb[0] * out, up, nb[1] * out], what), s.corner(at(j, form[k + 1]), [nb[0] * out, up, nb[1] * out], what), s.corner(at(i, form[k + 1]), [na[0] * out, up, na[1] * out], what)]
      s.idx.push(a, b, c, a, c, d)
    }
    // Between two blocks a dark joint, a finger's breadth.
    if (what !== STONE || small || l0(line[i], line[j]) < 0.6) continue
    const m = line[i], t: Spot = [(line[j][0] - m[0]) / l0(m, line[j]), (line[j][1] - m[1]) / l0(m, line[j])]
    for (let k = 1; k + 2 < form.length; k++) { const p = (f: Spot, d: number): P3 => { const q = at(i, f), lift = 0.0025; return [q[0] + t[0] * d + (k < 4 ? -own[0] * lift : 0), q[1] + (k > 2 ? lift : 0), q[2] + t[1] * d + (k < 4 ? -own[1] * lift : 0)] }; s.flat([p(form[k], -0.005), p(form[k], 0.005), p(form[k + 1], 0.005), p(form[k + 1], -0.005)], JOINT) }
  }
}
const l0 = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1

/** Benches of three planks on an edge, with a back: from here to there, the bed to the left. */
export const BENCHES: [Spot, Spot][] = [[[-845.35, -628.3], [-849.75, -622.75]], [[-797.4, -565.05], [-811.6, -560.95]], [[-850.2, -551.75], [-836.4, -556.15]]]
const PLANK = 0.13
function bench(s: Shape, [a, b]: [Spot, Spot], ground: Ground) {
  const l = l0(a, b), t: Spot = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: Spot = [t[1], -t[0]], at = (d: number, inn: number, y: number): P3 => [a[0] + t[0] * d + n[0] * inn, y, a[1] + t[1] * d + n[1] * inn]
  const y = (d: number) => ground(a[0] + t[0] * d - n[0] * 0.3, a[1] + t[1] * d - n[1] * 0.3)
  for (let d = 0; d < l - 0.5; d += 2) {
    const e = Math.min(d + 1.985, l)
    for (const k of [0, 1, 2]) s.bar(at(d, 0.07 + k * (PLANK + 0.02), y(d) + EDGE.high + 0.055), at(e, 0.07 + k * (PLANK + 0.02), y(e) + EDGE.high + 0.055), PLANK, 0.045, WOOD, [0, 1, 0], true)
    for (const k of [0, 1]) s.bar(at(d, 0.5 + k * 0.03, y(d) + EDGE.high + 0.25 + k * 0.16), at(e, 0.5 + k * 0.03, y(e) + EDGE.high + 0.25 + k * 0.16), 0.03, PLANK, WOOD, [0, 1, 0], true)
    for (const m of [d + 0.3, e - 0.3]) s.bar(at(m, 0, y(m) + EDGE.high + 0.02), at(m, 0.5, y(m) + EDGE.high + 0.02), 0.05, 0.03, STEEL).bar(at(m, 0.52, y(m) + EDGE.high), at(m, 0.57, y(m) + EDGE.high + 0.5), 0.05, 0.02, STEEL, n.length ? [n[0], 0, n[1]] : [0, 1, 0])
  }
}

/** People who sit on an edge between two places, their backs to the bed. */
function sitting(a: Spot, b: Spot, ground: Ground, high: number, inn: number): Seat[] {
  const l = l0(a, b), t: Spot = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: Spot = [t[1], -t[0]], many = Math.max(1, Math.floor(l / 0.72)), list: Seat[] = []
  for (let i = 0; i < many; i++) { const d = ((i + 0.5) * l) / many, x = a[0] + t[0] * d, z = a[1] + t[1] * d; list.push({ x: x + n[0] * inn, z: z + n[1] * inn, high: ground(x - n[0] * 0.3, z - n[1] * 0.3) + high, look: Math.atan2(-n[0], n[1]), of: 'ledge', with: list, taken: null }) }
  return list
}

/** Stretches of the edges about the circle where people sit down: three or four together, then a gap. */
export function resting(beds: Bed[]): [Spot, Spot][] {
  const out: [Spot, Spot][] = [], stone = beds.filter(edged)
  for (const [, edge] of stone) {
    const line = divided([...edge, edge[0]], 2.4)
    for (let i = 2; i + 1 < line.length; i += 6) {
      const [a, b] = [line[i], line[i + 1]], x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, l = l0(a, b), n: Spot = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], front: Spot = [x - n[0] * 0.9, z - n[1] * 0.9]
      if (l < 1.6 || Math.hypot(x - RING.x, z - RING.z) > 62 || beds.some(([, e]) => within(e, ...front) > -0.3) || BENCHES.some(([p, q]) => Math.hypot((p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - z) < l0(p, q) / 2 + 1.5)) continue
      out.push([a, b])
    }
  }
  return out
}

export const beds = (list: Bed[]): Thing => ({
  name: 'beds of the Plaza de España', holes: [], lamps: [],
  // Chairs, bins and stands of the city's lists keep out of them.
  room: list.flatMap(([, edge]) => { const out: { x: number; z: number; r: number }[] = [], xs = edge.map((p) => p[0]), zs = edge.map((p) => p[1]); for (let x = Math.min(...xs) + 1; x < Math.max(...xs); x += 3) for (let z = Math.min(...zs) + 1; z < Math.max(...zs); z += 3) if (within(edge, x, z) > -0.8) out.push({ x, z, r: 2.2 }); return out }),
  posts: list.flatMap(([, edge]) => fence(edge, 0.38, true)),
  shut: list.map(([, edge]) => edge),
  seats: (ground) => [...resting(list).flatMap(([a, b]) => sitting(a, b, ground, EDGE.high, 0.2)), ...BENCHES.flatMap(([a, b]) => sitting(a, b, ground, EDGE.high + 0.08, 0.24))],
  build(s, ground) {
    s.stand(0, 0, 0, 0)
    for (const bed of list) if (edged(bed)) round(s, bed[1], ground, FORM, STONE)
    for (const b of BENCHES) bench(s, b, ground)
  },
})
