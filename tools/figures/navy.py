"""What is carved on the headquarters of the Navy, shaped by formulas: the arms of the country that hang under its balconies, between two pillars and two bunches of fruit wound with bands; the shield with the anchor over the gate, under a crown
of towers, ropes about it; the head of a beast that looks out of the wall. None of them follows a carving of the house stroke for stroke: only what they stand for is the same.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/navy.py        all, into public/models/navy.bin.gz
  ... python tools/figures/navy.py look armada [ancla ...]                                                     pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot
from espana import V
from palaces import crown

TURN = 2 * np.pi


def shield(c, at, half, high, deep, k=0.01):
    """A plate that ends in a round foot, a rim about it; at: the middle of its upper edge."""
    x0, y0, z0 = at

    def f(x, y, z, grow=0.0):
        q, p = np.abs(x - x0), y0 - y
        low = high - half
        round_ = np.hypot(np.maximum(q - 0, 0), np.maximum(p - low, 0)) - half
        return np.maximum(np.maximum(np.where(p > low, round_, q - half), -p) - grow, np.abs(z - z0) - deep) * 0.9
    low, up = (x0 - half - 0.05, y0 - high - 0.05, z0 - deep), (x0 + half + 0.05, y0 + 0.05, z0 + deep)
    c.put(f, low, up, k)
    edge = [(x0 - half, y0, z0 + deep), (x0 - half, y0 - high + half, z0 + deep), *[(x0 - np.cos(a) * half, y0 - high + half - np.sin(a) * half, z0 + deep) for a in np.linspace(0.3, np.pi - 0.3, 8)], (x0 + half, y0 - high + half, z0 + deep), (x0 + half, y0, z0 + deep)]
    c.line(edge, 0.035, 0.008, 2).line([edge[0], edge[-1]], 0.035, 0.008, 1)
    return c


def band(c, points, wide, thick=0.03, k=0.01):
    """A band of cloth that stands on edge along a line, stiff as carved ones are."""
    p = along(np.asarray(points, float), 4)

    def f(x, y, z):
        out = None
        for a, b in zip(p[:-1], p[1:]):
            d = b - a
            t = np.clip(((x - a[0]) * d[0] + (z - a[2]) * d[2]) / max(d[0] ** 2 + d[2] ** 2, 1e-9), 0, 1)
            q = np.maximum(np.hypot(x - a[0] - t * d[0], z - a[2] - t * d[2]) - thick, np.abs(y - a[1] - t * d[1]) - wide)
            out = q if out is None else np.minimum(out, q)
        return out * 0.8
    c.put(f, p.min(0) - (thick, wide, thick), p.max(0) + (thick, wide, thick), k)
    return c


def fruit(c, at, wide, high, deep, many, seed):
    """Apples, pears and leaves heaped up."""
    r = np.random.default_rng(seed)
    c.ball(at, (wide * 0.8, high * 0.85, deep * 0.8), 0.03)
    for i in range(many):
        a, d = i * 2.4 + r.uniform(-0.3, 0.3), np.sqrt((i + 0.5) / many)
        x, y = np.cos(a) * d * wide * 0.9, np.sin(a) * d * high * 0.9
        q = V(at[0] + x, at[1] + y, at[2] + deep * (1.02 - 0.55 * d * d))
        size = r.uniform(0.055, 0.085)
        if i % 3 == 2:
            go = V(np.cos(a), np.sin(a), 0.2)
            c.line([q - go * 0.05, q + V(0, 0, 0.04), q + go * 0.08], [0.03, 0.06, 0.03], 0.01, 4)
        else:
            c.ball(q, (size, size * r.uniform(0.95, 1.2), size), 0.006).ball(q + V(0, 0, size), 0.012, 0.004)
    return c


def armada():
    """The arms: castle, lion, bars and chains under a closed crown; a pillar on either side with a band about it, further out fruit and cloth. 3.3 wide, 2.3 high, its foot at 0."""
    c = Clay((-1.78, -0.12, -0.12), (1.78, 2.42, 0.72), 0.0165)
    shield(c, (0, 1.42, 0.2), 0.44, 1.08, 0.16)
    # What holds it all together behind.
    c.limb((-1.3, 1.16, 0.0), (1.3, 1.16, 0.0), 0.08, 0.08, 0.01).limb((-1.3, 0.55, 0.0), (1.3, 0.55, 0.0), 0.08, 0.08, 0.01).limb((-1.14, 0.2, 0.06), (-1.14, 1.75, 0.06), 0.07, 0.07, 0.01).limb((1.14, 0.2, 0.06), (1.14, 1.75, 0.06), 0.07, 0.07, 0.01).limb((-1.56, 0.4, 0.06), (1.56, 0.4, 0.06), 0.05, 0.05, 0.01).limb((-1.57, 0.2, 0.06), (-1.57, 0.42, 0.06), 0.04, 0.04, 0.01).limb((1.57, 0.2, 0.06), (1.57, 0.42, 0.06), 0.04, 0.04, 0.01)
    z = 0.37
    c.block((0, 0.92, z), (0.014, 0.5, 0.02), 0.005).block((0, 0.94, z), (0.42, 0.014, 0.02), 0.005)
    # A castle of three towers, a lion on its hind legs, bars, a net of chains; a lily in the middle.
    c.block((-0.22, 1.1, z), (0.12, 0.08, 0.035), 0.006)
    for q, h in ((-1, 0.07), (0, 0.12), (1, 0.07)):
        c.block((-0.22 + 0.085 * q, 1.2 + h / 2, z), (0.034, h / 2 + 0.03, 0.035), 0.005)
    c.line([(0.12, 1.02, z), (0.18, 1.12, z), (0.26, 1.22, z), (0.26, 1.33, z)], [0.03, 0.045, 0.05, 0.05], 0.012, 4).line([(0.2, 1.14, z), (0.3, 1.02, z)], 0.024, 0.01, 1).line([(0.25, 1.22, z), (0.36, 1.27, z)], 0.02, 0.01, 1).line([(0.13, 1.03, z), (0.07, 1.13, z), (0.12, 1.24, z), (0.08, 1.32, z)], 0.018, 0.008, 5)
    for x in (-0.35, -0.25, -0.15, -0.05):
        c.block((x, 0.7, z), (0.02, 0.19 - 0.25 * max(0, abs(x) - 0.15), 0.022), 0.005)
    for a in np.arange(8) / 8 * TURN:
        o = V(np.cos(a), np.sin(a), 0)
        for t in (0.05, 0.1, 0.15):
            c.ball(V(0.2, 0.7, z) + o * t, 0.02, 0.004)
    c.ball((0, 0.94, z + 0.02), (0.09, 0.11, 0.04), 0.008).line([(0, 0.88, z + 0.06), (0, 1.0, z + 0.06)], [0.012, 0.024], 0.006, 1)
    crown(c, (0, 1.5, 0.24), 0.36, 0.42, 0.01)
    for a in np.linspace(-np.pi / 2, np.pi / 2, 5):
        o = V(np.sin(a), 0, np.cos(a))
        c.line([V(0, 1.66, 0.24) + o * 0.4, V(0, 1.92, 0.24) + o * 0.42, V(0, 2.1, 0.24) + o * 0.24, V(0, 2.12, 0.24)], 0.04, 0.012, 5)
    c.ball((0, 1.8, 0.2), (0.34, 0.3, 0.26), 0.02).ball((0, 2.2, 0.24), 0.075, 0.012)
    for s in (-1, 1):
        # A pillar with foot and head, a band that winds about it.
        x = 0.74 * s
        c.limb((x, 0.42, 0.22), (x, 1.36, 0.22), 0.105, 0.095, 0.01).block((x, 0.36, 0.22), (0.16, 0.08, 0.16), 0.02).block((x, 1.44, 0.22), (0.15, 0.05, 0.15), 0.02).block((x, 1.54, 0.22), (0.11, 0.04, 0.11), 0.015).ball((x, 0.36, 0.38), (0.07, 0.06, 0.04), 0.01)
        band(c, [(x - 0.17 * s, 0.98, 0.18), (x - 0.1 * s, 0.94, 0.34), (x + 0.02 * s, 0.9, 0.38), (x + 0.14 * s, 0.86, 0.32), (x + 0.22 * s, 0.8, 0.18)], 0.11)
        # The fruit in two heaps, bands across them, a helmet of leaves over it, the ends of the bands rolled up.
        fruit(c, (1.18 * s, 1.18, 0.12), 0.32, 0.26, 0.28, 22, 5 + s)
        fruit(c, (1.2 * s, 0.56, 0.1), 0.28, 0.28, 0.26, 20, 9 + s)
        band(c, [(0.86 * s, 1.46, 0.1), (1.0 * s, 1.54, 0.34), (1.2 * s, 1.55, 0.42), (1.42 * s, 1.44, 0.32), (1.54 * s, 1.3, 0.06)], 0.13)
        band(c, [(0.88 * s, 0.86, 0.1), (1.02 * s, 0.88, 0.36), (1.22 * s, 0.86, 0.43), (1.44 * s, 0.8, 0.32), (1.56 * s, 0.72, 0.06)], 0.15)
        c.ball((1.14 * s, 1.78, 0.16), (0.15, 0.17, 0.16), 0.02)
        for a in (-1.0, -0.4, 0.4, 1.0):
            c.line([(1.14 * s + 0.1 * np.sin(a), 1.7, 0.24), (1.14 * s + 0.26 * np.sin(a), 1.86, 0.3), (1.14 * s + 0.4 * np.sin(a), 1.76, 0.16)], [0.03, 0.06, 0.02], 0.012, 5)
        c.line([(0.95 * s, 1.72, 0.16), (0.72 * s, 1.74, 0.22), (0.6 * s, 1.62, 0.16)], [0.03, 0.06, 0.02], 0.012, 5)
        band(c, [(1.42 * s, 0.5, 0.08), (1.56 * s, 0.42, 0.24), (1.66 * s, 0.4, 0.14), (1.6 * s, 0.38, 0.05)], 0.1, 0.028).ball((1.58 * s, 0.2, 0.1), (0.1, 0.09, 0.1), 0.01)
        # The long band below, thrown into folds.
        band(c, [(1.3 * s, 0.22, 0.12), (1.08 * s, 0.12, 0.3), (0.9 * s, 0.22, 0.38), (0.78 * s, 0.06, 0.22), (0.56 * s, 0.1, 0.3), (0.4 * s, 0.24, 0.36), (0.24 * s, 0.14, 0.22), (0.08 * s, 0.2, 0.34), (0, 0.2, 0.34)], 0.12)
    return c


def rope(c, points, thick, k=0.008, n=4):
    """Two strands that wind about each other along a line."""
    p = along(points, n)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    t = np.linspace(0, d[-1], max(8, int(d[-1] / thick / 0.6)))
    q = np.stack([np.interp(t, d, p[:, i]) for i in range(3)], 1)
    go = np.gradient(q, axis=0)
    go /= np.linalg.norm(go, axis=1)[:, None]
    side = np.cross(go, V(0, 0, 1))
    side /= np.maximum(np.linalg.norm(side, axis=1), 1e-6)[:, None]
    for o in (0, np.pi):
        a = t / thick * 1.25 + o
        c.line(q + side * (np.cos(a) * thick * 0.55)[:, None] + np.array([0, 0, 1.0]) * (np.sin(a) * thick * 0.55)[:, None], thick * 0.62, k, 1)
    return c


def ancla():
    """The shield over the gate: smooth, an anchor behind it, a crown of towers on it, ropes that hang down on either side. 3.7 wide, 3.3 high, its foot at 0."""
    c = Clay((-1.98, -0.12, -0.12), (1.98, 3.1, 1.12), 0.0195)
    # The anchor: shank and ring behind the shield, its arms come out under it.
    c.limb((0, 0.36, 0.2), (0, 2.7, 0.2), 0.09, 0.08, 0.02).line([(-0.62, 0.98, 0.26), (-0.42, 0.5, 0.32), (0, 0.24, 0.36), (0.42, 0.5, 0.32), (0.62, 0.98, 0.26)], [0.05, 0.09, 0.13, 0.09, 0.05], 0.02, 5).ball((0, 0.12, 0.34), (0.12, 0.16, 0.12), 0.03)
    for s in (-1, 1):
        c.block((0.62 * s, 0.96, 0.27), (0.13, 0.13, 0.05), 0.02, rot(0, 0, 0.5 * s))
    shield(c, (0, 2.12, 0.36), 0.52, 1.5, 0.17)
    c.block((0, 2.13, 0.36), (0.62, 0.06, 0.2), 0.02).ball((0, 1.4, 0.4), (0.34, 0.5, 0.17), 0.05)
    # The crown: a ring of masonry with a gate, eight towers with merlons.
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z - 0.38) - 0.5 - 0.1 * (y - 2.3), np.abs(y - 2.42) - 0.18) * 0.9, (-0.62, 2.2, -0.2), (0.62, 2.62, 1.0), 0.02)
    c.hoop((0, 2.26, 0.38), 0.51, 0.05, 0.01).hoop((0, 2.6, 0.38), 0.54, 0.045, 0.01)
    for a in np.linspace(-1.75, 1.75, 6):
        x, z = np.sin(a) * 0.53, 0.38 + np.cos(a) * 0.53
        with c.within(rot(a), (x, 0, z)):
            c.block((0, 2.68, -0.02), (0.125, 0.18, 0.1), 0.012).block((0, 2.86, -0.02), (0.15, 0.035, 0.12), 0.01)
            for q in (-0.1, 0, 0.1):
                c.block((q, 2.94, 0.04), (0.03, 0.05, 0.045), 0.006)
            c.block((0, 2.66, 0.09), (0.035, 0.07, 0.03), 0.006, cut=True)
    for s in (-1, 1):
        # Ropes: a coil beside the shield, a swag out to the side, an end that hangs down with its tassel.
        rope(c, [(0.62 * s, 2.3, 0.2), (0.92 * s, 2.36, 0.26), (0.98 * s, 2.08, 0.28), (0.74 * s, 2.02, 0.26), (0.72 * s, 1.72, 0.26), (0.78 * s, 1.3, 0.26), (0.74 * s, 0.96, 0.24)], 0.115)
        rope(c, [(0.96 * s, 2.14, 0.22), (1.08 * s, 1.7, 0.24), (1.2 * s, 1.2, 0.24)], 0.1)
        rope(c, [(1.12 * s, 1.24, 0.2), (1.3 * s, 0.86, 0.28), (1.6 * s, 0.86, 0.28), (1.78 * s, 1.24, 0.2)], 0.12)
        rope(c, [(1.76 * s, 1.3, 0.18), (1.82 * s, 0.9, 0.2), (1.82 * s, 0.4, 0.2)], 0.1)
        for x, y in ((0.74, 0.84), (1.82, 0.26)):
            c.ball((x * s, y, 0.23), (0.13, 0.08, 0.12), 0.01).line([(x * s, y, 0.23), (x * s, y - 0.24, 0.23)], [0.09, 0.13], 0.01, 1)
        # A mould of three grooves over the swag, on which it hangs.
        for q in (-0.14, 0, 0.14):
            c.block(((1.45 + q) * s, 1.42, 0.14), (0.055, 0.2, 0.09), 0.01)
        c.block((1.45 * s, 1.68, 0.14), (0.3, 0.05, 0.13), 0.01)
    return c


def fiera():
    """The head of a beast that looks down from the wall under a scroll of leaves: 0.8 wide, 0.95 high, its chin at 0."""
    c = Clay((-0.5, -0.08, -0.1), (0.5, 1.06, 0.72), 0.0098)
    c.block((0, 0.94, 0.16), (0.36, 0.045, 0.24), 0.02).ball((0, 0.5, 0.08), (0.34, 0.42, 0.24), 0.05)
    with c.within(rot(0, 0.32), (0, 0.42, 0.26)):
        c.ball((0, 0.06, 0.0), (0.27, 0.27, 0.24), 0.05).ball((0, -0.06, 0.2), (0.17, 0.12, 0.16), 0.05).block((0, 0.06, 0.2), (0.06, 0.06, 0.13), 0.03, rot(0, 0.25), 0.03).ball((0, 0.02, 0.35), (0.085, 0.045, 0.04), 0.015)
        c.line([(-0.15, -0.2, 0.1), (0, -0.25, 0.24), (0.15, -0.2, 0.1)], [0.05, 0.065, 0.05], 0.02, 5).ball((0, -0.15, 0.27), (0.12, 0.05, 0.12), 0.012, cut=True)
        for s in (-1, 1):
            c.ball((0.105 * s, 0.1, 0.2), (0.055, 0.034, 0.05), 0.012, cut=True).ball((0.105 * s, 0.1, 0.18), 0.036, 0.004).line([(0.03 * s, 0.15, 0.22), (0.12 * s, 0.18, 0.21), (0.21 * s, 0.13, 0.12)], [0.03, 0.045, 0.02], 0.014, 4)
            c.line([(0.09 * s, -0.12, 0.27), (0.1 * s, -0.19, 0.27)], [0.022, 0.006], 0.004, 1).ball((0.09 * s, -0.07, 0.28), (0.075, 0.06, 0.06), 0.02)
            c.line([(0.2 * s, 0.24, 0.02), (0.32 * s, 0.34, 0.04), (0.3 * s, 0.2, 0.06)], [0.06, 0.05, 0.02], 0.015, 4)
    for s in (-1, 1):
        for i, (x, y) in enumerate(((0.3, 0.72), (0.37, 0.52), (0.36, 0.32), (0.28, 0.14), (0.14, 0.04))):
            c.line([(x * 0.7 * s, y + 0.06, 0.12), (x * 1.05 * s, y + 0.06, 0.22 - 0.02 * i), (x * 1.18 * s, y - 0.08, 0.1)], [0.07, 0.085, 0.045], 0.02, 5)
        a = np.linspace(0, 7.2, 22)
        c.line(np.stack([(0.23 + np.cos(a + 1.2) * (0.13 - 0.0155 * a)) * s, 0.8 + np.sin(a + 1.2) * (0.13 - 0.0155 * a), 0.3 + 0.012 * a], 1), 0.034, 0.008, 1)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {"armada": (armada, 1.0, (26000, 8000, 1800)), "ancla": (ancla, 1.0, (22000, 7000, 1600)), "fiera": (fiera, 1.0, (7000, 2400, 600))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "navy.bin.gz")
