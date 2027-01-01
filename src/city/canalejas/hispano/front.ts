/** The three fronts of the Banco Hispano Americano: blocks with deep grooves, grilles and bowls for light in the street, vases on consoles before the first floor, scrolls and shells under a long balcony, over it flat pillars through two storeys, a frieze, an attic under low gables and a row of points against the sky. */
import { small } from '../../../core/small'
import { pediment } from '../../cibeles/masonry'
import { balusters } from '../../bilbao/plan'
import { scallop } from '../../jose/plan'
import type { Shape } from '../../shape'
import { coursed, square } from '../../row/plan'
import { along, between, BLACK, block, both, carve, coin, curl, glazed, GRANITE, IRON, own, plain, quad, reveal, sash, stack, stool, teeth, type Hole } from '../plan'
import { ATTIC, BAND, bowl, BOX, bud, bulb, CAPS, COLUMN, CORNICE, COURSED, DOWN, EAVES, ears, ends, FIRST, FOOTED, grille, GROOVE, HALF, leaf, LEDGE, ledge, OUT, PARAPET, PLINTH, RAIL, type Row, SECOND, SHADED, STONE, STREET, THIRD, WOOD } from './plan'

/** What of a wall from a to b lies outside its middle. */
const sides = ({ a, b, middle }: Row): [number, number][] => (middle ? [[a, -middle], [middle, b]] : [[a, b]])

/** Granite down into the ground with gratings in it, blocks with grooves, a window behind iron in every bay, piers; doors reach down to the pavement. */
export function street(s: Shape, row: Row, low: (u: number) => number) {
  const { axes, doors, piers } = row, hole = (c: number) => between(c, HALF.street, doors.includes(c) ? DOWN : STREET[0], STREET[1]), vents = axes.filter((c) => !doors.includes(c)).map((c): Hole => between(c, 0.52, Math.max(low(c) + 0.22, 0.1), 1.2)).filter((h) => h[3] - h[2] > 0.3)
  for (const [a, b] of sides(row)) {
    const holes = axes.map(hole).filter((h) => h[0] > a && h[1] < b), gaps = doors.map((c) => between(c, HALF.street, DOWN, STREET[1])), [p, q] = ends(row, a, b, 0.2); plain(s, a, b, FOOTED[0], BAND[0], holes, GROOVE)
    plain(s, p, q, DOWN, FOOTED[0], [...vents.filter((h) => h[0] > a && h[1] < b), ...gaps], PLINTH, 0.2); for (const [x, y] of doors.length ? [[a, doors[0] - HALF.street], [doors[0] + HALF.street, b]] : [[a, b]]) ledge(s, row, x, y, FOOTED, 0.27, PLINTH)
    const [x, y] = ends(row, a, b, 0.05); coursed(s, x, y, FOOTED[1], BAND[0], [...axes.map((c) => square(c, HALF.street, doors.includes(c) ? DOWN : STREET[0], STREET[1])), ...piers.map((t) => square(t.u, 0.2, -9, 9))], 0.05, 0.58, COURSED, 0.045)
  }
  for (const h of vents) { reveal(s, h, 0.2, 0.16, PLINTH); quad(s, h[0], h[1], h[2], h[3], 0.05, BLACK); along(h[0], h[1], 0.17, (u) => block(s, u - 0.012, u + 0.012, h[2], h[3], 0.17, IRON, 'ktb', 0.14)); along(h[2], h[3], 0.17, (v) => block(s, h[0], h[1], v - 0.012, v + 0.012, 0.175, IRON, 'klr', 0.15)) }
  for (const c of axes) {
    const h = hole(c), door = doors.includes(c); reveal(s, h, 0, 0.4, STONE); ears(s, h, 0.27, 0.05, 0.45, STONE)
    if (door) { const foot = low(c) + 0.06; reveal(s, [h[0], h[1], DOWN, FOOTED[1]], 0.2, 0.2, PLINTH); glazed(s, [h[0], h[1], foot, h[3]], -0.4, own(), 2, [0.66], 0.08, WOOD); block(s, h[0], h[1], DOWN, foot, 0.12, GRANITE, 'kb', -0.4); grille(s, [h[0], h[1], foot, 3.05], -0.3); grille(s, [h[0], h[1], 3.1, h[3]], -0.3); continue }
    glazed(s, h, -0.4, own(), 2, [0.3, 0.72], 0.06, WOOD); grille(s, [h[0], h[1], h[2], h[3] + 0.02], -0.1); block(s, c - 1, c + 1, 1.72, 1.86, 0.1, STONE); block(s, c - 1.03, c + 1.03, 1.86, STREET[0], 0.17, STONE); teeth(s, c - 0.95, c + 0.95, 1.79, 1.86, 0.1, 0.145, 0.13, STONE)
  }
  for (const { u, from, to } of piers) { const [p, q] = ends(row, from, to, 0.13); stack(s, p, q, FOOTED[1], BAND[0], 0.13, COURSED, GROOVE, 0.58); carve(s, 'mensula', u, BAND[0], 0.1, 0.64); bowl(s, u, 0.13) }
}

