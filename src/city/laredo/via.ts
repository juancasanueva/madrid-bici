/** The long front of Gran Vía 1 on the Gran Vía: dark shops and low windows beside the tower, a stair in a bay of its own, then one floor step higher up the street; bays between columns with round gables, balconies of iron and like bowls of stone, a gallery with columns under the roof. */
import { small } from '../../core/small'
import { balusters } from '../bilbao/plan'
import { block, both, carve, coin, fine, glazed, moulding, own, quad, reveal, shelf, slab, type Hole } from '../canalejas/plan'
import { dragged } from '../cibeles/masonry'
import { outline, type Opening } from '../jeronimos/gothic'
import type { P3, Shape } from '../shape'
import { write } from '../strokes'
import type { Spot } from '../thing'
import { balcony, bay, cornice, crests, hood, ledge, lower, mezzanine, openings, upper } from './bay'
import { VIA } from './places'
import { BOWL, bowed, bowl, BRASS, COLUMN, console, CORNICE, DARKSTONE, DOWN, FLOOR, first, framed, glass, GRANITE, irons, JOINT, LEDGE, light, lines, MEZZANINE, PIER, rosettes, SHADED, SHOP, shop, SLATE, STONE, STRING, UP, wall, WOOD, ZINC } from './plan'

/** Along the front from the tower: the bays and the plain axes beside it; where the stair stands out; the portal; the bays and axes up the street; the gallery. */
export const NEAR = { bays: [2.6, 18.2], axes: [6.95, 14.05] } as const, STAIR = { u: [8.8, 11.5], w: 1.5 } as const, PORTAL = { c: 22.85, half: 2.25 } as const, FAR = { bays: [27.8, 49.3], axes: [31.85, 36.3, 40.75, 45.2] } as const, GALLERY = { u: [30, 46.95], w: -1.35, columns: [30.2, 30.73, 33, 35.2, 37.35, 39.6, 41.75, 43.95, 46.1, 46.65] } as const
/** Where the floors step up. */
export const STEP = 20.45
/** The low windows beside the tower, those under the ledge up the street with the shops below them. */
const LOW: Spot[] = [[1.15, 3.2], [4.35, 5.9], [6.45, 8], [9.25, 10.55], [11.75, 13.4], [13.8, 15.55]], SHOPS: readonly { at: Spot; name: string; door: -1 | 0 | 1 }[] = [{ at: [26.5, 29.05], name: 'EL FAROL DE PAPEL', door: 1 }, { at: [30.15, 33.55], name: 'ULTRAMARINOS SOL Y LUNA', door: 1 }, { at: [34.6, 38.05], name: 'MESÓN DEL LIRÓN', door: -1 }, { at: [39.15, 42.55], name: 'LA TORTUGA VERDE', door: 1 }, { at: [43.7, 47.05], name: 'SASTRERÍA AGUJA Y DEDAL', door: 0 }, { at: [48.35, 50.65], name: 'DULCES ABRIL', door: -1 }]
const PILLARS = [25.8, 29.55, 34.05, 38.6, 43.25, 47.75, 51.2] as const, ALL = VIA.long, M = [15.85, 18.2] as const, HEAD = 15.1
/** The windows of the second and third floor up the street. */
const ROWS = [[23.36, 25.7], [26.98, 29.28]] as const, LOGGIA = { foot: 30.5, head: 33.1 }

