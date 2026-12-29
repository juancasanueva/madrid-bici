/** The forecourt of the Salesas: steps up from the gate, the walk between kerbs of granite, two more flights to the platform before the church between walls that climb with them; beds full of box, laurel and windmill palms, lanterns on both sides. */
import { small } from '../../core/small'
import { along } from '../cortes/plan'
import { own } from '../espana/houses/plan'
import { run, slab } from '../espana/mould'
import { BOX, clipped, drum, hedge, LAUREL, YEW } from '../leafy'
import type { Figure } from '../oriente/figures'
import { lanterns } from '../oriente/lamps'
import { palm } from '../palm'
import { paint, Shape, type P3 } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import { at, BEDS, CHURCH, FLIGHTS, PLATFORM, RAILING, SIDE, STEPS, WALK } from './places'
import { carved, kept, on, railing, STONE, WORN } from './rail'

type Ground = (x: number, z: number) => number
const [FIRST, SECOND, THIRD] = STEPS, LEVEL = FIRST[2], TOP = THIRD[2]
/** How many steps each flight has. */
export const MANY = [4, 4, 8] as const
/** Half a kerb; how far the walls beside the upper flights stand out from them; the blocks at their ends, for the lanterns. */
const KERB = 0.17, CHEEK = 0.62, BLOCKS = { low: LEVEL + 0.94, high: TOP + 0.36, from: 13.15, to: 5.9, long: 0.95 } as const
/** How high the beds lie at a place. */
const bed = (w: number) => { const i = Math.max(BEDS.findIndex(([d]) => d >= w), 1), [[a, u], [b, v]] = [BEDS[i - 1], BEDS[i]]; return u + ((v - u) * (w - a)) / (b - a) }
/** Kerbs between the beds and the walk, the path to the side gate, the flights. */
const OUT = KERB - 0.05, FRONT = FIRST[1] - 0.1
const KERBS: Spot[][] = [
  [[WALK[0] - OUT, FRONT], [WALK[0] - OUT, SIDE[1] + OUT], [RAILING[1][0] + 0.42, SIDE[1] + OUT]], [[RAILING[1][0] + 0.38, SIDE[0] - OUT], [WALK[0] - OUT, SIDE[0] - OUT], [WALK[0] - OUT, BLOCKS.from - KERB], [FLIGHTS[0] - CHEEK, BLOCKS.from - KERB]],
  [[FLIGHTS[1] + CHEEK, BLOCKS.from - KERB], [WALK[1] + OUT, BLOCKS.from - KERB], [WALK[1] + OUT, FRONT]],
]
/** Along the edge of the platform where it lies over the beds. */
const EDGES: Spot[][] = [[[PLATFORM[0] - 0.12, 0.35], [PLATFORM[0] - 0.12, THIRD[1] + 0.12], [FLIGHTS[0] - CHEEK, THIRD[1] + 0.12]], [[FLIGHTS[1] + CHEEK, THIRD[1] + 0.12], [PLATFORM[1] + 0.12, THIRD[1] + 0.12], [PLATFORM[1] + 0.12, 0.35]]]
/** What is planted, corners on the plan: nobody walks there. */
export const PLANTED: Spot[][] = [
  [[WALK[0], SIDE[1]], [WALK[0], 40.4], [-11.1, 40.2], [-14.1, 37.2], [-14.5, SIDE[1]]], [[WALK[0], SIDE[0]], [WALK[0], BLOCKS.from], [FLIGHTS[0], BLOCKS.from], [FLIGHTS[0], THIRD[1]], [PLATFORM[0], THIRD[1]], [PLATFORM[0], 0.3], [-15.3, 0.3], [-14.6, SIDE[0]]],
  [[WALK[1], 40.4], [WALK[1], BLOCKS.from], [FLIGHTS[1], BLOCKS.from], [FLIGHTS[1], THIRD[1]], [PLATFORM[1], THIRD[1]], [PLATFORM[1], 0.3], [15.4, 0.3], [15.4, 40.4]],
]

