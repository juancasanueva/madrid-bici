/** The ways down to the Metro: a hole in the pavement with steps, a parapet with an iron railing round it, and an arch with a lamp and the name over the first step. */
import type { Lamp } from '../light/lamps'
import type { Hole } from './hole'
import type { Pole } from './props'
import { paint, type P3, type Shape } from './shape'
import { SOL_LIFT, SOL_MOUTHS, STATION } from './sol/places'
import { strokes, write } from './strokes'
import { fence, turned, type Thing } from './thing'

/** x, z: the middle of the first step; the stairs go down against the way `turn` looks. */
export interface Mouth { x: number; z: number; turn: number; long: number; wide: number; name: string; lift: boolean }

/** A step, and how high the pavement lies over the way in below. */
const RISE = 0.17, TREAD = 0.3, HEAD = 2.3
const LONG = 4.5, WIDE = 2.3, WALL = 0.28, HIGH = 0.42, RAIL = 1.16, ARCH = 3.05
/** Half the outer width, and how far the parapet goes round the far end. */
const LIFT = { half: 1.05, high: 2.9 }

/** Where the city has them: as the map says, along the street, where there is room. The Puerta del Sol has its own, measured one by one. */
export function mouthsOf({ metro, trees }: { metro: [number, number, number, string][]; trees: number[][] }, wall: (x: number, z: number) => number, road: (x: number, z: number) => number): Mouth[] {
  const out: Mouth[] = SOL_MOUTHS.map(({ from: [x, z], to, name }) => ({ x, z, turn: Math.atan2(to[0] - x, z - to[1]), long: 5.4, wide: 2.6, name, lift: false }))
  out.push({ x: SOL_LIFT[0], z: SOL_LIFT[1], turn: SOL_LIFT[2], long: 0, wide: 0, name: 'SOL', lift: true })
  const middle = (m: Mouth) => turned(m, 0, -m.long / 2)
  for (const [x, z, a, name] of metro) {
    if (Math.hypot(x - STATION.x, z - STATION.z) < 4 || out.slice(0, SOL_MOUTHS.length + 1).some((m) => Math.hypot(m.x - x, m.z - z) < 12)) continue
    if (wall(x, z) <= 2.6 || road(x, z) >= -1.6 || trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 3.3)) continue
    if (out.some((m) => { const [mx, mz] = middle(m); return Math.hypot(mx - x, mz - z) < 5.2 })) continue
    const lift = name === 'Ascensor', long = lift ? 0 : LONG
    // Along the street, else across it; nothing of it may reach a kerb or a house.
    for (const way of [1, -1, 2, 0]) {
      const b = a + (way * Math.PI) / 2, turn = Math.atan2(-Math.cos(b), Math.sin(b)), [fx, fz] = turned({ x, z, turn }, 0, long / 2)
      const m = { x: fx, z: fz, turn, long, wide: lift ? 0 : WIDE, name: name.split(',')[0].toUpperCase() || 'METRO', lift }, half = lift ? LIFT.half : WIDE / 2 + WALL
      if (![[-half, 0.4], [half, 0.4], [half, -long / 2], [-half, -long / 2], [half, -long - WALL], [-half, -long - WALL]].every(([u, w]) => { const p = turned(m, u, w); return wall(...p) > 0.6 && road(...p) < -0.4 })) continue
      out.push(m)
      break
    }
  }
  return out
}

/** The opening in the ground, a finger inside the parapet. */
export const holeOf = (m: Mouth): Hole => { const h = m.wide / 2 + 0.02; return [turned(m, -h, 0), turned(m, h, 0), turned(m, h, -m.long), turned(m, -h, -m.long)] }

