"""What grows on the walls of the Palacio Longoria, shaped after photographs of the real house: women with long hair before a shell like wings, stems that hang from it,
flowers and ribbons over the windows, leaves under the balconies, the openwork of stone on the round tower, the windows in the roof, the hood over a loggia.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/longoria.py        all, into public/models/longoria.bin.gz
  ... python tools/figures/longoria.py look dama [stem ...]                                                       pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, rot
from espana import V
from palaces import features

TURN = 2 * np.pi
# As round as the tower is, and as its crown.
TOWER, CROWN = 4.64, 4.95


class Bent(Clay):
    """Made on a flat wall and then laid about a tower so wide."""
    round = TOWER

    def skin(self, faces, blur=0.5):
        out = super().skin(faces, blur)
        for f in out:
            x, y, z = f["at"].T
            a, r = x / self.round, self.round + z
            f["at"] = np.stack([np.sin(a) * r, y, np.cos(a) * r - self.round], 1).astype(np.float32)
            n = f["normal"]
            f["normal"] = np.stack([n[:, 0] * np.cos(a) + n[:, 2] * np.sin(a), n[:, 1], n[:, 2] * np.cos(a) - n[:, 0] * np.sin(a)], 1).astype(np.float32)
        return out


def daisy(c, x, y, z, r, many=9, turn=0.0, up=0.0):
    """An open flower that looks out from the wall: broad petals with a hollow each, a button in the middle."""
    with c.within(rot(0, up, 0), (x, y, z)):
        for i in range(many):
            b = turn + i / many * TURN
            c.ball((np.cos(b) * r * 0.62, np.sin(b) * r * 0.62, 0.02 * r), (r * 0.42, r * 0.225, r * 0.15), 0.05 * r, rot(0, 0, -b))
            c.line([(np.cos(b) * r * 0.45, np.sin(b) * r * 0.45, r * 0.2), (np.cos(b) * r * 0.9, np.sin(b) * r * 0.9, r * 0.17)], r * 0.05, 0.03 * r, 1, cut=True)
        c.ball((0, 0, r * 0.12), (r * 0.27, r * 0.27, r * 0.2), 0.03 * r)
    return c


def curl(c, x, y, z, r, turns, thick, way=1, start=0.0, out=0.0):
    """A stem that rolls in: its outer end at the angle start; way: 1 against the clock."""
    n = int(9 * turns) + 4
    t = np.linspace(0, 1, n)
    a, q = start + way * t * turns * TURN, r * (1 - 0.86 * t)
    c.line(np.stack([x + np.cos(a) * q, y + np.sin(a) * q, z + out * t], 1), thick * (1 - 0.5 * t), thick * 0.25, 1)
    c.ball((x + np.cos(a[-1]) * q[-1] * 0.4, y + np.sin(a[-1]) * q[-1] * 0.4, z + out), thick * 0.95, thick * 0.3)
    return c


def leaf(c, points, wide, k=0.02):
    """A fleshy leaf along a line: thin at its foot, broad, and rolled at the tip."""
    c.line(points, [wide * 0.4, wide * 0.85, wide, wide * 0.8, wide * 0.35], k, 5)
    return c


def flor():
    """One flower with two leaves, 0.66 across."""
    c = Clay((-0.4, -0.38, -0.06), (0.4, 0.38, 0.2), 0.0085)
    daisy(c, 0, 0, 0.05, 0.33, 10)
    c.ball((0, 0, 0.0), (0.2, 0.2, 0.07), 0.02)
    return c


def dama():
    """A woman's face, her hair falling to both sides, before a shell that spreads like the wings of a bat; under it a palm whose fingers bend out to both sides. 2.3 wide, 2.3 high, her chin about its middle."""
    c = Bent((-1.2, -1.2, -0.1), (1.2, 1.16, 0.5), 0.0125)

    def wings(x, y, z):
        q = np.abs(x)
        top = 0.62 + 0.36 * np.clip(q / 1.05, 0, 1) ** 2.2 + 0.05 * np.cos(x * 11)
        foot = -0.32 + 0.34 * np.clip(q / 1.05, 0, 1) ** 1.2
        ribs = 0.03 * np.cos(np.arctan2(x, y + 0.75) * 21)
        on = 0.05 + 0.12 * np.clip(q, 0, 1.1) ** 2 + 0.1 * np.clip(y - 0.2, 0, 1) + ribs * np.clip(q * 2.4, 0, 1)
        return np.maximum(np.maximum(np.maximum(y - top, foot - y), q - 1.08), np.maximum(z - on, -z - 0.08)) * 0.62
    c.put(wings, (-1.1, -0.36, -0.08), (1.1, 1.1, 0.34), 0.02)
    # Rolled edges of the wings.
    for s in (-1, 1):
        c.line([(0.1 * s, 0.66, 0.14), (0.45 * s, 0.7, 0.16), (0.8 * s, 0.84, 0.2), (1.08 * s, 1.03, 0.2)], [0.05, 0.05, 0.045, 0.03], 0.02, 6)
        c.line([(1.08 * s, 1.03, 0.2), (1.06 * s, 0.55, 0.2), (1.0 * s, 0.16, 0.17), (0.74 * s, -0.14, 0.12), (0.4 * s, -0.36, 0.1)], [0.03, 0.05, 0.055, 0.05, 0.04], 0.02, 6)
        curl(c, 1.0 * s, -0.02, 0.14, 0.13, 1.3, 0.045, s, TURN * (0.25), 0.03)
    features(c, (0, 0.2, 0.2), 0.56)
    r = np.random.default_rng(3)
    for s in (-1, 1):
        # Locks from the parting over the ears, down on the shoulders, rolled up at the end.
        for i in range(6):
            t = i / 5
            c.line([(0.01 * s, 0.49 - 0.02 * t, 0.36 - 0.2 * t), ((0.13 + 0.07 * t) * s, 0.45 + 0.02 * t, 0.36 - 0.2 * t), ((0.225 + 0.06 * t) * s, 0.24, 0.27 - 0.14 * t), ((0.2 + 0.09 * t) * s, 0.0, 0.24 - 0.12 * t), ((0.26 + 0.12 * t) * s, -0.2 - 0.03 * i, 0.2 - 0.09 * t), ((0.2 + 0.24 * t) * s, -0.4 - 0.05 * np.cos(i), 0.16 - 0.04 * t)], [0.035, 0.05, 0.05, 0.045, 0.045, 0.022], 0.01, 6)
        curl(c, (0.5 + r.uniform(-0.02, 0.02)) * s, -0.46, 0.12, 0.11, 1.2, 0.035, -s, TURN * (0.25), 0.03)
        daisy(c, 0.25 * s, 0.45, 0.2, 0.1, 6)
    daisy(c, 0, 0.56, 0.3, 0.12, 7, up=-0.4)
    # The palm: its fingers go out and down, as the heads of the blind arches beside it.
    c.line([(0, -1.18, 0.05), (0, -0.8, 0.09), (0, -0.4, 0.12)], [0.1, 0.1, 0.13], 0.04, 5)
    for s in (-1, 1):
        for i, (x, y) in enumerate(((0.3, -0.36), (0.55, -0.42), (0.8, -0.56), (0.98, -0.78))):
            c.line([(0.03 * s, -1.12 + 0.12 * i * 0, 0.06), (0.1 * s, -0.78, 0.12), (x * 0.62 * s, y - 0.09, 0.14 - 0.01 * i), (x * s, y - 0.12, 0.09), ((x + 0.1) * s, y - 0.3, 0.05)], [0.04, 0.055, 0.06, 0.05, 0.02], 0.016, 6)
    return c


