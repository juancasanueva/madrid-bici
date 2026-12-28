/** The stairs from the street up the hill, along a wall of granite, and before it the memorial of 1808 and 1936: a wall of sacks about a man of bronze who has fallen. */
import { small } from '../../core/small'
import { dice } from '../../core/dice'
import { lit } from '../mayor/arcades'
import { paint, type P3, type Shape } from '../shape'
import { fence, type Thing } from '../thing'
import { at, descent, LANDING, LEVEL, REST, STAIRS } from './places'
import { grey, rim, rubble, step, whole } from './square'
import { here, worn } from './stone'

const { wall, recess, front, to, half, top, end, tread, rise, flight, flights, last } = STAIRS
/** How high the parapet stands over the steps, how thick it is, and how high the wall under the lawn ends over the grass. */
const PARAPET = { high: 0.95, thick: 0.42 }, CURB = 0.16
const FOOT = -LANDING - last * rise
/** The bends of the line over the steps on one side, from the top to the landing: how far from the middle, and how deep. */
const BENDS: [number, number][] = [[end, 0], [top, 0], ...Array.from({ length: flights }, (_, k): [number, number][] => { const a = top - k * (flight * tread + REST); return [...(k ? [[a, k * flight * rise] as [number, number]] : []), [a - flight * tread, (k + 1) * flight * rise]] }).flat()]
const SACK = lit(paint([0.36, 0.33, 0.27], 'stone', { rough: 0.95 })), BRONZE = lit(paint([0.085, 0.07, 0.045], 'plain', { rough: 0.42, metal: 0.62 }))

/** A parapet over the outer edge of the stairs, down to the country beyond. */
function parapet(s: Shape, e: number, r: ReturnType<typeof dice>) {
  const { high, thick } = PARAPET
  for (let i = 0; i + 1 < BENDS.length; i++) {
    const [[a, da], [b, db]] = [BENDS[i], BENDS[i + 1]], many = Math.max(1, Math.round((a - b) / (small ? 3 : 1.5)))
    for (let k = 0; k < many; k++) {
      const x = a + ((b - a) * k) / many, y = a + ((b - a) * (k + 1)) / many, vx = -da - ((db - da) * k) / many + high, vy = -da - ((db - da) * (k + 1)) / many + high, what = grey(r)
      // From the lower end, seen from the street, for the right side; mirrored for the left one.
      const [u0, v0, u1, v1] = e > 0 ? [y, vy, x, vx] : [-x, vx, -y, vy], o = to + 0.05, n = to - thick, c = 0.16
      s.flat([[u0, FOOT - 0.6, to], [u1, FOOT - 0.6, to], [u1, v1 - c, to], [u0, v0 - c, to]], what).flat([[u1, -LANDING - 0.1, n], [u0, -LANDING - 0.1, n], [u0, v0 - c, n], [u1, v1 - c, n]], what)
      const cap = grey(r), g = 0.003
      s.flat([[u0 + g, v0 - c, o], [u1 - g, v1 - c, o], [u1 - g, v1, o], [u0 + g, v0, o]], cap).flat([[u0 + g, v0, o], [u1 - g, v1, o], [u1 - g, v1, n - 0.05], [u0 + g, v0, n - 0.05]], cap).flat([[u1 - g, v1 - c, n - 0.05], [u0 + g, v0 - c, n - 0.05], [u0 + g, v0, n - 0.05], [u1 - g, v1, n - 0.05]], cap)
    }
  }
  // Where it ends at the landing, a pillar; and along the arm of the square.
  s.box(e * half - 0.32, FOOT - 0.6, to - 0.5, e * half + 0.32, -LANDING + 1.12, to + 0.12, grey(r), 'b').box(e * half - 0.38, -LANDING + 1.12, to - 0.56, e * half + 0.38, -LANDING + 1.24, to + 0.18, grey(r))
  const [w0, w1] = [100.4, to], u = e * end
  for (let k = 0; k < 8; k++) { const a = w0 + ((w1 - w0) * k) / 8, b = w0 + ((w1 - w0) * (k + 1)) / 8, o = u + e * 0.02, n = u - e * thick; s.box(Math.min(o, n), FOOT, a, Math.max(o, n), high - 0.16, b, grey(r), k < 7 ? 'fkb' : 'kb').box(Math.min(o, n) - 0.05, high - 0.16, a + 0.003, Math.max(o, n) + 0.05, high, b - 0.003, grey(r), 'b') }
}

