/** The café that lies in the Plaza de España like a green whale: a shell of broken tiles with round edges, cut open along the south-east for a long low window, and what one sees behind the glass. */
import { small } from '../../core/small'
import { paint, type P3, type Shape } from '../shape'
import { write } from '../strokes'
import type { Seat } from '../seats'
import { fence, type Spot, type Thing } from '../thing'
import { lid, outwards, run } from './mould'

/** Its three corners are round, each in its own way: west, south-east, north-east. The outline lies about them like a rope. */
const CORNERS = [{ x: -851, z: -639.2, r: 2.6 }, { x: -834.5, z: -638.4, r: 4.4 }, { x: -830.1, z: -654.6, r: 2.5 }] as const
const SIDES = CORNERS.map((a, i) => {
  const b = CORNERS[(i + 1) % 3], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), k = (a.r - b.r) / l, m = Math.sqrt(1 - k * k), n: Spot = [(dx * k - dz * m) / l, (dz * k + dx * m) / l]
  return { n, from: [a.x + n[0] * a.r, a.z + n[1] * a.r] as Spot, to: [b.x + n[0] * b.r, b.z + n[1] * b.r] as Spot }
})
/** Along the south, about the south-eastern corner, along the east, about the north, along the path for bicycles, about the west. */
export const OUTLINE: Spot[] = SIDES.flatMap((side, i) => {
  const c = CORNERS[(i + 1) % 3], next = SIDES[(i + 1) % 3], long = Math.hypot(side.to[0] - side.from[0], side.to[1] - side.from[1]), n = Math.round(long), a = Math.atan2(side.n[1], side.n[0])
  let turn = a - Math.atan2(next.n[1], next.n[0]); if (turn < 0) turn += Math.PI * 2
  const steps = Math.ceil((turn * c.r) / (small ? 0.9 : 0.5))
  return [...Array.from({ length: n }, (_, k): Spot => [side.from[0] + ((side.to[0] - side.from[0]) * k) / n, side.from[1] + ((side.to[1] - side.from[1]) * k) / n]),
    ...Array.from({ length: steps }, (_, k): Spot => { const t = a - (turn * k) / steps; return [c.x + Math.cos(t) * c.r, c.z + Math.sin(t) * c.r] })]
})
/** Where the shell is cut open, and the rest of it. */
const FIRST = OUTLINE.findIndex(([x]) => x > -846.5), LAST = OUTLINE.findIndex(([x, z]) => x > -831 && z < -647.2)
export const OPEN = OUTLINE.slice(FIRST, LAST + 1), SHUT = [...OUTLINE.slice(LAST), ...OUTLINE.slice(0, FIRST + 1)]

/** Metres over the floor inside: the upper edge of the window, where the wall bends over, and the roof. */
export const HEAD = 2.74, TOP = 5.08
const BEND = 1.7, SET = 0.46, DEEP = 4.2, SILL = 0.47
const moved = (line: Spot[], by: number): Spot[] => outwards(line, false).map(([x, z], i) => [line[i][0] + x * by, line[i][1] + z * by])
export const GLASS = moved(OPEN, -SET)
const BACK = moved(OPEN, -DEEP)