def stem():
    """What hangs from the palm: two wet stems that wind about each other, with leaves and buds at their knots. 2.2 long, from y = 0 down."""
    c = Bent((-0.3, -2.3, -0.06), (0.3, 0.06, 0.2), 0.0085)
    y = np.linspace(0, -2.05, 34)
    for s in (-1, 1):
        x = s * (0.045 + 0.055 * np.sin(-y * 2.1)) * np.cos(-y * 5.2) + 0.03 * np.sin(y * 3)
        c.line(np.stack([x, y, 0.035 + 0.02 * s * np.sin(-y * 5.2)], 1), np.linspace(0.034, 0.014, 34), 0.012, 1)
    for i, at in enumerate((-0.28, -0.62, -0.98, -1.36, -1.72)):
        s = -1 if i % 2 else 1
        w = 0.055 - 0.006 * i
        c.ball((0, at, 0.05), (0.06, 0.05, 0.05), 0.015)
        leaf(c, [(0, at, 0.05), (0.07 * s, at - 0.05, 0.08), (0.15 * s, at - 0.14, 0.09), (0.18 * s, at - 0.27, 0.06), (0.12 * s, at - 0.36, 0.03)], w, 0.012)
        leaf(c, [(0, at, 0.05), (-0.05 * s, at + 0.05, 0.07), (-0.12 * s, at + 0.05, 0.08), (-0.17 * s, at - 0.04, 0.06), (-0.14 * s, at - 0.13, 0.03)], w * 0.8, 0.012)
        c.ball((0.02 * s, at + 0.02, 0.1), 0.032, 0.008)
    curl(c, 0.03, -2.12, 0.04, 0.09, 1.1, 0.024, 1, TURN * 0.25)
    return c


