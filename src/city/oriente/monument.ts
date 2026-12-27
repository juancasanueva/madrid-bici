/**
 * The monument to Felipe IV: a horse of bronze on its hind legs, on a white pedestal over red stone, two river gods of marble that pour
 * their urns into shell bowls, four lions of bronze on blocks of granite, a platform with steps and railings between two halves of a basin.
 */
import { fall, type Jet } from '../jets'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Paint, type Shape } from '../shape'
import { write } from '../strokes'
import { fence, turned, type Spot, type Thing } from '../thing'
import type { Figure } from './figures'
import { ORIGIN, OVAL } from './places'

/** In the evening lamps at its foot and in the basins shine up at it; steps, piers and the wall round the water lie outside them. */
export const GRANITE = lit(paint([0.36, 0.352, 0.33], 'blocks', { rough: 0.78 })), PALE = paint([0.52, 0.5, 0.45], 'stone', { rough: 0.72 })
const STEP = paint([0.5, 0.485, 0.445], 'stone', { rough: 0.7 }), CAP = lit(STEP), FLOOR = paint([0.44, 0.425, 0.39], 'stone', { rough: 0.75 })
const PIER = paint([0.72, 0.705, 0.665], 'stone', { rough: 0.6 }), WHITE = lit(PIER), RED = lit(paint([0.47, 0.27, 0.17], 'stone', { rough: 0.85 })), SHELL = lit(paint([0.58, 0.49, 0.35], 'stone', { rough: 0.55 })), DAMP = lit(paint([0.4, 0.33, 0.225], 'stone', { rough: 0.35 }))
const IRON = paint([0.022, 0.024, 0.024], 'plain', { rough: 0.5, metal: 0.5 }), POOL = paint([0.016, 0.034, 0.03], 'water', { rough: 0.08 }), LETTERS = paint([0.035, 0.034, 0.03], 'plain', { rough: 0.6, metal: 0.4 }), JOINT = paint([0.2, 0.19, 0.165], 'plain', { rough: 0.95 })

/** The water of the great basin lies so high over the pavement, see tools/city/build.py. */
export const WATER = 0.25
/** Half as wide and long as the platform with its walls, and how high one stands on it. */
export const DECK = { u: 4.5, w: 9.3, high: 0.95 }
/** The four blocks with the lions, on each side of the bowls: from and to along the front, how far the front stands out, how high. */
const WING = { from: 1.4, to: 3.4, back: 2.6, front: 4.65, high: 3 }
/** The block in the middle, the ledge with the river god, and the red stone above. */
const CORE = { wide: 1.45, front: 3, high: 3.6 }, LEDGE = { wide: 1.1, front: 2.85, high: 4 }, REDS = 4.85
/** The white pedestal: half as wide and deep, and how high the horse stands. */
const SHAFT = { u: 1.3, w: 0.86 }, TOP = 7.8
/** The shell bowls: how far before the middle, and of the lower and the upper one how wide and how high their rims are. */
const BOWL = { at: 4.85, low: { r: 1.9, rim: 1.02, pool: 0.95 }, high: { r: 1.43, rim: 2.38, pool: 2.31 } }
/** Quarter turns: to the south, the palace, the north, the opera. */
const SOUTH = 0, PALACE = 1, NORTH = 2, OPERA = 3
const facing = (side: number) => ORIGIN.turn + (side * Math.PI) / 2
/** A place before one side of the monument, on the map. */
const before = (side: number, u: number, w: number): Spot => turned({ ...ORIGIN, turn: facing(side) }, u, w)

