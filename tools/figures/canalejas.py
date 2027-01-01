"""What is carved on three houses about the Plaza de Canalejas, shaped by formulas: a bear that holds a shield, two people in the dress of the sixteenth century, an eagle with two heads; a head in a winged cap with garlands; a face among flowers before a shell, two draped people with the tools of a counting house; an oval in a rolled frame under a lily with leaves and garlands, a console with a leaf of acanthus, the head of a flat pillar.
None of them is copied from the sculptures on the houses; everybody is clothed.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/canalejas.py        all, into public/models/canalejas.bin.gz
  ... python tools/figures/canalejas.py look osa [aguila ...]                                                       pictures of them, into shots/
"""
import sys

import numpy as np

import oriente
from almudena import ground, saint, toga
from clay import Clay, along, rot
from espana import Person, TURN, V, book, bun, ruff
from lealtad import dressed, goddess, plinth, thrown
from palaces import features, fruit


def osa():
    """A bear that sits upright, a shield before its belly. 1.3 high, its seat at 0."""
    c = Clay((-0.5, -0.03, -0.42), (0.5, 1.42, 0.62), 0.0098)
    c.ball((0, 0.4, -0.04), (0.33, 0.4, 0.28), 0.05).ball((0, 0.72, -0.03), (0.27, 0.28, 0.23), 0.08).ball((0, 1.02, 0.03), (0.19, 0.18, 0.19), 0.06)
    # Its muzzle, its ears, its eyes under a heavy brow.
    c.ball((0, 1.08, -0.02), (0.185, 0.14, 0.16), 0.06).line([(0, 1.01, 0.12), (0, 0.985, 0.2), (0, 0.98, 0.245)], [0.12, 0.1, 0.082], 0.04, 4).ball((0, 1.025, 0.318), (0.046, 0.032, 0.026), 0.008).line([(-0.07, 0.945, 0.25), (-0.03, 0.93, 0.31), (0, 0.945, 0.33), (0.03, 0.93, 0.31), (0.07, 0.945, 0.25)], 0.008, 0.004, 4, cut=True)
    for s in (-1, 1):
        c.ball((0.15 * s, 1.185, -0.01), (0.066, 0.068, 0.036), 0.012).ball((0.153 * s, 1.19, 0.03), (0.036, 0.038, 0.02), 0.006, cut=True)
        c.ball((0.082 * s, 1.07, 0.182), (0.026, 0.02, 0.02), 0.006, cut=True).ball((0.082 * s, 1.068, 0.172), 0.018, 0.003)
        # Hind legs that stretch to the front, soles up; arms about the rim of the shield.
        c.line([(0.2 * s, 0.24, 0.06), (0.32 * s, 0.25, 0.26), (0.3 * s, 0.14, 0.44)], [0.19, 0.155, 0.11], 0.04, 5).ball((0.3 * s, 0.14, 0.5), (0.085, 0.12, 0.06), 0.02)
        c.line([(0.22 * s, 0.84, 0.02), (0.36 * s, 0.66, 0.14), (0.25 * s, 0.56, 0.36)], [0.115, 0.1, 0.08], 0.03, 5)
        for k in range(4):
            c.limb(((0.2 - 0.005 * k) * s, 0.6 - 0.04 * k, 0.41), ((0.15 - 0.005 * k) * s, 0.59 - 0.04 * k, 0.45), 0.022, 0.012, 0.006).ball(((0.24 + 0.04 * k) * s, 0.235 - 0.012 * abs(k - 1.5), 0.545), (0.022, 0.03, 0.022), 0.006)
    # Fur in tufts that lie over one another.
    r = np.random.default_rng(5)
    for i in range(330):
        t, a = (i + 0.5) / 330, i * 2.39996
        y = 0.08 + 1.05 * t
        w = np.interp(y, [0.05, 0.35, 0.7, 0.95, 1.13], [0.3, 0.33, 0.27, 0.19, 0.14])
        if np.cos(a) > 0.25 and y < 0.85 or np.cos(a) > 0.1 and y > 0.9:
            continue
        o = V(np.sin(a), 0, np.cos(a) * 0.86)
        p = o * w + V(0, y, -0.03)
        c.line([p + (0, 0.05, 0) - o * 0.006, p + V(r.uniform(-0.014, 0.014), 0, 0), p - o * 0.004 + V(r.uniform(-0.024, 0.024), -0.06, 0)], [0.012, 0.022, 0.008], 0.02, 3)

    def shield(x, y, z):
        q = (x / 0.23) ** 2 + ((y - 0.5) / 0.3) ** 2
        return np.maximum((np.sqrt(q) - 1) * 0.23, np.abs(z - 0.41 - 0.05 * (1 - np.clip(q, 0, 1))) - 0.03) * 0.8
    c.put(shield, (-0.27, 0.16, 0.34), (0.27, 0.84, 0.52), 0.01)
    c.line([(np.sin(a) * 0.225, 0.5 + np.cos(a) * 0.295, 0.445) for a in np.linspace(0, TURN, 19)], 0.024, 0.006, 2)
    # A tree on it.
    c.limb((0, 0.34, 0.47), (0, 0.52, 0.485), 0.018, 0.014, 0.006)
    for a in np.linspace(0, TURN, 8)[:-1]:
        c.ball((np.sin(a) * 0.065, 0.58 + np.cos(a) * 0.065, 0.475), (0.04, 0.04, 0.025), 0.008)
    return c


