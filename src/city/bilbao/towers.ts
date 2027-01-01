/** The two towers of the Banco de Bilbao, straight where the front below them bends: a low storey with three windows, a figure seated at either corner before it; on that a tall plinth between two pillars that run to a point, a great shield before it; on top of it all a team of four horses with its chariot. And the roofs. */
import { small } from '../../core/small'
import { whorl } from '../armeria/iron'
import { lid } from '../espana/mould'
import { ledge as lights } from '../oriente/opera/plan'
import type { Shape } from '../shape'
import { inside } from '../stand'
import type { Spot } from '../thing'
import { about } from '../wound'
import { BACK, BILBAO, CUT, EAVES, FRONT } from './places'
import { along, ARCHITRAVE, BACKED, BASE, BLOCKS, both, carve, CORNICE, DECK, DOWN, form, GREY, type Hole, moulding, OUT, PALE, PAVILIONS, plain, PLINTH as SOCLE, reveal, SLAB, STRING, teeth, TOP, WHITE, window } from './plan'

/** The low storey: half as wide, where its front and its flanks end, its cornice; the plinth over it; the block the horses stand on. */
export const ATTIC = { half: 3.95, w: -0.95, back: -3.6, foot: 24.85, top: 28.85 } as const, PLINTH = { half: 2.75, w: -1.4, back: -8.2, ledge: [33.45, 34] } as const, BLOCK = { half: 2.5, w: -1.6, back: -7.9, top: EAVES.tower + 0.3 } as const
/** The team: each horse's place across, how far back it stands, which way it turns; the chariot behind it. */
export const TEAM = [[-1.98, -2.8], [-0.67, -2.6], [0.67, -2.6], [1.98, -2.8]] as const, CHARIOT = { w: -6.05, floor: 2.62 } as const, SEATS = 3.45, POINTS = 3.3
const WINDOWS = [-1.75, 0, 1.75]

/** From here on is built at a pavilion, straight: u from its middle, w out from its wall. */
export function at(s: Shape, k: 0 | 1) { const [x, z, turn] = about(FRONT, PAVILIONS[k], OUT); return s.stand(x, BASE, z, turn) }
/** A box of stone with a moulded ledge round its front and its flanks. */
function ledged(s: Shape, half: number, w: number, back: number, line: readonly (readonly [number, number])[]) {
  moulding(s, -half, half, line.map(([o, v]) => [w + o, v] as const), PALE, 0, 0, ''); both((e) => { for (let i = 0; i + 1 < line.length; i++) { const [o0, v0] = line[i], [o1, v1] = line[i + 1], a = [e * (half + o0), v0, w + o0], b = [e * (half + o1), v1, w + o1]; s.flat(e > 0 ? [[a[0], v0, a[2]], [a[0], v0, back], [b[0], v1, back], [b[0], v1, b[2]]] : [[a[0], v0, back], [a[0], v0, a[2]], [b[0], v1, b[2]], [b[0], v1, back]], PALE); s.flat(e > 0 ? [[half, v0, w + o0], [a[0], v0, w + o0], [b[0], v1, w + o1], [half, v1, w + o1]] : [[a[0], v0, w + o0], [-half, v0, w + o0], [-half, v1, w + o1], [b[0], v1, w + o1]], PALE) } });
}

