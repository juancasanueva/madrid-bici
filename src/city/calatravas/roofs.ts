/** What stands behind the front: the nave with its own cornice and beasts over the wings, its roof of tiles, the plain walls to the neighbours. */
import { small } from '../../core/small'
import { quad } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { framed, glazed, plain, reveal } from '../oriente/opera/plan'
import type { Paint, Shape } from '../shape'
import type { Spot } from '../thing'
import { chimney, ridged, tiled } from '../villa/brickwork'
import { BLOCK, HOUSES } from './places'
import { block, brow, CLAY, CORNICE, CREAMY, crowned, DARKER, GRANITE, on, pinnacle, RED, SLATE, wall, YARD } from './plan'
import { crest } from './wings'

/** The upper wall of the nave: its frieze, its cornice, the ridge of its roof. */
const HIGH = { frieze: 13.3, cornice: [13.72, 14.4] as const, ridge: 17.4 }, W = -5

/** One stretch of the nave over a wing: small windows under little cornices, the beasts on its edge. */
function stretch(s: Shape, u0: number, u1: number, lights: number[], ends: string, sections: [number, number, number][], points: number[]) {
  const holes = lights.map((u) => [u - 0.5, u + 0.5, 11.55, 12.3]); on(s, 0, W); plain(s, u0, u1, CORNICE[1] - 0.6, HIGH.frieze - 0.1, holes, RED)
  holes.forEach((h, i) => { reveal(s, h, 0, 0.3, GRANITE); glazed(s, h, -0.26, own(47, i + u0), 2, [], 0.05); framed(s, h, 0, 0.16, 0.08, GRANITE); block(s, h[0] - 0.42, h[1] + 0.42, 12.86, 13.02, 0.2, CLAY); block(s, h[0] - 0.36, h[1] + 0.36, 12.74, 12.86, 0.1, CLAY) })
  crowned(s, u0, u1, HIGH.frieze, HIGH.cornice, { ends, out: 0.48 }); for (const [a, b, k] of sections) crest(s, a, b, HIGH.cornice[1] + 0.03, 0.08, k, 0.88); for (const u of points) { pinnacle(s, u, HIGH.cornice[1] + 0.03, 0.1, 0.9, DARKER); if (!small) brow(s, u - 0.45, u + 0.45, HIGH.cornice, 0.1, { out: 0.48 }) }
}
/** A buttress that leans on it over the roof of the wing, slate on its back. */
function stay(s: Shape, u: number) {
  on(s, 0, 0); const [a, b, low, high] = [u - 0.55, u + 0.55, CORNICE[1] - 0.2, 12.7], foot = -2.4
  s.flat([[a, low + 0.7, foot], [b, low + 0.7, foot], [b, high, W], [a, high, W]], SLATE); quad(s, a, b, low, low + 0.7, foot, CREAMY); s.flat([[b, low, foot], [b, low, W], [b, high, W], [b, low + 0.7, foot]], CREAMY).flat([[a, low, W], [a, low, foot], [a, low + 0.7, foot], [a, high, W]], CREAMY)
}
/** Plain walls of one part to the yards behind, all but those left out. */
function yard(s: Shape, ring: Spot[], from: number, to: number, skip: number[], what: Paint = YARD) {
  ring.forEach((a, i) => { if (skip.includes(i)) return; const b = ring[(i + 1) % ring.length], long = wall(s, b, a), many = Math.floor(long / 4.2); quad(s, 0, long, from, to, 0, what); if (small) return
    for (let k = 0; k < many; k++) { const c = ((k + 0.5) * long) / many, h = [c - 0.45, c + 0.45, to - 2.6, to - 1.2]; glazed(s, h, 0.012, own(53 + i, k), 2, [0.5], 0.05); framed(s, h, 0, 0.1, 0.05, CREAMY) } })
}
export function roofs(s: Shape) {
  stretch(s, -13.9, -BLOCK.half, [-10.6], 'l', [[-13.2, -7.6, 1.0]], [-13.56]); stretch(s, BLOCK.half, 17.9, [9.9, 15.6], 'r', [[7.6, 12.5, 0.84], [13.4, 17.2, 0.62]], [12.95, 17.55]); stay(s, 13); stay(s, 17.35)
  // The roofs of the wings lean on the nave; the one of the nave runs under the block of the dome.
  on(s, 0, 0); for (const [a, b] of [[-14, -6.2], [6.2, 22.9]]) tiled(s, [a, CORNICE[1] - 0.05, -0.1], [b, CORNICE[1] - 0.05, -0.1], [b, 11.1, W], [a, 11.1, W])
  const [back, eaves] = [-21.4, HIGH.cornice[1] + 0.05]; for (const [a, b, e] of [[-13.8, -BLOCK.half, [0.05, 0]], [BLOCK.half, 17.9, [0, 0.05]]] as [number, number, number[]][]) ridged(s, [a, back, b, W], eaves, HIGH.ridge, 'u', 0.05, e); ridged(s, [-7.3, back - 0.3, 7.3, -10], eaves - 0.2, HIGH.ridge, 'w', 0.3, [0.2, 0])
  // Its gables over the neighbours.
  for (const [a, b] of [[[-13.7, -19.7], [-13.9, W]], [[17.9, W], [17.9, back]]] as [Spot, Spot][]) { const long = wall(s, a, b); s.flat([[0, 8, 0], [long, 8, 0], [long, eaves, 0], [long / 2, HIGH.ridge - 0.1, 0], [0, eaves, 0]], YARD) }
  yard(s, HOUSES.nave.ring, 7.5, eaves, [0, 1, 4]); yard(s, HOUSES.back.ring, -3, HOUSES.back.eaves, [0]); yard(s, HOUSES.east.ring, -3, HOUSES.east.eaves, [0, 2, 3])
  for (const [a, b, w, up] of [[-13.9, -6.2, 0, 1], [6.2, 22.9, 0, 0]]) { const long = up ? wall(s, [a, -5], [a - 0.1, w]) : wall(s, [b, w], [b, -5]); s.flat(up ? [[0, -1.5, 0], [long, -1.5, 0], [long, CORNICE[1], 0], [0, 11.1, 0]] : [[0, -3, 0], [long, -3, 0], [long, 11.1, 0], [0, CORNICE[1], 0]], YARD) }
  on(s, 0, 0); tiled(s, [23.1, 8.55, W], [23.1, 8.55, back], [17.9, 10.2, back], [17.9, 10.2, W]); tiled(s, [23, 7.95, -28.4], [-7.4, 7.95, -29.2], [-7.4, 10.4, back], [23, 10.4, back]); if (!small) { chimney(s, 20.6, -14, 9.2, 1.5); chimney(s, 9, -24.6, 9, 1.4) }
}
