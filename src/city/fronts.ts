/** What house fronts are made of, as the shaders see it: walls, panes, blinds, and the pictures they are painted with. */
import * as THREE from 'three/webgpu'
import { evening } from '../light/hour'
import { picture } from '../core/load'
import { S, type Look } from '../look/surfaces'
import { If, Fn, abs, atan, clamp, float, floor, fract, max, min, mix, normalize, pow, saturate, select, sin, smoothstep, step, texture, vec2, vec3, type Node } from '../look/tsl'
import * as TSL from 'three/tsl'
import { dice, noise, stones } from './ground'
import { FINISH, HOMES } from './layout'
import { FRONT, KIND } from './shops'
import { SHEET } from './signs'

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

/**
 * As `roomSeen`, but for the floor and the ceiling close to where the photograph was taken: it does not reach that far
 * down and up, and its last row would run out in rays. There its colours melt into each other.
 */
export const seenRoom = (look: Look, layer: Node, at: Node, way: Node, half: Node | number, tall: Node | number, deep: number, blur: Node): Node => {
  const safe = (v: Node) => v.abs().max(2e-3).mul(v.lessThan(0).select(-1, 1)), dx = safe(way.x), dy = safe(way.y), dz = way.z.negate().max(0.02)
  const t = min(dx.sign().mul(half).sub(at.x).div(dx).max(0), min(dy.greaterThan(0).select(float(tall), 0).sub(at.y).div(dy).max(0), float(deep).div(dz)))
  const to = vec3(at, 0).add(vec3(way.xy, dz.negate()).mul(t)).sub(vec3(0, float(tall).mul(0.46), -deep * 0.36)).toVar()
  const round = atan(to.x, to.z.negate()).abs(), u = round.greaterThan(Math.PI / 2).select(float(Math.PI).sub(round), round).mul(to.x.sign()).div(Math.PI).add(0.5)
  const v = float(40 / 90).sub(normalize(to).y.asin().div(Math.PI / 2)), beyond = max(v.sub(0.97), float(0.03).sub(v))
  const fine = blur.mul(t.mul(0.25).add(1)).mul(1024 / Math.PI).div(to.length()).log2().clamp(0, 7)
  // Further in, towards the middle of the rays, the colours of the whole ring are one.
  const lost = smoothstep(-0.02, 0.22, beyond), in_ = float(0.05).add(lost.mul(0.09))
  return texture(look.rooms, vec2(mix(u, 0.5, smoothstep(0.1, 0.5, beyond).mul(0.8)).clamp(0.002, 0.998), v.clamp(in_, float(1).sub(in_)))).depth(layer).level(max(fine, lost.mul(3).add(smoothstep(-0.02, 0.03, beyond).mul(3.5)))).rgb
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
  // By day a lamp burns here and there, in the evening somebody is in behind every other window: under a warm lamp, a white one, or before a screen.
  const lit = step(mix(0.8, 0.52, evening), fract(own.mul(23.9))), mood = fract(own.mul(87.1))
  const lamp = mix(vec3(1.05, 0.8, 0.5), select(mood.lessThan(0.62), vec3(1.15, 0.76, 0.4), select(mood.lessThan(0.93), vec3(1.05, 0.92, 0.72), vec3(0.3, 0.45, 0.85))).mul(fract(own.mul(141.7)).mul(0.9).add(0.45)), evening)
  const layer = floor(fract(own.mul(61.3)).mul(3.99)).add(HOMES)
  const room = seenRoom(look, layer, vec2(at.x.add(fract(own.mul(9.1)).sub(0.5).mul(1.4)), at.y.add(0.35)), normalize(eye), 2.2, 2.9, 4.2, blur)
  const inside = room.mul(mix(vec3(0.085, 0.08, 0.075).mul(mix(1, 0.12, evening)), lamp, lit))
  const linen = mix(vec3(0.42, 0.41, 0.39), mix(vec3(0.4, 0.3, 0.22), vec3(0.3, 0.12, 0.09), step(0.7, fract(own.mul(3.3)))), step(kind, 0.38)).mul(folds)
  const cover = max(curtain, sheer)
  // Cloth takes the light of the street; the room gives what it has.
  return { colour: linen.mul(cover), glow: inside.mul(float(1).sub(cover)).add(linen.mul(cover).mul(lit).mul(mix(vec3(0.7, 0.5, 0.28), lamp.mul(0.85), evening))) }
}

