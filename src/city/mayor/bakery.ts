/** The two great houses. The Casa de la Panadería: paintings between stone windows with garlands over them, the arms of the king in the middle, flags, and the two towers with their clocks. */
import { dice } from '../../core/dice'
import { paint, type P3, type Paint, type Shape } from '../shape'
import type { Thing } from '../thing'
import { GRANITE, lit, ring, SMOOTH } from './arcades'
import { BROAD, FIGURES, picture, PLATE, RIBBONS, ROSES, shaped, SKY, SLIM } from './fresco'
import { bays, FLOOR, HIGH, LOW, SIDES, UP, type Bay, type Way } from './places'
import { rail, tower, TOWER } from './roofs'
import { OPENING, TALLER } from './windows'

const CREAM = lit(paint([0.47, 0.43, 0.355], 'stone', { rough: 0.8 })), MARBLE = lit(paint([0.62, 0.6, 0.54], 'stone', { rough: 0.4 })), OCHRE = lit(paint([0.52, 0.3, 0.2], 'plain', { rough: 0.9 }))
const DARK = paint([0.03, 0.03, 0.03], 'plain', { rough: 0.5 }), POLE = paint([0.05, 0.045, 0.04], 'plain', { rough: 0.4 }), GOLD = paint([0.85, 0.6, 0.22], 'plain', { rough: 0.3, metal: 0.9 })
/** Half of what a window takes with all its stone, and how far the paint lies before the wall. */
const FRAME = 1, SKIN = 0.03
/** Half of the granite in the middle of the house. */
const MIDDLE = 2

/** A round body of stone, stretched. */
const ball = (s: Shape, u: number, v: number, w: number, r: number, p: Paint, high = 1, deep = 1, n = 8) => s.lathe(Array.from({ length: n - 1 }, (_, i): [number, number] => { const a = (i / (n - 2) - 0.5) * Math.PI; return [Math.max(Math.cos(a) * r, 0), v + Math.sin(a) * r * high] }), n, p, u, w, deep)
/** A vase of stone with fruit in it. */
const urn = (s: Shape, u: number, v: number, w: number, k: number) => s.lathe([[0.13 * k, v], [0.13 * k, v + 0.06 * k], [0.05 * k, v + 0.14 * k], [0.17 * k, v + 0.32 * k], [0.19 * k, v + 0.42 * k], [0.11 * k, v + 0.5 * k], [0.15 * k, v + 0.55 * k], [0.16 * k, v + 0.66 * k], [0.08 * k, v + 0.78 * k], [0, v + 0.8 * k]], 10, SMOOTH, u, w)
/** A bracket that curls out under what it carries: from v1 down to v0. */
const console_ = (s: Shape, u: number, v0: number, v1: number, w: number, wide: number, out: number) => { const h = v1 - v0; s.box(u - wide / 2, v0 + h * 0.6, w, u + wide / 2, v1, w + out, SMOOTH, 'k').box(u - wide * 0.42, v0 + h * 0.24, w, u + wide * 0.42, v0 + h * 0.6, w + out * 0.6, SMOOTH, 'kt').box(u - wide * 0.3, v0, w, u + wide * 0.3, v0 + h * 0.24, w + out * 0.34, SMOOTH, 'kt') }
/** Fruit and leaves on a cord between two nails. */
function garland(s: Shape, u: number, v: number, w: number, half: number) {
  for (const e of [-1, 1]) s.tube([0, 0.25, 0.5, 0.75, 1].map((t): P3 => [u + e * half * t, v - Math.sin(t * Math.PI) * 0.13, w]), [0.05, 0.075, 0.085, 0.07, 0.035], SMOOTH, 6)
  ball(s, u, v, w, 0.12, SMOOTH, 0.9, 0.7)
}

