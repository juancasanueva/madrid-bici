/** The long walls of the palace: bays of a high window under three small ones, garlands and shields between, and on the Paseo del Prado an arcade of five deep arches on piers of granite. */
import { small } from '../../../core/small'
import { opened, own, street } from '../../espana/houses/plan'
import { lid } from '../../espana/mould'
import { lantern } from '../../mayor/arcades'
import { framed, glazed, IRON as WROUGHT, ledge, moulding, plain, reveal, type Wall } from '../../oriente/opera/plan'
import type { P3, Shape } from '../../shape'
import { type Spot } from '../../thing'
import { ahead, dragged, low, pediment } from '../masonry'
import { BASE, bent, BELT, BLACK, buds, carve, cornice, EAVES, FIRST, FOOT, footing, GRANITE, HULL, leaves, overhead, PALE, pilaster, RAIL, SECOND, SMOOTH, STEEL, STONE, TIN } from './plan'

/** One bay: where its middle lies along the wall, how wide it is; rich: with all that is carved; back: along the passage, plainer still; over: over the arcade; single: one narrow window, beside the corners. */
interface Bay { at: number; wide: number; kind: 'rich' | 'quiet' | 'back' | 'single' | 'over' }
const row = (from: number, to: number, n: number, kind: Bay['kind']): Bay[] => Array.from({ length: n }, (_, i) => ({ at: from + ((to - from) * (i + 0.5)) / n, wide: (to - from) / n, kind }))
export const WALLS: Wall[] = street(HULL, true)
/** The arcade: from where to where along its wall, how many arches, how deep, half a pier, where its floor lies, where its arches begin. */
export const ARCADE = { wall: 7, from: 5.4, to: 31.4, many: 5, deep: 4.6, pier: 0.62, floor: -4.3, spring: 7.05, rise: 0.8 } as const
const long = WALLS.map((w) => w.long)
/** What stands along every wall of the hull; the short ones behind corners and towers have nothing. */
export const BAYS: Bay[][] = [row(8.6, long[0], 15, 'quiet'), row(0, long[1], 27, 'back'), row(0, long[2] - 10.7, 4, 'rich'), [], [...row(3.1, long[4] / 2 - 10.3, 3, 'rich'), ...row(long[4] / 2 + 10.3, long[4] - 3.1, 3, 'rich')], [], [], [{ at: 3.2, wide: 4.4, kind: 'single' }, ...row(ARCADE.from, ARCADE.to, ARCADE.many, 'over'), { at: 33.4, wide: 4, kind: 'single' }], []]

