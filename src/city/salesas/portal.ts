/** The entrance of the Tribunal Supremo from the Plaza de la Villa de París, and the like of it on the Calle del Marqués de la Ensenada: three round doors between flat pillars in pairs, windows with balconies, oval lights in wreaths, the arms over the great window, jurists in their niches, Justice between two others over the gable. */
import { small } from '../../core/small'
import { arched, cell, hoop } from '../almudena/body'
import { along, quad } from '../cortes/plan'
import { bracket, own } from '../espana/houses/plan'
import { slab } from '../espana/mould'
import { glazed, plain } from '../oriente/opera/plan'
import { paint, type P3, type Shape } from '../shape'
import { write } from '../strokes'
import { BAND, carve, CORNICE, courses, DARK, niche, PALE, RAIL, ROWS, STONE, TRIM, window } from './walls'

const LEAF = paint([0.052, 0.026, 0.017], 'plain', { rough: 0.5 }), PANEL = paint([0.036, 0.018, 0.012], 'plain', { rough: 0.5 }), IRON = paint([0.018, 0.019, 0.02], 'plain', { rough: 0.45, metal: 0.35 }), GLASS = paint([0.1, 0.13, 0.12], 'plain', { rough: 0.2, metal: 0.2 }), INK = paint([0.03, 0.028, 0.026], 'plain', { rough: 0.8 })
/** From one door to the next, half as wide as one; where the pillars stand; how far the middle comes forward; where the niches are. */
export const DOORS = 5, HALF = 1.1, PILLARS = [2.48, 7.2, 8.5], OUT = 0.36, END = 9.4, NICHES = 11.3
/** Over the doors: the balconies, the beam on the pillars, the oval lights. */
const LEDGE = 9.95, HEAD = 13.25, BEAM = [13.95, 14.5] as const, EYE = 15.45
const n = (many: number) => (small ? Math.max(4, Math.round(many / 2)) : many)
const both = (put: (e: 1 | -1) => void) => { put(-1); put(1) }