/** The stone round a window over what its own piece has already: strips at its sides, a frieze with a garland, and a ledge with two stone balls on brackets. */
function crowned(s: Shape, u: number, v: number, tall: number) {
  const top = v + tall + 0.25, half = OPENING / 2 + 0.17
  for (const e of [-1, 1]) {
    const [a, b] = [u + e * half, u + e * (FRAME - 0.02)].sort((p, q) => p - q)
    s.box(a, v - 0.1, 0, b, top - 0.1, 0.065, SMOOTH, 'kb')
    console_(s, u + e * (FRAME - 0.1), top - 0.42, top + 0.38, 0.06, 0.17, 0.2)
  }
  s.box(u - FRAME + 0.02, top - 0.1, 0, u + FRAME - 0.02, top + 0.38, 0.06, SMOOTH, 'kb')
  garland(s, u, top + 0.24, 0.1, 0.62)
  s.box(u - FRAME - 0.08, top + 0.38, 0, u + FRAME + 0.08, top + 0.45, 0.28, SMOOTH, 'k').box(u - FRAME - 0.14, top + 0.45, 0, u + FRAME + 0.14, top + 0.53, 0.36, SMOOTH, 'k')
  for (const e of [-1, 1]) s.lathe([[0.09, top + 0.53], [0.06, top + 0.58], [0.14, top + 0.66], [0.15, top + 0.72], [0.08, top + 0.79], [0.12, top + 0.84], [0.1, top + 0.92], [0, top + 0.95]], 8, SMOOTH, u + e * (FRAME - 0.1), 0.17)
}
/** Up to where the ledge over a window goes, over its floor. */
const over = (s: number) => 0.1 + TALLER[s] + 0.78

/** The arms of Spain in stone: a quartered shield under a crown, scrolls and a chain round it, two lions with globes at its foot. c, y: the middle of the shield. */
function arms(s: Shape, c: number, y: number, w: number) {
  const outline = (k: number): [number, number][] => [[-0.42, 0.52], [0, 0.56], [0.42, 0.52], [0.44, 0.1], [0.42, -0.2], [0.3, -0.44], [0, -0.6], [-0.3, -0.44], [-0.42, -0.2], [-0.44, 0.1]].map(([a, b]) => [c + a * k, y + b * k] as [number, number])
  const plate = (k: number, w0: number, w1: number) => { const p = outline(k); s.flat(p.map(([a, b]): P3 => [a, b, w1]).reverse(), CREAM); p.forEach(([a, b], i) => { const [d, e] = p[(i + 1) % p.length]; s.flat([[a, b, w1], [d, e, w1], [d, e, w0], [a, b, w0]], CREAM) }) }
  plate(1.12, w, w + 0.16); plate(1, w + 0.16, w + 0.22)
  const bump = (u0: number, v0: number, u1: number, v1: number, out = 0.06) => s.box(c + u0, y + v0, w + 0.22, c + u1, y + v1, w + 0.22 + out, CREAM, 'k')
  bump(-0.02, -0.5, 0.02, 0.5); bump(-0.42, 0.02, 0.42, 0.06)
  // Castle, lion, bars, chains.
  for (const [a, h] of [[-0.31, 0.2], [-0.215, 0.28], [-0.12, 0.2]]) bump(a - 0.035, 0.14, a + 0.035, 0.14 + h, 0.09)
  bump(-0.36, 0.13, -0.07, 0.22, 0.08)
  ball(s, c + 0.21, y + 0.26, w + 0.23, 0.09, CREAM, 1.4, 0.5); ball(s, c + 0.26, y + 0.41, w + 0.24, 0.06, CREAM)
  for (const a of [0.12, 0.3]) bump(a, 0.12, a + 0.04, 0.24)
  for (const a of [-0.34, -0.26, -0.18, -0.1]) bump(a - 0.02, a < -0.3 ? -0.26 : -0.4, a + 0.02, -0.02)
  for (const a of [0.1, 0.2, 0.3]) { bump(a - 0.012, -0.36, a + 0.012, -0.02); bump(0.05, -a - 0.012, 0.38, -a + 0.012) }
  ball(s, c, y + 0.02, w + 0.22, 0.13, CREAM, 1.25, 0.5, 10)
  // The crown: a band with pearls, eight bows, a ball and a cross.
  const top = y + 0.74
  s.lathe([[0.36, top - 0.1], [0.4, top - 0.08], [0.4, top + 0.02], [0.36, top + 0.04]], 16, CREAM, c, w + 0.14, 0.6)
  for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI, u = Math.cos(a) * 0.42, d = Math.sin(a) * 0.25; ball(s, c + u, top + 0.12, w + 0.14 + d, 0.055, CREAM, 1.3); if (i % 2 === 0) s.tube([0, 0.3, 0.6, 0.85, 1].map((t): P3 => [c + u * (1 + Math.sin(t * Math.PI) * 0.25 - t), top + 0.12 + Math.sin((t * Math.PI) / 2) * 0.3, w + 0.14 + d * (1 - t)]), 0.032, CREAM, 5) }
  ball(s, c, top + 0.46, w + 0.14, 0.07, CREAM); s.box(c - 0.015, top + 0.52, w + 0.12, c + 0.015, top + 0.66, w + 0.16, CREAM, 'b').box(c - 0.05, top + 0.58, w + 0.12, c + 0.05, top + 0.61, w + 0.16, CREAM)
  for (const e of [-1, 1]) {
    s.tube([[0.3, 0.6], [0.52, 0.66], [0.66, 0.5], [0.56, 0.36], [0.6, 0.12], [0.7, -0.12], [0.6, -0.4], [0.66, -0.56], [0.52, -0.64]].map(([a, b]): P3 => [c + e * a, y + b, w + 0.1]), [0.06, 0.1, 0.12, 0.1, 0.075, 0.1, 0.085, 0.09, 0.03], CREAM, 7)
    // A lion on its haunches, its paw on a globe.
    const u = c + e * 0.4, v = y - 0.98
    ball(s, u + e * 0.08, v + 0.16, w + 0.16, 0.2, CREAM, 1.1, 0.8, 10); ball(s, u - e * 0.02, v + 0.36, w + 0.26, 0.17, CREAM, 1.05, 0.9, 10); ball(s, u - e * 0.03, v + 0.35, w + 0.38, 0.09, CREAM); ball(s, u - e * 0.06, v + 0.3, w + 0.44, 0.045, CREAM)
    for (const a of [-0.1, 0.06]) ball(s, u + e * a, v + 0.5, w + 0.24, 0.04, CREAM)
    s.tube([[u - e * 0.05, v + 0.24, w + 0.3], [u - e * 0.14, v + 0.18, w + 0.4], [u - e * 0.16, v + 0.12, w + 0.42]], 0.05, CREAM, 6); ball(s, u - e * 0.16, v + 0.02, w + 0.36, 0.13, CREAM, 1, 1, 10)
  }
  for (let i = 0; i <= 18; i++) { const a = ((i / 18) * 1.24 - 0.12) * Math.PI; ball(s, c - Math.cos(a) * 0.55, y - 0.12 - Math.sin(a) * 0.6, w + 0.25, 0.036, CREAM, 1, 1, 5) }
  ball(s, c, y - 0.84, w + 0.27, 0.07, CREAM, 1.5, 0.6)
  s.box(c - 0.8, y - 1.22, w, c + 0.8, y - 1.11, w + 0.5, SMOOTH, 'k').box(c - 0.68, y - 1.28, w, c + 0.68, y - 1.22, w + 0.4, SMOOTH, 'kt')
  s.lathe([[0.06, y - 1.72], [0.12, y - 1.66], [0.1, y - 1.6], [0.26, y - 1.46], [0.4, y - 1.28]], 10, SMOOTH, c, w, 0.7)
}

