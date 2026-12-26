/** The way down to the trains under the Puerta del Sol: two shells of glass on a net of steel, a high mouth to the east, stairs and escalators into a lit hall. */
import { write } from '../strokes'
import { paint, unit, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import { STATION } from './places'

/** Along its axis, metres behind the mouth; a shell starts and ends there, is so wide on each side and so high where it is highest. */
interface Shell { from: number; to: number; half: number; top: number; rows: number; across: number; shape: (s: number) => number }
/** The wall of granite the shells stand on. */
export const BASE = 0.95
const FRONT: Shell = { from: 0, to: 15.8, half: 3.9, top: 5, rows: 13, across: 8, shape: (s) => (s < 0.12 ? 0.955 + s * 0.375 : Math.sqrt(1 - ((s - 0.12) / 0.955) ** 2)) }
const REAR: Shell = { from: 14.4, to: 23.6, half: 2.95, top: 3.5, rows: 8, across: 7, shape: (s) => Math.sqrt(Math.max(1 - ((s - 0.5) / 0.5) ** 2 * 0.985, 0)) }
export const SHELLS = [FRONT, REAR]
/** Its middle lies so high between the wall and the top: below that the glass curves in again. */
const BELLY = 0.28, LOW = Math.asin(BELLY / (1 - BELLY))

/** A place on a shell: s along it, t from its right foot over the top to the left one, both 0 to 1. */
export function onShell(shell: Shell, s: number, t: number): P3 {
  const k = shell.shape(s), high = (shell.top - BASE) * k, half = shell.half * k ** 0.72, a = -LOW + (Math.PI + 2 * LOW) * t, r = high * (1 - BELLY)
  return [Math.cos(a) * half, BASE + high * BELLY + Math.sin(a) * r, -(shell.from + (shell.to - shell.from) * s)]
}
/** The net: rows of knots, every other row shifted by half, the panes between them and the bars that hold them. */
export function net(shell: Shell) {
  const N = shell.across, row = (j: number) => (j % 2 ? [0, ...Array.from({ length: N }, (_, i) => (i + 0.5) / N), 1] : Array.from({ length: N + 1 }, (_, i) => i / N))
  const rows = Array.from({ length: shell.rows + 1 }, (_, j) => row(j).map((t) => onShell(shell, j / shell.rows, t))), panes: [P3, P3, P3][] = [], bars = new Map<string, [P3, P3]>()
  const bar = (a: P3, b: P3) => { const k = [a, b].map((p) => p.map((v) => v.toFixed(3)).join()).sort().join(' '); if (!bars.has(k) && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.05) bars.set(k, [a, b]) }
  for (let j = 0; j < shell.rows; j++) {
    const p = rows[j], q = rows[j + 1], tp = row(j), tq = row(j + 1)
    let a = 0, b = 0
    while (a + 1 < p.length || b + 1 < q.length) {
      // The next knot on whichever side lies nearer.
      const first = b + 1 >= q.length || (a + 1 < p.length && tp[a + 1] <= tq[b + 1]), tri: [P3, P3, P3] = first ? [p[a], p[a + 1], q[b]] : [p[a], q[b + 1], q[b]]
      panes.push(tri)
      bar(tri[0], tri[1]); bar(tri[1], tri[2]); bar(tri[2], tri[0])
      if (first) a++; else b++
    }
  }
  return { panes, bars: [...bars.values()] }
}

const BRONZE = paint([0.235, 0.152, 0.112], 'plain', { rough: 0.3, metal: 0.92 }), BAR = paint([0.46, 0.37, 0.26], 'plain', { rough: 0.36, metal: 0.8 }), STEEL = paint([0.56, 0.56, 0.55], 'plain', { rough: 0.25, metal: 0.9 }), GRANITE = paint([0.062, 0.06, 0.06], 'stone', { rough: 0.62, shade: 0.45 }), COPE = paint([0.1, 0.098, 0.094], 'stone', { rough: 0.45, shade: 0.3 }), JOINT = paint([0.012, 0.012, 0.012], 'plain', { rough: 0.9 }), GOLD = paint([0.85, 0.62, 0.26], 'plain', { rough: 0.25, metal: 0.9 }), RUBBER = paint([0.02, 0.02, 0.022], 'plain', { rough: 0.5 })

/** The way the axis runs, from the map. */
const TURN = Math.atan2(-1, -0.036)
const at = (u: number, w: number): Spot => turned({ ...STATION, turn: TURN }, u, w)
/** Where the stairs begin and end, how deep the hall lies, half the width of the shaft before and behind the waist. */
const STAIRS = { from: 2.3, to: 12.5, deep: 5.1, half: 2.42, waist: 13.4, narrow: 1.5, end: 22 }

/** Half as wide as the shells are at their foot, so many metres behind the mouth. */
const footing = (w: number) => Math.max(...SHELLS.map((c) => { const s = (w - c.from) / (c.to - c.from); return s >= 0 && s <= 1 ? onShell(c, s, 0)[0] : 0 }))
/** The outline of the wall on the ground: down the right side, round the far end, up the left one. */
function outline(off: number): [number, number][] {
  const right: [number, number][] = [], n = 40, end = REAR.to
  for (let i = 0; i <= n; i++) {
    const w = 0.35 + ((end - 0.35) * i) / n, half = footing(w)
    right.push([half + off, -w - (i === n ? off : 0)])
  }
  return [...right, ...right.slice().reverse().map(([u, w]) => [-u, w] as [number, number])]
}

export const station: Thing = {
  name: 'station',
  holes: [[STAIRS.from, STAIRS.waist, STAIRS.half], [STAIRS.waist, STAIRS.end, STAIRS.narrow]].map(([a, b, h]) => [at(-h, -a), at(h, -a), at(h, -b), at(-h, -b)]),
  // All round, the doors as well, and nobody is set down inside.
  posts: [...fence(outline(0.1).map(([u, w]) => at(u, w)), 0.34, true), ...Array.from({ length: 21 }, (_, i) => { const w = i + 1.6, [x, z] = at(0, -w); return { x, z, r: Math.min(footing(w) - 0.3, w + 0.3) } })],
  room: [0, 4, 8, 12, 16, 20, 23].map((w) => { const [x, z] = at(0, -w); return { x, z, r: w < 14 ? 4.6 : 3.6 } }),
  lamps: [[1.4, 2.6, 0.5], [-4, 3.6, 0.42], [-9, 3.2, 0.36], [-18.6, 2.6, 0.36]].map(([w, high, power]) => { const [x, z] = at(0, w); return { x, z, high, power, tone: [1, 0.93, 0.8], reach: 9 } }),
  build,
}

/** Builds what is not glass and returns the panes, corners on the map. */
function build(s: Shape, ground: (x: number, z: number) => number): P3[][] {
  const y = ground(STATION.x, STATION.z), glass: P3[][] = []
  s.stand(STATION.x, y, STATION.z, TURN)
  const up = (u: number, w: number) => ground(...at(u, w)) - y
  for (const shell of SHELLS) {
    const { panes, bars } = net(shell), other = shell === FRONT ? REAR : FRONT
    // Where one shell runs inside the other there is neither glass nor steel.
    const inside = ([u, v, w]: P3) => { const k = (-w - other.from) / (other.to - other.from); if (k <= 0.02 || k >= 0.98) return false; const top = onShell(other, k, 0.5)[1], half = onShell(other, k, 0.2)[0] / Math.cos(-LOW + (Math.PI + 2 * LOW) * 0.2), c = BASE + (top - BASE) * BELLY; return (u / half) ** 2 + ((v - c) / (top - c)) ** 2 < 0.9 }
    for (const [a, b] of bars) if (!inside(a) || !inside(b)) { const m: P3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - BASE - 0.6, 0]; s.bar(a, b, 0.07, 0.12, BAR, unit(m)) }
    for (const p of panes) if (!p.every(inside)) {
      const m = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3), out = unit([m[0], m[1] - BASE - 0.6, 0])
      glass.push(p.map((q) => s.place([0, 1, 2].map((k) => q[k] + (m[k] - q[k]) * 0.04 + out[k] * 0.05) as unknown as P3)))
    }
    // Knots where the bars meet.
    for (const k of new Set(bars.flat())) if (!inside(k)) s.lathe([[0, k[1] - 0.07], [0.07, k[1] - 0.05], [0.07, k[1] + 0.05], [0, k[1] + 0.07]], 6, BAR, k[0], k[2])
  }
  // A line of light under the ridge.
  for (const [shell, a, b] of [[FRONT, 0.03, 0.9], [REAR, 0.14, 0.86]] as const) {
    const line = Array.from({ length: 9 }, (_, i): P3 => { const [u, v, w] = onShell(shell, a + ((b - a) * i) / 8, 0.5); return [u, v - 0.2, w] })
    for (let i = 0; i < 8; i++) s.bar(line[i], line[i + 1], 0.09, 0.05, paint([1, 0.95, 0.84], 'lamp', { glow: 4 }))
  }
  mouth(s, glass)
  wall(s, up)
  shaft(s, glass)
  return glass
}