const SHELL = paint([0.62, 0.65, 0.57], 'mosaic', { rough: 0.32 }), STEEL = paint([0.2, 0.205, 0.21], 'plain', { rough: 0.45, metal: 0.4 }), DARK = paint([0.035, 0.036, 0.04], 'plain', { rough: 0.35, metal: 0.4 }), GRANITE = paint([0.53, 0.52, 0.485], 'stone', { rough: 0.72 })
const WHITE = paint([0.62, 0.62, 0.6], 'plain', { rough: 0.5 }), BUBBLE = paint([0.012, 0.014, 0.017], 'plain', { rough: 0.06, metal: 0.2 }), RED = paint([0.3, 0.03, 0.028], 'plain', { rough: 0.5 }), LETTERS = paint([0.85, 0.85, 0.82], 'plain', { rough: 0.5, glow: 0.25 })
/** Inside, everything stands in the light of its lamps, more of it after sunset. */
const lit = (tone: readonly number[], glow = 0.85) => paint(tone, 'lamp', { rough: 0.6, glow })
const FLOOR = lit([0.24, 0.205, 0.16], 0.55), CEILING = lit([0.44, 0.38, 0.3], 0.6), WALL = lit([0.21, 0.27, 0.2]), OAK = lit([0.36, 0.2, 0.09]), PINE = lit([0.46, 0.29, 0.15]), MARBLE = lit([0.6, 0.58, 0.54], 0.6), IRON = lit([0.05, 0.05, 0.05], 0.3), CHROME = paint([0.5, 0.5, 0.5], 'plain', { rough: 0.2, metal: 0.9 }), BULB = paint([1, 0.74, 0.42], 'lamp', { glow: 3.2 }), STRIP = paint([1, 0.8, 0.55], 'lamp', { glow: 1.8 })
const BOTTLES = [[0.03, 0.12, 0.05], [0.3, 0.12, 0.03], [0.42, 0.4, 0.36], [0.05, 0.14, 0.3], [0.34, 0.03, 0.03]].map((t) => lit(t, 0.8))

