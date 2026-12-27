/** What stands about the great circle of the Plaza de España: three sculptures of looped steel, the pole of the flag, the way down to what lies below with its roof of milky glass, a round wall full of green, windows in the lawn, a cage of machines, a map of the city, gratings and the playground. */
import { small } from '../../core/small'
import { leaf, clipped } from '../leafy'
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { grown, lid, run } from './mould'

type Ground = (x: number, z: number) => number
const BRIGHT = paint([0.5, 0.51, 0.52], 'plain', { rough: 0.24, metal: 0.85 }), GREY = paint([0.2, 0.205, 0.21], 'plain', { rough: 0.45, metal: 0.4 }), DARK = paint([0.03, 0.031, 0.034], 'plain', { rough: 0.5, metal: 0.3 }), WHITE = paint([0.47, 0.47, 0.455], 'plain', { rough: 0.55 }), GRANITE = paint([0.53, 0.52, 0.485], 'stone', { rough: 0.72 }), CONCRETE = paint([0.5, 0.495, 0.47], 'stone', { rough: 0.8 })
/** Milky glass with a light behind it. */
const OPAL = paint([0.3, 0.37, 0.37], 'lamp', { rough: 0.12, glow: 0.8 }), PANE = paint([0.016, 0.02, 0.024], 'plain', { rough: 0.07, metal: 0.2 }), WARM = paint([1, 0.82, 0.58], 'lamp', { glow: 1.5 }), SOIL = paint([0.07, 0.05, 0.034], 'plain', { rough: 0.95 }), ROPE = paint([0.3, 0.035, 0.03], 'plain', { rough: 0.85 }), TIMBER = paint([0.33, 0.2, 0.1], 'plain', { rough: 0.7 }), BLUE = paint([0.03, 0.13, 0.3], 'plain', { rough: 0.45 }), TIN = paint([0.3, 0.3, 0.29], 'plain', { rough: 0.6 })

/** Where the loops of steel stand, how wide and high they are. */
export const LOOPS: [x: number, z: number, wide: number, high: number, seed: number][] = [[-798.1, -563.4, 2.9, 5.6, 3], [-852.1, -624.7, 2.7, 5.2, 11], [-770.5, -585, 3.1, 5.9, 23]]
/** One long tube without an end that turns about itself nine times, every turn larger or smaller, tilted another way and somewhere else. */
export function loop(wide: number, high: number, seed: number): P3[] {
  const turns = 9, steps = small ? 16 : 30, n = turns * steps, wave = (t: number, k: number, by: number) => Math.sin(t * k + seed * by + by)
  const out: P3[] = []
  for (let i = 0; i <= n; i++) {
    // Once round everything for t, nine times for a; all that changes comes back to where it began.
    const t = ((i % n) / n) * Math.PI * 2, a = t * turns, r = wide * (0.52 + 0.2 * wave(t, 2, 1.7) + 0.16 * wave(t, 5, 0.6)), lean = 0.95 * wave(t, 1, 2.3) + 0.55 * wave(t, 4, 1.1), yaw = 2.2 * wave(t, 1, 0.9) + 1.1 * wave(t, 3, 2.9)
    const mx = wide * 0.34 * wave(t, 3, 0.4), mz = wide * 0.34 * wave(t, 2, 3.3), my = high * (0.44 + 0.13 * wave(t, 2, 0.8))
    const p = Math.cos(a) * r, q = Math.sin(a) * r, up = q * Math.cos(lean) * (high / wide) * 0.5, flat = q * Math.sin(lean)
    out.push([mx + p * Math.cos(yaw) - flat * Math.sin(yaw), my + up, mz + p * Math.sin(yaw) + flat * Math.cos(yaw)])
  }
  // It rests on its lowest turn and reaches as high as it should.
  const ys = out.map((p) => p[1]), low = Math.min(...ys), all = Math.max(...ys) - low
  return out.map(([x, y, z]): P3 => [x, 0.06 + ((y - low) / all) * (high - 0.12), z])
}

