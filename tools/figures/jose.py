"""What is carved on the church of San José, shaped by formulas: Our Lady of Mount Carmel for the niche over the great door, on a cloud with the heads of children in it; the shield of her order before two wings, over the window of the house beside the church. Neither follows the carving stroke for stroke: only what they stand for is the same.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/jose.py        all, into public/models/jose.bin.gz
  ... python tools/figures/jose.py look carmen [escudo]                                                        pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from cibeles import child
from clay import Clay, rot
from espana import V
from museo import dressed, goddess, thrown
from person import TURN
from salesas import cheeks, feathers


def carmen():
    """Our Lady: her weight on one leg, a wide cloak gathered across her, the Child on her left arm with a hand held out, her other hand open; under her a cloud with four heads of children. For somebody 1.75 metres tall; 2.06 high without her crown, which is of gilded iron."""
    p = goddess(weight=-1, elbowR=(-0.29, 1.17, 0.02), handR=(-0.24, 1.06, 0.27), elbowL=(0.28, 1.15, 0.03), handL=(0.17, 1.1, 0.26), head=(-0.03, 1.69, 0.04))
    p.c = Clay((-0.62, -0.42, -0.42), (0.62, 1.94, 0.6), 0.0094)
    dressed(p, 43).arm("R", 1.0, ((0.3, 0.6, 0.8), (0.6, -0.2, 0.7)), 0.94).arm("L", 1.0, ((-0.2, 1, 0.1), (-0.8, 0.1, 0.4)), 0.92)
    c = p.c
    p.cloak(1.46, 0.02, ((0, 2.5), (0.1, 2.1), (0.3, 1.7), (1, 1.9)), 23, amp=0.06, wide=((0, 0.1), (0.05, 0.19), (0.12, 0.235), (0.4, 0.28), (1, 0.36)))
    # The cloak drawn across her in deep folds, its end over the arm that carries the Child.
    thrown(c, [(-0.28, 1.12, 0.02), (-0.13, 0.99, 0.2), (0.08, 1.02, 0.235), (0.27, 1.1, 0.13)], [(-0.39, 0.34, 0.06), (-0.2, 0.1, 0.29), (0.12, 0.34, 0.345), (0.37, 0.8, 0.13)], 11, 13)
    thrown(c, [(0.17, 1.05, 0.24), (0.2, 0.8, 0.27), (0.19, 0.5, 0.28), (0.21, 0.17, 0.29)], [(0.33, 1.04, 0.0), (0.4, 0.8, 0.02), (0.4, 0.5, 0.02), (0.45, 0.24, 0.05)], 17, 5, out=(0.6, 0, 0.8))
    # A scarf about her neck, a fold blown out from her shoulder.
    thrown(c, [(-0.17, 1.5, 0.0), (-0.07, 1.42, 0.12), (0.06, 1.42, 0.12), (0.16, 1.5, 0.0)], [(-0.21, 1.42, 0.05), (-0.09, 1.26, 0.19), (0.07, 1.26, 0.19), (0.2, 1.42, 0.05)], 5, 5)
    c.line([(-0.2, 1.44, -0.04), (-0.32, 1.42, -0.06), (-0.4, 1.34, -0.02), (-0.34, 1.26, 0.0)], [0.05, 0.06, 0.05, 0.03], 0.02, 4)
    r = np.random.default_rng(8)
    at, yaw, size = (0.23, 1.05, 0.22), -0.45, 0.5
    k = child(c, r, at, yaw, dict(kneeR=(-0.14, 0.52, 0.27), kneeL=(0.14, 0.5, 0.27), footR=(-0.1, 0.18, 0.28), footL=(0.18, 0.22, 0.33), elbowR=(-0.26, 0.96, 0.12), handR=(-0.24, 1.12, 0.28), elbowL=(0.3, 0.96, 0.08), handL=(0.44, 0.94, 0.26)), (0.25, 0.05), size)
    with c.within(rot(yaw), at, size):
        k.robe(1.08, 0.5, ((0, 0.13), (0.2, 0.18), (0.55, 0.19), (1, 0.24)), ((0, 0.12), (0.2, 0.16), (0.55, 0.18), (1, 0.23)), 6, 13, (0.0, 0.016, 0.03, 0.04))
        for q in (-1, 1):
            c.line([(0.1 * q, 0.6, 0.1), (0.14 * q, 0.55, 0.29), (0.14 * q, 0.42, 0.33)], [0.13, 0.12, 0.1], 0.05, 4)
    p.face(0.16, 0.14, hair=None, seed=5, size=0.97, veil=True)
    # The cloud she stands on: heaps of it, four heads with small wings.
    for x, y, z, a, b, d in ((0, -0.24, 0.02, 0.44, 0.15, 0.34), (-0.27, -0.1, 0.14, 0.2, 0.12, 0.2), (0.26, -0.12, 0.12, 0.2, 0.13, 0.22), (0.0, -0.08, 0.22, 0.24, 0.12, 0.17), (-0.1, -0.2, 0.32, 0.2, 0.11, 0.13), (0.2, -0.26, 0.3, 0.2, 0.1, 0.12)):
        c.ball((x, y, z), (a, b, d), 0.03)
    comb = np.random.default_rng(3).uniform(0, 6, 3)
    c.press(lambda x, y, z: 0.012 * np.sin(np.hypot(x * 1.0 + 0.1 * np.sin(6 * z + comb[0]), (y + 0.3) * 1.3) * 62 + comb[1]) * np.clip((-0.02 - y) * 20, 0, 1) * np.clip(z * 20, 0, 1), (-0.6, -0.34, 0.0), (0.6, 0.0, 0.55))
    for (x, y, z), way, wing in (((-0.42, -0.1, 0.24), (-0.6, 0.1), 0.0), ((0.02, -0.06, 0.42), (-0.25, 0.15), 0.26), ((0.2, -0.17, 0.44), (0.3, -0.1), 0.24), ((0.42, 0.02, 0.26), (0.5, 0.05), 0.0)):
        cheeks(c, r, (x, y, z), way, 0.92, wing, int(9 + 10 * x))
    return c.block((0, -0.36, 0.04), (0.5, 0.05, 0.36), 0.01)


def escudo():
    """The shield of her order: an oval with a cross on a hill and three stars, wings spread behind it, scrolls that roll in over it with the head of a child between them, a crown of open bows on top. 1.9 wide, 2.05 high, its foot at 0."""
    c = Clay((-0.98, -0.05, -0.1), (0.98, 2.12, 0.62), 0.0105)
    # The field: a cartouche of rolled strips.
    c.ball((0, 0.92, 0.08), (0.37, 0.54, 0.16), 0.03).ball((0, 0.98, 0.16), (0.31, 0.42, 0.15), 0.008)
    a = np.linspace(0, TURN, 29)
    c.line(np.stack([np.sin(a) * 0.315, 0.98 + np.cos(a) * 0.43, 0.2 + 0 * a], 1), 0.034, 0.008, 1)
    z = lambda x, y: 0.16 + 0.15 * np.sqrt(max(1 - (x / 0.31) ** 2 - ((y - 0.98) / 0.42) ** 2, 0.05))
    c.line([(-0.24, 0.78, z(-0.24, 0.78)), (-0.12, 0.82, z(-0.12, 0.82)), (0, 0.96, z(0, 0.96)), (0.12, 0.82, z(0.12, 0.82)), (0.24, 0.78, z(0.24, 0.78))], 0.02, 0.008, 3)
    c.block((0, 1.12, 0.31), (0.018, 0.17, 0.02), 0.004).block((0, 1.2, 0.31), (0.08, 0.018, 0.02), 0.004)
    for x, y in ((-0.17, 1.06), (0.17, 1.06), (0, 0.76)):
        for i in range(4):
            o = V(np.cos(i * np.pi / 4), np.sin(i * np.pi / 4), 0) * 0.045
            c.line([V(x, y, z(x, y) + 0.004) - o, V(x, y, z(x, y) + 0.012) + o], 0.012, 0.003, 1)
    for s in (-1, 1):
        # Two pairs of wings, one lifted, one that hangs down under the shield.
        feathers(c, s, (0.2 * s, 1.0, 0.07), 0.72, 0.62, 3 + s, 9)
        feathers(c, s, (0.12 * s, 0.6, 0.09), 0.62, 0.12, 7 + s, 9)
        # Strips that roll in at the top and at the foot, with a ribbon at the side.
        b = np.linspace(0, 6.6, 20)
        for (x, y, r, turn, up) in ((0.27, 1.5, 0.15, 2.2, 1), (0.2, 0.3, 0.12, -1.6, -1)):
            c.line(np.stack([(x + np.cos(turn + b * up) * r * (1 - b / 9)) * s, y + np.sin(turn + b * up) * r * (1 - b / 9), 0.2 + 0.014 * b], 1), 0.045, 0.01, 1).ball((x * s, y, 0.18), (r * 0.8, r * 0.8, 0.09), 0.02)
        c.line([(0.34 * s, 1.44, 0.14), (0.5 * s, 1.48, 0.2), (0.6 * s, 1.38, 0.14), (0.68 * s, 1.42, 0.08)], [0.04, 0.055, 0.045, 0.025], 0.015, 5).line([(0.26 * s, 0.34, 0.1), (0.42 * s, 0.36, 0.17), (0.5 * s, 0.26, 0.12), (0.6 * s, 0.28, 0.06)], [0.04, 0.05, 0.04, 0.02], 0.015, 5)
    c.block((0, 0.16, 0.12), (0.18, 0.1, 0.12), 0.03).ball((0, 0.05, 0.1), (0.1, 0.06, 0.1), 0.02).block((0, 0.92, -0.02), (0.3, 0.5, 0.07), 0.05)
    cheeks(c, np.random.default_rng(6), (0, 1.56, 0.27), (0, 0.18), 1.25, 0.0, 5)
    c.line([(-0.16, 1.41, 0.3), (0, 1.37, 0.36), (0.16, 1.41, 0.3)], 0.045, 0.015, 4)
    # The crown: a band over the child's head, three leaves on it, held by the scrolls.
    t = np.linspace(-1.25, 1.25, 11)
    c.line(np.stack([np.sin(t) * 0.33, 1.72 + 0.05 * np.cos(t), 0.08 + np.cos(t) * 0.3], 1), 0.05, 0.008, 1).ball((0, 1.72, 0.1), (0.31, 0.09, 0.28), 0.02).limb((0, 0.08, 0.06), (0, 1.74, 0.06), 0.13, 0.13, 0.03)
    for q in (-1.05, 0, 1.05):
        o = V(np.sin(q), 0, np.cos(q))
        at = V(0, 1.8, 0.08) + o * 0.31
        side = V(np.cos(q), 0, -np.sin(q))
        c.line([at, at + (0, 0.12, 0)], [0.05, 0.03], 0.008, 1).ball(at + V(0, 0.18, 0), (0.04, 0.07, 0.04), 0.006).ball(at + V(0, 0.1, 0) + side * 0.065, 0.036, 0.006).ball(at + V(0, 0.1, 0) - side * 0.065, 0.036, 0.006)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {"carmen": (carmen, 1.0, (26000, 8000, 1900)), "escudo": (escudo, 1.0, (16000, 5400, 1500))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "jose.bin.gz")
