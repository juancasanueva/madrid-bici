/** Two streets, one over the other: on the Viaducto de Segovia one rides, drives and walks over those who do so in the valley. The map knows only the valley there; who is on the bridge has to be asked for. */
import type { World } from '../ride/bike'
import type { Pole } from './props'
import { BLOCKS, EDGE, ENDS, HALF, HIGH, OPEN, OUT, own, RAISED, ROAD, TOWERS, WALK } from './viaduct/places'

/** 1 for who is on the bridge, -1 for who is beneath it, 0 where there is but one street. */
export type Tier = -1 | 0 | 1
/** Lower than so much under the bridge nobody is on it. */
const DEEP = 4

/** True where one street lies over the other. */
export const crossed = (x: number, z: number) => { const [u, w] = own(x, z); return Math.abs(w) <= (balcony(u) ? OUT : HALF) && u > OPEN[0] && u < OPEN[1] }
const balcony = (u: number) => TOWERS.some(([a, b]) => u > a && u < b)
/** True on the street over the bridge and before it, as far as the land on the map lies lower. */
export const raised = (x: number, z: number) => { const [u, w] = own(x, z); return Math.abs(w) < HALF && u > RAISED[0] && u < RAISED[1] }
/** Where whoever goes along this street is: over the other or under it. */
export const tier = (x: number, z: number, up = false): Tier => (crossed(x, z) ? (up ? 1 : -1) : 0)
/** The same for who is that high; about the ends of the bridge, too, whose walls stop only those below. */
export const tierAt = (x: number, z: number, y: number): Tier => { const [u, w] = own(x, z); return Math.abs(w) < 16 && u > OPEN[0] - 18 && u < OPEN[1] + 18 ? (y > HIGH - DEEP ? 1 : -1) : 0 }
/** Whoever is that high there stands on the bridge. */
export const aboard = (x: number, z: number, y: number) => y > HIGH - DEEP && crossed(x, z)
/** True if one is over the other, so that they never meet. */
export const apart = (a: Tier = 0, b: Tier = 0) => a * b < 0
/** True if a car goes over or under somebody, also while it still comes to the bridge. up: its lane leads over it. */
export const passes = (at: Tier = 0, car: { x: number; z: number; lane: { up: boolean } }) => (at < 0 ? car.lane.up : at > 0 && !car.lane.up && crossed(car.x, car.z))

/** The street on the bridge as the field knows all others: how high it lies, metres into the carriageway, metres to the parapet. */
export const deck = {
  floor: (x: number, z: number) => (Math.abs(own(x, z)[1]) < ROAD ? HIGH : WALK),
  road: (x: number, z: number) => ROAD - Math.abs(own(x, z)[1]),
  wall(x: number, z: number) {
    const [u, w] = own(x, z), inner = EDGE.w - EDGE.half, side = Math.abs(w)
    // Out onto the balconies one may go, between their parapets.
    const more = TOWERS.map(([a, b]) => Math.min(u - a - EDGE.half, b - EDGE.half - u, OUT - EDGE.half * 2 - side))
    return Math.max(inner - side, ...more)
  },
}
/** The ground of the city for those who walk through under the bridge. */
export const underGround = <G extends { wall(x: number, z: number): number; road(x: number, z: number): number; firm(x: number, z: number): boolean }>(ground: G) => ({
  wall: (x: number, z: number) => Math.min(ground.wall(x, z), Math.max(beneath(x, z), 0)), road: ground.road, firm: (x: number, z: number) => beneath(x, z) > 0.4 && ground.firm(x, z),
})
/** The same ground for those who walk over the bridge: up there its own, before and behind it the street. */
export const aboveGround = <G extends { wall(x: number, z: number): number; road(x: number, z: number): number; firm(x: number, z: number): boolean }>(ground: G) => ({
  wall: (x: number, z: number) => (crossed(x, z) ? deck.wall(x, z) : ground.wall(x, z)), road: (x: number, z: number) => (crossed(x, z) ? deck.road(x, z) : ground.road(x, z)), firm: (x: number, z: number) => crossed(x, z) || ground.firm(x, z),
})
/** How high somebody stands who goes along the street over the bridge: before and behind it on the ground. */
export const stands = (ground: (x: number, z: number) => number) => (x: number, z: number) => (crossed(x, z) ? deck.floor(x, z) : ground(x, z))

/** Metres to a block along the bridge, less than nothing inside it. */
const away = (u: number, w: number, from: number, to: number, inner: number, outer: number) => {
  const a = Math.max(from - u, u - to), b = Math.max(inner - Math.abs(w), Math.abs(w) - outer)
  return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b)
}
/** Metres to what stands under the bridge, for those who are there. */
export const beneath = (x: number, z: number) => { const [u, w] = own(x, z); return Math.min(...BLOCKS.map(([a, b, inner, outer]) => away(u, w, a, b, inner, outer))) }
/** Metres to the parapets on its solid ends, for those who ride onto it. */
const parapet = (x: number, z: number) => { const [u, w] = own(x, z); return Math.min(away(u, w, ENDS[0], OPEN[0], EDGE.w - EDGE.half, EDGE.w + EDGE.half), away(u, w, OPEN[1], ENDS[1], EDGE.w - EDGE.half, EDGE.w + EDGE.half)) }

/** What a bicycle rides on and bumps into, by how high it is. ground: that of the city; posts: all round things near a place. */
export const ridden = (ground: { floor(x: number, z: number): number; wall(x: number, z: number): number; road(x: number, z: number): number }, posts: (x: number, z: number) => Pole[]): World => ({
  floor: (x, z, y) => (aboard(x, z, y) ? deck.floor(x, z) : ground.floor(x, z)),
  road: (x, z, y) => (aboard(x, z, y) ? deck.road(x, z) : ground.road(x, z)),
  wall(x, z, y) {
    if (aboard(x, z, y)) return deck.wall(x, z)
    const here = tierAt(x, z, y), house = ground.wall(x, z)
    return here ? Math.min(house, here < 0 ? beneath(x, z) : parapet(x, z)) : house
  },
  posts(x, z, y) { const here = tierAt(x, z, y); return posts(x, z).filter((p) => !apart(p.at, here)) },
})
