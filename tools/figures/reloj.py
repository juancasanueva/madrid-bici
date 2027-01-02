"""What is carved on the Casa de Correos and on the Edificio Telefónica, shaped by formulas after photographs: on the first the arms in the gable between two lions, the head of Hercules over the door, a garland; on the second the shield over the door and what stands on the ledge of the doorway, the great arms of the tower, shells on its set-back floors, small arms over windows.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/reloj.py         all, into public/models/reloj.bin.gz
  ... python tools/figures/reloj.py look timpano [hercules ...]                                                  pictures of them, into shots/
"""
import sys

import numpy as np

import oriente
from canalejas import curled
from circulo import leafage
from clay import Clay, along, rot
from espana import V, over
from oriente import locks
from palaces import crown, features, fruit
from person import TURN


def roll(c, u, v, r, start, turns, z=(0.1, 0.16), thick=(0.07, 0.035), k=0.012, n=24, shrink=0.8):
    """A flat band of stone that rolls up, as on the frames of shields: its middle bulges out."""
    return c.line([(a, b, z[0] + (z[1] - z[0]) * i / n) for i, (a, b) in enumerate(curled(u, v, r, start, turns, n, shrink))], np.linspace(*thick, n), k, 2)


def oval(c, at, wide, high, deep, rim, k=0.012, belly=0.1):
    """A bulging oval within a rim."""
    def f(x, y, z):
        q = np.hypot(x / wide, y / high)
        edge = (q - 1) * min(wide, high)
        return np.maximum(np.abs(z) - deep - belly * np.clip(1 - q * q, 0, 1), edge) * 0.7
    with c.within(None, at):
        c.put(f, (-wide * 1.05, -high * 1.05, -deep), (wide * 1.05, high * 1.05, deep + belly + rim), k)
        if rim:
            c.line([(np.sin(a) * (wide - rim * 0.4), np.cos(a) * (high - rim * 0.4), deep) for a in np.linspace(0, TURN, 37)], rim * 0.75, k * 0.6, 2)
    return c


def acanto(c, points, r0, r1, lobe, n, k=0.015):
    """A leaf of acanthus: a rib, lobes to both sides of it that bend back."""
    line = along(points, 8)
    c.line(line, np.linspace(r0, r1, len(line)), k, 1)
    for i in range(n):
        j = int((i + 0.6) / n * (len(line) - 3))
        o, d = line[j], line[j + 2] - line[j]
        d = d / np.linalg.norm(d)
        for e in (-1, 1):
            side, l, q = V(-d[1] * e, d[0] * e, 0), lobe * (1 - 0.5 * i / n), (r0 + (r1 - r0) * i / n)
            c.line([o, o + side * l * 0.55 + d * l * 0.35 + V(0, 0, q * 0.7), o + side * l + d * l * 0.95 + V(0, 0, -q * 0.5)], [q * 0.8, q, q * 0.25], k, 4)
    return c


def charges(c, at, wide, high, k, t):
    """What the quarters of the arms show: a castle, a lion on its hind legs, bars, chains; a small oval where they meet. t: how thick."""
    x, y, z = at
    dx, dy = wide * 0.44, high * 0.4
    c.block((x, y, z), (t * 0.3, high * 0.8, t * 0.8), k).block((x, y, z), (wide * 0.84, t * 0.3, t * 0.8), k)
    c.block((x - dx, y + dy * 0.8, z), (wide * 0.22, high * 0.13, t), k)
    for d in (-1, 0, 1):
        c.block((x - dx + d * wide * 0.16, y + dy * (1.25 if d else 1.42), z), (wide * 0.055, high * 0.1, t), k)
    c.line([(x + dx * 0.6, y + dy * 0.4, z), (x + dx, y + dy * 0.9, z + t * 0.4), (x + dx * 0.9, y + dy * 1.42, z)], [t * 0.9, t * 1.5, t * 1.2], k * 2).limb((x + dx, y + dy, z), (x + dx * 1.45, y + dy * 1.2, z), t * 0.7, t * 0.5, k).limb((x + dx * 0.9, y + dy * 0.7, z), (x + dx * 1.35, y + dy * 0.6, z), t * 0.7, t * 0.5, k)
    for d in (-1.1, -0.37, 0.37, 1.1):
        c.limb((x - dx + d * wide * 0.17, y - dy * 1.25, z), (x - dx + d * wide * 0.17, y - dy * 0.3, z), t * 0.75, t * 0.75, k)
    c.hoop((x + dx, y - dy * 0.8, z), high * 0.17, t * 0.5, k, rot(0, np.pi / 2))
    for a in (0.0, 0.785, 1.571, 2.356):
        c.limb((x + dx - np.cos(a) * high * 0.2, y - dy * 0.8 - np.sin(a) * high * 0.2, z), (x + dx + np.cos(a) * high * 0.2, y - dy * 0.8 + np.sin(a) * high * 0.2, z), t * 0.45, t * 0.45, k)
    return c.ball((x, y, z + t * 0.4), (wide * 0.13, high * 0.13, t), k)


