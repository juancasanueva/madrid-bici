/** The two other fountains of the Plaza de España: the cloud of white marble that lies in a round of wet setts before the Sabatini gardens, and the birth of water before the church, two shells of bronze that a tall jet fills. */
import { small } from '../../core/small'
import { fall, type Jet } from '../jets'
import { paint, type P3, type Shape } from '../shape'
import { fence, turned, type Spot, type Thing } from '../thing'
import type { Figure } from '../oriente/figures'
import type { Seat } from '../seats'
import { arc, grown, lid, outwards, run } from './mould'

type Ground = (x: number, z: number) => number
const MARBLE = paint([0.6, 0.57, 0.51], 'stone', { rough: 0.42, shade: 0.12 }), RIM = paint([0.6, 0.595, 0.57], 'stone', { rough: 0.6 }), GRANITE = paint([0.42, 0.415, 0.395], 'stone', { rough: 0.75 }), GAP = paint([0.03, 0.032, 0.032], 'plain', { rough: 0.6 })
/** White stone under water that runs over it, setts a finger's breadth under water, and pools where one sees no ground. */
const WET = paint([0.5, 0.505, 0.49], 'water', { rough: 0.12 }), SETTS = paint([0.15, 0.148, 0.14], 'setts', { rough: 0.05 }), DEEP = paint([0.018, 0.022, 0.022], 'water', { rough: 0.06 }), GREEN = paint([0.05, 0.075, 0.035], 'water', { rough: 0.07 }), CLEAR = paint([0.13, 0.17, 0.15], 'water', { rough: 0.07 })
const OLD = paint([0.4, 0.345, 0.265], 'stone', { rough: 0.85, shade: 0.3 }), BRONZE = paint([0.052, 0.048, 0.032], 'plain', { rough: 0.5, metal: 0.5 })

export const CLOUD = { x: -896.35, z: -385.7, rim: 6.62, high: 0.3, pool: 3.85 }
const polar = (r: number, a: number): Spot => [Math.sin(a) * r, Math.cos(a) * r]
/** All seams of the marble turn the same way about the middle, more the farther out they are. */
const twist = (r: number) => 0.55 * (r / 3) ** 1.6
interface Lobe { a: number; reach: number; r: number }
const LOBES: Lobe[] = Array.from({ length: 12 }, (_, i) => ({ a: ((i + 0.16 * Math.sin(i * 4.7)) / 12) * Math.PI * 2, reach: 3.32 + 0.34 * Math.sin(i * 2.3 + 1), r: 0.8 + 0.14 * Math.sin(i * 3.9) })), CORE: Lobe[] = Array.from({ length: 7 }, (_, i) => ({ a: ((i + 0.2 * Math.sin(i * 2.9)) / 7) * Math.PI * 2 + 0.3, reach: 1.55 + 0.16 * Math.sin(i * 3.1), r: 0.62 }))
const middleOf = ({ a, reach, r }: Lobe) => polar(reach - r, a + twist(reach - r))

/** The slabs of a ring: each runs from near the middle between two seams and ends in a round. */
export function slabs(list: Lobe[], from: number, out: number): Spot[][] {
  const seam = (i: number) => { const p = list[(i + list.length - 1) % list.length], q = list[i % list.length]; return (p.a + q.a + (q.a < p.a ? Math.PI * 2 : 0)) / 2 + (q.a < p.a ? -Math.PI * 2 : 0) }, n = small ? 4 : 8, round = small ? 9 : 18
  return list.map((lobe, i) => {
    const side = (k: number) => Array.from({ length: n + 1 }, (_, j) => { const r = from + ((out - from) * j) / n; return polar(r, seam(k) + twist(r)) }), left = side(i), right = side(i + 1), c = middleOf(lobe), p = left[n], q = right[n]
    const at = (s: Spot) => ({ a: Math.atan2(s[0] - c[0], s[1] - c[1]), r: Math.hypot(s[0] - c[0], s[1] - c[1]) }), u = at(p), v = at(q)
    let turn = v.a - u.a; while (turn < 0.5) turn += Math.PI * 2
    // The round begins and ends where the seams do.
    const bow = Array.from({ length: round - 1 }, (_, j): Spot => { const t = (j + 1) / round, a = u.a + turn * t, near = Math.min(t, 1 - t) * 5, k = near < 1 ? 1 - near * near * (3 - 2 * near) : 0, r = lobe.r + ((t < 0.5 ? u.r : v.r) - lobe.r) * k; return [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r] })
    return [...left, ...bow, ...right.reverse()]
  })
}
/** How high the slab lies: no two alike, some of them dry. */
const tier = (i: number) => 0.5 + 0.035 * Math.sin(i * 5.3)
const LEVEL = 0.155

