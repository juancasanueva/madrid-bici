/** The bay of the Casino with its gate: a great arch of stone filled with iron, a balcony that swells out over it, a tall arched window under children of stone, a window of three lights, and on the cornice a gable with a garlanded arch, a crowned shield on its point, a roof of slate with two clocks behind it. */
import { small } from '../../core/small'
import type { Opening } from '../almudena/body'
import { band, scrolls, whorl } from '../armeria/iron'
import { dragged, oval, posts } from '../cibeles/masonry'
import { lid, run } from '../espana/mould'
import { leaf, risen, round as hoop } from '../manuel/plan'
import { lantern } from '../mayor/arcades'
import { DARK, glazed, ledge as lights, LIVELY, moulding, pane } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { BASE, BEAM, CORNICE, crown, DOWN, LEFT, on, PLINTH, sconce, SLAB, STRING } from './casino'
import { along, balustrade, block, both, carve, CHALK, coin, coursed, COURSES, CREAM, curl, DECK, DRAPED, fine, holed, IRON, LEAD, ledge, MARBLE, mast, plain, quad, reveal, round, SASH, SHADED, SLATE, SLIT, teeth, vine, type Hole } from './plan'

/** The middle of the bay and where it begins; the gate; the window over it; the flat pillars on either side, how far they stand out. */
export const MIDST = -10.5, EDGE = -15, GATE = { half: 2.66, spring: 3.42 } as const, TALL = { half: 1.36, spring: 13.3 } as const, PIER = [2.5, 3.6] as const, AHEAD = 0.28
/** The balcony over the gate, seen from above. */
export const BOW = { out: 1.25, more: 0.72, half: 3.45 } as const
/** The tip of the pole for the flag on it, from the middle of the bay. */
export const MAST = { u: -0.75, v: 12.4, w: 2.35 } as const
/** The gable: half as wide, its shoulders, the middle of its arch, half as wide as that and as the band round it, where the shield begins and ends, the tip of the crown. */
export const GABLE = { half: 3.8, shoulder: 33.5, spring: 31.5, inner: 1.6, outer: 2.42, crest: 36.9, block: 39.5, tip: 41.3 } as const
/** The house behind it: how far back, its eaves, the top of its slates; its clocks. */
export const BLOCK = { front: -1.1, back: -10.8, eaves: 28.3, ridge: 32.4 } as const, CLOCK = { v: 30.6, w: -5.4, r: 0.62 } as const