def maned(c, r, k=0.012):
    """The head of a lion, looking along z, about 0.9 wide with its mane."""
    with c.within(None, (0, 0, 0.18), 2.1):
        c.ball((0, 0.02, -0.02), (0.14, 0.15, 0.15), 0.04).ball((0, 0.08, 0.075), (0.1, 0.055, 0.075), 0.04).ball((0, -0.03, 0.15), (0.08, 0.062, 0.09), 0.04).block((0, 0.032, 0.14), (0.034, 0.03, 0.075), 0.02, rot(0, 0.28), 0.02)
        c.line([(0, -0.09, 0.02), (0, -0.145, 0.1), (0, -0.155, 0.16)], [0.085, 0.06, 0.045], 0.03).ball((0, -0.095, 0.17), (0.046, 0.03, 0.1), 0.012, cut=True).ball((0, 0.004, 0.225), (0.042, 0.02, 0.02), 0.008)
        for s in (-1, 1):
            c.ball((0.042 * s, -0.045, 0.2), (0.046, 0.038, 0.045), 0.012).ball((0.054 * s, 0.05, 0.142), (0.027, 0.015, 0.02), 0.01, cut=True).ball((0.054 * s, 0.048, 0.126), 0.0185, 0.003).limb((0.022 * s, 0.075, 0.15), (0.088 * s, 0.07, 0.11), 0.019, 0.015, 0.012)
    mane = []
    for z, out, long, many in ((0.24, 0.27, 0.24, 13), (0.1, 0.33, 0.32, 14)):
        for a in np.linspace(-2.7, 2.7, many) + r.uniform(-0.07, 0.07, many):
            mane.append(((np.sin(a) * out, np.cos(a) * out * 1.06, z), (np.sin(a) * 0.7, np.cos(a) * 0.4 - 0.4, 0.05 - 0.3 * (np.cos(a) > 0.3)), long * r.uniform(0.85, 1.15), 0.06))
    locks(c, mane, r, k)