/** Goes round an oblong: metres out from its sides, and up. */
function moulded(s: Shape, hu: number, hw: number, line: [number, number][], what: Paint) {
  for (let i = 0; i + 1 < line.length; i++) {
    const at = ([o, v]: [number, number], u: number, w: number): P3 => [u * (hu + o), v, w * (hw + o)], [a, b] = [line[i], line[i + 1]]
    for (const [u0, w0, u1, w1] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) s.flat([at(a, u0, w0), at(a, u1, w1), at(b, u1, w1), at(b, u0, w0)], what)
  }
}
/** An oblong with worn corners, one ring of it. */
function worn(hu: number, hw: number, v: number, r: number): P3[] {
  return ([[1, -1], [-1, -1], [-1, 1], [1, 1]] as const).flatMap(([a, b], k) => Array.from({ length: 6 }, (_, i): P3 => { const t = ((k + i / 5) * Math.PI) / 2; return [a * (hu - r) + r * Math.cos(t), v, b * (hw - r) - r * Math.sin(t)] }))
}
/** A round wall of lobes: how many, and rings of [metres from the axis, height, how far the lobes stand out]. */
function lobes(s: Shape, many: number, rings: [number, number, number][], what: Paint, w: number) {
  const n = many * 4
  s.skin(rings.map(([r, v, out]) => Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2, d = r + out * Math.abs(Math.sin((i / 4) * Math.PI)); return [Math.cos(a) * d, v, w - Math.sin(a) * d] })), what)
}

/** The low wall round one half of the basin: a step, a hollow, and a broad round top one can sit on. */
const RIM: [number, number][] = [[-0.36, -0.1], [-0.36, 0.44], [-0.3, 0.52], [-0.16, 0.56], [0.16, 0.56], [0.3, 0.52], [0.36, 0.44], [0.34, 0.37], [0.24, 0.33], [0.24, 0.16], [0.38, 0.12], [0.38, -0.1]]
/** The middle of that wall, from the platform to the platform. side: 1 to the opera, -1 to the palace. */
export function rim(side: number, steps = 56): Spot[] {
  const end = Math.acos(DECK.u / OVAL.u)
  return Array.from({ length: steps + 1 }, (_, i) => { const a = (i / steps - 0.5) * 2 * end; return [side * OVAL.u * Math.cos(a), side * OVAL.w * Math.sin(a)] })
}

/** One bay of the railing: a loop that hangs from the rail like a U, a smaller one inside, a ball where it touches the stone. */
function railing(s: Shape, from: number, to: number, w: number, v: number) {
  const n = Math.max(1, Math.round((to - from) / 0.5)), step = (to - from) / n, high = 0.92
  s.bar([from, v + high, w], [to, v + high, w], 0.055, 0.02, IRON).bar([from, v + 0.72, w], [to, v + 0.72, w], 0.016, 0.022, IRON).bar([from, v + 0.16, w], [to, v + 0.16, w], 0.016, 0.022, IRON)
  const loop = (m: number, r: number, low: number, high_: number) => s.tube([[m - r, high_, w], [m - r, low + r, w], ...[1, 2, 3].map((k): P3 => { const a = Math.PI + (k * Math.PI) / 4; return [m + Math.cos(a) * r, low + r + Math.sin(a) * r, w] }), [m + r, low + r, w], [m + r, high_, w]], 0.009, IRON, 4)
  for (let i = 0; i < n; i++) {
    const m = from + (i + 0.5) * step
    loop(m, 0.13, v + 0.055, v + 0.72)
    loop(m, 0.05, v + 0.3, v + 0.72)
    s.lathe([[0, v], [0.026, v + 0.026], [0, v + 0.055]], 6, IRON, m, w)
    s.bar([m + step / 2, v, w], [m + step / 2, v + high, w], 0.018, 0.018, IRON, [0, 0, 1])
  }
  s.bar([from, v, w], [from, v + high, w], 0.02, 0.02, IRON, [0, 0, 1])
}

