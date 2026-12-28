/** The round corners of the great hotel: three columns of windows about each, medallions and garlands between the uppermost, a low balcony all round over the doors, a dome of slate with an ornate dormer and a crown of lead. The one in the north-west has a flat face over the great door. */
import { small } from '../../../core/small'
import { bent, jambs, overhead } from '../../cibeles/bank/plan'
import { low } from '../../cibeles/masonry'
import { bracket, eye, NIGHT, own, rounded, SASH } from '../../espana/houses/plan'
import { slab } from '../../espana/mould'
import { rail } from '../../lealtad/hotel/fronts'
import { glazed, moulding, plain, reveal } from '../../oriente/opera/plan'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { carried, flat } from './bays'
import { portal } from './door'
import { arch, blocks, CORNICE, field, HEM, joints, pair, SILLS } from './fronts'
import { BAND, BELT, carve, DEEP, EAVES, FACE, face, FRIEZE, GRANITE, GREY, HONEY, LEAD, LOW, OCHRE, PARAPET, raise, SLATE, TEAL, TOP, WALL, WHITE, ARCHED, type Bay, type Tower } from './plan'

const HALF = 1.15
/** The dome from below upwards: metres from the axis, height. */
const DOME: [number, number][] = [[4.5, 24.3], [4.52, 25.2], [4.38, 26.2], [4.08, 27.2], [3.6, 28.2], [3.05, 29.1], [2.62, 29.75], [2.42, 30.15]]
/** How far the dome is from its axis at a height. */
const girth = (v: number) => { const i = Math.max(1, DOME.findIndex(([, y]) => y >= v)), [[a, p], [b, q]] = [DOME[i - 1], DOME[i]]; return a + ((b - a) * (v - p)) / (q - p) }