def timpano():
    """What fills the gable of the Casa de Correos: the arms of the king under his crown, a lion to either side, flags, drums and the barrels of cannons that grow lower towards the corners. 8.7 wide, 2.9 high, its foot at 0."""
    c = Clay((-4.45, -0.42, -0.06), (4.45, 2.95, 1.16), 0.0262)
    c.block((0, 1.0, 0.02), (0.85, 1.05, 0.09), 0.03)
    oval(c, (0, 1.0, 0.24), 0.56, 0.78, 0.12, 0.1, 0.02, 0.08)
    charges(c, (0, 1.0, 0.42), 0.5, 0.7, 0.008, 0.045)
    # The chain of the order about the shield, the fleece that hangs from it over the ledge.
    c.line([(np.sin(a) * 0.72, 1.0 - np.cos(a) * 0.98, 0.3) for a in np.linspace(-2.1, 2.1, 21)], 0.05, 0.015, 2)
    for a in np.linspace(-2.0, 2.0, 15):
        c.ball((np.sin(a) * 0.72, 1.0 - np.cos(a) * 0.98, 0.34), 0.07, 0.012)
    c.ball((0, -0.1, 0.36), (0.17, 0.11, 0.1), 0.03).ball((0.12, -0.18, 0.38), 0.07, 0.02)
    with c.within(rot(0, 0.16), (0, 1.86, 0.46)):
        crown(c, (0, 0, 0), 0.5, 0.62, 0.018)
        for i in range(8):
            a = i / 8 * TURN
            c.line([(np.sin(a) * 0.54, 0.3, np.cos(a) * 0.54), (np.sin(a) * 0.5, 0.66, np.cos(a) * 0.5), (0, 0.7, 0)], [0.05, 0.055, 0.05], 0.015, 5)
        c.ball((0, 0.8, 0), 0.1, 0.02).limb((0, -0.1, -0.3), (0, 0.06, -0.16), 0.34, 0.38, 0.05)
    for s in (-1, 1):
        roll(c, 0.78 * s, 1.5, 0.27, np.pi * (0.5 if s > 0 else 0.5), -1.5 * s, (0.2, 0.38), (0.085, 0.05), 0.016)
        c.line([(0.82 * s, 1.75, 0.24), (1.02 * s, 1.3, 0.26), (0.94 * s, 0.7, 0.26), (0.62 * s, 0.24, 0.24), (0.34 * s, 0.05, 0.24)], [0.08, 0.1, 0.1, 0.08, 0.05], 0.02, 6)
        # The lion lies with its back to the shield, a paw on a ball; its head looks down at the square.
        dice = np.random.default_rng(11 + s)
        c.line([(1.15 * s, 0.45, 0.24), (1.6 * s, 0.62, 0.3), (2.1 * s, 0.7, 0.34), (2.35 * s, 0.95, 0.36)], [0.36, 0.33, 0.36, 0.3], 0.08, 7).ball((1.3 * s, 0.42, 0.46), (0.34, 0.38, 0.2), 0.06)
        c.line([(1.35 * s, 0.2, 0.55), (1.65 * s, 0.1, 0.62), (1.95 * s, 0.08, 0.64)], [0.13, 0.1, 0.1], 0.04, 4)
        c.line([(2.2 * s, 0.6, 0.56), (2.5 * s, 0.38, 0.66), (2.86 * s, 0.42, 0.68)], [0.17, 0.13, 0.11], 0.05, 5).ball((3.02 * s, 0.34, 0.62), 0.2, 0.01).ball((2.96 * s, 0.5, 0.68), (0.14, 0.08, 0.12), 0.03)
        c.line([(2.15 * s, 0.5, 0.6), (2.3 * s, 0.14, 0.7), (2.6 * s, 0.08, 0.74)], [0.15, 0.11, 0.1], 0.05, 4)
        c.line([(1.0 * s, 0.5, 0.4), (0.98 * s, 0.9, 0.46), (1.2 * s, 1.14, 0.44), (1.42 * s, 1.04, 0.42)], [0.07, 0.06, 0.06, 0.09], 0.03, 6)
        with c.within(rot(0.34 * s, -0.02), (2.4 * s, 1.06, 0.42), 1.0):
            maned(c, dice, 0.016)
        # Flags that lean outwards and hang in folds, a drum, two barrels, balls.
        for foot, head, drop, seed in (((1.75, 0.5), (2.02, 1.75), 1.0, 0), ((2.75, 0.3), (3.0, 1.3), 0.8, 1), ((3.05, 0.2), (3.42, 1.06), 0.62, 2)):
            c.limb((foot[0] * s, foot[1], 0.1), (head[0] * s, head[1], 0.14), 0.035, 0.03, 0.01).ball((head[0] * s, head[1], 0.14), (0.05, 0.09, 0.05), 0.01)
            for i in range(5):
                t = i / 4
                x0, y0 = head[0] - (head[0] - foot[0]) * 0.1 + t * 0.34, head[1] - 0.1 - t * 0.16
                c.line([(x0 * s, y0, 0.14 + 0.03 * (i % 2)), ((x0 + 0.05) * s, y0 - drop * 0.5, 0.2 + 0.05 * (i % 2)), ((x0 + 0.02 - 0.05 * (i % 2)) * s, max(y0 - drop * (0.95 - 0.1 * t), 0.06), 0.12)], [0.05, 0.085, 0.06], 0.03, 4)
        with c.within(rot(0, 0.15, 0.25 * s), (3.5 * s, 0.24, 0.4)):
            c.limb((0, -0.14, 0), (0, 0.16, 0), 0.23, 0.23, 0.01).hoop((0, 0.16, 0), 0.23, 0.03, 0.008).hoop((0, -0.14, 0), 0.23, 0.03, 0.008)
        c.limb((3.3 * s, 0.16, 0.16), (4.22 * s, 0.4, 0.24), 0.15, 0.1, 0.01).ball((4.22 * s, 0.4, 0.24), (0.06, 0.13, 0.13), 0.01).limb((3.5 * s, 0.1, 0.42), (4.34 * s, 0.1, 0.34), 0.1, 0.07, 0.01)
        for x in (3.78, 3.98):
            c.ball((x * s, 0.09, 0.56), 0.1, 0.006)
    c.block((0, 0.015, 0.18), (4.4, 0.03, 0.24), 0.01)
    return c


def hercules():
    """The keystone over the door: a bearded head in the skin of a lion, in a bulging oval, two scrolls over it. 1.6 wide, 1.9 high, its middle at 0."""
    c, r = Clay((-0.84, -0.98, -0.08), (0.84, 1.0, 0.72), 0.0128), np.random.default_rng(21)
    oval(c, (0, 0, 0.1), 0.62, 0.76, 0.1, 0.0, 0.012, 0.03)
    for w, h, z, t in ((0.62, 0.76, 0.2, 0.06), (0.48, 0.61, 0.17, 0.03)):
        c.line([(np.sin(a) * w, np.cos(a) * h, z) for a in np.linspace(0, TURN, 41)], t, 0.01, 2)
    with c.within(rot(0, 0.12), (0, -0.02, 0.3), 0.62):
        features(c, (0, 0, 0), 1.0)
    # The beard in curls, the jaws of the lion over his brow, its paws knotted under his chin.
    locks(c, [((x, -0.16 - 0.05 * (i % 2) - 0.05 * (1 - abs(x) / 0.2), 0.42 - abs(x) * 0.5), (x * 0.8, -1, 0.1), 0.24, 0.04) for i, x in enumerate(np.linspace(-0.19, 0.19, 9))], r, 0.01)
    c.ball((0, 0.33, 0.34), (0.24, 0.13, 0.22), 0.04).ball((0, 0.3, 0.52), (0.13, 0.07, 0.1), 0.03).ball((0, 0.34, 0.61), (0.05, 0.03, 0.03), 0.008)
    for s in (-1, 1):
        c.ball((0.1 * s, 0.41, 0.48), (0.05, 0.035, 0.04), 0.01).limb((0.05 * s, 0.24, 0.56), (0.05 * s, 0.17, 0.55), 0.018, 0.006, 0.004).ball((0.2 * s, 0.45, 0.32), (0.06, 0.07, 0.05), 0.015)
        locks(c, [((np.sin(a) * 0.25 * s, 0.3 + np.cos(a) * 0.16, 0.34 - 0.04 * i % 3), (np.sin(a) * s, np.cos(a) * 0.5 - 0.7, -0.1), 0.34, 0.045) for i, a in enumerate(np.linspace(0.3, 2.3, 9))], r, 0.01)
        c.line([(0.3 * s, -0.1, 0.24), (0.26 * s, -0.36, 0.3), (0.06 * s, -0.5, 0.36), (-0.08 * s, -0.6, 0.34)], [0.07, 0.075, 0.06, 0.04], 0.015, 5)
        roll(c, 0.36 * s, 0.74, 0.19, np.pi * 0.5, -1.4 * s, (0.24, 0.36), (0.06, 0.035), 0.01)
        roll(c, 0.3 * s, -0.78, 0.14, -np.pi * 0.5, 1.3 * s, (0.2, 0.3), (0.05, 0.03), 0.01)
        leafage(c, [(0.58 * s, 0.46, 0.14), (0.74 * s, 0.2, 0.18), (0.72 * s, -0.2, 0.18), (0.5 * s, -0.56, 0.16)], 0.05, 0.025, 7, 0.01, s)
    c.ball((0, 0.86, 0.26), (0.12, 0.1, 0.12), 0.03)
    return c


