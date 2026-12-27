/** The wall about the old garden of the Palacio de Buenavista: a foot of granite, a railing with gilded points, piers of white marble that carry globes of glass, and four gates; the largest has two figures of bronze that lean on a shield. */
import type { Lamp } from '../../light/lamps'
import { small } from '../../core/small'
import { clipped, leaf } from '../leafy'
import { arc, lid, oblong, run } from '../espana/mould'
import type { Figure } from '../oriente/figures'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Halo, type Spot, type Thing } from '../thing'
import { dragged, low } from './masonry'

type Ground = (x: number, z: number) => number
/** Where the railing stands, from the Calle de Alcalá round to the Paseo de Recoletos, left to right as seen from the street. The same as FENCE in tools/city/cibeles.py, but for its first stretch, which closes the drive beside the garden. */
export const WALL: Spot[] = [[621.6, -124], [638.5, -127.5], [658.2, -131.6], [694.7, -139.4], [729.6, -146.9], [744.6, -150.1], [749.8, -162.1], [755.5, -170.5], [760.4, -175.3], [771.6, -182.4], [788.9, -229.9], [794.5, -245.3]]
/** Which of its corners are gates: the great one, and the others. */
export const GREAT = 3, GATES = [2, 3, 4, 10] as const
/** Behind it: nobody is put there, nobody rides in. */
export const GROUNDS: Spot[] = [...WALL, [793, -250], [738, -262], [712, -251], [709, -249], [642, -247.5], [621.6, -247]]
export const HIGH = { wall: 0.95, rail: 3.15, point: 3.5, pier: 4.3, great: 5.15 } as const
/** A statue at the end of the walk from the great gate. */
export const STATUE = { x: 688.6, z: -172.6 } as const

const GRANITE = paint([0.36, 0.355, 0.345], 'blocks', { rough: 0.85 }), MARBLE = paint([0.62, 0.595, 0.555], 'stone', { rough: 0.55 }), GROOVE = paint([0.42, 0.4, 0.37], 'stone', { rough: 0.7, shade: 0.35 })
const IRON = paint([0.035, 0.039, 0.041], 'plain', { rough: 0.45, metal: 0.4 }), GILT = paint([0.36, 0.27, 0.11], 'plain', { rough: 0.35, metal: 0.7 }), BRONZE = paint([0.07, 0.092, 0.08], 'plain', { rough: 0.5, metal: 0.4 }), PLATE = paint([0.026, 0.029, 0.033], 'plain', { rough: 0.35, metal: 0.3 }), GLOBE = paint([1, 0.93, 0.82], 'lamp', { glow: 2.6 }), PALE = paint([0.6, 0.58, 0.54], 'stone', { rough: 0.7 })
const BOX = leaf([0.045, 0.085, 0.026], 0.6)

/** What stands along it: a pier or a gate, how far it reaches to either side, which way it looks. */
export interface Pier { at: Spot; turn: number; half: number; gate?: 'great' | 'side' }
const along = (i: number) => { const [a, b] = [WALL[Math.max(i, 0)], WALL[Math.min(i + 1, WALL.length - 1)]]; return Math.atan2(b[1] - a[1], b[0] - a[0]) }
export const PIERS: Pier[] = WALL.flatMap((p, i): Pier[] => {
  const mean = (a: number, b: number) => Math.atan2(Math.sin(a) + Math.sin(b), Math.cos(a) + Math.cos(b)), gate = i === GREAT ? 'great' : (GATES as readonly number[]).includes(i) ? 'side' : undefined
  const own: Pier = { at: p, turn: i ? (i + 1 < WALL.length ? mean(along(i - 1), along(i)) : along(i - 1)) : along(0), half: gate === 'great' ? 3.62 : gate ? 2.95 : 0.5, gate }
  if (i + 1 >= WALL.length) return [own]
  // Between two corners as many as it takes, about thirteen metres apart.
  const q = WALL[i + 1], n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 13)
  return [own, ...Array.from({ length: Math.max(n - 1, 0) }, (_, k): Pier => { const t = (k + 1) / n; return { at: [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], turn: along(i), half: 0.5 } })]
})

