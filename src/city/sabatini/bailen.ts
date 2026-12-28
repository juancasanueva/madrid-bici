/** The way down from the Calle de Bailén: a gate between two pillars with lanterns, two flights of granite along the wall to both sides, and two back to the foot, where Carlos III stands on his block. */
import { small } from '../../core/small'
import { scrolls } from '../armeria/iron'
import { lantern } from '../oriente/lamps'
import type { P3, Shape } from '../shape'
import type { Spot, Thing } from '../thing'
import { at, GATE, LEVEL, STAIRS } from './places'
import { GRANITE, here, IRON, kept, PALE, PAVED } from './stone'
import { beside, pier, STREET, wall } from './walls'

/** Steps from one landing to the next, how far each goes on, how long a landing is. */
export const STEPS = [10, 9, 9], TREAD = 0.4, REST = 1.5
const MANY = STEPS.reduce((a, b) => a + b, 0)
/** How long a flight is, from the gate to where it turns. */
export const RUN = MANY * TREAD + (STEPS.length - 1) * REST
/** The bends of a flight: how far from its head, and how many steps down. */
export const BENDS: Spot[] = STEPS.reduce<Spot[]>((out, n, i) => { const [d, k] = out[out.length - 1]; return [...out, ...(i ? [[d + REST, k] as Spot] : []), [d + (i ? REST : 0) + n * TREAD, k + n]] }, [[0, 0]])
/** How many steps down one is so far from the head of a flight. */
export const deep = (d: number) => { for (let i = 0; i + 1 < BENDS.length; i++) { const [[a, m], [b, n]] = [BENDS[i], BENDS[i + 1]]; if (d <= b) return m + ((n - m) * Math.max(0, d - a)) / (b - a) } return MANY }
const { outer, middle, inner } = STAIRS, PARAPET = 0.95
/** Where the two sides begin and where they turn. */
export const SIDES = [{ e: -1, from: GATE.from, end: STAIRS.north }, { e: 1, from: GATE.to, end: STAIRS.south }]
/** Carlos III, who had the palace finished. */
export const MEMORIAL = { u: 67.2, w: -0.4, high: 1.95 }

function flight(s: Shape, e: number, from: number, end: number, high: number) {
  const rise = high / 2 / MANY, turn = from + e * RUN, floor = (u0: number, u1: number, w0: number, w1: number, v: number) => s.flat([[u0, v, Math.max(w0, w1)], [u1, v, Math.max(w0, w1)], [u1, v, Math.min(w0, w1)], [u0, v, Math.min(w0, w1)]], PAVED)
  // A step, its nose over the one below: v high at the end nearer to the gate.
  const steps = (u0: number, u1: number, way: number, head: number, top: number) => {
    let d = 0, v = top
    STEPS.forEach((n, i) => {
      if (i) { floor(u0, u1, head + way * d, head + way * (d + REST), v); d += REST }
      for (let k = 0; k < n; k++) {
        const w = head + way * d, x = head + way * (d + TREAD), face: P3[] = [[u0, v - rise, w], [u1, v - rise, w], [u1, v, w], [u0, v, w]]; s.flat(way > 0 ? face : face.reverse(), GRANITE)
        v -= rise; d += TREAD; s.flat([[u0, v, Math.max(w, x)], [u1, v, Math.max(w, x)], [u1, v, Math.min(w, x)], [u0, v, Math.min(w, x)]], GRANITE)
      }
    })
  }
  here(s, 0, 0, LEVEL); steps(middle, outer, e, from, high); steps(inner, middle, -e, turn, high / 2); floor(inner, outer, turn, end, high / 2)
  // The walls that carry them, each up to its parapet; both are seen from the gardens, from the north to the south.
  const rest = Math.abs(end - turn), far = RUN + rest, line = (d: number) => (e < 0 ? far - d : d), order = (list: number[]) => list.map(line).sort((a, b) => a - b), edge = (u: number): [Spot, Spot] => (e < 0 ? [[u, end], [u, from]] : [[u, from], [u, end]])
  const up = (d: number) => high - deep(Math.min(line(d), RUN)) * rise, low = (d: number) => high / 2 - deep(Math.max(0, RUN - line(d))) * rise
  wall(s, ...edge(middle), { front: (d) => low(d) - 0.1, back: up, top: (d) => up(d) + PARAPET, cuts: order([...BENDS.map(([d]) => d)]), thick: 0.42 })
  wall(s, ...edge(inner), { front: () => 0, back: low, top: (d) => low(d) + PARAPET, cuts: order([...BENDS.map(([d]) => RUN - d), far]), thick: 0.42 })
  const across: [Spot, Spot] = e < 0 ? [[outer, end], [inner, end]] : [[inner, end], [outer, end]]; wall(s, ...across, { front: () => 0, back: () => high / 2, top: () => high / 2 + PARAPET, thick: 0.42, bay: 3.6 })
  pier(s, [inner + 0.2, end - e * 0.2], 0, high / 2 + PARAPET + 0.12, 0.42); pier(s, [inner + 0.2, from], 0, 1.15, 0.36); pier(s, [middle + 0.2, turn], high / 2 - 0.2, high / 2 + PARAPET + 0.14, 0.34)
}
/** A pillar that widens under its cap, and on the side of the gardens an arm in scrolls with a lantern. */
const PILLAR = { u: outer + 0.3, half: 0.56, high: 3.7, arm: 1.02, lamp: 2.55 }
function pillar(s: Shape, w: number, street: number) {
  const { u, half, high, arm, lamp } = PILLAR; here(s, u, w, LEVEL)
  s.box(-half - 0.12, street - 1.4, -half - 0.12, half + 0.12, street + 0.36, half + 0.12, GRANITE, 'b')
  const ring = (k: number, v: number): P3[] => [[-k, v, k], [k, v, k], [k, v, -k], [-k, v, -k]], rows: [number, number][] = [[half, street + 0.36], [half, street + high * 0.8], [half + 0.03, street + high * 0.86], [half + 0.2, street + high], [half + 0.2, street + high + 0.16], [half + 0.06, street + high + 0.22], [0, street + high + 0.3]]
  for (let i = 0; i + 1 < rows.length; i++) { const [a, b] = [ring(...rows[i]), ring(...rows[i + 1])]; for (let k = 0; k < 4; k++) s.flat(rows[i + 1][0] ? [a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]] : [a[k], a[(k + 1) % 4], b[0]], GRANITE) }
  // The joints of its courses.
  for (const v of [0.95, 1.55, 2.15]) s.box(-half - 0.004, street + v - 0.008, -half - 0.004, half + 0.004, street + v + 0.008, half + 0.004, PAVED, 'tb')
  const v = street + lamp, line: P3[] = [[-half, v - 0.62, 0], [-half - 0.24, v - 0.6, 0], [-half - 0.5, v - 0.42, 0], [-half - 0.78, v - 0.4, 0], [-arm, v - 0.24, 0], [-arm, v - 0.1, 0]]
  s.box(-half - 0.03, v - 0.8, -0.09, -half, v + 0.12, 0.09, IRON, 'r').tube(line, [0.036, 0.034, 0.03, 0.028, 0.026, 0.024], IRON, small ? 5 : 7).tube([[-half, v + 0.04, 0], [-half - 0.2, v - 0.06, 0], [-half - 0.36, v - 0.32, 0], [-half - 0.46, v - 0.42, 0]], 0.022, IRON, 5)
  scrolls(s, -half - 0.28, v - 0.66, 0.24, -0.2, 0, IRON); lantern(s, -arm, v, 0)
}