/** For wheels and feet: all round, the first step as well; and nobody stands inside. */
export function postsOf(m: Mouth): Pole[] {
  const R = 0.32, h = (m.lift ? LIFT.half : m.wide / 2 + WALL) - R, a = (m.lift ? LIFT.half : 0.1) - R, b = (m.lift ? -LIFT.half : -m.long - WALL) + R
  const inside = m.lift ? [] : fence([turned(m, 0, a - h * 0.8), turned(m, 0, b + h * 0.8)], h * 0.8)
  return [...fence([turned(m, -h, a), turned(m, h, a), turned(m, h, b), turned(m, -h, b)], R, true), ...inside]
}
const roomOf = (m: Mouth): Pole[] => (m.lift ? [{ x: m.x, z: m.z, r: 1.9 }] : [1, 0, -1].map((k) => { const [x, z] = turned(m, 0, -m.long / 2 + (k * m.long) / 2); return { x, z, r: 2 } }))
const lampOf = (m: Mouth): Lamp => { const [x, z] = turned(m, 0, 0.15); return { x, z, high: 2.6, power: m.lift ? 0.3 : 0.45, tone: [1, 0.86, 0.66], reach: 9 } }

const GRANITE = paint([0.3, 0.29, 0.275], 'stone', { rough: 0.8 }), IRON = paint([0.018, 0.019, 0.02], 'plain', { rough: 0.42, metal: 0.2 }), STEEL = paint([0.55, 0.55, 0.54], 'plain', { rough: 0.28, metal: 0.9 })
const PLATE = paint([0.72, 0.7, 0.64], 'plain', { rough: 0.35 }), INK = paint([0.02, 0.03, 0.06], 'plain', { rough: 0.4 }), RED = paint([0.42, 0.014, 0.018], 'plain', { rough: 0.25 }), WHITE = paint([0.8, 0.79, 0.76], 'plain', { rough: 0.3 })
const MILK = paint([1, 0.8, 0.52], 'lamp', { glow: 1.5 })

/** A round enamel sign, read from both sides. */
function badge(s: Shape, v: number, w: number, r: number) {
  const n = 28, ring = (k: number, d: number, side: number): P3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 * side; return [Math.cos(a) * k, v + Math.sin(a) * k, w + d * side] })
  for (const side of [1, -1]) { s.flat(ring(r, 0.03, side), WHITE).flat(ring(r * 0.9, 0.033, side), RED); write(s, 'M', 0, v - r * 0.42, w, r * 0.84, r * 0.17, WHITE, 0.037, side < 0) }
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; s.flat([[Math.cos(a) * r, v + Math.sin(a) * r, w + 0.03], [Math.cos(a) * r, v + Math.sin(a) * r, w - 0.03], [Math.cos(b) * r, v + Math.sin(b) * r, w - 0.03], [Math.cos(b) * r, v + Math.sin(b) * r, w + 0.03]], IRON) }
}

