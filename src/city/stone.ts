/** The one shader of stone, brick, slate, bronze and glass: for the models by themselves, and for the bays of the great houses, which are kept once and drawn in many places. */
import * as THREE from 'three/webgpu'
import { reader, settled, type View } from '../core/herd'
import { flood } from '../light/flood'
import { evening } from '../light/hour'
import type { Light } from '../look/lit'
import { bend, S } from '../look/surfaces'
import { dot, abs, atan, attribute, cameraPosition, cos, finding, flat, float, floor as down, Fn, fract, frontFacing, fwidth, If, max, mix, mod, normalGeometry, normalize, normalWorldGeometry, positionGeometry, positionPrevious, positionWorld, pow, saturate, select, sin, smoothstep, step, time, uniform, varying, vec2, vec3, type Node } from '../look/tsl'
import { dice, noise, ripples, stones } from './ground'
import { GLASS } from './kits'
import { FREE, LEDGE, STUFF, THIN } from './shape'

/** n: which way the surface looks; other_: a number that tells the panes of a bay from those of the same bay elsewhere. */
function surface(light: Light, n: Node, other_?: Node) {
  const look = light.look, at = positionWorld, feel = varying(attribute('feel', 'vec4')), tone = varying(attribute('tone', 'vec3'))
  const marks = mod(feel.w, THIN), aloft = step(LEDGE - 0.5, marks), free = step(FREE - 0.5, marks).sub(aloft), kind = marks.sub(free.mul(FREE)).sub(aloft.mul(LEDGE)), is = (k: number) => step(abs(kind.sub(k)), 0.5)
  const f = finding(() => {
    // Laid on from the side the surface looks to.
    const a = abs(n), flat_ = select(a.y.greaterThan(0.7), at.xz, select(a.x.greaterThan(a.z), at.zy, at.xy)).toVar(), upright = step(a.y, 0.7)
    const stone = is(1), marble = is(5), slate = is(2), water = is(3), brick = is(4), pane = is(GLASS), solid = max(stone, marble)
    // Shade made in Blender comes in as less than no light of its own.
    const shut = max(feel.z.negate(), 0).toVar(), sharp = float(1).sub(smoothstep(0.03, 0.2, fwidth(flat_.y)))
    const coarse = noise(flat_.mul(0.33)), fine = noise(flat_.mul(vec2(1.9, 0.95)).add(7)), grain = look.grain(S.concrete, flat_.div(1.9))
    const colour = tone.mul(mix(vec3(1), grain, solid.mul(0.75).add(0.1))).toVar()
    // Blocks of a hand's height and more, every row shifted by half, no two of one colour, their edges worn round.
    const row = flat_.y.div(0.62), c = vec2(flat_.x.div(1.24).add(down(row).mul(0.5)), row), e = fract(c).sub(0.5).toVar(), edge = abs(e)
    const joint = max(smoothstep(0.5 - 0.018, 0.5 - 0.004, edge.y), smoothstep(0.5 - 0.009, 0.5 - 0.002, edge.x)).mul(stone).mul(upright).mul(sharp).toVar()
    const each = noise(down(c).mul(3.7).add(0.5)), other = noise(down(c).mul(1.9).add(9.5))
    colour.mulAssign(mix(vec3(1), mix(vec3(0.86, 0.85, 0.84), vec3(1.1, 1.07, 1.02), each).mul(other.mul(0.1).add(0.95)), stone))
    colour.mulAssign(float(1).sub(joint.mul(0.5)))
    // Two centuries of soot and rain: broad clouds, and dark runs down from every ledge and out of every corner.
    colour.mulAssign(mix(vec3(1), mix(vec3(0.82, 0.79, 0.74), vec3(1.05), smoothstep(0.2, 0.62, coarse.mul(0.55).add(fine.mul(0.45)))), solid))
    // Deep in an arch no rain runs: there the grime lies evenly.
    const deep = smoothstep(0.3, 0.6, shut), wet = noise(vec2(flat_.x.mul(3.3), flat_.y.mul(0.16)).add(3)).mul(0.65).add(noise(vec2(flat_.x.mul(11), flat_.y.mul(0.35))).mul(0.35)), runs = mix(wet, coarse, deep)
    const soot = smoothstep(0.12, 0.75, shut.mul(0.6).add(shut.mul(runs).mul(0.9))).mul(solid.add(brick.mul(0.6)))
    colour.mulAssign(mix(vec3(1), vec3(0.6, 0.55, 0.48), soot))
    // Where water stands on ledges the stone goes grey and green.
    colour.mulAssign(mix(vec3(1), mix(vec3(0.62, 0.62, 0.56), vec3(0.9), fine), smoothstep(0.75, 0.95, n.y).mul(solid)))
    const scale = fract(vec2(flat_.x.div(0.32).add(down(flat_.y.div(0.22)).mul(0.5)), flat_.y.div(0.22)))
    colour.mulAssign(mix(1, smoothstep(0, 0.16, scale.y).mul(0.4).add(0.68).mul(noise(down(flat_.div(vec2(0.32, 0.22))).mul(1.7)).mul(0.35).add(0.8)), slate))
    colour.assign(mix(colour, tone.mul(look.grain(S.brick, flat_.div(1.1))).mul(mix(vec3(1), vec3(0.6, 0.55, 0.5), soot)), brick))
    // White tiles in the stairs of the Metro, glazed, each a little out of line, their joints grey.
    const tile = is(STUFF.tile), t = vec2(flat_.x.div(0.2).add(down(flat_.y.div(0.1)).mul(0.5)), flat_.y.div(0.1)), rim = abs(fract(t).sub(0.5)), grout = max(smoothstep(0.455, 0.49, rim.y), smoothstep(0.478, 0.495, rim.x)).mul(smoothstep(0.09, 0.02, fwidth(flat_.y)))
    colour.mulAssign(mix(vec3(1), mix(vec3(noise(down(t).mul(2.3)).mul(0.2).add(0.86)), vec3(0.42, 0.4, 0.37), grout).mul(coarse.mul(0.25).add(0.82)), tile))
    // Broken tiles, no two of one shape, white and green in strokes as if they had been swept: laid in rows that wander, most of them cracked across. Along a wall they run on round its corners.
    // Worked out only where they lie: all stone of the city goes through here.
    const seam = float(0).toVar(), tilt = vec2(0).toVar(), wide = fwidth(flat_.x).add(fwidth(flat_.y))
    If(is(STUFF.mosaic).greaterThan(0.5), () => {
      const laid = select(a.y.greaterThan(0.7), at.xz, vec2(at.x.sub(at.z).mul(0.85), at.y)).toVar(), wander = vec2(noise(laid.mul(2.1)), noise(laid.mul(2.1).add(31))).toVar(), q = laid.div(0.085).add(wander.mul(5)), bit = down(q), lies = fract(q).sub(0.5), odd = dice(bit), crack = lies.x.mul(select(odd.greaterThan(0.5), 1, -1)).add(lies.y), half = bit.mul(1.31).add(step(0, crack).mul(7.7)), hue = dice(half.add(3.1)).toVar()
      const near = smoothstep(0.075, 0.018, wide)
      seam.assign(max(max(smoothstep(0.42, 0.47, abs(lies.x)), smoothstep(0.42, 0.47, abs(lies.y))), smoothstep(0.075, 0.03, abs(crack))).mul(near))
      tilt.assign(vec2(hue, dice(half.add(9.7))).sub(0.5).mul(near))
      const swept = noise(vec2(laid.x.mul(0.9).add(laid.y.mul(1.2)).add(wander.x.mul(0.35)), laid.y.mul(0.6).sub(laid.x.mul(0.3)).add(wander.y.mul(0.3))).mul(vec2(4.2, 1.1))).mul(0.42).add(noise(laid.mul(vec2(9, 5))).mul(0.16)).add(noise(laid.mul(vec2(0.6, 1.1)).add(wander.mul(0.3))).mul(0.22)).add(noise(laid.mul(0.17).add(5)).mul(0.2)), greens = smoothstep(0.3, 0.72, swept.add(hue.sub(0.5).mul(near.mul(0.42).add(0.1))))
      const glazed = mix(tone, tone.mul(mix(vec3(0.42, 0.72, 0.52), vec3(0.17, 0.46, 0.27), hue.mul(near).add(float(1).sub(near).mul(0.5)))), greens.mul(0.85)).mul(mix(1, hue.mul(0.3).add(0.85), near)).mul(coarse.mul(0.16).add(0.92))
      colour.assign(mix(glazed, vec3(0.44, 0.45, 0.41), seam))
    })
    // Setts of grey granite, a finger's breadth of water over them.
    const setts = is(STUFF.setts), blur = max(fwidth(at.x), fwidth(at.z))
    If(setts.greaterThan(0.5), () => {
      const sett = stones(at.xz.add(noise(at.xz.mul(1.3)).mul(0.12)).add(noise(at.xz.mul(7)).mul(0.022)), 0.13, 0.12, 0.009, blur)
      colour.assign(tone.mul(dice(sett.cell).mul(0.55).add(0.72)).mul(mix(1, 0.34, sett.joint)).mul(coarse.mul(0.3).add(0.8)))
    })
    // Walls of the old churches: narrow bricks in thick mortar, and between their courses boxes of dark rubble, no two of one width, here and there one left out.
    // `rubble`: those of the great houses, where larger and paler stones fill almost all of it between single courses.
    // `flints`: a field of such stones alone, as pale or grey as its paint says.
    const bare = is(STUFF.flints), field = max(is(STUFF.rubble), bare), flint = max(is(STUFF.flint), field)
    If(flint.greaterThan(0.5), () => {
      // On the ground they are pebbles, a third as large.
      flat_.mulAssign(mix(1, 3, bare.mul(float(1).sub(upright))))
      const near = smoothstep(mix(0.06, 0.1, bare), 0.012, wide), at_ = flat_.add(noise(flat_.mul(2.3)).sub(0.5).mul(0.07)).toVar(), course = at_.y.div(0.92), row_ = down(course), high_ = fract(course), along = at_.x.div(mix(1.95, 2.7, field)).add(dice(vec2(row_, 3.3)).mul(0.9)), one_ = vec2(down(along), row_), odd = dice(one_.add(11.3))
      const box = smoothstep(0.015, 0.045, float(0.5).sub(abs(fract(along).sub(0.5))).sub(mix(0.035, 0.12, dice(one_.add(4.1))).mul(mix(1, 0.3, field)))).mul(smoothstep(0.02, 0.06, high_)).mul(smoothstep(0.74, 0.7, high_.sub(field.mul(0.1)))).mul(step(odd, mix(0.88, 0.97, field))).max(bare).toVar()
      const b = vec2(flat_.x.div(0.31).add(down(flat_.y.div(0.088)).mul(0.5)), flat_.y.div(0.088)), eb = abs(fract(b).sub(0.5)), bed = max(smoothstep(0.24, 0.33, eb.y), smoothstep(0.455, 0.48, eb.x)).mul(near).add(float(1).sub(near).mul(0.4))
      const bricks = mix(tone.mul(dice(down(b)).mul(near).mul(0.7).add(float(1).sub(near.mul(0.35)))), vec3(0.34, 0.27, 0.2), bed.mul(0.75))
      // Stones as they came out of the field: rounded, of all widths, bedded in mortar.
      const lies_ = flat_.add(vec2(noise(flat_.mul(4.3).add(9)), noise(flat_.mul(4.1).add(23))).sub(0.5).mul(0.11)), tall = mix(0.155, 0.215, field), layer = down(lies_.y.div(tall)), across_ = lies_.x.div(mix(0.17, 0.3, dice(vec2(layer, 5.1))).mul(mix(1, 1.3, field))).add(dice(vec2(layer, 8.7))), stone_ = vec2(down(across_), layer), hue = dice(stone_)
      const q_ = abs(vec2(fract(across_), fract(lies_.y.div(tall))).sub(0.5)), bulge = max(q_.sub(vec2(0.24, 0.12)), 0).length(), gap = smoothstep(0.2, 0.33, bulge).mul(near.mul(0.75).add(0.25))
      const rubble = mix(mix(mix(vec3(0.12, 0.1, 0.088), vec3(0.19, 0.155, 0.115), field), mix(vec3(0.34, 0.27, 0.2), vec3(0.46, 0.375, 0.26), field), hue.mul(mix(hue, 1, field))).mul(noise(flat_.mul(19)).mul(0.45).add(0.78)).mul(mix(1.12, 0.7, smoothstep(0.05, 0.26, bulge).mul(near))), mix(vec3(0.33, 0.265, 0.195), vec3(0.41, 0.34, 0.245), field), gap).mul(mix(vec3(1), tone.mul(2.6), bare))
      tilt.assign(vec2(fract(across_), fract(lies_.y.div(tall))).sub(0.5).mul(smoothstep(0.02, 0.3, bulge)).mul(box).mul(near).mul(2.6))
      colour.assign(mix(bricks, rubble.mul(mix(vec3(1), grain.mul(noise(flat_.mul(47)).mul(0.5).add(0.78)), field)), box).mul(coarse.mul(0.3).add(0.85)).mul(mix(vec3(1), vec3(0.6, 0.55, 0.5), soot)))
    })
    // Flat domes of brick, laid in rings round the middle of each: from there its corners count, ten metres to the whole.
    const vault = is(STUFF.vault)
    If(vault.greaterThan(0.5), () => {
      const p = tone.xy.sub(0.5).mul(10), r = p.length().div(0.098), ring = down(r), many = max(down(ring.add(0.5).mul(1.95)), 1), b = atan(p.y, p.x).div(Math.PI * 2).add(0.5).mul(many).add(dice(vec2(ring, tone.z.mul(91)))), near = smoothstep(0.5, 0.12, fwidth(r)), one_ = vec2(down(b), ring)
      const bed = max(smoothstep(0.3, 0.42, abs(fract(r).sub(0.5))), smoothstep(0.45, 0.485, abs(fract(b).sub(0.5)))).mul(near).add(float(1).sub(near).mul(0.3))
      // Here and there salt has come out of the bricks, white.
      const salt = smoothstep(0.62, 0.8, noise(at.xz.mul(0.9)).mul(0.7).add(noise(at.xz.mul(6)).mul(0.35))).mul(0.45)
      colour.assign(mix(mix(vec3(0.3, 0.115, 0.06), vec3(0.42, 0.2, 0.115), dice(one_)).mul(mix(1, dice(one_.add(5)).mul(0.5).add(0.72), near)), vec3(0.3, 0.27, 0.23), bed.mul(0.8)).add(vec3(0.3).mul(salt)).mul(coarse.mul(0.3).add(0.8)))
      tilt.assign(vec2(dice(one_), dice(one_.add(3))).sub(0.5).mul(near).mul(0.8))
    })
    // Plates of iron left to the rain: dark where it stays dry, orange in runs where it runs down. `lace`: cut through all over in small crooked holes, behind which it is dark by day; in the evening somebody is still up there.
    const lace = is(STUFF.lace), inside_ = float(0).toVar()
    If(max(is(STUFF.rust), lace).greaterThan(0.5), () => {
      const drip = noise(vec2(flat_.x.mul(1.35), flat_.y.mul(0.1)).add(11)).mul(0.62).add(noise(vec2(flat_.x.mul(8.5), flat_.y.mul(0.55))).mul(0.38)), cloud = noise(flat_.mul(1.15).add(4)), spots = noise(flat_.mul(12))
      colour.assign(mix(tone.mul(cloud.mul(0.42).add(spots.mul(0.2)).add(0.7)), vec3(0.33, 0.083, 0.024), smoothstep(0.52, 0.8, drip).mul(0.62)))
      const near = smoothstep(0.2, 0.05, wide), ragged = noise(vec2(flat_.x.add(flat_.y.mul(0.6)).mul(8.5), flat_.y.sub(flat_.x.mul(0.45)).mul(11.5))).mul(0.74).add(noise(flat_.mul(27).add(3)).mul(0.26)), open = mix(0.26, smoothstep(0.575, 0.6, ragged), near).mul(lace).toVar()
      colour.mulAssign(float(1).sub(open.mul(0.93))); inside_.assign(open); seam.assign(open)
    })
    // Sheets of steel and floors of poured concrete: clouds in them, wiped this way and that.
    If(is(STUFF.steel).greaterThan(0.5), () => { colour.assign(tone.mul(noise(vec2(flat_.x.add(flat_.y.mul(0.5)).mul(0.55), flat_.y.sub(flat_.x.mul(0.35)).mul(0.9)).add(2)).mul(0.26).add(noise(vec2(flat_.x.mul(1.7), flat_.y.mul(4.6))).mul(0.2)).add(noise(flat_.mul(17)).mul(0.08)).add(0.74))) })
    // Rain leaves the bronze green where it runs.
    const metal = step(0.3, feel.y).mul(step(feel.y, 0.9))
    colour.assign(mix(colour, vec3(0.11, 0.17, 0.13), metal.mul(smoothstep(0.45, 0.85, fine)).mul(smoothstep(-0.2, 0.7, n.y)).mul(0.6)))
    // Behind a pane: a dark room, curtains drawn more or less, a blind let down to somewhere, here and there a lamp.
    const u = tone.x, v = tone.y, own = other_ ? fract(tone.z.add(other_)) : tone.z, one = fract(own.mul(7.13)), two = fract(own.mul(31.7)), three = fract(own.mul(113.3))
    const drawn = smoothstep(0, 0.03, abs(u.sub(0.5)).sub(mix(0.12, 0.5, one))).mul(step(own, 0.62)), blind = step(float(1).sub(two.mul(0.85)), v).mul(step(0.62, three))
    const folds = u.mul(70).sin().mul(0.12).add(0.88), slats = smoothstep(0.1, 0.3, fract(v.mul(34))).mul(0.25).add(0.75)
    const cloth = mix(vec3(0.03, 0.032, 0.036), vec3(0.4, 0.38, 0.33).mul(folds), drawn), inside = mix(cloth, vec3(0.44, 0.42, 0.37).mul(slats), blind)
    colour.assign(mix(colour, inside, pane))
    const lamp = step(mix(0.88, 0.62, evening), fract(own.mul(57.9))).mul(mix(0.35, 1, max(drawn, blind))).mul(mix(1, 0.55, v)).mul(pane)
    const wave = ripples(at.xz, cameraPosition.sub(at).length()).mul(water.add(setts.mul(0.8)))
    const relief = look.rough(S.concrete, flat_.div(1.9)).xy.mul(solid).mul(0.35)
    const worn = vec2(smoothstep(0.485, 0.5, edge.x).mul(e.x.sign()).mul(0.5), smoothstep(0.47, 0.5, edge.y).mul(e.y.sign()).mul(0.5)).mul(stone).mul(upright).mul(sharp)
    // After sunset lamps at the foot of the walls shine up: never on what looks to the sky.
    const over = max(at.y.sub(light.bake.ground(at.xz)), 0).toVar()
    // Joints and worn blocks stand out in light that comes from below.
    const under = saturate(float(0.5).sub(n.y.mul(0.95)).sub(relief.y.add(worn.y).mul(0.9)))
    // On a front of several storeys each has lamps of its own on the ledge below it.
    const high = mix(over, abs(feel.x), aloft), cold = aloft.mul(step(feel.x, 0))
    const lit = flood(high, flat_.x, upright, cold).mul(under).mul(pow(saturate(float(1).sub(shut)), 1.6)).mul(float(1).sub(water)).mul(float(1).sub(free))
    const turning = is(STUFF.turning)
    // Cloth lets a third of the sun through that falls on its other side.
    const { sun, sunColour, skyColour } = light.bake, through = colour.mul(sunColour.mul(saturate(dot(n.negate(), sun))).mul(light.bake.shaded(at.add(vec3(0, 0.5, 0)))).mul(1.1).add(skyColour.mul(0.16))).mul(is(STUFF.cloth))
    return { colour, rough: mix(mix(feel.x, 0.8, aloft).add(grout.mul(tile).mul(0.5)).add(seam.mul(0.4)), 0.07, pane), slope: wave.add(relief).add(worn).add(vec2(noise(down(t).mul(1.7)), noise(down(t).mul(1.3).add(5))).sub(0.5).mul(tile).mul(0.05)).add(tilt.mul(0.16)), crease: mix(1, 0.62, smoothstep(0.1, -0.7, n.y)).mul(float(1).sub(joint.mul(0.35))).mul(float(1).sub(shut.mul(0.55).mul(float(1).sub(pane)))), metal: feel.y, glow: mix(vec3(1, 0.6, 0.27).mul(inside_).mul(evening).mul(smoothstep(0.3, 0.8, noise(at.xz.mul(0.21).add(at.y.mul(0.33)))).mul(0.26).add(0.05)).add(tone.mul(max(feel.z, 0)).mul(mix(1, mix(0.3, 1, evening), max(is(STUFF.lamp), turning))).mul(mix(1, step(fract(feel.x.sub(time.mul(0.8))), 0.36).mul(0.94).add(0.06), turning))).add(colour.mul(lit)).add(through), vec3(1, 0.62, 0.3).mul(lamp).mul(0.55), pane) }
  })
  return { f, shine: mix(0.04, 0.09, is(GLASS)) }
}

