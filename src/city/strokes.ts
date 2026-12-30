/** Letters drawn with a single line, as neon tubes, brass inlays and iron plates have them. */
import type { P3, Paint, Shape } from './shape'

export type Line = [number, number][]
const TAU = Math.PI * 2
/** Part of an oval, angles in turns against the clock from the right. */
const arc = (x: number, y: number, rx: number, ry: number, from: number, to: number): Line => { const n = Math.max(2, Math.ceil(Math.abs(to - from) * 16)); return Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * TAU; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry] }) }
const O = arc(0.36, 0.5, 0.36, 0.5, 0.25, 1.25)
/** One high; how wide, and its lines. */
const GLYPHS: Record<string, [number, Line[]]> = {
  A: [0.7, [[[0, 0], [0.35, 1], [0.7, 0]], [[0.13, 0.36], [0.57, 0.36]]]],
  B: [0.58, [[[0, 0], [0, 1], [0.3, 1], ...arc(0.3, 0.76, 0.24, 0.24, 0.25, -0.25), [0, 0.52]], [[0.3, 0.52], ...arc(0.32, 0.26, 0.26, 0.26, 0.25, -0.25), [0, 0]]]],
  C: [0.66, [arc(0.38, 0.5, 0.38, 0.5, 0.13, 0.87)]],
  D: [0.66, [[[0, 0], [0, 1], [0.24, 1], ...arc(0.24, 0.5, 0.42, 0.5, 0.25, -0.25), [0, 0]]]],
  E: [0.5, [[[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.42, 0.52]]]],
  F: [0.5, [[[0.5, 1], [0, 1], [0, 0]], [[0, 0.52], [0.42, 0.52]]]],
  G: [0.72, [[...arc(0.38, 0.5, 0.38, 0.5, 0.12, 0.95), [0.74, 0.46], [0.44, 0.46]]]],
  H: [0.62, [[[0, 0], [0, 1]], [[0.62, 0], [0.62, 1]], [[0, 0.52], [0.62, 0.52]]]],
  I: [0, [[[0, 0], [0, 1]]]],
  J: [0.4, [[[0.4, 1], [0.4, 0.22], ...arc(0.2, 0.22, 0.2, 0.22, 0, -0.45)]]],
  K: [0.58, [[[0, 0], [0, 1]], [[0.56, 1], [0, 0.42]], [[0.2, 0.62], [0.58, 0]]]],
  L: [0.46, [[[0, 1], [0, 0], [0.46, 0]]]],
  M: [0.8, [[[0, 0], [0.06, 1], [0.4, 0.28], [0.74, 1], [0.8, 0]]]],
  N: [0.64, [[[0, 0], [0, 1], [0.64, 0], [0.64, 1]]]],
  O: [0.72, [O]], Q: [0.72, [O, [[0.44, 0.24], [0.74, -0.06]]]],
  P: [0.56, [[[0, 0], [0, 1], [0.28, 1], ...arc(0.28, 0.73, 0.28, 0.27, 0.25, -0.25), [0, 0.46]]]],
  R: [0.58, [[[0, 0], [0, 1], [0.28, 1], ...arc(0.28, 0.75, 0.28, 0.25, 0.25, -0.25), [0, 0.5]], [[0.28, 0.5], [0.58, 0]]]],
  S: [0.54, [[...arc(0.28, 0.755, 0.24, 0.245, 0.08, 0.75), ...arc(0.27, 0.255, 0.27, 0.255, 0.25, -0.42)]]],
  T: [0.6, [[[0, 1], [0.6, 1]], [[0.3, 1], [0.3, 0]]]],
  U: [0.62, [[[0, 1], [0, 0.31], ...arc(0.31, 0.31, 0.31, 0.31, 0.5, 1), [0.62, 1]]]],
  V: [0.66, [[[0, 1], [0.33, 0], [0.66, 1]]]],
  W: [0.94, [[[0, 1], [0.22, 0], [0.47, 0.76], [0.72, 0], [0.94, 1]]]],
  X: [0.62, [[[0, 0], [0.62, 1]], [[0, 1], [0.62, 0]]]],
  Y: [0.62, [[[0, 1], [0.31, 0.48], [0.62, 1]], [[0.31, 0.48], [0.31, 0]]]],
  Z: [0.58, [[[0, 1], [0.58, 1], [0, 0], [0.58, 0]]]],
  0: [0.56, [arc(0.28, 0.5, 0.28, 0.5, 0.25, 1.25)]], 1: [0.22, [[[0, 0.78], [0.22, 1], [0.22, 0]]]],
  2: [0.54, [[...arc(0.27, 0.74, 0.26, 0.26, 0.45, -0.1), [0, 0], [0.54, 0]]]], 3: [0.52, [[...arc(0.25, 0.76, 0.23, 0.24, 0.42, -0.25), ...arc(0.25, 0.27, 0.27, 0.27, 0.25, -0.42)]]], 4: [0.58, [[[0.42, 0], [0.42, 1], [0, 0.3], [0.58, 0.3]]]], 8: [0.54, [[...arc(0.27, 0.77, 0.22, 0.23, -0.25, 0.75)], [...arc(0.27, 0.27, 0.27, 0.27, 0.25, 1.25)]]],
  7: [0.5, [[[0, 1], [0.5, 1], [0.16, 0]]]],
  9: [0.54, [[...arc(0.27, 0.72, 0.27, 0.28, 0, 1), ...arc(0.05, 0.72, 0.49, 0.72, 0, -0.2)]]],
  '!': [0, [[[0, 1], [0, 0.3]], arc(0, 0.03, 0.03, 0.03, 0, 1)]], '¡': [0, [[[0, 0.7], [0, 0]], arc(0, 0.97, 0.03, 0.03, 0, 1)]],
  '.': [0, [arc(0, 0.03, 0.03, 0.03, 0, 1)]], ',': [0.05, [[[0.05, 0.06], [0, -0.12]]]], '-': [0.3, [[[0, 0.5], [0.3, 0.5]]]], '·': [0, [arc(0, 0.5, 0.05, 0.05, 0, 1)]],
}
const BARE: Record<string, string> = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U' }
const SPACE = 0.42

