/** What all fronts of the great hotel have in common: the ashlar of the ground floor with its shops, the arched windows over them, the frieze with small windows in pairs, the cornice on its blocks, the slate roof. */
import { small } from '../../../core/small'
import { bent } from '../../cibeles/bank/plan'
import { low } from '../../cibeles/masonry'
import { bracket, opened, own, rounded, SASH } from '../../espana/houses/plan'
import { run } from '../../espana/mould'
import { glazed, grille, IRON, LIVELY, moulding, plain, reveal } from '../../oriente/opera/plan'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { facet } from '../../wound'
import { rail } from '../../lealtad/hotel/fronts'
import { bow, carried, crowned, flat, narrow } from './bays'
import { ARCHED, BAND, BELT, BLACK, carve, DEEP, EAVES, END, FRIEZE, GRANITE, GREY, HONEY, JOINT, LEAD, LOW, OCHRE, PARAPET, RIDGE, SHOP, SLATE, SMALL, TOP, WALL, WEST, WHITE, type Bay, type Front } from './plan'

type Form = readonly (readonly [number, number])[]
export const HEM: Form = [[0, FRIEZE - 0.2], [0.05, FRIEZE - 0.18], [0.05, FRIEZE], [0.1, FRIEZE + 0.06], [0.15, FRIEZE + 0.2], [0, FRIEZE + 0.24]]
export const CORNICE: Form = [[0, EAVES], [0.06, EAVES + 0.02], [0.08, EAVES + 0.12], [0.7, EAVES + 0.16], [0.72, EAVES + 0.3], [0.8, EAVES + 0.4], [0.86, TOP], [-1.3, TOP + 0.04]]
export const SILLS: Form = [[0, BELT], [0.06, BELT + 0.02], [0.08, BELT + 0.2], [0.2, BELT + 0.28], [0.26, BAND - 0.1], [0.26, BAND], [0, BAND + 0.03]]
/** Dark lines between the courses of the ground floor. */
export const joints = (s: Shape, a: number, b: number, v0: number, v1: number) => { const step = small ? 0.84 : 0.42; for (let v = Math.ceil((v0 + 0.05) / step) * step; v < v1 - 0.05; v += step) s.flat([[a, v, 0.005], [b, v, 0.005], [b, v + 0.035, 0.005], [a, v + 0.035, 0.005]], JOINT) }
/** Everything of a front that stands forward is built in a frame of its own. */
const at = (s: Shape, f: Front, u: number, draw: () => void) => { const [a, b, w] = f.forward ?? [0, 0, 0]; if (w && u > a && u < b) facet(s, [0, w], [1, w], draw); else draw() }