/** An oval ring of stone. */
function ring(s: Shape, c: number, v: number, a: number, b: number, thick: number, w: number) { s.tube(Array.from({ length: n(20) + 1 }, (_, i): P3 => { const t = (i / n(20)) * Math.PI * 2; return [c + Math.cos(t) * a, v + Math.sin(t) * b, w] }), thick, TRIM, 5) }
/** A door under a round head with iron rays in it. */
function door(s: Shape, c: number, foot: number, near: number, top: number, w: number) {
  const spring = foot + 3.7; cell(s, c - near, c + near, foot, top, w, arched(c, HALF, foot, spring), 0.55, STONE, TRIM, n(16)); hoop(s, c, spring, HALF, w, 0.3, 0.12, TRIM, false, n(28)); s.box(c - 0.2, spring + HALF - 0.05, w, c + 0.2, spring + HALF + 0.55, w + 0.28, TRIM, 'k')
  both((e) => { s.box(c + e * (HALF + 0.15) - 0.15, foot, w, c + e * (HALF + 0.15) + 0.15, spring, w + 0.12, TRIM, 'kb'); const [a, b] = [c + (e > 0 ? 0.015 : -HALF), c + (e > 0 ? HALF : -0.015)]; s.box(a, foot, w - 0.55, b, spring - 0.12, w - 0.47, LEAF, 'kb'); for (const [y0, y1] of small ? [[0.2, 3.4]] : [[0.2, 0.9], [1.05, 2.3], [2.45, 3.4]]) s.box(a + 0.16, foot + y0, w - 0.47, b - 0.16, foot + y1, w - 0.44, PANEL, 'k') })
  s.box(c - HALF, spring - 0.12, w - 0.55, c + HALF, spring + 0.04, w - 0.42, TRIM, 'klr'); s.flat(Array.from({ length: n(14) + 1 }, (_, i): P3 => { const a = (i / n(14)) * Math.PI; return [c + Math.cos(a) * HALF, spring + Math.sin(a) * HALF, w - 0.5] }), DARK)
  for (const r of [0.34, 0.72, 1.02]) hoop(s, c, spring + 0.04, r, w - 0.48, 0.035, 0.03, IRON, false, n(18)); for (let i = 1, m = small ? 6 : 12; i < m; i++) { const a = (i / m) * Math.PI; s.bar([c + Math.cos(a) * 0.36, spring + 0.04 + Math.sin(a) * 0.36, w - 0.46], [c + Math.cos(a) * 1.05, spring + 0.04 + Math.sin(a) * 1.05, w - 0.46], 0.025, 0.025, IRON) }
}
/** A balcony of pierced stone on two brackets. */
function balcony(s: Shape, c: number, half: number, w: number, deep = 0.75) {
  s.box(c - half, LEDGE - 0.24, w, c + half, LEDGE, w + deep, TRIM, 'k'); both((e) => { bracket(s, c + e * (half - 0.3), LEDGE - 0.24, 0.3, 0.75, deep * 0.8, TRIM); s.box(c + e * (half - 0.16) - 0.13, LEDGE, w, c + e * (half - 0.16) + 0.13, LEDGE + 0.95, w + deep - 0.03, STONE, 'kb') })
  s.box(c - half, LEDGE + 0.82, w + deep - 0.26, c + half, LEDGE + 1, w + deep, STONE, '').box(c - half, LEDGE, w + deep - 0.2, c + half, LEDGE + 0.14, w + deep - 0.05, STONE, 'kb')
  // Leaves of stone wound through each other.
  const m = Math.round((half * 2 - 0.6) / (small ? 0.62 : 0.4)), step = (half * 2 - 0.6) / m; for (let i = 0; i < m; i++) { const u = c - half + 0.3 + (i + 0.5) * step; ring(s, u, LEDGE + 0.48, step * 0.42, 0.3, 0.045, w + deep - 0.12) }
}
/** A flat pillar on a block, with a rolled head and a chain of leaves under it. */
function pillar(s: Shape, c: number, foot: number, w: number) {
  const h = 0.48; s.box(c - h - 0.1, foot, w - 0.3, c + h + 0.1, foot + 1.25, w + 0.24, TRIM, 'kb').box(c - h, foot + 1.25, w - 0.3, c + h, HEAD, w + 0.14, TRIM, 'kbt')
  s.box(c - h - 0.06, HEAD + 0.38, w - 0.2, c + h + 0.06, HEAD + 0.62, w + 0.3, TRIM, 'k'); s.box(c - h, HEAD, w, c + h, HEAD + 0.4, w + 0.16, TRIM, 'kt'); both((e) => s.tube([[c + e * h, HEAD + 0.22, w], [c + e * h, HEAD + 0.22, w + 0.36]], 0.17, TRIM, 9)); carve(s, 'swag', c, HEAD - 0.02, w + 0.14, 0.24)
}