/** The mouth: a broad band of bronze round the shell, the name over the doors, glass above it. */
function mouth(s: Shape, glass: P3[][]) {
  const arch = Array.from({ length: FRONT.across + 1 }, (_, i) => onShell(FRONT, 0, i / FRONT.across)), foot = ([u]: P3): P3 => [u * 0.965, -0.2, 0], line = [foot(arch[0]), ...arch, foot(arch[arch.length - 1])]
  const c: P3 = [0, 1.9, 0], grow = (p: P3, k: number, w: number): P3 => { const d = unit([p[0], p[1] - c[1], 0]); return [p[0] + d[0] * k, p[1] + d[1] * k, w] }
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]], ring: [number, number][] = [[0.2, 0.32], [0.2, -0.3], [-0.14, -0.3], [-0.14, 0.32]]
    ring.forEach(([k0, w0], j) => { const [k1, w1] = ring[(j + 1) % 4]; s.flat([grow(a, k0, w0), grow(b, k0, w0), grow(b, k1, w1), grow(a, k1, w1)].reverse(), BRONZE) })
  }
  // The front stands back a step. Over the doors a beam with the name, at the sides closed panels.
  const w = -0.55, door = 2.4, beam = 3.12, half = 2.55, reach = (v: number) => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (a[0] > 0 && a[1] <= v && b[1] >= v) return a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]) } return 0 }
  s.box(-reach(beam) + 0.1, door, w - 0.16, reach(beam) - 0.1, beam, w + 0.1, BRONZE)
  write(s, 'SOL', 0, door + 0.2, w + 0.1, 0.36, 0.06, GOLD, 0.02)
  for (const side of [1, -1]) {
    const q: P3[] = [[side * half, -0.1, w], [side * reach(0.96), -0.1, w], [side * reach(1), 1, w], [side * reach(2), 2, w], [side * reach(door), door, w], [side * half, door, w]]
    s.flat(side > 0 ? q : q.reverse(), BRONZE)
    s.box(side > 0 ? half - 0.08 : -half, -0.1, w - 0.1, side > 0 ? half : -half + 0.08, door, w + 0.06, STEEL)
    // Leaves of the doors, folded back.
    for (const k of [0.42, 0.84]) { const u = side * (half - 0.12), z = w - 0.1 - k; glass.push(([[u, 0.08, z], [u, 0.08, z + 0.4], [u, door - 0.06, z + 0.4], [u, door - 0.06, z]] as P3[]).map((p) => s.place(p))); s.bar([u, 0.05, z], [u, door, z], 0.04, 0.04, STEEL, [0, 0, 1]) }
  }
  for (const u of [-1.7, 1.7]) s.box(u - 0.006, door + 0.02, w + 0.1, u + 0.006, beam - 0.02, w + 0.103, JOINT, 'k')
  s.box(-half, door - 0.05, w - 0.02, half, door, w + 0.12, STEEL)
  // A lit ceiling behind the beam.
  s.box(-half + 0.1, door + 0.02, w - 1.4, half - 0.1, door + 0.08, w - 0.2, paint([1, 0.9, 0.74], 'lamp', { glow: 0.75 })).box(-reach(beam) + 0.2, door + 0.08, w - 1.5, reach(beam) - 0.2, door + 0.2, w - 0.1, BRONZE)
  const posts = [-3, -2, -1, 0, 1, 2, 3], top = (u: number) => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (Math.max(a[1], b[1]) > beam && (a[0] - u) * (b[0] - u) <= 0 && a[0] !== b[0]) return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]) } return beam }
  for (const u of posts) if (top(u) > beam + 0.2) s.bar([u, beam, w], [u, top(u) - 0.08, w], 0.06, 0.08, BRONZE, [0, 0, 1])
  for (let i = 0; i + 1 < posts.length; i++) { const [a, b] = [posts[i], posts[i + 1]], q: P3[] = [[a, beam, w], [b, beam, w], [b, Math.max(top(b) - 0.1, beam), w], [a, Math.max(top(a) - 0.1, beam), w]]; glass.push(q.map((p) => s.place(p))) }
}

