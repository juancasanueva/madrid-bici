/** The monument to Antonio Cánovas del Castillo before the porch of the Senate, of 1901: over two rings of granite with great scrolls a pedestal of pale stone with four volutes, on its steps figures of bronze, behind them a column as thick as a man is tall that carries the statesman. It looks along the front, towards the Calle de Bailén. */
import { small } from '../../core/small'
import { Carver } from '../cibeles/masonry'
import { coin, teeth } from '../cortes/plan'
import { fine } from '../encarnacion/plan'
import { bracket } from '../espana/houses/plan'
import { lid, run, slab } from '../espana/mould'
import { BOX, clipped, cone, hedge, YEW } from '../leafy'
import { lit } from '../mayor/arcades'
import type { Figure } from '../oriente/figures'
import { paint, Shape, type P3 } from '../shape'
import { letter, write } from '../strokes'
import type { Spot, Thing } from '../thing'
import { at, BED } from './places'
import { INK, on } from './plan'

type Ground = (x: number, z: number) => number
const GREY = lit(paint([0.37, 0.365, 0.345], 'stone', { rough: 0.8 })), BLOCKS = lit(paint([0.335, 0.33, 0.315], 'blocks', { rough: 0.84 })), PALE = lit(paint([0.51, 0.435, 0.31], 'stone', { rough: 0.8 })), WHITE = lit(paint([0.66, 0.65, 0.615], 'plain', { rough: 0.5 })), BRONZE = paint([0.075, 0.07, 0.055], 'plain', { rough: 0.5, metal: 0.6 }), GILT = paint([0.4, 0.27, 0.09], 'plain', { rough: 0.5, metal: 0.5 })
/** The rings of granite and how high they go; the pedestal, its cornice; the step the figures sit on; the column with its band of letters, its flutes, its head; the statesman's foot. */
export const RINGS = { outer: 4.3, low: 0.74, inner: 3.2, high: 1.72 } as const, DIE = { foot: 2.28, plinth: 2.95, top: 4.72, cornice: 5.12 } as const, STEP = { half: 0.78, out: 1.86, top: 6.62 } as const, SHAFT = { r: 0.74, foot: 5.95, band: [9.85, 10.35], flutes: 11.3, top: 11.86, stand: 11.98 } as const
/** Cones and balls of yew and box about it, on the ground and between the rings: angle, how far out. */
const CONES: Spot[] = Array.from({ length: 8 }, (_, i): Spot => [(i + 0.5) / 8, 5.15]), INNER: Spot[] = Array.from({ length: 10 }, (_, i): Spot => [(i + 0.5) / 10, 3.75]), BALLS: Spot[] = Array.from({ length: 8 }, (_, i): Spot => [i / 8, 5.25])
/** The outline of the pedestal: a wide front and back that stand out, sides cut slantwise. */
const PLAN: Spot[] = [[-1.07, 2.05], [1.07, 2.05], [1.07, 1.5], [1.62, 1], [1.62, -1], [1.07, -1.5], [1.07, -2.05], [-1.07, -2.05], [-1.07, -1.5], [-1.62, -1], [-1.62, 1], [-1.07, 1.5]]
const TEXT = ['VICTIMA DEL ANARQUISMO', 'MURIO ASESINADO EN SANTA AGUEDA', 'EL 8 DE AGOSTO DE 1897', 'SIENDO', 'PRESIDENTE DEL CONSEJO DE MINISTROS', 'POR SUS TALENTOS Y PATRIOTISMO', 'MERECIO EL RESPETO', 'DE SUS CONTEMPORANEOS']
const carved = new Carver(), middle = at(BED.u, BED.w), polar = ([t, r]: Spot): Spot => at(BED.u + Math.sin(t * Math.PI * 2) * r, BED.w + Math.cos(t * Math.PI * 2) * r)
/** From here on is built about its middle: w to its front, turned by so much to its right. */
const about = (s: Shape, y: number, turn = 0) => on(s, BED.u, BED.w, turn - Math.PI / 2, y)

