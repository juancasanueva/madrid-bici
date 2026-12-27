/** Grounds that are closed though nothing stands in their midst: beds behind hedges, basins, planters, ramps. */
import type { Spot } from './thing'

/** Tells whether a place lies inside one of the rings. A square of the map knows which of them reach into it. */
export function shut(rings: Spot[][], cell = 8): (x: number, z: number) => boolean {
  const near = new Map<number, Spot[][]>(), at = (v: number) => Math.floor(v / cell), key = (i: number, j: number) => i * 65536 + j
  for (const ring of rings) {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1])
    for (let i = at(Math.min(...xs)); i <= at(Math.max(...xs)); i++) for (let j = at(Math.min(...zs)); j <= at(Math.max(...zs)); j++) { const k = key(i, j), had = near.get(k); had ? had.push(ring) : near.set(k, [ring]) }
  }
  return (x, z) => near.get(key(at(x), at(z)))?.some((ring) => {
    let inside = false
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside }
    return inside
  }) ?? false
}