/** The platform: walls of granite down into the water, a floor of slabs, steps at both ends, piers and railings. */
function deck(s: Shape, side: (k: number) => void) {
  const { u, w, high } = DECK
  for (const k of [PALACE, OPERA]) {
    side(k)
    for (const m of [-1, 1]) {
      // Wall and coping end inside the pier.
      const [a, b] = m > 0 ? [WING.to, w - 0.3] : [0.3 - w, -WING.to]
      s.flat([[a, -0.3, u], [b, -0.3, u], [b, high, u], [a, high, u]], GRANITE)
      s.box(a, high, u - 0.44, b, high + 0.12, u + 0.05, CAP)
      const [r0, r1] = m > 0 ? [WING.to + 0.12, w - 0.56] : [-w + 0.56, -WING.to - 0.12]
      railing(s, r0, r1, u - 0.2, high + 0.12)
      // A pier where the railing ends, white, with a flat roof.
      const p = m * (w - 0.28)
      s.box(p - 0.29, -0.2, u - 0.53, p + 0.29, 0.2, u + 0.07, STEP).box(p - 0.25, 0.2, u - 0.49, p + 0.25, high + 1.05, u + 0.03, PIER, 'b').box(p - 0.31, high + 1.05, u - 0.55, p + 0.31, high + 1.16, u + 0.09, PIER)
      s.flat([[p - 0.31, high + 1.16, u + 0.09], [p + 0.31, high + 1.16, u + 0.09], [p, high + 1.24, u - 0.23]], PIER).flat([[p + 0.31, high + 1.16, u - 0.55], [p - 0.31, high + 1.16, u - 0.55], [p, high + 1.24, u - 0.23]], PIER)
      s.flat([[p + 0.31, high + 1.16, u + 0.09], [p + 0.31, high + 1.16, u - 0.55], [p, high + 1.24, u - 0.23]], PIER).flat([[p - 0.31, high + 1.16, u - 0.55], [p - 0.31, high + 1.16, u + 0.09], [p, high + 1.24, u - 0.23]], PIER)
      // A long bench without a back, on two feet.
      const [c, d] = m > 0 ? [5, 7.4] : [-7.4, -5]
      s.box(c, high + 0.38, u - 1.35, d, high + 0.5, u - 0.85, PALE)
      for (const f of [c + 0.35, d - 0.35]) s.box(f - 0.13, high, u - 1.3, f + 0.13, high + 0.38, u - 0.9, PALE, 'tb')
    }
  }
  for (const k of [SOUTH, NORTH]) {
    side(k)
    const n = 5, rise = high / n, tread = 0.34
    for (let i = 1; i < n; i++) s.box(-u + 0.06, -0.2, w, u - 0.06, high - rise * i, w + tread * i, STEP, 'bk')
    s.flat([[-u, high - rise, w], [u, high - rise, w], [u, high, w], [-u, high, w]], STEP)
    s.flat([[-u, high, w], [u, high, w], [u, high, 2.4], [-u, high, 2.4]], FLOOR)
  }
}

/** The blocks with the lions, the block in the middle with its shoulders, the ledge, the red stone. */
function blocks(s: Shape, side: (k: number) => void) {
  const { from, to, back, front, high } = WING, cap = 0.09
  for (const k of [PALACE, OPERA]) {
    side(k)
    for (const m of [-1, 1]) {
      const [a, b] = m > 0 ? [from, to] : [-to, -from]
      s.box(a, 1.55, back, b, high - cap, front, GRANITE, 'tb').box(a - 0.015, high - cap, back - 0.02, b + 0.015, high, front + 0.02, CAP, 'b')
      // The foot stands out a hand and slopes back.
      const [a1, b1] = m > 0 ? [from, to + 0.1] : [-to - 0.1, -from]
      s.box(a1, -0.3, back - 0.1, b1, 1.45, front + 0.1, GRANITE, 'tb')
      s.flat([[a1, 1.45, front + 0.1], [b1, 1.45, front + 0.1], [b, 1.55, front], [a, 1.55, front]], CAP)
      if (m > 0) s.flat([[b1, 1.45, front + 0.1], [b1, 1.45, back - 0.1], [b, 1.55, back], [b, 1.55, front]], CAP); else s.flat([[a1, 1.45, back - 0.1], [a1, 1.45, front + 0.1], [a, 1.55, front], [a, 1.55, back]], CAP)
      s.flat([[b1, 1.45, back - 0.1], [a1, 1.45, back - 0.1], [a, 1.55, back], [b, 1.55, back]], CAP)
    }
    s.box(-CORE.wide, -0.3, 0, CORE.wide, CORE.high, CORE.front, GRANITE, 'bk')
    s.box(-LEDGE.wide, CORE.high, 0, LEDGE.wide, LEDGE.high, LEDGE.front, GRANITE, 'bk')
    // Between the blocks the water of the basin goes on, under the bowls.
    s.flat([[-from, WATER, DECK.u + 0.02], [from, WATER, DECK.u + 0.02], [from, WATER, CORE.front], [-from, WATER, CORE.front]], POOL)
  }
  for (const k of [SOUTH, NORTH]) {
    side(k)
    s.box(-1.9, DECK.high, 0, 1.9, 1.5, 2.95, GRANITE, 'bk').box(-1.75, 1.5, 0, 1.75, 3.2, 2.75, GRANITE, 'bk').box(-1.2, 3.2, 0, 1.2, CORE.high, 2.6, GRANITE, 'bk')
  }
  side(SOUTH)
  s.skin([[1.76, 1.21, CORE.high, 0.05], [1.73, 1.18, 4.1, 0.08], [1.68, 1.13, 4.5, 0.12], [1.62, 1.08, 4.72, 0.16], [1.54, 1.02, REDS - 0.03, 0.2], [1.47, 0.97, REDS, 0.2]].map(([a, b, v, r]) => worn(a, b, v, r)), RED)
}