def guirnalda():
    """A garland of roses between two knots of ribbon, in low relief: 2.2 wide, 0.62 high about 0."""
    c = Clay((-1.16, -0.36, -0.04), (1.16, 0.34, 0.2), 0.0105)
    fruit(c, [(-0.92, 0.14, 0.04), (-0.5, -0.06, 0.06), (0, -0.13, 0.07), (0.5, -0.06, 0.06), (0.92, 0.14, 0.04)], [0.06, 0.1, 0.12, 0.1, 0.06], 19, 31, 0.01)
    for s in (-1, 1):
        fruit(c, [(0.96 * s, 0.1, 0.05), (0.98 * s, -0.08, 0.06), (0.97 * s, -0.27, 0.04)], [0.08, 0.1, 0.05], 6, 33 + s, 0.01)
        for e in (-1, 1):
            c.line([(0.95 * s, 0.17, 0.05), ((0.95 + 0.09 * e) * s, 0.28, 0.08), ((0.95 + 0.16 * e) * s, 0.2, 0.05), (0.95 * s, 0.16, 0.06)], [0.02, 0.028, 0.026, 0.02], 0.008, 4)
    return c


def portada():
    """Over the door of the Telefónica: a shield that leans forward under a fan of leaves, a bearded mask that hangs from it, boughs that roll away to both sides. 3.8 wide, 3.5 high, the middle of the shield at 0."""
    c = Clay((-1.96, -1.98, -0.08), (1.96, 1.52, 1.12), 0.0245)

    def body(x, y, z):
        t = np.clip((y + 0.95) / 1.95, 0, 1)
        w = 0.5 + 0.42 * t
        edge = np.maximum(np.abs(x) - w, np.abs(y - 0.02) - 0.97)
        face = 0.42 + 0.34 * t + 0.1 * (1 - np.clip(np.abs(x) / w, 0, 1) ** 2) + 0.0
        return np.maximum(np.maximum(z - face, -z - 0.05), edge) * 0.6
    c.put(body, (-0.98, -1.0, -0.06), (0.98, 1.04, 1.0), 0.02)
    for i in range(11):
        a = (i - 5) * 0.27
        x = np.sin(a) * 0.86
        c.line([(x * 0.86, 0.82, 0.74), (x * 1.0, 1.1 + 0.08 * np.cos(a), 0.9), (x * 1.16, 1.3 + 0.1 * np.cos(a), 0.88), (x * 1.24, 1.2 + 0.1 * np.cos(a), 1.0)], [0.08, 0.12, 0.11, 0.05], 0.02, 5)
    c.line([(-0.86, 1.02, 0.6), (0, 1.16, 0.7), (0.86, 1.02, 0.6)], 0.14, 0.04, 6)
    c.line([(-0.88, 0.96, 0.74), (-0.7, 0.0, 0.6), (-0.5, -0.9, 0.44), (0, -0.96, 0.5), (0.5, -0.9, 0.44), (0.7, 0.0, 0.6), (0.88, 0.96, 0.74)], 0.06, 0.012, 6)
    for s in (-1, 1):
        roll(c, 0.98 * s, 0.8, 0.3, np.pi * 0.5, 1.4 * s, (0.56, 0.8), (0.11, 0.06), 0.02)
        roll(c, 0.5 * s, -0.9, 0.2, -np.pi * 0.5, 1.3 * s, (0.46, 0.62), (0.08, 0.05), 0.02)
        roll(c, 1.3 * s, -0.34, 0.44, np.pi * (0.0 if s > 0 else 1.0), 1.7 * s, (0.16, 0.34), (0.1, 0.05), 0.02, 30)
        acanto(c, [(0.86 * s, 0.5, 0.2), (1.24 * s, 0.34, 0.26), (1.62 * s, -0.02, 0.22), (1.76 * s, -0.6, 0.12)], 0.12, 0.06, 0.34, 7, 0.02)
        acanto(c, [(0.66 * s, -0.5, 0.2), (1.0 * s, -0.84, 0.24), (1.42 * s, -0.9, 0.2), (1.76 * s, -0.84, 0.1)], 0.11, 0.05, 0.28, 6, 0.02)
        c.ball((1.3 * s, -0.34, 0.34), 0.11, 0.03)
    # The mask on its bracket.
    c.limb((0, -0.9, 0.3), (0, -1.5, 0.28), 0.3, 0.22, 0.05)
    features(c, (0, -1.28, 0.5), 0.56, rot(0, 0.16))
    r = np.random.default_rng(5)
    locks(c, [((x, -1.44 - 0.04 * (i % 2), 0.66 - abs(x) * 0.6), (x * 0.7, -1, -0.15), 0.34, 0.05) for i, x in enumerate(np.linspace(-0.17, 0.17, 7))], r, 0.015)
    for s in (-1, 1):
        locks(c, [((0.16 * s, -1.02 - 0.09 * i, 0.5), (0.9 * s, -0.7, -0.1), 0.26, 0.055) for i in range(5)], r, 0.015)
    c.line([(-0.24, -1.02, 0.56), (0, -0.98, 0.7), (0.24, -1.02, 0.56)], 0.07, 0.02, 4)
    return c


