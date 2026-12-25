/**
 * The pieces façades are made of. A point is not placed in metres but relative to the opening and the cell of wall it
 * sits in, so that one piece fits every width and storey height; the graphics card does the stretching.
 */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'

/** What a face is made of. */
export const P = { wall: 0, trim: 1, frame: 2, glass: 3, iron: 4, louvre: 5, slab: 6, door: 7, awning: 8, shop: 9, sign: 10, dark: 11, base: 12, blind: 13, leaf: 14, pot: 15, vent: 16, zinc: 17 }

/** Along the façade: share of half the opening, share of half the cell, metres. */
type X = [number, number, number]
/** Upwards: share of the opening's height, of the cell's height, of the sill, metres. */
type Y = [number, number, number, number]
/** Out of the wall: metres, share of the reveal's depth, of the balcony's reach. */
type Z = [number, number, number]

export const o = (a: number, m = 0): X => [a, 0, m]
export const c = (a: number, m = 0): X => [0, a, m]
/** Height over the sill as a share of the opening. */
export const h = (a: number, m = 0): Y => [a, 0, 1, m]
export const f = (a: number, m = 0): Y => [0, a, 0, m]
export const z = (m = 0, depth = 0, reach = 0): Z => [m, depth, reach]

export class Piece {
  private x: number[] = []
  private y: number[] = []
  private z: number[] = []
  private n: number[] = []
  private i: number[] = []

  point(px: X, py: Y, pz: Z, normal: number[], part: number, blind = 0) {
    this.x.push(...px); this.y.push(...py); this.z.push(...pz, part + blind * 100); this.n.push(...normal)
    return this.x.length / 3 - 1
  }
  quad(a: [X, Y, Z], b: [X, Y, Z], cc: [X, Y, Z], d: [X, Y, Z], normal: number[], part: number, blind = [0, 0, 0, 0]) {
    const k = [a, b, cc, d].map((p, j) => this.point(p[0], p[1], p[2], normal, part, blind[j]))
    this.i.push(k[0], k[1], k[2], k[0], k[2], k[3])
    return this
  }
  /** faces: f front, l left, r right, t top, b bottom, k back */
  box(x0: X, x1: X, y0: Y, y1: Y, z0: Z, z1: Z, part: number, faces = 'flrtb') {
    if (faces.includes('f')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], part)
    if (faces.includes('k')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], part)
    if (faces.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], part)
    if (faces.includes('r')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], part)
    if (faces.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], part)
    if (faces.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], part)
    return this
  }
  build() {
    const g = new THREE.BufferGeometry()
    const count = this.x.length / 3
    // Bounds and culling are done elsewhere; three wants a position all the same.
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.x), 3))
    g.setAttribute('high', new THREE.BufferAttribute(new Float32Array(this.y), 4))
    g.setAttribute('out', new THREE.BufferAttribute(new Float32Array(this.z), 4))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3))
    g.setIndex(new THREE.BufferAttribute(count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1))
    return g
  }
}

const L = o(-1), R = o(1), B = h(0), T = h(1)

