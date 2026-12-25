/** What time of day it is, for everything that shines of itself or is shone upon. */
import { shared } from '../look/tsl'

export type Hour = 'afternoon' | 'evening'
/** 0 in the afternoon, 1 when the sun is down and the lamps are lit. */
export const evening = shared(0)
