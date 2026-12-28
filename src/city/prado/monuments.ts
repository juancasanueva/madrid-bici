/** The three painters before the fronts of the Prado Museum: Velázquez in his armchair before the portico, Goya over the people of his pictures and his Maja before the northern front, Murillo with his hat on a pillar before the southern one. Their pedestals; the figures are shaped in tools/figures/museo.py. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { grown, lid, run } from '../espana/mould'
import { lit } from '../mayor/arcades'
import { paint, type Paint, type Shape } from '../shape'
import { band, letter, write } from '../strokes'
import { fence, turned, type Spot, type Thing } from '../thing'
import { GOYA, MURILLO, MUSEUM, VELAZQUEZ } from './places'

type Ground = (x: number, z: number) => number
const GRANITE = lit(paint([0.13, 0.132, 0.132], 'stone', { rough: 0.82 })), MARBLE = lit(paint([0.43, 0.415, 0.385], 'stone', { rough: 0.6 })), PALE = lit(paint([0.4, 0.37, 0.315], 'stone', { rough: 0.72 })), CUT = lit(paint([0.15, 0.14, 0.12], 'stone', { rough: 0.85 })), CHALK = lit(paint([0.5, 0.485, 0.45], 'stone', { rough: 0.85 })), LEAD = paint([0.05, 0.05, 0.048], 'plain', { rough: 0.6, metal: 0.3 })
const SOUTHWARD = MUSEUM.turn - Math.PI / 2

/** A rectangle about a place, half as wide and half as deep as told, against the clock from above. */
export const plan = (u: number, w: number, at = 0): Spot[] => [[-u, at + w], [u, at + w], [u, at - w], [-u, at - w]]
/** One storey of a pedestal: goes up along `form`, closed on top. */
export function tier(s: Shape, line: Spot[], form: readonly (readonly [number, number])[], what: Paint) { run(s, line, form, what); const [o, v] = form[form.length - 1]; lid(s, grown(line, o), v, what) }

/** Where each stands, which way the front of its pedestal looks and its figure, how far it reaches on the ground, how high its figure stands over it. */
export const PAINTERS = {
  velazquez: { at: VELAZQUEZ, turn: MUSEUM.turn, half: [1.5, 1.75], top: 2.16 }, goya: { at: GOYA, turn: SOUTHWARD, half: [1.32, 1.42], top: 5.68 }, murillo: { at: MURILLO, turn: MUSEUM.turn, half: [2.9, 2.9], top: 5.24 },
} as const
/** On Goya's: the socle's height, how far behind its middle the carved block stands, how far before it the Maja lies. */
const SOCLE = 2.56, BEHIND = -0.42, BEFORE = 0.68

