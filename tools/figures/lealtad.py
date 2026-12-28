"""The figures on the memorial of the second of May, shaped after photographs of the real ones: Patriotism, Virtue, Valour and Constancy about the
foot of the obelisk, the medal with its laurels over the sarcophagus, the wreaths on the other gables.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/lealtad.py        all, into public/models/lealtad.bin.gz
  ... python tools/figures/lealtad.py look patria [virtud ...]                                                     pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot, steps
from espana import V
from museo import crowned, dressed, goddess, thrown
from oriente import sword
from palaces import fruit
from person import TURN, Person


def folded(c, s, root, long=1.0, seed=1):
    """A wing laid down along the back: its bend stands over the shoulder, the long feathers reach to the knee; s: on which side."""
    r = np.random.default_rng(seed)
    with c.within(rot(0.5 * s, 0.06, -0.1 * s), root, long):
        edge = along([(0.02 * s, -0.14, 0.0), (0.05 * s, 0.1, 0.0), (0.15 * s, 0.24, 0.0), (0.27 * s, 0.2, -0.01), (0.33 * s, 0.02, -0.02)], 6)
        c.line(edge[::3], np.interp(np.linspace(0, 1, len(edge[::3])), (0, 0.5, 1), (0.05, 0.062, 0.03)), 0.02, 3)
        for reach, many, lift, wide in ((0.86, 9, 0.0, 0.034), (0.5, 10, 0.02, 0.036), (0.27, 10, 0.038, 0.034), (0.13, 9, 0.052, 0.03)):
            for i in range(many):
                t = (i + 0.5) / many
                at = edge[int((0.12 + 0.86 * t) * (len(edge) - 1))]
                a = np.interp(t, (0, 1), (-0.05, 0.1)) * s + 0.02 * r.normal()
                size = reach * np.interp(t, (0, 0.55, 1), (0.72, 1.0, 0.8))
                c.ball(at + V(np.sin(a), -np.cos(a), 0) * size * 0.5 + (0, 0, lift), (wide, size * 0.54, 0.014), 0.007, rot(0, 0, a) @ rot(-0.2 * s))


def flames(c, at, r, high, many, seed, k=0.008):
    """Tongues of fire about a middle, or hair that stands up like them."""
    dice = np.random.default_rng(seed)
    for i in range(many):
        a = i * 2.4
        o = V(np.sin(a), 0, np.cos(a)) * r * np.sqrt((i + 0.3) / many)
        h = high * (1.15 - 0.75 * i / many) * dice.uniform(0.85, 1.1)
        bend = V(np.cos(a), 0, -np.sin(a)) * r * 0.35
        c.line([V(*at) + o, V(*at) + o * 1.1 + bend + (0, h * 0.45, 0), V(*at) + o * 0.75 - bend * 0.6 + (0, h * 0.8, 0), V(*at) + o * 0.5 + (0, h, 0)], np.array([0.4, 0.42, 0.24, 0.06]) * r, k, 4)


def tunic(p, seed, hem=0.62, neck=1.42):
    """A short tunic of thin cloth with a girdle."""
    p.robe(neck, hem, ((0, 0.172), (0.38, 0.146), (0.45, 0.16), (1, 0.225)), ((0, 0.125), (0.38, 0.115), (0.45, 0.13), (1, 0.185)), seed, 21, (0.0, 0.012, 0.028, 0.045, 0.05))
    p.c.hoop((p.j["waist"][0], 1.09, 0.0), 0.15, 0.014, 0.008, oval=0.8)
    p.pull((0.7, 0.6, 0), 0.05, 0.008, seed=seed)


def plinth(p, left=-0.38, right=0.38):
    p.c.block(((left + right) / 2, -0.045, 0.02), ((right - left) / 2, 0.06, 0.29), 0.012)
    return p.c


def pillar(c, x, z, profile):
    """A small round altar, turned after a table of (height, how far from its axis)."""
    top, wide = profile[-1][0], max(r for _, r in profile) + 0.02
    c.put(lambda u, y, w: np.maximum(np.hypot(u - x, w - z) - steps(y, profile), np.maximum(-y, y - top)) * 0.8, (x - wide, -0.02, z - wide), (x + wide, top + 0.01, z + wide), 0.006)


def outline(points):
    """How far a place in the plane is from the edge of an outline, less than nothing within it."""
    q = np.asarray(points, float)

    def f(x, y):
        best, odd = np.full(np.broadcast(x, y).shape, 9.0), np.zeros(np.broadcast(x, y).shape, bool)
        for a, b in zip(q, np.roll(q, -1, 0)):
            e, w = b - a, (x - a[0], y - a[1])
            t = np.clip((w[0] * e[0] + w[1] * e[1]) / (e @ e), 0, 1)
            best = np.minimum(best, np.hypot(w[0] - e[0] * t, w[1] - e[1] * t))
            if a[1] != b[1]:
                odd ^= ((a[1] > y) != (b[1] > y)) & (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])
        return np.where(odd, -best, best)
    return f


def patria():
    """Patriotism: a winged youth in a short tunic with fire on his brow, the left hand on his heart, a broken sword in the right; an altar with garlands beside him."""
    p = Person(low=(-0.66, -0.12, -0.5), high=(0.62, 2.12, 0.44), weight=1, head=(-0.012, 1.68, 0.035), shoulderR=(-0.19, 1.44, 0), shoulderL=(0.19, 1.43, 0.0), elbowR=(-0.31, 1.2, 0.0), handR=(-0.33, 0.97, 0.14), elbowL=(0.32, 1.22, 0.07), handL=(0.07, 1.33, 0.18))
    c = p.c
    p.body(True, 0.96).leg("R").leg("L")
    tunic(p, 13)
    p.arm("R").arm("L", None, ((-0.2, 0.1, -1), (-1, 0.25, 0.1)), 0.95)
    # A cloak from the left shoulder down behind him.
    thrown(c, [(0.1, 1.46, -0.1), (0.2, 1.1, -0.17), (0.2, 0.7, -0.17), (0.17, 0.2, -0.13)], [(-0.12, 1.46, -0.1), (-0.06, 1.1, -0.19), (-0.07, 0.7, -0.2), (-0.08, 0.16, -0.16)], 4, 7, 0.04, (0, 0, -1))
    c.line([(0.2, 1.45, 0.03), (0.1, 1.33, 0.13), (-0.04, 1.2, 0.145), (-0.14, 1.12, 0.09)], [0.028, 0.026, 0.024, 0.02], 0.012, 5)
    folded(c, -1, (-0.11, 1.36, -0.14), 1.06, 3)
    folded(c, 1, (0.11, 1.36, -0.14), 1.06, 5)
    sword(c, (-0.335, 0.965, 0.16), (-0.5, 1.13, 0.37))
    p.face(-0.35, 0.06, hair="curls", seed=8)
    with c.within(rot(-0.35, 0.0), p.j["head"]):
        flames(c, (0, 0.1, -0.01), 0.062, 0.25, 13, 2)
        for i in range(18):
            a = i / 18 * TURN
            q = V(np.sin(a) * 0.094, 0.095, np.cos(a) * 0.102 - 0.012)
            c.line([q, q + V(np.cos(a) * 0.02, 0.03, -np.sin(a) * 0.02), q + V(np.cos(a) * 0.03, 0.055, -np.sin(a) * 0.03)], [0.012, 0.014, 0.004], 0.005, 3)
    # The altar: a round stump with flowers in heavy bunches.
    pillar(c, -0.36, -0.06, ((0.0, 0.115), (0.05, 0.115), (0.08, 0.09), (0.66, 0.08), (0.7, 0.105), (0.76, 0.115), (0.8, 0.09)))
    fruit(c, [(-0.4, 0.66, 0.03), (-0.42, 0.42, 0.06), (-0.38, 0.2, 0.04)], [0.05, 0.075, 0.05], 8, 4, 0.006)
    return plinth(p, -0.49, 0.36)


def virtud():
    """Virtue: a woman in a long dress and cloak, crowned with leaves, the right hand on a round shield with a sun, a short sword in the left."""
    p = goddess(weight=-1, elbowR=(-0.27, 1.14, -0.02), handR=(-0.31, 0.92, 0.12), elbowL=(0.27, 1.16, -0.02), handL=(0.33, 0.97, 0.17))
    p.c = Clay((-0.62, -0.12, -0.4), (0.6, 2.06, 0.48), 0.0088)
    dressed(p, 23).arm("R", None, ((0, -1, 0.1), (-0.2, 0, 1)), 0.92).arm("L", None, None, 0.92)
    thrown(p.c, [(0.22, 1.44, 0.0), (0.05, 1.3, 0.17), (-0.1, 1.12, 0.19), (-0.23, 1.02, 0.12), (-0.26, 0.98, -0.04)], [(0.27, 1.3, -0.06), (0.25, 0.98, 0.17), (0.1, 0.62, 0.27), (-0.12, 0.44, 0.27), (-0.28, 0.42, 0.02)], 5, 10)
    c = p.c
    sword(c, (0.335, 0.965, 0.19), (0.46, 1.2, 0.36))
    with c.within(rot(-0.95, -0.14), (-0.36, 0.46, 0.13)):
        c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.44, np.abs(z + 0.35 * (x * x + y * y)) - 0.016 - 0.012 * (np.hypot(x, y) > 0.385) - 0.012 * np.clip(1 - np.abs(np.sin(np.arctan2(y, x) * 5)) * np.hypot(x, y) / 0.035, 0, 1) * (np.hypot(x, y) < 0.33)) * 0.8, (-0.45, -0.45, -0.12), (0.45, 0.45, 0.06), 0.004)
        c.ball((0, 0, 0.0), (0.08, 0.08, 0.045), 0.006)
    crowned(p, 0.0, 0.03, 13, "leaves")
    return plinth(p)


def valor():
    """Valour: a bearded man in a tunic with a lion's skin over his shoulder, his hand on a club, a helmet at his feet."""
    p = Person(low=(-0.62, -0.12, -0.46), high=(0.62, 2.04, 0.5), weight=-1, elbowR=(-0.31, 1.17, -0.02), handR=(-0.38, 0.93, 0.13), elbowL=(0.31, 1.19, 0.02), handL=(0.17, 1.07, 0.2), head=(0.0, 1.67, 0.04))
    c = p.c
    p.body(True, 1.05).leg("R", 0.35, thick=1.08).leg("L", 0.35, thick=1.08)
    tunic(p, 17, 0.64)
    p.arm("R", None, None, 1.14).arm("L", None, None, 1.14)
    # The skin: a cloak behind him with paws that are knotted on his breast, the mane about his neck.
    p.cloak(1.5, 0.34, ((0, 2.2), (0.1, 1.8), (0.4, 1.35), (1, 0.9)), 9, 0.2)
    oriente.locks(c, [(V(np.sin(a) * 0.15, 1.5 + 0.02 * np.cos(a), np.cos(a) * 0.1 + 0.02), V(np.sin(a) * 0.7, -0.6, np.cos(a) * 0.5), 0.13, 0.024) for a in np.linspace(-2.6, 2.6, 21)], np.random.default_rng(3))
    for s in (-1, 1):
        c.line([(0.17 * s, 1.46, 0.08), (0.09 * s, 1.38, 0.15), (0.015 * s, 1.31, 0.165), (0.05 * s, 1.18, 0.16)], [0.045, 0.034, 0.03, 0.036], 0.012, 5)
    # The club, and a helmet with its crest.
    c.line([(-0.375, 0.98, 0.14), (-0.39, 0.6, 0.15), (-0.4, 0.08, 0.16)], [0.028, 0.05, 0.075], 0.01, 5)
    for i in range(9):
        a, y = i * 2.4, 0.12 + 0.07 * i
        c.ball((-0.397 + np.sin(a) * 0.055, y, 0.158 + np.cos(a) * 0.055), 0.024, 0.01)
    with c.within(rot(0.5), (0.34, 0.12, 0.12)):
        c.ball((0, 0, 0), (0.105, 0.125, 0.13), 0.006).block((0, -0.06, 0.12), (0.07, 0.05, 0.03), 0.02, edge=0.02).ball((0, -0.05, 0.16), (0.045, 0.04, 0.05), 0.006, cut=True)
        c.line([(0, 0.05, 0.14), (0, 0.17, 0.06), (0, 0.17, -0.08), (0, 0.04, -0.18)], [0.022, 0.034, 0.034, 0.02], 0.008, 5)
    p.face(0.5, 0.03, hair="curls", beard=1, moustache=True, seed=12, size=1.04)
    c.ball(p.j["head"] + (0, 0.085, -0.02), (0.088, 0.08, 0.1), 0.03)
    return plinth(p, -0.49, 0.46)