def corona():
    """Over a window of the first floor: ribbons that roll out from a bunch in the middle, come down beside the window and end in a flower with a tail. 2.4 wide; the head of the window lies at y = 0, the cornice at 1.25."""
    c = Clay((-1.26, -0.72, -0.07), (1.26, 1.32, 0.36), 0.0125)
    r = np.random.default_rng(8)
    # The lip over the window, bent like a bow.
    c.line([(-0.98, 0.02, 0.06), (-0.6, 0.12, 0.13), (0, 0.17, 0.17), (0.6, 0.12, 0.13), (0.98, 0.02, 0.06)], [0.06, 0.07, 0.075, 0.07, 0.06], 0.02, 7)
    c.line([(-0.86, 0.12, 0.03), (-0.5, 0.25, 0.07), (0, 0.3, 0.09), (0.5, 0.25, 0.07), (0.86, 0.12, 0.03)], 0.04, 0.015, 7)
    for s in (-1, 1):
        # The great ribbon in two strands, and what fills it.
        for d in (0.0, 0.085):
            c.line([(0.08 * s, 0.5 + d, 0.12), (0.3 * s, 0.74 + d, 0.13), (0.62 * s, 0.98 + d * 0.8, 0.12), (0.95 * s, 1.0 + d, 0.1), (1.13 * s, 0.8 + d * 0.4, 0.09), (1.06 * s, 0.5, 0.08), (0.98 * s, 0.2, 0.08), (0.99 * s, -0.02, 0.08)], [0.05, 0.05, 0.045, 0.045, 0.045, 0.045, 0.04, 0.035], 0.014, 6)
        curl(c, 0.72 * s, 0.68, 0.07, 0.21, 1.5, 0.05, s, TURN * 0.25, 0.04)
        curl(c, 0.38 * s, 1.08, 0.06, 0.13, 1.3, 0.042, -s, TURN * 0.75, 0.04)
        daisy(c, 1.0 * s, -0.08, 0.09, 0.15, 8, 0.3)
        leaf(c, [(1.0 * s, -0.16, 0.05), (0.96 * s, -0.28, 0.08), (1.03 * s, -0.4, 0.08), (0.98 * s, -0.54, 0.06), (1.04 * s, -0.68, 0.03)], 0.055, 0.014)
        for i in range(4):
            leaf(c, [((0.12 + 0.09 * i) * s, 0.42 - 0.02 * i, 0.07), ((0.22 + 0.11 * i) * s, 0.52 + 0.01 * i, 0.13), ((0.32 + 0.12 * i) * s, 0.55 - 0.03 * i, 0.15), ((0.42 + 0.12 * i) * s, 0.48 - 0.04 * i, 0.12), ((0.48 + 0.12 * i) * s, 0.36 - 0.03 * i, 0.05)], 0.05, 0.014)
    # The bunch: a shell of leaves, three flowers.
    for i in range(7):
        a = np.pi * (0.1 + 0.8 * i / 6)
        leaf(c, [(0, 0.55, 0.1), (np.cos(a) * 0.12, 0.55 + np.sin(a) * 0.16, 0.18), (np.cos(a) * 0.24, 0.55 + np.sin(a) * 0.34, 0.21), (np.cos(a) * 0.34, 0.55 + np.sin(a) * 0.5, 0.18), (np.cos(a) * 0.4, 0.55 + np.sin(a) * 0.56, 0.1)], 0.065, 0.012)
    daisy(c, 0, 0.55, 0.2, 0.18, 8)
    for s in (-1, 1):
        daisy(c, 0.27 * s, 0.4, 0.15, 0.12, 7, r.uniform(0, 1))
    c.line([(-0.5, 0.34, 0.08), (0, 0.32, 0.12), (0.5, 0.34, 0.08)], 0.05, 0.02, 4)
    return c


