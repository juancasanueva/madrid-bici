"""The statues of the cathedral of the Almudena, shaped after photographs of the real ones: the Virgin with her Child in the arch of the gable, the angels at the foot
of the towers, Madrid's own saints on the parapet, evangelists for the niches, and the apostles who stand in bronze round the dome.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/almudena.py        all, into public/models/almudena.bin.gz
  ... python tools/figures/almudena.py look virgin [peter ...]                                                      pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from cibeles import child
from clay import Clay, along, rot
from espana import V, book, bun
from museo import dressed, goddess, thrown
from oriente import sword
from person import TURN, Person


def ground(p, wide=0.3, deep=0.26):
    """The round plate a statue stands on."""
    p.c.put(lambda x, y, z: np.maximum(np.hypot(x / wide, (z - 0.02) / deep) * deep - deep, np.abs(y + 0.02) - 0.045), (-wide, -0.08, -deep), (wide, 0.04, deep + 0.04), 0.008)
    return p.c


def pinion(c, s, root, lift, long, seed=1):
    """A great wing that rises behind the shoulder and falls to the knee; s: on which side, lift: how far it is raised."""
    r = np.random.default_rng(seed)
    with c.within(rot(0.42 * s, 0.05, -lift * s), root, long):
        edge = along([(0.0, -0.05, 0.0), (0.12 * s, 0.2, 0.0), (0.27 * s, 0.4, -0.01), (0.44 * s, 0.46, -0.02), (0.58 * s, 0.34, -0.03)], 8)
        c.line(edge[::4], np.interp(np.linspace(0, 1, len(edge[::4])), (0, 0.4, 1), (0.05, 0.055, 0.024)), 0.02, 3)
        for reach, many, out, wide in ((1.15, 13, 0.0, 0.042), (0.68, 12, 0.018, 0.04), (0.38, 11, 0.034, 0.038), (0.18, 10, 0.046, 0.032)):
            for i in range(many):
                t = (i + 0.5) / many
                at = edge[int((0.08 + 0.9 * t) * (len(edge) - 1))]
                a = np.interp(t, (0, 0.6, 1), (0.02, 0.12, 0.34)) * s + 0.02 * r.normal()
                size = reach * np.interp(t, (0, 0.5, 0.85, 1), (0.5, 0.82, 1.0, 0.8))
                c.ball(at + V(np.sin(a), -np.cos(a), 0) * size * 0.49 + (0, -0.09 * t ** 3, out), (wide, size * 0.5, 0.014), 0.007, rot(0, 0, a) @ rot(-0.2 * s))


def saint(seed, hem=0.07, low=(-0.62, -0.1, -0.46), high=(0.62, 2.06, 0.5), **joints):
    """A man in a long robe with a girdle, bare feet under it."""
    p = Person(low=low, high=high, **joints)
    p.leg("R").leg("L").body()
    p.robe(1.45, hem, ((0, 0.175), (0.25, 0.158), (0.34, 0.165), (1, 0.262)), ((0, 0.128), (0.25, 0.12), (0.34, 0.132), (1, 0.225)), seed, 19, (0.0, 0.014, 0.036, 0.052, 0.062))
    p.pull((0.85, 0.45, 0), 0.055, 0.012, seed=seed)
    p.c.hoop((p.j["waist"][0], 1.075, 0.0), 0.156, 0.013, 0.008, oval=0.8)
    for s in "RL":
        p.c.ball(p.j["foot" + s] + (0, -0.04, 0.15), (0.04, 0.03, 0.07), 0.012)
    return p


def toga(p, seed, over=1):
    """A heavy cloak from one shoulder down the back, up under the other arm and across the body; over: which shoulder, 1 its left."""
    s, c = over, p.c
    thrown(c, [(0.21 * s, 1.47, 0.0), (0.07 * s, 1.32, 0.17), (-0.08 * s, 1.15, 0.195), (-0.22 * s, 1.03, 0.13), (-0.27 * s, 0.97, -0.03)], [(0.28 * s, 1.34, -0.05), (0.25 * s, 0.98, 0.17), (0.1 * s, 0.6, 0.28), (-0.12 * s, 0.38, 0.28), (-0.29 * s, 0.34, 0.03)], seed, 10)
    thrown(c, [(0.13 * s, 1.49, -0.08), (0.24 * s, 1.24, -0.12), (0.27 * s, 0.9, -0.1), (0.28 * s, 0.4, -0.05)], [(0.2 * s, 1.48, 0.05), (0.32 * s, 1.2, 0.07), (0.32 * s, 0.86, 0.13), (0.3 * s, 0.3, 0.16)], seed + 1, 5, out=(s, 0, 0.3))
    thrown(c, [(0.2 * s, 1.47, -0.06), (0.22 * s, 1.1, -0.17), (0.2 * s, 0.7, -0.2), (0.18 * s, 0.2, -0.19)], [(-0.14 * s, 1.42, -0.1), (-0.2 * s, 1.05, -0.16), (-0.23 * s, 0.66, -0.17), (-0.24 * s, 0.24, -0.14)], seed + 2, 8, 0.04, (0, 0, -1))
    return p


def pate(p, yaw, pitch=0.0, seed=1, size=1.0, bald=False):
    """The top of the head: locks that fall from the crown to all sides, or a bald round of skin."""
    c, r = p.c, np.random.default_rng(seed)
    with c.within(rot(yaw, pitch), p.j["head"], size):
        c.ball((0, 0.062, -0.014), (0.084, 0.092, 0.098), 0.02)
        for i in range(0 if bald else 17):
            a = i / 17 * TURN + r.uniform(-0.1, 0.1)
            way, side = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a)) * r.choice((-1, 1)) * 0.014
            c.line([V(0, 0.153, -0.03) + way * 0.008, V(0, 0.142, -0.022) + way * 0.05 + side, V(0, 0.092, -0.014) + way * (0.088, 0, 0.1)], [0.01, 0.016, 0.01], 0.007, 4)
    return p


def virgin():
    """The Virgin of the Almudena: crowned, a mantle from her head to the ground, the Child on her left arm with a hand held out."""
    p = goddess(weight=1, elbowR=(-0.27, 1.15, 0.0), handR=(-0.19, 1.04, 0.22), elbowL=(0.27, 1.14, 0.04), handL=(0.16, 1.12, 0.27), head=(-0.02, 1.69, 0.035))
    p.c = Clay((-0.52, -0.12, -0.4), (0.56, 2.14, 0.52), 0.0088)
    dressed(p, 31).arm("R", 0.9, ((0.2, 0.4, 0.9), (0.4, -0.3, 0.8)), 0.92).arm("L", 0.9, ((-0.2, 1, 0.1), (-0.8, 0.1, 0.4)), 0.92)
    c = p.c
    # The mantle: over both shoulders, open before her, held together at the breast.
    p.cloak(1.56, 0.06, ((0, 2.4), (0.1, 2.05), (0.3, 1.6), (1, 1.75)), 19, amp=0.055, wide=((0, 0.085), (0.05, 0.16), (0.12, 0.225), (0.4, 0.27), (1, 0.33)))
    thrown(c, [(-0.2, 1.2, 0.12), (-0.05, 1.0, 0.21), (0.12, 0.98, 0.22), (0.26, 1.08, 0.12)], [(-0.27, 0.8, 0.14), (-0.1, 0.52, 0.27), (0.1, 0.44, 0.29), (0.3, 0.7, 0.14)], 9, 8)
    # The Child in a little shirt, sitting on her arm.
    r = np.random.default_rng(4)
    at, yaw, size = (0.2, 1.0, 0.24), -0.5, 0.47
    k = child(c, r, at, yaw, dict(kneeR=(-0.14, 0.52, 0.27), kneeL=(0.14, 0.5, 0.27), footR=(-0.12, 0.22, 0.3), footL=(0.15, 0.2, 0.31), elbowR=(-0.27, 0.92, 0.14), handR=(-0.3, 1.1, 0.3), elbowL=(0.27, 0.86, 0.08), handL=(0.16, 0.8, 0.28)), (0.15, 0.05), size)
    with c.within(rot(yaw), at, size):
        k.robe(1.1, 0.46, ((0, 0.13), (0.2, 0.19), (0.55, 0.205), (1, 0.27)), ((0, 0.12), (0.2, 0.165), (0.55, 0.19), (1, 0.25)), 6, 15, (0.0, 0.016, 0.03, 0.04))
        for q in (-1, 1):
            c.line([(0.11 * q, 0.6, 0.1), (0.15 * q, 0.56, 0.3), (0.15 * q, 0.33, 0.35)], [0.13, 0.125, 0.115], 0.05, 4)
            for i in range(4):
                c.line([(0.05 * q + 0.05 * q * i, 0.66, 0.16), (0.07 * q + 0.055 * q * i, 0.6 - 0.01 * i, 0.42), (0.08 * q + 0.05 * q * i, 0.27, 0.44 - 0.02 * i)], [0.012, 0.022, 0.026], 0.014, 5)
        for a, b in (("shoulderR", "elbowR"), ("shoulderL", "elbowL")):
            c.limb(k.j[a], k.j[b] * 0.8 + k.j[a] * 0.2, 0.082, 0.09, 0.03)
    p.face(-0.12, 0.12, hair=None, seed=5, size=0.97, veil=True)
    # A tall crown of two rows of points with a cross.
    with c.within(rot(-0.12, 0.05), p.j["head"], 0.97):
        c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x, z + 0.012) - 0.088 - 0.28 * np.clip(y - 0.1, 0, 1)) - 0.011, np.abs(y - 0.135) - 0.035), (-0.13, 0.08, -0.15), (0.13, 0.2, 0.13), 0.004)
        for y in (0.105, 0.165):
            c.hoop((0, y, -0.012), 0.088 + 0.28 * (y - 0.1), 0.009, 0.003)
        for i in range(10):
            a = i / 10 * TURN
            q = V(np.sin(a) * 0.11, 0.17, np.cos(a) * 0.11 - 0.012)
            c.line([q, q + V(np.sin(a) * 0.018, 0.04, np.cos(a) * 0.018), q + V(np.sin(a) * 0.012, 0.078 - 0.02 * (i % 2), np.cos(a) * 0.012)], [0.017, 0.022, 0.007], 0.004, 3).ball(q + V(np.sin(a) * 0.012, 0.088 - 0.02 * (i % 2), np.cos(a) * 0.012), 0.013, 0.003)
        c.ball((0, 0.12, -0.012), (0.08, 0.1, 0.085), 0.004).ball((0, 0.235, -0.012), 0.022, 0.004).limb((0, 0.22, -0.012), (0, 0.32, -0.012), 0.012, 0.01, 0.003).limb((-0.034, 0.286, -0.012), (0.034, 0.286, -0.012), 0.01, 0.01, 0.003)
    return ground(p, 0.36, 0.33)


def angel():
    """An angel with raised wings and a long trumpet that it holds down before it."""
    p = goddess(weight=-1, elbowR=(-0.3, 1.18, 0.05), handR=(-0.12, 1.3, 0.22), elbowL=(0.28, 1.16, 0.03), handL=(0.13, 1.0, 0.25))
    p.c = Clay((-1.02, -0.12, -0.42), (1.02, 2.34, 0.46), 0.0105)
    dressed(p, 71, 0.03, 1.05).arm("R", 0.8, ((0.3, 0.2, -1), (0.8, 0.4, 0)), 0.92).arm("L", 0.8, None, 0.92)
    c = p.c
    thrown(c, [(-0.2, 1.46, 0.0), (-0.06, 1.3, 0.17), (0.1, 1.12, 0.19), (0.24, 1.0, 0.13), (0.28, 0.94, -0.02)], [(-0.27, 1.32, -0.05), (-0.22, 0.9, 0.17), (-0.05, 0.56, 0.26), (0.14, 0.42, 0.27), (0.29, 0.42, 0.03)], 14, 9)
    for s in (-1, 1):
        pinion(c, s, (0.1 * s, 1.36, -0.13), 0.24, 1.22, 5 + s)
    c.limb((-0.02, 1.36, 0.27), (0.22, 0.72, 0.27), 0.014, 0.017, 0.004).line([(0.22, 0.72, 0.27), (0.245, 0.65, 0.27), (0.265, 0.6, 0.27)], [0.018, 0.034, 0.06], 0.004, 4)
    c.limb((0.262, 0.61, 0.27), (0.275, 0.575, 0.27), 0.055, 0.075, 0.004)
    p.face(0.28, 0.08, hair="curls", seed=12, size=0.98)
    pate(p, 0.28, 0.08, 12, 0.98)
    return ground(p)


def key(c, at, way, long, k=0.004):
    """A great key, its ring at `at`, its bit at the far end."""
    a, d = V(*at), V(*way) / np.linalg.norm(way)
    side = np.cross(d, (0, 0, 1.0))
    side /= np.linalg.norm(side)
    c.hoop(a, 0.036, 0.011, k, rot(0, 1.5708)).limb(a + d * 0.035, a + d * long, 0.0125, 0.0125, k)
    for t in (0.99, 0.86):
        c.limb(a + d * long * t, a + d * long * t + side * 0.07, 0.013, 0.013, k)
    c.limb(a + d * long * 0.99 + side * 0.07, a + d * long * 0.86 + side * 0.07, 0.013, 0.013, k)


def peter():
    """Saint Peter: a round beard, curls about a bald crown, two keys held up before his breast, a book under the other arm."""
    p = saint(17, weight=-1, elbowR=(-0.3, 1.17, 0.05), handR=(-0.15, 1.28, 0.23), elbowL=(0.28, 1.13, 0.0), handL=(0.17, 1.0, 0.2))
    toga(p, 23)
    p.arm("R", 1.0, None).arm("L", 1.0, ((-0.4, 0.3, -0.8), (-0.9, 0.2, 0.2)))
    key(p.c, (-0.12, 1.22, 0.27), (-0.18, 1, 0.12), 0.36)
    key(p.c, (-0.16, 1.21, 0.28), (0.3, 1, 0.1), 0.34)
    book(p.c, (0.17, 1.0, 0.24), rot(0.2, 0.2, 0.3))
    p.face(-0.25, 0.04, beard=1, moustache=True, hair="short", seed=31)
    pate(p, -0.25, 0.04, 31, bald=True)
    return ground(p, 0.36, 0.3)


def paul():
    """Saint Paul: a long beard, both hands on the hilt of a sword that stands before him."""
    p = saint(27, weight=1, elbowR=(-0.31, 1.18, 0.05), handR=(-0.06, 1.05, 0.29), elbowL=(0.3, 1.14, 0.04), handL=(0.1, 0.98, 0.28))
    toga(p, 33, -1)
    p.arm("R", 1.0, None).arm("L", 1.0, None)
    sword(p.c, (0.02, 1.02, 0.34), (0.05, 0.06, 0.36))
    p.face(0.3, 0.1, beard=2, moustache=True, hair="neck", seed=37)
    pate(p, 0.3, 0.1, 37)
    return ground(p, 0.36, 0.38)


def scribe():
    """An evangelist: looks up from the open book on his arm, a pen in the other hand."""
    p = saint(41, weight=-1, elbowR=(-0.31, 1.18, 0.04), handR=(-0.1, 1.24, 0.27), elbowL=(0.29, 1.12, 0.04), handL=(0.12, 1.08, 0.3))
    toga(p, 45)
    p.arm("R", 1.0, None).arm("L", 1.0, ((-0.1, 1, 0.1), (-0.7, 0.1, 0.6)))
    c = p.c
    for s in (-1, 1):
        with c.within(rot(0.0, -0.95, 0.0) @ rot(0.24 * s), (0.08 + 0.085 * s, 1.17, 0.33)):
            c.block((0, 0, 0), (0.088, 0.115, 0.018), 0.006)
    c.line([(-0.09, 1.2, 0.31), (-0.13, 1.36, 0.27), (-0.2, 1.47, 0.24)], [0.006, 0.013, 0.004], 0.003, 4)
    p.face(-0.35, -0.12, beard=2, moustache=True, hair="curls", seed=43)
    pate(p, -0.35, -0.12, 43)
    return ground(p, 0.36, 0.34)


def john():
    """The youngest of them: long hair, no beard, one hand on his heart, a closed book in the other."""
    p = saint(51, weight=1, elbowR=(-0.3, 1.2, 0.05), handR=(-0.03, 1.32, 0.19), elbowL=(0.28, 1.14, -0.01), handL=(0.22, 0.95, 0.17))
    toga(p, 57)
    p.arm("R", 1.0, ((0.2, 0.1, -1), (0.95, 0.25, 0))).arm("L", 1.0, ((-0.8, 0, 0.3), (0, -1, 0.3)))
    book(p.c, (0.2, 0.92, 0.23), rot(0.35, 0.05, 0.1))
    p.face(0.3, -0.05, hair="long", seed=53)
    pate(p, 0.3, -0.05, 53)
    return ground(p, 0.36, 0.3)


def james():
    """Saint James on his way: a tall staff with a gourd, the other arm held out over those below."""
    p = saint(61, hem=0.14, weight=-1, high=(0.8, 2.2, 0.62), elbowR=(-0.33, 1.2, 0.05), handR=(-0.36, 1.24, 0.27), elbowL=(0.34, 1.26, 0.12), handL=(0.45, 1.33, 0.38))
    toga(p, 63)
    p.arm("R", 1.0, None).arm("L", 1.0, ((0.1, -1, 0.1), (0.4, 0.1, 0.9)))
    c = p.c
    c.limb((-0.4, 0.0, 0.24), (-0.36, 1.92, 0.33), 0.018, 0.017, 0.004).ball((-0.36, 1.93, 0.33), 0.03, 0.004).ball((-0.33, 1.66, 0.35), (0.042, 0.05, 0.042), 0.006).ball((-0.335, 1.735, 0.345), (0.026, 0.034, 0.026), 0.012)
    p.face(0.4, 0.05, beard=1, moustache=True, hair="long", seed=67)
    pate(p, 0.4, 0.05, 67)
    return ground(p, 0.46, 0.34)


def isidro():
    """Saint Isidore, the ploughman who looks after Madrid: a short coat and gaiters, a long goad with an iron shovel at its foot."""
    p = Person(low=(-0.62, -0.1, -0.44), high=(0.62, 2.14, 0.5), weight=1, elbowR=(-0.33, 1.2, 0.04), handR=(-0.33, 1.23, 0.26), elbowL=(0.29, 1.15, 0.03), handL=(0.05, 1.27, 0.2))
    c = p.c
    p.leg("R", 0.25, thick=1.12).leg("L", 0.25, thick=1.12).body()
    p.robe(1.45, 0.6, ((0, 0.178), (0.38, 0.156), (0.46, 0.172), (1, 0.245)), ((0, 0.13), (0.38, 0.122), (0.46, 0.14), (1, 0.21)), 73, 21, (0.0, 0.014, 0.034, 0.05, 0.05))
    p.pull((0.8, 0.5, 0), 0.055, 0.012, seed=3)
    c.hoop((0.015, 1.1, 0.0), 0.158, 0.02, 0.008, oval=0.8)
    p.arm("R", 0.85, None).arm("L", 0.85, ((-0.2, 0.1, -1), (-1, 0.25, 0.1)))
    p.cloak(1.5, 0.42, ((0, 1.9), (0.15, 1.4), (1, 1.0)), 77, 0.05, amp=0.045)
    # A broad collar, a purse at the belt, the goad.
    c.hoop((0, 1.475, 0.0), 0.1, 0.035, 0.02, oval=0.85).ball((0.13, 0.97, 0.17), (0.055, 0.07, 0.035), 0.012)
    c.limb((-0.36, 0.03, 0.26), (-0.32, 2.02, 0.29), 0.017, 0.015, 0.004)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x + 0.36) - 0.055, np.abs(z - 0.26) - 0.014), np.abs(y - 0.07) - 0.075), (-0.43, -0.02, 0.22), (-0.28, 0.16, 0.3), 0.006)
    p.face(-0.2, -0.06, beard=1, moustache=True, hair="neck", seed=79)
    pate(p, -0.2, -0.06, 79)
    return ground(p, 0.44, 0.34)


def teresa():
    """Saint Teresa: the habit and white mantle of her order, a veil, a book on her arm and a pen lifted to write."""
    p = goddess(weight=1, elbowR=(-0.3, 1.17, 0.05), handR=(-0.24, 1.36, 0.24), elbowL=(0.27, 1.12, 0.03), handL=(0.13, 1.05, 0.27))
    p.c = Clay((-0.52, -0.12, -0.42), (0.52, 2.06, 0.5), 0.0088)
    c = p.c
    p.body(full=0.95)
    p.robe(1.44, 0.03, ((0, 0.16), (0.27, 0.15), (0.36, 0.165), (1, 0.27)), ((0, 0.12), (0.27, 0.118), (0.36, 0.135), (1, 0.23)), 81, 17, (0.0, 0.014, 0.034, 0.05, 0.055))
    # The scapular: a broad band down the front.
    thrown(c, [(-0.085, 1.42, 0.13), (-0.085, 1.1, 0.165), (-0.09, 0.7, 0.225), (-0.1, 0.24, 0.27)], [(0.085, 1.42, 0.13), (0.085, 1.1, 0.165), (0.09, 0.7, 0.23), (0.1, 0.22, 0.275)], 83, 3, 0.012)
    p.arm("R", 1.1, None, 0.92).arm("L", 1.1, ((-0.1, 1, 0.1), (-0.8, 0.1, 0.5)), 0.92)
    p.cloak(1.52, 0.08, ((0, 2.5), (0.08, 2.1), (0.3, 1.55), (1, 1.45)), 87, amp=0.05)
    book(c, (0.1, 1.13, 0.31), rot(0.1, -1.0, 0.1))
    c.line([(-0.235, 1.35, 0.27), (-0.21, 1.5, 0.27), (-0.16, 1.62, 0.25)], [0.006, 0.014, 0.004], 0.003, 4)
    p.face(-0.15, -0.14, hair=None, seed=89, size=0.98, veil=True)
    c.limb((0, 1.44, 0.0), p.j["head"] + (0, -0.1, -0.012), 0.1, 0.066, 0.03).ball(p.j["head"] + (0, 0.07, -0.02), (0.094, 0.1, 0.108), 0.02)
    return ground(p)


def cabeza():
    """Saint Mary of the Head, Isidore's wife: a countrywoman with a kerchief, a jug on her hip, a torch in the other hand."""
    p = goddess(weight=-1, elbowR=(-0.29, 1.16, 0.04), handR=(-0.25, 1.24, 0.27), elbowL=(0.32, 1.13, -0.02), handL=(0.27, 0.96, 0.18))
    p.c = Clay((-0.54, -0.12, -0.4), (0.56, 2.06, 0.5), 0.0088)
    dressed(p, 91, 0.05, 1.05).arm("R", 0.85, None, 0.94).arm("L", 0.85, ((0.3, -0.4, 0.5), (-0.2, -0.9, 0.3)), 0.94)
    c = p.c
    # An apron, a shawl crossed over the breast.
    thrown(c, [(-0.15, 1.08, 0.13), (-0.17, 0.85, 0.2), (-0.19, 0.55, 0.245), (-0.18, 0.3, 0.27)], [(0.15, 1.08, 0.13), (0.17, 0.85, 0.2), (0.17, 0.55, 0.245), (0.19, 0.28, 0.27)], 93, 6, 0.02)
    thrown(c, [(-0.19, 1.47, 0.04), (-0.07, 1.46, 0.1), (0.07, 1.46, 0.1), (0.19, 1.47, 0.04)], [(-0.2, 1.3, 0.12), (-0.07, 1.24, 0.17), (0.07, 1.24, 0.17), (0.2, 1.3, 0.12)], 99, 11, 0.008)
    for s in (-1, 1):
        thrown(c, [(0.21 * s, 1.47, -0.02), (0.1 * s, 1.33, 0.16), (-0.06 * s, 1.15, 0.17)], [(0.25 * s, 1.36, 0.02), (0.17 * s, 1.17, 0.17), (-0.02 * s, 1.07, 0.18)], 95 + s, 5, 0.02)
    c.put(lambda x, y, z: (np.hypot(x - 0.33, z - 0.2) - np.interp(y, (0.75, 0.78, 0.84, 0.9, 0.96, 1.02, 1.06, 1.1), (0.05, 0.062, 0.095, 0.108, 0.092, 0.045, 0.04, 0.058))) * 0.7 + 5 * np.maximum(np.abs(y - 0.925) - 0.175, 0), (0.2, 0.72, 0.07), (0.46, 1.13, 0.33), 0.004)
    c.hoop((0.33, 1.095, 0.2), 0.056, 0.011, 0.004).line([(0.4, 0.86, 0.22), (0.47, 0.94, 0.24), (0.38, 1.05, 0.22)], 0.014, 0.004, 4)
    c.limb((-0.27, 1.02, 0.29), (-0.23, 1.45, 0.28), 0.016, 0.026, 0.004)
    for i in range(5):
        a = i * 2.4
        q = V(-0.23 + 0.018 * np.sin(a), 1.45, 0.28 + 0.018 * np.cos(a))
        c.line([q, q + V(0.02 * np.cos(a), 0.06, 0.02 * np.sin(a)), q + V(0, 0.12 + 0.015 * i, 0)], [0.02, 0.022, 0.004], 0.008, 4)
    p.face(0.2, 0.05, hair=None, seed=97, size=0.98)
    bun(p, 0.2, 0.05, 97, True)
    return ground(p, 0.36, 0.32)


FIGURES = {n: (f, 1.0, faces) for n, f, faces in (
    ("virgin", virgin, (26000, 7000, 1500)), ("angel", angel, (22000, 6500, 1500)), ("peter", peter, (18000, 5000, 1100)), ("paul", paul, (18000, 5000, 1100)), ("scribe", scribe, (18000, 5000, 1100)),
    ("john", john, (18000, 5000, 1100)), ("james", james, (18000, 5000, 1100)), ("isidro", isidro, (18000, 5000, 1100)), ("teresa", teresa, (18000, 5000, 1100)), ("cabeza", cabeza, (18000, 5000, 1100)))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "almudena.bin.gz")
