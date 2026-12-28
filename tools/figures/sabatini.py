"""The two youths who hold a horse, at the northern steps of the Jardines de Sabatini, shaped after photographs of the real ones: before the flank of
a walking horse with a long mane stands a young man in a cloak, one hand at the bridle, a round shield leaning at his foot.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/sabatini.py        all, into public/models/sabatini.bin.gz
  ... python tools/figures/sabatini.py look groom_a [groom_b]                                                      pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, rot
from espana import V, steed, tail
from person import Person


def groom(mirrored=False, cap=True, seed=1):
    """The horse walks forward (+z), the youth stands at its right shoulder and looks out to that side."""
    c, r = Clay((-1.12, -0.16, -1.2), (1.12, 2.28, 1.42), 0.0122), np.random.default_rng(seed)
    steed(c, [
        (-1, True, [(0.98, 0.5), (0.6, 0.58), (0.23, 0.76), (0.05, 0.86)]), (1, True, [(0.98, 0.5), (0.58, 0.42), (0.22, 0.24), (0.05, 0.28)]),
        (-1, False, [(0.98, -0.62), (0.58, -0.84), (0.2, -0.88), (0.05, -0.82)]), (1, False, [(0.98, -0.6), (0.6, -0.6), (0.2, -0.4), (0.05, -0.34)])],
        ((0, 1.24, 0.5), (-0.02, 1.76, 0.82), (-0.05, 1.7, 0.98), (-0.08, 1.33, 1.16)), (0.13, 0.03, 0.03), slim=0.98)
    # A long mane in waves down the side one sees, over neck and shoulder.
    for i, t in enumerate(np.linspace(0, 1, 15)):
        at = V(-0.01, 1.42 + 0.42 * t, 0.36 + 0.46 * t)
        a, b = r.uniform(-0.035, 0.035), r.uniform(-0.03, 0.03)
        c.line([at, at + (-0.12, -0.05, 0.01), at + (-0.2 + 0.06 * t, -0.2, 0.04 + a), at + (-0.235 + 0.08 * t, -0.36, 0.0 + b), at + (-0.235 + 0.09 * t, -0.5 - 0.06 * np.sin(i), 0.05 + a)], [0.036, 0.042, 0.038, 0.032, 0.008], 0.012, 6)
    tail(c, 1.24, 1.02, 2 + seed, -0.92)
    # A cloth over the back, with a fringe, and the breast strap.
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.3) ** 2 + ((y - 1.1) / 0.325) ** 2) - 1) * 0.3 - 0.014, np.maximum(np.abs(z + 0.08) - 0.3, 0.92 + 0.035 * np.abs(np.sin(z * 30)) - y)) * 0.8, (-0.36, 0.86, -0.42), (0.36, 1.5, 0.26), 0.01)
    for s in (-1, 1):
        c.line([(0.285 * s, 1.2, 0.22), (0.285 * s, 1.17, 0.5), (0.19 * s, 1.14, 0.7), (0, 1.12, 0.755)], 0.018, 0.006, 6)
    p = Person(weight=1, elbowR=(-0.4, 1.24, -0.12), handR=(-0.19, 1.05, 0.1), elbowL=(0.36, 1.3, 0.1), handL=(0.44, 1.46, 0.32), kneeR=(-0.16, 0.56, 0.2), footR=(-0.18, 0.1, 0.12), head=(0.0, 1.665, 0.03))
    p.c = c
    with c.within(rot(-1.05), V(-0.52, 0.0, 0.24), 1.04):
        p.body().leg("R", boot=0.35).leg("L", boot=0.35)
        # A tunic girt at the hips; the cloak hangs from both shoulders down to the ground and is drawn over the forward knee.
        p.robe(1.46, 0.6, ((0, 0.16), (0.3, 0.178), (0.45, 0.165), (0.6, 0.2), (1, 0.27)), ((0, 0.12), (0.3, 0.14), (0.45, 0.13), (0.6, 0.165), (1, 0.225)), seed, 19, (0.0, 0.012, 0.02, 0.035, 0.045))
        p.c.hoop((0, 1.06, 0.0), 0.168, 0.018, 0.008, oval=0.82)
        p.pull((0.7, 0.6, 0), 0.055, 0.009, seed=seed)
        p.cloak(1.5, 0.05, ((0, 2.3), (0.12, 1.9), (0.4, 1.35), (0.75, 1.5), (1, 1.75)), seed=seed + 4, off=-0.25, amp=0.05)
        c.line([(-0.2, 1.46, 0.09), (-0.05, 1.41, 0.15), (0.12, 1.45, 0.12), (0.2, 1.48, 0.04)], [0.03, 0.036, 0.036, 0.03], 0.014, 6)
        # An end of it falls beside the forward leg.
        for i in range(3):
            c.line([(-0.24 - 0.02 * i, 1.0, 0.1 - 0.05 * i), (-0.29 - 0.015 * i, 0.72, 0.1 - 0.06 * i), (-0.27, 0.4, 0.06 - 0.07 * i), (-0.3 - 0.01 * i, 0.08, 0.02 - 0.08 * i)], [0.016, 0.026, 0.03, 0.036], 0.014, 6)
        p.arm("R", 0.8).arm("L", 0.8)
        p.face(0.5, 0.02, hair="curls", seed=31 + seed)
        if cap:
            with c.within(rot(0.5, -0.06), p.j["head"]):
                c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.135) ** 2 + ((z + 0.005) / 0.145) ** 2) - 1, 0) * 0.17 + np.abs(y - 0.11 - 0.12 * x) * 0.9 - 0.036, (-0.16, 0.04, -0.17), (0.16, 0.19, 0.16), 0.02)
                c.hoop((0, 0.078, -0.004), 0.1, 0.016, 0.008, oval=1.08)
    # From the hand at the bridle a rein down to the bit.
    c.line([(-0.34, 1.5, 0.62), (-0.2, 1.42, 0.86), (-0.12, 1.36, 1.08)], 0.012, 0.004, 5)
    # The shield leans at his foot.
    with c.within(rot(-1.35, -0.28), V(-0.86, 0.27, 0.12)):
        c.put(lambda x, y, z: np.maximum(np.abs(z + 0.5 * (x * x + y * y)) - 0.018 - 0.012 * (np.hypot(x, y) > 0.235), np.hypot(x, y) - 0.275) * 0.8, (-0.29, -0.29, -0.1), (0.29, 0.29, 0.05), 0.006).ball((0, 0, 0.01), (0.05, 0.05, 0.035), 0.01)
    # The rock it is all cut with, holding the belly from below.
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x + 0.22) - 0.72, np.abs(z) - 1.08), np.abs(y + 0.06) - 0.09) + 0.011 * np.sin(x * 23 + 2 * np.sin(z * 5)) * np.sin(z * 9 + 3 * np.sin(x * 4 + y * 20) + 1) + 0.008 * np.sin(y * 60 + 3 * np.sin(z * 7)), (-1.0, -0.16, -1.14), (0.56, 0.06, 1.14), 0.02)
    c.line([(0.0, 0.0, -0.16), (0.02, 0.4, -0.12), (-0.02, 0.95, -0.1)], [0.2, 0.15, 0.17], 0.05, 6)
    if mirrored:
        c.d = c.d[::-1].copy()
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {"groom_a": (lambda: groom(), 1.18, (34000, 9000, 1700)), "groom_b": (lambda: groom(True, False, 4), 1.18, (34000, 9000, 1700))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "sabatini.bin.gz")