def friso():
    """A field of the frieze: a daisy, stems that swing out from it and roll in to both sides, buds. 2.7 wide, 1.0 high, its middle at 0."""
    c = Clay((-1.44, -0.62, -0.06), (1.44, 0.68, 0.26), 0.012)
    daisy(c, 0, 0.04, 0.09, 0.33, 11)
    c.ball((0, 0.04, 0.03), (0.22, 0.22, 0.09), 0.03)
    for s in (-1, 1):
        c.line([(0.1 * s, -0.12, 0.05), (0.38 * s, -0.32, 0.08), (0.75 * s, -0.24, 0.09), (0.98 * s, 0.06, 0.08), (1.18 * s, 0.3, 0.07), (1.36 * s, 0.32, 0.04)], [0.065, 0.075, 0.07, 0.065, 0.06, 0.03], 0.02, 7)
        c.line([(0.1 * s, 0.2, 0.05), (0.34 * s, 0.4, 0.07), (0.66 * s, 0.42, 0.08), (0.92 * s, 0.24, 0.08), (0.98 * s, 0.04, 0.07)], [0.055, 0.06, 0.06, 0.06, 0.055], 0.02, 7)
        curl(c, 0.62 * s, 0.1, 0.06, 0.2, 1.5, 0.058, s, TURN * 0.75, 0.04)
        curl(c, 1.16 * s, -0.12, 0.05, 0.2, 1.4, 0.055, -s, TURN * 0.25, 0.04)
        c.ball((1.16 * s, -0.12, 0.07), (0.1, 0.1, 0.07), 0.03)
        for i, (x, y, a) in enumerate(((0.42, 0.42, 1.2), (0.78, 0.36, 0.7), (0.5, -0.3, -1.9), (0.86, -0.12, -0.8), (1.1, 0.24, 1.7), (0.3, 0.02, 0.1))):
            d = V(np.cos(a) * s, np.sin(a), 0)
            leaf(c, [V(x * s, y, 0.05), V(x * s, y, 0.09) + d * 0.07, V(x * s, y, 0.1) + d * 0.14, V(x * s, y, 0.08) + d * 0.2, V(x * s, y, 0.04) + d * 0.24], 0.062, 0.015)
    return c


def hojas():
    """Leaves that carry a balcony: they rise from a knot on the wall, spread and roll over under the slab. 1.7 wide, 1.1 high, 0.95 out; the slab at y = 0."""
    c = Clay((-0.92, -1.15, -0.06), (0.92, 0.04, 1.0), 0.0135)
    c.line([(0, -1.05, 0.05), (0, -0.8, 0.1), (0, -0.5, 0.22), (0, -0.25, 0.4), (0, -0.05, 0.6)], [0.05, 0.11, 0.16, 0.2, 0.16], 0.03, 6)
    for i, a in enumerate(np.linspace(-1.3, 1.3, 7)):
        far = (0.92 if i % 2 else 0.78) - 0.1 * abs(a)
        o, side = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a))
        top = -0.07 if i % 2 else -0.2
        way = [V(0.05 * np.sin(a), -0.95, 0.08), V(0, -0.66, 0.06) + o * 0.18, V(0, -0.36, 0.04) + o * 0.42, V(0, top - 0.04, 0.02) + o * far * 0.78, V(0, top - 0.1, 0.0) + o * far * 0.98]
        leaf(c, way, 0.12, 0.03)
        # Lobes to both sides of the leaf, wider in its middle, and its rib.
        for t, w in ((0.3, 0.11), (0.5, 0.16), (0.7, 0.17), (0.88, 0.12)):
            q = V(0, -0.72 + (0.62 + top) * t, 0.05) + o * (0.16 + far * 0.72 * t)
            for s in (-1, 1):
                c.ball(q + side * w * 0.75 * s + (0, 0.02, 0), (0.075, 0.085, 0.06), 0.03, rot(a, -0.5, 0.5 * s))
        c.line([way[1] + (0, 0.05, 0.1), way[2] + o * 0.11, way[3] + (0, -0.02, 0) + o * 0.1], 0.018, 0.02, 5, cut=True)
    daisy(c, 0, -0.5, 0.42, 0.2, 9, up=0.5)
    curl(c, -0.16, -1.02, 0.05, 0.1, 1.2, 0.035, 1, TURN * 0.25)
    curl(c, 0.16, -1.02, 0.05, 0.1, 1.2, 0.035, -1, TURN * 0.25)
    return c