/** Everything of one way down. ground: how high the pavement lies at a place of the map. */
export function mouth(s: Shape, m: Mouth, ground: (x: number, z: number) => number): P3[][] | void {
  const y0 = ground(m.x, m.z)
  s.stand(m.x, y0, m.z, m.turn)
  if (m.lift) return cabin(s)
  const up = (u: number, w: number) => ground(...turned(m, u, w)) - y0, half = m.wide / 2, end = -m.long, n = Math.floor(m.long / TREAD), deep = n * RISE, out = half + WALL
  // Steps, darker the deeper; the last ones lie in the light from below.
  for (let i = 0; i < n; i++) {
    const y = -(i + 1) * RISE, w = -i * TREAD, t = i / n, k = 1 - t * 0.35, tread = paint([0.2 * k, 0.195 * k, 0.187 * k], 'stone', { rough: 0.75, shade: 0.12 + t * 0.4 }), riser = paint([0.15 * k, 0.147 * k, 0.142 * k], 'stone', { rough: 0.8, shade: 0.25 + t * 0.4 })
    s.flat([[-half, y, w], [half, y, w], [half, y + RISE, w], [-half, y + RISE, w]], riser)
    s.flat([[-half, y, w], [half, y, w], [half, y, w - TREAD], [-half, y, w - TREAD]], tread)
    s.box(-half, y - 0.002, w - 0.05, half, y + 0.004, w - 0.015, paint([0.5 * k, 0.42 * k, 0.12 * k], 'plain', { rough: 0.6 }), 'klrb')
  }
  // The shaft: white tiles, in strips so that it can grow dark on the way down.
  const strips = 6, foot = -deep - 0.02
  for (let i = 0; i < strips; i++) {
    const w0 = (end * i) / strips, w1 = (end * (i + 1)) / strips, t = (i + 0.5) / strips, tile = (k: number) => paint([0.56 * k, 0.55 * k, 0.51 * k], 'tile', { rough: 0.22, shade: 0.1 + 0.5 * t * (1.4 - k) })
    for (const side of [1, -1]) {
      const u = side * half, low = foot, mid = -RISE - (m.long * t) / TREAD * RISE * 0.45
      for (const [v0, v1, k] of [[low, mid, 0.8], [mid, 0.02, 1]] as const) { const q: P3[] = [[u, v0, w0], [u, v0, w1], [u, i === strips - 1 && v1 > 0 ? up(u, w1) + 0.1 : v1 + (v1 > 0 ? up(u, w1) : 0), w1], [u, v1 + (v1 > 0 ? up(u, w0) : 0), w0]]; s.flat(side > 0 ? q.reverse() : q, tile(k)) }
    }
  }
  // Over the way in below: tiles with a dark band; behind it a lit passage.
  const lintel = foot + HEAD, far = end - 3.2, back = up(0, end) + 0.05
  s.flat([[-half, lintel, end], [half, lintel, end], [half, back, end], [-half, back, end]], paint([0.5, 0.49, 0.46], 'tile', { rough: 0.22, shade: 0.25 }))
  s.box(-half, lintel, end, half, lintel + 0.24, end + 0.05, paint([0.05, 0.06, 0.075], 'plain', { rough: 0.35 }), 'klr')
  write(s, m.name, 0, lintel + 0.06, end + 0.05, Math.min(0.12, (m.wide - 0.3) / strokes(m.name).wide), 0.018, paint([0.8, 0.78, 0.7], 'lamp', { glow: 0.5 }))
  const lit = (k: number, tone = [1, 0.93, 0.8]) => paint(tone.map((c) => c * k), 'plain', { rough: 0.4, glow: 0.4 })
  s.flat([[-half, foot, end], [half, foot, end], [half, foot, far], [-half, foot, far]], lit(0.16, [0.8, 0.74, 0.66]))
  s.flat([[-half, lintel, far], [half, lintel, far], [half, lintel, end], [-half, lintel, end]], lit(0.4))
  for (const side of [1, -1]) { const u = side * half, q: P3[] = [[u, foot, far], [u, foot, end], [u, lintel, end], [u, lintel, far]]; s.flat(side > 0 ? q : q.reverse(), lit(0.34)) }
  s.flat([[-half, foot, far], [half, foot, far], [half, lintel, far], [-half, lintel, far]], lit(0.28)).box(-half + 0.3, foot + 0.35, far, -0.12, lintel - 0.4, far + 0.03, paint([0.75, 0.9, 1], 'plain', { glow: 0.7 }), 'k').box(0.12, foot + 0.35, far, half - 0.3, lintel - 0.4, far + 0.03, paint([1, 0.72, 0.5], 'plain', { glow: 0.6 }), 'k')
  s.box(-0.12, lintel - 0.05, far, 0.12, lintel - 0.01, end, paint([1, 0.97, 0.9], 'plain', { glow: 2 }), 't')
  // Handrails of steel on both walls.
  for (const side of [1, -1]) { const u = side * (half - 0.09), y = 0.92; s.tube([[u, y - 0.12, 0.1], [u, y, -0.12], [u, y - deep, end], [u, y - deep, end - 0.4]], 0.022, STEEL); for (let w = -0.5; w > end; w -= 1.15) s.bar([u, y + (w / m.long) * deep, w], [u + side * 0.09, y + (w / m.long) * deep, w], 0.015, 0.015, STEEL) }

  // The parapet, along the slope of the street, with a worn coping.
  const cope = 0.05, side = (u0: number, w0: number, u1: number, w1: number) => {
    const y = HIGH / 2 - 0.15
    s.bar([u0, up(u0, w0) + y, w0], [u1, up(u1, w1) + y, w1], WALL, HIGH + 0.3, GRANITE, [0, 1, 0], true).bar([u0, up(u0, w0) + HIGH + 0.03, w0], [u1, up(u1, w1) + HIGH + 0.03, w1], WALL + cope, 0.06, paint([0.36, 0.35, 0.33], 'stone', { rough: 0.6 }), [0, 1, 0], true)
  }
  const u = half + WALL / 2, w = end - WALL / 2
  side(u, 0.02, u, end - WALL); side(-u, 0.02, -u, end - WALL); side(-half, w, half, w)
  rail(s, [-u, 0], [-u, w], up); rail(s, [-u, w], [u, w], up); rail(s, [u, w], [u, 0], up)
  arch(s, m, u, out)
}

