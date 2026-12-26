/** The four great lamps of the Plaza Mayor: five lanterns on a post of iron, round its foot a drum of bronze with pictures of what happened in the square, and a round bench of granite. */
import { dice } from '../../core/dice'
import type { Seat } from '../seats'
import { paint, unit, type P3, type Paint, type Shape } from '../shape'
import { turned, type Thing } from '../thing'
import { FLOOR, LAMPS, SIDES } from './places'

const GRANITE = paint([0.3, 0.292, 0.275], 'stone', { rough: 0.72 }), IRON = paint([0.02, 0.026, 0.024], 'plain', { rough: 0.42, metal: 0.5 }), GLASS = paint([1, 0.7, 0.4], 'lamp', { glow: 2.2 })
const bronze = (tone: number[], rough = 0.4) => paint(tone, 'plain', { rough, metal: 0.62 })
const BRIGHT = bronze([0.3, 0.2, 0.105], 0.32), DULL = bronze([0.13, 0.105, 0.07]), GREEN = bronze([0.085, 0.13, 0.1], 0.55)

/** How far the bench goes, how high one sits, and how far from the lamp. */
const BENCH = 1.86, HIGH = 0.45, SIT = 1.62
/** The drum with the pictures: how far out below and above, and between which heights. */
const DRUM = { low: 1.36, high: 1.27, from: 0.55, to: 1.02 }
/** The lanterns hang so far from the post and so high; the one in the middle so much higher. */
const ARM = 1.06, HANG = 7.45, OVER = 0.72

/** Men and women in low relief, metres wide and high from their feet: how far a place on them stands out, 0 to 1. */
const oval = (u: number, v: number, wide: number, high: number) => Math.max(0, 1 - (u / wide) ** 2 - (v / high) ** 2) ** 0.5
const leg = (u: number, v: number, at: number, lean: number) => (v < 0.15 && v > 0 ? oval(u - at - lean * (0.15 - v), 0, 0.016, 1) : 0)
const PEOPLE: ((u: number, v: number) => number)[] = [
  // In a long cloak with a pointed hood.
  (u, v) => Math.max(v > 0 && v < 0.25 ? oval(u, 0, 0.036 + (0.25 - v) * 0.16, 1) * (0.86 + 0.14 * Math.sin(u * 210)) : 0, v > 0.24 && v < 0.38 ? oval(u + 0.01, 0, 0.034 * (0.39 - v) / 0.15, 1) : 0),
  // On two legs, with a hat.
  (u, v) => Math.max(leg(u, v, -0.022, -0.1), leg(u, v, 0.022, 0.12), oval(u, v - 0.2, 0.038, 0.075), oval(u, v - 0.29, 0.02, 0.027), oval(u, v - 0.312, 0.042, 0.009)),
  // Dancing, one arm up.
  (u, v) => Math.max(leg(u, v, -0.018, -0.5), leg(u, v, 0.02, 0.35), oval(u - 0.008, v - 0.2, 0.032, 0.07), oval(u - 0.014, v - 0.288, 0.019, 0.025), oval(u + 0.045 - (v - 0.24) * 0.2, v - 0.27, 0.011, 0.07), oval(u - 0.05, v - 0.2, 0.034, 0.011)),
  // On a horse.
  (u, v) => Math.max(leg(u, v, -0.075, -0.3), leg(u, v, -0.05, 0.2), leg(u, v, 0.05, -0.2), leg(u, v, 0.075, 0.45), oval(u, v - 0.165, 0.1, 0.042), oval(u - 0.1 - (v - 0.22) * 0.4, v - 0.225, 0.022, 0.05), oval(u - 0.135, v - 0.262, 0.032, 0.014), oval(u + 0.01, v - 0.255, 0.024, 0.055), oval(u + 0.008, v - 0.325, 0.016, 0.021)),
]
/** What stands behind them: houses with their windows and the arches of the square, or the smoke of its great fires. */
const houses = (u: number, v: number, high: number) => (v > high ? 0 : 0.2 + (v < 0.12 && Math.abs(((u / 0.09) % 1) - 0.5) < 0.32 ? -0.14 : 0) + (v > 0.15 && Math.abs(((u / 0.06) % 1) - 0.5) < 0.24 && Math.abs(((v / 0.075) % 1) - 0.5) < 0.3 ? -0.11 : 0))
const smoke = (u: number, v: number) => 0.2 * Math.max(0, Math.sin(u * 26 + Math.sin(v * 21 + u * 9) * 2.2 + v * 17)) * Math.min(v * 5, 1)

