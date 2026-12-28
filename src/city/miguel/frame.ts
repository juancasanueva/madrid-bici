/** The iron of the market: its columns with their capitals and poles, the eaves with louvres and tiles over them, the glass behind, the steps, and the name over the doors. */
import { small } from '../../core/small'
import { outwards, run } from '../espana/mould'
import { paint, type P3, type Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { CORNERS, CREST, EAVES, FLOOR, GLASS, SET, SIDES, TILES, type Side } from './places'

export const IRON = paint([0.105, 0.072, 0.055], 'plain', { rough: 0.5, metal: 0.15 }), DARK = paint([0.05, 0.036, 0.03], 'plain', { rough: 0.7 }), GRANITE = paint([0.47, 0.46, 0.44], 'stone', { rough: 0.8 })
const STEEL = paint([0.24, 0.22, 0.2], 'plain', { rough: 0.35, metal: 0.4 }), CLAY = [0.44, 0.165, 0.085], ROOF = paint([0.3, 0.115, 0.062], 'plain', { rough: 0.85 }), PLATE = paint([0.3, 0.27, 0.25], 'plain', { rough: 0.5, metal: 0.2 }), LETTER = paint([0.86, 0.83, 0.76], 'plain', { rough: 0.5, glow: 0.25 }), BOARD = paint([0.075, 0.052, 0.042], 'plain', { rough: 0.55 }), WHITE = paint([0.6, 0.58, 0.55], 'plain', { rough: 0.5 })
/** No two tiles of one colour. */
const TILE = [0, 1, 2, 3, 4].map((k) => paint(CLAY.map((c, i) => c * (0.72 + k * 0.13) * (i ? 0.92 + 0.05 * ((k * 3) % 4) : 1)), 'plain', { rough: 0.85 }))
const some = (k: number) => TILE[Math.floor((Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1) * 5)]

/** The outline as its fronts are seen from the street, from left to right, and the way out at its corners. */
export const RING: Spot[] = [...CORNERS].reverse()
const OUT = outwards(RING)
/** The outline so many metres further out. */
export const ring = (by: number): Spot[] => RING.map(([x, z], i) => [x + OUT[i][0] * by, z + OUT[i][1] * by])
/** From where to where a side runs so many metres further out than its outline, as it sees itself. */
export function ends(side: Side, by: number): Spot {
  const c = Math.cos(side.turn), n = Math.sin(side.turn), i = RING.findIndex(([x, z]) => Math.hypot(x - (side.x - c * side.half), z - (side.z - n * side.half)) < 1e-3), j = (i + 1) % RING.length, along = (k: number) => OUT[k][0] * c + OUT[k][1] * n
  return [-side.half + along(i) * by, side.half + along(j) * by]
}
const face = (s: Shape, side: Side) => s.stand(side.x, FLOOR, side.z, side.turn)

/** A row of round tiles down a slope from (w1, v1) above to (w0, v0) at its foot. */
function tiled(s: Shape, side: Side, i: number, w0: number, v0: number, w1: number, v1: number, courses: number) {
  const pitch = small ? 0.36 : 0.235, foot = ends(side, w0), head = ends(side, w1), n = Math.round((foot[1] - foot[0]) / pitch), wide = (foot[1] - foot[0]) / n, r = wide * 0.36, slope = (v1 - v0) / (w0 - w1), l = Math.hypot(1, slope), up: P3 = [0, 1 / l, slope / l]
  const arc: Spot[] = small ? [[-1, 0], [0, 1], [1, 0]] : [[-1, 0], [-0.5, 0.8], [0.5, 0.8], [1, 0]]
  for (let k = 0; k < n; k++) {
    const u = foot[0] + (k + 0.5) * wide
    for (let c = 0; c < courses; c++) {
      const a = w0 + ((w1 - w0) * c) / courses, b = w0 + ((w1 - w0) * (c + 1.12)) / courses, last = Math.max(b, w1), t = Math.min(1, u < head[0] ? (u - foot[0]) / (head[0] - foot[0] || 1) : u > head[1] ? (foot[1] - u) / (foot[1] - head[1] || 1) : 1), stop = w0 + (w1 - w0) * t
      if (stop > a - 0.05) break
      const to = Math.max(last, stop), what = some(k * 7.1 + c * 3.7 + i * 91), lift = 0.035
      const at = (w: number, [x, y]: Spot, more: number): P3 => [u + x * r, v0 + (w0 - w) * slope + (y * r + more) * up[1], w + (y * r + more) * up[2]]
      const rows = [[a, lift], [to, 0]].map(([w, more]) => arc.map((p) => s.corner(at(w, p, more), [p[0] * 0.9, up[1] * Math.max(p[1], 0.25), up[2] * Math.max(p[1], 0.25)], what)))
      for (let j = 0; j + 1 < arc.length; j++) s.idx.push(rows[0][j + 1], rows[0][j], rows[1][j], rows[0][j + 1], rows[1][j], rows[1][j + 1])
      if (!c) s.flat([...arc].map((p) => at(a, p, lift)).reverse(), DARK, true)
    }
  }
}

const SHAFT: Spot[] = small
  ? [[0.17, 0.12], [0.13, 0.26], [0.105, 0.42], [0.105, 1.28], [0.135, 1.34], [0.085, 1.46], [0.076, 4.22], [0.1, 4.27], [0.085, 4.42], [0.17, 4.74]]
  : [[0.17, 0.12], [0.175, 0.17], [0.15, 0.21], [0.125, 0.24], [0.125, 0.29], [0.142, 0.33], [0.125, 0.37], [0.105, 0.41], [0.105, 1.24], [0.12, 1.27], [0.137, 1.31], [0.137, 1.35], [0.1, 1.39], [0.086, 1.46], [0.076, 4.2], [0.1, 4.23], [0.1, 4.28], [0.082, 4.31], [0.085, 4.45], [0.115, 4.6], [0.17, 4.74]]
const POLE: Spot[] = small
  ? [[0.045, 0], [0.034, 0.7], [0.055, 0.76], [0.026, 0.84], [0.026, 1.2], [0.05, 1.28], [0, 1.52]]
  : [[0.06, 0], [0.036, 0.06], [0.034, 0.62], [0.058, 0.66], [0.058, 0.72], [0.03, 0.76], [0.026, 1.12], [0.05, 1.16], [0.05, 1.2], [0.022, 1.24], [0.044, 1.33], [0.02, 1.43], [0, 1.56]]
/** One column, and the pole that goes on over it past the louvres. */
function column(s: Shape, u: number, w: number) {
  s.box(u - 0.19, -0.02, w - 0.19, u + 0.19, 0.12, w + 0.19, IRON, 'b').lathe(SHAFT, 10, IRON, u, w)
  s.box(u - 0.2, 4.74, w - 0.2, u + 0.2, 4.82, w + 0.2, IRON).box(u - 0.09, 4.82, w - 0.09, u + 0.09, EAVES, w + 0.09, IRON, 'tb')
  // Leaves of the capital, in two rows, their tips bent over.
  if (!small) for (const [low, r, high, many, off] of [[4.3, 0.09, 0.2, 6, 0], [4.42, 0.1, 0.27, 6, 0.5]]) for (let k = 0; k < many; k++) {
    const a = ((k + off) / many) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), at = (side: number, out: number, v: number): P3 => [u + c * out - n * side, v, w + n * out + c * side]
    s.flat([at(0.04, r, low), at(-0.04, r, low), at(-0.045, r + 0.05, low + high * 0.7), at(0, r + 0.12, low + high), at(0.045, r + 0.05, low + high * 0.7)], IRON, true)
  }
}
/** A disc with a rim on the front of the eaves. */
function rosette(s: Shape, u: number, v: number, w: number) {
  const n = small ? 8 : 14, round = (r: number, out: number): P3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r, w + out] })
  const outer = round(0.2, 0), mid = round(0.18, 0.09), rim = round(0.13, 0.09), deep = round(0.12, 0.03)
  for (const [a, b] of [[outer, mid], [mid, rim], [rim, deep]]) for (let i = 0; i < n; i++) { const j = (i + 1) % n; s.flat([a[i], a[j], b[j], b[i]], IRON) }
  s.flat(deep, DARK)
  if (!small) s.flat(round(0.06, 0.07), IRON)
}
/** What holds up the eaves on both sides of a column: a quarter of a ring, a smaller ring in its corner. */
function brackets(s: Shape, u0: number, u1: number, w: number) {
  for (const [u, e] of [[u0, 1], [u1, -1]]) {
    const n = small ? 3 : 6, r = 0.62
    s.tube(Array.from({ length: n + 1 }, (_, i): P3 => { const a = (i / n) * (Math.PI / 2); return [u + e * (0.09 + r - Math.cos(a) * r), EAVES - 0.12 - r + Math.sin(a) * r, w] }), 0.028, IRON, 5)
    if (!small) s.tube(Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * Math.PI * 2; return [u + e * 0.26 + Math.cos(a) * 0.1, EAVES - 0.28 + Math.sin(a) * 0.1, w] }), 0.017, IRON, 4)
  }
}