/** An office behind its pane: a ceiling of white boards with lamps let into it, grey desks and walls, a cloth let down against the sun. at: from the middle of the pane and from its sill. */
export const office = (at: Node, own: Node, eye: Node, tall: Node, storey: Node) => {
  const way = normalize(eye), dz = way.z.abs().max(0.03), dy = way.y, high = tall.sub(at.y).add(0.12)
  const over = select(dy.greaterThan(0.001), high.div(max(dy, 0.001)), 1e3), under = select(dy.lessThan(-0.001), at.y.add(0.4).div(max(dy.negate(), 0.001)), 1e3), back = float(6.5).div(dz)
  const t = min(back, min(over, under)), p = vec2(at.x.add(own.mul(13)).add(way.x.mul(t)), dz.mul(t))
  const on = step(0.42, fract(storey.mul(0.618).add(own.mul(0.35)))), fade = float(1).div(p.y.mul(0.12).add(1))
  const q = p.div(1.2), board = fract(q).sub(0.5), lamp = step(max(abs(board.x), abs(board.y)), 0.26).mul(step(0.5, fract(floor(q.x).mul(0.5)))).mul(step(0.5, fract(floor(q.y).mul(0.5).add(0.25))))
  const top_ = mix(vec3(0.2, 0.205, 0.21), vec3(1.5, 1.42, 1.25), lamp.mul(on)).mul(step(0.47, max(abs(board.x), abs(board.y))).mul(-0.4).add(1))
  // Along the back wall desks and screens, over them a shelf here, a picture there.
  const y = at.y.add(dy.mul(t)), things = dice(floor(vec2(p.x.mul(1.7), y.mul(2.4)))), hung = dice(floor(vec2(p.x.div(1.3), 5))), frame = step(abs(fract(p.x.div(1.3)).sub(0.5)), hung.mul(0.25).add(0.1)).mul(step(abs(y.sub(1.65)), 0.3)).mul(step(0.45, hung))
  const wall_ = mix(mix(vec3(0.27, 0.26, 0.24), vec3(0.1, 0.13, 0.17), frame), vec3(0.09, 0.09, 0.095).mul(things.mul(0.9).add(0.7)), step(y, 0.95).mul(step(0.25, things).mul(0.5).add(0.5)))
  const room = select(over.lessThan(min(back, under)), top_, wall_).mul(mix(0.16, 0.62, on)).mul(fade)
  const shade = smoothstep(-0.01, 0.01, at.y.sub(tall.mul(float(1).sub(fract(own.mul(5.3)).mul(1.5).sub(0.6).clamp(0, 0.85)))))
  return { colour: vec3(0.36, 0.36, 0.35).mul(shade), glow: room.mul(float(1).sub(shade.mul(0.86))) }
}