/** Lines of a word one high that starts at 0, and how wide it is; gap: between two letters. */
export function strokes(text: string, gap = 0.2): { wide: number; lines: Line[] } {
  const lines: Line[] = []
  let x = 0
  for (const letter of text) {
    if (letter === ' ') { x += SPACE; continue }
    const [wide, own] = GLYPHS[BARE[letter] ?? (letter === 'Ñ' ? 'N' : letter)] ?? (() => { throw new Error(`no letter ${letter}`) })()
    const all = own.slice()
    if (BARE[letter]) all.push([[wide / 2, 1.1], [wide / 2 + 0.13, 1.26]])
    if (letter === 'Ñ') all.push([[wide / 2 - 0.18, 1.12], [wide / 2 - 0.08, 1.2], [wide / 2 + 0.08, 1.12], [wide / 2 + 0.18, 1.2]])
    for (const line of all) lines.push(line.map(([u, v]) => [x + u, v]))
    x += wide + gap
  }
  return { wide: Math.max(x - gap, 0), lines }
}

/** A band of one width along a line, its corners cut to fit: pairs of points left and right of it. */
export function band(all: Line, wide: number): [[number, number], [number, number]][] {
  const line = all.filter(([u, v], i) => !i || Math.hypot(u - all[i - 1][0], v - all[i - 1][1]) > wide * 0.12)
  // A dot that is no wider than the band itself.
  if (line.length < 2) { const [u, v] = line[0], h = wide / 2; return [[[u - h, v + h], [u - h, v - h]], [[u + h, v + h], [u + h, v - h]]] }
  const shut = line.length > 2 && Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 1e-6
  return line.map((p, i) => {
    const last = line.length - 1, a = i ? line[i - 1] : shut ? line[last - 1] : null, b = i < last ? line[i + 1] : shut ? line[1] : null
    const way = (q: [number, number], r: [number, number]) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[0] - q[0]) / l, (r[1] - q[1]) / l] }
    const u = a ? way(a, p) : way(p, b!), v = b ? way(p, b) : u, n = [-(u[1] + v[1]), u[0] + v[0]], l = Math.hypot(n[0], n[1]) || 1
    // Not farther out than two widths where a line turns back sharply.
    const k = (wide / 2) * Math.min(1 / Math.max(((-n[0] * v[1] + n[1] * v[0]) / l), 0.35), 2)
    return [[p[0] + (n[0] / l) * k, p[1] + (n[1] / l) * k], [p[0] - (n[0] / l) * k, p[1] - (n[1] / l) * k]]
  })
}

/** Letters of flat bands, wherever `at` puts a place u to the right of the middle of the word and v over its foot. */
export function letter(s: Shape, text: string, high: number, thick: number, what: Paint, at: (u: number, v: number) => P3, gap?: number) {
  const { wide, lines } = strokes(text, gap)
  for (const line of lines) {
    const pairs = band(line.map(([a, b]) => [(a - wide / 2) * high, b * high]), thick)
    for (let i = 0; i + 1 < pairs.length; i++) { const [l0, r0] = pairs[i], [l1, r1] = pairs[i + 1]; s.flat([at(...r0), at(...r1), at(...l1), at(...l0)], what) }
  }
  return wide * high
}
/** On a face that looks to the front, or on the back of it. */
export const write = (s: Shape, text: string, u: number, v: number, w: number, high: number, thick: number, what: Paint, deep = 0.006, back = false, gap?: number) => { const d = back ? -1 : 1; return letter(s, text, high, thick, what, (a, b) => [u + a * d, v + b, w + deep * d], gap) }