/** The first floor: a carved field under every window, pedestals with vases before the piers, fans and scrolls under the long balcony. */
export function first(s: Shape, row: Row) {
  const { axes, piers } = row, hole = (c: number) => between(c, HALF.first, ...FIRST)
  for (const [a, b] of sides(row)) { plain(s, a, b, BAND[0], LEDGE[0], axes.map(hole).filter((h) => h[0] > a && h[1] < b), STONE); ledge(s, row, a, b, BAND, 0.2); ledge(s, row, a, b, [6.28, FIRST[0]], 0.13); ledge(s, row, a, b, [9.02, 9.14], 0.08) }
  for (const c of axes) {
    const h = hole(c); panes(s, h, 4); ears(s, h, 0.16, 0, 0.36, STONE); block(s, c - 0.98, c + 0.98, 5.56, 6.24, 0.03, SHADED); for (const v of [5.56, 6.2]) block(s, c - 1, c + 1, v, v + 0.06, 0.08, STONE); both((e) => block(s, c + e * 0.94, c + e * 1, 5.6, 6.2, 0.08, STONE, 'ktb'))
    if (row.crests.includes(c) && row.doors.includes(c)) { carve(s, 'escut', c, 5.95, 0.16, 0.95); both((e) => carve(s, 'scrolls', c + e * 0.72, 5.9, 0.05, 0.3)) } else carve(s, 'scrolls', c, 5.91, 0.04, 0.72)
    carve(s, 'mensula', c, LEDGE[0], 0, 0.56); block(s, c - 0.25, c + 0.25, LEDGE[0] - 0.1, LEDGE[0], 0.56, STONE)
  }
  for (const { u, from, to } of piers) { const [p, q] = ends(row, from, to, 0.14); stack(s, p, q, BAND[1], LEDGE[0], 0.14, COURSED, GROOVE, 0.56); capital(s, u); stool(s, u, 0.36, BAND[0], 6.42, 0.66, STONE); bulb(s, u, 6.42, 0.4, 1.02) }
}
/** Panes of wood with a round head in each light. */
export function panes(s: Shape, h: Hole, cols: number, deep = 0.36) {
  const d = (h[1] - h[0]) / cols; sash(s, h, deep, cols, [], STONE, WOOD, 0.07); if (small) return
  for (let i = 0; i < cols; i++) { const [a, b, t] = [h[0] + i * d + 0.035, h[0] + (i + 1) * d - 0.035, h[3] - 0.035], w = -deep + 0.045; both((e) => { const x = e > 0 ? b : a, y = x - e * 0.15; s.flat(e > 0 ? [[x, t, w], [y, t, w], [x - 0.04, t - 0.05, w], [x, t - 0.17, w]] : [[x, t, w], [x, t - 0.17, w], [x + 0.04, t - 0.05, w], [y, t, w]], WOOD) }) }
}
/** What carries the long balcony on a pier: a fan that hangs down, two scrolls with leaves between them, a roll across. */
export function capital(s: Shape, u: number, w = 0.14, k = 1) {
  const v = LEDGE[0]; scallop(s, u, v - 0.86, [0.42 * k, 0.5], w - 0.03, 0.2, STONE, 9, [Math.PI, Math.PI * 2]); block(s, u - 0.45 * k, u + 0.45 * k, v - 0.9, v - 0.8, w + 0.26, STONE)
  both((e) => curl(s, u + e * 0.3 * k, v, 0.82, 0.5, 0.2, w, STONE)); carve(s, 'mensula', u, v - 0.02, w, 0.6); s.tube([[u - 0.44 * k, v - 0.2, w + 0.44], [u + 0.44 * k, v - 0.2, w + 0.44]], 0.11, STONE, 8); both((e) => { if (!small) { const at = u + e * 0.445 * k; s.flat(Array.from({ length: 8 }, (_, i): [number, number, number] => { const a = (-e * i * Math.PI) / 4; return [at, v - 0.2 + Math.cos(a) * 0.11, w + 0.44 + Math.sin(a) * 0.11] }).reverse(), STONE) } })
  block(s, u - 0.5 * k, u + 0.5 * k, v - 0.1, v, w + 0.5, STONE)
}

