/**
 * The pieces of the great houses of 1900 to 1950: windows under gables and arches, glazed bays, columns, cornices,
 * balustrades, carving, and the turrets at their corners. Which goes where is decided in great.ts.
 */
import type * as THREE from 'three/webgpu'
import { block, boss, bulge, face, flat, hoop, lathe, leaf, round, run, type Frame } from './carve'
import { c, f, flatWall, h, hole, o, ONLY, P, Piece, surround, window, type X, type Y } from './piece'

/** Depth of a window in its wall, metres; the layout gives the cells the same. */
export const DEEP = 0.3
/** Where the arch of a round-headed window begins, as a share of its height. */
export const SPRING = 0.68
/** A turret has eight sides; those that look into the house are left out below the roof. */
export const SIDES = 8
const EIGHTH = Math.PI / 4, FLAT = Math.cos(EIGHTH / 2), EDGE = Math.sin(EIGHTH / 2)
/** Half the width of a window in a turret, metres. */
export const TURRET = 0.55

type Make = (p: Piece, fine: boolean) => void
const make = (work: (p: Piece) => void) => { const p = new Piece(); work(p); return p.build() }
const up = (m: number): Y => f(1, m), sill = (m: number): Y => h(0, m), head = (m: number): Y => h(1, m)
/** Across an opening whose half width is `half`: a share of it and metres. */
const across = (half: X) => (a: number, m = 0): X => [half[0] * a, half[1] * a, half[2] * a + m]
const seven = Array.from({ length: SIDES - 1 }, (_, i) => (i - 3) * EIGHTH), eight = Array.from({ length: SIDES }, (_, i) => i * EIGHTH)

/** A round-headed opening with its glass, frame and moulding. edge: how far to either side the wall round it goes. */
function arch(p: Piece, on: Frame, half: X, fine: boolean, edge: X | null, { deep = DEEP, n = fine ? 10 : 6, k = SPRING, plain = false, light = false, foot = f(0), lid = f(1), wall = P.wall } = {}) {
  const u = across(half), at = on.at, ring = (i: number, w = 0): [X, Y] => { const a = Math.PI * (1 - i / n), g = Math.sin(a); return [u(Math.cos(a), Math.cos(a) * w), h(k + (1 - k) * g, g * w)] }
  const spring = h(k), front = on.out(0, 0, 1)
  if (edge) {
    const e = across(edge)
    face(p, [at(e(-1), foot, 0), at(u(-1), foot, 0), at(u(-1), lid, 0), at(e(-1), lid, 0)], wall, front); face(p, [at(u(1), foot, 0), at(e(1), foot, 0), at(e(1), lid, 0), at(u(1), lid, 0)], wall, front)
    face(p, [at(u(-1), foot, 0), at(u(1), foot, 0), at(u(1), sill(0), 0), at(u(-1), sill(0), 0)], wall, front)
    for (let i = 0; i < n; i++) { const [x0, y0] = ring(i), [x1, y1] = ring(i + 1); face(p, [at(x0, y0, 0), at(x1, y1, 0), at(x1, lid, 0), at(x0, lid, 0)], wall, front) }
  }
  // The hole and what closes it.
  for (const s of [-1, 1]) face(p, [at(u(s), sill(0), 0), at(u(s), sill(0), -deep), at(u(s), spring, -deep), at(u(s), spring, 0)], wall, on.out(-s, 0, 0))
  face(p, [at(u(-1), sill(0), 0), at(u(1), sill(0), 0), at(u(1), sill(0), -deep), at(u(-1), sill(0), -deep)], P.trim, on.out(0, 1, 0))
  face(p, [at(u(-1), sill(0), -deep + 0.02), at(u(1), sill(0), -deep + 0.02), at(u(1), spring, -deep + 0.02), at(u(-1), spring, -deep + 0.02)], P.glass, front)
  for (let i = 0; i < n; i++) {
    const [x0, y0] = ring(i), [x1, y1] = ring(i + 1), m = Math.PI * (1 - (i + 0.5) / n)
    face(p, [at(x0, y0, 0), at(x1, y1, 0), at(x1, y1, -deep), at(x0, y0, -deep)], P.trim, on.out(-Math.cos(m), -Math.sin(m), 0))
    face(p, [at(x0, spring, -deep + 0.02), at(x1, spring, -deep + 0.02), at(x1, y1, -deep + 0.02), at(x0, y0, -deep + 0.02)], P.glass, front)
    if (light) continue
    const [a0, b0] = ring(i, -0.07), [a1, b1] = ring(i + 1, -0.07)
    face(p, [at(x0, y0, -deep + 0.08), at(x1, y1, -deep + 0.08), at(a1, b1, -deep + 0.08), at(a0, b0, -deep + 0.08)], P.frame, front)
    if (plain) continue
    // The moulding over the arch.
    const [q0, w0] = ring(i, 0.2), [q1, w1] = ring(i + 1, 0.2)
    face(p, [at(x0, y0, 0.07), at(x1, y1, 0.07), at(q1, w1, 0.07), at(q0, w0, 0.07)], P.trim, front)
    face(p, [at(q0, w0, 0), at(q1, w1, 0), at(q1, w1, 0.07), at(q0, w0, 0.07)], P.trim, on.out(Math.cos(m), Math.sin(m), 0))
    if (fine) face(p, [at(x0, y0, 0), at(x1, y1, 0), at(x1, y1, 0.07), at(x0, y0, 0.07)], P.trim, on.out(-Math.cos(m), -Math.sin(m), 0))
  }
  if (light) { block(p, on, u(0, -0.05), u(0, 0.05), sill(0), h(1, -0.03), -deep, -deep + 0.09, P.frame, 'f'); return }
  const back = -deep + 0.02, bar = -deep + 0.09
  for (const s of [-1, 1]) block(p, on, s < 0 ? u(-1) : u(1, -0.06), s < 0 ? u(-1, 0.06) : u(1), sill(0), spring, back, bar, P.frame, fine ? (s < 0 ? 'fr' : 'fl') : 'f')
  block(p, on, u(0, -0.045), u(0, 0.045), sill(0), h(1, -0.03), back, bar + 0.01, P.frame, fine ? 'flr' : 'f')
  block(p, on, u(-1), u(1), h(k, -0.04), h(k, 0.04), back, bar, P.frame, fine ? 'ftb' : 'f')
  if (fine) { block(p, on, u(-1), u(1), h(k * 0.45, -0.02), h(k * 0.45, 0.02), back, bar - 0.01, P.frame, 'ftb'); block(p, on, u(-1), u(1), sill(0), sill(0.1), back, bar, P.frame, 'ft') }
  if (plain) return
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? u(-1, -0.2) : u(1), x1 = s < 0 ? u(-1) : u(1, 0.2)
    block(p, on, x0, x1, sill(0), h(k, -0.12), 0, 0.05, P.trim, 'flr'); block(p, on, s < 0 ? u(-1, -0.24) : u(1, -0.02), s < 0 ? u(-1, 0.02) : u(1, 0.24), h(k, -0.13), h(k, 0.02), 0, 0.1, P.trim, fine ? 'flrtb' : 'f')
  }
  // The stone that holds the arch, larger than the others and carved.
  run(p, fine ? [[0.09, -0.06], [0.13, 0.02], [0.12, 0.12], [0.2, 0.26], [0.2, 0.32], [0, 0.34]] : [[0.1, -0.06], [0.18, 0.32]], P.trim, { y: head, x: [u(0, -0.12), u(0, 0.12)], on })
  block(p, on, u(-1, -0.22), u(1, 0.22), sill(-0.16), sill(0), 0, 0.15, P.trim, fine ? 'flrtb' : 'ft')
}

/** Balusters between two posts, turned near by and square from farther off. */
function balusters(p: Piece, on: Frame, from: X, to: X, n: number, y: (m: number) => Y, fine: boolean, d = 0) {
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x: X = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t]
    if (!fine) { block(p, on, [x[0], x[1], x[2] - 0.05], [x[0], x[1], x[2] + 0.05], y(0.24), y(0.86), d - 0.05, d + 0.05, P.trim, 'flr'); continue }
    const [[px, , ], , [pz]] = on.at(x, y(0), d), [[, wide, metres]] = on.at(x, y(0), d)
    lathe(p, [[0.066, y(0.24)], [0.066, y(0.29)], [0.038, y(0.33)], [0.076, y(0.46)], [0.034, y(0.68)], [0.062, y(0.78)], [0.062, y(0.87)]], 6, P.trim, { x: [px, wide, metres], before: pz })
  }
}

/** A bracket rolled like a scroll, w wide, under something `out` metres deep. */
const scroll = (out: number, high: number): [number, number][] => [[0, -high], [out * 0.16, -high], [out * 0.26, -high * 0.8], [out * 0.32, -high * 0.5], [out * 0.62, -high * 0.36], [out * 0.92, -high * 0.3], [out, -high * 0.14], [out, 0]]

const noble: Make = (p, fine) => {
  hole(p, P.trim); window(p, fine, fine ? [0.33, 0.74] : [0.74]); surround(p, fine, false)
  const on = flat(), top = 0.5, rise = 0.46
  block(p, on, o(-1, -0.2), o(1, 0.2), head(0.17), head(0.34), 0, 0.05, P.trim, 'flr')
  run(p, fine ? [[0, 0.34], [0.12, 0.34], [0.16, 0.4], [0.3, 0.42], [0.3, top], [0, top]] : [[0, 0.34], [0.3, 0.4], [0.3, top]], P.trim, { y: head, x: [o(-1, -0.42), o(1, 0.42)] })
  for (const s of [-1, 1]) run(p, fine ? scroll(0.26, 0.62) : [[0, -0.62], [0.12, -0.4], [0.26, 0]], P.trim, { y: (m) => head(0.34 + m), x: [o(s, s * 0.31 - 0.08), o(s, s * 0.31 + 0.08)] })
  /** The gable: pointed over some windows, round over the others. */
  const gable = (line: [number, number][]) => {
    const w = (t: number, m = 0): X => [t, 0, t * 0.42 + m], n = line.length - 1
    for (let i = 0; i < n; i++) {
      const [t0, y0] = line[i], [t1, y1] = line[i + 1], a = w(t0), b = w(t1), lift = 0.12, out = [-(y1 - y0), 1, 0]
      face(p, [on.at(a, head(top + y0), 0.3), on.at(b, head(top + y1), 0.3), on.at(b, head(top + y1 + lift), 0.34), on.at(a, head(top + y0 + lift), 0.34)], P.trim, [0, 0, 1])
      face(p, [on.at(a, head(top + y0 + lift), 0.34), on.at(b, head(top + y1 + lift), 0.34), on.at(b, head(top + y1 + lift), 0), on.at(a, head(top + y0 + lift), 0)], P.trim, out)
      face(p, [on.at(a, head(top + y0), 0.3), on.at(b, head(top + y1), 0.3), on.at(b, head(top + y1), 0.06), on.at(a, head(top + y0), 0.06)], P.trim, [0, -1, 0])
      face(p, [on.at(a, head(top), 0.06), on.at(b, head(top), 0.06), on.at(b, head(top + y1), 0.06), on.at(a, head(top + y0), 0.06)], P.wall, [0, 0, 1])
    }
  }
  p.only = ONLY.open
  gable([[-1, 0], [0, rise - 0.1], [1, 0]])
  p.only = ONLY.solid
  const n = fine ? 8 : 5
  gable(Array.from({ length: n + 1 }, (_, i) => { const t = -1 + (2 * i) / n; return [t, (rise - 0.12) * (1 - t * t)] }))
  p.only = 0
  if (fine) { boss(p, on, o(0), head(top + 0.17), 0.13, 0.06, 0.14, 10, P.trim); for (const s of [-1, 1]) leaf(p, flat(o(0, s * 0.2), 0.06), o(0), (m) => head(top + 0.06 + m), 0.14, 0.18, 0.06, P.trim, 2) }
}