/** The pictures round a drum: how far a place, metres along it and over its foot, stands out, 0 to 1. */
function story(seed: number) {
  const r = dice(seed), long = Math.PI * 2 * DRUM.low, PANELS = 8, wide = long / PANELS, high = DRUM.to - DRUM.from
  const panels = Array.from({ length: PANELS }, (_, k) => ({ fire: r.chance(0.3), top: r.range(0.26, 0.4), crowd: Array.from({ length: 3 + Math.floor(r.next() * 3) }, (_, i) => ({ who: PEOPLE[Math.floor(r.next() * 3.99)], u: 0.17 + i * 0.17 + r.range(-0.03, 0.03), v: r.range(0.015, 0.05), size: r.range(0.88, 1.08), left: r.chance(0.5) })).filter((p) => p.u < wide - 0.14), k }))
  return (u: number, v: number) => {
    const k = Math.floor(u / wide) % PANELS, x = u - Math.floor(u / wide) * wide, { fire, top, crowd } = panels[k], edge = Math.min(x, wide - x)
    if (edge < 0.035) return 0.55
    if (v < 0.012 || v > high - 0.012) return 0.3
    return Math.max(fire ? smoke(u, v) : houses(x, v, top + 0.03 * Math.sign(Math.sin(x * 19 + k))), ...crowd.map((p) => p.who(((x - p.u) * (p.left ? -1 : 1)) / p.size, (v - p.v) / p.size)))
  }
}
/** The skin of the drum, bright where hands and trousers have rubbed it, green in its hollows. */
function drum(s: Shape, seed: number) {
  const height = story(seed), ROUND = 380, ROWS = 21, DEEP = 0.021, first = s.corners
  const at = (i: number, j: number): [P3, number] => { const t = j / ROWS, a = (i / ROUND) * Math.PI * 2, h = height((((i + ROUND) % ROUND) / ROUND) * Math.PI * 2 * DRUM.low, t * (DRUM.to - DRUM.from)), r = DRUM.low + (DRUM.high - DRUM.low) * t + h * DEEP; return [[Math.cos(a) * r, DRUM.from + t * (DRUM.to - DRUM.from), -Math.sin(a) * r], h] }
  for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= ROUND; i++) {
    const [p, h] = at(i, j), [a, b, c, d] = [at(i + 1, j)[0], at(i - 1, j)[0], at(i, Math.min(j + 1, ROWS))[0], at(i, Math.max(j - 1, 0))[0]], x = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]
    const worn = Math.min(h * 1.1 + Math.max(0, j / ROWS - 0.45) * 0.55, 1), tone = [0, 1, 2].map((k) => { const low = GREEN.tone[k] + (DULL.tone[k] - GREEN.tone[k]) * Math.min(j / ROWS + 0.25, 1); return low + (BRIGHT.tone[k] - low) * worn })
    s.corner(p, unit([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]), { tone, feel: DULL.feel })
  }
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < ROUND; i++) { const a = first + j * (ROUND + 1) + i, b = a + 1, c = a + ROUND + 1; s.idx.push(a, b, c + 1, a, c + 1, c) }
}

/** The lid of the drum with its ribs, a rail that runs up and down in waves round its rim, and the ring with letters under the post. */
function lid(s: Shape) {
  const n = 56
  s.lathe([[1.4, 0.44], [1.4, 0.47], [1.385, 0.505], [1.36, 0.52], [DRUM.low, 0.555]], n, GREEN)
  s.lathe([[DRUM.high, 1.01], [1.3, 1.02], [1.318, 1.045], [1.315, 1.07], [1.29, 1.09], [1.25, 1.09]], n, BRIGHT).lathe([[1.25, 1.09], [1.18, 1.07], [0.5, 1.17]], n, GREEN)
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a); s.bar([c * 1.17, 1.078, z * 1.17], [c * 0.5, 1.178, z * 0.5], 0.05, 0.022, DULL) }
  const WAVES = 40, STEPS = 6
  s.tube(Array.from({ length: WAVES * STEPS + 1 }, (_, i): P3 => { const a = (i / (WAVES * STEPS)) * Math.PI * 2, t = Math.sin(a * WAVES); return [Math.cos(a) * (1.235 + t * 0.012), 1.118 + t * 0.03, -Math.sin(a) * (1.235 + t * 0.012)] }), 0.013, BRIGHT, 5)
  s.lathe([[0.5, 1.165], [0.5, 1.2], [0.47, 1.22], [0.455, 1.24], [0.455, 1.42], [0.47, 1.44], [0.47, 1.465], [0.4, 1.485]], 32, GREEN)
  // Letters, as far as one can tell them apart.
  for (let i = 0; i < 40; i++) if (i % 10 !== 9) { const a = (i / 40) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a), h = 0.034, r = 0.459; s.bar([c * r, 1.335 - h, z * r], [c * r, 1.335 + h, z * r], 0.03 - (i % 3) * 0.009, 0.012, BRIGHT, [c, 0, z]) }
}