const NAME: [string, number, number][] = [['MERCADO', 7.62, 0.21], ['DE', 7.42, 0.12], ['SAN MIGUEL', 7.12, 0.21]]
/** The plate with the name between garlands, hung in a frame over a bay. */
function crest(s: Shape, u0: number, u1: number) {
  const m = (u0 + u1) / 2, w = 0.34, h = (u1 - u0) / 2, tall = POLE.map(([r, v]): Spot => [r * 1.25, 5.62 + v * 2.02])
  for (const u of [u0, u1]) s.lathe(tall, 8, IRON, u, w)
  for (const u of [m - h * 0.62, m + h * 0.62]) s.lathe([[0.03, 5.62], [0.024, 8.0], [0.045, 8.05], [0.02, 8.12], [0, 8.26]], 6, IRON, u, w)
  for (const v of [7.02, 7.98]) s.tube([[u0, v, w], [u1, v, w]], 0.024, IRON, 5)
  const plate: Spot[] = [[-0.86, -0.32], [-0.6, -0.36], [-0.42, -0.6], [-0.2, -0.5], [0.2, -0.5], [0.42, -0.6], [0.6, -0.36], [0.86, -0.32], [0.8, 0.02], [0.86, 0.36], [0.52, 0.44], [0.3, 0.62], [-0.3, 0.62], [-0.52, 0.44], [-0.86, 0.36], [-0.8, 0.02]]
  const at = (out: number) => [[0, 0] as Spot, ...plate, plate[0]].map(([a, b]): P3 => [m + a, 7.42 + b, w + out])
  s.flat(at(0.1), PLATE).flat(at(0.06).reverse(), PLATE)
  const front = at(0.1), back = at(0.06)
  for (let i = 1; i + 1 < front.length; i++) s.flat([back[i], back[i + 1], front[i + 1], front[i]], IRON)
  for (const [line, v, high] of NAME) write(s, line, m, v, w + 0.105, high, high * 0.15, LETTER)
  // The arms of the city over it, and leaves in a wave to both sides.
  s.box(m - 0.17, 8.02, w - 0.02, m + 0.17, 8.4, w + 0.05, PLATE).box(m - 0.21, 8.4, w - 0.03, m + 0.21, 8.46, w + 0.07, IRON)
  for (const e of [-1, 1]) {
    const wave = Array.from({ length: small ? 8 : 16 }, (_, i): P3 => { const t = i / (small ? 7 : 15); return [m + e * (0.92 + t * (h - 1.1)), 7.5 + Math.sin(t * 5.4) * 0.3, w + 0.02] })
    s.tube(wave, 0.022, IRON, 4)
    wave.forEach(([u, v, d], i) => { for (const o of [-1, 1]) { const a = 0.13 + 0.03 * Math.sin(i * 5.1), b = i * 0.7 + (o > 0 ? 1.1 : -1.5); s.flat([[u, v, d], [u + Math.cos(b - 0.5) * a * 0.7, v + Math.sin(b - 0.5) * a * 0.7, d + 0.03], [u + Math.cos(b) * a * 1.25, v + Math.sin(b) * a * 1.25, d + 0.01], [u + Math.cos(b + 0.5) * a * 0.7, v + Math.sin(b + 0.5) * a * 0.7, d + 0.03]], IRON, true) } })
    s.tube([[m + e * 0.2, 8.1, w], [m + e * 0.45, 8.3, w], [m + e * 0.75, 8.14, w], [m + e * 0.95, 8.02, w]], 0.03, IRON, 4)
  }
}
/** Between which columns a plate hangs: over the doors, in the south over two bays of glass. */
export const PLATES = SIDES.map((side, i) => (i === 3 ? [4, 10] : side.doors))

