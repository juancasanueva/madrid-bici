/** The corner where the Gran Vía leaves the Calle de Alcalá: the Edificio Metrópolis between the two streets, La Gran Peña across the Gran Vía, the priest's house of San José beyond the Calle del Marqués de Valdeiglesias. Their fronts are built by hand, as deep as the first rooms; behind them the houses stay as the land register has them: the same places as tools/city/granvia.py, from the land register and photographs, in metres on the map. */
import type { Spot } from '../thing'
import type { Round, Straight } from '../wound'

/** How high the pavement lies over the sea of the map before each of them: what their heights count from. */
export const LOW = { metropolis: 8.3, pena: 8.4, parroco: 7.6 } as const
/** A straight wall from its left corner to its right one, as one sees it from the street, and how long it is. */
const from = (a: Spot, b: Spot): Straight & { long: number } => ({ from: a, turn: Math.atan2(b[1] - a[1], b[0] - a[0]), long: Math.hypot(b[0] - a[0], b[1] - a[1]) })
/** The Edificio Metrópolis: the front on the Calle de Alcalá, the tower (u runs to the right from the window under its name), the front on the Calle de Caballero de Gracia. Where the tower ends at either side, along its wall; there the fronts turn back onto it. */
export const ALCALA = from([413.6, -56.4], [443.2, -68.9]), TOWER: Round = { x: 444.16, z: -77.174, r: 7.2, turn: -1.75057 }, GRACIA = from([440.5, -84.1], [410.3, -86.4]), ENDS = [-14.09, 13.92] as const
export const BACK = [from([443.2, -68.9], [442.68, -70.13]), from([440.56, -83.4], [440.5, -84.1])] as const
/** La Gran Peña: the front on the Gran Vía, the round corner, the front on the Calle del Marqués de Valdeiglesias as far as its low wing. */
export const VIA = from([425.4, -125], [448.8, -116.2]), CORNER: Round = { x: 453.885, z: -121.39, r: 6.765, turn: -0.67278 }, MARQUES = from([460.1, -125.2], [456.7, -149]), HALF = 9.795
/** The priest's house: the front on the Calle del Marqués de Valdeiglesias, the bay on the corner between two bits of wall, the front on the Calle de Alcalá, and the last metre of it up to San José. */
export const SIDE = from([469, -129.7], [471.61, -111.59]), BAY: Round = { x: 476.068, z: -111.421, r: 4.2056, turn: 0.87287 }, FRONT = from([475.46, -107.01], [489.5, -100.8]), LAST = from([489.5, -100.8], [490.57, -101.05]), BEND = 2.803, TURRET: Round = { x: 475.04, z: -110.56, r: 2.93, turn: 0.87287 }
/** What is cut out of the plot of each: along the street, then back along the line where the land register takes over. */
export const CUT: Record<'metropolis' | 'pena' | 'parroco', Spot[]> = {
  metropolis: [[413.6, -56.4], [443.2, -68.9], [442.68, -70.13], [443.94, -69.98], [445.21, -70.05], [446.45, -70.35], [447.62, -70.86], [448.67, -71.56], [449.59, -72.45], [450.34, -73.47], [450.89, -74.62], [451.24, -75.84], [451.36, -77.11], [451.26, -78.38], [450.94, -79.61], [450.4, -80.76], [449.67, -81.8], [448.77, -82.7], [447.73, -83.43], [446.57, -83.96], [445.34, -84.28], [444.07, -84.37], [442.81, -84.25], [441.58, -83.9], [440.44, -83.34], [440.5, -84.1], [410.3, -86.4], [412.3, -80.75], [437.9, -78.78], [437.9, -72.63], [411.46, -61.47]],
  pena: [[425.4, -125], [448.8, -116.2], [449.15, -116.56], [450.24, -115.69], [451.49, -115.06], [452.84, -114.71], [454.24, -114.63], [455.62, -114.85], [456.92, -115.35], [458.1, -116.1], [459.1, -117.08], [459.87, -118.24], [460.39, -119.54], [460.63, -120.91], [460.59, -122.31], [460.26, -123.67], [459.65, -124.93], [460.1, -125.2], [456.7, -149], [451.26, -148.22], [453.95, -129.37], [446.99, -122.76], [427.34, -130.15]],
  parroco: [[469, -129.7], [471.61, -111.59], [471.86, -111.29], [471.94, -110.59], [472.14, -109.92], [472.44, -109.29], [472.85, -108.72], [473.34, -108.22], [473.91, -107.81], [474.54, -107.5], [475.21, -107.3], [475.46, -107.01], [489.5, -100.8], [490.6, -101], [489.55, -105.4], [480.91, -110.06], [475.81, -117.55], [474.46, -126.85], [472.2, -126.5], [471.3, -130.2]],
}
