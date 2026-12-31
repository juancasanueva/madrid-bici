/** The foot of the tower on the plaza: a deep porch behind two stout columns, the gate of the passage in it, lit bills on both sides, and over all of it the canopy of the cinema. */
import { small } from '../../core/small'
import { pierced } from '../jeronimos/gothic'
import { lantern } from '../mayor/arcades'
import { grille, plain, reveal } from '../oriente/opera/plan'
import { paint, type Shape } from '../shape'
import { write } from '../strokes'
import { bill, film, FILMS } from './films'
import { block, both, COURSES, CREAM, DARK, DIM, fine, glazed, GRANITE, INK, IRON, LIVELY, moulding, own, PLASTER, quad, SHADED, STEEL, ZINC } from './plan'
import { FOOT } from './tower'

/** The porch: half as wide as it is, its head, how deep; the canopy: half as long as it is, its foot and top, how far it stands out. */
export const PORCH = { half: 3.5, head: 3.8, deep: 2.1 } as const, CANOPY = { half: 7.35, foot: 4.85, top: 6.95, out: 3.5 } as const
/** The lamps let into its underside: so far along it, so far out. */
export const SPOTS = [0.95, 2.5].flatMap((w) => [-6, -3, 0, 3, 6].map((u) => [u, w] as const))
const SPARK = paint([1, 0.86, 0.62], 'lamp', { glow: 3.2 })

export function porch(s: Shape, half: number, low: (u: number) => number) {
  const { half: a, head, deep } = PORCH, foot = Math.min(low(-half), low(half)) - 0.8, floor = Math.max(low(-a), low(a)) + 0.03
  plain(s, -half, half, foot, FOOT, [[-a, a, foot, head]], COURSES)
  // Its sides, its ceiling with three fields, its floor.
  s.flat([[-a, foot, 0], [-a, foot, -deep], [-a, head, -deep], [-a, head, 0]], PLASTER).flat([[a, foot, -deep], [a, foot, 0], [a, head, 0], [a, head, -deep]], PLASTER).flat([[-a, head, -deep], [a, head, -deep], [a, head, 0], [-a, head, 0]], SHADED).flat([[-a, floor, 0], [a, floor, 0], [a, floor, -deep], [-a, floor, -deep]], GRANITE)
  for (const [u0, u1] of [[-3.1, -1.9], [-1.5, 1.5], [1.9, 3.1]]) for (const [p, q, r, t] of [[u0, u1, -0.42, -0.3], [u0, u1, -deep + 0.2, -deep + 0.32], [u0, u0 + 0.12, -deep + 0.2, -0.3], [u1 - 0.12, u1, -deep + 0.2, -0.3]]) s.box(p, head - 0.07, r, q, head, t, CREAM, 't')
  // At its back the arch of the passage with its gate, a shop window on both sides.
  const gate = { c: 0, foot: floor, from: 2.05, r: 1.2, rise: 1.2 }, shops = [-1, 1].map((e) => [Math.min(e * 1.95, e * 3.25), Math.max(e * 1.95, e * 3.25), floor + 0.45, 3.2])
  pierced(s, -1.7, 1.7, floor - 0.1, head, [gate], CREAM, 0.4, PLASTER, -deep); both((e) => plain(s, Math.min(e * 1.7, e * a), Math.max(e * 1.7, e * a), floor - 0.1, head, [shops[e < 0 ? 0 : 1]], PLASTER, -deep)); shops.forEach((h, i) => { reveal(s, h, -deep, 0.15, PLASTER); glazed(s, h, -deep - 0.13, i ? LIVELY : own(903), 2, [0.8], 0.06, INK) })
  const end = -deep - 5.2; s.flat([[-1.2, floor, -deep], [1.2, floor, -deep], [1.2, floor, end], [-1.2, floor, end]], GRANITE).flat([[-1.35, floor, -deep - 0.4], [-1.35, floor, end], [-1.35, 3.6, end], [-1.35, 3.6, -deep - 0.4]], SHADED).flat([[1.35, floor, end], [1.35, floor, -deep - 0.4], [1.35, 3.6, -deep - 0.4], [1.35, 3.6, end]], SHADED).flat([[-1.35, 3.6, end], [1.35, 3.6, end], [1.35, 3.6, -deep - 0.4], [-1.35, 3.6, -deep - 0.4]], DARK); quad(s, -1.35, 1.35, floor, 3.6, end, SHADED); glazed(s, [-0.85, 0.85, floor, 2.5], end + 0.02, LIVELY, 2, [0.7], 0.07, INK)
  grille(s, -1.2, 1.2, floor + 0.05, 2.05, -deep - 0.25, small ? 0.3 : 0.14); for (const v of [floor + 0.12, 1.1, 2.02]) s.box(-1.2, v - 0.03, -deep - 0.28, 1.2, v + 0.03, -deep - 0.22, IRON, 'lr'); lantern(s, 0, 2.62, -deep - 0.25, 0.55, 1.05)
  // Two columns in front of it, half pillars at its ends; the beam over them with the name of the house.
  const r = 0.4, w = -0.5, foots = floor; both((e) => { s.box(e * 1.78 - 0.54, foots - 0.1, w - 0.54, e * 1.78 + 0.54, foots + 0.14, w + 0.54, CREAM, 'b').lathe([[0.52, foots + 0.14], [0.53, foots + 0.2], [0.5, foots + 0.28], [0.43, foots + 0.33], [r, foots + 0.42], [r, foots + 1.4], [r * 0.95, 2.4], [r * 0.85, 3.28], [r * 0.95, 3.31], [r * 0.95, 3.36], [r * 0.86, 3.4], [r * 0.86, 3.5], [r * 1.2, 3.64]], fine(20), CREAM, e * 1.78, w).box(e * 1.78 - 0.5, 3.64, w - 0.5, e * 1.78 + 0.5, head, w + 0.5, CREAM, 't'); s.box(Math.min(e * a, e * (a - 0.3)), foots - 0.1, w - 0.3, Math.max(e * a, e * (a - 0.3)), head, w + 0.3, CREAM, 't') })
  moulding(s, -a - 0.5, a + 0.5, [[0, head - 0.02], [0.07, head], [0.07, head + 0.16], [0.02, head + 0.18], [0.02, head + 0.7], [0.1, head + 0.76], [0.2, head + 0.86], [0.2, head + 0.94], [0, head + 0.98]], CREAM); write(s, 'ASOCIACION DE LA PRENSA', 0, head + 0.24, 0.022, 0.4, 0.05, INK, 0.012)
  // The bills beside it, in cases of steel.
  both((e) => { const [p, q] = [Math.min(e * 4.15, e * 7.1), Math.max(e * 4.15, e * 7.1)], v = Math.max(low(p), low(q)) + 0.55; block(s, p, q, v, 4.45, 0.2, INK); bill(s, e < 0 ? 0 : 1, p + 0.1, q - 0.1, v + 0.1, 4.35, 0.204) })
}