/** Water lies level and the pavement does not: a basin stands a little over the middle height of the ground round it. */
const footing = (ground: Ground, x: number, z: number, r: number) => { let y = 0; for (let i = 0; i < 12; i++) y += ground(x + Math.cos(i * 0.5236) * r, z + Math.sin(i * 0.5236) * r) / 12; return y }
const cloudAt = (ground: Ground) => footing(ground, CLOUD.x, CLOUD.z, 7.4) + 0.06
const round = (r: number, n: number): Spot[] => Array.from({ length: n }, (_, i) => polar(r, (i / n) * Math.PI * 2))

export const cloud: Thing = {
  name: 'cloud of marble', holes: [], posts: [{ x: CLOUD.x, z: CLOUD.z, r: CLOUD.rim }], room: [{ x: CLOUD.x, z: CLOUD.z, r: 8.2 }],
  shut: [Array.from({ length: 16 }, (_, i): Spot => [CLOUD.x + Math.sin((i / 16) * Math.PI * 2) * CLOUD.rim, CLOUD.z + Math.cos((i / 16) * Math.PI * 2) * CLOUD.rim])],
  lamps: [0, 1, 2, 3].map((i) => ({ x: CLOUD.x + Math.sin(i * 1.571 + 0.4) * 4.6, z: CLOUD.z + Math.cos(i * 1.571 + 0.4) * 4.6, high: 0.5, power: 0.5, tone: [0.92, 0.96, 1], reach: 7 })),
  build(s, ground) {
    const { rim, high, pool } = CLOUD, y = cloudAt(ground)
    s.stand(CLOUD.x, y, CLOUD.z)
    // The ring outside goes with the pavement where that is high, and is a step where it is low.
    const lift = (u: number, w: number) => { const d = ground(CLOUD.x + u, CLOUD.z + w) - y; return d > 0 ? d : d * 0.7 }, ring = round(6.92, small ? 40 : 72)
    run(s, ring, [[0.73, -0.5], [0.73, 0.03], [0.68, 0.05], [0, 0.05], [0, 0.012]], GRANITE, true, lift); run(s, ring, [[0, 0.016], [rim - 6.92, 0.016]], GAP, true, lift)
    s.lathe([[rim, -0.4], [rim, high - 0.06], [rim - 0.04, high - 0.015], [rim - 0.1, high], [rim - 0.44, high], [rim - 0.52, high - 0.04], [rim - 0.56, LEVEL - 0.02]], 72, RIM)
    s.lathe([[rim - 0.55, LEVEL], [pool, LEVEL]], 72, SETTS).lathe([[pool + 0.01, LEVEL - 0.004], [0, LEVEL - 0.004]], 72, DEEP)
    const put = (line: Spot[], up: number) => {
      // A hair's breadth stays open between two slabs.
      const own = grown(line, -0.014)
      run(s, own, [[0, -0.1], [0.006, up - 0.05], [-0.012, up - 0.016], [-0.045, up]], MARBLE); lid(s, grown(own, -0.044), up, WET)
    }
    slabs(LOBES, 0.4, 2.45).forEach((line, i) => put(line, tier(i))); slabs(CORE, 0.12, 0.95).forEach((line, i) => put(line, tier(i) * 0.4 + 0.375))
    s.lathe([[0.5, 0.3], [0.5, 0.56], [0, 0.57]], 14, WET)
  },
  jets(ground) {
    const y = cloudAt(ground), jets: Jet[] = []
    LOBES.forEach((lobe, i) => {
      const c = middleOf(lobe), a = Math.atan2(c[0], c[1])
      for (const turn of small ? [0.2] : [-0.9, -0.3, 0.4, 1]) { const on = (r: number, v: number): [number, number, number] => [CLOUD.x + c[0] + Math.sin(a + turn) * r, y + v, CLOUD.z + c[1] + Math.cos(a + turn) * r]; jets.push(fall(on(lobe.r + 0.005, tier(i) - 0.02), on(lobe.r + 0.07, LEVEL), 0.16, true)) }
    })
    // It wells up in the middle.
    for (const [u, w] of [[0.05, 0.1], [-0.1, -0.06], [0.1, -0.08]]) jets.push({ a: [CLOUD.x + u * 0.5, y + 0.55, CLOUD.z + w * 0.5], b: [CLOUD.x + u * 3, y + 0.56, CLOUD.z + w * 3], top: 0.12, share: 0.3 })
    return [{ x: CLOUD.x, z: CLOUD.z, jets }]
  },
}