const arched: Make = (p, fine) => arch(p, flat(), o(1), fine, c(1))

/** Three lights between slender columns of stone, a carved panel below. */
const triple: Make = (p, fine) => {
  const on = flat(), back = -DEEP + 0.02, bar = -DEEP + 0.08
  hole(p, P.trim)
  face(p, [on.at(o(-1), sill(0), back), on.at(o(1), sill(0), back), on.at(o(1), head(0), back), on.at(o(-1), head(0), back)], P.glass, [0, 0, 1])
  for (const x of [-1 / 3, 1 / 3]) {
    block(p, on, o(x, -0.1), o(x, 0.1), sill(0), head(0), back, -0.08, P.trim, 'flr')
    if (fine) lathe(p, [[0.1, sill(0)], [0.1, sill(0.1)], [0.075, sill(0.15)], [0.068, head(-0.24)], [0.1, head(-0.14)], [0.115, head(0)]], 8, P.trim, { x: o(x), before: -0.04, from: -2.2, to: 2.2 })
    else block(p, on, o(x, -0.07), o(x, 0.07), sill(0), head(0), -0.08, 0.02, P.trim, 'f')
  }
  for (const [a, b] of [[-1, -1 / 3], [-1 / 3, 1 / 3], [1 / 3, 1]]) {
    const l = o(a, a === -1 ? 0 : 0.1), r = o(b, b === 1 ? 0 : -0.1), m = o((a + b) / 2, (l[2] + r[2]) / 2), w = 0.05
    block(p, on, l, [l[0], 0, l[2] + w], sill(0), head(0), back, bar, P.frame, fine ? 'fr' : 'f'); block(p, on, [r[0], 0, r[2] - w], r, sill(0), head(0), back, bar, P.frame, fine ? 'fl' : 'f')
    block(p, on, [m[0], 0, m[2] - w * 0.7], [m[0], 0, m[2] + w * 0.7], sill(0), h(0.72), back, bar, P.frame, fine ? 'flr' : 'f')
    if (fine) { block(p, on, l, r, head(-w), head(0), back, bar, P.frame, 'fb'); block(p, on, l, r, sill(0), sill(w * 1.6), back, bar, P.frame, 'ft') }
  }
  block(p, on, o(-1), o(1), h(0.72, -0.04), h(0.72, 0.04), back, bar + 0.02, P.frame, fine ? 'ftb' : 'f')
  // Round the whole a flat border, a sill on it, and between this window and the one below a sunk panel.
  for (const s of [-1, 1]) block(p, on, s < 0 ? o(-1, -0.14) : o(1), s < 0 ? o(-1) : o(1, 0.14), sill(-0.06), head(0.14), 0, 0.045, P.trim, 'flr')
  block(p, on, o(-1), o(1), head(0), head(0.14), 0, 0.045, P.trim, 'ftb'); block(p, on, o(-1, -0.2), o(1, 0.2), sill(-0.13), sill(0), 0, 0.17, P.trim, 'flrtb')
  if (!fine) { block(p, on, o(-0.84), o(0.84), f(0, 0.1), sill(-0.24), 0, 0.05, P.trim, 'ft'); return }
  for (const x of [-2 / 3, 0, 2 / 3]) {
    const l = o(x - 0.27), r = o(x + 0.27)
    block(p, on, l, r, f(0, 0.08), f(0, 0.13), 0, 0.05, P.trim, 'ft'); block(p, on, l, r, sill(-0.26), sill(-0.21), 0, 0.05, P.trim, 'fb')
    block(p, on, l, [l[0], 0, 0.05], f(0, 0.13), sill(-0.26), 0, 0.05, P.trim, 'flr'); block(p, on, [r[0], 0, -0.05], r, f(0, 0.13), sill(-0.26), 0, 0.05, P.trim, 'flr')
    boss(p, on, o(x), [0, 0, 0.5, -0.03], x ? 0.09 : 0.13, 0, x ? 0.05 : 0.08, 8, P.trim)
  }
}

/** Three little arches on columns, open in front of glass: the storey under the roof. */
const gallery: Make = (p, fine) => {
  const on = flat(), deep = 0.55, back = -deep + 0.02, k = 0.76, n = fine ? 8 : 4, high = (t: number) => h(k + (1 - k) * Math.sin(Math.PI * t))
  for (const s of [-1, 1]) {
    face(p, [on.at(s < 0 ? c(-1) : o(1), f(0), 0), on.at(s < 0 ? o(-1) : c(1), f(0), 0), on.at(s < 0 ? o(-1) : c(1), f(1), 0), on.at(s < 0 ? c(-1) : o(1), f(1), 0)], P.wall, [0, 0, 1])
    face(p, [on.at(o(s), sill(0), 0), on.at(o(s), sill(0), -deep), on.at(o(s), head(0), -deep), on.at(o(s), head(0), 0)], P.wall, [-s, 0, 0])
  }
  face(p, [on.at(o(-1), f(0), 0), on.at(o(1), f(0), 0), on.at(o(1), sill(0), 0), on.at(o(-1), sill(0), 0)], P.wall, [0, 0, 1])
  face(p, [on.at(o(-1), sill(0), 0), on.at(o(1), sill(0), 0), on.at(o(1), sill(0), -deep), on.at(o(-1), sill(0), -deep)], P.trim, [0, 1, 0])
  face(p, [on.at(o(-1), sill(0), back), on.at(o(1), sill(0), back), on.at(o(1), head(0), back), on.at(o(-1), head(0), back)], P.glass, [0, 0, 1])
  for (const x of [-2 / 3, 0, 2 / 3]) for (let i = 0; i < n; i++) {
    const at = (t: number): X => o(x - Math.cos(Math.PI * t) / 3, Math.cos(Math.PI * t) * 0.09), a = i / n, b = (i + 1) / n, m = Math.PI * ((a + b) / 2)
    face(p, [on.at(at(a), high(a), 0), on.at(at(b), high(b), 0), on.at(at(b), f(1), 0), on.at(at(a), f(1), 0)], P.wall, [0, 0, 1])
    face(p, [on.at(at(a), high(a), 0), on.at(at(b), high(b), 0), on.at(at(b), high(b), -0.24), on.at(at(a), high(a), -0.24)], P.trim, [Math.cos(m), -Math.sin(m), 0])
    if (fine) { const ring = (t: number, w: number): [X, Y] => { const q = at(t), y = high(t); return [[q[0], 0, q[2] - Math.cos(Math.PI * t) * w], [y[0], 0, 1, Math.sin(Math.PI * t) * w]] }, [q0, w0] = ring(a, 0.09), [q1, w1] = ring(b, 0.09); face(p, [on.at(at(a), high(a), 0.04), on.at(at(b), high(b), 0.04), on.at(q1, w1, 0.04), on.at(q0, w0, 0.04)], P.trim, [0, 0, 1]); face(p, [on.at(q0, w0, 0), on.at(q1, w1, 0), on.at(q1, w1, 0.04), on.at(q0, w0, 0.04)], P.trim, [-Math.cos(m), Math.sin(m), 0]) }
  }
  // Between the arches the wall stands on columns, set back a little.
  for (const x of [-1 / 3, 1 / 3]) {
    face(p, [on.at(o(x, -0.09), h(k), 0), on.at(o(x, 0.09), h(k), 0), on.at(o(x, 0.09), f(1), 0), on.at(o(x, -0.09), f(1), 0)], P.wall, [0, 0, 1])
    face(p, [on.at(o(x, -0.09), h(k), 0), on.at(o(x, 0.09), h(k), 0), on.at(o(x, 0.09), h(k), -0.24), on.at(o(x, -0.09), h(k), -0.24)], P.trim, [0, -1, 0])
    if (fine) { lathe(p, [[0.11, sill(0)], [0.11, sill(0.09)], [0.082, sill(0.14)], [0.07, h(k, -0.26)], [0.085, h(k, -0.24)], [0.08, h(k, -0.2)], [0.13, h(k, -0.05)]], 9, P.trim, { x: o(x), before: -0.12 }); block(p, on, o(x, -0.14), o(x, 0.14), h(k, -0.06), h(k, 0.01), -0.26, 0.03, P.trim) }
    else block(p, on, o(x, -0.075), o(x, 0.075), sill(0), h(k), -0.2, -0.04, P.trim, 'flr')
    block(p, on, o(x, -0.05), o(x, 0.05), sill(0), head(0), back, back + 0.08, P.frame, 'f')
  }
  for (const x of [-2 / 3, 0, 2 / 3]) block(p, on, o(x, -0.03), o(x, 0.03), sill(0), head(0), back, back + 0.07, P.frame, fine ? 'flr' : 'f')
  block(p, on, o(-1), o(1), h(0.66, -0.03), h(0.66, 0.03), back, back + 0.07, P.frame, 'f')
  for (const x of [-1, 1]) block(p, on, x < 0 ? o(-1, -0.16) : o(1, -0.02), x < 0 ? o(-1, 0.02) : o(1, 0.16), h(k, -0.1), h(k, 0.01), 0, 0.06, P.trim, 'flrtb')
  run(p, fine ? [[0, -0.14], [0.1, -0.12], [0.14, -0.05], [0.14, 0], [0, 0.02]] : [[0, -0.14], [0.14, -0.05], [0.14, 0]], P.trim, { y: sill, x: [c(-1), c(1)] })
}