/** An arched window over the shops; from: where it begins, if it goes down to the street. */
export function arch(s: Shape, c: number, half: number, seed: number, from: number = ARCHED[0]) {
  const [v0, v1] = [from, ARCHED[1]], rise = 1.05, w = -0.42
  crowned(s, c, half, v0, v1, rise, 0.42, seed)
  for (const e of [-1, 1]) s.box(c + e * half * 0.42 - 0.045, v0, w, c + e * half * 0.42 + 0.045, v1 - 0.16, w + 0.09, SASH, 'ktb')
  s.box(c - half, 4.32, w, c + half, 4.44, w + 0.08, SASH, 'klr'); if (small) return
  // Small panes over the bar, as in the photographs.
  for (let i = 1; i < 10; i++) { const u = c - half + (half * 2 * i) / 10, t = Math.sqrt(Math.max(0, 1 - ((u - c) / half) ** 2)); s.box(u - 0.014, 4.44, w, u + 0.014, v1 - rise + rise * t, w + 0.05, SASH, 'ktb') }
  s.box(c - half, v0, 0.0, c + half, v0 + 0.1, 0.1, WHITE, 'k')
}
/** The lantern on an arm of iron beside an arched window. */
function arm(s: Shape, u: number, v: number) {
  s.box(u - 0.03, v - 0.5, 0, u + 0.03, v + 0.3, 0.05, IRON, 'k').bar([u, v + 0.2, 0.03], [u, v + 0.26, 0.8], 0.035, 0.035, IRON); if (!small) s.tube([[u, v - 0.4, 0.05], [u, v - 0.05, 0.2], [u, v + 0.12, 0.5], [u, v + 0.22, 0.74]], 0.018, IRON, 4)
  s.lathe([[0.05, v - 0.02], [0.13, v + 0.1], [0.17, v + 0.3], [0.2, v + 0.32], [0.1, v + 0.44], [0.001, v + 0.52]], small ? 5 : 8, IRON, u, 0.8)
}
/** A shop: dark glass behind a frame of iron, or a door. */
function shop(s: Shape, c: number, half: number, foot: number, seed: number, door: boolean) {
  const hole = [c - half, c + half, foot, SHOP], head = SHOP - 0.55
  reveal(s, hole, 0, 0.5, WHITE); glazed(s, [c - half, c + half, foot + (door ? 0 : 0.34), head], -0.5, seed, 3, [], 0.07, BLACK)
  s.box(c - half, head, -0.5, c + half, SHOP, -0.36, BLACK, 'klrt'); if (!door) s.box(c - half, foot, -0.5, c + half, foot + 0.34, -0.4, BLACK, 'klrb')
  if (door) for (const e of [-1, 1]) s.box(c + e * 0.1 - 0.02, foot + 0.9, -0.44, c + e * 0.1 + 0.02, foot + 1.5, -0.38, GREY, 'k')
}
/** In the street behind only every second bay has a balcony of stone. */
const lower = (f: Front, i: number) => f !== WEST || i % 2 > 0 || f.bays[i].kind === 'narrow'
/** The ground floor of a front: how high the ground lies along it, and which of its shops are doors. */
export function foot(s: Shape, f: Front, ground: (u: number) => number, doors: number[] = []) {
  f.bays.forEach((bay, i) => {
    const { at: c, from: a, to: b, kind } = bay, seed = f.seed * 100 + i, y = Math.min(ground(a), ground(b)), high = Math.max(ground(a), ground(b)), plinth = high + 0.75, slim = kind === 'narrow'
    // The short end has a door as high as the arched windows.
    const tall = f === END, half = slim ? 0.62 : tall ? 1.15 : Math.min(1.62, (b - a) / 2 - 0.62), open = f.shops && SHOP - high > 1.1 && (!slim || SHOP - high > 2.6), belt = f.shops && high < 0.9
    at(s, f, c, () => {
      const holes = slim ? [[c - 0.62, c + 0.62, 3, 4.7]] : [[c - half, c + half, tall ? high + 0.14 : ARCHED[0], ARCHED[1]]], floor = doors.includes(i) || slim ? ground(c) : high, wide = slim ? 0.62 : 1.5
      if (open) holes.push([c - wide, c + wide, floor, slim ? floor + 2.5 : SHOP])
      plain(s, a, b, belt ? BAND : DEEP, LOW, holes.filter((h) => !belt || h[2] > BAND), WALL)
      if (belt) {
        plain(s, a, b, DEEP, BAND, holes.filter((h) => h[2] < BAND), WHITE); joints(s, a, open ? c - wide : b, plinth, BELT); if (open) { joints(s, c + wide, b, plinth, BELT); joints(s, c - wide, c + wide, slim ? floor + 2.5 : SHOP, BELT) }
        moulding(s, a, b, SILLS, WHITE, 0, 0, ''); if (!slim) for (const e of [-1, 1]) bracket(s, c + e * (half + 0.24), BELT, 0.3, 0.5, 0.24, HONEY)
        // The sill of the arched window with its field.
        if (!slim) s.box(c - half - 0.1, 3.02, 0, c + half + 0.1, 3.14, 0.13, WHITE, 'k').box(c - half + 0.1, 2.56, 0, c + half - 0.1, 2.94, 0.05, WHITE, 'k')
      }
      for (const [p, q] of open ? [[a, c - wide], [c + wide, b]] : tall ? [[a, c - half], [c + half, b]] : [[a, b]]) moulding(s, p, q, [[0.07, DEEP], [0.07, plinth - 0.05], [0, plinth]], GRANITE, 0, 0, '')
      if (open) { if (slim) { reveal(s, holes[1], 0, 0.3, WHITE); s.box(c - wide, floor, -0.3, c + wide, floor + 2.5, -0.24, BLACK, 'klrtb') } else shop(s, c, wide, floor, i % 3 ? LIVELY : own(seed, 31), doors.includes(i)) }
      if (slim) { opened(s, holes[0], 0.3, own(seed, 21), WHITE, SASH, 2, []); grille(s, c - 0.62, c + 0.62, 3, 4.7, -0.05, 0.14); if (y < 0) carve(s, 'escut', c, 5.38, 0.04, 0.68) } else { arch(s, c, half, own(seed, 22), holes[0][2]); if (tall) { grille(s, c - half, c + half, holes[0][2], 4.8, -0.2, 0.16); s.box(c - half - 0.2, DEEP, -0.3, c + half + 0.2, holes[0][2], 0.32, GRANITE, 'kb') } else if (!small || i % 2) arm(s, c - half - 0.36, 4.7) }
      if (lower(f, i)) carried(s, bay, 1.3, f !== WEST)
    })
  })
  if (f.forward) cheeks(s, f, DEEP, LOW)
}
/** The sides of what stands forward. */
function cheeks(s: Shape, f: Front, v0: number, v1: number) { const [a, b, w] = f.forward!; s.flat([[a, v0, 0], [a, v0, w], [a, v1, w], [a, v1, 0]], WHITE).flat([[b, v0, w], [b, v0, 0], [b, v1, 0], [b, v1, w]], WHITE) }
export function body(s: Shape, f: Front) {
  f.bays.forEach((bay, i) => at(s, f, bay.at, () => { const seed = f.seed * 100 + i; if (bay.kind === 'narrow') narrow(s, bay, seed); else if (bay.kind === 'flat') flat(s, bay, seed, { lower: lower(f, i), rich: f !== WEST }); else bow(s, bay, seed, f.long > 40 && (i < 2 || i > f.bays.length - 3)) }))
  if (f.forward) cheeks(s, f, LOW, FRIEZE)
}
/** Two small windows in the frieze, or one. */
export function pair(s: Shape, { at: c, from, to, kind }: Pick<Bay, 'at' | 'from' | 'to' | 'kind'>, seed: number) {
  const holes = (kind === 'narrow' ? [[c - 0.36, c + 0.36]] : [[c - 1, c - 0.3], [c + 0.3, c + 1]]).map(([a, b]) => [a, b, ...SMALL])
  plain(s, from, to, FRIEZE, EAVES, holes, WHITE); holes.forEach((h, i) => { opened(s, h, 0.3, own(seed, 50 + i), WHITE, SASH, 2, []); s.box(h[0] - 0.05, h[2] - 0.09, 0, h[1] + 0.05, h[2], 0.07, WHITE, 'k') })
}
/** A field of scrolls between two pairs of windows. */
export function field(s: Shape, a: number, b: number) {
  const c = (a + b) / 2, [v0, v1] = [FRIEZE + 0.42, EAVES - 0.14]; if (b - a < 0.5) return
  s.box(a, v0, 0, b, v1, 0.025, OCHRE, 'k'); for (const [p, q, y0, y1] of [[a, b, v0, v0 + 0.08], [a, b, v1 - 0.08, v1], [a, a + 0.08, v0 + 0.08, v1 - 0.08], [b - 0.08, b, v0 + 0.08, v1 - 0.08]]) s.box(p, y0, 0.02, q, y1, 0.07, HONEY, 'k')
  const k = Math.min(1, (b - a - 0.2) / 2.4), m = (v0 + v1) / 2; if (k < 0.3) return; for (const e of [-1, 1]) carve(s, 'scrolls', c, m + e * 0.29 * (0.4 + k * 0.6), 0.03, k)
}
/** Blocks under the cornice, one beside the other. */
export const blocks = (s: Shape, a: number, b: number) => { const n = Math.max(1, Math.round((b - a) / (small ? 1.86 : 0.93))); for (let i = 0; i < n; i++) bracket(s, a + ((i + 0.5) * (b - a)) / n, EAVES + 0.16, 0.27, 0.5, 0.62, WHITE) }

