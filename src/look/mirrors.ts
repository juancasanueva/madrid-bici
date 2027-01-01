/** What the wet ground shows: first what stands in the picture itself, and where that ends the city's heights and the sky. */
import { Fn, If, Loop, Break, abs, clamp, cos, float, fract, interleavedGradientNoise, max, min, mix, normalize, reflect, screenCoordinate, screenUV, select, sin, smoothstep, sqrt, time, vec2, vec3, vec4, type Node } from './tsl'
import { noise, ripples } from './noise'
import type { Light } from './lit'
import { raised } from '../city/viaduct/over'

export interface Seen {
  /** The picture so far, its depth, and motion with the water in zw, see lit.ts. */
  colour: Node; depth: Node; moved: Node
  /** From the picture back into the room before the camera, and from there to the world; and forth again. */
  unproject: Node; place: Node; project: Node
  /** Numbers of the projection that turn a depth into metres: z = y / (depth + x). */
  lens: Node
  eye: Node; tick: Node
  /** 1 to look for things in the picture, 0 for houses and sky only. */
  near: Node
}
/** How far a ray is followed, metres: further on the great pond of the Retiro, which shows what stands on its other shore. */
const STEPS = 18, REACH = 70, ACROSS = 230, POND = 1465

/** Colour, and 1 where there is water: divide by it after enlarging, so that dry ground beside it takes nothing away. */
export const mirrors = (light: Light, seen: Seen): Node => {
  const { bake } = light
  const { colour, depth, moved, unproject, place, project, lens } = seen
  const metres = (d: Node): Node => lens.y.div(d.add(lens.x))
  return Fn(() => {
    const at = screenUV.toVar(), water = moved.sample(at).level(0).zw.toVar(), out = vec4(0).toVar()
    If(water.x.greaterThan(0.004), () => {
      const clip = vec4(at.x.mul(2).sub(1), float(1).sub(at.y).mul(2).sub(1), depth.sample(at).level(0).r, 1)
      const h = unproject.mul(clip).toVar(), from = h.xyz.div(h.w).toVar(), spot = place.mul(vec4(from, 1)).xyz.toVar()
      const away = from.length().toVar()
      // The street rises and falls; the water lies along it. Open water is level, beyond the edge of the map as well, where nothing is known of the ground.
      const e = 1.5, flat = select(raised(spot).or(water.y.greaterThan(1.5)), vec3(0, 1, 0), normalize(vec3(bake.ground(spot.xz.sub(vec2(e, 0))).sub(bake.ground(spot.xz.add(vec2(e, 0)))), 2 * e, bake.ground(spot.xz.sub(vec2(0, e))).sub(bake.ground(spot.xz.add(vec2(0, e)))))))
      // Damp stone throws the light back in a narrow fan. One ray a picture; the blending over time gathers them.
      const turn = interleavedGradientNoise(screenCoordinate.xy.add(seen.tick.mul(5.588))).toVar()
      const other = fract(turn.mul(17.31).add(seen.tick.mul(0.7548777))).toVar()
      const wide = float(1).sub(water.y).max(0).mul(0.16).mul(sqrt(other)), a = turn.mul(6.2832)
      const lean = vec2(cos(a).mul(wide), sin(a).mul(wide)).toVar()
      If(water.y.greaterThan(1.5), () => { lean.assign(ripples(spot.xz, away)) }).ElseIf(water.y.greaterThan(0.9).and(away.lessThan(25)), () => {
        // A breath of wind over the pools.
        lean.addAssign(vec2(noise(spot.xz.mul(3.1).add(time.mul(0.9))), noise(spot.xz.mul(3.7).sub(time.mul(0.7)))).sub(0.5).mul(0.014))
      })
      const n = normalize(flat.add(vec3(lean.x, 0, lean.y))).toVar()
      const look = normalize(spot.sub(seen.eye)).toVar()
      const r = reflect(look, n).toVar()
      r.y.assign(max(r.y, 0.015)); r.assign(normalize(r))
      const ahead = place.transpose().mul(vec4(r, 0)).xyz.toVar()
      const pond = water.y.greaterThan(1.5).and(spot.x.greaterThan(POND)), reach = select(pond, ACROSS, REACH).toVar()
      const hit = float(0).toVar(), found = vec2(0).toVar()
      If(seen.near.greaterThan(0.5), () => {
        const start = from.add(place.transpose().mul(vec4(flat, 0)).xyz.mul(away.mul(0.004).add(0.01))).toVar()
        const last = float(0).toVar(), t = float(0).toVar(), p = vec3(0).toVar(), on = vec2(0).toVar()
        const seeAt = (q: Node): Node => { const c = project.mul(vec4(q, 1)).toVar(); return vec2(c.x.div(c.w).mul(0.5).add(0.5), float(0.5).sub(c.y.div(c.w).mul(0.5))) }
        Loop(STEPS, ({ i }: any) => {
          const share = float(i).add(other.mul(0.85).add(0.15)).div(STEPS)
          t.assign(share.mul(share).mul(share).mul(reach).add(share.mul(away.mul(0.12).add(0.1))))
          p.assign(start.add(ahead.mul(t)))
          If(p.z.greaterThan(-0.08), () => { Break() })
          on.assign(seeAt(p))
          If(on.x.lessThan(0).or(on.x.greaterThan(1)).or(on.y.lessThan(0)).or(on.y.greaterThan(1)), () => { Break() })
          // How far the ray has dived behind what one sees there. Behind thin things it passes on.
          const under = metres(depth.sample(on).level(0).r).sub(p.z).toVar()
          If(under.greaterThan(0).and(under.lessThan(t.sub(last).mul(1.6).add(0.35))), () => {
            const lo = last.toVar(), hi = t.toVar()
            Loop(5, () => {
              const m = lo.add(hi).mul(0.5).toVar(), q = start.add(ahead.mul(m)).toVar(), s = seeAt(q)
              If(metres(depth.sample(s).level(0).r).sub(q.z).greaterThan(0), () => { hi.assign(m) }).Else(() => { lo.assign(m) })
            })
            const q = start.add(ahead.mul(hi)).toVar()
            found.assign(seeAt(q))
            const off = abs(metres(depth.sample(found).level(0).r).sub(q.z))
            If(off.lessThan(hi.mul(0.06).add(0.25)), () => {
              // Fades towards the edge of the picture, where nothing more is known.
              const edge = min(min(found.x, float(1).sub(found.x)).mul(9), found.y.mul(7))
              hit.assign(clamp(edge, 0, 1).mul(smoothstep(reach, reach.mul(0.7), hi)))
              Break()
            })
          })
          last.assign(t)
        })
      })
      const c = vec3(0).toVar()
      If(hit.lessThan(0.99), () => {
        // No house stands near the great pond, and the heights of the city end in the middle of it.
        If(pond, () => { c.assign(light.look.skyAt(r)) }).Else(() => {
          const around = bake.around(spot.add(flat.mul(1.8)), flat)
          c.assign(light.opposite(spot.add(flat.mul(0.4)), r, around.glow, false))
        })
      })
      If(hit.greaterThan(0.01), () => { c.assign(mix(c, colour.sample(found).level(0).rgb, hit)) })
      out.assign(vec4(min(c, 12), 1))
    })
    return out
  })()
}