def cresta():
    """An eighth of the crown of stone on the tower: a post that rolls over at its head, stems in loops to both sides, a flower in each, rails below and above. 3.9 long, 1.75 high."""
    c = Bent((-1.98, -0.02, -0.2), (1.98, 1.85, 0.3), 0.014)
    c.round = CROWN
    half = np.pi * CROWN / 8 + 0.02
    x = np.linspace(-half, half, 41)
    c.line(np.stack([x, np.full(41, 0.09), np.full(41, 0.0)], 1), 0.1, 0.02, 1)
    top = lambda q: 1.02 + 0.2 * np.cos(np.clip(np.abs(q) / half, 0, 1) * np.pi) ** 2 - 0.12 * np.exp(-((np.abs(q) - half) / 0.3) ** 2)
    c.line(np.stack([x, top(x), np.full(41, 0.0)], 1), 0.085, 0.02, 1)
    # The post: broad, swung out at its foot and at its head.
    c.line([(0, 0.05, 0.03), (0, 0.45, 0.0), (0, 0.95, 0.03), (0, 1.35, 0.08)], [0.17, 0.12, 0.14, 0.17], 0.03, 6)
    for s in (-1, 1):
        c.line([(0.09 * s, 0.1, 0.12), (0.06 * s, 0.6, 0.09), (0.1 * s, 1.1, 0.13), (0.13 * s, 1.42, 0.16)], 0.035, 0.012, 6)
        curl(c, 0.12 * s, 1.52, 0.1, 0.15, 1.3, 0.055, -s, TURN * 0.75, 0.05)
    c.ball((0, 1.62, 0.12), (0.12, 0.13, 0.12), 0.04)
    for s in (-1, 1):
        c.line([(0.12 * s, 0.24, 0), (0.42 * s, 0.3, 0.03), (0.62 * s, 0.62, 0.05), (0.42 * s, 0.92, 0.04), (0.14 * s, 0.98, 0)], [0.06, 0.055, 0.06, 0.055, 0.06], 0.02, 7)
        c.line([(0.6 * s, 0.6, 0.04), (0.8 * s, 0.32, 0.04), (1.12 * s, 0.2, 0.02), (1.5 * s, 0.32, 0.03), (1.66 * s, 0.62, 0.03), (1.5 * s, 0.9, 0.02), (1.3 * s, 1.0, 0)], [0.06, 0.055, 0.05, 0.055, 0.06, 0.055, 0.05], 0.02, 7)
        c.line([(1.66 * s, 0.62, 0.03), (1.82 * s, 0.4, 0.02), (half * s, 0.28, 0)], [0.05, 0.05, 0.05], 0.02, 5).line([(1.66 * s, 0.62, 0.03), (1.84 * s, 0.8, 0.02), (half * s, 0.9, 0)], [0.05, 0.05, 0.05], 0.02, 5)
        daisy(c, 1.1 * s, 0.62, 0.05, 0.27, 9)
        c.line([(0.92 * s, 0.86, 0.0), (1.1 * s, 0.62, 0.0), (1.28 * s, 0.36, 0.0)], 0.05, 0.02, 3).line([(1.32 * s, 0.84, 0.0), (1.1 * s, 0.62, 0.0), (0.86 * s, 0.4, 0.0)], 0.045, 0.02, 3)
        daisy(c, 0.97 * s, 1.3, 0.04, 0.17, 8)
        for d in (-1, 1):
            leaf(c, [(0.97 * s, 1.16, 0.0), ((0.97 + 0.16 * d) * s, 1.28, 0.04), ((0.97 + 0.27 * d) * s, 1.27, 0.05), ((0.97 + 0.37 * d) * s, 1.2, 0.03), ((0.97 + 0.45 * d) * s, 1.12, 0)], 0.07, 0.016)
    return c


