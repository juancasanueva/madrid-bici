/** Clipped green: hedges of box along lines, drums and cones of yew, crowns cut flat like tables. What they are made of is worked out in the shader, leaf by leaf close by. */
import * as THREE from 'three/webgpu'
import { flood } from '../light/flood'
import type { Light } from '../look/lit'
import { noise, noiseAt } from '../look/noise'
import { bend } from '../look/surfaces'
import { abs, attribute, cameraPosition, cos, dot, finding, float, floor, fract, If, max, mix, normalWorldGeometry, positionWorld, saturate, select, sin, smoothstep, varying, vec2, vec3 } from '../look/tsl'
import { dice } from './ground'
import type { Feel, P3, Paint, Shape } from './shape'
import { divided, type Spot } from './thing'

/** fresh: how much of it is young growth, 0 to 1; needles: 0 leaves of box, 1 the needles of yew. */
export const leaf = (tone: readonly number[], fresh: number, needles = 0): Paint => ({ tone, feel: [fresh, needles, 0, 0] as Feel })
export const BOX = leaf([0.088, 0.128, 0.03], 0.8), YEW = leaf([0.06, 0.1, 0.036], 0.4, 1), LAUREL = leaf([0.062, 0.1, 0.034], 0.5)

/** The gardener's hand: how far the green stands out at a place. */
const uneven = (x: number, y: number, z: number) => (noiseAt(x * 1.9 + y * 1.3, z * 1.9 - y * 0.9) - 0.5) * 0.075 + (noiseAt(x * 6.1 - y * 4.7 + 9, z * 6.1 + y * 5.3) - 0.5) * 0.045
/** Darker where little light comes in: down by the ground. */
const shaded = (paint: Paint, up: number, whole: number): Paint => ({ tone: paint.tone, feel: [paint.feel[0], paint.feel[1], Math.min(1, 0.32 + (up / Math.min(whole, 0.55)) * 0.68), 0] })

/** The section of a hedge, from its left foot over the top to the right one: shares of half its width and of its height. */
const SECTION = [[-0.93, 0], [-1, 0.45], [-0.99, 0.86], [-0.86, 0.985], [0, 1.01], [0.86, 0.985], [0.99, 0.86], [1, 0.45], [0.93, 0]] as const

/** A hedge along a line on the map, cut square with its edges worn round; low: how high it stands, everywhere or at a place; closed: it runs back into itself. */
export function hedge(s: Shape, path: Spot[], low: number | ((x: number, z: number) => number), wide: number, high: number, paint: Paint, { closed = false, step = 0.42 } = {}) {
  const line = divided(closed ? [...path, path[0]] : path, step), last = line.length - 1, n = SECTION.length, first = s.corners
  const ring = (i: number, pull: number, thin: number) => {
    const foot = typeof low === 'number' ? low : low(...line[i])
    const a = line[i ? i - 1 : closed ? last - 1 : 0], b = line[i < last ? i + 1 : closed ? 1 : last], p = line[i], q = i ? line[i - 1] : a, r = i < last ? line[i + 1] : b
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l
    // At a corner the section is drawn out, or the hedge would grow thin there.
    const l0 = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, l1 = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1, bend_ = q === p || r === p ? 1 : ((p[0] - q[0]) * (r[0] - p[0]) + (p[1] - q[1]) * (r[1] - p[1])) / l0 / l1, more = 1 / Math.max(Math.sqrt((1 + bend_) / 2), 0.7)
    SECTION.forEach(([side, up], k) => {
      const [s0, u0] = SECTION[Math.max(k - 1, 0)], [s1, u1] = SECTION[Math.min(k + 1, n - 1)], ax = ((s1 - s0) * wide) / 2, ay = (u1 - u0) * high, m = Math.hypot(ax, ay), nu = -ay / m, ny = ax / m
      // The line runs forward, its right is (-dz, dx).
      const off = (side * wide * more * thin) / 2, y = up * high * (thin < 1 ? 0.97 : 1), x = p[0] - dz * off + dx * pull, z = p[1] + dx * off + dz * pull, d = uneven(x, y, z) * Math.min(1, y * 5 + 0.2)
      const nx = -dz * nu + dx * pull * 9, nz = dx * nu + dz * pull * 9, long = Math.hypot(nx, ny, nz)
      s.corner([x + -dz * nu * d, foot + y + ny * d, z + dx * nu * d], [nx / long, ny / long, nz / long], shaded(paint, y, high))
    })
  }
  const steps: [number, number, number][] = closed ? [] : [[0, -0.07, 0.72]]
  for (let i = 0; i <= last; i++) steps.push([i, 0, 1])
  if (!closed) steps.push([last, 0.07, 0.72])
  steps.forEach((t) => ring(...t))
  for (let j = 0; j + 1 < steps.length; j++) for (let k = 0; k + 1 < n; k++) { const a = first + j * n + k, b = a + n; s.idx.push(a, a + 1, b + 1, a, b + 1, b) }
  // Its ends have corners of their own that look along the line: the leaves lie the way a face looks.
  if (!closed) for (const [j, turn] of [[0, 1], [steps.length - 1, -1]]) {
    const [p, q] = turn > 0 ? [line[0], line[1]] : [line[last], line[last - 1]], l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, own = s.corners, foot = typeof low === 'number' ? low : low(...p)
    for (let k = 0; k < n; k++) { const c = (first + j * n + k) * 3; s.corner([s.pos[c], s.pos[c + 1], s.pos[c + 2]], [(p[0] - q[0]) / l, 0, (p[1] - q[1]) / l], shaded(paint, s.pos[c + 1] - foot, high)) }
    for (let k = 1; k + 1 < n; k++) s.idx.push(...(turn > 0 ? [own, own + k + 1, own + k] : [own, own + k, own + k + 1]))
  }
  return s
}

