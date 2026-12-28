/**
 * What else the number of an ordinary old house decides. The shaders work the same out of the same number, so nothing has
 * to be sent to the graphics card for it: `TIMES` tells by how much to multiply it, the rest of the fraction is a throw.
 */
export const TIMES = { ground: 71.7, edge: 37.3, lace: 29.3, scrolls: 19.1 }
/** Up to which throw a ground floor is of granite, under plaster and under brick, and from there up to which its plaster is scored. */
export const GROUND = { granite: 0.36, brick: 0.62, scored: 0.68 }
/** Up to which throw a front ends without any mark, and from there up to which with corner stones; the rest has a smooth strip. */
export const EDGE = { none: 0.3, stones: 0.64 }

const throw_ = (seed: number, times: number) => (seed * times) % 1
export const groundOf = (seed: number, brick: boolean): 'granite' | 'scored' | 'plain' => {
  const t = throw_(seed, TIMES.ground)
  return t < (brick ? GROUND.brick : GROUND.granite) ? 'granite' : t < GROUND.scored && !brick ? 'scored' : 'plain'
}
export const edgeOf = (seed: number): 'none' | 'stones' | 'strip' => { const t = throw_(seed, TIMES.edge); return t < EDGE.none ? 'none' : t < EDGE.stones ? 'stones' : 'strip' }
/** Whether scrolls carry the balconies of the main floor. */
export const scrolled = (seed: number) => throw_(seed, TIMES.scrolls) < 0.45
