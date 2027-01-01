/** Large shapes in pieces: squares of the map, each hidden or out of view by itself, and each with its finest parts last, which are left out from afar. */
import * as THREE from 'three/webgpu'
import { coarser, looks } from './coarse'

/** The least metres along the side of a square, and how many triangles are worth a draw of their own. */
const SIDE = 40, WORTH = 4000
/** What is thinner than so many metres can be left out. */
const FINE = [0.1, 0.2, 0.35]
/** So many times as far away as it is thick a thing takes half a point of the picture. */
const HALF = 1400
/** Forms for far away: how close together corners become one, in metres, and from how far on. None moves by more than half a point, most by less than a quarter. */
export const FAR = [{ side: 0.2, from: 230 }, { side: 0.3, from: 340 }, { side: 0.45, from: 480 }]
/** So many corners make a form of its own worth its room. */
const MANY = 3000

type Numbers = Float32Array | Uint32Array | Uint16Array
/** The least box round some triangles: this runs over every corner of the city while it loads, so it asks no method for single numbers. */
function around(p: Numbers, idx: Numbers, from = 0, to = idx.length) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
  for (let i = from; i < to; i++) {
    const k = idx[i] * 3, x = p[k], y = p[k + 1], z = p[k + 2]
    if (x < x0) x0 = x; if (x > x1) x1 = x
    if (y < y0) y0 = y; if (y > y1) y1 = y
    if (z < z0) z0 = z; if (z > z1) z1 = z
  }
  return new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1))
}

/** For each corner how thick the body is that it belongs to: corners that are shared make one, and a bar is as thick as its second longest side. */
function bodies(p: Numbers, idx: Numbers) {
  const corners = p.length / 3, up = new Uint32Array(corners), box = new Float32Array(corners * 6)
  for (let i = 0; i < corners; i++) up[i] = i
  const top = (i: number) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }
  for (let i = 0; i < idx.length; i += 3) { const a = top(idx[i]); up[top(idx[i + 1])] = a; up[top(idx[i + 2])] = a }
  for (let i = 0; i < box.length; i += 6) { box[i] = box[i + 1] = box[i + 2] = Infinity; box[i + 3] = box[i + 4] = box[i + 5] = -Infinity }
  for (let i = 0; i < corners; i++) for (let t = top(i) * 6, c = 0; c < 3; c++) { const v = p[i * 3 + c]; if (v < box[t + c]) box[t + c] = v; if (v > box[t + c + 3]) box[t + c + 3] = v }
  return (i: number) => { const t = top(i) * 6, x = box[t + 3] - box[t], y = box[t + 4] - box[t + 1], z = box[t + 5] - box[t + 2]; return x + y + z - Math.max(x, y, z) - Math.min(x, y, z) }
}