/** Something cut round about its axis: [metres from it, height] from below upwards; `deep` makes it an oval. */
export function clipped(s: Shape, x: number, z: number, low: number, form: (readonly [number, number])[], paint: Paint, { n = 0, deep = 1, turn = 0, foot = 0 } = {}) {
  const wide = Math.max(...form.map((f) => f[0])), round = n || Math.max(12, Math.min(44, Math.round((wide * 6.28) / 0.3))), first = s.corners, top = form[form.length - 1][1], c0 = Math.cos(turn), s0 = Math.sin(turn)
  form.forEach(([r, y], j) => {
    const [r0, y0] = form[Math.max(j - 1, 0)], [r1, y1] = form[Math.min(j + 1, form.length - 1)], l = Math.hypot(r1 - r0, y1 - y0) || 1, out = (y1 - y0) / l, up = (r0 - r1) / l
    for (let k = 0; k <= round; k++) {
      const a = ((k % round) / round) * Math.PI * 2, u = Math.cos(a) * r, w = Math.sin(a) * r * deep, px = x + u * c0 - w * s0, pz = z + u * s0 + w * c0, d = uneven(px, y, pz) * Math.min(1, r * 2) * 1.2
      const nx = (Math.cos(a) * c0 - Math.sin(a) * s0) * out, nz = (Math.cos(a) * s0 + Math.sin(a) * c0) * out
      s.corner([px + nx * d, low + y + up * d, pz + nz * d] as P3, [nx, up, nz], shaded(paint, Math.max(y - foot, 0) + (foot ? 0.25 : 0), top - foot))
    }
  })
  for (let j = 0; j + 1 < form.length; j++) for (let k = 0; k < round; k++) { const a = first + j * (round + 1) + k, b = a + round + 1; s.idx.push(a, b, b + 1, a, b + 1, a + 1) }
  return s
}

/** A drum of yew, a little wider at the top, its rim worn round. */
export const drum = (r: number, high: number): [number, number][] => [[r * 0.9, 0], [r * 0.95, high * 0.35], [r, high * 0.86], [r * 0.97, high * 0.95], [r * 0.86, high * 0.99], [r * 0.45, high * 1.02], [0.01, high * 1.03]]
/** Tall and slender, round at the top. */
export const column = (r: number, high: number): [number, number][] => [[r * 0.88, 0], [r * 0.98, high * 0.3], [r, high * 0.6], [r * 0.94, high * 0.78], [r * 0.78, high * 0.9], [r * 0.46, high * 0.975], [0.01, high]]
/** A small cone, as they stand in the lawns. */
export const cone = (r: number, high: number): [number, number][] => [[r * 0.92, 0], [r, high * 0.12], [r * 0.82, high * 0.38], [r * 0.5, high * 0.7], [r * 0.2, high * 0.93], [0.01, high]]
/** A crown cut like a table with a round rim, from `clear` metres over the ground. */
export const table = (r: number, clear: number, high: number): [number, number][] => { const t = high - clear; return [[0.05, clear + t * 0.12], [r * 0.6, clear + t * 0.02], [r * 0.9, clear + t * 0.1], [r, clear + t * 0.36], [r * 0.97, clear + t * 0.62], [r * 0.84, clear + t * 0.84], [r * 0.5, clear + t * 0.97], [0.01, high]] }

