/** The railing of the Palacio Longoria along both streets: a low wall of hewn stone, iron in square loops with a flower over each, feet that drip over the coping; gates like fans between pillars that roll over at their heads. */
import { run, slab } from '../espana/mould'
import type { P3, Paint, Shape } from '../shape'
import { fence, type Spot } from '../thing'
import { at, RAILING, WEST } from './places'
import { BASE, flowing, HEWN, IRON, on, paint, rib, small, STONE, wall } from './plan'

/** How high its wall is over the street, and how high the iron on it. */
export const COPING = 1.22, IRONWORK = 1.1
/** Along each street, metres from the corner: where its gates begin and end, how wide a pillar is. The last on the Calle de Pelayo leads down to the garage and reaches over to the neighbour. */
export const GATES = { near: [5.75, 7.95], far: [37.75, 43.4], pillar: 0.86 } as const

const SHEET = paint([0.011, 0.03, 0.023], 'plain', { rough: 0.5, metal: 0.25 }), PLAQUE = paint([0.05, 0.035, 0.028], 'plain', { rough: 0.5 })

/** A street: from left to right as one looks at the house from it. Gives back how far along a place lies that is so far from the corner. */
type Way = { e: 1 | -1; a: Spot; b: Spot; long: number }
export const STREETS: Way[] = ([1, -1] as const).map((e) => { const [a, b] = e > 0 ? [RAILING[1], RAILING[2]] : [WEST, RAILING[1]]; return { e, a, b, long: Math.hypot(b[0] - a[0], b[1] - a[1]) } })
const from = (w: Way, t: number) => (w.e > 0 ? t : w.long - t)
/** A place so far from the corner along a street, on the plan of the house. */
export const along = (w: Way, t: number, out = 0): Spot => { const d = from(w, t) / w.long, x = (w.b[0] - w.a[0]) / w.long, y = (w.b[1] - w.a[1]) / w.long; return [w.a[0] + (w.b[0] - w.a[0]) * d - y * out, w.a[1] + (w.b[1] - w.a[1]) * d + x * out] }

/** The pieces of the wall between its gates, metres from the corner. */
export const stretches = (w: Way): [number, number][] => { const p = GATES.pillar, [a, b] = GATES.near; return [[0, a - p], [b + p, w.e > 0 ? w.long : GATES.far[0] - p]] }