def constancia():
    """Constancy: a veiled woman, one hand on her breast, the other over the fire that burns on an altar beside her."""
    p = goddess(weight=1, elbowR=(-0.28, 1.17, 0.06), handR=(-0.03, 1.27, 0.2), elbowL=(0.29, 1.17, 0.0), handL=(0.33, 1.15, 0.24))
    p.c = Clay((-0.5, -0.12, -0.42), (0.62, 2.06, 0.5), 0.0088)
    dressed(p, 37).arm("R", None, ((0.2, 0.1, -1), (1, 0.25, 0.1)), 0.92).arm("L", None, ((0, -1, 0.1), (0.3, 0.05, 1)), 0.92)
    c = p.c
    thrown(c, [(-0.2, 1.46, 0.02), (-0.24, 1.1, 0.12), (-0.1, 0.9, 0.19), (0.12, 0.9, 0.18), (0.27, 0.98, 0.02)], [(-0.28, 1.36, -0.06), (-0.3, 0.6, 0.08), (-0.12, 0.38, 0.27), (0.12, 0.42, 0.27), (0.29, 0.52, 0.02)], 5, 11)
    p.face(0.3, 0.12, hair=None, veil=True, seed=6, size=0.98)
    c.ball(p.j["head"] + (0, 0.095, -0.03), (0.094, 0.075, 0.108), 0.03)
    p.cloak(1.5, 0.12, ((0, 2.0), (0.12, 1.7), (0.4, 1.25), (1, 1.0)), 15, 0.0, amp=0.045)
    # The altar: a round pillar with a wreath of rams' heads, fire in its bowl.
    x, z = 0.38, 0.17
    pillar(c, x, z, ((0.0, 0.15), (0.06, 0.15), (0.09, 0.115), (0.62, 0.1), (0.68, 0.14), (0.76, 0.16), (0.8, 0.13)))
    for i in range(4):
        a, b = i / 4 * TURN + 0.4, (i + 1) / 4 * TURN + 0.4
        c.line([(x + np.sin(a) * 0.115, 0.58, z + np.cos(a) * 0.115), (x + np.sin((a + b) / 2) * 0.13, 0.46, z + np.cos((a + b) / 2) * 0.13), (x + np.sin(b) * 0.115, 0.58, z + np.cos(b) * 0.115)], [0.016, 0.03, 0.016], 0.006, 5)
    flames(c, (x, 0.78, z), 0.1, 0.27, 11, 5)
    return plinth(p, -0.35, 0.55)