/** Leaves of two centimetres and more in three layers, dark between them; from some metres on only the light and dark of whole tufts. */
export function greenery(light: Light) {
  const at = positionWorld, n = normalWorldGeometry, tone = varying(attribute('tone', 'vec3')), feel = varying(attribute('feel', 'vec4'))
  const f = finding(() => {
    const a = abs(n), p = select(a.y.greaterThan(0.64), at.xz, select(a.x.greaterThan(a.z), at.zy, at.xy)).toVar(), away = at.sub(cameraPosition).length(), near = smoothstep(11, 3.5, away).toVar()
    const broad = noise(p.mul(1.3)).toVar(), askew = vec2(p.x.mul(0.8).sub(p.y.mul(0.6)), p.x.mul(0.6).add(p.y.mul(0.8))).toVar(), tuft = noise(p.mul(7.5).add(3)).toVar(), fine = noise(askew.mul(21).add(11)).toVar(), least = mix(float(0.5), noise(askew.yx.mul(vec2(47, 58)).add(p.mul(13))), smoothstep(24, 8, away)).toVar()
    const fresh = saturate(feel.x.mul(broad.mul(0.8).add(0.35)).mul(smoothstep(-0.2, 0.9, n.y).mul(0.75).add(0.4))).toVar()
    const young = mix(tone.mul(1.5), tone.mul(vec3(2.4, 2.15, 1.5)), fresh).toVar(), dark = tone.mul(mix(float(0.17), 0.3, feel.y))
    // From afar: tufts, and the holes between them.
    const colour = mix(dark, young, smoothstep(0.1, 0.85, tuft.mul(0.2).add(fine.mul(0.42)).add(least.mul(0.38)))).mul(0.82).toVar(), slope = vec2(tuft.sub(0.5).mul(0.25).add(fine.sub(0.5).mul(0.5)), least.sub(0.5).mul(0.7)).toVar(), hole = smoothstep(0.5, 0.2, tuft.mul(0.2).add(fine.mul(0.4)).add(least.mul(0.4))).toVar()
    If(near.greaterThan(0.01), () => {
      // Pushed about, or the leaves would stand in rows.
      const own = p.add(vec2(fine, least).sub(0.5).mul(0.055)).add(vec2(tuft, broad).sub(0.5).mul(0.09)).toVar(), close = dark.toVar(), lean = vec2(0).toVar(), open = float(1).toVar(), needles = feel.y
      ;[[0.4, 0.031, 0.42], [1.7, 0.028, 0.7], [2.9, 0.026, 1]].forEach(([turn, size, lit], k) => {
        const c = Math.cos(turn), s = Math.sin(turn), q = vec2(own.x.mul(c).sub(own.y.mul(s)), own.x.mul(s).add(own.y.mul(c))).div(size).toVar(), cell = floor(q).add(k * 37)
        const h = vec2(dice(cell), dice(cell.add(5.3))).toVar(), way = h.x.mul(6.2832).toVar(), v = fract(q).sub(0.5).sub(h.yx.sub(0.5).mul(0.3)), l = vec2(v.x.mul(cos(way)).add(v.y.mul(sin(way))), v.y.mul(cos(way)).sub(v.x.mul(sin(way))))
        const there = smoothstep(0, 0.22, float(1).sub(l.x.mul(l.x).div(0.27)).sub(l.y.mul(l.y).div(mix(0.084, 0.03, needles)))).mul(smoothstep(0.03, 0.12, h.y)).toVar()
        const rib = smoothstep(0.07, 0, abs(l.y)).mul(0.22), old = smoothstep(0.965, 0.98, h.y).mul(needles.mul(-0.8).add(1))
        close.assign(mix(close, mix(young.mul(h.y.mul(0.75).add(0.5)).mul(rib.add(0.9)), vec3(0.2, 0.09, 0.03), old).mul(lit), there))
        lean.assign(mix(lean, vec2(cos(way), sin(way)).mul(l.x.mul(0.8).add(h.y.sub(0.35))).mul(0.95), there)); open.mulAssign(float(1).sub(there))
      })
      colour.assign(mix(colour, close.mul(tuft.mul(0.5).add(0.78)), near)); slope.assign(mix(slope, lean, near)); hole.assign(mix(hole, open, near))
    })
    // What grows up a wall gets its sun from the side: leaves as rough as those of a hedge would light up the holes between them.
    slope.mulAssign(float(1).sub(feel.w.mul(0.72)))
    // Sun that shines through the young leaves at the rim.
    const { sun, sunColour } = light.bake, through = colour.mul(sunColour.mul(saturate(dot(n.negate(), sun).mul(0.5).add(0.35))).mul(light.bake.shaded(at.add(vec3(0, 0.4, 0)))).mul(0.22)).toVar()
    // Lamps at the foot of a wall look up into what grows there.
    If(feel.w.greaterThan(0.5), () => { through.addAssign(colour.mul(flood(max(at.y.sub(light.bake.ground(at.xz)), 0), at.x, 1, 0.45)).mul(0.55)) })
    return { colour, rough: mix(float(0.62), 0.85, max(hole, feel.y)), slope, crease: feel.z.mul(float(1).sub(hole.mul(0.55))), glow: through }
  })
  return light.dress(new THREE.MeshStandardNodeMaterial(), { albedo: f.colour, rough: f.rough, normal: bend(n, f.slope), face: n, crease: f.crease, glow: f.glow, shine: 0.03 })
}