/** A long low window of the thirties between thin slabs that run on from bay to bay. */
const band: Make = (p, fine) => {
  hole(p, P.trim); window(p, fine, [], 4)
  const all: [X, X] = [c(-1), c(1)]
  run(p, fine ? [[0, 0.08], [0.3, 0.1], [0.36, 0.14], [0.36, 0.2], [0.32, 0.24], [0, 0.26]] : [[0, 0.09], [0.36, 0.13], [0.36, 0.22], [0, 0.26]], P.trim, { y: head, x: all })
  run(p, fine ? [[0, -0.16], [0.12, -0.13], [0.15, -0.05], [0.12, 0], [0, 0.01]] : [[0, -0.14], [0.15, -0.05], [0, 0.01]], P.trim, { y: sill, x: all })
  if (fine) for (const m of [-0.34, -0.48, -0.62]) run(p, [[0, m], [0.035, m + 0.01], [0.035, m + 0.055], [0, m + 0.065]], P.trim, { y: sill, x: all })
}

/** The plan of a balcony of the thirties: straight in front, round at both ends. */
const curved = (n: number) => bulge(n, o(1, 0.62), 0.78)
const parapet = (p: Piece, n: number, fine: boolean) => {
  const plan = curved(n)
  hoop(p, plan, [[0, sill(-0.24), 0], [0, sill(-0.24)], [0.05, sill(-0.2)], [0.05, sill(-0.12)], [0, sill(-0.08)], [0, sill(0.56)], [0.03, sill(0.58)], [0.03, sill(0.63)], [-0.1, sill(0.64)]], P.trim)
  if (!fine) return
  hoop(p, plan, [[-0.1, sill(0.64)], [-0.1, sill(0)], [0, sill(0), 0]], P.wall)
  for (const y of [0.8, 0.96]) hoop(p, plan, [[-0.07, sill(y)], [-0.03, sill(y)], [-0.03, sill(y + 0.045)], [-0.07, sill(y + 0.045)]], P.metal)
  for (let i = 1; i < n; i += 2) { const { x, k, way } = plan[i], on: Frame = { at: (u, y, d) => [[x[0], 0, x[2] + way[0] * d + way[1] * u[2]], y, [way[1] * d - way[0] * u[2], 0, k]], out: (u, y, d) => [way[0] * d + way[1] * u, y, way[1] * d - way[0] * u] }; block(p, on, o(0, -0.016), o(0, 0.016), sill(0.63), sill(0.98), -0.065, -0.035, P.metal, 'flr') }
}
const deck: Make = (p, fine) => { hole(p, P.trim); window(p, fine, [], 3); parapet(p, fine ? 14 : 8, fine) }

/** One storey of a bay of iron and glass that swells out of the wall. */
const oriel = (n: number): Make => (p, fine) => {
  face(p, [flat().at(c(-1), f(0), 0), flat().at(c(1), f(0), 0), flat().at(c(1), f(1), 0), flat().at(c(-1), f(1), 0)], P.wall, [0, 0, 1])
  const plan = bulge(n, o(1, 0.3), 0.3)
  hoop(p, plan, [[0, f(0)], [0, f(0, 0.1)], [-0.04, f(0, 0.12)], [-0.04, f(0, 0.76)], [0.05, f(0, 0.8)], [0.05, f(0, 0.86)], [-0.05, f(0, 0.88)]].map((l) => l as [number, Y]), P.frame)
  hoop(p, plan, [[-0.05, f(0, 0.88)], [-0.05, up(-0.46)]], P.glass)
  hoop(p, plan, fine ? [[-0.05, up(-0.46)], [0.02, up(-0.44)], [0, up(-0.36)], [0, up(-0.14)], [0.06, up(-0.1)], [0.1, up(-0.04)], [0.1, up(0)], [0, up(0.01)]] : [[-0.05, up(-0.46)], [0, up(-0.42)], [0.02, up(-0.12)], [0.1, up(-0.05)], [0.1, up(0)], [0, up(0.01)]], P.frame)
  hoop(p, plan, [[-0.05, up(-1.02)], [0, up(-1.01)], [0, up(-0.95)], [-0.05, up(-0.94)]], P.frame)
  for (let i = 0; i <= n; i++) {
    const { x, k, way } = plan[i], on: Frame = { at: (u, y, d) => [[x[0], 0, x[2] + way[0] * d + way[1] * u[2]], y, [way[1] * d - way[0] * u[2], 0, k]], out: (u, y, d) => [way[0] * d + way[1] * u, y, way[1] * d - way[0] * u] }
    block(p, on, o(0, -0.04), o(0, 0.04), f(0, 0.8), up(-0.42), -0.05, 0.025, P.frame, fine ? 'flr' : 'f')
    if (fine) block(p, on, o(0, -0.07), o(0, 0.07), f(0, 0.05), f(0, 0.8), -0.04, 0.02, P.frame, 'flr')
    // A thinner bar in the middle of every pane, and a raised lozenge in the panel under it.
    if (!fine || !i) continue
    const q = plan[i - 1], m: Frame = { at: (u, y, d) => { const a = 0.5 + u[1] * 0.5, w = [(q.way[0] + way[0]) / 2, (q.way[1] + way[1]) / 2]; return [[q.x[0] + (x[0] - q.x[0]) * a, 0, q.x[2] + (x[2] - q.x[2]) * a + w[0] * d + w[1] * u[2]], y, [w[1] * d - w[0] * u[2], 0, q.k + (k - q.k) * a]] }, out: (u, y, d) => [way[0] * d + way[1] * u, y, way[1] * d - way[0] * u] }
    block(p, m, c(0, -0.018), c(0, 0.018), f(0, 0.86), up(-0.46), -0.05, -0.015, P.frame, 'flr')
    block(p, m, c(-0.52), c(0.52), f(0, 0.24), f(0, 0.64), -0.045, -0.01, P.frame, 'flrtb')
  }
}
const orielfoot = (n: number, fine: boolean) => (p: Piece) => {
  const plan = bulge(n, o(1, 0.3), 0.3)
  hoop(p, plan, fine ? [[0, f(0, -1.3), 0.12], [0, f(0, -1.18), 0.3], [0, f(0, -0.98), 0.5], [0.05, f(0, -0.94), 0.52], [0, f(0, -0.88), 0.54], [0, f(0, -0.62), 0.78], [0, f(0, -0.36), 0.93], [0.06, f(0, -0.3)], [0.09, f(0, -0.16)], [0.04, f(0, -0.12)], [0.04, f(0, 0.02)]] : [[0, f(0, -1.3), 0.12], [0, f(0, -0.95), 0.52], [0, f(0, -0.36), 0.93], [0.08, f(0, -0.16)], [0.04, f(0, 0.02)]], P.trim)
  if (fine) { boss(p, flat(c(0), 0.02), o(0), f(0, -1.32), 0.12, 0, 0.16, 8, P.trim); for (const x of [-0.5, 0, 0.5]) leaf(p, flat(o(x), x ? 0.3 : 0.42), o(0), (m) => f(0, -1.0 + m), 0.3, 0.6, 0.3, P.trim) }
}
/** Its roof, bulging and covered with lead; or a balcony one steps out on. */
const orielcap = (n: number, fine: boolean) => (p: Piece) => {
  const plan = bulge(n, o(1, 0.3), 0.3)
  hoop(p, plan, [[0, f(0, -0.05)], [0.13, f(0, 0)], [0.13, f(0, 0.08)], [0, f(0, 0.12)]], P.trim)
  p.only = ONLY.open
  hoop(p, plan, fine ? [[0.02, f(0, 0.1)], [-0.01, f(0, 0.4), 0.93], [0, f(0, 0.62), 0.74], [0, f(0, 0.76), 0.48], [0, f(0, 0.86), 0.1]] : [[0.02, f(0, 0.1)], [0, f(0, 0.46), 0.88], [0, f(0, 0.84), 0.1]], P.lead)
  p.only = ONLY.solid
  hoop(p, plan, [[0, f(0, 0.1)], [0, f(0, 0.12), 0]], P.slab)
  for (const y of fine ? [0.2, 0.92, 1.06] : [0.2, 1.04]) hoop(p, plan, [[-0.05, f(0, y)], [-0.01, f(0, y)], [-0.01, f(0, y + 0.035)], [-0.05, f(0, y + 0.035)]], P.iron)
  const bars = fine ? 26 : 9, rail = bulge(bars, o(1, 0.3), 0.3)
  for (const { x, k, way } of rail) { const g = fine ? 0.009 : 0.014, at = (s: number, y: number, d = 0): [X, Y, [number, number, number]] => [[x[0], 0, x[2] + way[1] * s + way[0] * (d - 0.03)], f(0, y), [-way[0] * s + way[1] * (d - 0.03), 0, k]]; face(p, [at(-g, 0.1), at(g, 0.1), at(g, 1.06), at(-g, 1.06)], P.iron, [way[0], 0, way[1]]) }
  p.only = 0
}