/** c: its middle on the wall, foot: how high the pavement lies before it; wide: as far as it reaches to each side; great: the entrance on the square. */
export function portal(s: Shape, c: number, foot: number, wide: number, great: boolean) {
  const w = OUT, under = foot - 1.2, top = BAND[0]
  // The bay beside the middle with a jurist in a niche, and the wall under him.
  both((e) => {
    const [a, b] = e < 0 ? [c - wide, c - END] : [c + END, c + wide], m = c + e * NICHES
    if (great) {
      const h = [m - 0.65, m + 0.65, ...ROWS[1]]; plain(s, a, b, under, BAND[0], [h], STONE); window(s, m, ROWS[1], own(301, e), 'flat'); courses(s, a, b, under + 1.6, BAND[0] - 0.05, [[m - 1.07, m + 1.07]]); s.box(a, under, 0, b, under + 1.5, 0.09, TRIM, 'klrb').box(a, BAND[0], 0, b, BAND[1], 0.14, TRIM, 'klr'); quad(s, a, b, BAND[0], 10, 0, PALE)
      const near = Math.min(m - a, b - m); niche(s, m, near, 10.75, 13.2, 0.85); quad(s, e < 0 ? a : m + near, e < 0 ? m - near : b, 10, CORNICE[0] + 0.1, 0, PALE); eye(s, m, 0); carve(s, e < 0 ? 'james' : 'paul', m, 11.05, -0.2, 1.2)
    } else plain(s, a, b, under, CORNICE[0] + 0.1, [], STONE)
    s.flat(e < 0 ? [[c - END, under, 0], [c - END, under, w], [c - END, CORNICE[0], w], [c - END, CORNICE[0], 0]] : [[c + END, under, w], [c + END, under, 0], [c + END, CORNICE[0], 0], [c + END, CORNICE[0], w]], STONE)
  })
  // Three doors; between them and the balconies, on the lower street, one more row of windows.
  { const [x, y, z] = s.place([0, 0, w]); s.stand(x, y, z, s.turn) }
  const dv = foot + 3.7 + HALF + 0.6, mid = great ? top + 0.5 : dv
  for (const k of [-1, 0, 1]) { const near = DOORS / 2, m = c + k * DOORS; quad(s, m - near, m + near, under, foot, 0, STONE); door(s, m, foot, near, mid, 0) }
  both((e) => { const [a, b] = e < 0 ? [c - END, c - 1.5 * DOORS] : [c + 1.5 * DOORS, c + END]; quad(s, a, b, under, CORNICE[0] + 0.1, 0, STONE) })
  if (!great) { const row = [-1, 0, 1].map((k) => c + k * DOORS); plain(s, c - 1.5 * DOORS, c + 1.5 * DOORS, dv, LEDGE, row.map((m) => [m - 0.65, m + 0.65, ...ROWS[1]]), STONE); row.forEach((m, i) => window(s, m, ROWS[1], own(320, i), 'flat')) } else quad(s, c - 1.5 * DOORS, c + 1.5 * DOORS, mid, LEDGE, 0, STONE)
  // The windows: a round one in the middle under a great bow with the arms, one to either side with an oval light over it.
  const near = DOORS / 2, spring = 12.95, big = 1.15; cell(s, c - near, c + near, LEDGE, CORNICE[0] + 0.1, 0, arched(c, big, LEDGE + 0.02, spring), 0.5, STONE, TRIM, n(16)); quad(s, c - big, c + big, LEDGE, spring + big, -0.5, DARK); glazed(s, [c - big, c + big, LEDGE, spring], -0.46, own(330, 1), 3, [0.3], 0.06, FRAMED); hoop(s, c, spring, big, 0, 0.16, 0.1, TRIM, false, n(28)); hoop(s, c, spring, big + 0.42, 0, 0.22, 0.2, TRIM, false, n(32))
  for (const r of [0.45, 0.85]) hoop(s, c, spring, r, -0.46, 0.05, 0.04, FRAMED, false, n(16)); both((e) => s.box(c + e * (big + 0.53) - 0.12, LEDGE, 0, c + e * (big + 0.53) + 0.12, spring, 0.2, TRIM, 'kb'))
  carve(s, 'escut', c, 15.55, 0.12, 1.25)
  both((e) => { const m = c + e * DOORS, hole = [m - 0.72, m + 0.72, LEDGE + 0.05, 12.9]; plain(s, Math.min(m - near, m + near), Math.max(m - near, m + near), LEDGE, CORNICE[0] + 0.1, [hole], STONE); window(s, m, [hole[2], hole[3]], own(340, e), 'none', 0.72); s.box(m - 1.35, 13.4, 0, m + 1.35, 13.62, 0.3, TRIM, 'k').box(m - 1.1, 13.12, 0, m + 1.1, 13.4, 0.1, TRIM, 'kt'); eye(s, m, 0); balcony(s, m, 1.35, 0) }); balcony(s, c, 1.95, 0, 0.95)
  // Pillars, the beam that lies on them, short ones over it with a drop each.
  both((e) => { for (const at of PILLARS) pillar(s, c + e * at, foot, 0); for (const [a, b] of [[PILLARS[0] - 0.66, PILLARS[0] + 0.66], [PILLARS[1] - 0.66, PILLARS[2] + 0.66]]) { const [p, q] = e > 0 ? [c + a, c + b] : [c - b, c - a]; s.box(p, BEAM[0], 0, q, BEAM[1] - 0.2, 0.26, TRIM, 'k').box(p - 0.12, BEAM[1] - 0.2, 0, q + 0.12, BEAM[1], 0.42, TRIM, 'k') }
    for (const at of PILLARS) { const m = c + e * at; s.box(m - 0.36, BEAM[1], 0, m + 0.36, CORNICE[0] - 0.55, 0.1, TRIM, 'kbt'); carve(s, 'drop', m, 16.35, 0.1, 0.8) } })
  // Its cornice comes forward with it; a gable over the middle.
  s.box(c - END - 0.1, CORNICE[0] - 0.4, 0, c + END + 0.1, CORNICE[0], 0.12, TRIM, 'kt').box(c - END - 0.3, CORNICE[0], -0.2, c + END + 0.3, CORNICE[0] + 0.4, 0.42, TRIM, 'k').box(c - END - 0.45, CORNICE[0] + 0.4, -0.2, c + END + 0.45, CORNICE[1], 0.62, TRIM, 'k')
  if (great) write(s, 'TRIBUNAL SUPREMO', c, CORNICE[0] - 0.36, 0.125, 0.3, 0.055, INK, 0.004)
  const wing = 3.6, rise = 1.35, y = CORNICE[1]; slab(s, [[c - wing, y], [c + wing, y], [c, y + rise]], -0.5, 0.2, STONE, false, 'k'); both((e) => s.bar([c + e * (wing + 0.15), y + 0.05, 0.12], [c, y + rise + 0.1, 0.12], 1.1, 0.26, TRIM))
  s.box(c - END, y, -0.9, c + END, RAIL + 0.35, -0.1, STONE, 'b'); both((e) => { s.box(c + e * 7.85 - 1.15, y, -1.4, c + e * 7.85 + 1.15, RAIL + 0.55, 0.12, STONE, 'b').box(c + e * 7.85 - 0.95, RAIL + 0.55, -1.2, c + e * 7.85 + 0.95, RAIL + 0.95, 0, TRIM, 'b'); carve(s, e < 0 ? 'literature' : 'scribe', c + e * 7.85, RAIL + 0.93, -0.55, e < 0 ? 0.95 : 1.25) })
  s.box(c - 2.3, y, -2.2, c + 2.3, RAIL + 1, 0, STONE, 'b').box(c - 2.1, RAIL + 1, -2, c + 2.1, RAIL + 1.4, -0.15, TRIM, 'b'); carve(s, 'patria', c, RAIL + 1.5, -0.9, 1.25); carve(s, 'constancia', c + 1.25, RAIL + 1.48, -0.85, 1.12); carve(s, 'virtud', c - 1.3, RAIL + 1.48, -0.85, 1.12); both((e) => carve(s, 'urn', c + e * 3.05, RAIL + 0.35, -0.5, 0.7))
  if (!great) return
  // A roof of iron and glass over the middle door, hung on two arms.
  const h = foot + 3.55, wideOf = 2.35, deep = 1.75; s.box(c - wideOf, h, 0.05, c + wideOf, h + 0.16, deep, IRON, 'k').flat([[c - wideOf, h + 0.17, deep], [c + wideOf, h + 0.17, deep], [c + wideOf, h + 0.42, 0.05], [c - wideOf, h + 0.42, 0.05]], GLASS); along(c - wideOf, c + wideOf, 0.24, (u) => s.box(u - 0.07, h - 0.12, deep - 0.02, u + 0.07, h, deep, IRON, 'kt'))
  both((e) => { const u = c + e * (wideOf - 0.12); s.tube([[u, h - 1.1, 0.12], [u, h - 0.55, 0.3], [u, h - 0.16, 0.95], [u, h, deep - 0.2]], 0.04, IRON, 5); hoop(s, u, h - 0.4, 0.2, 0.1, 0.04, 0.05, IRON, true, 10); s.bar([u, h + 1.4, 0.05], [u, h + 0.16, deep - 0.3], 0.035, 0.035, IRON) })
}
const FRAMED = paint([0.45, 0.45, 0.44], 'plain', { rough: 0.5 })
/** An oval light in a wreath of stone. */
function eye(s: Shape, c: number, w: number) {
  const a = 0.46, b = 0.62; s.flat(Array.from({ length: n(18) }, (_, i): P3 => { const t = (i / n(18)) * Math.PI * 2; return [c + Math.cos(t) * a, EYE + Math.sin(t) * b, w + 0.02] }), DARK); s.box(c - 0.03, EYE - b, w, c + 0.03, EYE + b, w + 0.06, FRAMED, 'kbt').box(c - a, EYE - 0.03, w, c + a, EYE + 0.03, w + 0.06, FRAMED, 'klr')
  ring(s, c, EYE, a + 0.05, b + 0.05, 0.09, w + 0.06); ring(s, c, EYE, a + 0.26, b + 0.24, 0.1, w + 0.05); s.box(c - 0.16, EYE + b + 0.16, w, c + 0.16, EYE + b + 0.5, w + 0.2, TRIM, 'k'); both((e) => s.tube([[c + e * 0.78, EYE - 0.1, w + 0.08], [c + e * 0.62, EYE - 0.62, w + 0.12], [c + e * 0.1, EYE - 0.98, w + 0.12]], [0.07, 0.13, 0.08], TRIM, 5))
}