function rings(s: Shape, y: number) {
  about(s, y); const n = small ? 20 : 40, { outer, low, inner, high } = RINGS
  s.lathe([[outer + 0.12, -0.5], [outer + 0.12, 0.34], [outer + 0.02, 0.38], [outer, 0.4], [outer, low - 0.05], [outer - 0.05, low], [outer - 0.42, low], [outer - 0.42, low - 0.22]], n, GREY); s.lathe([[inner, low - 0.3], [inner, high - 0.24]], n, BLOCKS); s.lathe([[inner, high - 0.24], [inner + 0.09, high - 0.22], [inner + 0.09, high - 0.04], [inner + 0.02, high], [2.1, DIE.foot]], n, GREY); s.lathe([[outer - 0.4, low - 0.14], [inner, low - 0.12]], n, SOIL)
  // Scrolls of granite between the two, a shield under each.
  const many = 10; for (let i = 0; i < many; i++) { about(s, y, (i / many) * Math.PI * 2); const w = inner - 0.02, half = 0.29; slab(s, ([[0, 0.5], [0.82, 0.5], [0.8, 0.78], [0.64, 0.86], [0.58, 1.12], [0.66, 1.34], [0.86, 1.46], [0.92, 1.62], [0.84, 1.78], [0.64, 1.84], [0, 1.84]] as Spot[]).map(([a, v]): Spot => [w + a, v]), -half, half, GREY, true, 'k'); if (small) continue
    for (const e of [-1, 1]) { s.flat(Array.from({ length: 10 }, (_, k): P3 => { const a = (e * k * Math.PI) / 5; return [e * (half + 0.02), 1.62 + Math.sin(a) * 0.15, w + 0.68 - Math.cos(a) * 0.15] }), GREY, true) }
    bracket(s, 0, 1.36, 0.24, 0.42, 0.78 + w, GREY) }
}
const SOIL = paint([0.06, 0.045, 0.03], 'plain', { rough: 0.95 })

function pedestal(s: Shape, y: number) {
  about(s, y); const { foot, plinth, top, cornice } = DIE; run(s, PLAN, [[0.1, foot - 0.3], [0.1, plinth - 0.12], [0.02, plinth]], GREY); run(s, PLAN, [[0, plinth - 0.02], [0, top]], PALE)
  run(s, PLAN, [[0, top - 0.28], [0.05, top - 0.26], [0.05, top - 0.12], [0.11, top - 0.06], [0.12, top + 0.06], [0.22, top + 0.14], [0.24, cornice - 0.06], [0.02, cornice]], PALE); lid(s, PLAN, cornice - 0.01, PALE)
  // Volutes at the four corners, like the arms of a bench.
  for (const a of [0.86, Math.PI - 0.86, Math.PI + 0.86, -0.86]) {
    about(s, y, a); const arm: Spot[] = [[1.2, foot - 0.3], [2.86, foot - 0.3], [2.86, 2.72], [2.98, 2.8], [3.02, 3.06], [2.92, 3.3], [2.7, 3.4], [2.48, 3.32], [2.36, 3.1], [2.2, 3.02], [2.02, 3.12], [1.92, 3.5], [1.84, 4], [1.7, 4.3], [1.2, 4.42]]; slab(s, arm, -0.42, 0.42, PALE, true, 'k'); s.box(-0.5, foot - 0.3, 1.2, 0.5, 2.62, 2.95, PALE, 'b')
    if (!small) for (const e of [-1, 1]) for (const [r, o] of [[0.27, 0.03], [0.17, 0.06], [0.07, 0.09]]) s.flat(Array.from({ length: 12 }, (_, k): P3 => { const t = (e * k * Math.PI) / 6; return [e * (0.42 + o), 3.04 + Math.sin(t) * r, 2.7 - Math.cos(t) * r] }), PALE)
  }
  // Tablets of marble before and behind, what one reads on the first; a shell over each.
  for (const k of [0, 1]) {
    about(s, y, k * Math.PI); s.box(-0.86, 3.05, 2, 0.86, 4.36, 2.1, WHITE, 'k'); for (const e of [-1, 1]) for (const v of [3.15, 4.26]) coin(s, e * 0.76, v, 2.106, 0.04, BRONZE, 8); if (!k && !small) TEXT.forEach((line, i) => write(s, line, 0, 4.1 - i * 0.132, 2.102, 0.07, 0.012, INK, 0.004))
    if (!small) teeth(s, -1.05, 1.05, top - 0.1, top - 0.02, 2.1, 2.17, 0.11, PALE)
    const { half, out, top: head } = STEP; s.box(-half - 0.24, cornice - 0.02, 0, half + 0.24, 5.3, out + 0.2, PALE, 'kb').box(-half - 0.12, 5.3, 0, half + 0.12, 5.44, out + 0.09, PALE, 'k').box(-half, 5.44, 0, half, 6.3, out, PALE, 'k').box(-half - 0.09, 6.3, 0, half + 0.09, 6.42, out + 0.09, PALE, 'k').box(-half - 0.16, 6.42, 0, half + 0.16, head, out + 0.16, PALE, 'k')
    for (const e of [-1, 1]) bracket(s, e * (half - 0.16), 6.3, 0.26, 0.7, 0.14 + out, PALE); carved.put(s, 'shell', 0, 5.86, out + 0.02, 0.42); if (!small) teeth(s, -half - 0.08, half + 0.08, 6.33, 6.42, out + 0.09, out + 0.15, 0.1, PALE)
    carved.put(s, k ? 'duelo' : 'historia', 0, head - 0.04, 1.3)
  }
}
function shaft(s: Shape, y: number) {
  about(s, y); const n = fine(28), { r, foot, band: [from, to], flutes, top, stand } = SHAFT
  s.lathe([[1.24, DIE.cornice - 0.02], [1.24, 5.42], [1.1, 5.5], [1.12, 5.56], [1.18, 5.68], [1.1, 5.82], [0.94, 5.86], [0.9, foot]], n, PALE); s.lathe([[0.84, foot - 0.1], [0.86, foot + 0.05], [r + 0.02, foot + 0.18], [r, foot + 0.3], [r - 0.03, from]], n, GREY)
  s.lathe([[r - 0.03, from - 0.03], [r + 0.06, from], [r + 0.08, from + 0.05], [r + 0.03, from + 0.09], [r + 0.03, to - 0.09], [r + 0.08, to - 0.05], [r + 0.06, to], [r - 0.06, to + 0.03]], n, PALE); s.lathe([[r - 0.09, to], [r - 0.11, flutes]], n, GREY)
  const many = small ? 12 : 22; for (let i = 0; i < many; i++) { const a = (i / many) * Math.PI * 2, c = Math.sin(a), d = Math.cos(a), k = r - 0.1; s.bar([c * k, to + 0.02, d * k], [c * (k - 0.02), flutes, d * (k - 0.02)], 0.1, 0.1, GREY, [c, 0, d]) }
  s.lathe([[r - 0.13, flutes - 0.03], [r - 0.02, flutes], [r, flutes + 0.08], [r - 0.08, flutes + 0.12], [r - 0.08, top - 0.2], [r - 0.02, top - 0.14], [r - 0.04, top - 0.02], [r - 0.2, top], [0.5, stand - 0.03], [0, stand]], n, PALE); if (!small) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, c = Math.sin(a), d = Math.cos(a), k = r - 0.06; s.bar([c * k, flutes + 0.2, d * k], [c * k, top - 0.14, d * k], 0.1, 0.07, PALE, [c, 0, d]) }
  const round = (text: string, from0: number) => letter(s, text, 0.27, 0.05, GILT, (u, v) => { const a = from0 + u / (r + 0.045); return [Math.sin(a) * (r + 0.045), from + 0.115 + v, Math.cos(a) * (r + 0.045)] }); round('CANOVAS DEL CASTILLO', 0); if (!small) round('MDCCCXCVII', Math.PI)
  carved.put(s, 'canovas', 0, stand - 0.02, 0)
}

