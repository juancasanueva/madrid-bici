/** The walls of the Congreso: corner blocks of three windows with flat pillars, plain bays beside the porch, long sides with a row of arches in brick, a simple back; under all of them a foot of great blocks that grows as the street falls. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { courses, edged } from '../armeria/walls'
import { dragged } from '../cibeles/masonry'
import { own, rounded } from '../espana/houses/plan'
import { glazed, moulding, plain, reveal } from '../oriente/opera/plan'
import { barred } from '../prado/museum/plan'
import type { P3, Shape } from '../shape'
import { along, APSE, ATTIC, BASE, BRICK, coin, curl, DARK, DEEP, EAST, EAVES, GREY, JOINT, NORTH, on, PALE, pilaster, PLAIN, quad, SASH, SHADED, shutters, SIDES, SOUTH, STEP, STRING, teeth, TOP, WEST, type Form } from './plan'

/** The windows of each floor: half as wide, foot and head of the opening, sill and ledge. */
const LOW = { half: 0.6, foot: 0.85, head: 2.95, sill: 0.65, ledge: 3.3 }, HIGH = { half: 0.58, foot: 5.74, head: 7.62, sill: 5.56, ledge: 8.0 }, TINY = { half: 0.5, foot: 9.74, head: 10.58 }, SPRING = 7.32
const RECESS = 0.32, BACK = -0.05
type Of = 'block' | 'plain' | 'arches' | 'simple'
/** A stretch of wall: how long, how what stands out of it grows at its ends, its windows; grounds: how high the street lies along it. blind: from there to there nothing is seen of its upper parts. */
export interface Stretch { long: number; l: number; r: number; bays: number[]; of: Of; seed: number; ground: (u: number) => number; doors?: number[]; /** Without low windows in the foot. */ blank?: boolean; pillars?: number[]; blind?: [number, number] }

const CORNICE: Form = [[0, 8.72], [0.07, 8.73], [0.07, 8.94], [0.13, 9], [0.13, 9.18], [0.5, 9.21], [0.52, 9.34], [0.61, 9.42], [0.64, EAVES[1]], [BACK, EAVES[1] + 0.05]], PLAINER: Form = [[0, 8.74], [0.05, 8.75], [0.05, 9.05], [0.1, 9.1], [0.13, 9.22], [0.27, 9.28], [0.28, 9.42], [0.32, EAVES[1]], [BACK, EAVES[1] + 0.04]]
const COURSE: Form = [[0, 4.32], [0.05, 4.33], [0.05, 4.52], [0.11, 4.57], [0.15, 4.7], [0.24, 4.75], [0.25, 4.88], [0, STRING[1]]], FOOTING: Form = [[0.12, -0.36], [0.19, -0.3], [0.19, -0.08], [0.1, 0.01], [0, 0.03]]
const CROWN: Form = [[BACK, ATTIC], [0, ATTIC + 0.01], [0, ATTIC + 0.22], [0.12, ATTIC + 0.27], [0.27, ATTIC + 0.33], [0.29, ATTIC + 0.44], [0.32, TOP], [-0.3, TOP + 0.02]]