/** The hall of a block of flats behind its glass door: stone to the hips, letter boxes on one side, a lift at the end, one lamp. at: from the middle of the door and from the ground. */
export const hall = (walls: Walls, at: Node, eye: Node, seed: Node) => {
  const way = normalize(eye), far = float(6.2), wide = float(1.5), high = float(2.75), dz = way.z.abs().max(0.03), dx = way.x.abs().max(1e-3).mul(way.x.greaterThanEqual(0).select(1, -1)), dy = way.y.abs().max(1e-3).mul(way.y.greaterThanEqual(0).select(1, -1))
  const tx = wide.mul(dx.greaterThan(0).select(1, -1)).sub(at.x).div(dx).max(0), ty = dy.greaterThan(0).select(high, 0).sub(at.y).div(dy).max(0), tz = far.div(dz), t = min(tx, min(ty, tz))
  const p = vec3(at.x.add(way.x.mul(t)), at.y.add(way.y.mul(t)), dz.mul(t)).toVar(), end = step(tz, min(tx, ty)), level = step(ty, min(tx, tz))
  const paint = mix(vec3(0.5, 0.44, 0.34), vec3(0.42, 0.44, 0.42), step(0.5, fract(seed.mul(7.1)))), stone = mix(vec3(0.3, 0.24, 0.17), vec3(0.1, 0.11, 0.1), step(0.5, fract(seed.mul(13.3)))), veins = walls.grain(WALLS.cream, p.zy.div(1.3))
  const side = mix(stone.mul(veins), paint, step(1.15, p.y)), q = vec2(p.z.sub(1.6), p.y.sub(1.25)).div(vec2(0.24, 0.13)), box = step(0, q.x).mul(step(q.x, 6)).mul(step(0, q.y)).mul(step(q.y, 4)).mul(step(0, p.x))
  const slot = fract(q), metal_ = vec3(0.34, 0.28, 0.17).mul(step(0.06, min(min(slot.x, slot.x.oneMinus()), min(slot.y, slot.y.oneMinus()))).mul(0.8).add(0.2))
  const lift = step(abs(p.x.sub(0.35)), 0.5).mul(step(p.y, 2.1)), back = mix(paint, vec3(0.3, 0.31, 0.32).mul(step(0.012, abs(p.x.sub(0.35)))), lift)
  const tiles = fract(floor(p.x.div(0.4)).add(floor(p.z.div(0.4))).mul(0.5)).mul(2), ground = mix(vec3(0.34, 0.31, 0.26), vec3(0.13, 0.11, 0.09), tiles)
  const what = mix(mix(mix(side, metal_, box), back, end), select(dy.greaterThan(0), vec3(0.6), ground), level)
  const lamp = float(1).div(vec3(p.x, p.y.sub(2.6), p.z.sub(3.4)).length().mul(0.75).add(0.5)), day = float(0.55).div(p.z.mul(0.7).add(1)), bulb = step(vec2(p.x, p.z.sub(3.4)).length(), 0.17).mul(level).mul(step(0, dy))
  return what.mul(vec3(1, 0.78, 0.5).mul(lamp).mul(mix(0.45, 1.1, step(0.4, fract(seed.mul(3.7))))).add(vec3(0.8, 0.9, 1).mul(day))).add(vec3(2.4, 1.9, 1.2).mul(bulb))
}

export const slatted = (paint: Node, y: Node, step_: number, blur: Node) => {
  const s = fract(y.div(step_))
  const seen = saturate(float(step_ * 0.45).div(blur.add(1e-4)).sub(0.4))
  return { colour: paint.mul(mix(0.78, mix(0.42, 1.08, smoothstep(0.0, 0.55, s)), seen)), slope: vec2(0, s.sub(0.5).mul(-0.9).mul(seen)) }
}

