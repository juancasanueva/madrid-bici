"""What is carved and cast on the Real Academia Española, on the Casón del Buen Retiro and on the monument between them, shaped by formulas: the fields of the top floor, a shield over crossed torches and a quill in a wreath;
a winged sphinx for the corners of the porch and a crucible in its flames for the top, after the emblem of the house; the wreath with garlands under the cornice of the Casón; a queen of 1830, a muse with a lyre and a scene in low
relief for the monument. The figures of the monument are not those of Mariano Benlliure: only what they stand for is the same.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/academia.py        all, into public/models/academia.bin.gz
  ... python tools/figures/academia.py look rosette [quill ...]                                                    pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, rot
from espana import Person, V, bun, seated, skirt
from museo import crowned, dressed, thrown
from relief import Relief

TURN = 2 * np.pi


def leaf(c, a, b, wide, z=0.0):
    """One leaf from its stalk to its tip, a little arched towards the eye."""
    a, b = V(*a), V(*b)
    return c.line([a, a * 0.55 + b * 0.45 + (0, 0, z), b], [wide * 0.35, wide, wide * 0.15], 0.006, 4)


def ribbon(c, points, wide=0.024):
    return c.line(points, [wide * 0.7] + [wide] * (len(points) - 2) + [wide * 0.4], 0.006, 4)


def rosette():
    """A round shield with a flower on it over two crossed torches, a ribbon under it. 1.24 square about 0, its back at z 0."""
    c = Clay((-0.66, -0.68, -0.03), (0.66, 0.68, 0.24), 0.0068)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.4, np.abs(z - 0.02) - 0.035 - 0.02 * np.cos(np.clip(np.hypot(x, y) / 0.4, 0, 1) * 1.4)), (-0.42, -0.42, -0.04), (0.42, 0.42, 0.1), 0.01)
    with c.within(rot(0, np.pi / 2), (0, 0, 0.055)):
        c.hoop((0, 0, 0), 0.385, 0.026, 0.006).hoop((0, 0, 0), 0.27, 0.014, 0.006)
    for i in range(24):
        a = i / 24 * TURN
        c.ball((np.cos(a) * 0.328, np.sin(a) * 0.328, 0.07), 0.026, 0.004)
    for i in range(8):
        a = i / 8 * TURN + 0.2
        way = V(np.cos(a), np.sin(a), 0)
        c.ball(way * 0.145 + (0, 0, 0.075), (0.085, 0.036, 0.03), 0.008, rot(0, 0, a))
        c.line([way * 0.06 + (0, 0, 0.09), way * 0.21 + (0, 0, 0.085)], [0.01, 0.006], 0.01, 1)
    c.ball((0, 0, 0.085), (0.062, 0.062, 0.045), 0.006)
    # The torches behind it: their flames over the shield, their ends under it.
    for s in (-1, 1):
        c.line([(-0.5 * s, -0.55, 0.01), (0.47 * s, 0.42, 0.01)], [0.022, 0.034], 0.004, 1).ball((0.47 * s, 0.42, 0.02), (0.06, 0.06, 0.04), 0.008)
        for k, (x, y) in enumerate(((0.0, 0.17), (0.08, 0.1), (-0.09, 0.13))):
            c.line([(0.47 * s, 0.44, 0.02), ((0.47 + x * 0.3) * s, 0.44 + y * 0.6, 0.035), ((0.47 + x) * s, 0.44 + y, 0.02)], [0.034, 0.03, 0.006], 0.01, 4)
        ribbon(c, [(0.02 * s, -0.47, 0.05), (0.16 * s, -0.56, 0.06), (0.3 * s, -0.47, 0.03), (0.42 * s, -0.56, 0.04), (0.56 * s, -0.42, 0.015)], 0.03)
        ribbon(c, [(0.1 * s, 0.36, 0.03), (0.15 * s, 0.47, 0.04), (0.26 * s, 0.56, 0.05), (0.32 * s, 0.47, 0.03)], 0.026)
    return c.ball((0, -0.48, 0.05), (0.07, 0.055, 0.045), 0.012)


def quill():
    """A quill upright in a wreath of laurel tied with a ribbon. 1.24 square about 0, its back at z 0."""
    c, r = Clay((-0.66, -0.68, -0.03), (0.66, 0.68, 0.24), 0.0068), np.random.default_rng(3)
    ring = lambda a, k=0.42: V(np.sin(a) * k, -np.cos(a) * k, 0.02)
    for s in (-1, 1):
        c.line([ring(t * s) for t in np.linspace(0.1, 2.85, 9)], [0.026, 0.026, 0.024, 0.022, 0.02, 0.018, 0.016, 0.014, 0.01], 0.006, 2)
        for i in range(15):
            t = 0.25 + i * 0.18
            for e in (-1, 1):
                at, on = ring(t * s), V(np.cos(t) * s, np.sin(t), 0)
                out = V(np.sin(t) * s, -np.cos(t), 0) * e
                leaf(c, at, at + on * 0.12 + out * r.uniform(0.075, 0.1) + (0, 0, 0.02), 0.03, 0.045)
            if i % 3 == 1:
                c.ball(ring(t * s, 0.47) + (0, 0, 0.05), 0.02, 0.004)
        ribbon(c, [(0.0, -0.43, 0.06), (0.13 * s, -0.55, 0.06), (0.29 * s, -0.5, 0.035), (0.4 * s, -0.59, 0.04), (0.57 * s, -0.5, 0.015)], 0.03)
        ribbon(c, [(0.03 * s, -0.4, 0.06), (0.1 * s, -0.3, 0.075), (0.02 * s, -0.36, 0.09)], 0.022)
        ribbon(c, [(0.36 * s, 0.22, 0.03), (0.5 * s, 0.3, 0.03), (0.56 * s, 0.45, 0.05), (0.43 * s, 0.53, 0.035)], 0.026)
    # The feather: a shaft that bends a little, its vane cut into barbs.
    shaft = lambda y: 0.05 * np.sin((y + 0.5) * 2.4) - 0.02
    half = lambda y: 0.118 * np.sqrt(np.clip((y + 0.2) / 0.16, 0, 1)) * np.sqrt(np.clip((0.53 - y) / 0.4, 0, 1))
    c.put(lambda x, y, z: np.maximum(np.abs(x - shaft(y)) - half(y) * (1 + 0.07 * np.sin((y - np.abs(x - shaft(y)) * 0.8) * 95)), np.abs(z - 0.045 + 0.7 * (x - shaft(y)) ** 2) - 0.022 - 0.008 * np.sin((y - np.abs(x - shaft(y)) * 0.8) * 95)) * 0.6, (-0.2, -0.22, 0.0), (0.22, 0.54, 0.1), 0.008)
    c.line([(shaft(y), y, 0.07) for y in np.linspace(-0.4, 0.5, 9)], [0.009, 0.017, 0.018, 0.017, 0.015, 0.013, 0.011, 0.008, 0.004], 0.005, 2)
    return c


def sphinx():
    """She sits upright, lion below, woman above, a broad collar and feathers over her breast, her wings raised. 1.35 high, she looks along z."""
    c = Clay((-0.42, -0.02, -0.62), (0.42, 1.62, 0.5), 0.0084)
    c.block((0, 0.035, -0.06), (0.25, 0.035, 0.44), 0.01)
    c.line([(0, 0.3, -0.34), (0, 0.42, -0.2), (0, 0.62, -0.02), (0, 0.8, 0.06)], [0.18, 0.19, 0.17, 0.14], 0.06, 6)
    for s in (-1, 1):
        # Haunch, hind paw, the straight foreleg with its paw.
        c.ball((0.15 * s, 0.24, -0.26), (0.105, 0.19, 0.2), 0.05).line([(0.18 * s, 0.13, -0.32), (0.2 * s, 0.1, -0.14), (0.2 * s, 0.1, 0.0)], [0.07, 0.055, 0.05], 0.03)
        c.ball((0.2 * s, 0.1, 0.05), (0.055, 0.045, 0.08), 0.02)
        c.line([(0.12 * s, 0.7, 0.1), (0.135 * s, 0.42, 0.17), (0.13 * s, 0.14, 0.2)], [0.095, 0.062, 0.052], 0.03).ball((0.13 * s, 0.105, 0.26), (0.058, 0.045, 0.09), 0.02)
        for t in (-0.03, 0, 0.03):
            c.ball((0.13 * s + t, 0.1, 0.325), (0.016, 0.032, 0.035), 0.006).ball((0.2 * s + t, 0.095, 0.11), (0.015, 0.03, 0.03), 0.006)
        c.ball((0.075 * s, 0.76, 0.14), (0.085, 0.09, 0.08), 0.05)
        # The wing: its bend at the shoulder, long feathers that sweep up and back, two rows of short ones over them.
        c.line([(0.12 * s, 0.68, 0.02), (0.17 * s, 0.84, 0.0), (0.19 * s, 1.04, -0.05), (0.2 * s, 1.2, -0.13)], [0.05, 0.055, 0.042, 0.02], 0.02, 5)
        for reach, many, lift in ((1.0, 10, 0.0), (0.62, 9, 0.022), (0.34, 7, 0.04)):
            for i in range(many):
                t = i / (many - 1)
                root = V((0.14 + 0.05 * t + lift) * s, 0.7 + 0.46 * t, 0.0 - 0.12 * t * t)
                a = 1.75 - 1.05 * t
                go = V(0.1 * s, np.cos(a), -np.sin(a)) * reach * (0.31 + 0.1 * np.sin(t * 2.6))
                c.line([root, root + go * 0.5 + V(0, -0.012, 0), root + go], [0.034, 0.05, 0.022], 0.005, 4)
    c.line([(0.0, 0.2, -0.46), (0.2, 0.09, -0.52), (0.3, 0.1, -0.36), (0.32, 0.12, -0.16)], [0.035, 0.03, 0.027, 0.034], 0.02)
    # Feathers in rows over the breast, under them she has a lion's coat; the collar with its drops.
    for j in range(5):
        for i in range(7 - j // 2):
            x = (i - (6 - j // 2) / 2) * 0.052
            y, z = 0.84 - 0.06 * j, 0.215 - 1.6 * x * x - 0.012 * j
            c.ball((x, y, z), (0.028, 0.044, 0.018), 0.006, rot(x * 3))
    for i in range(15):
        a = (i - 7) / 7 * 1.35
        c.ball((np.sin(a) * 0.135, 0.915 - 0.03 * np.cos(a), 0.05 + np.cos(a) * 0.125), 0.017, 0.004)
    c.limb((0, 0.86, 0.045), (0, 1.03, 0.06), 0.078, 0.052, 0.04)
    p = Person(low=(-0.1, -0.1, -0.1), high=(0.1, 0.1, 0.1), head=(0, 1.1, 0.085))
    p.c = c
    p.face(0.0, 0.03, hair=None, seed=12, size=0.98)
    # The cloth about her head falls in pleats to both shoulders; a band over the brow.
    c.ball((0, 1.135, 0.05), (0.092, 0.1, 0.108), 0.015)
    for s in (-1, 1):
        for i in range(5):
            t = i / 4
            c.line([(0.045 * s + 0.04 * s * t, 1.2 - 0.02 * t, 0.12 - 0.1 * t), (0.096 * s + 0.018 * s * t, 1.1, 0.09 - 0.07 * t), (0.105 * s + 0.03 * s * t, 0.98, 0.09 - 0.05 * t), (0.095 * s + 0.03 * s * t, 0.9, 0.12 - 0.05 * t)], [0.012, 0.021, 0.021, 0.014], 0.006, 4)
    return c.line([(np.sin(a) * 0.095, 1.165 + 0.012 * np.cos(a), 0.052 + np.cos(a) * 0.112) for a in np.linspace(-1.7, 1.7, 11)], 0.013, 0.004, 2)


def crucible():
    """The emblem of the house, that cleans, fixes and gives splendour: a crucible in the fire, on three curled feet over a base with leaves. 2.2 high."""
    c, r = Clay((-0.62, -0.02, -0.62), (0.62, 2.26, 0.62), 0.0125), np.random.default_rng(8)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.hypot(x, z) - 0.42 - 0.03 * np.cos(np.arctan2(x, z) * 8), y - 0.16), -y), (-0.5, 0, -0.5), (0.5, 0.18, 0.5), 0.02)
    c.line([(0, 0.1, 0), (0, 0.3, 0), (0, 0.62, 0)], [0.3, 0.16, 0.12], 0.05, 4)
    for i in range(3):
        a = i / 3 * TURN + 0.5
        o = V(np.sin(a), 0, np.cos(a))
        c.line([o * 0.46 + (0, 0.2, 0), o * 0.34 + (0, 0.34, 0), o * 0.2 + (0, 0.62, 0), o * 0.36 + (0, 0.86, 0), o * 0.42 + (0, 1.02, 0)], [0.05, 0.075, 0.06, 0.055, 0.045], 0.03, 6).ball(o * 0.44 + (0, 1.04, 0), 0.055, 0.02)
    for i in range(12):
        a = i / 12 * TURN
        o = V(np.sin(a), 0, np.cos(a))
        c.line([o * 0.3 + (0, 0.16, 0), o * 0.42 + (0, 0.36, 0), o * 0.52 + (0, 0.44 + 0.05 * (i % 2), 0)], [0.05, 0.07, 0.012], 0.03, 8)
    # The pot: narrow at its foot, wide at its rim, a lip to pour from.
    wide = lambda y: np.interp(y, (0.7, 0.8, 1.05, 1.36, 1.42), (0.13, 0.2, 0.28, 0.345, 0.36))
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z) - wide(y), np.maximum(0.7 - y, y - 1.42)) * 0.85, (-0.4, 0.66, -0.4), (0.4, 1.46, 0.4), 0.02)
    c.hoop((0, 1.4, 0), 0.36, 0.035, 0.01).hoop((0, 1.2, 0), 0.315, 0.018, 0.01).ball((0, 1.41, 0.38), (0.09, 0.045, 0.09), 0.03)
    # Flames about it and over it.
    for ring_, foot, long, many, fat in ((0.17, 0.76, 0.54, 13, 0.05), (0.27, 1.38, 0.5, 11, 0.075), (0.1, 1.4, 0.76, 6, 0.095)):
        for i in range(many):
            a = i / many * TURN + r.uniform(-0.15, 0.15)
            o, side = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a)) * r.choice([-1, 1])
            h = long * r.uniform(0.75, 1.08)
            c.line([o * ring_ + (0, foot, 0), o * (ring_ + (0.1 if foot < 1 else 0.06)) + side * 0.045 + (0, foot + h * 0.35, 0), o * (ring_ + (0.15 if foot < 1 else -0.02)) - side * 0.045 + (0, foot + h * 0.7, 0), o * (ring_ + (0.19 if foot < 1 else -0.01)) + side * 0.03 + (0, foot + h, 0)], [fat * 0.8, fat, fat * 0.55, 0.008], 0.02, 6)
    return c


def laurea():
    """A wreath with fruit, garlands that hang from ribbons at both its sides. 1.7 wide, 0.8 high about 0."""
    c, r = Clay((-0.9, -0.44, -0.03), (0.9, 0.44, 0.26), 0.0086), np.random.default_rng(5)
    for i in range(34):
        a = i / 34 * TURN
        q = V(np.sin(a) * 0.27, np.cos(a) * 0.27 + 0.05, 0.06)
        for e in (-1, 0, 1):
            leaf(c, q, q + V(np.cos(a), -np.sin(a), 0) * 0.1 + V(np.sin(a), np.cos(a), 0) * 0.07 * e + (0, 0, 0.03), 0.026, 0.03)
    with c.within(rot(0, np.pi / 2), (0, 0.05, 0.05)):
        c.hoop((0, 0, 0), 0.27, 0.042, 0.01)
    for i in range(6):
        a = i / 6 * TURN
        c.ball((np.cos(a) * 0.075, np.sin(a) * 0.075 + 0.05, 0.035), (0.046, 0.046, 0.03), 0.01)
    c.ball((0, 0.05, 0.05), 0.04, 0.008).ball((0, 0.05, 0.0), (0.27, 0.27, 0.03), 0.01)
    for s in (-1, 1):
        for i in range(30):
            t = i / 29
            x, y = (0.3 + 0.46 * t) * s, 0.24 - 0.52 * np.sin(t * np.pi) ** 0.9 * 0.85 + 0.02 * t
            k = 0.045 + 0.05 * np.sin(t * np.pi)
            c.ball((x + r.normal(0, 0.012), y + r.normal(0, 0.02), 0.045 + 0.4 * k), (k * r.uniform(0.55, 0.8), k * r.uniform(0.55, 0.8), k * 0.75), 0.008)
        ribbon(c, [(0.76 * s, 0.26, 0.05), (0.8 * s, 0.1, 0.04), (0.74 * s, -0.04, 0.045), (0.8 * s, -0.2, 0.02)], 0.03)
        ribbon(c, [(0.76 * s, 0.26, 0.05), (0.86 * s, 0.33, 0.04), (0.76 * s, 0.38, 0.03)], 0.028).ball((0.76 * s, 0.26, 0.06), 0.045, 0.01)
    return c


def cristina():
    """A queen of 1830: a gown with a high belt and wide short sleeves, ringlets beside her face, a low crown; a cloak falls from her shoulders to the ground behind her. In one hand a sprig of laurel held to her breast, the other rests on a book on a short pillar. 2 high."""
    c = Clay((-0.62, -0.02, -0.62), (0.62, 2.16, 0.5), 0.0098)
    q, here = Relief(c).of(0.0, 0.0, 1.08, 0.06, -0.02, weight=1, kneeR=(-0.15, 0.54, 0.13), footR=(-0.17, 0.08, 0.07), shoulderR=(-0.17, 1.43, 0), shoulderL=(0.17, 1.43, 0), elbowR=(-0.29, 1.17, 0.07), handR=(-0.07, 1.24, 0.23), elbowL=(0.31, 1.17, 0.0), handL=(0.35, 1.0, 0.2), head=(0.0, 1.69, 0.03))
    c.block((0, 0.03, -0.05), (0.44, 0.035, 0.4), 0.02)
    with here:
        c.put(lambda x, y, z: np.maximum(np.maximum(np.hypot(x, z) - 0.2 - 0.0, y - 0.1), -y), (-0.2, 0, -0.2), (0.2, 0.1, 0.2), 0.05)
        q.body(full=0.94)
        q.robe(1.36, 0.03, ((0, 0.14), (0.14, 0.158), (0.24, 0.122), (0.32, 0.15), (0.6, 0.22), (1, 0.31)), ((0, 0.1), (0.14, 0.13), (0.24, 0.1), (0.32, 0.122), (0.6, 0.185), (1, 0.265)), 14, 17, (0.0, 0.006, 0.02, 0.034, 0.04))
        for s in (-1, 1):
            c.ball(q.j["chest"] + (0.074 * s, 0.03, 0.08), (0.07, 0.062, 0.055), 0.045)
        # The low neck with its lace, the belt with a buckle, a sash across the breast, two rows of lace about the hem.
        for i in range(26):
            a = i / 26 * TURN
            c.ball((np.sin(a) * 0.158, 1.365 + 0.02 * np.cos(a * 2) - 0.012 * np.cos(a), np.cos(a) * 0.115 + 0.012), (0.022, 0.026, 0.018), 0.008)
        c.hoop((0, 1.115, 0.0), 0.126, 0.022, 0.008, None, 0.84).ball((0, 1.115, 0.115), (0.03, 0.03, 0.014), 0.005)
        c.line([(-0.13, 1.4, 0.07), (-0.05, 1.29, 0.135), (0.05, 1.18, 0.128), (0.12, 1.1, 0.085)], [0.02, 0.026, 0.026, 0.02], 0.008, 5)
        for y, r in ((0.09, 0.305), (0.17, 0.292)):
            c.hoop((0, y, 0.0), r, 0.014, 0.012, None, 0.86)
        q.pull((0.6, 0.7, 0), 0.05, 0.005, (-0.17, 1.1, 0.02), (0.17, 1.33, 0.3), 5, 0.8)
        q.arm("R", None, ((0.4, 0.4, -1), (1, 0.5, 0.2)), 0.88).arm("L", None, ((0, -1, 0), (0.2, -0.1, 1)), 0.88)
        # Sleeves like balloons, caught in above the elbow.
        for s, side in ((-1, "R"), (1, "L")):
            sh, el = q.j["shoulder" + side], q.j["elbow" + side]
            m = sh * 0.62 + el * 0.38
            c.ball(m + (0.012 * s, 0.03, 0), (0.105, 0.115, 0.1), 0.03)
            for i in range(9):
                a = i / 9 * TURN
                o = V(np.cos(a), 0, np.sin(a))
                c.line([sh + (0, 0.05, 0) + o * 0.03, m + (0.012 * s, 0.045, 0) + o * 0.105, sh * 0.3 + el * 0.7 + o * 0.062], [0.008, 0.017, 0.008], 0.012, 4)
            c.hoop(sh * 0.32 + el * 0.68, 0.058, 0.014, 0.006, rot(0, 0.15))
        crowned(q, 0.12, 0.0, 41, None, 1.02)
        with c.within(rot(0.12, 0.0), q.j["head"], 1.02):
            for s in (-1, 1):
                for i in range(4):
                    x, z = (0.082 + 0.008 * i) * s, 0.06 - 0.03 * i
                    c.line([(x, 0.05, z), (x + 0.018 * s, 0.01, z + 0.012), (x + 0.004 * s, -0.03, z), (x + 0.018 * s, -0.07, z + 0.01), (x + 0.008 * s, -0.1, z)], [0.016, 0.024, 0.021, 0.021, 0.01], 0.005, 5)
            c.hoop((0, 0.115, -0.015), 0.078, 0.014, 0.004, rot(0, -0.12))
            for i in range(11):
                a = (i - 5) / 5 * 1.7
                c.line([(np.sin(a) * 0.08, 0.12, np.cos(a) * 0.08 - 0.015), (np.sin(a) * 0.084, 0.165 + 0.018 * np.cos(a), np.cos(a) * 0.084 - 0.01)], [0.012, 0.006], 0.004, 1).ball((np.sin(a) * 0.084, 0.172 + 0.018 * np.cos(a), np.cos(a) * 0.084 - 0.01), 0.011, 0.003)
        # The laurel in her hand.
        stem = [V(-0.09, 1.1, 0.27), V(-0.06, 1.24, 0.28), V(-0.02, 1.38, 0.24)]
        c.line(stem, [0.008, 0.009, 0.005], 0.004, 4)
        for i in range(9):
            t = i / 8
            at = stem[0] * (1 - t) ** 2 + stem[1] * 2 * t * (1 - t) + stem[2] * t * t
            leaf(c, at, at + V((0.06 if i % 2 else -0.06), 0.05, 0.02), 0.017, 0.008)
        # The cloak: on both shoulders, down the back, a broad train to one side; one edge drawn over the pillar.
        q.cloak(1.45, 0.02, ((0, 2.55), (0.1, 2.3), (0.4, 1.75), (1, 1.7)), 23, 0.0, ((0, 0.14), (0.1, 0.2), (0.4, 0.27), (0.75, 0.36), (1, 0.44)), ((0, 0.09), (0.1, 0.14), (0.4, 0.21), (0.75, 0.32), (1, 0.46)), amp=0.05)
        for s in (-1, 1):
            c.line([(0.1 * s, 1.455, 0.06), (0.17 * s, 1.44, 0.03), (0.215 * s, 1.36, -0.05)], [0.02, 0.026, 0.03], 0.012, 4)
        thrown(c, [(0.22, 1.36, -0.08), (0.33, 1.1, -0.02), (0.4, 0.98, 0.1), (0.42, 0.93, 0.2)], [(0.3, 0.12, -0.2), (0.42, 0.12, -0.08), (0.48, 0.14, 0.06), (0.49, 0.2, 0.2)], 24, 7, 0.05, (1, 0, 0.2))
        # The pillar, the book on it.
        c.block((0.36, 0.46, 0.17), (0.095, 0.42, 0.095), 0.01).block((0.36, 0.07, 0.17), (0.125, 0.05, 0.125), 0.008).block((0.36, 0.89, 0.17), (0.12, 0.025, 0.12), 0.006).block((0.36, 0.94, 0.18), (0.1, 0.026, 0.13), 0.004, rot(0.3))
    return c


def musica():
    """The arts, at her feet: a muse in a thin dress sits on a block and holds a lyre upright on her knee, sheets of music beside her. 1.6 high."""
    c = Clay((-0.62, -0.02, -0.5), (0.62, 1.72, 0.76), 0.0095)
    q, here = Relief(c).sits(0.0, 0.0, 0.04, 1.08, 0.0, elbowR=(-0.29, 0.83, 0.1), handR=(-0.06, 0.9, 0.3), elbowL=(0.31, 0.82, 0.08), handL=(0.2, 0.7, 0.34), head=(-0.02, 1.27, 0.04), kneeR=(-0.13, 0.55, 0.42), kneeL=(0.16, 0.55, 0.46), footR=(-0.1, 0.08, 0.34), footL=(0.17, 0.08, 0.5))
    c.block((0, 0.03, 0.08), (0.44, 0.032, 0.46), 0.015)
    with here:
        c.block((0, 0.24, -0.05), (0.3, 0.24, 0.24), 0.02, edge=0.02)
        q.body(full=0.94)
        skirt(q, 0.05, 21, 1.0, 15)
        q.robe(1.08, 0.5, ((0, 0.145), (0.4, 0.15), (0.7, 0.128), (1, 0.185)), ((0, 0.105), (0.4, 0.13), (0.7, 0.108), (1, 0.15)), 22, 17, (0.0, 0.008, 0.016, 0.02))
        for s, side in ((-1, "R"), (1, "L")):
            c.ball(q.j["chest"] + (0.076 * s, 0.028, 0.085), (0.07, 0.064, 0.055), 0.045)
            sh, el = q.j["shoulder" + side], q.j["elbow" + side]
            c.limb(sh + (0, 0.01, 0), sh * 0.55 + el * 0.45, 0.068, 0.074, 0.03)
            c.line([(0.085 * s, 1.09, 0.03), (0.08 * s, 1.04, 0.1), (0.04 * s, 0.99, 0.135), (0, 0.98, 0.14)], [0.013, 0.012, 0.012, 0.012], 0.01, 4)
        c.hoop((0, 0.79, 0.0), 0.136, 0.014, 0.008, None, 0.82)
        q.arm("R", None, ((0.4, 0.2, -1), (1, 0.5, 0.2)), 0.9).arm("L", None, ((0, -1, 0), (-0.5, 0.2, 1)), 0.9)
        crowned(q, -0.2, 0.06, 55, "band", 1.02)
        # The lyre: a body like a shell, two horns, a yoke, its strings.
        with c.within(rot(-0.25, -0.12, 0.08), (0.1, 0.66, 0.4), 1.0):
            c.ball((0, 0.09, 0), (0.12, 0.1, 0.045), 0.01)
            for s in (-1, 1):
                c.line([(0.08 * s, 0.14, 0), (0.165 * s, 0.26, 0), (0.12 * s, 0.42, 0), (0.17 * s, 0.54, 0), (0.21 * s, 0.53, 0)], [0.026, 0.026, 0.022, 0.018, 0.012], 0.008, 6)
            c.line([(-0.15, 0.45, 0), (0.15, 0.45, 0)], 0.015, 0.004, 1)
            for x in (-0.06, -0.03, 0, 0.03, 0.06):
                c.line([(x, 0.08, 0.03), (x, 0.45, 0.012)], 0.006, 0.003, 1)
        # A mantle over her knees that falls beside the block; music in a roll and in sheets.
        thrown(c, [(-0.28, 0.6, 0.12), (-0.16, 0.655, 0.3), (0.04, 0.63, 0.44), (0.27, 0.66, 0.3)], [(-0.38, 0.12, 0.2), (-0.26, 0.16, 0.5), (-0.02, 0.3, 0.6), (0.34, 0.2, 0.42)], 25, 7, 0.05, (0, 0.2, 1))
        c.block((-0.37, 0.09, 0.28), (0.1, 0.014, 0.14), 0.004, rot(0.3)).block((-0.36, 0.12, 0.27), (0.095, 0.012, 0.13), 0.004, rot(-0.1, 0.06)).line([(-0.42, 0.17, 0.18), (-0.27, 0.17, 0.36)], 0.032, 0.006, 1)
    return c


def escena():
    """A plate of bronze bent round the drum of the monument: a woman on a throne hands a scroll to two people who bow before her, columns behind them. 1.3 wide, 1.2 high from 0; the drum has a radius of 0.92, its skin lies at z 0 in the middle."""
    c = Clay((-0.7, -0.02, -0.34), (0.7, 1.24, 0.24), 0.0082)
    R = 0.92
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(np.hypot(x, z + R) - R - 0.01) - 0.03, np.abs(y - 0.6) - 0.6), np.abs(np.arctan2(x, z + R)) * R - 0.68), (-0.7, 0, -0.34), (0.7, 1.2, 0.05), 0.004)
    round_ = lambda x: (np.sin(x / R) * R, np.cos(x / R) * R - R)
    for y in (0.03, 1.17):
        c.line([(round_(x)[0] * 1.02, y, round_(x)[1] + 0.045) for x in np.linspace(-0.66, 0.66, 9)], 0.024, 0.004, 2)
    for x in (-0.44, -0.12, 0.24, 0.56):
        a, b = round_(x)
        c.line([(a, 0.1, b + 0.03), (a, 1.02, b + 0.03)], [0.036, 0.03], 0.006, 1).block((a, 1.05, b + 0.03), (0.05, 0.025, 0.04), 0.004, rot(x))
    f = Relief(c)
    a, b = round_(-0.3)
    c.block((a, 0.14, b + 0.06), (0.17, 0.12, 0.09), 0.01, rot(-0.33))
    q, here = f.sits(a, 0.75, 0.05, 0.6, b + 0.07, elbowR=(-0.26, 0.86, 0.14), handR=(-0.1, 0.94, 0.42), elbowL=(0.27, 0.82, 0.12), handL=(0.2, 0.68, 0.34), head=(0.0, 1.27, 0.04))
    with here:
        c.block((0, 0.62, -0.17), (0.22, 0.6, 0.04), 0.02)
        q.body(full=0.98)
        skirt(q, 0.05, 31, 1.0, 11)
        q.robe(1.08, 0.5, ((0, 0.15), (0.5, 0.15), (1, 0.19)), ((0, 0.12), (0.5, 0.12), (1, 0.16)), 32, 9, (0.0, 0.01, 0.02, 0.02)).arm("R", 0.9, ((0, 0, -1), (1, 0.3, 0.4)), 1.0).arm("L", 0.9, ((0, -1, 0), (0.2, 0, 1)), 1.0)
        crowned(q, 0.1, 0.06, 33, "tower", 1.06)
        c.line([(-0.12, 0.93, 0.36), (-0.06, 0.96, 0.52)], 0.034, 0.006, 1)
    for x, yaw, size, seed in ((0.14, -0.95, 0.6, 34), (0.45, -0.75, 0.63, 35)):
        a, b = round_(x)
        q, here = f.of(a, yaw, size, 0.05, b + 0.07, shoulderR=(-0.17, 1.4, 0.07), shoulderL=(0.17, 1.4, 0.07), elbowR=(-0.26, 1.14, 0.12), handR=(-0.08, 1.12, 0.33), elbowL=(0.27, 1.13, 0.1), handL=(0.08, 1.05, 0.3), head=(0, 1.62, 0.15))
        with here:
            dressed(q, seed, 0.04, 1.1).arm("R", 0.9, ((0.2, 0, -1), (1, 0.4, 0)), 1.0).arm("L", 0.9, ((-0.2, 0, -1), (-1, 0.4, 0)), 1.0)
            q.cloak(1.5, 0.1, ((0, 2.3), (0.3, 1.8), (1, 1.6)), seed, amp=0.04)
            crowned(q, 0.0, 0.25, seed, "band", 1.06)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "rosette": (rosette, 1.0, (6500, 2000, 500)), "quill": (quill, 1.0, (7500, 2600, 1200)), "sphinx": (sphinx, 1.0, (16000, 5000, 1200)), "crucible": (crucible, 1.0, (14000, 4500, 1200)), "laurea": (laurea, 1.0, (9000, 2800, 700)),
    "cristina": (cristina, 1.48, (26000, 8000, 1800)), "musica": (musica, 1.0, (22000, 7000, 1600)), "escena": (escena, 1.0, (16000, 5000, 1200)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "academia.bin.gz")
