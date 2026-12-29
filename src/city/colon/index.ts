/** The Plaza de Colón: Columbus over his pool, the gardens behind their wall of water, the great flag, and the twin towers across the square. */
import type { Thing } from '../thing'
import { basin } from './basin'
import { gardens } from './gardens'
import { towers } from './towers'
import { wallOfWater } from './water'

export const colon: Thing[] = [basin, wallOfWater, gardens, towers]
