"""What was carved for the palaces about the Plaza de Cibeles, shaped after photographs: the arms under their mantle and the winged women
beside them, urns, brackets with heads, scrolls of leaves, shells. In metres; what hangs on a wall has its back at z = 0.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/palaces.py          all, into public/models/palaces.bin.gz
  ... python tools/figures/palaces.py look mantle [urn ...]                                                          pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from cibeles import child, leaf, scroll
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


def shield(c, at, wide, high, deep=0.09, k=0.01, turn=None, rim=0.035):
    """A plain shield, square above and round below, a little hollow within its rim."""
    def f(x, y, z):
        w = wide * np.where(y > -high * 0.2, 1 + 0.06 * np.clip(y / high, 0, 1), np.sqrt(np.clip(1 - ((-high * 0.2 - y) / (high * 0.8)) ** 2, 0, 1)))
        edge = np.maximum(np.abs(x) - w, np.abs(y) - high)
        return np.maximum(np.abs(z) - deep - 0.05 * (1 - (x / wide) ** 2) - np.where(edge > -rim, 0.028, 0.0), edge) * 0.7
    with c.within(turn, at):
        c.put(f, (-wide * 1.1, -high * 1.04, -deep * 2), (wide * 1.1, high * 1.04, deep * 2.6), k)
    return c


def fruit(c, points, r, many, seed=0, k=0.012):
    """A garland: fruit and leaves close together along a line, thickest where `r` says."""
    q, w, dice = along(points, 10), None, np.random.default_rng(seed)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]) / 1.0
    for i in range(many):
        t = (i + 0.5) / many
        at = V(*[np.interp(t * d[-1], d, q[:, a]) for a in range(3)])
        w = np.interp(t, np.linspace(0, 1, len(r)), r)
        c.ball(at, w * 0.72, k)
        for j in range(3):
            a = dice.uniform(0, TURN)
            c.ball(at + V(np.cos(a) * w * 0.62, np.sin(a) * w * 0.62, w * 0.45 * dice.uniform(0.3, 1)), w * dice.uniform(0.36, 0.52), k * 0.5)
        a = dice.uniform(0, TURN)
        c.line([at + (0, 0, w * 0.3), at + V(np.cos(a) * w * 0.9, np.sin(a) * w * 0.9, w * 0.55), at + V(np.cos(a) * w * 1.35, np.sin(a) * w * 1.35, w * 0.25)], [w * 0.2, w * 0.24, w * 0.06], k * 0.5, 3)
    return c


def curls(c, at, r, thick, many, seed, up=0.1, k=0.012):
    """Leaves that roll over, set round a middle."""
    dice = np.random.default_rng(seed)
    for i in range(many):
        a = i / many * TURN + dice.uniform(-0.1, 0.1)
        o, side = V(np.cos(a) * r[0], np.sin(a) * r[1], 0), V(-np.sin(a), np.cos(a), 0) * thick * 1.6
        b = V(*at) + o
        c.line([b - o * 0.22 + (0, 0, 0.02), b + (0, 0, up), b + o * 0.2 + (0, 0, up * 0.9), b + o * 0.26 + (0, 0, up * 0.2)], [thick, thick * 1.25, thick, thick * 0.4], k, 4)
        for s in (-1, 1):
            c.line([b - o * 0.05 + (0, 0, up * 0.6), b + o * 0.06 + side * s + (0, 0, up * 0.75), b + o * 0.16 + side * s * 1.6 + (0, 0, up * 0.2)], [thick * 0.7, thick * 0.75, thick * 0.3], k * 0.7, 3)
    return c


def band():
    """What is carved between the two rows of windows: a crowned shield in a wreath, a smaller one on either side, garlands from one to the next. 3.3 wide, 2 high."""
    c = Clay((-1.78, -1.0, -0.12), (1.78, 1.36, 0.52), 0.0165)
    c.block((0, 0, -0.07), (1.66, 0.78, 0.045), 0.002).block((0, 0.86, -0.07), (0.4, 0.4, 0.045), 0.002)
    shield(c, (0, 0.04, 0.2), 0.33, 0.42, 0.07)
    curls(c, (0, 0.02, 0.05), (0.5, 0.58), 0.05, 13, 3, 0.16)
    fruit(c, [(-0.42, 0.42, 0.06), (-0.53, 0.0, 0.1), (-0.32, -0.45, 0.1), (0, -0.62, 0.13), (0.32, -0.45, 0.1), (0.53, 0.0, 0.1), (0.42, 0.42, 0.06)], [0.06, 0.1, 0.12, 0.1, 0.06], 17, 4)
    c.limb((0, 0.5, 0.08), (0, 0.78, 0.12), 0.2, 0.24, 0.03)
    crown(c, (0, 0.72, 0.14), 0.24, 0.46, 0.008)
    for s in (-1, 1):
        # A console over each post of the window, a head of leaves on it.
        c.block((0.7 * s, -0.7, 0.08), (0.12, 0.16, 0.12), 0.01).block((0.7 * s, -0.5, 0.1), (0.15, 0.04, 0.15), 0.01)
        for x in (-0.06, 0, 0.06):
            c.limb((0.7 * s + x, -0.84, 0.2), (0.7 * s + x, -0.58, 0.21), 0.018, 0.018, 0.006)
        c.line([(0.7 * s, -0.45, 0.08), (0.72 * s, 0.0, 0.13), (0.7 * s, 0.42, 0.09)], [0.1, 0.085, 0.1], 0.03, 5)
        fruit(c, [(0.7 * s, -0.4, 0.14), (0.73 * s, 0.0, 0.18), (0.7 * s, 0.4, 0.13)], [0.075, 0.09, 0.08], 6, 7 + s)
        scroll(c, (0.58 * s, 0.56, 0.08), 0.13, 0.045, None, 1.4, way=-s)
        scroll(c, (0.86 * s, 0.56, 0.08), 0.13, 0.045, None, 1.4, way=s)
        # Its neighbour.
        shield(c, (1.27 * s, 0.06, 0.14), 0.17, 0.25, 0.05, rim=0.028)
        curls(c, (1.27 * s, 0.04, 0.03), (0.28, 0.36), 0.036, 10, 5 + s, 0.11)
        for y0, y1, x0, x1, seed in ((0.42, 0.2, 0.0, 1.0, 1), (-0.36, -0.52, 0.0, 1.0, 2)):
            fruit(c, [(0.82 * s, y0, 0.06), (0.98 * s, y1 - 0.02, 0.12), (1.12 * s, y1 - 0.12, 0.08)], [0.05, 0.085, 0.05], 5, seed + 9)
        fruit(c, [(1.4 * s, -0.3, 0.05), (1.52 * s, -0.08, 0.08), (1.54 * s, 0.3, 0.06), (1.44 * s, 0.5, 0.05)], [0.05, 0.08, 0.075, 0.05], 7, 21)
        fruit(c, [(0.95 * s, -0.55, 0.06), (1.27 * s, -0.66, 0.1), (1.56 * s, -0.5, 0.06)], [0.05, 0.09, 0.05], 7, 31)
        c.line([(1.05 * s, 0.5, 0.05), (1.27 * s, 0.58, 0.1), (1.5 * s, 0.5, 0.05)], [0.05, 0.07, 0.05], 0.015, 5).ball((1.27 * s, 0.63, 0.1), (0.09, 0.1, 0.08), 0.02)
    return c


def escut():
    """One of the shields in the ring of the great arch: it leans out of a nest of oak leaves and rolled bands. 1.15 wide, 1.35 high."""
    c = Clay((-0.8, -0.85, -0.12), (0.8, 0.9, 0.55), 0.0125)
    c.ball((0, 0, -0.04), (0.5, 0.62, 0.12), 0.02)
    shield(c, (0, -0.02, 0.26), 0.25, 0.34, 0.06, turn=rot(0, 0.16))
    curls(c, (0, 0, 0.05), (0.44, 0.52), 0.052, 12, 11, 0.17)
    curls(c, (0, 0.02, 0.1), (0.32, 0.42), 0.04, 10, 12, 0.13)
    for s in (-1, 1):
        scroll(c, (0.33 * s, 0.45, 0.16), 0.15, 0.05, None, 1.4, way=s)
        scroll(c, (0.3 * s, -0.42, 0.14), 0.13, 0.045, None, 1.4, way=-s)
        c.line([(0.18 * s, 0.5, 0.14), (0.05 * s, 0.6, 0.2), (0, 0.66, 0.16)], [0.06, 0.07, 0.06], 0.015, 4)
        fruit(c, [(0.46 * s, 0.3, 0.1), (0.52 * s, 0.0, 0.14), (0.42 * s, -0.32, 0.1)], [0.07, 0.1, 0.07], 6, 14 + s)
    c.ball((0, 0.62, 0.18), (0.13, 0.12, 0.12), 0.03).ball((0, -0.56, 0.14), (0.1, 0.12, 0.09), 0.03)
    return c


def crest():
    """The head of a pier in the arcade: an open crown, a mask with wings spread along the arches, a shield between two volutes, fruit that hangs down the pier. Its shield at 0; 4.3 wide, 5 high."""
    c = Clay((-2.3, -2.55, -0.16), (2.3, 2.32, 0.92), 0.0265)
    c.block((0, -0.6, -0.1), (0.5, 1.9, 0.06), 0.004).block((0, 1.05, -0.1), (2.0, 0.22, 0.06), 0.004).block((0, 1.55, -0.1), (0.5, 0.62, 0.06), 0.004)
    # What it all rests on, thicker above.
    c.line([(0, -2.2, 0.02), (0, -1.2, 0.08), (0, 0, 0.16), (0, 0.9, 0.2), (0, 1.45, 0.24)], [0.26, 0.34, 0.4, 0.34, 0.36], 0.05, 5)
    shield(c, (0, -0.05, 0.56), 0.4, 0.56, 0.08, 0.012, rot(0, 0.06), 0.05)
    c.line([(-0.62, 0.5, 0.4), (0, 0.62, 0.62), (0.62, 0.5, 0.4)], [0.11, 0.14, 0.11], 0.03, 6)
    for s in (-1, 1):
        scroll(c, (0.78 * s, 0.4, 0.36), 0.3, 0.1, None, 1.6, 0.012, s)
        c.limb((0.78 * s, 0.4, 0.3), (0.72 * s, 0.4, -0.05), 0.2, 0.16, 0.03)
        fruit(c, [(0.62 * s, 0.05, 0.3), (0.62 * s, -0.4, 0.34), (0.46 * s, -0.8, 0.36), (0.2 * s, -1.0, 0.4)], [0.12, 0.15, 0.16, 0.12], 10, 40 + s, 0.02)
        for x, y0, y1, seed in ((0.42, -0.9, -1.9, 1), (0.16, -1.0, -2.35, 2)):
            fruit(c, [(x * s, y0, 0.32), (x * 0.95 * s, (y0 + y1) / 2, 0.3), (x * 0.8 * s, y1, 0.14)], [0.13, 0.12, 0.06], 8, 50 + seed, 0.02)
        # The wing: long feathers to the side, shorter ones over them.
        c.line([(0.2 * s, 0.98, 0.32), (0.8 * s, 1.3, 0.3), (1.5 * s, 1.34, 0.2), (2.1 * s, 1.24, 0.08)], [0.14, 0.12, 0.09, 0.04], 0.03, 6)
        for row, (reach, lift, wide) in enumerate(((0.52, 0.0, 0.07), (0.32, 0.05, 0.06), (0.18, 0.09, 0.05))):
            for i in range(15):
                t = (i + 0.5) / 15
                root = V((0.3 + 1.72 * t) * s, 1.0 + 0.34 * np.sin(min(t * 2.2, 1.6)) - 0.08 * t, 0.26 - 0.2 * t + lift)
                a = 0.35 + 0.75 * t
                way = V(np.sin(a) * s, -np.cos(a), -0.05)
                size = reach * (0.75 + 0.35 * np.sin(np.pi * t))
                c.line([root, root + way * size * 0.55 + (0, 0, 0.02), root + way * size], [wide * 0.8, wide, wide * 0.4], 0.008, 3)
    # The mask, with a helmet of leaves.
    c.ball((0, 1.0, 0.52), (0.2, 0.27, 0.2), 0.03).ball((0, 0.95, 0.72), (0.045, 0.09, 0.06), 0.02).ball((0, 0.78, 0.62), (0.1, 0.1, 0.09), 0.03)
    for s in (-1, 1):
        c.ball((0.08 * s, 1.04, 0.69), (0.035, 0.022, 0.025), 0.006).line([(0.02 * s, 1.09, 0.71), (0.09 * s, 1.12, 0.7), (0.17 * s, 1.07, 0.63)], 0.026, 0.01, 4)
        for i in range(5):
            c.line([(0.04 * s, 1.2, 0.6 - 0.05 * i), (0.2 * s, 1.18 - 0.04 * i, 0.56 - 0.06 * i), (0.3 * s, 1.0 - 0.07 * i, 0.44 - 0.05 * i), (0.26 * s, 0.82 - 0.05 * i, 0.4)], [0.05, 0.065, 0.06, 0.03], 0.015, 4)
    c.limb((0, 1.2, 0.4), (0, 1.5, 0.34), 0.3, 0.4, 0.04)
    crown(c, (0, 1.42, 0.34), 0.42, 0.78, 0.014)
    return c


def royal():
    """The arms of the realm under a closed crown, held by two eagles with folded wings: 2.3 wide, 3 high, its foot at 0."""
    c = Clay((-1.3, -0.04, -0.32), (1.3, 3.2, 0.86), 0.0195)
    c.block((0, 0.07, 0.1), (1.05, 0.08, 0.34), 0.01).block((0, 1.2, -0.12), (0.5, 1.1, 0.1), 0.02)

    def body(x, y, z):
        w = 0.6 * np.where(y > 0.95, 1, np.sqrt(np.clip(1 - ((0.95 - y) / 0.72) ** 2, 0, 1)))
        edge = np.maximum(np.maximum(np.abs(x) - w, y - 2.02), 0.23 - y)
        lines = (np.abs(x) < 0.02) | (np.abs(y - 1.5) < 0.02) | ((np.abs(y - 0.95) < 0.02))
        return np.maximum(np.abs(z - 0.32) - 0.13 - 0.12 * (1 - (x / 0.62) ** 2) - np.where(edge > -0.06, 0.05, 0) - np.where(lines, 0.02, 0), edge) * 0.7
    c.put(body, (-0.64, 0.2, 0.05), (0.64, 2.05, 0.68), 0.012)
    for x, y, kind in ((-0.3, 1.76, 0), (0.3, 1.76, 1), (-0.3, 1.24, 2), (0.3, 1.24, 3), (0, 0.62, 4)):
        z = 0.45 + 0.12 * (1 - (x / 0.62) ** 2)
        if kind == 0:
            c.block((x, y - 0.05, z), (0.13, 0.1, 0.035), 0.008)
            for d in (-0.1, 0, 0.1):
                c.block((x + d, y + 0.1, z), (0.032, 0.06, 0.035), 0.004)
        elif kind == 1:
            c.line([(x - 0.1, y - 0.15, z), (x + 0.02, y, z + 0.02), (x + 0.02, y + 0.14, z)], [0.036, 0.06, 0.05], 0.015).limb((x, y + 0.02, z), (x + 0.14, y + 0.07, z), 0.026, 0.018, 0.01).limb((x - 0.03, y - 0.06, z), (x + 0.12, y - 0.12, z), 0.026, 0.018, 0.01).line([(x - 0.08, y - 0.11, z), (x - 0.16, y, z), (x - 0.1, y + 0.1, z)], 0.018, 0.006)
        elif kind == 2:
            for d in (-0.15, -0.05, 0.05, 0.15):
                c.limb((x + d, y - 0.18, z), (x + d, y + 0.18, z), 0.027, 0.027, 0.006)
        elif kind == 3:
            c.hoop((x, y, z), 0.15, 0.025, 0.006, rot(0, 1.5708)).limb((x - 0.13, y - 0.13, z), (x + 0.13, y + 0.13, z), 0.024, 0.024, 0.006).limb((x + 0.13, y - 0.13, z), (x - 0.13, y + 0.13, z), 0.024, 0.024, 0.006)
        else:
            c.ball((x, y, z), (0.08, 0.1, 0.05), 0.01).ball((x, y + 0.12, z), 0.04, 0.01)
    c.limb((0, 1.95, 0.2), (0, 2.3, 0.26), 0.3, 0.42, 0.04)
    crown(c, (0, 2.22, 0.26), 0.42, 0.66, 0.012)
    for i in range(6):
        a = i / 6 * TURN
        c.line([(np.sin(a) * 0.46, 2.5, 0.26 + np.cos(a) * 0.46), (np.sin(a) * 0.4, 2.82, 0.26 + np.cos(a) * 0.4), (0, 2.88, 0.26)], [0.05, 0.05, 0.04], 0.012, 5)
    c.ball((0, 2.96, 0.26), 0.09, 0.012).limb((0, 3.02, 0.26), (0, 3.16, 0.26), 0.024, 0.02, 0.01).limb((-0.05, 3.1, 0.26), (0.05, 3.1, 0.26), 0.02, 0.02, 0.006)
    for s in (-1, 1):
        # The eagle: breast, neck, head turned outwards, a wing that hangs down beside it.
        c.line([(0.78 * s, 0.35, 0.16), (0.82 * s, 0.9, 0.24), (0.76 * s, 1.45, 0.26), (0.8 * s, 1.75, 0.3)], [0.16, 0.24, 0.2, 0.12], 0.04, 6).ball((0.84 * s, 1.88, 0.34), (0.13, 0.12, 0.13), 0.03)
        c.line([(0.92 * s, 1.9, 0.38), (1.04 * s, 1.87, 0.42), (1.07 * s, 1.78, 0.42)], [0.06, 0.045, 0.02], 0.012, 4).ball((0.9 * s, 1.93, 0.45), 0.025, 0.006)
        c.line([(0.72 * s, 0.4, 0.3), (0.7 * s, 0.22, 0.42), (0.62 * s, 0.17, 0.5)], [0.08, 0.055, 0.04], 0.015, 4)
        c.line([(0.8 * s, 1.5, 0.12), (1.02 * s, 1.75, 0.08), (1.14 * s, 1.5, 0.06), (1.1 * s, 1.1, 0.04)], [0.12, 0.12, 0.1, 0.07], 0.03, 5)
        for row, (n, size, lift, wide) in enumerate(((6, 1.15, 0.0, 0.055), (6, 0.72, 0.05, 0.05), (6, 0.4, 0.09, 0.045))):
            for i in range(n):
                t = i / (n - 1)
                root = V((0.8 + 0.36 * t) * s, 1.62 - 0.22 * abs(t - 0.5), 0.08 + lift)
                c.line([root, root + (0.03 * s, -size * 0.55, 0.03), root + (-0.03 * s, -size * (0.86 + 0.14 * np.sin(np.pi * t)), 0.0)], [wide * 0.8, wide, wide * 0.4], 0.008, 4)
        for i in range(16):
            y, a = 0.6 + 0.07 * i, i * 2.4
            c.ball(((0.8 + 0.1 * np.sin(a)) * s, y, 0.42 - 0.03 * abs(np.sin(a))), (0.06, 0.05, 0.03), 0.008)
    fruit(c, [(-0.62, 0.35, 0.36), (0, 0.2, 0.46), (0.62, 0.35, 0.36)], [0.07, 0.11, 0.07], 11, 60, 0.015)
    return c


def features(c, at, size, turn=None, open_=0.0):
    """A face as carvers cut it for high walls: brow, nose, lips and chin stand out strongly. Drawn for a head 1 high."""
    with c.within(turn, at, size):
        c.ball((0, 0, 0), (0.36, 0.5, 0.4), 0.02).ball((0, -0.26, 0.12), (0.22, 0.24, 0.24), 0.08).ball((0, -0.42, 0.24), (0.1, 0.08, 0.09), 0.05)
        c.line([(0, 0.12, 0.38), (0, -0.02, 0.46), (0, -0.1, 0.47)], [0.045, 0.05, 0.07], 0.02, 4)
        for s in (-1, 1):
            c.line([(0.03 * s, 0.13, 0.4), (0.15 * s, 0.17, 0.37), (0.28 * s, 0.08, 0.26)], [0.045, 0.05, 0.03], 0.03, 4)
            c.ball((0.15 * s, 0.05, 0.31), (0.09, 0.055, 0.06), 0.012).ball((0.2 * s, -0.12, 0.27), (0.12, 0.12, 0.1), 0.06)
            c.line([(0.0, -0.21 + 0.01 * open_, 0.405), (0.07 * s, -0.205, 0.39), (0.125 * s, -0.225, 0.34)], [0.03, 0.026, 0.012], 0.01, 4).line([(0.0, -0.275 - 0.03 * open_, 0.395), (0.06 * s, -0.27 - 0.02 * open_, 0.38), (0.115 * s, -0.235, 0.34)], [0.034, 0.03, 0.01], 0.01, 4)
    return c


def medusa():
    """The head on the corners of the bank's roof: a woman's face in a kerchief before a shell, garlands and rolled leaves about her neck. 2.2 wide, 2.1 high, its foot at 0."""
    c = Clay((-1.24, -0.04, -0.55), (1.24, 2.2, 0.95), 0.0155)
    c.block((0, 0.12, 0.0), (0.92, 0.12, 0.42), 0.01).ball((0, 0.5, 0.02), (0.66, 0.5, 0.36), 0.05)

    def fan(x, y, z):
        a, q = np.arctan2(x, y - 0.95), np.hypot(x, y - 0.95)
        rim = 1.03 + 0.07 * np.abs(np.cos(a * 4.5)) - 0.1 * np.clip(np.abs(a) - 1.1, 0, 1)
        on = -0.12 + 0.2 * np.clip(q, 0, 1.2) ** 2 - 0.06 * np.abs(np.sin(a * 4.5))
        return over(over(np.abs(z - on) - 0.07, q - rim, 0.03), np.abs(a) - 1.75, 0.03) * 0.55
    c.put(fan, (-1.18, 0.5, -0.45), (1.18, 2.12, 0.42), 0.015)
    features(c, (0, 1.05, 0.3), 0.98)
    for s in (-1, 1):
        # Hair in waves from the parting, the kerchief that is tied over the brow and falls beside the cheeks.
        for i in range(5):
            c.line([(0.02 * s, 1.5 - 0.03 * i, 0.58 - 0.08 * i), (0.24 * s, 1.46 - 0.05 * i, 0.52 - 0.09 * i), (0.4 * s, 1.24 - 0.05 * i, 0.4 - 0.07 * i), (0.44 * s, 0.96 - 0.04 * i, 0.32 - 0.05 * i)], [0.06, 0.075, 0.07, 0.04], 0.015, 5)
        c.line([(0.0, 1.62, 0.36), (0.34 * s, 1.54, 0.3), (0.55 * s, 1.24, 0.22), (0.56 * s, 0.9, 0.26), (0.68 * s, 0.62, 0.3)], [0.1, 0.12, 0.11, 0.1, 0.07], 0.03, 6)
        c.line([(0.5 * s, 1.0, 0.3), (0.66 * s, 0.8, 0.34), (0.86 * s, 0.7, 0.3), (0.98 * s, 0.52, 0.16)], [0.06, 0.1, 0.1, 0.05], 0.02, 5)
        scroll(c, (0.84 * s, 0.44, 0.3), 0.23, 0.075, None, 1.5, 0.012, s)
        fruit(c, [(0.62 * s, 0.6, 0.36), (0.4 * s, 0.38, 0.52), (0.12 * s, 0.26, 0.58)], [0.09, 0.12, 0.13], 7, 70 + s, 0.015)
        c.line([(0.5 * s, 0.25, 0.3), (0.76 * s, 0.17, 0.4), (1.02 * s, 0.24, 0.24)], [0.08, 0.1, 0.05], 0.02, 5)
    c.ball((0, 1.66, 0.4), (0.13, 0.12, 0.1), 0.02)
    return c


def medallion(man=False):
    """A head in a round frame, on the granite beside the doors: 1.5 across, its middle at 0."""
    c = Clay((-0.8, -0.8, -0.08), (0.8, 0.8, 0.55), 0.0115)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.72, np.abs(z) - 0.04 - 0.05 * np.clip((np.hypot(x, y) - 0.5) * 6, 0, 1)), (-0.76, -0.76, -0.06), (0.76, 0.76, 0.14), 0.005)
    c.hoop((0, 0, 0.07), 0.68, 0.055, 0.008, rot(0, 1.5708)).hoop((0, 0, 0.07), 0.57, 0.026, 0.008, rot(0, 1.5708))
    features(c, (0, 0.02, 0.17), 0.74)
    for s in (-1, 1):
        for i in range(5):
            a = 0.25 + 0.42 * i
            c.line([(np.sin(a) * 0.16 * s, 0.06 + np.cos(a) * 0.32, 0.36 - 0.04 * i), (np.sin(a) * 0.34 * s, 0.05 + np.cos(a) * 0.42, 0.24), (np.sin(a + 0.3) * 0.42 * s, 0.03 + np.cos(a + 0.3) * 0.43, 0.1)], [0.05, 0.065, 0.035], 0.012, 4)
        if man:
            for i in range(5):
                x = 0.03 + 0.055 * i
                c.line([(x * s, -0.2 + 0.03 * i, 0.4 - 0.03 * i), (x * 1.15 * s, -0.36 + 0.02 * i, 0.36 - 0.04 * i), (x * 0.8 * s, -0.5 + 0.03 * i, 0.27 - 0.03 * i)], [0.03, 0.045, 0.02], 0.01, 4)
        else:
            # The wings on her cap.
            for i in range(4):
                c.line([(0.2 * s, 0.33, 0.24), ((0.34 + 0.02 * i) * s, 0.42 - 0.035 * i, 0.22), ((0.5 - 0.01 * i) * s, 0.4 - 0.075 * i, 0.12)], [0.03, 0.035, 0.015], 0.008, 4)
    return c


def pillar():
    """The panel on the piers of the bank: a staff with two snakes between rolled leaves, over it a head with a winged cap before a shell and sheaves of leaves. 1.5 wide, 8.6 high, its foot at 0."""
    c = Clay((-0.8, -0.06, -0.09), (0.8, 8.7, 0.46), 0.0205)
    c.block((0, 4.32, -0.07), (0.7, 4.32, 0.016), 0.002).block((0, 2.55, -0.05), (0.74, 2.55, 0.035), 0.002).block((0, 7.05, -0.05), (0.74, 1.6, 0.035), 0.002)
    c.line([(0, 0.15, 0.08), (0, 4.3, 0.09)], [0.085, 0.07], 0.02, 2).ball((0, 0.2, 0.08), (0.17, 0.13, 0.11), 0.03).ball((0, 4.62, 0.12), (0.17, 0.2, 0.13), 0.03).block((0, 4.36, 0.09), (0.2, 0.05, 0.1), 0.01)
    for s in (-1, 1):
        # The snakes cross the staff four times.
        t = np.linspace(0, 1, 34)
        c.line(np.stack([s * np.sin(t * np.pi * 4) * (0.16 + 0.2 * t), 0.7 + 3.3 * t, 0.12 + 0.06 * np.cos(t * np.pi * 4) * s], 1), np.interp(t, (0, 0.3, 0.9, 1), (0.03, 0.07, 0.075, 0.05)), 0.012, 2)
        c.ball((0.1 * s, 4.08, 0.2), (0.09, 0.07, 0.07), 0.02)
        for y, r, way in ((0.62, 0.36, -1), (1.55, 0.3, 1), (2.5, 0.31, -1), (3.42, 0.28, 1)):
            scroll(c, (0.42 * s, y, 0.07), r * 0.86, 0.066, None, 1.55, 0.012, s * way)
            c.ball((0.42 * s, y, 0.12), 0.08, 0.012)
            for a in (0.4, 1.5, 2.6):
                b = a * way
                c.line([(0.42 * s + np.cos(b) * r * 0.7 * s, y + np.sin(b) * r * 0.7, 0.06), (0.42 * s + np.cos(b + 0.25) * r * 1.05 * s, y + np.sin(b + 0.25) * r * 1.08, 0.13), (np.clip(0.42 + np.cos(b + 0.6) * r * 1.2, 0.1, 0.7) * s, y + np.sin(b + 0.6) * r * 1.25, 0.06)], [0.055, 0.075, 0.03], 0.012, 4)
        leaf(c, (0.05 * s, 4.0, 0.08), (0.55 * s, 1, 0), (0, 0, 1), 0.95, 0.22, 0.012, 4, 0.05, 0.4)
        leaf(c, (0.08 * s, 4.55, 0.08), (0.9 * s, 0.5, 0), (0, 0, 1), 0.62, 0.2, 0.012, 3, 0.05, 0.4)
        leaf(c, (0.05 * s, 0.12, 0.06), (1.0 * s, 0.12, 0), (0, 0, 1), 0.62, 0.14, 0.012, 3, 0.045, 0.4)
    # The head on its scroll of parchment.
    c.block((0, 5.62, 0.02), (0.55, 0.12, 0.12), 0.02)
    for s in (-1, 1):
        scroll(c, (0.58 * s, 5.72, 0.08), 0.15, 0.06, None, 1.4, 0.012, s)
        for i in range(5):
            c.line([(0.24 * s, 6.55 - 0.06 * i, 0.24), ((0.44 + 0.02 * i) * s, 6.74 - 0.09 * i, 0.2), ((0.66 - 0.02 * i) * s, 6.68 - 0.17 * i, 0.08)], [0.05, 0.06, 0.03], 0.012, 4)
            c.line([(0.1 * s, 6.52, 0.34 - 0.03 * i), (0.28 * s, 6.4 - 0.05 * i, 0.3 - 0.04 * i), (0.33 * s, 6.1 - 0.04 * i, 0.2), (0.28 * s, 5.85, 0.14)], [0.045, 0.06, 0.055, 0.03], 0.012, 4)
        # Sheaves over it, tied in the middle.
        for i in range(6):
            a = 0.18 + 0.23 * i
            c.line([(0.05 * s, 7.12, 0.1), (np.sin(a) * 0.45 * s, 7.12 + np.cos(a) * 0.62, 0.2), (np.sin(a + 0.2) * 0.72 * s, 7.12 + np.cos(a + 0.2) * 1.12, 0.06)], [0.05, 0.09, 0.035], 0.015, 5)
        c.line([(0.2 * s, 7.0, 0.12), (0.45 * s, 7.06, 0.18), (0.66 * s, 6.94, 0.08)], [0.07, 0.085, 0.03], 0.015, 5)
    c.ball((0, 7.12, 0.14), (0.17, 0.13, 0.18), 0.02)
    features(c, (0, 6.2, 0.14), 0.82)
    return c


def maid():
    """One of the stone women before the upper loggias: a robe with a girdle, a cloak over one arm, a capital on her head. 2.35 high."""
    p = Person(low=(-0.5, -0.06, -0.42), high=(0.5, 2.36, 0.46), elbowR=(-0.27, 1.16, 0.06), handR=(-0.06, 1.24, 0.22), elbowL=(0.27, 1.13, 0.0), handL=(0.24, 0.88, 0.12), kneeL=(0.11, 0.5, 0.08))
    c = p.c
    p.body(full=0.95)
    p.robe(1.4, 0.04, ((0, 0.16), (0.2, 0.17), (0.38, 0.15), (0.55, 0.2), (1, 0.27)), ((0, 0.12), (0.2, 0.14), (0.38, 0.12), (0.55, 0.16), (1, 0.21)), 11, 19)
    bodice(p, 5, 0.025, 1.4)
    p.arm("R", 1.0, ((0.5, 0.2, 0.6), (0.6, 0.6, 0)), 0.95).arm("L", 1.0, ((0, -1, 0.1), (0.4, 0, 0.6)), 0.95)
    c.hoop((0, 1.08, 0.0), 0.165, 0.024, 0.01, None, 0.82)
    # The cloak: over the shoulder, across the hips, folds that hang from the arm.
    for i in range(6):
        t = i / 5
        c.line([(0.2 + 0.03 * t, 1.42, -0.04), (0.12 - 0.04 * t, 1.2 - 0.03 * t, 0.17), (-0.05, 0.98 - 0.09 * t, 0.2), (-0.22, 0.86 - 0.16 * t, 0.1)], [0.022, 0.032, 0.034, 0.024], 0.012, 5)
        c.line([(0.24 + 0.02 * i, 0.95, 0.1 - 0.03 * i), (0.27 + 0.016 * i, 0.6, 0.12 - 0.035 * i), (0.25 + 0.016 * i, 0.2, 0.1 - 0.03 * i)], [0.026, 0.032, 0.022], 0.012, 4)
    p.face(0.12, 0.05, hair=None, seed=9)
    bun(p, 0.12, 0.05, seed=9)
    top = p.j["head"][1]
    c.block((0, top + 0.21, 0.0), (0.12, 0.035, 0.12), 0.01).block((0, top + 0.27, 0.0), (0.2, 0.03, 0.2), 0.006).ball((0, top + 0.17, 0), (0.13, 0.05, 0.13), 0.02)
    c.block((0, 0.0, 0.02), (0.33, 0.05, 0.28), 0.004)
    return c


def genius(to=1):
    """A winged child that sits by the clock on a rolled leaf and leans on its rim; to: on which side of it."""
    c, r = Clay((-1.75, -0.05, -0.5), (0.72, 2.15, 0.85), 0.0155), np.random.default_rng(12)
    child(c, r, (-0.35, 0.18, 0.12), 0.45, dict(pelvis=(0, 0.5, 0), waist=(0.01, 0.65, 0.03), chest=(0.03, 0.83, 0.04), neck=(0.05, 0.97, 0.04), head=(0.08, 1.16, 0.06), hipR=(-0.105, 0.48, 0.02), hipL=(0.105, 0.48, 0.02), kneeR=(-0.2, 0.46, 0.34), footR=(-0.3, 0.1, 0.36), kneeL=(0.16, 0.42, 0.36), footL=(0.12, 0.06, 0.42),
                                                shoulderR=(-0.14, 0.92, 0.08), shoulderL=(0.2, 0.94, 0.0), elbowR=(-0.32, 0.72, 0.16), handR=(-0.24, 0.52, 0.32), elbowL=(0.42, 1.06, 0.06), handL=(0.62, 1.26, 0.1)), (0.2, -0.12), 1.24)
    wing(c, (-0.42, 1.2, -0.08), rot(-0.25), 1.05, 4)
    c.limb((-0.34, 1.16, 0.1), (-0.44, 1.2, -0.08), 0.09, 0.055, 0.03)
    # What it sits on: a great leaf that rolls up at its outer end, fruit and cloth over it.
    c.block((-0.35, 0.14, 0.05), (0.95, 0.12, 0.34), 0.02).block((-0.35, 0.46, -0.02), (0.36, 0.26, 0.26), 0.05)
    c.line([(0.4, 0.3, 0.1), (-0.2, 0.42, 0.18), (-0.85, 0.34, 0.16), (-1.35, 0.42, 0.1)], [0.17, 0.2, 0.18, 0.13], 0.04, 6)
    scroll(c, (-1.32, 0.62, 0.1), 0.32, 0.11, None, 1.5, 0.015, -1)
    fruit(c, [(-0.95, 0.52, 0.3), (-0.5, 0.36, 0.5), (0.0, 0.3, 0.52), (0.4, 0.42, 0.36)], [0.1, 0.13, 0.13, 0.1], 11, 80, 0.015)
    for i in range(5):
        c.line([(-0.75 + 0.03 * i, 0.62, 0.0), (-0.62 + 0.05 * i, 0.72, 0.34), (-0.5 + 0.07 * i, 0.4, 0.55), (-0.52 + 0.08 * i, 0.12, 0.5)], [0.03, 0.045, 0.04, 0.02], 0.015, 5)
    if to < 0:
        c.d = c.d[::-1].copy()
        c.low = V(-(c.low[0] + (c.d.shape[0] - 1) * c.cell), c.low[1], c.low[2])
        c.axes[0] = -c.axes[0][::-1]
    return c


def wealth():
    """The arms over the middle of the bank: an oval shield in rolled leaves under a crown, two horns of plenty that pour out fruit to both sides. 8.6 wide, 5.2 high, its foot at 0."""
    c = Clay((-4.5, -0.05, -0.6), (4.5, 5.35, 1.15), 0.0365)
    c.block((0, 0.16, 0.0), (4.2, 0.16, 0.46), 0.02).block((0, 1.9, -0.18), (1.5, 1.7, 0.2), 0.08)
    c.ball((0, 2.15, 0.2), (1.02, 1.36, 0.36), 0.04)
    c.hoop((0, 2.15, 0.34), 1.1, 0.13, 0.02, rot(0, 1.5708), 1.28)
    # Quarters: castle, lion, bars, chains.
    for x in (-0.012, 0.012):
        c.line([(x, 0.95, 0.44), (x, 2.15, 0.585), (x, 3.35, 0.44)], 0.035, 0.01, 6)
    c.line([(-0.92, 2.15, 0.36), (0, 2.15, 0.585), (0.92, 2.15, 0.36)], 0.035, 0.01, 6)
    c.block((-0.42, 2.62, 0.5), (0.2, 0.16, 0.05), 0.02)
    for d in (-0.15, 0, 0.15):
        c.block((-0.42 + d, 2.86, 0.48), (0.05, 0.1, 0.05), 0.01)
    c.line([(0.3, 2.42, 0.5), (0.46, 2.66, 0.52), (0.42, 2.92, 0.48)], [0.06, 0.1, 0.09], 0.03).limb((0.44, 2.7, 0.52), (0.64, 2.78, 0.46), 0.045, 0.03, 0.02).limb((0.38, 2.55, 0.52), (0.6, 2.45, 0.46), 0.045, 0.03, 0.02)
    for d in (-0.24, -0.08, 0.08, 0.24):
        c.limb((-0.4 + d, 1.45, 0.48), (-0.4 + d, 1.95, 0.52), 0.045, 0.045, 0.012)
    c.hoop((0.42, 1.68, 0.48), 0.24, 0.04, 0.01, rot(0, 1.5708)).limb((0.22, 1.48, 0.47), (0.62, 1.88, 0.47), 0.036, 0.036, 0.01).limb((0.62, 1.48, 0.47), (0.22, 1.88, 0.47), 0.036, 0.036, 0.01)
    c.limb((0, 3.35, 0.1), (0, 3.9, 0.12), 0.6, 0.8, 0.06)
    crown(c, (0, 3.78, 0.14), 0.8, 1.15, 0.022)
    for i in range(6):
        a = i / 6 * TURN
        c.line([(np.sin(a) * 0.84, 4.25, 0.14 + np.cos(a) * 0.84), (np.sin(a) * 0.76, 4.78, 0.14 + np.cos(a) * 0.76), (0, 4.92, 0.14)], [0.09, 0.1, 0.07], 0.02, 5)
    c.ball((0, 5.06, 0.14), 0.16, 0.02)
    for s in (-1, 1):
        # Rolled leaves about the shield.
        scroll(c, (1.32 * s, 3.18, 0.3), 0.46, 0.16, None, 1.5, 0.025, -s)
        scroll(c, (1.34 * s, 1.0, 0.36), 0.42, 0.15, None, 1.5, 0.025, s)
        c.line([(1.12 * s, 2.9, 0.34), (1.5 * s, 2.5, 0.5), (1.5 * s, 1.8, 0.5), (1.15 * s, 1.35, 0.4)], [0.16, 0.22, 0.22, 0.16], 0.04, 6)
        fruit(c, [(1.0 * s, 3.55, 0.3), (1.66 * s, 2.6, 0.5), (1.6 * s, 1.5, 0.55), (0.95 * s, 0.7, 0.62), (0.1 * s, 0.52, 0.66)], [0.17, 0.25, 0.28, 0.26, 0.22], 18, 90 + s, 0.03)
        # The horn: from its mouth beside the shield it winds outwards and ends in a volute.
        c.line([(1.75 * s, 1.75, 0.3), (2.2 * s, 1.2, 0.4), (2.75 * s, 0.9, 0.36), (3.3 * s, 1.05, 0.26), (3.62 * s, 1.5, 0.18)], [0.5, 0.42, 0.33, 0.24, 0.15], 0.04, 8)
        for t in range(6):
            q = t / 5
            c.hoop((np.interp(q, (0, 0.5, 1), (1.95, 2.6, 3.3)) * s, np.interp(q, (0, 0.5, 1), (1.5, 0.97, 1.05)), 0.34), np.interp(q, (0, 1), (0.47, 0.25)), 0.05, 0.02, rot(0, 0, 0.9 * s * (1 - q)))
        scroll(c, (3.72 * s, 0.78, 0.22), 0.5, 0.17, None, 1.6, 0.025, s)
        fruit(c, [(1.7 * s, 2.2, 0.42), (2.1 * s, 2.0, 0.55), (2.5 * s, 1.6, 0.55), (2.95 * s, 1.5, 0.45)], [0.26, 0.3, 0.26, 0.17], 12, 100 + s, 0.03)
        fruit(c, [(1.2 * s, 0.5, 0.55), (2.0 * s, 0.5, 0.62), (2.8 * s, 0.45, 0.52), (3.3 * s, 0.4, 0.4)], [0.2, 0.23, 0.2, 0.13], 13, 110 + s, 0.03)
        for x, y, a in ((1.95, 2.55, 0.5), (2.45, 2.25, 0.9), (2.95, 1.9, 1.2), (3.45, 0.45, 1.6)):
            leaf(c, (x * s, y - 0.25, 0.25), (np.sin(a) * s, np.cos(a), 0), (0, 0, 1), 0.75, 0.22, 0.02, 3, 0.07, 0.5)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "mantle": (mantle, 1.0, (36000, 12000, 3200)), "victory_a": (victory, 1.9, (24000, 7000, 1600)), "victory_b": (lambda: victory(-1), 1.9, (24000, 7000, 1600)), "urn": (urn, 1.0, (7000, 2000, 500)),
    "bracket": (bracket, 1.0, (10000, 3200, 1300)), "scrolls": (scrolls, 1.0, (9000, 3000, 1100)), "shell": (shell, 1.0, (8000, 3700, 1600)), "cartouche": (cartouche, 1.0, (8000, 2200, 400)),
    "band": (band, 1.0, (18000, 6000, 2200)), "escut": (escut, 1.0, (10000, 3600, 1500)), "crest": (crest, 1.0, (24000, 9000, 3600)), "royal": (royal, 1.0, (26000, 9000, 3400)),
    "medusa": (medusa, 1.0, (11000, 4000, 1500)), "medal_a": (medallion, 1.0, (6500, 2400, 900)), "medal_b": (lambda: medallion(True), 1.0, (6500, 2400, 900)), "pillar": (pillar, 1.0, (18000, 7000, 3000)), "maid": (maid, 1.0, (10000, 3400, 1200)),
    "genius_a": (genius, 1.0, (12000, 4000, 1500)), "genius_b": (lambda: genius(-1), 1.0, (12000, 4000, 1500)), "wealth": (wealth, 1.0, (24000, 9000, 3400)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "palaces.bin.gz")
