/** The open ground floor of the Plaza Mayor: pillars of granite with lintels or round arches, a yellow vault over the walk, and the great arches over the streets that come in. */
import type { Lamp } from '../../light/lamps'
import { FREE, paint, type P3, type Paint, type Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'
import type { Front } from '../walls'
import { gaps, JAMB, sideOf } from './fronts'
import { bays, FLOOR, LOW, OPEN, reach, SIDES, type Bay, type Way } from './places'

/** In the evening the lamps at its foot shine up at it, as at the great houses. */
export const lit = (p: Paint): Paint => ({ ...p, feel: [p.feel[0], p.feel[1], p.feel[2], p.feel[3] - FREE] })
export const GRANITE = lit(paint([0.4, 0.385, 0.355], 'blocks', { rough: 0.85 })), SMOOTH = lit(paint([0.42, 0.405, 0.375], 'stone', { rough: 0.8 })), PLASTER = lit(paint([0.8, 0.65, 0.38], 'plain', { rough: 0.9 }))
const IRON = paint([0.018, 0.02, 0.019], 'plain', { rough: 0.45, metal: 0.5 }), FLAME = paint([1, 0.62, 0.28], 'lamp', { glow: 3.4 })

/** Half as wide as a pillar, how deep it is, up to where it stands free. */
const PILLAR = 0.46, THICK = 0.95, HEAD = 4.42
/** Over the pillars: up to here goes the lintel; where the vault begins, over the arches and over the shops, and how high it is in the middle. */
const BEAM = 5.42, FRONT = 5.08, SPRING = 4.6, CROWN = 5.18
/** Round arches under the towers and the windows of the two great houses: half as wide, and where they begin. */
const ROUND = { half: 1.18, tower: 1.5, from: 3.5 }
/** The great arches: half as wide as the way, where they begin, up to where their stone goes. */
const GREAT = { half: 2.5, from: 6.95, top: 10.5 }

/** A place on an arch: a from 0 at its right end to 1 at its left. */
const bend = (c: number, r: number, from: number, rise: number, t: number): [number, number] => [c + Math.cos(t * Math.PI) * r, from + Math.sin(t * Math.PI) * rise]
/** A wall w1 before and w0 behind with an arch in it, from u0 to u1 and v0 to top: its faces, and what one sees going through. */
export function arch(s: Shape, a: { c: number; r: number; from: number; rise?: number; u0: number; u1: number; top: number; w0: number; w1: number }, paint_: Paint, n: number, faces = 'fk') {
  const { c, r, from, rise = r, u0, u1, top, w0, w1 } = a, at = Array.from({ length: n + 1 }, (_, i) => bend(c, r, from, rise, i / n))
  const face = (p: [number, number][], w: number, front: boolean) => { const q = p.map(([u, v]): P3 => [u, v, w]); s.flat(front ? q : q.reverse(), paint_) }
  for (const [w, front] of [[w1, true], [w0, false]] as const) if (faces.includes(front ? 'f' : 'k')) {
    if (c + r < u1) face([[c + r, 0], [u1, 0], [u1, top], [c + r, top]], w, front)
    if (c - r > u0) face([[u0, 0], [c - r, 0], [c - r, top], [u0, top]], w, front)
    for (let i = 0; i < n; i++) face([at[i], [at[i][0], top], [at[i + 1][0], top], at[i + 1]], w, front)
  }
  for (let i = 0; i < n; i++) s.flat([[...at[i], w1], [...at[i + 1], w1], [...at[i + 1], w0], [...at[i], w0]], paint_)
  s.flat([[c - r, 0, w1], [c - r, 0, w0], [c - r, from, w0], [c - r, from, w1]], paint_).flat([[c + r, 0, w0], [c + r, 0, w1], [c + r, from, w1], [c + r, from, w0]], paint_)
}
/** The moulded ring of an arch, so wide, standing out from w. */
export function ring(s: Shape, c: number, r: number, from: number, wide: number, w: number, out: number, paint_: Paint, n: number, rise = r) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n], [p, q] = [bend(c, r, from, rise, a), bend(c, r, from, rise, b)], [P, Q] = [bend(c, r + wide, from, rise + wide, a), bend(c, r + wide, from, rise + wide, b)]
    s.flat([[...p, w + out], [...P, w + out], [...Q, w + out], [...q, w + out]], paint_).flat([[...P, w + out], [...P, w], [...Q, w], [...Q, w + out]], paint_).flat([[...p, w], [...p, w + out], [...q, w + out], [...q, w]], paint_)
  }
}

