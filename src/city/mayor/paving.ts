/** The floor of the Plaza Mayor: setts laid in a net of dark and light bands, measured in the picture from the air, and slabs along the houses and under them. */
import { abs, float, fract, fwidth, max, min, smoothstep, vec2, type Node } from '../../look/tsl'
import { CORNERS, SIDES } from './places'

/** Dark bands, metres along the north front and before it: the first one, and from one to the next. Light ones run between them. */
export const GRID = { u: { first: 19.3, next: 16.3 }, w: { first: 14.05, next: 11.02 } }
/** How wide a band is, and the slabs along the houses. */
const WIDE = 1.85, EDGE = 4.2
/** Iron grates over what lies below the square: middle, how long and how deep. */
export const GRATES = [[64.4, 55.4, 6.4, 3.4], [89.2, 54.7, 6.2, 3.2], [53.3, 2.5, 6.6, 1.5]] as const

/** How far a place is from the next dark band. */
export const off = (at: number, { first, next }: { first: number; next: number }) => { const t = (at - first) / next; return Math.abs(t - Math.round(t)) * next }

/** All a shader has to know of a place: how much it lies in the square or under its houses, the place along the north front, and how much of it is slab, dark or light band, grate. */
export function paving(at: Node) {
  const { x, z, turn } = SIDES[0], c = Math.cos(turn), s = Math.sin(turn), d = at.sub(vec2(x, z)), p = vec2(d.x.mul(c).add(d.y.mul(s)), d.y.mul(c).sub(d.x.mul(s))).toVar()
  const before = SIDES.map((side, k) => { const [ax, az] = CORNERS[k]; return at.y.sub(az).mul(Math.cos(side.turn)).sub(at.x.sub(ax).mul(Math.sin(side.turn))) }).reduce((a, b) => min(a, b)).toVar()
  const blur = max(fwidth(at.x), fwidth(at.y)).mul(0.6).add(0.006), within = (far: Node, half: number) => smoothstep(float(half).add(blur), float(half).sub(blur), far)
  /** From the next line of a kind, dark ones or those half way between them. */
  const line = (v: Node, { first, next }: { first: number; next: number }, half: number) => abs(fract(v.sub(first).div(next).add(half)).sub(0.5)).mul(next)
  const net = (half: number) => within(min(line(p.x, GRID.u, half), line(p.y, GRID.w, half)), WIDE / 2)
  const dark = net(0.5), light = net(0), slab = smoothstep(float(EDGE).add(blur), float(EDGE).sub(blur), before)
  const grate = GRATES.map(([u, w, long, deep]) => within(max(abs(p.x.sub(u)).sub(long / 2), abs(p.y.sub(w)).sub(deep / 2)), 0)).reduce((a, b) => max(a, b))
  return { before, p, dark, light, slab, grate }
}
