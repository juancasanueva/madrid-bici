import type { Shape } from '../src/city/shape'

type Eye = readonly [number, number, number]
/** Looks from each eye at a grid of places on a wall that faces the square: `u` and `y` say how far it goes, `w` how deep it lies. Gives back the places where no face turned to the eye is in the way: holes. */
export function open(s: Shape, at: (u: number, w: number) => readonly [number, number], eyes: Eye[], { u, y, w }: { u: [number, number]; y: [number, number]; w: number }, step = 0.31): string[] {
  const out: string[] = [], n = s.idx.length / 3, { pos, idx } = s, cell = 1.5
  for (const [eu, ew, ey] of eyes) {
    const [ex, ez] = at(eu, ew), [nx, nz] = at(eu, ew + 1), f = [nx - ex, nz - ez], r = [-f[1], f[0]], near = new Map<number, number[]>(), deep = Math.abs(w - ew), way = Math.sign(w - ew)
    // Every triangle laid on the wall as the eye sees it, sorted into squares.
    const flat = new Float64Array(n * 6), key = (i: number, j: number) => i * 4096 + j
    for (let t = 0; t < n; t++) {
      const q: number[] = []; let ok = true
      for (let k = 0; k < 3; k++) { const c = idx[t * 3 + k] * 3, x = pos[c] - ex, h = pos[c + 1] - ey, z = pos[c + 2] - ez, d = (x * f[0] + z * f[1]) * way; if (d < 0.2) { ok = false; break } q.push(((x * r[0] + z * r[1]) * deep) / d, (h * deep) / d) }
      if (!ok) continue
      const turn = ((q[2] - q[0]) * (q[5] - q[1]) - (q[4] - q[0]) * (q[3] - q[1])) * way; if (turn <= 1e-9) continue
      flat.set(q, t * 6)
      const lo = Math.floor(Math.min(q[0], q[2], q[4]) / cell), hi = Math.floor(Math.max(q[0], q[2], q[4]) / cell), low = Math.floor(Math.min(q[1], q[3], q[5]) / cell), top = Math.floor(Math.max(q[1], q[3], q[5]) / cell)
      if (hi - lo > 400 || top - low > 400) continue
      for (let i = lo; i <= hi; i++) for (let j = low; j <= top; j++) { const k = key(i + 2048, j + 2048), had = near.get(k); if (had) had.push(t); else near.set(k, [t]) }
    }
    for (let a = u[0]; a <= u[1]; a += step) for (let b = y[0]; b <= y[1]; b += step) {
      const [px, pz] = at(a, w), d = ((px - ex) * f[0] + (pz - ez) * f[1]) * way, x = (((px - ex) * r[0] + (pz - ez) * r[1]) * deep) / d, h = ((b - ey) * deep) / d
      const hit = (near.get(key(Math.floor(x / cell) + 2048, Math.floor(h / cell) + 2048)) ?? []).some((t) => {
        const q = flat.subarray(t * 6, t * 6 + 6), side = (i: number, j: number) => ((q[j * 2] - q[i * 2]) * (h - q[i * 2 + 1]) - (x - q[i * 2]) * (q[j * 2 + 1] - q[i * 2 + 1])) * way
        return side(0, 1) >= -1e-7 && side(1, 2) >= -1e-7 && side(2, 0) >= -1e-7
      })
      if (!hit) out.push(`${a.toFixed(2)}, ${b.toFixed(2)} from ${eu}`)
    }
  }
  return out
}