const EAST = ['PARA GLORIA DE LAS ARTES', 'Y ORNATO DE LA CAPITAL', 'ERIGIÓ', 'ISABEL SEGUNDA', 'ESTE MONUMENTO'], WEST = ['REINANDO', 'ISABEL SEGUNDA', 'DE BORBÓN', 'AÑO DE', '1844']

/** The white pedestal: a bundle of laurel round its foot, frames for the pictures, a cornice with teeth. */
function pedestal(s: Shape, side: (k: number) => void) {
  const { u, w } = SHAFT
  side(SOUTH)
  moulded(s, u, w, [[0.17, REDS], [0.17, 4.96], [0.13, 4.98], [0.05, 5.0], [0.05, 5.12], [0.02, 5.15], [0, 5.2], [0, 6.95], [0.025, 6.97], [0.025, 7.01], [0, 7.03], [0, 7.32], [0.05, 7.35], [0.05, 7.42], [0.17, 7.46], [0.22, 7.48], [0.22, 7.56], [0.26, 7.58], [0.27, 7.63], [0, 7.66]], WHITE)
  moulded(s, u, w, [[-0.12, 7.65], [-0.12, TOP]], WHITE)
  s.flat([[-u + 0.12, TOP, w - 0.12], [u - 0.12, TOP, w - 0.12], [u - 0.12, TOP, -w + 0.12], [-u + 0.12, TOP, -w + 0.12]], WHITE)
  for (const k of [SOUTH, PALACE, NORTH, OPERA]) {
    side(k)
    const [half, out] = k % 2 ? [w, u] : [u, w], n = Math.round((half * 2) / 0.11)
    // The bundle is tied every so often, crosswise.
    s.tube([[-half - 0.06, 5.055, out + 0.085], [half + 0.06, 5.055, out + 0.085]], 0.052, WHITE, 8)
    for (let i = 0; i <= 4; i++) { const m = -half + (half * i) / 2; for (const d of [-0.035, 0.035]) s.tube([[m - d, 5.0, out + 0.1], [m - d * 0.3, 5.05, out + 0.146], [m + d * 0.3, 5.07, out + 0.146], [m + d, 5.108, out + 0.1]], 0.011, WHITE, 4) }
    for (let i = 0; i < n; i++) { const m = -half - 0.03 + ((half * 2 + 0.06) * (i + 0.5)) / n; s.box(m - 0.034, 7.425, out + 0.04, m + 0.034, 7.468, out + 0.115, WHITE, 'k') }
    const [fu, f0, f1] = k % 2 ? [0.58, 5.42, 6.78] : [0.93, 5.46, 6.72]
    const frame: [P3, P3][] = [[[-fu, f0, out], [fu, f0, out]], [[-fu, f1, out], [fu, f1, out]], [[-fu, f0, out], [-fu, f1, out]], [[fu, f0, out], [fu, f1, out]]]
    for (const [a, b] of frame) s.bar(a, b, 0.05, 0.05, WHITE, [0, 0, 1], true)
    if (k % 2) (k === OPERA ? EAST : WEST).forEach((line, i, all) => { const high = k === OPERA ? 0.058 : 0.095, next = k === OPERA ? 0.2 : 0.23; write(s, line, 0, 6.02 + ((all.length - 1) / 2 - i) * next, out, high, high * 0.17, LETTERS) })
  }
}

