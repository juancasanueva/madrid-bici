/** What keeps people on the bridge: the edge beam with its posts, black railings whose bars are joined by round arches, and behind them the panes of glass on steel posts. */
import { small } from '../../core/small'
import { band } from '../armeria/iron'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { COPING, DEEP, EDGED, IRON, PALE, STEEL, wall } from './concrete'
import { BAY, EDGE, ENDS, OUT, TOWERS, WALK } from './places'

/** How high the beam goes, on which posts and railings stand; its lower edge; what hangs under it behind a dark groove. */
const TOP = WALK + 0.08, LOW = TOP - 1.7, UNDER = LOW - 0.56
const H = EDGE.half, REST = OUT - H
/** The middle line of the parapet on one half, from the northern end to the southern one, out round both balconies. */
export const LINE: Spot[] = [[ENDS[0], EDGE.w], ...TOWERS.flatMap(([a, b]): Spot[] => [[a + H, EDGE.w], [a + H, REST], [b - H, REST], [b - H, EDGE.w]]), [ENDS[1], EDGE.w]]

function beam(s: Shape, long: number, [cut0, cut1]: Spot) {
  const a = -cut0, b = long + cut1
  s.box(a, LOW, -H, b, TOP, H, PALE).box(a + 0.1, LOW - 0.2, -H, b - 0.1, LOW, H - 0.2, DEEP, 'tb').box(a, UNDER, -H, b, LOW - 0.2, H - 0.06, EDGED)
  // Joints, one in every second bay.
  for (let u = BAY; u < long - 1; u += BAY) s.box(u - 0.012, LOW, H, u + 0.012, TOP - 0.35, H + 0.004, DEEP, 'ktb')
}
/** tall: those on the corners of the balconies. */
function post(s: Shape, u: number, tall: boolean) {
  const h = tall ? 1.62 : 1.24
  s.box(u - 0.26, TOP, -0.26, u + 0.26, TOP + h - 0.16, 0.26, PALE, 'tb').box(u - 0.33, TOP + h - 0.16, -0.33, u + 0.33, TOP + h - 0.04, 0.33, COPING).box(u - 0.28, TOP + h - 0.04, -0.28, u + 0.28, TOP + h, 0.28, COPING, 'b')
}
function railing(s: Shape, a: number, b: number) {
  const high = 1.04, spring = 0.8, r = 0.105, pitch = 0.42, n = Math.max(1, Math.round((b - a) / pitch)), step = (b - a) / n, w = 0.04
  s.box(a, TOP + high, w - 0.03, b, TOP + high + 0.035, w + 0.03, IRON, 'lr').box(a, TOP + 0.09, w - 0.012, b, TOP + 0.12, w + 0.012, IRON, 'lr')
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * step, bow = Array.from({ length: (small ? 4 : 6) + 1 }, (_, k): Spot => { const t = Math.PI * (1 - k / (small ? 4 : 6)); return [c + Math.cos(t) * r, TOP + spring + Math.sin(t) * r] })
    for (const e of [-1, 1]) s.box(c + e * r - 0.011, TOP, w - 0.011, c + e * r + 0.011, TOP + spring, w + 0.011, IRON, small ? 'tbk' : 'tb')
    band(s, bow, w, 0.022, IRON)
    s.box(c - 0.026, TOP + spring + r + 0.005, w - 0.026, c + 0.026, TOP + high, w + 0.026, IRON, 'tb')
    if (i + 1 < n) s.box(c + r, TOP + spring - 0.05, w - 0.01, c + step - r, TOP + spring - 0.025, w + 0.01, IRON, 'lr')
  }
}
/** Panes inside the railing, a little higher than a tall man: their corners as seen from outside. */
function screen(s: Shape, a: number, b: number, panes: P3[][]) {
  const n = Math.max(1, Math.round((b - a) / 2.1)), step = (b - a) / n, w = -H - 0.1, v0 = WALK + 0.12, v1 = WALK + 2
  for (let i = 0; i <= n; i++) { const u = a + i * step; s.box(u - 0.03, WALK, w - 0.05, u + 0.03, v1 - 0.25, w - 0.02, STEEL, 'b'); for (const v of [0.45, 1.5]) s.box(u - 0.075, WALK + v, w - 0.025, u + 0.075, WALK + v + 0.05, w + 0.02, STEEL) }
  for (let i = 0; i < n; i++) { const [p, q] = [a + i * step + 0.015, a + (i + 1) * step - 0.015]; panes.push(([[p, v0, w], [q, v0, w], [q, v1, w], [p, v1, w]] as P3[]).map((c) => s.place(c))) }
}
export function parapets(s: Shape): P3[][] {
  const panes: P3[][] = []
  for (const side of [-1, 1]) {
    // West of the bridge its outside is seen with the south to the right, east of it the other way round.
    const line = LINE.map(([u, w]): Spot => [u, w * side])
    if (side < 0) line.reverse()
    const out = (p: Spot) => Math.abs(p[1]) > EDGE.w + 0.1
    for (let i = 0; i + 1 < line.length; i++) {
      const [p, q] = [line[i], line[i + 1]], long = wall(s, p, q), n = Math.max(1, Math.round(long / BAY)), step = long / n, aside = p[0] === q[0]
      // Where the line turns outwards the corner is filled by the beam that goes along.
      beam(s, long, aside ? [out(p) ? -H : H, out(q) ? -H : H] : [out(p) || i === 0 ? H : -H, out(q) || i + 2 === line.length ? H : -H])
      for (let k = i ? 1 : 0; k <= n; k++) post(s, k * step, (k === n && out(q)) || (k === 0 && out(p)))
      for (let k = 0; k < n; k++) railing(s, k * step + 0.26, (k + 1) * step - 0.26)
      const inner = (c: Spot, first: boolean) => (aside ? (out(c) ? H + 0.1 : -H - 0.1) : out(c) ? H + 0.1 : (first ? i === 0 : i + 2 === line.length) ? 0 : -H - 0.1)
      screen(s, inner(p, true), long - inner(q, false), panes)
    }
  }
  return panes
}
