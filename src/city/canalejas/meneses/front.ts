/** The two fronts of the Edificio Meneses, one that swings in towards the square and a straight one on the Calle del Príncipe: shops between dark piers, columns as high as three storeys with iron and glass between, arched windows over heads in winged hats, an attic, a cornice on brackets and a parapet with points. */
import { small } from '../../../core/small'
import { dragged, posts } from '../../cibeles/masonry'
import { lid } from '../../espana/mould'
import { pierced, window_ } from '../../jeronimos/gothic'
import type { Paint, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { between, BLACK, block, both, carve, curl, fine, forge, GRANITE, LEAD, LOW, own, plain, quad, rim, sash, shelf, shop, stack, stool, tendril, type Hole } from '../plan'
import { ATTIC, BEAM, belt, CAPS, CAST, CORNICE, GREY, GROOVE, HALF, ironwork, lead, LEDGE, LIGHT, LINTEL, NECK, PAIR, PARAPET, pole, RAIL, type Row, SEAM, SHADED, SLAB, SPRING, WHITE } from './plan'

/** In the street: piers of dark blocks, between them a shop, over it a panel with a shield of iron and a window. */
export function street(s: Shape, [a, b]: readonly [number, number], piers: Row['piers'], low: (u: number) => number, shops: readonly (readonly [string, Paint, 1 | -1 | 0] | undefined)[]) {
  const gaps = piers.slice(1).map(([to], i): [number, number] => [piers[i][1], to]); plain(s, a, b, LOW, CAPS[1], gaps.map(([p, q]): Hole => [p, q, LOW, CAPS[0]]), SEAM)
  for (const [p, q] of piers) { block(s, p - 0.03, q + 0.03, LOW, 0.55, 0.24, GREY, 'kb'); stack(s, p, q, 0.55, CAPS[0], 0.18, GREY, SEAM); block(s, p - 0.05, q + 0.05, CAPS[0], CAPS[0] + 0.2, 0.24, GREY); block(s, p - 0.12, q + 0.12, CAPS[0] + 0.2, CAPS[1], 0.32, GREY); block(s, (p + q) / 2 - 0.2, (p + q) / 2 + 0.2, 4.55, 4.75, 0.3, GREY) }
  gaps.forEach(([p, q], i) => {
    const c = (p + q) / 2, half = (q - p) / 2, of = shops[i], w = -0.24
    if (of) shop(s, c, half, 3.3, low(c), of[0], of[1], { side: GREY, frame: CAST, door: of[2], deep: 0.34 }); else gate(s, c, half, 3.3, low(c))
    // A lintel with a slot, the panel, the window over it.
    block(s, p, q, 3.3, 4.3, 0.04, GREY, 'klr', w); block(s, p + 0.25, q - 0.25, 3.62, 3.92, 0.1, GREY); block(s, p + 0.32, q - 0.32, 3.69, 3.85, 0.104, BLACK); block(s, p, q, 4.3, 4.42, 0.14, GREY, 'klr', w)
    quad(s, p, q, 4.42, 5.35, w + 0.02, SEAM); for (const [u, x, y] of [[p, 0, w], [q, w, 0]]) s.flat([[u, 4.42, x], [u, 4.42, y], [u, 5.35, y], [u, 5.35, x]], GREY); sash(s, [p, q, 5.35, CAPS[0]], -w, 4, [], GREY, CAST); block(s, p, q, 5.3, 5.42, 0.01, CAST, 'klr', w)
    forge(s, 'cartouche', c, 4.95, w + 0.1, half * 0.62); both((e) => { tendril(s, c + e * half * 0.72, 4.98, w + 0.14, 0.2, e > 0 ? Math.PI : 0, e * 1.4, CAST, 0.035); tendril(s, c + e * half * 0.72, 5.32, w + 0.13, 0.14, e > 0 ? 0 : Math.PI, -e * 1.2, CAST, 0.03) })
  })
}
/** The door to the stairs: two leaves of iron with scrolls before glass. */
function gate(s: Shape, c: number, half: number, head: number, low: number) {
  const w = -0.34; sash(s, [c - half, c + half, LOW, head], -w, 2, [], GREY, CAST); block(s, c - half, c + half, LOW, low + 0.14, 0.02, GRANITE, 'kb', w - 0.02); for (const v of [low + 0.95, 2.55]) block(s, c - half, c + half, v, v + 0.1, w + 0.1, CAST, 'klr', w)
  quad(s, c - half, c + half, low + 0.14, low + 0.95, w + 0.06, CAST); both((e) => { const m = c + e * half / 2; for (let i = -3; i <= 3; i++) if (!small || i % 2 === 0) block(s, m + i * 0.1 - 0.011, m + i * 0.1 + 0.011, low + 1, 2.55, w + 0.1, CAST, 'ktb', w + 0.07); for (const v of [1.5, 2.1]) { tendril(s, m, v, w + 0.11, 0.17, 0, e * 1.5, CAST); } tendril(s, m, 2.95, w + 0.1, 0.24, Math.PI, e * 1.6, CAST, 0.035) })
}

/** The ledge over the street comes forward under every window in a low bow, on carved brackets under the columns; the balustrade follows it. */
function balcony(s: Shape, { a, b, columns, axes, pier }: Row, clear: number) {
  const bow = (out: number): Spot[] => { const line: Spot[] = [[a, out]]; for (const c of axes) { const n = small ? 4 : 8; for (let i = 0; i <= n; i++) { const t = i / n; line.push([c - 0.98 + 1.96 * t, out + 0.24 * Math.sin(Math.PI * t)]) } } line.push([b, out]); return line }
  shelf(s, a, b, [CAPS[1], CAPS[1] + 0.1], 0.14, WHITE, ''); quad(s, a, b, CAPS[1] + 0.1, SLAB[0], 0.1, WHITE); rim(s, bow(0), SLAB, 0.66, WHITE); for (const c of axes) lid(s, [[c - 0.98, 0.08], ...bow(0.02).filter(([u]) => Math.abs(u - c) < 0.985), [c + 0.98, 0.08]], SLAB[0] - 0.015, WHITE, true); s.flat([[a, SLAB[1] - 0.005, 0], [a, SLAB[1] - 0.005, 0.5], [b, SLAB[1] - 0.005, 0.5], [b, SLAB[1] - 0.005, 0]], LEAD)
  for (const u of [...columns, pier[0] + 0.3]) { curl(s, u, SLAB[0], 0.62, 0.55, 0.4, 0.1, WHITE); carve(s, 'lionhead', u, SLAB[0] - 0.24, 0.52, 0.3); block(s, u - 0.27, u + 0.27, SLAB[0] - 0.09, SLAB[0], 0.62, WHITE) }
  for (const u of columns) { stool(s, u, 0.4, SLAB[1], RAIL + 0.05, 0.6, WHITE); carve(s, 'scrolls', u, 8.72, 0.6, 0.27) } stool(s, (pier[0] + pier[1]) / 2, (pier[1] - pier[0]) / 2 + 0.05, SLAB[1], RAIL + 0.1, 0.62, WHITE)
  for (const c of axes) { const q = Math.min(...[...columns, pier[0] + 0.5, pier[1] - 0.5].map((u) => Math.abs(u - c))) - 0.46, n = small ? 2 : 5; posts(s, Array.from({ length: n + 1 }, (_, i): Spot => { const t = i / n; return [c - q + 2 * q * t, clear + 0.2 * Math.sin(Math.PI * (0.1 + 0.8 * t))] }), SLAB[1], RAIL - SLAB[1], WHITE, small ? 0.5 : 0.27, 0.12); block(s, c - 0.1, c + 0.1, SLAB[1], RAIL + 0.02, clear + 0.35, WHITE, 'b', clear + 0.03) }
}

/** What lies over it between the columns. */
function bays(s: Shape, { a, b, columns, axes, pier }: Row) {
  const holes = axes.map((c) => between(c, HALF, SLAB[1], LINTEL[0])), w = -0.34; plain(s, a, b, SLAB[1], LINTEL[1], holes, WHITE)
  for (const h of holes) { const c = (h[0] + h[1]) / 2; s.flat([[h[0], h[2], 0], [h[0], h[2], w], [h[0], h[3], w], [h[0], h[3], 0]], WHITE).flat([[h[1], h[2], w], [h[1], h[2], 0], [h[1], h[3], 0], [h[1], h[3], w]], WHITE).flat([[h[0], h[3], 0], [h[0], h[3], w], [h[1], h[3], w], [h[1], h[3], 0]], WHITE)
    ironwork(s, c, HALF, SLAB[1], 12.3, w, { head: 0.55 }); belt(s, c, HALF, 12.3, 12.62, w); quad(s, c - HALF, c + HALF, 12.3, 12.62, w, CAST); ironwork(s, c, HALF, 12.62, LINTEL[0], w, { rail: 0.62, head: 0.72, shield: c !== axes[0] })
    both((e) => block(s, c + e * HALF, c + e * (HALF + 0.14), SLAB[1], LINTEL[0], 0.08, WHITE)); shelf(s, c - HALF - 0.16, c + HALF + 0.16, [LINTEL[0] + 0.24, LINTEL[1]], 0.26, WHITE); block(s, c - HALF - 0.14, c + HALF + 0.14, LINTEL[0], LINTEL[0] + 0.24, 0.1, WHITE); carve(s, 'mercurio', c, 15.86, 0.16, 1.02) }
  // Arched windows, a console as their keystone, little capitals beside them.
  const bows = axes.map((c) => ({ c, foot: LINTEL[1], from: SPRING, r: HALF, rise: 0.44 })); pierced(s, a, b, LINTEL[1], LEDGE[0], bows, WHITE, 0.32, WHITE)
  for (const h of bows) { window_(s, h, -0.32, own(), CAST, true, 1); const n = small ? 6 : 12, line = Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / n); return [h.c + Math.cos(t) * (HALF + 0.2), SPRING + 0.12 + Math.sin(t) * 0.58] }); dragged(s, line, [[0, 0], [0, 0.09], [0.07, 0.13], [0.13, 0.1], [0.13, 0]], WHITE, false)
    curl(s, h.c, LEDGE[0] - 0.02, 0.92, 0.34, 0.32, 0, WHITE); block(s, h.c - 0.24, h.c + 0.24, LEDGE[0] - 0.16, LEDGE[0], 0.4, WHITE); both((e) => { const u = h.c + e * (HALF + 0.11); block(s, u - 0.13, u + 0.13, LINTEL[1], 16.45, 0.1, WHITE); block(s, u - 0.16, u + 0.16, 16.45, 16.56, 0.16, WHITE); block(s, u - 0.12, u + 0.12, 16.56, 16.84, 0.12, SHADED); block(s, u - 0.17, u + 0.17, 16.84, 16.98, 0.2, WHITE) }) }
  for (const u of columns) pole(s, u, 0.12, RAIL + 0.05, NECK, 0.32); block(s, a, b, NECK, LEDGE[0], 0.14, WHITE, 'kt'); for (const u of columns) block(s, u - 0.46, u + 0.46, NECK, LEDGE[0], 0.5, WHITE)
  stool(s, (pier[0] + pier[1]) / 2, (pier[1] - pier[0]) / 2 - 0.02, RAIL + 0.1, 10.4, 0.36, WHITE); stack(s, pier[0], pier[1], 10.4, LEDGE[0], 0.3, WHITE, GROOVE, 0.47)
  shelf(s, a, b, LEDGE, 0.56, WHITE, 'r'); lead(s, a, b, LEDGE[1], 0, 0.56)
}
/** The attic: two windows with turned posts before them over each bay, flat pillars over the columns. */
function attic(s: Shape, { a, b, columns, axes, pier }: Row) {
  const holes = axes.flatMap((c) => [-1, 1].map((e) => between(c + e * PAIR, LIGHT, ...ATTIC))); plain(s, a, b, LEDGE[1], CORNICE[0], holes, WHITE); for (const h of holes) { sash(s, h, 0.3, 1, [0.72], SHADED, CAST); posts(s, [[h[0], 0.1], [h[1], 0.1]], LEDGE[1], 0.82, WHITE, small ? 0.4 : 0.22, 0.09) }
  for (const c of axes) { flat(s, c, 0.14); both((e) => flat(s, c + e * 1.02, 0.12)) } for (const u of columns) { block(s, u - 0.34, u + 0.34, LEDGE[1], LEDGE[1] + 0.35, 0.24, WHITE); block(s, u - 0.29, u + 0.29, LEDGE[1] + 0.35, BEAM[0], 0.19, WHITE) }
  block(s, pier[0] + 0.06, pier[1], LEDGE[1], LEDGE[1] + 0.3, 0.34, WHITE); block(s, pier[0] + 0.1, pier[1], LEDGE[1] + 0.3, BEAM[0] - 0.25, 0.28, WHITE); shelf(s, pier[0] + 0.02, pier[1], [BEAM[0] - 0.25, BEAM[0]], 0.12, WHITE, 'lr', 0.28)
}
/** A flat pillar of the attic with a head of leaves. */
const flat = (s: Shape, u: number, half: number) => { block(s, u - half - 0.03, u + half + 0.03, LEDGE[1], LEDGE[1] + 0.3, 0.18, WHITE); block(s, u - half, u + half, LEDGE[1] + 0.3, 20.75, 0.13, WHITE); carve(s, 'arms', u, 20.95, 0.12, half * 2); block(s, u - half - 0.05, u + half + 0.05, 21.1, 21.2, 0.2, WHITE) }

