/** The long wings on both sides of the front of the cathedral, a pavilion at the end of each: three rows of windows in deep courses, a balustrade; saints of bronze in the niches of the pavilions. */
import { small } from '../../core/small'
import { here, whorl, along } from '../armeria/iron'
import { ancon } from '../armeria/brackets'
import { edged } from '../armeria/walls'
import { dragged } from '../cibeles/masonry'
import { lid, slab } from '../espana/mould'
import { balusters, framed, glazed, plain, reveal, ring } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import type { Spot } from '../thing'
import { carved, cast, FLOOR, GREY, IRON, LEAD, PALE, PLAIN, plinth, quad, rusticated, SHADOW } from './plan'

const FRAME = paint([0.5, 0.5, 0.48], 'plain', { rough: 0.5 })
/** The windows of the ground floor, the little ones over them, those of the upper floor: half as wide, foot and head; the band between, the cornice, the top of the parapet. */
const ROWS = [[0.72, 2.2, 5.35], [0.6, 7.25, 8.15], [0.62, 10.6, 13.1]] as const, BAND = [9.45, 10.35] as const, EAVES = 14.3, CORNICE = 15.4, TOP = 16.9
/** A side: its ends from left to right as one sees it from outside, its windows metres from the left end, blind ones without the little row; a wall down the slope; far: seen from the park. */
export interface Side { left: Spot; right: Spot; windows: number[]; deep?: number; far?: boolean; niche?: number; saint?: 'king_a' | 'king_b' }
const even = (long: number, n: number, from = 0, to = long) => Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n)
/** The front stands in the land register in these places; the wings lie five metres behind the towers. */
export const SIDES: Side[] = [
  { left: [54.9, 56.6], right: [19.45, 56.6], windows: even(35.45, 6, 4.2, 34.6) }, { left: [-19.45, 56.2], right: [-54.7, 56.2], windows: even(35.25, 6, 0.85, 31.1) },
  { left: [66.8, 52], right: [54.9, 52], windows: [], niche: 5.95, saint: 'king_a' }, { left: [-54.7, 51.4], right: [-66.8, 51.4], windows: [], niche: 6.05, saint: 'king_b' },
  { left: [54.9, 52], right: [54.9, 56.6], windows: [] }, { left: [-54.7, 56.2], right: [-54.7, 51.4], windows: [] },
  { left: [66.8, 98.7], right: [66.8, 52], windows: even(46.7, 9) }, { left: [34, 98.7], right: [66.8, 98.7], windows: even(32.8, 6), far: true },
  { left: [-66.8, 51.4], right: [-66.8, 66.6], windows: even(15.2, 3), deep: 12, far: true }, { left: [-66.8, 66.6], right: [-54.7, 66.6], windows: even(12.1, 2), deep: 14, far: true }, { left: [-54.7, 65.7], right: [-21.4, 65.7], windows: even(33.3, 6), deep: 13, far: true },
]
const long = ({ left, right }: Side) => Math.hypot(right[0] - left[0], right[1] - left[1])