/** Everything from here on is measured from the foot (b) or the head (t) of a pillar of any height. */
const b = (m: number) => f(0, m), t = (m: number) => f(1, m)
const pilaster: Make = (p, fine) => {
  const on = flat(), d = 0.2, x = o, foot = 0.44, neck = -0.8
  block(p, on, x(-1, -0.07), x(1, 0.07), b(0), b(0.24), 0, 0.32, P.trim, 'flrt')
  run(p, fine ? [[0.28, 0.24], [0.31, 0.29], [0.28, 0.34], [0.24, 0.36], [0.27, 0.4], [d, foot]] : [[0.29, 0.24], [d, foot]], P.trim, { y: b, x: [x(-1, -0.04), x(1, 0.04)] })
  if (!fine) {
    block(p, on, x(-1), x(1), b(foot), t(neck), 0, d, P.trim, 'flr')
    run(p, [[d, neck], [d + 0.03, neck + 0.3], [0.4, -0.12]], P.trim, { y: t, x: [x(-1, -0.03), x(1, 0.03)] }); block(p, on, x(-1, -0.14), x(1, 0.14), t(-0.12), t(0), 0, 0.42, P.trim, 'flrb')
    return
  }
  // Flutes cut into the shaft, as deep as a hand.
  for (const s of [-1, 1]) face(p, [on.at(x(s), b(foot), 0), on.at(x(s), b(foot), d), on.at(x(s), t(neck), d), on.at(x(s), t(neck), 0)], P.trim, [s, 0, 0])
  const flutes = 5, edge: [number, number][] = [[-1, d]]
  for (let i = 0; i < flutes; i++) { const m = -0.86 + ((i + 0.5) * 1.72) / flutes, w = 0.125; edge.push([m - w, d], [m - w * 0.6, d - 0.045], [m + w * 0.6, d - 0.045], [m + w, d]) }
  edge.push([1, d])
  for (let i = 1; i < edge.length; i++) { const [u0, d0] = edge[i - 1], [u1, d1] = edge[i]; face(p, [on.at(x(u0), b(foot), d0), on.at(x(u1), b(foot), d1), on.at(x(u1), t(neck), d1), on.at(x(u0), t(neck), d0)], P.trim, [d0 - d1, 0, 0.1]) }
  run(p, [[d, neck - 0.03], [d + 0.05, neck], [d + 0.05, neck + 0.05], [d, neck + 0.08], [d - 0.02, neck + 0.1], [d, neck + 0.45], [d + 0.06, neck + 0.64]], P.trim, { y: t, x: [x(-1, -0.01), x(1, 0.01)] })
  capital(p, on, (a, m = 0) => x(a, m), d, neck + 0.08)
}
/** Two rows of leaves, scrolls at the corners and a thin slab on top. */
function capital(p: Piece, on: Frame, x: (a: number, m?: number) => X, d: number, y0: number) {
  for (const a of [-0.72, 0, 0.72]) leaf(p, { ...on, at: (u, y, e) => on.at(u, y, e + d - 0.02) }, x(a), (m) => t(y0 + m), 0.24, 0.3, 0.11, P.trim)
  for (const a of [-1, -0.36, 0.36, 1]) leaf(p, { ...on, at: (u, y, e) => on.at(u, y, e + d - 0.02) }, x(a), (m) => t(y0 + 0.08 + m), 0.22, 0.46, 0.15, P.trim)
  for (const s of [-1, 1]) boss(p, on, x(s, s * 0.05), t(y0 + 0.57), 0.095, d - 0.02, d + 0.17, 8, P.trim)
  boss(p, on, x(0), t(y0 + 0.62), 0.07, d + 0.05, d + 0.2, 8, P.trim)
  run(p, [[d + 0.1, -0.11], [d + 0.17, -0.09], [d + 0.2, -0.03], [d + 0.2, 0]], P.trim, { y: t, x: [x(-1, -0.12), x(1, 0.12)] })
}

/** A plain pillar of an office house: a long sunk panel, a drop of fruit under its head. */
const pier: Make = (p, fine) => {
  const on = flat(), d = 0.24
  if (!fine) { block(p, on, o(-1), o(1), b(0), t(0), 0, d, P.wall, 'flr'); block(p, on, o(-1, -0.05), o(1, 0.05), b(0), b(0.5), 0, d + 0.07, P.trim, 'flrt'); run(p, [[d, -0.44], [d + 0.14, -0.1], [d + 0.14, 0]], P.trim, { y: t, x: [o(-1, -0.06), o(1, 0.06)] }); return }
  const m = 0.15, inner = d - 0.06, y0 = b(0.8), y1 = t(-1.5)
  for (const s of [-1, 1]) {
    face(p, [on.at(o(s), b(0), 0), on.at(o(s), b(0), d), on.at(o(s), t(0), d), on.at(o(s), t(0), 0)], P.wall, [s, 0, 0])
    face(p, [on.at(s < 0 ? o(-1) : o(1, -m), y0, d), on.at(s < 0 ? o(-1, m) : o(1), y0, d), on.at(s < 0 ? o(-1, m) : o(1), y1, d), on.at(s < 0 ? o(-1) : o(1, -m), y1, d)], P.wall, [0, 0, 1])
    face(p, [on.at(o(s, -s * m), y0, d), on.at(o(s, -s * m), y0, inner), on.at(o(s, -s * m), y1, inner), on.at(o(s, -s * m), y1, d)], P.wall, [-s, 0, 0])
  }
  face(p, [on.at(o(-1, m), y0, inner), on.at(o(1, -m), y0, inner), on.at(o(1, -m), y1, inner), on.at(o(-1, m), y1, inner)], P.wall, [0, 0, 1])
  for (const [a, e] of [[b(0), y0], [y1, t(0)]]) face(p, [on.at(o(-1), a, d), on.at(o(1), a, d), on.at(o(1), e, d), on.at(o(-1), e, d)], P.wall, [0, 0, 1])
  run(p, [[d, 0], [d + 0.09, 0], [d + 0.09, 0.44], [d + 0.05, 0.48], [d, 0.56]], P.trim, { y: b, x: [o(-1, -0.05), o(1, 0.05)] })
  run(p, [[d, -0.46], [d + 0.04, -0.44], [d + 0.04, -0.38], [d + 0.02, -0.36], [d + 0.03, -0.14], [d + 0.12, -0.06], [d + 0.14, -0.04], [d + 0.14, 0]], P.trim, { y: t, x: [o(-1, -0.06), o(1, 0.06)] })
  ;[0.13, 0.12, 0.1, 0.075].forEach((r, i) => boss(p, on, o(0), t(-0.66 - i * 0.19), r, d - 0.02, d + 0.09, 8, P.trim))
  for (const s of [-1, 1]) leaf(p, flat(o(0, s * 0.13), d - 0.01), o(0), (v) => t(-0.72 + v), 0.12, 0.24, 0.07, P.trim, 2)
}

/** How far a column stands before the wall, and how thick it is. */
const AXIS = 0.3, THICK = 0.34
const column: Make = (p, fine) => {
  const on = flat(), n = fine ? 16 : 8, turn = { before: AXIS, from: -2.3, to: 2.3 }, neck = -1.72, half = THICK + 0.1
  run(p, fine ? [[AXIS + half, 0], [AXIS + half, 0.14], [AXIS + half - 0.04, 0.18], [AXIS + half - 0.05, 0.74], [AXIS + half, 0.8], [AXIS + half, 0.9], [0, 0.92]] : [[AXIS + half, 0], [AXIS + half, 0.9], [0, 0.92]], P.trim, { y: b, x: [c(0, -half), c(0, half)] })
  // It stands on a bracket that grows out of the wall.
  run(p, fine ? [[0, -0.92], [0.12, -0.88], [0.2, -0.62], [0.42, -0.42], [0.62, -0.32], [0.68, -0.16], [AXIS + half, -0.1], [AXIS + half, 0]] : [[0, -0.92], [0.3, -0.5], [AXIS + half, -0.1], [AXIS + half, 0]], P.trim, { y: b, x: [c(0, -half + 0.03), c(0, half - 0.03)] })
  if (fine) lathe(p, [[THICK + 0.08, b(0.9)], [THICK + 0.1, b(0.97)], [THICK + 0.07, b(1.04)], [THICK + 0.03, b(1.07)], [THICK + 0.06, b(1.12)], [THICK, b(1.17)]], n, P.trim, turn)
  lathe(p, fine ? [[THICK, b(1.17)], [THICK, f(0.34)], [THICK * 0.95, f(0.66)], [THICK * 0.86, t(neck)]] : [[THICK + 0.06, b(0.9)], [THICK, b(1.17)], [THICK * 0.86, t(neck)]], n, P.flute, { ...turn, soft: true })
  if (fine) {
    lathe(p, [[THICK * 0.86, t(neck)], [THICK * 0.98, t(neck + 0.03)], [THICK * 0.98, t(neck + 0.07)], [THICK * 0.84, t(neck + 0.1)], [THICK * 0.84, t(neck + 0.44)], [THICK * 1.06, t(neck + 0.62)]], 12, P.trim, turn)
    for (let i = -2; i <= 2; i++) { leaf(p, round(i * 0.8, THICK * 0.84, 0, c(0), AXIS), c(0), (m) => t(neck + 0.1 + m), 0.25, 0.3, 0.12, P.trim); if (i < 2) leaf(p, round((i + 0.5) * 0.8, THICK * 0.84, 0, c(0), AXIS), c(0), (m) => t(neck + 0.18 + m), 0.23, 0.44, 0.17, P.trim) }
    for (const s of [-1, 1]) boss(p, round(s * EIGHTH, THICK * 1.06, 0, c(0), AXIS), c(0), t(neck + 0.6), 0.095, -0.06, 0.12, 8, P.trim)
  } else lathe(p, [[THICK * 0.86, t(neck)], [THICK * 1.25, t(neck + 0.62)]], n, P.trim, turn)
  block(p, on, c(0, -half), c(0, half), t(neck + 0.64), t(-0.98), 0, AXIS + half, P.trim, 'flrb')
  // The beam it carries comes forward over it.
  const w = 0.4
  run(p, fine ? [[0, -0.98], [0.72, -0.98], [0.72, -0.83], [0.76, -0.82], [0.76, -0.66], [0.81, -0.62], [0.81, -0.57], [0.72, -0.56], [0.72, -0.3], [0.8, -0.2], [0.82, -0.04]] : [[0.72, -0.98], [0.72, -0.3], [0.82, -0.04]], P.trim, { y: t, x: [c(0, -w), c(0, w)] })
}

