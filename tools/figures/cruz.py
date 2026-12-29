"""What stands on the Palacio de Santa Cruz and on the fountain before it, and what grows on the walls of the Palacio Longoria, shaped after photographs of the real ones:
Orpheus with his viol and his dog, the arms of the king in the chain of the Golden Fleece; the women with long hair, and the stems that hang from their shells.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/cruz.py        all, into public/models/cruz.bin.gz
  ... python tools/figures/cruz.py look orfeo [fleece ...]                                                     pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, rot
from espana import Person, V

TURN = 2 * np.pi


def orfeo():
    """He stands bare to the waist in short boots, a cloth wound about him, and plays: the viol lies across his body, its neck in his raised left hand. Behind his right leg the stump of a tree, at his left a dog that looks up."""
    p = Person(low=(-0.66, -0.1, -0.5), high=(0.74, 1.94, 0.62), weight=1, kneeR=(-0.12, 0.52, 0.16), footR=(-0.15, 0.08, 0.17), elbowR=(-0.33, 1.17, -0.05), handR=(-0.24, 0.98, 0.17), elbowL=(0.35, 1.2, 0.12), handL=(0.27, 1.42, 0.25), head=(0.012, 1.655, 0.03))
    c = p.c
    p.base(0.47, 0.36).body()
    c.ball((0.44, -0.04, 0.0), (0.24, 0.07, 0.28), 0.03)
    p.leg("R", 0.5).leg("L", 0.5)
    # The cloth about his hips and thighs, gathered at his right, where it falls over the stump.
    p.robe(1.07, 0.6, ((0, 0.152), (0.25, 0.182), (0.6, 0.2), (1, 0.215)), ((0, 0.118), (0.25, 0.14), (0.6, 0.158), (1, 0.17)), 14, 11, (0.0, 0.016, 0.03, 0.034, 0.03), front=0.0)
    for i in range(7):
        t = i / 6
        c.line([V(0.15 - 0.3 * t, 1.08 - 0.03 * np.sin(t * 3), 0.12 - 0.02 * i), V(0.02 - 0.24 * t, 1.0 - 0.05 * t, 0.17 - 0.01 * i), V(-0.2 - 0.05 * t, 0.9 - 0.08 * t, 0.1 - 0.03 * i)], [0.022, 0.03, 0.022], 0.02, 5)
    for i in range(8):
        t = i / 7
        a = V(-0.22 - 0.08 * np.sin(t * 3), 0.93 + 0.05 * np.sin(t * 9) - 0.1 * t, 0.12 - 0.3 * t)
        c.line([a, a + (-0.05, -0.17, 0.0), a + (-0.03 + 0.04 * (i % 2), -0.36, -0.01), a + (0.01, -0.56 + 0.16 * abs(t - 0.45), 0.01)], [0.03, 0.042, 0.04, 0.02], 0.022, 5)
    # A strap over the right shoulder.
    c.line([(-0.12, 1.5, 0.0), (-0.11, 1.43, 0.1), (0.0, 1.32, 0.135), (0.1, 1.2, 0.12), (0.15, 1.1, 0.07)], 0.017, 0.01, 6).line([(-0.12, 1.5, 0.0), (-0.09, 1.42, -0.09), (0.04, 1.26, -0.12), (0.15, 1.1, -0.04)], 0.017, 0.01, 6)
    # The stump.
    c.line([(-0.3, -0.02, -0.12), (-0.27, 0.3, -0.13), (-0.25, 0.62, -0.1)], [0.19, 0.14, 0.12], 0.04, 5).ball((-0.4, 0.38, -0.06), (0.09, 0.08, 0.08), 0.03).limb((-0.42, 0.05, 0.0), (-0.32, 0.22, -0.06), 0.07, 0.05, 0.03)
    p.arm("R", None, ((0.2, -0.3, -1), (0.3, -0.9, 0.35))).arm("L", None, ((-0.4, 0.1, 0.4), (-0.3, 0.9, 0.2)))
    # The viol: a body with a waist, its belly arched, two holes like an f, a long neck with a board, pegs.
    with c.within(rot(0.12, -0.12, 0.0) @ rot(0, 0, 0.0), (0.0, 1.05, 0.2)):
        with c.within(rot(0, 0, 0.6)):
            def outline(y):
                return np.interp(y, (-0.24, -0.2, -0.12, -0.02, 0.05, 0.12, 0.17, 0.19), (0.02, 0.1, 0.135, 0.085, 0.078, 0.102, 0.07, 0.0))
            c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - outline(y), np.abs(y + 0.025) - 0.213), np.abs(z) - 0.034 - 0.016 * np.clip(1 - (x / 0.12) ** 2, 0, 1)) * 0.6, (-0.15, -0.26, -0.06), (0.15, 0.2, 0.06), 0.006)
            c.block((0, 0.29, 0.03), (0.021, 0.2, 0.016), 0.006).block((0, 0.12, 0.052), (0.019, 0.12, 0.008), 0.004).ball((0, 0.52, 0.02), (0.03, 0.035, 0.035), 0.012).block((0, -0.07, 0.06), (0.04, 0.006, 0.018), 0.004).limb((0, -0.2, 0.055), (0, -0.1, 0.066), 0.016, 0.01, 0.004)
            for s in (-1, 1):
                c.line([(0.052 * s, -0.12, 0.05), (0.045 * s, -0.08, 0.052), (0.058 * s, -0.03, 0.05)], 0.0065, 0.003, 4, cut=True)
                for i in range(3):
                    c.limb((0.02 * s, 0.44 + 0.03 * i, 0.03), (0.055 * s, 0.445 + 0.03 * i, 0.03), 0.008, 0.012, 0.004)
    # The dog sits and looks up.
    with c.within(rot(1.0), (0.42, 0.0, -0.06), 0.96):
        c.ball((0, 0.15, -0.13), (0.1, 0.13, 0.13), 0.03).line([(0, 0.2, -0.14), (0, 0.32, -0.02), (0, 0.42, 0.05)], [0.1, 0.1, 0.075], 0.04, 5).line([(0, 0.42, 0.05), (0, 0.52, 0.09)], [0.07, 0.056], 0.03, 3)
        c.ball((0, 0.565, 0.11), (0.055, 0.053, 0.065), 0.02).line([(0, 0.565, 0.14), (0, 0.572, 0.2), (0, 0.575, 0.24)], [0.042, 0.032, 0.024], 0.015, 3)
        for s in (-1, 1):
            c.line([(0.055 * s, 0.32, 0.05), (0.055 * s, 0.17, 0.075), (0.055 * s, 0.03, 0.08)], [0.045, 0.031, 0.026], 0.015, 4).ball((0.055 * s, 0.02, 0.11), (0.03, 0.022, 0.045), 0.01).ball((0.09 * s, 0.1, -0.06), (0.045, 0.085, 0.1), 0.02).ball((0.1 * s, 0.025, 0.03), (0.032, 0.024, 0.06), 0.01)
            c.line([(0.045 * s, 0.61, 0.08), (0.075 * s, 0.57, 0.07), (0.07 * s, 0.5, 0.08)], [0.016, 0.022, 0.01], 0.006, 4)
        c.line([(0, 0.06, -0.24), (0.1, 0.035, -0.28), (0.18, 0.03, -0.2)], [0.03, 0.024, 0.012], 0.01, 5)
    p.face(0.42, 0.06, -0.03, hair=None, seed=31, size=1.0)
    # Thick hair that waves back from his brow down to the neck.
    with c.within(rot(0.42, 0.06, -0.03), p.j["head"], 1.0):
        c.ball((0, 0.05, -0.03), (0.088, 0.09, 0.094), 0.012)
        r = np.random.default_rng(6)
        for i in range(110):
            a, y = r.uniform(0.55, TURN - 0.55), r.uniform(-0.1, 0.13)
            w = np.sqrt(max(1 - ((y - 0.03) / 0.12) ** 2, 0.12))
            q, side = V(np.sin(a) * 0.092 * w, y, np.cos(a) * 0.098 * w - 0.028), V(np.cos(a), 0, -np.sin(a)) * r.choice((-1, 1)) * 0.013
            c.line([q + (0, 0.024, 0), q * (1.06, 1, 1.06) + side, q + (0, -0.026, 0) - side * 0.6], [0.0085, 0.0125, 0.006], 0.004, 3)
        for s in (-1, 1):
            for k in range(4):
                c.line([(0.012 * s, 0.128 - 0.012 * k, 0.03), (0.045 * s, 0.13 - 0.014 * k, 0.052 - 0.006 * k), (0.082 * s, 0.085 - 0.018 * k, 0.022 - 0.008 * k)], [0.011, 0.016, 0.008], 0.005, 4)
    return c


def fleece():
    """The arms of the king in their quarters on a shield round at its foot, a wide crown over it, about it the chain of the Golden Fleece, plates and flints by turns, the ram hanging under it. 2.6 wide, 3.9 high, the lowest at 0."""
    c = Clay((-1.36, -0.06, -0.1), (1.36, 4.0, 0.92), 0.0185)
    top, turn, low, wide = 2.72, 1.72, 0.88, 0.86

    def edge(x, y):
        rounded = np.sqrt((x / wide) ** 2 + (np.minimum(y - turn, 0) / (turn - low)) ** 2) - 1
        return np.maximum(rounded * 0.8, y - top)

    def z_of(x):
        return 0.3 + 0.06 * (1 - (x / wide) ** 2)
    c.put(lambda x, y, z: np.maximum(z - z_of(x) - np.where(edge(x, y) > -0.05, 0.035, 0), np.maximum(edge(x, y), -0.02 - z)) * 0.8, (-0.9, 0.85, -0.05), (0.9, 2.75, 0.45), 0.012)
    bar = lambda a, b, r=0.016: c.limb((a[0], a[1], z_of(a[0]) + 0.012), (b[0], b[1], z_of(b[0]) + 0.012), r, r, 0.004)
    # The quarters: three above, two at the sides, three below, the small shield in the middle.
    for a, b in (((-0.84, 2.14), (0.84, 2.14)), ((-0.28, 2.14), (-0.28, 2.7)), ((0.28, 2.14), (0.28, 2.7)), ((-0.82, 1.52), (-0.28, 1.72)), ((0.82, 1.52), (0.28, 1.72)), ((-0.13, 1.6), (-0.36, 1.0)), ((0.13, 1.6), (0.36, 1.0)), ((0, 1.56), (0, 0.92))):
        bar(a, b)
    for i in range(5):
        c.block((-0.76 + 0.105 * i, 2.43, z_of(0.5) + 0.02), (0.024, 0.25, 0.02), 0.004)
    bar((-0.26, 2.18), (0.0, 2.68), 0.013), bar((0.0, 2.18), (-0.26, 2.68), 0.013), bar((0.0, 2.16), (0.0, 2.7), 0.013)
    for y in (2.32, 2.52):
        bar((0.05, y), (0.24, y), 0.02)
    for i in range(3):
        c.line([(0.38 + 0.08 * k, 2.3 + 0.13 * i + 0.025 * (k % 2), z_of(0.5) + 0.018) for k in range(6)], 0.013, 0.004, 1)
    for i in range(6):
        a = i / 6 * TURN + 0.52
        for at, r in ((-0.55, 0.036), (0.55, 0.05)):
            c.ball((at + 0.155 * np.cos(a), 1.9 + 0.15 * np.sin(a), z_of(0.55) + 0.012), (r, r, 0.03), 0.004)
            if at < 0:
                for d in (-0.035, 0.035):
                    c.ball((at + 0.155 * np.cos(a) + d, 1.915 + 0.15 * np.sin(a), z_of(0.55) + 0.008), (0.018, 0.03, 0.022), 0.004)
    for i in range(4):
        bar((-0.68 + 0.09 * i, 1.46 + 0.02 * i), (-0.55 + 0.075 * i, 1.16 + 0.0 * i), 0.018)
    c.line([(0.3, 1.36, z_of(0.4) + 0.02), (0.45, 1.44, z_of(0.4) + 0.03), (0.6, 1.36, z_of(0.4) + 0.02), (0.7, 1.46, z_of(0.4) + 0.02)], [0.05, 0.055, 0.04, 0.02], 0.01, 4)
    for x in (-0.12, 0.12):
        c.line([(x, 1.0, z_of(0) + 0.015), (x + 0.03, 1.18, z_of(0) + 0.03), (x - 0.01, 1.36, z_of(0) + 0.02)], [0.03, 0.05, 0.035], 0.01, 4)
    c.put(lambda x, y, z: np.maximum(z - z_of(0) - 0.07, np.maximum(np.maximum(np.sqrt((x / 0.27) ** 2 + (np.minimum(y - 1.7, 0) / 0.2) ** 2) - 1, y - 2.13), 0.2 - z)) * 0.5, (-0.28, 1.48, 0.2), (0.28, 2.14, 0.46), 0.006)
    front = z_of(0) + 0.075
    c.block((0, 1.83, front), (0.012, 0.3, 0.012), 0.003).block((0, 1.83, front), (0.26, 0.012, 0.012), 0.003).hoop((0, 1.83, front), 0.055, 0.014, 0.003, rot(0, TURN / 4))
    for x, y, castle in ((-0.135, 1.98, True), (0.135, 1.68, True), (0.135, 1.98, False), (-0.135, 1.68, False)):
        if castle:
            c.block((x, y - 0.03, front), (0.07, 0.05, 0.022), 0.004)
            for d in (-0.055, 0, 0.055):
                c.block((x + d, y + 0.05, front), (0.017, 0.035, 0.022), 0.003)
        else:
            c.line([(x - 0.06, y - 0.08, front), (x, y, front + 0.01), (x + 0.02, y + 0.07, front)], [0.02, 0.034, 0.03], 0.006, 4).limb((x, y, front), (x + 0.075, y + 0.03, front), 0.015, 0.01, 0.004)
    # The crown, seen from below: a wide band with stones, tall leaves, small ones between them.
    y0, r0 = 2.84, 0.7
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt(x * x + ((z - 0.14) * 1.32) ** 2) - r0 - 0.28 * (y - y0)) - 0.035, np.abs(y - y0 - 0.12) - 0.13) * 0.7, (-0.85, 2.7, -0.08), (0.85, 3.12, 0.8), 0.006)
    for y in (y0 + 0.0, y0 + 0.24):
        c.put(lambda x, yy, z, y=y: np.sqrt((np.sqrt(x * x + ((z - 0.14) * 1.32) ** 2) - r0 - 0.28 * (y - y0) - 0.02) ** 2 + (yy - y) ** 2) - 0.03, (-0.9, y - 0.05, -0.08), (0.9, y + 0.05, 0.86), 0.006)
    for i in range(9):
        a = np.pi * (i / 8)
        big = i % 2 == 0
        x, z = np.cos(a), 0.14 + np.sin(a) / 1.32
        d = V(x * 0.76, y0 + 0.24, 0.14 + np.sin(a) * 0.76 / 1.32)
        o = V(x, 0, np.sin(a) / 1.32)
        if big:
            c.line([d, d + o * 0.1 + (0, 0.22, 0), d + o * 0.2 + (0, 0.42, 0), d + o * 0.32 + (0, 0.46, 0)], [0.06, 0.125, 0.12, 0.06], 0.015, 5)
            side = V(-np.sin(a), 0, np.cos(a) / 1.32)
            for s in (-1, 1):
                c.line([d + (0, 0.05, 0), d + side * 0.13 * s + o * 0.1 + (0, 0.2, 0), d + side * 0.22 * s + o * 0.17 + (0, 0.27, 0), d + side * 0.2 * s + o * 0.2 + (0, 0.2, 0)], [0.05, 0.085, 0.07, 0.035], 0.012, 5)
        else:
            c.line([d, d + o * 0.06 + (0, 0.16, 0)], [0.035, 0.03], 0.012, 2).ball(d + o * 0.08 + (0, 0.21, 0), 0.055, 0.01)
        c.ball(d + o * 0.0 + (0, -0.12, 0), (0.05, 0.035, 0.05), 0.006)
    # The chain: plates with a fire-steel like a B, flints with flames between them.
    many = 17
    for i in range(many):
        a = TURN * 0.75 + (i / (many - 1) - 0.5) * 4.36
        x, y = 1.13 * np.cos(a), 1.66 + 0.98 * np.sin(a)
        flat = np.arctan2(0.98 * np.cos(a), -1.13 * np.sin(a))
        with c.within(rot(0, 0, flat), (x, y, 0.1)):
            if i % 2:
                c.block((0, 0, 0), (0.115, 0.1, 0.05), 0.006)
                for s in (-1, 1):
                    c.hoop((0.045 * s, 0.012, 0.055), 0.036, 0.013, 0.004, rot(0, TURN / 4)).line([(0.0, -0.055, 0.055), (0.05 * s, -0.06, 0.055), (0.085 * s, -0.03, 0.055)], 0.012, 0.004, 3)
            else:
                c.ball((0, 0, 0.02), (0.06, 0.07, 0.065), 0.01)
                for s in (-1, 1):
                    for d in (-0.055, 0.0, 0.055):
                        c.line([(d * 0.3, 0.05 * s, 0.03), (d * 0.8, 0.12 * s, 0.05), (d * 1.35, (0.19 - 0.25 * abs(d)) * s, 0.03)], [0.03, 0.03, 0.01], 0.008, 4)
    ring = [V(1.13 * np.cos(a), 1.66 + 0.98 * np.sin(a), 0.03) for a in np.linspace(TURN * 0.75 - 2.18, TURN * 0.75 + 2.18, 40)]
    c.line(ring, 0.045, 0.01, 1).line([(-0.8, 2.3, 0.05), ring[0] if ring[0][0] < 0 else ring[-1]], 0.05, 0.01, 1).line([(0.8, 2.3, 0.05), ring[-1] if ring[0][0] < 0 else ring[0]], 0.05, 0.01, 1)
    c.block((0, 2.86, 0.0), (0.62, 0.26, 0.1), 0.02)
    # The ram, hung up by its middle.
    c.line([(0, 0.62, 0.1), (0, 0.42, 0.14)], [0.05, 0.05], 0.02, 3).line([(-0.24, 0.12, 0.12), (-0.18, 0.3, 0.16), (0, 0.4, 0.18), (0.18, 0.3, 0.16), (0.24, 0.12, 0.12)], [0.07, 0.11, 0.09, 0.11, 0.07], 0.03, 6)
    r = np.random.default_rng(4)
    for i in range(60):
        t = r.uniform(-1, 1)
        c.ball((0.25 * t, 0.36 - 0.2 * t * t + r.uniform(-0.09, 0.05), 0.23 + r.uniform(-0.05, 0.02)), r.uniform(0.022, 0.034), 0.008)
    c.ball((0.27, 0.07, 0.14), (0.05, 0.065, 0.05), 0.012).hoop((0.27, 0.11, 0.17), 0.035, 0.014, 0.004, rot(0.4, TURN / 4))
    c.line([(0, 0.7, 0.04), (0, 0.36, 0.08)], 0.07, 0.02, 1)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {"orfeo": (orfeo, 0.81, (24000, 7000, 1300)), "fleece": (fleece, 1.0, (26000, 8000, 1500))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "cruz.bin.gz")