/** A window in its frame of pale stone: a sill on two brackets, a ledge on top, on the upper floor on two consoles, with a sunk field under it. */
function window_(s: Shape, c: number, seed: number, high: boolean, bare = false) {
  const { half, foot, head, sill, ledge } = high ? HIGH : LOW, hole = [c - half, c + half, foot, head], wide = 0.23
  reveal(s, hole, 0, RECESS, PALE); glazed(s, hole, -RECESS, seed, 2, small || bare ? [] : [0.74], 0.045, SASH)
  if (bare) { s.box(c - half - 0.2, foot - 0.16, 0, c + half + 0.2, foot, 0.12, PALE, 'k').box(c - half - 0.16, head, 0, c + half + 0.16, head + 0.2, 0.05, PALE, 'k'); return }
  dragged(s, [[c - half, foot], [c - half, head], [c + half, head], [c + half, foot]], small ? [[0, 0], [0, 0.09], [wide, 0.11], [wide, 0]] : [[0, 0], [0, 0.06], [0.12, 0.07], [0.13, 0.11], [wide, 0.12], [wide, 0]], PALE, false)
  s.box(c - half - wide, head + wide, 0, c + half + wide, ledge, 0.06, PALE, 'ktb')
  edged(s, c - half - wide - 0.14, c + half + wide + 0.14, 0, [[0.06, ledge - 0.05], [0.1, ledge], [0.13, ledge + 0.09], [0.31, ledge + 0.13], [0.33, ledge + 0.22], [0.4, ledge + 0.3], [0, ledge + 0.34]], PALE)
  edged(s, c - half - wide - 0.1, c + half + wide + 0.1, 0, [[0, sill], [0.2, sill + 0.02], [0.27, sill + 0.08], [0.27, foot], [-RECESS, foot + 0.02]], PALE)
  for (const e of [-1, 1]) if (high) curl(s, c + e * (half + wide - 0.02), ledge + 0.02, 0.46, 0.28, 0.13); else curl(s, c + e * (half + 0.02), sill + 0.02, 0.3, 0.2, 0.2)
  if (high) { s.box(c - half - wide, STRING[1], 0, c + half + wide, sill, 0.05, PALE, 'kb'); if (!small) { quad(s, c - half, c + half, STRING[1] + 0.13, sill - 0.1, 0.054, SHADED); quad(s, c - half + 0.03, c + half, STRING[1] + 0.13, sill - 0.13, 0.057, PALE); coin(s, c, STRING[1] + 0.32, 0.061, 0.13, SHADED); coin(s, c, STRING[1] + 0.32, 0.066, 0.1, PALE); coin(s, c, STRING[1] + 0.32, 0.07, 0.035, SHADED, 6) } }
  shutters(s, hole, -RECESS + 0.07, 0.24)
}
/** One of the arches of the long sides: jambs, a ring of pale stone, brick on both sides of it. */
function arch_(s: Shape, c: number, u0: number, u1: number, seed: number) {
  const { foot, sill } = HIGH, half = 0.62, wide = 0.26
  cell(s, u0, u1, STRING[1], EAVES[0], 0, arched(c, half, foot, SPRING), RECESS, BRICK, PALE, small ? 6 : 12); rounded(s, c, foot, SPRING, half, -RECESS, seed, SASH, 4)
  for (const e of [-1, 1]) { const u = c + e * (half + wide / 2); s.box(u - wide / 2, sill, 0, u + wide / 2, SPRING - 0.16, 0.08, PALE, 'ktb').box(u - wide / 2 - 0.05, SPRING - 0.16, 0, u + wide / 2 + 0.05, SPRING, 0.16, PALE, 'k'); curl(s, u, STRING[1] + 0.56, 0.4, 0.2, 0.16) }
  hoop(s, c, SPRING, half, 0, wide, 0.09, PALE, false, small ? 12 : 20)
  s.box(c - half - wide, STRING[1], 0, c + half + wide, sill, 0.05, PALE, 'ktb'); edged(s, c - half - wide - 0.1, c + half + wide + 0.1, 0, [[0, sill], [0.2, sill + 0.02], [0.27, sill + 0.08], [0.27, foot], [-RECESS, foot + 0.02]], PALE)
  shutters(s, [c - half, c + half, foot, SPRING], -RECESS + 0.07, 0.46)
}
/** The small storey: windows between pale strips, fields of grey granite or of brick. */
export function attic(s: Shape, { long, l, r, bays, of, seed, blind }: Stretch) {
  const { half, foot, head } = TINY, rows = bays.map((c) => [c - half, c + half, foot, head]), a = -BACK * -l, b = long + BACK * -r, strip = 0.34
  plain(s, a, b, EAVES[1], ATTIC + 0.05, rows, PALE, BACK)
  rows.forEach((h, i) => { reveal(s, h, BACK, 0.25, PALE); glazed(s, h, BACK - 0.25, own(seed + 9, i), 2, [], 0.04, SASH) })
  const edges = [strip, ...bays.flatMap((c) => [c - half - strip, c + half + strip]), long - strip]
  for (let i = 0; i < edges.length; i += 2) {
    const [p, q] = [edges[i], edges[i + 1]]; if (q - p < 0.3 || (blind && p > blind[0] && q < blind[1])) continue
    quad(s, p, q, foot, head, BACK + 0.004, JOINT); quad(s, p + 0.025, q, foot, head - 0.035, BACK + 0.008, of === 'arches' ? BRICK : PLAIN)
  }
  moulding(s, 0, long, CROWN, PALE, l, r, '')
}
/** The foot: courses of great blocks down into the ground, low barred windows where there is room. */
function foot(s: Shape, { long, l, r, bays, doors = [], ground, of, blank }: Stretch) {
  const low = Math.min(ground(0), ground(long)) - DEEP, w = 0.12, a = -w * l, b = long + w * r, top = -0.36
  moulding(s, 0, long, FOOTING, PALE, l, r, '')
  if (low > top - 0.1) return
  courses(s, a, b, low, top, () => [], w, PLAIN, 1.35)
  // Upright joints, every course shifted by half a block.
  const n = Math.max(1, Math.round((top - low) / 0.47 / (small ? 1.5 : 1) / 1.35)), h = (top - low) / n
  if (!small) for (let i = 0; i < n; i++) along(a + (i % 2) * 0.7, b, 1.4, (u) => quad(s, u - 0.018, u + 0.018, low + i * h + 0.045, low + (i + 1) * h - 0.03, w + 0.003, JOINT))
  if (of === 'simple' || blank) return
  bays.forEach((c, i) => {
    const at = ground(c), door = doors.includes(i), half = door ? 0.48 : 0.42, v1 = door ? -0.75 : -0.98, v0 = door ? at : -1.95; if (at > v0 + 0.05 && !door) return
    const line: P3[] = [[c - half, v0, w + 0.006], [c + half, v0, w + 0.006], ...Array.from({ length: 7 }, (_, k): P3 => { const x = 1 - k / 3; return [c + half * x, v1 - x * x * 0.14, w + 0.006] })]
    s.flat(line, door ? SASH : DARK); if (!door) barred(s, [c - half, c + half, v0, v1 - 0.06], w + 0.04, 0.14, [0.5])
  })
}
export function stretch(s: Shape, wall: Stretch) {
  const { long, l, r, bays, of, seed, pillars = [], blind } = wall, seen = (c: number) => !blind || c < blind[0] || c > blind[1], low = bays.map((c) => [c - LOW.half, c + LOW.half, LOW.foot, LOW.head]), high = bays.map((c) => [c - HIGH.half, c + HIGH.half, HIGH.foot, HIGH.head])
  foot(s, wall)
  if (of === 'plain') plain(s, 0, long, -0.1, STRING[0], low, GREY)
  else courses(s, 0, long, 0, STRING[0], (v0, v1) => (v1 > LOW.foot + 0.05 && v0 < LOW.head - 0.05 ? low.map(([a, b]): [number, number] => [a - 0.01, b + 0.01]) : []), 0, PLAIN)
  // What a course leaves out over and under an opening is closed by its frame.
  bays.forEach((c, i) => { window_(s, c, own(seed, i), false, of === 'simple') })
  moulding(s, 0, long, of === 'plain' ? COURSE.map(([o, v]) => [o * 0.6, v] as const) : COURSE, PALE, l, r, '')
  if (of === 'arches') bays.forEach((c, i) => arch_(s, c, i ? (bays[i - 1] + c) / 2 : 0, i + 1 < bays.length ? (c + bays[i + 1]) / 2 : long, own(seed + 4, i)))
  else { plain(s, 0, long, STRING[0] + 0.05, EAVES[0], high, GREY); bays.forEach((c, i) => window_(s, c, own(seed + 4, i), true, of === 'simple')) }
  for (const u of pillars) pilaster(s, u, STRING[1], EAVES[0])
  moulding(s, 0, long, of === 'block' ? CORNICE : PLAINER, PALE, l, r, ''); if (of === 'block') teeth(s, 0.05, long - 0.05, 9.02, 9.16, 0.12, 0.25)
  attic(s, { ...wall, bays: bays.filter(seen) })
}