/** The frame from the plinth to the crest; ground: how high the street lies at a place. */
export function frame(s: Shape, ground: (x: number, z: number) => number) {
  s.stand(0, FLOOR, 0)
  run(s, RING, [[0.3, -2.4], [0.3, -0.24], [0.37, -0.21], [0.37, -0.03], [0.34, 0], [-1.1, 0]], GRANITE)
  run(s, RING, [[-0.42, EAVES], [-0.42, EAVES - 0.16], [-0.02, EAVES - 0.16], [0.02, EAVES - 0.06], [0.2, EAVES - 0.02], [0.2, EAVES + 0.1], [0.28, EAVES + 0.14], [0.28, EAVES + 0.24], [0.5, EAVES + 0.27], [0.5, EAVES + 0.31]], IRON)
  run(s, RING, [[0.5, EAVES + 0.31], [0.04, EAVES + 0.56]], ROOF); run(s, RING, [[0.04, EAVES + 0.5], [0.04, TILES - 0.03], [0.4, TILES - 0.03], [0.4, TILES]], DARK)
  run(s, RING, [[0.4, TILES], [-1.5, CREST], [-1.62, CREST], [-1.62, CREST - 0.5], [-2.4, CREST - 0.5]], ROOF)
  // Boards that let the air out and keep the rain off.
  const boards = small ? 4 : 8
  for (let k = 0; k < boards; k++) { const v = EAVES + 0.62 + ((k + 0.6) * (TILES - EAVES - 0.72)) / boards; run(s, RING, [[0.04, v - 0.02], [0.17, v - 0.07], [0.17, v - 0.045], [0.04, v + 0.02]], IRON) }
  SIDES.forEach((side, i) => {
    const { columns, doors } = side, w = -SET; face(s, side)
    tiled(s, side, i, 0.52, EAVES + 0.32, 0.05, EAVES + 0.58, 1); tiled(s, side, i + 7, 0.44, TILES, -1.46, CREST, small ? 1 : 3)
    columns.forEach((u, k) => {
      const corner = k === 0 || k === columns.length - 1, at = corner ? u + (k ? -SET : SET) : u
      if (k + 1 < columns.length) column(s, at, w)
      if (!corner || side.half > 3) rosette(s, corner ? u + (k ? 0.02 : -0.02) : u, EAVES + 0.05, 0.22)
      if (k + 1 < columns.length && !PLATES[i].some((d) => d === k || d === k - 1)) s.lathe(POLE.map(([r, v]) => [r, EAVES + 0.27 + v]), 7, IRON, corner ? u - 0.2 : u, 0.36)
    })
    for (let k = 0; k + 1 < columns.length; k++) {
      const u0 = columns[k] + (k ? 0 : SET), u1 = columns[k + 1] - (k + 2 < columns.length ? 0 : SET)
      brackets(s, u0, u1, w)
      // A tendril in waves along the beam, from one disc to the next, with a leaf in every wave.
      if (!small) {
        const a = u0 + 0.28, b = u1 - 0.28, n = Math.round((b - a) / 0.09), wave = Array.from({ length: n + 1 }, (_, i): P3 => [a + ((b - a) * i) / n, EAVES + 0.04 + Math.sin((i * Math.PI) / 3) * 0.035, 0.215])
        if (n > 5) { s.tube(wave, 0.009, IRON, 4); for (let i = 1; i < n; i += 3) { const [x, y, z] = wave[i], e = Math.floor(i / 3) % 2 ? 1 : -1; s.flat([[x, y, z], [x + 0.03, y - e * 0.03, z + 0.012], [x + 0.075, y - e * 0.035, z], [x + 0.035, y - e * 0.006, z + 0.012]], IRON, true) } }
      }
      if (!doors.includes(k)) for (const v of [0.42, 0.78, 1.12]) s.tube([[u0 + 0.09, v, w], [u1 - 0.09, v, w]], v > 1 ? 0.03 : 0.022, IRON, 5)
    }
    for (const k of PLATES[i]) crest(s, columns[k], columns[k + 1])
    // Steps from the street up to the doors.
    for (const k of doors) {
      const m = (columns[k] + columns[k + 1]) / 2, [x, , z] = s.place([m, 0, 1.4]), drop = FLOOR - ground(x, z), n = Math.max(1, Math.round(drop / 0.17)), rise = drop / n
      for (let j = 1; j < n; j++) s.box(m - 2.25, -drop - 0.4, 0.3, m + 2.25, -j * rise, 0.37 + j * 0.33, GRANITE, 'kb')
    }
    crown(s, side)
  })
}
/** Leaves of clay along the upper edge of the tiles, a point after every five. */
function crown(s: Shape, side: Side) {
  const o = -1.55, [a, b] = ends(side, o), n = Math.round((b - a) / (small ? 0.5 : 0.34)), leaf: Spot[] = [[-0.13, 0], [-0.1, 0.09], [-0.16, 0.17], [-0.06, 0.21], [0, 0.34], [0.06, 0.21], [0.16, 0.17], [0.1, 0.09], [0.13, 0]], clay = TILE[1]
  s.tube([[a, CREST + 0.02, o], [b, CREST + 0.02, o]], 0.07, TILE[2], 6)
  for (let k = 0; k < n; k++) {
    const u = a + ((k + 0.5) * (b - a)) / n
    if (k % 5 === 2) s.lathe(small ? [[0.06, CREST], [0.03, CREST + 0.3], [0.07, CREST + 0.42], [0, CREST + 0.78]] : [[0.07, CREST], [0.035, CREST + 0.12], [0.03, CREST + 0.3], [0.075, CREST + 0.36], [0.075, CREST + 0.42], [0.028, CREST + 0.5], [0.05, CREST + 0.6], [0, CREST + 0.8]], 7, clay, u, o)
    else s.flat([[0, 0.05] as Spot, ...leaf].map(([x, y]): P3 => [u + x * (small ? 1.4 : 1), CREST + 0.05 + y, o]), TILE[(k * 3) % 4], true)
  }
}