/** The middle of the house: granite, the marble with the name of the square, and the arms in a niche under a round gable. */
function middle(s: Shape, c: number) {
  const w = 0.1, b = LOW + UP, h = MIDDLE, tall = 0.1 + TALLER[0]
  for (const [u0, v0, u1, v1] of [[c - h, LOW, c - 0.8, b], [c + 0.8, LOW, c + h, b], [c - 0.8, LOW + tall + 0.24, c + 0.8, b], [c - h, b, c + h, HIGH]]) s.box(u0, v0, 0, u1, v1, w, GRANITE, 'ktb')
  // The window below: two broad strips, and brackets that carry the ledge over it.
  for (const e of [-1, 1]) { s.box(c + e * 1.28 - 0.2, LOW, w, c + e * 1.28 + 0.2, b - 0.75, w + 0.1, SMOOTH, 'kb'); console_(s, c + e * 1.28, b - 1.2, b - 0.3, w + 0.04, 0.34, 0.34) }
  s.box(c - 0.72, b - 0.72, w, c + 0.72, b - 0.36, w + 0.05, DARK, 'k').box(c - 0.67, b - 0.68, w, c + 0.67, b - 0.4, w + 0.065, MARBLE, 'k')
  s.box(c - 1.62, b - 0.28, w, c + 1.62, b, 0.46, SMOOTH, 'k').box(c - 1.72, b - 0.02, w, c + 1.72, b + 0.1, 0.56, SMOOTH, 'k')
  // The marble; over it a sill, two strips and an arch: the niche.
  s.box(c - 1.3, b + 0.1, w, c + 1.3, b + 1.16, w + 0.1, SMOOTH, 'kb').box(c - 0.98, b + 0.26, w, c + 0.98, b + 1.04, w + 0.14, MARBLE, 'k').box(c - 1.5, b + 1.16, w, c + 1.5, b + 1.28, 0.44, SMOOTH, 'k')
  const spring = b + 4.05, r = 0.98
  for (const e of [-1, 1]) {
    const at = c + e * (r + 0.2)
    s.box(at - 0.2, b + 1.28, w, at + 0.2, spring - 0.26, w + 0.2, SMOOTH, 'kb').box(at - 0.12, b + 1.5, w, at + 0.12, spring - 0.9, w + 0.26, CREAM, 'k')
    console_(s, at, spring - 0.95, spring - 0.22, w + 0.16, 0.26, 0.2)
    s.box(at - 0.34, spring - 0.26, w, at + 0.34, spring - 0.1, 0.44, SMOOTH, 'k').box(at - 0.4, spring - 0.1, w, at + 0.4, spring, 0.54, SMOOTH, 'k')
    s.box(at + e * 0.12 - 0.16, spring, w, at + e * 0.12 + 0.16, spring + 1.3, w + 0.16, SMOOTH, 'kb'); console_(s, at + e * 0.12, spring + 0.72, spring + 1.34, w + 0.12, 0.24, 0.24)
    // The scrolls that hold the arch at its top.
    s.tube(Array.from({ length: 10 }, (_, i): P3 => { const a = i * 0.72, k = 0.2 - i * 0.016; return [c + e * (0.24 - Math.cos(a) * k), spring + r + 0.12 - Math.sin(a) * k, w + 0.24] }), 0.055, SMOOTH, 6)
  }
  ring(s, c, r, spring, 0.3, w, 0.2, SMOOTH, 16); ball(s, c, spring + r + 0.3, w + 0.22, 0.17, SMOOTH, 1.2, 0.8)
  const eaves = spring + 1.34, wide = 1.72, rise = 0.72, n = 12
  s.box(c - wide + 0.1, eaves, w, c + wide - 0.1, eaves + 0.2, 0.42, SMOOTH, 'k').box(c - wide, eaves + 0.2, w, c + wide, eaves + 0.32, 0.62, SMOOTH, 'k')
  const bow = (i: number, k = 0): [number, number] => { const t = i / n; return [c + (wide + k * 0.6) * (1 - 2 * t), eaves + 0.32 + Math.sin(t * Math.PI) ** 0.8 * rise + k] }
  for (let i = 0; i < n; i++) {
    const [p, q, P, Q] = [bow(i), bow(i + 1), bow(i, 0.17), bow(i + 1, 0.17)]
    s.flat([[...p, 0.6], [...P, 0.64], [...Q, 0.64], [...q, 0.6]], SMOOTH).flat([[...P, 0.64], [...P, w], [...Q, w], [...Q, 0.64]], SMOOTH).flat([[...p, w], [...p, 0.6], [...q, 0.6], [...q, w]], SMOOTH)
  }
  s.box(c - 0.26, eaves + 0.32, w, c + 0.26, eaves + 0.32 + rise + 0.1, 0.5, SMOOTH, 'kb')
  for (const e of [-1, 1]) { s.box(c + e * 1.6 - 0.2, eaves + 0.32, w, c + e * 1.6 + 0.2, eaves + 0.66, 0.5, SMOOTH, 'kb'); urn(s, c + e * 1.6, eaves + 0.66, 0.34, 1.05) }
  s.box(c - 0.2, eaves + rise + 0.42, w, c + 0.2, eaves + rise + 0.62, 0.5, SMOOTH, 'kb'); urn(s, c, eaves + rise + 0.62, 0.34, 1.05)
  arms(s, c, b + 3.15, w)
}
/** What is painted there: roses round the arms, the marble, a piece of evening sky over the gable. */
function middlePainted(s: Shape, c: number) {
  const b = LOW + UP, w = 0.1, spring = b + 4.05, r = 0.98
  picture(s, PLATE, c - 0.96, b + 0.28, c + 0.96, b + 1.02, w + 0.145)
  const niche: P3[] = [[c - r, b + 1.28, w + 0.01], [c + r, b + 1.28, w + 0.01], ...Array.from({ length: 13 }, (_, i): P3 => { const a = (i / 12) * Math.PI; return [c + Math.cos(a) * r, spring + Math.sin(a) * r, w + 0.01] })]
  shaped(s, ROSES, niche, [c - r, b + 1.28, c + r, spring + r])
  const eaves = spring + 1.34
  shaped(s, ROSES, Array.from({ length: 13 }, (_, i): P3 => [c + 1.7 * (1 - i / 6), eaves + 0.32 + Math.sin((i / 12) * Math.PI) ** 0.8 * 0.72, w + 0.2]), [c - 1.7, eaves - 2, c + 1.7, eaves + 2.4])
  picture(s, SKY, c - 1.35, eaves + 0.6, c + 1.35, HIGH - 0.35, w + 0.01, 0, 1)
}

