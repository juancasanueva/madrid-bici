/** The roof of the bank: slate that leans back from the parapet, dormers with little gables, a crest of iron along the ridge, higher hats over the two pavilions in the middle. */
import { small } from '../../../core/small'
import { own } from '../../espana/houses/plan'
import { outwards } from '../../espana/mould'
import { pane } from '../../oriente/opera/plan'
import { paint, type P3, type Shape } from '../../shape'
import type { Spot } from '../../thing'
import { ahead, dragged, low } from '../masonry'
import { FOOT, HULL, IRON, LEAD, PARTS, RIDGE, SLATE, TOP, WALLS } from './plan'

/** How far behind the wall the slate begins, and the ridge. */
const EDGE = 1.2, BACK = 4.3
const drawn = (by: number): Spot[] => { const out = outwards(HULL); return HULL.map(([x, z], i) => [x - out[i][0] * by, z - out[i][1] * by]) }

/** A window in the slate under a gable, or, over the pavilions, under a round one. */
function dormer(s: Shape, c: number, seed: number, great = false) {
  const half = great ? 1.35 : 0.72, foot = TOP + 0.5, high = great ? 22.6 : 22, w = -1.35, back = -4
  s.box(c - half - 0.26, foot, back, c - half, high, w, LEAD, 'kbt').box(c + half, foot, back, c + half + 0.26, high, w, LEAD, 'kbt').box(c - half, foot, w - 0.3, c + half, foot + 0.45, w - 0.02, LEAD, 'kb')
  pane(s, [c - half, c + half, foot + 0.45, high], w - 0.25, own(seed, c)); s.box(c - 0.05, foot + 0.45, w - 0.25, c + 0.05, high, w - 0.18, IRON, 'ktb')
  if (great) {
    const line = low(c, high + 0.3, half + 0.55, 0.85, small ? 6 : 12); s.box(c - half - 0.5, high, back, c + half + 0.5, high + 0.3, w + 0.22, LEAD, 'kb')
    line.slice(1).forEach((b, i) => { const a = line[i]; s.flat([[a[0], a[1], w + 0.2], [b[0], b[1], w + 0.2], [b[0], b[1], back - 0.6], [a[0], a[1], back - 0.6]], LEAD).flat([[a[0], high + 0.3, w + 0.1], [b[0], high + 0.3, w + 0.1], [b[0], b[1], w + 0.1], [a[0], a[1], w + 0.1]], LEAD) }); dragged(s, line, [[-0.08, w + 0.1], [-0.08, w + 0.28], [0.12, w + 0.34], [0.14, w + 0.1]], LEAD, false)
  } else {
    s.box(c - half - 0.4, high, back, c + half + 0.4, high + 0.2, w + 0.16, LEAD, 'kb'); const top = high + 0.85, e = half + 0.46
    s.flat([[c - e, high + 0.2, w + 0.2], [c, top, w + 0.2], [c, top, back - 0.6], [c - e, high + 0.2, back - 0.6]], LEAD, true).flat([[c, top, w + 0.2], [c + e, high + 0.2, w + 0.2], [c + e, high + 0.2, back - 0.6], [c, top, back - 0.6]], LEAD, true).flat([[c - e, high + 0.2, w + 0.1], [c + e, high + 0.2, w + 0.1], [c, top, w + 0.1]], LEAD)
    if (!small) dragged(s, [[c - e, high + 0.2], [c, top], [c + e, high + 0.2]], [[-0.02, w + 0.1], [-0.02, w + 0.24], [0.1, w + 0.28], [0.12, w + 0.1]], LEAD)
  }
  s.lathe([[0.07, (great ? high + 1.15 : high + 0.85)], [0.12, (great ? high + 1.3 : high + 1)], [0.001, (great ? high + 1.6 : high + 1.3)]], 5, LEAD, c, w + 0.1)
}
/** Points and rings of iron along a line. */
function crest(s: Shape, a: P3, b: P3) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / (small ? 1.6 : 0.42))), at = (t: number, v: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + v, a[2] + (b[2] - a[2]) * t]
  s.bar(at(0, 0.08), at(1, 0.08), 0.05, 0.05, IRON); s.bar(at(0, 0.42), at(1, 0.42), 0.035, 0.035, IRON)
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, d = 0.36 / n; s.flat([at(t - d * 0.12, 0), at(t + d * 0.12, 0), at(t + d * 0.1, 0.62), at(t, 0.86), at(t - d * 0.1, 0.62)], IRON, true); if (!small) s.flat([at(t - d, 0.24), at(t, 0.1), at(t + d, 0.24), at(t, 0.36)], IRON, true) }
}
/** The hat over the middle of a front: it rises steeply, bends, and ends in a small platform with a railing and a spike. */
function hat(s: Shape, c: number, seed: number) {
  const levels: [half: number, front: number, back: number, v: number][] = [[11.2, -1.1, -12.4, TOP], [9.4, -2.3, -11.4, 23.6], [6.2, -4.2, -9.6, 25.6], [3.2, -5.6, -8.2, 27], [2.6, -5.9, -7.9, 27.9]]
  for (let i = 0; i + 1 < levels.length; i++) {
    const [h, f, b, v] = levels[i], [k, g, d, y] = levels[i + 1], what = i === 3 ? LEAD : SLATE
    s.flat([[c - h, v, f], [c + h, v, f], [c + k, y, g], [c - k, y, g]], what).flat([[c + h, v, b], [c - h, v, b], [c - k, y, d], [c + k, y, d]], what).flat([[c + h, v, f], [c + h, v, b], [c + k, y, d], [c + k, y, g]], what).flat([[c - h, v, b], [c - h, v, f], [c - k, y, g], [c - k, y, d]], what)
  }
  const [half, front, back, top] = levels[4]; s.box(c - half - 0.2, top, back - 0.2, c + half + 0.2, top + 0.2, front + 0.2, LEAD, 'b')
  const y = top + 0.2; for (const [a, b] of [[[c - half, front], [c + half, front]], [[c + half, front], [c + half, back]], [[c + half, back], [c - half, back]], [[c - half, back], [c - half, front]]] as [Spot, Spot][]) crest(s, [a[0], y, a[1]], [b[0], y, b[1]])
  const m = (front + back) / 2; s.lathe([[0.7, y], [0.55, y + 0.5], [0.28, y + 0.8], [0.2, y + 1.6], [0.34, y + 1.8], [0.1, y + 2.1], [0.06, y + 3.2], [0.16, y + 3.35], [0.001, y + 3.9]], small ? 5 : 8, IRON, c, m)
  crest(s, [c - 9.4, 23.6, -2.3], [c + 9.4, 23.6, -2.3]); for (const e of [-1, 1]) dormer(s, c + e * 7.3, seed + e, true)
}

