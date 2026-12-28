/** The arcades on both sides of the great court: eighteen arches each, a walk under flat domes of brick laid in rings, and in the west seven bays through which one sees the park. */
import { small } from '../../core/small'
import type { Lamp } from '../../light/lamps'
import { grid, run } from '../espana/mould'
import { STUFF, type P3, type Paint, type Shape } from '../shape'
import { fence, turned, type Halo, type Spot, type Thing } from '../thing'
import type { Pole } from '../props'
import { grille } from '../oriente/opera/plan'
import { lit } from '../mayor/arcades'
import { along, here, PALE } from './iron'
import { ARCADES, at, COURT, ORIGIN } from './places'
import { BAND, blank, courses, CORNICE, crowned, EAVES, FOOT, GREY, INNER, parapet, SCONCE, sconce, SHADE } from './walls'

export const BAYS = 18, STEP = (ARCADES.to - ARCADES.from) / BAYS
/** The bays that are open to the park, counted from the palace. */
export const OPEN = [7, 8, 9, 10, 11, 12, 13]
/** The arches: half as wide, and where they begin; half a pier, how thick the front is, half as wide as what carries the arches across the walk, and how far that stands out; how high the arches across are. */
const R = 1.88, FROM = BAND[1], PIER = STEP / 2 - R, THICK = 1.25, RIB = 0.62, OUT = 0.25
const LONG = BAYS * STEP, N = small ? 8 : 14
/** How deep the walk goes: in the east the great wing of the palace stands closer. */
const DEEP = { west: 5.95, east: 5.25 }

/** Where the arches stand, one after the other: `u` the middles of the piers, the first and the last only half. */
const piers = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ u: (from + i) * STEP, l: i ? PIER : 0, r: i < to - from ? PIER : 0 }))
const on = (c: number, r: number, t: number): Spot => [c + Math.cos(t) * r, FROM + Math.sin(t) * r]