/** So many steps from u to u, out to in, each as high as the next one lies: what is drawn as a slope lies under them. */
function flight(s: Shape, [u0, u1]: readonly [number, number], out: number, inner: number, low: number, high: number, many: number) {
  const rise = (high - low) / many, deep = (out - inner) / many
  for (let i = 0; i < many; i++) { const w = out - i * deep, v = low + (i + 1) * rise + 0.008; s.box(u0, v - rise - 0.12, w - deep - 0.1, u1, v - 0.055, w, STONE, 'klrbt').box(u0, v - 0.055, w - deep - 0.04, u1, v, w + 0.03, STONE, 'klr'); if (!small) along(u0, u1, 1.5, (u) => s.box(u - 0.004, v - rise, w - 0.05, u + 0.004, v - 0.055, w + 0.002, WORN, 'ktblr')) }
}
/** The wall beside the upper flights: a block with a lantern at each end, a slope between them. */
function cheek(s: Shape, u: number) {
  const { low, high, from, to, long } = BLOCKS, a = u - CHEEK / 2, b = u + CHEEK / 2
  slab(s, [[from, 17.6], [from, low - 0.13], [from - long, low - 0.13], [to + long, high - 0.13], [to, high - 0.13], [to, 17.6]], a, b, STONE, true)
  slab(s, [[from + 0.05, low - 0.13], [from + 0.05, low], [from - long, low], [to + long, high], [to - 0.05, high], [to - 0.05, high - 0.13], [to + long, high - 0.13], [from - long, low - 0.13]], a - 0.05, b + 0.05, STONE, true)
}
const kerb = (s: Shape, line: Spot[], high: number, lift?: (u: number, w: number) => number) => { const k = KERB, low = high - 1.3; run(s, line, [[k, low], [k, high - 0.03], [k - 0.03, high], [0.03 - k, high], [-k, high - 0.03], [-k, low]], STONE, false, lift) }

/** Windmill palms: where, how tall their trunks, how far down their leaves hang. */
export const PALMS: [number, number, number, number][] = [[6.35, 22.2, 4.3, 2.5], [-6.5, 27.4, 1.7, 2.1], [6.9, 29.2, 0.55, 1.35], [6.7, 35.6, 1.1, 1.7], [-12.3, 38.1, 2.7, 2.2], [9.7, 38.3, 1.3, 1.9], [-7.6, 14.6, 1.5, 1.9], [7.2, 16.4, 0.7, 1.4]]
/** Shrubs cut round: where, how wide, how high. Those at the railing are seen from the street between its bars. */
const ROUND: [number, number, number, number][] = [
  [-6.9, 33.7, 1.55, 2.5], [-6.3, 24.3, 0.95, 1.3], [6.6, 25.7, 1.05, 1.5], [6.5, 32.4, 0.95, 1.35], [6.8, 38.4, 1, 1.5], [-6.7, 39.1, 0.9, 1.4], [-9.3, 38.9, 1.15, 1.7], [-13, 33.6, 1.1, 1.9], [-13.1, 30.8, 0.95, 1.5], [-13.3, 25.4, 1.05, 1.8], [-10.2, 32.9, 1.1, 1.3],
  [-9.6, 22.9, 0.9, 1.2], [-12.4, 22.8, 0.8, 1.3], [-13.4, 17, 0.9, 1.5], [-13.6, 11.6, 0.95, 1.7], [-10.6, 12.2, 1, 1.2], [-13.9, 6.2, 0.8, 1.4], [-11.3, 5.2, 0.9, 1.1], [-7.9, 9.4, 0.85, 1.1], [11.6, 38.7, 1.1, 1.7], [13.9, 34.6, 1.1, 1.8], [10.6, 32, 1.2, 1.5], [9.4, 26.3, 1.1, 1.4], [13.4, 25, 1.1, 1.9],
  [8.7, 18.9, 1, 1.3], [12.9, 18.6, 1.1, 1.7], [7.3, 11.2, 0.8, 1], [10.4, 7.2, 1, 1.4], [13.5, 5, 1, 1.7], [10.6, 2.6, 0.8, 1.2],
]
/** Low box along the kerbs. */
const LOW: Spot[][] = [[[-5.15, 36.9], [-5.15, 22.2], [-14, 22.2]], [[-14, 18], [-5.15, 18], [-5.15, 13.9]], [[5.15, 13.9], [5.15, 36.9]]]
/** Shrubs in flower: which of those above, and the colour. */
const ORANGE = paint([0.62, 0.17, 0.02], 'plain', { rough: 0.7 }), PINK = paint([0.55, 0.1, 0.16], 'plain', { rough: 0.7 }), FLOWERS = [[2, ORANGE], [3, ORANGE], [1, PINK], [21, ORANGE], [25, PINK], [6, PINK]] as const
function blossom(s: Shape, [u, w, r, high]: readonly number[], what: typeof ORANGE, seed: number, ground: Ground) {
  const [x, z] = at(u, w), y = ground(x, z), n = small ? 40 : 190
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + seed, up = 0.42 + 0.6 * own(i, seed), out = r * (up > 0.93 ? 1.06 - (up - 0.93) * 6 : 1.04), p: P3 = [x + Math.cos(a) * out, y + high * up + 0.03, z + Math.sin(a) * out], k = 0.018 + 0.017 * own(seed, i), t = own(i, 3) * 3, [c, d] = [Math.cos(t) * k, Math.sin(t) * k]
    s.flat([[p[0] + c, p[1] + k * 0.3, p[2] + d], [p[0] - d, p[1] - k * 0.6, p[2] + c], [p[0] - c, p[1] + k * 0.3, p[2] - d], [p[0] + d, p[1] + k * 0.9, p[2] - c]], what, true)
  }
}