export function crown(s: Shape, f: Front) {
  f.bays.forEach((bay, i) => at(s, f, bay.at, () => pair(s, bay, f.seed * 100 + i)))
  for (let i = 0; i + 1 < f.bays.length; i++) { const p = f.bays[i], q = f.bays[i + 1], [a, b] = [p.at + (p.kind === 'narrow' ? 0.6 : 1.24), q.at - (q.kind === 'narrow' ? 0.6 : 1.24)], [x, y] = f.forward ?? [-9, -9]; if (p.to === x || p.to === y) { const inner = p.to === x; at(s, f, inner ? p.to + 0.1 : p.to - 0.1, () => field(s, inner ? p.to + 0.12 : a, inner ? b : p.to - 0.12)) } else at(s, f, p.to, () => field(s, a, b)) }
  const [p, q, w] = f.forward ?? [0, f.long, 0], open = (a: number, b: number): [number, number][] => f === WEST ? [] : f.bays.filter((o) => o.kind !== 'narrow' && o.at > a && o.at < b).map((o) => [o.at - 1.35, o.at + 1.35])
  const piece = (a: number, b: number) => { moulding(s, a, b, HEM, WHITE, 0, 0, 'lr'); blocks(s, a, b); moulding(s, a, b, CORNICE, WHITE, 0, 0, 'lr'); rail(s, a, b, open(a, b), TOP, PARAPET - TOP, 0.5, WHITE, WHITE) }
  if (w) { piece(0, p); piece(q, f.long); facet(s, [0, w], [1, w], () => piece(p, q)); cheeks(s, f, FRIEZE, EAVES) } else piece(p, q)
}
/** The wall behind the ends of a front, on into the round corners, and the narrow sides of the front there. */
export function ends(s: Shape, f: Front, v0: number, v1: number) {
  for (const [a, b] of [[-f.over[0], 0], [f.long, f.long + f.over[1]]]) if (b > a) facet(s, [0, -1], [1, -1], () => {
    plain(s, a, b, v0, v1, [], v1 > LOW ? WALL : WHITE); if (v1 > FRIEZE) { moulding(s, a, b, HEM, WHITE, 0, 0, ''); moulding(s, a, b, CORNICE, WHITE, 0, 0, ''); blocks(s, a, b); s.box(a, TOP, 0.35, b, PARAPET, 0.65, WHITE, 'lrb') }
  })
  for (const [u, e, far] of [[0, -1, f.over[0]], [f.long, 1, f.over[1]]]) if (far) { const side: P3[] = [[u, v0, -1], [u, v0, 0], [u, v1, 0], [u, v1, -1]]; s.flat(e > 0 ? side.reverse() : side, v1 > LOW ? WALL : WHITE) }
}