/** Black iron between two places: posts with balls on them, bars as thin as a finger, a ring under the rail between every two. */
function rail(s: Shape, a: [number, number], b: [number, number], up: (u: number, w: number) => number) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(long / 1.35)), at = (t: number, v: number): P3 => { const u = a[0] + (b[0] - a[0]) * t, w = a[1] + (b[1] - a[1]) * t; return [u, up(u, w) + v, w] }, low = HIGH + 0.06
  for (let i = 0; i <= n; i++) {
    const p = at(i / n, 0)
    s.bar([p[0], p[1] + low, p[2]], [p[0], p[1] + RAIL + 0.02, p[2]], 0.045, 0.045, IRON, [0, 0, 1]).lathe([[0, 0], [0.032, 0.018], [0.036, 0.045], [0.02, 0.075], [0, 0.085]].map(([r, y]) => [r, p[1] + RAIL + 0.02 + y] as [number, number]), 7, IRON, p[0], p[2])
  }
  for (const [v, k] of [[low + 0.07, 0.022], [RAIL - 0.13, 0.018], [RAIL, 0.03]]) s.bar(at(0, v), at(1, v), k * 1.3, k, IRON)
  const bars = Math.round(long / 0.125)
  for (let i = 1; i < bars; i++) if (Math.abs(((i / bars) * n) % 1) > 0.06) s.bar(at(i / bars, low + 0.07), at(i / bars, RAIL - 0.13), 0.013, 0.013, IRON, [0, 0, 1])
}

