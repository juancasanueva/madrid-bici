/** What stands in the Puerta del Sol and nowhere else. */
import type { Thing } from '../thing'
import { awnings } from './awnings'
import { benches } from './benches'
import { kiosks } from './kiosks'
import { mariblanca } from './mariblanca'
import { neon } from './neon'
import { stars } from './stars'
import { station } from './station'
import { zero } from './zero'

export const sol: Thing[] = [station, benches, awnings, mariblanca, ...kiosks, zero, stars, neon]