/** What the courses leave free for the windows of all rows. */
const spared = (list: number[]) => (v0: number, v1: number): [number, number][] => list.flatMap((c) => ROWS.flatMap(([half, foot, head]): [number, number][] => (v1 > foot + 0.02 && v0 < head - 0.02 ? [[c - half, c + half]] : [])))
function windows(s: Shape, c: number, seed: number, far: boolean) {
  for (const [i, [half, foot, head]] of ROWS.entries()) {
    const hole = [c - half, c + half, foot, head], deep = 0.32
    reveal(s, hole, 0, deep, i === 1 ? PLAIN : PALE); glazed(s, hole, -deep, (seed + i * 0.37) % 1, 2, i === 1 || far ? [] : [0.3, 0.62], 0.05, FRAME)
    if (i === 1) continue
    framed(s, hole, 0, 0.26, 0.12, PALE); s.box(c - half - 0.42, foot - 0.22, 0, c + half + 0.42, foot, 0.32, PALE, 'k')
    if (i === 2) { edged(s, c - half - 0.36, c + half + 0.36, 0, [[0.12, head + 0.26], [0.32, head + 0.36], [0.34, head + 0.48], [0, head + 0.54]], PALE); continue }
    // On the ground floor a hood on brackets and iron bars.
    edged(s, c - half - 0.4, c + half + 0.4, 0, [[0.12, head + 0.26], [0.16, head + 0.34], [0.38, head + 0.5], [0.42, head + 0.66], [0, head + 0.76]], PALE)
    if (!far) for (const e of [-1, 1]) ancon(s, c + e * (half + 0.13), head + 0.34, 0.1, 0.5, 0.1, PALE)
    if (!small && !far) { for (let k = 1; k < 8; k++) { const u = c - half + (k * half * 2) / 8; s.box(u - 0.014, foot, -0.12, u + 0.014, head, -0.092, IRON, 'ktb') } for (const v of [0.28, 0.72]) s.box(c - half, foot + (head - foot) * v - 0.02, -0.13, c + half, foot + (head - foot) * v + 0.02, -0.09, IRON, 'klr') }
  }
}
function side(s: Shape, m: Side, seed: number) {
  const l = long(m), turn = Math.atan2(m.right[1] - m.left[1], m.right[0] - m.left[0]), far = !!m.far
  here(s, ...m.left, FLOOR, turn)
  const free = m.niche === undefined ? spared(m.windows) : (v0: number, v1: number): [number, number][] => (v1 > 2.1 && v0 < 6.75 ? [[m.niche! - 1.3, m.niche! + 1.3]] : [])
  edged(s, 0, l, 0, plinth(-0.5, 2, 0.14), PALE, 0, 0); rusticated(s, 0, l, 1.5, BAND[0], 0, free, far ? 2 : 1)
  // The courses leave out whole rows: behind them the wall goes on, as close to every window as it can.
  plain(s, 0, l, 1.5, BAND[0], m.niche !== undefined ? [[m.niche - 1.3, m.niche + 1.3, 1.5, 6.85]] : m.windows.flatMap((c) => ROWS.slice(0, 2).map(([half, foot, head]) => [c - half, c + half, foot, head])), PLAIN, -0.045)
  quad(s, 0, l, BAND[0], BAND[1], 0, PLAIN); for (const [a, b, out] of [[BAND[0], BAND[0] + 0.25, 0.14], [BAND[1] - 0.16, BAND[1], 0.1]]) edged(s, 0, l, 0, [[0, a], [out * 0.7, a + 0.04], [out, a + (b - a) * 0.6], [out, b - 0.02], [0, b]], PALE)
  edged(s, 0, l, 0, [[0, 6.55], [0.09, 6.6], [0.09, 6.78], [0, 6.84]], PALE)
  if (m.niche === undefined) {
    // The upper wall is smooth.
    let at = 0; const [half, foot, head] = ROWS[2]; for (const c of [...m.windows, l + half]) { quad(s, at, c - half, BAND[1], EAVES, 0); if (c < l) { quad(s, c - half, c + half, BAND[1], foot, 0); quad(s, c - half, c + half, head, EAVES, 0) } at = c + half }
    m.windows.forEach((c, i) => windows(s, c, (seed + i * 0.618) % 1, far))
  } else head(s, m.niche, m.saint!, l)
  edged(s, 0, l, 0, [[0, EAVES - 0.05], [0.06, EAVES], [0.06, EAVES + 0.3], [0.14, EAVES + 0.36], [0.2, EAVES + 0.52], [0.46, EAVES + 0.64], [0.5, EAVES + 0.86], [0.6, CORNICE - 0.04], [0, CORNICE + 0.02]], PALE)
  // Over it a parapet, a short stretch of balusters over every window.
  const w = -0.05, spots = m.niche === undefined ? m.windows : []; let at = 0
  for (const c of [...spots, l + 0.9]) { const a = Math.min(c - 0.9, l); s.box(at, CORNICE, w - 0.24, a, TOP - 0.2, w + 0.18, GREY, 'tb').box(at, TOP - 0.22, w - 0.3, a, TOP, w + 0.28, PALE, 'b').box(at, CORNICE, w, a, CORNICE + 0.3, w + 0.24, PALE, 'kb'); if (c < l) balusters(s, a, c + 0.9, CORNICE + 0.06, w, TOP - CORNICE - 0.06, PALE, far || small ? 0.6 : 0.34); at = c + 0.9 }
  if (m.deep) s.flat([[-0.3, -m.deep, 1], [l + 0.3, -m.deep, 1], [l + 0.14, -0.4, 0.14], [-0.14, -0.4, 0.14]], GREY)
}
/** The head of a pavilion: a saint of bronze in a tall niche, over him a great scene in white stone, a gable with a shield between scrolls. */
function head(s: Shape, c: number, saint: 'king_a' | 'king_b', l: number) {
  const r = 1.12, foot = 2.1, from = 5.35, n = small ? 8 : 14, m = n / 2, deep = 1.05, at = (t: number, q: number): Spot => [c + Math.cos(t * Math.PI) * q, from + Math.sin(t * Math.PI) * q]
  // Between the courses and the round of the niche, and the niche itself.
  for (const e of [-1, 1]) { const [a, b] = [c + e * 1.32, c + e * r].sort((p, q) => p - q); quad(s, a, b, 2, from, 0) }
  for (let i = 0; i < n; i++) { const [a, b] = [at(i / n, r), at((i + 1) / n, r)]; s.flat([[...a, 0], [a[0], 6.9, 0], [b[0], 6.9, 0], [...b, 0]], PLAIN) }
  for (const e of [-1, 1]) { const [a, b] = [c + e * 1.32, c + e * r].sort((p, q) => p - q); quad(s, a, b, from, 6.9, 0) }
  const bow = (t: number, v: number): P3 => [c - Math.cos(t * Math.PI) * r, v, -Math.sin(t * Math.PI) * deep]
  for (let i = 0; i < n; i++) { s.flat([bow(i / n, foot), bow((i + 1) / n, foot), bow((i + 1) / n, from), bow(i / n, from)], SHADOW); for (let j = 0; j < m; j++) { const p = (x: number, y: number): P3 => { const a = (y * Math.PI) / 2, q = Math.cos(a); return [c - Math.cos(x * Math.PI) * r * q, from + Math.sin(a) * r, -Math.sin(x * Math.PI) * deep * q] }; s.flat([p(i / n, j / m), p((i + 1) / n, j / m), p((i + 1) / n, (j + 1) / m), p(i / n, (j + 1) / m)], SHADOW) } }
  s.flat([...along(n, (t): P3 => bow(t, foot))].reverse(), PALE)
  ring(s, c, r, from, 0.28, 0, 0.14, PALE, n); for (const e of [-1, 1]) s.box(Math.min(c + e * r, c + e * (r + 0.28)), foot - 0.1, 0, Math.max(c + e * r, c + e * (r + 0.28)), from, 0.14, PALE, 'k')
  s.box(c - r - 0.5, foot - 0.35, 0, c + r + 0.5, foot, 0.42, PALE, 'k').box(c - 0.7, foot, -0.6, c + 0.7, foot + 0.4, 0.3, PALE, 'b'); cast.put(s, saint, c, foot + 0.4, -0.15, 1.12)
  // The scene.
  const o = [c - 4.1, c + 4.1, 9.75, 13.9]
  quad(s, 0, o[0], BAND[1], EAVES, 0); quad(s, o[1], l, BAND[1], EAVES, 0); quad(s, o[0], o[1], o[2], o[3], 0.02, PALE); quad(s, o[0], o[1], o[3], EAVES, 0); framed(s, o, 0, 0.26, 0.16, PALE, 0.26)
  for (const [i, e] of [-1.5, -0.5, 0.5, 1.5].entries()) carved.put(s, i % 2 ? 'relief_a' : 'relief_b', c + e * 2, 10.3, 0.05, 1.28); carved.put(s, 'medal_a', c, 12.95, 0.05, 1); for (const e of [-1, 1]) carved.put(s, 'swag', c + e * 2.3, 13.1, 0.05, 0.7)
  // The gable.
  const y = TOP
  s.box(c - 3.3, CORNICE, -0.6, c + 3.3, y + 0.1, 0.32, PALE, 'b')
  for (const e of [-1, 1]) { slab(s, ([[1.2, y + 0.1], [3.1, y + 0.1], [2.9, y + 0.55], [2.2, y + 0.75], [1.75, y + 1.3], [1.6, y + 2.3], [1.2, y + 2.7]] as Spot[]).map(([u, v]): Spot => [c + e * u, v]), -0.45, 0.2, GREY); whorl(s, c + e * 2.72, y + 0.52, 0.24, 0.36, 0, e * 1.5, 0.1, PALE) }
  s.box(c - 1.25, y + 0.1, -0.45, c + 1.25, y + 2.75, 0.24, GREY, 'b'); dragged(s, [[c - 1.75, y + 2.65], [c - 1, y + 2.95], [c, y + 3.2], [c + 1, y + 2.95], [c + 1.75, y + 2.65]], [[0, -0.55], [0, 0.4], [0.2, 0.56], [0.32, 0.58], [0.34, -0.55]], PALE); s.box(c - 1.3, y + 2.6, -0.45, c + 1.3, y + 3, 0.24, GREY, 'b'); carved.put(s, 'royal', c, y + 0.3, 0.26, 0.74)
}
export function wings(s: Shape) {
  SIDES.forEach((m, i) => side(s, m, (0.17 + i * 0.29) % 1))
  here(s, 0, 0, FLOOR)
  for (const r of [[[54.9, 56.6], [66.8, 56.6], [66.8, 98.7], [59.4, 98.7], [59.4, 65.6], [19.4, 65.6], [19.4, 56.6]], [[54.9, 52], [66.8, 52], [66.8, 56.7], [54.9, 56.7]], [[34, 65.5], [40.8, 65.5], [40.8, 98.7], [34, 98.7]], [[40.7, 65.5], [59.5, 65.5], [59.5, 72.4], [40.7, 72.4]], [[40.7, 91.1], [59.5, 91.1], [59.5, 98.7], [40.7, 98.7]], [[-54.7, 56.2], [-19.4, 56.2], [-19.4, 65.7], [-54.7, 65.7]], [[-66.8, 51.4], [-54.7, 51.4], [-54.7, 66.6], [-66.8, 66.6]]] as Spot[][]) lid(s, r, CORNICE + 0.05, LEAD)
  s.stand(0, 0, 0)
}
