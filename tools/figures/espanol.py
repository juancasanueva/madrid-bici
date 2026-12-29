"""The carving on the front of the Teatro Español, shaped after photographs: what stands over every tall window, the brackets with their leaves, a garland and the foliage in the small gable; the medallions
with the heads of poets between sprays of leaves; the lyre of the great gable among torches, laurel and masks under a crown of stars; the wreaths on the frieze.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/espanol.py        all, into public/models/espanol.bin.gz
  ... python tools/figures/espanol.py look lira [frontis ...]                                                      pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import rot
from espana import Person, V, ruff
from hospicio import frond, pearls, scallop
from lealtad import leaves
from longoria import curl, daisy
from salesas import Relieved, bloom, carved

TURN = 2 * np.pi


def console(c, x, top, wide, high, out, seed=1):
    """A bracket that stands out most at its top, a scroll there, a leaf hanging down it, a small drop at its foot."""
    def body(px, y, z):
        t = np.clip((top - y) / high, 0, 1)
        front = 0.045 + out * (1 - t) ** 1.25 * (1 - 0.22 * np.exp(-((t - 0.3) / 0.13) ** 2)) + 0.045 * np.exp(-((t - 0.86) / 0.09) ** 2)
        return np.maximum.reduce([np.abs(px - x) - wide / 2, z - front, -z - 0.1, y - top, top - high - y]) * 0.6
    c.put(body, (x - wide / 2 - 0.02, top - high - 0.02, -0.11), (x + wide / 2 + 0.02, top + 0.02, out + 0.12), 0.012)
    c.limb((x - wide * 0.53, top - 0.08, out * 0.9), (x + wide * 0.53, top - 0.08, out * 0.9), 0.066, 0.066, 0.015)
    c.limb((x - wide * 0.52, top - high * 0.87, 0.06), (x + wide * 0.52, top - high * 0.87, 0.06), 0.045, 0.045, 0.015)
    frond(c, x, top - 0.18, out * 0.72, np.pi, high * 0.55, wide * 0.42, 0.25, 4)
    c.ball((x, top - high * 1.02, 0.05), (wide * 0.3, 0.07, 0.05), 0.02)


def frontis():
    """Over a tall window: brackets at both ends, a garland between them, leaves and a flower in the gable. 2.36 wide; its foot 0, that of the brackets; the ledge lies at 0.96 to 1.13, the leaves over it up to 1.45."""
    c, r = Relieved((-1.24, -0.12, -0.12), (1.24, 1.56, 0.42), 0.0098), np.random.default_rng(5)
    c.block((0, 0.62, -0.05), (1.12, 0.4, 0.06), 0.01)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) / 1.05 + (y - 0.95) / 0.62 - 1, 0.85 - y), np.abs(z + 0.045) - 0.06) * 0.5, (-1.06, 0.84, -0.12), (1.06, 1.56, 0.03), 0.01)
    for s in (-1, 1):
        console(c, 1.03 * s, 0.94, 0.2, 0.86, 0.24)
        # The garland: laurel tied with ribbons, from the middle to both sides.
        leaves(c, [(0.02 * s, 0.66, 0.03), (0.44 * s, 0.67, 0.04), (0.86 * s, 0.66, 0.03)], 0.13, 15, 3 + s)
        for x in (0.3, 0.62):
            c.line([(x * s - 0.03, 0.55, 0.03), (x * s, 0.66, 0.085), (x * s + 0.03, 0.78, 0.03)], 0.018, 0.006, 4)
        # The foliage of the gable.
        c.line([(0.06 * s, 1.16, 0.03), (0.3 * s, 1.24, 0.05), (0.52 * s, 1.14, 0.04), (0.76 * s, 1.12, 0.02)], [0.03, 0.028, 0.022, 0.012], 0.008, 5)
        curl(c, 0.36 * s, 1.21, 0.03, 0.1, 1.3, 0.026, -s, 0.0 if s > 0 else np.pi, 0.03)
        for x, y, a, long in ((0.2, 1.2, -0.9, 0.2), (0.34, 1.15, -1.9, 0.17), (0.5, 1.15, -1.1, 0.17), (0.62, 1.12, -1.5, 0.19), (0.12, 1.14, -1.7, 0.16)):
            frond(c, x * s, y, 0.03, a * s, long, 0.065)
    daisy(c, 0, 1.23, 0.06, 0.09, 8)
    frond(c, 0, 1.28, 0.05, 0.0, 0.17, 0.07)
    c.ball((0, 0.66, 0.05), (0.07, 0.08, 0.04), 0.015)
    pearls(c, [(-0.92, 0.85, 0.025), (0.92, 0.85, 0.025)], 0.02, 42)
    return carved(c)


def poet(kind):
    """A medallion: a poet's head in a ring with tongues of leaf about it, sprays to both sides, the brackets of the ledge over it. 2.2 wide; its middle 0, the ring 0.57; the ledge begins at 0.67."""
    c, r = Relieved((-1.12, -0.62, -0.12), (1.12, 0.7, 0.36), 0.0094), np.random.default_rng(kind + 11)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.565, np.abs(z + 0.03) - 0.075 - 0.04 * (np.hypot(x, y) > 0.36)) * 0.8, (-0.58, -0.58, -0.12), (0.58, 0.58, 0.1), 0.004)
    c.hoop((0, 0, 0.07), 0.53, 0.036, 0.006, rot(0, np.pi / 2)).hoop((0, 0, 0.075), 0.375, 0.017, 0.005, rot(0, np.pi / 2))
    for i in range(34):
        a = i / 34 * TURN
        c.ball((np.sin(a) * 0.445, np.cos(a) * 0.445, 0.082), (0.024, 0.052, 0.024), 0.004, rot(0, 0, -a))
    c.block((0, 0.35, -0.06), (0.98, 0.32, 0.055), 0.01)
    for s in (-1, 1):
        console(c, 0.97 * s, 0.68, 0.2, 0.58, 0.2)
        leaves(c, [(0.8 * s, 0.6, 0.0), (0.74 * s, 0.3, 0.03), (0.66 * s, 0.0, 0.03), (0.54 * s, -0.24, 0.02)], 0.19, 9, 5 + s)
        leaves(c, [(0.62 * s, 0.6, 0.0), (0.7 * s, 0.44, 0.03), (0.86 * s, 0.24, 0.02)], 0.16, 5, 9 + s)
        c.block((0.7 * s, 0.1, -0.06), (0.2, 0.3, 0.05), 0.02, rot(0, 0, 0.4 * s))
    yaw, looks = ((1.42, dict(beard=1, moustache=True, hair="short", seed=4)), (0.08, dict(beard=1, moustache=True, hair="short", seed=8)), (-1.42, dict(beard=0, moustache=True, hair="short", seed=6)))[kind]
    q = Person(head=(0, 1.7, 0.03))
    q.c = c
    with c.within(None, (0, -2.46, 0.01), 1.49):
        q.face(yaw, 0.0, **looks)
        c.limb((0, 1.62, 0.02), (0, 1.53, 0.02), 0.052, 0.06, 0.02)
        c.ball((0, 1.44, 0.02), (0.2, 0.085, 0.07), 0.03).ball((0, 1.4, 0.02), (0.17, 0.09, 0.06), 0.03)
        if kind == 2:
            ruff(c, (0, 1.575, 0.02), 0.115, 0.03, 15)
        else:
            c.line([(-0.1, 1.53, 0.05), (0, 1.5, 0.1), (0.1, 1.53, 0.05)], 0.024, 0.008, 5)
        for i in range(4):
            c.line([(-0.12 + 0.08 * i, 1.5, 0.075), (-0.1 + 0.07 * i, 1.42, 0.09), (-0.07 + 0.05 * i, 1.35, 0.06)], 0.012, 0.008, 4)
    return carved(c)