/** Cuts a shape that stands still. The pieces share its corners. With `far` each has coarser forms as well, behind its own triangles. */
export function cut(whole: THREE.BufferGeometry, far: typeof FAR = []): THREE.BufferGeometry[] {
  const p = whole.attributes.position.array as Float32Array, idx = whole.index!.array as Uint32Array, many = idx.length / 3
  const { min, max } = around(p, idx), wide = max.x - min.x || 1, deep = max.z - min.z || 1
  let side = SIDE, cols = 1, rows = 1
  for (;; side *= 1.2) { cols = Math.max(1, Math.round(wide / side)); rows = Math.max(1, Math.round(deep / side)); if (cols * rows <= Math.max(1, many / WORTH)) break }
  let thick: ((i: number) => number) | undefined
  const last = FINE.length - 1, steps = FINE.length + 1, key = new Uint32Array(many), ends = new Uint32Array(cols * rows * steps + 1)
  for (let t = 0; t < many; t++) {
    const a = idx[t * 3] * 3, b = idx[t * 3 + 1] * 3, c = idx[t * 3 + 2] * 3
    const ax = p[a], ay = p[a + 1], az = p[a + 2], bx = p[b], by = p[b + 1], bz = p[b + 2], cx = p[c], cy = p[c + 1], cz = p[c + 2]
    const col = Math.min(cols - 1, Math.floor((((ax + bx + cx) / 3 - min.x) / wide) * cols)), row = Math.min(rows - 1, Math.floor((((az + bz + cz) / 3 - min.z) / deep) * rows))
    // A long edge covers something even where its body is thin: the steps of a cornice stay.
    const long = Math.sqrt(Math.max((ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2, (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2, (cx - ax) ** 2 + (cy - ay) ** 2 + (cz - az) ** 2))
    let k = (row * cols + col) * steps
    if (long < FINE[last]) { const d = Math.max(long, (thick ??= bodies(p, idx))(a / 3)); for (const f of FINE) if (d < f) k++ }
    key[t] = k
    ends[k + 1]++
  }
  for (let k = 1; k < ends.length; k++) ends[k] += ends[k - 1]
  const next = ends.slice(), sorted = new Uint32Array(idx.length)
  for (let t = 0; t < many; t++) { const to = next[key[t]]++ * 3; sorted[to] = idx[t * 3]; sorted[to + 1] = idx[t * 3 + 1]; sorted[to + 2] = idx[t * 3 + 2] }
  const out: THREE.BufferGeometry[] = [], look = far.length ? looks(whole) : undefined
  for (let k = 0; k < cols * rows; k++) {
    const from = ends[k * steps] * 3, to = ends[(k + 1) * steps] * 3
    if (to === from) continue
    const g = new THREE.BufferGeometry()
    for (const name of Object.keys(whole.attributes)) g.setAttribute(name, whole.attributes[name])
    // How many corners are drawn close by, and at each distance from which something is left out. No piece vanishes whole.
    const drawn: number[] = g.userData.steps = []
    for (let s = 0; s < steps; s++) drawn.push(ends[(k + 1) * steps - s] * 3 - from || drawn[s - 1])
    const own = sorted.slice(from, to), forms: Form[] = []
    let all = own
    if (look && own.length > MANY) {
      const lists = [own]; let start = own.length
      // What is left out at that distance need not be made coarser.
      for (const { side, from } of far) { const list = coarser(p, look, forms.length ? lists[lists.length - 1] : own.subarray(0, drawn[left(from)]), side); if (!list.length) break; lists.push(list); forms.push({ from, start, many: list.length }); start += list.length }
      all = new Uint32Array(start); start = 0
      for (const list of lists) { all.set(list, start); start += list.length }
    }
    g.setIndex(new THREE.BufferAttribute(all, 1))
    g.setDrawRange(0, own.length)
    g.userData.forms = forms
    g.boundingBox = around(p, sorted, from, to)
    g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere())
    out.push(g)
  }
  return out
}

/** How many kinds of thin parts are left out so many metres away. */
const left = (away: number) => FINE.filter((f) => away > f * HALF).length

interface Form { from: number; start: number; many: number }
/** Draws a piece as finely as can be seen from so many metres away. */
export function thinned(g: THREE.BufferGeometry, away: number) {
  const { steps, forms } = g.userData as { steps?: number[]; forms?: Form[] }
  if (!steps) return
  const many = steps[left(away)], form = forms?.filter((f) => away > f.from).pop()
  if (form && form.many < many) g.setDrawRange(form.start, form.many)
  else g.setDrawRange(0, many)
}

/** A mesh that stands still as a group of its pieces. */
export function parted(whole: THREE.Mesh): THREE.Group {
  const group = new THREE.Group()
  group.name = whole.name
  for (const g of cut(whole.geometry)) {
    const mesh = new THREE.Mesh(g, whole.material)
    mesh.name = whole.name
    mesh.matrixAutoUpdate = whole.matrixAutoUpdate; mesh.receiveShadow = whole.receiveShadow; mesh.castShadow = whole.castShadow
    group.add(mesh)
  }
  return group
}