/** A slender pillar that rises from a square foot through a block with a head on each side to a point. */
function spire(s: Shape, u: number, w: number, v: number) {
  const box = (half: number, a: number, b: number, what = PALE) => s.box(u - half, a, w - half, u + half, b, w + half, what, 'b'); box(0.62, v, v + 1.15, WHITE); box(0.7, v + 1.15, v + 1.35); box(0.5, v + 1.35, v + 1.62); box(0.56, v + 1.62, v + 1.74)
  s.lathe([[0.42, v + 1.74], [0.56, v + 2.05], [0.6, v + 2.4], [0.44, v + 2.78], [0.5, v + 2.86], [0.34, v + 2.98]], small ? 6 : 12, PALE, u, w); for (let i = 0; i < 3; i++) { const a = i * 0.5; s.box(u - 0.34 + i * 0.085, v + 2.98 + a, w - 0.34 + i * 0.085, u + 0.34 - i * 0.085, v + 3.36 + a, w + 0.34 - i * 0.085, PALE, 'b').box(u - 0.4 + i * 0.085, v + 3.36 + a, w - 0.4 + i * 0.085, u + 0.4 - i * 0.085, v + 3.48 + a, w + 0.4 - i * 0.085, PALE) } s.lathe([[0.12, v + 4.48], [0.17, v + 4.6], [0, v + 4.9]], 6, PALE, u, w)
  carve(s, 'mask', u, v + 2.34, w + 0.44, 0.86)
}
/** The shield before the plinth, between scrolls that run down to both sides. */
function arms(s: Shape, v: number, w: number) {
  carve(s, 'escut', 0, v + 1.42, w + 0.05, 1.5); carve(s, 'shell', 0, v + 2.35, w + 0.1, 0.62); carve(s, 'garland', 0, v + 0.02, w + 0.22, 0.8)
  both((e) => { whorl(s, e * 1.28, v + 0.95, w + 0.2, 0.44, e > 0 ? Math.PI * 0.6 : Math.PI * 0.4, -e * 1.4, 0.13, PALE); whorl(s, e * 2.02, v + 0.48, w + 0.16, 0.34, e > 0 ? Math.PI * 0.6 : Math.PI * 0.4, -e * 1.3, 0.1, PALE); s.tube([[e * 0.75, v + 2.1, w + 0.15], [e * 1.25, v + 1.75, w + 0.2], [e * 1.6, v + 1.2, w + 0.2], [e * 2.1, v + 0.9, w + 0.18], [e * 2.55, v + 0.25, w + 0.12]], [0.07, 0.13, 0.13, 0.11, 0.07], PALE, 6); carve(s, 'flor', e * 2.02, v + 0.48, w + 0.2, 0.5) })
}
/** A tower from the cornice up. */
function tower(s: Shape, k: 0 | 1) {
  at(s, k); let from = s.corners; const { half, w, back, foot, top } = ATTIC, holes = WINDOWS.map((c): Hole => [c - 0.62, c + 0.62, 26.62, 27.95]), eaves = top - 0.55
  plain(s, -half, half, foot, eaves, holes, WHITE, w); for (const h of holes) { reveal(s, h, w, 0.3, PALE); window(s, h, w - 0.3, 2, [0.5], false, 0.06) }
  for (const c of [-2.62, -0.875, 0.875, 2.62]) s.box(c - 0.16, foot, w, c + 0.16, eaves, w + 0.1, PALE, 'ktb'); both((e) => s.box(e > 0 ? half - 0.8 : -half, foot, w, e > 0 ? half : -half + 0.8, eaves, w + 0.12, WHITE, 'ktb')); s.box(-half, foot, back, half, eaves, w, WHITE, 'fkbt')
  ledged(s, half, w, back, form([[0, eaves], [0.12, eaves], [0.5, top - 0.2], [0.5, top], [-0.9, top + 0.03]], [[0, eaves], [0.1, eaves], [0.12, eaves + 0.14], [0.22, eaves + 0.2], [0.44, eaves + 0.26], [0.46, top - 0.14], [0.52, top - 0.06], [0.52, top], [-0.9, top + 0.03]])); teeth(s, -half, half, eaves + 0.05, eaves + 0.16, w + 0.08, w + 0.2, 0.22, PALE); s.flat([[-half, top + 0.02, w], [half, top + 0.02, w], [half, top + 0.02, back], [-half, top + 0.02, back]], DECK); s.flat([[half, BACKED - 0.2, back], [-half, BACKED - 0.2, back], [-half, top, back], [half, top, back]], WHITE)
  // Who sits at its corners, each on a block behind the balustrade's ends.
  both((e) => { s.box(e * SEATS - 0.66, TOP, -0.66, e * SEATS + 0.66, TOP + 0.05, 0.42, PALE, 'b'); carve(s, e * (k ? -1 : 1) < 0 ? 'oficio_a' : 'oficio_b', e * SEATS, 25.55, -0.28) })
  lights(s, from, BASE, foot)
  from = s.corners; const p = PLINTH, [l0, l1] = p.ledge; s.box(-p.half, BACKED - 0.1, p.back, p.half, top, back, WHITE, 'ftb'); s.box(-p.half, top, p.back, p.half, l0, p.w, WHITE, 'bt').box(-p.half - 0.14, top, p.back, p.half + 0.14, top + 0.42, p.w + 0.14, PALE, 'bk')
  // A band of square fields under the ledge, on the front and both flanks.
  s.box(-p.half - 0.05, l0 - 0.72, p.back, p.half + 0.05, l0 - 0.64, p.w + 0.05, PALE, 'k'); along(-p.half, p.half, 1.1, (u) => s.box(u - 0.42, l0 - 0.52, p.w, u + 0.42, l0 - 0.14, p.w + 0.05, PALE, 'k'), 1); both((e) => along(p.back, p.w, 1.1, (z) => s.box(e > 0 ? p.half : -p.half - 0.05, l0 - 0.52, z - 0.42, e > 0 ? p.half + 0.05 : -p.half, l0 - 0.14, z + 0.42, PALE, e > 0 ? 'l' : 'r'), 1))
  const rim = form([[0, l0], [0.1, l0], [0.45, l1 - 0.2], [0.45, l1], [-0.4, l1 + 0.03]], [[0, l0], [0.08, l0], [0.1, l0 + 0.12], [0.18, l0 + 0.18], [0.36, l0 + 0.26], [0.38, l1 - 0.14], [0.46, l1 - 0.05], [0.46, l1], [-0.4, l1 + 0.03]]); ledged(s, p.half, p.w, p.back, rim); behind(s, p.half, p.back, rim); teeth(s, -p.half, p.half, l0 + 0.03, l0 + 0.14, p.w + 0.06, p.w + 0.16, 0.2, PALE)
  const b = BLOCK; s.box(-b.half, l1, b.back, b.half, b.top - 0.3, b.w, WHITE, 'bt').box(-b.half - 0.1, l1, b.back - 0.1, b.half + 0.1, l1 + 0.24, b.w + 0.1, PALE, 'b').box(-b.half - 0.2, b.top - 0.3, b.back - 0.2, b.half + 0.2, b.top, b.w + 0.2, PALE); both((e) => { s.box(e * (b.half - 0.42) - 0.3, l1 + 0.24, b.w, e * (b.half - 0.42) + 0.3, b.top - 0.3, b.w + 0.09, PALE, 'ktb'); for (const z of [b.w - 0.42, b.back + 0.42]) s.box(e > 0 ? b.half : -b.half - 0.09, l1 + 0.24, z - 0.3, e > 0 ? b.half + 0.09 : -b.half, b.top - 0.3, z + 0.3, PALE, e > 0 ? 'ltb' : 'rtb') })
  s.box(-1.5, l1 + 0.46, b.w, 1.5, b.top - 0.5, b.w + 0.04, PALE, 'k'); arms(s, top + 0.03, p.w + 0.1); both((e) => spire(s, e * POINTS, ATTIC.w - 0.42, top)); lights(s, from, BASE, top)
  TEAM.forEach(([u, z], i) => carve(s, (i + k) % 2 ? 'corcel_b' : 'corcel_a', u, b.top - 0.02, z + ((i + k) % 2 ? 0.1 : 0), i === 3 ? 0.97 : 1)); carve(s, 'carro', 0, b.top - 0.02, CHARIOT.w); carve(s, 'auriga', 0, b.top - 0.02 + CHARIOT.floor, CHARIOT.w - 0.15)
}
/** The same ledge along the back of it. */
function behind(s: Shape, half: number, back: number, line: readonly (readonly [number, number])[]) { for (let i = 0; i + 1 < line.length; i++) { const [o0, v0] = line[i], [o1, v1] = line[i + 1]; s.flat([[half + o0, v0, back], [-half - o0, v0, back], [-half - o1, v1, back], [half + o1, v1, back]], PALE) } }

