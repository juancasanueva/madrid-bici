/** Street trees: grown from a few seeds, leaved with photographed twigs, planted where the city's records have them. */
import * as THREE from 'three/webgpu'
import { Cells } from '../core/cells'
import { dice } from '../core/dice'
import { hung } from '../core/hung'
import { depthsFirst, Herd, reader, type Kind, type View } from '../core/herd'
import { small } from '../core/small'
import type { Light } from '../look/lit'
import { bend, S } from '../look/surfaces'
import { attribute, cameraPosition, cos, deltaTime, dot, finding, flat, float, floor as whole, Fn, fract, If, mix, normalGeometry, normalize, positionGeometry, positionPrevious, positionWorld, pow, saturate, sin, smoothstep, step, texture, time, uv, varying, vec2, vec3, vec4, type Node } from '../look/tsl'
import { type City } from './data'
import type { Floor } from './floor'
import { dice as hash, noise, strewn } from './ground'

type V = THREE.Vector3
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

/** part: 0 wood, 1 leaf, 2 the pit in the pavement */
class Growth {
  pos: number[] = []; nor: number[] = []; uv: number[] = []; own: number[] = []; idx: number[] = []
  point(p: V, n: V, u: number, w: number, part: number, shade: number, sway: number, chance = 0) {
    this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.uv.push(u, w); this.own.push(part, shade, sway, chance)
    return this.pos.length / 3 - 1
  }
  tube(path: V[], radius: (t: number) => number, sides: number, sway: number) {
    const first = this.pos.length / 3
    const side = v(), up = v(), way = v(), out = v()
    let along = 0
    path.forEach((p, i) => {
      way.subVectors(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]).normalize()
      side.crossVectors(way, Math.abs(way.y) > 0.9 ? v(1, 0, 0) : v(0, 1, 0)).normalize()
      up.crossVectors(side, way)
      const r = radius(i / (path.length - 1))
      if (i) along += p.distanceTo(path[i - 1])
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2
        out.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a))
        this.point(out.clone().multiplyScalar(r).add(p), out, k / sides, along, 0, 0.75, sway * (i / path.length))
      }
    })
    for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < sides; k++) {
      const a = first + i * (sides + 1) + k, b = a + sides + 1
      this.idx.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  build() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3))
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2))
    g.setAttribute('own', new THREE.BufferAttribute(new Float32Array(this.own), 4))
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.idx), 1))
    return g
  }
}