/** The floor in the street. */
export function street(s: Shape, low: (u: number) => number) {
  // Beside the tower: three great panes, a door between them, a dark arch beside it.
  const near: Hole[] = [[0.9, 8.05, DOWN, 13.35], [8.9, 10.6, DOWN, 13.6], [11.25, 15.5, DOWN, 13.3]], arch: Opening = { c: 18, foot: DOWN, from: 16.05, r: 1.25, rise: 1.25 }
  wall(s, 0, 16.25, DOWN, SHOP, [], near, DARKSTONE); shop(s, [0.9, 8.05, 13.35], low(4), '', { door: 2, high: 0.02 }); shop(s, [8.9, 10.6, 13.6], low(9.75), '', { high: 0.02 }); shop(s, [11.25, 15.5, 13.3], low(13.4), '', { door: 2, high: 0.02 }); write(s, 'LA HORA AZUL', 9.75, 13.92, 0.012, 0.3, 0.055, BRASS, 0.02)
  lines(s, 0, 16.25, 14.34); moulding(s, 0, 16.25, [[0, SHOP - 0.02], [0.3, SHOP + 0.05], [0.5, SHOP + 0.12], [0.6, STRING[0]], [0.62, STRING[1] - 0.04], [0, STRING[1]]], DARKSTONE)
  wall(s, 16.25, STEP, DOWN, LEDGE[0], [arch], [], DARKSTONE, 0.5); const ring = small ? 7 : 13; for (let i = 0; i < ring; i++) { const at = (k: number, q: number): Spot => { const t = Math.PI * (1 - k / ring); return [arch.c + Math.cos(t) * q, arch.from + Math.sin(t) * q] }, g = 0.06, long = i % 2 ? 1.72 : 1.6; slab(s, [at(i + g, 1.27), at(i + 1 - g, 1.27), at(i + 1 - g, long), at(i + g, long)].reverse(), 0, 0.09, DARKSTONE, false, 'k') }
  for (let v = low(17) + 0.2; v < 15.9; v += 0.62) both((e) => block(s, 18 + e * 1.27, 18 + e * (Math.round(v / 0.62) % 2 ? 1.72 : 1.6), v, v + 0.56, 0.09, DARKSTONE))
  glass(s, { ...arch, foot: 14.6 }, -0.42, own()); dragged(s, outline({ ...arch, foot: 14.6 }), [[-0.1, -0.42], [-0.1, -0.34], [0, -0.34]], WOOD, false); for (const u of [-0.42, 0.42]) s.box(18 + u - 0.035, 14.6, -0.42, 18 + u + 0.035, 16.9, -0.35, WOOD, 'ktb'); s.box(16.75, 13.95, -0.5, 19.25, 14.6, -0.28, WOOD, 'klr'); glazed(s, [16.75, 19.25, low(18) + 0.05, 13.95], -0.45, own(), 4, small ? [] : [0.16, 0.82], 0.07, WOOD); s.box(16.75, DOWN, -0.52, 19.25, low(18) + 0.06, 0, GRANITE, 'kb')
  // Up the street: piers of pale blocks, a shop between each and the next.
  const from = PORTAL.c + PORTAL.half + 0.05; wall(s, from, ALL, DOWN, LEDGE[0] + UP, [], SHOPS.flatMap(({ at }): Hole[] => [[...at, DOWN, HEAD], [...at, ...M]]), JOINT)
  const edges = [from, ...SHOPS.flatMap(({ at }) => [...at]), ALL]; for (let i = 0; i < edges.length; i += 2) { const [a, b] = [edges[i], edges[i + 1]], foot = Math.min(low(a), low(b)) + 0.75, n = Math.round((HEAD - foot) / 0.74 / (small ? 2 : 1)), h = (HEAD - foot) / n; block(s, a, b, DOWN, foot, 0.1, GRANITE, 'kb'); for (let k = 0; k < n; k++) block(s, a, b, foot + k * h + 0.02, foot + (k + 1) * h - 0.02, 0.07, PIER); block(s, a, b, M[0] - 0.02, LEDGE[0] + UP, 0.07, STONE, 'kt') }
  block(s, from, ALL, HEAD, M[0], 0.07, STONE, 'k'); SHOPS.forEach(({ at: [a, b], name: n, door }, i) => { shop(s, [a, b, HEAD], low((a + b) / 2), n, { door, board: i % 2 ? WOOD : DARKSTONE, side: STONE, sill: GRANITE }); ribbon(s, a, b) })
}
/** The windows over those shops: many narrow lights behind a dark rail. */
function ribbon(s: Shape, a: number, b: number) {
  light(s, [a, b, ...M], { deep: 0.34, cols: Math.round((b - a) / 0.56), rows: [] }); const rail: Spot[] = [[a, -0.06], [b, -0.06]], n = Math.round((b - a) / (small ? 0.4 : 0.19)); s.box(a, M[0] + 0.86, -0.13, b, M[0] + 0.96, 0.02, WOOD, 'lr').box(a, M[0] + 0.06, -0.12, b, M[0] + 0.14, 0.01, WOOD, 'lr')
  for (let i = 0; i < n; i++) s.lathe([[0.04, M[0] + 0.14], [0.064, M[0] + 0.4], [0.035, M[0] + 0.86]], 4, WOOD, a + ((i + 0.5) * (b - a)) / n, rail[0][1])
}