let list: Figure[] = []
const build = (s: Shape, ground: Ground) => { carved.list = []; const y = ground(...middle); rings(s, y); pedestal(s, y); shaft(s, y); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: f.name === 'shell' ? 'weathered' : 'umber', lit: true })) }
const green = (t: number, r: number) => { const [x, z] = polar([t, r]); return { x, z } }
export const monument: Thing = {
  name: 'monument to Cánovas', holes: [], posts: [{ ...green(0, 0), r: BED.r + 0.1 }], room: [{ ...green(0, 0), r: BED.r + 0.8 }],
  lamps: [0.75, 0.42, 0.08].map((t) => ({ ...green(t, 6), high: 1.1, power: 0.55, reach: 13, tone: [1, 0.86, 0.66] as const satisfies [number, number, number] })),
  build, figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
  leafy(s, ground) {
    const y = ground(...middle), n = small ? 24 : 48, path = Array.from({ length: n }, (_, i) => polar([i / n, BED.r - 0.3])); hedge(s, path, (x, z) => ground(x, z) - 0.03, 0.42, 0.34, BOX, { closed: true })
    CONES.forEach(([t, r], i) => { const p = polar([t, r]); clipped(s, ...p, ground(...p) - 0.03, cone(0.55, 1.95 + (i % 3) * 0.12), YEW) }); INNER.forEach(([t, r], i) => clipped(s, ...polar([t, r]), y + RINGS.low - 0.16, cone(0.4, 1.35 + (i % 2) * 0.14), YEW)); BALLS.forEach(([t, r]) => { const p = polar([t, r]), k = 0.44; clipped(s, ...p, ground(...p) - 0.02, [[k * 0.55, 0], [k * 0.93, k * 0.4], [k, k * 0.8], [k * 0.9, k * 1.25], [k * 0.55, k * 1.62], [0.01, k * 1.74]], BOX) })
  },
}