const arc = (c: number, v: number, r: number, n = fine(20), rise = r): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [c + Math.cos(a) * r, v + Math.sin(a) * rise] })
/** What fills the gate: two leaves of wrought iron and a fan over them, the lit hall behind. */
function ironwork(s: Shape) {
  const c = MIDST, { half, spring } = GATE, w = -0.95, low = 0.02, beam = spring + 0.1, bar = (u: number, v0: number, v1: number, t = 0.03) => s.box(u - t, v0, w - t, u + t, v1, w + t, IRON, 'tbk')
  pane(s, [c - half, c + half, low, spring], w - 0.45, LIVELY); oval(s, c, spring, half, half, w - 0.45, LIVELY)
  for (const x of [0, -half + 0.06, half - 0.06]) bar(c + x, low, beam, 0.055); for (const [v, t] of [[low + 0.06, 0.06], [1.15, 0.035], [1.45, 0.035], [beam, 0.08], [beam - 0.34, 0.03]] as const) s.box(c - half, v - t, w - 0.04, c + half, v + t, w + 0.05, IRON, 'klr')
  for (const r of [half * 0.985, half * 0.9, half * 0.42]) dragged(s, arc(c, beam, r, fine(18), r * 0.97), [[-0.03, w - 0.02], [-0.03, w + 0.04], [0.03, w + 0.04], [0.03, w - 0.02]], IRON, false)
  along(c - half + 0.1, c + half - 0.1, 0.17, (u) => bar(u, low, 1.15, 0.012)); along(c - half + 0.1, c + half - 0.1, 0.34, (u) => bar(u, 1.45, beam - 0.34, 0.012))
  for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI, p = (r: number) => [c + Math.cos(a) * r, beam + Math.sin(a) * r * 0.97, w] as const; s.bar(p(half * 0.42), p(half * 0.9), 0.03, 0.03, IRON, [0, 0, 1]) }
  if (small) return
  // Scrolls in every field, rosettes where they meet, a garland along the beam.
  along(c - half + 0.06, c + half - 0.06, 0.44, (u) => scrolls(s, u, 1.18, 0.2, 0.25, w + 0.02, IRON, false, 0.035)); for (const e of [-1, 1]) for (const x of [0.72, 1.9]) { const u = c + e * x; scrolls(s, u, 1.5, 0.55, 0.62, w + 0.03, IRON, false, 0.05, 20); scrolls(s, u, beam - 0.4, 0.55, 0.62, w + 0.03, IRON, true, 0.05, 20); for (const k of [-1, 1]) whorl(s, u + k * 0.27, 2.34, w + 0.03, 0.22, k > 0 ? Math.PI : 0, k * 1.6, 0.03, IRON, 26); s.lathe([[0, 2.2], [0.09, 2.34], [0, 2.48]], 6, IRON, u, w + 0.05) }
  along(c - half + 0.1, c + half - 0.1, 0.42, (u) => scrolls(s, u, beam - 0.31, 0.19, 0.24, w + 0.03, IRON, false, 0.03))
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI, q = (r: number): Spot => [c + Math.cos(a) * r, beam + Math.sin(a) * r * 0.97]; for (const [r, k] of [[half * 0.74, 0.25], [half * 0.52, 0.15]] as const) whorl(s, ...q(r), w + 0.03, k, a + Math.PI / 2, i < 4 ? 1.6 : -1.6, 0.028, IRON, 26) }
  for (const r of [half * 0.3, half * 0.16]) whorl(s, c, beam + r, w + 0.03, r * 0.8, 0, 1.5, 0.03, IRON, 30); band(s, Array.from({ length: 41 }, (_, i): Spot => { const a = (i / 40) * Math.PI, r = half * (0.943 + 0.028 * Math.sin(i * Math.PI * 0.5)); return [c + Math.cos(a) * r, beam + Math.sin(a) * r * 0.97] }), w + 0.03, 0.035, IRON)
}
/** The wall about the gate, its arch of long stones. */
function gate(s: Shape) {
  const c = MIDST, { half, spring } = GATE, o: Opening = { c, half, low: () => DOWN, high: (x) => spring + Math.sqrt(Math.max(half * half - x * x, 0)) }, r = half + 0.72
  risen(s, EDGE, LEFT, DOWN, () => SLAB[0] + 0.1, 0, SLIT, o, 1.45, CREAM, 4); coursed(s, EDGE, LEFT, PLINTH + 0.05, SLAB[0], [round(c, r, spring, r, true)], 0.09, 0.46, CREAM, 0.05)
  dragged(s, arc(c, spring, half), small ? [[0, 0], [0, 0.12], [0.72, 0.12], [0.72, 0]] : [[0, -0.2], [0.05, 0.04], [0.05, 0.1], [0.14, 0.13], [0.72, 0.13], [0.72, 0]], CREAM, true); both((e) => block(s, c + e * (half + 0.05), c + e * r, PLINTH, spring, 0.13, CREAM, 'kb')); if (!small) for (let i = 1; i < 15; i++) { const a = (i / 15) * Math.PI, [x, y] = [Math.cos(a), Math.sin(a)]; s.bar([c + x * (half + 0.15), spring + y * (half + 0.15), 0.123], [c + x * (r - 0.01), spring + y * (r - 0.01), 0.123], 0.03, 0.03, SLIT, [0, 0, 1]) }
  for (const [a, b] of [[EDGE, c - half - 0.02], [c + half + 0.02, LEFT]]) s.box(a, DOWN, 0, b, PLINTH - 0.1, 0.18, MARBLE, 'kb').box(a, PLINTH - 0.1, 0, b, PLINTH + 0.04, 0.24, MARBLE, 'k'); s.flat([[c - half, 0, 0.1], [c + half, 0, 0.1], [c + half, 0, -1.45], [c - half, 0, -1.45]], MARBLE)
  ironwork(s); both((e) => sconce(s, c + e * (r + 0.48))); carve(s, 'cartouche', c, spring + half + 0.66, 0.2, 0.8); curl(s, c, SLAB[0], 0.7, 0.7, 0.6, 0, CREAM)
}
/** The balcony: it stands out between two blocks and swells in the middle. */
function swelling(s: Shape) {
  const c = MIDST, { out, more, half } = BOW, n = fine(16), k = half - 0.85, bow = (by: number): Spot[] => [[c - half + by, 0], [c - half + by, out - by], [c - k, out - by], ...Array.from({ length: n - 1 }, (_, i): Spot => { const t = ((i + 1) / n) * 2 - 1; return [c + t * k, out - by + more * (1 - t * t) ** 0.8] }), [c + k, out - by], [c + half - by, out - by], [c + half - by, 0]], [v0, v1] = SLAB
  run(s, bow(0), small ? [[-0.5, v0], [-0.1, v0 + 0.1], [0, v1 - 0.25], [0, v1]] : [[-0.6, v0 - 0.12], [-0.34, v0], [-0.3, v0 + 0.14], [-0.14, v0 + 0.2], [-0.1, v0 + 0.33], [0, v0 + 0.38], [0, v1]], CREAM, false); lid(s, bow(0), v1, CREAM); lid(s, bow(0.5), v0 - 0.1, SHADED, true)
  const line = bow(0.24), inner = line.slice(2, -2); posts(s, inner, v1, 0.9, CREAM, small ? 0.5 : 0.28, 0.14); both((e) => { s.box(c + e * (half - 0.45) - 0.45, v1, out - 0.72, c + e * (half - 0.45) + 0.45, v1 + 0.94, out, CREAM, 'b'); s.box(c + e * (half - 0.24) - 0.16, v1, 0, c + e * (half - 0.24) + 0.16, v1 + 0.9, out - 0.7, CREAM, 'kbf'); for (const d of [-0.2, 0.2]) carve(s, 'ancon', c + e * (half - 0.42) + d, v0 - 0.02, 0.1, 0.78) })
}
/** The storey with the tall window: a small column on either side, children of stone on its arch; over it a window of three lights. */
function upper(s: Shape) {
  const c = MIDST, { half, spring } = TALL, v = SLAB[1], [p, q] = PIER, o: Opening = { c, half, low: () => v, high: (x) => spring + Math.sqrt(Math.max(half * half - x * x, 0)) }, from = s.corners
  risen(s, c - p, c + p, v - 0.1, () => STRING[0] + 0.1, 0, CREAM, o, 0.75, CREAM, 2); glazed(s, [c - half, c + half, v, spring], -0.7, DRAPED[2], 2, [0.25, 0.62], 0.08, SASH); oval(s, c, spring, half, half, -0.7, LIVELY); s.box(c - half, spring - 0.95, -0.75, c + half, spring - 0.7, -0.5, SASH, 'klr'); hoop(s, c, spring + 0.35, 0.62, 0.06, -0.7, -0.6, SASH)
  dragged(s, arc(c, spring, half), small ? [[0, 0], [0, 0.1], [0.34, 0.1], [0.34, 0]] : [[0, 0], [0, 0.07], [0.1, 0.07], [0.11, 0.11], [0.27, 0.11], [0.29, 0.16], [0.36, 0.16], [0.37, 0]], CREAM, true)
  both((e) => { const u = c + e * (half + 0.27); s.box(u - 0.27, v, 0, u + 0.27, 9.3, 0.5, CREAM, 'kb').lathe([[0.24, 9.3], [0.24, 9.42], [0.18, 9.5], [0.18, 11], [0.155, spring - 0.6], [0.24, spring - 0.14]], fine(10), CREAM, u, 0.24); if (!small) carve(s, 'corinth', u, spring - 0.62, 0.24, 0.42); s.box(u - 0.28, spring - 0.15, 0, u + 0.28, spring + 0.02, 0.52, CREAM, 'k') })
  carve(s, 'genius_a', c - 0.66, spring + half + 0.2, 0.36, 0.98); carve(s, 'genius_b', c + 0.66, spring + half + 0.2, 0.36, 0.98); carve(s, 'mask', c, spring + half + 0.42, 0.16, 1.05); vine(s, c, spring, half, 0.13, CREAM); mast(s, c + MAST.u, [SLAB[1] + 0.3, 0.9], [MAST.v, MAST.w], IRON); both((e) => carve(s, 'drop', c + e * 2.02, spring + 1.5, 0.05, 0.9)); lantern(s, c, spring + 0.35, 0.55, half + 0.5, 1.5)
  moulding(s, c - p, c + p, [[0, 17.35], [0.1, 17.35], [0.12, 17.45], [0.26, 17.54], [0.3, 17.7], [0, 17.76]], CREAM)
  const mid: Hole = [0.66, 17.9, 19.95], holes = [holed(c, mid), [c - 1.68, c - 1.02, 17.9, 19.95], [c + 1.02, c + 1.68, 17.9, 19.95]]; plain(s, c - p, c + p, STRING[0], BEAM + 0.05, holes, CREAM); holes.forEach((h, i) => { reveal(s, h, 0, 0.34, CREAM); glazed(s, h, -0.34, DRAPED[i], i ? 1 : 2, [], 0.07, SASH) }); for (const x of [-1.84, -0.84, 0.84, 1.84]) { block(s, c + x - 0.13, c + x + 0.13, 17.76, 20.05, 0.12, CREAM, 'kb'); block(s, c + x - 0.18, c + x + 0.18, 20.05, 20.25, 0.17, CREAM) }
  // The flat pillars with their sunk fields, a round shield on each; courses outside them.
  both((e) => { const [a, b] = [Math.min(c + e * p, c + e * q), Math.max(c + e * p, c + e * q)], m = (a + b) / 2; s.box(a - 0.08, SLAB[0] - 0.05, 0, b + 0.08, 9.5, AHEAD + 0.1, CREAM, 'kb').box(a, 9.5, 0, b, BEAM, AHEAD, CREAM, 'ktb').box(a - 0.06, BEAM - 0.22, 0, b + 0.06, BEAM, AHEAD + 0.06, CREAM, 'k'); for (const [x, y] of [[9.9, 16.7], [18.35, 19.9]]) { s.box(a + 0.26, x, 0, b - 0.26, y, AHEAD + 0.003, SHADED, 'klrtb'); dragged(s, [[a + 0.26, x], [a + 0.26, y], [b - 0.26, y], [b - 0.26, x], [a + 0.26, x]], [[0, AHEAD], [0, AHEAD + 0.04], [0.06, AHEAD + 0.04], [0.06, AHEAD]], CREAM, false) } coin(s, m, 17.5, AHEAD + 0.05, 0.46, CREAM, fine(16)); hoop(s, m, 17.5, 0.44, 0.06, AHEAD, AHEAD + 0.11, CREAM); carve(s, 'mask', m, 17.5, AHEAD + 0.05, 0.62) })
  for (const [a, b] of [[EDGE, c - q], [c + q, LEFT]]) { plain(s, a, b, SLAB[0], BEAM + 0.05, [], SLIT); coursed(s, a, b, SLAB[0], BEAM, [], 0.1, 0.5, CREAM, 0.055) }
  crown(s, EDGE, LEFT); both((e) => crown(s, Math.min(c + e * p, c + e * q) - 0.06, Math.max(c + e * p, c + e * q) + 0.06, AHEAD)); carve(s, 'scrolls', c - 1.1, 20.87, 0.05, 0.8); carve(s, 'scrolls', c + 1.1, 20.87, 0.05, 0.8); both((e) => both((k) => curl(s, c + e * (p + q) / 2 + k * 0.28, 21.36, 0.66, 0.5, 0.26, AHEAD + 0.04, CREAM))); lights(s, from, BASE, v)
}

