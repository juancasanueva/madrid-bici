/** What house fronts are made of, as the shaders see it: walls, panes, blinds, and the pictures they are painted with. */
import * as THREE from 'three/webgpu'
import { picture } from '../core/load'
import { roomSeen, S, type Look } from '../look/surfaces'
import { If, Fn, abs, clamp, float, floor, fract, max, min, mix, normalize, saturate, select, sin, smoothstep, step, texture, vec2, vec3, type Node } from '../look/tsl'
import * as TSL from 'three/tsl'
import { dice, noise, stones } from './ground'
import { FINISH, HOMES } from './layout'

/** Layers of public/look/walls-colour.webp, in the order of tools/assets/walls.py. */
export const WALLS = { brick: 0, dark: 1, cream: 2, wood: 3, tiles: 4, grime: 5 }
/** Their mean colours, as in walls.json. */
const MEAN = [[0.6168, 0.4263, 0.3339], [0.2402, 0.246, 0.243], [0.816, 0.7689, 0.6935], [0.3497, 0.2022, 0.0749], [0.7277, 0.7268, 0.8631], [0.1219, 0.1177, 0.3424]].map((m) => m.map((c) => Math.pow(c, 2.2)))

/** Square pictures in one stack. They come while the city is being built, so nobody has to wait for them here. */
export function stack(size: number, count: number, colour: boolean) {
  const t = new THREE.DataArrayTexture(new Uint8Array(size * size * 4 * count).fill(128) as any, size, size, count)
  t.format = THREE.RGBAFormat
  t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}
/** The squares of a picture that holds them in rows. */
export async function squares(path: string, size: number) {
  const image = await picture(path), across = image.width / size, count = across * (image.height / size)
  const pen = new OffscreenCanvas(size, size).getContext('2d', { willReadFrequently: true })!
  return Array.from({ length: count }, (_, i) => {
    pen.drawImage(image, -(i % across) * size, -Math.floor(i / across) * size)
    return pen.getImageData(0, 0, size, size).data
  })
}

const SIZE = 1024
export class Walls {
  readonly map = stack(SIZE, 6, true)
  readonly ready = this.load()
  private async load() {
    const [colour, relief] = await Promise.all([squares('look/walls-colour.webp', SIZE), squares('look/walls-relief.webp', SIZE)])
    const data = this.map.image.data as unknown as Uint8Array, each = SIZE * SIZE * 4
    colour.forEach((c, k) => { data.set(c, k * each); for (let i = 3; i < each; i += 4) data[k * each + i] = relief[k][i - 1] })
    this.map.needsUpdate = true
  }
  tint(layer: number, at: Node): Node { return texture(this.map, at).depth(layer) }
  /** The picture without its own colour: multiply by the one wanted. */
  grain(layer: number, at: Node): Node { const m = MEAN[layer]; return this.tint(layer, at).rgb.div(vec3(m[0], m[1], m[2])) }
  /** Slope from the heights in the fourth channel. wide: metres the picture covers, high: metres from its darkest to its brightest. */
  slope(layer: number, at: Node, wide: number, high: number): Node {
    const d = 1.5 / SIZE, here = this.tint(layer, at).a
    return vec2(here.sub(this.tint(layer, at.add(vec2(d, 0))).a), here.sub(this.tint(layer, at.add(vec2(0, d))).a)).mul(high / (d * wide))
  }
}

/** What a surface shader finds out about a spot of a front; see `finding`. open: how much sun gets into the hole it lies in, sunk: how deep that is. */
const Found = (TSL as any).struct({ colour: 'vec3', rough: 'float', slope: 'vec2', crease: 'float', metal: 'float', glow: 'vec3', open: 'float', sunk: 'float', shine: 'float' })
export type Spot = Record<'colour' | 'rough' | 'slope' | 'crease' | 'metal' | 'glow' | 'open' | 'sunk' | 'shine', Node>
export function spot(work: () => Spot): Spot {
  const made = Fn(() => { const f = work(); return Found(f.colour, f.rough, f.slope, f.crease, f.metal, f.glow, f.open, f.sunk, f.shine) })().toVar()
  return Object.fromEntries(['colour', 'rough', 'slope', 'crease', 'metal', 'glow', 'open', 'sunk', 'shine'].map((k) => [k, made.get(k)])) as Spot
}

