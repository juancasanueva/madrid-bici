"""What is carved and cast for Gran Vía 1 and the Círculo de Bellas Artes, shaped by formulas: on the first two children over a window, a child under a balcony, the cloth about its columns, the children on its cornice; on the other a woman with helmet and spear for the roof, and three panels with the arts at work: a painter, music and dance, a sculptor.
None of them is copied from the sculptures on the houses: the woman on the real roof is of 1966, the panels are of 1926, and these are others. Everybody is clothed.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/circulo.py         all, into public/models/circulo.bin.gz
  ... python tools/figures/circulo.py look amores [telamon ...]                                                    pictures of them, into shots/
"""
import sys

import numpy as np

import oriente
from alcala import boy
from canalejas import curled
from clay import Clay, rot
from espana import TURN, V, bun, standing
from granvia import man, woman
from museo import dressed, thrown
from palaces import features


def child(c, at, yaw, face, size, seed, sitting=True, **joints):
    """A small child in a loose shirt down to its knees."""
    j = dict(kneeR=(-0.16, 0.5, 0.26), footR=(-0.15, 0.2, 0.28), kneeL=(0.14, 0.46, 0.27), footL=(0.15, 0.16, 0.22)) if sitting else {}
    boy(c, np.random.default_rng(seed), at, yaw, {**j, **joints}, face, size)
    with c.within(rot(yaw), at, size):
        hem = [(0, 0.66, 0.1), (0, 0.5, 0.2)] if sitting else [(0, 0.62, 0.05), (0, 0.4, 0.07)]
        c.line([(0, 1.03, 0.0), (0, 0.86, 0.03), (0, 0.74, 0.05), *hem], [0.155, 0.185, 0.2, 0.215, 0.19], 0.03, 5)
        c.line([(0, 0.96, -0.03), (0, 0.72, -0.04), (0, 0.56, -0.02 if sitting else -0.03), (0, 0.48, 0.06 if sitting else 0.0)], [0.16, 0.19, 0.205, 0.2], 0.04, 4)
        for s in (-1, 1):
            c.line([(0.15 * s, 1.03, 0.0), (0.215 * s, 0.94, 0.04)], [0.1, 0.105], 0.03, 2)
        for i in range(8):
            a = (i - 3.5) * 0.46
            c.line([(np.sin(a) * 0.13, 0.95, np.cos(a) * 0.13), (np.sin(a) * 0.2, 0.74, 0.04 + np.cos(a) * 0.19), (np.sin(a) * 0.21, hem[1][1], hem[1][2] + np.cos(a) * 0.17)], [0.01, 0.026, 0.032], 0.018, 4)


def leafage(c, points, r0, r1, many, k=0.012, side=1):
    """A bough with leaves to both sides along a line."""
    from clay import along
    line = along(points, 10)
    c.line(line[::3], np.linspace(r0, r1, len(line[::3])), k, 3)
    for i in range(many):
        t = (i + 0.5) / many
        j = min(int(t * (len(line) - 1)), len(line) - 2)
        on, way = np.array(line[j]), np.array(line[j + 1]) - np.array(line[j])
        a = np.arctan2(way[1], way[0]) + (0.75 if i % 2 else -0.75)
        q = (r0 + (r1 - r0) * t) * 2.1 + 0.02
        c.ball(on + V(np.cos(a), np.sin(a), 0.2) * q, (q * 1.05, q * 0.42, q * 0.3), 0.008, rot(0, 0, a))