/** The wall over the shops, its two halves, what stands in its windows and before them. */
export function floors(s: Shape) {
  const near = [...NEAR.bays.map((c) => openings(c, 0, true)), ...NEAR.axes.map((c) => openings(c))]
  wall(s, 0, 16.25, STRING[0], LEDGE[0], [], LOW.map((w): Hole => [...w, ...MEZZANINE])); for (const [a, b] of LOW) mezzanine(s, a, b)
  wall(s, 0, STEP, LEDGE[0], CORNICE[1], near.flatMap((o) => o.arches), near.flatMap((o) => o.holes)); for (const u of [0.5, 3.75, 8.55, 11.3, 16]) console(s, u, LEDGE[0], 1.25, 0.78)
  ledge(s, 0, STEP, 0, [0.9, 4.25, 12.05, 16.4, 19.95]); for (const c of NEAR.bays) bay(s, c); for (const c of NEAR.axes) { lower(s, c); upper(s, c); hood(s, c) }
  balcony(s, 0, STEP, 0, [0.9, 4.25, 12.05, 16.4, 19.95]); for (const [a, b] of [[4.78, STAIR.u[0]], [STAIR.u[1], 15.94]] as const) { cornice(s, a, b); crests(s, a, b, CORNICE[1]) } stair(s)
  const far = [...FAR.bays.map((c) => openings(c, UP, true))], [a, b] = GALLERY.u
  const plain = FAR.axes.map((c) => ({ arches: [first(c, UP)], holes: ROWS.map(([p, q]): Hole => [c - 0.6, c + 0.6, p, q]) })); wall(s, STEP, ALL, LEDGE[0] + UP, CORNICE[1] + UP, [...far, ...plain].flatMap((o) => o.arches), [...[...far, ...plain].flatMap((o) => o.holes), [a, b, LOGGIA.foot, LOGGIA.head]])
  for (const u of PILLARS) console(s, u, LEDGE[0] + UP, 1.35, 0.82); for (let i = 0; i + 1 < PILLARS.length; i++) rosettes(s, PILLARS[i] + 0.35, PILLARS[i + 1] - 0.35, 18.72, 0.07, 0.13, 0.6)
  ledge(s, PORTAL.c + PORTAL.half, ALL, UP, PILLARS); for (const c of FAR.bays) { bay(s, c, UP); balcony(s, c - COLUMN - 0.55, Math.min(c + COLUMN + 0.55, ALL), UP, [c - COLUMN, c + COLUMN]) } middle(s); gallery(s)
}
/** The bay of the stair: a round picture, a framed window, garlands, an oval of coloured glass, a round gable; slits with a little column in its sides; the slate turret behind it. */
function stair(s: Shape) {
  const [a, b] = STAIR.u, w = STAIR.w, c = (a + b) / 2, v0 = LEDGE[0] - 0.02, top = 32.95, hole: Hole = [c - 0.44, c + 0.44, 21.6, 23.9], sides: Spot[] = [[21.3, 24.7], [28.95, 31.5]]
  s.box(a - 0.14, v0 - 0.12, 0, b + 0.14, LEDGE[1] + 0.02, w + 0.16, STONE, 'k'); wall(s, a, b, LEDGE[1], top, [], [hole, [c - 0.62, c + 0.62, 29.05, 31.45], [c - 0.55, c + 0.55, 26.5, 27.6]], STONE, 0.3, w)
  for (const [u, e] of [[a, -1], [b, 1]] as const) {
    const put = (p: number, q: number, v: number, t: number, what = STONE, x = 0) => { const k = u - e * x, f: P3[] = e > 0 ? [[k, v, q], [k, v, p], [k, t, p], [k, t, q]] : [[k, v, p], [k, v, q], [k, t, q], [k, t, p]]; s.flat(f, what) }; let from = LEDGE[1] as number
    for (const [p, q] of [...sides, [top, top] as Spot]) { put(0, w, from, p); if (q > p) { put(0, 0.3, p, q); put(w - 0.3, w, p, q); put(0.3, w - 0.3, p, q, WOOD, 0.16); s.box(u - (e > 0 ? 0.16 : 0), p, 0.28, u + (e > 0 ? 0 : 0.16), q, 0.3, STONE, 'tbk').box(u - (e > 0 ? 0.16 : 0), p, w - 0.3, u + (e > 0 ? 0 : 0.16), q, w - 0.28, STONE, 'tbf'); s.lathe([[0.07, p], [0.06, p + 0.1], [0.05, q - 0.2], [0.075, q]], fine(8), STONE, u - e * 0.06, w / 2); s.box(u - 0.1, p - 0.1, 0.2, u + 0.1, p, w - 0.2, STONE, ''); s.box(u - 0.07, q, 0.24, u + 0.07, q + 0.09, w - 0.24, STONE, '') } from = q }
  }
  // The round picture of three children on scrolls.
  const n = fine(28), round = (r: number, v: number, k = 1): Spot[] => Array.from({ length: n + 1 }, (_, i): Spot => { const t = Math.PI - (i / n) * Math.PI * 2; return [c + Math.cos(t) * r, v + Math.sin(t) * r * k] }); coin(s, c, 19.85, w + 0.03, 1, SHADED, n); dragged(s, round(0.95, 19.85), [[0, w], [0, w + 0.14], [0.08, w + 0.2], [0.16, w + 0.14], [0.2, w]], STONE, false); carve(s, 'children_a', c, 19.1, w + 0.1, 0.62); carve(s, 'scrolls', c, 18.72, w + 0.06, 0.5)
  glassy(s, hole, w); framed(s, hole, 0.14, w, 0.08); both((e) => block(s, c + e * 0.72, c + e * 0.94, 21.1, 24.35, w + 0.06, STONE, 'k', w)); shelf(s, c - 0.9, c + 0.9, [21.02, 21.2], 0.12, STONE, 'lr', w); shelf(s, c - 1, c + 1, [24.3, 24.5], 0.14, STONE, 'lr', w); carve(s, 'festoon', c, 25.15, w + 0.04, 0.62); both((e) => carve(s, 'drop', c + e * 1.02, 25.5, w + 0.03, 0.4))
  const plate = (v0: number, v1: number, out: number) => s.box(a - out, v0, 0, b + out, v1, w + out, STONE, 'k'); plate(25.95, 26.06, 0.08); plate(26.06, 26.3, 0.16)
  quad(s, c - 0.55, c + 0.55, 26.5, 27.6, w - 0.25, SHADED); reveal(s, [c - 0.55, c + 0.55, 26.5, 27.6], w, 0.25, STONE); s.flat([[c - 0.55, 26.5, w], [c + 0.55, 26.5, w], [c + 0.55, 26.5, w - 0.25], [c - 0.55, 26.5, w - 0.25]], STONE).flat([[c - 0.55, 27.6, w - 0.25], [c + 0.55, 27.6, w - 0.25], [c + 0.55, 27.6, w], [c - 0.55, 27.6, w]], STONE); framed(s, [c - 0.55, c + 0.55, 26.5, 27.6], 0.16, w, 0.08); block(s, c - 0.71, c + 0.71, 26.34, 26.5, w + 0.1, STONE, 'k', w); carve(s, 'children_b', c, 26.52, w - 0.1, 0.56)
  // The oval: coloured glass in a broad frame.
  const o = 30.25; s.flat(Array.from({ length: n }, (_, i): P3 => { const t = (i / n) * Math.PI * 2; return [c + Math.cos(t) * 0.66, o + Math.sin(t) * 1.22, w - 0.24] }), WOOD); const ring = round(0.55, o, 1.96); for (let i = 0; i < n; i++) { const [p, q] = [ring[i], ring[i + 1]], m = (p[0] + q[0]) / 2 > c ? c + 0.62 : c - 0.62, y = (p[1] + q[1]) / 2 > o ? 31.45 : 29.05; s.flat([[p[0], p[1], w + 0.005], [q[0], q[1], w + 0.005], [m, y, w + 0.005]], STONE, true) }
  glassy(s, [c - 0.5, c + 0.5, 29.25, 31.25], w - 0.02); dragged(s, ring, [[0, w - 0.25], [0, w + 0.1], [0.08, w + 0.16], [0.2, w + 0.1], [0.24, w]], STONE, false)
  carve(s, 'cartouche', c, 32.35, w + 0.06, 0.8); both((e) => carve(s, 'drop', c + e * 0.86, 32.6, w + 0.03, 0.5)); for (const [v0, v1, out] of [[32.9, 33.02, 0.1], [33.02, 33.2, 0.22], [33.2, 33.34, 0.32]] as const) plate(v0, v1, out)
  const bow: Spot[] = Array.from({ length: fine(14) + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / fine(14)); return [c + Math.cos(t) * 1.28, 33.3 + Math.sin(t) * 0.72] }); slab(s, [...bow].reverse(), 0, w + 0.04, STONE, false, 'k'); dragged(s, bow, [[-0.14, w + 0.03], [-0.14, w + 0.12], [-0.02, w + 0.16], [0, w + 0.3], [0.1, w + 0.32], [0.12, 0]], STONE)
  turret(s, [a - 0.3, b + 0.3], [-3.2, -0.2], 33, 38.6, 0.95)
}
/** Coloured glass: lead between small panes. */
function glassy(s: Shape, h: Hole, w: number) { reveal(s, h, w, 0.24, STONE); glazed(s, h, w - 0.24, own(), 3, small ? [] : [0.17, 0.33, 0.5, 0.67, 0.83], 0.03, WOOD) }
/** A slate roof with four steep sides and a flat top, a round window in those one sees. */
export function turret(s: Shape, [a, b]: Spot, [k, f]: Spot, v0: number, v1: number, half: number) {
  const c = (a + b) / 2, m = (k + f) / 2, foot: P3[] = [[a, v0, f], [b, v0, f], [b, v0, k], [a, v0, k]], top: P3[] = [[c - half, v1, m + half], [c + half, v1, m + half], [c + half, v1, m - half], [c - half, v1, m - half]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; s.flat([foot[i], foot[j], top[j], top[i]], SLATE); s.bar(foot[i], top[i], 0.13, 0.13, ZINC) } s.box(c - half - 0.1, v1 - 0.05, m - half - 0.1, c + half + 0.1, v1 + 0.16, m + half + 0.1, ZINC)
  const y = v0 + (v1 - v0) * 0.55, z = f + (m + half - f) * 0.55, n = fine(16), x = a + (c - half - a) * 0.55; slab(s, Array.from({ length: n }, (_, i): Spot => { const t = (i / n) * Math.PI * 2; return [c + Math.cos(t) * 0.36, y + Math.sin(t) * 0.46] }), z - 0.6, z + 0.2, ZINC, false, 'k'); coin(s, c, y, z + 0.205, 0.25, WOOD, n); slab(s, Array.from({ length: n }, (_, i): Spot => { const t = (i / n) * Math.PI * 2; return [m + Math.cos(t) * 0.36, y + Math.sin(t) * 0.46] }), x - 0.2, x + 0.5, ZINC, true); const r = 2 * c - x; slab(s, Array.from({ length: n }, (_, i): Spot => { const t = (i / n) * Math.PI * 2; return [m + Math.cos(t) * 0.36, y + Math.sin(t) * 0.46] }), r - 0.5, r + 0.2, ZINC, true)
}

