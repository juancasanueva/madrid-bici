/** The front of Santa Cruz on the Calle de Atocha beside its tower: a low pointed window and three tall ones on either side between stepped buttresses, friezes of brick, a pierced railing of stone, the slopes that lean against the tower. */
import { small } from '../../core/small'
import { hoop } from '../almudena/body'
import { quad } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { slab } from '../espana/mould'
import { DARK, moulding, pane } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { arm } from '../villa/plan'
import { arcade, block, both, BRICK, cap, DEEP, gothic, GRANITE, IRON, on, opened, pointed, RED, roll, SHADED, STONE, WHITE } from './plan'

/** The front: half as wide, the granite at its foot, the ledge between its floors, the ledge under the railing, the railing's top; how high the corner buttresses go. */
export const FRONT = { half: 12.4, plinth: 2.05, band: 11.2, ledge: 20.65, rail: 21.74, corner: 22.3 } as const
/** One bay beside the tower: from where to where; the low window, the three tall ones. */
export const BAY = { from: 6.4, to: 11 } as const, LOW = { c: 9.05, half: 1.18, sill: 3.35, spring: 7.2, apex: 8.95 } as const, TALL = { at: [7.55, 8.83, 10.11], half: 0.62, foot: 11.84, spring: 17.35, apex: 18.6, glass: 0.37, sill: 13.66 } as const
/** The buttresses next to the tower: from where to where, how high; the slope of stone from there up to the tower. */
export const SHOULDER = { from: 5.1, to: 6.4, top: 24.75, slope: 26 } as const, STEPS = [{ out: 0.95, foot: 9.95, top: 11.1 }, { out: 0.6, foot: 17.25, top: 18.5 }, { out: 0.26 }] as const
/** The lanterns on the pavement side. */
export const LAMPS = [-6.75, 6.75] as const, LAMP = 6.1