/** The sheet of letters, drawings, cards and plates; see src/city/signs.ts. */
export class Signs {
  readonly map = stack(SHEET.size, SHEET.count, false)
  readonly ready: Promise<void>
  constructor(plates: string[]) { this.ready = this.load(plates) }
  private async load(plates: string[]) {
    const all = await squares('look/signs.webp', SHEET.size), data = this.map.image.data as unknown as Uint8Array, count = SHEET.size ** 2
    for (let k = 0; k < SHEET.cards; k++) for (let c = 0; c < 4; c++) { const grey = all[k * 4 + c], at = k * count * 4 + c; for (let i = 0; i < count; i++) data[at + i * 4] = grey[i * 4] }
    data.set(all[SHEET.cards * 4], SHEET.cards * count * 4)
    for (let c = 0; c < 8 && c * 64 < plates.length; c++) {
      const grey = plateSheet(plates.slice(c * 64, c * 64 + 64)), at = (SHEET.plates + (c >> 2)) * count * 4 + (c & 3)
      for (let i = 0; i < count; i++) data[at + i * 4] = grey[i * 4]
    }
    this.map.needsUpdate = true
  }
  private pick(layer: Node, at: Node, level: Node): Node { return texture(this.map, at).depth(layer).level(level) }
  /** Metres from the edge of the letters of a line, more than nothing outside. at: from the middle of the line; size: height of the letters. */
  away(line: Node, at: Node, size: Node, blur: Node): Node {
    const point = size.div(SHEET.row - 2 * SHEET.reach), q = at.div(point)
    const row = line.mod(SHEET.rows), channel = floor(line.div(SHEET.rows)).mod(4), layer = floor(line.div(SHEET.rows * 4))
    const t = this.pick(layer, vec2(q.x.clamp(-505, 505).div(SHEET.size).add(0.5), row.mul(SHEET.row).add(SHEET.row / 2).sub(q.y.clamp(-45, 45)).div(SHEET.size)), blur.div(point).max(1).log2().sub(0.5).clamp(0, 4))
    const here = select(channel.lessThan(0.5), t.r, select(channel.lessThan(1.5), t.g, select(channel.lessThan(2.5), t.b, t.a)))
    const out = max(abs(q.x).sub(SHEET.size / 2 - 7), 0)
    return float(0.5).sub(here).mul(2 * SHEET.reach).add(out).mul(point)
  }
  /** One of sixteen drawings (channel 0), figures (1) or tags (2) on a square of 1; what comes back is as stored. */
  mark(n: Node, channel: number, at: Node, blur: Node): Node {
    const t = this.pick(float(SHEET.marks), vec2(n.mod(4), floor(n.div(4))).add(at.clamp(0.01, 0.99)).div(4), blur.mul(256).max(1).log2().clamp(0, 5))
    return [t.r, t.g, t.b, t.a][channel]
  }
  /** The painted tile, over and over. */
  tile(at: Node, blur: Node): Node { return this.pick(float(SHEET.marks), at, blur.mul(1024).max(1).log2().clamp(0, 9)).a }
  card(n: Node, at: Node, blur: Node): Node { return pow(this.pick(float(SHEET.cards), vec2(n.mod(4), floor(n.div(4))).add(at.clamp(0.01, 0.99)).div(4), blur.mul(256).max(1).log2().clamp(0, 5)).rgb, 2.2) }
  plate(n: Node, at: Node, blur: Node): Node {
    const k = n.mod(64), channel = floor(n.div(64)).mod(4), t = this.pick(floor(n.div(256)).add(SHEET.plates), vec2(k.mod(4), floor(k.div(4))).add(at.clamp(0.01, 0.99)).div(vec2(4, 16)), blur.mul(256).max(1).log2().clamp(0, 4))
    return select(channel.lessThan(0.5), t.r, select(channel.lessThan(1.5), t.g, select(channel.lessThan(2.5), t.b, t.a)))
  }
}
/** Names of streets in white on black, four a row: "CALLE DE" small, the rest large. */
function plateSheet(names: string[]) {
  const pen = new OffscreenCanvas(SHEET.size, SHEET.size).getContext('2d', { willReadFrequently: true })!
  pen.fillStyle = '#000'; pen.fillRect(0, 0, SHEET.size, SHEET.size); pen.fillStyle = '#fff'; pen.textAlign = 'center'; pen.textBaseline = 'middle'
  names.forEach((name, i) => {
    const x = (i % 4) * 256 + 128, y = Math.floor(i / 4) * 64, cut = /^((?:Calle|Plaza|Avenida|Paseo|Travesía|Cuesta|Costanilla|Glorieta|Ronda|Callejón|Carrera|Corredera|Pasaje|Postigo|Puerta)(?: (?:de las|de los|de la|del|de))?) (.+)$/i.exec(name)
    const [small, large] = cut ? [cut[1], cut[2]] : ['', name]
    if (small) { pen.font = '700 15px "Liberation Sans", Arial, sans-serif'; pen.fillText(small.toUpperCase(), x, y + 17, 220) }
    pen.font = '700 27px "Liberation Sans", Arial, sans-serif'; pen.fillText(large.toUpperCase(), x, y + (small ? 41 : 33), 226)
  })
  return pen.getImageData(0, 0, SHEET.size, SHEET.size).data
}