def copete():
    """What stands on the ledge of the doorway of the Telefónica: a round gable broken in two that roll in, foliage and a bust in either half, an oval between them set with knobs, a strap over it, a shield under it, and over the little gable a shell and fruit in a heap. 6.7 wide; the ledge at 0, from -1.3 to 5."""
    c = Clay((-3.42, -1.4, -0.08), (3.42, 5.02, 1.06), 0.036)
    # Bars behind it all, in the wall, that keep it together.
    c.block((0, 0.06, -0.04), (3.0, 0.06, 0.04), 0.002).block((0, 3.5, 0.1), (0.5, 0.12, 0.18), 0.03).ball((0, 2.27, 0.5), (0.2, 0.15, 0.2), 0.03).limb((0, 3.2, 0.5), (0, 3.56, 0.44), 0.16, 0.16, 0.03)
    for s in (-1, 1):
        c.limb((1.02 * s, 0.34, 0.36), (1.02 * s, 0.06, -0.04), 0.07, 0.08, 0.01).block((0.66 * s, 1.8, -0.04), (0.05, 1.8, 0.04), 0.002).limb((0.66 * s, 1.5, 0.4), (0.66 * s, 1.5, -0.04), 0.07, 0.07, 0.01)
        # The moulded back of the gable: an S that ends in a roll beside the oval.
        line = along([(3.2 * s, 0.12, 0.4), (2.86 * s, 0.26, 0.42), (2.52 * s, 0.84, 0.42), (2.1 * s, 1.44, 0.42), (1.62 * s, 1.5, 0.42), (1.36 * s, 1.16, 0.42), (1.56 * s, 0.9, 0.42), (1.78 * s, 1.06, 0.42)], 6)
        for z, t in ((0.12, 0.14), (0.34, 0.15), (0.6, 0.13)):
            c.line([(x, y, z) for x, y, _ in line], np.linspace(t, t * 0.66, len(line)), 0.03, 1)
        c.line([(x * 1.0, y + 0.1, 0.74) for x, y, _ in line[:30]], np.linspace(0.07, 0.06, 30), 0.02, 1)
        c.ball((3.2 * s, 0.2, 0.44), (0.22, 0.22, 0.32), 0.03).ball((1.6 * s, 1.1, 0.5), (0.2, 0.2, 0.3), 0.04)
        for x, h in ((2.8, 0.3), (2.5, 0.62), (2.2, 1.06), (1.9, 1.16), (1.62, 0.8)):
            c.block((x * s, h / 2, 0.06), (0.2, h / 2 + 0.05, 0.12), 0.03)
        acanto(c, [(2.8 * s, 0.14, 0.2), (2.46 * s, 0.4, 0.26), (2.16 * s, 0.82, 0.28), (1.9 * s, 0.98, 0.26)], 0.1, 0.06, 0.26, 5, 0.02)
        with c.within(rot(0.35 * s), (2.12 * s, 0.0, 0.56), 1.0):
            c.limb((0, 0.0, 0), (0, 0.3, 0), 0.24, 0.15, 0.05)
            features(c, (0, 0.52, 0.02), 0.44)
            c.ball((0, 0.6, -0.06), (0.2, 0.22, 0.2), 0.03).line([(-0.34, 0.06, 0.02), (0, 0.16, 0.1), (0.34, 0.06, 0.02)], 0.14, 0.04, 4)
            locks(c, [((np.sin(a) * 0.17, 0.6 + np.cos(a) * 0.14, 0.02), (np.sin(a), np.cos(a) * 0.4 - 0.7, -0.05), 0.34, 0.06) for a in np.linspace(-2.1, 2.1, 9)], np.random.default_rng(70 + s), 0.02)
        for i, (x, y) in enumerate(((0.46, 1.95), (0.72, 1.4), (0.46, 0.84))):
            a, b = (0.14, 2.24) if i == 0 else [(0.46, 1.95), (0.72, 1.4)][i - 1], (x, y)
            c.limb((a[0] * s, a[1], 0.4), (b[0] * s, b[1], 0.4), 0.13, 0.13, 0.02).ball((x * s, y, 0.44), 0.17, 0.02)
        c.limb((0.46 * s, 0.84, 0.4), (0.12 * s, 0.56, 0.4), 0.13, 0.13, 0.02)
        roll(c, 1.02 * s, 0.34, 0.24, np.pi * 0.5, -1.3 * s, (0.3, 0.4), (0.09, 0.05), 0.02)
        # Over the little gable: two scrolls back to back.
        roll(c, 0.42 * s, 3.72, 0.3, np.pi * (0.75 if s > 0 else 0.25), -1.5 * s, (0.5, 0.7), (0.12, 0.06), 0.025)
        c.line([(0.72 * s, 3.5, 0.44), (0.62 * s, 4.0, 0.46), (0.3 * s, 4.3, 0.46)], [0.1, 0.12, 0.08], 0.03, 5)
        fruit(c, [(0.24 * s, 4.02, 0.5), (0.34 * s, 4.34, 0.46), (0.14 * s, 4.66, 0.42)], [0.16, 0.16, 0.1], 7, 61 + s, 0.02)
    # The strap that is folded over the middle of the little entablature, a shell, the heap.
    for x in (-0.24, -0.08, 0.08, 0.24):
        c.line([(x, 3.3, 0.5), (x, 3.06, 0.78), (x, 2.7, 0.72), (x * 0.8, 2.36, 0.62), (x * 0.5, 2.2, 0.66)], [0.09, 0.1, 0.1, 0.09, 0.07], 0.02, 5)
    for i in range(7):
        a = (i - 3) * 0.36
        c.line([(0, 3.44, 0.6), (np.sin(a) * 0.34, 3.44 + np.cos(a) * 0.34, 0.74), (np.sin(a) * 0.56, 3.44 + np.cos(a) * 0.56, 0.62)], [0.05, 0.085, 0.07], 0.02, 4)
    c.line([(0, 3.9, 0.4), (0, 4.4, 0.42), (0, 4.9, 0.4)], [0.3, 0.2, 0.08], 0.03, 5).ball((0, 4.84, 0.42), 0.13, 0.02)
    fruit(c, [(-0.3, 4.14, 0.6), (0, 4.24, 0.66), (0.3, 4.14, 0.6)], [0.14, 0.17, 0.14], 5, 66, 0.02)
    # The shield under the oval, which breaks the ledge.
    c.block((0, -0.45, 0.2), (0.56, 0.86, 0.26), 0.05)
    oval(c, (0, -0.42, 0.52), 0.42, 0.62, 0.1, 0.09, 0.02, 0.08)
    c.line([(-0.62, 0.4, 0.44), (0, 0.5, 0.66), (0.62, 0.4, 0.44)], 0.14, 0.03, 6)
    for s in (-1, 1):
        c.line([(0.62 * s, 0.34, 0.42), (0.6 * s, -0.3, 0.44), (0.44 * s, -0.94, 0.42), (0.16 * s, -1.22, 0.4)], [0.1, 0.12, 0.1, 0.07], 0.02, 6)
    return c


