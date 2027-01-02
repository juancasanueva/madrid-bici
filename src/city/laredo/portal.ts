/** The bay over the door of Gran Vía 1: an arch with a gate of iron under a relief, slanting struts that carry a tall bay window to the roof, over it a stone rail, a shrine with a woman in it and the higher of the two slate turrets. */
import { small } from '../../core/small'
import { balusters } from '../bilbao/plan'
import { along, BLACK, block, both, carve, curl, fine, IRON, own, quad, rim, shelf, slab, tendril, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { lid } from '../espana/mould'
import { glass, outline, type Opening } from '../jeronimos/gothic'
import type { P3, Shape } from '../shape'
import type { Spot } from '../thing'
import { facet } from '../wound'
import { DOWN, FLOOR, framed, GRANITE, LEDGE, light, rosettes, SHADED, STONE, UP, wall, WOOD } from './plan'
import { PORTAL, STEP, turret } from './via'

const C = PORTAL.c, W = 1.6, HALF = 1.86, FOOT = 18.7, TOP = 33.3
/** The plan of the bay window from wall to wall; its walls. */
export const PLAN: Spot[] = [[C - 2.25, 0], [C - HALF, W], [C + HALF, W], [C + 2.25, 0]]
const GATE: Opening = { c: C - 0.1, foot: DOWN, from: 13.55, r: 1.325, rise: 1.15 }, THREE = [-1.06, 0, 1.06] as const, ROWS = [[19.55, 21.9], [23.45, 25.7], [27.1, 29.5]] as const

/** The door and what is carved over it. */
export function door(s: Shape, low: (u: number) => number) {
  const c = GATE.c, top = GATE.from + GATE.rise, foot = low(c), bars: Hole[] = [-1.2, 1.25].map((u): Hole => [c + u - 0.5, c + u + 0.5, 16.95, 18.25]); wall(s, STEP, C + PORTAL.half + 0.06, DOWN, LEDGE[0] + UP, [GATE], bars, STONE, 0.55); block(s, STEP, c - 1.9, DOWN, low(21) + 0.8, 0.06, GRANITE, 'kb'); block(s, c + 1.9, C + 2.3, DOWN, low(25) + 0.8, 0.06, GRANITE, 'kb')
  for (const h of bars) { light(s, h, { deep: 0.3, rows: [] }); framed(s, h, 0.12); along(h[0], h[1], 0.16, (u) => s.box(u - 0.012, h[2], -0.1, u + 0.012, h[3], -0.076, IRON, 'tb'), 1) }
  // The gate: glass behind leaves of iron, a fan in the bow.
  glass(s, { ...GATE, foot: 10 }, -0.62, own()); const back = -0.5; dragged(s, outline(GATE), [[-0.1, back], [-0.1, back + 0.1], [0, back + 0.1]], IRON, false); s.box(c - 1.32, 13.5, back - 0.03, c + 1.32, 13.66, back + 0.1, IRON, 'lr').box(c - 0.06, foot, back - 0.03, c + 0.06, 13.5, back + 0.1, IRON, 'tb').box(c - 1.32, foot, back - 0.03, c + 1.32, foot + 0.95, back + 0.03, IRON, 'k')
  both((e) => { along(c + e * 0.1, c + e * 1.28, 0.17, (u) => { s.lathe([[0.016, foot + 0.9], [0.036, foot + 1.4], [0.016, foot + 1.6], [0.016, 12.9], [0.034, 13.2], [0.014, 13.5]], 4, IRON, u, back) }, 2); for (let i = 0; i < 2; i++) { quad(s, Math.min(c + e * (0.18 + i * 0.57), c + e * (0.62 + i * 0.57)), Math.max(c + e * (0.18 + i * 0.57), c + e * (0.62 + i * 0.57)), foot + 0.14, foot + 0.8, back + 0.036, BLACK); tendril(s, c + e * (0.4 + i * 0.57), foot + 0.47, back + 0.05, 0.17, 0, e * 1.4, IRON, 0.02) } })
  for (let i = 1; i < 8; i++) { const a = (Math.PI * i) / 8; s.bar([c + Math.cos(a) * 0.34, 13.66 + Math.sin(a) * 0.3, back + 0.03], [c + Math.cos(a) * 1.28, 13.58 + Math.sin(a) * 1.08, back + 0.03], 0.025, 0.025, IRON) } tendril(s, c, 13.9, back + 0.05, 0.2, 0, 1.6, IRON, 0.02); s.box(c - 1.32, DOWN, -0.7, c + 1.32, foot + 0.05, 0.1, GRANITE, 'kb')
  // Its frame, swelling lines beside it that end in heads, the relief: a woman between children among scrolls.
  dragged(s, outline({ ...GATE, foot: 12.1 }), [[0, 0], [0, 0.1], [0.12, 0.14], [0.14, 0.24], [0.3, 0.26], [0.36, 0.12], [0.4, 0]], STONE); both((e) => { curl(s, c + e * 1.62, 14.05, 1.5, 0.36, 0.34, 0, STONE); carve(s, 'ancon', c + e * 1.62, 14.02, 0.05, 0.72); tendril(s, c + e * 1.5, 15.1, 0.06, 0.42, e > 0 ? Math.PI : 0, e * -1.5, STONE, 0.07); tendril(s, c + e * 1.35, 16.3, 0.06, 0.34, e > 0 ? Math.PI * 1.4 : -Math.PI * 0.4, e * 1.4, STONE, 0.06) })
  slab(s, [[c - 1.3, 15.1], [c + 1.3, 15.1], [c + 1.05, 16.35], [c + 0.42, 16.95], [c + 0.3, 17.3], [c - 0.3, 17.3], [c - 0.42, 16.95], [c - 1.05, 16.35]], 0, 0.09, STONE, false, 'k'); carve(s, 'muse_b', c, 15.45, 0.16, 0.92); both((e) => { carve(s, 'putti', c + e * 0.78, 15.3, 0.12, 0.34); carve(s, 'rocaille', c + e * 1.05, 16.5, 0.08, 0.42) }); carve(s, 'cartouche', c, top + 0.42, 0.2, 0.62); shelf(s, c - 0.5, c + 0.5, [17.28, 17.42], 0.22, STONE)
  // The struts.
  for (const [u, q, w] of [[C - 0.14, C - 1.5, 1.35], [C + 0.14, C + 0.02, 1.45], [STEP + 0.3, C - 2, 1.1], [C + 2.1, C + 1.9, 1.3]] as const) s.bar([u, 17.2, 0.06], [q, FOOT + 0.02, w], 0.24, 0.3, STONE, [0, 0.6, 0.8])
}
/** The bay window, its front and its slanting sides. */
export function oriel(s: Shape) {
  lid(s, PLAN, FOOT, STONE, true); rim(s, PLAN, [FOOT - 0.02, FOOT + 0.14], 0.12, STONE); rim(s, PLAN, [19.1, 19.24], 0.1, STONE); const last: Opening = { c: C, foot: 30.7, from: 31.75, r: 1.28, rise: 0.5 }
  const holes = ROWS.flatMap(([p, q], i) => THREE.map((u): Hole => [C + u - (i < 2 ? 0.33 : 0.42), C + u + (i < 2 ? 0.33 : 0.42), p, q])), side = (long: number): Hole[] => [[long / 2 - 0.34, long / 2 + 0.34, ...ROWS[0]], [long / 2 - 0.34, long / 2 + 0.34, ...ROWS[1]], [long / 2 - 0.34, long / 2 + 0.34, 27.1, 29.5], [long / 2 - 0.34, long / 2 + 0.34, 30.7, 32.15]]
  wall(s, C - HALF, C + HALF, FOOT, TOP, [last], holes, STONE, 0.26, W); for (const [p, q] of [[PLAN[0], PLAN[1]], [PLAN[2], PLAN[3]]]) facet(s, p, q, (long) => { const all = side(long); wall(s, 0, long, FOOT, TOP, [], all); for (const h of all) { light(s, h, { cols: 1, rows: [0.72], deep: 0.24 }); grille(s, h[0], h[1], h[2], 0); framed(s, h, 0.09) } })
  rosettes(s, C - HALF + 0.1, C + HALF - 0.1, 18.95, W, 0.085, 0.5); carve(s, 'rocaille', C, 18.95, W + 0.03, 0.34)
  ROWS.forEach(([p, q], i) => {
    const d = i < 2 ? 0.33 : 0.42; for (const u of THREE) { light(s, [C + u - d, C + u + d, p, q], { w: W, deep: 0.22, cols: 1, rows: [0.72] }); if (i < 2) grille(s, C + u - d, C + u + d, p, W) } for (const u of [-0.53, 0.53]) { s.lathe([[0.085, p], [0.085, p + 0.12], [0.06, p + 0.2], [0.055, q - 0.22], [0.09, q - 0.04], [0.09, q]], fine(8), STONE, C + u, W + 0.05) }
    // Shutters of dark wood, folded back beside the windows.
    if (i < 2) for (const u of [-1.5, -0.64, -0.42, 0.42, 0.64, 1.5]) { const t = Math.abs(u) > 1 ? 0.1 : 0.05; s.box(C + u - t, p + 0.5, W + 0.02, C + u + t, q, W + (Math.abs(u) > 1 ? 0.08 : 0.3), WOOD, 'k') }
    shelf(s, C - 1.62, C + 1.62, [p - 0.14, p], 0.16, STONE, 'lr', W); block(s, C - 1.62, C + 1.62, q, q + 0.1, W + 0.07, STONE, 'k', W)
  })
  block(s, C - 1.66, C + 1.66, 22.22, 22.96, W + 0.05, STONE, 'k', W); for (const u of [-1.1, 0, 1.1]) carve(s, 'festoon', C + u, 22.66, W + 0.05, 0.34); block(s, C - 1.66, C + 1.66, 25.88, 26.6, W + 0.05, STONE, 'k', W); for (const u of [-0.82, 0.82]) carve(s, 'frieze', C + u, 26.24, W + 0.05, 0.68); block(s, C - 1.4, C + 1.4, 29.9, 30.5, W + 0.05, STONE, 'k', W); carve(s, 'rocaille', C, 30.2, W + 0.07, 0.62)
  glass(s, last, W - 0.24, own()); dragged(s, outline(last), [[-0.07, W - 0.24], [-0.07, W - 0.16], [0, W - 0.16]], WOOD, false); for (const u of [-0.44, 0.44]) s.box(C + u - 0.035, 30.7, W - 0.24, C + u + 0.035, 32.18, W - 0.15, WOOD, 'ktb'); dragged(s, outline(last), [[0, W], [0, W + 0.06], [0.1, W + 0.07], [0.12, W]], STONE); grille(s, C - 1.28, C + 1.28, 30.7, W)
  carve(s, 'festoon', C, 32.9, W + 0.05, 0.72); both((e) => carve(s, 'flora', C + e * 1.32, 32.92, W + 0.04, 0.34))
  // The cornice, the rail of stone on it, the shrine behind, the turret.
  rim(s, PLAN, [TOP, 33.95], 0.42, STONE); lid(s, PLAN.map(([u, w]): Spot => [C + (u - C) * 1.14, w ? w + 0.3 : w]), 33.93, FLOOR); balusters(s, C - HALF - 0.1, C + HALF + 0.1, 33.95, 0.92, W - 0.02, STONE, [[C - HALF + 0.12, 0.2], [C + HALF - 0.12, 0.2]], small ? 0.34 : 0.27, 0.13); both((e) => s.box(C + e * (HALF + 0.14) - 0.1, 33.95, 0.1, C + e * (HALF + 0.14) + 0.1, 34.86, W - 0.16, STONE, 'bf'))
  const b = 1.72, f = 0.62; block(s, C - b, C + b, 33.9, 35.2, f, STONE, 'kb', -3.2); rim(s, [[C - b, -3.2], [C - b, f], [C + b, f], [C + b, -3.2]], [35.2, 36.15], 0.5, STONE); lid(s, [[C - b - 0.5, f + 0.5], [C + b + 0.5, f + 0.5], [C + b + 0.5, -3.6], [C - b - 0.5, -3.6]], 36.14, FLOOR)
  const niche: Opening = { c: C, foot: 35.5, from: 36.65, r: 0.72, rise: 0.75 }; wall(s, C - 0.72, C + 0.72, 35.5, 37.4, [niche], [], STONE, 0.5, f + 0.56); both((e) => s.box(C + e * 0.79 - 0.07, 35.5, f - 0.02, C + e * 0.79 + 0.07, 36.66, f + 0.56, STONE, 'kb')); s.flat(outline({ ...niche, r: 0.74 }).map(([x, y]): P3 => [x, y, f + 0.1]).reverse(), SHADED); dragged(s, [[C - 1.15, 36.16], [C - 0.95, 36.4], ...outline(niche).slice(1, -1), [C + 0.95, 36.4], [C + 1.15, 36.16]], [[0.004, -0.2], [0, f + 0.56], [0, f + 0.66], [0.12, f + 0.7], [0.14, f + 0.78], [0.3, f + 0.8], [0.34, f + 0.6], [0.34, -0.2]], STONE)
  carve(s, 'muse_c', C, 35.56, f + 0.34, 0.94); carve(s, 'shell', C, 37.95, f + 0.5, 0.92); both((e) => carve(s, 'drop', C + e * 0.98, 36.9, f + 0.6, 0.6)); turret(s, [C - b, C + b], [-3, 0.35], 36.1, 41.7, 0.85)
}
/** A low grille of iron before a window, a tendril in its middle. */
function grille(s: Shape, a: number, b: number, v: number, w: number) { for (const y of [v + 0.05, v + 0.52]) s.box(a, y - 0.02, w - 0.05, b, y + 0.02, w - 0.01, IRON, 'lr'); along(a, b, 0.13, (u) => s.box(u - 0.01, v + 0.05, w - 0.04, u + 0.01, v + 0.52, w - 0.02, IRON, 'tbk')); if (!small) for (const e of [-1, 1]) tendril(s, (a + b) / 2 + e * 0.1, v + 0.28, w, 0.1, e > 0 ? Math.PI : 0, e * 1.2, IRON, 0.012, 7) }