def paje(seed, yaw, scholar):
    """Stands in hose and doublet under an open gown that reaches to the knees, its sleeves full, a flat cap on the head; one has a roll of paper and a book, the other a purse and a staff. 1.85 tall."""
    j = dict(weight=1, elbowR=(-0.3, 1.18, 0.04), handR=(-0.12, 1.16, 0.24), elbowL=(0.31, 1.18, 0.0), handL=(0.2, 1.02, 0.2)) if scholar else dict(weight=-1, elbowR=(-0.34, 1.2, 0.04), handR=(-0.37, 1.24, 0.28), elbowL=(0.31, 1.17, 0.02), handL=(0.16, 1.06, 0.22))
    p = Person(low=(-0.62, -0.08, -0.44), high=(0.62, 2.06, 0.5), cell=0.0102, **j)
    c = p.c
    p.body(full=1.1).leg("R", bare=False, thick=1.08).leg("L", bare=False, thick=1.08)
    # Doublet with slashes, a skirt of it over the hips.
    p.robe(1.44, 0.78, ((0, 0.18), (0.4, 0.168), (0.62, 0.15), (1, 0.225)), ((0, 0.13), (0.4, 0.145), (0.62, 0.125), (1, 0.185)), seed, 15, (0.0, 0.006, 0.01, 0.03))
    c.hoop((0, 1.12, 0.01), 0.15, 0.018, 0.006, oval=0.84)
    for i in range(5):
        for s in (-1, 1):
            c.line([(0.012 * s, 1.4 - 0.055 * i, 0.15), (0.07 * s, 1.385 - 0.055 * i, 0.148)], [0.008, 0.012], 0.004, 2)
    # The gown: open before, its collar laid back over the shoulders.
    p.cloak(1.49, 0.5, ((0, 1.0), (0.1, 0.62), (0.4, 0.5), (1, 0.55)), seed + 1, 0.0, amp=0.05)
    for s in (-1, 1):
        c.line([(0.04 * s, 1.5, -0.09), (0.17 * s, 1.47, 0.0), (0.15 * s, 1.34, 0.15), (0.13 * s, 1.0, 0.19), (0.17 * s, 0.56, 0.21)], [0.035, 0.05, 0.045, 0.036, 0.03], 0.014, 6)
        c.ball(p.j["shoulderR" if s < 0 else "shoulderL"] + V(0.045 * s, -0.03, 0), (0.105, 0.115, 0.1), 0.03)
        for k in range(5):
            a = (k - 2) * 0.5
            c.line([(0.19 * s, 1.52, 0.06 * np.sin(a)), ((0.3 + 0.01 * np.cos(a)) * s, 1.42, 0.1 * np.sin(a)), (0.28 * s, 1.3, 0.085 * np.sin(a))], [0.014, 0.022, 0.014], 0.012, 4)
    p.arm("R", 0.95, None, 1.12).arm("L", 0.95, None, 1.12)
    if scholar:
        c.limb((-0.24, 1.12, 0.25), (0.02, 1.24, 0.27), 0.03, 0.03, 0.005)
        book(c, (0.2, 1.05, 0.25), rot(0.15, 0.25, 0.1))
    else:
        c.limb((-0.38, 0.02, 0.28), (-0.37, 1.72, 0.27), 0.017, 0.017, 0.004).ball((-0.37, 1.75, 0.27), 0.035, 0.006)
        c.ball((0.15, 0.95, 0.25), (0.06, 0.075, 0.045), 0.012).line([(0.11, 1.02, 0.25), (0.15, 1.05, 0.26), (0.19, 1.02, 0.25)], 0.014, 0.006, 4)
    ruff(c, (p.j["neck"][0], 1.535, 0.02), 0.115, pleats=13)
    p.face(yaw, 0.06, beard=1 if scholar else 0, moustache=True, hair="neck", seed=seed)
    with c.within(rot(yaw, 0.06), p.j["head"]):
        c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.145) ** 2 + ((z + 0.01) / 0.15) ** 2) * 0.145 - 0.145 - 0.008 * np.sin(np.arctan2(x, z) * 9), np.abs(y - 0.118 - 0.12 * x) - 0.027) * 0.7, (-0.19, 0.05, -0.2), (0.19, 0.19, 0.18), 0.012)
        c.hoop((0, 0.085, -0.005), 0.1, 0.016, 0.006, oval=1.08).line([(-0.1, 0.14, 0.06), (-0.16, 0.2, 0.0), (-0.17, 0.2, -0.1)], [0.014, 0.024, 0.008], 0.008, 5)
    return ground(p, 0.3, 0.26)