export interface Dress { wall: Node; trim: Node; frame: Node; slats: Node; seed: Node }
export const is = (code: Node, ...n: number[]): Node => n.map((k) => abs(code.sub(k)).lessThan(0.5)).reduce((a, b) => a.or(b))

/** A grid of plates without bond. joint: 1 in the gap; cell: which plate; from: metres from its middle. */
export const plates = (at: Node, wide: Node | number, high: Node | number, gap: number, blur: Node) => {
  const size = vec2(wide, high), p = at.div(size), cell = floor(p), from = p.sub(cell).sub(0.5).mul(size)
  const e = min(size.x.mul(0.5).sub(abs(from.x)), size.y.mul(0.5).sub(abs(from.y)))
  return { joint: smoothstep(float(gap).add(blur), float(gap).sub(blur.mul(0.5)), e).mul(saturate(float(gap * 2.5).div(blur.add(gap)))), cell, from }
}

/** Wall of a house, with the marks of rain. at: along and up, up: metres over the street, 9 above the ground floor. */
export const wall = (look: Look, walls: Walls, style: Dress, at: Node, up: Node, blur: Node, storey: Node = float(3.3)) => {
  const layer = style.wall.w, soiled = fract(style.seed.mul(17.7)).mul(0.6).add(0.4)
  const colour = vec3(0).toVar(), slope = vec2(0).toVar(), rough = float(0.88).toVar(), porous = float(1).toVar()
  If(is(layer, FINISH.stone), () => {
    const st = stones(at, 1.15, 0.46, 0.006)
    const v = dice(st.cell.add(style.seed.mul(91)))
    const g = look.grain(S.limestone, at.div(2.7).add(v.mul(4)))
    colour.assign(style.wall.rgb.mul(mix(vec3(1), g, 0.6)).mul(v.mul(0.2).add(0.88)).mul(float(1).sub(st.joint.mul(0.42))))
    slope.assign(look.rough(S.concrete, at.div(1.9)).xy.mul(0.35))
  }).ElseIf(is(layer, FINISH.slabs), () => {
    // Sawn slabs hung on pins: thin joints, each with its own veins and a hair out of true.
    const st = plates(at, 1.18, 0.78, 0.005, blur), v = dice(st.cell.add(style.seed.mul(91))), dim = style.wall.r.lessThan(0.2)
    const g = select(dim, look.grain(S.granite, at.div(0.8)), walls.grain(WALLS.cream, at.div(2.2).add(vec2(v.mul(7.3), v.mul(3.1)))))
    colour.assign(style.wall.rgb.mul(mix(vec3(1), g, 0.7)).mul(v.mul(0.18).add(0.9)).mul(float(1).sub(st.joint.mul(0.75))))
    slope.assign(vec2(v.sub(0.5), fract(v.mul(37)).sub(0.5)).mul(0.012)); rough.assign(0.42); porous.assign(0.6)
  }).ElseIf(is(layer, FINISH.panels), () => {
    // Large plates before the wall, the gaps between them open and black.
    const st = plates(at, 1.5, storey.div(4), 0.007, blur), v = dice(st.cell.add(style.seed.mul(91)))
    colour.assign(style.wall.rgb.mul(v.mul(0.13).add(0.935)).mul(noise(at.mul(vec2(0.9, 14))).mul(0.06).add(0.97)).mul(float(1).sub(st.joint.mul(0.93))))
    slope.assign(vec2(v.sub(0.5), fract(v.mul(37)).sub(0.5)).mul(0.016).add(st.from.mul(0.006))); rough.assign(0.38); porous.assign(0.45)
  }).ElseIf(is(layer, FINISH.mosaic), () => {
    // Glazed tiles of the size of a stamp.
    const st = plates(at, 0.026, 0.026, 0.0012, blur), fine = saturate(float(0.0075).div(blur.add(1e-4)).sub(0.35)), sheet = dice(floor(at.div(0.312)).add(9)), v = dice(st.cell)
    colour.assign(style.wall.rgb.mul(mix(1, v.mul(0.36).add(0.82), fine)).mul(sheet.mul(0.07).add(0.965)).mul(float(1).sub(st.joint.mul(fine).mul(0.4))))
    slope.assign(vec2(v.sub(0.5), fract(v.mul(37)).sub(0.5)).mul(fine).mul(0.07)); rough.assign(0.4); porous.assign(0.55)
  }).ElseIf(is(layer, FINISH.later), () => {
    const p = at.div(1.72)
    colour.assign(style.wall.rgb.mul(walls.grain(WALLS.brick, p)).mul(noise(at.mul(0.4)).mul(0.24).add(0.86)))
    slope.assign(walls.slope(WALLS.brick, p, 1.72, 0.006).clamp(-0.6, 0.6)); rough.assign(0.82)
  }).ElseIf(is(layer, FINISH.brick), () => {
    const p = at.div(1.25)
    colour.assign(style.wall.rgb.mul(look.grain(S.brick, p)).mul(noise(at.mul(0.4)).mul(0.3).add(0.82)))
    slope.assign(look.rough(S.brick, p).xy.mul(0.8))
  }).ElseIf(is(layer, FINISH.concrete), () => {
    colour.assign(style.wall.rgb.mul(mix(vec3(1), look.grain(S.concrete, at.div(3.1)), 0.9)))
    slope.assign(look.rough(S.concrete, at.div(3.1)).xy.mul(0.4))
  }).Else(() => {
    colour.assign(style.wall.rgb.mul(mix(vec3(1), look.grain(S.plaster, at.div(2.4)), 0.8)))
    slope.assign(look.rough(S.plaster, at.div(2.4)).xy.mul(0.55))
    // Old coats show through, and near the ground some plaster has come off.
    const coat = smoothstep(0.5, 0.56, noise(at.mul(0.62).add(style.seed.mul(77))).mul(0.7).add(noise(at.mul(3.7)).mul(0.3)))
    colour.mulAssign(mix(vec3(1), vec3(0.93, 0.925, 0.9), coat))
    const worn = fract(style.seed.mul(23.7)), off = smoothstep(0.03, 0.045, noise(at.mul(1.9).add(9)).mul(0.62).add(noise(at.mul(7.3)).mul(0.38)).sub(mix(0.99, 0.7, worn)).sub(up.mul(0.05))).toVar()
    colour.assign(mix(colour, look.grain(S.concrete, at.div(1.1)).mul(vec3(0.3, 0.265, 0.225)), off))
  })
  // Rain and soot: photographed runs, and broad blotches.
  const blotch = noise(at.mul(vec2(0.23, 0.31)).add(style.seed.mul(57)))
  const run = walls.tint(WALLS.grime, at.div(vec2(5.3, 9.1)).add(style.seed.mul(7))).rgb
  const dirt = run.b.mul(0.55).add(run.g.mul(0.6)).mul(smoothstep(0.35, 0.75, blotch).mul(0.8).add(0.3)).mul(soiled).mul(porous).min(0.75).toVar()
  colour.mulAssign(blotch.mul(0.22).mul(porous).add(float(1).sub(porous.mul(0.14)))).mulAssign(mix(vec3(1), vec3(0.42, 0.385, 0.35), dirt))
  colour.assign(mix(colour, colour.mul(vec3(0.62, 0.58, 0.54)), smoothstep(1.7, 0.1, up).mul(0.55).mul(porous)))
  rough.assign(mix(rough, 0.9, dirt.mul(0.6)))
  return { colour, slope, rough }
}