/** A lantern on a rod: six panes in iron, a little roof. */
export function lantern(s: Shape, u: number, v: number, w: number, rod: number, size = 1) {
  const k = size
  s.lathe([[0.03 * k, v - 0.52 * k], [0.1 * k, v - 0.46 * k], [0.1 * k, v - 0.43 * k]], 6, IRON, u, w).lathe([[0.1 * k, v - 0.43 * k], [0.17 * k, v - 0.06 * k]], 6, FLAME, u, w).lathe([[0.19 * k, v - 0.06 * k], [0.19 * k, v - 0.02 * k], [0.07 * k, v + 0.1 * k], [0.05 * k, v + 0.17 * k], [0, v + 0.2 * k]], 6, IRON, u, w)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), z = Math.sin(a); s.bar([u + c * 0.102 * k, v - 0.44 * k, w - z * 0.102 * k], [u + c * 0.176 * k, v - 0.05 * k, w - z * 0.176 * k], 0.018 * k, 0.018 * k, IRON) }
  if (rod > 0) s.bar([u, v + 0.18 * k, w], [u, v + rod, w], 0.02, 0.02, IRON, [1, 0, 0])
}

/** Where the pillars of a side stand: the middle and half the width of each. */
export function pillars(side: number, list: Bay[]): { u: number; half: number; round: boolean }[] {
  const out: { u: number; half: number; round: boolean }[] = [], wide = (b?: Bay) => (!b || b.make === 'lintel' ? PILLAR : b.make === 'great' ? 0.8 : (b.u1 - b.u0) / 2 - (b.tower ? ROUND.tower : ROUND.half))
  for (let i = 0; i <= list.length; i++) {
    const l = list[i - 1], r = list[i], u = r ? r.u0 : l.u1, a = l ? wide(l) : THICK, b = r ? wide(r) : THICK
    out.push({ u: u + (b - a) / 2, half: (a + b) / 2, round: l?.make === 'round' && r?.make === 'round' })
  }
  return out
}

/** What of a side is no great arch: from u to u, one run after the other. */
function runs(list: Bay[], what: (b: Bay) => boolean): [number, number][] {
  const out: [number, number][] = []
  for (const b of list) if (what(b)) { const last = out[out.length - 1]; if (last && Math.abs(last[1] - b.u0) < 1e-6) last[1] = b.u1; else out.push([b.u0, b.u1]) }
  return out
}
/** The section of the vault over the walk: metres before the front, height. */
const VAULT = Array.from({ length: 9 }, (_, i): [number, number] => { const t = i / 8; return [-THICK - (OPEN - THICK) * t, FRONT + (SPRING - FRONT) * t + Math.sin(t * Math.PI) ** 0.7 * (CROWN - SPRING)] })

