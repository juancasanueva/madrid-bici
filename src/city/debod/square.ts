/** Granite about the temple: the rims of its two pools, the edge of the causeway, the wall of the terrace, and the steps between them. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { fall, type Fountain, type Jet } from '../jets'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { row } from '../oriente/seating'
import { fence, type Spot, type Thing } from '../thing'
import { at, BASIN, CAUSEWAY, HIGH, LEVEL, ORIGIN, POOL, RISE, SIDE, SIDES, TERRACE } from './places'

type Dice = ReturnType<typeof dice>
/** Grey granite, hewn and left rough, and the wet stone below the water line. */
export const GRANITE = paint([0.37, 0.36, 0.335], 'stone', { rough: 0.82 }), ROUGH = paint([0.3, 0.29, 0.265], 'stone', { rough: 0.95 }), WET = paint([0.13, 0.13, 0.1], 'stone', { rough: 0.4, shade: 0.2 })
export const grey = (r: Dice, base: Paint = GRANITE): Paint => { const k = r.range(0.84, 1.1); return { ...base, tone: base.tone.map((t, i) => t * k * (1 + (i - 1) * r.range(-0.02, 0.02))) } }
/** From here on is built in the axes of the temple, u to the north, w to the gates, heights over the square. */
export const whole = (s: Shape) => s.stand(ORIGIN.x, LEVEL, ORIGIN.z, ORIGIN.turn)

const mix = (a: Spot, b: Spot, t: number): Spot => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], length = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Long stones side by side between two lines, the outer one with the outside to its right: a flat top, both faces down to `out` and `inn`, joints open by a finger. */
export function rim(s: Shape, outer: Spot[], inner: Spot[], top: number, out: number, inn: number, r: Dice, { long = 1.7, closed = false, bevel = 0.02, of = GRANITE } = {}) {
  const n = closed ? outer.length : outer.length - 1
  for (let i = 0; i < n; i++) {
    const m = mix(outer[i], inner[i], 0.5), q = mix(outer[(i + 1) % outer.length], inner[(i + 1) % outer.length], 0.5), low = Math.min(out, inn)
    // Mortar within, or light shines through the joints.
    s.flat([[m[0], low, m[1]], [q[0], low, q[1]], [q[0], top - bevel - 0.012, q[1]], [m[0], top - bevel - 0.012, m[1]]], WET, true)
    const j = (i + 1) % outer.length, many = Math.max(1, Math.round(length(outer[i], outer[j]) / long / (small ? 2 : 1))), gap = 0.004 / many
    for (let k = 0; k < many; k++) {
      const f = k / many + (many > 1 ? gap : 0), g = (k + 1) / many - (many > 1 ? gap : 0), a = mix(outer[i], outer[j], f), b = mix(outer[i], outer[j], g), c = mix(inner[i], inner[j], f), d = mix(inner[i], inner[j], g), what = grey(r, of), y = top + r.range(-0.006, 0.006)
      const p = ([u, w]: Spot, v: number): P3 => [u, v, w], wide = length(a, c) || 1, a1 = mix(a, c, bevel / wide), b1 = mix(b, d, bevel / wide), c1 = mix(c, a, bevel / wide), d1 = mix(d, b, bevel / wide)
      s.flat([p(a1, y), p(b1, y), p(d1, y), p(c1, y)], what)
      s.flat([p(a, y - bevel), p(b, y - bevel), p(b1, y), p(a1, y)], what).flat([p(d, y - bevel), p(c, y - bevel), p(c1, y), p(d1, y)], what)
      s.flat([p(a, out), p(b, out), p(b, y - bevel), p(a, y - bevel)], what).flat([p(d, inn), p(c, inn), p(c, y - bevel), p(d, y - bevel)], inn < HIGH.water && !closed ? grey(r, of) : what)
    }
  }
}
/** A wall of rough blocks along a line with the outside to its right, a coping on top that stands out a little. */
export function rubble(s: Shape, line: Spot[], foot: (t: number, i: number) => number, top: number, r: Dice, { course = 0.44, long = 1.05, cope = 0.14 } = {}) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], l = length(a, b), du = (b[0] - a[0]) / l, dw = (b[1] - a[1]) / l, low = Math.min(foot(0, i), foot(1, i)), rows = Math.max(1, Math.round((top - cope - low) / course)), h = (top - cope - low) / rows
    // To the right of the way: out of the wall.
    const p = (f: number, v: number, out: number): P3 => [a[0] + du * f - dw * out, v, a[1] + dw * f + du * out]
    s.flat([p(0, low, 0), p(l, low, 0), p(l, top - cope, 0), p(0, top - cope, 0)], WET)
    for (let k = 0; k < rows; k++) {
      const v0 = low + k * h + 0.008, v1 = low + (k + 1) * h - 0.008
      for (let f = 0; f < l - 0.05;) {
        let g = Math.min(l, f + long * r.range(0.6, 1.4) * (small ? 1.7 : 1)); if (l - g < 0.4) g = l
        const what = grey(r, ROUGH), d = r.range(0.03, 0.075), e = Math.min(0.055, h / 4), q = [p(f + 0.007, v0, 0), p(g - 0.007, v0, 0), p(g - 0.007, v1, 0), p(f + 0.007, v1, 0)], t = [p(f + e, v0 + e, d), p(g - e, v0 + e, d), p(g - e, v1 - e, d), p(f + e, v1 - e, d)]
        s.flat(t, what); for (let m = 0; m < 4; m++) s.flat([q[m], q[(m + 1) % 4], t[(m + 1) % 4], t[m]], what)
        f = g
      }
    }
    const many = Math.max(1, Math.round(l / 1.6))
    for (let k = 0; k < many; k++) { const f = (l * k) / many + 0.003, g = (l * (k + 1)) / many - 0.003, what = grey(r), o = 0.1; s.flat([p(f, top - cope, o), p(g, top - cope, o), p(g, top, o), p(f, top, o)], what).flat([p(f, top, o), p(g, top, o), p(g, top, -0.5), p(f, top, -0.5)], what).flat([p(f, top - cope, 0), p(g, top - cope, 0), p(g, top - cope, o), p(f, top - cope, o)].reverse(), what) }
  }
}
/** One step of long stones: between two places along u, its front at w, so deep, up to y. */
export function step(s: Shape, u0: number, u1: number, w: number, deep: number, y: number, rise: number, r: Dice) {
  const many = Math.max(1, Math.round((u1 - u0) / (small ? 4 : 2.1)))
  for (let k = 0; k < many; k++) { const a = u0 + ((u1 - u0) * k) / many + 0.002, b = u0 + ((u1 - u0) * (k + 1)) / many - 0.002; s.box(a, y - rise - 0.03, w - deep, b, y, w, grey(r), k ? (k + 1 < many ? 'lrkb' : 'lkb') : many > 1 ? 'rkb' : 'kb') }
}

