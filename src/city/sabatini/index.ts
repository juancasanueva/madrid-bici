/** What stands in the Jardines de Sabatini, and nowhere else. */
import type { Thing } from '../thing'
import { bailen } from './bailen'
import { foot } from './foot'
import { hedges } from './hedges'
import { north } from './north'
import { pool } from './pool'
import { terrace } from './terrace'
import { visitors } from './visitors'
import { walls } from './walls'

export const sabatini: Thing[] = [terrace, foot, ...hedges, pool, walls, bailen, north, ...visitors]
export { LILIES } from './hedges'
