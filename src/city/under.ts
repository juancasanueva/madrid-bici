/** Places with a house over them that are open all the same: the arcades of the Plaza Mayor and the square under CaixaForum. Seen from above there is a roof; people walk, light falls in and one looks through below. */
import { select, type Node } from '../look/tsl'
import * as caixa from './caixa/under'
import { FLOOR } from './mayor/places'
import * as mayor from './mayor/under'

/** True under such a house. */
export const under = (xz: Node): Node => mayor.under(xz).or(caixa.under(xz))
/** True there and close about it: no house there hides anything that stands on the ground. */
export const clear = (xz: Node): Node => mayor.clear(xz).or(caixa.clear(xz))
/** True in the air there, between pavement and ceiling. */
export const airy = (xz: Node, y: Node): Node => y.lessThan(mayor.CEILING).and(y.greaterThan(FLOOR)).and(mayor.under(xz)).or(y.lessThan(caixa.CEILING).and(y.greaterThan(caixa.floor(xz))).and(caixa.under(xz)))
/** True below the pavement there. */
export const buried = (xz: Node, y: Node): Node => y.lessThan(FLOOR).and(mayor.under(xz)).or(y.lessThan(caixa.floor(xz)).and(caixa.under(xz)))
/** True in the steel over the square under CaixaForum: what light comes back from there is grey, not the warm light of house fronts. */
export const steely = caixa.aloft
/** Metres a ray may rise from the pavement there before it meets the ceiling; nothing anywhere else. */
export const gap = (xz: Node): Node => select(mayor.under(xz), mayor.CEILING - FLOOR - 0.5, select(caixa.under(xz), caixa.floor(xz).negate().add(caixa.CEILING - 0.2), 0))
/** Places that have a roof over them and are open all the same, one by one. */
export function* roofed() { yield* mayor.roofed(); yield* caixa.roofed() }