/** The long balcony: a ledge that comes forward over every pier, turned posts between blocks under the flat pillars. */
export function balcony(s: Shape, row: Row, more: readonly (readonly [number, number])[] = []) {
  const { a, b, piers, l, r } = row; ledge(s, row, a, b, LEDGE, OUT.ledge); for (const { u, from, to } of piers) { const half = Math.max(0.5, (to - from) / 2); ledge(s, row, from === a ? a : u - half, to === b ? b : u + half, [LEDGE[0] + 0.01, LEDGE[1] + 0.012], OUT.ledge + 0.1) }
  // Blocks under the pillars, those at a corner as far as where they meet their neighbours.
  const blocks = piers.map(({ u, from, to }): [number, number] => { const p = from === a ? a - l * (OUT.rail + 0.22) : Math.min(u - 0.44, from), q = to === b ? b + r * (OUT.rail + 0.22) : Math.max(u + 0.44, to); return [(p + q) / 2, (q - p) / 2] }); blocks.push(...more.map(([u, half]): [number, number] => [u, half])); blocks.sort((x, y) => x[0] - y[0])
  balusters(s, a, b, LEDGE[1], RAIL - LEDGE[1], OUT.rail, STONE, blocks, small ? 0.34 : 0.29, 0.14)
}

/** Two storeys between flat pillars: French windows with shutters, over each a carved lintel with a small balcony of stone for the next. */
export function upper(s: Shape, row: Row, middle = 0) {
  const { a, b, axes, pillars } = row, all = middle ? [...axes, 0] : [...axes], half = (c: number) => (middle && c === 0 ? middle : HALF.upper), two = (c: number) => between(c, half(c), ...SECOND), three = (c: number) => between(c, half(c), ...THIRD)
  plain(s, a, b, LEDGE[1], CORNICE[0], all.flatMap((c) => [two(c), three(c)]), STONE)
  all.forEach((c, i) => {
    const k = half(c), edge = k + 0.34, h = two(c), t = three(c); sash(s, h, 0.3, 2, [0.72], STONE, WOOD, 0.075); sash(s, t, 0.3, 2, [0.68], STONE, WOOD, 0.075); ears(s, t, 0.2, 0, 0.3, STONE); if (!small) for (const [p, q, w] of [[0.62, 0.66, -0.24]]) block(s, c - k, c + k, t[2] + (t[3] - t[2]) * p, t[2] + (t[3] - t[2]) * q, w, WOOD, 'klr', -0.3)
    for (const [p, q] of [[h[2], 13.92], [t[2], 17.72]]) both((e) => block(s, c + e * (k + 0.03), c + e * (k + 0.17), p, q, 0.05, STONE, 'kb')); if (i % 4 !== 1) leaf(s, c - k, 1, h[2], h[3], -0.28); if (i % 3 !== 2) leaf(s, c + k, -1, h[2], h[3], -0.28); if (i % 5 === 0) leaf(s, c + k, -1, t[2], t[3], -0.28)
    // The lintel: flowers in a row between two small brackets, a ledge, the box.
    block(s, c - edge + 0.12, c + edge - 0.12, 13.9, 13.98, 0.1, STONE); block(s, c - edge + 0.2, c + edge - 0.2, 13.98, 14.46, 0.03, SHADED, 'ktb'); const n = small ? 1 : k > 0.75 ? 4 : 3, d = (2 * edge - 0.5) / n; for (let j = 0; j < n; j++) carve(s, 'frieze', c - edge + 0.25 + (j + 0.5) * d, 14.22, 0.04, d * 2.3)
    both((e) => { curl(s, c + e * (edge - 0.06), 14.5, 0.56, 0.34, 0.2, 0, STONE); block(s, c + e * (edge - 0.19), c + e * (edge + 0.07), 14.44, 14.52, 0.4, STONE) }); ledge(s, { ...row, l: 0, r: 0 }, c - edge - 0.12, c + edge + 0.12, [14.5, BOX[0]], 0.56)
    both((e) => block(s, c + e * (edge - 0.15), c + e * (edge + 0.02), BOX[0], BOX[1], 0.46, STONE, 'kb')); block(s, c - edge - 0.04, c + edge + 0.04, BOX[1] - 0.14, BOX[1], 0.5, STONE, '', 0.16); block(s, c - edge, c + edge, BOX[0], BOX[0] + 0.1, 0.45, STONE, 'kb', 0.2)
    if (k > 0.75) { block(s, c - edge + 0.1, c + edge - 0.1, BOX[0] + 0.1, BOX[1] - 0.14, 0.38, STONE, 'tb', 0.24); carve(s, 'escut', c, 15.05, 0.46, 0.62); both((e) => carve(s, 'scrolls', c + e * 0.66, 15.24, 0.38, 0.36)) } else along(c - edge + 0.16, c + edge - 0.16, 0.27, (u) => s.lathe((small ? [[0.05, 0], [0.085, 0.35], [0.045, 1]] : [[0.065, 0], [0.04, 0.1], [0.088, 0.34], [0.045, 0.72], [0.065, 1]]).map(([x, y]) => [x, BOX[0] + 0.1 + y * 0.51] as const), small ? 4 : 6, STONE, u, 0.33))
  })
  for (const [u, half] of pillars) pillar(s, u, half)
  frieze(s, row, all)
}
/** A flat pillar on a foot, under a head of leaves. */
export function pillar(s: Shape, u: number, half: number, w = 0.13) {
  block(s, u - half - 0.07, u + half + 0.07, LEDGE[1], RAIL + 0.14, w + 0.08, STONE, 'kb'); block(s, u - half - 0.03, u + half + 0.03, RAIL + 0.14, RAIL + 0.26, w + 0.04, STONE, 'kb'); block(s, u - half, u + half, RAIL + 0.26, CAPS[0] + 0.1, w, STONE, 'ktb'); for (const v of [CAPS[0] - 0.24, CAPS[0] - 0.04]) block(s, u - half - 0.02, u + half + 0.02, v, v + 0.05, w + 0.03, STONE)
  block(s, u - half + 0.03, u + half - 0.03, CAPS[0] + 0.1, CAPS[1], w - 0.02, SHADED, 'ktb'); const k = half > 0.3 ? 0.98 : 0.78; carve(s, 'capitel', u, CAPS[1] - 0.1 - 0.82 * k, w - 0.04, k); block(s, u - half - 0.13, u + half + 0.13, CAPS[1] - 0.1, CAPS[1], w + 0.16, STONE)
}
/** The beam, scrolls of leaves between heads and doubled brackets, the cornice. */
function frieze(s: Shape, row: Row, all: readonly number[]) {
  const { a, b, pillars } = row, stops = [...pillars.map(([u]) => u), ...(row.middle ? [-COLUMN, COLUMN] : [])].sort((x, y) => x - y); ledge(s, row, a, b, [CAPS[1], 18.27], 0.16); const [p, q] = ends(row, a, b, 0.05); quad(s, p, q, 18.27, CORNICE[0] - 0.1, 0.05, SHADED); ledge(s, row, a, b, [CORNICE[0] - 0.12, CORNICE[0]], 0.2)
  for (const u of stops) { both((e) => curl(s, u + e * 0.135, CORNICE[0], 0.74, 0.46, 0.22, 0.05, STONE)); block(s, u - 0.32, u + 0.32, CORNICE[0] - 0.1, CORNICE[0], 0.56, STONE) }
  for (const c of all) { carve(s, 'mask', c, 18.58, 0.06, 0.62); block(s, c - 0.22, c + 0.22, CORNICE[0] - 0.22, CORNICE[0], 0.44, STONE); const room = Math.min(...stops.map((u) => Math.abs(u - c))) - 0.32; if (room > 0.5) { const n = Math.max(1, Math.round((room - 0.24) / 0.74)), d = (room - 0.24) / n; both((e) => { for (let j = 0; j < n; j++) carve(s, 'frieze', c + e * (0.24 + (j + 0.5) * d), 18.6, 0.05, Math.min(d / 0.4, 1.95)) }) } }
  teeth(s, a, b, CORNICE[0] - 0.02, CORNICE[0] + 0.08, 0.1, 0.34, 0.26, STONE); ledge(s, row, a, b, CORNICE, OUT.cornice); for (const u of stops.filter((_, i) => !small || i % 2 === 0)) ledge(s, { ...row, l: 0, r: 0 }, u - 0.42, u + 0.42, [CORNICE[0] + 0.01, CORNICE[1] + 0.012], OUT.cornice + 0.09)
}