/** The beam and the cornice on many brackets, larger ones over the columns; how far out it begins. */
export function crown(s: Shape, [a, b]: readonly [number, number], great: readonly number[], w = 0, out = 0.86, ends = 'r', gap = 0.43) {
  block(s, a, b, BEAM[0], BEAM[1], w + 0.16, WHITE, ends === 'r' ? 'ktl' : 'ktlr'); quad(s, a, b, BEAM[1], CORNICE[0], w + 0.08, WHITE); const n = Math.round((b - a) / gap), d = (b - a) / n
  for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * d; if (great.some((g) => Math.abs(g - u) < 0.4)) continue; curl(s, u, CORNICE[0] + 0.02, 0.3, out * 0.68, 0.2, w + 0.08, WHITE); block(s, u - 0.13, u + 0.13, CORNICE[0] - 0.05, CORNICE[0] + 0.02, w + out * 0.72, WHITE) }
  for (const u of great) { curl(s, u, CORNICE[0], 0.6, out * 0.72, 0.38, w + 0.08, WHITE); block(s, u - 0.25, u + 0.25, CORNICE[0] - 0.12, CORNICE[0], w + out * 0.8, WHITE) }
  shelf(s, a, b, CORNICE, out, WHITE, ends, w); lead(s, a, b, CORNICE[1], w, out, w - 0.3)
}
/** The parapet: scrolls between low piers with points on them. */
function parapet(s: Shape, { a, b, columns, axes, pier }: Row) {
  const w = 0.18, piers = [...columns, ...axes, ...[pier[0], pier[1]].filter((u) => u > a + 0.3 && u < b - 0.4)].sort((x, y) => x - y), ends = [a, ...piers, b]; block(s, a, b, CORNICE[1], 22.75, w + 0.1, WHITE, 'b', w - 0.25); block(s, a, b, PARAPET - 0.28, PARAPET - 0.12, w + 0.08, WHITE, '', w - 0.2)
  for (let i = 0; i + 1 < ends.length; i++) { const [p, q] = [ends[i], ends[i + 1]], m = (p + q) / 2, half = (q - p) / 2 - 0.16; if (half < 0.2) continue; block(s, m - half, m + half, 22.75, PARAPET - 0.28, w - 0.1, SHADED, 'tb', w - 0.16); both((e) => { tendril(s, m + e * half * 0.45, 23.18, w - 0.06, Math.min(half * 0.5, 0.36), e > 0 ? Math.PI : 0, e * 1.5, WHITE, 0.07); tendril(s, m + e * half * 0.82, 23.42, w - 0.065, 0.14, e > 0 ? 0 : Math.PI, -e * 1, WHITE, 0.05) }) }
  for (const [i, u] of piers.entries()) { const high = columns.includes(u) ? 24.25 : 24; block(s, u - 0.17, u + 0.17, 22.75, high, w + 0.14, WHITE, 'b', w - 0.24); block(s, u - 0.23, u + 0.23, high, high + 0.1, w + 0.2, WHITE, '', w - 0.3); if (i % 2 || columns.includes(u)) point(s, u, high + 0.1, w - 0.05) }
}
/** A little urn with a point. */
export const point = (s: Shape, u: number, v: number, w: number, k = 1) => s.lathe([[0.12 * k, v], [0.06 * k, v + 0.1 * k], [0.13 * k, v + 0.26 * k], [0.14 * k, v + 0.36 * k], [0.08 * k, v + 0.44 * k], [0.1 * k, v + 0.5 * k], [0, v + 0.72 * k]], fine(8), WHITE, u, w)

export function front(s: Shape, row: Row) { balcony(s, row, 0.42); bays(s, row); attic(s, row); crown(s, [row.a, row.b], [...row.columns, row.pier[0] + 0.45]); parapet(s, row) }