const spots = [GATE.from - 0.62, GATE.to + 0.62]
/** Of a lantern on a pillar, on the map. */
const glow = spots.map((w) => at(PILLAR.u - PILLAR.arm, w))
/** How high the Calle de Bailén lies at the gate, for the light; the stairs themselves ask the ground. */
export const GATEWAY = 8.8

export const bailen: Thing = {
  name: 'stairs from the Calle de Bailén', holes: [], room: [],
  posts: [...kept([[inner - 0.1, STAIRS.north], [inner - 0.1, STAIRS.south]], 0.45), ...kept([[inner, STAIRS.north - 0.1], [outer, STAIRS.north - 0.1]], 0.45), ...kept([[inner, STAIRS.south + 0.1], [outer, STAIRS.south + 0.1]], 0.45), ...kept(([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Spot[]).map(([a, b]): Spot => [MEMORIAL.u + a * 0.7, MEMORIAL.w + b * 0.7]), 0.4, true)],
  shut: [[[inner, STAIRS.north], [outer, STAIRS.north], [outer, STAIRS.south], [inner, STAIRS.south]].map(([u, w]) => at(u, w))],
  // Over the street side of the pillars it is dark; the light falls on the steps.
  lamps: glow.map(([x, z]) => ({ x, z, high: 6.2, power: 0.9, tone: [1, 0.74, 0.44] as [number, number, number], reach: 24 })),
  halos: glow.map(([x, z]) => ({ x, y: LEVEL + GATEWAY + PILLAR.lamp + 0.26, z, r: 0.8, tone: [0.62, 0.42, 0.19] as [number, number, number] })),
  build(s, ground) {
    const i = STREET.findIndex(([, w]) => w > GATE.from) - 1, high = beside(ground, STREET[i], STREET[i + 1], 1.3)(GATE.from - STREET[i][1] + 1.7)
    for (const { e, from, end } of SIDES) flight(s, e, from, end, high)
    // Before the gate, over the foot.
    here(s, 0, 0, LEVEL); s.flat([[middle, high, GATE.to], [outer + 1.4, high, GATE.to], [outer + 1.4, high, GATE.from], [middle, high, GATE.from]], PAVED)
    wall(s, [middle, GATE.from], [middle, GATE.to], { front: () => 0, back: () => high, top: () => high + PARAPET, bay: 9, thick: 0.42 })
    for (const w of [GATE.from, GATE.to]) pier(s, [middle + 0.2, w], high - 0.4, high + PARAPET + 0.14, 0.34)
    for (const w of spots) pillar(s, w, high)
    // His block, higher than those of the old kings.
    const { u, w, high: h } = MEMORIAL; here(s, u, w, ground(...at(u, w)), -Math.PI / 2); s.box(-0.95, -0.3, -0.95, 0.95, 0.16, 0.95, GRANITE, 'b').box(-0.72, 0.16, -0.72, 0.72, h, 0.72, GRANITE, 'b').box(-0.42, 1.05, 0.72, 0.42, 1.45, 0.745, PALE, 'k')
    s.stand(0, 0, 0)
  },
  figures: (ground) => { const { u, w, high } = MEMORIAL, [x, z] = at(u, w); return [{ name: 'king_c', x, y: ground(x, z) + high, z, turn: 0.0935 + Math.PI / 2, of: 'patina', size: 1 }] },
}