def paje_a():
    return paje(41, 0.28, True)


def paje_b():
    return paje(57, -0.3, False)


def aguila():
    """An eagle with two heads, its wings spread, a shield on its breast, a crown over it. 2 wide, 2.1 high, its middle at 0, flat on the wall behind it at z 0."""
    c = Clay((-1.08, -1.08, -0.05), (1.08, 1.14, 0.34), 0.0125)
    c.ball((0, 0.02, 0.06), (0.27, 0.44, 0.14), 0.04).ball((0, -0.42, 0.05), (0.16, 0.2, 0.1), 0.06)
    for s in (-1, 1):
        # Neck and head, the beak turned outwards, a tuft of feathers.
        c.line([(0.08 * s, 0.3, 0.07), (0.17 * s, 0.52, 0.1), (0.15 * s, 0.68, 0.11), (0.22 * s, 0.78, 0.12)], [0.13, 0.095, 0.075, 0.07], 0.03, 5).ball((0.25 * s, 0.79, 0.12), (0.09, 0.075, 0.07), 0.02)
        c.line([(0.32 * s, 0.8, 0.12), (0.42 * s, 0.79, 0.12), (0.455 * s, 0.72, 0.12)], [0.05, 0.034, 0.012], 0.01, 4).line([(0.33 * s, 0.755, 0.12), (0.4 * s, 0.735, 0.12)], [0.026, 0.01], 0.006, 2).ball((0.275 * s, 0.81, 0.18), 0.02, 0.004)
        for k in range(6):
            c.line([((0.12 + 0.02 * (k % 2)) * s, 0.72 - 0.07 * k, 0.13), ((0.08 - 0.01 * (k % 2)) * s, 0.66 - 0.07 * k, 0.17), ((0.1 + 0.05 * (k % 3 - 1)) * s, 0.58 - 0.07 * k, 0.16)], [0.014, 0.026, 0.008], 0.008, 3)
        # The arm of the wing, seven long feathers that spread from it like fingers, two short rows over their roots.
        c.line([(0.16 * s, 0.22, 0.05), (0.42 * s, 0.5, 0.07), (0.66 * s, 0.72, 0.07), (0.84 * s, 0.84, 0.05)], [0.13, 0.1, 0.08, 0.05], 0.03, 6)
        for row, (n, long, lift, wide) in enumerate(((7, 1.0, 0.0, 0.062), (7, 0.55, 0.035, 0.055), (6, 0.3, 0.062, 0.045))):
            for i in range(n):
                t = i / (n - 1)
                root = V((0.3 + 0.5 * t) * s, 0.34 + 0.46 * t, 0.045 + lift)
                a = 0.1 + 1.0 * t
                way = V(np.sin(a) * s, -np.cos(a) * (1.0 - 0.35 * t), 0)
                far = long * (0.66 + 0.06 * np.sin(t * np.pi)) * (1 - 0.34 * t)
                c.line([root, root + way * far * 0.55 + V(0.02 * s, 0, 0.012), root + way * far + V(0, 0.02, -0.015)], [wide * 0.7, wide, wide * 0.42], 0.006, 4)
        # A leg with its claws.
        c.line([(0.12 * s, -0.36, 0.09), (0.27 * s, -0.5, 0.1), (0.34 * s, -0.64, 0.08)], [0.085, 0.06, 0.03], 0.02, 4)
        for d in (-1, 0, 1):
            c.line([(0.34 * s, -0.64, 0.08), ((0.36 + 0.07 * d) * s, -0.72, 0.11), ((0.37 + 0.1 * d) * s, -0.79, 0.07)], [0.024, 0.022, 0.006], 0.006, 3)
    for i in range(7):
        a = (i - 3) * 0.24
        c.line([(0.03 * (i - 3), -0.52, 0.05), (np.sin(a) * 0.3, -0.52 - np.cos(a) * 0.3, 0.07), (np.sin(a) * 0.52, -0.52 - np.cos(a) * 0.5, 0.04)], [0.04, 0.055, 0.03], 0.008, 4)

    def shield(x, y, z):
        w = 0.23 * np.sqrt(np.clip(1 - np.clip((0.02 - y) / 0.34, 0, 1) ** 2.4, 0, 1))
        edge = np.maximum(np.abs(x) - w, np.maximum(y - 0.27, -0.32 - y))
        lines = (np.abs(x) < 0.014) | (np.abs(y - 0.02) < 0.014)
        return np.maximum(edge, z - 0.235 + 0.5 * x * x + np.where(edge > -0.035, -0.02, 0) + np.where(lines, -0.014, 0)) * 0.75
    c.put(shield, (-0.27, -0.36, 0.1), (0.27, 0.31, 0.28), 0.008)
    # A closed crown between the heads.
    c.hoop((0, 0.88, 0.1), 0.13, 0.024, 0.006, oval=0.6)
    for s in (-1, 1):
        c.line([(0.1 * s, 0.875, 0.1), (0.15 * s, 0.87, 0.1), (0.2 * s, 0.83, 0.1)], [0.02, 0.022, 0.03], 0.008, 3)
    for i in range(5):
        a = (i - 2) * 0.62
        c.line([(np.sin(a) * 0.13, 0.89, 0.1 + np.cos(a) * 0.07), (np.sin(a) * 0.16, 0.99, 0.1 + np.cos(a) * 0.08), (0, 1.05, 0.1)], [0.022, 0.024, 0.016], 0.006, 4)
    c.ball((0, 1.08, 0.1), 0.03, 0.006)
    return c