/** Where water is born: u runs along the basin, from one shell to the other. */
export const BIRTH = { x: -1021.9, z: -524.25, turn: 0.6185 }
const HALF = 0.4211, LOBE = 4.6, OFF = 5.75
const steps = (n: number) => (small ? Math.ceil(n / 2) : n), back = (line: Spot[]) => line.map(([u, w]): Spot => [-u, -w])
const front = arc(13.7, 6.6 - 13.7, HALF, steps(20)), end = Array.from({ length: steps(28) + 1 }, (_, i, all = steps(28)): Spot => { const a = -0.03 + (i / all) * (Math.PI + 0.06); return [OFF + Math.sin(a) * LOBE, Math.cos(a) * LOBE] })
/** The rim of the basin: a wide bow on either side, a round at both ends, and a corner where they meet. */
export const BASIN: Spot[] = [...front, ...end, ...back(front), ...back(end)]
const inner = arc(6.87, 4.4 - 6.87, 0.5174, steps(14)), side: Spot[] = [[3.3, 2.3], [3.24, 0], [3.3, -2.3]]
/** The step round it: as far out everywhere, also where the rounds and the bows meet. */
export const STEP: Spot[] = (() => { const far = 0.95, near = (p: Spot) => Math.min(...BASIN.map((a, i) => { const b = BASIN[(i + 1) % BASIN.length], d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1))); return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t) })); return grown(BASIN, far).filter((p) => near(p) > far - 0.03) })()
/** The basin of old stone in its middle. */
const BOWL: Spot[] = [...inner, ...side, ...back(inner), ...back(side)]
const HIGH = 0.62, WATER = 0.46, UPPER = 1.46, SHELL = { off: 5.35, r: 2.12, n: 15 }
const birthAt = (ground: Ground) => footing(ground, BIRTH.x, BIRTH.z, 7.5) + 0.12
/** How far a shell reaches that way, and how its ribs rise and fall. */
const scallop = (a: number) => SHELL.r * (1 + 0.035 * Math.cos(a * SHELL.n)), rib = (a: number, r: number) => 0.045 * Math.cos(a * SHELL.n) * (r / SHELL.r) ** 1.5

function shell(s: Shape, at: number) {
  const n = SHELL.n * (small ? 4 : 8), form: [number, number, number][] = [[0.26, 0.86, 0], [0.5, 0.95, 0.4], [0.78, 1.12, 0.8], [1, 1.36, 1], [1.012, 1.39, 1], [0.99, 1.41, 1], [0.8, 1.33, 0.9], [0.55, 1.26, 0.6], [0.2, 1.235, 0.2], [0.02, 1.23, 0]]
  s.skin(form.map(([k, v, much]) => Array.from({ length: n }, (_, i): P3 => { const a = (i / n) * Math.PI * 2, r = (k > 0.7 ? scallop(a) : SHELL.r) * k; return [at + Math.sin(a) * r, v + rib(a, r) * much, Math.cos(a) * r] })), BRONZE)
  s.lathe([[1.66, 1.345], [0, 1.35]], 40, CLEAR, at, 0)
  // It rests on a foot of stone.
  s.lathe([[0.85, 0], [0.85, 0.5], [0.62, 0.58], [0.5, 0.7], [0.55, 0.86], [0.6, 0.98]], 28, OLD, at, 0)
}

