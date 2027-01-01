/** The middle of the hollow front of the Banco Hispano Americano: a door behind a gate of iron under a garlanded head, two people of stone in niches beside it, calculation and economy, over each of them a column through two storeys, over all of it a broad gable with a crest under an arched top. And its flat roof. */
import { small } from '../../../core/small'
import { dragged, low as shallow, pediment } from '../../cibeles/masonry'
import { whorl } from '../../armeria/iron'
import { niche, round, shell } from '../../calatravas/plan'
import { lid, slab } from '../../espana/mould'
import { scallop } from '../../jose/plan'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import { BASE, CUT } from '../places'
import { along, between, block, both, carve, coin, curl, DECK, fine, forge, GRANITE, IRON, own, plain, reveal, shelf, stack, tendril, glazed } from '../plan'
import { capital, panes, pillar, point, stub } from './front'
import { arched, BAND, BESIDE, CAPS, COLUMN, CORNICE, COURSED, DOWN, EAVES, ears, FOOTED, grille, GROOVE, LEDGE, PARAPET, PLINTH, RAIL, SHADED, SQUARE, STONE } from './plan'

const END = SQUARE.middle!, DOOR = between(0, 1.24, DOWN, 5.85), OVER = between(0, 1.1, 7.26, 8.84), NEAR = 1.74, FAR = 3.7, NICHE = { half: 0.43, foot: 5.78, from: 7.72 }, R = 0.36
/** What stands in the street, up to the long balcony. */
export function middle(s: Shape, low: (u: number) => number) {
  plain(s, -NEAR, NEAR, DOWN, LEDGE[0], [DOOR, OVER], STONE); both((e) => {
    const c = e * COLUMN, [p, q] = e > 0 ? [NEAR, FAR] : [-FAR, -NEAR], [x, y] = [c - 0.56, c + 0.56]
    plain(s, e > 0 ? NEAR : -END, e > 0 ? END : -NEAR, DOWN, LEDGE[0], [[x, y, NICHE.foot, 8.3]], GROOVE); block(s, e * FAR, e * END, FOOTED[1], LEDGE[0], 0.05, COURSED)
    block(s, e > 0 ? 1.52 : -END, e > 0 ? END : -1.52, DOWN, FOOTED[0], 0.26, PLINTH, 'kb'); block(s, e > 0 ? 1.52 : -END, e > 0 ? END : -1.52, ...FOOTED, 0.32, PLINTH)
    stack(s, p, q, FOOTED[1], BAND[0], 0.2, COURSED, GROOVE, 0.58); shelf(s, p - 0.05, q + 0.05, BAND, 0.34, STONE); for (const [a, b] of [[p, x], [y, q]]) stack(s, a, b, BAND[1], LEDGE[0], 0.2, COURSED, GROOVE, 0.56)
    // The wall about the niche, a shell in its head, a leaf on its edge, a small flower at either side.
    round(s, x, y, BAND[1], LEDGE[0], c, NICHE.half, NICHE.from, NICHE.foot, 0.24, STONE); niche(s, c, NICHE.half, NICHE.foot, NICHE.from, 0.24, 0.58, SHADED); shell(s, c, NICHE.from + 0.02, NICHE.half * 0.97, 0.2, -0.26, STONE); block(s, x - 0.001, x, BAND[1], LEDGE[0], 0.24, STONE, 'krtbf'); block(s, y, y + 0.001, BAND[1], LEDGE[0], 0.24, STONE, 'kltbf')
    const ring = Array.from({ length: fine(14) + 1 }, (_, i): Spot => { const t = Math.PI * (1 - i / fine(14)); return [c + Math.cos(t) * (NICHE.half + 0.01), NICHE.from + Math.sin(t) * (NICHE.half + 0.01)] }); dragged(s, ring, [[0, 0.24], [0, 0.32], [0.05, 0.35], [0.12, 0.31], [0.12, 0.24]], STONE); carve(s, 'shell', c, NICHE.from + NICHE.half - 0.04, 0.3, 0.26)
    both((f) => { carve(s, 'arms', c + f * 0.55, NICHE.from + 0.02, 0.26, 0.3); block(s, c + f * 0.45, c + f * 0.6, NICHE.foot, NICHE.from - 0.14, 0.29, STONE) })
    pedestal(s, c); carve(s, e < 0 ? 'calculo' : 'economia', c, NICHE.foot + 0.02, 0.14, 1.04)
    // The round cap that carries the column; scrolls and fruit beside it.
    s.lathe([[0.3, 8.5], [0.5, 8.56], [0.5, 8.68], [0.56, 8.74], [0.56, 8.92], [0.63, 8.98], [0.63, 9.14], [0.56, 9.2], [0.56, LEDGE[0]]], fine(20), STONE, c, 0.24, 1, [0.4, 1.1]); both((f) => { const u = c + f * 0.82; capital(s, u, 0.2, 0.42); carve(s, 'drop', u + f * 0.06, 9.2, 0.42, 0.42) })
  })
  // The door: a smooth frame about a deep opening, a gate of iron before glass.
  const foot = low(0) + 0.05; reveal(s, DOOR, 0, 0.72, STONE); ears(s, DOOR, R, 0, 0.72, STONE); dragged(s, arched([DOOR[0], DOOR[1], DOWN, DOOR[3]], R), [[0, 0], [0, 0.09], [0.07, 0.13], [0.1, 0.1], [0.24, 0.1], [0.27, 0.15], [0.33, 0.15], [0.35, 0]], STONE, false); glazed(s, [DOOR[0], DOOR[1], foot, DOOR[3]], -0.72, own(), 2, [0.76], 0.08, IRON); block(s, DOOR[0], DOOR[1], DOWN, foot, 0.3, GRANITE, 'kb', -0.72); gate(s, foot)
  panes(s, OVER, 4); ears(s, OVER, 0.14, 0, 0.36, STONE); shelf(s, -1.56, 1.56, [7.06, 7.26], 0.16, STONE); carve(s, 'flora', 0, 7, 0.1, 0.98); curl(s, 0, LEDGE[0], 0.86, 0.5, 0.42, 0, STONE); carve(s, 'mensula', 0, LEDGE[0], 0, 0.62); block(s, -0.28, 0.28, LEDGE[0] - 0.1, LEDGE[0], 0.58, STONE); shelf(s, -NEAR, NEAR, [9.02, 9.14], 0.08, STONE, '')
}
/** A round console under each of the two: eggs under a smooth drum, leaves, a knob; fans beside it. */
function pedestal(s: Shape, c: number) {
  const n = fine(22); block(s, c - 0.84, c + 0.84, BAND[1], NICHE.foot - 0.06, 0.36, STONE); s.lathe([[0, 4.12], [0.07, 4.16], [0.13, 4.24], [0.16, 4.32], [0.3, 4.38], [0.32, 4.46], [0.28, 4.52], [0.36, 4.66], [0.42, 4.84], [0.4, 4.9], [0.48, 5], [0.55, 5.1], [0.62, 5.2], [0.68, 5.24], [0.68, 5.36], [0.56, 5.42], [0.56, NICHE.foot], [0, NICHE.foot]], n, STONE, c, 0.2, 1, [0.4, 1.1])
  for (let i = 0; i < (small ? 5 : 9); i++) { const a = Math.PI * ((i + 0.5) / (small ? 5 : 9) - 0.5), u = c + Math.sin(a) * 0.57, w = 0.2 + Math.cos(a) * 0.57; s.lathe([[0, 4.98], [0.06, 5.02], [0.078, 5.09], [0.055, 5.17], [0, 5.19]], 6, STONE, u, w) }
  for (let i = 0; i < (small ? 0 : 7); i++) { const a = Math.PI * ((i + 0.5) / 7 - 0.5), at = (r: number, v: number, d = 0): [number, number, number] => [c + Math.sin(a + d) * r, v, 0.2 + Math.cos(a + d) * r]; s.flat([at(0.34, 4.58, -0.18), at(0.34, 4.58, 0.18), at(0.46, 4.84, 0.16), at(0.46, 4.84, -0.16)], STONE).flat([at(0.46, 4.84, -0.16), at(0.46, 4.84, 0.16), at(0.5, 4.8, 0)], STONE, true) }
  both((e) => { scallop(s, c + e * 0.62, 5.16, [0.27, 0.42], 0.18, 0.13, STONE, 7, [Math.PI, Math.PI * 2]); block(s, c + e * 0.36, c + e * 0.94, 5.13, BAND[0], 0.36, STONE) })
}
/** Two leaves of turned rods with lilies, over them a field of scrolls about a shield. */
function gate(s: Shape, foot: number) {
  const w = -0.4, [a, b] = [DOOR[0], DOOR[1]], top = 4.42, bar = (v: number, t: number, o = 0.05) => block(s, a, b, v - t, v + t, w + o, IRON, 'klr', w - 0.04); for (const [v, t] of [[top, 0.07], [top + 0.34, 0.03], [DOOR[3] - 0.2, 0.03], [foot + 0.06, 0.06]]) bar(v, t); for (const u of [a + 0.05, 0, b - 0.05]) block(s, u - 0.05, u + 0.05, foot, top, w + 0.06, IRON, 'kb', w - 0.04)
  both((e) => grille(s, e > 0 ? [0.05, b - 0.1, foot + 0.1, top + 0.14] : [a + 0.1, -0.05, foot + 0.1, top + 0.14], w)); for (const v of [1.35, 2.6]) block(s, a, b, v - 0.04, v + 0.04, w + 0.05, IRON, 'klr', w - 0.03)
  along(a + 0.1, b - 0.1, 0.24, (u) => { s.box(u - 0.012, top, w - 0.01, u + 0.012, top + 0.34, w + 0.012, IRON, 'ktb'); if (!small) coin(s, u + 0.12, top + 0.2, w + 0.03, 0.075, IRON, 6) })
  const m = (top + 0.34 + DOOR[3] - 0.2) / 2; forge(s, 'escut', 0, m, w + 0.05, 0.56); both((e) => { for (const [x, y, r, k] of [[0.5, 0.1, 0.24, 1.5], [0.5, -0.22, 0.14, -1.2], [0.93, 0.08, 0.22, -1.5], [0.92, -0.24, 0.12, 1.1], [0.72, 0.33, 0.1, 1]]) tendril(s, e * x, m + y, w + 0.03, r, e > 0 ? Math.PI : 0, e * k, IRON, 0.026); for (const [x, y] of [[0.5, 0.1], [0.93, 0.08]]) coin(s, e * x, m + y, w + 0.045, 0.06, IRON, 7) }); along(a, b, 0.31, (u) => s.box(u - 0.01, top + 0.34, w - 0.02, u + 0.01, DOOR[3], w, IRON, 'ktb'))
}

