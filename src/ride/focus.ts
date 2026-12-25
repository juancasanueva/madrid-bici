/** The middle of the part of the city that is alive: around the rider, or under the camera on the way in. */
export interface Spot { x: number; z: number }
/** Metres between two pictures that no ride and no flight covers. */
const JUMP = 60

export class Focus implements Spot {
  x: number
  z: number
  constructor(at: Spot) { this.x = at.x; this.z = at.z }
  /** Moves along; true after a jump, when the streets there have to be filled at once. */
  follow(at: Spot) {
    const jumped = Math.hypot(at.x - this.x, at.z - this.z) > JUMP
    this.x = at.x; this.z = at.z
    return jumped
  }
}