/** What a shop front is made of, see FRONT. at: along and up, up: over the pavement, side: metres from the edge of the opening. */
export const clad = (look: Look, walls: Walls, signs: Signs, front: Node, paint: Node, seed: Node, at: Node, up: Node, blur: Node) => {
  const colour = paint.toVar(), rough = float(0.4).toVar(), slope = vec2(0).toVar(), fine = saturate(float(0.02).div(blur.add(1e-4)).sub(0.4))
  If(is(front, FRONT.wood), () => {
    // Oil paint, coat upon coat, dull and chipped where hands and feet come.
    const brush = noise(at.mul(vec2(31, 1.7))), chips = noise(at.mul(vec2(13, 5))).mul(0.55).add(noise(at.mul(41)).mul(0.45))
    const worn = smoothstep(0.8, 0.84, chips.add(smoothstep(0.55, 0.05, up).mul(0.2)).add(fract(seed.mul(61)).sub(0.5).mul(0.12))), faded = noise(at.mul(vec2(0.9, 0.4)))
    colour.assign(mix(paint.mul(brush.mul(0.2).add(0.84)).mul(faded.mul(0.24).add(0.9)), mix(paint, vec3(0.2, 0.17, 0.13), 0.55), worn.mul(0.75))); rough.assign(mix(0.3, 0.75, worn)); slope.assign(vec2(brush.sub(0.5).mul(0.05).mul(fine), 0))
  }).ElseIf(is(front, FRONT.stone), () => {
    const st = plates(at, 0.92, 0.61, 0.004, blur), v = dice(st.cell.add(seed.mul(91)))
    colour.assign(paint.mul(mix(vec3(1), walls.grain(WALLS.cream, at.div(1.7).add(v.mul(5))), 0.6)).mul(v.mul(0.14).add(0.92)).mul(float(1).sub(st.joint.mul(0.6)))); rough.assign(0.5)
  }).ElseIf(is(front, FRONT.marble), () => {
    const st = plates(at, 1.3, 1.7, 0.002, blur), v = dice(st.cell.add(seed.mul(91))), q = at.div(1.4).add(v.mul(5))
    colour.assign(paint.mul(select(paint.g.lessThan(0.2), walls.grain(WALLS.dark, q), walls.grain(WALLS.cream, q))).mul(float(1).sub(st.joint.mul(0.6)))); rough.assign(0.14); slope.assign(vec2(v.sub(0.5), fract(v.mul(37)).sub(0.5)).mul(0.008))
  }).ElseIf(is(front, FRONT.tiles), () => {
    // Painted tiles as high as the hips, plain ones over them.
    const low = step(up, 1.06), size = mix(0.15, 0.14, low), p = at.div(size), st = plates(at, size, size, 0.0012, blur), v = dice(st.cell.add(3)), g = signs.tile(p, blur.div(size)), rim = low.mul(step(0.99, up))
    const drawn = mix(mix(vec3(0.03, 0.09, 0.32), vec3(0.62, 0.4, 0.06), smoothstep(0.45, 0.7, g)), vec3(0.72, 0.7, 0.62), smoothstep(0.8, 0.95, g))
    colour.assign(mix(paint, drawn, low).mul(v.mul(0.16).add(0.9)).mul(float(1).sub(st.joint.mul(0.45))).mul(float(1).sub(rim.mul(0.7)))); rough.assign(0.13); slope.assign(vec2(v.sub(0.5), fract(v.mul(37)).sub(0.5)).mul(0.03).mul(fine))
  }).Else(() => {
    const st = plates(at, 1.25, 2.6, 0.0025, blur)
    colour.assign(paint.mul(noise(at.mul(vec2(1.3, 0.6))).mul(0.12).add(0.93)).mul(float(1).sub(st.joint.mul(0.7)))); rough.assign(0.34)
  })
  // Splashes from the pavement.
  colour.assign(mix(colour, vec3(0.17, 0.155, 0.135), smoothstep(0.55, 0, up).mul(noise(at.mul(vec2(5, 2))).mul(0.5).add(0.2)))); rough.assign(mix(rough, 0.8, smoothstep(0.45, 0, up).mul(0.6)))
  return { colour, rough, slope }
}

/** Light of a sign against the sun of an autumn day. */
const LAMP = 1.6
/** Height of the letters over their board, by KIND. */
const PROUD = [0, 0.035, 0.075, 0.06, 0, 0, 0, 0.022, 0.032]
export interface Board { line: Node; kind: Node; size: Node; front: Node; paint: Node; board: Node; ink: Node; seed: Node }
/**
 * A board with its letters standing out from it: the look goes back towards the eye as far as the letters are high, then
 * down along it until it meets one. q: metres from the middle of the board; eye, sun: in the wall's own axes; half: of the board.
 */
