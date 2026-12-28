/** The two towers on either side of the choir: smooth stone, a room for the bells with slats, gables that swing up between pinnacles, a spire of slate with a ball, a bird and a cross. */
import { small } from '../../../core/small'
import { ring } from '../../alcala/retiro/plan'
import { dragged } from '../../cibeles/masonry'
import { eye } from '../../espana/houses/plan'
import type { P3, Shape } from '../../shape'
import type { Spot } from '../../thing'
import { band, cap, coursed, crest, DARK, DIM, facing, FINE, GILT, IRON, LIME, lace, pierced, pinnacle, SLATE, slats, type Block, type Opening } from '../gothic'
import { DEEP, shone, TOWERS } from './plan'

/** The ledge under the bells; their room, from, to; the foot of the spire, its tip, the ball, the cross. */
const LEDGE = 28.9, BELLS = [29.4, 39], SPIRE = [39.2, 47.6], BALL = 48.1, CROSS = 52

function tower(s: Shape, b: Block) {
  const mid: Spot = [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]
  shone(s, 5.5, () => {
    for (const side of ['n', 'e', 's', 'w'] as const) {
      const long = facing(s, b, side), c = long / 2, bare = side === 'w', holes: Opening[] = bare ? [] : [{ c, foot: 10.2, from: 12.5, r: 0.46, rise: 0.46 }, { c, foot: 16.6, from: 19, r: 0.46, rise: 0.46 }]
      pierced(s, 0, long, DEEP, LEDGE, holes, LIME, 0.4, DIM); coursed(s, 0, long, 20.4, LEDGE); for (const h of holes) { slats(s, h, -0.2); band(s, h, 0.24, 0.05) } if (!bare) coursed(s, 0, long, DEEP, 9.6)
      if (!bare) { eye(s, c, 24.6, 0, 0.56, 0.26, 0.1, FINE, DARK); if (!small) { ring(s, c, 24.6, 0.05, 0.16, 0.06, FINE); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ring(s, c + Math.cos(a) * 0.36, 24.6 + Math.sin(a) * 0.36, 0.05, 0.13, 0.05, FINE, 0.13, 6) } } }
      s.box(0, DEEP, 0, long, 7, 0.14, LIME, 'kb'); if (!bare) lace(s, [0, 27.6], [long, 27.6], 0, 0.9)
    }
  })
  cap(s, b, LEDGE, 0.24)
  shone(s, LEDGE, () => {
    const room = { x0: b.x0 + 0.3, x1: b.x1 - 0.3, z0: b.z0 + 0.3, z1: b.z1 - 0.3 }, [v0, v1] = BELLS
    for (const side of ['n', 'e', 's', 'w'] as const) {
      const long = facing(s, room, side), c = long / 2, h: Opening = { c, foot: 31, from: 34.1, r: 0.78, rise: 1.25 }
      pierced(s, 0, long, v0, v1, [h], LIME, 0.5, LIME); slats(s, h, -0.25, 0.3); band(s, h, 0.3, 0.12, FINE); s.box(c - 1.1, 30.1, 0, c + 1.1, 31, 0.08, FINE, 'k'); if (!small) for (const e of [-0.6, 0, 0.6]) ring(s, c + e, 30.55, 0.1, 0.24, 0.06, FINE)
      // The gable over the window swings up over the edge of the roof.
      const swing: Spot[] = [[c - 1.5, 36], [c - 1.05, 36.5], [c - 0.62, 37.5], [c - 0.28, 38.7], [c, 40.2]], mirror = swing.map(([u, v]): Spot => [2 * c - u, v]).reverse()
      s.flat([...swing, ...mirror.slice(1)].map(([u, v]): P3 => [u, v, 0.06]).reverse(), LIME, true); for (const line of [swing, mirror]) dragged(s, line, [[-0.05, 0], [-0.05, 0.16], [0.14, 0.22], [0.2, 0]], FINE)
      if (!small) { ring(s, c, 37.1, 0.1, 0.42, 0.08, FINE); for (const e of [-1, 1]) { ring(s, c + e * 0.95, 37.6, 0.06, 0.24, 0.06, FINE); for (const k of [0.62, 0.88, 1.14]) s.box(c + e * (k + 0.42) - 0.045, 31, 0, c + e * (k + 0.42) + 0.045, 36, 0.13, FINE, 'kb') } }
      s.box(c - 0.12, 40, -0.12, c + 0.12, 40.5, 0.12, FINE, 'b').box(c - 0.24, 40.5, -0.2, c + 0.24, 40.7, 0.2, FINE); crest(s, [0, v1 - 0.4], [long, v1 - 0.4], 0.02, 0.6, 0.8)
    }
    // A pier of eight sides at every corner carries a pinnacle.
    for (const x of [room.x0, room.x1]) for (const z of [room.z0, room.z1]) { s.stand(0, 0, 0).lathe([[0.62, v0 - 0.3], [0.62, 30.2], [0.52, 30.4], [0.52, 35.2], [0.6, 35.3], [0.6, 35.45], [0.48, 35.6], [0.48, 38.6], [0.6, 38.75], [0.6, 38.95], [0, 39]], 8, LIME, x, z); pinnacle(s, x, z, 38.95, 43, 0.34) }
    s.stand(0, 0, 0).flat([[room.x0, v1 - 0.45, room.z1], [room.x1, v1 - 0.45, room.z1], [room.x1, v1 - 0.45, room.z0], [room.x0, v1 - 0.45, room.z0]], DIM)
  })
  s.stand(0, 0, 0).lathe([[1.75, SPIRE[0] - 0.7], [1.6, SPIRE[0]], [0.86, SPIRE[0] + 4.1], [0.09, SPIRE[1]]], 8, SLATE, ...mid)
  s.lathe([[0.001, BALL - 0.42], [0.2, BALL - 0.36], [0.36, BALL - 0.02], [0.24, BALL + 0.28], [0.05, BALL + 0.36]], small ? 6 : 10, GILT, ...mid).bar([mid[0], BALL + 0.3, mid[1]], [mid[0], CROSS, mid[1]], 0.06, 0.06, IRON, [1, 0, 0])
  // The bird, and the cross with its rings.
  s.stand(mid[0], 0, mid[1], 0.5); s.flat([[-0.75, 49.1, 0], [-0.2, 49, 0], [0.35, 49.02, 0], [0.75, 49.3, 0], [0.4, 49.34, 0], [0.1, 49.25, 0], [-0.3, 49.55, 0], [-0.35, 49.25, 0]], IRON, true)
  s.bar([-0.72, 51, 0], [0.72, 51, 0], 0.05, 0.06, IRON); if (!small) { ring(s, 0, 51, 0, 0.32, 0.05, IRON); for (const [u, v] of [[-0.72, 51], [0.72, 51], [0, 51.75]]) ring(s, u, v, 0, 0.12, 0.05, IRON, 0.12, 6) }
}
export function towers(s: Shape) { for (const b of TOWERS) tower(s, b); s.stand(0, 0, 0) }
