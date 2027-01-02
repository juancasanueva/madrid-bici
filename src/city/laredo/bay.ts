/** What the tower of Gran Vía 1 and its long fronts have in common: the windows over one another, and a bay between two columns, with bows, flat pillars and a round gable over it. */
import { block, both, carve, moulding, shelf, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { run } from '../espana/mould'
import { outline, type Opening } from '../jeronimos/gothic'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { apron, BEAM, bowed, bowl, BOWL, BOWLS, COLUMN, column, CORNICE, entablature, first, FOURTH, framed, gable, GABLE, hooded, irons, LEDGE, light, MEZZANINE, PANEL, parapet, RAIL, rails, rosettes, second, SLAB, STONE, stones, THIRD, WOOD } from './plan'

/** All openings of an axis from the first floor up: the arched ones, the square ones, the hole of its mosaic. */
export function openings(c: number, up = 0, mosaic = false) {
  const arches: Opening[] = [first(c, up), second(c, up)], holes: Hole[] = [[c - 0.6, c + 0.6, THIRD[0] + up, THIRD[1] + up], [c - 0.6, c + 0.6, FOURTH[0] + up, FOURTH[1] + up]]
  return { arches: mosaic ? [...arches, { c, foot: GABLE.foot + up, from: GABLE.v + up, r: GABLE.r, rise: GABLE.r }] : arches, holes }
}
/** What stands in those of the first two floors: the arched windows, children over the first, a bowl of stone before the second. */
export function lower(s: Shape, c: number, up = 0) {
  bowed(s, first(c, up)); carve(s, 'amores', c, 21.06 + up, 0.1, 1); bowed(s, second(c, up)); bowl(s, c, [BOWL[0] + up, BOWL[1] + up], 23.1 + up)
}
/** And in the two above: a window with a panel over it, one on a bowl; `bow`: both under round frames; `bowls` or just a rail of iron. */
export function upper(s: Shape, c: number, up = 0, bow = false, bowls = true) {
  const [a, b] = [THIRD[0] + up, THIRD[1] + up]; if (bow) { hooded(s, c, 0.6, [a, b], 28.45 + up); carve(s, 'festoon', c, 28.8 + up, 0.04, 0.5); carve(s, 'mask', c, 28.86 + up, 0.05, 0.3) } else { light(s, [c - 0.6, c + 0.6, a, b], { rows: [] }); framed(s, [c - 0.6, c + 0.6, a, b]); block(s, c - 0.66, c + 0.66, PANEL[0] + up, PANEL[1] + up, 0.05, STONE); carve(s, 'festoon', c, (PANEL[0] + PANEL[1]) / 2 + 0.06 + up, 0.05, 0.46) }
  hooded(s, c, 0.6, [FOURTH[0] + up, FOURTH[1] + up], (bow ? 32.05 : 31.78) + up); if (bowls) bowl(s, c, [BOWLS[0] + up, BOWLS[1] + up], 30.38 + up); else { shelf(s, c - 0.8, c + 0.8, [FOURTH[0] - 0.14 + up, FOURTH[0] + up], 0.24, STONE); irons(s, [[c - 0.68, 0.14], [c + 0.68, 0.14]], FOURTH[0] + up, 0.88) }
}
/** The low window over the shops with its rail of stone, flowers over it. */
export function mezzanine(s: Shape, a: number, b: number, closed = false) { light(s, [a, b, ...MEZZANINE], { cols: 1, rows: [0.34] }); framed(s, [a, b, ...MEZZANINE], 0.1); parapet(s, a, b, closed); rosettes(s, a, b, 17.72) }

/** Flat pillars over the columns up to the beam, one behind the other. */
export function pillars(s: Shape, u: number, up = 0, heads = false) {
  const [v0, v1] = [SLAB[1] + up, BEAM[0] + up]; block(s, u - 0.42, u + 0.42, v0, v1, 0.07, STONE, 'kb'); block(s, u - 0.25, u + 0.25, v0, v1, 0.17, STONE, 'kb'); block(s, u - 0.31, u + 0.31, v0, v0 + 1, 0.23, STONE, 'kb')
  if (heads) { carve(s, 'corinth', u, v1 - 0.48, 0.02, 0.42); block(s, u - 0.27, u + 0.27, v1 - 0.56, v1 - 0.5, 0.21, STONE) }
}
/** The beam on them, on a line of the plan. */
export const beam = (s: Shape, line: Spot[], up = 0) => { const v = BEAM[0] + up; run(s, line, [[0, v], [0, v + 0.16], [0.05, v + 0.17], [0.05, v + 0.36], [0.02, v + 0.38], [0.02, v + 0.52], [0.1, v + 0.56], [0.13, v + 0.62], [0.3, v + 0.66], [0.32, v + 0.78], [0.4, v + 0.86], [0.4, v + 0.9], [-0.4, v + 0.92]], STONE, false) }

/** A whole bay of a long front between its two columns; drawn before the wall, in which its openings are. */
export function bay(s: Shape, c: number, up = 0) {
  lower(s, c, up); upper(s, c, up); apron(s, c - COLUMN - 0.36, c + COLUMN + 0.36, [[c, COLUMN - 0.36]], up)
  both((e) => { const u = c + e * COLUMN; column(s, u, up); entablature(s, [[u - 0.3, -0.05], [u - 0.3, 0.8], [u + 0.3, 0.8], [u + 0.3, -0.05]], up); carve(s, 'mensula', u, 25.66 + up, 0.6, 0.6); pillars(s, u, up); beam(s, [[u - 0.46, -0.4], [u - 0.46, 0.2], [u + 0.46, 0.2], [u + 0.46, -0.4]], up); s.box(u - 0.4, BEAM[1] + up, -EDGE - 0.1, u + 0.4, 33.45 + up, 0.24, STONE, 'b').box(u - 0.46, 33.45 + up, -EDGE - 0.1, u + 0.46, 33.56 + up, 0.3, STONE, '') })
  gable(s, c, up)
}
/** How far behind the fronts the roofs begin: the pictures under the gables lie deeper than the wall. */
export const EDGE = 0.5
/** The cornice between the bays. */
export const cornice = (s: Shape, a: number, b: number, up = 0) => { const [v0, v1] = [CORNICE[0] + up, CORNICE[1] + up]; moulding(s, a, b, [[0, v0 - 0.3], [0.06, v0 - 0.28], [0.06, v0 - 0.08], [0, v0 - 0.06]], STONE, 0, 0, ''); shelf(s, a, b, [v0, v1], 0.42, STONE, ''); s.flat([[a, v1, 0], [b, v1, 0], [b, v1, -EDGE - 0.1], [a, v1, -EDGE - 0.1]], STONE) }
/** The great ledge with its rail of stone; `open`: only before these has the rail balusters, elsewhere it is a low wall with panels. */
export function ledge(s: Shape, a: number, b: number, up: number, blocks: readonly number[], w = 1, open?: readonly Spot[]) {
  const v0 = LEDGE[0] + up, v1 = LEDGE[1] + up; moulding(s, a, b, [[0, v0 - 0.05], [0.1, v0 - 0.03], [w - 0.2, v0], [w - 0.06, v0 + 0.08], [w, v0 + 0.16], [w, v1 - 0.02], [0, v1]], STONE)
  for (const u of blocks) s.box(u - 0.42, v0 + 0.03, 0, u + 0.42, v1 + 0.004, w + 0.16, STONE, 'k'); const line = [a, ...blocks, b]; for (let i = 0; i + 1 < line.length; i++) {
    const p = line[i] + (i ? 0.36 : 0), q = line[i + 1] - (i + 2 < line.length ? 0.36 : 0); if (q - p < 0.15) continue
    if (!open || open.some(([c, half]) => Math.abs((p + q) / 2 - c) < half)) { stones(s, p, q, v1, RAIL - LEDGE[1], w - 0.2, []); continue } s.box(p, v1, w - 0.32, q, v1 + 0.69, w - 0.08, STONE, 'lrb').box(p, v1 + 0.69, w - 0.35, q, v1 + RAIL - LEDGE[1], w - 0.05, STONE, 'lr'); block(s, p + 0.14, q - 0.14, v1 + 0.14, v1 + 0.56, w - 0.04, STONE, 'k', w - 0.08)
  }
  for (const u of blocks) s.box(u - 0.36, v1, w - 0.38, u + 0.36, v1 + RAIL - LEDGE[1] + 0.03, w - 0.02, STONE, 'b')
}
/** The slab over the first two floors, its rail of iron. */
export function balcony(s: Shape, a: number, b: number, up: number, blocks: readonly number[], w = 1.06) {
  const v0 = SLAB[0] + up, v1 = SLAB[1] + up; moulding(s, a, b, [[0, v0 - 0.16], [0.14, v0 - 0.14], [0.3, v0 - 0.02], [w - 0.14, v0], [w - 0.04, v0 + 0.08], [w, v0 + 0.14], [w, v1 - 0.03], [0, v1]], STONE)
  for (const u of blocks) s.box(u - 0.45, v0 + 0.02, 0, u + 0.45, v1 + 0.004, w + 0.14, STONE, 'k'); rails(s, a, b, v1, 0.78, w - 0.14, blocks.map((u): Spot => [u, 0.33])); both((e) => { const u = e < 0 ? a : b; s.box(u - 0.03, v1 + 0.72, 0, u + 0.03, v1 + 0.78, w - 0.14, WOOD, 'k') })
}
/** A flat bow over an arched window, which runs out into bands to both sides. */
export function hood(s: Shape, c: number, up = 0) {
  const o: Opening = { c, foot: 24.32 + up, from: 24.34 + up, r: 0.98, rise: 0.78 }; dragged(s, outline(o), [[0, 0], [0, 0.07], [0.1, 0.1], [0.12, 0.2], [0.2, 0.22], [0.2, 0]], STONE); both((e) => { moulding(s, Math.min(c + e * 0.98, c + e * 1.75), Math.max(c + e * 0.98, c + e * 1.75), [[0, 24.1], [0.07, 24.12], [0.07, 24.24], [0.14, 24.28], [0.14, 24.34], [0, 24.36]].map(([w, v]): Spot => [w, v + up]), STONE); carve(s, 'rocaille', c + e * 1.42, 24.72 + up, 0.02, 0.34) })
}
/** Children on the cornice. */
export const crests = (s: Shape, a: number, b: number, v: number) => { const n = Math.max(1, Math.round((b - a) / 2.2)), k = (b - a) / n / 2.2; for (let i = 0; i < n; i++) carve(s, 'corro', a + ((i + 0.5) * (b - a)) / n, v, 0.2, Math.min(k, 1.05)) }