/** Somebody who has fallen back on one arm, the other over the face; larger than life. */
function fallen(s: Shape) {
  const limb = (line: P3[], thick: number[]) => s.tube(line, thick, BRONZE, small ? 6 : 10)
  s.box(-1.75, 0, -0.75, 1.75, 0.34, 0.75, grey(dice(3)), 'b')
  limb([[-0.1, 0.52, 0], [0.18, 0.66, 0.02], [0.5, 0.92, 0.02], [0.78, 1.2, -0.02], [0.92, 1.34, -0.04]], [0.2, 0.23, 0.27, 0.3, 0.14])
  limb([[0.9, 1.32, -0.04], [1.02, 1.42, -0.02], [1.13, 1.47, 0.02]], [0.1, 0.1, 0.09]); s.lathe([[0, 1.36], [0.1, 1.4], [0.145, 1.5], [0.14, 1.6], [0.08, 1.69], [0, 1.71]], small ? 8 : 14, BRONZE, 1.2, 0.03)
  // He holds himself on his right arm; the left one lies over the brow.
  limb([[0.86, 1.22, 0.24], [1.14, 0.94, 0.42], [1.3, 0.62, 0.46], [1.28, 0.4, 0.42]], [0.115, 0.1, 0.075, 0.06]); limb([[1.28, 0.42, 0.42], [1.42, 0.39, 0.5]], [0.06, 0.04])
  limb([[0.84, 1.25, -0.28], [0.98, 1.6, -0.42], [1.2, 1.78, -0.16], [1.3, 1.72, 0.06]], [0.115, 0.095, 0.075, 0.055])
  // One knee drawn up, the other leg along the ground.
  limb([[0.02, 0.55, 0.16], [-0.42, 0.92, 0.26], [-0.7, 1.12, 0.28], [-0.88, 0.76, 0.27], [-1.02, 0.42, 0.26]], [0.18, 0.155, 0.12, 0.105, 0.065]); limb([[-1.0, 0.42, 0.26], [-1.26, 0.39, 0.3]], [0.07, 0.045])
  limb([[-0.02, 0.5, -0.16], [-0.55, 0.52, -0.26], [-0.95, 0.5, -0.3], [-1.45, 0.43, -0.32]], [0.18, 0.15, 0.115, 0.065]); limb([[-1.45, 0.42, -0.32], [-1.58, 0.56, -0.34]], [0.065, 0.045])
  // A cloth over the hips that falls to the stone.
  s.skin([[-0.42, 0.26], [-0.2, 0.31], [0.05, 0.33], [0.26, 0.3]].map(([u, k], i) => Array.from({ length: 10 }, (_, j): P3 => { const a = (j / 10) * Math.PI * 2; return [u + Math.sin(a * 3 + i) * 0.02, 0.56 + (u + 0.2) * 0.25 + Math.cos(a) * k * (Math.cos(a) < 0 ? 0.75 : 0.9), -Math.sin(a) * k * 1.1] })), BRONZE)
}
/** Sacks laid in courses in half a ring. */
function sacks(s: Shape) {
  const r = dice(1808), rows = small ? 6 : 9, h = 2.35 / rows
  for (let k = 0; k < rows; k++) {
    const rad = 3.55 + (rows - k) * 0.035, n = small ? 11 : 17, wide = (Math.PI * 1.02 * rad) / n
    for (let i = 0; i < n; i++) {
      const a = Math.PI * -0.01 + ((i + (k % 2 ? 0.5 : 0) + 0.5) / n) * Math.PI * 1.02; if (a > Math.PI * 1.02) continue
      // Its middle on the ring, its front to the middle of the ring.
      here(s, 0.1 + Math.cos(a) * rad, front + 0.95 - Math.sin(a) * rad * 0.74, LEVEL - LANDING, Math.PI / 2 - a)
      const tone = r.range(0.82, 1.12); worn(s, [-wide / 2 - 0.02, k * h, -0.24], [wide / 2 + 0.02, (k + 1) * h + 0.015, 0.2], r, { ...SACK, tone: SACK.tone.map((t) => t * tone) }, 0.13)
    }
  }
}