/** An oval medallion between two of the uppermost windows, a garland to either side, buds that hang from it. */
function medallion(s: Shape, u: number, sides: number[]) {
  eye(s, u, 20.55, 0.01, 0.4, 0.1, 0.08, HONEY, WHITE, 1.6); carve(s, 'drop', u, 19.82, 0.02, 1.05); carve(s, 'escut', u, 21.2, 0.05, 0.4)
  for (const e of sides) carve(s, 'swag', u + e * 1.05, 21.02, 0.04, 0.38)
}
/** An arch of the ground floor with a door of glass between two piers. */
function gate(s: Shape, { at: c, from: a, to: b }: Bay, ground: number, seed: number) {
  const spring = -0.1, w = -0.55, plinth = ground + 0.75
  for (const [p, q] of [[a, c - HALF], [c + HALF, b]]) { plain(s, p, q, DEEP, BAND, [], WHITE); joints(s, p, q, plinth, BELT); moulding(s, p, q, [[0.07, DEEP], [0.07, plinth - 0.05], [0, plinth]], GRANITE, 0, 0, '') }
  overhead(s, bent(c, HALF, spring, HALF, small ? 7 : 14), BAND, 0, 0.55, WHITE); jambs(s, [c - HALF, c + HALF, ground, spring], 0, 0.55, WHITE); plain(s, c - HALF, c + HALF, DEEP, ground + 0.02, [], GRANITE)
  rounded(s, c, ground + 0.1, spring, HALF, w, seed, TEAL, 1); for (const e of [-1, 0, 1]) s.box(c + e * (HALF - 0.06) - 0.07, ground, w, c + e * (HALF - 0.06) + 0.07, spring, w + 0.09, TEAL, 'ktb')
  s.box(c - HALF, ground, w, c + HALF, ground + 0.4, w + 0.08, TEAL, 'kblr'); bracket(s, c, BELT - 0.34, 0.34, BELT - 0.34 - spring - HALF + 0.12, 0.26, HONEY)
}
/** The low balcony all round, on its scrolls. */
function gallery(s: Shape, reach: number, at: number[]) {
  moulding(s, -reach, reach, [[0, BELT - 0.38], [0.86, BELT - 0.3], [0.9, BELT - 0.18], [1, BELT - 0.06], [1, BELT + 0.06], [0, BELT + 0.08]], WHITE, 0, 0, '')
  for (const u of at) { carve(s, 'ancon', u, BELT - 0.36, 0, 0.98); carve(s, 'drop', u, BELT - 2.5, 0.03, 0.36) }
  const n = Math.round((reach * 2) / 1.7), step = (reach * 2) / n
  rail(s, -reach, reach, Array.from({ length: n }, (_, i): [number, number] => [-reach + step * i + 0.45, -reach + step * (i + 1) - 0.45]), BELT + 0.06, 1.1, 0.8, WHITE, WHITE)
}
/** The ornate window in the slate: two lights, or one between two women who sit beside it. Built w metres before the axis. */
function aedicule(s: Shape, seed: number, women: boolean) {
  const w = 4.62, half = women ? 1.05 : 1.2, top = 27.62, holes = women ? [[-0.62, 0.62, 25.75, 27.35]] : [[-0.88, -0.12, 25.6, 27.4], [0.12, 0.88, 25.6, 27.4]], n = small ? 4 : 9
  plain(s, -half, half, TOP, top, holes, WHITE, w)
  holes.forEach((h, i) => { reveal(s, h, w, 0.3, WHITE); glazed(s, h, w - 0.3, own(seed, 80 + i), 2, small ? [] : [0.7], 0.05, SASH); s.box(h[0] - 0.08, h[2] - 0.14, w, h[1] + 0.08, h[2], w + 0.14, WHITE, 'k') })
  s.flat([[-half, TOP, 1.8], [-half, TOP, w], [-half, top, w], [-half, top, 1.8]], WHITE).flat([[half, TOP, w], [half, TOP, 1.8], [half, top, 1.8], [half, top, w]], WHITE)
  // Scrolls lean against it at both sides.
  if (!women) for (const e of [-1, 1]) {
    const line: Spot[] = small ? [[half, 24.4], [half + 0.85, 24.4], [half + 0.2, 27.3], [half, 27.3]] : [[half, 24.4], [half + 0.86, 24.4], [half + 1.02, 24.9], [half + 0.92, 25.35], [half + 0.6, 25.6], [half + 0.34, 26], [half + 0.24, 26.6], [half + 0.34, 27], [half + 0.2, 27.3], [half, 27.35]]
    slab(s, e > 0 ? line : line.map(([u, v]): Spot => [-u, v]).reverse(), w - 0.45, w - 0.04, WHITE); carve(s, 'drop', e * (half + 0.2), 26.9, w - 0.04, 1)
  }
  // Cornice, and a gable that rises in a bow.
  s.box(-half - 0.12, top, w - 0.5, half + 0.12, top + 0.18, w + 0.12, WHITE, 'k').box(-half - 0.3, top + 0.18, w - 0.6, half + 0.3, top + 0.36, w + 0.3, WHITE, 'k')
  const v = top + 0.36, line = low(0, v + 0.001, half + 0.28, women ? 0.55 : 0.78, n)
  for (let i = 0; i < n; i++) {
    const [[a, p], [b, q]] = [line[i], line[i + 1]]
    s.flat([[a, v, w], [b, v, w], [b, q, w], [a, p, w]], OCHRE).flat([[a, p, w], [b, q, w], [b, q, w + 0.26], [a, p, w + 0.26]], WHITE)
    s.flat([[a, p, w + 0.26], [b, q, w + 0.26], [b, q + 0.2, w + 0.26], [a, p + 0.2, w + 0.26]], WHITE).flat([[a, p + 0.2, w + 0.26], [b, q + 0.2, w + 0.26], [b, q + 0.2, 2.2], [a, p + 0.2, 2.2]], WHITE)
  }
  if (!women) { carve(s, 'cartouche', 0, v + 0.42, w + 0.05, 0.78); carve(s, 'escut', 0, v + 0.62, w + 0.3, 0.72); return }
  const x = s.place([0, 0, 0]), turn = s.turn
  for (const e of [-1, 1]) { const [a, , b] = s.place([e * (half + 0.72), 0, w - 0.1]); s.stand(a, 0, b, turn - e * 0.42); carve(s, 'literature', 0, 25.2, 0, 0.98); s.box(-0.8, TOP, -0.7, 0.8, 25.32, 0.45, WHITE, 'b').stand(x[0], 0, x[2], turn) }
  // A crown like a city wall over a shield of scrolls.
  carve(s, 'cartouche', 0, v + 0.3, w + 0.24, 0.66); s.lathe([[0.4, v + 0.7], [0.46, v + 0.84], [0.42, v + 0.92], [0.58, v + 1.28], [0.68, v + 1.32], [0.68, v + 1.46], [0.56, v + 1.48], [0.54, v + 1.36], [0, v + 1.36]], small ? 8 : 14, WHITE, 0, w - 0.1)
  if (!small) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a) * 0.58, d = w - 0.1 + Math.sin(a) * 0.58; s.box(c - 0.14, v + 1.44, d - 0.14, c + 0.14, v + 1.78, d + 0.14, WHITE, 'b') }
}
/** The dome with its round lights, and the crown of lead on top. */
function dome(s: Shape, m: Tower) {
  const n = small ? 18 : 40, at = (a: number, r: number, v: number): P3 => [Math.cos(a) * r, v, Math.sin(a) * r]
  s.stand(m.x, 0, m.z, m.turn).lathe([[4.5, TOP - 0.05], [4.5, 24.3]], n, LEAD).lathe(DOME, n, SLATE)
  s.lathe([[2.5, 30.08], [2.56, 30.2], [2.46, 30.34], [2.28, 30.42], [2.24, 30.6], [2.34, 30.68], [2.34, 30.8], [2.08, 30.92], [1.98, 31.06], [1.96, 31.5], [2.08, 31.6], [2.24, 31.72], [2.28, 31.92], [2.16, 32.02], [1.98, 32.06], [1.9, 32.2], [1.5, 32.28], [0.001, 32.34]], small ? 16 : 32, LEAD)
  const many = small ? 8 : 20
  for (let i = 0; i < many; i++) { const a = (i / many) * Math.PI * 2; s.bar(at(a, 2, 31.04), at(a, 2.04, 31.56), 0.24, 0.12, LEAD, [Math.cos(a), 0, Math.sin(a)]) }
  if (!small) for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2, line = (k: number) => a + ((k - 2) / 4) * 0.7; s.tube([0, 1, 2, 3, 4].map((k) => at(line(k), 2.42 + Math.sin((k / 4) * Math.PI) * 0.1, 30.36 - Math.sin((k / 4) * Math.PI) * 0.34)), [0.05, 0.09, 0.11, 0.09, 0.05], LEAD, 5) }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s.stand(m.x, 0, m.z, m.turn + a); carve(s, 'mask', 0, 31.86, 2.2, 0.5) }
  for (const a of [-1.5, 1.5, 2.6]) { const v = 26.9, w = girth(v); s.stand(m.x, 0, m.z, m.turn + a).box(-0.42, v - 0.55, w - 0.5, 0.42, v + 0.5, w + 0.02, LEAD, 'k'); eye(s, 0, v, w + 0.02, 0.27, 0.12, 0.1, GREY, NIGHT); if (!small) s.tube([[-0.5, v + 0.36, w + 0.04], [-0.3, v + 0.62, w + 0.08], [0, v + 0.72, w + 0.1], [0.3, v + 0.62, w + 0.08], [0.5, v + 0.36, w + 0.04]], [0.05, 0.08, 0.09, 0.08, 0.05], GREY, 5) }
  s.stand(m.x, 0, m.z, m.turn); aedicule(s, m.seed, !!m.portal); s.stand(0, 0, 0)
}