/** The openings of a bay, floor over floor. */
function openings({ at: c, wide, kind }: Bay): number[][] {
  const k = Math.min(1, (wide - 0.9) / 3.4), three = [[-1.6, -0.84], [-0.56, 0.56], [0.84, 1.6]].map(([a, b]) => [c + a * k, c + b * k])
  if (kind === 'single') return [[c - 0.58, c + 0.58, 1.1, 5], [c - 0.5, c + 0.5, 6.1, 7.4], [c - 0.6, c + 0.6, 11.7, 15.5], [c - 0.6, c + 0.6, 17.3, 18.65]]
  return [...(kind === 'over' ? [] : [[c - 0.95, c + 0.95, 2.1, 7.7]]), ...three.map(([a, b]) => [a, b, 11.45, 15.1]), ...three.map(([a, b]) => [a, b, 17.4, 18.65])]
}
/** Everything a bay carries over and beside its openings. */
function dressed(s: Shape, bay: Bay, seed: number) {
  const { at: c, wide, kind } = bay, k = Math.min(1, (wide - 0.9) / 3.4), rich = kind === 'rich' || kind === 'over', holes = openings(bay), n = small ? 6 : 12
  holes.forEach((h, i) => opened(s, h, h[2] < 9 ? 0.55 : 0.48, own(seed, i), PALE, STEEL, h[1] - h[0] > 1 && kind !== 'back' ? 2 : 1, h[3] - h[2] > 3 && kind !== 'back' ? [0.3, 0.7] : []))
  if (kind === 'single') {
    const [a, b, d, e] = holes
    for (const h of [a, b, e]) framed(s, h, 0, 0.18, 0.1, PALE, h === a ? 0.2 : 0)
    framed(s, d, 0, 0.2, 0.12, PALE, 0.22); pediment(s, c, 15.95, 1.05, 0.75, 0.42, PALE); for (const q of [-1, 1]) s.box(c + q * 0.78 - 0.12, 15.2, 0, c + q * 0.78 + 0.12, 15.95, 0.32, PALE, 'k')
    s.box(c - 0.9, 5.25, 0, c + 0.9, 5.7, 0.3, PALE, 'k').box(c - 0.7, 5.7, 0, c + 0.7, 5.95, 0.2, PALE, 'k'); if (rich || !small) for (const q of [-0.4, 0, 0.4]) s.box(c + q - 0.1, 7.7, 0, c + q + 0.1, 8.8, 0.26, PALE, 'k')
    s.box(c - 0.72, 8.8, 0, c + 0.72, 9.1, 0.34, PALE, 'k')
    for (const q of [-1, 1]) for (const [v0, v1, out] of [[BASE, FIRST, 0.32], [BELT, SECOND, 0.28]] as const) { const m = c + q * (wide / 2 - 0.42); pilaster(s, m - 0.4, m + 0.4, v0, v1, out, 1, false) }
    return
  }
  if (kind === 'back') { framed(s, holes[0], 0, 0.18, 0.09, PALE, 0.24); s.box(c - 1.74 * k, 11.1, 0, c + 1.74 * k, 11.45, 0.2, PALE, 'k').box(c - 1.74 * k, 15.3, 0, c + 1.74 * k, 17.1, 0.08, PALE, 'k'); return }
  if (kind !== 'over') {
    const [a, b, , d] = holes[0]
    // The high window: a bar of stone with a shield across it, a low bow over it with three stones let in, an apron with a shell under it.
    s.box(a, 5.45, -0.5, b, 6.2, -0.08, PALE, 'klr'); framed(s, holes[0], 0, 0.18, 0.09, PALE)
    dragged(s, low(c, d + 0.1, 1.22, 0.32, n), [[0, 0], [0, 0.22], [0.1, 0.26], [0.26, 0.34], [0.32, 0.34], [0.34, 0]], PALE); for (const q of [-0.62, 0, 0.62]) s.box(c + q - 0.13, d + 0.02, 0, c + q + 0.13, d + (q ? 0.78 : 0.98), 0.42, PALE, 'k')
    s.box(c - 1.16, BASE, 0, c + 1.16, 1.86, 0.12, PALE, 'kb').box(c - 1.26, 1.86, 0, c + 1.26, 2.1, 0.34, PALE, 'k')
    if (rich) { carve(s, 'escut', c, 6.0, -0.1, 1.12); pediment(s, c, 1.16, 1.0, 0.86, 0.3, PALE, true); carve(s, 'shell', c, 1.32, 0.1, 0.5) } else s.box(c - 0.5, 5.6, -0.08, c + 0.5, 6.6, 0.12, PALE, 'k')
  }
  // Over the belt: posts between the three windows, garlands from shield to shield, short posts between the small windows.
  const edge = 1.74 * k
  s.box(c - edge, 11.1, 0, c + edge, 11.45, 0.3, PALE, 'k')
  for (const q of [-0.7, 0.7]) for (const [v0, v1] of [[11.45, 15.2], [17.3, 18.75]]) { const m = c + q * k; s.box(m - 0.1 * k, v0, 0, m + 0.1 * k, v1 - 0.22, 0.17, PALE, 'ktb').box(m - 0.15 * k, v1 - 0.22, 0, m + 0.15 * k, v1, 0.28, PALE, 'k').box(m - 0.14 * k, v0, 0, m + 0.14 * k, v0 + 0.2, 0.24, PALE, 'kb') }
  s.box(c - edge, 15.2, 0, c + edge, 15.34, 0.2, PALE, 'k').box(c - edge, 17.18, 0, c + edge, 17.34, 0.22, PALE, 'k')
  if (rich) carve(s, 'band', c, 16.24, 0.03, Math.min(1.02, k * 1.02)); else leaves(s, c - edge, c + edge, 15.5, 17, 0.01, PALE, 1.1)
}
/** The piers between the bays: one at every end of a bay, so that two halves meet. */
function piers(s: Shape, bays: Bay[]) {
  const edges = new Map<string, [number, number, Bay['kind']]>()
  for (const { at: c, wide, kind } of bays) if (kind !== 'single') { const half = (wide - 3.5 * Math.min(1, (wide - 0.9) / 3.4)) / 2; for (const u of [c - wide / 2, c + wide / 2]) edges.set(u.toFixed(2), [u, half, kind]) }
  for (const [u, half, kind] of edges.values()) {
    const p = Math.max(Math.min(half, 0.95), 0.36)
    if (kind !== 'over') pilaster(s, u - Math.max(p, 0.56), u + Math.max(p, 0.56), BASE, FIRST, 0.36, 2, kind === 'rich')
    pilaster(s, u - p, u + p, BELT, SECOND, 0.3, 0, kind !== 'back')
    s.box(u - p - 0.1, EAVES, -0.2, u + p + 0.1, RAIL + 0.6, 0.62, PALE, 'b').box(u - p * 0.4, RAIL + 0.6, -0.1, u + p * 0.4, RAIL + 0.85, 0.5, PALE, 'b')
    if (kind === 'rich' || kind === 'over') carve(s, 'escut', u, SECOND + 0.62, 0.42, 0.92)
  }
}
/** A stretch of parapet: a low wall, leaves on it, a coping. */
const parapet = (s: Shape, u0: number, u1: number, rich: boolean) => { s.box(u0, EAVES, -0.1, u1, RAIL - 0.3, 0.4, PALE, 'blr').box(u0, RAIL - 0.3, -0.18, u1, RAIL, 0.5, PALE, 'lr'); if (rich) leaves(s, u0, u1, EAVES + 0.25, RAIL - 0.4, 0.4, PALE, 0.7) }