/** Lengths along a line, and the place so far along it. */
const along = (line: Spot[]) => {
  const far = [0]
  for (let i = 1; i < line.length; i++) far.push(far[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  return { long: far[far.length - 1], at: (d: number): Spot => { let i = 1; while (i < far.length - 1 && far[i] < d) i++; const t = (d - far[i - 1]) / (far[i] - far[i - 1]); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t] } }
}
/** From here on `s` builds before the face from a to b: 0 is their middle; gives back half their distance. */
const before = (s: Shape, y: number, a: Spot, b: Spot) => { s.stand((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 }

const MIDDLE: Spot = [-837.8, -643.4]
/** How far the crown of the roof stands over its rim. */
const CROWN = 0.32
/** The roof over a place well inside its rim. */
const roof = (x: number, z: number) => { const d = Math.hypot(x - MIDDLE[0], z - MIDDLE[1]) / 11; return TOP + CROWN * Math.max(0, 1 - d * d) }
/** Round windows in the roof, small and large. */
const LIGHTS: [x: number, z: number, r: number][] = [[-835.2, -643.2, 1.02], [-838, -641.2, 1], [-840, -646.3, 0.62], [-832.3, -647.5, 0.64], [-848, -640.2, 0.58]]

function shell(s: Shape) {
  const fine = small ? 4 : 8, bend = Array.from({ length: fine + 1 }, (_, i): Spot => { const a = ((i / fine) * Math.PI) / 2; return [(Math.cos(a) - 1) * BEND, TOP - BEND + Math.sin(a) * BEND] })
  run(s, SHUT, [[0, -1.1], [0.03, 1.6], ...bend], SHELL, false)
  run(s, OPEN, [[-SET - 0.02, HEAD + 0.03], [0, HEAD], ...bend], SHELL, false)
  // The roof swells a little towards its middle.
  const rim = [...OPEN, ...SHUT.slice(1, -1)], inner = outwards(rim).map(([x, z], i): Spot => [rim[i][0] - x * BEND, rim[i][1] - z * BEND]), n = 6
  const swell = (k: number) => inner.map(([x, z]): Spot => [MIDDLE[0] + (x - MIDDLE[0]) * k, MIDDLE[1] + (z - MIDDLE[1]) * k]), up = (k: number) => TOP + CROWN * (1 - k * k)
  s.skin(Array.from({ length: n }, (_, j) => swell(1 - j / n).map(([x, z]): P3 => [x, up(1 - j / n), z])), SHELL); lid(s, swell(1 / n), up(1 / n), SHELL)
  // Where it is cut, one sees how thick it is.
  for (const [o, g, turn] of [[OPEN[0], GLASS[0], 1], [OPEN[OPEN.length - 1], GLASS[GLASS.length - 1], -1]] as const) { const [a, b] = turn > 0 ? [o, g] : [g, o]; s.flat([[a[0], -0.5, a[1]], [b[0], -0.5, b[1]], [b[0], HEAD + 0.03, b[1]], [a[0], HEAD, a[1]]], STEEL) }
  for (const [x, z, r] of LIGHTS) {
    const y = roof(x, z)
    s.lathe([[r + 0.09, y - 0.1], [r + 0.09, y + 0.1], [r + 0.02, y + 0.13]], 28, DARK, x, z).lathe([[r + 0.02, y + 0.13], [r * 0.86, y + 0.13 + r * 0.17], [r * 0.5, y + 0.13 + r * 0.29], [0, y + 0.13 + r * 0.33]], 28, BUBBLE, x, z)
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI, on = (k: number, h: number): P3 => [x + Math.cos(a) * r * k, y + 0.14 + r * h, z + Math.sin(a) * r * k]; s.tube([on(-1, 0.01), on(-0.5, 0.29), on(0, 0.33), on(0.5, 0.29), on(1, 0.01)], 0.016, STEEL, 4) }
  }
  // Short posts that hold the ropes of those who clean it.
  inner.forEach(([x, z], i) => { if (i % 6 === 0) { const [px, pz] = [x + (MIDDLE[0] - x) * 0.04, z + (MIDDLE[1] - z) * 0.04]; s.tube([[px, TOP - 0.05, pz], [px, TOP + 0.42, pz]], 0.03, STEEL, 5) } })
}

/** Bays of the window, each a flat pane between two posts. The third and fourth from the left are the door. */
const DOOR = [2, 3]
function window(s: Shape, y: number): P3[][] {
  const { long, at } = along(GLASS), n = Math.round(long / 1.42), panes: P3[][] = [], place = (k: number) => at((k / n) * long)
  for (let k = 0; k < n; k++) {
    const h = before(s, y, place(k), place(k + 1)), door = DOOR.includes(k), low = door ? 0.08 : SILL + 0.06, thick = k % 2 ? 0.05 : 0.09
    if (!door) {
      s.box(-h, SILL, -0.05, h, low, 0.05, STEEL, 'b')
    } else s.box(-h, -0.3, -0.06, h, 0.05, SET + 0.35, GRANITE, 'b')
    s.box(-h, HEAD - 0.12, -0.06, h, HEAD + 0.02, 0.06, STEEL)
    s.box(-h - thick, low - 0.05, -0.08, -h + thick, HEAD, 0.08, STEEL, 'tb')
    if (k === n - 1) s.box(h - thick, low - 0.05, -0.08, h + thick, HEAD, 0.08, STEEL, 'tb')
    if (door) {
      const e = k === DOOR[0] ? 1 : -1
      for (const [u0, u1] of [[-h + thick, -h + thick + 0.05], [h - 0.09, h - 0.04]]) s.box(u0, 0.05, -0.025, u1, HEAD - 0.12, 0.025, STEEL, 'tb')
      s.box(-h, 0.05, -0.025, h, 0.17, 0.025, STEEL, 'b').tube([[e * (h - 0.2), 0.85, 0.07], [e * (h - 0.2), 1.75, 0.07]], 0.017, CHROME, 6)
    }
    panes.push(([[-h, low, 0], [h, low, 0], [h, HEAD - 0.12, 0], [-h, HEAD - 0.12, 0]] as P3[]).map((p) => s.place(p)))
  }
  // The sill holds the glass, and is a seat of granite on the side of the street.
  s.stand(0, y, 0)
  for (const [from, to] of [[0, DOOR[0]], [DOOR[1] + 1, n]]) {
    const line = Array.from({ length: to - from + 1 }, (_, i) => place(from + i)), out = outwards(line, false), end = (i: number, by: number, v: number): P3 => [line[i][0] + out[i][0] * by, v, line[i][1] + out[i][1] * by], [back, front] = [-0.07, SET + 0.3], last = line.length - 1
    run(s, line, [[front, -0.55], [front, SILL - 0.025], [front - 0.025, SILL], [back, SILL], [back, 0]], GRANITE, false)
    s.flat([end(0, back, -0.5), end(0, front, -0.5), end(0, front, SILL - 0.01), end(0, back, SILL - 0.01)], GRANITE).flat([end(last, front, -0.5), end(last, back, -0.5), end(last, back, SILL - 0.01), end(last, front, SILL - 0.01)], GRANITE)
  }
  // What it is, in white letters on the glass.
  const { long: whole, at: on } = along(GLASS), name = (text: string, d: number, high: number) => { before(s, y, on(d - 0.5), on(d + 0.5)); write(s, text, 0, 1.72, 0.012, high, high * 0.14, LETTERS) }
  name('CAFÉ', whole * 0.265, 0.5); name('CAFÉ · HELADOS', whole - 5.6, 0.44)
  return panes
}

/** The room behind the glass: a counter along the south wall, tables along the east one. */
function room(s: Shape, y: number) {
  const line = [...GLASS, ...[...BACK].reverse()], last = OPEN.length - 1
  lid(s, line, 0.03, FLOOR); lid(s, line, HEAD - 0.02, CEILING, true)
  run(s, BACK, [[0, 0], [0, HEAD]], WALL, false)
  run(s, BACK, [[0.02, 0], [0.02, 1.02], [0.05, 1.03], [0.05, 1.08], [0, 1.09]], OAK, false)
  for (const [a, b] of [[GLASS[0], BACK[0]], [BACK[last], GLASS[last]]]) s.flat([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], HEAD, b[1]], [a[0], HEAD, a[1]]], WALL)
  // Two lines of light run under the ceiling, all round.
  for (const by of [-1.25, -3]) { const l = moved(OPEN, by); run(s, l, [[-0.03, HEAD - 0.03], [-0.03, HEAD - 0.07], [0.03, HEAD - 0.07], [0.03, HEAD - 0.03]], STRIP, false) }
  // The counter, its back to the wall of the kitchen.
  const south = BACK.slice(0, BACK.findIndex((_, i) => i > 2 && OPEN[i][0] > -836)), h = Math.min(before(s, y, south[0], south[south.length - 1]) - 0.6, 3.6)
  s.box(-h, 0.03, 1.12, h, 1.04, 1.66, OAK, 'b').box(-h - 0.05, 1.04, 1.05, h + 0.05, 1.1, 1.82, MARBLE)
  for (let u = -h + 0.04; u < h - 0.02; u += 0.105) s.box(u, 0.12, 1.66, u + 0.06, 1.02, 1.7, PINE, 'tbk')
  s.box(-h, 0.03, 1.66, h, 0.12, 1.71, IRON, 'b')
  s.box(-1.7, 1.1, 1.14, -0.75, 1.5, 1.62, CHROME, 'b').box(-1.66, 1.5, 1.16, -0.79, 1.56, 1.58, IRON, 'b').box(-1.62, 1.16, 1.62, -0.83, 1.36, 1.66, IRON)
  for (const u of [-1.42, -1.03]) s.tube([[u, 1.3, 1.64], [u, 1.26, 1.8]], 0.022, IRON, 6)
  s.box(1.2, 1.1, 1.16, 2.7, 1.42, 1.6, lit([0.55, 0.5, 0.42], 0.9), 'b').box(1.17, 1.42, 1.13, 2.73, 1.45, 1.63, CHROME)
  for (const v of [1.32, 1.72, 2.12]) {
    s.box(-h, v, 0, h, v + 0.035, 0.26, PINE, 'k').box(-h, v - 0.03, 0.02, h, v - 0.005, 0.05, STRIP, 'kt')
    const many = small ? 14 : 34
    for (let i = 0; i < many; i++) { const u = -h + 0.12 + ((i + 0.5 + Math.sin(i * 7.3 + v * 9) * 0.25) / many) * (2 * h - 0.24), r = 0.034 + 0.012 * Math.abs(Math.sin(i * 3.1 + v)), t = 0.24 + 0.08 * Math.abs(Math.sin(i * 5.7 + v * 3)); s.lathe([[r, v + 0.035], [r, v + 0.035 + t * 0.6], [0.013, v + 0.035 + t * 0.78], [0.013, v + 0.035 + t]], 6, BOTTLES[Math.floor(Math.abs(Math.sin(i * 12.9 + v * 4.1)) * 4.99)], u, 0.14) }
  }
  for (let i = 0; i < 5; i++) { const u = -h + 0.7 + (i * (2 * h - 1.4)) / 4; lamp(s, u, 1.45, 1.95); if (i % 2 === 0 || !small) stool(s, u + 0.3, 2.2) }
  // Tables for two and three by the window, chairs of bent wood about them.
  const { long, at } = along(moved(OPEN, -2.1))
  for (let i = 0; i < 6; i++) {
    const d = long * 0.47 + i * 1.95; if (d > long - 0.9) break
    before(s, y, at(d - 0.3), at(d + 0.3))
    s.lathe([[0.24, 0.03], [0.22, 0.05], [0.03, 0.07], [0.03, 0.72]], 10, IRON).lathe([[0.36, 0.72], [0.36, 0.75], [0, 0.752]], 18, MARBLE)
    lamp(s, 0, 0, 1.75)
    for (const [u, w] of i % 2 ? [[-0.62, 0.06], [0.62, -0.08]] : [[-0.56, 0.3], [0.6, 0.12], [0.02, -0.62]]) chair(s, u, w)
    s.lathe([[0.03, 0.752], [0.04, 0.83], [0.036, 0.83], [0, 0.78]], 8, MARBLE, 0.14, 0.05).lathe([[0.075, 0.752], [0.08, 0.76], [0, 0.762]], 10, MARBLE, 0.14, 0.05)
  }
}
/** A globe of light on a cord. */
const lamp = (s: Shape, u: number, w: number, v: number) => s.tube([[u, HEAD - 0.02, w], [u, v + 0.14, w]], 0.006, IRON, 3).lathe([[0, v - 0.1], [0.07, v - 0.072], [0.1, v], [0.07, v + 0.072], [0.025, v + 0.1], [0.025, v + 0.15]], 10, BULB, u, w)
const stool = (s: Shape, u: number, w: number) => { s.lathe([[0.17, 0.76], [0.18, 0.79], [0.16, 0.81], [0, 0.815]], 12, OAK, u, w); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.tube([[u + a * 0.19, 0.03, w + b * 0.19], [u + a * 0.1, 0.77, w + b * 0.1]], 0.012, IRON, 4) }
/** A chair that looks to the middle of its table. */
function chair(s: Shape, u: number, w: number) {
  const l = Math.hypot(u, w), to: Spot = [-u / l, -w / l], at = (a: number, v: number, b: number): P3 => [u + to[0] * b - to[1] * a, v, w + to[1] * b + to[0] * a]
  s.lathe([[0.19, 0.44], [0.2, 0.46], [0, 0.465]], 12, OAK, u, w)
  for (const [a, b] of [[-0.15, 0.15], [0.15, 0.15]]) s.tube([at(a * 1.15, 0.03, b * 1.15), at(a, 0.45, b)], 0.013, OAK, 4)
  s.tube([at(-0.19, 0.03, -0.2), at(-0.16, 0.45, -0.17), at(-0.15, 0.78, -0.21), at(0, 0.88, -0.23), at(0.15, 0.78, -0.21), at(0.16, 0.45, -0.17), at(0.19, 0.03, -0.2)], 0.014, OAK, 5)
}