/** Dark granite all round, on it a rail of steel. */
function wall(s: Shape, up: (u: number, w: number) => number) {
  const line = outline(0.16), inner = outline(-0.2)
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], inner[i + 1], inner[i]], p = ([u, w]: [number, number], v: number): P3 => [u, v, w], low = Math.min(up(...a), up(...b)) - 0.4
    s.flat([p(b, low), p(a, low), p(a, BASE), p(b, BASE)], GRANITE).flat([p(a, BASE), p(d, BASE), p(c, BASE), p(b, BASE)].reverse(), COPE).flat([p(d, -0.6), p(c, -0.6), p(c, BASE), p(d, BASE)], GRANITE)
  }
  for (let i = 3; i < line.length - 2; i += 3) { const [u, w] = line[i], [a, b] = [line[i - 1], line[i + 1]], n = unit([-(b[1] - a[1]), 0, b[0] - a[0]]), k = n[0] * u > 0 ? 0.004 : -0.004; s.bar([u + n[0] * k, up(u, w) - 0.1, w + n[2] * k], [u + n[0] * k, BASE - 0.05, w + n[2] * k], 0.012, 0.012, JOINT, n) }
  for (const side of [1, -1]) { const u = side * line[0][0]; s.box(Math.min(u, u - side * 0.36), -0.3, -0.36, Math.max(u, u - side * 0.36), BASE, -0.2, GRANITE) }
  const rail = outline(0.2).map(([u, w]): P3 => [u, BASE + 0.13, w])
  s.tube(rail, 0.026, STEEL)
  for (let i = 0; i < rail.length; i += 3) s.bar([rail[i][0], BASE, rail[i][2]], rail[i], 0.02, 0.02, STEEL, [0, 0, 1])
}