/** The round wall about a grove, metres on the map. */
export const GROVE = { x: -778.3, z: -635.4, r: 3.9, thick: 0.42, high: 1.02 }
/** The way down: its middle line from the pavement to the door below, and half its width. */
export const DOWN = { from: [-774.79, -624.05] as Spot, to: [-778.54, -630.15] as Spot, half: 0.62, deep: 3.4 }
const LONG = Math.hypot(DOWN.to[0] - DOWN.from[0], DOWN.to[1] - DOWN.from[1]), INTO: Spot = [(DOWN.to[0] - DOWN.from[0]) / LONG, (DOWN.to[1] - DOWN.from[1]) / LONG]
/** Seen from its foot: who goes down looks along -w. */
const WELL = { x: DOWN.from[0], z: DOWN.from[1], turn: Math.atan2(INTO[0], -INTO[1]) }
const corner = (u: number, w: number) => turned(WELL, u, w)
export const HOLE: Spot[] = [corner(-DOWN.half, 0), corner(DOWN.half, 0), corner(DOWN.half, -LONG), corner(-DOWN.half, -LONG)]
/** The roof of glass beside it. */
export const ROOF: Spot[] = [[-784.4, -626.6], [-782, -624.2], [-777.55, -626.75], [-779.7, -629.3]]
const DOME = { x: -771.1, z: -625.8, r: 1.1 }, STRIP = { x: -764.7, z: -632.5, turn: 0.88, long: 5.5, deep: 2.1 }
export const POLE = { x: -783.7, z: -670.8, high: 12.4 }
const CAGE = { x: -816.9, z: -652, turn: 0.835, wide: 4.8, deep: 3.7, high: 2.35 }, MAP = { x: -812.2, z: -671.2, turn: 0.6 }
const GRATINGS: [x: number, z: number, turn: number, wide: number, deep: number][] = [[-922, -493, 0.5, 4.9, 4.2], [-917, -467, 0.75, 2.2, 1.9], [-856.3, -637.6, -0.62, 2.6, 2]]
const PLAY = { x: -924, z: -563.2, turn: 0.35 }, SWING = { x: -923.6, z: -570.2, turn: -1.03 }