/** Two shells, one over the other, on drums; the lower one has a rim like a rope of fruit. */
function bowls(s: Shape) {
  const w = BOWL.at, turn = (line: [number, number][], what: Paint, n = 40) => s.lathe(line, n, what, 0, w)
  turn([[1.2, -0.1], [1.2, 0.3], [1.13, 0.34], [1.05, 0.38], [1.05, 0.46], [0.9, 0.5], [0.88, 0.57], [1.12, 0.61], [1.45, 0.71], [1.72, 0.82]], DAMP)
  lobes(s, 52, [[1.72, 0.81, 0], [1.8, 0.83, 0.03], [1.84, 0.89, 0.06], [1.84, 0.95, 0.06], [1.79, 1.0, 0.045], [1.7, BOWL.low.rim, 0.02], [1.64, 1.0, 0], [1.6, 0.88, 0]], SHELL, w)
  turn([[1.63, BOWL.low.pool], [0, BOWL.low.pool]], POOL)
  turn([[0.74, 0.9], [0.74, 1.04], [0.66, 1.08], [0.63, 1.11], [0.63, 1.2]], SHELL)
  lobes(s, 26, [[0.6, 1.19, 0], [0.62, 1.21, 0.035], [0.62, 1.4, 0.035], [0.6, 1.42, 0]], SHELL, w)
  turn([[0.63, 1.42], [0.63, 1.5], [0.52, 1.55], [0.5, 1.6], [0.52, 1.65]], SHELL)
  lobes(s, 30, [[0.52, 1.65, 0], [0.74, 1.68, 0.03], [0.92, 1.75, 0.05], [1.0, 1.85, 0.06], [0.98, 1.93, 0.045], [0.94, 1.96, 0]], SHELL, w)
  turn([[0.93, 1.96], [0.99, 1.98], [0.99, 2.02], [1.08, 2.1], [1.24, 2.21], [1.38, 2.27], [BOWL.high.r, 2.3], [BOWL.high.r, 2.35], [1.4, BOWL.high.rim], [1.34, BOWL.high.rim], [1.3, 2.34], [1.28, 2.2]], SHELL, 56)
  turn([[1.31, BOWL.high.pool], [0, BOWL.high.pool]], POOL)
}

/** The water on one side: out of the urn, out of the mouth of the mask, over the rims of both shells. */
export function water(k: number, foot: number): Jet[] {
  const at = (u: number, v: number, w: number): [number, number, number] => { const [x, z] = before(k, u, w); return [x, foot + v, z] }, out: Jet[] = []
  for (const d of [-0.03, 0.03]) out.push(fall(at(-0.3 + d, LEDGE.high + 0.4, 2.85), at(0.12 + d * 2, BOWL.high.pool, 4.35), 0.9))
  for (const m of [-1, 1]) out.push(fall(at(m * 0.05, 2.95, CORE.front + 0.32), at(m * 0.3, BOWL.high.pool, CORE.front + 0.62), 0.35))
  const curtain = (many: number, reach: number, r: number, from: number, to: number, share: number) => { for (let i = 0; i < many; i++) { const a = ((i + 0.5) / many - 0.5) * 2 * reach + Math.sin(i * 7.3) * 0.02, s = Math.sin(a), c = Math.cos(a); out.push(fall(at(s * r, from, BOWL.at + c * r), at(s * (r + 0.09), to, BOWL.at + c * (r + 0.09)), share * (0.4 + 0.6 * Math.sin(i * 12.9) ** 2), true)) } }
  curtain(64, 2.1, BOWL.high.r + 0.01, 2.33, BOWL.low.pool, 0.42)
  curtain(84, 1.75, BOWL.low.r + 0.01, 0.92, WATER, 0.3)
  return out
}

