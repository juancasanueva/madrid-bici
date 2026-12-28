/** What stands in the Jardines de Sabatini, and nowhere else. */
import type { Thing } from '../thing'
import { foot } from './foot'
import { hedges } from './hedges'
import { pool } from './pool'
import { terrace } from './terrace'

export const sabatini: Thing[] = [terrace, foot, ...hedges, pool]
export { LILIES } from './hedges'