def mercurio():
    """A head in a cap with wings over a shell, garlands from its shoulders, on a leaf that rolls up. 1.3 wide, 1.5 high, the chin about its middle; the wall behind it at z 0."""
    c = Clay((-0.72, -0.78, -0.05), (0.72, 0.8, 0.62), 0.0115)
    c.ball((0, -0.02, 0.1), (0.3, 0.2, 0.16), 0.03).line([(0, -0.05, 0.14), (0, 0.06, 0.24)], [0.13, 0.12], 0.04, 2)
    features(c, (0, 0.26, 0.3), 0.52)
    c.ball((0, 0.44, 0.24), (0.215, 0.14, 0.2), 0.02).hoop((0, 0.4, 0.27), 0.2, 0.026, 0.008, rot(0, -0.16), oval=1.02)
    for s in (-1, 1):
        for i in range(5):
            t = i / 4
            c.line([(0.17 * s, 0.42 + 0.03 * i, 0.26), ((0.34 + 0.05 * t) * s, 0.46 + 0.07 * i, 0.22), ((0.56 - 0.13 * t) * s, 0.46 + 0.085 * i, 0.16)], [0.03, 0.04, 0.012], 0.008, 4)
        for i in range(4):
            c.line([((0.17 + 0.012 * i) * s, 0.36 - 0.02 * i, 0.3 - 0.05 * i), ((0.23 + 0.01 * i) * s, 0.24 - 0.02 * i, 0.27 - 0.05 * i), ((0.2 + 0.02 * i) * s, 0.13 - 0.02 * i, 0.25 - 0.05 * i)], [0.026, 0.036, 0.018], 0.01, 5)
        # Drapery over the breast, the garland that hangs from a ribbon.
        c.line([(0.3 * s, 0.06, 0.12), (0.16 * s, -0.08, 0.25), (0, -0.14, 0.27)], [0.04, 0.045, 0.04], 0.014, 5)
        fruit(c, [(0.3 * s, 0.06, 0.14), (0.52 * s, -0.16, 0.16), (0.54 * s, -0.46, 0.1)], [0.05, 0.085, 0.035], 11 + s, 26, 0.012)
        c.line([(0.3 * s, 0.1, 0.1), (0.42 * s, 0.14, 0.1), (0.5 * s, 0.05, 0.08)], [0.02, 0.03, 0.01], 0.008, 4)
    for d in (-1, 0, 1):
        c.line([(0.07 * d, -0.14, 0.2), (0.13 * d, -0.34, 0.27), (0.1 * d, -0.56, 0.2), (0.02 * d, -0.72, 0.08)], [0.07, 0.085, 0.06, 0.02], 0.012, 6)
    c.limb((-0.3, -0.16, 0.13), (0.3, -0.16, 0.13), 0.075, 0.075, 0.02)
    return c