/** The wall round an opening, and the sides of the hole. */
function hole(p: Piece, inside = P.wall) {
  p.quad([c(-1), f(0), z()], [L, f(0), z()], [L, f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.wall)
  p.quad([R, f(0), z()], [c(1), f(0), z()], [c(1), f(1), z()], [R, f(1), z()], [0, 0, 1], P.wall)
  p.quad([L, T, z()], [R, T, z()], [R, f(1), z()], [L, f(1), z()], [0, 0, 1], P.wall)
  p.quad([L, f(0), z()], [R, f(0), z()], [R, B, z()], [L, B, z()], [0, 0, 1], P.wall)
  const deep = z(0, -1)
  p.quad([L, B, z()], [L, B, deep], [L, T, deep], [L, T, z()], [1, 0, 0], inside)
  p.quad([R, B, deep], [R, B, z()], [R, T, z()], [R, T, deep], [-1, 0, 0], inside)
  p.quad([L, T, deep], [R, T, deep], [R, T, z()], [L, T, z()], [0, -1, 0], inside)
  p.quad([L, B, z()], [R, B, z()], [R, B, deep], [L, B, deep], [0, 1, 0], P.trim)
  return p
}

/** Two leaves with their bars, the glass, and a blind let down as far as the cell says. */
function window(p: Piece, fine: boolean, bars: number[], leaves = 2) {
  const back = z(0.02, -1), front = z(0.07, -1), w = 0.055
  const sides = fine ? 'flrtb' : 'f'
  p.quad([L, B, back], [R, B, back], [R, T, back], [L, T, back], [0, 0, 1], P.glass)
  p.box(L, o(-1, w), B, T, back, front, P.frame, fine ? 'fr' : 'f').box(o(1, -w), R, B, T, back, front, P.frame, fine ? 'fl' : 'f')
  p.box(L, R, h(1, -w), T, back, front, P.frame, fine ? 'fb' : 'f').box(L, R, B, h(0, w * 1.7), back, front, P.frame, fine ? 'ft' : 'f')
  for (let i = 1; i < leaves; i++) {
    const at = -1 + (2 * i) / leaves
    p.box(o(at, -w), o(at, w), B, T, back, z(0.085, -1), P.frame, sides)
  }
  for (const b of bars) p.box(L, R, h(b, -0.022), h(b, 0.022), back, z(0.06, -1), P.frame, fine ? 'ftb' : 'f')
  // The blind hangs from the lintel; its lower edge goes by the cell's own number.
  p.quad([o(-1, 0.02), T, z(0.12, -1)], [o(1, -0.02), T, z(0.12, -1)], [o(1, -0.02), T, z(0.12, -1)], [o(-1, 0.02), T, z(0.12, -1)], [0, 0, 1], P.blind, [1, 1, 0, 0])
}

/** Moulded stone round the opening. */
function surround(p: Piece, fine: boolean, crown: boolean) {
  const w = 0.17
  p.box(o(-1, -w), L, B, h(1, w), z(), z(0.05), P.trim, fine ? 'flrt' : 'f').box(R, o(1, w), B, h(1, w), z(), z(0.05), P.trim, fine ? 'flrt' : 'f')
  p.box(L, R, T, h(1, w), z(), z(0.05), P.trim, fine ? 'ftb' : 'f')
  if (fine) {
    p.box(o(-1, -w - 0.03), o(-1, -w + 0.04), B, h(1, w + 0.03), z(), z(0.085), P.trim, 'flr').box(o(1, w - 0.04), o(1, w + 0.03), B, h(1, w + 0.03), z(), z(0.085), P.trim, 'flr')
    p.box(o(-1, -w - 0.03), o(1, w + 0.03), h(1, w - 0.04), h(1, w + 0.03), z(), z(0.085), P.trim, 'ftblr')
  }
  if (crown) {
    p.box(o(-1, -w - 0.1), o(1, w + 0.1), h(1, w + 0.16), h(1, w + 0.25), z(), z(0.2), P.trim)
    p.box(o(-1, -w - 0.04), o(1, w + 0.04), h(1, w + 0.08), h(1, w + 0.16), z(), z(0.12), P.trim, 'flrb')
  }
}

/** Slab and iron railing; wide ones run from cell to cell. */
function balcony(p: Piece, fine: boolean, wide: boolean) {
  const l = wide ? c(-1) : o(-1, -0.28), r = wide ? c(1) : o(1, 0.28)
  const at = (t: number): X => [l[0] + (r[0] - l[0]) * t, l[1] + (r[1] - l[1]) * t, l[2] + (r[2] - l[2]) * t]
  const lip = z(0, 0, 1), high = 1.02
  p.box(l, r, h(0, -0.13), h(0, -0.01), z(), z(0.04, 0, 1), P.slab, wide ? 'ftb' : 'ftblr')
  if (fine) p.box([l[0], l[1], l[2] + 0.06], [r[0], r[1], r[2] - 0.06], h(0, -0.2), h(0, -0.13), z(), z(-0.05, 0, 1), P.slab, wide ? 'fb' : 'fblr')
  const rail = (y: number, t: number) => {
    p.box(l, r, h(0, y), h(0, y + t), z(-0.03, 0, 1), lip, P.iron, fine ? 'ftbk' : 'f')
    if (!wide && fine) p.box(l, at(0.012), h(0, y), h(0, y + t), z(), lip, P.iron, 'lrt').box(at(0.988), r, h(0, y), h(0, y + t), z(), lip, P.iron, 'lrt')
  }
  rail(high, 0.045); rail(0.09, 0.025)
  if (fine) rail(0.86, 0.018)
  const bars = fine ? (wide ? 22 : 17) : 9
  for (let i = 0; i <= bars; i++) {
    const t = i / bars, x = at(t), g = fine ? 0.009 : 0.013
    p.box([x[0], x[1], x[2] - g], [x[0], x[1], x[2] + g], h(0, 0), h(0, high), z(-0.024, 0, 1), z(-0.006, 0, 1), P.iron, fine ? 'flr' : 'f')
    if (fine && i < bars) {
      // Rings between the two upper rails, as on the old forged ones.
      const m = at(t + 0.5 / bars), k = 6, q = 0.042
      for (let a = 0; a < k; a++) {
        const u = (a / k) * Math.PI * 2, v = ((a + 1) / k) * Math.PI * 2, y = 0.94
        const pt = (an: number, rr: number): [X, Y, Z] => [[m[0], m[1], m[2] + Math.cos(an) * rr], h(0, y + Math.sin(an) * rr), z(-0.012, 0, 1)]
        p.quad(pt(u, q + 0.008), pt(v, q + 0.008), pt(v, q - 0.006), pt(u, q - 0.006), [0, 0, 1], P.iron)
      }
    }
  }
  if (!wide) {
    for (const e of [0, 1]) for (let i = 1; i < (fine ? 4 : 1); i++) {
      const x = at(e)
      p.box([x[0], x[1], x[2] - 0.009], [x[0], x[1], x[2] + 0.009], h(0, 0), h(0, high), z(-0.009, 0, i / 4), z(0.009, 0, i / 4), P.iron, 'flrk')
    }
  }
  if (fine) for (const t of [0.1, 0.9]) {
    // Scrolled brackets under the slab.
    const x = at(t)
    p.box([x[0], x[1], x[2] - 0.045], [x[0], x[1], x[2] + 0.045], h(0, -0.42), h(0, -0.13), z(), z(0.02, 0, 0.35), P.trim, 'flrb')
    p.box([x[0], x[1], x[2] - 0.045], [x[0], x[1], x[2] + 0.045], h(0, -0.27), h(0, -0.13), z(0, 0, 0.35), z(-0.05, 0, 0.8), P.trim, 'flrb')
  }
}

/** Slatted shutters folded back against the wall. */
function shutters(p: Piece, fine: boolean) {
  for (const s of [-1, 1]) {
    const a = o(s, s * 0.03), b = o(s * 1.52, s * 0.03)
    const [x0, x1] = s < 0 ? [b, a] : [a, b]
    p.box(x0, x1, h(0, 0.03), h(1, -0.02), z(0.01), z(0.055), P.louvre, fine ? 'flrtb' : 'f')
  }
}

/** A far façade is one flat piece; its windows are painted by the shader. */
const flatWall = () => new Piece().quad([c(-1), f(0), z()], [c(1), f(0), z()], [c(1), f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.wall).build()

const three = (make: (p: Piece, fine: boolean) => void) => [true, false].map((fine) => { const p = new Piece(); make(p, fine); return p.build() })

/** The order is that of `C` below. */
export const C = { blank: 0, french: 1, wide: 2, shutter: 3, stone: 4, modern: 5, shop: 6, door: 7, arcade: 8, bay: 9, crown: 10, belt: 11, gate: 12, grille: 13, simple: 14, plants: 15, toldo: 16, cool: 17, pipe: 18 }

export function pieces() {
  const far = flatWall()
  const lined = (make: (p: Piece, fine: boolean) => void) => [...three(make), far]
  const blank = new Piece().quad([c(-1), f(0), z()], [c(1), f(0), z()], [c(1), f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.wall).build()
  const crown = (p: Piece, fine: boolean) => {
    // The eaves: steps of moulding, blocks under the last one, a gutter.
    const steps: [number, number, number][] = fine ? [[-0.62, -0.5, 0.06], [-0.5, -0.36, 0.12], [-0.16, -0.06, 0.55], [-0.06, 0.06, 0.62], [0.06, 0.14, 0.68]] : [[-0.62, -0.36, 0.12], [-0.16, 0.14, 0.65]]
    for (const [a, b, d] of steps) p.box(c(-1), c(1), f(0, a), f(0, b), z(), z(d), P.trim, 'ftb')
    p.quad([c(-1), f(0, -0.36), z(0.05)], [c(1), f(0, -0.36), z(0.05)], [c(1), f(0, -0.16), z(0.05)], [c(-1), f(0, -0.16), z(0.05)], [0, 0, 1], P.trim)
    if (fine) for (let i = 0; i < 6; i++) p.box(c(-1 + (i + 0.3) / 3), c(-1 + (i + 0.7) / 3), f(0, -0.36), f(0, -0.16), z(), z(0.46), P.trim, 'flrb')
  }
  const belt = (p: Piece, fine: boolean) => {
    p.box(c(-1), c(1), f(0, -0.12), f(0, 0.1), z(), z(0.11), P.trim, 'ftb')
    if (fine) p.box(c(-1), c(1), f(0, 0.1), f(0, 0.17), z(), z(0.17), P.trim, 'ftb')
  }
  const shop = (p: Piece, fine: boolean) => {
    hole(p, P.dark)
    p.quad([L, B, z(0.02, -1)], [R, B, z(0.02, -1)], [R, T, z(0.02, -1)], [L, T, z(0.02, -1)], [0, 0, 1], P.shop)
    const w = 0.05, back = z(0.02, -1), front = z(0.08, -1)
    p.box(L, o(-1, w), B, T, back, front, P.frame, 'fr').box(o(1, -w), R, B, T, back, front, P.frame, 'fl').box(L, R, B, h(0, 0.28), back, z(0.1, -1), P.base, 'ft').box(L, R, h(0.8, -0.03), h(0.8, 0.03), back, front, P.frame, 'ftb')
    for (const a of [-0.33, 0.33]) p.box(o(a, -0.03), o(a, 0.03), B, T, back, front, P.frame, fine ? 'flr' : 'f')
    // The board with the name.
    p.box(o(-1, -0.12), o(1, 0.12), h(1, 0.04), h(1, 0.62), z(), z(0.09), P.sign, 'ftblr')
  }
  const door = (p: Piece, fine: boolean) => {
    hole(p, P.trim)
    surround(p, fine, true)
    const back = z(0.02, -1)
    p.quad([L, B, back], [R, B, back], [R, h(0.76), back], [L, h(0.76), back], [0, 0, 1], P.door)
    p.quad([L, h(0.76), back], [R, h(0.76), back], [R, T, back], [L, T, back], [0, 0, 1], P.glass)
    p.box(L, R, h(0.76, -0.04), h(0.76, 0.04), back, z(0.1, -1), P.door, 'ftb').box(o(0, -0.025), o(0, 0.025), B, h(0.76), back, z(0.07, -1), P.door, 'flr')
    if (fine) {
      for (const s of [-1, 1]) for (const [a, b] of [[0.04, 0.2], [0.24, 0.5], [0.54, 0.72]]) p.box(o(s < 0 ? -0.86 : 0.14), o(s < 0 ? -0.14 : 0.86), h(a), h(b), back, z(0.055, -1), P.door, 'flrtb')
      for (let i = 1; i < 12; i++) p.box(o(-1 + i / 6, -0.008), o(-1 + i / 6, 0.008), h(0.78), T, back, z(0.06, -1), P.iron, 'flr')
    }
  }
  const arcade = (p: Piece, fine: boolean) => {
    // Granite pillars and flat lintels, a deep walk behind.
    hole(p, P.dark)
    p.quad([L, B, z(0, -1)], [R, B, z(0, -1)], [R, T, z(0, -1)], [L, T, z(0, -1)], [0, 0, 1], P.shop)
    for (const s of [-1, 1]) p.box(s < 0 ? c(-1) : o(1, -0.02), s < 0 ? o(-1, 0.02) : c(1), f(0), h(1), z(), z(0.06), P.base, 'flr')
    p.box(c(-1), c(1), h(1, 0), h(1, 0.3), z(), z(0.12), P.trim, 'ftb')
    void fine
  }
  const bay = (p: Piece, fine: boolean) => {
    // The glazed bay of white wood that hangs before the wall.
    p.quad([c(-1), f(0), z()], [c(1), f(0), z()], [c(1), f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.wall)
    const l = o(-1, -0.25), r = o(1, 0.25), d = z(0, 0, 1.25), w = 0.05
    p.box(l, r, f(0, 0.02), f(0, 0.2), z(), z(0.05, 0, 1.25), P.frame).box(l, r, f(1, -0.28), f(1, 0.01), z(), z(0.07, 0, 1.25), P.frame)
    p.box(o(-1, -0.22), o(1, 0.22), f(0, 0.2), f(1, -0.28), z(), z(-0.03, 0, 1.25), P.glass, 'flr')
    p.box(o(-1, -0.23), o(1, 0.23), f(0, 0.2), f(0, 0.75), z(), z(-0.01, 0, 1.25), P.frame, 'flr')
    for (const y of [0.75, 1.9]) p.box(l, r, f(0, y), f(0, y + 0.05), z(-0.05, 0, 1.25), d, P.frame, 'ftb')
    const n = 6
    for (let i = 0; i <= n; i++) {
      const t = i / n, x: X = [-1 + 2 * t, 0, -0.25 + 0.5 * t]
      p.box([x[0], 0, x[2] - w / 2], [x[0], 0, x[2] + w / 2], f(0, 0.2), f(1, -0.28), z(-0.05, 0, 1.25), d, P.frame, fine ? 'flr' : 'f')
    }
    for (const s of [l, r]) p.box([s[0], 0, s[2] - 0.02], [s[0], 0, s[2] + 0.02], f(0, 0.2), f(1, -0.28), z(-0.03, 0, 0.62), z(0.03, 0, 0.62), P.frame, 'flr')
  }
  /** Pots along the rail, green spilling over them. */
  const plants = (p: Piece, fine: boolean) => {
    const r = dice(41)
    for (const t of [-0.82, -0.3, 0.22, 0.74]) {
      if (t === -0.3) continue
      p.box(o(t, -0.15), o(t, 0.15), h(0, 0.72), h(0, 0.92), z(0, 0, 1), z(0.17, 0, 1), P.pot, fine ? 'flrb' : 'f')
      for (let i = 0; i < (fine ? 46 : 12); i++) {
        const a = r.next() * 6.283, d = Math.sqrt(r.next()), x = Math.cos(a) * d * 0.27, deep = 0.08 + Math.sin(a) * d * 0.17, hang = r.next() ** 2
        const y = 0.95 + (1 - d) * 0.2 * r.next() - hang * d * 0.55, s = (fine ? 0.055 : 0.11) * r.range(0.7, 1.3), q = r.next() * 6.283, n = [x * 1.6, 0.55 - hang * 0.4, 0.75]
        const at = (u: number, w: number): [X, Y, Z] => [o(t, x + (Math.cos(q) * u - Math.sin(q) * w) * s), h(0, y + (Math.sin(q) * u + Math.cos(q) * w) * s), z(deep + (hang > 0.3 ? 0.1 : 0) + u * s * 0.5, 0, 1)]
        p.quad(at(-1, 0), at(0, -0.6), at(1, 0), at(0, 0.6), n, P.leaf)
      }
    }
  }
  /** A sunblind let out over the balcony, with a loose hem. */
  const toldo = (p: Piece) => {
    const l = o(-1, -0.2), r = o(1, 0.2), top = h(1, 0.1), low = h(1, -0.62), hem = h(1, -0.82), out = z(0.2, 0, 1), wall = z(0.05)
    p.quad([l, low, out], [r, low, out], [r, top, wall], [l, top, wall], [0, 0.8, 0.6], P.awning)
    p.quad([r, low, out], [l, low, out], [l, top, wall], [r, top, wall], [0, -0.8, -0.6], P.awning)
    p.quad([l, hem, out], [r, hem, out], [r, low, out], [l, low, out], [0, 0, 1], P.awning)
    p.quad([r, hem, out], [l, hem, out], [l, low, out], [r, low, out], [0, 0, -1], P.awning)
    p.box(o(-1, -0.2), o(1, 0.2), h(1, 0.06), h(1, 0.2), z(), z(0.13), P.awning, 'ftblr')
  }
  /** The outside half of a cooler on its brackets. */
  const cool = (p: Piece, fine: boolean) => {
    p.box(c(1, -0.38), c(1, 0.38), h(1, -0.62), h(1, -0.08), z(0.05), z(0.33), P.vent, 'flrtb')
    if (fine) for (const x of [-0.3, 0.26]) p.box(c(1, x), c(1, x + 0.04), h(1, -0.67), h(1, -0.62), z(), z(0.36), P.iron, 'flrb')
  }
  const pipe = (p: Piece, fine: boolean) => {
    const n = fine ? 7 : 4, r = 0.048
    for (let i = 0; i < n; i++) {
      const u = Math.PI * (i / n), w = Math.PI * ((i + 1) / n), m = (u + w) / 2
      const pt = (a: number, y: Y): [X, Y, Z] => [c(-1, 0.17 + Math.cos(a) * r), y, z(0.06 + Math.sin(a) * r)]
      p.quad(pt(u, f(0)), pt(u, f(1, -0.4)), pt(w, f(1, -0.4)), pt(w, f(0)), [Math.cos(m), 0, Math.sin(m)], P.zinc)
    }
    p.box(c(-1, 0.09), c(-1, 0.25), f(1, -0.5), f(1, -0.25), z(), z(0.16), P.zinc, 'flrb')
    if (fine) for (let i = 1; i < 9; i++) p.box(c(-1, 0.105), c(-1, 0.235), f(i / 9, 0), f(i / 9, 0.05), z(), z(0.122), P.zinc, 'flrtb')
  }
  // A way through the house: the opening alone, framed in granite.
  const gate = new Piece()
  hole(gate, P.base)
  for (const s of [-1, 1]) gate.box(s < 0 ? o(-1, -0.42) : o(1), s < 0 ? o(-1) : o(1, 0.42), f(0), h(1, 0.42), z(), z(0.09), P.base, 'flrt')
  gate.box(o(-1), o(1), h(1), h(1, 0.42), z(), z(0.09), P.base, 'ftb').box(o(0, -0.28), o(0, 0.28), h(1, -0.04), h(1, 0.52), z(), z(0.17), P.base, 'flrtb')
  const through = gate.build()
  const list: [string, (THREE.BufferGeometry | null)[]][] = [
    ['blank', [blank, blank, far]],
    ['french', lined((p, q) => { hole(p); window(p, q, q ? [0.33, 0.74] : [0.74]); surround(p, q, true); balcony(p, q, false) })],
    ['wide', lined((p, q) => { hole(p); window(p, q, q ? [0.33, 0.74] : [0.74]); surround(p, q, true); balcony(p, q, true) })],
    ['shutter', lined((p, q) => { hole(p); window(p, q, q ? [0.5] : []); balcony(p, q, false); shutters(p, q) })],
    ['stone', lined((p, q) => { hole(p, P.trim); window(p, q, [0.72], 2); surround(p, q, false); p.box(o(-1, -0.2), o(1, 0.2), h(0, -0.14), h(0, 0), z(), z(0.16), P.trim, 'ftblr') })],
    ['modern', lined((p, q) => { hole(p); window(p, q, [], 3); p.box(o(-1, -0.03), o(1, 0.03), h(0, -0.06), h(0, 0), z(), z(0.05), P.trim, 'ftb') })],
    ['shop', lined(shop)],
    ['door', lined(door)],
    ['arcade', lined(arcade)],
    ['bay', lined(bay)],
    ['crown', [...three(crown), three(crown)[1]]],
    ['belt', [...three(belt), null]],
    ['gate', [through, through, through]],
    ['grille', lined((p, q) => {
      hole(p, P.trim); window(p, q, [0.72], 2); surround(p, q, false); p.box(o(-1, -0.2), o(1, 0.2), h(0, -0.14), h(0, 0), z(), z(0.16), P.trim, 'ftblr')
      for (let i = 0; i <= 8; i++) p.box(o(-0.96 + i * 0.24, -0.009), o(-0.96 + i * 0.24, 0.009), h(0, 0.02), h(1, 0.02), z(0.07), z(0.088), P.iron, q ? 'flr' : 'f')
      for (const y of [0.06, 0.36, 0.66, 0.95]) p.box(o(-1, -0.06), o(1, 0.06), h(y, -0.014), h(y, 0.014), z(0.062), z(0.08), P.iron, q ? 'ftb' : 'f')
    })],
    ['simple', lined((p, q) => { hole(p, P.trim); window(p, q, q ? [0.5] : []); p.box(o(-1, -0.12), L, B, h(1, 0.12), z(), z(0.025), P.trim, 'fl').box(R, o(1, 0.12), B, h(1, 0.12), z(), z(0.025), P.trim, 'fr').box(L, R, T, h(1, 0.12), z(), z(0.025), P.trim, 'ft'); balcony(p, q, false) })],
    ['plants', [...three(plants), null]],
    ['toldo', [...three(toldo), null]],
    ['cool', [...three(cool), null]],
    ['pipe', [...three(pipe), null]],
  ]
  return list
}