/** The post: an eight-sided foot with panels, a baluster with leaves, a fluted shaft that grows thinner. */
function post(s: Shape) {
  const eight = (line: [number, number][], p: Paint) => s.lathe(line, 8, p)
  eight([[0.4, 1.485], [0.4, 1.52], [0.37, 1.56], [0.335, 1.62], [0.335, 1.68], [0.3, 1.71], [0.29, 1.74], [0.275, 2.46], [0.3, 2.49], [0.345, 2.53], [0.35, 2.58], [0.3, 2.6], [0.24, 2.63]], IRON)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a), at = (r: number, y: number, u = 0): P3 => [c * r + z * u, y, z * r - c * u]
    // A panel on each side: a frame, a stem with leaves; a strip on each edge.
    for (const u of [-0.075, 0.075]) s.bar(at(0.272, 1.78, u), at(0.26, 2.4, u), 0.012, 0.016, IRON, [c, 0, z])
    for (const y of [1.78, 2.4]) s.bar(at(0.272 - (y - 1.78) * 0.02, y, -0.08), at(0.272 - (y - 1.78) * 0.02, y, 0.08), 0.016, 0.012, IRON)
    s.tube([at(0.27, 1.83), at(0.266, 2.1), at(0.258, 2.36)], [0.008, 0.012, 0.006], IRON, 5)
    for (const y of [1.9, 2.02, 2.14, 2.26]) for (const u of [-1, 1]) s.tube([at(0.27, y), at(0.285, y + 0.04, u * 0.035), at(0.27, y + 0.03, u * 0.056)], [0.008, 0.013, 0.004], IRON, 4)
    const b = (i / 8) * Math.PI * 2, d = Math.cos(b), w = -Math.sin(b)
    s.tube([[d * 0.3, 1.72, w * 0.3], [d * 0.292, 2.08, w * 0.292], [d * 0.28, 2.46, w * 0.28]], [0.022, 0.014, 0.022], IRON, 5)
  }
  s.lathe([[0.24, 2.63], [0.19, 2.66], [0.155, 2.72], [0.15, 2.76], [0.19, 2.8], [0.215, 2.9], [0.205, 3.02], [0.15, 3.18], [0.128, 3.26], [0.155, 3.3], [0.155, 3.35], [0.125, 3.39], [0.13, 3.55], [0.145, 3.8], [0.135, 4.02], [0.12, 4.1], [0.15, 4.14], [0.15, 4.19], [0.112, 4.24]], 20, IRON)
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a); s.tube([[c * 0.17, 2.77, z * 0.17], [c * 0.222, 2.9, z * 0.222], [c * 0.21, 3.02, z * 0.21], [c * 0.225, 3.07, z * 0.225]], [0.03, 0.034, 0.024, 0.008], IRON, 5).tube([[c * 0.13, 3.42, z * 0.13], [c * 0.145, 3.6, z * 0.145], [c * 0.155, 3.78, z * 0.155], [c * 0.17, 3.84, z * 0.17]], [0.016, 0.022, 0.016, 0.005], IRON, 5) }
  // Flutes, drawn as a star.
  const star = (r: number, y: number) => Array.from({ length: 24 }, (_, i): P3 => { const a = (i / 24) * Math.PI * 2, d = i % 2 ? r * 0.87 : r; return [Math.cos(a) * d, y, -Math.sin(a) * d] })
  s.skin([star(0.108, 4.24), star(0.1, 5.4), star(0.086, 6.6)], IRON)
  s.lathe([[0.086, 6.58], [0.12, 6.6], [0.125, 6.64], [0.09, 6.68], [0.095, 6.74], [0.15, 6.8], [0.16, 6.86], [0.1, 6.92], [0.085, 7.0], [0.085, 7.55], [0.13, 7.6], [0.13, 7.65], [0.07, 7.7], [0.06, HANG + OVER - 0.1], [0.095, HANG + OVER - 0.06], [0.05, HANG + OVER]], 14, IRON)
}

