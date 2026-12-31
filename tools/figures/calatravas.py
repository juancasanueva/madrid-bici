"""What is carved on the church of the Calatravas, shaped by formulas: the two founders in their niches, a knight in the cloak of the order with its banner and an abbot with book and staff; for the edge of the roof a winged beast whose
tail rolls into a scroll and the round shield with the cross of the order between two of them. The figures are not those of the front: only what they stand for is the same.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/calatravas.py        all, into public/models/calatravas.bin.gz
  ... python tools/figures/calatravas.py look alferez [abad ...]                                                     pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from almudena import saint
from clay import Clay, rot
from espana import V, book
from museo import thrown

TURN = 2 * np.pi


def plinth(c):
    return c.block((0, 0.0, 0.03), (0.36, 0.05, 0.3), 0.006)


def order(c, at, size, turn=None, thick=0.012):
    """The cross of the order: four arms, each opening into a lily."""
    with c.within(turn, at, 1.0):
        for i in range(4):
            a = i / 4 * TURN
            way, side = V(np.cos(a), np.sin(a), 0), V(-np.sin(a), np.cos(a), 0)
            c.line([way * 0.05 * size, way * 0.98 * size], [0.1 * size, 0.07 * size], thick * 0.5, 1)
            for e in (-1, 1):
                c.line([way * 0.52 * size, way * 0.8 * size + side * e * 0.2 * size, way * 0.68 * size + side * e * 0.4 * size, way * 0.5 * size + side * e * 0.32 * size], [0.06 * size, 0.07 * size, 0.055 * size, 0.045 * size], thick * 0.5, 4)
    return c


def alferez():
    """The knight: in his right hand the banner of the order, the left on his breast, a hood about his neck and the long cloak open before the robe. 1.9 high with the pole."""
    p = saint(61, 0.06, (-0.74, -0.06, -0.46), (0.62, 2.16, 0.52), weight=1, kneeR=(-0.13, 0.52, 0.16), footR=(-0.15, 0.08, 0.17), elbowR=(-0.37, 1.23, 0.06), handR=(-0.41, 1.4, 0.24), elbowL=(0.33, 1.2, 0.07), handL=(0.07, 1.3, 0.23), head=(0.01, 1.68, 0.045))
    c = plinth(p.c)
    # A tunic to the knee over the robe, with a slit before; the cross on it.
    p.robe(1.44, 0.44, ((0, 0.18), (0.36, 0.164), (0.48, 0.172), (1, 0.262)), ((0, 0.134), (0.36, 0.128), (0.48, 0.142), (1, 0.222)), 62, 11, (0.0, 0.01, 0.022, 0.034))
    order(c, (0.0, 1.2, 0.152), 0.085, rot(0, -0.08), 0.02)
    p.arm("R", 1.06, ((0.3, 0.2, -1), (1, 0.3, 0.2)), 1.02).arm("L", 1.06, ((-0.3, 0.1, -1), (-1, 0.4, 0.1)), 1.0)
    p.cloak(1.5, 0.06, ((0, 2.2), (0.14, 1.72), (0.5, 1.5), (1, 1.42)), 63, amp=0.055, many=13)
    thrown(c, [(0.2, 1.47, 0.09), (0.31, 1.25, 0.14), (0.33, 0.95, 0.17)], [(0.3, 1.42, -0.04), (0.4, 1.1, 0.02), (0.41, 0.62, 0.08)], 64, 6, 0.045, (0.6, 0, 1))
    c.hoop((0.0, 1.475, 0.012), 0.118, 0.042, 0.02, oval=0.85)
    p.face(0.22, 0.05, beard=1, moustache=True, hair="neck", seed=65, size=1.02)
    # The pole with its point, the cloth that falls from it in folds.
    c.line([(-0.43, 0.05, 0.22), (-0.42, 1.98, 0.25)], 0.017, 0.004, 1).ball((-0.42, 2.03, 0.25), (0.02, 0.065, 0.02), 0.006)
    thrown(c, [(-0.42, 1.95, 0.25), (-0.54, 1.93, 0.27), (-0.66, 1.88, 0.2)], [(-0.42, 1.36, 0.27), (-0.52, 1.24, 0.3), (-0.62, 1.2, 0.22)], 66, 5, 0.05)
    return c


def abad():
    """The abbot: tonsured, a full beard, the wide cowl of a monk; in his left hand an open book against his side, in his right a staff that ends in a roll."""
    p = saint(71, 0.06, (-0.62, -0.06, -0.46), (0.64, 2.16, 0.52), weight=-1, kneeL=(0.13, 0.52, 0.15), footL=(0.15, 0.08, 0.16), elbowR=(-0.33, 1.18, 0.09), handR=(-0.37, 1.26, 0.3), elbowL=(0.32, 1.17, 0.06), handL=(0.2, 1.06, 0.27), head=(-0.01, 1.67, 0.05))
    c = plinth(p.c)
    p.robe(1.46, 0.12, ((0, 0.19), (0.3, 0.182), (0.42, 0.19), (1, 0.3)), ((0, 0.142), (0.3, 0.14), (0.42, 0.152), (1, 0.248)), 72, 15, (0.0, 0.014, 0.034, 0.05, 0.06))
    # The long apron over the cowl, from the shoulders to the shins.
    thrown(c, [(-0.12, 1.45, 0.12), (0.0, 1.44, 0.15), (0.12, 1.45, 0.12)], [(-0.15, 0.36, 0.25), (0.0, 0.33, 0.3), (0.15, 0.36, 0.25)], 73, 4, 0.02)
    p.arm("R", 1.3, ((0.2, 0.0, -1), (1, 0.4, 0.2)), 1.1).arm("L", 1.3, ((-0.2, 0.0, -1), (-1, 0.4, 0.1)), 1.1)
    for s, (x, y, z) in ((-1, (-0.33, 1.1, 0.16)), (1, (0.27, 1.02, 0.17))):
        # Sleeves so wide that they hang down from the wrist.
        thrown(c, [(x - 0.04 * s, y + 0.1, z - 0.1), (x, y + 0.08, z), (x - 0.02, y + 0.09, z + 0.1)], [(x + 0.03 * s, y - 0.28, z - 0.1), (x + 0.02 * s, y - 0.34, z), (x, y - 0.24, z + 0.08)], 74 + s, 4, 0.03, (s, 0, 0.5))
    c.hoop((0.0, 1.48, 0.0), 0.125, 0.05, 0.02, oval=0.85).ball((0.0, 1.42, -0.12), (0.12, 0.14, 0.07), 0.04)
    p.face(-0.2, 0.1, beard=2, moustache=True, hair="short", seed=76, size=1.02)
    book(c, (0.2, 1.17, 0.32), rot(-0.4, -0.35, 0.12), (0.1, 0.135, 0.03))
    c.line([(-0.39, 0.05, 0.3), (-0.375, 1.72, 0.32)], [0.018, 0.016], 0.004, 1).ball((-0.375, 1.7, 0.32), (0.034, 0.024, 0.034), 0.006)
    roll = [(-0.375 + (0.105 - 0.0135 * t) * np.sin(t) * 0.95 + 0.0, 1.88 - (0.105 - 0.0135 * t) * np.cos(t + np.pi) * -1.0, 0.32) for t in np.linspace(-1.5, 6.6, 26)]
    c.line([(-0.375, 1.72, 0.32), (-0.43, 1.8, 0.32), roll[0]], 0.016, 0.004, 4).line(roll, [0.017] * 20 + [0.014, 0.013, 0.012, 0.012, 0.012, 0.016], 0.003, 2)
    return c


def grifo():
    """A winged beast in profile, its breast to the right, that ends in a rolled leaf instead of hind legs: 2.4 long, 0.95 high, the same from before and behind, so that it can look either way."""
    c = Clay((-1.5, -0.05, -0.24), (1.2, 1.34, 0.24), 0.0105)
    both = (-1, 1)
    # Breast, neck and head with its beak and ear.
    c.line([(0.1, 0.24, 0), (0.45, 0.3, 0), (0.72, 0.42, 0), (0.8, 0.62, 0), (0.86, 0.78, 0)], [0.12, 0.17, 0.15, 0.1, 0.08], 0.04, 6)
    c.ball((0.92, 0.82, 0), (0.115, 0.085, 0.07), 0.02).line([(0.97, 0.83, 0), (1.07, 0.8, 0), (1.09, 0.72, 0)], [0.05, 0.036, 0.012], 0.012, 4)
    c.line([(0.96, 0.77, 0), (1.03, 0.735, 0)], [0.03, 0.014], 0.01, 1)
    for s in both:
        c.line([(0.86, 0.87, 0.04 * s), (0.79, 0.99, 0.06 * s)], [0.03, 0.01], 0.01, 1).ball((0.955, 0.84, 0.058 * s), 0.017, 0.004)
        # Forelegs: one lifted to the shield, one on the ledge.
        c.line([(0.62, 0.28, 0.08 * s), (0.78, 0.18 + 0.12 * (s > 0), 0.1 * s), (0.92, 0.05 + 0.2 * (s > 0), 0.09 * s)], [0.075, 0.05, 0.036], 0.02, 5).ball((0.96, 0.04 + 0.2 * (s > 0), 0.09 * s), (0.06, 0.034, 0.045), 0.012)
        # Mane in locks down the neck.
        for i in range(7):
            t = i / 6
            c.line([(0.8 - 0.2 * t, 0.86 - 0.4 * t, 0.03 * s), (0.71 - 0.2 * t, 0.86 - 0.44 * t, 0.06 * s), (0.66 - 0.18 * t, 0.78 - 0.42 * t, 0.04 * s)], [0.03, 0.028, 0.008], 0.008, 4)
        # The wing: three rows of feathers swept back over the body and the stem.
        for reach, many, lift in ((0.86, 9, 0.0), (0.58, 8, 0.03), (0.32, 6, 0.055)):
            for i in range(many):
                t = i / (many - 1)
                root = V(0.56 - 0.06 * t, 0.36 + 0.2 * t, (0.1 + lift) * s)
                a = 3.02 - 0.72 * t
                go = V(np.cos(a), np.sin(a), 0) * reach * (0.8 + 0.2 * np.sin(np.pi * t))
                c.line([root, root + go * 0.5 + V(0, 0.07, 0.012 * s), root + go + V(-0.02, 0.1 * t, -0.05 * s)], [0.04, 0.062, 0.022], 0.012, 4)
        c.line([(0.6, 0.34, 0.12 * s), (0.58, 0.5, 0.15 * s), (0.44, 0.62, 0.13 * s)], [0.07, 0.06, 0.03], 0.02, 4)
    # The body turns into a stem that rolls up as high as the head, leaves breaking out of it all round.
    def roll(x, y, r, less, start, way):
        return lambda t: V(x + np.cos(start + t) * (r - less * t) * way, y + np.sin(start + t) * (r - less * t), 0)
    c.line([(0.34, 0.22, 0), (0.08, 0.13, 0), (-0.25, 0.085, 0), (-0.55, 0.075, 0), (-0.78, 0.085, 0)], [0.15, 0.115, 0.085, 0.07, 0.066], 0.02, 5)
    big = roll(-0.78, 0.44, 0.36, 0.04, -np.pi / 2, -1)
    c.line([big(t) for t in np.linspace(0, 7.4, 30)], list(np.linspace(0.066, 0.03, 30)), 0.008, 2).ball((-0.78, 0.44, 0), (0.075, 0.075, 0.08), 0.01)
    small = roll(-0.24, 0.31, 0.17, 0.024, -np.pi / 2, 1)
    c.line([(-0.42, 0.09, 0), small(0.3)], [0.05, 0.05], 0.015, 1).line([small(t) for t in np.linspace(0.3, 5.6, 20)], list(np.linspace(0.05, 0.022, 20)), 0.006, 2).ball((-0.24, 0.31, 0), (0.042, 0.042, 0.055), 0.008)
    def frond(at, a, long, wide=0.6):
        for s in both:
            for e in (-wide, -wide / 2, 0, wide / 2, wide):
                w, k = V(np.cos(a + e), np.sin(a + e), 0), long * (1 - 0.35 * abs(e) / wide)
                c.line([at - w * 0.02, at + w * k * 0.55 + V(0, 0, 0.075 * s), at + w * k + V(0, 0, 0.02 * s)], [0.03, 0.042, 0.014], 0.012, 4)
    for t, long in ((0.55, 0.2), (1.35, 0.24), (2.15, 0.25), (2.95, 0.26), (3.75, 0.24), (4.5, 0.2)):
        p = big(t)
        frond(p, np.arctan2(p[1] - 0.44, p[0] + 0.78) - 0.45, long)
    for t, long in ((2.4, 0.15), (3.4, 0.16)):
        p = small(t)
        frond(p, np.arctan2(p[1] - 0.31, p[0] + 0.24) + 0.4, long)
    frond(V(0.04, 0.16, 0), 1.7, 0.2)
    return c


def rodela():
    """The round shield with the cross of the order in a wreath of leaves, a crown upon it: 1.0 wide, 1.5 high, the same from before and behind."""
    c = Clay((-0.62, -0.06, -0.2), (0.62, 1.52, 0.2), 0.0088)
    c.block((0, 0.02, 0), (0.34, 0.06, 0.15), 0.01)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y - 0.55) - 0.36, np.abs(z) - 0.055 - 0.03 * np.cos(np.clip(np.hypot(x, y - 0.55) / 0.36, 0, 1) * 1.45)), (-0.38, 0.17, -0.1), (0.38, 0.93, 0.1), 0.01)
    with c.within(rot(0, np.pi / 2), (0, 0.55, 0)):
        c.hoop((0, 0, 0), 0.39, 0.05, 0.01)
    c.ball((0, 0.12, 0), (0.16, 0.1, 0.09), 0.02).ball((0, 0.98, 0), (0.12, 0.07, 0.08), 0.02)
    for s in (-1, 1):
        with c.within(rot(0, np.pi / 2), (0, 0.55, 0.07 * s)):
            c.hoop((0, 0, 0), 0.345, 0.03, 0.006)
        order(c, (0, 0.55, 0.095 * s), 0.25, None, 0.02)
        for i in range(26):
            a = i / 26 * TURN
            at = V(np.cos(a) * 0.4, 0.55 + np.sin(a) * 0.4, 0.035 * s)
            go = V(-np.sin(a), np.cos(a), 0) * (1 if np.cos(a) > 0 else -1)
            c.line([at, at + go * 0.06 + V(np.cos(a), np.sin(a), 0) * 0.035 + V(0, 0, 0.02 * s), at + go * 0.12], [0.02, 0.028, 0.008], 0.006, 4)
        c.line([(0.34 * s, 0.1, 0), (0.46 * s, 0.14, 0.03), (0.5 * s, 0.26, 0), (0.42 * s, 0.3, 0), (0.4 * s, 0.23, 0)], [0.05, 0.05, 0.045, 0.035, 0.03], 0.01, 5)
    # The crown: a band with stones, eight leaves, bows that meet under a ball with a cross.
    c.hoop((0, 1.045, 0), 0.19, 0.045, 0.006, oval=0.72).ball((0, 1.02, 0), (0.17, 0.05, 0.12), 0.02)
    for i in range(12):
        a = i / 12 * TURN
        out = V(np.cos(a), 0, np.sin(a) * 0.72)
        c.ball(V(0, 1.045, 0) + out * 0.2, 0.024, 0.004)
        c.line([V(0, 1.09, 0) + out * 0.2, V(0, 1.18, 0) + out * 0.235], [0.03, 0.014], 0.006, 1)
        if i % 2 == 0:
            c.line([V(0, 1.14, 0) + out * 0.21, V(0, 1.25, 0) + out * 0.2, V(0, 1.31, 0) + out * 0.03], [0.02, 0.02, 0.02], 0.006, 5)
    c.ball((0, 1.34, 0), 0.042, 0.008).line([(0, 1.36, 0), (0, 1.48, 0)], 0.014, 0.004, 1).line([(-0.05, 1.43, 0), (0.05, 1.43, 0)], 0.013, 0.004, 1)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "alferez": (alferez, 1.0, (20000, 6500, 1500)), "abad": (abad, 1.0, (20000, 6500, 1500)), "grifo": (grifo, 1.0, (11000, 3600, 900)), "rodela": (rodela, 1.0, (8000, 2600, 700)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "calatravas.bin.gz")