/** The plain part up the street: arched windows, two rows of square ones with balconies on children's heads. */
function middle(s: Shape) {
  const [A, B, C, D] = FAR.axes, [v, t] = ROWS
  for (const c of FAR.axes) { bowed(s, first(c, UP)); carve(s, 'amores', c, 21.06 + UP, 0.1, 1); for (const [p, q] of ROWS) { light(s, [c - 0.6, c + 0.6, p, q], { rows: [0.75] }); framed(s, [c - 0.6, c + 0.6, p, q]) } block(s, c - 0.72, c + 0.72, 29.62, 30.14, 0.05, STONE); carve(s, 'frieze', c, 29.88, 0.05, 0.5) }
  for (const c of [A, D]) { bowl(s, c, [BOWL[0] + UP, BOWL[1] + UP], 24.14); shelfed(s, c - 1.5, c + 1.5, 26.68, 26.98, 0.78); for (const e of [-1, 1]) carve(s, 'telamon', c + e * 0.95, 26.68, 0, 0.78); block(s, c - 0.6, c + 0.6, 26.02, 26.5, 0.05, STONE); carve(s, 'frieze', c, 26.26, 0.05, 0.42) }
  for (const c of [B, C]) { bowl(s, c, [t[0] - 0.56, t[0]], 27.82); carve(s, 'festoon', c, 26.3, 0.04, 0.5); carve(s, 'mask', c, 26.36, 0.06, 0.3) }
  shelfed(s, B - 1.72, C + 1.86, 23.08, v[0], 0.8); for (const u of [B - 1.1, B + 1.16, C - 1.06, C + 1.2]) carve(s, 'telamon', u, 23.08, 0, 0.8)
}
/** A slab with a railing of iron round it. */
function shelfed(s: Shape, a: number, b: number, v0: number, v1: number, out: number) {
  const m = v0 + (v1 - v0) * 0.45; s.box(a + 0.1, v0, 0, b - 0.1, m, out - 0.1, STONE, 'kt').box(a, m, 0, b, v1, out, STONE, 'k'); railing(s, a + 0.07, b - 0.07, v1, out - 0.07)
}
const railing = (s: Shape, a: number, b: number, v: number, w: number) => irons(s, [[a, 0], [a, w], [b, w], [b, 0]], v, 0.84)
/** The gallery under the roof: children's shoulders carry its floor, slender columns its beam; its wall lies back. */
function gallery(s: Shape) {
  const { u: [a, b], w, columns } = GALLERY, { foot, head } = LOGGIA, out = 0.72, c = CORNICE[1] + UP
  s.box(a - 0.1, 30.24, 0, b + 0.1, 30.36, out - 0.12, STONE, 'k').box(a - 0.1, 30.36, 0, b + 0.1, foot, out, STONE, 'k').flat([[a, foot, out], [b, foot, out], [b, foot, w], [a, foot, w]], FLOOR); for (const u of columns) carve(s, 'telamon', u, 30.24, 0, small ? 0.9 : 0.84)
  const doors = FAR.axes.flatMap((x) => [x - 1, x + 1.1]).map((x): Hole => [x - 0.5, x + 0.5, foot, 32.5]); wall(s, a, b, foot, head, [], doors, SHADED, 0.3, w); for (const h of doors) light(s, h, { w, deep: 0.16 }); s.flat([[a, foot, 0], [a, foot, w], [a, head, w], [a, head, 0]], SHADED).flat([[b, foot, w], [b, foot, 0], [b, head, 0], [b, head, w]], SHADED).flat([[a, head, w], [b, head, w], [b, head, out - 0.06], [a, head, out - 0.06]], SHADED)
  const z = out - 0.24; balusters(s, a, b, foot, 0.78, z, STONE, columns.map((u): Spot => [u, 0.15]), small ? 0.34 : 0.26, 0.11); for (const u of columns) { s.lathe([[0.17, foot + 0.8], [0.17, foot + 0.88], [0.12, foot + 0.96], [0.12, foot + 1.5], [0.105, head - 0.36]], fine(10), STONE, u, z); carve(s, 'corinth', u, head - 0.37, z, 0.35) }
  both((e) => s.box(e < 0 ? a - 0.1 : b, head, 0, e < 0 ? a : b + 0.1, c, out - 0.1, STONE, 'kb')); moulding(s, a - 0.1, b + 0.1, [[out - 0.5, head], [out - 0.1, head], [out - 0.1, head + 0.14], [out - 0.05, head + 0.15], [out - 0.05, head + 0.3], [out - 0.1, head + 0.32], [out - 0.1, head + 0.46], [out, head + 0.5], [out + 0.04, head + 0.58], [out + 0.3, head + 0.62], [out + 0.34, head + 0.76], [out + 0.42, head + 0.84], [out + 0.42, c + 0.4], [0, c + 0.44], [-0.6, c + 0.44], [-0.6, c - 0.05]], STONE); crests(s, a, b, c + 0.42)
}