def reales():
    """The great arms on the tower of the Telefónica: an oval with four quarters in a frame of bands that roll up three times to either side, a crown over it, leaves that hang under it. 5 wide, 9.3 high, the middle of the oval at 0."""
    c = Clay((-2.6, -4.3, -0.1), (2.6, 5.45, 1.5), 0.0465)
    c.block((0, -0.3, 0.06), (1.7, 2.9, 0.16), 0.06).block((0, 3.5, 0.06), (1.2, 1.2, 0.14), 0.06)
    oval(c, (0, 0, 0.34), 1.3, 1.72, 0.18, 0.18, 0.03, 0.1)
    charges(c, (0, 0, 0.6), 1.16, 1.56, 0.012, 0.085)
    c.line([(np.sin(a) * 1.36, np.cos(a) * 1.78, 0.44) for a in np.linspace(0, TURN, 41)], 0.13, 0.025, 2)
    for s in (-1, 1):
        # Below: a broad band that comes down beside the oval and rolls in; beside it and above smaller ones.
        for z, t in ((0.3, 1.0), (0.55, 0.72)):
            c.line([(u, v, z + 0.12 * i / 40) for i, (u, v) in enumerate([(1.94 * s, 0.05), (2.2 * s, -0.6)] + curled(1.42 * s, -2.24, 0.92, 0.6 if s > 0 else np.pi - 0.6, -1.5 * s, 30, 0.8))], np.interp(np.linspace(0, 1, 32), [0, 0.12, 0.4, 0.7, 1], [0.12, 0.2, 0.36, 0.24, 0.13]) * t, 0.03, 2)
        roll(c, 2.0 * s, 0.72, 0.42, np.pi * (1.5), 1.45 * s, (0.3, 0.55), (0.18, 0.09), 0.03)
        roll(c, 1.56 * s, 2.28, 0.5, np.pi * (1.1 if s > 0 else -0.1), -1.5 * s, (0.34, 0.66), (0.19, 0.1), 0.03)
        c.line([(2.3 * s, 0.9, 0.3), (2.2 * s, 1.5, 0.32), (1.98 * s, 1.9, 0.34)], [0.16, 0.18, 0.14], 0.04, 5)
        c.line([(0.3 * s, 2.02, 0.4), (0.8 * s, 2.16, 0.5), (1.2 * s, 2.7, 0.5), (0.86 * s, 3.0, 0.5), (0.3 * s, 2.92, 0.5)], [0.16, 0.17, 0.15, 0.14, 0.14], 0.04, 6)
        acanto(c, [(0.1 * s, 2.42, 0.5), (0.6 * s, 2.56, 0.6), (1.08 * s, 2.42, 0.5)], 0.12, 0.06, 0.3, 4, 0.03)
        for a, long in ((0.12, 1.15), (0.42, 1.05), (0.76, 0.8)):
            c.line([(0.08 * s, -2.7, 0.3), (np.sin(a) * long * 0.6 * s, -2.7 - np.cos(a) * long * 0.6, 0.46), (np.sin(a) * long * 1.15 * s, -2.7 - np.cos(a) * long * 1.1, 0.4), (np.sin(a) * long * 1.35 * s, -2.7 - np.cos(a) * long * 1.2, 0.5)], [0.12, 0.17, 0.13, 0.06], 0.03, 5)
        c.line([(0.5 * s, -2.1, 0.34), (0.3 * s, -2.5, 0.46), (0.0, -2.72, 0.5)], [0.16, 0.17, 0.2], 0.04, 4)
    c.limb((0, 2.7, 0.1), (0, 3.3, 0.16), 0.7, 0.78, 0.05)
    with c.within(rot(0, 0.1), (0, 3.0, 0.2)):
        crown(c, (0, 0, 0), 0.94, 1.15, 0.03)
        for i in range(8):
            a = i / 8 * TURN
            c.line([(np.sin(a) * 1.12, 0.6, np.cos(a) * 1.12 * 0.8), (np.sin(a) * 1.16, 1.3, np.cos(a) * 1.16 * 0.8), (np.sin(a) * 0.6, 1.75, np.cos(a) * 0.5), (0, 1.66, 0)], [0.09, 0.11, 0.1, 0.09], 0.03, 5)
        c.ball((0, 1.84, 0), 0.2, 0.03).limb((0, 1.96, 0), (0, 2.3, 0), 0.05, 0.04, 0.02).limb((-0.13, 2.16, 0), (0.13, 2.16, 0), 0.045, 0.045, 0.01)
    return c


