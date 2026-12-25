/**
 * The pieces façades are made of. A point is not placed in metres but relative to the opening and the cell of wall it
 * sits in, so that one piece fits every width and storey height; the graphics card does the stretching.
 */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'

/** What a face is made of. */
export const P = { wall: 0, trim: 1, frame: 2, glass: 3, iron: 4, louvre: 5, slab: 6, door: 7, awning: 8, shop: 9, sign: 10, dark: 11, base: 12, blind: 13, leaf: 14, pot: 15, vent: 16, zinc: 17, metal: 18, tinted: 19, clear: 20, clad: 21, blade: 22, note: 23, roller: 24, bulb: 25, wire: 26, canvas: 27 }
/** Corners that depend on the cell: a blind's lower edge, or a face only cells with (solid) or without (open) a closed rail have. */
export const ONLY = { always: 0, blind: 1, solid: 2, open: 3, low: 4 }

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
  /** One of ONLY, for the faces to come. */
  only = 0

  point(px: X, py: Y, pz: Z, normal: number[], part: number, only = this.only) {
    this.x.push(...px); this.y.push(...py); this.z.push(...pz, part + only * 100); this.n.push(...normal)
    return this.x.length / 3 - 1
  }
  quad(a: [X, Y, Z], b: [X, Y, Z], cc: [X, Y, Z], d: [X, Y, Z], normal: number[], part: number, only?: number[]) {
    const k = [a, b, cc, d].map((p, j) => this.point(p[0], p[1], p[2], normal, part, only?.[j]))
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
  p.quad([o(-1, 0.02), T, z(0.12, -1)], [o(1, -0.02), T, z(0.12, -1)], [o(1, -0.02), T, z(0.12, -1)], [o(-1, 0.02), T, z(0.12, -1)], [0, 0, 1], P.blind, [ONLY.blind, ONLY.blind, 0, 0])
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
export const C = { blank: 0, french: 1, wide: 2, shutter: 3, stone: 4, modern: 5, shop: 6, door: 7, arcade: 8, bay: 9, crown: 10, belt: 11, gate: 12, grille: 13, simple: 14, plants: 15, toldo: 16, cool: 17, pipe: 18, loggia: 19, closed: 20, terrace: 21, glassy: 22, ribbon: 23, curtain: 24, panel: 25, attic: 26, fins: 27, coping: 28, lobby: 29, pane: 30, entry: 31, board: 32, roller: 33, blade: 34, lamp: 35, note: 36, cable: 37, canopy: 38 }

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
  /** Pillars of old fronts, with a foot and a head. */
  const pillars = (p: Piece, fine: boolean) => {
    p.only = ONLY.solid
    for (const e of [-1, 1]) {
      const at = (m: number, q: number): [X, X] => (e < 0 ? [o(-1, -q), o(-1, -m)] : [o(1, m), o(1, q)])
      p.box(...at(0.05, 0.23), f(0), h(1, 0.06), z(), z(0.06), P.clad, 'flr')
      if (fine) p.box(...at(0.03, 0.26), f(0), h(0, 0.24), z(), z(0.085), P.clad, 'flrt').box(...at(0.03, 0.26), h(1, -0.1), h(1, 0.06), z(), z(0.1), P.clad, 'flrb')
    }
    p.only = 0
  }
  /** A pane between x0 and x1: over a low wall with panels in old fronts, down to the ground between thin bars in later ones. */
  const display = (p: Piece, fine: boolean, x0: X, x1: X, at: (m: number) => Z) => {
    const inner = (x: X, m: number): X => [x[0], x[1], x[2] + m], mid: X = [(x0[0] + x1[0]) / 2, 0, (x0[2] + x1[2]) / 2]
    p.quad([x0, B, at(0.02)], [x1, B, at(0.02)], [x1, T, at(0.02)], [x0, T, at(0.02)], [0, 0, 1], P.shop)
    p.only = ONLY.solid
    p.box(x0, x1, B, h(0, 0.52), at(0.02), at(0.14), P.clad, 'ft').box(x0, x1, h(0, 0.52), h(0, 0.57), at(0.02), at(0.18), P.frame, fine ? 'ftb' : 'f')
    p.box(x0, inner(x0, 0.06), h(0, 0.55), T, at(0.02), at(0.09), P.frame, 'fr').box(inner(x1, -0.06), x1, h(0, 0.55), T, at(0.02), at(0.09), P.frame, 'fl').box(x0, x1, h(1, -0.07), T, at(0.02), at(0.09), P.frame, 'fb')
    p.box(x0, x1, h(0.8, -0.025), h(0.8, 0.025), at(0.02), at(0.08), P.frame, fine ? 'ftb' : 'f').box(inner(mid, -0.025), inner(mid, 0.025), h(0, 0.55), T, at(0.02), at(0.08), P.frame, fine ? 'flr' : 'f')
    if (fine) p.box(inner(x0, 0.12), inner(x1, -0.12), h(0, 0.12), h(0, 0.42), at(0.13), at(0.155), P.clad, 'flrtb')
    p.only = ONLY.open
    p.box(x0, x1, B, h(0, 0.09), at(0.02), at(0.07), P.frame, 'ft').box(x0, inner(x0, 0.03), B, T, at(0.02), at(0.07), P.frame, 'fr').box(inner(x1, -0.03), x1, B, T, at(0.02), at(0.07), P.frame, 'fl').box(x0, x1, h(1, -0.04), T, at(0.02), at(0.07), P.frame, fine ? 'fb' : 'f')
    p.box(inner(mid, -0.012), inner(mid, 0.012), B, T, at(0.02), at(0.05), P.frame, fine ? 'flr' : 'f')
    p.only = 0
  }
  const deep = (m: number) => z(m, -1)
  const shop = (p: Piece, fine: boolean) => { hole(p, P.clad); pillars(p, fine); display(p, fine, L, R, deep) }
  /** The bay with the door: it stands back in a little porch, a pane beside it. */
  const entry = (p: Piece, fine: boolean) => {
    hole(p, P.clad); pillars(p, fine)
    const side = o(-1, 1.16), post = o(-1, 1.22), near = (m: number) => z(m - 0.24)
    display(p, fine, post, R, near)
    p.box(side, post, B, T, deep(0), near(0.08), P.clad, 'fl')
    // Two metres of glass in a frame, a pane over it, a bar to pull at, a worn stone to step on.
    p.quad([L, B, deep(0.02)], [side, B, deep(0.02)], [side, T, deep(0.02)], [L, T, deep(0.02)], [0, 0, 1], P.shop)
    p.box(L, o(-1, 0.05), B, T, deep(0.02), deep(0.1), P.frame, 'fr').box(o(-1, 1.11), side, B, T, deep(0.02), deep(0.1), P.frame, 'fl').box(L, side, h(0, 2.12), h(0, 2.2), deep(0.02), deep(0.1), P.frame, 'ftb').box(L, side, h(1, -0.05), T, deep(0.02), deep(0.1), P.frame, 'fb')
    p.box(o(-1, 0.07), o(-1, 0.15), B, h(0, 2.1), deep(0.02), deep(0.075), P.frame, 'flr').box(o(-1, 1.01), o(-1, 1.09), B, h(0, 2.1), deep(0.02), deep(0.075), P.frame, 'flr').box(o(-1, 0.07), o(-1, 1.09), B, h(0, 0.16), deep(0.02), deep(0.075), P.frame, 'ft').box(o(-1, 0.07), o(-1, 1.09), h(0, 2.02), h(0, 2.1), deep(0.02), deep(0.075), P.frame, 'fb')
    if (fine) p.box(o(-1, 0.93), o(-1, 0.96), h(0, 0.75), h(0, 1.55), deep(0.13), deep(0.16), P.metal, 'flrtb').box(o(-1, 0.93), o(-1, 0.96), h(0, 0.82), h(0, 0.86), deep(0.07), deep(0.13), P.metal, 'lrtb').box(o(-1, 0.93), o(-1, 0.96), h(0, 1.44), h(0, 1.48), deep(0.07), deep(0.13), P.metal, 'lrtb')
    p.box(L, side, f(0), h(0, 0.03), z(-0.03), z(0.05), P.base, 'ftlr')
  }
  /** The board with the name over all bays of a shop; old ones under a moulding. */
  const board = (p: Piece, fine: boolean) => {
    p.box(L, R, B, T, z(), z(0, 1), P.sign, 'flrtb')
    p.only = ONLY.solid
    p.box(o(-1, -0.06), o(1, 0.06), T, h(1, 0.06), z(), z(0.13), P.clad, 'flrtb').box(o(-1, -0.06), o(1, 0.06), h(0, -0.05), h(0, 0.005), z(), z(0.11), P.clad, 'flrtb')
    if (fine) p.box(o(-1, -0.1), o(1, 0.1), h(1, 0.06), h(1, 0.11), z(), z(0.2), P.clad, 'flrtb')
    p.only = 0
  }
  const roller = (p: Piece, fine: boolean) => {
    p.quad([L, B, deep(0)], [R, B, deep(0)], [R, T, deep(0)], [L, T, deep(0)], [0, 0, 1], P.roller).box(L, R, B, h(0, 0.07), deep(-0.01), deep(0.03), P.metal, 'ftb')
    if (fine) for (const e of [-1, 1]) p.box(o(e, e < 0 ? 0 : -0.05), o(e, e < 0 ? 0.05 : 0), B, T, deep(-0.02), deep(0.05), P.metal, 'flr')
  }
  /** Hung out over the pavement, to be read from along the street: a disc or a box. */
  const blade = (p: Piece, fine: boolean) => {
    const n = fine ? 28 : 12, mid = 0.45, size = 0.31, thin = 0.045
    p.only = ONLY.solid
    const pt = (a: number, x: number, k = 1): [X, Y, Z] => [o(0, x), h(0.5 + Math.sin(a) * 0.5 * k), z(mid + Math.cos(a) * size * k)]
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, m = (a + b) / 2
      p.quad(pt(a, thin), pt(a, thin, 0), pt(b, thin, 0), pt(b, thin), [1, 0, 0], P.blade).quad(pt(b, -thin), pt(b, -thin, 0), pt(a, -thin, 0), pt(a, -thin), [-1, 0, 0], P.blade)
      p.quad(pt(a, -thin), pt(a, thin), pt(b, thin), pt(b, -thin), [0, Math.sin(m), Math.cos(m)], P.metal)
    }
    p.box(o(0, -0.012), o(0, 0.012), h(0.5, -0.02), h(0.5, 0.02), z(), z(0.16), P.iron, 'lrtb').box(o(0, -0.05), o(0, 0.05), h(0.5, -0.09), h(0.5, 0.09), z(), z(0.02), P.iron, 'flrtb')
    p.only = ONLY.open
    p.box(o(0, -0.06), o(0, 0.06), B, T, z(0.14), z(0, 0, 1), P.blade, 'lr').box(o(0, -0.062), o(0, 0.062), B, T, z(0.138), z(0.002, 0, 1), P.metal, 'fktb')
    for (const y of [0.12, 0.88]) p.box(o(0, -0.02), o(0, 0.02), h(y, -0.02), h(y, 0.02), z(), z(0.14), P.iron, 'lrtb').box(o(0, -0.06), o(0, 0.06), h(y, -0.06), h(y, 0.06), z(), z(0.015), P.iron, 'flrtb')
    p.only = 0
  }
  /** Two little lamps on bent arms over a board. */
  const lamp = (p: Piece, fine: boolean) => {
    for (const x of [-0.5, 0.5]) {
      const at = (m: number) => c(x, m), k = fine ? 10 : 6
      p.box(at(-0.009), at(0.009), f(0, 0.16), f(0, 0.178), z(), z(0.42), P.iron, 'lrtb').box(at(-0.009), at(0.009), f(0, 0.09), f(0, 0.178), z(0.402), z(0.42), P.iron, 'flrk').box(at(-0.04), at(0.04), f(0, 0.12), f(0, 0.22), z(), z(0.015), P.iron, 'flrtb')
      for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2, b = ((i + 1) / k) * Math.PI * 2, m = (a + b) / 2
        const pt = (u: number, r: number, y: number): [X, Y, Z] => [at(Math.cos(u) * r), f(0, y), z(0.411 + Math.sin(u) * r)]
        p.quad(pt(a, 0.1, -0.01), pt(a, 0.03, 0.095), pt(b, 0.03, 0.095), pt(b, 0.1, -0.01), [Math.cos(m) * 0.8, 0.6, Math.sin(m) * 0.8], P.iron)
        p.quad(pt(a, 0.085, 0), pt(b, 0.085, 0), pt(b, 0, 0), pt(a, 0, 0), [0, -1, 0], P.bulb)
      }
    }
  }
  /** A card, a plate, a hatch: whatever is flat and screwed to a wall or tied to a rail. */
  const note = (p: Piece) => { p.box(L, R, B, T, z(-0.005, 0, 1), z(0.016, 0, 1), P.note, 'f').box(L, R, B, T, z(-0.005, 0, 1), z(0.0155, 0, 1), P.trim, 'flrtb') }
  const cable = (p: Piece, fine: boolean) => {
    const n = fine ? 6 : 2
    for (const [y, d, sag] of [[0, 0.03, 0.05], [0.035, 0.022, 0.02], [-0.03, 0.03, 0.085]]) for (let i = 0; i < n; i++) {
      const pt = (t: number, up: number): [X, Y, Z] => [c(-1 + 2 * t), f(0, y - sag * 4 * t * (1 - t) + up), z(d)]
      p.quad(pt(i / n, -0.008), pt((i + 1) / n, -0.008), pt((i + 1) / n, 0.008), pt(i / n, 0.008), [0, 0.3, 0.95], P.wire)
    }
    p.only = ONLY.solid
    p.box(c(0.1, -0.1), c(0.1, 0.1), f(0, -0.12), f(0, 0.05), z(), z(0.085), P.trim, 'flrtb').box(c(0.1, -0.012), c(0.1, 0.012), f(0, -0.55), f(0, -0.12), z(), z(0.024), P.wire, 'flr')
    p.only = 0
  }
  /** Cloth let out over the pavement, its hem cut in waves. */
  const canopy = (p: Piece, fine: boolean) => {
    // It rolls out from under the board: nothing of it may stand before the name of the shop.
    const low = h(0, -0.52), out = z(0, 0, 1), waves = fine ? 22 : 1
    p.quad([L, low, out], [R, low, out], [R, h(0, -0.12), z(0.1)], [L, h(0, -0.12), z(0.1)], [0, 0.85, 0.5], P.canvas).quad([R, h(0, -0.525), out], [L, h(0, -0.525), out], [L, h(0, -0.125), z(0.1)], [R, h(0, -0.125), z(0.1)], [0, -0.85, -0.5], P.canvas)
    for (let i = 0; i < waves; i++) for (const s of [0, 1, 2, 3]) {
      const t = (k: number) => o(-1 + (2 * (i + k / 4)) / waves), y = (k: number) => h(0, -0.66 - (fine ? Math.sin((k / 4) * Math.PI) * 0.06 : 0.03))
      if (waves === 1 && s) continue
      const e = waves === 1 ? 4 : s + 1
      p.quad([t(s), y(s), out], [t(e), y(e), out], [t(e), low, out], [t(s), low, out], [0, 0, 1], P.canvas).quad([t(e), y(e), out], [t(s), y(s), out], [t(s), low, out], [t(e), low, out], [0, 0, -1], P.canvas)
    }
    if (fine) for (const s of [-1, 1]) p.quad([o(s, 0), low, out], [o(s, 0), h(0, -0.56), out], [o(s, 0), h(0, -0.24), z(0.05)], [o(s, 0), h(0, -0.2), z(0.05)], [s, 0, 0], P.iron)
    p.box(L, R, h(0, -0.14), h(0, -0.02), z(0.05), z(0.17), P.canvas, 'flrtb')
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
    // Granite pillars and flat lintels, a deep walk behind; the fronts of its shops are painted on its wall (see facade.ts).
    hole(p, P.base)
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
  /** A sliding door of two leaves and a window beside it, at the back of a terrace: from the floor, y0 to y1. */
  const slider = (p: Piece, fine: boolean, x0: X, x1: X, y1: number, at: (m: number) => Z) => {
    const mid: X = [(x0[0] + x1[0]) / 2, 0, (x0[2] + x1[2]) / 2], w = 0.05
    p.quad([x0, h(0, 0.02), at(0.02)], [x1, h(0, 0.02), at(0.02)], [x1, h(0, y1), at(0.02)], [x0, h(0, y1), at(0.02)], [0, 0, 1], P.glass)
    for (const x of [x0, mid, x1]) p.box([x[0], 0, x[2] - w], [x[0], 0, x[2] + w], h(0, 0.02), h(0, y1), at(0.02), at(x === mid ? 0.09 : 0.07), P.frame, fine ? 'flr' : 'f')
    p.box(x0, x1, h(0, y1 - w), h(0, y1 + w), at(0.02), at(0.07), P.frame, fine ? 'ftb' : 'f').box(x0, x1, h(0, 0), h(0, 0.09), at(0.02), at(0.07), P.frame, fine ? 'ft' : 'f')
    p.quad([x0, h(0, y1), at(0.11)], [x1, h(0, y1), at(0.11)], [x1, h(0, y1), at(0.11)], [x0, h(0, y1), at(0.11)], [0, 0, 1], P.blind, [ONLY.low, ONLY.low, 0, 0])
    p.box(x0, x1, h(0, y1), h(0, y1 + 0.2), at(0), at(0.13), P.frame, fine ? 'fb' : 'f')
  }
  /** A rail of plain uprights, or a low wall with a coping: which of them the cell says. */
  const rail = (p: Piece, fine: boolean, l: X, r: X, at: (m: number) => Z) => {
    p.only = ONLY.solid
    p.box(l, r, h(0, -0.04), h(0, 0.92), at(-0.12), at(0), P.wall, 'fk').box(l, r, h(0, 0.92), h(0, 0.98), at(-0.15), at(0.03), P.trim, 'ftbk')
    p.only = ONLY.open
    p.box(l, r, h(0, 1.0), h(0, 1.05), at(-0.07), at(-0.02), P.metal, fine ? 'ftbk' : 'f').box(l, r, h(0, 0.08), h(0, 0.11), at(-0.055), at(-0.035), P.metal, fine ? 'ftbk' : 'f')
    const n = fine ? 26 : 11, g = fine ? 0.008 : 0.013
    for (let i = 0; i <= n; i++) { const t = i / n, x: X = [l[0] + (r[0] - l[0]) * t, l[1] + (r[1] - l[1]) * t, l[2] + (r[2] - l[2]) * t]; p.box([x[0], x[1], x[2] - g], [x[0], x[1], x[2] + g], h(0, 0.1), h(0, 1), at(-0.053), at(-0.037), P.metal, fine ? 'flr' : 'f') }
    p.only = 0
  }
  const back = (m: number) => z(m, -1), front = (m: number) => z(m), over = (m: number) => z(m, 0, 1)
  const loggia = (p: Piece, fine: boolean) => {
    hole(p); p.quad([L, B, back(0)], [R, B, back(0)], [R, T, back(0)], [L, T, back(0)], [0, 0, 1], P.wall)
    slider(p, fine, o(-1, 0.3), o(1, -0.95), 2.15, back)
    rail(p, fine, L, R, front)
    p.box(L, R, h(0, -0.14), h(0, 0), z(), z(0.035), P.trim, 'ftb')
  }
  /** The same, glazed in by its owner with sliding panes of white or bronze metal. */
  const closed = (p: Piece, fine: boolean) => {
    hole(p)
    p.box(L, R, h(0, -0.04), h(0, 0.92), z(-0.12), z(), P.wall, 'f').box(L, R, h(0, 0.92), h(0, 0.98), z(-0.15), z(0.03), P.trim, 'ftb').box(L, R, h(0, -0.14), h(0, 0), z(), z(0.035), P.trim, 'ftb')
    p.quad([L, h(0, 0.98), z(-0.1)], [R, h(0, 0.98), z(-0.1)], [R, T, z(-0.1)], [L, T, z(-0.1)], [0, 0, 1], P.glass)
    const w = 0.03
    for (let i = 0; i <= 4; i++) { const x = o(-1 + i / 2); p.box([x[0], 0, i === 0 ? 0 : -w], [x[0], 0, i === 4 ? 0 : w], h(0, 0.98), T, z(-0.1), z(i % 2 ? -0.03 : -0.05), P.frame, fine ? 'flr' : 'f') }
    for (const [a, b] of [[h(0, 0.98), h(0, 1.04)], [h(1, -0.07), T], [h(1, -0.62), h(1, -0.56)]]) p.box(L, R, a, b, z(-0.1), z(-0.04), P.frame, fine ? 'ftb' : 'f')
  }
  const terrace = (p: Piece, fine: boolean) => {
    hole(p); window(p, fine, [], 3)
    p.box(c(-1), c(1), h(0, -0.24), h(0, -0.02), z(), over(0), P.trim, 'ftblr')
    rail(p, fine, c(-1), c(1), over)
    // A screen between neighbours, and the ends of the rail.
    for (const s of [-1, 1]) p.box(c(s, s < 0 ? 0 : -0.05), c(s, s < 0 ? 0.05 : 0), h(0, -0.02), h(0, 1.0), z(), over(-0.02), P.trim, 'lrt')
    p.box(c(-1), c(-1, 0.05), h(0, 1.0), h(0, 1.95), z(), over(-0.12), P.tinted, 'lrft')
  }
  /** Low and thin, for people who like to see out: the panes of the rail are a thing of their own, being clear. */
  const glassy = (p: Piece, fine: boolean) => {
    hole(p); window(p, fine, [], 2)
    p.box(o(-1, -0.3), o(1, 0.3), h(0, -0.18), h(0, -0.03), z(), over(0), P.trim, 'ftblr')
    p.box(o(-1, -0.27), o(1, 0.27), h(0, -0.03), h(0, 0.05), over(-0.07), over(-0.02), P.metal, fine ? 'ftk' : 'f').box(o(-1, -0.28), o(1, 0.28), h(0, 1.02), h(0, 1.06), over(-0.065), over(-0.025), P.metal, 'ftbk')
  }
  const pane = (p: Piece) => {
    p.quad([o(-1, -0.27), h(0, 0.05), over(-0.04)], [o(1, 0.27), h(0, 0.05), over(-0.04)], [o(1, 0.27), h(0, 1.02), over(-0.04)], [o(-1, -0.27), h(0, 1.02), over(-0.04)], [0, 0, 1], P.clear)
    for (const s of [-1, 1]) p.quad([o(s, s * 0.27), h(0, 0.05), z()], [o(s, s * 0.27), h(0, 0.05), over(-0.04)], [o(s, s * 0.27), h(0, 1.02), over(-0.04)], [o(s, s * 0.27), h(0, 1.02), z()], [s, 0, 0], P.clear)
  }
  const ribbon = (p: Piece, fine: boolean) => {
    p.quad([c(-1), f(0), z()], [c(1), f(0), z()], [c(1), B, z()], [c(-1), B, z()], [0, 0, 1], P.wall).quad([c(-1), T, z()], [c(1), T, z()], [c(1), f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.wall)
    p.quad([c(-1), T, back(0)], [c(1), T, back(0)], [c(1), T, z()], [c(-1), T, z()], [0, -1, 0], P.wall).box(c(-1), c(1), h(0, -0.05), B, back(0), z(0.05), P.metal, 'ftb')
    p.quad([c(-1), B, back(0.02)], [c(1), B, back(0.02)], [c(1), T, back(0.02)], [c(-1), T, back(0.02)], [0, 0, 1], P.glass)
    p.quad([c(-1), T, back(0.1)], [c(1), T, back(0.1)], [c(1), T, back(0.1)], [c(-1), T, back(0.1)], [0, 0, 1], P.blind, [1, 1, 0, 0])
    for (const x of [-1, -1 / 3, 1 / 3, 1]) p.box(c(x, x === -1 ? 0 : -0.03), c(x, x === 1 ? 0 : 0.03), B, T, back(0.02), back(0.09), P.frame, fine ? 'flr' : 'f')
    p.box(c(-1), c(1), B, h(0, 0.06), back(0.02), back(0.08), P.frame, fine ? 'ft' : 'f').box(c(-1), c(1), h(1, -0.05), T, back(0.02), back(0.08), P.frame, fine ? 'fb' : 'f')
  }
  const curtain = (p: Piece, fine: boolean) => {
    // Clear panes at eye height, tinted ones before the floors.
    p.quad([c(-1), f(0), z()], [c(1), f(0), z()], [c(1), B, z()], [c(-1), B, z()], [0, 0, 1], P.tinted).quad([c(-1), T, z()], [c(1), T, z()], [c(1), f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.tinted)
    p.quad([c(-1), B, z()], [c(1), B, z()], [c(1), T, z()], [c(-1), T, z()], [0, 0, 1], P.glass)
    for (const x of [-1, 0]) p.box(c(x, -0.03), c(x, 0.03), f(0), f(1), z(), z(0.11), P.frame, fine ? 'flr' : 'f')
    for (const y of [B, T]) p.box(c(-1), c(1), [y[0], y[1], y[2], -0.025], [y[0], y[1], y[2], 0.025], z(), z(0.05), P.frame, fine ? 'ftb' : 'f')
  }
  const panel = (p: Piece, fine: boolean) => {
    hole(p, P.metal); window(p, fine, [], 1)
    // A sheet-metal box lines the opening and stands out a little.
    const w = 0.035, d = z(0.07)
    p.box(o(-1, -w), o(-1, 0.012), h(0, -w), h(1, w), z(), d, P.metal, fine ? 'flr' : 'f').box(o(1, -0.012), o(1, w), h(0, -w), h(1, w), z(), d, P.metal, fine ? 'flr' : 'f').box(L, R, h(1, -0.012), h(1, w), z(), d, P.metal, fine ? 'ftb' : 'f').box(L, R, h(0, -w), h(0, 0.012), z(), d, P.metal, fine ? 'ftb' : 'f')
    if (fine) for (const y of [0.38, 0.7, 1.0]) p.box(L, R, h(0, y), h(0, y + 0.025), z(-0.02), z(0.005), P.metal, 'ftbk')
  }
  const attic = (p: Piece, fine: boolean) => {
    // The wall steps back; the roof's edge stays where it was, a thin slab over a terrace.
    p.quad([c(-1), f(0), back(0)], [c(1), f(0), back(0)], [c(1), f(1), back(0)], [c(-1), f(1), back(0)], [0, 0, 1], P.wall)
    p.quad([c(-1), f(0, 0.04), z()], [c(1), f(0, 0.04), z()], [c(1), f(0, 0.04), back(0)], [c(-1), f(0, 0.04), back(0)], [0, 1, 0], P.trim)
    p.box(c(-1), c(1), f(1, -0.24), f(1), back(0), z(0.12), P.trim, 'fb')
    slider(p, fine, L, R, 2.2, back)
    rail(p, fine, c(-1), c(1), front)
    p.box(c(-1), c(1), f(0, -0.02), f(0, 0.12), z(-0.1), z(0.02), P.trim, 'ftk')
    for (const s of [-1, 1]) p.box(c(s, s < 0 ? 0 : -0.09), c(s, s < 0 ? 0.09 : 0), f(0), f(1, -0.24), back(0), z(-0.3), P.wall, 'flr')
  }
  const fins = (p: Piece, fine: boolean) => { for (const x of [-1, 0]) p.box(c(x, -0.035), c(x, 0.035), f(0), f(1), z(), over(0), P.metal, fine ? 'flr' : 'flr') }
  /** The edge of a flat roof: a low upstand under folded metal. */
  const coping = (p: Piece, fine: boolean) => { p.quad([c(-1), f(0, -0.02), z(0.01)], [c(1), f(0, -0.02), z(0.01)], [c(1), f(0, 0.34), z(0.01)], [c(-1), f(0, 0.34), z(0.01)], [0, 0, 1], P.wall).box(c(-1), c(1), f(0, 0.3), f(0, 0.4), z(-0.25), z(0.06), P.metal, fine ? 'ftbk' : 'ft') }
  /** The door of a later house: glass between metal, set back, a thin roof over it. */
  const lobby = (p: Piece, fine: boolean) => {
    hole(p, P.base)
    p.quad([L, B, back(0.02)], [R, B, back(0.02)], [R, T, back(0.02)], [L, T, back(0.02)], [0, 0, 1], P.glass)
    for (const [x, u, w] of [[-1, 0, 0.07], [0.05, -0.05, 0.05], [1, -0.07, 0]] as const) p.box(o(x, u), o(x, w), B, T, back(0.02), back(0.1), P.metal, fine ? 'flr' : 'f')
    for (const [a, b] of [[h(0), h(0, 0.12)], [h(0, 2.1), h(0, 2.18)], [h(1, -0.06), T]]) p.box(L, R, a, b, back(0.02), back(0.1), P.metal, fine ? 'ftb' : 'f')
    if (fine) p.box(o(0.05, 0.13), o(0.05, 0.165), h(0, 0.65), h(0, 1.75), back(0.14), back(0.175), P.metal, 'flrtbk').box(o(0.05, 0.13), o(0.05, 0.165), h(0, 0.8), h(0, 0.84), back(0.1), back(0.14), P.metal, 'lrtb').box(o(0.05, 0.13), o(0.05, 0.165), h(0, 1.6), h(0, 1.64), back(0.1), back(0.14), P.metal, 'lrtb')
    p.box(o(-1, -0.25), o(1, 0.25), h(1, 0.1), h(1, 0.24), z(), z(0.75), P.trim, 'flrtb')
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
    ['loggia', lined(loggia)], ['closed', lined(closed)], ['terrace', lined(terrace)], ['glassy', lined(glassy)], ['ribbon', lined(ribbon)], ['curtain', lined(curtain)], ['panel', lined(panel)], ['attic', lined(attic)],
    ['fins', [...three(fins), three(fins)[1]]], ['coping', [...three(coping), three(coping)[1]]], ['lobby', lined(lobby)], ['pane', [...three(pane), null]],
    ['entry', lined(entry)], ['board', [...three(board), three(board)[1]]], ['roller', [...three(roller), null]], ['blade', [...three(blade), null]], ['lamp', [...three(lamp), null]], ['note', [...three(note), null]], ['cable', [...three(cable), null]], ['canopy', [...three(canopy), null]],
  ]
  return list
}
