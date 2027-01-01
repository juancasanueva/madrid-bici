/** What gives light on the Banco de Bilbao, and its flags: gilt stems with three white globes on the parapet of the long balcony, lanterns of iron at the corners, two poles that lean out over the street. */
import { small } from '../../core/small'
import { lantern } from '../mayor/arcades'
import { mast } from '../row/plan'
import type { Shape } from '../shape'
import { both, fine, GILT, GLOBE, IRON, LEDGE, RINGS } from './plan'

/** On each pavilion, from its middle: how far to both sides, how far out; where the globes hang, how large they are. */
export const STEM = { u: 3.55, w: LEDGE.front - 0.22, globes: [[-0.52, 12.2], [0.52, 12.2], [0, 12.95]], r: 0.2 } as const
/** The lanterns on the Calle de Sevilla, from the middle of its wall; those by the great door. */
export const LANTERN = { wing: [-9.08, 8.92], v: 4.5, w: 0.62 } as const
/** The poles: where on the curve, from the balcony up and out. */
export const MASTS = { at: [-2.015, 2.015], from: [RINGS, 0.3], to: [14.3, 2.3] } as const

const globe = (s: Shape, u: number, v: number, w: number, r: number) => s.lathe(Array.from({ length: 7 }, (_, k) => { const q = -Math.PI / 2 + (k / 6) * Math.PI; return [Math.max(Math.cos(q) * r, 0), v + Math.sin(q) * r] as const }), fine(12), GLOBE, u, w)
function stem(s: Shape, u: number, w: number) {
  const v = RINGS + 0.02, { globes, r } = STEM
  s.lathe([[0.24, v], [0.24, v + 0.08], [0.15, v + 0.16], [0.18, v + 0.34], [0.09, v + 0.5], [0.07, v + 0.62], [0.1, v + 0.9], [0.12, v + 1.06], [0.06, v + 1.2], [0.05, v + 1.5], [0.11, v + 1.58], [0.05, v + 1.68], [0.04, v + 2.3], [0.13, v + 2.44], [0.13, v + 2.5]], fine(10), GILT, u, w)
  both((e) => s.tube(small ? [[u, v + 1.3, w], [u + e * 0.52, 12.2 - r, w]] : [[u, v + 1.36, w], [u + e * 0.2, v + 1.14, w], [u + e * 0.46, v + 1.28, w], [u + e * 0.52, 12.2 - r - 0.02, w]], 0.035, GILT, 5).lathe([[0.03, 12.2 - r - 0.1], [0.12, 12.2 - r + 0.02], [0.13, 12.2 - r + 0.07]], 6, GILT, u + e * 0.52, w))
  for (const [x, y] of globes) globe(s, u + x, y, w, r)
}
export const stems = (s: Shape) => both((e) => stem(s, e * STEM.u, STEM.w))
/** A lantern on an arm that stands out from a pier. */
export function lanterns(s: Shape) { for (const u of LANTERN.wing) { const { v, w } = LANTERN; s.box(u - 0.08, v - 1, 0.06, u + 0.08, v - 0.3, 0.13, IRON, 'k').tube([[u, v - 0.9, 0.12], [u, v - 1, w * 0.55], [u, v - 0.8, w], [u, v - 0.55, w]], 0.028, IRON, 4); lantern(s, u, v, w, 0, 1.3) } }
export const poles = (s: Shape) => { for (const u of MASTS.at) mast(s, u, MASTS.from, MASTS.to, IRON) }
