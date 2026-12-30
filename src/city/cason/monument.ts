/** The monument to Queen María Cristina where the Calle de Felipe IV parts before the Casón: eight-sided steps of white stone with a band of rose marble, a round drum with reliefs of bronze, the queen on top, a muse on a block before her, a railing of iron round them. The figures are shaped for this ride, none is a likeness of those that stand there. */
import { small } from '../../core/small'
import { coin } from '../cortes/plan'
import { fine, orb } from '../encarnacion/plan'
import { lid, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, Shape, type P3 } from '../shape'
import { inside, octagon } from '../stand'
import { write } from '../strokes'
import { fence, type Spot, type Thing } from '../thing'
import { by, QUEEN } from './places'
import { INK, IRON } from './plan'

type Ground = (x: number, z: number) => number
const MARBLE = lit(paint([0.6, 0.585, 0.54], 'stone', { rough: 0.62 })), PURE = lit(paint([0.63, 0.615, 0.57], 'plain', { rough: 0.55 })), ROSE = lit(paint([0.5, 0.235, 0.165], 'stone', { rough: 0.4 })), DARK = lit(paint([0.05, 0.047, 0.04], 'plain', { rough: 0.45, metal: 0.5 })), SUNK = lit(paint([0.36, 0.35, 0.32], 'plain', { rough: 0.7 }))
/** From the ground up: the top of the white foot, the band of rose marble, its ledge, the steps with small gables, the band of garlands, the drum with the reliefs, the mouldings over it, the cap, where the queen stands. */
export const UP = { foot: 1.75, rose: 2.35, ledge: 2.95, steps: 4.25, band: 4.85, drum: 6.15, neck: 7.05, cap: 7.5, stand: 7.85 } as const
/** How far out its flat sides lie at the foot and at the band; how thick the drum; the railing: how far out, how high; the block of the muse: half as wide, how far out, how high. */
export const FAR = { foot: 1.62, rose: 1.46 } as const, R = 0.92, RAIL = { far: 3.72, high: 1.28 } as const, BLOCK = { half: 0.56, out: 2.62, top: 3.1 } as const
/** What stands on the sides of the band, from the one to the right of the front on round it; some are bare. */
export const WORDS: string[][] = [['CONSERVATORIO', 'DE MUSICA'], ['MUSEO', 'DE PINTURAS'], [], ['CIENCIAS', 'ARTES Y OFICIOS'], ['ESTATUTO', 'DE 1834'], [], []]