/** A window pane: the room behind, its curtains and the day's light falling in. */
export const pane = (look: Look, at: Node, own: Node, eye: Node, wide: Node, blur: Node) => {
  // at: metres from the middle of the opening and from its sill; eye: view direction in the wall's own axes.
  const slant = clamp(eye.xy.div(max(abs(eye.z), 0.15)), -3, 3)
  const cloth = at.add(slant.mul(0.12))
  const u = abs(cloth.x).div(wide.mul(0.5))
  const drawn = fract(own.mul(17.3)), kind = fract(own.mul(41.7))
  const folds = sin(cloth.x.mul(34).add(sin(cloth.x.mul(11)).mul(2))).mul(0.14).add(sin(cloth.x.mul(71).add(own.mul(30))).mul(0.07)).mul(saturate(float(0.09).div(blur.add(1e-3)).sub(0.4))).add(0.82)
  // Heavy curtains to the sides, or thin white ones all over, as most in Madrid.
  const curtain = smoothstep(drawn.mul(0.5).add(0.35), drawn.mul(0.5).add(0.39), u).mul(step(kind, 0.38))
  const sheer = step(0.38, kind).mul(step(kind, 0.72)).mul(smoothstep(0.02, 0.05, abs(cloth.x))).mul(mix(0.78, 0.94, fract(own.mul(5.7))))
  const lit = step(0.8, fract(own.mul(23.9)))
  const layer = floor(fract(own.mul(61.3)).mul(3.99)).add(HOMES)
  const room = roomSeen(look, layer, vec2(at.x.add(fract(own.mul(9.1)).sub(0.5).mul(1.4)), at.y.add(0.35)), normalize(eye), 2.2, 2.9, 4.2, blur)
  const inside = room.mul(mix(vec3(0.085, 0.08, 0.075), vec3(1.05, 0.8, 0.5), lit))
  const linen = mix(vec3(0.42, 0.41, 0.39), mix(vec3(0.4, 0.3, 0.22), vec3(0.3, 0.12, 0.09), step(0.7, fract(own.mul(3.3)))), step(kind, 0.38)).mul(folds)
  const cover = max(curtain, sheer)
  // Cloth takes the light of the street; the room gives what it has.
  return { colour: linen.mul(cover), glow: inside.mul(float(1).sub(cover)).add(linen.mul(cover).mul(lit).mul(vec3(0.7, 0.5, 0.28))) }
}