function build(s: Shape, k: number, list: Bay[], ways: Way[], backs: { side: number; from: number; to: number }[]) {
  const side = SIDES[k], { long } = side
  s.stand(side.x, FLOOR, side.z, side.turn)
  for (const p of pillars(k, list)) {
    const { u, half: h } = p, foot = 0.52
    if (list.some((b) => b.make === 'great' && (Math.abs(b.u0 - u) < 0.9 || Math.abs(b.u1 - u) < 0.9))) continue
    s.box(u - h - 0.07, 0, -THICK - 0.07, u + h + 0.07, foot, 0.07, SMOOTH, 'b')
    if (p.round) {
      // The wall goes on over the arches; before it stands a flat pillar, at the Panadería half a round one.
      if (list.some((b) => b.house === 'panaderia' && b.u0 <= u && b.u1 >= u)) s.lathe([[0.36, foot], [0.38, foot + 0.1], [0.31, foot + 0.2], [0.3, foot + 1.6], [0.265, BEAM - 0.4], [0.3, BEAM - 0.34], [0.36, BEAM - 0.24]], 16, SMOOTH, u, 0.02)
      else s.box(u - 0.3, foot, 0, u + 0.3, BEAM - 0.24, 0.13, SMOOTH, 'kb')
      s.box(u - 0.36, BEAM - 0.24, 0, u + 0.36, BEAM, 0.19, SMOOTH, 'k').box(u - h - 0.05, ROUND.from - 0.16, -THICK - 0.05, u + h + 0.05, ROUND.from, 0.05, SMOOTH)
      continue
    }
    s.box(u - h, foot, -THICK, u + h, HEAD - 0.34, 0, GRANITE, 'tb').box(u - h - 0.05, HEAD - 0.34, -THICK - 0.05, u + h + 0.05, HEAD - 0.16, 0.05, SMOOTH).box(u - h - 0.1, HEAD - 0.16, -THICK - 0.1, u + h + 0.1, HEAD, 0.1, SMOOTH, 't')
  }
  for (const b of list) if (b.make === 'round') {
    const c = (b.u0 + b.u1) / 2, r = b.tower ? ROUND.tower : ROUND.half
    arch(s, { c, r, from: ROUND.from, u0: b.u0, u1: b.u1, top: BEAM, w0: -THICK, w1: 0 }, GRANITE, 12)
    ring(s, c, r, ROUND.from, 0.24, 0, 0.05, SMOOTH, 12)
    s.box(c - 0.13, ROUND.from + r - 0.04, 0, c + 0.13, ROUND.from + r + 0.4, 0.12, SMOOTH, 'k')
  }
  // From pillar to pillar, round the corners as well; over it a frieze and what carries the balcony.
  const ends = (a: number, b: number): [number, number] => [a < 0.01 ? -THICK : a, b > long - 0.01 ? long + THICK : b]
  for (const run of runs(list, (b) => b.make === 'lintel')) { const [a, b] = ends(...run); s.box(a, HEAD, -THICK, b, BEAM, 0, SMOOTH, 'tlr') }
  for (const [a, b] of runs(list, (b_) => b_.make !== 'great')) {
    s.box(a, BEAM, -0.4, b, BEAM + 0.16, 0.1, SMOOTH, 'k').box(a, BEAM + 0.16, -0.4, b, LOW - 0.2, 0.02, SMOOTH, 'ktb').box(a, LOW - 0.2, -0.4, b, LOW + 0.02, 0.36, SMOOTH, 'k')
    const n = Math.round((b - a) / 1.7)
    for (let i = 0; i < n; i++) { const u = a + ((b - a) * (i + 0.5)) / n; s.box(u - 0.1, LOW - 0.52, 0.02, u + 0.1, LOW - 0.2, 0.3, SMOOTH, 'kt') }
  }
  // The vault, from one great arch to the next; at the corners a flat ceiling.
  for (const run of runs(list, (b) => b.make !== 'great')) {
    const [a, b] = ends(...run)
    for (let i = 0; i + 1 < VAULT.length; i++) { const [w0, v0] = VAULT[i], [w1, v1] = VAULT[i + 1]; s.flat([[a, v0, w0], [a, v1, w1], [b, v1, w1], [b, v0, w0]], PLASTER) }
    for (const [u, way] of [[a, a < 0], [b, b > long]] as const) if (way) for (let i = 0; i + 1 < VAULT.length; i++) { const [w0, v0] = VAULT[i], [w1, v1] = VAULT[i + 1], q: P3[] = [[u, SPRING, w0], [u, SPRING, w1], [u, v1, w1], [u, v0, w0]]; s.flat(u < 0 ? q : q.reverse(), PLASTER, true) }
  }
  const [l] = reach(k, -OPEN), [m] = reach(k, -THICK)
  s.flat([[l, SPRING, -THICK], [l, SPRING, -OPEN], [m, SPRING, -OPEN], [m, SPRING, -THICK]], PLASTER)
  for (const b of list) if (b.make === 'great') great(s, (b.u0 + b.u1) / 2, b)
  // Where the ways go on behind the walk.
  for (const [a, b] of gaps(k, ways)) {
    const c = (a + b) / 2, r = (b - a) / 2 - JAMB, tall = list.some((o) => o.make === 'great' && o.u0 < c && o.u1 > c), from = tall ? 3.2 : 2.7, rise = tall ? r : Math.min(r, SPRING - 0.25 - from)
    arch(s, { c, r, from, rise, u0: a, u1: b, top: tall ? from + r + 0.02 : 4.7, w0: -OPEN - 0.65, w1: -OPEN }, GRANITE, 14, 'f')
    // Over a tall one the wall goes on up to the vault.
    if (tall) for (let i = 0; i < 14; i++) { const p = bend(c, r, from + r + 0.02, 0, i / 14), q = bend(c, r, from + r + 0.02, 0, (i + 1) / 14), P = bend(c, GREAT.half, GREAT.from, GREAT.half, i / 14), Q = bend(c, GREAT.half, GREAT.from, GREAT.half, (i + 1) / 14); s.flat([[...p, -OPEN], [...P, -OPEN], [...Q, -OPEN], [...q, -OPEN]], PLASTER) }
    const back = backs.find((f) => f.side === k && f.from < c && f.to > c)
    if (back) {
      const { x, z, turn } = side, w = -OPEN - 0.65
      arch(s, { c, r, from, rise, u0: Math.min(back.from, a), u1: Math.max(back.to, b), top: LOW, w0: w, w1: w + 0.02 }, GRANITE, 14, 'k')
      // Seen from the street behind.
      s.stand(...((p: Spot): [number, number, number] => [p[0], FLOOR, p[1]])(side.at(c, w)), turn + Math.PI)
      ring(s, 0, r, from, 0.36, 0, 0.09, SMOOTH, 14, rise)
      // The houses behind do not all begin at one line: a lid over what stands before them.
      s.box(c - back.to, LOW - 0.24, -0.75, c - back.from, LOW, 0.2, SMOOTH, 'k').stand(x, FLOOR, z, turn)
    }
  }
}

