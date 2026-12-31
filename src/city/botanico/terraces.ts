/** What holds the terraces of the garden: low walls of granite, and broad steps wherever a walk leads through them. */
import { small } from '../../core/small'
import type { Shape } from '../shape'
import type { Pole } from '../props'
import { divided, type Spot, type Thing } from '../thing'
import { FLIGHTS, LEAN, leaning, ORIGIN, WALLS } from './places'
import { both, END, SMOOTH, within, WORN, type Garden, type Ground } from './plan'

/** A wall: how thick, how far its top stands out and how much higher than the terrace it ends; the cheeks beside the steps; a step is so high. */
const THICK = 0.36, LIP = 0.05, OVER = 0.15, CHEEK = 0.34, RISE = 0.125
/** The walls begin and end where the terraces do, so far within the railing. */
const REACH = 7

/** Where the wall stands: from step to step, w from north to south. */
export function stretches(rim: Spot[], k: number): Spot[] {
  const { v } = WALLS[k], gaps = FLIGHTS.filter((f) => f.wall === k).sort((a, b) => a.w - b.w), out: Spot[] = [], held = (w: number) => { const p = leaning(v, w); return p[1] < END && within(rim, ...p) > REACH }
  let from: number | undefined
  for (let w = -170; w <= 170; w += 0.5) { const free = held(w) && !gaps.some((g) => Math.abs(w - g.w) < g.half + CHEEK / 2); if (free) from ??= w; else if (from !== undefined) { out.push([from, w - 0.5]); from = undefined } }
  // Up to the cheeks of the steps on both sides.
  return out.map(([a, b]): Spot => { const near = (w: number) => gaps.map((g) => g.w + Math.sign(w - g.w) * (g.half + 0.02)).find((q) => Math.abs(q - w) < 0.8) ?? w; return [near(a), near(b)] }).filter(([a, b]) => b - a > 0.8)
}
/** The steps that lead through a wall inside the garden. */
export const flights = (rim: Spot[]) => FLIGHTS.filter(({ v, w }) => { const p = leaning(v, w); return p[1] < END && within(rim, ...p) > 3 })

function wall(s: Shape, k: number, [a, b]: Spot, ground: Ground) {
  const { v, deep } = WALLS[k], line = divided([leaning(v, b), leaning(v, a)], small ? 6 : 3), low = line.map(([x, z]) => { const [p, q] = [x + Math.cos(ORIGIN.turn) * 0.12, z + Math.sin(ORIGIN.turn) * 0.12]; return ground(p, q) })
  s.stand(0, 0, 0)
  s.drawn(line, low, [[THICK, -deep - 0.5], [THICK, 0]], WORN).drawn(line, low, [[THICK + LIP, 0], [THICK + LIP, OVER - 0.03], [THICK + LIP - 0.03, OVER], [-LIP + 0.03, OVER], [-LIP, OVER - 0.03], [-LIP, -0.12]], SMOOTH)
  s.drawn(line, low, [[THICK, 0], [THICK + LIP, 0]], WORN)
}
function flight(s: Shape, { v, run, w, half }: (typeof FLIGHTS)[number], ground: Ground) {
  const foot = (d: number) => ground(...leaning(v - run - 0.03, w + d)), head = (d: number) => ground(...leaning(v + 0.1, w + d)), lean = LEAN * w
  const low = [foot(-half + 0.1), foot(half - 0.1)], high = [head(-half + 0.1), head(half - 0.1)], n = Math.max(2, Math.round((high[0] + high[1] - low[0] - low[1]) / 2 / RISE)), deep = run / n
  s.stand(ORIGIN.x, 0, ORIGIN.z, ORIGIN.turn)
  const up = (e: 0 | 1, t: number) => low[e] + (high[e] - low[e]) * t
  for (let i = 0; i < n; i++) { const u = lean + v - run + deep * (i + 0.5), t = (i + 1) / n; s.bar([u - 0.012, up(0, t) - 0.25, w - half], [u - 0.012, up(1, t) - 0.25, w + half], deep + 0.024, 0.5, SMOOTH) }
  both((e) => {
    const q = w + e * (half + CHEEK / 2), i = e > 0 ? 1 : 0, a = lean + v - run - 0.2, b = lean + v + 0.06
    s.bar([a, up(i, 0) + OVER - 0.3, q], [b, up(i, 1) + OVER - 0.3, q], CHEEK, 0.6, SMOOTH, [0, 1, 0], true)
  })
}

export const terraces = ({ rim }: Garden): Thing => {
  const walls = WALLS.map((_, k) => stretches(rim, k)), steps = flights(rim)
  const row = (a: Spot, b: Spot, r: number, step: number): Pole[] => divided([a, b], step).map(([x, z]) => ({ x, z, r }))
  return {
    name: 'terraces of the botanical garden', holes: [], lamps: [], room: [],
    posts: [...walls.flatMap((list, k) => list.flatMap(([a, b]) => row(leaning(WALLS[k].v - THICK / 2, a + 0.1), leaning(WALLS[k].v - THICK / 2, b - 0.1), 0.24, 0.6))), ...steps.flatMap(({ v, run, w, half }) => [-1, 1].flatMap((e) => row(leaning(v - run, w + e * (half + CHEEK / 2 + 0.05)), leaning(v, w + e * (half + CHEEK / 2 + 0.05)), 0.2, 0.5)))],
    build(s, ground) { walls.forEach((list, k) => { for (const one of list) wall(s, k, one, ground) }); for (const f of steps) flight(s, f, ground); s.stand(0, 0, 0) },
  }
}