/** The great cornice: its frieze and blocks hang on the wall below, its edge stands out by a metre. */
const cornice: Make = (p, fine) => {
  const on = flat()
  run(p, fine ? [[0, -0.98], [0.07, -0.98], [0.07, -0.83], [0.1, -0.82], [0.1, -0.67], [0.15, -0.63], [0.15, -0.58], [0.05, -0.56], [0.05, -0.32], [0.12, -0.27], [0.17, -0.2], [0.17, -0.06], [0.86, -0.06], [0.86, 0.1], [0.9, 0.11], [0.92, 0.17], [1.0, 0.25], [1.0, 0.31], [0, 0.42]]
    : [[0, -0.98], [0.09, -0.96], [0.09, -0.6], [0.05, -0.56], [0.05, -0.32], [0.17, -0.18], [0.17, -0.06], [0.87, -0.06], [0.88, 0.12], [1.0, 0.27], [0, 0.42]], P.trim)
  const n = 5, line: [number, number][] = [[0.17, -0.36], [0.3, -0.35], [0.4, -0.25], [0.66, -0.21], [0.78, -0.15], [0.78, -0.06]]
  for (let i = 0; i < n; i++) {
    const x = -1 + (2 * i + 1) / n
    if (!fine) { block(p, on, c(x, -0.1), c(x, 0.1), f(0, -0.3), f(0, -0.06), 0.17, 0.74, P.trim, 'flrb'); continue }
    run(p, line, P.trim, { x: [c(x, -0.1), c(x, 0.1)], back: 0.17 })
    boss(p, flat(), c(x - 1 / n), f(0, -0.44), 0.095, 0.05, 0.1, 8, P.trim)
    for (const s of [-1, 0, 1]) block(p, on, c(x + (s * 2) / 3 / n - 1 / 3 / n, -0.055), c(x + (s * 2) / 3 / n - 1 / 3 / n, 0.055), f(0, -0.2), f(0, -0.08), 0.17, 0.27, P.trim, 'flrb')
  }
}
const string: Make = (p, fine) => {
  run(p, fine ? [[0, -0.34], [0.05, -0.34], [0.05, -0.2], [0.1, -0.16], [0.13, -0.1], [0.13, -0.02], [0.3, 0], [0.3, 0.1], [0.34, 0.12], [0.38, 0.2], [0.38, 0.24], [0, 0.32]] : [[0, -0.34], [0.08, -0.2], [0.13, -0.02], [0.31, 0.01], [0.38, 0.22], [0, 0.32]], P.trim)
  if (fine) for (let i = 0; i < 14; i++) block(p, flat(), c(-1 + (i + 0.25) / 7), c(-1 + (i + 0.75) / 7), f(0, -0.12), f(0, -0.03), 0.13, 0.22, P.trim, 'flrb')
}
/** Eaves of timber, wide enough to stand under in the rain, on carved beams. */
const eaves: Make = (p, fine) => {
  run(p, [[0, -0.86], [0.08, -0.84], [0.08, -0.72], [0.02, -0.7], [0.02, -0.32], [0.1, -0.26], [0.1, -0.12]], P.trim)
  run(p, fine ? [[0.1, -0.08], [1.24, -0.08], [1.28, -0.02], [1.28, 0.05]] : [[0.1, -0.08], [1.28, -0.02], [1.28, 0.05]], P.door)
  run(p, [[1.28, 0.05], [1.34, 0.07], [1.34, 0.14], [0, 0.46]], P.lead)
  const n = fine ? 7 : 6
  for (let i = 0; i < n; i++) {
    const x = -1 + (2 * i + 1) / n
    if (fine) run(p, [[0, -0.52], [0.24, -0.5], [0.34, -0.36], [0.66, -0.32], [0.76, -0.22], [1.08, -0.2], [1.16, -0.14], [1.16, -0.08]], P.door, { x: [c(x, -0.07), c(x, 0.07)] })
    else block(p, flat(), c(x, -0.08), c(x, 0.08), f(0, -0.36), f(0, -0.08), 0, 1.1, P.door, 'flrb')
  }
}

/** Middle of the balustrade, metres behind the face of the wall. */
const RAIL = -0.17
const balus: Make = (p, fine) => {
  const y = (m: number) => f(0, m), w = 0.24
  run(p, [[-0.02, -0.04], [-0.02, 0.2], [-0.06, 0.24], [-0.28, 0.24], [-0.32, 0.2], [-0.32, -0.04]], P.trim, { back: -0.33 })
  run(p, fine ? [[-0.27, 0.86], [-0.07, 0.86], [-0.01, 0.9], [-0.01, 0.98], [-0.05, 1.03], [-0.29, 1.03], [-0.33, 0.98], [-0.33, 0.9], [-0.27, 0.86]] : [[-0.27, 0.86], [-0.02, 0.88], [-0.02, 1.02], [-0.32, 1.02], [-0.32, 0.88]], P.trim, { back: -0.33 })
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? c(-1) : c(1, -w), x1 = s < 0 ? c(-1, w) : c(1), front = { ...flat(), at: flat(c(0), 0).at }
    block(p, front, x0, x1, y(0.24), y(0.86), RAIL - 0.13, RAIL + 0.13, P.trim, s < 0 ? 'fr' : 'fl')
    if (fine) block(p, front, s < 0 ? c(-1) : c(1, -w + 0.05), s < 0 ? c(-1, w - 0.05) : c(1), y(0.32), y(0.78), RAIL + 0.13, RAIL + 0.15, P.trim, 'flrtb')
    face(p, [front.at(x0, y(0.24), RAIL - 0.13), front.at(x1, y(0.24), RAIL - 0.13), front.at(x1, y(0.86), RAIL - 0.13), front.at(x0, y(0.86), RAIL - 0.13)], P.trim, [0, 0, -1])
  }
  balusters(p, flat(), c(-1, w), c(1, -w), 9, y, fine, RAIL)
}

/** A balcony of stone before one window: brackets, slab, balusters. */
const tribune: Make = (p, fine) => {
  const out = 0.82, w = 0.46, l = o(-1, -w), r = o(1, w)
  run(p, fine ? [[0, -0.2], [out - 0.08, -0.2], [out - 0.04, -0.14], [out, -0.12], [out, -0.03], [0, -0.02]] : [[0, -0.18], [out, -0.14], [out, -0.03], [0, -0.02]], P.trim, { y: sill, x: [l, r] })
  for (const s of [-0.86, 0.86]) run(p, fine ? scroll(out * 0.86, 0.72) : [[0, -0.72], [0.22, -0.5], [out * 0.8, 0]], P.trim, { y: (m) => sill(m - 0.19), x: [o(s, -0.1), o(s, 0.1)] })
  const rail: [number, number][] = fine ? [[-0.09, 0.84], [0.06, 0.84], [0.09, 0.88], [0.09, 0.95], [-0.12, 0.96]] : [[-0.09, 0.84], [0.09, 0.86], [0.09, 0.95], [-0.12, 0.96]]
  const edge = out - 0.13, front = flat(c(0), edge)
  run(p, rail, P.trim, { y: sill, x: [l, r], on: front, back: -0.12 }); block(p, front, l, r, sill(-0.03), sill(0.2), -0.09, 0.08, P.trim, 'ft')
  balusters(p, front, o(-1, -w + 0.2), o(1, w - 0.2), fine ? 8 : 7, (m) => sill(m - 0.03), fine)
  for (const s of [-1, 1]) {
    block(p, front, s < 0 ? l : o(1, w - 0.2), s < 0 ? o(-1, -w + 0.2) : r, sill(0.2), sill(0.84), -0.1, 0.09, P.trim, 'flr')
    const side = round((s * Math.PI) / 2, 0, 0, o(s, s * (w - 0.1)), 0), at: Frame = { at: (u, y, d) => { const q = side.at([0, 0, u[2]], y, d); return [[s, 0, s * (w - 0.1) + s * d], y, [q[2][0], 0, 0]] }, out: side.out }
    // Along the sides the frame's own length runs from the wall outwards.
    const a = s < 0 ? c(0, 0) : c(0, -edge), e = s < 0 ? c(0, edge) : c(0, 0)
    block(p, at, a, e, sill(0.84), sill(0.95), -0.09, 0.09, P.trim, fine ? 'ftb' : 'ft'); block(p, at, a, e, sill(-0.03), sill(0.2), -0.08, 0.08, P.trim, 'f')
    if (!fine) for (let i = 0; i < 2; i++) { const m = (s < 0 ? 1 : -1) * edge * (0.3 + i * 0.35); block(p, at, c(0, m - 0.05), c(0, m + 0.05), sill(0.2), sill(0.84), -0.05, 0.05, P.trim, 'f') }
    else for (let i = 0; i < 2; i++) lathe(p, [[0.066, sill(0.2)], [0.036, sill(0.3)], [0.074, sill(0.42)], [0.034, sill(0.64)], [0.06, sill(0.76)], [0.06, sill(0.84)]], 6, P.trim, { x: o(s, s * (w - 0.1)), before: edge * (0.3 + i * 0.36) })
  }
}

/** The steep part of a roof of slate behind the balustrade, with one window in every bay. It is closed behind as well. */
const BACK = -4.4
const mansard: Make = (p, fine) => {
  const on = flat(c(0), -0.62), sill = (m: number) => f(0, 0.75 + m), head = (m: number): Y => [1, 0, 0, 0.75 + m]
  run(p, fine ? [[-0.7, -0.1], [-0.7, 0.3], [-0.78, 1.0], [-0.94, 1.7], [-1.2, 2.3], [-1.5, 2.72]] : [[-0.7, -0.1], [-0.72, 0.5], [-0.94, 1.7], [-1.5, 2.72]], P.slate, { back: BACK })
  run(p, fine ? [[-1.5, 2.72], [-1.38, 2.74], [-1.34, 2.82], [-1.42, 2.92], [-1.6, 2.95], [BACK, 3.05], [BACK, -0.1]] : [[-1.5, 2.72], [-1.36, 2.78], [-1.5, 2.94], [BACK, 3.05], [BACK, -0.1]], P.lead, { back: BACK })
  const n = fine ? 8 : 4, wide = o(1, 0.24), u = across(wide), k = 1.02
  // The dormer: two posts, a round top, cheeks that run back into the slope.
  block(p, on, u(-1), u(1), sill(-0.18), sill(0), 0, 0.12, P.trim, 'flrt')
  for (const s of [-1, 1]) block(p, on, s < 0 ? u(-1) : o(1), s < 0 ? o(-1) : u(1), sill(0), head(0), -0.8, 0.04, P.trim, 'flr')
  const at = (i: number, w: number): [X, Y] => { const a = Math.PI * (1 - i / n); return [[w > 0 ? u(Math.cos(a), Math.cos(a) * w)[0] : Math.cos(a), 0, w > 0 ? Math.cos(a) * (0.24 + w) : 0], head(Math.sin(a) * (0.34 + w * k))] }
  for (let i = 0; i < n; i++) {
    const [x0, y0] = at(i, 0), [x1, y1] = at(i + 1, 0), [q0, w0] = at(i, 0.06), [q1, w1] = at(i + 1, 0.06), m = Math.PI * (1 - (i + 0.5) / n)
    face(p, [on.at(x0, y0, 0.04), on.at(x1, y1, 0.04), on.at(q1, w1, 0.04), on.at(q0, w0, 0.04)], P.trim, [0, 0, 1])
    face(p, [on.at(q0, w0, 0.1), on.at(q1, w1, 0.1), on.at(q1, w1, -1.1), on.at(q0, w0, -1.1)], P.lead, [Math.cos(m), Math.sin(m), 0])
    if (fine) face(p, [on.at(q0, w0, 0.1), on.at(q1, w1, 0.1), on.at(x1, y1, 0.04), on.at(x0, y0, 0.04)], P.lead, [0, 0, 1])
    face(p, [on.at(x0, head(0), -0.08), on.at(x1, head(0), -0.08), on.at(x1, y1, -0.08), on.at(x0, y0, -0.08)], P.glass, [0, 0, 1])
  }
  face(p, [on.at(o(-1), sill(0), -0.08), on.at(o(1), sill(0), -0.08), on.at(o(1), head(0), -0.08), on.at(o(-1), head(0), -0.08)], P.glass, [0, 0, 1])
  block(p, on, o(0, -0.035), o(0, 0.035), sill(0), head(0.3), -0.08, -0.02, P.frame, fine ? 'flr' : 'f'); block(p, on, o(-1), o(1), head(-0.04), head(0.02), -0.08, -0.02, P.frame, 'f')
  for (const s of [-1, 1]) block(p, on, s < 0 ? o(-1) : o(1, -0.05), s < 0 ? o(-1, 0.05) : o(1), sill(0), head(0), -0.08, -0.03, P.frame, 'f')
}