def torch(c, s):
    """A burning torch and a trumpet that cross behind the lyre, laurel along them."""
    c.line([(0.26 * s, 0.2, 0.06), (0.62 * s, 0.5, 0.09), (0.94 * s, 0.76, 0.08)], [0.03, 0.042, 0.055], 0.01, 3)
    for i in range(4):
        c.line([(0.96 * s, 0.76 + 0.02 * i, 0.08), ((1.02 + 0.03 * i) * s, 0.86 - 0.05 * i, 0.1), ((1.16 - 0.03 * i) * s, 0.9 - 0.06 * i, 0.07)], [0.045, 0.04, 0.012], 0.012, 4)
    c.line([(0.2 * s, 0.34, 0.05), (0.42 * s, 0.62, 0.07), (0.6 * s, 0.86, 0.08)], [0.02, 0.026, 0.034], 0.008, 3)
    c.ball((0.64 * s, 0.92, 0.09), (0.1, 0.075, 0.05), 0.02, rot(0, 0, -0.9 * s))
    leaves(c, [(0.3 * s, 0.1, 0.03), (0.8 * s, 0.22, 0.05), (1.3 * s, 0.4, 0.04), (1.62 * s, 0.42, 0.03)], 0.23, 13, 21 + s)
    leaves(c, [(0.7 * s, 0.36, 0.03), (1.1 * s, 0.6, 0.05), (1.4 * s, 0.66, 0.03)], 0.2, 8, 25 + s)