function arcade(s: Shape) {
  const { from, to, many, deep, pier, floor, spring, rise } = ARCADE, step = (to - from) / many, n = small ? 6 : 12, back = -deep
  // Steps, floor, ceiling, the two ends.
  s.box(from - pier, -7.5, back, to + pier, floor, 0.55, GRANITE, 'kb').box(from - pier - 0.3, -7.5, 0.4, to + pier + 0.3, floor - 0.17, 0.95, GRANITE, 'kb').box(from - pier - 0.6, -7.5, 0.8, to + pier + 0.6, floor - 0.34, 1.35, GRANITE, 'kb')
  s.flat([[from - pier, 8.3, back], [to + pier, 8.3, back], [to + pier, 8.3, 0], [from - pier, 8.3, 0]], PALE)
  s.flat([[from - pier, floor, 0], [from - pier, floor, back], [from - pier, 8.3, back], [from - pier, 8.3, 0]], STONE).flat([[to + pier, floor, back], [to + pier, floor, 0], [to + pier, 8.3, 0], [to + pier, 8.3, back]], STONE)
  const line = Array.from({ length: many }, (_, i) => from + step * (i + 0.5)), doors = line.map((c) => [c - 0.95, c + 0.95, floor + 0.1, -0.4]), windows = line.map((c) => [c - 1.05, c + 1.05, 1.1, 5.6])
  plain(s, from - pier, to + pier, floor, 0.3, doors, GRANITE, back); plain(s, from - pier, to + pier, 0.3, 8.3, windows.map(([a, b, c, d]) => [a, b, c, d + 1.05]), STONE, back)
  line.forEach((c, i) => {
    const [door, window] = [doors[i], windows[i]]
    reveal(s, door, back, 0.4, SMOOTH); glazed(s, door, back - 0.4, 0.789, 3, [0.68], 0.07, WROUGHT)
    // An arched window high on the wall behind, a shield over it.
    const arch = bent(c, 1.05, window[3], 1.05, n); overhead(s, arch, window[3] + 1.05, back, 0.4, STONE, [[0, 0], [0, 0.14], [0.22, 0.18], [0.26, 0]]); reveal(s, [...window.slice(0, 3), window[3]], back, 0.4, STONE); glazed(s, [window[0], window[1], window[2], window[3] + 1.05], back - 0.4, own(i, 77), 2, [0.4, 0.8], 0.06, WROUGHT)
    s.box(c - 1.3, window[2] - 0.25, back, c + 1.3, window[2], back + 0.35, PALE, 'k'); if (!small) carve(s, 'escut', c, 7.0, back + 0.1, 0.8)
    // The arch before it: its bow, the wall over it, a stone in its crown with drops, a garland along it.
    const bow = bent(c, step / 2 - pier, spring, rise, n); overhead(s, bow, FIRST, 0, 1, PALE, [[0, 0], [0, 0.16], [0.16, 0.2], [0.34, 0.26], [0.4, 0]])
    s.flat([[c + step / 2 - pier, 8.3, -1], [c - step / 2 + pier, 8.3, -1], [c - step / 2 + pier, FIRST, -1], [c + step / 2 - pier, FIRST, -1]], PALE); bow.slice(1).forEach((q, j) => { const p = bow[j]; s.flat([[q[0], q[1], -1], [p[0], p[1], -1], [p[0], 8.3, -1], [q[0], 8.3, -1]], PALE) })
    s.box(c - 0.42, spring + rise - 0.1, -0.1, c + 0.42, FIRST - 0.08, 0.46, PALE, 'k'); for (const e of [-0.27, 0, 0.27]) s.box(c + e - 0.09, spring + rise - 0.32, 0.3, c + e + 0.09, FIRST - 0.3, 0.6, PALE, 'k')
    buds(s, bent(c, step / 2 - pier - 0.05, spring + 0.05, rise - 0.02, small ? 8 : 26).slice(2, -2).map(([u, v]): P3 => [u, v, 0.14]), () => 0.12)
    lantern(s, c, 5.2, -2.3, 3.1, 1.7)
  })
  // Six piers: granite, then white stone; a crowned head with wings on each.
  for (let i = 0; i <= many; i++) {
    const u = from + step * i, end = i % many === 0
    s.box(u - pier - 0.16, floor - 0.5, -1.16, u + pier + 0.16, floor + 0.75, 0.24, GRANITE, 'b').box(u - pier - 0.08, floor + 0.75, -1.08, u + pier + 0.08, floor + 1, 0.16, SMOOTH, 'b').box(u - pier, floor + 1, -1, u + pier, 3.7, 0.08, GRANITE, 'tb').box(u - pier - 0.05, 3.7, -1.05, u + pier + 0.05, 3.95, 0.13, PALE, '')
    s.box(u - pier, 3.95, -1, u + pier, 8.3, 0.08, STONE, 'tb'); s.box(u - pier, 8.3, -1, u + pier, FIRST, 0, PALE, 'tb')
    carve(s, 'crest', u, 6.65, 0.1, end ? 0.96 : 1); s.box(u - pier + 0.1, floor, back, u + pier - 0.1, 8.3, back + 0.28, PALE, 'ktb')
  }
}