/** A flag that hangs down from its pole without wind, in stripes side by side. */
function flag(s: Shape, u: number, stripes: [number, Paint][], long: number) {
  const foot: P3 = [u, LOW + 1, 0.62], head: P3 = [u, LOW + 4, 1.35]
  s.tube([foot, head], 0.024, POLE, 6); ball(s, head[0], head[1] + 0.04, head[2], 0.05, GOLD)
  const wide = stripes.reduce((a, [w]) => a + w, 0)
  let from = -wide / 2
  for (const [w, p] of stripes) {
    // It falls in folds that open towards its lower end.
    s.sheet(Array.from({ length: 9 }, (_, j) => Array.from({ length: 5 }, (_, i): P3 => { const t = j / 8, x = from + (w * i) / 4, k = 0.42 + t * 0.45; return [u + x * k + 0.05 * t, head[1] - 0.1 - t * long + Math.abs(x) * 0.25 * t, head[2] - 0.12 - t * 0.5 + Math.sin(x * 17 + t * 1.4) * 0.09 * (0.4 + t)] })), p)
    from += w
  }
}
const cloth = (tone: number[]) => paint(tone, 'cloth', { rough: 0.8 }), RED = cloth([0.55, 0.02, 0.025]), YELLOW = cloth([0.8, 0.45, 0.02]), CRIMSON = cloth([0.27, 0.012, 0.05])
/** The flags of the region, of the country and of the city over a balcony. */
const flags = (s: Shape, c: number) => { flag(s, c - 0.85, [[0.9, RED]], 2.5); flag(s, c, [[0.28, RED], [0.52, YELLOW], [0.28, RED]], 2.7); flag(s, c + 0.85, [[0.9, CRIMSON]], 2.4) }
/** Strips of granite at both sides of the bays under a tower. */
const strips = (s: Shape, b: Bay) => { for (const [a, z] of [[b.u0, b.u0 + 0.62], [b.u1 - 0.62, b.u1]]) s.box(a, LOW, 0, z, HIGH, 0.12, GRANITE, 'ktb') }
/** The iron railing before a roof. */
const eaves = (s: Shape, u0: number, u1: number) => rail(s, [[u0, 0.24], [u1, 0.24]], HIGH + 0.18, 1, 0.16)