/** An office behind its pane: a ceiling of white boards with lamps let into it, grey desks and walls, a cloth let down against the sun. at: from the middle of the pane and from its sill. */
export const office = (at: Node, own: Node, eye: Node, tall: Node, storey: Node) => {
  const way = normalize(eye), dz = way.z.abs().max(0.03), dy = way.y, high = tall.sub(at.y).add(0.12)
  const over = select(dy.greaterThan(0.001), high.div(max(dy, 0.001)), 1e3), under = select(dy.lessThan(-0.001), at.y.add(0.4).div(max(dy.negate(), 0.001)), 1e3), back = float(6.5).div(dz)
  const t = min(back, min(over, under)), p = vec2(at.x.add(own.mul(13)).add(way.x.mul(t)), dz.mul(t))
  const on = step(0.42, fract(storey.mul(0.618).add(own.mul(0.35)))), fade = float(1).div(p.y.mul(0.12).add(1))
  const q = p.div(1.2), board = fract(q).sub(0.5), lamp = step(max(abs(board.x), abs(board.y)), 0.26).mul(step(0.5, fract(floor(q.x).mul(0.5)))).mul(step(0.5, fract(floor(q.y).mul(0.5).add(0.25))))
  const top_ = mix(vec3(0.2, 0.205, 0.21), vec3(1.5, 1.42, 1.25), lamp.mul(on)).mul(step(0.47, max(abs(board.x), abs(board.y))).mul(-0.4).add(1))
  const things = dice(floor(vec2(p.x.mul(1.7), at.y.add(dy.mul(t)).mul(2.4)))), wall_ = mix(vec3(0.13, 0.13, 0.135), vec3(0.24, 0.22, 0.19), things.mul(step(0.35, things)))
  const room = select(over.lessThan(min(back, under)), top_, wall_).mul(mix(0.16, 0.62, on)).mul(fade)
  const shade = smoothstep(-0.01, 0.01, at.y.sub(tall.mul(float(1).sub(fract(own.mul(5.3)).mul(1.5).sub(0.6).clamp(0, 0.85)))))
  return { colour: vec3(0.36, 0.36, 0.35).mul(shade), glow: room.mul(float(1).sub(shade.mul(0.86))) }
}

export const slatted = (paint: Node, y: Node, step_: number, blur: Node) => {
  const s = fract(y.div(step_))
  const seen = saturate(float(step_ * 0.45).div(blur.add(1e-4)).sub(0.4))
  return { colour: paint.mul(mix(0.78, mix(0.42, 1.08, smoothstep(0.0, 0.55, s)), seen)), slope: vec2(0, s.sub(0.5).mul(-0.9).mul(seen)) }
}