/** Globes of milky glass in cups of iron leaves, on arms that spring from a foot on four claws. */
function globes(s: Shape, u: number, v: number, many: 3 | 5) {
  const n = small ? 8 : 14, ball = (x: number, y: number, z: number, r: number) => {
    s.lathe(Array.from({ length: small ? 6 : 9 }, (_, i, all = small ? 5 : 8) => { const a = -Math.PI / 2 + (Math.PI * i) / all; return [Math.max(Math.cos(a) * r, 0), y + r + Math.sin(a) * r] as const }), n, GLOBE, x, z)
    s.lathe([[0.03, y - 0.14], [0.07, y - 0.1], [0.05, y - 0.05], [r * 0.62, y + r * 0.2]], 8, IRON, x, z)
    if (!small) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, on = (b: number, h: number, k: number): P3 => [x + Math.cos(b) * k, y + h, z + Math.sin(b) * k]; s.flat([on(a - 0.28, r * 0.25, r * 0.78), on(a + 0.28, r * 0.25, r * 0.78), on(a, r * 0.95, r * 1.14)], IRON, true) }
    s.lathe([[0.03, y + r * 2 - 0.01], [0.06, y + r * 2 + 0.05], [0.01, y + r * 2 + 0.12]], 5, IRON, x, z)
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.tube([[u + a * 0.36, v + 0.04, b * 0.3], [u + a * 0.22, v + 0.1, b * 0.18], [u + a * 0.08, v + 0.36, b * 0.07]], [0.05, 0.05, 0.035], IRON, 5)
  const top = many === 5 ? 0.98 : 0.62, arms: [number, number, number][] = many === 5 ? [[-0.5, 0.48, 0], [0.5, 0.48, 0], [0, 0.4, 0.42], [0, 0.4, -0.42]] : [[-0.55, 0.36, 0], [0.55, 0.36, 0]]
  s.lathe([[0.1, v + 0.3], [0.12, v + 0.4], [0.07, v + 0.5], [0.045, v + top - 0.16], [0.05, v + top - 0.1]], 8, IRON, u)
  ball(u, v + top, 0, 0.165)
  for (const [x, y, z] of arms) { s.tube([[u, v + 0.42, 0], [u + x * 0.5, v + 0.24, z * 0.5], [u + x * 0.9, v + 0.22, z * 0.9], [u + x, v + y - 0.12, z]], 0.032, IRON, 5); ball(u + x, v + y, z, 0.165) }
}
/** A shaft of marble on a block of granite: panels sunk into its faces, a cornice on it. */
function shaft(s: Shape, u: number, half: number, high: number, slots: number) {
  const deep = 0.46, foot = HIGH.wall + 0.08, wide = half * 2 / slots
  s.box(u - half - 0.1, -1.2, -deep - 0.1, u + half + 0.1, foot, deep + 0.1, GRANITE, 'b').box(u - half - 0.04, foot, -deep - 0.04, u + half + 0.04, foot + 0.24, deep + 0.04, MARBLE, 'b')
  for (let i = 0; i < slots; i++) {
    const c = u - half + wide * (i + 0.5), k = wide / 2 - (slots > 1 ? 0.06 : 0)
    s.box(c - k, foot + 0.24, -deep, c + k, high - 0.62, deep, MARBLE, 'tb')
    for (const w of [1, -1]) {
      const face = (a: number, b: number, c0: number, d: number, out: number, what = GROOVE) => { const p: P3[] = [[a, c0, w * (deep + out)], [b, c0, w * (deep + out)], [b, d, w * (deep + out)], [a, d, w * (deep + out)]]; s.flat(w > 0 ? p : p.reverse(), what) }
      face(c - k + 0.09, c + k - 0.09, foot + 0.36, high - 0.76, 0.004); face(c - k + 0.13, c + k - 0.13, foot + 0.4, high - 0.8, 0.008, MARBLE)
      // A round boss halfway up, half ones at both ends.
      if (w > 0) { const r = Math.min(k - 0.14, 0.17), disc = (v: number, from: number, to: number) => { for (const [q, out, what] of [[1, 0.012, GROOVE], [0.82, 0.016, MARBLE], [0.45, 0.02, GROOVE], [0.32, 0.03, MARBLE]] as const) s.flat(Array.from({ length: 13 }, (_, j): P3 => { const a = from + ((to - from) * j) / 12; return [c + Math.cos(a) * r * q, v + Math.sin(a) * r * q, deep + out] }), what) }; disc((foot + high) / 2 - 0.1, 0, Math.PI * 2 * 0.999); disc(foot + 0.4, 0, Math.PI); disc(high - 0.8, Math.PI, Math.PI * 2) }
    }
  }
  if (slots > 1) s.box(u - 0.1, foot + 0.24, -deep + 0.12, u + 0.1, high - 0.62, deep - 0.14, GROOVE, 'tb')
  run(s, oblong(u - half, u + half, -deep, deep), [[0, high - 0.62], [0.05, high - 0.58], [0.05, high - 0.5], [0, high - 0.47], [0, high - 0.27], [0.1, high - 0.2], [0.13, high - 0.1], [0.13, high], [-0.2, high + 0.03]], MARBLE); s.box(u - half + 0.1, high, -deep + 0.1, u + half - 0.1, high + 0.05, deep - 0.1, MARBLE, 'b')
}
/** Two scrolls of flat iron back to back between two bars; high below nought: hanging. */
function curl(s: Shape, u: number, v: number, r: number, high: number, n: 3 | 5) {
  const form = n === 3 ? [[0, -1], [0.88, -0.4], [0.84, 0.5], [0.24, 0.2]] : [[0, -1], [0.55, -0.78], [0.92, -0.2], [0.86, 0.42], [0.48, 0.62], [0.2, 0.22]], w = 0.011
  for (const e of [-1, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [form[i], form[i + 1]].map(([x, y]): [number, number] => [u + e * x * r, v + y * high]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w
    s.flat([[a[0] - nx, a[1] - ny, 0], [b[0] - nx, b[1] - ny, 0], [b[0] + nx, b[1] + ny, 0], [a[0] + nx, a[1] + ny, 0]], IRON, true)
  }
}
/** Bars with points, rails, a row of rings and leaves between them, from u0 to u1; lift: how much higher the ground lies at its right end. */
function bars(s: Shape, u0: number, u1: number, lift: number, from: number, top: (t: number) => number, gap: number, tips = true) {
  const n = Math.max(2, Math.round((u1 - u0) / gap / (small ? 2 : 1))), at = (t: number, v: number): P3 => [u0 + (u1 - u0) * t, v + lift * t, 0]
  for (const v of [from + 0.1, from + 0.3, from + 1.02, from + 1.2]) s.bar(at(0, v), at(1, v), 0.035, 0.03, IRON)
  for (let i = 0; i < (small ? 2 : 6); i++) { const [a, b] = [i / (small ? 2 : 6), (i + 1) / (small ? 2 : 6)]; for (const d of [0, 0.17]) s.bar(at(a, top(a) - d), at(b, top(b) - d), 0.035, 0.03, IRON) }
  for (let i = 0; i <= n; i++) {
    const t = i / n, [u, y] = at(t, 0), high = top(t)
    s.box(u - 0.013, y + from, -0.013, u + 0.013, y + high, 0.013, IRON, 'tb')
    if (tips) s.lathe([[0.018, y + high], [0.03, y + high + 0.06], [0.001, y + high + (i % 2 ? 0.46 : 0.28)]], small ? 3 : 4, GILT, u)
    if (small || i === n) continue
    const m = u + (u1 - u0) / n / 2, r = (u1 - u0) / n / 2
    // A ring of brass in the middle row, leaves of iron in the lower and the upper.
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, b = ((k + 1) / 6) * Math.PI * 2, p = (c: number, q: number): P3 => [m + Math.cos(c) * q, y + from + 1.11 + Math.sin(c) * q, 0]; s.flat([p(a, r * 0.66), p(a, r * 0.98), p(b, r * 0.98), p(b, r * 0.66)], GILT, true) }
    curl(s, m, y + from + 0.6, r, 0.2, tips ? 3 : 5); curl(s, m, y + from + 1.5, r, -0.2, tips ? 3 : 5); if (high - from > 1.75) curl(s, m, y + high - 0.32, r, 0.13, tips ? 3 : 5)
  }
}
/** A stretch of railing from one place to another, on its foot of granite. */
function stretch(s: Shape, a: Spot, b: Spot, ground: Ground) {
  divided([a, b], 4.4).reduce((p, q) => {
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]), y0 = ground(...p), lift = ground(...q) - y0
    s.stand(p[0], y0, p[1], Math.atan2(q[1] - p[1], q[0] - p[0]))
    s.bar([0, HIGH.wall / 2 - 0.3, 0], [long, HIGH.wall / 2 - 0.3 + lift, 0], 0.5, HIGH.wall + 0.6 - 0.12, GRANITE).bar([0, HIGH.wall - 0.07, 0], [long, HIGH.wall - 0.07 + lift, 0], 0.6, 0.14, PALE)
    bars(s, 0, long, lift, HIGH.wall, () => HIGH.rail, 0.17)
    s.box(-0.045, HIGH.wall, -0.045, 0.045, HIGH.rail + 0.12, 0.045, IRON, 'b').lathe([[0.03, HIGH.rail + 0.12], [0.075, HIGH.rail + 0.2], [0.06, HIGH.rail + 0.32], [0.001, HIGH.rail + 0.42]], 6, GILT)
    return q
  })
}
/** Two leaves of iron between their piers. */
function gate(s: Shape, half: number, great: boolean) {
  const high = great ? 4.22 : 3.1, rise = great ? 0.42 : -0.35, top = (t: number) => high - (great ? 0.42 : 0) + rise * Math.sin(Math.PI * t) - (great ? 0.12 : 0)
  s.box(-half - 0.2, -0.6, -0.5, half + 0.2, 0.07, 0.5, GRANITE, 'b')
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [-half + 0.28, -0.03] : [0.03, half - 0.28]
    bars(s, a, b, 0, 0.82, (t) => top((e < 0 ? t : 1 + t) / 2), 0.15, !great)
    s.box(a, 0.12, -0.03, b, 0.82, 0.03, PLATE); for (const [v0, v1] of [[0.17, 0.19], [0.75, 0.77]]) s.box(a + 0.05, v0, 0.03, b - 0.05, v1, 0.036, GILT, 'klrtb'); for (const u of [a + 0.05, b - 0.07]) s.box(u, 0.17, 0.03, u + 0.02, 0.77, 0.036, GILT, 'klrtb')
    const c = (a + b) / 2, star = Array.from({ length: 16 }, (_, i): P3 => { const q = i % 2 ? 0.07 : i % 4 ? 0.13 : 0.19; return [c + Math.cos((i / 8) * Math.PI) * q, 0.47 + Math.sin((i / 8) * Math.PI) * q, 0.037] })
    star.forEach((p, i) => s.flat([[c, 0.47, 0.041], p, star[(i + 1) % 16]], GILT))
    // Leaves in the corners of the panel.
    for (const u of [a + 0.09, b - 0.09]) for (const v of [0.21, 0.73]) { const x = u < c ? 1 : -1, z = v < 0.47 ? 1 : -1, leafs: P3[] = [[u, v, 0.037], [u + x * 0.2, v, 0.037], [u + x * 0.1, v + z * 0.045, 0.037], [u + x * 0.045, v + z * 0.1, 0.037], [u, v + z * 0.2, 0.037]]; s.flat(x * z > 0 ? leafs : leafs.reverse(), GILT) }
    // The posts it hangs on, with a row of rings between them.
    const post = e * (half - 0.14); for (const u of [post - 0.12, post + 0.12]) s.box(u - 0.028, 0.07, -0.05, u + 0.028, high - 0.34, 0.05, PLATE, 'b')
    for (let i = 0, n = small ? 9 : 22; i < n; i++) { const v = 0.3 + ((high - 0.75) * (i + 0.5)) / n, r = 0.075, on = (k: number, q: number): P3 => [post + Math.cos((k / 6) * Math.PI * 2) * q, v + Math.sin((k / 6) * Math.PI * 2) * q, 0]; for (let k = 0; k < 6; k++) s.flat([on(k, r * 0.6), on(k, r), on(k + 1, r), on(k + 1, r * 0.6)], GILT, true) }
  }
  s.box(-0.04, 0.07, -0.05, 0.04, great ? high - 0.14 : high - 0.4, 0.05, PLATE, 'b')
  if (!great) return
  // The band over it, with a row of gilded leaves, and what the figures lie on.
  const line = low(0, high - 0.42, half, 0.42, small ? 8 : 16)
  dragged(s, line, [[0, -0.09], [0, 0.09], [0.4, 0.09], [0.4, 0.14], [0.47, 0.14], [0.47, -0.14], [0.4, -0.14], [0.4, -0.09], [0, -0.09]], PLATE); dragged(s, line, [[0.04, 0.094], [0.06, 0.1], [0.08, 0.094]], GILT, false); dragged(s, line, [[0.33, 0.094], [0.35, 0.1], [0.37, 0.094]], GILT, false)
  for (let i = 2; i < line.length - 2; i++) { const [u, v] = line[i]; for (const [a, b] of [[0.085, 0.03], [0.03, 0.085]]) s.flat([[u - a, v + 0.21, 0.097], [u, v + 0.21 - b, 0.097], [u + a, v + 0.21, 0.097], [u, v + 0.21 + b, 0.097]], GILT) }
  s.box(-1.05, high + 0.3, -0.24, 1.05, high + 0.6, 0.24, BRONZE, 'b').box(-1.62, high + 0.08, -0.22, 1.62, high + 0.46, 0.22, BRONZE, 'b').box(-0.42, high + 0.6, -0.16, 0.42, high + 0.72, 0.18, BRONZE, 'b')
}

