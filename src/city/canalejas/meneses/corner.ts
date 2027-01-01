/** The corner of the Edificio Meneses: a round wall with one window through three storeys between two great columns, over it a recess where two figures lean on a shield between shorter columns, a cornice like a hat; and on that the round temple with its ten columns, its roof of slate, a bowl, a ring and a dark lid. */
import { small } from '../../../core/small'
import { dragged, posts } from '../../cibeles/masonry'
import { arc, lid } from '../../espana/mould'
import { glass, pierced } from '../../jeronimos/gothic'
import type { Shape } from '../../shape'
import type { Spot } from '../../thing'
import type { Round } from '../../wound'
import { CORNER, CUT, FOOT } from '../places'
import { between, block, both, carve, curl, DECK, fine, forge, on, own, plain, quad, reveal, sash, shelf, stool, tendril, type Hole } from '../plan'
import { crown, street } from './front'
import { BEAM, belt, CAPS, CAST, CORNICE, deg, FAR, ironwork, lead, LEAN, LEDGE, ON, pole, RAIL, RING, ROUND, RUST, SHADED, SHOPS, SLAB, SLATE, TALL, WHITE, GREY } from './plan'

const [A, B] = ROUND, C = deg(LEAN)
export function corner(s: Shape, low: (u: number) => number) {
  street(s, [A, B], [[A - 0.2, -2.32], [-0.42, 0.42], [2.32, B + 0.1]], low, [[SHOPS[3], GREY, 1], [SHOPS[4], GREY, -1]])
  shelf(s, A, B, [CAPS[1], CAPS[1] + 0.1], 0.14, WHITE, ''); quad(s, A, B, CAPS[1] + 0.1, SLAB[0], 0.1, WHITE); shelf(s, ...ON, SLAB, 0.94, WHITE); lead(s, ...ON, SLAB[1], 0, 0.94, FAR)
  both((e) => { for (const d of [-0.36, 0.36]) { const u = e * C + d; curl(s, u, SLAB[0], 0.62, 0.72, 0.38, 0.1, WHITE); carve(s, 'lionhead', u, SLAB[0] - 0.24, 0.68, 0.3) } stool(s, e * C, 0.52, SLAB[1], RAIL + 0.1, 0.78, WHITE); stool(s, e * (C + 0.95), 0.42, SLAB[1], RAIL + 0.1, 0.45, WHITE) })
  posts(s, Array.from({ length: 7 }, (_, i): Spot => [-0.98 + (i * 1.96) / 6, 0.55 + 0.1 * Math.sin((Math.PI * i) / 6)]), SLAB[1], RAIL - SLAB[1], WHITE, small ? 0.5 : 0.28, 0.12)
  // The round wall, its window with three storeys of iron and glass, the arch over it.
  const tall = { c: 0, foot: SLAB[1], from: 16.95, r: TALL, rise: 0.95 }, back = FAR - 0.34; pierced(s, A, B, SLAB[1], LEDGE[0], [tall], WHITE, 0.34, WHITE, FAR)
  ironwork(s, 0, TALL, SLAB[1], 11.95, back, { head: 0.6 }); belt(s, 0, TALL, 11.95, 12.35, back); quad(s, -TALL, TALL, 11.95, 12.35, back, CAST); ironwork(s, 0, TALL, 12.35, 15.05, back, { rail: 0.7, head: 0.6 }); belt(s, 0, TALL, 15.05, 15.45, back); quad(s, -TALL, TALL, 15.05, 15.45, back, CAST)
  const top = { ...tall, foot: 15.45 }; glass(s, top, back, own()); for (const [u, w] of [[-0.6, 0.035], [0.6, 0.035]]) block(s, u - w, u + w, 15.45, 17.7, back + 0.09, CAST, 'ktb', back); for (const v of [15.45, 16.1, 17]) block(s, -TALL, TALL, v, v + 0.07, back + 0.1, CAST, 'klr', back); both((e) => { tendril(s, e * 0.9, 15.8, back + 0.1, 0.22, 0, e * 1.5, CAST); tendril(s, e * 0.84, 17.28, back + 0.09, 0.2, Math.PI / 2, -e * 1.4, CAST) }); forge(s, 'cartouche', 0, 17.15, back + 0.14, 0.5)
  const n = fine(18), line = Array.from({ length: n + 1 }, (_, i): Spot => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * TALL, tall.from + Math.sin(a) * tall.rise] }); dragged(s, line, [[0, FAR], [0, FAR + 0.14], [0.2, FAR + 0.18], [0.26, FAR + 0.24], [0.34, FAR + 0.24], [0.34, FAR]], WHITE, false)
  both((e) => { block(s, e * 1.22, e * 1.02, 16.62, 16.95, FAR + 0.24, WHITE, 'k', FAR - 0.1); pole(s, e * C, 0.26, RAIL + 0.1, LEDGE[0], 0.42, false, true); pole(s, e * C, 0.26, LEDGE[1], BEAM[0], 0.38, true, true) })
  shelf(s, A, B, LEDGE, 0.5, WHITE, '', FAR); both((e) => { block(s, e * C - 0.5, e * C + 0.5, LEDGE[0], LEDGE[0] + 0.16, 0.74, WHITE, 'k', FAR); block(s, e * C - 0.58, e * C + 0.58, LEDGE[0] + 0.16, LEDGE[1], 0.84, WHITE, 'k', FAR) })
  // The recess: its back with a dark window, its floor and ceiling, a wall at either side; the shield, the two who lean on it, an urn over them.
  const deep = FAR - 0.65, h: Hole = between(0, 1.9, LEDGE[1], BEAM[0]), pane = between(0, 1.15, 19.1, 20.9); plain(s, A, B, LEDGE[1], BEAM[0], [h], WHITE, FAR); reveal(s, h, FAR, 0.65, SHADED); plain(s, h[0], h[1], h[2], h[3], [pane], SHADED, deep); sash(s, pane, 0.1, 3, [], SHADED, CAST, 0.055, deep)
  s.flat([[h[0], LEDGE[1], deep], [h[0], LEDGE[1], 0.3], [h[1], LEDGE[1], 0.3], [h[1], LEDGE[1], deep]], WHITE).flat([[h[0], BEAM[0], FAR - 0.66], [h[1], BEAM[0], FAR - 0.66], [h[1], BEAM[0], 0.8], [h[0], BEAM[0], 0.8]], SHADED)
  block(s, -0.42, 0.42, LEDGE[1], 20.05, 0.3, WHITE, 'b', -0.35); block(s, -0.5, 0.5, 20.05, 20.2, 0.38, WHITE, '', -0.43); carve(s, 'escut', 0, 19.55, 0.3, 0.86); carve(s, 'urn', 0, 20.2, -0.02, 0.62); carve(s, 'genius_a', -0.26, LEDGE[1] + 0.05, 0, 0.88); carve(s, 'genius_b', 0.26, LEDGE[1] + 0.05, 0, 0.88); curl(s, 0, 18.85, 0.85, 0.42, 0.42, FAR, WHITE)
  // The beam lies on the columns; the cornice runs out into those of the fronts.
  s.flat([[ON[0], BEAM[0], FAR], [ON[1], BEAM[0], FAR], [ON[1], BEAM[0], 0.72], [ON[0], BEAM[0], 0.72]], WHITE); crown(s, ON, [-2.1, 2.1], 0.56, 0.74, '')
}