def amores():
    """Two children sit on the bow of a window and hold a garland to a head with a shell behind it. 1.75 wide, 0.95 high; 0 is the crown of the bow."""
    c = Clay((-0.98, -0.52, -0.06), (0.98, 0.9, 0.44), 0.0098)
    # The shell, a frame like a cartouche about the head.
    for i in range(11):
        a = np.pi * (0.04 + 0.92 * i / 10)
        c.line([(0, 0.3, 0.05), (np.cos(a) * 0.17, 0.34 + np.sin(a) * 0.17, 0.09), (np.cos(a) * 0.32, 0.36 + np.sin(a) * 0.33, 0.05)], [0.02, 0.036, 0.044], 0.01, 4)
    c.put(lambda x, y, z: np.maximum(np.hypot(x / 0.9, y - 0.36) - 0.27, np.abs(z - 0.01) - 0.05) * 0.8, (-0.3, 0.06, -0.06), (0.3, 0.66, 0.08), 0.02)
    c.ball((0, 0.35, 0.1), (0.14, 0.18, 0.13), 0.01)
    features(c, (0, 0.35, 0.115), 0.42)
    for i in range(13):
        a = (i - 6) * 0.27
        c.line([(np.sin(a) * 0.1, 0.45 + np.cos(a) * 0.05, 0.19), (np.sin(a) * 0.16, 0.38 + np.cos(a) * 0.15, 0.15), (np.sin(a) * 0.18, 0.27 + np.cos(a) * 0.16, 0.1)], [0.024, 0.03, 0.018], 0.01, 4)
    for s in (-1, 1):
        # A scroll under the head, a bough that runs down over the bow.
        c.line([(x * s, y, 0.05) for x, y in curled(0.2, 0.02, 0.12, 2.2, -1.3)], np.linspace(0.05, 0.018, 23), 0.012, 2)
        leafage(c, [(0.28 * s, 0.0, 0.05), (0.52 * s, -0.1, 0.07), (0.74 * s, -0.27, 0.06), (0.86 * s, -0.46, 0.04)], 0.045, 0.02, 11)
        child(c, (0.66 * s, -0.36, 0.0), -0.75 * s, (0.15 * s, 0.1), 0.72, 11 + s, **({f"elbow{'R' if s > 0 else 'L'}": (-0.3 * s, 0.98, 0.14), f"hand{'R' if s > 0 else 'L'}": (-0.42 * s, 1.06, 0.3), f"elbow{'L' if s > 0 else 'R'}": (0.26 * s, 0.8, 0.02), f"hand{'L' if s > 0 else 'R'}": (0.2 * s, 0.6, 0.16)}))
        c.line([(0.46 * s, 0.4, 0.2), (0.34 * s, 0.24, 0.24), (0.18 * s, 0.14, 0.24), (0, 0.1, 0.22)], [0.03, 0.045, 0.05, 0.05], 0.02, 5)
        for i in range(7):
            t = (i + 0.5) / 7
            c.ball((s * 0.46 * (1 - t), 0.4 - 0.3 * np.sin(t * np.pi / 2), 0.25), 0.034, 0.008)
    return c


def telamon():
    """A child under a block, a scroll below it: what carries a balcony. 0.36 wide, 1.15 high; its upper edge is 0."""
    c = Clay((-0.24, -1.2, -0.05), (0.24, 0.03, 0.44), 0.0078)
    c.block((0, -0.05, 0.16), (0.19, 0.05, 0.2), 0.006).block((0, -0.13, 0.13), (0.16, 0.035, 0.16), 0.006)
    child(c, (0, -1.02, 0.03), 0.0, (0.0, 0.12), 0.64, 21, False, elbowR=(-0.27, 1.16, 0.08), handR=(-0.16, 1.34, 0.12), elbowL=(0.27, 1.16, 0.08), handL=(0.16, 1.34, 0.12), kneeR=(-0.13, 0.42, 0.16), footR=(-0.06, 0.16, 0.05), kneeL=(0.13, 0.42, 0.16), footL=(0.06, 0.16, 0.05))
    c.block((0, -0.5, 0.0), (0.15, 0.46, 0.035), 0.01)
    # The leaf that holds the child, its tip rolled up, a drop under it.
    for i in range(7):
        x = (i - 3) * 0.05
        c.line([(x * 0.5, -1.12, 0.03), (x, -0.98, 0.1), (x * 1.2, -0.86, 0.15), (x * 1.1, -0.78 - abs(x) * 0.5, 0.21 - abs(x))], [0.02, 0.032, 0.03, 0.02], 0.014, 4)
    c.ball((0, -1.15, 0.03), (0.035, 0.05, 0.035), 0.02)
    return c


