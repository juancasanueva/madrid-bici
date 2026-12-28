/** The cathedral of the Almudena, on the south side of the Plaza de la Armería: its front with two porches between the towers, its long wings, nave, cross and dome. */
import { FRONT, carved, cast } from './plan'
import { porch, STAIR } from './porch'
import { tower } from './towers'
import { wings } from './wings'
import { at } from '../armeria/places'
import type { Figure } from '../oriente/figures'
import type { Pole } from '../props'
import type { Shape } from '../shape'
import { fence, type Spot, type Thing } from '../thing'

/** Where wheels stop before the steps. */
const foot = (): Spot[] => { const x = STAIR.half + (STAIR.many - 1) * STAIR.aside, z = STAIR.out + (STAIR.many - 1) * STAIR.deep; return [at(-x + 0.3, FRONT), at(-x + 0.3, FRONT - z + 0.3), at(x - 0.3, FRONT - z + 0.3), at(x - 0.3, FRONT)] }

/** A part of the house, with what is carved and cast on it. */
function part(name: string, build: (s: Shape) => void, posts: Pole[] = [], shut: Spot[][] = []): Thing {
  let own: Figure[] = []
  return {
    name, holes: [], room: [], lamps: [], posts, shut,
    build(s) { carved.list = []; cast.list = []; build(s); s.stand(0, 0, 0); own = [...carved.list.map((f) => ({ ...f, of: 'weathered' as const, lit: true })), ...cast.list.map((f) => ({ ...f, of: 'bronze' as const, lit: true }))] },
    figures: () => own,
  }
}
export const almudena: Thing[] = [
  part('front of the cathedral', (s) => { porch(s); tower(s, -1); tower(s, 1) }, fence(foot(), 0.32), [foot()]),
  part('wings of the cathedral', wings),
]