/** The edge of the causeway over the water, against the clock: from the terrace out along the south side, round and back, both ends under the rim of the pool; and half a metre in from it. */
const BANK: Spot[] = [[-6.54, 9.2], CAUSEWAY[2], CAUSEWAY[3], [6.87, 9.2]], BANKED: Spot[] = [[-6.09, 9.2], [-7.39, 62.35], [7.84, 62.6], [6.42, 9.2]]
/** Along the terrace, its outside to the right. */
const WALL: Spot[] = [TERRACE[4], TERRACE[5], TERRACE[6], TERRACE[7], TERRACE[0], TERRACE[1]]
/** The end of the pool towards the way in, both sides of the causeway. */
const ENDS: [Spot[], Spot[]][] = [[[[-6.5, 8.25], [-15.47, 8.25]], [[-6.54, 9.28], [-15.54, 9.28]]], [[[15.79, 8.25], [6.87, 8.25]], [[15.86, 9.28], [6.88, 9.28]]]]
/** The three long sides, as far as the outside of its end. */
const LONG: [Spot[], Spot[]] = [[[-16.31, 8.25], POOL.outer[1], POOL.outer[2], [17.01, 8.25]], [[-15.47, 8.25], POOL.water[1], POOL.water[2], [15.79, 8.25]]]

/** Where one sits on the rims, the feet outside: along the pool, at its head, and behind the temple with the sun before one. */
const middle = (a: Spot[], b: Spot[], i: number, t: number): Spot => mix(mix(a[i], a[i + 1], t), mix(b[i], b[i + 1], t), 0.35)
export const SITTING: { at: Spot; turn: number; long: number }[] = [
  ...[0.12, 0.3, 0.47, 0.66, 0.85].map((t) => ({ at: middle(POOL.outer, POOL.water, 0, t), turn: Math.PI / 2 + 0.07, long: 3.4 })),
  ...[0.14, 0.32, 0.52, 0.7, 0.88].map((t) => ({ at: middle(POOL.outer, POOL.water, 2, t), turn: -Math.PI / 2 - 0.064, long: 3.4 })),
  ...[0.2, 0.42, 0.62, 0.82].map((t) => ({ at: middle(POOL.outer, POOL.water, 1, t), turn: 0, long: 4 })),
  ...[5, 7, 9, 11, 13, 15, 17].map((i) => { const a = (i / 20) * Math.PI; return { at: middle(BASIN.outer, BASIN.water, i + 2, 0.5), turn: -a - Math.PI / 20 / 2 - Math.PI / 2, long: 1.7 } }),
  ...[0.25, 0.6, 0.85].map((t) => ({ at: mix(mix(BASIN.outer[1], BASIN.outer[2], t), mix(BASIN.water[1], BASIN.water[2], t), 0.35), turn: -Math.PI / 2, long: 3 })),
]