def venera():
    """A shell on a foot with hollow flanks, where the corners of the Telefónica step back: two scrolls under it, a torn shield between them, leaves beside the shell. 2.9 wide, 3.3 high, its foot at 0."""
    c = Clay((-1.5, -0.03, -0.3), (1.5, 3.36, 0.84), 0.0205)

    def flanks(x, y, z):
        u = np.clip(1 - y / 1.5, 0, 1)
        side = (np.abs(x) - 0.56 - 0.86 * u ** 2.4) / np.sqrt(1 + (0.86 * 2.4 / 1.5 * u ** 1.4) ** 2)
        return np.maximum(np.maximum(side, np.abs(y - 0.85) - 0.85), np.abs(z - 0.02) - 0.2) * 0.8
    c.put(flanks, (-1.45, 0, -0.3), (1.45, 1.72, 0.36), 0.02)

    def fan(x, y, z):
        a, q = np.arctan2(x, y), np.hypot(x, y)
        rim = 1.16 + 0.12 * np.abs(np.cos(a * 5.5)) - 0.16 * np.clip(np.abs(a) - 0.95, 0, 1)
        on = 0.02 + 0.44 * np.clip(q / 1.2, 0, 1.1) ** 2 - 0.2 * np.abs(np.cos(a * 5.5)) ** 0.7 * np.clip(q, 0, 1)
        return over(over(np.abs(z - on) - 0.075, q - rim, 0.03), np.abs(a) - 1.42, 0.03) * 0.5
    with c.within(None, (0, 1.96, 0.06)):
        c.put(fan, (-1.3, -0.25, -0.3), (1.3, 1.36, 0.7), 0.02)
        c.line([(np.sin(a) * (1.18 + 0.12 * abs(np.cos(a * 5.5))), np.cos(a) * (1.18 + 0.12 * abs(np.cos(a * 5.5))), 0.5) for a in np.linspace(-1.4, 1.4, 41)], 0.07, 0.02, 1)
    c.ball((0, 1.92, 0.34), (0.2, 0.16, 0.16), 0.04).limb((0, 1.5, 0.04), (0, 2.1, 0.1), 0.34, 0.3, 0.04)
    for i in range(5):
        a = (i - 2) * 0.5
        c.line([(0, 1.86, 0.38), (np.sin(a) * 0.2, 1.86 + np.cos(a) * 0.2, 0.46), (np.sin(a) * 0.34, 1.86 + np.cos(a) * 0.34, 0.4)], [0.05, 0.065, 0.03], 0.015, 3)
    for s in (-1, 1):
        roll(c, 0.52 * s, 1.64, 0.27, np.pi * (0.1 if s > 0 else 0.9), 1.5 * s, (0.3, 0.5), (0.1, 0.055), 0.015)
        c.limb((0.52 * s, 1.62, 0.0), (0.52 * s, 1.62, 0.36), 0.16, 0.1, 0.02)
        c.line([(0.8 * s, 1.62, 0.26), (0.66 * s, 1.1, 0.26), (0.76 * s, 0.6, 0.26), (1.2 * s, 0.2, 0.26)], [0.08, 0.07, 0.07, 0.08], 0.02, 6)
        acanto(c, [(0.78 * s, 1.62, 0.16), (1.12 * s, 1.9, 0.22), (1.26 * s, 2.3, 0.22), (1.14 * s, 2.72, 0.16)], 0.1, 0.05, 0.24, 6, 0.015)
        for y, x, t in ((1.3, 0.36, 0.1), (1.06, 0.42, 0.11), (0.82, 0.3, 0.09)):
            c.block((x * s, y, 0.3), (0.13, t, 0.05), 0.01)
    c.block((0, 1.08, 0.3), (0.34, 0.34, 0.06), 0.02).block((0, 0.66, 0.3), (0.14, 0.2, 0.05), 0.02)
    return c


