/** What time of day it is, for everything that shines of itself or is shone upon. */
import * as THREE from 'three/webgpu'
import { shared } from '../look/tsl'

export type Hour = 'afternoon' | 'evening'
type RGB = [number, number, number]
export interface Mood {
  /** Colour of the sun, or none; the open sky's light on a level surface. */
  sun: RGB; sky: RGB
  /** From the brightness of the photographed sky to that of the city's light. */
  level: number
  /** Haze far away, that before the bright part of the sky, and how much of it lies over the horizon of the sky. */
  horizon: RGB; ember: RGB; mist: number
}
export const MOODS: Record<Hour, Mood> = {
  afternoon: { sun: [1, 0.8, 0.55], sky: [0.7, 0.79, 0.98], level: 2.3, horizon: [0.86, 0.9, 1], ember: [1.7, 1.42, 1.08], mist: 0.6 },
  // A quarter of an hour in which the sky is as bright as the lit street.
  evening: { sun: [0, 0, 0], sky: [0.085, 0.098, 0.15], level: 0.5, horizon: [0.17, 0.165, 0.215], ember: [0.72, 0.36, 0.19], mist: 0.12 },
}

/** 0 in the afternoon, 1 when the sun is down and the lamps are lit. */
export const evening = shared(0)
/** 1 while the eyes are closed: the hour changes behind them. */
export const dark = shared(0)
export const level = shared(MOODS.afternoon.level), mist = shared(MOODS.afternoon.mist)
export const horizon = shared(new THREE.Color(...MOODS.afternoon.horizon)), ember = shared(new THREE.Color(...MOODS.afternoon.ember))

/** The hour asked for; the ride begins in the evening. */
export const hourOf = (asked: string | null): Hour => (asked === 'afternoon' ? 'afternoon' : 'evening')
export const other = (hour: Hour): Hour => (hour === 'evening' ? 'afternoon' : 'evening')

/** Sets everything that is a number. */
export function strike(hour: Hour, bake: { sunColour: { value: THREE.Color }; skyColour: { value: THREE.Color } }) {
  const m = MOODS[hour]
  evening.value = hour === 'evening' ? 1 : 0
  level.value = m.level
  mist.value = m.mist
  horizon.value.setRGB(...m.horizon)
  ember.value.setRGB(...m.ember)
  bake.sunColour.value.setRGB(...m.sun)
  bake.skyColour.value.setRGB(...m.sky)
}