const bakery = (ways: Way[]) => bays(0, ways).filter((b) => b.house === 'panaderia')

function build(s: Shape, list: Bay[]) {
  const side = SIDES[0], r = dice(17), c = (list[5].u0 + list[5].u1) / 2
  s.stand(side.x, FLOOR, side.z, side.turn)
  for (const b of list) {
    const u = (b.u0 + b.u1) / 2
    if (!b.middle) for (let f = 0; f < 3; f++) crowned(s, u, LOW + f * UP + 0.1, TALLER[f])
    if (!b.tower) continue
    strips(s, b)
    tower(s, u, OCHRE, true, r.next())
    // A stone with an inscription over the arch.
    s.box(u - 1.15, LOW - 0.72, 0, u + 1.15, LOW - 0.2, 0.09, DARK, 'k').box(u - 1.08, LOW - 0.66, 0, u + 1.08, LOW - 0.26, 0.105, MARBLE, 'k')
  }
  middle(s, c); flags(s, c); eaves(s, list[1].u0, list[9].u1)
  // The crown over the railing.
  for (const [r_, v] of [[0.42, 1.25], [0.5, 1.5]]) s.tube(Array.from({ length: 17 }, (_, i): P3 => { const a = (i / 16) * Math.PI * 2; return [c + Math.cos(a) * r_, HIGH + v, 0.24 + Math.sin(a) * r_ * 0.6] }), 0.02, POLE, 5)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s.tube([[0.42, 1.25], [0.5, 1.5], [0.56, 1.85], [0.36, 2.15], [0.04, 2.25]].map(([k, v]): P3 => [c + Math.cos(a) * k, HIGH + v, 0.24 + Math.sin(a) * k * 0.6]), 0.018, POLE, 5) }
  ball(s, c, HIGH + 2.34, 0.24, 0.09, POLE)
}