export const lettered = (look: Look, walls: Walls, signs: Signs, s: Board, q: Node, half: Node, at: Node, eye: Node, sun: Node, blur: Node, near: boolean) => {
  const k = (...n: number[]) => is(s.kind, ...n), away = (p: Node) => signs.away(s.line, p, s.size, blur)
  const proud = float(PROUD.reduceRight((rest: Node, h, i) => select(k(i), h, rest), float(0))).toVar()
  // The board: of one piece with the front, or a thing of its own.
  const same = s.front.greaterThan(0.5).and(s.board.sub(s.paint).length().lessThan(0.003))
  const colour = s.board.toVar(), rough = float(0.42).toVar(), slope = vec2(0).toVar(), metal = float(0).toVar(), glow = vec3(0).toVar(), cast = float(1).toVar(), crease = float(1).toVar()
  If(same.or(k(KIND.brass)), () => { const c = clad(look, walls, signs, select(k(KIND.brass), float(FRONT.marble), s.front), s.board, s.seed, at, float(3), blur); colour.assign(c.colour); rough.assign(c.rough); slope.assign(c.slope) })
    .Else(() => { colour.mulAssign(noise(at.mul(vec2(1.1, 3))).mul(0.14).add(0.92)) })
  const edge = min(half.x.sub(abs(q.x)), half.y.sub(abs(q.y))).toVar(), soft = max(blur, 0.0015)
  const ring = (from: number, wide: number) => smoothstep(wide / 2, -wide / 2, abs(edge.sub(from + wide / 2)).sub(soft.mul(0.5))).mul(saturate(float(wide * 1.5).div(soft)))

  // Where the look meets the letters.
  const slant = eye.xy.div(max(eye.z.abs(), 0.12)).negate().toVar(), z = float(0).toVar(), hit = float(0).toVar(), p = q.toVar()
  const flatly = away(q).toVar(), d = flatly.toVar()
  if (near) If(proud.greaterThan(0.01).and(blur.lessThan(0.02)), () => {
    z.assign(proud)
    const run = max(slant.length(), 0.02)
    for (let i = 0; i < 10; i++) If(hit.lessThan(0.5).and(z.greaterThan(0)), () => {
      p.assign(q.add(slant.mul(z))); d.assign(away(p))
      If(d.lessThan(soft.mul(0.35)), () => { hit.assign(1) }).Else(() => { z.subAssign(d.mul(0.8).add(0.0004).div(run)) })
    })
    // Whoever still creeps along an edge when the steps run out has as good as met it.
    If(hit.lessThan(0.5).and(z.greaterThan(0)).and(d.lessThan(0.014)), () => { hit.assign(1) })
    If(hit.lessThan(0.5), () => { z.assign(0); p.assign(q); d.assign(flatly) })
  })
  const flank = hit.mul(step(z, proud.mul(0.97))).toVar()
  const cover = select(hit.greaterThan(0.5), 1, smoothstep(soft.mul(0.6), soft.mul(-0.6), d)).toVar()
  // What the letters keep from the board: the sun, and some of the sky close to them.
  if (near) If(proud.greaterThan(0.01).and(hit.lessThan(0.5)).and(blur.lessThan(0.02)).and(sun.z.greaterThan(0.02)), () => {
    const least = float(1).toVar(), lean = sun.xy.div(max(sun.z, 0.05))
    for (const t of [0.12, 0.35, 0.65, 1]) least.assign(min(least, away(q.add(lean.mul(proud.mul(t)))).add(select(k(KIND.halo), step(t, 0.3), 0))))
    cast.assign(smoothstep(-0.003, 0.005, least))
  })
  crease.assign(mix(mix(0.55, 1, smoothstep(0, 0.05, flatly)), 1, max(cover, step(proud, 0.01))))
  const warm = vec3(1, 0.8, 0.52)
  If(k(KIND.painted, KIND.glass, KIND.enamel), () => {
    const gold = k(KIND.glass), plate = k(KIND.enamel)
    If(gold, () => { rough.assign(0.05); colour.assign(s.board) })
    // Fired glass on sheet iron: it bulges, and rust eats in from the rim.
    If(plate, () => {
      const rust = smoothstep(0.03, 0.005, edge.sub(noise(at.mul(19)).mul(0.03))).mul(step(0.45, noise(at.mul(3.1)))), dim = smoothstep(0.1, 0, edge)
      colour.assign(mix(s.board, vec3(0.13, 0.05, 0.02), rust)); rough.assign(mix(0.14, 0.9, rust)); slope.assign(vec2(q.x.sign().mul(step(half.x.sub(abs(q.x)), 0.1)), q.y.sign().mul(step(half.y.sub(abs(q.y)), 0.1))).mul(dim).mul(0.28))
    })
    // A sign writer's shade below the letters, and a line all round.
    const shade = smoothstep(soft.mul(0.6), soft.mul(-0.6), away(q.add(vec2(-0.09, 0.09).mul(s.size)))).mul(step(0.45, s.seed)).mul(select(k(KIND.painted), 1, 0))
    colour.assign(mix(colour, s.board.mul(0.25).add(s.ink.mul(vec3(0.22, 0.05, 0.03))), shade.mul(0.85)))
    const line = max(ring(0.045, 0.012), ring(0.066, 0.004)).mul(step(0.3, fract(s.seed.mul(7.7)))), gone = noise(at.mul(29)).mul(0.5).add(noise(at.mul(7)).mul(0.5)), kept = select(k(KIND.painted), smoothstep(0.82, 0.7, gone), 1)
    const on = max(cover, line).mul(kept)
    colour.assign(mix(colour, s.ink.mul(mix(1, 0.86, smoothstep(-0.002, -0.012, d).mul(select(gold, 1, 0)))), on)); metal.assign(select(gold, on.mul(0.6), 0)); rough.assign(mix(rough, select(gold, 0.28, rough), on))
  }).ElseIf(k(KIND.box), () => {
    // Tubes behind a sheet of plastic: a little brighter where they are.
    const tubes = sin(q.x.mul(5.1).add(s.seed.mul(30))).mul(0.05).add(0.95).mul(smoothstep(-0.02, 0.16, edge).mul(0.35).add(0.65)), rim = step(edge, 0.03)
    const face = mix(s.board, s.ink, cover)
    colour.assign(mix(face.mul(0.6), vec3(0.28, 0.285, 0.29), rim)); rough.assign(0.2); glow.assign(face.mul(tubes).mul(LAMP).mul(float(1).sub(rim)))
  }).ElseIf(k(KIND.neon), () => {
    const over = away(q.add(slant.mul(proud))).toVar(), tube = smoothstep(soft, soft.negate(), over.add(0.002)), core = smoothstep(0, -0.012, over)
    colour.assign(mix(colour, vec3(0.5), tube)); rough.assign(mix(rough, 0.1, tube)); cover.assign(0)
    glow.assign(mix(s.ink.mul(max(flatly, 0).div(-0.05).exp().mul(0.5).add(max(flatly, 0).div(-0.2).exp().mul(0.12))), mix(s.ink, vec3(1, 0.93, 0.88), core.mul(0.55)).mul(2.2), tube).mul(LAMP))
  }).Else(() => {
    const brass = k(KIND.brass), lamps = k(KIND.lit), behind = k(KIND.halo)
    // Letters: their faces, and the sides turned towards wherever the edge runs.
    const e = max(soft, 0.002), lean = vec2(away(p.add(vec2(e, 0))).sub(away(p.sub(vec2(e, 0)))), away(p.add(vec2(0, e))).sub(away(p.sub(vec2(0, e))))), way = lean.div(max(lean.length(), 1e-5))
    const face = s.ink.mul(select(brass, noise(at.mul(vec2(3, 40))).mul(0.2).add(0.85), noise(at.mul(6)).mul(0.08).add(0.95)))
    const side = select(lamps, vec3(0.06), s.ink.mul(0.75))
    If(cover.greaterThan(0), () => {
      colour.assign(mix(colour, mix(face, side, flank), cover)); rough.assign(mix(rough, select(brass, 0.26, select(lamps, 0.24, 0.36)), cover)); metal.assign(cover.mul(select(brass, 1, 0)))
      slope.assign(mix(mix(slope, way.mul(smoothstep(-0.006, 0, d)).mul(0.5).mul(saturate(float(0.004).div(soft))), cover), way.mul(0.93), flank))
    })
    // Lamps behind the letters shine on the board and on the foot of their sides.
    glow.assign(select(lamps, mix(s.ink.mul(max(flatly, 0).div(-0.03).exp()).mul(0.16), s.ink.mul(1.25).mul(float(1).sub(flank)), cover), select(behind, warm.mul(mix(max(flatly, 0).div(-0.055).exp().mul(float(1).sub(cover)).mul(0.85).mul(colour.add(0.25)), z.div(-0.012).exp().mul(0.3), flank)), vec3(0))).mul(LAMP))
  })
  return { colour, rough, slope, metal, glow, cast, crease }
}
