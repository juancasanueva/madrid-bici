"""The carving over the great door of San Ginés on the Calle de Bordadores, shaped after photographs: the arms of a pope, a shield with three shells, a lion and a bend among scrolls, two keys crossed behind it, the crown of
three rings with its ribbons on it.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/gines.py            into public/models/gines.bin.gz
  ... python tools/figures/gines.py look papal                                                                     a picture of it, into shots/
"""
import sys

import numpy as np

import oriente
from hospicio import frond, oblong, pearls, scallop
from longoria import curl
from salesas import Relieved, carved

TURN = 2 * np.pi


def tiara(c, y, r, high):
    """The crown of a pope: a tall round cap, three rings of leaves about it, a ball and a cross, a ribbon down each side."""
    wide = lambda t: r * np.where(t < 0.55, 1 + 0.16 * np.sin(np.pi * t / 0.55 * 0.5), 1.16 * np.sqrt(np.clip(1 - ((t - 0.55) / 0.47) ** 2, 0, 1)))
    c.put(lambda x, v, z: (np.hypot(x, (z - 0.06) / 0.72) - wide(np.clip((v - y) / high, 0, 1))) * 0.6, (-r * 1.3, y, -0.06), (r * 1.3, y + high, r + 0.2), 0.02)
    for k, t in enumerate((0.03, 0.33, 0.62)):
        at = float(wide(np.array(t))) + 0.012
        ring = [(np.sin(a) * at, y + t * high, 0.06 + np.cos(a) * at * 0.72) for a in np.linspace(-1.7, 1.7, 15)]
        c.line(ring, 0.034, 0.01, 1).line([(p, q + 0.075, s) for p, q, s in ring], 0.018, 0.006, 1)
        pearls(c, [(p * 1.02, q + 0.038, s * 1.02) for p, q, s in ring], 0.017, 17)
        for a in np.linspace(-1.45, 1.45, 7):
            o = np.array([np.sin(a) * at, 0, np.cos(a) * at * 0.72])
            foot = np.array([0, y + t * high + 0.08, 0.06]) + o
            for lean, long in ((0, 0.13), (-0.05, 0.085), (0.05, 0.085)):
                c.line([foot, foot + np.array([lean * np.cos(a), long * 0.6, 0]) + o * 0.05, foot + np.array([lean * 1.3 * np.cos(a), long, 0]) + o * 0.12], [0.02, 0.026, 0.012], 0.008, 4)
    c.ball((0, y + high + 0.05, 0.06), 0.068, 0.012).block((0, y + high + 0.2, 0.06), (0.019, 0.1, 0.019), 0.004).block((0, y + high + 0.22, 0.06), (0.066, 0.019, 0.019), 0.004)
    for s in (-1, 1):
        c.line([(0.24 * s, y + 0.02, 0.03), (0.42 * s, y - 0.1, 0.05), (0.5 * s, y + 0.05, 0.07), (0.63 * s, y - 0.06, 0.05), (0.72 * s, y + 0.08, 0.05)], [0.045, 0.06, 0.062, 0.06, 0.05], 0.02, 5)


