/** San Francisco el Grande with its great dome, and the square before it. */
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { dome } from './dome'
import { END, front, STEPS } from './front'
import { at, BOW, face } from './places'
import { carved, OUTLINE } from './plan'
import { HUNG, porch } from './porch'
import { square } from './square'
import { towers } from './towers'
import { wings } from './wings'

type Ground = (x: number, z: number) => number
/** The heads of the columns are of granite, all that is on the doors of walnut; the saints and the arms are of pale stone. */
const MADE: Partial<Record<Figure['name'], Pick<Figure, 'of' | 'lit'>>> = { ionic: { of: 'granite', lit: true }, ...Object.fromEntries((['relief_a', 'relief_b', 'scrolls', 'peter', 'paul', 'angel'] as const).map((name) => [name, { of: 'walnut' }])) }
/** Where wheels stop: before the steps, from one wing round to the other. */
const FOOT: Spot[] = Array.from({ length: 13 }, (_, i) => face((i / 6 - 1) * (END - 0.1), STEPS.start + (STEPS.many - 0.6) * STEPS.deep)), LINE = [face(0.1 - END, 0.3), ...FOOT, face(END - 0.1, 0.3)].map(([u, w]) => at(u, w))
/** Nothing of the street stands in its walls. */
const ROOM = OUTLINE.flatMap(([u, w], i): Pole[] => {
  const [U, W] = OUTLINE[(i + 1) % OUTLINE.length], n = Math.ceil(Math.hypot(U - u, W - w) / 2.4)
  return Array.from({ length: n }, (_, k) => { const [x, z] = at(u + ((U - u) * k) / n, w + ((W - w) * k) / n); return { x, z, r: 1.5 } })
})

function build(s: Shape) { carved.list = []; front(s); porch(s); wings(s); towers(s); dome(s); s.stand(0, 0, 0) }
const house: Thing = {
  name: 'San Francisco el Grande', holes: [], room: ROOM, posts: fence(LINE, 0.4), shut: [LINE],
  lamps: HUNG.map(([d, w, v]) => { const a = d / BOW.r, [x, z] = at(BOW.u + Math.sin(a) * (BOW.r + w), BOW.w + Math.cos(a) * (BOW.r + w)); return { x, z, high: v, power: 0.7, reach: 12, tone: [1, 0.8, 0.54] } }),
  build(s) { build(s) },
  figures: (_ground: Ground) => { if (!carved.list.length) build(new Shape()); return carved.list.map((f): Figure => ({ ...f, of: 'colmenar', lit: true, ...MADE[f.name] })) },
}
export const francisco: Thing[] = [house, ...square]
