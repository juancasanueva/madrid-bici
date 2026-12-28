/** What stands on the roofs: chimneys, aerials, coolers, skylights and the huts over the stairs. */
import * as THREE from 'three/webgpu'
import { dice } from '../core/dice'
import { DORMER } from './cornices'
import { hasDormers } from './habits'
import { BLOCK, WALL, type City } from './data'
import { Faces } from './models'

const PLASTER = [0.5, 0.42, 0.32], BRICK = [0.3, 0.12, 0.07], GREY = [0.34, 0.35, 0.36], DARK = [0.03, 0.03, 0.032], CLAY = [0.36, 0.15, 0.08], STEEL = [0.42, 0.43, 0.44]
const dull = [0.9, 0, 0, 0], metal = [0.45, 0.7, 0, 0]

/** The shapes, their feet a little below the roof since many roofs slope. */
export function roofShapes() {
  const out = new Map<string, THREE.BufferGeometry>()
  for (const [name, wall] of [['chimney', PLASTER], ['stack', BRICK]] as const) {
    const f = new Faces(), long = name === 'stack' ? 0.62 : 0.36
    f.box(-long, -0.5, -0.24, long, 1.35, 0.24, wall as number[], dull).box(-long - 0.06, 1.35, -0.3, long + 0.06, 1.45, 0.3, GREY, dull)
    for (let x = -long + 0.2; x < long - 0.1; x += 0.36) f.box(x - 0.09, 1.45, -0.09, x + 0.09, 1.78, 0.09, CLAY, dull).box(x - 0.13, 1.8, -0.13, x + 0.13, 1.83, 0.13, CLAY, dull)
    out.set(name, f.build())
  }
  const aerial = new Faces()
  aerial.box(-0.022, -0.3, -0.022, 0.022, 3.1, 0.022, STEEL, metal).box(-0.015, 2.86, -0.75, 0.015, 2.89, 0.75, STEEL, metal).box(-0.4, 2.3, -0.012, 0.4, 2.325, 0.012, STEEL, metal)
  for (let z = -0.7; z <= 0.7; z += 0.2) { const half = 0.16 + (z + 0.7) * 0.13; aerial.box(-half, 2.89, z - 0.009, half, 2.908, z + 0.009, STEEL, metal) }
  for (let x = -0.36; x <= 0.37; x += 0.18) aerial.box(x - 0.008, 2.18, -0.01, x + 0.008, 2.45, 0.01, STEEL, metal)
  out.set('aerial', aerial.build())
  const cooler = new Faces()
  cooler.box(-0.48, 0.12, -0.2, 0.48, 0.86, 0.2, [0.55, 0.55, 0.53], [0.5, 0.2, 0, 0]).box(-0.4, -0.3, -0.16, -0.32, 0.12, 0.16, DARK, dull).box(0.32, -0.3, -0.16, 0.4, 0.12, 0.16, DARK, dull)
  cooler.quad([-0.36, 0.2, 0.203], [0.2, 0.2, 0.203], [0.2, 0.78, 0.203], [-0.36, 0.78, 0.203], DARK, dull)
  for (let y = 0.27; y < 0.76; y += 0.08) cooler.quad([-0.35, y, 0.21], [0.19, y, 0.21], [0.19, y + 0.022, 0.21], [-0.35, y + 0.022, 0.21], [0.45, 0.45, 0.44], dull)
  out.set('cooler', cooler.build())
  const skylight = new Faces(), pane = [0.05, 0.065, 0.08]
  skylight.box(-0.75, -0.6, -1.05, 0.75, 0.3, 1.05, GREY, metal).quad([-0.68, 0.34, 0.98], [0.68, 0.34, 0.98], [0.68, 0.34, -0.98], [-0.68, 0.34, -0.98], pane, [0.08, 0, 0, 0])
  skylight.box(-0.02, 0.3, -1.05, 0.02, 0.36, 1.05, GREY, metal).box(-0.75, 0.3, -0.02, 0.75, 0.36, 0.02, GREY, metal)
  out.set('skylight', skylight.build())
  const hut = new Faces()
  hut.box(-1.5, -0.5, -1.2, 1.5, 2.35, 1.2, PLASTER, dull).box(-1.62, 2.35, -1.32, 1.62, 2.47, 1.32, GREY, dull).quad([-0.95, 0.05, 1.205], [-0.1, 0.05, 1.205], [-0.1, 2, 1.205], [-0.95, 2, 1.205], [0.11, 0.09, 0.075], dull)
  hut.quad([0.4, 1.1, 1.205], [1.1, 1.1, 1.205], [1.1, 1.7, 1.205], [0.4, 1.7, 1.205], pane, [0.1, 0, 0, 0]).box(1.505, 0.6, -0.5, 1.62, 1.1, 0.3, [0.55, 0.55, 0.53], [0.5, 0.2, 0, 0])
  out.set('hut', hut.build())
  return out
}