/** Leaves and fruit hung between two knots. */
const garland: Make = (p, fine) => {
  const on = flat(), n = fine ? 12 : 6, m = fine ? 6 : 3, line = (s: number): [number, number, number] => [s, -0.36 * (1 - s * s), (0.05 + 0.075 * (1 - s * s)) * (fine ? 0.86 + 0.24 * Math.abs(Math.sin(s * 17)) : 1)]
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const at = (e: number, a: number) => { const [s, y, r] = line(-1 + (2 * e) / n), g = Math.PI * (1 - a / m); return on.at(o(s), h(1, y + Math.cos(g) * r), Math.sin(g) * r * 1.25) }, g = Math.PI * (1 - (j + 0.5) / m)
    face(p, [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], P.trim, [0, Math.cos(g), Math.sin(g)])
  }
  for (const s of [-1, 1]) {
    boss(p, on, o(s), h(1), fine ? 0.11 : 0.1, 0, 0.12, fine ? 9 : 5, P.trim)
    for (const [w, d] of fine ? [[0.1, 0.05], [0.085, 0.07], [0.06, 0.06]] : [[0.09, 0.05]]) { const i = w === 0.1 || !fine ? 0 : w === 0.085 ? 1 : 2; block(p, on, o(s, -w), o(s, w), h(1, -0.3 - i * 0.16), h(1, -0.08 - i * 0.18), 0, d, P.trim, 'flrb') }
  }
}
/** A shield with a crown, held by scrolls and two branches. */
const shield: Make = (p, fine) => {
  const on = flat(), n = fine ? 14 : 8, rows = fine ? 4 : 2
  const at = (i: number, k: number, d: number) => { const a = (i / n) * Math.PI * 2, y = Math.sin(a), x = Math.cos(a) * (y < 0 ? 1 - 0.32 * y * y : 1); return on.at(o(0, x * 0.42 * k), f(0, 0.72 + y * 0.56 * k), d) }
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a)
    for (let j = 0; j < rows; j++) { const k0 = 1 - j / rows, k1 = 1 - (j + 1) / rows, d = (k: number) => 0.1 + 0.12 * Math.sqrt(1 - k * k * 0.98); face(p, [at(i, k0 * 0.86, d(k0)), at(i + 1, k0 * 0.86, d(k0)), at(i + 1, k1 * 0.86, d(k1)), at(i, k1 * 0.86, d(k1))], P.trim, [x * k0, y * k0, 0.6]) }
    face(p, [at(i, 1.14, 0), at(i + 1, 1.14, 0), at(i + 1, 1.08, 0.15), at(i, 1.08, 0.15)], P.trim, [x, y, 0.3]); face(p, [at(i, 1.08, 0.15), at(i + 1, 1.08, 0.15), at(i + 1, 0.86, 0.1), at(i, 0.86, 0.1)], P.trim, [-x * 0.2, -y * 0.2, 1])
  }
  run(p, fine ? [[0.16, 1.36], [0.2, 1.38], [0.2, 1.46], [0.16, 1.48], [0.2, 1.62], [0, 1.68]] : [[0.18, 1.36], [0.2, 1.62], [0, 1.68]], P.trim, { x: [o(0, -0.28), o(0, 0.28)] })
  if (!fine) { for (const s of [-1, 1]) block(p, on, o(0, s < 0 ? -0.74 : 0.42), o(0, s < 0 ? -0.42 : 0.74), f(0, 0.3), f(0, 1.1), 0, 0.09, P.trim, 'flrtb'); return }
  for (const x of [-0.24, -0.12, 0, 0.12, 0.24]) boss(p, on, o(0, x), f(0, 1.68 + (0.24 - Math.abs(x)) * 0.18), 0.055, 0.04, 0.16, 6, P.trim)
  for (const s of [-1, 1]) {
    boss(p, on, o(0, s * 0.52), f(0, 1.16), 0.12, 0, 0.14, 9, P.trim); boss(p, on, o(0, s * 0.42), f(0, 0.24), 0.1, 0, 0.12, 9, P.trim)
    for (let i = 0; i < 4; i++) leaf(p, flat(o(0, s * (0.58 + 0.07 * i)), 0), o(0), (v) => f(0, 0.18 + i * 0.22 + v), 0.2, 0.3, 0.1, P.trim, 2)
  }
}
const urn = (n: number, rows: number) => (p: Piece) => {
  const y = (m: number) => f(0, m), line: [number, number][] = [[0.17, 0], [0.17, 0.08], [0.07, 0.14], [0.06, 0.22], [0.2, 0.42], [0.26, 0.6], [0.24, 0.7], [0.29, 0.74], [0.29, 0.79], [0.12, 0.86], [0.13, 0.93], [0.07, 1.06], [0, 1.16]]
  lathe(p, (rows > 8 ? line : line.filter((_, i) => (rows > 4 ? [0, 1, 3, 5, 7, 9, 12] : [0, 3, 6, 12]).includes(i))).map(([r, m]) => [r, y(m)]), n, P.trim, { before: RAIL, soft: true })
}
/** A point of stone with a ball on it. */
const pinnacle = (level: number) => (p: Piece) => {
  const y = (m: number) => f(0, m), line = { before: RAIL, from: EIGHTH, to: Math.PI * 2 + EIGHTH }
  lathe(p, level < 2 ? [[0.33, y(0)], [0.33, y(0.36)], [0.39, y(0.4)], [0.39, y(0.5)], [0.25, y(0.56)], [0.07, y(1.9)], [0, y(1.92)]] : [[0.33, y(0)], [0.33, y(0.5)], [0, y(2.1)]], 4, P.trim, line)
  if (level < 2) lathe(p, level ? [[0, y(1.84)], [0.15, y(2.0)], [0, y(2.18)]] : [[0, y(1.84)], [0.11, y(1.9)], [0.15, y(2.0)], [0.11, y(2.12)], [0, y(2.18)]], level ? 5 : 8, P.trim, { before: RAIL, soft: true })
}