function below(s: Shape, ground: Ground) {
  const y = ground(...corner(0, 0.6)), h = DOWN.half, steps = 20, rise = DOWN.deep / steps, tread = 0.285, floor = -DOWN.deep
  s.stand(WELL.x, y, WELL.z, WELL.turn)
  for (let i = 0; i < steps; i++) { const w = -i * tread, v = -i * rise; s.flat([[-h, v - rise, w], [h, v - rise, w], [h, v, w], [-h, v, w]], CONCRETE).flat([[-h, v - rise, w], [h, v - rise, w], [h, v - rise, w - tread], [-h, v - rise, w - tread]], GRANITE).flat([[-h, v + 0.002, w + 0.05], [h, v + 0.002, w + 0.05], [h, v + 0.002, w + 0.01], [-h, v + 0.002, w + 0.01]], DARK) }
  s.flat([[-h, floor, -steps * tread], [h, floor, -steps * tread], [h, floor, -LONG], [-h, floor, -LONG]], GRANITE)
  s.flat([[-h, 0.95, 0], [-h, 0.95, -LONG], [-h, floor, -LONG], [-h, floor, 0]], CONCRETE).flat([[h, floor, 0], [h, floor, -LONG], [h, 0.95, -LONG], [h, 0.95, 0]], CONCRETE).flat([[-h, floor, -LONG], [h, floor, -LONG], [h, 0.95, -LONG], [-h, 0.95, -LONG]], CONCRETE)
  // The door below, light behind its glass.
  s.box(-0.56, floor, -LONG, 0.56, floor + 2.2, -LONG + 0.05, GREY, 'kb').box(-0.5, floor + 0.08, -LONG + 0.05, -0.02, floor + 2.13, -LONG + 0.055, OPAL, 'kbt').box(0.02, floor + 0.08, -LONG + 0.05, 0.5, floor + 2.13, -LONG + 0.055, OPAL, 'kbt')
  // The parapet round three sides, and rails.
  const t = 0.2, top = 0.98
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [-h - t, -h] : [h, h + t]
    s.box(a, -0.6, -LONG - t, b, top, 0.1, CONCRETE, 'b').box(a - 0.02, top, -LONG - t - 0.02, b + 0.02, top + 0.05, 0.12, WHITE, 'b')
    s.tube([[e * (h - 0.07), 0.92, 0.05], [e * (h - 0.07), 0.92, -0.1], [e * (h - 0.07), 0.92 - DOWN.deep, -steps * tread], [e * (h - 0.07), 0.92 - DOWN.deep, -LONG + 0.2]], 0.021, BRIGHT, 6)
    s.box(e * (h - 0.012) - 0.012, floor + 2.3, -LONG + 0.1, e * (h - 0.012) + 0.012, floor + 2.36, -1.2, WARM)
  }
  s.box(-h, -0.6, -LONG - t, h, top, -LONG, CONCRETE, 'blr').box(-h + 0.02, top, -LONG - t - 0.02, h - 0.02, top + 0.05, -LONG + 0.02, WHITE, 'blr')
  // The roof beside it, white all round, milky glass in six fields.
  s.stand(0, 0, 0, 0)
  const low = ROOF.map((p) => ground(...p)), up = Math.max(...low) + 0.42
  run(s, ROOF, [[0, up - 1.2], [0, up - 0.02], [-0.03, up], [-0.26, up], [-0.28, up - 0.03]], WHITE)
  lid(s, grown(ROOF, -0.27), up - 0.03, OPAL)
  const inner = grown(ROOF, -0.27), mid = (a: Spot, b: Spot, k: number): P3 => [a[0] + (b[0] - a[0]) * k, up - 0.012, a[1] + (b[1] - a[1]) * k]
  for (const k of [1 / 3, 2 / 3]) s.bar(mid(inner[1], inner[2], k), mid(inner[0], inner[3], k), 0.05, 0.05, WHITE)
  s.bar(mid(inner[0], inner[1], 0.5), mid(inner[3], inner[2], 0.5), 0.05, 0.05, WHITE)
}

function lawn(s: Shape, ground: Ground) {
  const { x, z, r, thick, high } = GROVE, y = ground(x, z)
  s.stand(x, y, z).lathe([[r, -0.5], [r, high - 0.04], [r - 0.04, high], [r - thick + 0.04, high], [r - thick, high - 0.04], [r - thick, 0.5]], 56, CONCRETE).lathe([[r - thick, 0.55], [0, 0.72]], 24, SOIL)
  s.stand(DOME.x, ground(DOME.x, DOME.z), DOME.z).lathe([[DOME.r + 0.12, -0.4], [DOME.r + 0.12, 0.16], [DOME.r, 0.18]], 32, WHITE).lathe(Array.from({ length: 8 }, (_, i): [number, number] => { const a = (i / 7) * Math.PI * 0.5; return [Math.cos(a) * DOME.r, 0.18 + Math.sin(a) * 0.62] }), 32, OPAL)
  const { long, deep } = STRIP
  s.stand(STRIP.x, ground(STRIP.x, STRIP.z), STRIP.z, STRIP.turn)
  s.box(-long / 2, -0.7, -deep / 2, long / 2, 0.42, deep / 2, WHITE, 'b')
  for (let i = 0; i < 5; i++) { const u = -long / 2 + 0.3 + i * 1.02; s.box(u, 0.42, -deep / 2 + 0.25, u + 0.74, 0.45, deep / 2 - 0.25, PANE, 'b').box(u - 0.05, 0.4, -deep / 2 + 0.2, u + 0.79, 0.435, deep / 2 - 0.2, GREY, 'b') }
}