function painted(s: Shape, list: Bay[]) {
  const side = SIDES[0], c = (list[5].u0 + list[5].u1) / 2
  s.stand(side.x, FLOOR, side.z, side.turn)
  const mid = (b: Bay) => (b.u0 + b.u1) / 2
  let next = 0
  for (let f = 0; f < 3; f++) {
    const y = LOW + f * UP, top = y + UP - 0.16
    for (const b of list) {
      const u = mid(b)
      if (b.middle) continue
      const cut = RIBBONS[(f + (u > c ? 1 : 0)) % 3], at = ((u - list[0].u0) / 41.2) * 0.8
      picture(s, cut, u - FRAME - 0.02, y + over(f) - 0.02, u + FRAME + 0.02, top, SKIN, at, at + 0.2)
      if (b.tower) for (const e of [0, 1]) picture(s, BROAD[(f * 2 + e + (u > c ? 3 : 0)) % 6], e ? u + FRAME - 0.04 : b.u0 + 0.6, y, e ? b.u1 - 0.6 : u - FRAME + 0.04, top, SKIN)
    }
    // Between two windows a figure, beside the towers and the middle a narrow piece.
    for (const [from, to] of [[1, 4], [6, 9]]) {
      for (let i = from; i < to; i++) picture(s, FIGURES[next++], mid(list[i]) + FRAME - 0.04, y, mid(list[i + 1]) - FRAME + 0.04, top, SKIN, 0.06, 0.94)
      const slim = SLIM[(f * 2 + (from > 1 ? 1 : 0)) % 6], other = SLIM[(f * 2 + 3 + (from > 1 ? 1 : 0)) % 6]
      if (from === 1) { picture(s, slim, list[1].u0, y, mid(list[1]) - FRAME + 0.04, top, SKIN); picture(s, other, mid(list[4]) + FRAME - 0.04, y, c - MIDDLE, top, SKIN) } else { picture(s, slim, c + MIDDLE, y, mid(list[6]) - FRAME + 0.04, top, SKIN); picture(s, other, mid(list[9]) + FRAME - 0.04, y, list[9].u1, top, SKIN) }
    }
  }
  middlePainted(s, c)
  // The towers, on the three sides one sees from the square.
  for (const [k, b] of [list[0], list[10]].entries()) {
    const u = mid(b), { half, deep, high } = TOWER, low = HIGH + 0.02, top = HIGH + high - 0.3
    for (const e of [0, 1]) picture(s, BROAD[(k * 2 + e + 2) % 6], e ? u + 0.85 : u - half + 0.6, low, e ? u + half - 0.6 : u - 0.85, top, -0.085, 0, 1)
    picture(s, SKY, u - 0.9, HIGH + 3.4, u + 0.9, top, -0.085, 0, 0.5)
    for (const e of [-1, 1]) {
      const [x, z] = side.at(u + e * (half - 0.085), -deep / 2)
      s.stand(x, FLOOR, z, side.turn - (e * Math.PI) / 2)
      picture(s, FIGURES[(k * 5 + e + 1 + 18) % 18], -0.75, low, 0.75, top, 0, 0, 1); picture(s, SKY, -deep / 2 + 0.6, low, -0.75, top, 0, 0, 0.4); picture(s, SKY, 0.75, low, deep / 2 - 0.6, top, 0, 0.5, 0.9)
    }
    s.stand(side.x, FLOOR, side.z, side.turn)
  }
}

export const panaderia = (ways: Way[]): Thing => ({ name: 'panaderia', holes: [], posts: [], room: [], lamps: [], build: (s) => build(s, bakery(ways)), painted: (s) => painted(s, bakery(ways)) })
/** What the Casa de la Carnicería opposite has over the other houses: granite at its towers, flags, a railing before its roof. */
export const carniceria = (ways: Way[]): Thing => ({ name: 'carniceria', holes: [], posts: [], room: [], lamps: [], build(s) {
  const side = SIDES[2], list = bays(2, ways).filter((b) => b.house === 'carniceria')
  s.stand(side.x, FLOOR, side.z, side.turn)
  for (const b of list) if (b.tower) strips(s, b)
  flags(s, (list[5].u0 + list[5].u1) / 2); eaves(s, list[1].u0, list[9].u1)
} })
