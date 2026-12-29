import type { Thing } from '../thing'
import { church } from './church'
import { court } from './court'
import { lights, yard } from './yard'

export const salesas: Thing[] = [church, court, yard, ...lights]