def flora():
    """A face with flowers in its hair before the rays of a shell, a garland with roses to both sides, a leaf that stands up at either end. 2.9 wide, 1.6 high, the chin about its middle; the wall behind it at z 0."""
    c = Clay((-1.52, -0.66, -0.05), (1.52, 1.02, 0.52), 0.0145)

    def shell(x, y, z):
        a, q = np.arctan2(x, y), np.hypot(x, y)
        on = 0.06 + 0.12 * np.clip(q / 0.72, 0, 1) ** 2 + 0.03 * np.abs(np.cos(a * 8))
        return np.maximum(np.maximum(q - 0.76 - 0.03 * np.abs(np.cos(a * 8)), -y - 0.05), np.maximum(z - on, -z - 0.04)) * 0.7
    c.put(shell, (-0.84, -0.1, -0.05), (0.84, 0.84, 0.3), 0.015)
    c.line([(np.sin(a) * 0.8, np.cos(a) * 0.8, 0.14) for a in np.linspace(-1.6, 1.6, 17)], 0.045, 0.01, 3)
    features(c, (0, 0.2, 0.24), 0.62)
    r = np.random.default_rng(8)
    for s in (-1, 1):
        for i in range(8):
            t = i / 7
            c.line([(0.02 * s, 0.52 - 0.02 * t, 0.34 - 0.2 * t), ((0.16 + 0.1 * t) * s, 0.46, 0.34 - 0.2 * t), ((0.27 + 0.1 * t) * s, 0.2 + 0.05 * np.sin(i), 0.28 - 0.16 * t), ((0.22 + 0.16 * t) * s, -0.08, 0.26 - 0.14 * t), ((0.3 + 0.2 * t) * s, -0.24 - 0.05 * (i % 3), 0.2 - 0.1 * t)], [0.024, 0.038, 0.042, 0.036, 0.012], 0.012, 6)
        # The garland, roses on it, a knot at its far end, a leaf.
        fruit(c, [(0.3 * s, -0.3, 0.16), (0.72 * s, -0.42, 0.2), (1.12 * s, -0.2, 0.14)], [0.07, 0.12, 0.06], 21 + s, 46, 0.014)
        for x, y, z, k in ((0.74, -0.34, 0.3, 0.12), (1.0, -0.22, 0.22, 0.085)):
            for i in range(6):
                a = i / 6 * TURN
                c.ball((x * s + np.cos(a) * k * 0.62, y + np.sin(a) * k * 0.62, z), (k * 0.44, k * 0.44, k * 0.3), 0.006)
            c.ball((x * s, y, z + k * 0.2), k * 0.3, 0.005)
        for d in (-1, 0, 1):
            c.line([(1.24 * s, -0.5, 0.07), ((1.26 + 0.05 * d) * s, -0.2, 0.15), ((1.28 + 0.1 * d) * s, 0.1, 0.14), ((1.3 + 0.16 * d) * s, 0.28 + 0.06 * (d == 0), 0.06)], [0.05, 0.07, 0.055, 0.018], 0.012, 5)
        c.ball((1.24 * s, -0.5, 0.08), (0.1, 0.08, 0.07), 0.012)
    for i in range(7):
        a = (i - 3) * 0.3
        p = V(np.sin(a) * 0.27, 0.27 + np.cos(a) * 0.33, 0.32)
        for k in range(5):
            b = k / 5 * TURN + r.uniform(0, 1)
            c.ball(p + V(np.cos(b) * 0.038, np.sin(b) * 0.038, 0), (0.03, 0.03, 0.02), 0.005)
        c.ball(p + V(0, 0, 0.018), 0.018, 0.004)
    c.line([(0, 0.66, 0.2), (0, 0.84, 0.2), (0, 0.97, 0.12)], [0.06, 0.075, 0.02], 0.012, 4)
    return c


def calculo():
    """Reckons: an old man in a wide cloak, a hand at his chin, a tablet and a pen in the other. 1.9 tall."""
    p = saint(63, weight=-1, elbowR=(-0.28, 1.16, 0.1), handR=(-0.06, 1.5, 0.16), elbowL=(0.29, 1.13, 0.0), handL=(0.16, 1.05, 0.2))
    toga(p, 65)
    p.arm("R", 0.9, None).arm("L", 0.95, None)
    with p.c.within(rot(0.3, -0.35, 0.05), (0.15, 1.1, 0.26)):
        p.c.block((0, 0, 0), (0.12, 0.16, 0.014), 0.004)
        for i in range(5):
            p.c.limb((-0.08, 0.1 - 0.045 * i, 0.016), (0.08 - 0.03 * (i % 2), 0.1 - 0.045 * i, 0.016), 0.005, 0.005, 0.002)
    p.face(-0.12, 0.16, beard=1, moustache=True, hair="short", seed=67)
    return ground(p, 0.34, 0.28)


