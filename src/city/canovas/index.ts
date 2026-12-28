/** What stands on the Plaza de Cánovas del Castillo beside its fountain: the great hotel, and the pavement before it. */
import type { Thing } from '../thing'
import { hotel } from './hotel'
import { pavement } from './pavement'

export const canovas = (_land: (x: number, z: number) => number): Thing[] => [hotel, pavement]