/** Machines that breathe for the rooms below, in a cage of steel mesh. */
function cage(s: Shape, ground: Ground) {
  const { wide, deep, high } = CAGE, w = wide / 2, d = deep / 2
  s.stand(CAGE.x, ground(CAGE.x, CAGE.z) - 0.05, CAGE.z, CAGE.turn).box(-w - 0.15, -0.6, -d - 0.15, w + 0.15, 0.12, d + 0.15, CONCRETE, 'b')
  const sides: [Spot, Spot][] = [[[-w, d], [w, d]], [[w, d], [w, -d]], [[w, -d], [-w, -d]], [[-w, -d], [-w, d]]], thin = small ? 0.16 : 0.075
  for (const [a, b] of sides) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (k: number, v: number): P3 => [a[0] + ((b[0] - a[0]) * k) / l, v, a[1] + ((b[1] - a[1]) * k) / l], n = Math.round(l / 1.25)
    for (let i = 0; i < n; i++) s.bar(at((i * l) / n, 0.1), at((i * l) / n, high), 0.06, 0.06, GREY, [1, 0, 0], true)
    for (const v of [0.18, high * 0.5, high - 0.03]) s.bar(at(0, v), at(l, v), 0.04, 0.05, GREY)
    // Mesh: flat strips, each seen from both sides.
    for (let k = thin; k < l; k += thin) s.flat([at(k, 0.18), at(k + 0.012, 0.18), at(k + 0.012, high - 0.05), at(k, high - 0.05)], GREY, true)
    for (let v = 0.3; v < high - 0.1; v += 0.3) s.flat([at(0, v), at(l, v), at(l, v + 0.012), at(0, v + 0.012)], GREY, true)
  }
  for (const [u, deep_, tall] of [[-1.35, 1.1, 1.5], [0.15, 1.1, 1.5], [1.5, 0.9, 1.1]]) {
    s.box(u - 0.6, 0.12, -deep_ / 2, u + 0.6, 0.12 + tall, deep_ / 2, TIN, 'b')
    for (let i = 0; i < 9; i++) s.box(u - 0.52, 0.32 + i * 0.09, deep_ / 2, u + 0.52, 0.36 + i * 0.09, deep_ / 2 + 0.02, DARK, 'k')
    s.lathe([[0.42, 0.12 + tall], [0.42, 0.2 + tall], [0.36, 0.2 + tall], [0.3, 0.14 + tall], [0, 0.14 + tall]], 20, GREY, u, 0)
  }
}

/** A plan of the quarter on a slab of steel, its streets in white on blue. */
function stele(s: Shape, ground: Ground) {
  s.stand(MAP.x, ground(MAP.x, MAP.z), MAP.z, MAP.turn).box(-0.52, -0.1, -0.07, 0.52, 2.25, 0.07, GREY, 'b').box(-0.52, 1.98, -0.075, 0.52, 2.17, 0.075, BLUE, 'tb')
  for (const e of [1, -1]) {
    const w = e * 0.072, at = (u: number, v: number): P3 => [u * e, v, w]
    s.flat([at(-0.44, 0.78), at(0.44, 0.78), at(0.44, 1.88), at(-0.44, 1.88)], paint([0.5, 0.52, 0.5], 'plain', { rough: 0.2 }))
    const line = (a: Spot, b: Spot, wide: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: Spot = [-(b[1] - a[1]) / l * wide / 2, (b[0] - a[0]) / l * wide / 2], put = (p: Spot, k: number): P3 => [(p[0] + n[0] * k) * e, p[1] + n[1] * k, w + e * 0.002]; s.flat([put(a, -1), put(b, -1), put(b, 1), put(a, 1)], WHITE) }
    for (const [a, b, wide] of [[[-0.44, 1.7], [0.44, 1.2], 0.035], [[-0.2, 0.78], [0.1, 1.88], 0.03], [[-0.44, 1.05], [0.44, 1.5], 0.016], [[0.25, 0.78], [0.38, 1.88], 0.014], [[-0.44, 1.38], [0.1, 0.78], 0.014], [[-0.36, 0.78], [-0.3, 1.88], 0.012], [[-0.44, 0.92], [0.44, 0.86], 0.012]] as [Spot, Spot, number][]) line(a, b, wide)
    s.lathe([[0, 1.36], [0.03, 1.4], [0, 1.46]], 8, ROPE, e * 0.02, w)
  }
}