/** The stones round an arch, each of one piece with a course of the wall beside it, up to the frieze; between two arches, or from an arch to the end of the wall. */
function spandrel(s: Shape, l: number | undefined, r: number | undefined, u0: number, u1: number, w: number, far: boolean) {
  const n = far || small ? 3 : 6, top = EAVES - 0.32, h = (top - FROM) / n, d = 0.045, gap = far || small ? 0 : 0.07, step = (Math.PI * 0.455) / n
  // The joint number i: from the arch out along its ray, and then level through the wall.
  const line = (i: number): Spot[] => { const a = i * step, v = FROM + i * h, x = i ? Math.max((i * h) / Math.tan(a), 0) : R + 0.3; return [...(l === undefined ? [[u0, v], [u0, v]] : [on(l, R, a), [l + x, v]]), ...(r === undefined ? [[u1, v], [u1, v]] : [[r - x, v], on(r, R, Math.PI - a)])] as Spot[] }
  const between = (a: Spot[], b: Spot[], t: number, z: number): P3[] => a.map(([p, q], k) => [p + (b[k][0] - p) * t, q + (b[k][1] - q) * t, z])
  for (let i = 0; i < n; i++) {
    const a = line(i), b = line(i + 1), rows = gap ? [between(a, b, 0, w - d), between(a, b, gap, w), between(a, b, 1 - gap, w), between(a, b, 1, w - d)] : [between(a, b, 0, w), between(a, b, 1, w)]
    rows.slice(1).forEach((high, k) => { const low = rows[k]; for (let j = 0; j < 3; j++) if (Math.hypot(low[j + 1][0] - low[j][0], high[j + 1][0] - high[j][0]) > 1e-3) s.flat([low[j], low[j + 1], high[j + 1], high[j]], rows.length > 2 && k !== 1 ? SHADE : GREY) })
  }
  // Over the crown the wall goes on behind the keystone.
  for (const [c, e] of [[l, 1], [r, -1]] as const) if (c !== undefined) { const p = on(c, R, Math.PI / 2 - e * (Math.PI / 2 - n * step)), x = (n * h) / Math.tan(n * step); s.flat(e > 0 ? [[c, FROM + R, w - d], [...p, w - d], [c + x, top, w - d], [c, top, w - d]] : [[...p, w - d], [c, FROM + R, w - d], [c, top, w - d], [c - x, top, w - d]], GREY) }
}
/** The keystone, pale, up to the cornice. */
function key(s: Shape, c: number, w: number) {
  const a = 0.2, b = 0.33, v0 = FROM + R - 0.12, v1 = EAVES - 0.28, z = w + 0.16
  s.flat([[c - a, v0, z - 0.02], [c + a, v0, z - 0.02], [c + b, v1, z], [c - b, v1, z]], PALE).flat([[c + a, v0, z], [c + a, v0, w - 0.4], [c + b, v1, w - 0.05], [c + b, v1, z]], PALE).flat([[c - a, v0, w - 0.4], [c - a, v0, z], [c - b, v1, z], [c - b, v1, w - 0.05]], PALE).flat([[c - a, v0, w - 0.4], [c + a, v0, w - 0.4], [c + a, v0, z], [c - a, v0, z]], PALE)
}
/** A wall of arches with its piers, its front at w = 0, `rib`: how far what carries the arches across stands out behind it; far: seen from the park only. */
function front(s: Shape, list: ReturnType<typeof piers>, far = false) {
  for (const [i, { u, l, r }] of list.entries()) {
    const back = -THICK, rib = back - OUT, a = l ? u - l : u, b = r ? u + r : u, p = l ? u - RIB : u, q = r ? u + RIB : u
    const ring: Spot[] = [[a, 0], [b, 0], ...(r ? [[b, back], [q, back]] as Spot[] : []), [q, rib], [p, rib], ...(l ? [[p, back], [a, back]] as Spot[] : [])]
    run(s, ring, [[0.13, -0.3], [0.13, 0.62], [0.1, 0.7], [0.14, 0.78], [0.1, 0.88], [0.02, 0.92], [0, FOOT]], PALE)
    run(s, [...ring.slice(1), ring[0]], [[0, FOOT], [0, BAND[0]]], INNER, false)
    if (far) s.flat([[a, FOOT, 0], [b, FOOT, 0], [b, BAND[0], 0], [a, BAND[0], 0]], INNER); else courses(s, a, b, FOOT, BAND[0])
    run(s, ring, [[0, BAND[0]], [0.07, BAND[0] + 0.03], [0.07, BAND[0] + 0.24], [0.14, BAND[1] - 0.08], [0.14, BAND[1] - 0.02], [0, BAND[1]]], PALE)
    spandrel(s, l ? u - STEP / 2 : undefined, r ? u + STEP / 2 : undefined, l ? u - STEP / 2 : a, r ? u + STEP / 2 : b, 0, far)
    if (i + 1 === list.length) continue
    // The arch after this pier: what one sees going through, and what stands over it inside.
    const c = u + STEP / 2, half = STEP / 2 - RIB
    if (!far) key(s, c, 0)
    for (let k = 0; k < N; k++) {
      const [t0, t1] = [(k / N) * Math.PI, ((k + 1) / N) * Math.PI], [p0, p1, q0, q1] = [on(c, R, t0), on(c, R, t1), on(c, half, t0), on(c, half, t1)]
      s.flat([[...p0, 0], [...p1, 0], [...p1, back], [...p0, back]], INNER).flat([[...q0, back], [...p0, back], [...p1, back], [...q1, back]], INNER)
    }
  }
}
/** Bricks laid in rings: corners carry how far they lie from the middle, ten metres to the whole. */
const vault = (x: number, z: number, seed: number): Paint => ({ tone: [x / 10 + 0.5, z / 10 + 0.5, seed], feel: [0.9, 0, 0, STUFF.vault] })
/** The dome of a bay: part of a ball that stands on its four corners. */
function dome(s: Shape, c: number, w: number, a: number, b: number, seed: number) {
  const r = Math.hypot(a, b), n = small ? 5 : 8, from = s.corners
  const rows = Array.from({ length: n + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i): P3 => { const x = (i / n) * 2 * a - a, z = (j / n) * 2 * b - b; return [c + x, FROM + Math.sqrt(Math.max(r * r - x * x - z * z, 0)), w + z] }))
  grid(s, rows, vault(0, 0, seed))
  // The corners of a grid come row by row.
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = (from + j * (n + 1) + i) * 3; s.tone[k] = ((i / n) * 2 - 1) * a / 10 + 0.5; s.tone[k + 1] = ((j / n) * 2 - 1) * b / 10 + 0.5 }
}
/** Half a ring of stone from r to q, upright: across the walk at u, looking to e. */
const lunette = (s: Shape, u: number, w: number, r: number, q: number, e: number) => { for (let k = 0; k < N; k++) { const [t0, t1] = [(k / N) * Math.PI, ((k + 1) / N) * Math.PI], p = (t: number, d: number): P3 => [u, FROM + Math.sin(t) * d, w + Math.cos(t) * d], f = [p(t0, r), p(t1, r), p(t1, q), p(t0, q)]; s.flat(e > 0 ? f : f.reverse(), INNER) } }