def oculo():
    """A window in the roof: a round head of flowing stone, its shoulders swing down to both sides, flowers on top. The opening is 0.84 wide, from 0.22 to 1.5; 2.2 wide, 2.1 high, its front at z = 0."""
    c = Clay((-1.16, -0.02, -1.1), (1.16, 2.12, 0.3), 0.0135)

    def body(x, y, z):
        q = np.abs(x)
        arch = np.where(y > 0.98, np.hypot(x, y - 0.98) - 0.66, q - 0.66)
        skirt = q - (0.66 + 0.42 * np.clip(1 - y / 0.62, 0, 1) ** 2.2)
        return np.maximum(np.maximum(np.minimum(arch, np.maximum(skirt, y - 0.62)), -y), np.maximum(z - 0.0, -z - 1.06)) * 0.75
    c.put(body, (-1.12, 0, -1.08), (1.12, 1.68, 0.02), 0.01)

    def hole(x, y, z):
        return np.maximum(np.maximum(np.where(y > 1.08, np.hypot(x, y - 1.08) - 0.42, np.abs(x) - 0.42), 0.22 - y), np.maximum(-z - 0.5, z - 0.4)) * 0.9
    c.cut(hole, (-0.45, 0.2, -0.52), (0.45, 1.52, 0.42), 0.01)
    # The hood that goes round it and rolls in at both feet.
    n = 21
    a = np.linspace(np.pi, 0, n)
    round_ = np.stack([np.cos(a) * 0.58, 1.02 + np.sin(a) * 0.58, np.full(n, 0.06)], 1)
    c.line(np.vstack([[(-0.92, 0.3, 0.05), (-0.72, 0.5, 0.06), (-0.6, 0.74, 0.06)], round_, [(0.6, 0.74, 0.06), (0.72, 0.5, 0.06), (0.92, 0.3, 0.05)]]), 0.095, 0.03, 1)
    c.line(np.vstack([[(-0.5, 0.26, 0.03)], np.stack([np.cos(a) * 0.47, 1.06 + np.sin(a) * 0.47, np.full(n, 0.03)], 1), [(0.5, 0.26, 0.03)]]), 0.045, 0.015, 1)
    c.line([(-0.62, 0.17, 0.04), (0, 0.13, 0.08), (0.62, 0.17, 0.04)], 0.08, 0.02, 5)
    for s in (-1, 1):
        curl(c, 0.93 * s, 0.17, 0.05, 0.14, 1.2, 0.065, -s, TURN * 0.25, 0.04)
        daisy(c, 0.55 * s, 1.5, 0.1, 0.16, 7, up=-0.3)
        leaf(c, [(0.2 * s, 1.62, 0.06), (0.34 * s, 1.74, 0.12), (0.5 * s, 1.72, 0.14), (0.68 * s, 1.58, 0.1), (0.76 * s, 1.38, 0.04)], 0.09, 0.02)
    for i in range(5):
        b = np.pi * (0.16 + 0.68 * i / 4)
        leaf(c, [(0, 1.58, 0.06), (np.cos(b) * 0.1, 1.58 + np.sin(b) * 0.13, 0.12), (np.cos(b) * 0.2, 1.58 + np.sin(b) * 0.27, 0.13), (np.cos(b) * 0.29, 1.58 + np.sin(b) * 0.4, 0.09), (np.cos(b) * 0.33, 1.58 + np.sin(b) * 0.45, 0.02)], 0.07, 0.015)
    daisy(c, 0, 1.62, 0.12, 0.15, 8)
    return c