/** The slope of the slate: so far from the front, so high. */
const SLOPE: Form = [[-0.95, TOP + 0.02], [-1.15, 25.6], [-1.55, 27.1], [-2.15, 28.5], [-3, RIDGE - 0.1]]
/** A window with a round top in the slate. */
export function dormer(s: Shape, c: number, w: number, seed: number) {
  const half = 0.42, foot = 25.45, spring = 26.78, n = small ? 5 : 9, front = w, arch = bent(c, half, spring, half, n), rim = bent(c, half + 0.17, spring, half + 0.2, n)
  for (const e of [-1, 1]) s.box(Math.min(c + e * half, c + e * (half + 0.17)), TOP, front - 0.3, Math.max(c + e * half, c + e * (half + 0.17)), spring, front, GREY, 'kbt').box(Math.min(c + e * (half + 0.1), c + e * (half + 0.17)), TOP, front - 2.2, Math.max(c + e * (half + 0.1), c + e * (half + 0.17)), spring, front - 0.3, LEAD, 'kbt')
  s.box(c - half, TOP, front - 0.3, c + half, foot, front + 0.06, GREY, 'kblr')
  for (let i = 0; i < n; i++) { const [a, b, p, q] = [arch[i], arch[i + 1], rim[i], rim[i + 1]]; s.flat([[a[0], a[1], front], [b[0], b[1], front], [q[0], q[1], front], [p[0], p[1], front]], GREY).flat([[p[0], p[1], front], [q[0], q[1], front], [q[0], q[1], -3], [p[0], p[1], -3]], LEAD).flat([[a[0], a[1], front - 0.2], [b[0], b[1], front - 0.2], [b[0], b[1], front], [a[0], a[1], front]], GREY) }
  rounded(s, c, foot, spring, half, front - 0.2, seed, SASH, 1)
  if (!small) s.tube([[c, spring + half + 0.02, front + 0.04], [c, spring + half + 0.28, front + 0.12], [c, spring + half + 0.42, front - 0.02]], [0.09, 0.075, 0.03], LEAD, 5)
}
/** The gable over the short end: two round windows in one wall under a bow. */
export function gable(s: Shape, f: Front) {
  const c = f.long / 2; s.box(0.45, TOP, -6, f.long - 0.45, 27.5, -0.9, GREY, 'kb')
  const line = low(c, 27.5, c - 0.3, 0.75, small ? 4 : 10); for (let i = 0; i + 1 < line.length; i++) { const [[a, p], [b, q]] = [line[i], line[i + 1]]; s.flat([[a, 27.5, -0.9], [b, 27.5, -0.9], [b, q, -0.9], [a, p, -0.9]], GREY).flat([[a, p, -0.72], [b, q, -0.72], [b, q + 0.14, -0.72], [a, p + 0.14, -0.72]], WHITE).flat([[a, p + 0.14, -0.72], [b, q + 0.14, -0.72], [b, q + 0.14, -6], [a, p + 0.14, -6]], LEAD).flat([[a, p, -0.95], [b, q, -0.95], [b, q, -0.72], [a, p, -0.72]], WHITE) }
  for (const e of [-1, 1]) dormer(s, c + e * 0.72, -0.7, own(f.seed, 70 + e))
}
/** The roof of a front from a to b, hipped at both ends; behind its ridge it falls to the flat roof of tools/city/marks.py. */
export function mansard(s: Shape, f: Front, a: number, b: number) {
  const w = f.forward?.[2] ?? 0, line: Spot[] = [[a, -7], [a, w], [b, w], [b, -7]]
  run(s, line, SLOPE, SLATE, false); run(s, line, [[-0.8, TOP], [-0.8, TOP + 0.35], [-1.02, TOP + 0.42]], LEAD, false)
  run(s, line, [[-2.86, RIDGE - 0.3], [-2.8, RIDGE - 0.16], [-2.86, RIDGE - 0.02], [-3.02, RIDGE + 0.04], [-3.2, RIDGE - 0.04]], LEAD, false)
  s.flat([[a + 3, RIDGE - 0.08, w - 3], [b - 3, RIDGE - 0.08, w - 3], [b - 3, 28.45, -7], [a + 3, 28.45, -7]], LEAD)
  // Lead along the hips.
  for (const [u, e] of [[a, 1], [b, -1]]) if (!small) s.tube(SLOPE.map(([o, v]): P3 => [u - e * o, v, w + o]), 0.09, LEAD, 5)
  f.bays.filter((o) => o.kind !== 'narrow' && o.at > a + 1.8 && o.at < b - 1.8).forEach((o, i) => { for (const e of [-1, 1]) dormer(s, o.at + e * 0.66, w - 0.72, own(f.seed * 100 + i, 70 + e)) })
}
