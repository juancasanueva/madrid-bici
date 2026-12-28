/** Rows of round clay tiles: one that carries the water, over the joint a turned one, each row a little over the next. */
import { noise } from './noise'
import { abs, dot, float, floor, fract, fwidth, max, mix, saturate, sin, smoothstep, sqrt, step, vec2, vec3, type Node } from './tsl'

const dice = (p: Node) => fract(sin(dot(p, vec2(41.3, 289.1))).mul(26737.13))
/** Metres from one row to the next, and from the foot of a tile to that of the one above. */
export const TILE = { wide: 0.23, long: 0.36 }

/** across and down: metres along the eaves and up the slope. Gives a shade round one, a slope along the eaves, and how much of it is to be seen at this distance. */
export function roundTiles(across: Node, down: Node, wide: Node = float(TILE.wide)) {
  const s = across.div(wide), show = saturate(float(1.15).sub(fwidth(s).mul(1.7))).toVar()
  const u = fract(s).sub(0.5).mul(2).toVar(), cover = step(abs(u), 0.6).toVar(), x = mix(float(1).sub(abs(u)).div(0.4), u.div(0.6), cover).toVar()
  // The feet of the tiles are round, those of the turned ones lie half a tile farther on.
  const round = sqrt(max(float(1).sub(x.mul(x)), 0.02)), t = down.div(TILE.long).add(cover.mul(0.5)).add(mix(round.mul(-0.1), round.mul(0.16), cover)).toVar(), v = fract(t)
  const own = dice(vec2(floor(s).add(cover.mul(0.37)), floor(t))), foot = smoothstep(0, 0.09, v), under = smoothstep(1, 0.8, v)
  const clay = mix(vec3(0.66, 0.6, 0.56), vec3(1.2, 1.06, 0.97), own).mul(mix(vec3(1), vec3(1.12, 0.92, 0.8), step(0.86, fract(own.mul(7.7)))))
  const shade = mix(mix(0.3, 0.62, round), mix(0.62, 1.16, round), cover).mul(mix(0.45, 1, foot)).mul(mix(0.72, 1, under))
  return { colour: mix(vec3(1), clay.mul(shade).mul(1.3), show), slope: mix(step(0, u).mul(-0.8).add(0.4), x.mul(-0.62), cover).mul(show) }
}
/** Moss and soot in patches. */
export const mossy = (at: Node) => smoothstep(0.62, 0.85, noise(at.mul(0.55)).mul(0.7).add(noise(at.mul(3.1)).mul(0.3)))