export const stairs: Thing = {
  name: 'stairs of the hill', holes: [], room: [],
  lamps: [[-2.6, 109.2], [2.8, 109.2]].map(([u, w]) => { const [x, z] = at(u, w); return { x, z, high: 0.35, power: 0.5, tone: [1, 0.76, 0.5] as [number, number, number], reach: 7 } }),
  posts: [1, -1].flatMap((e) => [
    ...fence([at(e * (half - 0.1), to - 0.2), at(e * end, to - 0.2), at(e * end, 100.6)], 0.3), ...fence([at(e * (half + 0.2), to), at(e * (half + 0.2), to + last * tread)], 0.25),
    ...fence([at(e * top, front - 0.2), at(e * (Math.abs(recess[e > 0 ? 1 : 0]) + 0.2), front - 0.2)], 0.24),
  ]).concat(fence([at(recess[0], front), at(recess[0] + 0.6, 106.3), at(0, 105.9), at(recess[1] - 0.6, 106.3), at(recess[1], front)], 0.35), fence([at(-1.4, front + 0.9), at(1.6, front + 0.9)], 0.75)),
  build(s) {
    const r = dice(1972); whole(s)
    for (const e of [1, -1]) {
      const stone = (from: number, to_: number, y: number) => { const m = (front + to) / 2, [u0, u1] = e > 0 ? [from, to_] : [-to_, -from]; for (const [w0, w1] of [[front, m], [m + 0.004, to - PARAPET.thick + 0.02]]) s.box(u0, y - rise - 0.03, w0, u1, y, w1, grey(r), e > 0 ? 'rkfb' : 'lkfb') }
      stone(top, top + 0.42, 0.005)
      for (let k = 0; k < flights * flight; k++) { const u = top - k * tread - Math.floor(k / flight) * REST; stone(u - tread, u + 0.05, -(k + 1) * rise + ((k + 1) % flight ? 0 : 0.005)) }
      parapet(s, e, r)
      // The wall under the lawn, down to the steps before it.
      const side = recess[e > 0 ? 1 : 0], line = [...BENDS.slice(1).map(([u]) => u), Math.abs(side)], under = (u: number) => -descent(Math.max(u, half - 0.01)) - 0.05
      for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; if (a - b > 0.05) rubble(s, e > 0 ? [[b, front], [a, front]] : [[-a, front], [-b, front]], () => under(b + 0.01), CURB, r) }
      rubble(s, e > 0 ? [[side, wall], [side, front]] : [[side, front], [side, wall]], () => -LANDING - 0.05, CURB, r)
    }
    rubble(s, [[recess[0], wall], [recess[1], wall]], () => -LANDING - 0.05, CURB, r)
    for (let k = 0; k < last; k++) step(s, -half, half, to + (k + 1) * tread, tread + 0.05, -LANDING - (k + 1) * rise, rise, r)
    step(s, -half, half, to, 0.5, -LANDING + 0.004, rise, r)
    // Low walls beside the last steps.
    for (const e of [1, -1]) rim(s, e > 0 ? [[half + 0.4, to + last * tread], [half + 0.4, to]] : [[-half - 0.4, to], [-half - 0.4, to + last * tread]], e > 0 ? [[half, to + last * tread], [half, to]] : [[-half, to], [-half, to + last * tread]], -LANDING + 0.3, FOOT - 0.3, FOOT - 0.3, r)
    sacks(s)
    here(s, 0.1, front + 0.75, LEVEL - LANDING); fallen(s); s.stand(0, 0, 0)
  },
}