export interface Spec {
  high: number
  /** Where the lowest limbs leave the trunk. */
  clear: number
  /** Reach of the crown, and how far its middle hangs over to one side. */
  wide: number; lean: number
  trunk: number
  limbs: number; branches: number; twigs: number
  /** Sprays of leaves on a twig, and their size. */
  sprays: number; card: number
  /** Row of public/look/leaves.avif. */
  sheet: number
  /** Where the crown is widest, as a share of its height. */
  belly: number
  shape: 'crown' | 'column'
  bark: number
  evergreen?: boolean
  /** Stems that leave the ground together, one if left out. */
  stems?: number
  /** Two trunks of one thickness that part at the foot like the legs of a pair of trousers. */
  twin?: boolean
  /** Limbs that leave a trunk as tall as the tree all the way up and reach out level, their leaves in flat layers. */
  shelves?: boolean
  /** So many leaves lie behind one another that every single twig is drawn only from near by. */
  close?: boolean
  /** Twigs and sprays grow smaller towards the top, that ends in a point. */
  pointed?: boolean
  /** Leaves with undersides like rust, some turned over. */
  rusty?: boolean
}
const PLANE: Spec = { high: 14.5, clear: 4.6, wide: 5.2, lean: 0.9, trunk: 0.27, limbs: 5, branches: 4, twigs: 4, sprays: 9, card: 1.05, sheet: 0, belly: 0.45, shape: 'crown', bark: S.plane }
const ELM: Spec = { high: 11.8, clear: 3.6, wide: 3.9, lean: 1, trunk: 0.17, limbs: 5, branches: 4, twigs: 4, sprays: 8, card: 0.82, sheet: 1, belly: 0.6, shape: 'crown', bark: S.bark }
const ACACIA: Spec = { high: 10.2, clear: 3.4, wide: 3.7, lean: 1.1, trunk: 0.14, limbs: 4, branches: 4, twigs: 4, sprays: 8, card: 0.88, sheet: 2, belly: 0.62, shape: 'crown', bark: S.bark }
const CYPRESS: Spec = { high: 11, clear: 0.7, wide: 1.25, lean: 0, trunk: 0.16, limbs: 9, branches: 3, twigs: 2, sprays: 9, card: 0.75, sheet: 3, belly: 0.3, shape: 'column', bark: S.bark, evergreen: true }
const OAK: Spec = { high: 8.6, clear: 2.6, wide: 3.6, lean: 0.3, trunk: 0.2, limbs: 6, branches: 4, twigs: 4, sprays: 9, card: 0.78, sheet: 4, belly: 0.5, shape: 'crown', bark: S.bark, evergreen: true }
const MAGNOLIA: Spec = { high: 9, clear: 0.95, wide: 4.6, lean: 0, trunk: 0.19, limbs: 12, branches: 5, twigs: 4, sprays: 7, card: 1.02, sheet: 4, belly: 0.34, shape: 'crown', bark: S.plane, evergreen: true, stems: 4, rusty: true }
/** An old pine that leans, with bare boughs and flat clouds of needles above them. */
const PINE: Spec = { high: 12, clear: 5, wide: 6.6, lean: 1.9, trunk: 0.34, limbs: 7, branches: 4, twigs: 4, sprays: 9, card: 1.05, sheet: 3, belly: 0.42, shape: 'crown', bark: S.bark, evergreen: true }
/** An old cedar: a straight trunk, and long boughs that lie one over the other like shelves. */
const CEDAR: Spec = { high: 16, clear: 2.2, wide: 6.4, lean: 0, trunk: 0.36, limbs: 13, branches: 2, twigs: 3, sprays: 10, card: 1.42, sheet: 3, belly: 0.2, shape: 'crown', bark: S.bark, evergreen: true, shelves: true }
/** A great fir: a dark cone down to the ground, bough over bough. */
const FIR: Spec = { high: 16.5, clear: 0.4, wide: 3.7, lean: 0, trunk: 0.3, limbs: 40, branches: 2, twigs: 2, sprays: 8, card: 1.3, sheet: 3, belly: 0.08, shape: 'crown', bark: S.bark, evergreen: true, shelves: true }
/** A cedar a hundred years old: a dense dark cone on a tall bare foot, its boughs so many that hardly a gap is left. */
const OLD: Spec = { high: 20, clear: 4, wide: 5.7, lean: 0, trunk: 0.46, limbs: 30, branches: 2, twigs: 3, sprays: 7, card: 1.4, sheet: 3, belly: 0.17, shape: 'crown', bark: S.bark, evergreen: true, shelves: true, pointed: true, close: true }
/** A cypress a hundred years old: a dense dark column on a bare foot, drawn in at the top. */
const COLUMN: Spec = { high: 16, clear: 2.6, wide: 1.5, lean: 0, trunk: 0.27, limbs: 22, branches: 3, twigs: 2, sprays: 7, card: 0.95, sheet: 3, belly: 0.3, shape: 'column', bark: S.bark, evergreen: true, close: true }
/** The great elm of the botanical garden, "El Pantalones": two trunks on one foot, twice as high as the elms of the streets. */
const TROUSERS: Spec = { high: 20, clear: 5.4, wide: 6.6, lean: 1.5, trunk: 0.52, limbs: 11, branches: 5, twigs: 4, sprays: 8, card: 1.05, sheet: 1, belly: 0.55, shape: 'crown', bark: S.bark, stems: 2, twin: true }
/** The Montezuma cypress of the Parterre, the oldest tree of the city: many trunks like the arms of a candlestick on one stout foot, a crown as wide as it is high that turns to rust before the winter. */
const AHUEHUETE: Spec = { high: 21, clear: 2.8, wide: 9.6, lean: 0, trunk: 0.72, limbs: 26, branches: 5, twigs: 5, sprays: 7, card: 1.85, sheet: 3, belly: 0.36, shape: 'crown', bark: S.bark, stems: 6, rusty: true }
/** A horse chestnut of the parks: a dense dome low over a dark trunk, leaves like hands. */
const CHESTNUT: Spec = { high: 12, clear: 3.1, wide: 3.7, lean: 0.3, trunk: 0.2, limbs: 6, branches: 4, twigs: 4, sprays: 9, card: 1, sheet: 0, belly: 0.42, shape: 'crown', bark: S.bark }
/** Late in the year some have lost most of what they had. */
const thin = (s: Spec): Spec => ({ ...s, sprays: Math.round(s.sprays * 0.42) })
export const SPECIES: { name: string; spec: Spec; seed: number }[] = [
  { name: 'plane', spec: PLANE, seed: 11 }, { name: 'plane', spec: PLANE, seed: 23 }, { name: 'plane', spec: thin(PLANE), seed: 37 },
  { name: 'elm', spec: ELM, seed: 5 }, { name: 'elm', spec: ELM, seed: 17 }, { name: 'elm', spec: thin(ELM), seed: 29 },
  { name: 'acacia', spec: ACACIA, seed: 41 }, { name: 'acacia', spec: thin(ACACIA), seed: 53 },
  { name: 'cypress', spec: CYPRESS, seed: 3 }, { name: 'oak', spec: OAK, seed: 61 },
  { name: 'magnolia', spec: MAGNOLIA, seed: 71 }, { name: 'pine', spec: PINE, seed: 83 }, { name: 'cedar', spec: CEDAR, seed: 97 }, { name: 'fir', spec: FIR, seed: 101 },
  { name: 'column', spec: COLUMN, seed: 113 }, { name: 'old cedar', spec: OLD, seed: 127 }, { name: 'trousers', spec: TROUSERS, seed: 131 },
  { name: 'ahuehuete', spec: AHUEHUETE, seed: 137 }, { name: 'chestnut', spec: CHESTNUT, seed: 139 }, { name: 'chestnut', spec: CHESTNUT, seed: 149 },
]
const KINDS = (name: string) => SPECIES.flatMap((s, i) => (s.name === name ? [i] : []))
const PLANES = KINDS('plane'), ELMS = KINDS('elm'), ACACIAS = KINDS('acacia'), CHESTNUTS = KINDS('chestnut')