/** Panes behind the columns, from the floor to the ceiling, on thin posts, and the doors. */
export function glazing(s: Shape): P3[][] {
  const out: P3[][] = [], back = -SET - GLASS, top = EAVES + 0.08, bar = 2.62
  for (const side of SIDES) {
    face(s, side)
    const { columns, doors } = side, [a, b] = ends(side, back), pane = (u0: number, v0: number, u1: number, v1: number) => out.push(([[u0, v0, back], [u1, v0, back], [u1, v1, back], [u0, v1, back]] as P3[]).map((p) => s.place(p)))
    s.box(a, 0, back - 0.05, b, 0.1, back + 0.05, STEEL, 'b').box(a, top, back - 0.04, b, top + 0.09, back + 0.04, STEEL).box(a, bar - 0.025, back - 0.03, b, bar + 0.025, back + 0.03, STEEL, 'lr')
    s.box(a - 0.05, 0, back - 0.05, a + 0.05, top, back + 0.05, STEEL, 'tb')
    for (let k = 0; k + 1 < columns.length; k++) {
      const u0 = Math.max(columns[k], a), u1 = Math.min(columns[k + 1], b), door = doors.includes(k), n = door ? 4 : side.half < 3 ? 1 : 2, on = (j: number) => u0 + ((u1 - u0) * j) / n
      for (let j = 0; j < n; j++) {
        if (j || k) s.box(on(j) - 0.03, 0.1, back - 0.055, on(j) + 0.03, top, back + 0.055, STEEL, 'tb')
        pane(on(j), 0.1, on(j + 1), bar); pane(on(j), bar, on(j + 1), top)
      }
      if (!door) continue
      // Two leaves in the middle, with long handles; over them, between the columns, the name on a dark board.
      const m = (u0 + u1) / 2
      for (const e of [-1, 1]) { s.tube([[m + e * 0.09, 0.8, back + 0.08], [m + e * 0.09, 1.7, back + 0.08]], 0.018, STEEL, 6); s.box(m + e * 0.52 - 0.5, 0.1, back - 0.02, m + e * 0.52 + 0.5, 0.24, back + 0.02, STEEL, 'b') }
      s.box(u0 + 0.12, 2.64, -0.52, u1 - 0.12, 2.98, -0.42, WHITE).box(u0 + 0.5, 2.62, -0.54, u1 - 0.5, 3, -0.4, BOARD)
      write(s, 'MERCADO DE SAN MIGUEL', m, 2.73, -0.395, 0.17, 0.026, LETTER)
    }
  }
  return out
}