def remate():
    """What stands on the cornice of a pavilion: a stem that parts into three rolls, a shell between them. 1.4 wide, 1.25 high, its foot at 0."""
    c = Clay((-0.8, -0.04, -0.3), (0.8, 1.34, 0.34), 0.0125)
    c.block((0, 0.06, 0), (0.55, 0.08, 0.22), 0.02)
    c.line([(0, 0.05, 0), (0, 0.4, 0), (0, 0.8, 0.02)], [0.2, 0.17, 0.14], 0.03, 5)
    for s in (-1, 1):
        c.line([(0.12 * s, 0.1, 0), (0.3 * s, 0.28, 0.02), (0.5 * s, 0.4, 0.02), (0.62 * s, 0.58, 0.02)], [0.12, 0.12, 0.1, 0.09], 0.03, 6)
        curl(c, 0.47 * s, 0.62, 0.02, 0.19, 1.3, 0.1, s, 0 if s > 0 else TURN * 0.5, 0.05)
        c.line([(0.14 * s, 0.2, 0.16), (0.16 * s, 0.6, 0.14), (0.22 * s, 0.98, 0.12)], [0.045, 0.045, 0.04], 0.014, 5)
        curl(c, 0.16 * s, 1.0, 0.03, 0.18, 1.2, 0.09, -s, TURN * 0.25, 0.04)
    c.ball((0, 1.12, 0.03), (0.15, 0.15, 0.13), 0.03)
    daisy(c, 0, 0.62, 0.16, 0.16, 8)
    return c


def dosel():
    """The hood over the loggia in the middle of a front: a bent roof of stone on the two columns, which stand 2.1 apart and 0.85 out; leaves fall from it to both sides, a wave with a flower stands on it. y = 0 is where the heads of the columns end."""
    c = Clay((-2.0, -1.5, -0.12), (2.0, 1.9, 1.45), 0.017)

    def roof(x, y, z):
        q = np.sqrt((x / 1.5) ** 2 + ((z - 0.05) / 1.16) ** 2 + (np.maximum(y - 0.1, 0) / 0.98) ** 2)
        inner = np.sqrt((x / 1.18) ** 2 + ((z - 0.05) / 0.92) ** 2 + (np.maximum(y - 0.0, 0) / 0.74) ** 2)
        return np.maximum(np.maximum(np.maximum((q - 1) * 0.95, (1 - inner) * 0.85), 0.02 - y), -z - 0.1) * 0.8
    c.put(roof, (-1.55, 0, -0.1), (1.55, 1.12, 1.25), 0.02)
    # The beam between the columns: a bow with a fringe under it.
    c.line([(-1.12, 0.02, 0.86), (-0.9, 0.42, 1.0), (-0.45, 0.68, 1.12), (0, 0.76, 1.15), (0.45, 0.68, 1.12), (0.9, 0.42, 1.0), (1.12, 0.02, 0.86)], [0.17, 0.13, 0.11, 0.12, 0.11, 0.13, 0.17], 0.03, 7)
    for i in range(9):
        t = (i - 4) / 4
        x, y, z = 0.72 * t, 0.62 - 0.2 * t * t, 1.12 - 0.12 * t * t
        c.line([(x, y + 0.06, z), (x + 0.02, y - 0.06, z + 0.02), (x, y - 0.15, z)], [0.05, 0.05, 0.02], 0.014, 4)
    for s in (-1, 1):
        # A roll over each column.
        c.line([(1.05 * s, 0.0, 0.85), (1.16 * s, 0.35, 0.95), (1.1 * s, 0.75, 0.98), (0.95 * s, 1.05, 0.95)], [0.2, 0.17, 0.15, 0.12], 0.04, 6)
        curl(c, 1.02 * s, 1.18, 0.95, 0.2, 1.3, 0.085, s, TURN * 0.25, 0.05)
        daisy(c, 1.12 * s, 0.72, 1.12, 0.2, 9)
        r = np.random.default_rng(20 + s)
        for i in range(6):
            t = i / 5
            x, z, deep = 1.2 + 0.4 * t, 0.96 - 0.84 * t, -0.62 - 0.5 * np.sin(t * 2.5) - r.uniform(0, 0.12)
            n = 6
            for k in range(n):
                q = k / (n - 1)
                y = 0.42 - 0.3 * t + (deep - 0.42 + 0.3 * t) * q
                c.ball(((x + 0.07 * np.sin(q * 5 + i * 1.7)) * s, y, z + 0.05 * np.cos(q * 6 + i)), (0.15 * (1.05 - 0.55 * q), 0.17 * (1.05 - 0.35 * q), 0.1), 0.05, rot(0.6 * s, 0.3, (0.5 if k % 2 else -0.5) * s))
            c.line([(x * s * 0.95, 0.42 - 0.28 * t, z * 0.95), (x * s, 0.0 - 0.1 * t, z), ((x + 0.05) * s, deep, z - 0.02)], [0.09, 0.07, 0.03], 0.03, 6)
    # The wave on top, and its flower.
    c.line([(-0.95, 1.0, 0.8), (-0.6, 1.3, 0.85), (-0.25, 1.36, 0.88), (0, 1.55, 0.9), (0.25, 1.36, 0.88), (0.6, 1.3, 0.85), (0.95, 1.0, 0.8)], [0.12, 0.13, 0.12, 0.13, 0.12, 0.13, 0.12], 0.03, 6)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(z - 0.82) - 0.1, y - 1.3 + 0.32 * np.abs(x) ** 2), np.maximum(0.7 - y, np.abs(x) - 0.95)) * 0.7, (-0.98, 0.7, 0.7), (0.98, 1.32, 0.94), 0.03)
    daisy(c, 0, 1.28, 1.0, 0.27, 10)
    for s in (-1, 1):
        curl(c, 0.52 * s, 1.08, 0.94, 0.18, 1.3, 0.055, -s, TURN * 0.25, 0.05)
    return c