/** The attic under low gables, round stubs over the pillars, the parapet with its points. */
export function attic(s: Shape, row: Row, middle = false) {
  const { a, b, axes, pillars, crests } = row, light = (c: number) => between(c, HALF.attic, ...ATTIC), inner: Hole[] = middle ? [-0.42, 0.42].map((u) => between(u, 0.27, ...ATTIC)) : []
  plain(s, a, b, CORNICE[1], PARAPET[0], [...axes.map(light), ...inner], STONE); for (const h of [...axes.map(light), ...inner]) { sash(s, h, 0.28, 1, [0.7], STONE, WOOD, 0.06); block(s, h[0] - 0.13, h[1] + 0.13, ATTIC[0] - 0.14, ATTIC[0], 0.1, STONE) }
  axes.forEach((c, i) => { const k = HALF.attic; both((e) => block(s, c + e * (k + 0.02), c + e * (k + 0.2), ATTIC[0], EAVES[0], 0.06, STONE, 'kb')); if (i % 3 !== 1) leaf(s, c + k * (i % 2 ? 1 : -1), i % 2 ? -1 : 1, ATTIC[0], ATTIC[1], -0.26) })
  for (const [u, half] of pillars) { stub(s, u, half + 0.06); block(s, u - half, u + half, 20.5, EAVES[0], 0.1, STONE, 'kt') }
  ledge(s, row, a, b, EAVES, 0.3); for (const c of axes) if (!crests.includes(c)) { pediment(s, c, EAVES[1] - 0.08, 1.02, 0.86, 0.42, STONE, true); if (!small) { curl(s, c, EAVES[1] + 0.72, 0.42, 0.34, 0.26, 0.06, STONE); coin(s, c - 0.2, EAVES[1] + 0.3, 0.09, 0.07, SHADED, 8); coin(s, c + 0.2, EAVES[1] + 0.3, 0.09, 0.07, SHADED, 8) } }
  ledge(s, row, a, b, PARAPET, 0.16); const [p, q] = ends(row, a, b, 0); block(s, p, q, EAVES[0], PARAPET[1] - 0.01, 0, STONE, 'fb', -0.34)
  for (const c of crests) gable(s, c)
  // Two points side by side at a corner, one over every other pillar; none where a crest stands.
  const spots = pillars.map(([u]) => u).filter((u) => crests.every((c) => Math.abs(u - c) > 2.3)); if (row.l) spots.push(a + 0.16); if (row.r) spots.push(b - 0.16)
  for (const u of spots) point(s, u)
}
/** A low block with a round stub on it. */
export const stub = (s: Shape, u: number, half: number, w = 0.14) => { block(s, u - half, u + half, CORNICE[1], 19.86, w + 0.16, STONE, 'kb'); const r = half * 0.78; s.lathe([[r * 1.12, 19.86], [r * 1.16, 19.94], [r * 1.02, 20.02], [r * 0.9, 20.08], [r * 0.86, 20.36], [r * 0.98, 20.4], [r * 0.98, 20.48], [0, 20.5]], small ? 7 : 13, STONE, u, w - 0.08, 1, [0.4, 1.1]) }
/** Over a pavilion: a broad low gable, in it a shield with a lily and garlands that rises over the parapet. */
function gable(s: Shape, c: number) {
  pediment(s, c, EAVES[1] - 0.06, 2.28, 1.3, 0.5, STONE, true); both((e) => { block(s, c + e * 1.28, c + e * 0.72, PARAPET[0], 23.62, 0.12, STONE, 'b', -0.34); point(s, c + e * 2.28) }); block(s, c - 0.74, c + 0.74, PARAPET[0], 24.05, 0.14, STONE, 'b', -0.34); block(s, c - 0.82, c + 0.82, 24.05, 24.17, 0.2, STONE, '', -0.4); carve(s, 'blason', c, 23.62, 0.16, 1.02)
}
/** A point on the parapet and the block it stands on. */
export const point = (s: Shape, u: number) => { block(s, u - 0.24, u + 0.24, EAVES[1], 23.34, 0.15, STONE, 'kb'); block(s, u - 0.24, u + 0.24, PARAPET[0], 23.34, 0.15, STONE, 'b', -0.38); block(s, u - 0.29, u + 0.29, 23.34, 23.43, 0.2, STONE, '', -0.43); bud(s, u, 23.43, -0.1) }