export interface OnRoof { name: string; x: number; y: number; z: number; turn: number; size: number }

/** The way a house lies: that of its longest wall. */
export function layOf(city: Pick<City, 'walls' | 'blocks'>) {
  const { walls, blocks } = city, n = blocks.length / BLOCK.width, best = new Float32Array(n), turn = new Float32Array(n)
  for (let i = 0; i < walls.length; i += WALL.width) {
    const b = walls[i], dx = walls[i + WALL.x1] - walls[i + WALL.x0], dz = walls[i + WALL.z1] - walls[i + WALL.z0], long = Math.hypot(dx, dz)
    if (long > best[b]) { best[b] = long; turn[b] = Math.atan2(dz, dx) }
  }
  return turn
}

export function rooftops(city: City): OnRoof[] {
  const { pos, tag, idx } = city.roof, { blocks } = city, turn = layOf(city), out: OnRoof[] = []
  const of = new Map<number, number[]>()
  for (let i = 0; i < idx.length; i += 3) { const b = tag[idx[i]]; if (!of.has(b)) of.set(b, []); of.get(b)!.push(i) }
  const area = (i: number) => { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; return Math.abs((pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]) - (pos[c] - pos[a]) * (pos[b + 2] - pos[a + 2])) / 2 }
  /** Height of the roof there, or null beside it. */
  const roofAt = (list: number[], x: number, z: number) => {
    for (const i of list) {
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3
      const d = (pos[b + 2] - pos[c + 2]) * (pos[a] - pos[c]) + (pos[c] - pos[b]) * (pos[a + 2] - pos[c + 2])
      if (Math.abs(d) < 1e-6) continue
      const u = ((pos[b + 2] - pos[c + 2]) * (x - pos[c]) + (pos[c] - pos[b]) * (z - pos[c + 2])) / d, v = ((pos[c + 2] - pos[a + 2]) * (x - pos[c]) + (pos[a] - pos[c]) * (z - pos[c + 2])) / d
      if (u >= -1e-4 && v >= -1e-4 && u + v <= 1.0001) return u * pos[a + 1] + v * pos[b + 1] + (1 - u - v) * pos[c + 1]
    }
    return null
  }
  for (const [b, list] of of) {
    const t = b * BLOCK.width, flags = blocks[t + BLOCK.flags], high = blocks[t + BLOCK.high]
    // The great houses have roofs of their own.
    if (flags >> 3 || high < 5.5) continue
    const sizes = list.map(area), whole = sizes.reduce((s, a) => s + a, 0)
    if (whole < 28) continue
    const r = dice(b * 7 + 13), tiled = (flags & 4) > 0,
      // Behind the balustrades of great houses there may be a steep roof or a sign, behind the eaves of others dormers.
      edge = flags & 1 && !tiled ? 4.8 : tiled && hasDormers(blocks[t + BLOCK.plot]) ? DORMER.back + 0.9 : 0, stood: { x: number; z: number; r: number }[] = []
    const place = (name: string, need: number) => {
      for (let go = 0; go < 5; go++) {
        let p = r.next() * whole, k = 0
        while (k < list.length - 1 && (p -= sizes[k]) > 0) k++
        const i = list[k]
        let u = r.next(), v = r.next()
        if (u + v > 1) { u = 1 - u; v = 1 - v }
        const a = idx[i] * 3, c = idx[i + 1] * 3, d = idx[i + 2] * 3, x = pos[a] + (pos[c] - pos[a]) * u + (pos[d] - pos[a]) * v, z = pos[a + 2] + (pos[c + 2] - pos[a + 2]) * u + (pos[d + 2] - pos[a + 2]) * v
        const co = Math.cos(turn[b]) * Math.max(need, edge), si = Math.sin(turn[b]) * Math.max(need, edge)
        if (stood.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + need) || [[co, si], [-co, -si], [-si, co], [si, -co]].some(([h, w]) => roofAt(list, x + h, z + w) === null)) continue
        stood.push({ x, z, r: need })
        out.push({ name, x, y: roofAt(list, x, z)!, z, turn: turn[b] + (r.chance(0.5) ? 0 : Math.PI) + (name === 'aerial' ? r.range(-1.5, 1.5) : r.chance(0.3) ? Math.PI / 2 : 0), size: r.range(0.88, 1.15) })
        return
      }
    }
    if (!tiled && whole > 110) place('hut', 1.9)
    for (let i = 0, n = Math.min(4, Math.round(whole / 90 + r.next())); i < n; i++) place(tiled ? 'stack' : 'chimney', 0.7)
    for (let i = 0, n = Math.min(2, Math.round(whole / 260 + r.next() * 0.9)); i < n; i++) place('aerial', 0.5)
    if (tiled) { if (r.chance(0.45)) place('skylight', 1.2) } else for (let i = 0, n = Math.min(6, Math.floor((whole / 130) * r.next() * 2)); i < n; i++) place('cooler', 0.8)
  }
  return out
}
