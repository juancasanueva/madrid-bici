"""What is carved on the Palacio de la Equitativa, shaped by formulas: the head of an elephant that carries the long balcony, its trunk laid over a fluted roll, tassels beside its tusks; the woman with a horn of plenty who sits beside the clock.
Neither of them follows a carving of the house stroke for stroke: only what they stand for is the same.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/equitativa.py        all, into public/models/equitativa.bin.gz
  ... python tools/figures/equitativa.py look elefante [fortuna]                                                     pictures of them, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot
from espana import V, bodice, bun, seated, skirt
from navy import rope


def elefante():
    """The head of an elephant before a plate that ends in a round foot: 1.3 wide, 2.6 high, 1.1 deep, its foot at 0."""
    c = Clay((-0.82, -0.05, -0.1), (0.82, 2.68, 1.16), 0.0112)
    # The plate behind it, its foot rolled forward, a shell in the hollow of that.
    half, low = 0.35, 0.42

    def plate(x, y, z, grow=0.0):
        q = np.abs(x)
        side = np.where(y < low, np.hypot(q, np.minimum(y - low, 0)) - half, q - half)
        return np.maximum(np.maximum(side, y - 2.45), z - 0.1 - 0.05 * np.clip((1.2 - y) / 1.2, 0, 1)) * 0.9
    c.put(plate, (-half, 0.05, -0.1), (half, 2.45, 0.2), 0.01)
    around = [(-half + 0.05, 1.0, 0.13), (-half + 0.045, 0.62, 0.22), *[(np.cos(a) * (half - 0.05), low + np.sin(a) * (half - 0.04), 0.3 + 0.05 * -np.sin(a)) for a in np.linspace(np.pi, 2 * np.pi, 7)], (half - 0.045, 0.62, 0.22), (half - 0.05, 1.0, 0.13)]
    for z, r in ((0.0, 0.065), (-0.09, 0.075), (-0.18, 0.08)):
        c.line([(x, y, w + z) for x, y, w in around], r, 0.012, 4)
    for a in np.linspace(-1.25, 1.25, 7):
        o = V(np.sin(a), -np.cos(a), 0)
        c.line([V(0, 0.58, 0.2) + o * 0.05, V(0, 0.58, 0.26) + o * 0.17, V(0, 0.58, 0.2) + o * 0.3], [0.025, 0.045, 0.05], 0.008, 4)
    # The roll the trunk is laid over: thicker in the middle, fluted, a button at either end.
    c.put(lambda x, y, z: (np.hypot(y - 0.76, z - 0.36) - (0.112 - 0.1 * np.abs(x) ** 1.6) - 0.008 * np.cos(np.arctan2(y - 0.76, z - 0.36) * 11)) * 0.85, (-0.36, 0.62, 0.22), (0.36, 0.9, 0.5), 0.008)
    for s in (-1, 1):
        c.limb((0.35 * s, 0.76, 0.36), (0.4 * s, 0.76, 0.36), 0.082, 0.082, 0.004).limb((0.4 * s, 0.76, 0.36), (0.47 * s, 0.76, 0.36), 0.05, 0.05, 0.006).ball((0.48 * s, 0.76, 0.36), 0.05, 0.006)
    # The skull: two domes over a broad brow, the cheeks, the root of the trunk.
    c.ball((0, 2.08, 0.42), (0.34, 0.44, 0.44), 0.06)
    for s in (-1, 1):
        c.ball((0.15 * s, 2.36, 0.56), (0.17, 0.17, 0.24), 0.07).ball((0.235 * s, 2.2, 0.72), (0.085, 0.075, 0.12), 0.05).ball((0.23 * s, 1.83, 0.56), (0.13, 0.26, 0.2), 0.07).ball((0.12 * s, 2.0, 0.83), (0.1, 0.2, 0.1), 0.06)
    # The trunk hangs forward, falls back to the wall, passes before the roll, and its tip comes up behind it.
    trunk = [(0, 2.12, 0.74), (0, 1.86, 0.87), (0, 1.58, 0.86), (0, 1.3, 0.74), (0, 1.02, 0.6), (0, 0.8, 0.55), (0.01, 0.62, 0.5), (0.04, 0.55, 0.38), (0.1, 0.62, 0.25), (0.15, 0.82, 0.24), (0.17, 0.95, 0.33)]
    c.line(trunk, [0.2, 0.225, 0.195, 0.16, 0.13, 0.115, 0.105, 0.1, 0.09, 0.075, 0.062], 0.09, 6)
    # Rings of skin about it, folds about the eyes.
    c.press(lambda x, y, z: 0.0075 * np.sin(y * 2 * np.pi / (0.034 + 0.016 * np.clip(y - 0.7, 0, 1.2)) + 0.6 * np.cos(x * 9)) * np.clip((z - 0.42) * 8, 0, 1) * np.clip((2.2 - y) * 5, 0, 1) * np.clip((0.235 - np.abs(x)) * 14, 0, 1), (-0.24, 0.55, 0.42), (0.24, 2.25, 1.12))
    for s in (-1, 1):
        c.ball((0.31 * s, 2.09, 0.74), (0.07, 0.055, 0.085), 0.02, cut=True).ball((0.268 * s, 2.09, 0.73), 0.046, 0.004)
        c.line([(0.2 * s, 2.09, 0.84), (0.27 * s, 2.15, 0.79), (0.325 * s, 2.13, 0.68)], [0.018, 0.028, 0.014], 0.012, 5).line([(0.2 * s, 2.07, 0.84), (0.275 * s, 2.03, 0.79), (0.32 * s, 2.06, 0.68)], [0.014, 0.022, 0.012], 0.01, 5)
        for i in range(3):
            c.line([(0.18 * s, 2.03 - 0.045 * i, 0.86), (0.27 * s, 1.965 - 0.05 * i, 0.78), (0.33 * s, 1.99 - 0.045 * i, 0.64)], [0.008, 0.015, 0.006], 0.012, 5)
        # The tusks, cut off, a band about each.
        c.ball((0.205 * s, 1.72, 0.72), (0.12, 0.14, 0.13), 0.04).limb((0.205 * s, 1.72, 0.76), (0.235 * s, 1.37, 0.88), 0.088, 0.076, 0.012)
        way = V(0.03 * s, -0.35, 0.12) / np.linalg.norm(V(0.03, -0.35, 0.12))
        end = V(0.235 * s, 1.37, 0.88)
        c.limb(end - way * 0.03, end + way * 0.012, 0.096, 0.096, 0.004)

        def stump(x, y, z, e=end, w=way):
            d = (x - e[0]) * w[0] + (y - e[1]) * w[1] + (z - e[2]) * w[2]
            return np.maximum(np.sqrt(np.maximum((x - e[0]) ** 2 + (y - e[1]) ** 2 + (z - e[2]) ** 2 - d * d, 0)) - 0.072, np.abs(d) - 0.085)
        c.put(stump, end - 0.12, end + 0.12, 0.004)
        # The ears: broad fans from the skull back to the wall, thicker at their edge, folded towards their point.
        with c.within(rot(0.72 * s, 0, 0.1 * s), (0.47 * s, 2.02, 0.29)):
            def ear(x, y, z, s=s):
                p = x * s
                wide = np.where(y > 0, 0.26, 0.26 - 0.26 * np.clip(-y / 0.5, 0, 1) ** 1.5)
                edge = np.maximum(np.abs(p) - wide * np.sqrt(np.clip(1 - (np.maximum(y, 0) / 0.43) ** 2, 0.02, 1)), np.maximum(y - 0.43, -y - 0.52))
                lie = 0.05 * np.sin(p * 7 + 0.6) + 0.018 * np.sin((p * 1.4 - y * 0.7) * 26) * np.clip(0.2 - y, 0, 0.5) * 1.6
                return np.maximum(edge, np.abs(z - lie) - 0.028) * 0.62
            c.put(ear, (-0.29, -0.54, -0.12), (0.29, 0.45, 0.14), 0.014)
            c.line([(0.0, 0.43, 0.02), (0.19 * s, 0.33, 0.04), (0.26 * s, 0.05, 0.05), (0.22 * s, -0.2, 0.03), (0.05 * s, -0.5, 0.0)], 0.03, 0.02, 5)
        c.line([(0.35 * s, 2.24, 0.5), (0.41 * s, 2.12, 0.5), (0.37 * s, 1.98, 0.52)], [0.02, 0.035, 0.02], 0.02, 5).ball((0.385 * s, 2.08, 0.5), (0.03, 0.05, 0.05), 0.012, cut=True)
        # A cord with a tassel on either side, leaves on the wall behind.
        rope(c, [(0.31 * s, 1.95, 0.5), (0.335 * s, 1.7, 0.44), (0.335 * s, 1.4, 0.34)], 0.034, 0.006)
        c.ball((0.335 * s, 1.36, 0.33), (0.055, 0.05, 0.055), 0.006).ball((0.335 * s, 1.27, 0.31), (0.05, 0.05, 0.05), 0.01)
        c.put(lambda x, y, z, s=s: (np.hypot(x - 0.335 * s, z - 0.27 - 0.12 * (y - 1.0)) - (0.045 + 0.055 * np.clip((1.24 - y) / 0.36, 0, 1)) - 0.008 * np.cos(np.arctan2(x - 0.335 * s, z - 0.27) * 9)) * 0.8, (0.335 * s - 0.11, 0.88, 0.14), (0.335 * s + 0.11, 1.24, 0.42), 0.008)
        for i in range(3):
            c.line([(0.33 * s, 1.56 - 0.15 * i, 0.03), (0.43 * s, 1.52 - 0.17 * i, 0.06), (0.52 * s, 1.4 - 0.18 * i, 0.05)], [0.03, 0.055, 0.04], 0.01, 5)
    return c


def fortuna():
    """A woman who sits on the ledge by the clock, a cloth over her knees, one arm on a horn of plenty, the other hand raised to her breast. 1.45 high as she sits, her feet at 0."""
    p = seated(kneeR=(-0.17, 0.55, 0.42), footR=(-0.2, 0.08, 0.36), kneeL=(0.14, 0.6, 0.43), footL=(0.1, 0.08, 0.5), elbowR=(-0.36, 0.84, 0.05), handR=(-0.4, 0.74, 0.3), elbowL=(0.3, 0.8, 0.12), handL=(0.05, 0.94, 0.2), head=(0.02, 1.27, 0.03), low=(-0.8, -0.06, -0.42), high=(0.66, 1.6, 0.86), cell=0.0092)
    c = p.c
    p.body(full=0.98)
    skirt(p, seed=5, full=1.1, many=15)
    bodice(p, 5, neck=1.04)
    p.arm("R", None, ((0, -1, 0), (0.3, -0.2, 1)), 0.95).arm("L", None, ((-1, 0.2, 0.2), (0, 0.3, 1)), 0.95)
    # The horn: it winds up beside her, fruit wells out of it.
    c.line([(-0.62, 0.1, 0.34), (-0.68, 0.28, 0.4), (-0.6, 0.5, 0.36), (-0.52, 0.72, 0.28), (-0.5, 0.86, 0.26)], [0.03, 0.055, 0.085, 0.12, 0.15], 0.01, 6).hoop((-0.5, 0.88, 0.26), 0.15, 0.022, 0.006)
    r = np.random.default_rng(3)
    for i in range(14):
        a, d = i * 2.4, 0.13 * np.sqrt((i + 0.5) / 14)
        c.ball((-0.5 + np.cos(a) * d, 0.94 + 0.05 * (1 - d / 0.13) + r.uniform(-0.01, 0.02), 0.26 + np.sin(a) * d), r.uniform(0.04, 0.055), 0.006)
    # The seat, and the end of her mantle over her shoulder.
    c.block((0, 0.26, -0.12), (0.36, 0.27, 0.2), 0.03)
    c.line([(0.2, 1.08, -0.04), (0.24, 1.02, 0.1), (0.2, 0.84, 0.17), (0.06, 0.72, 0.22), (-0.12, 0.66, 0.26)], [0.03, 0.045, 0.05, 0.055, 0.05], 0.015, 6)
    p.face(-0.35, 0.08, hair=None, seed=7, size=1.0)
    return bun(p, -0.35, 0.08).c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {"elefante": (elefante, 1.0, (15000, 4600, 900)), "fortuna": (fortuna, 1.0, (14000, 4400, 1100))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "equitativa.bin.gz")