/** Tracery of white stone in a pointed window: a post, two small arches, a wheel over them. */
function traceried(s: Shape, c: number, half: number, sill: number, spring: number, w: number, r: number) {
  const n = fine(8), q = half / 2, at = spring - half * 0.12; s.box(c - 0.07, sill, w, c + 0.07, at + 0.35, w + 0.14, WHITE, 'kb'); both((e) => { roll(s, [[c + e * q * 2, sill], ...(e > 0 ? pointed(c + q, q, at, at + half * 0.62, n).reverse() : pointed(c - q, q, at, at + half * 0.62, n)), [c, sill]], w + 0.07, 0.065, WHITE); if (!small) for (const [x, y] of [[-0.13, 0.05], [0.13, 0.05], [0, 0.26]]) hoop(s, c + e * q + x, at + y, 0.1, w, 0.05, 0.1, WHITE, true, 8) })
  hoop(s, c, spring + half * 0.86, r, w, 0.1, 0.14, WHITE, true, fine(16)); if (!small) for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; hoop(s, c + Math.cos(a) * r * 0.5, spring + half * 0.86 + Math.sin(a) * r * 0.5, r * 0.34, w, 0.04, 0.1, WHITE, true, 8) }
}
/** The pierced railing: a rail on small pointed arches, a leaf hung in each. */
export function railing(s: Shape, u0: number, u1: number, v0: number, v1: number, w = 0) {
  const n = Math.max(2, Math.round((u1 - u0) / (small ? 1.2 : 0.62))), p = (u1 - u0) / n
  for (let i = 0; i < n; i++) { const c = u0 + (i + 0.5) * p; opened(s, c - p / 2, c + p / 2, v0, v1 - 0.16, w, gothic(c, p * 0.36, v0 + 0.14, v0 + 0.42, v1 - 0.28), 0.22, WHITE, STONE, small ? 4 : 8); if (!small) both((e) => hoop(s, c + e * p * 0.2, v0 + 0.4, 0.05, w - 0.12, 0.04, 0.08, WHITE, true, 6)) }
  moulding(s, u0, u1, [[w, v1 - 0.18], [w + 0.08, v1 - 0.15], [w + 0.1, v1 - 0.05], [w + 0.04, v1], [w - 0.28, v1], [w - 0.28, v1 - 0.18]], WHITE); quad(s, u0, u1, v0, v0 + 0.14, w + 0.01, WHITE)
}
function bay(s: Shape, e: 1 | -1) {
  const at = (a: number, b: number): [number, number] => (e > 0 ? [a, b] : [-b, -a]), [u0, u1] = at(BAY.from - 0.05, BAY.to + 0.05), F = FRONT, c = e * LOW.c, L = LOW, T = TALL, n = fine(12)
  // The low window in its white frame.
  opened(s, u0, u1, DEEP, F.band, 0, gothic(c, L.half, L.sill, L.spring, L.apex), 0.16, BRICK, WHITE, n); opened(s, c - L.half, c + L.half, L.sill, L.apex, -0.16, gothic(c, 0.92, L.sill + 0.26, L.spring, L.apex - 0.42), 0.3, WHITE, STONE, n)
  pane(s, [c - 1, c + 1, L.sill + 0.1, L.apex], -0.46, DARK); traceried(s, c, 0.92, L.sill + 0.26, L.spring, -0.42, 0.3); roll(s, [[c - L.half, L.spring - 0.3], ...pointed(c, L.half, L.spring, L.apex, n), [c + L.half, L.spring - 0.3]], 0.03, 0.09, WHITE); block(s, c - L.half - 0.14, c + L.half + 0.14, L.sill - 0.24, L.sill, 0.16, WHITE)
  if (!small) for (let v = L.sill + 1; v < L.spring - 0.4; v += 0.7) s.box(c - 0.92, v, -0.45, c + 0.92, v + 0.03, -0.42, IRON, 'k')
  // The three tall ones, white from their common foot to their points.
  const mids = T.at.map((m) => e * m).sort((a, b) => a - b), cuts = [u0, (mids[0] + mids[1]) / 2, (mids[1] + mids[2]) / 2, u1], top = 18.9
  mids.forEach((m, i) => { opened(s, cuts[i], cuts[i + 1], T.foot, top, 0, gothic(m, T.half, T.foot, T.spring, T.apex), 0.1, BRICK, WHITE, n); opened(s, m - 0.645, m + 0.645, T.foot, top, -0.1, gothic(m, T.glass, T.sill, T.spring + 0.1, 18.15), 0.34, WHITE, STONE, n); pane(s, [m - T.glass - 0.05, m + T.glass + 0.05, T.sill, 18.2], -0.42, DARK); roll(s, pointed(m, T.half, T.spring, T.apex, n), 0.02, 0.07, WHITE); if (!small) for (let v = T.sill + 0.9; v < 17.4; v += 0.95) s.box(m - T.glass, v, -0.42, m + T.glass, v + 0.03, -0.39, IRON, 'k') })
  quad(s, u0, u1, F.band, T.foot, 0, BRICK); quad(s, u0, u1, top, F.ledge, 0, BRICK); block(s, mids[0] - 0.72, mids[2] + 0.72, T.foot - 0.1, T.foot + 0.12, 0.08, WHITE)
  for (let i = 0; i < 2; i++) { const m = (mids[i] + mids[i + 1]) / 2; slab(s, [[0, T.foot + 0.1], [0.04, T.foot + 0.1], [0.04, 16.9], [0, 17.2]], m - 0.06, m + 0.06, WHITE, true) }
  // Friezes of brick under both ledges.
  arcade(s, u0, u1, 10.25, 10.92, 11, 0.1); moulding(s, u0, u1, [[0, 10.92], [0.14, 10.96], [0.14, 11.06], [0.2, 11.1], [0.2, F.band], [0, F.band + 0.1]], RED); arcade(s, u0, u1, 19.25, 20.1, 10, 0.12); for (const v of [20.14, 20.3]) block(s, u0, u1, v, v + 0.1, 0.12 + (v > 20.2 ? 0.05 : 0), RED)
  moulding(s, u0, u1, [[0, 20.42], [0.18, 20.44], [0.26, 20.52], [0.26, F.ledge], [0, F.ledge + 0.03]], WHITE); railing(s, u0, u1, F.ledge + 0.02, F.rail, 0.06)
}
/** A buttress in three steps, a plinth of granite, a cap of white stone. */
function buttress(s: Shape, a: number, b: number, top: number) {
  const [low, mid, high] = STEPS, [u0, u1] = [Math.min(a, b), Math.max(a, b)]
  block(s, u0, u1, DEEP, low.foot, low.out, BRICK, 'kb'); cap(s, u0, u1, low.foot, low.top, mid.out, low.out); block(s, u0, u1, low.foot, mid.foot, mid.out, BRICK, 'kb'); cap(s, u0, u1, mid.foot, mid.top, high.out, mid.out); block(s, u0, u1, mid.foot, top, high.out, BRICK, 'b', -0.9)
  s.box(u0 - 0.09, top, -1, u1 + 0.09, top + 0.14, high.out + 0.12, WHITE, '').box(u0 - 0.03, top + 0.14, -0.94, u1 + 0.03, top + 0.26, high.out + 0.05, WHITE, 'b'); s.box(u0 - 0.12, DEEP, 0, u1 + 0.12, FRONT.plinth - 0.16, low.out + 0.16, GRANITE, 'kb').box(u0 - 0.16, FRONT.plinth - 0.16, 0, u1 + 0.16, FRONT.plinth, low.out + 0.22, STONE, 'k')
}

export function front(s: Shape) {
  on(s, 0, 0); const F = FRONT, S = SHOULDER
  both((e) => {
    bay(s, e); buttress(s, e * BAY.to, e * F.half, F.corner); buttress(s, e * S.from, e * S.to, S.top)
    // Between buttress and tower; the slope of stone that leans against it.
    const [a, b] = [e * 4.17, e * S.from], [x0, x1] = [Math.min(a, b), Math.max(a, b)]; quad(s, x0, x1, DEEP, S.top, 0, BRICK); const line: Spot[] = e > 0 ? [[a, S.top - 0.6], [b, S.top - 0.6], [b, S.top + 0.12], [a, S.slope - 0.12]] : [[b, S.top - 0.6], [a, S.top - 0.6], [a, S.slope - 0.12], [b, S.top + 0.12]]; slab(s, line, -0.9, 0.02, BRICK, false, 'b')
    s.bar([e * 4.1, S.slope, -0.44], [e * (S.from + 0.1), S.top + 0.22, -0.44], 1.12, 0.24, WHITE, [0, 1, 0], true)
    const [p, q] = e > 0 ? [BAY.from + 0.1, BAY.to - 0.1] : [-BAY.to + 0.1, -BAY.from - 0.1]; s.box(p, DEEP, 0, q, F.plinth - 0.16, 0.3, GRANITE, 'kb').box(p, F.plinth - 0.16, 0, q, F.plinth, 0.36, STONE, 'k').box(p, 2.75, 0, q, 2.85, 0.04, SHADED, 'k')
  })
  for (const u of LAMPS) { arm(s, u, LAMP, 0.95, 0.8) }
}