function pedestal(s: Shape, y: number) {
  const { on, eight } = inside(QUEEN, y), { foot, rose, ledge, steps } = UP; on(s, 0, 0); const n = fine(28), ring = (far: number) => octagon(far)
  run(s, ring(FAR.foot), [[0.34, -0.4], [0.34, 0.3], [0.3, 0.36], [0.22, 0.38], [0.22, 0.62], [0.16, 0.72], [0.04, 0.78], [0, 0.9], [0, foot - 0.3], [0.05, foot - 0.26], [0.08, foot - 0.12], [0.02, foot - 0.04], [-0.12, foot]], MARBLE)
  run(s, ring(FAR.rose), [[0, foot - 0.02], [0, rose + 0.02]], ROSE); run(s, ring(FAR.rose), [[0, rose], [0.05, rose + 0.02], [0.07, rose + 0.14], [0.18, rose + 0.22], [0.2, rose + 0.34], [0.12, rose + 0.4], [0.02, rose + 0.46], [-0.02, ledge]], MARBLE); lid(s, ring(FAR.rose - 0.02), ledge - 0.01, MARBLE)
  // The steps: a sloping die with a small gable on each side, over it a smaller one.
  run(s, ring(1.34), [[0.04, ledge - 0.02], [0.04, ledge + 0.14], [0, ledge + 0.18], [-0.1, ledge + 0.72], [-0.02, ledge + 0.76], [-0.02, ledge + 0.84], [-0.16, ledge + 0.9], [-0.2, steps - 0.1], [-0.14, steps - 0.06], [-0.14, steps], [-0.4, steps + 0.02]], MARBLE)
  eight(s, [0, 0], 1.27, (k) => { const h = 0.44, v = ledge + 0.76; s.flat([[-h, v, 0.09], [h, v, 0.09], [0, v + 0.2, 0.09]], PURE); for (const e of [-1, 1]) s.bar([e * (h + 0.05), v + 0.01, 0.07], [0, v + 0.24, 0.07], 0.14, 0.05, MARBLE, [0, 1, 0]); if (k && !small) for (const [a, b, c, d] of [[-0.36, 0.36, 0.28, 0.31], [-0.36, 0.36, 0.6, 0.63], [-0.36, -0.33, 0.28, 0.63], [0.33, 0.36, 0.28, 0.63]]) s.box(a, ledge + c, -0.12, b, ledge + d, 0.035 - (c - 0.28) * 0.16, SUNK, 'k') })
  // The band of rose marble says what the queen founded and signed.
  eight(s, [0, 0], FAR.rose, (k) => { if (k && !small) WORDS[k - 1].forEach((line, i, all) => write(s, line, 0, foot + 0.33 - i * 0.17 + (all.length - 1) * 0.06, 0.004, 0.085, 0.014, INK, 0.004)) })
  // The band of garlands between lions' heads, the drum, what goes round over it, the cap, the round step of the queen.
  on(s, 0, 0); const { band, drum, neck, cap, stand } = UP; s.lathe([[1.12, steps - 0.02], [1.12, steps + 0.05], [1.04, steps + 0.1], [1.0, steps + 0.14], [1.0, band - 0.1], [1.08, band - 0.06], [1.1, band], [0.97, band + 0.06], [R, band + 0.1]], n, MARBLE); s.lathe([[R, band + 0.08], [R - 0.02, drum + 0.02]], n, MARBLE)
  s.lathe([[R - 0.02, drum], [R + 0.05, drum + 0.03], [R + 0.06, drum + 0.1], [R - 0.01, drum + 0.13], [R - 0.01, drum + 0.24], [R + 0.05, drum + 0.28], [R + 0.05, drum + 0.36], [R - 0.02, drum + 0.4], [R - 0.02, drum + 0.62], [R + 0.03, drum + 0.66], [R + 0.05, neck - 0.14], [R + 0.13, neck - 0.04], [1.08, neck + 0.02], [1.15, neck + 0.12], [1.17, neck + 0.3], [1.1, cap - 0.04], [0.74, cap + 0.02], [0.7, cap + 0.06], [0.7, stand - 0.06], [0.64, stand], [0.01, stand + 0.01]], n, MARBLE); s.lathe([[0.6, stand - 0.01], [0.6, stand + 0.14], [0.56, stand + 0.18], [0.01, stand + 0.19]], fine(20), DARK)
  const many = 10; for (let i = 0; i < many; i++) {
    const a = ((i + 0.5) / many) * Math.PI * 2, next = a + (Math.PI * 2) / many, p = (t: number, r: number, v: number): P3 => [Math.sin(t) * r, v, Math.cos(t) * r]; const [u, , w] = p(a, 1.03, 0); orb(s, u, steps + 0.27, w, 0.115, PURE); if (small) continue
    s.tube(Array.from({ length: 6 }, (_, k) => { const t = k / 5; return p(a + (next - a) * t, 1.05, steps + 0.42 - Math.sin(t * Math.PI) * 0.2) }), [0.03, 0.055, 0.07, 0.07, 0.055, 0.03], PURE, 6)
  }
  if (!small) for (const [v, r, gap, size] of [[drum + 0.32, R + 0.05, 40, 0.032], [neck - 0.1, R + 0.09, 46, 0.03]] as const) for (let i = 0; i < gap; i++) { const a = (i / gap) * Math.PI * 2; s.box(Math.sin(a) * r - size, v - size, Math.cos(a) * r - size, Math.sin(a) * r + size, v + size, Math.cos(a) * r + size, PURE) }
  // The tablet with her name, before the drum; the block of the muse before the steps.
  s.box(-0.46, band - 0.02, R - 0.2, 0.46, drum + 0.42, R + 0.07, PURE, 'k'); s.box(-0.5, band - 0.02, R - 0.2, 0.5, band + 0.08, R + 0.11, PURE, 'k'); for (const [line, v, h] of [['A', 5.92, 0.12], ['MARIA CRISTINA', 5.7, 0.092], ['DE', 5.52, 0.09], ['BORBON', 5.32, 0.1], ['ESPAÑA RECONOCIDA', 5.14, 0.07]] as const) write(s, line, 0, v, R + 0.072, h, 0.015, INK, 0.005)
  const { half, out, top } = BLOCK, w0 = 1.2; s.box(-half - 0.12, -0.4, w0, half + 0.12, 0.42, out + 0.14, MARBLE, 'kb').box(-half - 0.05, 0.42, w0, half + 0.05, 0.56, out + 0.06, MARBLE, 'k').box(-half, 0.56, w0, half, top - 0.32, out, MARBLE, 'k').box(-half - 0.06, top - 0.32, w0, half + 0.06, top - 0.22, out + 0.06, MARBLE, 'k').box(-half - 0.12, top - 0.22, w0, half + 0.12, top - 0.06, out + 0.12, MARBLE, 'k').box(-half - 0.04, top - 0.06, w0, half + 0.04, top, out + 0.04, MARBLE, 'k')
  if (!small) for (const [a, b, c, d] of [[-0.4, 0.4, 0.8, 0.84], [-0.4, 0.4, 2.42, 2.46], [-0.4, -0.36, 0.84, 2.42], [0.36, 0.4, 0.84, 2.42]]) s.box(a, c, out - 0.05, b, d, out + 0.02, PURE, 'k')
}
/** The railing: a post with a ball at every corner, between them bars with hearts of iron between two bands of rings, spears on top. */
function railing(s: Shape, y: number) {
  const { eight, on } = inside(QUEEN, y), { far, high } = RAIL, half = far * Math.tan(Math.PI / 8), curb = paint([0.36, 0.352, 0.335], 'stone', { rough: 0.84 }); on(s, 0, 0); run(s, octagon(far), [[0.17, -0.4], [0.17, 0.1], [0.14, 0.13], [-0.14, 0.13], [-0.17, 0.1], [-0.17, -0.4]], curb)
  eight(s, [0, 0], far, () => {
    s.lathe([[0.1, 0.12], [0.1, 0.24], [0.065, 0.28], [0.055, 0.4], [0.055, high - 0.12], [0.085, high - 0.08], [0.085, high + 0.02], [0.045, high + 0.06], [0.05, high + 0.18]], small ? 6 : 10, IRON, -half, 0); orb(s, -half, high + 0.14, 0, 0.1, IRON); if (!small) orb(s, -half, high + 0.32, 0, 0.045, IRON)
    const v0 = 0.2, [low, up] = [0.42, high - 0.22]; for (const v of [v0, low, up, high]) s.bar([-half, v, 0], [half, v, 0], 0.035, 0.024, IRON)
    const n = small ? 8 : 15, step = (2 * half) / n; for (let i = 0; i < n; i++) {
      const u = -half + (i + 0.5) * step; if (i) s.box(u - step / 2 - 0.009, v0, -0.009, u - step / 2 + 0.009, high + 0.13, 0.009, IRON, 'b'); if (small) continue
      s.bar([u - step / 2, high + 0.13, 0], [u - step / 2, high + 0.2, 0], 0.03, 0.008, IRON); for (const [a, b] of [[v0, low], [up, high]]) for (const e of [-1, 1]) s.bar([u - step / 2, e < 0 ? a : b, 0], [u + step / 2, e < 0 ? b : a, 0], 0.012, 0.012, IRON); for (const v of [(v0 + low) / 2, (up + high) / 2]) coin(s, u, v, 0.008, 0.035, IRON, 6)
      // A heart: two scrolls that meet at its foot.
      for (const e of [-1, 1]) s.tube([[u, low + 0.03, 0], [u + e * step * 0.36, low + (up - low) * 0.42, 0], [u + e * step * 0.38, low + (up - low) * 0.72, 0], [u + e * step * 0.18, up - 0.06, 0], [u + e * step * 0.06, low + (up - low) * 0.68, 0]], 0.0085, IRON, 4)
    }
  })
}
const corners = octagon(RAIL.far).map((p): Spot => by(...p)), carved = (y: number): Figure[] => {
  const put = (name: Figure['name'], u: number, v: number, w: number, a: number, size: number, of: Figure['of']): Figure => { const [x, z] = by(u * Math.cos(a) + w * Math.sin(a), w * Math.cos(a) - u * Math.sin(a)); return { name, x, y: y + v, z, turn: QUEEN.turn - a, size, of, lit: true } }
  return [put('cristina', 0, UP.stand + 0.17, 0, 0, 1, 'umber'), put('musica', 0, BLOCK.top, 1.98, 0, 1, 'cream'), ...[-1.5, 1.5, Math.PI].map((a) => put('escena', 0, UP.band + 0.12, R - 0.02, a, 1, 'umber')), put('royal', 0, UP.drum + 0.3, R + 0.1, 0, 0.36, 'cream')]
}
export const monument: Thing = {
  name: 'monument to María Cristina', holes: [], posts: fence(corners, 0.34, true), room: fence(corners, 0.9, true), lamps: [[0, 3.1], [-2.7, -1.5], [2.7, -1.5]].map(([u, w]) => { const [x, z] = by(u, w); return { x, z, high: 0.7, power: 0.42, reach: 9, tone: [1, 0.86, 0.66] } }),
  build(s, ground) { const y = ground(...by(0, 0)); pedestal(s, y); railing(s, Math.min(...corners.map((p) => ground(...p)))); s.stand(0, 0, 0) },
  figures: (ground: Ground) => carved(ground(...by(0, 0))),
}