/** One side: its front at w = 0, u from 0 to LONG; open: the bays without a wall at their back. */
function arcade(s: Shape, deep: number, open: number[], lamps: number[]) {
  const back = -deep, mid = (-THICK + back) / 2, half = (deep - THICK) / 2, rise = half - OUT, a = STEP / 2 - RIB
  front(s, piers(0, BAYS))
  crowned(s, 0, LONG)
  for (let i = 0; i < BAYS; i++) { parapet(s, i * STEP, (i + 1) * STEP); dome(s, (i + 0.5) * STEP, mid, a, half, (i * 0.37) % 1) }
  s.flat([[0, CORNICE + 0.04, 0], [LONG, CORNICE + 0.04, 0], [LONG, CORNICE + 0.04, back - THICK], [0, CORNICE + 0.04, back - THICK]], SHADE)
  // Arches across the walk, from pier to pier.
  for (let i = 0; i <= BAYS; i++) {
    const u = i * STEP, l = i ? u - RIB : u, r = i < BAYS ? u + RIB : u
    for (let k = 0; k < N; k++) { const [t0, t1] = [(k / N) * Math.PI, ((k + 1) / N) * Math.PI], p = (t: number, x: number): P3 => [x, FROM + Math.sin(t) * rise, mid + Math.cos(t) * rise]; s.flat([p(t0, l), p(t0, r), p(t1, r), p(t1, l)], INNER) }
    if (i) lunette(s, l, mid, rise, half, -1); if (i < BAYS) lunette(s, r, mid, rise, half, 1)
  }
  // The ends: a pale niche in a wall of blocks.
  for (const [u, e] of [[0.02, 1], [LONG - 0.02, -1]] as const) niche(s, u, e, mid, half)
  // The back: closed, or arches like the front.
  const shut = Array.from({ length: BAYS }, (_, i) => i).filter((i) => !open.includes(i))
  for (const i of shut) {
    const c = (i + 0.5) * STEP, u0 = i * STEP, u1 = u0 + STEP
    blank(s, u0, u1, 0, FROM, back, INNER)
    s.flat([...along(N, (t): P3 => [...on(c, a, t * Math.PI), back])], INNER)
    const line: Spot[] = [[u0, back + OUT], [u0 + RIB, back + OUT], [u0 + RIB, back], [u1 - RIB, back], [u1 - RIB, back + OUT], [u1, back + OUT]]
    run(s, line, [[0.1, -0.1], [0.1, 0.72], [0.02, 0.86], [0, FOOT]], PALE, false); run(s, line, [[0, FOOT], [0, BAND[0]]], INNER, false); run(s, line, [[0, BAND[0]], [0.07, BAND[0] + 0.03], [0.07, BAND[0] + 0.24], [0.14, BAND[1] - 0.08], [0.14, BAND[1] - 0.02], [0, BAND[1]]], PALE, false)
  }
  for (const i of lamps) sconce(s, i * STEP)
}
function niche(s: Shape, u: number, e: number, mid: number, half: number) {
  const f = (p: P3[], what: Paint) => s.flat(e > 0 ? p : p.reverse(), what), r = 0.98, from = 3.6, d = u + e * RIB
  f([[d, 0, mid + half], [d, 0, mid - half], [d, FROM, mid - half], [d, FROM, mid + half]], INNER); f(along(N, (t): P3 => [d, FROM + Math.sin(t * Math.PI) * half, mid + Math.cos(t * Math.PI) * half]), INNER)
  const x = d + e * 0.05, bow = (q: number) => [[mid + q, 0.95] as Spot, ...along(N, (t): Spot => [mid + Math.cos(t * Math.PI) * q, from + Math.sin(t * Math.PI) * q]), [mid - q, 0.95] as Spot], inner = bow(r), outer = bow(r + 0.24)
  f(inner.map(([w, v]): P3 => [d + e * 0.012, v, w]), lit({ ...PALE, tone: [0.5, 0.47, 0.41] }))
  for (let i = 0; i + 1 < inner.length; i++) f([[x, inner[i][1], inner[i][0]], [x, outer[i][1], outer[i][0]], [x, outer[i + 1][1], outer[i + 1][0]], [x, inner[i + 1][1], inner[i + 1][0]]].map((p) => p as unknown as P3).reverse(), PALE)
  f([[x, 0.75, mid + r + 0.34], [x, 0.75, mid - r - 0.34], [x, 0.95, mid - r - 0.34], [x, 0.95, mid + r + 0.34]], PALE)
}

