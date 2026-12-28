/** What stands on the hill of the Templo de Debod, and nowhere else. */
import type { Thing } from '../thing'
import { gates } from './gates'
import { square } from './square'
import { stairs } from './stairs'
import { temple } from './temple'
import { view } from './view'

export const debod: Thing[] = [temple, gates, square, stairs, view]