const jets = (): Fountain[] => {
  const y = LEVEL + HIGH.water, [x, z] = at(...BASIN.spout), ring = Array.from({ length: small ? 4 : 8 }, (_, i): Jet => { const a = (i / (small ? 4 : 8)) * Math.PI * 2; return fall([x + Math.cos(a) * 0.2, y + 2.1, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.85, y, z + Math.sin(a) * 0.85], 0.35) })
  return [{ x, z, jets: [{ a: [x, y, z], b: [x + 0.1, y, z], top: 3.1, share: 1.6 }, { a: [x, y, z], b: [x - 0.12, y, z + 0.1], top: 2.6 }, ...ring] }]
}

export const square: Thing = {
  name: 'pools and terrace of the temple', holes: [], lamps: [], room: [],
  posts: [...fence(POOL.outer.map(([u, w], i): Spot => at(u + [0.45, 0.45, -0.45, -0.45][i], w + [0, -0.45, -0.45, 0][i])), 0.4), ...ENDS.flatMap(([a, b]) => fence([at(...mix(a[0], b[0], 0.5)), at(...mix(a[1], b[1], 0.5))], 0.4)),
    ...fence(BASIN.outer.map((p, i) => at(...mix(p, BASIN.water[i], 0.4))), 0.45, true), ...fence(BANKED.map((p) => at(...p)), 0.22), ...fence(WALL.map(([u, w]) => at(u * 0.985, w > 0 ? w - 0.25 : w + 0.25)), 0.24)],
  seats: (ground) => SITTING.flatMap(({ at: [u, w], turn, long }) => row(ground, u, w, turn, long, HIGH.rim, { back: 0.08, step: 0.72, from: ORIGIN })),
  jets,
  build(s) {
    const r = dice(1970); whole(s)
    rim(s, ...LONG, HIGH.rim, -0.05, 0.1, r)
    for (const [a, b] of ENDS) rim(s, a, b, HIGH.rim, -0.05, 0.1, r)
    rim(s, BASIN.outer, BASIN.water, HIGH.rim, -0.05, 0.1, r, { closed: true })
    rim(s, BANK, BANKED, HIGH.causeway + 0.025, 0.05, HIGH.causeway - 0.03, r, { long: 1.3 })
    rubble(s, WALL, () => 0, HIGH.terrace, r)
    // The two cheeks beside the steps to the terrace.
    for (const [a, b] of [[CAUSEWAY[5], TERRACE[4]], [TERRACE[1], CAUSEWAY[0]]] as [Spot, Spot][]) rubble(s, [a, b], () => HIGH.causeway - 0.02, HIGH.terrace, r, { course: 0.4 })
    const run = (RISE.foot - RISE.top) / RISE.steps, up = (HIGH.terrace - HIGH.causeway) / RISE.steps
    for (let k = 0; k < RISE.steps; k++) step(s, CAUSEWAY[0][0], CAUSEWAY[5][0], RISE.foot - k * run, run + 0.12, HIGH.causeway + (k + 1) * up, up, r)
    // Up from the way in, seen from outside.
    for (const [a, b] of SIDES) {
      const e = Math.sign(b), deep = Math.abs(b - a) / RISE.steps, rise = HIGH.causeway / RISE.steps
      for (let k = 0; k < RISE.steps; k++) { const x = b - e * k * deep, y = x - e * (deep + (k + 1 < RISE.steps ? 0.1 : 0.35)), u0 = Math.min(x, y), u1 = Math.max(x, y); for (const [w0, w1] of [[SIDE[0], 6.8], [6.805, SIDE[1]]]) s.box(u0, k * rise - 0.03, w0, u1, (k + 1) * rise, w1, grey(r), e > 0 ? 'lb' : 'rb') }
    }
    s.stand(0, 0, 0)
  },
}
