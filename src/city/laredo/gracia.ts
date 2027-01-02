/** The fronts of Gran Vía 1 on the Calle del Caballero de Gracia, a narrow street: the same windows as on the other side, two bays with columns, the rest plain between long balconies. No free photograph shows them, so they speak the language of the rest. */
import { both, curl, moulding, type Hole } from '../canalejas/plan'
import type { Shape } from '../shape'
import type { Spot } from '../thing'
import { balcony, bay, cornice, crests, hood, ledge, lower, mezzanine, openings, upper } from './bay'
import { GRACIA, UPPER } from './places'
import { COLUMN, console, CORNICE, DARKSTONE, DOWN, GRANITE, LEDGE, PIER, SHOP, shop, STONE, STRING, UP, wall, WOOD } from './plan'

/** A front: how long it is, how much higher its floors lie, its bays and plain axes, its shops and what they sell, '' for a door. */
export interface Row { long: number; up: number; bays: readonly number[]; axes: readonly number[]; names: readonly string[] }
export const LOWER: Row = { long: GRACIA.long, up: 0, bays: [35.2, 18.95], axes: [3, 6.95, 10.9, 14.85, 23.1, 27.05, 31], names: ['EL SILBATO', 'PAPELES PINTADOS', '', 'LA MARIPOSA', 'TINTAS Y PLUMAS', 'EL TRÉBOL', 'CAMISAS OLMO', 'RELOJES', 'LA HORA AZUL'] }
export const HIGHER: Row = { long: UPPER.long, up: UP, bays: [12.9], axes: [2.9, 6.1, 9.3], names: ['CUERDAS Y ARCOS', '', 'EL BOTIJO', 'LA CESTA'] }

export function gracia(s: Shape, row: Row, low: (u: number) => number) {
  const { long, up, bays, axes, names } = row, all = [...bays, ...axes].sort((a, b) => a - b), head = SHOP + up, doors = all.map((c): Hole => [c - 1.05, c + 1.05, DOWN, head - 0.35]), dark = (c: number) => up === 0 && c > 22
  const split = up ? long : 21; for (const [a, b, what] of [[0, split, PIER], [split, long, DARKSTONE]] as const) if (b > a) wall(s, a, b, DOWN, head, [], doors.filter((h) => h[0] > a && h[1] < b), what)
  doors.forEach(([a, b, , d], i) => shop(s, [a, b, d], low((a + b) / 2), names[i], { door: names[i] ? (i % 2 ? 1 : -1) : 0, high: names[i] ? 0.48 : 0.05, board: i % 3 ? WOOD : DARKSTONE, side: dark(all[i]) ? DARKSTONE : STONE, sill: dark(all[i]) ? DARKSTONE : GRANITE }))
  moulding(s, 0, long, [[0, head - 0.02], [0.2, head + 0.05], [0.3, head + 0.14], [0.34, STRING[0] + up], [0.36, STRING[1] + up - 0.04], [0, STRING[1] + up]], STONE)
  const mid = all.map((c): Hole => [c - 0.85, c + 0.85, 15.88 + up, 17.38 + up]); wall(s, 0, long, STRING[0] + up, LEDGE[0] + up, [], mid); const [x, y, z] = s.place([0, 0, 0]), turn = s.turn; s.stand(x, y + up, z, turn); for (const [a, b] of mid) mezzanine(s, a, b, true); s.stand(x, y, z, turn)
  const rows = [...bays.map((c) => openings(c, up, true)), ...axes.map((c) => openings(c, up))]; wall(s, 0, long, LEDGE[0] + up, CORNICE[1] + up, rows.flatMap((o) => o.arches), rows.flatMap((o) => o.holes))
  const gaps = all.slice(1).map((c, i) => (c + all[i]) / 2), posts = [...bays.flatMap((c) => [c - COLUMN, c + COLUMN]), ...gaps.filter((u) => bays.every((c) => Math.abs(u - c) > 2.4))].sort((a, b) => a - b); for (const u of posts) console(s, u, LEDGE[0] + up, 1.15, 0.7)
  ledge(s, 0, long, up, posts, 0.95, bays.map((c): Spot => [c, COLUMN])); for (const c of bays) { bay(s, c, up); balcony(s, Math.max(c - COLUMN - 0.55, 0), Math.min(c + COLUMN + 0.55, long), up, [c - COLUMN, c + COLUMN], 1) }
  for (const c of axes) { lower(s, c, up); upper(s, c, up, false, false); hood(s, c, up); balcony(s, c - 1.25, c + 1.25, up, [], 0.8); both((e) => curl(s, c + e * 0.9, 26.05 + up, 0.6, 0.55, 0.2, 0, STONE)) }
  // The cornice from bay to bay.
  let from = 0; for (const c of [...[...bays].sort((a, b) => a - b), long + COLUMN + 0.46]) { const to = Math.min(c - COLUMN - 0.46, long); if (to - from > 0.3) { cornice(s, from, to, up); if (to - from > 2) crests(s, from, to, CORNICE[1] + up) } from = c + COLUMN + 0.46 }
}