def escudete():
    """Small arms over a window of the Telefónica: a shield with bars in a frame that rolls up at every corner, a crown like the wall of a town. 1.3 wide, 1.7 high, its middle at 0."""
    c = Clay((-0.68, -0.72, -0.05), (0.68, 1.0, 0.44), 0.0112)
    c.block((0, 0, 0.01), (0.45, 0.5, 0.06), 0.02)
    oval(c, (0, 0, 0.14), 0.38, 0.5, 0.1, 0.05, 0.01, 0.07)
    for x in (-0.24, -0.12, 0.0, 0.12, 0.24):
        h = 0.4 * np.sqrt(1 - (x / 0.38) ** 2)
        c.limb((x, -h, 0.3 - x * x * 0.9), (x, h, 0.3 - x * x * 0.9), 0.022, 0.022, 0.006)
    c.block((0, 0.0, 0.31), (0.1, 0.1, 0.025), 0.004, rot(0, 0, 0.785))
    for s in (-1, 1):
        for y, t, a in ((0.46, -1.3, 0.5), (-0.46, 1.3, -0.5)):
            roll(c, 0.4 * s, y, 0.15, np.pi * a, t * s, (0.16, 0.28), (0.055, 0.03), 0.01)
            c.limb((0.4 * s, y, 0.0), (0.4 * s, y, 0.2), 0.1, 0.07, 0.01)
        c.line([(0.5 * s, 0.4, 0.16), (0.42 * s, 0.14, 0.2), (0.56 * s, -0.04, 0.2), (0.44 * s, -0.2, 0.2), (0.5 * s, -0.42, 0.16)], [0.05, 0.05, 0.065, 0.05, 0.05], 0.012, 5)
        c.ball((0.58 * s, -0.04, 0.2), 0.075, 0.015)
    c.line([(-0.28, -0.56, 0.16), (0, -0.64, 0.22), (0.28, -0.56, 0.16)], [0.06, 0.08, 0.06], 0.015, 5)
    c.limb((0, -0.42, 0.1), (0, -0.62, 0.18), 0.07, 0.06, 0.02).limb((0, 0.5, 0.12), (0, 0.68, 0.16), 0.2, 0.25, 0.03)
    with c.within(None, (0, 0.68, 0.14)):
        c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x, z * 1.2) - 0.25) - 0.045, np.abs(y - 0.1 - np.where(np.cos(np.arctan2(x, z) * 7) > 0, 0.06, 0)) - 0.1) * 0.7, (-0.32, -0.02, -0.16), (0.32, 0.3, 0.3), 0.006)
        c.hoop((0, 0.0, 0), 0.27, 0.035, 0.008)
    return c


FIGURES = {"timpano": (timpano, 1.0, (22000, 7200, 2000)), "hercules": (hercules, 1.0, (9000, 3000, 800)), "guirnalda": (guirnalda, 1.0, (4200, 1300, 320)), "portada": (portada, 1.0, (12000, 4000, 1100)),
           "copete": (copete, 1.0, (16000, 5400, 1600)), "reales": (reales, 1.0, (15000, 5600, 2000)), "venera": (venera, 1.0, (9000, 3000, 900)), "escudete": (escudete, 1.0, (4600, 1500, 400))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "reloj.bin.gz")