/** Over the first step: two posts, a beam with scrolls, a lamp, the round sign, the name. */
function arch(s: Shape, m: Mouth, u: number, out: number) {
  for (const side of [1, -1]) {
    s.lathe([[0.075, HIGH + 0.06], [0.075, HIGH + 0.2], [0.05, HIGH + 0.26], [0.042, ARCH - 0.3], [0.06, ARCH - 0.26], [0.06, ARCH - 0.16], [0.042, ARCH - 0.12], [0.042, ARCH + 0.05], [0.055, ARCH + 0.09], [0, ARCH + 0.2]], 10, IRON, side * u, 0)
    // A scroll in the corner, as wrought iron has them.
    const curl: P3[] = Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = Math.PI * (0.5 + t * 2.6), r = 0.24 * (1 - t * 0.78); return [side * (u - 0.3 - Math.cos(a) * r * -1), ARCH - 0.27 + Math.sin(a) * r, 0] })
    s.tube(curl, 0.013, IRON, 5)
    s.tube([[side * (u - 0.05), ARCH - 0.62, 0], [side * (u - 0.22), ARCH - 0.42, 0], [side * (u - 0.55), ARCH - 0.1, 0]], 0.014, IRON, 5)
  }
  s.box(-u, ARCH - 0.06, -0.03, u, ARCH + 0.02, 0.03, IRON, 'lr')
  // The lamp stands on the beam.
  const y = ARCH + 0.02
  s.lathe([[0.07, y], [0.045, y + 0.06], [0.05, y + 0.12], [0.1, y + 0.17]], 10, IRON).lathe([[0.095, y + 0.17], [0.15, y + 0.27], [0.165, y + 0.38], [0.13, y + 0.5]], 14, MILK).lathe([[0.17, y + 0.5], [0.12, y + 0.56], [0.03, y + 0.64], [0, y + 0.72]], 12, IRON)
  badge(s, ARCH - 0.3, 0, 0.27)
  // The name hangs below on two short chains.
  const high = Math.min(0.17, (u * 1.7) / strokes(m.name).wide), wide = Math.max(strokes(m.name).wide * high + 0.2, 0.7), top = ARCH - 0.62
  for (const side of [1, -1]) s.bar([side * wide * 0.36, top, 0], [side * wide * 0.36, ARCH - 0.05, 0], 0.012, 0.012, IRON, [0, 0, 1])
  s.box(-wide / 2, top - high - 0.13, -0.018, wide / 2, top, 0.018, IRON).box(-wide / 2 + 0.02, top - high - 0.11, -0.022, wide / 2 - 0.02, top - 0.02, 0.022, PLATE, 'lrtb')
  for (const back of [false, true]) write(s, m.name, 0, top - high - 0.065, 0, high, high * 0.15, INK, 0.025, back)
  void out
}

/** The lift: a box of steel and glass, lit inside. */
function cabin(s: Shape) {
  const { half: h, high } = LIFT
  s.box(-h, -0.3, -h, h, 0.1, h, GRANITE, 'b').box(-h - 0.08, high, -h - 0.08, h + 0.08, high + 0.16, h + 0.08, STEEL)
  for (const u of [-h + 0.05, h - 0.05]) for (const w of [-h + 0.05, h - 0.05]) s.bar([u, 0.1, w], [u, high, w], 0.09, 0.09, STEEL, [0, 0, 1])
  for (const v of [0.16, high - 0.08]) for (const [a, b] of [[[-h, v, -h + 0.05], [h, v, -h + 0.05]], [[-h + 0.05, v, -h], [-h + 0.05, v, h]], [[h - 0.05, v, -h], [h - 0.05, v, h]]] as [P3, P3][]) s.bar(a, b, 0.07, 0.07, STEEL)
  // The doors, half steel, and the name over them.
  s.box(-h, high - 0.42, h - 0.06, h, high, h, paint([0.05, 0.06, 0.075], 'plain', { rough: 0.35 }))
  write(s, 'SOL', 0, high - 0.33, h, 0.22, 0.034, paint([0.8, 0.78, 0.7], 'lamp', { glow: 0.6 }))
  for (const side of [1, -1]) s.box(side > 0 ? 0.01 : -h + 0.1, 0.1, h - 0.1, side > 0 ? h - 0.1 : -0.01, high - 0.42, h - 0.06, paint([0.42, 0.43, 0.44], 'plain', { rough: 0.3, metal: 0.85 }))
  s.box(-0.62, high - 0.07, -0.62, 0.62, high - 0.02, 0.62, paint([1, 0.95, 0.86], 'lamp', { glow: 2 }), 't')
  const k = h - 0.05, y0 = 0.2, y1 = high - 0.12, sides: P3[][] = [[[k, y0, -k], [-k, y0, -k], [-k, y1, -k], [k, y1, -k]], [[-k, y0, -k], [-k, y0, k], [-k, y1, k], [-k, y1, -k]], [[k, y0, k], [k, y0, -k], [k, y1, -k], [k, y1, k]]]
  return sides.map((q) => q.map((p) => s.place(p)))
}
export const asThing = (m: Mouth): Thing => ({ name: 'metro', holes: m.lift ? [] : [holeOf(m)], posts: postsOf(m), room: roomOf(m), lamps: [lampOf(m)], build: (s, ground) => mouth(s, m, ground) })