const TEMPLE: Round = { ...CORNER, r: 2.2 }, STEP = (36 * Math.PI * TEMPLE.r) / 180, all = STEP * 5
/** The round temple on the corner. */
export function temple(s: Shape) {
  const at = () => s.stand(CORNER.x, FOOT, CORNER.z, CORNER.turn), n = fine(40); at()
  s.lathe([[3.3, 22.36], [3.3, 22.52], [2.85, 22.6], [2.78, 22.7], [2.78, 23.25], [2.88, 23.32], [2.9, 23.5], [0, 23.52]], n, WHITE); posts(s, arc(RING + 0.05, 0, Math.PI, small ? 20 : 30), 23.5, 0.95, WHITE, small ? 0.7 : 0.34, 0.11)
  on(s, TEMPLE, FOOT, (f) => {
    const ks = Array.from({ length: 10 }, (_, k) => k - 5), holes = ks.map((k) => between((k + 0.5) * STEP - STEP / 2 + STEP * 0, 0.46, 24.2, 27.05)).filter((h) => h[0] > -all); plain(f, -all, all, 23.5, 27.6, holes, WHITE); for (const h of holes) { sash(f, h, 0.14, 2, [0.24, 0.72], SHADED, CAST) }
    for (const k of ks) { const u = (k + 0.5) * STEP, w = RING - TEMPLE.r; f.lathe([[0.25, 23.5], [0.25, 23.6], [0.21, 23.66], [0.23, 23.72], [0.19, 23.8], [0.19, 25.4], [0.165, 26.95]], fine(10), WHITE, u, w); carve(f, 'corinth', u, 26.95, w, 0.42); block(f, u - 0.27, u + 0.27, 27.38, 27.48, w + 0.27, WHITE); stool(f, u, 0.16, 28.66, 30.3, 0.44, WHITE); f.lathe([[0.17, 30.3], [0.1, 30.42], [0.19, 30.72], [0.2, 31], [0.11, 31.2], [0.15, 31.36], [0.1, 31.62], [0.05, 31.95], [0, 32.2]], fine(8), WHITE, u, 0.26)
      const m = k * STEP; carve(f, 'scrolls', m, 29.5, 0.3, 0.44); both((e) => { tendril(f, m + e * 0.3, 29.48, 0.31, 0.22, e > 0 ? Math.PI : 0, e * 1.5, WHITE, 0.05); tendril(f, m + e * 0.3, 29.48, 0.3, 0.22, e > 0 ? Math.PI : 0, e * 1.5, WHITE, 0.05) }) }
    for (let k = -15; k < 15; k++) { const u = (k + 0.5) * (STEP / 3); curl(f, u, 28.34, 0.28, 0.42, 0.16, 0.5, WHITE); block(f, u - 0.11, u + 0.11, 28.28, 28.34, 0.94, WHITE) }
    for (let k = -3; k < 4; k++) forge(f, 'festoon', k * (all / 3.5), 32.35, -0.56, 0.42)
  })
  at(); s.lathe([[2.1, 27.44], [RING + 0.28, 27.46], [RING + 0.28, 27.72], [RING + 0.34, 27.76], [RING + 0.34, 27.86], [RING + 0.24, 27.9], [RING + 0.24, 28.24], [2.95, 28.3], [2.98, 28.4], [3.16, 28.46], [3.24, 28.58], [3.24, 28.66], [2.2, 28.7]], n, WHITE)
  s.lathe([[2.56, 28.66], [2.56, 28.95], [2.46, 29]], n, WHITE).lathe([[2.42, 30.06], [2.58, 30.06], [2.58, 30.2], [2.42, 30.2], [2.42, 30.06]], n, WHITE)
  s.lathe([[2.1, 28.9], [2.16, 29.8], [2.12, 30.6], [1.98, 31.5], [1.72, 32.4], [1.38, 33.1], [1.3, 33.3]], n, SLATE).lathe([[1.28, 33.26], [1.46, 33.34], [1.46, 33.46], [1.34, 33.52], [1.48, 33.8], [1.72, 34.05], [1.86, 34.12], [1.95, 34.2], [1.95, 34.82], [2, 34.88], [2, 34.96], [1.7, 34.98]], n, WHITE)
  if (!small) for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; s.lathe([[0, 33.62], [0.1, 33.74], [0.11, 33.86], [0, 34]], 5, WHITE, Math.sin(a) * 1.56, Math.cos(a) * 1.56) }
  s.lathe([[2.02, 34.9], [2.02, 35], [1.78, 35.1], [1.5, 35.4], [0.9, 35.72], [0.42, 35.84], [0.3, 35.95], [0.42, 36.08], [0.3, 36.2], [0.26, 36.3], [0.4, 36.48], [0.34, 36.66], [0, 36.8]], n, RUST); s.stand(0, 0, 0)
}
/** The flat roof, the walls towards the yards and the lower house beside it. */
export function roof(s: Shape) {
  const ring = CUT.meneses; s.stand(0, FOOT, 0); lid(s, ring, CORNICE[1] - 0.06, DECK)
  for (let i = 15; i < ring.length; i++) { const [p, q] = [ring[i], ring[(i + 1) % ring.length]]; s.stand(p[0], FOOT, p[1], Math.atan2(q[1] - p[1], q[0] - p[0])); plain(s, 0, Math.hypot(q[0] - p[0], q[1] - p[1]), -2, CORNICE[1] + (i === 15 ? 0.35 : 0), [], SHADED) } s.stand(0, 0, 0)
}