/** One of the five: a cup, eight panes that open upwards, a crown and a small roof with a ball. */
function lantern(s: Shape, u: number, v: number, w: number) {
  s.lathe([[0.02, v - 0.08], [0.06, v - 0.05], [0.035, v - 0.01], [0.1, v + 0.05], [0.135, v + 0.09]], 8, IRON, u, w).lathe([[0.128, v + 0.09], [0.2, v + 0.52]], 8, GLASS, u, w)
  s.lathe([[0.205, v + 0.5], [0.24, v + 0.52], [0.245, v + 0.56], [0.215, v + 0.59], [0.2, v + 0.64], [0.12, v + 0.72], [0.105, v + 0.79], [0.12, v + 0.81], [0.06, v + 0.86], [0.025, v + 0.89], [0.03, v + 0.92], [0, v + 0.95]], 12, IRON, u, w)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a)
    s.bar([u + c * 0.132, v + 0.08, w + z * 0.132], [u + c * 0.206, v + 0.52, w + z * 0.206], 0.016, 0.016, IRON, [c, 0, z])
    s.tube([[u + c * 0.235, v + 0.57, w + z * 0.235], [u + c * 0.25, v + 0.62, w + z * 0.25], [u + c * 0.225, v + 0.66, w + z * 0.225]], [0.022, 0.02, 0.005], IRON, 4)
  }
}
/** The arms, four of them, in scrolls: out and down, and up again under the lantern. */
function arms(s: Shape) {
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2, c = Math.cos(a), z = -Math.sin(a), way = (line: [number, number][]) => line.map(([r, y]): P3 => [c * r, y, z * r])
    s.tube(way([[0.08, 6.84], [0.24, 6.92], [0.42, 7.0], [0.6, 7.0], [0.76, 6.96], [0.92, 6.99], [1.03, 7.1], [ARM, 7.24], [ARM, HANG - 0.07]]), [0.036, 0.034, 0.032, 0.03, 0.03, 0.03, 0.028, 0.026, 0.024], IRON, 7)
    const roll = (r: number, y: number, size: number, from: number, turns: number, n = 18) => way(Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = i / n, b = from + turns * Math.PI * 2 * t, d = size * (1 - t * 0.82); return [r + Math.cos(b) * d, y + Math.sin(b) * d] }))
    s.tube(way([[0.07, 7.52], [0.18, 7.5], [0.3, 7.42]]), 0.022, IRON, 6).tube(roll(0.33, 7.21, 0.2, Math.PI * 0.55, -1.5), 0.02, IRON, 6).tube(roll(0.71, 7.12, 0.12, -Math.PI * 0.5, 1.3, 14), 0.017, IRON, 6).tube(roll(0.93, 7.16, 0.075, -Math.PI * 0.4, -1.2, 12), 0.014, IRON, 5)
    // Leaves where one scroll grows out of the other, and a drop below.
    for (const [r, y, up] of [[0.5, 7.03, 0.1], [0.84, 7.0, 0.08], [0.2, 6.92, 0.09]]) s.tube(way([[r - 0.03, y], [r + 0.02, y + up * 0.6], [r + 0.075, y + up]]), [0.024, 0.03, 0.005], IRON, 5)
    s.lathe([[0, 6.79], [0.03, 6.83], [0.022, 6.88], [0.035, 6.93], [0.02, 6.97]], 8, IRON, c * 0.68, z * 0.68)
    lantern(s, c * ARM, HANG, z * ARM)
  }
  lantern(s, 0, HANG + OVER, 0)
}

const around = (n: number) => Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2)
export const lamps: Thing = {
  name: 'great lamps',
  holes: [],
  posts: LAMPS.map((l) => ({ ...l, r: BENCH })),
  room: LAMPS.map((l) => ({ ...l, r: BENCH + 0.75 })),
  lamps: LAMPS.map(({ x, z }) => ({ x, z, high: HANG + 0.3, power: 1.05, tone: [1, 0.74, 0.45], reach: 30 })),
  halos: LAMPS.flatMap(({ x, z }) => [...around(4).map((a) => { const [u, w] = turned({ x, z, turn: SIDES[0].turn }, Math.cos(a) * ARM, Math.sin(a) * ARM); return { x: u, y: FLOOR + HANG + 0.32, z: w } }), { x, y: FLOOR + HANG + OVER + 0.32, z }].map((l) => ({ ...l, r: 0.85, tone: [0.62, 0.4, 0.17] as [number, number, number] }))),
  seats: (ground) => LAMPS.flatMap(({ x, z }) => {
    const list: Seat[] = []
    for (const a of around(13)) { const c = Math.cos(a), s = Math.sin(a); list.push({ x: x + c * SIT, z: z + s * SIT, high: ground(x, z) + HIGH, look: Math.atan2(c, -s), of: 'ledge', with: list, taken: null }) }
    return list
  }),
  build(s, ground) {
    LAMPS.forEach(({ x, z }, i) => {
      s.stand(x, ground(x, z), z, SIDES[0].turn)
      s.lathe([[BENCH - 0.09, -0.3], [BENCH - 0.09, 0.27], [BENCH - 0.02, 0.29], [BENCH, 0.31], [BENCH, HIGH - 0.03], [BENCH - 0.03, HIGH], [1.38, HIGH]], 64, GRANITE)
      drum(s, i * 7 + 3); lid(s); post(s); arms(s)
    })
    s.stand(0, 0, 0)
  },
}