def economia():
    """Saves: a woman in a long dress and a cloak, a coffer held before her, a hand on its lid. 1.9 tall."""
    p = goddess(weight=1, elbowR=(-0.29, 1.15, 0.05), handR=(-0.06, 1.17, 0.25), elbowL=(0.29, 1.12, 0.04), handL=(0.12, 1.0, 0.25))
    dressed(p, 71).arm("R", 0.7, None, 0.94).arm("L", 0.7, None, 0.94)
    c = p.c
    thrown(c, [(-0.2, 1.46, 0.02), (-0.24, 1.1, 0.12), (-0.1, 0.9, 0.19), (0.12, 0.9, 0.18), (0.27, 0.98, 0.02)], [(-0.28, 1.36, -0.06), (-0.3, 0.6, 0.08), (-0.12, 0.38, 0.27), (0.12, 0.42, 0.27), (0.29, 0.52, 0.02)], 5, 13)
    with c.within(rot(0.1, 0.1), (0.02, 1.07, 0.29)):
        c.block((0, 0, 0), (0.14, 0.07, 0.08), 0.006).put(lambda x, y, z: np.maximum(np.hypot(y - 0.06, z) - 0.085, np.abs(x) - 0.145), (-0.16, 0.02, -0.1), (0.16, 0.16, 0.1), 0.006)
        for x in (-0.09, 0.09):
            c.block((x, 0.02, 0), (0.014, 0.1, 0.088), 0.004)
    p.face(0.22, 0.12, hair=None, seed=73)
    bun(p, 0.22, 0.12)
    p.cloak(1.5, 0.12, ((0, 2.0), (0.12, 1.7), (0.4, 1.25), (1, 1.0)), 75, 0.0, amp=0.045)
    return plinth(p, -0.35, 0.35)


def curled(u, v, r, start, turns, n=22, shrink=0.8):
    """A line that rolls up about a place."""
    return [(u + np.cos(start + turns * TURN * t) * r * (1 - shrink * t), v + np.sin(start + turns * TURN * t) * r * (1 - shrink * t)) for t in np.linspace(0, 1, n)]


def blason():
    """A smooth oval in a rolled frame, a lily standing on it, leaves that bend out to both sides, garlands of fruit that hang from two rings. 2.5 wide, 2.3 high, the middle of the oval at 0; the wall behind it at z 0."""
    c = Clay((-1.32, -1.1, -0.06), (1.32, 1.32, 0.5), 0.0125)
    c.ball((0, 0, 0.0), (0.52, 0.56, 0.13), 0.02).ball((0, 0, 0.12), (0.3, 0.35, 0.17), 0.01)
    c.line([(np.sin(a) * 0.365, np.cos(a) * 0.415, 0.15) for a in np.linspace(0, TURN, 33)], 0.062, 0.012, 2).line([(np.sin(a) * 0.5, np.cos(a) * 0.53 - 0.06 * np.maximum(-np.cos(a), 0) ** 4, 0.09) for a in np.linspace(0, TURN, 33)], 0.052, 0.01, 2)
    # The lily: a leaf that stands up, two that bend over, a band, a point that hangs down over the oval.
    c.line([(0, 0.5, 0.2), (0, 0.72, 0.24), (0, 0.98, 0.28), (0, 1.24, 0.17)], [0.06, 0.075, 0.15, 0.018], 0.015, 7).line([(0, 0.78, 0.36), (0, 1.0, 0.43), (0, 1.16, 0.33)], 0.018, 0.012, 5)
    c.line([(0, 0.6, 0.24), (0, 0.42, 0.28), (0, 0.24, 0.28)], [0.07, 0.07, 0.012], 0.012, 5).line([(-0.17, 0.62, 0.25), (0, 0.63, 0.3), (0.17, 0.62, 0.25)], 0.045, 0.01, 4)
    for s in (-1, 1):
        c.line([(0.04 * s, 0.6, 0.22), (0.13 * s, 0.84, 0.25), (0.27 * s, 0.98, 0.24), (0.36 * s, 0.88, 0.22), (0.31 * s, 0.79, 0.22)], [0.05, 0.085, 0.09, 0.05, 0.014], 0.012, 7)
        c.line([(u, v, 0.2 + 0.05 * k / 22) for k, (u, v) in enumerate(curled(0.25 * s, 0.5, 0.17, np.pi if s > 0 else 0, -1.5 * s))], np.linspace(0.055, 0.03, 22), 0.006, 2)
        # Leaves: a rib, lobes to both sides of it that bend back.
        for rib, lobe, n in (([(0.4 * s, 0.1, 0.1), (0.62 * s, 0.34, 0.2), (0.92 * s, 0.3, 0.22), (1.25 * s, 0.02, 0.1)], 0.2, 8), ([(0.34 * s, 0.32, 0.1), (0.48 * s, 0.6, 0.18), (0.7 * s, 0.68, 0.2), (0.88 * s, 0.52, 0.1)], 0.15, 6)):
            line = along(rib, 8)
            c.line(line, np.linspace(0.065, 0.02, len(line)), 0.02, 1)
            for i in range(n):
                k = int((i + 0.6) / n * (len(line) - 3))
                o, d = line[k], line[k + 2] - line[k]
                d = d / np.linalg.norm(d)
                for e in (-1, 1):
                    side, l = V(-d[1] * e, d[0] * e, 0), lobe * (1 - 0.55 * i / n)
                    c.line([o, o + side * l * 0.55 + d * l * 0.35 + V(0, 0, 0.05), o + side * l + d * l * 0.95 + V(0, 0, -0.03)], [0.045, 0.055, 0.014], 0.018, 4)
        # Two rings, fruit that hangs out of them.
        c.line([((0.69 + np.sin(a) * 0.15) * s, -0.1 + np.cos(a) * 0.15, 0.14) for a in np.linspace(0, TURN, 17)], 0.04, 0.008, 2)
        fruit(c, [(0.69 * s, -0.08, 0.17), (0.75 * s, -0.45, 0.19), (0.72 * s, -0.96, 0.12)], [0.07, 0.125, 0.05], 31 + s, 52, 0.014)
    fruit(c, [(-0.68, -0.16, 0.15), (-0.42, -0.62, 0.2), (0, -0.84, 0.24), (0.42, -0.62, 0.2), (0.68, -0.16, 0.15)], [0.06, 0.11, 0.14, 0.11, 0.06], 37, 96, 0.014)
    return c


