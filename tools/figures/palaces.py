"""What was carved for the palaces about the Plaza de Cibeles, shaped after photographs: the arms under their mantle and the winged women
beside them, urns, brackets with heads, scrolls of leaves, shells. In metres; what hangs on a wall has its back at z = 0.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/palaces.py          all, into public/models/palaces.bin.gz
  ... python tools/figures/palaces.py look mantle [urn ...]                                                          pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from cibeles import leaf, scroll
from clay import Clay, along, rot, steps
from espana import Person, V, bodice, bun, hanging, over, skirt
from person import TURN


def crown(c, at, r, high, k=0.01):
    """A coronet: a ring set with pearls, leaves on it, and a pearl on a stalk between every two."""
    with c.within(None, at):
        c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x, z) - r * (1 + 0.25 * y / high)) - r * 0.07, np.abs(y - high * 0.13) - high * 0.13) * 0.9, (-1.2 * r, 0, -1.2 * r), (1.2 * r, high * 0.28, 1.2 * r), k)
        for y in (0.02, 0.26):
            c.hoop((0, high * y, 0), r * (1.01 + 0.25 * y), r * 0.09, k)
        for i in range(24):
            a = i / 24 * TURN
            c.ball((np.sin(a) * r * 1.08, high * 0.14, np.cos(a) * r * 1.08), r * 0.07, k * 0.5)
        for i in range(16):
            a = i / 16 * TURN
            o, up = V(np.sin(a), 0, np.cos(a)), V(0, 1, 0)
            side = np.cross(up, o)
            root = o * r * 1.06 + up * high * 0.26
            if i % 2:
                c.limb(root, root + up * high * 0.24 + o * r * 0.12, r * 0.05, r * 0.045, k).ball(root + up * high * 0.32 + o * r * 0.15, r * 0.16, k * 0.5)
                continue
            top = root + up * high * 0.56 + o * r * 0.32
            c.line([root, root + up * high * 0.3 + o * r * 0.12, top], [r * 0.1, r * 0.09, r * 0.12], k)
            for s in (-1, 1):
                for t, wide in ((0.42, 0.3), (0.72, 0.26)):
                    b = root * (1 - t) + top * t
                    c.line([b, b + side * s * r * wide * 0.7 + up * high * 0.05, b + side * s * r * wide + o * r * 0.1 - up * high * 0.03], [r * 0.09, r * 0.1, r * 0.06], k, 4)
            c.ball(top + up * high * 0.04 + o * r * 0.05, r * 0.13, k)
    return c


def mantle():
    """The arms of the house: a mantle falls from a crown, is knotted at both shoulders and hangs down in heavy folds about a quartered shield."""
    c, r = Clay((-2.0, -0.12, -0.5), (2.0, 5.62, 0.98), 0.0265), np.random.default_rng(6)
    half = ((-0.1, 0.75), (0.35, 1.0), (1.0, 1.22), (2.0, 1.28), (3.0, 1.36), (3.6, 1.42), (3.9, 1.1), (4.15, 0.62), (4.5, 0.4))
    # The cloth behind: a fan of folds from the crown, upright ones lower down.
    def cloth(x, y, z):
        a, low = np.arctan2(x, 5.1 - y), np.clip((3.6 - y) / 0.8, 0, 1)
        fan, hang = np.abs(np.sin(a * 10 + 0.5)) ** 0.8, np.abs(np.sin(x * 9 + 0.5 * np.sin(y * 1.7) + 1)) ** 0.8
        on = 0.05 - 0.12 * np.clip(np.abs(x) - 0.4, 0, 1) + (0.15 * fan * (1 - low) + 0.13 * hang * low * np.clip((np.abs(x) - 0.55) * 3, 0, 1)) + 0.2 * np.clip((y - 3.5), 0, 1)
        return over(np.abs(z - on) - 0.05, np.abs(x) - steps(y, half) - 0.03 * np.sin(y * 7 + x), 0.05) * 0.62
    c.put(cloth, (-1.6, -0.1, -0.35), (1.6, 4.45, 0.55), 0.04)
    crown(c, (0, 4.42, 0.12), 0.43, 1.12)
    c.limb((0, 4.0, 0.1), (0, 4.5, 0.12), 0.5, 0.36, 0.1)
    for s in (-1, 1):
        # From the crown to the knot a thick edge turned over, the knot, a rope about it, what is bound below it like a bell, and long folds.
        for i in range(4):
            c.line([(0.3 * s, 4.3 - 0.06 * i, 0.32), (0.72 * s, 3.92 - 0.1 * i, 0.36 + 0.03 * i), (1.22 * s, 3.72 - 0.05 * i, 0.3 + 0.05 * i)], [0.06, 0.085, 0.07], 0.035, 5)
        c.ball((1.36 * s, 3.78, 0.22), (0.36, 0.3, 0.34), 0.06)
        for i in range(9):
            a = i / 9 * TURN
            c.line([(1.36 * s + np.cos(a) * 0.1, 3.52, 0.22 + np.sin(a) * 0.1), (1.36 * s + np.cos(a) * 0.37, 3.72 + 0.05 * np.sin(3 * a), 0.22 + np.sin(a) * 0.35), (1.36 * s + np.cos(a) * 0.15, 4.04, 0.22 + np.sin(a) * 0.14)], [0.05, 0.085, 0.05], 0.03, 5)
        c.hoop((1.36 * s, 3.47, 0.23), 0.23, 0.045, 0.01).hoop((1.36 * s, 3.39, 0.23), 0.24, 0.045, 0.01)
        c.put(lambda x, y, z, s=s: np.maximum(np.hypot(x - 1.36 * s, z - 0.23) - steps(y, ((2.6, 0.36), (2.72, 0.35), (3.1, 0.29), (3.4, 0.23))) - 0.03 * np.cos(np.arctan2(x - 1.36 * s, z - 0.23) * 9), np.abs(y - 3.0) - 0.42) * 0.7, (1.36 * s - 0.45, 2.55, -0.2), (1.36 * s + 0.45, 3.45, 0.7), 0.02)
        c.hoop((1.36 * s, 2.66, 0.23), 0.36, 0.035, 0.012)
        for i in range(8):
            u, w = 0.98 + 0.115 * i, r.uniform(0.8, 1.25)
            deep = 0.18 + 0.2 * np.sin(i / 7 * np.pi) + 0.07 * (i % 2)
            c.line([(u * s, 2.72, deep), ((u - 0.04) * s, 1.9, deep + 0.05), ((u - 0.1 + 0.03 * r.normal()) * s, 1.1, deep + 0.04), ((u * 0.86 - 0.06 + 0.05 * r.normal()) * s, 0.25 + 0.05 * i, deep - 0.02)], np.array([0.06, 0.09, 0.105, 0.085]) * w, 0.035, 6)
        # The cloth turned outwards along the edge.
        c.line([(1.62 * s, 2.7, 0.2), (1.76 * s, 2.2, 0.26), (1.55 * s, 1.75, 0.34), (1.68 * s, 1.3, 0.24), (1.42 * s, 0.85, 0.3)], [0.05, 0.1, 0.09, 0.09, 0.04], 0.03, 6)
        # A lion that holds the shield.
        c.line([(0.93 * s, 0.95, 0.26), (0.98 * s, 1.4, 0.34), (0.9 * s, 2.0, 0.36), (0.95 * s, 2.45, 0.34)], [0.15, 0.17, 0.19, 0.15], 0.05, 6).ball((0.95 * s, 2.62, 0.42), (0.17, 0.19, 0.17), 0.04).ball((0.88 * s, 2.58, 0.56), (0.09, 0.075, 0.09), 0.03)
        for i in range(12):
            a = i / 12 * TURN
            c.ball((0.95 * s + np.cos(a) * 0.17, 2.6 + np.sin(a) * 0.2, 0.36), (0.075, 0.075, 0.07), 0.02)
        c.line([(0.9 * s, 2.15, 0.42), (0.78 * s, 2.3, 0.55), (0.66 * s, 2.36, 0.52)], 0.07, 0.02).line([(0.9 * s, 1.85, 0.46), (0.76 * s, 1.75, 0.56), (0.66 * s, 1.72, 0.5)], 0.07, 0.02).line([(0.95 * s, 1.1, 0.36), (0.86 * s, 0.85, 0.5), (0.98 * s, 0.6, 0.44)], [0.12, 0.09, 0.075], 0.03)
        # Chain of the order, a ribbon under it.
        for i in range(13):
            t = i / 12
            c.ball((np.sin((1 - t) * 1.65) * 0.86 * s, 1.35 - np.cos((1 - t) * 1.65) * 0.68, 0.44 + 0.03 * (i % 2)), 0.062 + 0.02 * (i % 2), 0.01)
        c.line([(0.05 * s, 0.32, 0.46), (0.42 * s, 0.4, 0.5), (0.8 * s, 0.3, 0.46), (1.1 * s, 0.42, 0.4), (1.28 * s, 0.24, 0.32)], [0.08, 0.095, 0.085, 0.09, 0.04], 0.02, 5)
    # Swags of the cloth under the shield.
    for i in range(5):
        c.line([(-1.0 + 0.05 * i, 0.75 - 0.05 * i, 0.2), (0, 0.42 - 0.12 * i, 0.32), (1.0 - 0.05 * i, 0.75 - 0.05 * i, 0.2)], [0.05, 0.085, 0.05], 0.04, 7)
    c.ball((0, 0.56, 0.5), (0.12, 0.14, 0.07), 0.01)

    def body(x, y, z):
        wide = 0.7 * np.where(y > 1.35, 1, np.sqrt(np.clip(1 - ((1.35 - y) / 0.62) ** 2, 0, 1)) * 0.45 + 0.55 * (y > 0.9))
        edge = np.maximum(np.maximum(np.abs(x) - wide, y - 3.02), 0.86 - y)
        lines = (np.abs(np.abs(x) - 0.24) < 0.018) | (np.abs(y - 2.5) < 0.018) | (np.abs(y - 1.98) < 0.018) | (np.abs(y - 1.46) < 0.018)
        bulge = 0.12 * (1 - (x / 0.75) ** 2)
        return np.maximum(np.abs(z - 0.3) - 0.14 - bulge - np.where(edge > -0.07, 0.05, 0.0) - np.where(lines, 0.022, 0), edge) * 0.7
    c.put(body, (-0.74, 0.84, 0.1), (0.74, 3.05, 0.66), 0.015)
    for i, x in enumerate((-0.46, 0.0, 0.46)):
        for j, y in enumerate((2.76, 2.24, 1.72, 1.2)):
            z, kind = 0.45 + 0.12 * (1 - (x / 0.75) ** 2), (i + 2 * j) % 4
            if kind == 0:
                c.block((x, y - 0.03, z), (0.1, 0.09, 0.03), 0.008)
                for d in (-0.08, 0, 0.08):
                    c.block((x + d, y + 0.09, z), (0.024, 0.05, 0.03), 0.004)
            elif kind == 1:
                for d in (-0.1, -0.035, 0.03, 0.095):
                    c.limb((x + d, y - 0.16, z), (x + d, y + 0.16, z), 0.022, 0.022, 0.006)
            elif kind == 2:
                c.line([(x - 0.08, y - 0.13, z), (x + 0.02, y, z + 0.02), (x + 0.02, y + 0.13, z)], [0.03, 0.05, 0.045], 0.015).limb((x, y + 0.02, z), (x + 0.11, y + 0.06, z), 0.022, 0.016, 0.01).limb((x - 0.03, y - 0.06, z), (x + 0.09, y - 0.1, z), 0.022, 0.016, 0.01).line([(x - 0.07, y - 0.1, z), (x - 0.13, y, z), (x - 0.09, y + 0.09, z)], 0.015, 0.006)
            else:
                c.limb((x - 0.12, y - 0.13, z), (x + 0.12, y + 0.13, z), 0.026, 0.026, 0.006)
                for d in (-1, 1):
                    c.ball((x + 0.08 * d, y - 0.08 * d, z), 0.045, 0.01)
    # A helmet with its plume on the shield.
    c.ball((0, 3.25, 0.42), (0.17, 0.22, 0.18), 0.02).block((0, 3.24, 0.6), (0.1, 0.012, 0.03), 0.004).block((0, 3.31, 0.59), (0.1, 0.012, 0.03), 0.004)
    crown(c, (0, 3.42, 0.4), 0.15, 0.32, 0.008)
    for i in range(6):
        for s in (-1, 1):
            c.line([(0.1 * s, 3.42 - 0.03 * i, 0.34), ((0.35 + 0.05 * (i % 3)) * s, 3.5 - 0.09 * i, 0.38), ((0.5 + 0.04 * (i % 2)) * s, 3.34 - 0.1 * i, 0.42)], [0.04, 0.06, 0.035], 0.012, 5)
    return c


def wing(c, root, turn, long, seed=1):
    """A wing that spreads to -x and up from its root: a bone, short feathers over long ones."""
    r = np.random.default_rng(seed)
    with c.within(turn, root, long):
        edge = along([(0.02, 0, 0), (-0.13, 0.2, -0.01), (-0.36, 0.33, -0.02), (-0.66, 0.36, -0.03), (-0.95, 0.38, -0.05)], 8)
        c.line(edge[::4], [0.055, 0.052, 0.042, 0.034, 0.028, 0.022, 0.018, 0.013, 0.008][:len(edge[::4])], 0.02, 3)
        for reach, many, lift, wide in ((1.0, 17, 0.0, 0.036), (0.62, 15, 0.016, 0.034), (0.36, 13, 0.03, 0.032)):
            for i in range(many):
                t = (i + 0.4) / many
                at = edge[min(int(t * (len(edge) - 1)), len(edge) - 1)]
                a = np.interp(t, (0, 0.5, 1), (0.25, 0.62, 1.42)) + 0.03 * r.normal()
                size = reach * np.interp(t, (0, 0.35, 0.8, 1), (0.34, 0.44, 0.56, 0.34))
                way = V(-np.sin(a), -np.cos(a), 0)
                c.ball(at + way * size * 0.5 + (0, 0, lift), (wide, size * 0.52, 0.013), 0.006, rot(0, 0, -a) @ rot(0.22))
    return c


def victory(to=1):
    """A winged woman sits by the arms and lays both hands on the mantle; to: 1 looks at it, -1 out over the square. Drawn for somebody 1.8 metres tall."""
    j = dict(pelvis=(0, 0.55, 0), waist=(0.015, 0.71, 0.02), chest=(0.045, 0.93, 0.03), neck=(0.07, 1.095, 0.04), head=(0.1, 1.255, 0.07), hipR=(-0.1, 0.53, 0.03), hipL=(0.1, 0.53, 0.03), kneeR=(-0.17, 0.53, 0.44), kneeL=(0.13, 0.62, 0.42),
             footR=(-0.2, 0.05, 0.4), footL=(0.1, 0.1, 0.5), shoulderR=(-0.13, 1.03, 0.09), shoulderL=(0.25, 1.05, -0.02), elbowR=(0.02, 0.83, 0.3), elbowL=(0.46, 0.93, 0.06), handR=(0.3, 0.9, 0.34), handL=(0.66, 1.06, 0.12))
    p = Person(cell=0.0125, low=(-1.6, -0.06, -0.62), high=(0.82, 1.75, 0.82), **j)
    c = p.c
    p.body(full=0.92)
    bodice(p, 4 + to, 0.022, 1.02)
    skirt(p, 0.0, 9 + to, 0.9, 17)
    p.arm("R", None, ((0.6, -0.3, 0.6), (0.9, 0.3, 0.1)), 0.86).arm("L", None, ((0.3, -0.2, 0.8), (0.9, 0.3, 0.1)), 0.86)
    for q in "RL":
        c.limb(p.j["hand" + q], p.j["hand" + q] * 0.84 + p.j["elbow" + q] * 0.16, 0.028, 0.026, 0.02)
    hanging(c, -1, -0.1, 0.34, 0.66, 0.05, 0.08, 3, 0.215, 0.026)
    # The strap over one shoulder, a girdle.
    c.line([(-0.13, 1.06, 0.1), (0.0, 1.0, 0.18), (0.1, 0.86, 0.17)], [0.026, 0.03, 0.022], 0.012, 4)
    way = (0.75, 0.22, 0) if to > 0 else (-0.45, 0.12, 0)
    p.face(*way, hair=None, seed=3 + to, size=1.04)
    bun(p, *way[:2], seed=5)
    # What she sits on: a block, a scroll that runs down along the parapet.
    c.block((0, 0.24, -0.06), (0.24, 0.26, 0.26), 0.02)
    wing(c, (-0.02, 0.98, -0.12), rot(-0.35), 1.42, 2)
    wing(c, (0.05, 0.96, -0.16), rot(0.12, 0, -0.24), 1.3, 7)
    if to < 0:
        c.d = c.d[::-1].copy()
        c.low = V(-(c.low[0] + (c.d.shape[0] - 1) * c.cell), c.low[1], c.low[2])
        c.axes[0] = -c.axes[0][::-1]
    return c


def urn():
    """A lidded urn between two handles that end in heads; 1.65 high."""
    c = Clay((-0.62, -0.02, -0.46), (0.62, 1.72, 0.46), 0.0125)
    line = ((0, 0.27), (0.07, 0.27), (0.1, 0.2), (0.16, 0.13), (0.24, 0.1), (0.29, 0.15), (0.33, 0.14), (0.4, 0.24), (0.55, 0.35), (0.7, 0.4), (0.8, 0.42), (0.85, 0.44), (0.9, 0.42), (0.95, 0.34), (1.02, 0.29), (1.08, 0.32), (1.12, 0.36), (1.17, 0.34), (1.22, 0.24), (1.3, 0.17), (1.36, 0.1), (1.42, 0.11), (1.5, 0.14), (1.58, 0.09), (1.66, 0.0))
    c.put(lambda x, y, z: np.maximum((np.hypot(x, z) - steps(y, line) - 0.022 * np.abs(np.cos(np.arctan2(x, z) * 9)) * np.clip(1 - np.abs(y - 0.5) / 0.2, 0, 1)) * 0.75, np.abs(y - 0.83) - 0.84), (-0.48, 0, -0.46), (0.48, 1.68, 0.46), 0.006)
    c.block((0, 0.03, 0), (0.27, 0.035, 0.27), 0.004)
    for y, w in ((0.84, 0.44), (1.13, 0.355)):
        c.hoop((0, y, 0), w, 0.02, 0.006)
    for s in (-1, 1):
        c.line([(0.33 * s, 1.0, 0), (0.46 * s, 1.12, 0), (0.56 * s, 1.0, 0), (0.54 * s, 0.82, 0), (0.42 * s, 0.68, 0)], [0.04, 0.05, 0.05, 0.045, 0.035], 0.012, 6)
        c.ball((0.42 * s, 0.7, 0), (0.09, 0.11, 0.1), 0.02).ball((0.5 * s, 1.1, 0), 0.07, 0.015)
        # Garlands from handle to handle, before and behind.
        for z in (-1, 1):
            for i in range(9):
                t = i / 8
                a = (t - 0.5) * 2.5
                c.ball((np.sin(a) * 0.43, 0.76 - 0.13 * np.cos((t - 0.5) * np.pi), np.cos(a) * 0.42 * z), 0.05, 0.012)
    return c


def bracket():
    """What the balcony rests on: a slab, a scroll, the head of a woman under it, leaves and fruit that hang from her neck. Its top at y = 0."""
    c = Clay((-0.34, -1.62, -0.05), (0.34, 0.02, 0.98), 0.0105)
    side = lambda y: steps(y, ((-1.6, 0.12), (-1.45, 0.16), (-1.2, 0.2), (-0.8, 0.3), (-0.45, 0.46), (-0.22, 0.72), (-0.1, 0.84), (0, 0.86)))
    c.put(lambda x, y, z: over(over(z - side(y), np.abs(x) - 0.2 + 0.03 * np.clip(-0.6 - y, 0, 1), 0.02), np.abs(y + 0.76) - 0.76, 0.01) * 0.7, (-0.22, -1.54, -0.05), (0.22, 0, 0.9), 0.01)
    c.block((0, -0.06, 0.45), (0.29, 0.055, 0.5), 0.006).block((0, -0.15, 0.42), (0.25, 0.035, 0.46), 0.006)
    for s in (-1, 1):
        for x in (0.1, 0.16):
            c.line([(x * s, -0.2, 0.8), (x * s, -0.42, 0.52), (x * s, -0.8, 0.32), (x * s, -1.3, 0.2)], 0.018, 0.008, 5)
        scroll(c, (0.2 * s, -0.3, 0.66), 0.12, 0.028, rot(1.5708), 1.4)
        scroll(c, (0.19 * s, -1.42, 0.12), 0.1, 0.026, rot(1.5708), 1.3)
    p = Person()
    p.c, p.j["head"] = c, V(0, -0.46, 0.62)
    p.face(0, 0.12, hair=None, seed=2, size=1.5)
    c.limb((0, -0.72, 0.5), (0, -0.52, 0.58), 0.09, 0.085, 0.03)
    with c.within(rot(0, 0.12), (0, -0.46, 0.62), 1.5):
        for s in (-1, 1):
            for i in range(6):
                c.line([(0.01 * s, 0.12 - 0.012 * i, 0.06 - 0.03 * i), (0.075 * s, 0.09 - 0.02 * i, 0.05 - 0.03 * i), (0.1 * s, 0.0 - 0.015 * i, 0.01 - 0.01 * i), (0.095 * s, -0.1, -0.01)], [0.016, 0.02, 0.02, 0.012], 0.008, 4)
        c.line([(-0.1, 0.03, 0.0), (0, 0.13, 0.05), (0.1, 0.03, 0.0)], 0.018, 0.008, 6)
    # A swag under her chin, fruit in a row down the front.
    c.line([(-0.2, -0.62, 0.42), (-0.1, -0.82, 0.5), (0, -0.88, 0.52), (0.1, -0.82, 0.5), (0.2, -0.62, 0.42)], [0.03, 0.05, 0.06, 0.05, 0.03], 0.015, 5)
    for i in range(9):
        y = -0.94 - 0.055 * i
        w = 0.09 * (1 - i / 11)
        for s in (-1, 1):
            c.ball((w * s * 0.8, y, side(y) + 0.03), (0.05, 0.04, 0.045), 0.008, rot(0, 0, 0.6 * s))
        c.ball((0, y + 0.02, side(y) + 0.06), 0.04, 0.008)
    return c


def scrolls():
    """A panel of leaves in low relief, 2.4 long and 0.5 high: from a flower in its middle they roll away to both sides, thrice."""
    c = Clay((-1.24, -0.28, -0.03), (1.24, 0.28, 0.11), 0.0085)
    c.block((0, 0, -0.012), (1.2, 0.245, 0.014), 0.001)
    for s in (-1, 1):
        for i, (x, r, way) in enumerate(((0.36, 0.17, 1), (0.72, 0.15, -1), (1.02, 0.12, 1))):
            t = np.linspace(0, 1.55, 18)
            a = np.pi * (1.0 if s > 0 else 0.0) + way * s * -1 * t * TURN + (0.6 * way * s)
            q = r * (1 - 0.8 * t / 1.55)
            c.line(np.stack([x * s + np.cos(a) * q, np.sin(a) * q, 0.02 + 0.014 * t], 1), np.linspace(0.03, 0.016, 18), 0.006, 1)
            c.ball((x * s, 0, 0.045), 0.038, 0.006)
            for k in range(5):
                b = k / 5 * TURN
                c.ball((x * s + np.cos(b) * 0.055, np.sin(b) * 0.055, 0.03), (0.036, 0.022, 0.02), 0.005, rot(0, 0, -b))
            # Fingers of leaves that fill the corners.
            for k, (u, v) in enumerate(((-0.11, 0.19), (0.12, 0.18), (-0.12, -0.18), (0.1, -0.19))):
                b = np.arctan2(v, u)
                for d in (-0.5, 0, 0.5):
                    c.line([(x * s + u * 0.8, v * 0.8, 0.02), (x * s + u * 0.8 + 0.09 * np.cos(b + d + k), np.clip(v * 0.8 + 0.09 * np.sin(b + d + k), -0.225, 0.225), 0.028)], [0.022, 0.009], 0.008, 2)
        c.line([(0.06 * s, -0.02, 0.02), (0.16 * s, 0.1, 0.03), (0.3 * s, 0.18, 0.03)], [0.026, 0.03, 0.024], 0.008).line([(0.06 * s, -0.04, 0.02), (0.14 * s, -0.16, 0.03), (0.26 * s, -0.2, 0.03)], [0.026, 0.028, 0.014], 0.008)
    for i in range(8):
        b = i / 8 * TURN
        c.ball((np.cos(b) * 0.065, np.sin(b) * 0.065, 0.035), (0.05, 0.028, 0.026), 0.006, rot(0, 0, -b))
    c.ball((0, 0, 0.06), 0.04, 0.006)
    return c


def shell():
    """A shell between rolled leaves, as it sits in a pediment: 1.5 wide, 0.9 high, its foot at y = 0."""
    c = Clay((-0.88, -0.16, -0.12), (0.88, 0.95, 0.4), 0.0105)
    c.block((0, 0.14, -0.045), (0.8, 0.24, 0.03), 0.002)

    def rays(x, y, z):
        a, q = np.arctan2(x, y - 0.16), np.hypot(x, y - 0.16)
        rim = 0.62 + 0.03 * np.cos(a * 11)
        on = 0.03 + 0.42 * np.clip(q / 0.62, 0, 1) ** 2.2 - 0.035 * np.abs(np.sin(a * 5.5)) * np.clip(q * 3, 0, 1)
        return over(over(np.maximum(z - on - 0.035, -z - 0.05), q - rim, 0.02), np.abs(a) - 1.35, 0.02) * 0.6
    c.put(rays, (-0.68, 0.0, -0.05), (0.68, 0.86, 0.5), 0.01)
    c.ball((0, 0.16, 0.12), (0.15, 0.12, 0.12), 0.02)
    for s in (-1, 1):
        scroll(c, (0.27 * s, 0.1, 0.06), 0.13, 0.05, None, 1.5, way=s)
        c.line([(0.3 * s, 0.22, 0.05), (0.52 * s, 0.24, 0.07), (0.72 * s, 0.1, 0.04), (0.78 * s, 0.0, 0.0)], [0.06, 0.085, 0.065, 0.025], 0.015, 5)
        for i in range(4):
            c.line([((0.38 + 0.1 * i) * s, 0.2 - 0.03 * i, 0.06), ((0.42 + 0.11 * i) * s, 0.33 - 0.07 * i, 0.1), ((0.5 + 0.11 * i) * s, 0.36 - 0.09 * i, 0.07)], [0.035, 0.045, 0.018], 0.01, 4)
            c.line([((0.34 + 0.1 * i) * s, 0.1, 0.05), ((0.42 + 0.1 * i) * s, -0.02, 0.07), ((0.5 + 0.1 * i) * s, -0.05, 0.03)], [0.035, 0.04, 0.015], 0.01, 4)
    c.line([(-0.16, -0.02, 0.05), (0, -0.07, 0.08), (0.16, -0.02, 0.05)], [0.045, 0.06, 0.045], 0.015)
    return c


def cartouche():
    """An oval shield in a frame of scrolls and leaves, over the windows of the round middle: 1.9 wide, 1.0 high, its middle at 0."""
    c = Clay((-1.08, -0.6, -0.12), (1.08, 0.64, 0.28), 0.0105)
    c.block((0, 0, -0.06), (0.95, 0.5, 0.022), 0.002)
    with c.within(None, (0, 0, -0.06)):
        c.ball((0, 0, 0.05), (0.42, 0.3, 0.15), 0.01)
        c.hoop((0, 0, 0.1), 0.42, 0.045, 0.01, rot(0, 1.5708), 0.76).hoop((0, 0, 0.08), 0.53, 0.028, 0.01, rot(0, 1.5708), 0.76)
        # Two letters wound into each other.
        c.line([(-0.12, 0.13, 0.17), (-0.02, 0.02, 0.215), (0.12, -0.12, 0.17)], 0.018, 0.006, 5).line([(0.12, 0.13, 0.17), (0.02, 0.0, 0.215), (-0.12, -0.12, 0.17)], 0.018, 0.006, 5).line([(-0.2, 0.06, 0.16), (0, 0.17, 0.18), (0.2, 0.06, 0.16)], 0.014, 0.006, 5)
        for s in (-1, 1):
            c.line([(0.3 * s, 0.44, 0.08), (0.62 * s, 0.4, 0.13), (0.74 * s, 0.16, 0.13), (0.66 * s, -0.12, 0.1)], [0.05, 0.075, 0.06, 0.035], 0.015, 6)
            scroll(c, (0.76 * s, 0.32, 0.12), 0.14, 0.045, None, 1.4, way=-s)
            scroll(c, (0.62 * s, -0.24, 0.1), 0.12, 0.04, None, 1.4, way=s)
            c.limb((0.54 * s, -0.38, 0.08), (0.54 * s, -0.38, 0.0), 0.035, 0.035, 0.02)
            c.line([(0.7 * s, -0.3, 0.08), (0.86 * s, -0.34, 0.12), (0.98 * s, -0.46, 0.08)], [0.05, 0.065, 0.02], 0.012, 4)
            for i in range(4):
                c.line([((0.12 + 0.1 * i) * s, 0.4, 0.1), ((0.14 + 0.13 * i) * s, 0.5, 0.13), ((0.2 + 0.14 * i) * s, 0.56 - 0.03 * i, 0.1)], [0.035, 0.045, 0.02], 0.01, 4)
                c.line([((0.1 + 0.12 * i) * s, -0.42 + 0.02 * i, 0.08), ((0.12 + 0.14 * i) * s, -0.5 + 0.02 * i, 0.11), ((0.2 + 0.14 * i) * s, -0.52 + 0.03 * i, 0.08)], [0.035, 0.04, 0.015], 0.01, 4)
        c.ball((0, 0.5, 0.12), (0.1, 0.1, 0.09), 0.02).ball((0, -0.46, 0.1), (0.08, 0.07, 0.07), 0.02)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "mantle": (mantle, 1.0, (36000, 12000, 3200)), "victory_a": (victory, 1.9, (24000, 7000, 1600)), "victory_b": (lambda: victory(-1), 1.9, (24000, 7000, 1600)), "urn": (urn, 1.0, (7000, 2000, 500)),
    "bracket": (bracket, 1.0, (10000, 3200, 1300)), "scrolls": (scrolls, 1.0, (9000, 3000, 1100)), "shell": (shell, 1.0, (8000, 3700, 1600)), "cartouche": (cartouche, 1.0, (8000, 2200, 400)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "palaces.bin.gz")
