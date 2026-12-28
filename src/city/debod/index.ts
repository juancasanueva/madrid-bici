/** What stands on the hill of the Templo de Debod, and nowhere else. */
import type { Thing } from '../thing'
import { gates } from './gates'
import { temple } from './temple'

export const debod: Thing[] = [temple, gates]