/** A line from a to b that bows out and wanders a little. */
const curve = (a: V, b: V, bow: V, n: number, wild = 0, r?: { range: (a: number, b: number) => number }) => {
  const f1 = r?.range(0, 6) ?? 0, f2 = r?.range(0, 6) ?? 0
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, k = Math.sin(t * Math.PI) * wild
    return a.clone().lerp(b, t).addScaledVector(bow, Math.sin(t * Math.PI)).add(v(Math.sin(t * 9 + f1) * k, Math.sin(t * 7 + f2) * k * 0.5, Math.cos(t * 8 + f2) * k))
  })
}
const along = (path: V[], t: number) => { const u = Math.min(Math.max(t, 0), 0.9999) * (path.length - 1), i = Math.floor(u); return path[i].clone().lerp(path[i + 1], u - i) }

/** One tree in four finenesses: every twig, fewer and larger sprays, whole boughs, and a street away a trunk with a handful of them. */
export function grow(seed: number, s: Spec) {
  const r = dice(seed), forms = [new Growth(), new Growth(), new Growth(), new Growth()]
  const tall = s.high - s.clear, column = s.shape === 'column', shelves = !!s.shelves, straight = column || shelves
  // No crown is round: each has its bulges and gaps.
  const p1 = r.range(0, 6.28), p2 = r.range(0, 6.28), p3 = r.range(0, 6.28)
  const middle = (y: number) => v(s.lean * Math.sin(Math.min(Math.max((y - s.clear * 0.4) / tall, 0), 1) * 1.6), y, 0)
  const reach = (turn: number, y: number) => {
    const h = Math.min(Math.max((y - s.clear) / tall, 0), 1)
    const profile = shelves ? (h < s.belly ? 0.78 + (0.22 * h) / s.belly : Math.max((1 - (h - s.belly) / (1 - s.belly)), 0.07)) : h < s.belly ? 0.5 + 0.5 * Math.sin((h / s.belly) * Math.PI * 0.5) : Math.pow(Math.max(Math.cos(((h - s.belly) / (1 - s.belly)) * Math.PI * 0.5), 0), 0.6)
    return s.wide * profile * (column ? 1 : 0.86 + 0.13 * Math.sin(2 * turn + p1) + 0.12 * Math.sin(3 * turn + p2 + h * 3) + 0.08 * Math.sin(5 * turn + p3 - h * 5))
  }
  /** The place at the rim of the crown in this direction and height, or a share of the way there. */
  const rim = (turn: number, y: number, share = 1) => { const m = middle(y), k = reach(turn, y) * share; return v(m.x + Math.cos(turn) * k, y, m.z + Math.sin(turn) * k) }

  // Among many stems the trunk itself is one more of them.
  const arms = (s.stems ?? 1) > 4
  const tip = straight ? v(0, s.high * 0.95, 0) : middle(s.clear + tall * (arms ? 0.7 : 0.16)).add(v(r.range(-0.15, 0.15), 0, r.range(-0.15, 0.15)))
  const trunk = curve(v(), tip, v(r.range(-0.12, 0.12) - s.lean * 0.12, 0, r.range(-0.16, 0.16)), 9, column ? 0 : 0.05, r)
  // Wider at the foot, where the roots begin.
  const girth = (t: number) => s.trunk * (0.55 * Math.exp(-t * 16) + 1 - (straight ? 0.9 : arms ? 0.8 : 0.34) * t)
  forms.forEach((g, l) => g.tube(l > 1 ? [trunk[0], trunk[4], trunk[9]] : trunk, girth, [14, 7, 4, 3][l], 0))
  // Several stems lean away from one another, their limbs begin low. Many rise like the arms of a candlestick, out first and then up into the crown.
  const stems = Array.from({ length: (s.stems ?? 1) - 1 }, (_, i) => {
    const turn = s.twin ? Math.PI : i * 2.2 + r.range(0.3, 1.1), out = (s.twin ? 0.3 : r.range(0.2, 0.3)) * s.wide, high = s.clear + tall * (s.twin ? 0.3 : arms ? r.range(0.62, 0.78) : r.range(0.24, 0.42)), bow = out * (arms ? 0.5 : 0.22)
    const stem = curve(v(Math.cos(turn) * s.trunk * 0.7, 0, Math.sin(turn) * s.trunk * 0.7), v(Math.cos(turn) * out, high, Math.sin(turn) * out), v(Math.cos(turn) * bow, 0, Math.sin(turn) * bow), 9, 0.06, r)
    forms.forEach((g, l) => g.tube(l === 3 ? [stem[0], stem[9]] : l === 2 ? [stem[0], stem[4], stem[9]] : stem, (t) => girth(t) * (s.twin ? 0.94 : 0.78), [11, 6, 4, 3][l], 0))
    return { stem, turn }
  })

  /** How much smaller what grows at this height is. */
  const less = (y: number) => (s.pointed ? Math.min(1, Math.max(0.3, ((s.high - y) / tall) * 1.9)) : 1)
  type Tip = { from: V; to: V; size: number }
  const twigs: Tip[] = [], boughs: Tip[] = []
  for (let b = 0; b < s.limbs; b++) {
    // By the golden angle and the golden share of the height all limbs lie on one winding line. A crown with many of them is filled evenly instead.
    const turn = b * (arms ? 4.74304 : 2.39996) + r.range(-0.3, 0.3), lift = (b + 0.5) / s.limbs, level = (arms ? b * 0.56984 + 0.5 : b * 0.618 + 0.35) % 1
    const end = shelves ? rim(turn, s.clear + tall * (0.05 + 0.91 * lift) + 0.35, 0.8) : column ? rim(turn, s.clear + tall * (0.12 + 0.72 * lift), 0.7) : rim(turn, s.clear + tall * (stems.length ? 0.03 + 0.88 * level : 0.3 + 0.64 * level), 0.72)
    const nearest = stems.reduce<{ stem: V[]; turn: number } | null>((best, one) => (Math.cos(one.turn - turn) > (best ? Math.cos(best.turn - turn) : 0.35) ? one : best), null)
    const arm = nearest?.stem ?? trunk, leaves = arms ? Math.min(Math.max((end.y - tall * 0.16) / arm[9].y, 0.3), 0.94) : stems.length ? Math.min(Math.max((end.y / s.high) * 1.25, 0.35), 1) : straight ? 0 : r.range(0.8, 1)
    const root = straight ? v(0, Math.max(end.y - (shelves ? 0.45 : 1.1), 0.5), 0) : along(arm, leaves)
    const far = end.distanceTo(root)
    // Limbs climb steeply first and then bend outwards.
    const limb = curve(root, end, shelves ? v(0, far * 0.03, 0) : v(-(end.x - root.x) * 0.2, far * 0.1, -(end.z - root.z) * 0.2), 9, far * 0.03, r)
    const thick = arms ? Math.min(s.trunk * 0.56, girth(leaves) * (nearest ? 0.78 : 1) * 0.7) : s.trunk * (column ? 0.22 : shelves ? 0.34 * (1.15 - lift) : 0.56)
    forms.slice(0, 3).forEach((g, l) => { if (l < 2 || !column) g.tube(l === 2 ? [limb[0], limb[4], limb[9]] : l === 1 ? limb.filter((_, i) => i % 3 === 0) : limb, (t) => thick * (1 - 0.8 * t), [8, 5, 3][l], 0.25) })
    for (let k = 0; k <= s.branches; k++) {
      const last = k === s.branches, t = last ? 0.97 : 0.3 + (0.62 * (k + r.next() * 0.6)) / s.branches
      const at = along(limb, t), side = turn + (last ? r.range(-0.2, 0.2) : (k % 2 ? 1 : -1) * r.range(0.45, 1.15))
      const goal = rim(side, Math.min(Math.max(at.y + r.range(-0.12, 0.34) * (shelves ? 1.1 : tall * (column ? 0.3 : 1)), s.clear + 0.3), s.high * 0.985), r.range(0.8, 1.02))
      const long = goal.distanceTo(at)
      const branch = curve(at, goal, v(0, long * r.range(0.02, 0.13), 0), 6, long * 0.05, r)
      forms[0].tube(branch, (u) => thick * 0.4 * (1 - 0.78 * u), 5, 0.5)
      forms[1].tube([branch[0], branch[3], branch[6]], (u) => thick * 0.4 * (1 - 0.78 * u), 3, 0.5)
      boughs.push({ from: along(branch, 0.35), to: goal, size: long })
      for (let w = 0; w < s.twigs; w++) {
        const u = 0.34 + (0.66 * (w + 0.9)) / s.twigs, foot = along(branch, u)
        const out = foot.clone().sub(middle(foot.y)).normalize()
        const go = goal.clone().sub(at).normalize().multiplyScalar(0.7).addScaledVector(out, 0.5).add(v(r.range(-0.8, 0.8), r.range(-0.35, 0.6) * (shelves ? 0.3 : 1), r.range(-0.8, 0.8))).normalize()
        const span = s.card * r.range(0.9, 1.5) * less(foot.y), to = foot.clone().addScaledVector(go, span)
        const twig = curve(foot, to, v(0, -span * 0.08, 0), 3)
        forms[0].tube(twig, (q) => thick * 0.12 * (1 - 0.7 * q), 3, 0.75)
        twigs.push({ from: foot, to, size: span })
      }
    }
  }

  /** A spray of leaves grown from a spot: the picture's foot sits there, its head points `way`. */
  const spray = (g: Growth, at: V, way: V, size: number, column_: number, even: number) => {
    // On a shelf they lie nearly flat.
    const side = (shelves ? v(r.range(-0.75, 0.75), 1, r.range(-0.75, 0.75)) : v(r.range(-1, 1), r.range(-0.35, 0.35), r.range(-1, 1))).cross(way).normalize()
    const face = way.clone().cross(side)
    const end = at.clone().addScaledVector(way, size * 0.55), m = middle(end.y)
    const from = v((end.x - m.x) / s.wide, (end.y - s.clear - tall * 0.5) / (tall * 0.5), (end.z - m.z) / s.wide)
    // Little sky comes in to the middle of the crown and to its underside.
    const shade = Math.min(1, 0.3 + 0.7 * Math.pow(Math.min(from.length(), 1), 1.8)) * (0.78 + 0.22 * Math.min(Math.max(from.y + 0.5, 0), 1))
    const round = from.clone().normalize().multiplyScalar(0.6).addScaledVector(way, 0.4)
    if (face.dot(round) < 0) face.negate()
    const n = round.addScaledVector(face, 0.75).normalize(), chance = 0.5 + (r.next() - 0.5) * even
    // Kept off its neighbours in the picture; never lower than people walk.
    const u0 = column_ / 3, v0 = s.sheet / 5
    const corner = (a: number, b: number) => {
      const p = at.clone().addScaledVector(side, a * size * 0.5).addScaledVector(way, b * size)
      p.y = Math.max(p.y, Math.min(s.clear * 0.64, 2.35) + (column ? -9 : 0))
      return g.point(p, n, u0 + (0.004 + 0.992 * (a * 0.5 + 0.5)) / 3, v0 + (0.004 + 0.992 * (1 - b)) / 5, 1, shade, 1, chance)
    }
    const a = corner(-1, 0), b = corner(1, 0), c = corner(1, 1), d = corner(-1, 1)
    g.idx.push(a, b, c, a, c, d)
  }
  const dress = (g: Growth, tips: Tip[], count: number, size: number, column_: () => number) => {
    for (const t of tips) for (let i = 0; i < count; i++) {
      const at = t.from.clone().lerp(t.to, 0.15 + (0.85 * (i + r.next())) / count)
      const go = t.to.clone().sub(t.from).normalize(), out = at.clone().sub(middle(at.y)).normalize()
      const way = go.multiplyScalar(0.55).addScaledVector(out, 0.45).add(v(r.range(-0.85, 0.85), r.range(-0.75, 0.5) * (shelves ? 0.3 : 1), r.range(-0.85, 0.85))).normalize()
      // The larger the piece, the less it may differ from the next one.
      spray(g, at, way, s.card * size * r.range(0.78, 1.2) * less(at.y), column_(), 1 / size)
    }
  }
  dress(forms[0], twigs, s.sprays, 1, () => (r.next() < 0.5 ? 0 : 1))
  dress(forms[1], twigs, Math.max(Math.round(s.sprays * 0.56), 1), 1.16, () => (r.next() < 0.6 ? 2 : 1))
  dress(forms[2], boughs, Math.max(Math.round(s.sprays * 0.8), 1), 1.6, () => 2)
  // Nearly as much leaf as before in a third of the pieces.
  const many = Math.max(Math.round(s.sprays * 0.8), 1), few = Math.max(Math.round(many / 3.4), 1)
  dress(forms[3], boughs, few, 1.6 * Math.sqrt(many / few) * 0.92, () => 2)

  // The square of earth in the pavement, with its iron edge.
  const flatPart = (x0: number, z0: number, x1: number, z1: number, y: number, shade: number) => {
    const up = v(0, 1, 0)
    const k = [v(x0, y, z0), v(x0, y, z1), v(x1, y, z1), v(x1, y, z0)].map((p) => forms.slice(0, 2).map((g) => g.point(p, up, p.x, p.z, 2, shade, 0)))
    forms.slice(0, 2).forEach((g, l) => g.idx.push(k[0][l], k[1][l], k[2][l], k[0][l], k[2][l], k[3][l]))
  }
  flatPart(-0.6, -0.6, 0.6, 0.6, 0.012, 1)
  for (const [a, b, c, d] of [[-0.66, -0.66, 0.66, -0.6], [-0.66, 0.6, 0.66, 0.66], [-0.66, -0.6, -0.6, 0.6], [0.6, -0.6, 0.66, 0.6]]) flatPart(a, b, c, d, 0.02, 0)
  return forms.map((g) => g.build())
}