export const birth: Thing = {
  name: 'birth of water', holes: [], room: [{ x: BIRTH.x, z: BIRTH.z, r: 9.5 }, ...[-6, 6].map((u) => { const [x, z] = turned(BIRTH, u, 0); return { x, z, r: 7 } })],
  posts: fence(grown(BASIN, 0.25).map(([u, w]) => turned(BIRTH, u, w)), 0.45, true), shut: [BASIN.map(([u, w]) => turned(BIRTH, u, w))],
  lamps: ([[0, 3], [0, -3], [5.4, 0], [-5.4, 0]] as Spot[]).map(([u, w]) => { const [x, z] = turned(BIRTH, u, w); return { x, z, high: 1.2, power: 0.6, tone: [0.92, 0.96, 1], reach: 9 } }),
  halos: [],
  seats(ground) {
    const y = birthAt(ground), list: Seat[] = [], out = outwards(BASIN)
    BASIN.forEach(([u, w], i) => { if (i % (small ? 2 : 3) || Math.abs(u) > 5.2 && Math.abs(w) > 4) return; const [x, z] = turned(BIRTH, u - out[i][0] * 0.14, w - out[i][1] * 0.14), over = y + HIGH - ground(x, z), [dx, dz] = [out[i][0] * Math.cos(BIRTH.turn) - out[i][1] * Math.sin(BIRTH.turn), out[i][0] * Math.sin(BIRTH.turn) + out[i][1] * Math.cos(BIRTH.turn)]; if (over > 0.38 && over < 0.85) list.push({ x, z, high: y + HIGH, look: Math.atan2(dx, -dz), of: 'ledge', with: list, taken: null }) })
    return list
  },
  build(s, ground) {
    const y = birthAt(ground)
    s.stand(BIRTH.x, y, BIRTH.z, BIRTH.turn)
    const lift = (u: number, w: number) => { const [x, z] = turned(BIRTH, u, w); return ground(x, z) - y }
    run(s, STEP, [[0, -0.3], [0, 0.1], [-0.03, 0.135]], GRANITE, true, lift); lid(s, grown(STEP, -0.03), 0.135, GRANITE, false, lift)
    run(s, BASIN, [[0, -0.75], [0, 0.2], [0.02, 0.27], [0.1, 0.4], [0.13, 0.42], [0.13, HIGH - 0.05], [0.09, HIGH], [-0.36, HIGH], [-0.4, HIGH - 0.04], [-0.4, 0.1]], GRANITE)
    lid(s, grown(BASIN, -0.38), WATER, GREEN)
    run(s, BOWL, [[0.28, 0.1], [0.28, 0.6], [0.2, 0.66], [0.06, 0.7], [0, 0.76], [0, 0.98], [0.05, 1.02], [0.09, 1.08], [0.2, 1.17], [0.31, 1.22], [0.36, 1.28], [0.36, 1.36], [0.3, 1.39], [0.3, UPPER - 0.03], [0.27, UPPER], [-0.12, UPPER], [-0.15, UPPER - 0.03], [-0.15, 1.1]], OLD)
    lid(s, grown(BOWL, -0.13), UPPER - 0.09, CLEAR)
    for (const e of [-1, 1]) shell(s, e * SHELL.off)
    s.lathe([[0.3, 1.2], [0.26, 1.42], [0.16, 1.5], [0.1, 1.62], [0, 1.63]], 16, BRONZE)
  },
  figures(ground) {
    const y = birthAt(ground) + UPPER - 0.01
    return [-1, 1].map((e): Figure => { const [x, z] = turned(BIRTH, e * 3.42, e * 0.35); return { name: 'nymph', x, y, z, turn: BIRTH.turn - (e * Math.PI) / 2, of: 'patina' } })
  },
  jets(ground) {
    const y = birthAt(ground), at = (u: number, w: number, v: number): [number, number, number] => { const [x, z] = turned(BIRTH, u, w); return [x, y + v, z] }, jets: Jet[] = []
    // One tall jet of many threads.
    for (let i = 0; i < (small ? 4 : 14); i++) { const a = i * 2.4, r = 0.12 + 0.42 * Math.sqrt(i / 14); jets.push({ a: at(Math.sin(a) * 0.05, Math.cos(a) * 0.05, 1.6), b: at(Math.sin(a) * r, Math.cos(a) * r, UPPER - 0.08), top: 5.3 - i * (small ? 0.7 : 0.24) }) }
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; jets.push({ a: at(Math.sin(a) * 0.9, Math.cos(a) * 0.9, UPPER - 0.08), b: at(Math.sin(a) * 1.7, Math.cos(a) * 1.7, UPPER - 0.08), top: 0.55, share: 0.6 }) }
    // From the bowl into the shells, and from their scallops into the basin.
    for (const e of [-1, 1]) {
      for (const w of [-0.7, -0.25, 0.7]) jets.push(fall(at(e * 3.62, w, UPPER - 0.03), at(e * 3.95, w, 1.36), 0.4, true))
      for (let k = 0; k < SHELL.n; k++) {
        const a = ((k + 0.5) / SHELL.n) * Math.PI * 2, c = Math.sin(a) * e; if (c < -0.35) continue
        const r = scallop(a) + 0.01; jets.push(fall(at(e * SHELL.off + Math.sin(a) * r, Math.cos(a) * r, 1.36), at(e * SHELL.off + Math.sin(a) * (r + 0.42), Math.cos(a) * (r + 0.42), WATER), 0.75))
      }
    }
    return [{ x: BIRTH.x, z: BIRTH.z, jets }]
  },
}