/** Both towers, the roofs between and behind them, the flanks over lower neighbours. */
export function towers(s: Shape) {
  tower(s, 0); tower(s, 1); const { on, wall } = inside(BILBAO, BASE), n = CUT.length, far = CUT.findIndex(([u]) => u === 37.63); on(s, 0, 0); lid(s, CUT, CORNICE[1] - 0.04, DECK); lid(s, BACK, BACKED - 0.03, DECK)
  const edges: [Spot, Spot, number][] = [[CUT[far], CUT[far + 1], CORNICE[1]], [CUT[far + 1], CUT[far + 2], CORNICE[1]], [CUT[n - 1], CUT[0], CORNICE[1]], [BACK[15], BACK[16], BACKED], [BACK[25], BACK[0], BACKED]]
  for (const [a, b, v] of edges) { const l = wall(s, a, b); plain(s, 0, l, DOWN, v, [], BLOCKS) }
  // The ledges of the Calle de Sevilla run on round its end, over the house beside it.
  wall(s, CUT[far], CUT[far + 1]); for (const [v0, v1, out] of [[...SOCLE, 0.08], [...SLAB, 0.3], [...STRING, 0.2], [ARCHITRAVE, 23.35, 0.07], [CORNICE[0] - 0.25, CORNICE[0], 0.28], [...CORNICE, 0.6]] as const) s.box(0, v0, 0, 2.6, v1, out, GREY)
  // The back of the storey drawn back, over the yards.
  for (let i = 16; i < 25; i++) { const l = wall(s, BACK[i], BACK[i + 1]); plain(s, 0, l, CORNICE[1] - 0.1, BACKED, [], WHITE) }
}