/** Down: broad steps in the middle, an escalator on each side, walls of pale panels, and the hall, which is never dark. */
function shaft(s: Shape, glass: P3[][]) {
  const { from, to, deep, half, waist, narrow, end } = STAIRS, n = Math.round(deep / 0.17), rise = deep / n, tread = (to - from) / n, mid = 1.02
  for (let i = 0; i < n; i++) {
    const y = -(i + 1) * rise, w = -from - i * tread, k = 1 - (i / n) * 0.3
    s.flat([[-mid, y, w], [mid, y, w], [mid, y + rise, w], [-mid, y + rise, w]], paint([0.05 * k, 0.05 * k, 0.052 * k], 'stone', { rough: 0.5, shade: 0.2 }))
    s.flat([[-mid, y, w], [mid, y, w], [mid, y, w - tread], [-mid, y, w - tread]], paint([0.085 * k, 0.083 * k, 0.082 * k], 'stone', { rough: 0.4, shade: 0.1 }))
    s.box(-mid, y - 0.002, w - 0.045, mid, y + 0.004, w - 0.012, paint([0.42, 0.41, 0.39], 'plain', { rough: 0.5 }), 'klrb')
    for (const side of [1, -1]) {
      const a = side > 0 ? mid + 0.2 : -half + 0.2, b = side > 0 ? half - 0.2 : -mid - 0.2
      s.box(a, y - 0.3, w - tread, b, y + rise - 0.01, w, paint([0.17, 0.17, 0.175], 'plain', { rough: 0.45, metal: 0.7, shade: 0.2 }), 'klrb').box(a, y + rise - 0.035, w - 0.03, b, y + rise - 0.004, w + 0.002, paint([0.75, 0.6, 0.08], 'plain', { rough: 0.5 }), 'klrb')
    }
  }
  // Balustrades with a black handrail that goes round at the top.
  const slope = (w: number) => -Math.min(Math.max((-w - from) / (to - from), 0), 1) * deep
  for (const u of [mid + 0.1, half - 0.1, -mid - 0.1, -half + 0.1]) {
    const line = [-from + 0.9, -from + 0.1, -from - 0.2, -to + 0.3, -to - 0.5]
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]], y = (w: number, v: number) => slope(w) + v
      s.bar([u, y(a, 0.1), a], [u, y(b, 0.1), b], 0.2, 0.42, paint([0.4, 0.4, 0.39], 'plain', { rough: 0.32, metal: 0.85, shade: 0.15 }), [0, 1, 0], i === 0 || i === 3)
      s.bar([u, y(a, 0.93), a], [u, y(b, 0.93), b], 0.06, 0.05, STEEL)
      glass.push(([[u, y(a, 0.31), a], [u, y(b, 0.31), b], [u, y(b, 0.91), b], [u, y(a, 0.91), a]] as P3[]).map((p) => s.place(p)))
    }
    const top = line.map((w): P3 => [u, slope(w) + 0.97, w])
    s.tube([[u, slope(line[0]) + 0.35, line[0] + 0.02], [u, slope(line[0]) + 0.6, line[0] + 0.12], [u, slope(line[0]) + 0.86, line[0] + 0.08], ...top], 0.036, RUBBER)
  }
  const lit = (k: number, glow: number, tone = [1, 0.95, 0.86]) => paint(tone.map((c) => c * k), 'plain', { rough: 0.35, glow })
  // Walls: brighter towards the hall. Panels of a metre and a half, a dark joint between two.
  for (const side of [1, -1]) for (let w = from; w < waist - 0.01; w += 1.5) {
    const e = Math.min(w + 1.5, waist), t = (w - from) / (waist - from)
    const face = (y0: number, y1: number, what: ReturnType<typeof paint>) => { const q: P3[] = [[side * half, y0, -e], [side * half, y0, -w], [side * half, y1, -w], [side * half, y1, -e]]; s.flat(side > 0 ? q : q.reverse(), what) }
    face(-deep - 0.4, -2.4, lit(0.4, 0.1 + t * 0.26)); face(-2.4, -0.02, lit(0.4, 0.04 + t * 0.2)); face(-0.02, 0.4, GRANITE)
    s.box(side > 0 ? half - 0.012 : -half, -deep, -w - 0.012, side > 0 ? half : -half + 0.012, 0, -w + 0.012, paint([0.05, 0.05, 0.05], 'plain', { shade: 0.6 }), 'tb')
  }
  // The hall under the second shell, wider than the opening over it.
  const wide = 4.2, floor = -deep, roof = -0.55
  s.flat([[-wide, floor, -to], [wide, floor, -to], [wide, floor, -end - 3], [-wide, floor, -end - 3]], lit(0.26, 0.2, [1, 0.93, 0.83]))
  for (const side of [1, -1]) {
    const q: P3[] = [[side * wide, floor, -end - 3], [side * wide, floor, -waist], [side * wide, roof, -waist], [side * wide, roof, -end - 3]], r: P3[] = [[side * half, floor, -waist], [side * wide, floor, -waist], [side * wide, roof, -waist], [side * half, roof, -waist]], c: P3[] = [[side * narrow, roof, -waist], [side * wide, roof, -waist], [side * wide, roof, -end], [side * narrow, roof, -end]], e: P3[] = [[side * narrow, roof, -end], [side * narrow, roof, -waist], [side * narrow, 0.02, -waist], [side * narrow, 0.02, -end]]
    s.flat(side > 0 ? q : q.reverse(), lit(0.42, 0.34)).flat(side > 0 ? r.slice().reverse() : r, lit(0.4, 0.3)).flat(side > 0 ? c.slice().reverse() : c, lit(0.4, 0.62)).flat(side > 0 ? e : e.reverse(), GRANITE)
  }
  s.flat([[-wide, floor, -end - 3], [wide, floor, -end - 3], [wide, roof, -end - 3], [-wide, roof, -end - 3]], lit(0.36, 0.34)).flat([[-narrow, roof, -end], [narrow, roof, -end], [narrow, 0.02, -end], [-narrow, 0.02, -end]], GRANITE)
  // Gates of the station across the hall, green arrows over them.
  for (let u = -3.2; u <= 3.2; u += 1.28) { s.box(u - 0.14, floor, -end - 1.4, u + 0.14, floor + 1, -end - 0.2, paint([0.5, 0.5, 0.5], 'plain', { rough: 0.3, metal: 0.8 })); s.box(u + 0.3, floor + 2.5, -end - 1, u + 0.9, floor + 2.72, -end - 0.95, paint([0.1, 1, 0.45], 'lamp', { glow: 1.6 })) }
}