/** Two round windows high in the eastern wall, and on the side of the path for bicycles a red door and a white stair to the roof. */
function sides(s: Shape, y: number) {
  const { at, long } = along(SHUT), find = (test: (p: Spot) => boolean) => { for (let d = 0; d < long; d += 0.1) if (test(at(d))) return d; return 0 }
  for (const z of [-650.3, -651.6]) {
    const d = find((p) => p[1] < z); before(s, y, at(d - 0.2), at(d + 0.2))
    s.tube(Array.from({ length: 17 }, (_, i): P3 => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * 0.21, 2.92 + Math.sin(a) * 0.21, 0.02] }), 0.032, STEEL, 6)
    s.flat(Array.from({ length: 16 }, (_, i): P3 => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * 0.2, 2.92 + Math.sin(a) * 0.2, 0.04] }), BUBBLE)
  }
  const d = find((p) => p[0] < -846)
  before(s, y, at(d - 1), at(d + 1))
  s.box(-3.75, 0.1, 0, -2.45, 2.55, 0.07, STEEL, 'kb').box(-3.67, 0.12, 0, -2.53, 2.47, 0.09, RED, 'kb').box(-2.75, 1.2, 0.09, -2.68, 1.32, 0.15, CHROME)
  for (let i = 0; i < 6; i++) s.box(-3.45, 1.95 + i * 0.06, 0.09, -2.85, 1.98 + i * 0.06, 0.105, DARK, 'k')
  // A low row of slats lets the kitchen breathe.
  for (let i = 0; i < 9; i++) s.box(2.9, 0.55 + i * 0.09, 0, 7.9, 0.6 + i * 0.09, 0.075, STEEL, 'k')
  s.box(2.84, 0.5, 0, 7.96, 1.4, 0.05, DARK, 'k')
  const flight = (u0: number, v0: number, u1: number, v1: number, w0: number, w1: number) => {
    const n = 12
    for (const w of [w0, w1]) s.bar([u0, v0 - 0.12, w], [u1, v1 - 0.12, w], 0.05, 0.26, WHITE, [0, 1, 0], true)
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, u = u0 + (u1 - u0) * t, v = v0 + (v1 - v0) * ((i + 1) / n); s.box(u - 0.13, v - 0.04, w0, u + 0.13, v, w1, WHITE) }
  }
  const rail = (points: P3[]) => { for (const h of [1, 0.55]) s.tube(points.map(([u, v, w]): P3 => [u, v + h, w]), h === 1 ? 0.024 : 0.014, WHITE, 5); points.forEach(([u, v, w]) => s.tube([[u, v - 0.1, w], [u, v + 1, w]], 0.02, WHITE, 5)) }
  const HALF = 2.65
  flight(1.6, 0.3, -1.25, HALF, 1.2, 2.05); s.box(-2.2, HALF - 0.08, 0.12, -1.25, HALF, 2.05, WHITE); flight(-1.25, HALF, 1.5, TOP + 0.12, 0.14, 1.02); s.box(1.5, TOP + 0.04, -1.9, 2.5, TOP + 0.12, 1.02, WHITE)
  for (const [u, w] of [[-2.12, 0.2], [-2.12, 1.97], [2.42, 0.9], [1.55, 0.9]]) s.bar([u, -0.3, w], [u, u < 0 ? HALF : TOP + 0.1, w], 0.09, 0.09, WHITE, [1, 0, 0])
  rail([[1.6, 0.3, 2.05], [-1.25, HALF, 2.05], [-2.16, HALF, 2.05], [-2.16, HALF, 0.14]]); rail([[-1.25, HALF, 1.04], [1.5, TOP + 0.12, 1.02], [2.46, TOP + 0.12, 1.02], [2.46, TOP + 0.12, -0.8], [2.46, TOP + 0.12, -1.85]])
}