def faja():
    """Cloth wound about a column and tied twice, its ends hang down; drawn for a shaft 0.205 to a side. From 0 to 1.02 high."""
    c = Clay((-0.36, -0.06, -0.36), (0.36, 1.08, 0.36), 0.0078)
    def wrap(x, y, z):
        a = np.arctan2(x, z)
        sag = 0.11 * np.abs(np.cos(a * 1.0)) ** 2
        r = 0.216 + 0.018 * np.sin(a * 2 + y * 22 + 1.5 * np.sin(a)) + 0.012 * np.sin(a * 5 - y * 9)
        return np.maximum(np.maximum(np.hypot(x, z) - r, 0.19 - np.hypot(x, z)), np.maximum(0.56 - sag - y, y - 0.96 + 0.05 * np.cos(a * 2))) * 0.7
    c.put(wrap, (-0.3, 0.38, -0.3), (0.3, 1.04, 0.3), 0.01)
    c.hoop((0, 0.95, 0), 0.222, 0.03, 0.012).hoop((0, 0.9, 0), 0.226, 0.016, 0.01)
    for k in range(4):
        a = k / 4 * TURN + TURN / 8
        o, side = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a))
        c.ball(o * 0.24 + (0, 0.93, 0), (0.05, 0.05, 0.05), 0.014)
        # The ends: three folds each, wider where they end.
        for i in range(5):
            t = (i - 2) / 2
            c.line([o * 0.24 + (0, 0.9, 0), o * 0.262 + side * t * 0.05 + (0, 0.62, 0), o * 0.255 + side * t * 0.1 + (0, 0.28 + 0.12 * abs(t), 0), o * 0.245 + side * t * 0.12 + (0, 0.05 + 0.22 * abs(t), 0)], [0.02, 0.026, 0.03, 0.022], 0.012, 5)
        # And a bow of cloth from knot to knot.
        b = a + TURN / 4
        for d in (0, 0.05, 0.1):
            c.line([o * 0.235 + (0, 0.9 - d * 0.3, 0), V(np.sin(a + 0.4), 0, np.cos(a + 0.4)) * 0.25 + (0, 0.7 - d, 0), V(np.sin(a + 0.785), 0, np.cos(a + 0.785)) * 0.252 + (0, 0.62 - d * 1.2, 0), V(np.sin(a + 1.17), 0, np.cos(a + 1.17)) * 0.25 + (0, 0.7 - d, 0), V(np.sin(b), 0, np.cos(b)) * 0.235 + (0, 0.9 - d * 0.3, 0)], [0.014, 0.026, 0.03, 0.026, 0.014], 0.014, 5)
    return c


def corro():
    """On a cornice: a ring with a star in it between two children who lean on it, scrolls behind them. 2.15 wide, 1.1 high; it stands on 0."""
    c = Clay((-1.12, -0.03, -0.14), (1.12, 1.14, 0.32), 0.0112)
    c.block((0, 0.04, 0.0), (1.08, 0.045, 0.11), 0.006)
    c.hoop((0, 0.5, 0.04), 0.27, 0.05, 0.01, rot(0, np.pi / 2)).hoop((0, 0.5, 0.06), 0.2, 0.022, 0.01, rot(0, np.pi / 2))
    for k in range(6):
        a = k / 6 * TURN
        c.line([(0, 0.5, 0.05), (np.cos(a) * 0.1, 0.5 + np.sin(a) * 0.1, 0.07), (np.cos(a) * 0.23, 0.5 + np.sin(a) * 0.23, 0.04)], [0.045, 0.034, 0.012], 0.01, 3)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y - 0.5) - 0.24, np.abs(z + 0.03) - 0.03) * 0.8, (-0.27, 0.2, -0.08), (0.27, 0.8, 0.02), 0.01)
    for s in (-1, 1):
        child(c, (0.5 * s, 0.02, -0.02), -0.35 * s, (-0.3 * s, 0.06), 0.72, 31 + s, **({f"elbow{'R' if s > 0 else 'L'}": (-0.3 * s, 0.92, 0.1), f"hand{'R' if s > 0 else 'L'}": (-0.36 * s, 0.72, 0.18), f"elbow{'L' if s > 0 else 'R'}": (0.32 * s, 1.0, 0.04), f"hand{'L' if s > 0 else 'R'}": (0.5 * s, 0.9, 0.08)}))
        c.line([(x * s, y, 0.02) for x, y in curled(0.86, 0.3, 0.2, 1.4, 1.35)], np.linspace(0.06, 0.02, 23), 0.012, 2)
        c.line([(x * s, y, 0.03) for x, y in curled(0.72, 0.72, 0.13, -0.4, -1.25)], np.linspace(0.045, 0.016, 23), 0.012, 2)
        leafage(c, [(0.3 * s, 0.1, 0.06), (0.6 * s, 0.1, 0.08), (1.0 * s, 0.14, 0.04)], 0.045, 0.03, 9)
    return c