/** All of them, one wall after the other, with the roof between. */
export function wings(s: Shape) {
  WALLS.forEach((wall, i) => {
    const bays = BAYS[i], holes = bays.flatMap(openings), cut = (v0: number, v1: number) => holes.filter((h) => h[2] < v1 && h[3] > v0), at = i === ARCADE.wall
    ahead(s, wall, FOOT)
    // Where the arcade opens there is no wall below.
    const spans = at ? [[0, ARCADE.from - ARCADE.pier], [ARCADE.to + ARCADE.pier, wall.long]] : i === 4 ? [[0, wall.long / 2 - 10], [wall.long / 2 + 10, wall.long]] : [[0, wall.long]]
    for (const [a, b] of spans) { moulding(s, a, b, footing(), GRANITE, 0, 0, at ? 'lr' : ''); const from = s.corners; plain(s, a, b, BASE, FIRST, cut(BASE, FIRST).filter((h) => h[0] >= a && h[1] <= b), STONE); ledge(s, from, FOOT, BASE) }
    for (const [a, b] of i === 4 ? spans : [[0, wall.long]]) {
      const from = s.corners, own = bays.filter((q) => q.at > a && q.at < b)
      plain(s, a, b, FIRST, EAVES, cut(FIRST, EAVES).filter((h) => h[0] >= a && h[1] <= b), STONE); cornice(s, a, b, FIRST, BELT, 0.85, 0, 0, { rich: false }); cornice(s, a, b, SECOND, EAVES, 1.05, 0, 0, { rich: i !== 1 }); parapet(s, a, b, i !== 1)
      own.forEach((q, k) => dressed(s, q, i * 100 + k + (a > 0 ? 50 : 0))); piers(s, own); ledge(s, from, FOOT, BELT)
    }
    // Gratings in the granite, where the street lies low enough.
    if (i === 4 || i === 0) for (const q of bays) if (i === 4 || q.at < 45) for (const e of [-0.8, 0, 0.8]) { const c = q.at + e; s.box(c - 0.36, -2.15, 0.2, c + 0.36, -0.75, 0.32, SMOOTH, 'k'); s.box(c - 0.25, -2.05, 0.3, c + 0.25, -0.85, 0.326, BLACK, 'klrtb'); if (!small) for (const d of [-0.12, 0, 0.12]) s.box(c + d - 0.014, -2.05, 0.33, c + d + 0.014, -0.85, 0.35, STEEL, 'ktb') }
    if (at) arcade(s)
  })
  s.stand(0, FOOT, 0); lid(s, HULL, EAVES + 0.12, TIN)
}
export const inArcade = (u: number, w: number): Spot => { const { left: [x, z], turn } = WALLS[ARCADE.wall]; return [x + u * Math.cos(turn) - w * Math.sin(turn), z + u * Math.sin(turn) + w * Math.cos(turn)] }