/** Its floor lies as high as the pavement before its south-eastern corner. */
const floor = (ground: (x: number, z: number) => number) => ground(-833, -633.6) + 0.03

export const cafe: Thing = {
  name: 'café in the Plaza de España', holes: [], shut: [OUTLINE], posts: [...fence(OUTLINE, 0.5, true), { x: -848.4, z: -648, r: 1 }, { x: -846.6, z: -649.2, r: 1 }], room: [...fence(OUTLINE, 1.6, true)],
  lamps: ([[-843, -633.6], [-835, -632.6], [-829.2, -638], [-828, -644]] as Spot[]).map(([x, z]) => ({ x, z, high: 2.1, power: 0.55, tone: [1, 0.78, 0.5], reach: 8 })),
  seats(ground) {
    const y = floor(ground) + SILL, { long, at } = along(moved(OPEN, 0.06)), list: Seat[] = []
    for (let d = long * 0.3; d < long * 0.86; d += 0.78) {
      const [x, z] = at(d), a = at(d - 0.2), b = at(d + 0.2), look = Math.atan2(b[1] - a[1], b[0] - a[0]), before = ground(x - Math.sin(look) * 0.8, z + Math.cos(look) * 0.8)
      if (y - before < 0.34 || y - before > 0.58) continue
      list.push({ x, z, high: y, look: Math.atan2(-Math.sin(look), -Math.cos(look)), of: 'ledge', with: list, taken: null })
    }
    return list
  },
  build(s, ground) {
    const y = floor(ground)
    s.stand(0, y, 0); shell(s)
    s.stand(0, y, 0); room(s, y)
    sides(s, y)
    return window(s, y)
  },
}
