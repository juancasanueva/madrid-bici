/** What stands before the walls of the Puerta de Alcalá and lies on them: pedestals, columns, flat piers, the great beam with its cornice, the low storey over the sides. */
import { small } from '../../../core/small'
import { grown, lid, run } from '../../espana/mould'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { across, ALONE, ARCH, ARCHES, BEAM, block, capped, carve, DOOR, DOORS, EAST, EAVES, END, FOOT, FRIEZE, front, IRON, LEAD, NECK, OUT, outline, PAIRS, PALE, PARAPET, PIERS, SHAFT, SMOOTH, SOFFIT, STEPPED, STONE, WEST, WESTERN, whole, type Half } from './plan'

/** How far a pedestal reaches before the wall, under a column and under a flat pier. */
const DEEP = 1.18, SLIM = 0.42, WIDE = 0.76
const { side: E, middle: EM } = EAST, { side: W, back: WB, middle: WM } = WEST

/** The four fronts of the piers between the openings, each a line from left to right: to the east with what stands before it, to the west the same seen from there. */
const LEFT = { door: DOORS[1] - DOOR.half, end: DOORS[1] + DOOR.half, in: ARCHES[2] - ARCH.half, out: ARCHES[2] + ARCH.half }
type Line = Spot[]
const FEET: { west: boolean; line: Line }[] = [
  { west: false, line: [[ARCH.half, EM], [PAIRS[0] - 0.82, EM], [PAIRS[0] - 0.82, EM + DEEP], [PAIRS[1] + 0.8, EM + DEEP], [PAIRS[1] + 0.8, E + DEEP], [ALONE[0] + WIDE, E + DEEP], [ALONE[0] + WIDE, E], [LEFT.in, E]] },
  { west: false, line: [[LEFT.out, E], [ALONE[1] - WIDE, E], [ALONE[1] - WIDE, E + DEEP], [ALONE[1] + WIDE, E + DEEP], [ALONE[1] + WIDE, E], [LEFT.door, E]] },
  { west: false, line: [[LEFT.end, E], [ALONE[2] - WIDE, E], [ALONE[2] - WIDE, E + DEEP], [END + 0.36, E + DEEP], [END + 0.36, 0.9]] },
  { west: true, line: [[ARCH.half, WM], [WESTERN - 0.8, WM], [WESTERN - 0.8, WM + 1.1], [WESTERN + 0.78, WM + 1.1], [WESTERN + 0.78, WM + SLIM], [STEPPED.front + 0.1, WM + SLIM], [STEPPED.front + 0.1, WB + SLIM], [STEPPED.back + 0.1, WB + SLIM], [STEPPED.back + 0.1, W + SLIM], [PIERS[0] + 0.7, W + SLIM], [PIERS[0] + 0.7, W], [LEFT.in, W]] },
  { west: true, line: [[LEFT.out, W], [PIERS[1] - 0.7, W], [PIERS[1] - 0.7, W + SLIM], [PIERS[1] + 0.7, W + SLIM], [PIERS[1] + 0.7, W], [LEFT.door, W]] },
  { west: true, line: [[LEFT.end, W], [PIERS[2] - 0.7, W], [PIERS[2] - 0.7, W + SLIM], [END + 0.36, W + SLIM], [END + 0.36, 0.9 - (E - W) / 2]] },
]
/** The same on the other side of the middle. */
const other = (line: Line): Line => line.map(([u, w]): Spot => [-u, w]).reverse()
export const PEDESTALS = FEET.flatMap(({ west, line }) => [{ west, line }, { west, line: other(line) }])

function pedestals(s: Shape, y: number) {
  for (const { west, line } of PEDESTALS) {
    front(s, y, 0, west)
    run(s, line, [[0, 0.3], [0, FOOT - 0.42]], STONE, false)
    capped(s, line, [[0, -0.7], [0.12, -0.7], [0.12, 0.26], [0.05, 0.34], [0, 0.36]], PALE)
    capped(s, line, [[0, FOOT - 0.42], [0.03, FOOT - 0.42], [0.05, FOOT - 0.32], [0.12, FOOT - 0.24], [0.13, FOOT - 0.06], [0.1, FOOT], [-0.4, FOOT + 0.01]], PALE)
    const top = line.filter(([u], i) => i > 0 && i + 1 < line.length && Math.abs(u) < END + 1)
    if (top.length > 2) lid(s, top.length % 2 ? top : top, FOOT + 0.005, PALE)
  }
}