def atenea():
    """The lady of the arts: helmet, a long dress under a cloak that the wind takes, a spear in one hand, the other on a round shield. 2.06 high to the crest of her helmet, 2.45 to the point of the spear; 1.5 wide."""
    c = Clay((-0.86, -0.12, -0.78), (0.96, 2.5, 0.5), 0.0125)
    p = standing(c, weight=-1, elbowR=(-0.36, 1.5, 0.08), handR=(-0.46, 1.74, 0.24), elbowL=(0.34, 1.16, 0.0), handL=(0.4, 0.96, 0.18), kneeL=(0.15, 0.54, 0.16), footL=(0.18, 0.08, 0.1), head=(0.0, 1.66, 0.05))
    dressed(p, 81, 0.03, 1.12).arm("R", None, None, 0.96).arm("L", None, None, 0.96)
    # A mantle from her left shoulder across her and over her arm, and what of it the wind carries off behind.
    thrown(c, [(-0.19, 1.42, 0.02), (-0.04, 1.28, 0.17), (0.12, 1.14, 0.18), (0.26, 1.06, 0.08)], [(-0.24, 1.1, 0.08), (-0.14, 0.72, 0.22), (0.06, 0.5, 0.25), (0.3, 0.6, 0.12)], 82, 9)
    for i in range(15):
        t = i / 14
        c.line([(-0.16 + 0.32 * t, 1.42, -0.12), (-0.24 + 0.42 * t, 1.04, -0.24 - 0.025 * (i % 2)), (-0.38 + 0.54 * t, 0.58, -0.38 - 0.035 * (i % 2)), (-0.54 + 0.66 * t, 0.2 + 0.05 * np.sin(i * 0.9), -0.52 - 0.04 * np.sin(i * 1.5))], [0.04, 0.05, 0.05, 0.036], 0.03, 6)
    # The spear: a shaft to the ground, its point like a leaf.
    c.limb((-0.5, 0.0, 0.27), (-0.465, 2.16, 0.24), 0.021, 0.019, 0.006).ball((-0.462, 2.3, 0.238), (0.05, 0.15, 0.016), 0.01).hoop((-0.465, 2.13, 0.24), 0.026, 0.014, 0.006)
    # The shield stands on the ground beside her: a rim, rings of bosses, an owl on it.
    with c.within(rot(0.28), (0.46, 0.45, 0.2)):
        c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.42, np.abs(z - 0.07 + 0.42 * (x * x + y * y)) - 0.028) * 0.8, (-0.44, -0.44, -0.08), (0.44, 0.44, 0.14), 0.01)
        c.hoop((0, 0, 0.0), 0.41, 0.03, 0.01, rot(0, np.pi / 2))
        for k in range(18):
            a = k / 18 * TURN
            c.ball((np.cos(a) * 0.33, np.sin(a) * 0.33, 0.055), 0.018, 0.006)
        # The owl: a broad head with two tufts, round eyes in a veil of feathers, folded wings, claws on a bough.
        c.ball((0, -0.04, 0.1), (0.105, 0.17, 0.06), 0.015).ball((0, 0.13, 0.11), (0.115, 0.085, 0.06), 0.02)
        for s in (-1, 1):
            c.line([(0.06 * s, 0.18, 0.11), (0.125 * s, 0.25, 0.09)], [0.032, 0.008], 0.014, 2)
            c.hoop((0.05 * s, 0.13, 0.163), 0.042, 0.012, 0.006, rot(0, np.pi / 2)).ball((0.05 * s, 0.13, 0.163), 0.02, 0.004)
            c.line([(0.09 * s, 0.06, 0.13), (0.125 * s, -0.06, 0.12), (0.07 * s, -0.24, 0.085)], [0.034, 0.042, 0.012], 0.01, 5)
            c.line([(0.04 * s, -0.2, 0.11), (0.045 * s, -0.26, 0.11)], [0.018, 0.022], 0.006, 2)
        c.ball((0, 0.095, 0.175), (0.014, 0.032, 0.02), 0.004).line([(-0.2, -0.25, 0.09), (0.2, -0.27, 0.09)], [0.018, 0.018], 0.008, 2)
        for i in range(12):
            c.ball(((i % 3 - 1) * 0.04 + 0.02 * (i // 3 % 2), 0.02 - 0.05 * (i // 3), 0.155), (0.02, 0.022, 0.012), 0.005)
    p.face(-0.14, 0.02, hair=None, seed=83)
    bun(p, -0.14, 0.02, 84)
    # The helmet sits back on her hair: a bowl, a visor that is pushed up, a neck, its crest on a ridge.
    with c.within(rot(-0.14), p.j["head"] + (0, 0.02, -0.01)):
        c.ball((0, 0.085, -0.035), (0.135, 0.135, 0.165), 0.008)
        c.line([(-0.13, 0.07, 0.05), (-0.075, 0.1, 0.135), (0, 0.125, 0.172), (0.075, 0.1, 0.135), (0.13, 0.07, 0.05)], [0.018, 0.028, 0.034, 0.028, 0.018], 0.01, 6)
        c.line([(-0.13, 0.04, 0.02), (-0.13, -0.03, -0.09), (0, -0.06, -0.19), (0.13, -0.03, -0.09), (0.13, 0.04, 0.02)], [0.02, 0.026, 0.034, 0.026, 0.02], 0.014, 6)
        for s in (-1, 1):
            c.line([(x * s, y, z) for x, y, z in ((0.137, 0.08, 0.03), (0.15, 0.12, -0.02), (0.146, 0.1, -0.08), (0.145, 0.06, -0.06))], [0.014, 0.02, 0.016, 0.008], 0.006, 4)
        for i in range(19):
            a = 0.5 - 2.3 * i / 18
            o = V(0, np.cos(a), np.sin(a))
            c.line([(0, 0.07, -0.035) + o * 0.15, (0, 0.07, -0.035) + o * 0.24, (0, 0.07, -0.05) + o * 0.27 + V(0, -0.01, -0.02)], [0.02, 0.034, 0.018], 0.012, 3)
    c.put(lambda x, y, z: np.maximum(((np.abs(x - 0.1) / 0.56) ** 6 + (np.abs(z + 0.02) / 0.42) ** 6) ** (1 / 6) * 0.42 - 0.42, np.abs(y + 0.03) - 0.06) * 0.8, (-0.5, -0.1, -0.48), (0.7, 0.05, 0.44), 0.02)
    return c


def ground(c, wide, high):
    """The slab a panel is carved from, with a rim."""
    c.block((0, high / 2, -0.03), (wide, high / 2, 0.035), 0.004)
    for s in (-1, 1):
        c.block((s * (wide - 0.03), high / 2, 0.02), (0.03, high / 2, 0.05), 0.004)
    c.block((0, 0.03, 0.06), (wide, 0.03, 0.09), 0.004).block((0, high - 0.03, 0.02), (wide, 0.03, 0.05), 0.004)


def pintura():
    """A painter before a canvas, a woman who holds a mirror, a child with the colours. 1.96 wide, 1.9 high."""
    c = Clay((-1.0, -0.02, -0.08), (1.0, 1.94, 0.44), 0.0118)
    ground(c, 0.98, 1.9)
    with c.within(rot(0.9), (-0.12, 0.05, 0.08), 0.98):
        man(c, 91, 0.1, -0.04, 1, weight=1, elbowR=(-0.28, 1.22, 0.14), handR=(-0.06, 1.34, 0.4), elbowL=(0.3, 1.16, 0.04), handL=(0.16, 1.02, 0.28))
        c.limb((-0.08, 1.33, 0.36), (0.02, 1.4, 0.6), 0.01, 0.007, 0.004).ball((0.2, 1.02, 0.34), (0.13, 0.02, 0.1), 0.01)
    # The canvas on its stand.
    with c.within(rot(-0.5), (0.5, 0.96, 0.1)):
        c.block((0, 0.2, 0), (0.3, 0.38, 0.022), 0.004).block((0, 0.2, 0.024), (0.25, 0.33, 0.01), 0.004, cut=True)
        for s in (-1, 1):
            c.limb((0.24 * s, 0.56, -0.02), (0.34 * s, -0.9, 0.05), 0.022, 0.022, 0.006)
        c.ball((0.02, 0.24, 0.012), (0.1, 0.13, 0.02), 0.01).ball((0.02, 0.03, 0.012), (0.17, 0.09, 0.02), 0.02)
    with c.within(rot(0.35), (-0.68, 0.05, 0.02), 0.96):
        woman(c, 93, 0.3, weight=-1, elbowR=(-0.27, 1.14, 0.06), handR=(-0.2, 0.9, 0.2), elbowL=(0.3, 1.2, 0.1), handL=(0.18, 1.42, 0.24))
        c.hoop((0.18, 1.56, 0.26), 0.085, 0.016, 0.006, rot(0, np.pi / 2)).ball((0.18, 1.56, 0.25), (0.08, 0.08, 0.012), 0.004)
    child(c, (0.2, 0.06, 0.14), -0.3, (0.3, 0.1), 0.62, 95, False, elbowR=(-0.26, 0.9, 0.1), handR=(-0.12, 0.84, 0.28), elbowL=(0.26, 0.9, 0.1), handL=(0.12, 0.84, 0.28))
    c.ball((0.2, 0.6, 0.32), (0.13, 0.035, 0.07), 0.01)
    return c


def concierto():
    """A woman with a harp, one who dances with a veil, a man with a flute. 1.96 wide, 1.9 high."""
    c = Clay((-1.0, -0.02, -0.08), (1.0, 1.94, 0.46), 0.0118)
    ground(c, 0.98, 1.9)
    with c.within(rot(-0.1), (0.0, 0.05, 0.06), 0.97):
        p = dressed(standing(c, weight=-1, elbowR=(-0.34, 1.48, 0.06), handR=(-0.3, 1.74, 0.14), elbowL=(0.36, 1.2, 0.04), handL=(0.54, 1.12, 0.16), kneeL=(0.16, 0.56, 0.2), footL=(0.24, 0.16, 0.1)), 97, 0.03, 1.14)
        p.arm("R", 0.5, None, 0.94).arm("L", 0.5, None, 0.94).face(0.3, 0.08, hair=None, seed=98)
        bun(p, 0.3, 0.08, 99)
        c.line([(-0.3, 1.74, 0.16), (-0.1, 1.84, 0.1), (0.22, 1.76, 0.08), (0.46, 1.44, 0.14), (0.56, 1.1, 0.18), (0.6, 0.7, 0.14), (0.5, 0.44, 0.1)], [0.02, 0.04, 0.05, 0.045, 0.03, 0.045, 0.012], 0.015, 6)
    with c.within(rot(0.7), (-0.62, 0.05, 0.04), 0.94):
        woman(c, 101, 0.1, weight=1, elbowR=(-0.28, 1.14, 0.12), handR=(-0.06, 1.16, 0.36), elbowL=(0.3, 1.16, 0.12), handL=(0.16, 0.98, 0.38))
    c.line([(-0.66, 0.66, 0.34), (-0.34, 0.62, 0.34), (-0.26, 1.0, 0.33), (-0.32, 1.42, 0.3), (-0.5, 1.5, 0.3), (-0.68, 1.56, 0.3), (-0.72, 1.2, 0.33), (-0.66, 0.66, 0.34)], [0.035, 0.035, 0.028, 0.028, 0.03, 0.03, 0.026, 0.035], 0.01, 5)
    for i in range(6):
        t = (i + 0.5) / 6
        c.limb((-0.62 + 0.3 * t, 0.66, 0.34), (-0.64 + 0.3 * t, 1.5 - 0.06 * t, 0.31), 0.007, 0.007, 0.003)
    with c.within(rot(-0.8), (0.68, 0.05, 0.02), 0.95):
        man(c, 103, 0.05, 0.04, weight=1, elbowR=(-0.34, 1.26, 0.14), handR=(-0.12, 1.46, 0.24), elbowL=(0.32, 1.26, 0.14), handL=(0.02, 1.42, 0.36))
        c.limb((-0.1, 1.5, 0.16), (0.06, 1.38, 0.44), 0.014, 0.016, 0.005)
    return c


def escultura():
    """A man cuts a great head out of a block, a woman leans on a column with a plan, a child carries his tools. 1.96 wide, 1.9 high."""
    c = Clay((-1.0, -0.02, -0.08), (1.0, 1.94, 0.46), 0.0118)
    ground(c, 0.98, 1.9)
    with c.within(rot(-0.85), (0.16, 0.05, 0.08), 0.98):
        man(c, 105, -0.05, 0.1, 2, weight=-1, elbowR=(-0.38, 1.34, 0.04), handR=(-0.2, 1.56, 0.22), elbowL=(0.3, 1.16, 0.12), handL=(0.08, 1.16, 0.42))
        c.limb((-0.2, 1.52, 0.2), (-0.1, 1.72, 0.26), 0.014, 0.014, 0.005).ball((-0.08, 1.75, 0.27), (0.045, 0.045, 0.085), 0.01).limb((0.08, 1.2, 0.4), (0.02, 1.06, 0.56), 0.013, 0.009, 0.004)
    c.block((-0.5, 0.42, 0.14), (0.27, 0.38, 0.2), 0.02, rot(0.1)).ball((-0.5, 1.02, 0.18), (0.2, 0.26, 0.19), 0.05)
    with c.within(rot(0.4), (-0.48, 1.03, 0.2), 1.0):
        features(c, (0, 0, 0), 0.56)
    for i in range(11):
        a = (i - 5) * 0.34
        c.line([(-0.5 + np.sin(a) * 0.15, 1.17 + np.cos(a) * 0.08, 0.26), (-0.5 + np.sin(a) * 0.22, 1.08 + np.cos(a) * 0.2, 0.16), (-0.5 + np.sin(a) * 0.24, 0.96 + np.cos(a) * 0.16, 0.08)], [0.03, 0.04, 0.02], 0.014, 4)
    with c.within(rot(-0.3), (0.72, 0.05, 0.02), 0.95):
        woman(c, 107, -0.35, weight=1, elbowR=(-0.29, 1.16, 0.1), handR=(-0.16, 0.98, 0.3), elbowL=(0.28, 1.18, 0.04), handL=(0.14, 1.0, 0.28))
        c.limb((-0.24, 0.96, 0.32), (0.2, 0.99, 0.31), 0.034, 0.034, 0.01)
    child(c, (-0.12, 0.06, 0.2), 0.25, (-0.35, -0.1), 0.58, 109, False, elbowR=(-0.25, 0.88, 0.1), handR=(-0.1, 0.8, 0.27), elbowL=(0.25, 0.88, 0.1), handL=(0.12, 0.84, 0.26))
    return c


FIGURES = {"amores": (amores, 1.0, (5200, 1700, 520)), "telamon": (telamon, 1.0, (3600, 1200, 380)), "faja": (faja, 1.0, (3600, 1300, 420)), "corro": (corro, 1.0, (5200, 1700, 560)),
           "atenea": (atenea, 1.0, (11000, 4200, 1500)), "pintura": (pintura, 1.0, (9000, 3000, 900)), "concierto": (concierto, 1.0, (9000, 3000, 900)), "escultura": (escultura, 1.0, (9000, 3000, 900))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "circulo.bin.gz")