def baranda():
    """A field of the parapet of a balcony: whips of stone that part and meet again, a flower in the middle, light between them. 1.9 long, 1.0 high, its foot at 0."""
    c = Clay((-1.0, -0.03, -0.12), (1.0, 1.06, 0.2), 0.0115)
    c.line([(-0.97, 0.08, 0), (0, 0.06, 0), (0.97, 0.08, 0)], 0.075, 0.02, 4)
    c.line([(-0.97, 0.95, 0.02), (-0.45, 0.88, 0.02), (0, 0.97, 0.03), (0.45, 0.88, 0.02), (0.97, 0.95, 0.02)], 0.075, 0.02, 6)
    daisy(c, 0, 0.5, 0.05, 0.23, 9)
    for s in (-1, 1):
        c.line([(0, 0.7, 0.02), (0.24 * s, 0.82, 0.04), (0.48 * s, 0.66, 0.06), (0.4 * s, 0.4, 0.06), (0.16 * s, 0.24, 0.03), (0.04 * s, 0.1, 0)], [0.05, 0.05, 0.055, 0.055, 0.05, 0.05], 0.018, 7)
        c.line([(0.94 * s, 0.9, 0.0), (0.84 * s, 0.64, 0.05), (0.62 * s, 0.5, 0.06), (0.46 * s, 0.56, 0.05)], [0.06, 0.06, 0.055, 0.05], 0.018, 6)
        c.line([(0.94 * s, 0.1, 0.0), (0.86 * s, 0.34, 0.05), (0.66 * s, 0.46, 0.06)], [0.06, 0.06, 0.05], 0.018, 6)
        curl(c, 0.63 * s, 0.24, 0.02, 0.13, 1.3, 0.042, -s, TURN * 0.25, 0.04)
        curl(c, 0.7 * s, 0.76, 0.02, 0.1, 1.2, 0.036, s, TURN * 0.75, 0.04)
        c.line([(0.62 * s, 0.12, 0.0), (0.6 * s, 0.22, 0.01)], 0.04, 0.02, 1).line([(0.72 * s, 0.86, 0.0), (0.7 * s, 0.8, 0.01)], 0.04, 0.02, 1)
        c.line([(0.16 * s, 0.42, 0.0), (0.42 * s, 0.42, 0.03)], 0.04, 0.02, 1)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "dama": (dama, 1.0, (9500, 2800, 800)), "stem": (stem, 1.0, (3200, 1000, 420)), "corona": (corona, 1.0, (9500, 2800, 450)), "friso": (friso, 1.0, (8000, 2400, 400)), "hojas": (hojas, 1.0, (7000, 2000, 380)), "cresta": (cresta, 1.0, (11000, 3200, 650)),
    "oculo": (oculo, 1.0, (7500, 2600, 1200)), "remate": (remate, 1.0, (4000, 1100, 260)), "dosel": (dosel, 1.0, (11000, 3200, 650)), "flor": (flor, 1.0, (1600, 500, 110)), "baranda": (baranda, 1.0, (6500, 1900, 380)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "longoria.bin.gz")