/** An arch two windows wide and two floors high, and the passage behind it through the walk. */
function great(s: Shape, c: number, b: Bay) {
  const { half: r, from, top } = GREAT, n = 20, w1 = 0.1
  arch(s, { c, r, from, u0: b.u0, u1: b.u1, top, w0: -THICK, w1 }, GRANITE, n)
  s.flat([[b.u0, 0, -THICK], [b.u0, 0, w1], [b.u0, top, w1], [b.u0, top, -THICK]], GRANITE).flat([[b.u1, 0, w1], [b.u1, 0, -THICK], [b.u1, top, -THICK], [b.u1, top, w1]], GRANITE)
  ring(s, c, r, from, 0.42, w1, 0.07, SMOOTH, n)
  s.box(c - 0.24, from + r - 0.05, w1, c + 0.24, from + r + 0.62, w1 + 0.16, SMOOTH, 'k').box(b.u0 - 0.06, top - 0.02, -0.2, b.u1 + 0.06, top + 0.22, 0.3, SMOOTH, 'k')
  for (const e of [-1, 1]) {
    const [p, q] = [c + e * r, c + e * (r + 0.8)].sort((x, y) => x - y)
    s.box(p - 0.05, 0, -THICK - 0.05, q + 0.05, 0.62, w1 + 0.08, SMOOTH, 'b').box(p - 0.07, from - 0.26, -THICK - 0.05, q + 0.07, from, w1 + 0.1, SMOOTH)
    // Over the walk, where it comes in at both sides, the wall of the passage goes on up to the vault.
    s.box(p, HEAD, -OPEN, q, SPRING + 0.2, -THICK, SMOOTH, 'kft').box(p, SPRING + 0.2, -OPEN, q, from, -THICK, PLASTER, 'kftb')
  }
  for (let i = 0; i < n; i++) { const p = bend(c, r, from, r, i / n), q = bend(c, r, from, r, (i + 1) / n); s.flat([[...p, -THICK], [...q, -THICK], [...q, -OPEN], [...p, -OPEN]], PLASTER) }
}

/** Metres over the pavement at which the lanterns of the arcades hang. */
const HANG = 3.75
const TONE = [1, 0.68, 0.36] as const

/** The arcades, one thing for each side of the square. walls: those of the houses round it. */
export function arcades(ways: Way[], fronts: Front[]): Thing[] {
  const backs = fronts.flatMap((f) => { const at = sideOf(f); return at && at.w < -1 ? [at] : [] })
  return SIDES.map((side, k): Thing => {
    const list = bays(k, ways), feet = pillars(k, list), hung = list.map((b) => { const c = (b.u0 + b.u1) / 2, tall = b.make === 'great'; return { c, w: tall ? -2.6 : b.make === 'round' ? -0.48 : -1.9, v: tall ? 6.4 : HANG, rod: tall ? 3 : b.make === 'round' ? (b.tower ? ROUND.tower : ROUND.half) + ROUND.from - HANG : 1.35 } })
    const around = ([u, w, a, b]: number[]) => fence([side.at(u - a, w - b), side.at(u + a, w - b), side.at(u + a, w + b), side.at(u - a, w + b)], 0.14, true)
    return {
      name: `arcade ${side.name}`, holes: [],
      posts: [...feet.flatMap(({ u, half: h }) => around([u, -THICK / 2, h - 0.05, THICK / 2 - 0.05])), ...gaps(k, ways).flatMap(([a, b]) => [a + JAMB / 2, b - JAMB / 2].flatMap((u) => around([u, -OPEN - 0.3, 0.1, 0.3])))],
      room: feet.map(({ u, half: h }) => { const [x, z] = side.at(u, -THICK / 2); return { x, z, r: h + 0.35 } }),
      lamps: hung.map(({ c, w, v }): Lamp => { const [x, z] = side.at(c, w - 0.4); return { x, z, high: v - 0.25, power: v > 5 ? 0.8 : 0.5, tone: TONE, reach: v > 5 ? 11 : 7.5 } }),
      build(s) { build(s, k, list, ways, backs); for (const { c, w, v, rod } of hung) lantern(s, c, v, w, rod, 1.25) },
    }
  })
}