/** Where the gable ends above, so far from its middle: level shoulders, a bow, a step up to the shield. */
export const edge = (x: number) => { const a = Math.abs(x), { shoulder, spring, crest } = GABLE; return a > 3.3 ? shoulder : a > 1.75 ? spring + 4.6 * Math.sqrt(1 - (a / 4) ** 2) : a > 1.45 ? 35.63 + ((crest - 35.63) * (1.75 - a)) / 0.3 : crest }
/** The gable over the cornice. */
function gable(s: Shape) {
  const { half, shoulder, spring, inner, outer, crest, block: top, tip } = GABLE, foot = CORNICE[1] - 0.05, sill = 23.3, from = s.corners; on(s, MIDST, -0.12)
  const arch = (r: number): Opening => ({ c: 0, half: r, low: () => sill, high: (x) => spring + Math.sqrt(Math.max(r * r - x * x, 0)) }), back = -1.25
  risen(s, -half, half, foot, edge, 0, COURSES, arch(outer), 0.22, CREAM, fine(36), [-3.3, -1.75, -1.45, 1.45, 1.75, 3.3]); risen(s, -outer, outer, sill, (x) => spring + Math.sqrt(Math.max(outer * outer - x * x, 0)), -0.22, CREAM, arch(inner), 1, CREAM, fine(24))
  // The moulding along its edge, its blocks at the foot, a ledge half way up.
  const rim: Spot[] = [[-half, shoulder], [-3.3, shoulder], ...Array.from({ length: fine(12) + 1 }, (_, i): Spot => { const x = -3.3 + (1.55 * i) / fine(12); return [x, edge(x + 1e-4)] }), [-1.45, crest]], over: Spot[] = small ? [[0, back], [0, 0.14], [0.26, 0.2], [0.26, back]] : [[0, back], [0, 0.1], [0.08, 0.12], [0.12, 0.2], [0.26, 0.24], [0.28, back]]
  dragged(s, rim, over, CREAM); dragged(s, rim.map(([x, y]): Spot => [-x, y]).reverse(), over, CREAM)
  both((e) => { block(s, e * (outer + 0.02), e * (half + 0.1), foot, 23.2, 0.12, CREAM, 'kb'); ledge(s, Math.min(e * (outer + 0.02), e * (half + 0.12)), Math.max(e * (outer + 0.02), e * (half + 0.12)), [28.75, 29.25], CREAM, { out: 0.24 }) }); block(s, -outer, outer, foot, sill, 0, CREAM, 'kb'); teeth(s, -outer, outer, 22.9, 23.1, 0, 0.09, 0.26, CREAM)
  // The garland round the arch: round stones, bunches of fruit between them.
  both((e) => { for (let i = 0; i < 6; i++) { const v = 24 + i * 1.5; coin(s, e * 2.01, v, -0.16, 0.24, CREAM, fine(12)); hoop(s, e * 2.01, v, 0.24, 0.035, -0.22, -0.1, CREAM, 10); if (!small && i < 5) carve(s, 'drop', e * 2.01, v + 1.2, -0.2, 0.5) } }); for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI, [x, y] = [Math.cos(a) * 2.01, spring + Math.sin(a) * 2.01]; if (i % 2) { coin(s, x, y, -0.16, 0.24, CREAM, fine(12)); hoop(s, x, y, 0.24, 0.035, -0.22, -0.1, CREAM, 10) } else carve(s, 'rosette', x, y, -0.2, 0.5) }
  // Three lights below, a beam with shields, turned posts, the round head over them.
  const w = -1.15; quad(s, -inner, inner, sill, 24.5, w + 0.02, SHADED); quad(s, -inner, inner, 27.05, 30.2, w, CREAM); balustrade(s, -inner + 0.02, inner - 0.02, sill + 0.05, -0.55, 1, CREAM, [-0.72, 0.72], 0.16, 0.26); for (const [a, b, n] of [[-0.56, 0.56, 2], [-1.6, -0.9, 1], [0.9, 1.6, 1]] as const) glazed(s, [a, b, 24.4, 27.05], w + 0.02, n > 1 ? DRAPED[4] : DARK, n, [0.74], 0.06, SASH); for (const x of [-0.73, 0.73, -1.55, 1.55]) { block(s, x - 0.16, x + 0.16, 24.3, 26.85, -0.72, CREAM, 'kb', w); block(s, x - 0.22, x + 0.22, 26.85, 27.05, -0.64, CREAM, 'k', w) }
  s.box(-inner, 27.05, w, inner, 27.3, -0.66, CREAM, 'klr').box(-inner, 27.3, w, inner, 28.3, -0.72, CREAM, 'klrtb').box(-inner, 28.3, w, inner, 28.95, -0.5, CREAM, 'klr'); for (const x of [-1.2, 0, 1.2]) { coin(s, x, 27.8, -0.68, 0.21, SHADED, fine(12)); hoop(s, x, 27.8, 0.21, 0.04, -0.72, -0.62, CREAM, 10) } for (const x of [-0.62, 0.62]) for (const k of [-0.1, 0, 0.1]) s.box(x + k - 0.035, 27.35, -0.72, x + k + 0.035, 28.25, -0.66, CREAM, 'ktb')
  balustrade(s, -inner + 0.02, inner - 0.02, 28.95, -0.62, 0.95, CREAM, [-0.72, 0.72], 0.16, 0.26); oval(s, 0, 30.1, inner, spring + inner - 30.1, w + 0.03, LIVELY); for (const x of [-0.62, 0, 0.62]) s.box(x - 0.045, 30.1, w, x + 0.045, spring + Math.sqrt(inner * inner - x * x) - 0.02, w + 0.1, SASH, 'ktb'); s.box(-inner, 30.02, w, inner, 30.14, w + 0.1, SASH, 'klr'); both((e) => s.lathe([[0.1, 29.9], [0.17, 30.02], [0.18, 30.16], [0.1, 30.24], [0.12, 30.32], [0, 30.46]], fine(8), CREAM, e * 0.72, -0.62))
  // Rolled stones on its shoulders; the shield on its point between more of them, under a crown.
  both((e) => { const u = e * 3.62; s.box(u - 0.36, shoulder + 0.25, -0.9, u + 0.36, shoulder + 0.45, 0.16, CREAM, 'b'); hoop(s, u, shoulder + 0.78, 0.25, 0.09, -0.5, 0.06, CREAM, 12); coin(s, u, shoulder + 0.78, -0.1, 0.18, CREAM, fine(10)); leaf(s, u, shoulder + 0.9, 0.8, 0.75, -0.4, -0.12, CREAM); curl(s, u + e * 0.12, shoulder - 0.05, 1.5, 0.3, 0.5, 0.02, CREAM) })
  s.box(-1.95, crest, -1.15, 1.95, crest + 0.36, 0.34, CREAM); const at = crest + 0.36; risen(s, -1.5, 1.5, at, (x) => at + (Math.abs(x) > 1.05 ? 0.75 : top - at), 0.1, CREAM, undefined, 0, CREAM, 2, [-1.05, 1.05]); s.box(-1.05, at, -0.85, 1.05, top, 0.1, CREAM, 'fb')
  both((e) => { hoop(s, e * 1.36, at + 0.42, 0.28, 0.1, -0.5, 0.3, CREAM, 12); coin(s, e * 1.36, at + 0.42, 0.18, 0.2, CREAM, fine(10)); block(s, e * 0.62, e * 1.28, top - 0.3, top, 0.34, CREAM, 'k'); whorl(s, e * 0.5, top + 0.06, 0.24, 0.3, e > 0 ? 0 : Math.PI, e * 1.5, 0.1, CREAM); carve(s, 'drop', e * 0.86, top - 0.5, 0.14, 0.72) }); carve(s, 'escut', 0, at + 1.15, 0.2, 1.3); carve(s, 'cartouche', 0, at + 0.12, 0.26, 0.5)
  s.lathe([[0.55, top - 0.1], [0.62, top + 0.12], [0.5, top + 0.3], [0.52, top + 0.66], [0.72, top + 0.82], [0.76, top + 1], [0.5, top + 1.1]], fine(16), CREAM, 0, -0.3); for (let i = 0; i < fine(10); i++) { const a = (i / fine(10)) * Math.PI * 2, [x, z] = [Math.cos(a), Math.sin(a)]; s.lathe([[0, top + 0.9], [0.17, top + 1.12], [0.14, top + 1.34], [0, top + 1.5]], 5, CREAM, x * 0.62, -0.3 + z * 0.62) } s.lathe([[0.3, top + 1], [0.34, top + 1.3], [0.16, top + 1.55], [0, tip]], fine(8), CREAM, 0, -0.3)
  // What holds it at its sides: blocks that roll up against it; the blocks end at the next house to the left.
  both((e) => { const far = e > 0 ? half + 0.85 : half + 0.62; block(s, e * half, e * far, foot, 25.4, -0.3, CREAM, 'b', -1.15); block(s, e * half, e * (far + 0.06), 25.4, 25.62, -0.24, CREAM, '', -1.2); block(s, e * half, e * (half + 0.42), 25.62, 27, -0.36, CREAM, 'b', -1.1); hoop(s, e * (half + 0.34), 25.98, 0.24, 0.11, -1.05, -0.28, CREAM, 12); hoop(s, e * (half + 0.24), 27.16, 0.2, 0.09, -1.05, -0.3, CREAM, 12); leaf(s, e * (half + 0.22), 27.2, 0.6, 0.9, -0.9, -0.5, CREAM) }); lights(s, from, BASE, CORNICE[1])
}
/** A clock in a dormer of dark metal, on the slope of the slates. */
function clock(s: Shape) {
  const { v, r } = CLOCK, d = 0.2; s.box(-1, BLOCK.eaves + 0.3, -1.2, 1, v + 0.75, d - 0.08, LEAD, 'kb'); hoop(s, 0, v, r, 0.13, d - 0.1, d + 0.14, LEAD, 24); coin(s, 0, v, d, r + 0.02, CHALK, fine(28)); hoop(s, 0, v, r - 0.03, 0.02, d, d + 0.03, IRON, 24)
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, p = (k: number) => [Math.sin(a) * k, v + Math.cos(a) * k, d + 0.02] as const; s.bar(p(r - 0.2), p(r - 0.07), i % 3 ? 0.03 : 0.06, 0.02, IRON, [0, 0, 1]) } for (const [a, l, t] of [[0.62, 0.28, 0.05], [2.2, 0.47, 0.035]]) s.bar([0, v, d + 0.03], [Math.sin(a) * l, v + Math.cos(a) * l, d + 0.03], t, 0.02, IRON, [0, 0, 1])
  // Rolls on both sides, a bowed hood with a shell and a knob over it.
  both((e) => { hoop(s, e * 1.1, v - 0.62, 0.3, 0.12, -0.6, d, LEAD, 14); hoop(s, e * 1.02, v + 0.5, 0.2, 0.09, -0.6, d, LEAD, 12); block(s, e * 0.7, e * 1.3, BLOCK.eaves + 0.3, v - 0.95, d + 0.05, LEAD, 'kb', -0.8) }); dragged(s, arc(0, v + 0.7, 1.08, fine(14), 0.62), [[0, -1], [0, d + 0.1], [0.2, d + 0.2], [0.24, -1]], LEAD); s.flat([...arc(0, v + 0.7, 1.08, fine(14), 0.62)].reverse().map(([x, y]) => [x, y, d - 0.05] as const), LEAD)
  carve(s, 'shell', 0, v + 1.42, 0.1, 0.8); s.lathe([[0.2, v + 1.5], [0.28, v + 1.9], [0.14, v + 2.2], [0.2, v + 2.45], [0, v + 2.8]], fine(8), LEAD, 0, -0.1)
}
/** The house behind the gable, its steep slates, a fringe of iron on their edge, a clock to either side. */
function house(s: Shape) {
  const c = MIDST, { half } = GABLE, { front, back, eaves, ridge } = BLOCK, ring: Spot[] = [[c - half, front], [c + half, front], [c + half, back], [c - half, back]]; on(s, 0, 0)
  run(s, ring, [[0, CORNICE[1] - 0.1], [0, eaves - 0.45]], COURSES); run(s, ring, small ? [[0, eaves - 0.45], [0.35, eaves], [0.35, eaves + 0.2], [-0.2, eaves + 0.24]] : [[0, eaves - 0.45], [0.08, eaves - 0.45], [0.1, eaves - 0.25], [0.3, eaves - 0.1], [0.36, eaves + 0.02], [0.36, eaves + 0.2], [-0.2, eaves + 0.24]], CREAM); run(s, ring, [[-0.1, eaves + 0.2], [-0.35, 30], [-0.95, ridge]], SLATE); run(s, ring, [[-0.95, ridge - 0.05], [-0.82, ridge], [-0.82, ridge + 0.2], [-1, ridge + 0.26]], LEAD)
  lid(s, ring.map(([u, w]): Spot => [u + (u < c ? 0.95 : -0.95), w + (w > -5 ? -0.95 : 0.95)]), ridge + 0.2, DECK); for (const [k, far] of [[half, CLOCK.w]] as const) both((e) => { on(s, c + e * (k - 0.1), far, (e * Math.PI) / 2); clock(s) })
  both((e) => { on(s, c + e * (half - 0.88), (front + back) / 2, (e * Math.PI) / 2); const l = (front - back) / 2 - 1; along(-l, l, 0.3, (u) => s.flat([[u - 0.05, ridge + 0.24, 0], [u + 0.05, ridge + 0.24, 0], [u, ridge + 0.72, 0]], IRON, true)); s.box(-l, ridge + 0.42, -0.015, l, ridge + 0.46, 0.015, IRON) }); on(s, 0, 0)
}
export function tower(s: Shape) { on(s, 0, 0); gate(s); swelling(s); upper(s); gable(s); house(s) }