type Ground = (u: number, w: number) => number
/** A side of a corner block that stands out a little from the wall beside it. */
const returned = (s: Shape, u: number, w: number, way: number) => { on(s, u, w, way); quad(s, 0, STEP, 0, EAVES[1], 0, PLAIN); quad(s, 0, STEP + 0.05, EAVES[1], TOP, 0, PALE); quad(s, -0.12, STEP + 0.12, -DEEP - 3.2, 0, 0.0, PLAIN) }
/** The three windows of a corner block with its four flat pillars, spread over so many metres. */
const three = (long: number) => { const a = 0.62, k = (long - 2 * a) / 3; return { bays: [0.5, 1.5, 2.5].map((i) => a + k * i), pillars: [0, 1, 2, 3].map((i) => a + k * i) } }

export function walls(s: Shape, ground: Ground) {
  const { west, east, front, back } = SIDES, wing = 13.1, land = (u: number, w: number, way: number) => (d: number) => ground(...([[u + d, w + 1], [u + 1, w - d], [u - d, w - 1], [u - 1, w + d]][way] as [number, number])) - BASE
  const wall = (u: number, w: number, way: number, rest: Omit<Stretch, 'ground'>) => { on(s, u, w, way); stretch(s, { ...rest, ground: land(u, w, way) }) }
  // The front: blocks at both corners, between them a plain bay on either side of the porch.
  wall(west, front, SOUTH, { long: wing, l: 1, r: 0, ...three(wing), of: 'block', blank: true, seed: 700 }); wall(east - 13.3, front, SOUTH, { long: 13.3, l: 0, r: 1, ...three(13.3), of: 'block', blank: true, seed: 710 })
  returned(s, west + wing, front, EAST); returned(s, east - 13.3, front - STEP, WEST)
  // The long sides, each between two such blocks.
  const long = front - back, block = 12.2, middle = long - 2 * block, eleven = Array.from({ length: 11 }, (_, i) => ((i + 0.5) * middle) / 11)
  for (const [u, way, e] of [[east, EAST, 1], [west, WEST, -1]] as const) {
    const from = (d: number) => (e > 0 ? front - d : back + d), seed = e > 0 ? 720 : 760
    wall(u, from(0), way, { long: block, l: 1, r: 0, ...three(block), of: 'block', seed, doors: e > 0 ? [1] : [] })
    wall(u - e * STEP, from(block), way, { long: middle, l: 0, r: 0, bays: eleven, of: 'arches', seed: seed + 10, doors: e > 0 ? [4] : [] })
    wall(u, from(block + middle), way, { long: block, l: 0, r: 1, ...three(block), of: 'block', seed: seed + 20 })
    returned(s, u, from(block), way + 1); returned(s, u - e * STEP, from(block + middle), way - 1)
  }
  // The back, and the part behind the chamber that stands out of it.
  const row = (n: number, m: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) * m) / n), deep = back - APSE.back
  wall(east, back, NORTH, { long: east - APSE.east, l: 1, r: -1, bays: row(3, east - APSE.east), of: 'simple', seed: 800 }); wall(APSE.west, back, NORTH, { long: APSE.west - west, l: -1, r: 1, bays: row(4, APSE.west - west), of: 'simple', seed: 804 })
  wall(APSE.east, back, EAST, { long: deep, l: -1, r: 1, bays: row(1, deep), of: 'simple', seed: 808 }); wall(APSE.east, APSE.back, NORTH, { long: APSE.east - APSE.west, l: 1, r: 1, bays: row(8, APSE.east - APSE.west), of: 'simple', seed: 810 }); wall(APSE.west, APSE.back, WEST, { long: deep, l: 1, r: -1, bays: row(1, deep), of: 'simple', seed: 820 })
}
