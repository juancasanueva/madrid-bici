/**
 * What the pieces of façades are built with. A point is not placed in metres but relative to the opening and the cell of
 * wall it sits in, so that one piece fits every width and storey height; the graphics card does the stretching.
 */
import * as THREE from 'three/webgpu'

/** What a face is made of. */
export const P = { wall: 0, trim: 1, frame: 2, glass: 3, iron: 4, louvre: 5, slab: 6, door: 7, awning: 8, shop: 9, sign: 10, dark: 11, base: 12, blind: 13, leaf: 14, pot: 15, vent: 16, zinc: 17, metal: 18, tinted: 19, clear: 20, clad: 21, blade: 22, note: 23, roller: 24, bulb: 25, wire: 26, canvas: 27, slate: 28, lead: 29, flute: 30 }
/**
 * Corners that depend on the cell: a blind's lower edge, or a face only cells with (solid) or without (open) a closed rail have.
 * mitre: moves along the wall for every metre it stands out, so that what runs along two fronts meets at the corner.
 */
export const ONLY = { always: 0, blind: 1, solid: 2, open: 3, low: 4, mitre: 5 }

/** Along the façade: share of half the opening, share of half the cell, metres. */
export type X = [number, number, number]
/** Upwards: share of the opening's height, of the cell's height, of the sill, metres. */
export type Y = [number, number, number, number]
/** Out of the wall: metres, share of the reveal's depth, of the balcony's reach. */
export type Z = [number, number, number]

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
  /** Four corners, each with a normal of its own. */
  corners(at: [X, Y, Z, number[], number?][], part: number) {
    const k = at.map(([x, y, d, n, only]) => this.point(x, y, d, n, part, only))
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

export const L = o(-1), R = o(1), B = h(0), T = h(1)

/** The wall round an opening, and the sides of the hole. */
export function hole(p: Piece, inside = P.wall) {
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
export function window(p: Piece, fine: boolean, bars: number[], leaves = 2) {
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
export function surround(p: Piece, fine: boolean, crown: boolean) {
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
export function balcony(p: Piece, fine: boolean, wide: boolean) {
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
export function shutters(p: Piece, fine: boolean) {
  for (const s of [-1, 1]) {
    const a = o(s, s * 0.03), b = o(s * 1.52, s * 0.03)
    const [x0, x1] = s < 0 ? [b, a] : [a, b]
    p.box(x0, x1, h(0, 0.03), h(1, -0.02), z(0.01), z(0.055), P.louvre, fine ? 'flrtb' : 'f')
  }
}

/** A far façade is one flat piece; its windows are painted by the shader. */
export const flatWall = () => new Piece().quad([c(-1), f(0), z()], [c(1), f(0), z()], [c(1), f(1), z()], [c(-1), f(1), z()], [0, 0, 1], P.wall).build()

export const three = (make: (p: Piece, fine: boolean) => void) => [true, false].map((fine) => { const p = new Piece(); make(p, fine); return p.build() })