/** Iron on the coping from u to u: pairs of rods, a square loop round their feet and one round their heads, a flower on each pair. */
function chain(s: Shape, lift: (u: number) => number, u0: number, u1: number) {
  const n = Math.max(1, Math.round((u1 - u0) / 0.38)), d = (u1 - u0) / n, lay = (u: number, v: number, w = 0): P3 => [u, lift(u) + v, w], round = small ? 3 : 4
  for (const v of small ? [0.98] : [0.06, 0.98]) s.tube(Array.from({ length: Math.ceil(n / 4) + 1 }, (_, i) => lay(Math.min(u0 + i * 4 * d, u1), v)), 0.017, IRON, round)
  for (let i = 0; i < n; i++) {
    const c = u0 + (i + 0.5) * d, x = d * 0.24
    for (const e of [-1, 1]) s.tube([lay(c + e * x, 0), lay(c + e * x, 1)], 0.0155, IRON, round)
    if (!small) for (const [p, q, wide] of [[0.11, 0.35, d * 0.62], [0.66, 0.9, d * 0.62]]) { const k = 0.045; s.tube([[-1, p + k], [-1, q - k], [-1 + k / wide, q], [1 - k / wide, q], [1, q - k], [1, p + k], [1 - k / wide, p], [-1 + k / wide, p], [-1, p + k]].map(([a, v]) => lay(c + a * wide, v, i % 2 ? 0.016 : -0.016)), 0.014, IRON, 3) }
    // The flower: a ring of petals about a dot.
    const m = small ? 6 : 8; s.tube(Array.from({ length: m + 1 }, (_, k) => { const a = (k / m) * Math.PI * 2; return lay(c + Math.sin(a) * 0.068, 1.03 + Math.cos(a) * 0.068) }), 0.02, IRON, 3); if (!small) s.flat(Array.from({ length: 6 }, (_, k) => { const a = -(k / 6) * Math.PI * 2; return lay(c + Math.sin(a) * 0.034, 1.03 + Math.cos(a) * 0.034, 0.012) }), IRON, true)
  }
}
/** A gate from u to u: sheet iron below, over it a fan with round leaves at the ends of its ribs. */
function gate(s: Shape, foot: number, u0: number, u1: number) {
  const c = (u0 + u1) / 2, half = (u1 - u0) / 2, low = foot + 1.14, top = (x: number) => foot + 2.18 + 0.5 * Math.sqrt(Math.max(0, 1 - (x / half) ** 2 * 0.96)), dot = (u: number, v: number, r: number) => s.flat(Array.from({ length: 7 }, (_, k) => { const a = -(k / 7) * Math.PI * 2; return [u + Math.sin(a) * r, v + Math.cos(a) * r, 0.022] as P3 }), IRON, true)
  for (const e of [-1, 1]) { s.box(c + (e > 0 ? 0.015 : -half), foot + 0.05, -0.03, c + (e > 0 ? half : -0.015), low, 0.03, SHEET, 'k'); s.box(c + e * half * 0.5 - half * 0.36, foot + 0.24, 0.03, c + e * half * 0.5 + half * 0.36, low - 0.16, 0.045, SHEET, 'k') }
  s.box(u0, low - 0.04, -0.03, u1, low + 0.03, 0.045, IRON, 'k'); for (const x of [-half + 0.03, 0, half - 0.03]) s.tube([[c + x, foot + 0.05, 0], [c + x, top(x), 0]], 0.03, IRON, 4)
  const n = small ? 8 : 18, rim: P3[] = Array.from({ length: n + 1 }, (_, i) => { const x = -half + (2 * half * i) / n; return [c + x, top(x), 0] }); s.tube(rim, 0.026, IRON, 4).tube(rim.map(([u, v, w]): P3 => [u, v - 0.17, w]), 0.016, IRON, 4)
  for (let i = 0; i < n; i++) { const x = -half + (2 * half * (i + 0.5)) / n; dot(c + x, top(x) - 0.085, 0.052) }
  const r = Math.min(half, 1.5), ribs = small ? 7 : 11
  for (const k of [0.24, 0.42, 0.6, 0.8]) s.tube(Array.from({ length: (small ? 6 : 12) + 1 }, (_, i): P3 => { const a = (i / (small ? 6 : 12)) * Math.PI; return [c - Math.cos(a) * r * k, low + Math.sin(a) * r * k * 0.92, 0] }), 0.0125, IRON, 3)
  for (let i = 1; i < ribs; i++) { const a = (i / ribs) * Math.PI, x = -Math.cos(a), y = Math.sin(a); let far = r * 0.98; while (low + y * far * 0.95 > top(x * far) - 0.2) far -= 0.04; s.tube([[c + x * r * 0.16, low + y * r * 0.15, 0], [c + x * far, low + y * far * 0.95, 0]], 0.0125, IRON, 3); for (const k of small ? [1] : [0.7, 1]) dot(c + x * far * k, low + y * far * 0.95 * k, 0.06) }
  // Beyond the fan rods that bend over to the pillars.
  for (const e of [-1, 1]) for (let x = r + 0.1; x < half - 0.1; x += 0.3) rib(s, (u, v, w) => [u, v, w], [[c + e * x, low, 0], [c + e * (x + 0.05), low + 0.6, 0], [c + e * x, top(x) - 0.17, 0]], 0.0135, IRON, 3, 2)
}
/** A pillar from u on, as wide as they are; e: on which side of it the gate is. */
function pillar(s: Shape, foot: number, u: number, e: 1 | -1) {
  const wide = GATES.pillar, x = (d: number) => (e > 0 ? u + d : u + wide - d), form: Spot[] = [[0, -0.7], [wide, -0.7], [wide, 2.24], [wide - 0.02, 2.42], [wide - 0.1, 2.57], [wide - 0.24, 2.62], [wide - 0.38, 2.56], [wide - 0.45, 2.42], [wide - 0.5, 2.2], [wide - 0.62, 1.98], [0.1, 1.82], [0, 1.76]]
  const shape = form.map(([d, v]): Spot => [x(d), foot + v]); slab(s, e > 0 ? shape : shape.reverse(), -0.26, 0.26, STONE)
  // The head rolls over to both sides like a wave; a hem of stone runs down from it.
  s.tube([[x(wide - 0.24), foot + 2.4, -0.33], [x(wide - 0.24), foot + 2.4, 0.33]], 0.17, STONE, small ? 7 : 12); for (const d of [-1, 1]) { const n = small ? 7 : 12; s.flat(Array.from({ length: n }, (_, k) => { const a = (d * -k * Math.PI * 2) / n; return [x(wide - 0.24) + Math.sin(a) * 0.17, foot + 2.4 + Math.cos(a) * 0.17, d * 0.33] as P3 }), STONE) }
  if (!small) for (const w of [-0.27, 0.27]) rib(s, (a, b, c) => [a, b, c], [[x(wide - 0.1), foot + 1.5, w], [x(wide - 0.09), foot + 2.2, w], [x(wide - 0.24), foot + 2.6, w], [x(wide - 0.43), foot + 2.42, w], [x(wide - 0.55), foot + 2.05, w], [x(0.04), foot + 1.8, w]], 0.045)
  s.box(x(wide / 2) - 0.15, foot + 1.12, 0.26, x(wide / 2) + 0.15, foot + 1.48, 0.275, PLAQUE, 'k')
  // Ivy of iron creeps over from the railing.
  if (!small) for (const [h, w] of [[0.62, 0.1], [0.55, -0.06], [0.5, 0.2]]) s.tube(flowing([[x(-0.25), foot + COPING + h, w * 0.4], [x(0.02), foot + 1.84 + h * 0.12, w], [x(0.2), foot + 1.98, w], [x(0.32), foot + 2.12, w + 0.04]], 3), [0.02, 0.03, 0.035, 0.03, 0.035, 0.03, 0.03, 0.025, 0.02, 0.012], IRON, 4)
}