const open = (list: Bay[]): [number, number][] => list.map((b) => [b.at - 1.3, b.at + 1.3])
/** The frieze, the cornice and the parapet of a stretch from a to b with these bays. */
function top(s: Shape, bays: Bay[], a: number, b: number, seed: number) {
  bays.forEach((bay, i) => pair(s, bay, seed * 10 + i))
  const edges = [a + 0.12, ...bays.flatMap((o) => [o.at - 1.2, o.at + 1.2]), b - 0.12]; for (let i = 0; i < edges.length; i += 2) field(s, edges[i], edges[i + 1])
  moulding(s, a, b, HEM, WHITE, 0, 0, 'lr'); blocks(s, a, b); moulding(s, a, b, CORNICE, WHITE, 0, 0, 'lr'); rail(s, a, b, open(bays), TOP, PARAPET - TOP, 0.42, WHITE, WHITE)
}
export function tower(s: Shape, m: Tower, ground: (u: number, w: number) => number) {
  const { step, reach, seed } = m, bays = (m.portal ? [-1, 1] : [-1, 0, 1]).map((e): Bay => ({ kind: 'flat', at: e * step, from: m.portal ? (e < 0 ? -reach : 2.4) : e < 0 ? -reach : e * step - step / 2, to: m.portal ? (e < 0 ? -2.4 : reach) : e > 0 ? reach : e * step + step / 2 }))
  const by = m.portal ? 1.3 : 1.5, parts: Bay[][] = m.portal ? bays.map((b) => [b]) : [bays]
  raise(s, m, 'crown', (s) => { for (const p of parts) top(s, p, p[0].from, p[p.length - 1].to, seed) })
  raise(s, m, 'body', (s) => { bays.forEach((b, i) => flat(s, b, seed * 10 + i, { by })); if (!m.portal) for (const u of [-1.5, -0.5, 0.5, 1.5]) medallion(s, u * step, [-1, 1].filter((e) => Math.abs(u + e) < 1.6)) })
  raise(s, m, 'foot', (s) => {
    bays.forEach((b, i) => {
      const y = ground(b.at, 0.4), half = m.portal ? 1.2 : 1.4; plain(s, b.from, b.to, BAND, LOW, [[b.at - half, b.at + half, ...ARCHED]], WALL); arch(s, b.at, half, own(seed, 30 + i)); carried(s, b, by)
      if (!m.portal) gate(s, b, y, own(seed, 40 + i)); else { plain(s, b.from, b.to, DEEP, BAND, [], WHITE); joints(s, b.from, b.to, y + 0.75, BELT); moulding(s, b.from, b.to, [[0.07, DEEP], [0.07, y + 0.7], [0, y + 0.75]], GRANITE, 0, 0, ''); moulding(s, b.from, b.to, SILLS, WHITE, 0, 0, '') }
    })
    if (!m.portal) gallery(s, reach, [-1.5, -0.5, 0.5, 1.5].map((k) => k * step))
  })
  if (m.portal) {
    const wide = FACE.half * 2, bay: Bay = { kind: 'flat', at: FACE.half, from: 0, to: wide }, sides = (v0: number, v1: number, what = WALL) => s.flat([[0, v0, -1.4], [0, v0, 0], [0, v1, 0], [0, v1, -1.4]], what).flat([[wide, v0, 0], [wide, v0, -1.4], [wide, v1, -1.4], [wide, v1, 0]], what)
    raise(s, face(m), 'crown', (s) => { top(s, [bay], 0, wide, seed + 7); sides(FRIEZE, EAVES, WHITE); for (const u of [0, wide]) moulding(s, u ? wide : 0, u ? wide : 0, HEM, WHITE); for (const [a, b] of [[-0.86, 0], [wide, wide + 0.86]]) s.box(a, EAVES + 0.16, -1.4, b, TOP, 0.86, WHITE, 'k'); for (const u of [0.42, wide - 0.42]) s.box(u - 0.15, TOP, -0.9, u + 0.15, PARAPET, 0.4, WHITE, 'b') })
    raise(s, face(m), 'body', (s) => { flat(s, bay, seed * 10 + 7, { by: 1.6 }); sides(LOW, FRIEZE); for (const e of [-1, 1]) medallion(s, bay.at + e * 1.85, [-e]) })
    raise(s, face(m), 'foot', (s) => { portal(s, bay, ground(0, FACE.w - m.r + 0.4)); sides(DEEP, LOW) })
  }
  dome(s, m)
}