def lira():
    """What lies in the great gable: a lyre between torches, trumpets and laurel, two masks at its foot, eight stars over it, a wreath with branches to either side. 6.7 wide, 1.52 high, its foot at 0."""
    c = Relieved((-3.42, -0.05, -0.14), (3.42, 1.6, 0.3), 0.0142)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) / 3.9 + (y + 0.04) / 1.66 - 1, -y), np.abs(z + 0.06) - 0.06) * 0.6, (-3.42, 0, -0.14), (3.42, 1.6, 0.02), 0.01)
    # The lyre: two arms that swing out and in again, a bar across, strings, its foot.
    for s in (-1, 1):
        c.line([(0.07 * s, 0.13, 0.07), (0.23 * s, 0.24, 0.1), (0.21 * s, 0.46, 0.1), (0.13 * s, 0.64, 0.1), (0.2 * s, 0.86, 0.1), (0.29 * s, 0.93, 0.09)], [0.05, 0.055, 0.048, 0.04, 0.042, 0.03], 0.012, 5)
        curl(c, 0.27 * s, 0.93, 0.08, 0.07, 1.1, 0.026, -s, 0.0 if s > 0 else np.pi, 0.02)
        torch(c, s)
        # A mask at its foot, the mouth open, and clouds under all of it.
        with c.within(rot(0.25 * s, 0.1, 0.35 * s), (0.36 * s, 0.17, 0.09), 0.94):
            c.ball((0, 0, 0), (0.12, 0.155, 0.075), 0.02).ball((0, 0.1, 0.02), (0.13, 0.07, 0.06), 0.02)
            c.ball((0, -0.075, 0.075), (0.05, 0.03, 0.05), 0.008, cut=True)
            for e in (-1, 1):
                c.ball((0.045 * e, 0.035, 0.075), (0.025, 0.014, 0.03), 0.006, cut=True)
            c.ball((0, 0.0, 0.08), (0.016, 0.035, 0.025), 0.01)
        for i in range(7):
            c.ball(((0.7 + 0.27 * i) * s, 0.05 + 0.02 * (i % 2), 0.02), (0.17, 0.07, 0.045), 0.03)
        # The wreath with its branches at the side.
        for i in range(12):
            a = i / 12 * TURN
            c.ball(((2.34 + np.sin(a) * 0.2) * s, 0.32 + np.cos(a) * 0.2, 0.05), (0.085, 0.05, 0.045), 0.015, rot(0, 0, -a * s))
        leaves(c, [(2.45 * s, 0.16, 0.03), (2.75 * s, 0.2, 0.04), (3.05 * s, 0.13, 0.03), (3.25 * s, 0.09, 0.02)], 0.17, 8, 31 + s)
        leaves(c, [(2.2 * s, 0.14, 0.03), (1.98 * s, 0.12, 0.03), (1.84 * s, 0.12, 0.02)], 0.14, 4, 35 + s)
    c.block((0, 0.94, 0.1), (0.24, 0.026, 0.03), 0.01).block((0, 0.08, 0.07), (0.15, 0.05, 0.06), 0.02).block((0, 0.18, 0.1), (0.06, 0.07, 0.04), 0.02)
    for i in range(5):
        c.limb((-0.07 + 0.035 * i, 0.22, 0.09), (-0.07 + 0.035 * i, 0.93, 0.09), 0.0095, 0.0095, 0.004)
    for i, (x, y) in enumerate(((0, 1.44), (0.21, 1.4), (-0.21, 1.4), (0.36, 1.26), (-0.36, 1.26), (0.25, 1.15), (-0.25, 1.15), (0, 1.13))):
        for k in range(5):
            a = k / 5 * TURN
            c.limb((x, y, 0.02), (x + np.sin(a) * 0.06, y + np.cos(a) * 0.06, 0.02), 0.027, 0.01, 0.006)
    return carved(c)


def laureola():
    """A small wreath of laurel tied with a ribbon: 0.56 wide, about its middle."""
    c = Relieved((-0.31, -0.3, -0.06), (0.31, 0.3, 0.14), 0.0052)
    c.hoop((0, 0, 0.0), 0.215, 0.042, 0.01, rot(0, np.pi / 2))
    for s in (-1, 1):
        leaves(c, [(0.02 * s, -0.21, 0.02), (0.16 * s, -0.15, 0.03), (0.215 * s, 0.02, 0.03), (0.15 * s, 0.16, 0.03), (0.03 * s, 0.21, 0.03)], 0.085, 11, 41 + s, True, 0.017)
        c.line([(0, -0.215, 0.05), (0.08 * s, -0.19, 0.07), (0.1 * s, -0.24, 0.06), (0.02 * s, -0.235, 0.05)], 0.015, 0.004, 4)
    return carved(c)


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "frontis": (frontis, 1.0, (15000, 4200, 760)), "retrato_a": (lambda: poet(0), 1.0, (15000, 4400, 860)), "retrato_b": (lambda: poet(1), 1.0, (15000, 4400, 860)), "retrato_c": (lambda: poet(2), 1.0, (15000, 4400, 860)),
    "lira": (lira, 1.0, (30000, 9000, 2200)), "laureola": (laureola, 1.0, (4200, 1300, 380)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "espanol.bin.gz")