/** A round column of drums, most of it before the wall; its head is a figure of its own. */
function column(s: Shape, u: number, w: number) {
  const r = SHAFT, n = small ? 10 : 28, part = [0.4, 1.1] as const
  s.box(u - 0.76, FOOT, w - 0.7, u + 0.76, FOOT + 0.2, w + 0.76, PALE, 'kb')
  s.lathe([[0.74, FOOT + 0.2], [0.76, FOOT + 0.27], [0.73, FOOT + 0.35], [0.62, FOOT + 0.38], [0.61, FOOT + 0.43], [0.67, FOOT + 0.48], [0.655, FOOT + 0.55], [0.585, FOOT + 0.58], [r, FOOT + 0.66]], n, PALE, u, w, 1, part)
  const high = NECK - FOOT - 0.66, at = (t: number): Spot => [r * (1 - 0.145 * Math.max(t - 0.28, 0) ** 1.35 * 1.55), FOOT + 0.66 + high * t], drums = small ? 1 : 5
  for (let i = 0; i < drums; i++) {
    const [a, b] = [i / drums, (i + 1) / drums]
    s.lathe(small ? [at(0), at(0.3), at(0.65), at(1)] : [at(a), at((a + b) / 2), [at(b)[0], at(b)[1] - 0.025], [at(b)[0] - 0.012, at(b)[1] - 0.012]], n, SMOOTH, u, w, 1, part)
  }
  s.lathe([[0.475, NECK - 0.12], [0.53, NECK - 0.09], [0.53, NECK - 0.03], [0.47, NECK]], n, PALE, u, w, 1, part).lathe([[0.46, NECK], [0.46, BEAM - 0.1]], small ? 6 : 10, PALE, u, w, 1, part)
  carve(s, 'ionic', u, NECK, w)
}
/** A flat pier of its width, standing out so far from the wall. */
function pier(s: Shape, u: number, half = 0.58, out = 0.3, head = true) {
  s.box(u - half, FOOT + 0.6, 0, u + half, NECK, out, SMOOTH, 'ktb')
  s.box(u - half - 0.12, FOOT, 0, u + half + 0.12, FOOT + 0.24, out + 0.12, PALE, 'kb').box(u - half - 0.08, FOOT + 0.24, 0, u + half + 0.08, FOOT + 0.42, out + 0.08, PALE, 'kb').box(u - half - 0.03, FOOT + 0.42, 0, u + half + 0.03, FOOT + 0.6, out + 0.03, PALE, 'kb')
  s.box(u - half - 0.03, NECK - 0.12, 0, u + half + 0.03, NECK - 0.03, out + 0.04, PALE, 'k').box(u - half, NECK - 0.03, 0, u + half, BEAM - 0.05, out, PALE, 'ktb')
  if (head) carve(s, 'ionic', u, NECK, out - 0.42, 1.04)
}

/** Fronts of the beam: over the columns in the east it steps forward each time, in the west it lies level on the flat piers. */
const FRONT = OUT + 0.49, BEAMS: { east: Half; west: Half } = {
  east: [[PAIRS[0] - 0.66, EM + 0.03], [PAIRS[1] + 0.66, EM + FRONT], [ALONE[0] - 0.66, EM + 0.03], [ALONE[0] + 0.66, E + FRONT], [ALONE[1] - 0.66, E + 0.03], [ALONE[1] + 0.66, E + FRONT], [ALONE[2] - 0.66, E + 0.03], [END + 0.32, E + FRONT]],
  west: [[WESTERN + 0.62, WM + 0.47], [STEPPED.front + 0.05, WM + 0.12], [STEPPED.back + 0.05, WB + 0.12], [END + 0.32, W + 0.32]],
}
/** The cornice runs past the single steps in the east. */
const CORNICES: { east: Half; west: Half } = { east: [[PAIRS[1] + 0.66, EM + FRONT], [END + 0.32, E + FRONT]], west: BEAMS.west }

