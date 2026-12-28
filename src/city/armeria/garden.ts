/** The green of the square before the cathedral: three clipped cones in each bed along the street, posts of stone with a chain about them, round bushes at the foot of the wing. */
import { small } from '../../core/small'
import { BOX, clipped, hedge, LAUREL } from '../leafy'
import { paint, type P3, type Shape } from '../shape'
import { divided, fence, type Spot, type Thing } from '../thing'
import { along, GRANITE, here, IRON, PALE } from './iron'
import { at, BEDS, LAWN } from './places'

export const CONES: Spot[] = BEDS.flatMap(([u, w0, , w1]) => [0.22, 0.5, 0.78].map((t, i): Spot => [u + 1.95 + (i % 2) * 0.25, w0 + (w1 - w0) * t]))
/** Round bushes: where, and how far they reach. */
export const BUSHES: [number, number, number][] = [[51.4, 54.6, 1.05], [47.6, 54.5, 1.2], [44.2, 54.6, 1.1], [40.9, 54.7, 0.85], [37.8, 54.5, 1.15]]
/** Their strip of ivy: from u, w to u, w. */
const STRIP = [36, 53.2, 53.3, 55.7] as const
/** Three sides of a bed; towards the street it stays open. */
const about = ([u0, w0, u1, w1]: readonly number[]): Spot[] => [[u1 + 0.1, w0 - 0.6], [u0 - 0.75, w0 - 0.6], [u0 - 0.75, w1 + 0.6], [u1 + 0.1, w1 + 0.6]]
/** Where the posts stand, one line about each bed. The second bed and the lawn beside it share the line between them. */
export const CHAINS: Spot[][] = [about(BEDS[0]), [...about(BEDS[1]).slice(0, 2), [LAWN[0] - 0.05, LAWN[3] - 0.4] as Spot]].map((line) => divided(line, 2.9))
const CONE: [number, number][] = [[0.5, 0], [0.72, 0.28], [0.8, 0.66], [0.74, 1.12], [0.57, 1.6], [0.34, 2.06], [0.14, 2.35], [0.01, 2.45]]
const bush = (r: number): [number, number][] => [[r * 0.72, 0], [r * 0.95, r * 0.3], [r, r * 0.65], [r * 0.88, r * 1.02], [r * 0.6, r * 1.28], [r * 0.28, r * 1.4], [0.01, r * 1.42]]
const IVY = { tone: [0.05, 0.085, 0.026], feel: LAUREL.feel }, BARK = paint([0.085, 0.045, 0.026], 'plain', { rough: 0.95 })
const HIGH = 0.98

/** A post of stone, round at the top. */
const post = (s: Shape) => s.box(-0.24, -0.2, -0.24, 0.24, 0.1, 0.24, GRANITE, 'b').lathe([[0.2, 0.1], [0.185, 0.7], [0.215, 0.72], [0.215, 0.79], [0.18, 0.81], [0.165, 0.88], [0.1, HIGH - 0.03], [0, HIGH]], small ? 7 : 12, PALE)
/** A chain that hangs between two of them. */
function chain(s: Shape, a: Spot, b: Spot, y: number) {
  const [ax, az] = at(...a), [bx, bz] = at(...b), n = small ? 5 : 9; s.stand(0, 0, 0)
  s.tube(along(n, (t): P3 => [ax + (bx - ax) * t, y + 0.755 - 0.3 * (1 - (2 * t - 1) ** 2), az + (bz - az) * t]), 0.021, IRON, small ? 3 : 4)
}
const corners = ([u0, w0, u1, w1]: readonly number[]): Spot[] => [at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)]

export const garden: Thing = {
  name: 'garden of the square', holes: [], lamps: [],
  posts: [...CHAINS.flatMap((line) => fence(line.map(([u, w]) => at(u, w)), 0.24)), ...fence(corners([STRIP[0] + 0.3, STRIP[1] + 0.3, STRIP[2] - 0.3, STRIP[3]]), 0.36, true), ...CONES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 0.75 } }), ...fence(corners(LAWN).slice(2), 0.3)],
  room: [...CHAINS.flatMap((line) => line.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1 } })), ...CONES.map(([u, w]) => { const [x, z] = at(u, w); return { x, z, r: 1.4 } })],
  shut: [...BEDS, LAWN, STRIP].map(corners),
  build(s, ground) {
    for (const line of CHAINS) line.forEach((p, i) => { const y = ground(...at(...p)); here(s, ...p, y); post(s); if (i) chain(s, line[i - 1], p, (y + ground(...at(...line[i - 1]))) / 2) })
    // Loose bark about the feet of the cones, a kerb about the ivy.
    for (const [u, w] of CONES) { here(s, u, w, ground(...at(u, w))); s.lathe([[1.15, -0.02], [0.8, 0.07], [0, 0.12]], small ? 8 : 14, BARK) }
    const [u0, w0, u1, w1] = STRIP; here(s, 0, 0, ground(...at((u0 + u1) / 2, w0)))
    s.box(u0, -0.2, w0, u1, 0.13, w0 + 0.14, GRANITE, 'b').box(u0, -0.2, w0 + 0.14, u0 + 0.14, 0.13, w1, GRANITE, 'bf').box(u1 - 0.14, -0.2, w0 + 0.14, u1, 0.13, w1, GRANITE, 'bf').stand(0, 0, 0)
  },
  leafy(s, ground) {
    for (const [u, w] of CONES) { const [x, z] = at(u, w); clipped(s, x, z, ground(x, z) + 0.05, CONE, BOX, { n: small ? 10 : 24 }) }
    for (const [u, w, r] of BUSHES) { const [x, z] = at(u, w); clipped(s, x, z, ground(x, z) + 0.1, bush(r), LAUREL, { n: small ? 10 : 24 }) }
    const [u0, w0, u1, w1] = STRIP, w = (w0 + w1) / 2 + 0.05; hedge(s, [at(u0 + 0.22, w), at(u1 - 0.22, w)], (x, z) => ground(x, z) - 0.04, w1 - w0 - 0.2, 0.27, IVY, { step: small ? 2 : 0.8 })
  },
}