/** What stands on the ground of the forecourt and what goes round it. */
let list: Figure[] = []
const build = (s: Shape, ground: Ground) => {
  railing(s); on(s, 0, 0)
  flight(s, WALK, FIRST[0], FIRST[1], FIRST[2] - 0.63, FIRST[2], MANY[0]); flight(s, FLIGHTS, SECOND[0], SECOND[1], LEVEL, SECOND[2], MANY[1]); flight(s, FLIGHTS, THIRD[0], THIRD[1], SECOND[2], TOP, MANY[2])
  // Blocks beside the first steps, as far as the wall of the railing.
  for (const u of [WALK[0] - 0.3, WALK[1] + 0.3]) s.box(u - 0.32, 16.6, FRONT - 0.2, u + 0.32, LEVEL + 0.3, 40.5, STONE, 'b').box(u - 0.37, LEVEL + 0.3, FRONT - 0.25, u + 0.37, LEVEL + 0.44, 40.5, STONE, '')
  for (const line of KERBS) kerb(s, line, 0, (_, w) => Math.max(bed(w) + 0.09, LEVEL + 0.2)); for (const line of EDGES) kerb(s, line, TOP + 0.24); for (const u of [FLIGHTS[0] - CHEEK / 2, FLIGHTS[1] + CHEEK / 2]) cheek(s, u)
  PALMS.forEach(([u, w, high, fall], i) => { const [x, z] = at(u, w); s.stand(x, ground(x, z), z, i * 1.3); palm(s, high, i * 7 + 3, fall) }); s.stand(0, 0, 0)
  FLOWERS.forEach(([k, what], i) => blossom(s, ROUND[k], what, i + 5, ground)); s.stand(0, 0, 0)
  list = carved.list.map((f): Figure => ({ ...f, of: 'marble' }))
}
export const yard: Thing = {
  name: 'forecourt of the Salesas', holes: [], shut: PLANTED.map((l) => l.map((p) => at(...p))), lamps: [], build,
  // Wheels stay on the walk: the upper flights are for feet, and so are the beds for nobody.
  posts: [...kept(), ...KERBS.flatMap((l) => fence(l.map((p) => at(...p)), 0.3)), ...fence([at(FLIGHTS[0], SECOND[0] + 0.35), at(FLIGHTS[1], SECOND[0] + 0.35)], 0.3)],
  room: [...kept().map((p) => ({ ...p, r: 1.1 })), ...[36, 38, 41.5, 43.5].map((w) => { const [x, z] = at(0.2, w); return { x, z, r: 3 } }), ...[-16.4, -18.4].map((u) => { const [x, z] = at(u, 20.1); return { x, z, r: 2 } })],
  leafy(s, ground) {
    ROUND.forEach(([u, w, r, high], i) => { const [x, z] = at(u, w), form = i % 3 === 1 ? drum(r, high) : [[0.62, 0], [0.88, 0.2], [1, 0.48], [0.95, 0.7], [0.74, 0.88], [0.42, 0.98], [0.01, 1.02]].map(([a, v]): Spot => [a * r, v * high]); clipped(s, x, z, ground(x, z) - 0.05, form, [LAUREL, BOX, LAUREL, YEW, BOX][i % 5]) })
    for (const l of LOW) hedge(s, l.map((p) => at(...p)), (x, z) => ground(x, z) - 0.05, 0.42, 0.46, BOX, { step: small ? 1.8 : 0.6 })
  },
  figures: (ground) => { if (!list.length) build(new Shape(), ground); return list },
}
/** Lanterns: tall ones over the beds at the walk, others on the blocks at the foot and the head of the steps. */
export const LANTERNS: { name: string; high: number; spots: Spot[] }[] = [
  { name: 'at the walk', high: 18.24, spots: [[WALK[0] - 1.05, 31.2], [WALK[1] + 1.05, 31.2]] }, { name: 'at the foot of the steps', high: BLOCKS.low - 0.1, spots: [FLIGHTS[0] - CHEEK / 2, FLIGHTS[1] + CHEEK / 2].map((u): Spot => [u, BLOCKS.from - BLOCKS.long / 2]) },
  { name: 'at the head of the steps', high: BLOCKS.high - 0.1, spots: [FLIGHTS[0] - CHEEK / 2, FLIGHTS[1] + CHEEK / 2].map((u): Spot => [u, BLOCKS.to + BLOCKS.long / 2]) },
]
export const lights: Thing[] = LANTERNS.map(({ name, high, spots }) => { const all = lanterns(`lanterns of the Salesas ${name}`, spots.map((p) => { const [x, z] = at(...p); return { x, z } }), high, CHURCH.turn); return { ...all, build: (s) => all.build(s, () => high) } })