export function canopy(s: Shape) {
  const { half: a, foot, top, out } = CANOPY, rim = 0.11
  s.box(-a, foot, 0, a, top, out, INK, 'k'); s.box(-a - 0.04, top, 0, a + 0.04, top + 0.07, out + 0.05, ZINC, 'k'); s.box(-a - 0.04, foot - 0.05, out - 0.04, a + 0.04, foot + 0.04, out + 0.05, STEEL, 'k')
  // What it shows to the plaza, and to both sides.
  const n = FILMS.length, d = (2 * a) / n; for (let i = 0; i < n; i++) film(s, i, -a + i * d + rim / 2 + 0.02, -a + (i + 1) * d - rim / 2 - 0.02, foot + rim, top - rim, out + 0.01)
  const [x, y, z] = s.place([0, 0, 0]), turn = s.turn; both((e) => { const [px, , pz] = s.place([e * a, 0, out / 2]); s.stand(px, y, pz, turn - (e * Math.PI) / 2); film(s, e < 0 ? 0 : 3, -out / 2 + rim, out / 2 - rim, foot + rim, top - rim, 0.01); s.stand(x, y, z, turn) })
  // Under it slats and lamps, over it stays to the wall.
  if (!small) for (let u = -a + 0.3; u < a - 0.1; u += 0.6) s.box(u - 0.02, foot - 0.04, 0.05, u + 0.02, foot, out - 0.1, DARK, 'tk'); for (const [u, w] of SPOTS) s.lathe([[0.15, foot - 0.06], [0.15, foot - 0.01]], fine(12), STEEL, u, w).flat(Array.from({ length: fine(12) }, (_, i): [number, number, number] => { const t = (-i / fine(12)) * Math.PI * 2; return [u + Math.cos(t) * 0.13, foot - 0.05, w - Math.sin(t) * 0.13] }), SPARK)
  both((e) => s.bar([e * 5.9, FOOT + 1.4, 0], [e * 5.9, top + 0.04, out - 0.35], 0.05, 0.05, STEEL)); void DIM
}
