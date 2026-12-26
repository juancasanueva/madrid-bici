/** The great sign on the roof of number 11: a saying of the city in neon, and a bicycle whose wheels turn. */
import { paint, type P3, type Shape } from '../shape'
import { band, letter, strokes } from '../strokes'
import type { Thing } from '../thing'
import { NEON } from './places'

const IRON = paint([0.07, 0.075, 0.08], 'plain', { rough: 0.5, metal: 0.5 })
const tube = (tone: number[], glow: number) => paint(tone, 'lamp', { glow, rough: 0.2 })
/** The sheet the tubes are fixed on takes their colour. */
const sheet = ({ tone }: { tone: readonly number[] }) => paint(tone.map((c) => 0.05 + c * 0.7), 'lamp', { glow: 1.1, rough: 0.4 })
const WHITE = tube([0.86, 0.95, 1], 3.6), GREEN = tube([0.015, 0.85, 0.2], 4.4), RED = tube([1, 0.045, 0.02], 4.6), GOLD = tube([1, 0.62, 0.1], 3.6)
/** One after the other, three times round in a little over a second. */
const turning = (phase: number) => paint([1, 0.62, 0.1], 'turning', { glow: 3.6, rough: phase })

/** What is written, one line under the other: how high its foot stands, how high it is, and the colour of its tubes. */
export const LINES = [{ text: 'DE MADRID', v: 4.65, high: 2.25, ink: WHITE, wide: 0.42 }, { text: 'AL CIELO', v: 1.95, high: 2.25, ink: GREEN, wide: 0.42 }, { text: 'Y UN AGUJERITO PARA VERLO', v: 0.72, high: 0.78, ink: RED, wide: 0.13 }]
/** The letters begin and end here, along the frame from its middle; the bicycle has the rest. */
const FROM = -4.2, TO = NEON.wide / 2 - 0.2

/** Letters of white sheet with tubes on them: two side by side where there is room. */
function words(s: Shape, { text, v, high, ink, wide }: (typeof LINES)[number]) {
  const size = Math.min(high, (TO - FROM - wide) / strokes(text).wide), mid = (FROM + TO) / 2
  letter(s, text, size, wide, sheet(ink), (a, b) => [mid + a, v + b, 0.1])
  const { wide: long, lines } = strokes(text)
  for (const line of lines) {
    const flat = line.map(([a, b]) => [(a - long / 2) * size, b * size] as [number, number])
    if (wide < 0.3) { s.tube(flat.map(([a, b]): P3 => [mid + a, v + b, 0.15]), 0.045, ink, 5); continue }
    const pairs = band(flat, wide * 0.5)
    for (const k of [0, 1]) s.tube(pairs.map((p): P3 => [mid + p[k][0], v + p[k][1], 0.17]), 0.05, ink, 5)
  }
}
const ring = (u: number, v: number, r: number, from = 0, to = 1, n = 28): P3[] => Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r, 0.17] })

function bicycle(s: Shape, u: number, v: number) {
  const R = 1.2, back = u - 1.62, front = u + 1.62, hub = v + R, line = (points: [number, number][], ink: typeof RED, r = 0.05) => s.tube(points.map(([a, b]): P3 => [a, b, 0.2]), r, ink, 6)
  for (const c of [back, front]) {
    s.tube(ring(c, hub, R), 0.05, WHITE, 6).tube(ring(c, hub, R - 0.16), 0.03, WHITE, 5).tube(ring(c, hub, 0.13, 0, 1, 10), 0.03, GOLD, 5)
    for (let i = 0; i < 12; i++) { const a = -(i / 12) * Math.PI * 2, d = [Math.cos(a), Math.sin(a)]; s.tube([[c + d[0] * 0.2, hub + d[1] * 0.2, 0.17], [c + d[0] * (R - 0.22), hub + d[1] * (R - 0.22), 0.17]], 0.026, turning((i % 3) / 3), 5) }
  }
  const crank: [number, number] = [u - 0.2, hub - 0.08], seat: [number, number] = [u - 0.72, hub + 1.35], head: [number, number] = [u + 1.02, hub + 1.42]
  line([[back, hub], crank, head], RED); line([[back, hub], [seat[0] + 0.07, seat[1] - 0.18], [head[0] - 0.05, head[1] - 0.12]], RED); line([crank, seat], RED); line([[front, hub], [front - 0.18, hub + 0.5], head, [head[0] - 0.12, head[1] + 0.3]], RED)
  line([[seat[0] - 0.36, seat[1] + 0.05], [seat[0] + 0.3, seat[1] + 0.03]], WHITE, 0.07); line([[head[0] - 0.12, head[1] + 0.3], [head[0] + 0.2, head[1] + 0.4], [head[0] + 0.42, head[1] + 0.22], [head[0] + 0.28, head[1] + 0.05]], WHITE)
  s.tube(ring(crank[0], crank[1], 0.24, 0, 1, 14), 0.03, GOLD, 5)
}
/** Half a sun comes up behind it. */
function sun(s: Shape, u: number, v: number) {
  s.tube(ring(u, v, 0.95, 0, 0.5, 20), 0.05, GOLD, 6).tube(ring(u, v, 0.72, 0, 0.5, 18), 0.036, GOLD, 5).tube([[u - 0.95, v, 0.17], [u + 0.95, v, 0.17]], 0.05, GOLD, 6)
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI, c = Math.cos(a), d = Math.sin(a), far = i % 2 ? 1.95 : 1.65; s.tube([[u + c * 1.18, v + d * 1.18, 0.17], [u + c * far, v + d * far, 0.17]], 0.045, turning((i % 3) / 3), 6) }
}

export const neon: Thing = {
  name: 'neon', holes: [], posts: [], room: [], lamps: [],
  build(s) {
    const { x, z, roof, turn, wide, high } = NEON, half = wide / 2, n = 10
    s.stand(x, roof, z, turn)
    // A frame of iron that holds it all, braced from behind.
    for (let i = 0; i <= n; i++) {
      const u = -half + (wide * i) / n
      s.bar([u, -0.5, -0.05], [u, high, -0.05], 0.1, 0.1, IRON, [0, 0, 1]).bar([u, high * 0.72, -0.05], [u, -0.3, -2.4], 0.07, 0.07, IRON, [1, 0, 0]).bar([u, high * 0.34, -0.05], [u, high * 0.34, -1.55], 0.05, 0.05, IRON)
      if (i < n) s.bar([u, 0.45, -0.05], [u + wide / n, i % 2 ? 0.05 : 1.6, -0.05], 0.04, 0.04, IRON, [0, 0, 1])
    }
    for (const v of [0.45, 1.65, 2.6, 3.7, 4.5, 5.6, 6.5, high]) s.bar([-half, v, 0], [half, v, 0], 0.06, 0.07, IRON)
    for (const line of LINES) words(s, line)
    const u = (-half + FROM) / 2 - 0.1
    bicycle(s, u, 0.75); sun(s, u, 4.75)
  },
}