/** The low wall: a smooth foot, hewn blocks, a coping that swells out. */
const FORM: [readonly Spot[], Paint][] = [[[[0.16, -0.7], [0.16, 0.24], [0.12, 0.27]], STONE], [[[0.12, 0.27], [0.12, COPING - 0.19]], HEWN], [[[0.12, COPING - 0.19], [0.15, COPING - 0.17], [0.21, COPING - 0.1], [0.22, COPING - 0.04], [0.17, COPING], [-0.17, COPING], [-0.22, COPING - 0.05], [-0.12, COPING - 0.19], [-0.12, -0.7]], STONE]]
function stone(s: Shape, line: Spot[], lift: (u: number, w: number) => number) { for (const [form, what] of FORM) run(s, line, form, what, false, lift) }

export function railing(s: Shape, ground: (x: number, z: number) => number) {
  // Between the two gates beside the tower it goes round the corner in one piece.
  const [right, left] = STREETS, near = GATES.near[0] - GATES.pillar, steps = [1, 0.5]; on(s, 0, 0)
  stone(s, [...steps.map((k) => along(left, near * k)), RAILING[1], ...[...steps].reverse().map((k) => along(right, near * k))], (u, w) => { const t = Math.hypot(u - RAILING[1][0], w - RAILING[1][1]); return ground(...at(...along(u < RAILING[1][0] ? left : right, t, 0.55))) - BASE })
  for (const w of STREETS) {
    const level = (t: number) => ground(...at(...along(w, t, 0.55))) - BASE; wall(s, w.a, w.b)
    for (const [i, [p, q]] of stretches(w).entries()) {
      const [u0, u1] = [from(w, p), from(w, q)].sort((a, b) => a - b), n = Math.max(1, Math.round((u1 - u0) / 3)), line = Array.from({ length: n + 1 }, (_, k): Spot => [u0 + ((u1 - u0) * k) / n, 0]), lift = (u: number) => level(from(w, u))
      if (i) stone(s, line, lift)
      const [f, g] = [u0 + (i === 0 && w.e > 0 ? 0 : 0.03), u1 - (i === 0 && w.e < 0 ? 0 : 0.03)]; chain(s, (u) => lift(u) + COPING, f, g)
      if (!small) for (let u = f + 1.1; u < g - 0.5; u += 2.2) { const y = lift(u) + COPING; s.tube(flowing([[u, y + 0.5, 0.01], [u, y + 0.12, 0.05], [u + 0.015, y + 0.03, 0.16], [u - 0.01, y - 0.1, 0.225], [u + 0.02, y - 0.24, 0.2]], 3), [0.02, 0.02, 0.022, 0.026, 0.028, 0.028, 0.028, 0.028, 0.03, 0.03, 0.028, 0.024, 0.014], IRON, 4) }
    }
    const [a, b] = GATES.near, wide = GATES.pillar, put = (t: number, side: 1 | -1) => pillar(s, level(t + wide / 2), w.e > 0 ? t : w.long - t - wide, (side * w.e) as 1 | -1), shut = (p: number, q: number) => gate(s, Math.max(level(p), level(q)), ...([from(w, p), from(w, q)].sort((x, y) => x - y) as Spot))
    put(a - wide, 1); put(b, -1); shut(a, b); if (w.e < 0) { const [c, d] = GATES.far; put(c - wide, 1); put(d, -1); shut(c, d); quad_(s, 0, w.long - d - wide, level(d + 1)) }
  }
  on(s, 0, 0)
}
/** The last bit of wall, over to the neighbour. */
function quad_(s: Shape, u0: number, u1: number, y: number) { s.box(u0, y - 0.7, -0.2, u1 + 0.05, y + 1.76, 0.2, STONE) }

/** What wheels run against: the wall and its gates, from the neighbour on one street round to the end on the other. */
export const kept = () => fence(([WEST, RAILING[1], RAILING[2]] as Spot[]).map((p) => at(...p)), 0.3)
/** What it keeps free of terraces, bicycles for hire and the like: the pavement about the corner and before the gates. */
export const freed = () => [...kept(), ...STREETS.flatMap((w) => [0, 3.4, 6.8, 10.2].map((t) => { const [x, z] = at(...along(w, t, 2.4)); return { x, z, r: 2.2 } }))]