const place = ({ at: [x, z], turn }: Pier, u: number, w = 0): Spot => [x + u * Math.cos(turn) - w * Math.sin(turn), z + u * Math.sin(turn) + w * Math.cos(turn)]
/** The ends of a pier or gate along the wall. */
const ends = (p: Pier): [Spot, Spot] => [place(p, -p.half), place(p, p.half)]
const lit = PIERS.flatMap((p) => (p.gate ? [-1, 1].map((e) => ({ at: place(p, e * (p.gate === 'great' ? 2.82 : 2.45)), high: p.gate === 'great' ? HIGH.great : HIGH.pier })) : [{ at: p.at, high: HIGH.pier }]))
const VIEW = Math.atan2(STATUE.x - WALL[GREAT][0], WALL[GREAT][1] - STATUE.z), BALLS = [-3.6, -6.4, -9.2, -12, -14.8].flatMap((d) => [-1, 1].map((e): Spot => place(PIERS.find((p) => p.gate === 'great')!, e * 2.9 + d * 0.02, d)))

export const garden: Thing = {
  name: 'garden of the Palacio de Buenavista', holes: [], posts: fence(WALL, 0.38), shut: [GROUNDS],
  room: [...fence(WALL, 0.9), ...lit.map(({ at: [x, z] }) => ({ x, z, r: 1.3 })), { x: STATUE.x, z: STATUE.z, r: 2.4 }, ...BALLS.map(([x, z]) => ({ x, z, r: 0.9 }))],
  lamps: lit.filter((_, i) => i % 2 === 0).map(({ at: [x, z], high }): Lamp => ({ x, z, high: high + 0.5, power: 0.75, tone: [1, 0.88, 0.7], reach: 16 })),
  build(s, ground) {
    PIERS.forEach((p, i) => { if (i) stretch(s, ends(PIERS[i - 1])[1], ends(p)[0], ground) })
    for (const p of PIERS) {
      const y = ground(...p.at); s.stand(p.at[0], y, p.at[1], p.turn)
      if (p.gate === 'great') { for (const e of [-1, 1]) { shaft(s, e * 2.82, 0.72, HIGH.great, 2); globes(s, e * 2.82, HIGH.great + 0.05, 5) } gate(s, 2.05, true) }
      else if (p.gate) { for (const e of [-1, 1]) { shaft(s, e * 2.45, 0.42, HIGH.pier, 1); globes(s, e * 2.45, HIGH.pier + 0.05, 3) } gate(s, 1.98, false) }
      else { shaft(s, 0, 0.42, HIGH.pier, 1); globes(s, 0, HIGH.pier + 0.05, 3) }
    }
    // The statue on its pedestal, two round steps about it.
    const { x, z } = STATUE; s.stand(x, ground(x, z), z, VIEW)
    for (const [r, v] of [[2.1, 0.16], [1.7, 0.32]]) { run(s, arc(r, 0, Math.PI, 24).slice(0, -1), [[0, -0.8], [0, v]], PALE); lid(s, arc(r, 0, Math.PI, 24).slice(0, -1), v, PALE) }
    s.box(-0.75, 0.3, -0.75, 0.75, 0.62, 0.75, PALE, 'b').box(-0.58, 0.62, -0.58, 0.58, 2, 0.58, PALE, 'tb'); run(s, oblong(-0.58, 0.58, -0.58, 0.58), [[0, 1.98], [0.1, 2.06], [0.14, 2.16], [0.14, 2.24], [-0.58, 2.26]], PALE)
    s.stand(0, 0, 0)
  },
  figures: (ground): Figure[] => {
    const p = PIERS.find((q) => q.gate === 'great')!, y = ground(...p.at), on = (name: Figure['name'], u: number, v: number, size: number, of: Figure['of'], w = 0): Figure => { const [x, z] = place(p, u, w); return { name, x, y: y + v, z, turn: p.turn, size, of } }
    return [on('resting', -0.92, 4.66, 0.8, 'patina'), on('warrior', 0.92, 4.66, 0.8, 'patina'), on('arms', 0, 5.4, 0.95, 'patina'), { name: 'king_c', x: STATUE.x, y: ground(STATUE.x, STATUE.z) + 2.25, z: STATUE.z, turn: VIEW, size: 0.8, of: 'white' }]
  },
  leafy(s, ground) { BALLS.forEach(([x, z], i) => { const k = 0.9 + 0.12 * Math.abs(Math.sin(i * 3.7)); clipped(s, x, z, ground(x, z), [[0.5, 0], [0.72, 0.3], [0.78, 0.62], [0.66, 0.95], [0.38, 1.2], [0.01, 1.28]].map(([r, v]): [number, number] => [r * k, v * k]), BOX) }) },
}
export const globesLit = (ground: Ground): Halo[] => lit.map(({ at: [x, z], high }) => ({ x, z, y: ground(x, z) + high + 0.7, r: 0.85, tone: [1, 0.9, 0.74] }))