def mensula():
    """A console that rolls up twice, to the front under its lid and back at its foot, a leaf of acanthus laid over it. 0.6 wide, 1.5 high, its top at 0, 0.95 out from the wall at z 0."""
    c = Clay((-0.34, -1.56, -0.05), (0.34, 0.02, 0.98), 0.0105)
    spine = along([(0, -0.36, 0.66), (0, -0.62, 0.62), (0, -0.86, 0.42), (0, -1.08, 0.24), (0, -1.34, 0.16)], 5)
    thick = np.linspace(0.2, 0.1, len(spine))

    def body(x, y, z):
        d = np.minimum(np.hypot(y + 0.34, z - 0.62) - 0.25, np.hypot(y + 1.36, z - 0.14) - 0.12)
        for p, r in zip(spine, thick):
            d = np.minimum(d, np.hypot(y - p[1], z - p[2]) - r)
        # All that lies between the scroll and the wall is stone.
        d = np.minimum(d, np.maximum(np.maximum(z - np.interp(y, spine[::-1, 1], spine[::-1, 2]), -z - 0.04), np.maximum(y + 0.1, -(y + 1.36))) * 0.7)
        return np.maximum(d, np.abs(x) - 0.19) * 0.8
    c.put(body, (-0.24, -1.54, -0.05), (0.24, -0.06, 0.94), 0.012)
    c.block((0, -0.05, 0.44), (0.3, 0.05, 0.5), 0.008).block((0, -0.115, 0.42), (0.25, 0.03, 0.46), 0.008)
    for s in (-1, 1):
        for y, z, r, a, t in ((-0.34, 0.62, 0.21, np.pi / 2, -1.7), (-1.36, 0.14, 0.095, -np.pi / 2, -1.3)):
            c.line([(0.19 * s, v, u) for u, v in curled(z, y, r, a, t)], np.linspace(0.034, 0.02, 22), 0.006, 1)
    # The leaf: a rib down the middle, lobes that bend over its edges, its tip rolled outwards.
    front = [V(0, -0.14, 0.86), V(0, -0.34, 0.89), V(0, -0.58, 0.82), V(0, -0.84, 0.62), V(0, -1.06, 0.42), V(0, -1.28, 0.34)]
    line = along(front, 5)
    c.line(line, np.linspace(0.035, 0.065, len(line)), 0.015, 1)
    c.ball(line[-1] + V(0, 0.0, 0.05), (0.13, 0.055, 0.06), 0.02)
    for i in range(7):
        k = 2 + int(i * (len(line) - 7) / 6)
        o, l = line[k], 0.2 - 0.008 * i
        for s in (-1, 1):
            c.line([o + V(0.01 * s, 0.03, -0.01), o + V(0.11 * s, -0.01, 0.015), o + V(l * s, -0.085, -0.05), o + V((l + 0.012) * s, -0.13, -0.02)], [0.038, 0.058, 0.048, 0.016], 0.014, 5)
    return c