export interface Planted { x: number; z: number; kind: number; turn: number; size: number; wide: number; chance: number }
/** What grows at a place in the records (x, z, kind, height if known), and how it stands. */
export function plant([x, z, sort, high]: number[], n: number, around: { wall: (x: number, z: number) => number; avenue: boolean; tag: number }): Planted {
  const r = dice(n + 501), room = around.wall(x, z), green = around.tag === 4 || around.tag === 5
  const chance = r.next()
  let kind: number
  if (sort === 2) kind = KINDS('cypress')[0]
  else if (sort === 5) kind = KINDS('magnolia')[0]
  else if (sort === 6) kind = KINDS('pine')[0]
  else if (sort === 7) kind = KINDS('oak')[0]
  else if (sort === 8) kind = KINDS('cedar')[0]
  else if (sort === 9) kind = KINDS('fir')[0]
  else if (sort === 10) kind = KINDS('column')[0]
  else if (sort === 11) kind = KINDS('old cedar')[0]
  else if (sort === 12) kind = KINDS('trousers')[0]
  else if (sort === 13) kind = KINDS('ahuehuete')[0]
  else if (sort === 14) kind = r.pick(CHESTNUTS)
  else if (green && r.chance(0.16)) kind = KINDS('oak')[0]
  else if (room >= 4 && (sort === 0 || around.avenue ? r.chance(0.86) : green && r.chance(0.45))) kind = r.pick(PLANES)
  else kind = r.chance(0.6) ? r.pick(ELMS) : r.pick(ACACIAS)
  const { spec } = SPECIES[kind]
  const size = Math.min(Math.max(high > 3 ? high / spec.high : r.range(0.84, 1.12), sort === 7 ? 0.3 : 0.72), (sort === 13 ? 26 : sort >= 10 ? 21 : 16.5) / spec.high) * (sort === 3 ? 0.62 : 1)
  // Away from the wall, out over the street; the model's long side is its own x.
  const e = 0.75, gx = around.wall(x + e, z) - around.wall(x - e, z), gz = around.wall(x, z + e) - around.wall(x, z - e)
  const turn = Math.hypot(gx, gz) > 0.3 && room < 9 ? Math.atan2(gz, gx) + r.range(-0.4, 0.4) : r.next() * Math.PI * 2
  // Nobody cuts a cedar back: its boughs lie over the roof beside it.
  const wide = Math.min(1, Math.max((room + 0.5) / ((spec.wide - spec.lean) * size), sort === 11 ? 0.8 : 0.3))
  // The ahuehuete is the colour of rust when the city is told of.
  return { x, z, kind, turn, size, wide, chance: sort === 13 ? 0.9 : chance }
}

