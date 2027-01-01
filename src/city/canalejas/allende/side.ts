/** The front of the Casa de Allende on the Carrera de San Jerónimo: shops between rough piers and small columns; a bay between tall columns at its far end, with a loggia and a gable on top; between that and the tower a wall of brick sown with shells, balconies like shells themselves, and high up a gallery of dark wood under long eaves. */
import { small } from '../../../core/small'
import { pediment } from '../../cibeles/masonry'
import { arc } from '../../espana/mould'
import { pierced, window_ } from '../../jeronimos/gothic'
import { vase } from '../../jose/plan'
import { coursed, square } from '../../row/plan'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { SIDE } from '../places'
import { along, ball, barley, between, BLACK, block, both, carve, column, curl, fine, GRANITE, guard, JOINT, LOW, plain, quad, reveal, sash, shells, shop, slab, type Hole } from '../plan'
import { AXES, AZURE, BRICK, brackets, CAPS, DARKER, DEEP, eared, EDGE, EVEN, FAR, frieze, GALLERY, HEAD, ledge, LIMED, LOWER, NECK, order, oriel, OUT, pedestal, PLINTH, RAIL, ROOFING, SASH, SECOND, SHADED, shellsOf, SHOPS, SLAB, STONE, TEAL, TIMBER } from './plan'
import { flat } from './tower'