function velazquez(s: Shape) {
  // Two steps of granite with worn edges, a foot of marble that runs up in a hollow, the block with four horns.
  tier(s, plan(1.5, 1.75), [[0, -0.6], [0, 0.42], [-0.03, 0.46], [-0.2, 0.52], [-0.22, 0.54], [-0.22, 0.7], [-0.25, 0.74]], GRANITE)
  tier(s, plan(1.12, 1.36), [[0, 0.72], [0, 0.96], [0.03, 0.98], [0.03, 1.02], [-0.02, 1.08], [-0.1, 1.13], [-0.16, 1.2], [-0.19, 1.3], [-0.2, 1.36], [-0.24, 2.1], [-0.24, 2.16]], MARBLE)
  for (const a of [-1, 1]) for (const b of [-1, 1]) tier(s, plan(0.12, 0.12).map(([u, w]): Spot => [u + a * 0.8, w + b * 1.04]), [[0, 1.42], [0.02, 1.9], [0.02, 2.24], [-0.02, 2.3], [-0.06, 2.32]], MARBLE)
  // The tablet with his name, a scroll over it and one under it.
  const w = 1.175; s.box(-0.52, 1.62, w - 0.1, 0.52, 1.86, w, MARBLE, 'k'); write(s, 'VELAZQUEZ', 0, 1.665, w, 0.15, 0.022, CUT, 0.004)
  if (!small) for (const [y, d] of [[1.93, 1], [1.55, -1]] as const) for (const e of [-1, 1]) { const line = Array.from({ length: 15 }, (_, i): Spot => { const t = i / 14, a = t * 7.5, r = 0.075 * (1 - t * 0.75); return [e * (0.36 - Math.sin(a) * r - t * 0.0), y + d * (0.02 - Math.cos(a) * r)] }); for (const l of [line, [[e * 0.36, y - d * 0.055], [e * 0.2, y - d * 0.02], [0, y + d * 0.045]] as Spot[]]) { const pairs = band(l, 0.026); for (let i = 0; i + 1 < pairs.length; i++) { const [[a, b], [c, f]] = [pairs[i], pairs[i + 1]]; s.flat([[...b, w - 0.03], [...f, w - 0.03], [...c, w - 0.03], [...a, w - 0.03]] as [number, number, number][], CUT, true) } } }
}
function goya(s: Shape) {
  tier(s, plan(1.32, 1.42), [[0, -0.8], [0, 0.84], [-0.02, 0.86]], GRANITE)
  tier(s, plan(1.18, 1.28), [[0, 0.84], [0, 1.12], [-0.03, 1.16], [-0.1, 1.2], [-0.12, 1.24]], MARBLE); tier(s, plan(1.06, 1.14), [[0, 1.22], [0, SOCLE - 0.02], [-0.02, SOCLE]], MARBLE)
  if (!small) for (const [v, us] of [[0.42, [-0.52, 0.52]], [0.0, [0]]] as const) { for (const u of us) s.box(u - 0.006, v, 1.42, u + 0.006, v + 0.42, 1.4215, CUT, 'klrtb'); s.box(-1.32, v - 0.006, 1.42, 1.32, v + 0.006, 1.4215, CUT, 'klrtb') }
  const line = plan(0.6, 0.6, BEHIND), foot = SOCLE + 2.44
  tier(s, line, [[0.02, foot - 0.06], [0.08, foot], [0.08, foot + 0.05], [0, foot + 0.12], [-0.02, foot + 0.5], [0.0, foot + 0.54], [-0.03, foot + 0.62], [-0.07, foot + 0.65]], MARBLE)
  write(s, 'GOYA', 0, foot + 0.21, BEHIND + 0.6, 0.2, 0.036, LEAD, 0.006); write(s, '1902', 0, foot + 0.21, BEHIND - 0.6, 0.2, 0.036, LEAD, 0.006, true)
  letter(s, '1828', 0.2, 0.036, LEAD, (a, b) => [-0.606, foot + 0.21 + b, BEHIND + 0.05 + a])
}
function murillo(s: Shape) {
  tier(s, plan(3.6, 3.6), [[0, -1], [0, 0.09], [-0.02, 0.1]], CHALK); tier(s, plan(2.9, 2.9), [[0, -1], [0, 0.17], [-0.36, 0.17], [-0.36, 0.34], [-0.72, 0.34], [-0.72, 0.51], [-1, 0.51]], PALE)
  tier(s, plan(1.4, 1.4), [[0, 0.5], [0, 0.92], [-0.05, 0.94], [-0.05, 1.5], [-0.02, 1.54], [-0.02, 1.62], [-0.1, 1.68], [-0.14, 1.78], [-0.24, 1.84], [-0.3, 1.94], [-0.32, 2.0]], PALE)
  tier(s, plan(1.05, 1.05), [[0.03, 1.98], [0, 2.02], [-0.03, 4.42], [0.03, 4.46], [0.03, 4.54], [0.0, 4.56], [0.02, 4.72], [0.1, 4.8], [0.24, 4.9], [0.27, 4.92], [0.27, 5.08], [0.3, 5.1], [0.3, 5.18], [0.24, 5.22], [-0.2, 5.25]], PALE)
  if (!small) { for (const e of [0, 1, 2, 3]) { const [x, z] = MURILLO; s.stand(x, s.place([0, 0, 0])[1], z, MUSEUM.turn - (e * Math.PI) / 2); for (let u = -1.22; u < 1.23; u += 0.11) s.box(u - 0.032, 4.8, 1.05, u + 0.032, 4.88, 1.2, PALE, 'kt') } s.stand(MURILLO[0], s.place([0, 0, 0])[1], MURILLO[1], MUSEUM.turn) }
  // His name over a wreath of laurel.
  const w = 1.045, n = small ? 10 : 22; write(s, 'MURILLO', 0, 3.86, w, 0.19, 0.034, CUT, 0.004)
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.07, c = Math.cos(a), d = Math.sin(a), t = a + (c < 0 ? -1 : 1) * 2.2; for (const r of [0.36, 0.44]) s.bar([c * r, 3.2 + d * r, w - 0.02], [c * r + Math.cos(t) * 0.11, 3.2 + d * r + Math.sin(t) * 0.11, w + 0.022], 0.055, 0.02, PALE, [0, 0, 1], true) }
}

const corners = ({ at: [x, z], turn, half: [u, w] }: (typeof PAINTERS)[keyof typeof PAINTERS]) => plan(u, w).map((p) => turned({ x, z, turn }, ...p)), all = Object.values(PAINTERS)
export const painters: Thing = {
  name: 'the painters before the Prado Museum', holes: [],
  posts: all.flatMap((p) => fence(corners(p), 0.4, true)), shut: all.map(corners), room: all.map(({ at: [x, z], half }) => ({ x, z, r: half[1] + 1.2 })),
  // Two lamps in the ground before each of them.
  lamps: all.flatMap(({ at: [x, z], turn, half, top }) => [-1, 1].map((e): Lamp => { const [a, b] = turned({ x, z, turn }, e * half[0] * 0.9, half[1] + 1.1); return { x: a, z: b, high: Math.min(top * 0.4, 1.7), power: 0.42, reach: 8, tone: [1, 0.87, 0.68] } })),
  build(s, ground) {
    const stand = ({ at: [x, z], turn }: { at: Spot; turn: number }) => s.stand(x, ground(x, z), z, turn)
    stand(PAINTERS.velazquez); velazquez(s); stand(PAINTERS.goya); goya(s); stand(PAINTERS.murillo); murillo(s); s.stand(0, 0, 0)
  },
  figures(ground: Ground) {
    const { velazquez: v, goya: g, murillo: m } = PAINTERS, put = (name: 'velaz' | 'goya' | 'murillo' | 'maja' | 'dreams', p: { at: Spot; turn: number }, high: number, w: number, of: 'umber' | 'patina' | 'white' | 'marble', more = 0) => { const [x, z] = turned({ x: p.at[0], z: p.at[1], turn: p.turn }, 0, w); return { name, x, z, y: ground(...p.at) + high, turn: p.turn + more, of, lit: true as const } }
    return [put('velaz', v, v.top + 0.12, -0.17, 'umber'), put('dreams', g, SOCLE - 0.01, BEHIND, 'marble'), put('maja', g, SOCLE + 0.05, BEFORE, 'white'), put('goya', g, g.top + 0.07, BEHIND, 'umber'), put('murillo', m, m.top + 0.07, 0, 'patina', -0.6)]
  },
}