def leaves(c, line, long, many, seed, both=True, thick=0.021):
    """A branch with leaves that lie over each other along it."""
    q, dice = along(line, 8), np.random.default_rng(seed)
    c.line(line, 0.016, 0.006, 6)
    for i in range(many):
        t = (i + 0.3) / many
        k = t * (len(q) - 1)
        a = q[int(k)]
        on = q[min(int(k) + 1, len(q) - 1)] - q[max(int(k) - 1, 0)]
        on = on / np.linalg.norm(on)
        side = V(-on[1], on[0], 0)
        for s in ((-1, 1) if both else (1,)):
            way = on * 0.72 + side * s * dice.uniform(0.5, 0.8)
            way = way / np.linalg.norm(way)
            size = long * dice.uniform(0.85, 1.1)
            turn = rot(0, 0, np.arctan2(way[1], way[0]) - np.pi / 2) @ rot(0.35 * s, -0.25)
            c.ball(a + way * size * 0.55 + (0, 0, 0.02 + 0.012 * (i % 2)), (size * 0.24, size * 0.55, thick), 0.005, turn).line([a + (0, 0, 0.03), a + way * size * 0.9 + (0, 0, 0.055)], [0.007, 0.004], 0.003, 1)


def laurels():
    """The medal on the front: two officers in profile one before the other, about them branches of laurel and oak tied with a ribbon below. 2.3 wide, 1.45 high, about the middle of the medal."""
    c = Clay((-1.28, -0.74, -0.1), (1.28, 0.9, 0.3), 0.0118)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.52, np.abs(z) - 0.05 - 0.05 * (np.hypot(x, y) > 0.45) + 0.02 * (np.hypot(x, y) > 0.49)) * 0.8, (-0.54, -0.54, -0.08), (0.54, 0.54, 0.14), 0.004)
    # Both look to the left: brow, nose, moustache, chin, neck and breast, the crown of the head.
    face = outline([(-0.155, 0.2), (-0.17, 0.13), (-0.162, 0.098), (-0.188, 0.05), (-0.206, 0.022), (-0.198, 0.008), (-0.168, 0.0), (-0.186, -0.022), (-0.18, -0.042), (-0.165, -0.05), (-0.178, -0.066), (-0.166, -0.085), (-0.174, -0.118), (-0.15, -0.148), (-0.09, -0.142),
                    (-0.055, -0.155), (-0.06, -0.22), (-0.12, -0.26), (-0.19, -0.3), (-0.12, -0.345), (0.02, -0.36), (0.16, -0.33), (0.23, -0.27), (0.14, -0.2), (0.11, -0.12), (0.12, -0.02), (0.15, 0.06), (0.152, 0.15), (0.11, 0.24), (0.03, 0.285), (-0.06, 0.28), (-0.12, 0.25)])
    for x, y, z, k in ((-0.11, 0.0, 0.03, 0.98), (0.07, -0.015, 0.075, 1.05)):
        with c.within(None, (x, y, z), k):
            c.put(lambda u, v, w: np.maximum(face(u, v), np.abs(w) - 0.02 - 0.075 * np.sqrt(np.clip(-face(u, v), 0, 0.09) / 0.09)) * 0.6, (-0.22, -0.38, -0.1), (0.25, 0.3, 0.11), 0.004)
            c.ball((-0.135, 0.06, 0.066), (0.026, 0.014, 0.02), 0.005, cut=True).ball((-0.136, 0.058, 0.05), (0.014, 0.01, 0.013), 0.003).line([(-0.168, 0.088, 0.03), (-0.13, 0.092, 0.066), (-0.1, 0.082, 0.078)], [0.011, 0.014, 0.008], 0.006, 4)
            c.line([(-0.18, -0.03, 0.02), (-0.14, -0.035, 0.066), (-0.09, -0.062, 0.076)], [0.014, 0.021, 0.008], 0.005, 4).ball((0.0, 0.03, 0.09), (0.022, 0.036, 0.018), 0.005)
            # Locks combed forward, whiskers before the ear.
            dice = np.random.default_rng(int(k * 100))
            for i in range(7):
                for j in range(4):
                    a = 0.55 + i * 0.4 + 0.2 * (j % 2)
                    r = 1.0 - 0.21 * j
                    q = V(np.cos(a) * 0.15 * r - 0.005, 0.115 + np.sin(a) * 0.165 * r, 0.05 + 0.045 * np.sqrt(max(1 - r * r * 0.9, 0)))
                    if q[0] < -0.08 and q[1] < 0.15:
                        continue
                    t = V(-np.sin(a), np.cos(a), 0) * 0.055
                    c.line([q - t * 0.6, q + V(np.cos(a), np.sin(a), 0) * 0.012 + (0, 0, 0.012), q + t * 0.9 - (0, 0, 0.008)], np.array([0.016, 0.022, 0.008]) * dice.uniform(0.9, 1.15), 0.004, 3)
            c.line([(-0.02, 0.09, 0.086), (-0.03, 0.02, 0.088), (-0.045, -0.06, 0.082)], [0.026, 0.022, 0.009], 0.006, 4)
    for s in (-1, 1):
        leaves(c, [(0.06 * s, -0.6, 0.03), (0.42 * s, -0.47, 0.04), (0.6 * s, -0.1, 0.05), (0.5 * s, 0.34, 0.05), (0.13 * s, 0.6, 0.05)], 0.17, 15, 4 + s)
        leaves(c, [(0.32 * s, -0.55, 0.0), (0.66 * s, -0.34, 0.03), (0.86 * s, 0.0, 0.03), (1.06 * s, 0.22, 0.02)], 0.2, 10, 8 + s)
        c.line([(0, -0.6, 0.05), (0.16 * s, -0.53, 0.09), (0.22 * s, -0.6, 0.08), (0.06 * s, -0.62, 0.06)], [0.024, 0.03, 0.03, 0.02], 0.006, 5).line([(0, -0.61, 0.05), (0.22 * s, -0.66, 0.06), (0.42 * s, -0.63, 0.05), (0.56 * s, -0.68, 0.04)], [0.024, 0.036, 0.03, 0.03], 0.006, 5)
    leaves(c, [(-0.02, 0.56, 0.06), (-0.12, 0.7, 0.07), (-0.2, 0.74, 0.06)], 0.14, 4, 20)
    leaves(c, [(0.02, 0.56, 0.06), (0.12, 0.7, 0.07), (0.2, 0.74, 0.06)], 0.14, 4, 21)
    return c