/** The rim, built of blocks as long as a man is high, with a dark joint after each. */
function border(s: Shape, side: number) {
  const n = 19, steps = 4, line = rim(side, n * steps)
  s.drawn(line, line.map(() => 0), RIM, PALE)
  for (let i = steps; i < line.length - 1; i += steps) {
    const [a, b, c] = [line[i - 1], line[i], line[i + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), t = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]
    // To the left of the line, as `drawn` has it.
    const at = ([o, v]: [number, number], d: number): P3 => { const off = o + Math.sign(o) * 0.003; return [b[0] - t[1] * off + t[0] * d, v + 0.003, b[1] + t[0] * off + t[1] * d] }
    for (let k = 0; k + 1 < RIM.length; k++) s.flat([at(RIM[k], -0.007), at(RIM[k + 1], -0.007), at(RIM[k + 1], 0.007), at(RIM[k], 0.007)], JOINT)
  }
}

const HALVES = [1, -1].map((side) => rim(side)), EDGE: Spot[] = [[-DECK.u, -DECK.w - 1.3], [DECK.u, -DECK.w - 1.3], [DECK.u, DECK.w + 1.3], [-DECK.u, DECK.w + 1.3]]
const onMap = (line: Spot[]) => line.map(([u, w]) => turned(ORIGIN, u, w))

export const monument: Thing = {
  name: 'Felipe IV',
  holes: [], lamps: [],
  shut: [...HALVES, EDGE].map(onMap),
  posts: [...HALVES.flatMap((line) => fence(onMap(line), 0.42)), ...fence(onMap(EDGE), 0.42, true)],
  room: [{ x: ORIGIN.x, z: ORIGIN.z, r: 15 }],
  build(s, ground) {
    const foot = ground(ORIGIN.x, ORIGIN.z), side = (k: number) => void s.stand(ORIGIN.x, foot, ORIGIN.z, facing(k))
    side(SOUTH)
    border(s, 1); border(s, -1)
    deck(s, side); blocks(s, side); pedestal(s, side)
    for (const k of [PALACE, OPERA]) { side(k); bowls(s) }
    s.stand(0, 0, 0)
  },
  figures(ground) {
    const foot = ground(ORIGIN.x, ORIGIN.z), out: Figure[] = []
    const put = (name: Figure['name'], of: Figure['of'], k: number, u: number, v: number, w: number, size = 1, turn = 0) => { const [x, z] = before(k, u, w); out.push({ name, x, y: foot + v, z, turn: facing(k) + turn, size, of, lit: true }) }
    put('horse', 'bronze', OPERA, 0, TOP + 0.06, 0.3)
    put('god_child', 'marble', PALACE, 0, LEDGE.high + 0.03, 2.2)
    put('god', 'marble', OPERA, 0, LEDGE.high + 0.03, 2.2)
    for (const k of [PALACE, OPERA]) {
      put('mask', 'sandy', k, 0, 3.05, CORE.front + 0.05)
      // Those on the left lie with their heads to the left.
      for (const m of [-1, 1]) put('lion', 'bronze', k, m * 2.42, WING.high, 3.62, 1, -m * Math.PI / 2)
    }
    for (const k of [SOUTH, NORTH]) {
      put('mask', 'marble', k, 0, 2.55, 2.8, 0.95)
      put('trophy', 'marble', k, 0, CORE.high, 1.95, 1.25)
      put(k === SOUTH ? 'relief_a' : 'relief_b', 'white', k, 0, 5.52, SHAFT.w + 0.02, 1.13)
    }
    for (const k of [SOUTH, PALACE, NORTH, OPERA]) { const [half, out_] = k % 2 ? [SHAFT.w, SHAFT.u] : [SHAFT.u, SHAFT.w], n = Math.round((half * 2) / 0.43), long = (half * 2) / n; for (let i = 0; i < n; i++) put('frieze', 'white', k, -half + (i + 0.5) * long, 7.175, out_, long / 0.4) }
    return out
  },
  jets(ground) {
    const foot = ground(ORIGIN.x, ORIGIN.z)
    return [PALACE, OPERA].map((k) => { const [x, z] = before(k, 0, BOWL.at); return { x, z, jets: water(k, foot) } })
  },
}