/** The two storeys over that: a column over each niche between two flat pillars. */
export function columns(s: Shape) {
  both((e) => {
    const u = e * COLUMN, n = fine(18), r = 0.33, w = 0.2, seen = [0.4, 1.1] as const; block(s, u - 1.02, u + 1.02, LEDGE[1], CORNICE[0], 0.07, STONE, 'kt'); for (const d of BESIDE) pillar(s, e * d, 0.24, 0.17)
    block(s, u - 0.46, u + 0.46, RAIL, RAIL + 0.14, w + 0.46, STONE, 'k'); s.lathe([[0.44, 11.54], [0.455, 11.6], [0.42, 11.66], [0.36, 11.7], [0.38, 11.76], [0.35, 11.82]], n, STONE, u, w, 1, seen).lathe([[r, 11.82], [r, 13.8], [r * 0.96, 15.6], [r * 0.88, CAPS[0] - 0.06]], n, STONE, u, w, 1, seen).lathe([[r * 0.88, CAPS[0] - 0.1], [r * 1.02, CAPS[0] - 0.06], [r * 0.9, CAPS[0]], [r * 0.9, CAPS[1]]], n, STONE, u, w, 1, seen)
    carve(s, 'corinth', u, CAPS[0], w, 0.72); block(s, u - 0.47, u + 0.47, CAPS[1] - 0.09, CAPS[1], w + 0.47, STONE); shelf(s, u - 0.44, u + 0.44, [CAPS[1], 18.27], 0.56, STONE); block(s, u - 0.36, u + 0.36, 18.27, CORNICE[0], 0.5, STONE, 'ktb'); shelf(s, u - 0.5, u + 0.5, [CORNICE[0] + 0.01, CORNICE[1] + 0.02], 0.98, STONE); stub(s, u, 0.42, 0.34)
    block(s, u - 0.34, u + 0.34, 20.5, EAVES[0], 0.2, STONE, 'kt'); for (const d of BESIDE) stub(s, e * d, 0.27, 0.16); shelf(s, u - 0.95, u + 0.95, [EAVES[0] + 0.01, EAVES[1] + 0.02], 0.44, STONE)
  })
}
/** The gable over that, a crest before it, a panel with an arched top, a scroll at either side. */
export function crown(s: Shape) {
  pediment(s, 0, EAVES[1] - 0.04, 3.3, 1.55, 0.62, STONE, true); block(s, -1.78, 1.78, PARAPET[0], 25.1, 0.16, STONE, 'b', -0.44); both((e) => block(s, e * 0.55, e * 1.5, 24.6, 24.68, 0.164, GROOVE, 'klrtb')); const line = shallow(0, 25.08, 2.06, 0.66, small ? 6 : 16); slab(s, [[1.95, 25.08], ...line.slice(1, -1).reverse(), [-1.95, 25.08]], -0.44, 0.16, STONE)
  dragged(s, line, [[-0.03, -0.5], [-0.03, 0.3], [0.05, 0.36], [0.09, 0.48], [0.19, 0.52], [0.21, 0.5], [0.21, -0.5]], STONE); block(s, -1.98, 1.98, 24.95, 25.1, 0.3, STONE, '', -0.5); carve(s, 'blason', 0, 23.72, 0.3, 1.28)
  both((e) => {
    const at = (x: number, y: number): Spot => [e * x, y], form = [at(1.76, 23.1), at(3.02, 23.1), at(3.1, 23.32), at(2.94, 23.52), at(2.7, 23.44), at(2.44, 23.52), at(2.2, 23.78), at(2.08, 24.15), at(2.1, 24.5), at(2.2, 24.68), at(2.08, 24.9), at(1.76, 24.92)]; slab(s, e > 0 ? form : form.reverse(), -0.3, 0.12, STONE)
    for (const [x, y, r, t] of [[2.88, 23.34, 0.22, 1], [1.98, 24.68, 0.22, -1]]) whorl(s, e * x, y, 0.13, r, e > 0 ? 0 : Math.PI, e * t * 1.4, 0.06, STONE, small ? 7 : 12); point(s, e * 3.55)
  })
}
/** The flat roof, the walls towards the yards and the lower houses beside it. */
export function roof(s: Shape) {
  const ring = CUT.hispano; s.stand(0, BASE, 0); lid(s, ring, EAVES[1] + 0.3, DECK)
  for (let i = 14; i < ring.length; i++) { const [p, q] = [ring[i], ring[(i + 1) % ring.length]]; s.stand(p[0], BASE, p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); plain(s, 0, Math.hypot(q[0] - p[0], q[1] - p[1]), -2, PARAPET[0], [], SHADED) } s.stand(0, 0, 0)
}