function gratings(s: Shape, ground: Ground) {
  s.stand(0, 0, 0, 0)
  for (const [x, z, turn, wide, deep] of GRATINGS) {
    const at = (u: number, w: number, up: number): P3 => { const [px, pz] = turned({ x, z, turn }, u, w); return [px, ground(px, pz) + up, pz] }, w = wide / 2, d = deep / 2
    // It lies on the ground as the ground lies: in strips.
    const n = Math.ceil(deep / 0.9)
    for (let j = 0; j < n; j++) { const a = -d + (j * deep) / n, b = a + deep / n; s.flat([at(-w, b, 0.012), at(w, b, 0.012), at(w, a, 0.012), at(-w, a, 0.012)], DARK) }
    for (let u = -w; u <= w + 0.01; u += small ? 0.24 : 0.12) for (let j = 0; j < n; j++) { const a = -d + (j * deep) / n, b = a + deep / n; s.flat([at(u - 0.012, b, 0.024), at(u + 0.012, b, 0.024), at(u + 0.012, a, 0.024), at(u - 0.012, a, 0.024)], BRIGHT) }
    for (const [a, b] of [[at(-w, d, 0.02), at(w, d, 0.02)], [at(w, d, 0.02), at(w, -d, 0.02)], [at(w, -d, 0.02), at(-w, -d, 0.02)], [at(-w, -d, 0.02), at(-w, d, 0.02)]]) s.bar(a, b, 0.09, 0.05, GREY)
  }
}

/** White arches that cross, a net of ropes between them; two swings; a round of rubber beneath. */
function playground(s: Shape, ground: Ground) {
  s.stand(PLAY.x, ground(PLAY.x, PLAY.z), PLAY.z, PLAY.turn)
  const arch = (a: number, k: number): P3 => { const t = (k - 0.5) * Math.PI, r = 2.25; return [Math.cos(a) * Math.sin(t) * r, Math.cos(t) * 2.9 - 0.1, Math.sin(a) * Math.sin(t) * r] }, legs = [0, 1, 2].map((i) => (i / 3) * Math.PI)
  for (const a of legs) s.tube(Array.from({ length: 21 }, (_, i) => arch(a, i / 20)), 0.055, WHITE, 8)
  const ribs = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), on = (a: number, h: number): P3 => { const t = Math.acos(Math.min((h + 0.1) / 2.9, 1)), r = Math.sin(t) * 2.12; return [Math.cos(a) * r, h, Math.sin(a) * r] }
  for (const h of [0.45, 0.9, 1.35, 1.8, 2.2, 2.55]) { const ring = ribs.map((a) => on(a, h)); for (let i = 0; i < ring.length; i++) s.tube([ring[i], ring[(i + 1) % ring.length]], 0.012, ROPE, 4) }
  for (const a of ribs) s.tube([0.02, 0.45, 0.9, 1.35, 1.8, 2.2, 2.55, 2.78].map((h) => on(a, h)), 0.012, ROPE, 4)
  s.lathe([[0.16, 2.72], [0.18, 2.8], [0.1, 2.9], [0, 2.92]], 14, WHITE)
  s.stand(SWING.x, ground(SWING.x, SWING.z), SWING.z, SWING.turn)
  for (const e of [-1, 1]) for (const f of [-1, 1]) s.tube([[e * 2.2, -0.1, f * 1.05], [e * 1.95, 2.35, 0]], 0.05, TIMBER, 8)
  s.tube([[-2.1, 2.35, 0], [2.1, 2.35, 0]], 0.055, WHITE, 8)
  for (const c of [-0.95, 0.95]) { for (const e of [-1, 1]) s.tube([[c + e * 0.24, 2.3, 0], [c + e * 0.24, 0.48, 0]], 0.008, GREY, 4); s.box(c - 0.27, 0.44, -0.1, c + 0.27, 0.48, 0.1, DARK) }
}

