import type { Figure } from '../oriente/figures'
import { Shape } from '../shape'
import { type Thing } from '../thing'
import { walled } from '../villa'
import { body } from './body'
import { front } from './front'
import { BODY, HOSPICE } from './places'
import { carved } from './plan'
import { portal } from './portal'
import { strip } from './strip'

let list: Figure[] = []
const build = (s: Shape) => { carved.list = []; front(s); portal(s); body(s); s.stand(0, 0, 0); list = carved.list.map((f): Figure => ({ ...f, of: 'sandstone', lit: true })) }
export const house: Thing = { name: 'Hospicio', holes: [], posts: [], room: walled(HOSPICE, BODY), lamps: [], build, figures: () => { if (!list.length) build(new Shape()); return list } }
export const hospicio: Thing[] = [house, strip]