def papal():
    """The arms with keys and crown. 2.5 wide, 3.5 high, its foot at 0."""
    c = Relieved((-1.32, -0.05, -0.1), (1.32, 3.62, 0.56), 0.0135)
    mid = 1.1
    c.put(lambda x, y, z: np.maximum(oblong(x, y - mid, 0.86, 0.98, 2.4), np.abs(z - 0.02) - 0.08) * 0.9, (-0.95, 0.05, -0.1), (0.95, 2.2, 0.12), 0.02)
    # The keys lie crossed behind the shield, their bits up and outwards, their bows down.
    for s in (-1, 1):
        line = np.array([[-0.92 * s, 0.24, 0.06], [0.98 * s, 2.36, 0.06]])
        to = (line[1] - line[0]) / np.linalg.norm(line[1] - line[0])
        side = np.array([to[1] * s, -to[0] * s, 0])
        c.line([line[0], line[1]], 0.058, 0.01, 1)
        for t in (0.13, 0.82):
            c.ball(line[0] + (line[1] - line[0]) * t, 0.082, 0.015)
        for q in range(4):
            a = q / 4 * TURN + 0.785
            c.line([line[0] - to * 0.03 + np.array([np.cos(a), np.sin(a), 0]) * 0.115 + np.array([np.cos(b), np.sin(b), 0]) * 0.088 for b in np.linspace(0, TURN, 11)], 0.03, 0.008, 1)
        for t, long in ((-0.05, 0.3), (-0.16, 0.22), (-0.27, 0.3)):
            p = line[1] + to * t
            c.line([p, p + side * long], 0.047, 0.008, 1)
        c.line([line[1] - to * 0.05 + side * 0.31, line[1] - to * 0.27 + side * 0.31], 0.036, 0.008, 1)
    # The shield bulges; a rolled rim about it, scrolls and leaves at its edge.
    c.put(lambda x, y, z: np.maximum(oblong(x, y - mid, 0.6, 0.76, 2.5), np.abs(z - 0.2) - 0.1 + 0.28 * (x * x + (y - mid) ** 2)) * 0.8, (-0.68, 0.28, 0.02), (0.68, 1.92, 0.36), 0.015)
    c.put(lambda x, y, z: np.hypot(oblong(x, y - mid, 0.63, 0.79, 2.5), z - 0.17) - 0.042, (-0.74, 0.2, 0.08), (0.74, 1.98, 0.28), 0.012)
    for s in (-1, 1):
        for x, y, r, way, a in ((0.78, 1.82, 0.17, -1, 0.0), (0.82, 0.62, 0.16, 1, 0.0), (0.33, 0.17, 0.13, 1, 0.0), (0.86, 1.22, 0.11, 1, 0.0)):
            curl(c, x * s, y, 0.13, r, 1.35, 0.055, way * s, a if s > 0 else np.pi, 0.06)
        c.line([(0.3 * s, 2.02, 0.12), (0.62 * s, 1.98, 0.15), (0.74 * s, 1.68, 0.15), (0.7 * s, 1.3, 0.15), (0.79 * s, 0.98, 0.15), (0.72 * s, 0.62, 0.15), (0.48 * s, 0.32, 0.15), (0.2 * s, 0.14, 0.13)], [0.05, 0.075, 0.07, 0.055, 0.07, 0.075, 0.07, 0.05], 0.02, 5)
        for x, y, a, long in ((0.72, 1.5, -1.0, 0.3), (0.72, 0.82, -1.9, 0.28), (0.5, 0.26, -2.5, 0.3), (0.5, 2.0, -0.5, 0.26)):
            frond(c, x * s, y, 0.15, a * s, long, 0.1)
    frond(c, 0, 0.3, 0.15, np.pi, 0.3, 0.14)
    # Three shells in the upper part, under them a bend and a lion that rears.
    c.block((0, 1.42, 0.295), (0.53, 0.018, 0.02), 0.006)
    for x in (-0.34, 0, 0.34):
        scallop(c, x, 1.53, 0.25 - 0.1 * x * x * 4, 0.17, 0.0, 7, 1.1)
    c.line([(-0.46, 1.32, 0.25), (-0.02, 0.94, 0.3), (0.38, 0.52, 0.24)], [0.055, 0.06, 0.05], 0.012, 1)
    lion = lambda points, r: c.line([(x + 0.24, y + 1.12, 0.318 - 0.16 * abs(x + 0.24) - 0.28 * y * y + z) for x, y, z in points], r, 0.014, 5)
    lion([(-0.1, -0.24, 0), (-0.02, -0.06, 0.02), (0.04, 0.1, 0.02), (0.0, 0.2, 0.03)], [0.05, 0.062, 0.07, 0.058])
    c.ball((0.27, 1.34, 0.312), (0.07, 0.062, 0.05), 0.012)
    lion([(0.03, 0.08, 0.02), (-0.09, 0.1, 0.03), (-0.13, 0.17, 0.03)], [0.034, 0.028, 0.03])
    lion([(0.03, 0.0, 0.02), (-0.1, 0.01, 0.03), (-0.15, 0.06, 0.03)], [0.034, 0.028, 0.03])
    lion([(-0.08, -0.22, 0.01), (0.03, -0.3, 0.02), (0.0, -0.4, 0.01)], [0.045, 0.034, 0.03])
    lion([(-0.1, -0.22, 0.01), (-0.17, -0.3, 0.01), (-0.24, -0.34, 0.01)], [0.045, 0.03, 0.026])
    lion([(0.0, -0.18, 0), (0.15, -0.16, 0), (0.17, -0.02, 0), (0.1, 0.06, 0), (0.18, 0.14, 0)], [0.024, 0.02, 0.018, 0.018, 0.034])
    for x, y in ((-0.36, 0.72), (-0.18, 0.56), (-0.4, 0.98)):
        c.ball((x, y, 0.255), 0.042, 0.008)
    tiara(c, 2.12, 0.36, 1.12)
    return carved(c)


FIGURES = {"papal": (papal, 1.0, (26000, 7000, 1300))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "gines.bin.gz")
