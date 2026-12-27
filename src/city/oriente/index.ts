/** What stands in the Plaza de Oriente and nowhere else. */
import type { Thing } from '../thing'
import { garden } from './garden'
import { kings } from './kings'
import { monument } from './monument'

export const oriente: Thing[] = [...garden, monument, kings]