/** So many trees within so many metres are a wood in part, and so many altogether. */
const WOOD = { reach: 20, from: 8, full: 14 } as const
/** How much farther off than it is a tree may be taken to be: in a wood each hides what the next one is made of. 1 along a street. */
export function crowd(list: ArrayLike<number>[]): number[] {
  const { reach, from, full } = WOOD, cells = new Cells<ArrayLike<number>>(reach)
  for (const t of list) cells.add(t[0], t[1], t)
  return list.map((t) => {
    let many = -1
    cells.each(t[0], t[1], (o) => { if (Math.hypot(o[0] - t[0], o[1] - t[1]) < reach) many++ })
    return 1 + 0.6 * THREE.MathUtils.smoothstep(many, from, full)
  })
}

const AVENUES = ['Paseo del Prado', 'Paseo de Recoletos', 'Paseo de la Castellana', 'Plaza de la Lealtad', 'Plaza de Cánovas del Castillo', 'Plaza de España', 'Calle de Alfonso XII', 'Plaza de la Independencia', 'Calle de Serrano', 'Plaza de Colón', 'Plaza de Oriente']

export function buildTrees(city: City, floor: Floor, light: Light) {
  const sheet = hung('look/leaves.avif')
  sheet.colorSpace = THREE.SRGBColorSpace
  sheet.flipY = false
  sheet.anisotropy = 4
  sheet.generateMipmaps = true
  sheet.minFilter = THREE.LinearMipmapLinearFilter

  // A crown of several stems has three times the leaves of a plane and hides most of them: it is simplified sooner.
  const kinds: Kind[] = SPECIES.map(({ name, spec, seed }) => ({ name, shapes: grow(seed, spec), until: spec.stems ? [26, 62, 190, 5000] : spec.close ? [20, 60, 190, 5000] : [38, 92, 230, 5000], shadow: 1 }))

  const avenue = new Set<string>()
  for (const s of city.town.streets) if (AVENUES.includes(city.town.names[s.n])) for (const [x, z] of s.c) avenue.add(`${Math.round(x / 40)},${Math.round(z / 40)}`)
  const onAvenue = (x: number, z: number) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (avenue.has(`${Math.round(x / 40) + i},${Math.round(z / 40) + j}`)) return true; return false }

  const list = city.town.trees
  const rows = new Float32Array(list.length * 12), of = new Uint32Array(list.length)
  const crowns: Crown[] = [], close = crowd(list)
  list.forEach((spot, i) => {
    const [x, z] = spot, y = floor.at(x, z), { tag } = floor
    const t = plant(spot, i, { wall: (a, b) => city.field.wall(a, b), avenue: onAvenue(x, z), tag }), { spec } = SPECIES[t.kind]
    rows.set([x, y, z, t.turn, t.size, t.chance, t.wide, tag === 2 || tag === 8 || tag === 12 ? 1 : 0, close[i], spec.bark === S.plane ? 1 : 0, spec.evergreen ? 1 : 0, spec.rusty ? 1 : 0], i * 12)
    of[i] = t.kind
    const over = spec.lean * t.size * t.wide
    crowns.push({ x: x + Math.cos(t.turn) * over, z: z + Math.sin(t.turn) * over, y: y + ((spec.high + spec.clear) / 2) * t.size, r: spec.wide * t.size * t.wide, seed: i, evergreen: !!spec.evergreen, high: spec.high * t.size, clear: spec.clear * t.size, chance: t.chance })
  })

  const paint = (view: View) => {
    const read = reader(view)
    const place = read(0), more = read(1), sort = flat(read(2))
    const own = attribute('own', 'vec4')
    const c = cos(place.w), s = sin(place.w)
    const turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
    const isPit = step(1.5, own.x), isLeaf = step(0.5, own.x).mul(float(1).sub(isPit))
    const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })
    const wide = vec3(mix(more.z, 1, isPit), 1, mix(more.z, 1, isPit))
    const stands = (before: boolean) => Fn(() => {
      const p = turned(positionGeometry.mul(mix(more.x, more.w, isPit)).mul(wide)).add(place.xyz).toVar()
      // The square of earth lies on the street, however that slopes.
      const lies = light.bake.ground(p.xz).sub(light.bake.ground(place.xz))
      p.y.addAssign(lies.mul(isPit))
      const blown = (time: Node) => {
        const gust = sin(time.mul(1.1).add(p.x.mul(0.11)).add(p.z.mul(0.07))).mul(0.5).add(0.6)
        const sway = vec3(sin(time.mul(1.7).add(place.x)), 0, cos(time.mul(1.3).add(place.z))).mul(0.05)
        const flutter = vec3(sin(time.mul(3.9).add(p.y.mul(2.1)).add(p.z.mul(1.7))), sin(time.mul(4.7).add(p.x.mul(2.3))), sin(time.mul(4.3).add(p.y.mul(1.9)))).mul(0.022)
        return p.add(sway.mul(own.z).add(flutter.mul(isLeaf)).mul(gust))
      }
      // Told where it was a picture ago, or the leaves would smear.
      if (before) positionPrevious.assign(blown(time.sub(deltaTime)))
      return blown(time)
    })()
    m.positionNode = stands(true)
    const face = normalize(varying(turned(normalGeometry)))
    const part = flat(own.x), shade = varying(own.y), seed = flat(more.y), chance = flat(own.w)
    const leaf = texture(sheet, uv())
    const far = positionWorld.sub(cameraPosition).length()
    // Small copies of the picture thin out: far away less is enough to count as leaf.
    // Broken up leaf by leaf, or whole boughs would close into one large leaf.
    const cells = far.lessThan(48).select(26, far.lessThan(92).select(17, 12)), spot = whole(uv().mul(vec2(3, 5)).mul(cells)).toVar()
    const bit = hash(spot), other = hash(spot.add(71.3))
    const broken = smoothstep(16, 60, far)
    m.maskNode = part.lessThan(0.5).or(part.greaterThan(1.5)).or(leaf.a.greaterThan(mix(float(0.5), bit.mul(0.62).add(0.16), broken)))
    const f = finding(() => {
      const colour = vec3(0.1).toVar(), rough = float(0.9).toVar(), slope = vec2(0).toVar(), crease = float(1).toVar(), glow = vec3(0).toVar()
      If(part.greaterThan(1.5), () => {
        colour.assign(mix(vec3(0.05, 0.047, 0.044), light.look.grain(S.sand, positionWorld.xz.div(1.3)).mul(vec3(0.13, 0.095, 0.065)).mul(noise(positionWorld.xz.mul(6)).mul(0.5).add(0.7)), shade))
        const fallen = strewn(light, positionWorld.xz)
        colour.assign(mix(colour, fallen.colour, fallen.cover.mul(shade)))
      }).ElseIf(part.greaterThan(0.5), () => {
        // Each tree is as far into autumn as it is, and no two sprays quite alike.
        const turned_ = saturate(seed.mul(1.25).sub(0.12).add(chance.sub(0.5).mul(0.42)).add(shade.sub(0.7).mul(0.3))).toVar()
        const green = vec3(0.34, 0.6, 0.3), gold = vec3(1.12, 0.98, 0.42), ochre = vec3(1.08, 0.74, 0.32), russet = vec3(0.88, 0.5, 0.26)
        const tone = mix(mix(mix(green, vec3(0.78, 0.88, 0.4), smoothstep(0.08, 0.34, turned_)), gold, smoothstep(0.32, 0.55, turned_)), mix(ochre, russet, smoothstep(0.86, 1, turned_)), smoothstep(0.68, 0.92, turned_))
        const ever = mix(vec3(0.5, 0.62, 0.5), vec3(0.72, 0.8, 0.6), chance), glossy = mix(mix(vec3(0.4, 0.42, 0.28), vec3(0.74, 0.66, 0.36), chance), vec3(1.35, 0.78, 0.4), smoothstep(0.7, 0.9, fract(chance.mul(5.3).add(other.mul(0.35)))).mul(0.75))
        // Needles that turn: their picture is as dark as that of a cypress.
        const needles = mix(vec3(0.95, 0.98, 0.5), vec3(3.1, 1.16, 0.5), smoothstep(0.3, 0.75, turned_.add(chance.sub(0.5).mul(0.3))))
        const own_ = leaf.rgb.mul(mix(1, bit.mul(0.95).add(0.5), broken)).mul(mix(mix(tone, needles, sort.w), mix(ever, glossy, sort.w), sort.z)).toVar()
        // Every leaf hangs its own way.
        slope.assign(vec2(bit, other).sub(0.5).mul(mix(0.5, 1.5, broken)))
        colour.assign(own_.mul(mix(0.78, 1.08, fract(chance.mul(7.7)))))
        // Turned away from the eye they would shine like the sky.
        rough.assign(mix(0.58, 0.88, sort.w))
        crease.assign(shade)
        // Sun that comes through from behind.
        const way = normalize(positionWorld.sub(cameraPosition))
        const through = pow(saturate(dot(way, light.bake.sun).mul(0.5).add(0.5)), 2).mul(saturate(dot(face, light.bake.sun).negate().mul(0.6).add(0.7)))
        glow.assign(own_.mul(own_.add(0.25)).mul(vec3(1.35, 1.15, 0.55)).mul(through).mul(light.bake.sunlit(positionWorld, 2)).mul(shade.mul(shade)).mul(mix(2.7, 0.7, sort.z)))
      }).Else(() => {
        const thick = float(1).sub(saturate(own.z.mul(2)))
        const at = vec2(uv().x.mul(2), uv().y.mul(1.15)), wide_ = vec2(uv().x, uv().y.mul(0.55).add(seed.mul(3)))
        If(sort.y.greaterThan(0.5), () => {
          // Planes shed their bark in pale plates.
          colour.assign(light.look.tint(S.plane, wide_).mul(vec3(0.5, 0.475, 0.42)).mul(noise(vec2(uv().x.mul(4), uv().y.mul(1.1)).add(seed.mul(9))).mul(0.4).add(0.68)))
          slope.assign(light.look.rough(S.plane, wide_).xy.mul(0.9))
        }).Else(() => {
          colour.assign(mix(vec3(1), light.look.grain(S.bark, at).dot(vec3(0.33)).mul(vec3(1.02, 1, 0.97)), 0.92).mul(mix(vec3(0.115, 0.096, 0.078), vec3(0.17, 0.152, 0.13), seed)))
          slope.assign(light.look.rough(S.bark, at).xy.mul(1.2))
        })
        // Green and damp near the ground; thin wood is darker.
        const foot = saturate(float(1).sub(uv().y.div(1.1))).mul(thick)
        colour.mulAssign(mix(vec3(1), vec3(0.62, 0.64, 0.5), foot.mul(0.75))).mulAssign(mix(0.55, 1, thick))
        crease.assign(mix(0.6, 1, thick))
      })
      return { colour, rough, slope, crease, glow }
    })
    light.dress(m, { albedo: f.colour, rough: f.rough, normal: bend(face, f.slope), face, crease: f.crease, glow: f.glow, shine: 0.03 })
    // Lighting a leaf costs more than placing it twice. Phones, which draw fewer of them, light them as they come.
    if (!small) depthsFirst(m, stands(false))
    return SPECIES.map(() => [m])
  }
  const herd = new Herd(kinds, rows, of, 3, (r) => {
    const a = r(0), b = r(1)
    return vec4(a.x, a.y.add(b.x.mul(7.5)), a.z, b.x.mul(9.5))
  }, paint, (r) => r(2).x)
  herd.group.name = 'trees'
  return { herd, crowns }
}

/** Where a crown hangs, for all that has to do with it: shade, leaves coming down, sounds. */
export interface Crown { x: number; z: number; y: number; r: number; seed: number; evergreen: boolean; high: number; clear: number; chance: number }