def wreath():
    """The wreath on the other gables: a ring of leaves and fruit between two branches that spread to the sides. 2 wide, 0.86 high, about the middle of the ring."""
    c = Clay((-1.08, -0.5, -0.09), (1.08, 0.48, 0.26), 0.0118)
    ring = [(np.sin(a) * 0.27, np.cos(a) * 0.27, 0.04) for a in np.linspace(0, TURN, 13)]
    c.hoop((0, 0, 0.03), 0.27, 0.055, 0.01, rot(0, np.pi / 2))
    for s in (-1, 1):
        leaves(c, [(0.03 * s, -0.27, 0.06), (0.22 * s, -0.17, 0.07), (0.27 * s, 0.04, 0.07), (0.17 * s, 0.22, 0.07), (0.02 * s, 0.28, 0.07)], 0.13, 12, 16 + s)
    fruit(c, ring, [0.05, 0.05], 15, 6, 0.006)
    for s in (-1, 1):
        leaves(c, [(0.08 * s, -0.3, 0.0), (0.42 * s, -0.3, 0.03), (0.72 * s, -0.12, 0.03), (0.9 * s, -0.1, 0.02)], 0.19, 9, 12 + s)
        leaves(c, [(0.24 * s, 0.1, 0.02), (0.44 * s, 0.16, 0.04), (0.62 * s, 0.1, 0.03)], 0.16, 5, 14 + s)
        c.line([(0, -0.32, 0.06), (0.14 * s, -0.27, 0.09), (0.2 * s, -0.34, 0.08), (0.05 * s, -0.35, 0.06)], [0.022, 0.028, 0.028, 0.02], 0.006, 5).line([(0, -0.34, 0.05), (0.16 * s, -0.4, 0.06), (0.36 * s, -0.42, 0.05)], [0.022, 0.034, 0.028], 0.006, 5)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "patria": (patria, 1.2, (34000, 9000, 1700)), "virtud": (virtud, 1.22, (30000, 8000, 1500)), "valor": (valor, 1.22, (32000, 8500, 1600)), "constancia": (constancia, 1.2, (30000, 8000, 1500)),
    "laurels": (laurels, 1.0, (24000, 7500, 2200)), "wreath": (wreath, 1.0, (16000, 5000, 1500)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "lealtad.bin.gz")
