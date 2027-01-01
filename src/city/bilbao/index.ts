/** The Banco de Bilbao on the corner of the Calle de Alcalá and the Calle de Sevilla. */
import type { Lamp } from '../../light/lamps'
import type { Flag } from '../flag'
import type { Figure, Stuff } from '../oriente/figures'
import { region } from '../row'
import { Shape } from '../shape'
import type { Halo, Thing } from '../thing'
import { walled } from '../villa'
import { about, type Round } from '../wound'
import { LANTERN, lanterns, MASTS, poles, STEM, stems } from './lamps'
import { BILBAO, CUT, FRONT, WING } from './places'
import { afresh, AXES, BASE, bent, carved, HALF, LEFT, OUT, PAVILIONS, RIGHT } from './plan'
import { middle, pavilion, SIDE, wing } from './street'
import { towers } from './towers'
import { colonnade, flanks, front, grid, seam } from './upper'

type Tone = [number, number, number]
const WARM: Tone = [1, 0.8, 0.54], MILD: Tone = [1, 0.88, 0.68]
/** What the carvings are made of: the teams of bronze, the heads of the columns gilt, all else of stone. */
const OF: Partial<Record<Figure['name'], Stuff>> = { corcel_a: 'umber', corcel_b: 'umber', carro: 'umber', auriga: 'umber', ionic: 'tarnished' }
let list: Figure[] = []
function build(s: Shape) {
  carved.list = []; afresh()
  bent(s, FRONT, (f) => { middle(f); colonnade(f); poles(f) }); for (const c of PAVILIONS) bent(s, FRONT, (f) => { pavilion(f); front(f); flanks(f, -HALF, HALF, 0.85); stems(f) }, c, OUT); bent(s, WING, (f) => { seam(f); wing(f); grid(f); flanks(f, LEFT, RIGHT, 0.65); lanterns(f) }); towers(s); s.stand(0, 0, 0)
  list = carved.list.map((f): Figure => ({ ...f, of: OF[f.name] ?? 'chalk', lit: f.y > BASE + 9 ? 'ledge' : true }))
}
const lamp = (round: Round, u: number, w: number, high: number, power: number, reach: number, tone = WARM): Lamp => { const [x, z] = about(round, u, w); return { x, z, high, power, reach, tone } }
const halo = (round: Round, u: number, v: number, w: number, r: number, tone = MILD): Halo => { const [x, z] = about(round, u, w); return { x, y: BASE + v, z, r, tone } }
/** A flag at the tip of a pole that leans out over the street. */
const flag = (u: number, cloth?: Flag['cloth']): Flag => { const [x, z] = about(FRONT, u, MASTS.to[1]); return { x, y: BASE + MASTS.to[0] - 0.1, z, way: [-0.96, 0.28], long: 2.1, cloth } }

export const bank: Thing = {
  name: 'Banco de Bilbao', holes: [], posts: [], room: walled(BILBAO, CUT), build, figures: () => { if (!list.length) build(new Shape()); return list },
  lamps: [...[-SIDE.c, 0, SIDE.c].map((u) => lamp(FRONT, u, 1.6, 4.2, 0.45, 13)), ...PAVILIONS.map((u) => lamp(FRONT, u, 1.8, 4.2, 0.35, 12)), ...[AXES[1], AXES[5]].map((u) => lamp(WING, u, 1.6, 4, 0.4, 13))],
  halos: [...PAVILIONS.flatMap((c) => [-1, 1].flatMap((e) => STEM.globes.map(([u, v]) => halo(FRONT, c + e * STEM.u + u, v, STEM.w + OUT, 0.5)))), ...LANTERN.wing.map((u) => halo(WING, u, LANTERN.v - 0.3, LANTERN.w, 0.45, WARM))],
  flags: () => [flag(MASTS.at[0]), flag(MASTS.at[1], region)],
}
export const bilbao: Thing[] = [bank]