type Side = { name: string; u: number; w: number; turn: number; deep: number; open: number[] }
/** In the west one looks from the court towards the park: u runs back to the palace; in the east away from it. */
const WEST: Side = { name: 'west arcade', u: COURT.west, w: ARCADES.to, turn: -Math.PI / 2, deep: DEEP.west, open: OPEN.map((i) => BAYS - 1 - i) }, EAST: Side = { name: 'east arcade', u: COURT.east, w: ARCADES.from, turn: Math.PI / 2, deep: DEEP.east, open: [] }
/** A place of a side, on the map. */
const spot = (m: Side, u: number, w: number): Spot => { const [x, z] = at(m.u, m.w); return turned({ x, z, turn: ORIGIN.turn + m.turn }, u, w) }
const LIT = Array.from({ length: 9 }, (_, i) => i * 2 + 1), TONE: Halo['tone'] = [0.6, 0.41, 0.19], WARM: Lamp['tone'] = [1, 0.74, 0.44]

function side(m: Side): Thing {
  const put = (u: number, w: number, r: number): Pole => { const [x, z] = spot(m, u, w); return { x, z, r } }, outer = -m.deep - THICK
  const feet = (w: number, e: number, list: { u: number }[]) => list.flatMap(({ u }) => [put(u - 0.55, w - 0.58 * e, 0.62), put(u + 0.55, w - 0.58 * e, 0.62), put(u, w - 0.58 * e, 0.62), put(u, w - 1.28 * e, 0.34)])
  const gaps = m.open.map((i) => fence([spot(m, i * STEP + PIER, outer + 0.4), spot(m, (i + 1) * STEP - PIER, outer + 0.4)], 0.25)).flat()
  const list = m.open.length ? piers(Math.min(...m.open), Math.max(...m.open) + 1) : []
  return {
    name: m.name, holes: [], room: [],
    posts: [...feet(0, 1, piers(0, BAYS)), ...feet(outer, -1, list), ...gaps],
    lamps: LIT.map((i) => { const [x, z] = spot(m, i * STEP, SCONCE.out + 0.1); return { x, z, high: SCONCE.high + 0.2, power: 0.75, tone: WARM, reach: 16 } }),
    halos: LIT.flatMap((i) => [-1, 1].map((e) => { const [x, z] = spot(m, i * STEP + e * SCONCE.side, SCONCE.out); return { x, y: 0.13 + SCONCE.high + 0.26, z, r: 0.62, tone: TONE } })),
    build(s, ground) {
      const y = ground(...spot(m, LONG / 2, 1))
      here(s, m.u, m.w, y, m.turn); arcade(s, m.deep, m.open, LIT)
      if (!list.length) return void s.stand(0, 0, 0)
      // The back of the open bays, as one sees it from the park; and the railing in its arches.
      const [x, z] = spot(m, 0, outer), first = Math.min(...m.open) * STEP, last = (Math.max(...m.open) + 1) * STEP
      s.stand(x, y, z, ORIGIN.turn + m.turn + Math.PI)
      front(s, list.map(({ u, l, r }) => ({ u: -u, l: r, r: l })).reverse(), true); crowned(s, -last, -first)
      for (let u = first; u < last - 1; u += STEP) { parapet(s, -u - STEP, -u); grille(s, -u - STEP + PIER, -u - PIER, 0.1, 1.12, -0.4, 0.14) }
      s.stand(0, 0, 0)
    },
  }
}
export const arcades: Thing[] = [side(WEST), side(EAST)]