def capitel():
    """The head of a flat pillar: two rows of leaves that bend over, a scroll at either corner, a flower under the lid. 0.92 wide, 0.82 high, its foot at 0, the wall behind it at z 0."""
    c = Clay((-0.5, -0.03, -0.04), (0.5, 0.84, 0.42), 0.0088)
    c.block((0, 0.38, 0.05), (0.33, 0.38, 0.1), 0.006).block((0, 0.79, 0.1), (0.46, 0.03, 0.2), 0.005).block((0, 0.745, 0.09), (0.42, 0.02, 0.17), 0.005)
    c.limb((-0.36, 0.02, 0.13), (0.36, 0.02, 0.13), 0.035, 0.035, 0.006)
    for x in np.linspace(-0.32, 0.32, 9):
        c.ball((x, 0.095, 0.155), 0.034, 0.005)

    def leaf(x, foot, high, wide, out):
        """A leaf that bends over at its tip, a rib on it, lobes at its edges."""
        rib = along([(x, foot, 0.15), (x, foot + high * 0.5, 0.17 + out * 0.3), (x, foot + high * 0.92, 0.18 + out * 0.8), (x, foot + high * 0.86, 0.2 + out * 1.15)], 5)
        c.line(rib, np.linspace(wide * 0.5, wide * 0.2, len(rib)), 0.014, 1).line([p + V(0, 0.005, wide * 0.42) for p in rib[:-2]], 0.012, 0.006, 1)
        for i in range(4):
            o, l = rib[2 + 3 * i], wide * (0.95 - 0.1 * i)
            for s in (-1, 1):
                c.line([o, o + V(l * 0.55 * s, 0.035, 0.018), o + V(l * s, 0.03, 0.005)], [wide * 0.32, wide * 0.28, 0.01], 0.01, 4)
    for x in (-0.235, 0, 0.235):
        leaf(x, 0.13, 0.27, 0.115, 0.09)
    for x in (-0.12, 0.12):
        leaf(x, 0.3, 0.27, 0.095, 0.1)
    for s in (-1, 1):
        c.line([(0.05 * s, 0.42, 0.17), (0.12 * s, 0.62, 0.2), (0.22 * s, 0.71, 0.23), (0.33 * s, 0.72, 0.25)], [0.03, 0.035, 0.035, 0.03], 0.01, 5)
        c.put(lambda x, y, z, s=s: np.maximum(np.hypot(x - 0.345 * s, y - 0.58) - 0.13, np.abs(z - 0.15) - 0.1), (0.345 * s - 0.15, 0.44, 0.04), (0.345 * s + 0.15, 0.72, 0.27), 0.012)
        c.line([(u, v, 0.255 + 0.04 * k / 21) for k, (u, v) in enumerate(curled(0.345 * s, 0.58, 0.135, np.pi / 2, -1.7 * s))], np.linspace(0.036, 0.024, 22), 0.006, 1)
    for i in range(5):
        a = i / 5 * TURN
        c.ball((np.sin(a) * 0.055, 0.73 + np.cos(a) * 0.055, 0.27), (0.04, 0.04, 0.03), 0.006)
    c.ball((0, 0.73, 0.295), 0.028, 0.004)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away. Nobody comes nearer than the height they stand at, five metres and more.
FIGURES = {"osa": (osa, 1.0, (7000, 2400, 620)), "paje_a": (paje_a, 1.06, (9000, 3000, 700)), "paje_b": (paje_b, 1.06, (9000, 3000, 700)), "aguila": (aguila, 1.0, (5600, 2000, 700)),
           "mercurio": (mercurio, 1.0, (8000, 2600, 700)), "flora": (flora, 1.0, (12000, 3800, 1100)), "calculo": (calculo, 1.0, (9000, 3000, 700)), "economia": (economia, 1.0, (9000, 3000, 700)), "blason": (blason, 1.0, (11000, 3600, 1000)), "mensula": (mensula, 1.0, (4200, 1300, 360)), "capitel": (capitel, 1.0, (5200, 1700, 440))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "canalejas.bin.gz")