/** The glass over the old hall behind the middle of the Alcalá front: eight sides that rise to a lantern, on the flat block of tools/city/marks.py. */
const HALL: Spot[] = [[631.2, -14.6], [624.3, -18.4], [618.6, -37.5], [622.6, -44.3], [641.6, -49.9], [648.5, -46.1], [654, -27], [650.2, -20.1]], GLASS = paint([0.2, 0.26, 0.28], 'plain', { rough: 0.16, metal: 0.25 })
function glass(s: Shape) {
  const [x, z] = HALL.reduce(([a, b], [c, d]) => [a + c / HALL.length, b + d / HALL.length], [0, 0]), at = (p: Spot, t: number, v: number): P3 => [x + (p[0] - x) * t, v, z + (p[1] - z) * t], low = 21.9, high = 25.6
  HALL.forEach((p, i) => {
    const q = HALL[(i + 1) % HALL.length], n = small ? 2 : 5, on = (k: number): Spot => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]
    s.flat([at(p, 1, 21.4), at(q, 1, 21.4), at(q, 1, low), at(p, 1, low)], LEAD, true).flat([at(p, 1, low), at(q, 1, low), at(q, 0.24, high), at(p, 0.24, high)], GLASS, true).flat([at(p, 0.24, high), at(q, 0.24, high), at(q, 0.24, high + 0.9), at(p, 0.24, high + 0.9)], GLASS, true).flat([at(p, 0.27, high + 0.85), at(q, 0.27, high + 0.85), [x, high + 1.9, z]], LEAD, true)
    for (let k = 0; k < n; k++) s.bar(at(on(k), 1, low + 0.03), at(on(k), 0.24, high + 0.03), k ? 0.07 : 0.16, 0.08, IRON)
    for (const t of [1, 0.6, 0.24]) { const v = low + ((high - low) * (1 - t)) / 0.76 + 0.03; s.bar(at(p, t, v), at(q, t, v), 0.09, 0.08, IRON) }
  })
}

export function roof(s: Shape) {
  const [a, b] = [drawn(EDGE), drawn(BACK)], n = HULL.length
  // A gutter behind the parapet and the slate. What lies level behind the ridge, with its courts, comes with the city (tools/city/marks.py).
  s.stand(0, FOOT, 0)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, p = (q: Spot, v: number): P3 => [q[0], v, q[1]]
    s.flat([p(HULL[i], TOP + 0.03), p(HULL[j], TOP + 0.03), p(a[j], TOP + 0.03), p(a[i], TOP + 0.03)], LEAD).flat([p(a[i], TOP), p(a[j], TOP), p(b[j], RIDGE), p(b[i], RIDGE)], SLATE)
    if (i >= 4 && i <= 12) crest(s, p(b[i], RIDGE), p(b[j], RIDGE))
  }
  glass(s)
  WALLS.forEach((wall, i) => PARTS[i].forEach((part, k) => {
    const { kind, from, to, many, by } = part, wide = (to - from) / many; ahead(s, wall, FOOT)
    if (kind === 'arches') for (let q = many % 2 ? 0 : 0.5; q < many; q += 2) dormer(s, from + wide * (q + 0.5), i * 7 + k)
    if (kind === 'quiet') for (let q = 0; q < many; q += 2) dormer(s, from + wide * (q + 0.5), i * 7 + k)
    if (kind === 'pavilion') dormer(s, (from + to) / 2, i * 7 + k, true)
    if (kind === 'middle') { ahead(s, wall, FOOT, by); hat(s, (from + to) / 2, i * 7 + k) }
  }))
}