const END = SIDE.long + 0.25
/** Shops and the low storey: a wide one in the bay, three narrower ones between small columns that stand in pairs on carved blocks. */
function street(s: Shape, low: (u: number) => number) {
  const shops: [number, number, string, typeof AZURE, 1 | -1 | 0][] = [[FAR.c, 1.42, SHOPS[2], TEAL, 0], [AXES[0], 1.12, SHOPS[3], EDGE, 1], [AXES[1], 1.12, SHOPS[4], AZURE, -1], [AXES[2], 1.12, SHOPS[5], DEEP, 1]], low_ = shops.map(([c, h]) => between(c, h - 0.12, ...LOWER))
  plain(s, 0, END, LOW, CAPS[1], [...shops.map(([c, h]) => between(c, h, LOW, HEAD)), ...low_], JOINT); coursed(s, 0, END, PLINTH, CAPS[0], [...shops.flatMap(([c, h]) => [square(c, h, LOW, HEAD), square(c, h + 0.02, LOWER[0] - 0.14, LOWER[1] + 0.14)])], 0.09, 0.5, STONE, 0.05)
  const ends = [0, ...shops.flatMap(([c, h]) => [c - h, c + h]), END]; for (let i = 0; i < ends.length; i += 2) { block(s, ends[i], ends[i + 1], LOW, PLINTH - 0.1, 0.18, GRANITE, 'kb'); block(s, ends[i], ends[i + 1], PLINTH - 0.1, PLINTH, 0.14, GRANITE) }
  shops.forEach(([c, h, name, board, door], i) => { shop(s, c, h, HEAD, low(c), name, board, { side: SHADED, door }); const o = low_[i]; sash(s, o, 0.3, i ? 2 : 3, [0.72], STONE, SASH); block(s, o[0] - 0.14, o[1] + 0.14, LOWER[0] - 0.14, LOWER[0], 0.17, STONE); block(s, o[0] - 0.14, o[1] + 0.14, LOWER[1], LOWER[1] + 0.14, 0.14, STONE) })
  for (const c of [8.7, 12.1]) { block(s, c - 0.5, c + 0.5, LOW, PLINTH, 0.5, GRANITE, 'kb'); block(s, c - 0.44, c + 0.44, PLINTH, 3.85, 0.4, STONE); carve(s, 'cartouche', c, 2.7, 0.4, 0.42); block(s, c - 0.52, c + 0.52, 3.85, 4.05, 0.5, STONE); both((e) => column(s, c + e * 0.24, 0.24, 4.05, CAPS[1] - 0.04, 0.16, 'rolled', STONE, fine(10))) }
  ledge(s, 0, END, CAPS, 0.2); quad(s, 0, END, CAPS[1], SLAB[0], 0.1, STONE); frieze(s, 0, END, [7.15, 7.7]); for (const c of [0.5, 4.6, 5.9, 8.7, 12.1, 15.2]) for (const d of [-0.2, 0.2]) curl(s, c + d, SLAB[0] + 0.02, 0.62, 0.66, 0.24, 0.08, STONE); ledge(s, 0, END, SLAB, OUT + 0.06, STONE, 'l')
}
/** The bay: two storeys of wood between tall columns; over the beam a loggia, a window under a low arch, a carved gable. */
function far(s: Shape) {
  const { c, columns: [a, b], to } = FAR, oriel_ = between(c, 1.3, SLAB[1], 14.72), m = (a + b) / 2
  plain(s, 0, to, SLAB[1], NECK, [oriel_], EVEN); reveal(s, oriel_, 0, 0.12, STONE); quad(s, oriel_[0], oriel_[1], oriel_[2], oriel_[3], -0.12, SHADED); order(s, a); order(s, b); oriel(s, c, 1.28, 0.46, 0.42)
  guard(s, [[a + 0.44, OUT - 0.1], [c - 0.9, OUT + 0.02], [c + 0.9, OUT + 0.02], [b - 0.44, OUT - 0.1]], SLAB[1], RAIL, [0.03, 0.5, 0.97], [0.26, 0.74]); block(s, 0, to, NECK, SECOND[0], 0.16, STONE, 'kt'); frieze(s, 0, to, [NECK + 0.1, SECOND[0]], 0.16, 0.66); ledge(s, 0, to, SECOND, OUT + 0.06)
  // The loggia: short twisted columns before a deep opening, an iron railing.
  const v2 = 20.2, top = 23.2, back = -0.75; plain(s, 0, to, SECOND[1], v2, [between(m, 1.55, 17.1, 19.75)], STONE); const h = between(m, 1.55, 17.1, 19.75); reveal(s, h, 0, -back, SHADED); sash(s, [h[0] + 0.02, h[1] - 0.02, h[2], h[3]], 0.02, 3, [0.7], SHADED, SASH, 0.07, back)
  both((e) => { barley(s, m + e * 1.3, 0.2, 17.1, 19.75, 0.19, STONE, 1.6); pedestal(s, m + e * 1.3, 0.28, SECOND[1], 17.1, 0.5); pedestal(s, m + e * 2.05, 0.34, SECOND[1], 17.1, OUT); ball(s, m + e * 2.05, 17.1, OUT - 0.36, 0.24, STONE) }); guard(s, [[a + 0.35, OUT - 0.06], [b - 0.35, OUT - 0.06]], SECOND[1], RAIL, [0.03, 0.5, 0.97], [0.5])
  ledge(s, 0, to, [19.85, v2], 0.4); guard(s, [[a + 0.1, 0.02], [a + 0.1, 0.34], [b - 0.1, 0.34], [b - 0.1, 0.02]], v2, 0.95, [0.1, 0.5, 0.9], [0.3, 0.7])
  const bow = { c: m, foot: v2, from: 21.75, r: 1.35, rise: 0.72 }; pierced(s, 0, to, v2, top, [bow], STONE, 0.5, SHADED); window_(s, bow, -0.5, 0.789, SASH, true, 2); both((e) => { flat(s, m + e * 2.05, 0.3, v2, top, 0.16); barley(s, m + e * 1.56, 0.14, v2 + 0.1, 21.9, 0.13, STONE, 1.6) }); curl(s, m, 23, 0.55, 0.24, 0.3, 0, STONE)
  brackets(s, [0.35, 1.3, 2.05, 3.05, 3.8, 4.75], top + 0.02, 0.42, 0.36, 0.24); ledge(s, 0, to, [top, 23.7], 0.6); block(s, 0, to, 23.7, 24, 0.12, STONE, 'b', -3.2); s.box(0, 21.5, -3.2, to, 23.72, 0, STONE, 'ftb')
  // The gable with its panel, urns at the corners.
  block(s, m - 1.25, m + 1.25, 24, 25.7, 0.1, STONE, 'b', -0.5); both((e) => { flat(s, m + e * 1.05, 0.18, 24, 25.7, 0.2); slab(s, [[m + e * 1.25, 24], [m + e * 1.95, 24], [m + e * 1.8, 24.35], [m + e * 1.45, 24.55], [m + e * 1.25, 25.2]], -0.35, 0.02, STONE); vase(s, m + e * 2.15, 24, -0.2, 1.25, STONE) }); carve(s, 'cartouche', m, 24.85, 0.1, 0.72)
  block(s, m - 1.32, m + 1.32, 25.7, 25.9, 0.28, STONE, '', -0.56); pediment(s, m, 25.9, 1.4, 0.95, 0.34, STONE); slab(s, [[m - 1.3, 25.9], [m + 1.3, 25.9], [m, 26.75]], -0.5, 0.01, STONE, false, 'f'); ball(s, m, 26.8, -0.1, 0.24, STONE)
}
/** A half round slab that hangs on the wall like a shell, ribs under it, an iron railing on it. */
function bowl(s: Shape, c: number, v: number, r: number) {
  const form: Spot[] = [[0.06, v - 1.16], [0.16, v - 1.02], [r * 0.46, v - 0.78], [r * 0.76, v - 0.5], [r * 0.9, v - 0.22]], ribs = small ? 5 : 9, n = small ? 1 : 2; s.lathe([[0, v - 1.42], [0.09, v - 1.36], [0.11, v - 1.28], [0.05, v - 1.16]], fine(8), STONE, c, 0.06)
  s.lathe(form, fine(20), SHADED, c, 0, 1, [0.5, 1]); for (let i = 0; i < ribs; i++) { const a = (-0.5 + (i + 0.5) / ribs) * Math.PI; s.tube(form.filter((_, k) => k % n === 0 || k === 4).map(([q, y]) => [c + Math.sin(a) * q, y, Math.cos(a) * q]), form.filter((_, k) => k % n === 0 || k === 4).map(([q]) => q * (1.35 / ribs)), STONE, 5) }
  s.lathe([[r * 0.88, v - 0.24], [r, v - 0.2], [r, v - 0.13], [r * 0.95, v - 0.1], [r * 1.05, v - 0.03], [r * 1.05, v], [0, v]], fine(20), STONE, c, 0, 1, [0.5, 1]); guard(s, arc(r * 0.97, 0, Math.PI / 2, small ? 6 : 12).map(([u, w]): Spot => [c + u, w]), v, 0.98, [0.02, 0.26, 0.74, 0.98], [0.5], 0.14)
}
/** The wall of brick: a long balcony, tall windows, the three balconies over them, the middle one in a frame of pillars. */
function brick(s: Shape) {
  const from = FAR.to, v = 12.2, low = AXES.map((c) => between(c, 0.58, SLAB[1] + 0.02, 10.9)), high = AXES.map((c) => between(c, 0.55, v, 14.45)); plain(s, from, END, SLAB[1], SECOND[0], [...low, ...high], BRICK)
  low.forEach((h, i) => { sash(s, h, 0.32, 2, [0.28, 0.78], STONE, SASH); eared(s, AXES[i], 0.58, h[2], h[3], false) }); high.forEach((h, i) => { sash(s, h, 0.32, 2, [0.74], STONE, SASH); eared(s, AXES[i], 0.55, h[2], h[3], i !== 1); bowl(s, AXES[i], v, i === 1 ? 1.06 : 0.96) })
  const c = AXES[1]; both((e) => { flat(s, c + e * 1.32, 0.23, SLAB[1], 11.5, 0.3); pedestal(s, c + e * 1.4, 0.36, 11.75, 13.05, 0.46); vase(s, c + e * 1.5, 13.05, 0.22, 0.82, STONE); flat(s, c + e * 0.98, 0.19, v, 14.95, 0.24) }); both((e) => { block(s, c + e * 1.06, c + e * 1.8, 11.5, 11.75, 0.42, STONE) }); block(s, c - 1.28, c + 1.28, 14.95, 15.15, 0.34, STONE); pediment(s, c, 15.15, 1.38, 0.95, 0.46, STONE)
  guard(s, [[from - 0.25, OUT - 0.02], [16.55, OUT - 0.02]], SLAB[1], RAIL, [0.02, 0.3, 0.45, 0.7, 0.98], [0.22, 0.5, 0.78]); shells(s, shellsOf('side'), 0.19, STONE)
  // A band of stone, the loggia under the gallery, its columns in pairs.
  const [a, b] = [16.3, GALLERY.floor - 0.3], holes: Hole[] = [[6.5, 8.1, a + 0.05, b - 0.08], [9.1, 12.1, a + 0.05, b - 0.08], [13.1, 14.5, a + 0.05, b - 0.08]]; plain(s, from, END, SECOND[0], a, [], STONE); block(s, from + 0.1, 15.5, SECOND[0], a - 0.16, 0.06, STONE); ledge(s, from, 15.6, [a - 0.16, a], 0.2); plain(s, from, 15.6, a, b, [[6.5, 14.5, a + 0.05, b - 0.08]], STONE); plain(s, 15.6, END, a, b, [], BRICK)
  reveal(s, [6.5, 14.5, a + 0.05, b - 0.08], 0, 0.55, SHADED); quad(s, 6.5, 14.5, a, b, -0.55, TIMBER); for (const h of holes) sash(s, [h[0], h[1], h[2], h[3]], 0.01, h[1] - h[0] > 2 ? 4 : 2, [0.7], TIMBER, TIMBER, 0.06, -0.48); for (const u of [8.6, 12.6]) both((e) => barley(s, u + e * 0.23, -0.02, a + 0.05, b - 0.06, 0.2, STONE, 1.2)); both((e) => pedestal(s, 10.5 + e * 4.4, 0.36, a, b, 0.16))
}
/** The gallery: a floor on beams, turned posts and rails, a tiled roof on long rafters; the wall behind it with its dark doors. */
function gallery(s: Shape) {
  const { from, to, floor, rail, head, out } = GALLERY, w = out - 0.12, eaves = 1.72, long = to - from, wall = 23.9
  plain(s, FAR.to, END, floor - 0.3, wall, [], BRICK); for (const [a, b] of [[6.5, 8.3], [8.95, 11.95], [12.6, 14.4]]) { block(s, a - 0.1, b + 0.1, floor, head + 0.1, 0.05, TIMBER); quad(s, a, b, floor + 0.1, head, 0.055, BLACK); for (const u of [a + (b - a) / 3, b - (b - a) / 3]) block(s, u - 0.03, u + 0.03, floor + 0.1, head, 0.09, TIMBER) }
  // Underneath: beams that stand out, a board along their ends, drops at the corners.
  s.box(from, floor - 0.1, 0, to, floor, out, TIMBER, 'k').box(from, floor - 0.42, w - 0.08, to, floor - 0.1, out - 0.02, TIMBER, 't').flat([[from, floor - 0.42, 0], [to, floor - 0.42, 0], [to, floor - 0.42, w], [from, floor - 0.42, w]], DARKER); along(from, to, 0.62, (u) => { s.box(u - 0.07, floor - 0.52, 0, u + 0.07, floor - 0.3, out + 0.1, TIMBER, 'k'); if (!small) curl(s, u, floor - 0.52, 0.5, 0.62, 0.13, 0, TIMBER) })
  for (const [a, b, d] of [[floor + 0.16, floor + 0.26, 0.05], [rail - 0.12, rail, 0.08]]) { s.box(from, a, w - d, to, b, w + d, TIMBER); for (const u of [from, to]) s.box(u - 0.05, a, 0, u + 0.05, b, w, TIMBER, 'k') }
  const turnedPost = (u: number, z: number) => s.lathe((small ? [[0.03, 0], [0.06, 0.5], [0.03, 1]] : [[0.045, 0], [0.03, 0.14], [0.065, 0.34], [0.03, 0.52], [0.06, 0.72], [0.03, 0.88], [0.045, 1]]).map(([r, t]) => [r, floor + 0.26 + t * (rail - floor - 0.38)] as const), 5, TIMBER, u, z); along(from, to, 0.24, (u) => turnedPost(u, w)); for (const u of [from, to]) along(0.1, w, 0.24, (z) => turnedPost(u, z))
  for (const [u, pair] of [[from + 0.1, 0], [from + long / 3, 1], [to - long / 3, 1], [to - 0.1, 0]] as const) for (const d of pair ? [-0.19, 0.19] : [0]) { s.box(u + d - 0.09, floor, w - 0.09, u + d + 0.09, rail + 0.06, w + 0.09, TIMBER, 'b'); barley(s, u + d, w, rail + 0.06, head - 0.22, 0.105, TIMBER, 2); s.box(u + d - 0.42, head - 0.22, w - 0.08, u + d + 0.42, head - 0.06, w + 0.08, TIMBER) }
  s.box(from - 0.15, head - 0.06, w - 0.12, to + 0.15, head + 0.24, w + 0.12, TIMBER); for (const u of [from, to]) s.box(u - 0.09, head - 0.06, 0, u + 0.09, head + 0.18, w, TIMBER, 'k')
  // A ceiling limed between dark beams, rafters with cut ends, the roof.
  const [e0, e1] = [from - 0.72, to + 1.1]; s.flat([[e0, head + 0.95, 0], [e1, head + 0.95, 0], [e1, head + 0.4, eaves], [e0, head + 0.4, eaves]], LIMED); along(e0, e1, 0.52, (u) => s.bar([u, head + 0.86, 0], [u, head + 0.3, eaves - 0.04], 0.17, 0.2, DARKER, [0, 1, 0], true)); along(from - 0.1, to + 0.1, 0.52, (u) => s.box(u - 0.07, head + 0.24, w - 0.1, u + 0.07, head + 0.5, w + 0.1, TIMBER, 'bt'), 2)
  s.flat([[e0, head + 0.52, eaves + 0.06], [e1, head + 0.52, eaves + 0.06], [e1, head + 1.5, -1.4], [e0, head + 1.5, -1.4]], ROOFING).box(e0, head + 0.36, eaves, e1, head + 0.52, eaves + 0.06, DARKER, 'k'); for (const [u, o] of [[e0, 'l'], [e1, 'r']] as const) s.flat(o === 'l' ? [[u, head + 0.9, 0], [u, head + 0.36, eaves + 0.06], [u, head + 0.52, eaves + 0.06], [u, head + 1.05, 0]] : [[u, head + 0.36, eaves + 0.06], [u, head + 0.9, 0], [u, head + 1.05, 0], [u, head + 0.52, eaves + 0.06]], DARKER, true)
  // The round ends of the tiles along the edge.
  along(e0, e1, 0.2, (u) => s.flat(Array.from({ length: 6 }, (_, i) => { const a = (i / 5) * Math.PI; return [u + Math.cos(a) * 0.085, head + 0.5 + Math.sin(a) * 0.085, eaves + 0.07] as [number, number, number] }), ROOFING), 3)
  s.flat([[FAR.to, wall, 0], [END, wall, 0], [END, wall, -2.5], [FAR.to, wall, -2.5]], STONE); block(s, 15.5, 16.9, wall - 0.3, 25.2, 0.12, STONE, '', -0.6); carve(s, 'arms', 16.2, 24.5, 0.12, 0.5)
}
export function side(s: Shape, low: (u: number) => number) { s.flat([[END, LOW, 0], [END, LOW, -0.9], [END, 23.9, -0.9], [END, 23.9, 0]], BRICK); street(s, low); far(s); brick(s); gallery(s) }