function beam(s: Shape, y: number) {
  whole(s, y)
  const line = outline(BEAMS.east, BEAMS.west), high = outline(CORNICES.east, CORNICES.west)
  run(s, line, [[-0.5, BEAM], [0, BEAM], [0, BEAM + 0.24], [0.04, BEAM + 0.25], [0.04, BEAM + 0.5], [0.08, BEAM + 0.53], [0.15, BEAM + 0.62], [0.15, FRIEZE - 0.02], [0, FRIEZE], [0, SOFFIT - 0.34], [0.05, SOFFIT - 0.32], [0.09, SOFFIT - 0.22], [0.2, SOFFIT - 0.1], [0.22, SOFFIT + 0.02]], SMOOTH)
  // Under each step of the beam, before the wall, one sees its lower side.
  for (const e of [-1, 1]) for (const [a, b, from, to] of [[PAIRS[0] - 0.66, PAIRS[1] + 0.66, EM, EM + FRONT], [ALONE[0] - 0.66, ALONE[0] + 0.66, E, E + FRONT], [ALONE[1] - 0.66, ALONE[1] + 0.66, E, E + FRONT], [ALONE[2] - 0.66, END + 0.32, E, E + FRONT], [-WESTERN - 0.62, WESTERN + 0.62, -WM - 0.47, -WM]]) lid(s, block(Math.min(e * a, e * b), Math.max(e * a, e * b), to, -from), BEAM + 0.002, SMOOTH, true)
  run(s, high, [[-0.96, SOFFIT], [0.22, SOFFIT], [0.26, SOFFIT + 0.06], [0.72, SOFFIT + 0.08], [0.74, SOFFIT + 0.26], [0.8, SOFFIT + 0.3], [0.98, SOFFIT + 0.48], [1.1, SOFFIT + 0.58], [1.1, EAVES]], SMOOTH)
  run(s, high, [[1.13, EAVES - 0.03], [1.13, EAVES + 0.015], [0.2, EAVES + 0.1], [-0.6, EAVES + 0.12]], LEAD)
}

/** The low storey over the sides, with a block under everybody who sits on it. */
const LOW: { east: Half; west: Half } = { east: [[ALONE[1] - 0.8, E + 0.4], [ALONE[1] + 0.8, E + 0.82], [ALONE[2] - 0.8, E + 0.4], [END + 0.22, E + 0.82]], west: [[PIERS[1] - 0.85, W + 0.12], [PIERS[1] + 0.85, W + 0.42], [PIERS[2] - 0.85, W + 0.12], [END + 0.22, W + 0.42]] }
function low(s: Shape, y: number) {
  whole(s, y)
  const line = outline(LOW.east, LOW.west)
  run(s, line, [[0.12, EAVES + 0.06], [0.12, EAVES + 0.3], [0, EAVES + 0.36], [0, PARAPET - 0.16]], STONE); run(s, line, [[0, PARAPET - 0.16], [0.1, PARAPET - 0.13], [0.1, PARAPET - 0.02]], SMOOTH); run(s, line, [[0.13, PARAPET - 0.03], [0.13, PARAPET + 0.01], [-0.1, PARAPET + 0.04]], LEAD)
  lid(s, grown(line, 0.1), PARAPET, LEAD)
}
/** Who sits and what stands on the low storey: four children over the columns in the east, four trophies over the flat piers in the west. */
function company(s: Shape, y: number) {
  front(s, y, E)
  ;(['seated_a', 'seated_b', 'seated_c', 'seated_d'] as const).forEach((name, i) => carve(s, name, [-ALONE[2], -ALONE[1], ALONE[1], ALONE[2]][i], PARAPET + 0.01, 0.3))
  // The spear in the fist of the first is of iron.
  const [u, v, w] = [-ALONE[2] - 1.17, PARAPET + 1.29, 0.3 + 0.6]
  s.tube([[u - 0.07, v - 2.45, w - 0.06], [u, v, w], [u + 0.05, v + 1.75, w + 0.04]], 0.026, IRON, small ? 4 : 6).tube([[u + 0.05, v + 1.75, w + 0.04], [u + 0.055, v + 1.85, w + 0.043], [u + 0.063, v + 2.1, w + 0.05]], 0.04, IRON, 4)
  front(s, y, W, true)
  ;(['panoply_a', 'panoply_b', 'panoply_b', 'panoply_a'] as const).forEach((name, i) => carve(s, name, [-PIERS[2], -PIERS[1], PIERS[1], PIERS[2]][i], PARAPET, 0.05))
}

export function orders(s: Shape, y: number) {
  pedestals(s, y)
  front(s, y, 0); for (const e of [-1, 1]) { for (const u of PAIRS) column(s, e * u, EM + OUT); for (const u of ALONE) column(s, e * u, E + OUT) }
  // Behind the last column in the east, and behind those that stand together, the wall steps forward a little.
  front(s, y, WM, true); for (const e of [-1, 1]) { pier(s, e * (WESTERN + 0.45), 0.78, 0.1, false); column(s, e * WESTERN, 0.02) }
  front(s, y, WB, true); for (const e of [-1, 1]) pier(s, e * (STEPPED.back - 0.42), 0.4, 0.1)
  front(s, y, W, true); for (const e of [-1, 1]) for (const u of PIERS) pier(s, e * u)
  for (const to of [1, -1] as const) { across(s, y, to * END, to); for (const w of [E - 0.55, -W + 0.6]) pier(s, -to * w, 0.55, 0.3) }
  beam(s, y); low(s, y); company(s, y)
}