/** The pole of the flag; the flag itself moves, see flag.ts. */
const pole = (s: Shape, ground: Ground) => s.stand(POLE.x, ground(POLE.x, POLE.z), POLE.z).lathe([[0.2, -0.2], [0.2, 0.03], [0.12, 0.05], [0.115, 1.2], [0.062, POLE.high], [0.085, POLE.high + 0.02], [0.08, POLE.high + 0.1], [0, POLE.high + 0.14]], 14, BRIGHT)

const LEAVES = [leaf([0.055, 0.1, 0.03], 0.7), leaf([0.085, 0.13, 0.035], 0.9), leaf([0.05, 0.085, 0.032], 0.4)]
export const pieces: Thing = {
  name: 'pieces of the Plaza de España',
  holes: [HOLE],
  posts: [...LOOPS.map(([x, z, r]) => ({ x, z, r: r * 0.8 })), ...fence([corner(-1, 0.1), corner(-1, -LONG - 0.2), corner(1, -LONG - 0.2), corner(1, 0.1)], 0.25, true), { ...DOME, r: DOME.r + 0.15 }, { x: POLE.x, z: POLE.z, r: 0.25 }, { x: MAP.x, z: MAP.z, r: 0.6 },
    ...fence(ROOF, 0.35, true), ...fence([[-1, 0], [1, 0]].map(([k]) => turned(STRIP, k * 1.8, 0)), 1), ...fence([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => turned(CAGE, (a * CAGE.wide) / 2, (b * CAGE.deep) / 2)), 0.3, true), { x: PLAY.x, z: PLAY.z, r: 2.4 }, ...fence([turned(SWING, -2, 0), turned(SWING, 2, 0)], 0.8), { x: GROVE.x, z: GROVE.z, r: GROVE.r + 0.1 }],
  room: [{ x: -777, z: -627, r: 5.2 }, { x: MAP.x, z: MAP.z, r: 1.4 }, { x: PLAY.x, z: PLAY.z, r: 3.2 }, { x: SWING.x, z: SWING.z, r: 3.2 }, { x: CAGE.x, z: CAGE.z, r: 3 }],
  shut: [ROOF, [...Array(8)].map((_, i): Spot => [PLAY.x + Math.cos((i / 8) * 6.283) * 2.6, PLAY.z + Math.sin((i / 8) * 6.283) * 2.6])],
  lamps: [{ x: -780.8, z: -626.8, high: 0.7, power: 0.35, tone: [0.9, 0.95, 1], reach: 7 }, { x: corner(0, -3)[0], z: corner(0, -3)[1], high: 0.6, power: 0.3, tone: [1, 0.82, 0.58], reach: 5 }, ...LOOPS.map(([x, z]) => ({ x: x + 1.5, z: z + 1.5, high: 0.5, power: 0.4, tone: [1, 0.86, 0.68] as [number, number, number], reach: 7 }))],
  build(s, ground) {
    for (const [x, z, wide, high, seed] of LOOPS) s.stand(x, ground(x, z), z).tube(loop(wide, high, seed), 0.05, BRIGHT, 8)
    below(s, ground); lawn(s, ground); cage(s, ground); stele(s, ground); gratings(s, ground); playground(s, ground); pole(s, ground)
  },
  flags: (ground) => [{ x: POLE.x, y: ground(POLE.x, POLE.z) + POLE.high - 0.25, z: POLE.z, way: [-0.8, 0.6], long: 4.1 }],
  leafy(s, ground) {
    s.stand(0, 0, 0, 0)
    const y = ground(GROVE.x, GROVE.z) + 0.5
    for (let i = 0; i < (small ? 14 : 30); i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.6) / 30) * 2.95, wide = 0.42 + 0.22 * Math.abs(Math.sin(i * 5.1)), high = 0.55 + 0.6 * Math.abs(Math.sin(i * 3.7))
      clipped(s, GROVE.x + Math.cos(a) * r, GROVE.z + Math.sin(a) * r, y, [[wide * 0.6, 0], [wide * 0.96, high * 0.3], [wide, high * 0.55], [wide * 0.8, high * 0.82], [wide * 0.42, high * 0.97], [0.01, high]], LEAVES[i % 3])
    }
  },
}