const NONE = new THREE.Vector4()

/** For what has its place by itself. */
export function stone(light: Light) {
  const thin = step(THIN - 0.5, varying(attribute('feel', 'vec4')).w)
  const at = positionWorld, n = normalWorldGeometry.mul(select(frontFacing, 1, mix(1, -1, thin))), { f, shine } = surface(light, n)
  // The air inside a house has no light, and a deep doorway lies inside: such places take theirs from the street before the front.
  // Which way the front looks, where it stands along that way, and how deep it goes.
  const recess = uniform(new THREE.Vector4()).onObjectUpdate(({ object }: { object: THREE.Object3D }) => object.userData.recess ?? NONE)
  const back = recess.z.sub(at.xz.dot(recess.xy)), out = max(back.add(2.5), 0).mul(step(back, recess.w)).mul(step(0.01, recess.w)), airy = at.add(vec3(recess.x, 0, recess.y).mul(out))
  return light.dress(settled(new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })), { at: airy, albedo: f.colour, rough: f.rough, metal: f.metal, normal: bend(n, f.slope), face: n, crease: f.crease.mul(mix(1, 0.6, smoothstep(0, max(recess.w, 0.1), back).mul(step(back, recess.w)))), glow: f.glow, shine, glass: true })
}

/** For a herd of bays, see `stock` and `place` in kits.ts, of which this is the other half. */
export function bays(light: Light, view: View) {
  const read = reader(view), foot = read(0), size = read(1), ends = read(2), c = cos(foot.w), s = sin(foot.w)
  const turned = (d: Node) => vec3(d.x.mul(c).sub(d.z.mul(s)), d.y, d.x.mul(s).add(d.z.mul(c)))
  const m = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide }), g = positionGeometry
  ;(m as any).positionNode = Fn(() => {
    const more = select(g.x.greaterThan(ends.z), ends.y.mul(g.z), select(g.x.lessThan(ends.z.negate()), ends.x.negate().mul(g.z), 0))
    const p = turned(g.mul(size.xyz).add(vec3(more, 0, 0))).add(foot.xyz).toVar()
    positionPrevious.assign(p)
    return p
  })()
  const n = normalize(varying(turned(normalize(normalGeometry.div(size.xyz))))), { f, shine } = surface(light, n, flat(size.w))
  return light.dress(m, { albedo: f.colour, rough: f.rough, metal: f.metal, normal: bend(n, f.slope), face: n, crease: f.crease, glow: f.glow, shine, glass: true })
}