/** ---- Turrets: k below is a share of their radius, the origin their axis. ---- */
const ring = (p: Piece, n: number, line: [number, Y, number?][], part: number, whole = false) => lathe(p, line, n, part, whole ? {} : { from: -2.75, to: 2.75 })
const tfoot = (n: number, fine: boolean) => (p: Piece) => {
  ring(p, n, (fine ? [[0, -2.3, 0.1], [0, -2.1, 0.24], [0, -1.8, 0.44], [0.05, -1.74, 0.46], [0, -1.66, 0.5], [0, -1.3, 0.72], [0, -0.86, 0.9], [0.06, -0.8, 0.92], [0.02, -0.7, 0.95], [0, -0.4, 1], [0.1, -0.32, 1], [0.14, -0.2, 1], [0.14, -0.08, 1], [0, 0.02, 1]] : [[0, -2.3, 0.1], [0, -1.7, 0.5], [0, -0.86, 0.9], [0, -0.4, 1], [0.14, -0.2, 1], [0.1, 0.02, 1]]).map(([m, y, k]) => [m, f(0, y), k]), P.trim)
  if (fine) for (const a of [-2, -1, 0, 1, 2]) leaf(p, round(a * EIGHTH, 0, 0.72), c(0), (m) => f(0, -1.42 + m), 0.55, 0.95, 0.42, P.trim)
}
const tstone = (fine: boolean) => (p: Piece) => {
  for (const a of seven) {
    arch(p, round(a, 0, FLAT), c(0, TURRET), false, c(EDGE), { n: fine ? 6 : 3, light: !fine, deep: 0.26 })
    const post = round(a + EIGHTH / 2, 0, 1)
    if (fine) lathe(p, [[0.13, f(0, 0.3)], [0.13, f(0, 0.44)], [0.1, f(0, 0.5)], [0.085, up(-0.6)], [0.11, up(-0.56)], [0.1, up(-0.5)], [0.17, up(-0.3)]], 5, P.trim, { x: post.at(c(0), f(0), 0)[0], before: 0, from: a + EIGHTH / 2 - 1.7, to: a + EIGHTH / 2 + 1.7 })
    else block(p, post, c(0, -0.09), c(0, 0.09), f(0, 0.3), up(-0.3), -0.1, 0.1, P.trim, 'f')
  }
  const n = fine ? 14 : 8
  ring(p, n, fine ? [[0, f(0), 1], [0.1, f(0, 0.02), 1], [0.1, f(0, 0.22), 1], [-0.1, f(0, 0.3), 1]] : [[0, f(0), 1], [0.1, f(0, 0.02), 1], [-0.1, f(0, 0.3), 1]], P.trim)
  ring(p, n, fine ? [[-0.1, up(-0.34), 1], [0.08, up(-0.3), 1], [0.08, up(-0.12), 1], [0.16, up(-0.06), 1], [0.16, up(0), 1], [0, up(0.02), 1]] : [[-0.1, up(-0.34), 1], [0.08, up(-0.3), 1], [0.16, up(-0.04), 1], [0, up(0.02), 1]], P.trim)
}
const tglass = (fine: boolean) => (p: Piece) => {
  for (const a of seven) {
    const on = round(a, 0, FLAT), e = across(c(EDGE)), post = round(a + EIGHTH / 2, 0, 1), first = round(a - EIGHTH / 2, 0, 1)
    face(p, [on.at(e(-1), f(0), 0), on.at(e(1), f(0), 0), on.at(e(1), f(0, 0.84), 0), on.at(e(-1), f(0, 0.84), 0)], P.frame, on.out(0, 0, 1)); face(p, [on.at(e(-1), f(0, 0.84), -0.05), on.at(e(1), f(0, 0.84), -0.05), on.at(e(1), up(-0.44), -0.05), on.at(e(-1), up(-0.44), -0.05)], P.glass, on.out(0, 0, 1))
    block(p, on, e(-1), e(1), up(-1.04), up(-0.97), -0.05, 0.02, P.frame, fine ? 'ftb' : 'f'); face(p, [on.at(e(-1), up(-0.44), 0), on.at(e(1), up(-0.44), 0), on.at(e(1), up(0), 0), on.at(e(-1), up(0), 0)], P.frame, on.out(0, 0, 1))
    for (const q of a === seven[0] ? [first, post] : [post]) block(p, q, c(0, -0.07), c(0, 0.07), f(0), up(0), -0.08, 0.05, P.frame, fine ? 'flr' : 'f')
    block(p, on, c(0, -0.03), c(0, 0.03), f(0, 0.84), up(-0.44), -0.05, 0.015, P.frame, fine ? 'flr' : 'f')
    if (!fine) continue
    for (const s of [-1, 1]) { block(p, on, c(0, s * EDGE * 0.9 - 0.02), c(0, s * EDGE * 0.9 + 0.02), f(0, 0.84), up(-0.44), -0.05, 0.01, P.frame, 'flr'); block(p, on, across(c(s * EDGE * 0.5))(1, -0.3), across(c(s * EDGE * 0.5))(1, 0.3), f(0, 0.2), f(0, 0.66), 0, 0.035, P.frame, 'flrtb') }
  }
  const n = fine ? 16 : 8
  ring(p, n, [[0, f(0, 0.78), 1], [0.07, f(0, 0.8), 1], [0.07, f(0, 0.87), 1], [-0.1, f(0, 0.89), 1]], P.frame); ring(p, n, fine ? [[-0.1, up(-0.18), 1], [0.06, up(-0.16), 1], [0.14, up(-0.06), 1], [0.14, up(0.02), 1], [0, up(0.04), 1]] : [[-0.1, up(-0.18), 1], [0.14, up(-0.06), 1], [0, up(0.04), 1]], P.trim)
}
const tband = (fine: boolean) => (p: Piece) => {
  const n = fine ? 24 : 10
  ring(p, n, [[0, f(0), 0.97], [0, f(0, 0.92), 0.97]], P.wall); ring(p, n, [[0, f(0, 0.92), 0.97], [0.1, f(0, 0.94), 0.97], [0.12, f(0, 1.0), 0.97], [0, f(0, 1.04), 0.9]], P.trim)
  ring(p, n, [[0, f(0, 1.04), 0.9], [0, up(-0.72), 0.9]], P.glass); ring(p, n, [[0, up(-0.72), 0.9], [0.24, up(-0.7), 0.97], [0.3, up(-0.64), 0.97], [0.3, up(-0.58), 0.97], [0, up(-0.52), 0.97]], P.trim); ring(p, n, [[0, up(-0.52), 0.97], [0, up(0), 0.97]], P.wall)
  for (let i = -7; i <= 7; i++) block(p, round(i * EIGHTH * 0.5, 0, 0.9), c(0, -0.035), c(0, 0.035), f(0, 1.04), up(-0.72), 0, 0.07, P.frame, fine ? 'flr' : 'f')
  if (fine) for (const m of [0.24, 0.42, 0.6]) ring(p, n, [[0, f(0, m), 0.97], [0.035, f(0, m + 0.01), 0.97], [0.035, f(0, m + 0.055), 0.97], [0, f(0, m + 0.065), 0.97]], P.trim)
}
const tring = (n: number, fine: boolean, far = false) => (p: Piece) => {
  const line: [number, number][] = far ? [[0.05, -0.6], [0.17, -0.1], [0.8, 0], [0.88, 0.25]] : fine ? [[0, -0.98], [0.07, -0.98], [0.07, -0.83], [0.1, -0.82], [0.1, -0.67], [0.15, -0.62], [0.05, -0.56], [0.05, -0.32], [0.17, -0.2], [0.17, -0.06], [0.74, -0.06], [0.74, 0.1], [0.8, 0.17], [0.88, 0.25], [0.88, 0.31]] : [[0, -0.96], [0.1, -0.7], [0.05, -0.32], [0.17, -0.1], [0.76, -0.04], [0.88, 0.27]]
  ring(p, n, [...line.map(([m, y]): [number, Y, number] => [m, f(0, y), 1]), [0, f(0, 0.44), 0.7], [0, f(0, 0.44), 0]], P.trim, true)
  if (!far) for (let i = 0; i < 16; i += fine ? 1 : 2) { const on = round((i - 7.5) * EIGHTH * 0.5, 0, 1); if (fine) run(p, [[0.17, -0.34], [0.32, -0.3], [0.5, -0.2], [0.66, -0.14], [0.66, -0.06]], P.trim, { x: [c(0, -0.09), c(0, 0.09)], on, back: 0.17 }); else block(p, on, c(0, -0.09), c(0, 0.09), f(0, -0.28), f(0, -0.06), 0.17, 0.62, P.trim, 'fb') }
}
/** The storey over the roof that carries the dome: eight arches between columns. */
const drum = (fine: boolean) => (p: Piece) => {
  for (const a of eight) {
    arch(p, round(a, 0, FLAT * 0.94), c(0, TURRET), false, c(EDGE * 0.94), { n: fine ? 5 : 3, plain: true, light: !fine, deep: 0.24 })
    const s = Math.sin(a + EIGHTH / 2) * 0.99, k = Math.cos(a + EIGHTH / 2) * 0.99
    if (fine) post(p, s, k, 6); else block(p, round(a + EIGHTH / 2, 0, 0.99), c(0, -0.11), c(0, 0.11), f(0, 0.4), up(-0.3), -0.1, 0.12, P.trim, 'f')
  }
  const n = fine ? 20 : 8
  ring(p, n, [[0.12, f(0, -0.1), 1], [0.12, f(0, 0.32), 1], [-0.12, f(0, 0.42), 1]], P.trim, true)
  ring(p, n, fine ? [[-0.12, up(-0.34), 1], [0.1, up(-0.3), 1], [0.1, up(-0.12), 1], [0.3, up(-0.06), 1], [0.36, up(0.06), 1], [0, up(0.14), 1], [0, up(0.14), 0]] : [[-0.12, up(-0.34), 1], [0.1, up(-0.12), 1], [0.36, up(0.02), 1], [0, up(0.14), 0.9]], P.trim, true)
}
/** A column on the rim of a turret, s to the right and k ahead of its axis as shares of the radius. */
function post(p: Piece, s: number, k: number, n: number) {
  const line: [number, Y][] = [[0.17, f(0, 0.4)], [0.17, f(0, 0.52)], [0.12, f(0, 0.6)], [0.1, up(-0.62)], [0.13, up(-0.58)], [0.11, up(-0.52)], [0.2, up(-0.3)]]
  for (let i = 1; i < line.length; i++) for (let j = 0; j < n; j++) {
    const at = (a: number, [r, y]: [number, Y]): [X, Y, [number, number, number]] => [[0, s, Math.sin(a) * r], y, [Math.cos(a) * r, 0, k]], a = (j / n) * Math.PI * 2, e = ((j + 1) / n) * Math.PI * 2, way = (v: number) => [Math.sin(v), 0, Math.cos(v)]
    face(p, [at(a, line[i - 1]), at(e, line[i - 1]), at(e, line[i]), at(a, line[i])], P.trim, [way(a), way(e), way(e), way(a)])
  }
}
/** Heights are shares of the cell. */
const DOME: [number, number][] = [[1.02, 0], [1.04, 0.05], [1.0, 0.16], [0.9, 0.31], [0.74, 0.45], [0.53, 0.56], [0.3, 0.63], [0.17, 0.655]]
const dome = (level: number) => (p: Piece) => {
  const n = [24, 12, 8][level], line = level === 2 ? [0, 2, 4, 7].map((i) => DOME[i]) : level ? [0, 1, 2, 3, 4, 5, 7].map((i) => DOME[i]) : DOME
  lathe(p, line.map(([k, y]) => [0, f(y), k]), n, P.slate, { soft: true })
  if (level < 2) for (const a of eight) for (let i = 1; i < line.length; i++) {
    const [k0, y0] = line[i - 1], [k1, y1] = line[i], e = 0.055, g = (k: number, y: number, s: number, d: number) => round(a + EIGHTH / 2, d, k).at(c(0, s * e), f(y), 0), out = round(a + EIGHTH / 2, 0).out
    const n0 = out(0, k0 - k1, y1 - y0)
    face(p, [g(k0, y0, -1, 0.05), g(k0, y0, 1, 0.05), g(k1, y1, 1, 0.05), g(k1, y1, -1, 0.05)], P.lead, n0)
    if (!level) for (const s of [-1, 1]) face(p, [g(k0, y0, s, 0.05), g(k0, y0, s, -0.02), g(k1, y1, s, -0.02), g(k1, y1, s, 0.05)], P.lead, out(s, 0, 0))
  }
  if (!level) for (let i = 0; i < 4; i++) { const on = round(i * EIGHTH * 2, 0, 0.97); boss(p, on, c(0), f(0.2), 0.36, -0.2, 0.2, 10, P.lead); boss(p, on, c(0), f(0.2), 0.24, 0.1, 0.235, 8, P.glass) }
  // The lantern, a needle with a ball on it.
  const top: [number, number, number][] = level === 2 ? [[0.19, 0.65, 0], [0.17, 0.8, 0], [0.04, 0.86, 0], [0, 1, 0]] : level ? [[0.24, 0.645, 0], [0.16, 0.67, 0], [0.16, 0.775, 0], [0.25, 0.79, 0], [0.05, 0.86, 0], [0, 1, 0]] : [[0.24, 0.645, 0], [0.24, 0.665, 0], [0.16, 0.67, 0], [0.16, 0.775, 0], [0.25, 0.785, 0], [0.25, 0.8, 0], [0.18, 0.835, 0], [0.05, 0.86, 0], [0.03, 0.9, 0], [0.09, 0.915, 0], [0.09, 0.93, 0], [0.02, 0.945, 0], [0, 1, 0]]
  lathe(p, top.map(([m, y]) => [m * 1.35, f(y)]), [10, 6, 4][level], P.lead)
}
const SPIRE: [number, number][] = [[1.2, 0], [1.02, 0.035], [0.88, 0.1], [0.62, 0.27], [0.36, 0.5], [0.13, 0.76], [0.03, 0.9]]
const spire = (level: number) => (p: Piece) => {
  const line = level === 2 ? [0, 2, 6].map((i) => SPIRE[i]) : level ? [0, 1, 2, 4, 6].map((i) => SPIRE[i]) : SPIRE
  lathe(p, [[0, f(-0.02), 1.0], ...line.map(([k, y]): [number, Y, number] => [0, f(y), k])], SIDES, P.slate, { from: EIGHTH / 2, to: Math.PI * 2 + EIGHTH / 2 })
  if (level < 2) for (const a of eight) for (let i = 1; i < line.length; i++) { const [k0, y0] = line[i - 1], [k1, y1] = line[i], g = (k: number, y: number, s: number) => round(a + EIGHTH / 2, 0.03, k).at(c(0, s * 0.045), f(y), 0); face(p, [g(k0, y0, -1), g(k0, y0, 1), g(k1, y1, 1), g(k1, y1, -1)], P.lead, round(a + EIGHTH / 2, 0).out(0, 0.4, 1)) }
  if (!level) for (let i = 0; i < 4; i++) { const on = round(i * EIGHTH * 2, 0, 0.62), top = f(0.36), low = f(0.2), w = 0.3; face(p, [on.at(c(0, -w), low, 0.36), on.at(c(0, w), low, 0.36), on.at(c(0, w), f(0.28), 0.36), on.at(c(0, -w), f(0.28), 0.36)], P.glass, on.out(0, 0, 1)); for (const s of [-1, 1]) { face(p, [on.at(c(0, s * w), low, 0.36), on.at(c(0, s * w), low, -0.5), on.at(c(0, s * w), f(0.28), -0.5), on.at(c(0, s * w), f(0.28), 0.36)], P.trim, on.out(s, 0, 0)); face(p, [on.at(c(0, s * (w + 0.08)), f(0.275), 0.44), on.at(c(0), top, 0.44), on.at(c(0), top, -0.7), on.at(c(0, s * (w + 0.08)), f(0.275), -0.7)], P.slate, on.out(s, 1, 0)); face(p, [on.at(c(0, s * w), f(0.28), 0.36), on.at(c(0), f(0.28), 0.36), on.at(c(0), top, 0.36), on.at(c(0, s * w), f(0.28), 0.36)], P.trim, on.out(0, 0, 1)) } }
  lathe(p, (level === 2 ? [[0.06, 0.88], [0, 1]] : [[0.05, 0.88], [0.05, 0.9], [0.17, 0.918], [0.17, 0.932], [0.04, 0.95], [0.025, 0.96], [0, 1]]).map(([m, y]) => [m, f(y)]), [8, 5, 3][level], P.lead)
}
/** The flat end of a turret of the thirties: two steps, a rail and a mast. */
const tflat = (level: number) => (p: Piece) => {
  const n = [24, 12, 8][level], y = (m: number) => f(0, m)
  if (level === 2) { ring(p, n, [[0, y(-0.1), 0.97], [0.1, y(0.92), 0.97], [0, y(0.96), 0.72], [0, y(2.8), 0.72], [0, y(2.8), 0]], P.trim, true); lathe(p, [[0.05, y(2.7)], [0, f(1)]], 3, P.metal); return }
  ring(p, n, [[0, y(-0.1), 0.97], [0, y(0.7), 0.97], [0.14, y(0.74), 0.97], [0.14, y(0.92), 0.97], [0, y(0.96), 0.72]], P.trim, true)
  ring(p, n, level ? [[0, y(0.96), 0.72], [0, y(2.8), 0.72], [0, y(2.8), 0]] : [[0, y(0.96), 0.72], [0, y(2.6), 0.72], [0.1, y(2.62), 0.72], [0.1, y(2.76), 0.72], [0, y(2.8), 0.5], [0, y(2.8), 0]], P.trim, true)
  for (const m of level ? [1.7] : [1.34, 1.7]) ring(p, n, level ? [[-0.04, y(m), 0.97], [-0.04, y(m + 0.05), 0.97]] : [[-0.08, y(m), 0.97], [-0.04, y(m), 0.97], [-0.04, y(m + 0.045), 0.97], [-0.08, y(m + 0.045), 0.97]], P.metal, true)
  for (let i = 0; i < 12; i++) block(p, round((i * Math.PI) / 6, -0.06, 0.97), c(0, -0.02), c(0, 0.02), y(0.9), y(1.7), -0.02, 0.02, P.metal, level ? 'f' : 'flr')
  lathe(p, level ? [[0.09, y(2.7)], [0.07, f(0.6)], [0, f(1)]] : [[0.09, y(2.7)], [0.07, f(0.6)], [0.03, f(0.97)], [0.08, f(0.98)], [0, f(1)]], level ? 4 : 8, P.metal)
}

const both = (work: Make) => [make((p) => work(p, true)), make((p) => work(p, false))]
/** From afar: windows are painted on by the shader, what stands out keeps a few faces. */
const farDeck = (p: Piece) => { wallFace(p); hoop(p, curved(3), [[0, sill(-0.24)], [0, sill(0.62)], [0, sill(0.62), 0]], P.slab) }
const farOriel = (p: Piece) => { wallFace(p); hoop(p, bulge(3, o(1, 0.3), 0.3), [[0, f(0)], [0, f(1)]], P.wall) }
const wallFace = (p: Piece) => { const at = flat().at; face(p, [at(c(-1), f(0), 0), at(c(1), f(0), 0), at(c(1), f(1), 0), at(c(-1), f(1), 0)], P.wall, [0, 0, 1]) }
const farBox = (d: number, part: number, wide = 0) => (p: Piece) => block(p, flat(), o(-1, -wide), o(1, wide), f(0), f(1), 0, d, part, 'flr')

/** In the order of the names in `C`. */
export function stonework(): [string, (THREE.BufferGeometry | null)[]][] {
  const far = flatWall(), line = (l: [number, number][], part = P.trim) => make((p) => run(p, l, part, { open: true }))
  return [
    ['noble', [...both(noble), far]], ['arched', [...both(arched), far]], ['triple', [...both(triple), far]], ['gallery', [...both(gallery), far]], ['band', [...both(band), far]], ['deck', [...both(deck), make(farDeck)]],
    ['oriel', [make((p) => oriel(8)(p, true)), make((p) => oriel(5)(p, false)), make(farOriel)]], ['orielfoot', [make(orielfoot(12, true)), make(orielfoot(6, false)), make((p) => hoop(p, bulge(3, o(1, 0.3), 0.3), [[0, f(0, -1.2), 0.25], [0, f(0, -0.2)], [0, f(0)]], P.trim))]], ['orielcap', [make(orielcap(10, true)), make(orielcap(5, false)), make((p) => hoop(p, bulge(3, o(1, 0.3), 0.3), [[0.05, f(0)], [0, f(0, 0.8), 0.2]], P.lead))]],
    ['pilaster', [...both(pilaster), make(farBox(0.22, P.trim))]], ['pier', [...both(pier), make(farBox(0.24, P.wall))]], ['column', [...both(column), make((p) => { block(p, flat(), c(0, -0.3), c(0, 0.3), f(0), f(1, -0.98), 0, 0.7, P.trim, 'flr'); block(p, flat(), c(0, -0.42), c(0, 0.42), f(1, -1.4), f(1, -0.04), 0, 0.82, P.trim, 'flrb') })]],
    ['cornice', [...both(cornice), line([[0, -0.98], [0.05, -0.2], [0.84, -0.06], [0.86, 0.1], [1, 0.28], [0, 0.42]])]], ['string', [...both(string), line([[0.04, -0.3], [0.3, 0.02], [0.38, 0.22], [0, 0.32]])]], ['eaves', [...both(eaves), line([[0.05, -0.8], [0.05, -0.2], [1.28, -0.08], [1.34, 0.12], [0, 0.46]])]],
    ['balus', [...both(balus), make((p) => { run(p, [[-0.02, -0.04], [-0.02, 0.24], [-0.15, 0.24], [-0.15, 0.86], [-0.02, 0.88], [-0.02, 1.02], [-0.32, 1.02], [-0.32, -0.04]], P.trim, { open: true }); for (const s of [-1, 1]) block(p, flat(c(0), RAIL), s < 0 ? c(-1) : c(1, -0.24), s < 0 ? c(-1, 0.24) : c(1), f(0, 0.2), f(0, 0.9), -0.12, 0.12, P.trim, 'f') })]],
    ['tribune', [...both(tribune), make((p) => { block(p, flat(), o(-1, -0.46), o(1, 0.46), sill(-0.2), sill(0.2), 0, 0.8, P.trim); block(p, flat(), o(-1, -0.46), o(1, 0.46), sill(0.78), sill(0.95), 0.6, 0.8, P.trim) })]],
    ['mansard', [...both(mansard), make((p) => { run(p, [[-0.7, -0.1], [-0.94, 1.7], [-1.5, 2.9], [BACK, 3.05], [BACK, -0.1]], P.slate, { back: BACK }); block(p, flat(c(0), -0.6), o(-1, -0.24), o(1, 0.24), f(0, 0.65), [1, 0, 0, 1.05], -0.9, 0, P.trim) })]],
    ['garland', [...both(garland), null]], ['shield', [...both(shield), null]], ['urn', [make(urn(12, 12)), make(urn(7, 6)), make(urn(4, 3))]], ['pinnacle', [make(pinnacle(0)), make(pinnacle(1)), make(pinnacle(2))]],
    ['tfoot', [make(tfoot(20, true)), make(tfoot(10, false)), make((p) => ring(p, 6, [[0, f(0, -2.2), 0.15], [0, f(0, -0.9), 0.9], [0.1, f(0, 0), 1]], P.trim))]],
    ['tstone', [make(tstone(true)), make(tstone(false)), make((p) => { for (const a of seven) { const on = round(a, 0, FLAT); face(p, [on.at(c(-EDGE), f(0), 0), on.at(c(EDGE), f(0), 0), on.at(c(EDGE), f(1), 0), on.at(c(-EDGE), f(1), 0)], P.wall, on.out(0, 0, 1)) } ring(p, 7, [[0.12, up(-0.3), 1], [0.14, up(0), 1]], P.trim) })]],
    ['tglass', [make(tglass(true)), make(tglass(false)), make((p) => { for (const a of seven) { const on = round(a, 0, FLAT); face(p, [on.at(c(-EDGE), f(0), 0), on.at(c(EDGE), f(0), 0), on.at(c(EDGE), f(1), 0), on.at(c(-EDGE), f(1), 0)], P.wall, on.out(0, 0, 1)) } })]],
    ['tband', [make(tband(true)), make(tband(false)), make((p) => { ring(p, 7, [[0, f(0), 0.97], [0, f(0, 1), 0.97]], P.wall); ring(p, 7, [[0, f(0, 1), 0.9], [0, up(-0.7), 0.9]], P.glass); ring(p, 7, [[0.28, up(-0.7), 0.97], [0, up(-0.5), 0.97], [0, up(0), 0.97]], P.wall) })]],
    ['tring', [make(tring(24, true)), make(tring(10, false)), make(tring(7, false, true))]], ['drum', [make(drum(true)), make(drum(false)), make((p) => { for (const a of eight) { const on = round(a, 0, FLAT * 0.94), e = EDGE * 0.94; face(p, [on.at(c(-e), f(0), 0), on.at(c(e), f(0), 0), on.at(c(e), f(1), 0), on.at(c(-e), f(1), 0)], P.wall, on.out(0, 0, 1)) } ring(p, 8, [[0.05, up(-0.2), 1], [0.34, up(0.02), 1], [0, up(0.14), 0.9]], P.trim, true) })]],
    ['dome', [0, 1, 2].map((l) => make(dome(l)))], ['spire', [0, 1, 2].map((l) => make(spire(l)))], ['tflat', [0, 1, 2].map((l) => make(tflat(l)))],
  ]
}
