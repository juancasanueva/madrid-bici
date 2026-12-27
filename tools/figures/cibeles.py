"""The figures of the Plaza de Cibeles, shaped after photographs of the real ones: the goddess on her throne, her lions, the children behind
the chariot, its wheels and its body, the mound of rock it rolls over.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/cibeles.py        all, into public/models/cibeles.bin.gz
  ... python tools/figures/cibeles.py look cybele [wheel ...]                                                      pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot, steps
from espana import Person, V, bodice, hanging, over, skirt
from oriente import locks
from person import TURN, folds


def leaf(c, root, way, up, long, wide, k=0.02, lobes=4, thick=0.03, rise=1.0):
    """An acanthus leaf: a rib that rises and rolls over, fingers to both sides."""
    root, way, up = V(*root), V(*way) / np.linalg.norm(way), V(*up) / np.linalg.norm(up)
    side = np.cross(way, up)
    at = lambda t: root + way * long * (t - 0.25 * t ** 3) + up * long * rise * (0.62 * np.sin(t * 2.4) * t ** 0.3 * 0.7)
    c.line([at(t) for t in (0, 0.3, 0.6, 0.85, 1.0)], [thick * 1.1, thick, thick * 0.9, thick * 0.8, thick * 0.6], k, 4)
    for i in range(lobes):
        t = 0.12 + 0.8 * i / lobes
        w = wide * (0.55 + 0.45 * np.sin(np.pi * min(t + 0.25, 1)))
        for s in (-1, 1):
            c.line([at(t), at(min(t + 0.1, 1)) + side * s * w * 0.55 + up * 0.02 * long, at(min(t + 0.24, 1.05)) + side * s * w - up * 0.06 * long], [thick * 0.9, thick * 0.95, thick * 0.35], k * 0.6, 3)
    return c


def scroll(c, at, r, thick, turn, turns=1.6, k=0.008, way=1):
    """A volute that lies in the plane of x and y of its own turn."""
    pts = []
    for t in np.linspace(0, 1, int(12 * turns)):
        a, q = way * t * turns * TURN, r * (1 - 0.82 * t)
        pts.append((np.cos(a) * q, np.sin(a) * q, 0))
    with c.within(turn, at):
        c.line(pts, np.linspace(thick, thick * 0.6, len(pts)), k, 2).ball((0, 0, 0), r * 0.17, 0.004)
    return c


def cybele():
    """Mother of the gods, wrapped in her mantle, a crown of towers over her curls; the right hand lies in her lap, the left holds the key."""
    up = 0.15
    p = lifted = None
    j = dict(pelvis=(0, 0.55, 0), waist=(0, 0.715, 0.0), chest=(0, 0.93, 0.0), neck=(0, 1.095, 0), head=(0.0, 1.262, 0.035), hipR=(-0.1, 0.53, 0.03), hipL=(0.1, 0.53, 0.03),
             kneeR=(-0.15, 0.57, 0.45), kneeL=(0.15, 0.53, 0.47), footR=(-0.16, 0.0, 0.42), footL=(0.17, -0.06, 0.52), shoulderR=(-0.19, 1.035, 0), shoulderL=(0.19, 1.04, 0),
             elbowR=(-0.29, 0.79, 0.05), elbowL=(0.3, 0.8, 0.1), handR=(-0.03, 0.69, 0.33), handL=(0.24, 0.93, 0.34))
    p = Person(cell=0.0088, low=(-0.62, -0.06, -0.56), high=(0.62, 1.72, 0.86), **{n: (x, y + up, z) for n, (x, y, z) in j.items()})
    c, r = p.c, np.random.default_rng(8)
    p.body(full=0.94)
    bodice(p, 6, 0.018, 1.06 + up)
    skirt(p, 0.02, 7, 1.02, 21)
    p.arm("R", 1.05, ((0.1, -0.9, 0.3), (0.9, -0.1, 0.5)), 0.9).arm("L", 1.05, None, 0.9)
    # The mantle: from both shoulders over the arms, gathered in the lap, and down on either side of the seat.
    p.cloak(1.09 + up, 0.5 + up, ((0, 1.75), (0.25, 1.85), (0.6, 1.7), (1, 1.5)), 9, 0.1, wide=((0, 0.1), (0.05, 0.19), (0.14, 0.245), (0.45, 0.3), (1, 0.31)), deep=((0, 0.09), (0.05, 0.115), (0.14, 0.15), (0.45, 0.17), (1, 0.22)), amp=0.035, thick=0.016, many=15)
    for i in range(7):
        t = i / 6
        c.line([(0.3 - 0.02 * i, 0.9 + up - 0.1 * t, 0.02 + 0.1 * t), (0.2, 0.7 + up - 0.02 * t, 0.2 + 0.12 * t), (0.0, 0.66 + up - 0.05 * t, 0.26 + 0.16 * t), (-0.22, 0.66 + up - 0.12 * t, 0.2 + 0.18 * t), (-0.3, 0.5 + up - 0.16 * t, 0.12 + 0.18 * t)], [0.018, 0.028, 0.03, 0.028, 0.018], 0.02, 5)
    hanging(c, -1, -0.02, 0.36, 0.66 + up, 0.2, 0.07, 3, 0.235, 0.028)
    hanging(c, 1, 0.0, 0.42, 0.62 + up, 0.12, 0.07, 5, 0.235, 0.028)
    for i in range(6):
        # Long folds that fall over the front from the left knee.
        x, w = 0.0 + 0.055 * i + 0.014 * r.normal(), r.uniform(0.7, 1.25)
        c.line([(0.09 + (x - 0.09) * 0.6, 0.66 + up, 0.42), (x, 0.52 + up, 0.545 - 0.3 * abs(x - 0.14)), (x + 0.03 * r.normal(), 0.28 + up, 0.6), (x + 0.02 * r.normal() + 0.02, 0.0, 0.66 + 0.02 * r.normal())], [0.008, 0.02 * w, 0.027 * w, 0.022 * w], 0.035, 5)
    # The key: a rod with a ring.
    h = p.j["handL"]
    c.limb(h + (0, -0.1, -0.01), h + (0.0, 0.1, 0.02), 0.014, 0.014, 0.004).hoop(h + (0.0, 0.145, 0.026), 0.034, 0.0115, 0.004, rot(0, 1.5708))
    # Locks fall on her shoulders; the crown.
    p.face(0.12, 0.02, hair="short", seed=11, size=1.02)
    with c.within(rot(0.12, 0.02), p.j["head"], 1.02):
        c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt(x * x + ((z + 0.012) / 1.1) ** 2) - 0.088 - 0.06 * np.clip(y - 0.08, 0, 1)) - 0.011, np.abs(y - 0.108) - 0.022) * 0.9, (-0.12, 0.07, -0.13), (0.12, 0.17, 0.12), 0.005)
        c.hoop((0, 0.084, -0.012), 0.093, 0.0095, 0.004, oval=1.1)
        # Hair wound about the head under it, and bound up behind.
        for t in np.linspace(0.75, TURN - 0.75, 17):
            q = V(np.sin(t) * 0.094, 0.058 - 0.05 * np.clip((abs(t - np.pi) - 1.2) * -0.4, 0, 1), np.cos(t) * 0.102 - 0.014)
            c.ball(q, (0.024, 0.021, 0.024), 0.008, rot(t, 0, 0.6))
        c.ball((0, -0.012, -0.125), (0.055, 0.05, 0.05), 0.015)
        for i in range(5):
            c.line([(-0.045, 0.02 - 0.018 * i, -0.13), (0, 0.03 - 0.02 * i, -0.178 + 0.004 * abs(i - 2)), (0.045, 0.015 - 0.018 * i, -0.13)], 0.0105, 0.005, 5)
        for a in np.arange(6) / 6 * TURN:
            # Towers with a door, and battlements on them.
            q = V(np.sin(a) * 0.094, 0.122, np.cos(a) * 0.103 - 0.012)
            with c.within(rot(a), q):
                c.block((0, -0.002, 0.003), (0.027, 0.034, 0.0175), 0.003).block((0, 0.032, 0.003), (0.031, 0.006, 0.0215), 0.002).block((0, -0.006, 0.024), (0.008, 0.016, 0.008), 0.002, cut=True)
                for x in (-0.021, 0.0, 0.021):
                    c.block((x, 0.043, 0.003), (0.0068, 0.01, 0.0205), 0.001)
        for s in (-1, 1):
            for i in range(4):
                c.line([(0.07 * s, 0.02, -0.03 - 0.02 * i), (0.092 * s, -0.08, -0.03 - 0.02 * i), (0.085 * s + 0.012 * (-1) ** i, -0.17, 0.02 - 0.03 * i), (0.1 * s, -0.25 - 0.02 * i, 0.05 - 0.04 * i)], [0.017, 0.022, 0.02, 0.009], 0.008, 5)
    # The seat: a block with hollow sides on small feet, garlands on them, and the round back that rolls over at its ends.
    half = lambda y: steps(y, ((0.05, 0.3), (0.09, 0.3), (0.13, 0.255), (0.3, 0.225), (0.5, 0.25), (0.6, 0.3), (0.68, 0.31)))
    c.put(lambda x, y, z: over(over(np.maximum(np.abs(x), 0) - half(y), np.abs(z + 0.1) - half(y) * 1.02, 0.03), np.abs(y - 0.365) - 0.315, 0.01) * 0.85, (-0.33, 0.04, -0.43), (0.33, 0.69, 0.24), 0.01)
    c.block((0, 0.035, -0.1), (0.34, 0.022, 0.35), 0.004)
    for x in (-0.3, 0.3):
        for z in (-0.4, 0.2):
            c.ball((x, 0.0, z), (0.04, 0.045, 0.04), 0.01)
    for s in (-1, 1):
        c.line([(0.245 * s, 0.5, -0.3), (0.25 * s, 0.33, -0.1), (0.245 * s, 0.5, 0.1)], [0.02, 0.045, 0.02], 0.01, 6)
        for z in (-0.3, 0.1):
            c.ball((0.26 * s, 0.5, z), 0.04, 0.008).line([(0.25 * s, 0.48, z), (0.25 * s, 0.38, z), (0.24 * s, 0.26, z)], [0.018, 0.024, 0.01], 0.006)
    for x in (-0.13, 0.13):
        c.ball((x, 0.5, -0.355), 0.04, 0.008)
    c.line([(-0.13, 0.5, -0.36), (0, 0.36, -0.35), (0.13, 0.5, -0.36)], [0.02, 0.042, 0.02], 0.01, 6)

    def back(x, y, z):
        a, rho = np.arctan2(x, -(z + 0.02)), np.sqrt(x * x + (z + 0.02) ** 2)
        want = steps(y, ((0.66, 0.29), (0.85, 0.33), (1.14, 0.42)))
        top = 1.13 - 0.33 * np.clip((np.abs(a) - 0.5) / 1.35, 0, 1) ** 1.6
        rim = 0.012 * np.clip(1 - np.abs(top - 0.02 - y) / 0.03, 0, 1)
        return np.maximum(np.maximum(np.abs(rho - want) - 0.02 - rim, y - top), np.maximum(0.64 - y, (np.abs(a) - 1.85) * 0.3)) * 0.8
    c.put(back, (-0.46, 0.62, -0.5), (0.46, 1.16, 0.16), 0.008)
    for s in (-1, 1):
        scroll(c, (0.325 * s, 0.77, 0.12), 0.055, 0.016, rot(np.pi / 2), 1.5, 0.006)
        c.limb((0.29 * s, 0.77, 0.12), (0.36 * s, 0.77, 0.12), 0.03, 0.03, 0.006)
    return c


def strider(side=1, seed=4):
    """One of the two lions: walks with one forepaw raised, looks out to its side, held up by a scroll of acanthus. In metres, 3.1 long."""
    c, r = Clay((-0.92, -0.06, -1.62), (0.92, 2.34, 1.72), 0.0165), np.random.default_rng(seed)
    with c.within(np.diag((side, 1.0, 1.0))):
        c.line([(0, 1.06, -1.05), (0, 1.1, -0.55), (0, 1.08, 0.0), (0, 1.14, 0.5)], [0.31, 0.27, 0.32, 0.37], 0.08, 10)
        c.line([(0, 1.2, 0.5), (0, 1.5, 0.76), (0, 1.72, 0.9)], [0.36, 0.33, 0.27], 0.1, 8)
        # Spine, ribs, the hollow of the flank.
        c.line([(0, 1.32, -1.15), (0, 1.37, -0.7), (0, 1.36, -0.1), (0, 1.48, 0.4)], [0.05, 0.05, 0.045, 0.08], 0.14)
        for i in range(6):
            for s in (-1, 1):
                z = 0.12 - 0.105 * i
                c.line([(0.2 * s, 1.3, z), (0.315 * s, 1.08, z + 0.03), (0.24 * s, 0.84, z + 0.08)], 0.014, 0.035, 5)
        for s in (-1, 1):
            c.ball((0.27 * s, 1.0, -0.58), (0.07, 0.16, 0.13), 0.09, cut=True)
            # Haunch and shoulder.
            c.ball((0.19 * s, 1.0, -1.0), (0.19, 0.36, 0.33), 0.08, rot(0, 0.25)).ball((0.21 * s, 1.06, 0.45), (0.17, 0.36, 0.27), 0.09, rot(0, -0.2))

        def foot(x, y, z, pitch=0.0):
            with c.within(rot(0, pitch), (x, y, z)):
                c.ball((0, 0.0, 0.02), (0.115, 0.085, 0.16), 0.03)
                for i, t in enumerate((-0.072, -0.025, 0.025, 0.072)):
                    c.ball((t, -0.01, 0.13 - abs(t) * 0.55), (0.031, 0.055, 0.075), 0.01).ball((t, -0.035, 0.205 - abs(t) * 0.55), (0.012, 0.018, 0.03), 0.004)
        # Hind legs: one far back, one under the belly.
        for x, kz, hz, fz in ((0.23, -0.62, -1.18, -1.05), (-0.23, -0.4, -0.86, -0.72)):
            c.line([(x, 0.95, -0.95 if x > 0 else -0.86), (x * 1.12, 0.66, kz), (x * 1.08, 0.42, (kz + hz) / 2), (x * 1.05, 0.33, hz), (x * 1.06, 0.12, fz - 0.05)], [0.2, 0.155, 0.105, 0.075, 0.075], 0.06, 7)
            c.ball((x * 1.05, 0.36, hz - 0.03), (0.055, 0.09, 0.05), 0.03)
            foot(x * 1.08, 0.08, fz + 0.02)
        # The foreleg it stands on, and the one it lifts.
        c.line([(-0.23, 1.0, 0.45), (-0.27, 0.74, 0.36), (-0.255, 0.42, 0.45), (-0.25, 0.13, 0.5)], [0.19, 0.145, 0.105, 0.085], 0.06, 7).ball((-0.255, 0.42, 0.48), 0.1, 0.04)
        foot(-0.25, 0.08, 0.57)
        c.line([(0.24, 1.02, 0.5), (0.3, 0.84, 0.66), (0.31, 0.82, 0.98), (0.3, 0.72, 1.17)], [0.19, 0.15, 0.115, 0.085], 0.06, 7)
        foot(0.3, 0.66, 1.26, 0.55)
        # The tail falls and rolls up between the hocks.
        c.line([(0, 1.22, -1.32), (0.05, 1.12, -1.5), (0.1, 0.8, -1.5), (0.1, 0.45, -1.36), (0.02, 0.22, -1.2), (-0.06, 0.12, -0.98)], [0.07, 0.06, 0.05, 0.045, 0.05, 0.085], 0.03, 7)
        # What bears it: a scroll of leaves from the rock to the chest.
        c.line([(0, 0.0, 0.1), (0, 0.4, 0.05), (0, 0.72, 0.3), (0, 0.8, 0.5)], [0.2, 0.15, 0.14, 0.12], 0.05, 6)
        for a in (-1.2, -0.6, 0, 0.6, 1.2):
            leaf(c, (0.1 * np.sin(a), 0.02, 0.25), (np.sin(a) * 0.7, 0.75, 0.5 * np.cos(a) + 0.2), (np.sin(a) * 0.4, 0.1, 1), 0.62, 0.13, 0.02, 4, 0.034)
        # The band of its harness.
        c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.37) ** 2 + ((y - 1.14) / 0.39) ** 2) - 1) * 0.37 - 0.02, np.abs(z - 0.16 - 0.16 * (y - 1.1)) - 0.035) * 0.8, (-0.42, 0.72, 0.0), (0.42, 1.58, 0.36), 0.008)
        with c.within(rot(0.52, 0.06, -0.04), (0.06, 1.75, 1.02), 1.38):
            c.ball((0, 0.02, -0.02), (0.14, 0.145, 0.17), 0.04).ball((0, 0.075, 0.09), (0.095, 0.05, 0.075), 0.04)
            c.ball((0, -0.02, 0.185), (0.08, 0.066, 0.09), 0.04).limb((0, 0.05, 0.1), (0, 0.03, 0.24), 0.045, 0.042, 0.03)
            c.line([(0, -0.08, 0.02), (0, -0.095, 0.12), (0, -0.098, 0.2)], [0.085, 0.062, 0.045], 0.03).ball((0, -0.12, 0.215), (0.038, 0.034, 0.03), 0.02)
            c.line([(-0.07, -0.078, 0.17), (-0.03, -0.068, 0.262), (0.03, -0.068, 0.262), (0.07, -0.078, 0.17)], 0.0065, 0.004, cut=True)
            c.ball((0, 0.03, 0.272), (0.04, 0.025, 0.02), 0.008).limb((0, 0.01, 0.285), (0, -0.05, 0.28), 0.005, cut=True, k=0.004)
            for s in (-1, 1):
                c.ball((0.042 * s, -0.026, 0.235), (0.046, 0.04, 0.046), 0.012)
                c.ball((0.05 * s, 0.055, 0.155), (0.028, 0.016, 0.02), 0.01, cut=True).ball((0.05 * s, 0.053, 0.14), 0.0195, 0.003).limb((0.02 * s, 0.076, 0.168), (0.084 * s, 0.086, 0.12), 0.019, 0.014, 0.012)
                c.ball((0.095 * s, -0.01, 0.08), (0.04, 0.05, 0.06), 0.03).ball((0.015 * s, 0.022, 0.288), (0.008, 0.006, 0.01), 0.004, cut=True)
                c.ball((0.125 * s, 0.12, -0.03), (0.042, 0.055, 0.03), 0.015, rot(0.5 * s)).ball((0.132 * s, 0.12, 0.0), (0.022, 0.034, 0.02), 0.008, cut=True)
            mane = []
            for row, (z, out, long, many) in enumerate(((0.06, 0.13, 0.13, 15), (0.0, 0.17, 0.19, 17), (-0.09, 0.19, 0.24, 18), (-0.18, 0.17, 0.27, 16))):
                for a in np.linspace(-2.7, 2.7, many) + r.uniform(-0.08, 0.08, many):
                    way = V(np.sin(a), np.cos(a), 0)
                    fall = V(np.sin(a) * 0.95, np.cos(a) * 0.7 - 0.35 - 0.2 * row, -0.45 - 0.16 * row + 0.3 * (np.cos(a) < 0))
                    mane.append((way * (out, out * 1.05, 0) + (0, 0.02, z), fall, long * r.uniform(0.85, 1.2) * (1.35 if np.cos(a) < 0.1 else 0.9), 0.034))
            locks(c, mane, r, 0.008)
        fall = []
        for row, (y, z, w) in enumerate(((1.82, 0.6, 0.27), (1.66, 0.52, 0.36), (1.48, 0.46, 0.41), (1.3, 0.5, 0.41), (1.12, 0.56, 0.38))):
            for a in np.linspace(-2.1, 2.1, 15) + r.uniform(-0.09, 0.09, 15):
                fall.append(((np.sin(a) * w, y + np.cos(a) * 0.1, z + 0.12 * (1 - np.cos(a))), (np.sin(a) * 0.5, -0.9 - 0.3 * abs(np.sin(a)), -0.4 * np.cos(a) - 0.1), r.uniform(0.3, 0.45), 0.05))
        for x in np.linspace(-0.24, 0.24, 6):
            for y, z in ((1.42, 1.16), (1.24, 1.02), (1.06, 0.92)):
                fall.append(((x, y, z - abs(x) * 0.75), (x * 0.9, -1, 0.0), r.uniform(0.26, 0.4), 0.05))
        locks(c, fall, r, 0.012)
    return c


def wheel():
    """A wheel of the chariot, 1.9 metres high: twelve spokes like buds between leaves, a hub turned in rings. Its axle runs along z, the outer side in front."""
    c, big = Clay((-0.98, -0.98, -0.16), (0.98, 0.98, 0.34), 0.0125), 0.95

    def rim(x, y, z):
        rho = np.sqrt(x * x + y * y)
        deep = steps(rho, ((0.75, 0.1), (0.77, 0.115), (0.795, 0.1), (0.815, 0.098), (0.835, 0.13), (0.885, 0.142), (0.915, 0.13), (0.935, 0.112), (0.95, 0.105)))
        return over(np.abs(rho - 0.85) - 0.1, np.abs(z) - deep, 0.012) * 0.8
    c.put(rim, (-big, -big, -0.15), (big, big, 0.15), 0.004)
    # Behind the spokes the wheel is closed, as the stone needs it.
    c.put(lambda x, y, z: np.maximum(np.sqrt(x * x + y * y) - 0.77, np.abs(z + 0.07) - 0.035), (-0.78, -0.78, -0.12), (0.78, 0.78, -0.03), 0.004)
    for i in range(12):
        a = i / 12 * TURN
        with c.within(rot(0, 0, -a)):
            c.line([(0, 0.28, 0.0), (0, 0.42, 0.02), (0, 0.6, 0.03), (0, 0.72, 0.02)], [0.045, 0.05, 0.075, 0.03], 0.01, 5)
            c.ball((0, 0.64, 0.045), (0.062, 0.085, 0.055), 0.008)
            for s in (-1, 1):
                c.line([(0.02 * s, 0.44, 0.03), (0.075 * s, 0.55, 0.045), (0.085 * s, 0.67, 0.03), (0.05 * s, 0.76, 0.02)], [0.016, 0.024, 0.02, 0.01], 0.008, 4)
            c.limb((0, 0.36, 0.055), (0, 0.5, 0.075), 0.018, 0.022, 0.006)
    # The hub.
    turnings = ((-0.1, 0.33), (0.05, 0.33), (0.07, 0.31), (0.085, 0.27), (0.12, 0.27), (0.135, 0.22), (0.15, 0.19), (0.2, 0.19), (0.215, 0.15), (0.25, 0.14), (0.275, 0.11), (0.3, 0.06), (0.315, 0.0))
    c.put(lambda x, y, z: np.maximum((np.sqrt(x * x + y * y) - steps(z, turnings)) * 0.6, -0.1 - z), (-0.35, -0.35, -0.1), (0.35, 0.35, 0.32), 0.004)
    for i in range(8):
        a = i / 8 * TURN
        c.ball((np.sin(a) * 0.065, np.cos(a) * 0.065, 0.29), (0.03, 0.03, 0.02), 0.006)
    return c


def car():
    """The body of the chariot: carved panels between mouldings, a stepped seat behind, before it the lower deck with scrolls and a mask. In metres; its front looks along z."""
    c = Clay((-0.98, -0.02, -3.06), (0.98, 2.2, 2.42), 0.019)

    def stage(z0, z1, form, wide=0.0):
        """A block from z0 to z1 whose half width follows a table of heights; it steps in and out as much at its ends."""
        base = max(w for _, w in form)
        low, high = min(y for y, _ in form), max(y for y, _ in form)
        f = lambda x, y, z: over(over(np.abs(x) - steps(y, form), np.abs(z - (z0 + z1) / 2) - (z1 - z0) / 2 + (base - steps(y, form)), 0.012), np.abs(y - (low + high) / 2) - (high - low) / 2, 0.012) * 0.85
        c.put(f, (-base, low, z0), (base, high, z1), 0.004)
    # Behind, between the great wheels: carved box, cornice, sloping step, plinth of the throne.
    stage(-2.9, 0.55, ((0.42, 0.66), (0.48, 0.7), (0.52, 0.66), (0.98, 0.66), (1.02, 0.72), (1.06, 0.75), (1.2, 0.75), (1.24, 0.83), (1.32, 0.86)))
    stage(-2.7, 0.4, ((1.3, 0.78), (1.36, 0.76), (1.62, 0.62), (1.68, 0.62), (1.7, 0.7), (1.8, 0.72)))
    # Before it the lower deck, between the small wheels.
    stage(0.4, 2.3, ((0.5, 0.6), (0.55, 0.64), (0.6, 0.6), (0.98, 0.6), (1.02, 0.66), (1.06, 0.68), (1.17, 0.68), (1.2, 0.74), (1.27, 0.76)))
    # What carries it, in the shade.
    c.block((0, 0.3, -0.75), (0.36, 0.28, 1.5), 0.01).block((0, 0.3, 1.5), (0.3, 0.28, 0.6), 0.01).limb((-0.8, 0.95, -0.55), (0.8, 0.95, -0.55), 0.09).limb((-0.8, 0.62, 1.62), (0.8, 0.62, 1.62), 0.075)
    # Carving on the panels: shields and columns by turns, a running scroll over them.
    for s in (-1, 1):
        for z0, z1, w, y in ((-2.8, 0.4, 0.66, 0.74), (0.62, 2.12, 0.6, 0.78)):
            n = int((z1 - z0) / 0.2)
            for i in range(n):
                z = z0 + (z1 - z0) * (i + 0.5) / n
                if i % 2:
                    c.ball((w * s, y, z), (0.045, 0.15, 0.07), 0.01).ball((w * s, y + 0.02, z), (0.065, 0.07, 0.035), 0.008).line([(w * s, y - 0.17, z - 0.05), (w * s, y - 0.12, z), (w * s, y - 0.17, z + 0.05)], 0.018, 0.008)
                else:
                    c.limb((w * s, y - 0.17, z), (w * s, y + 0.15, z), 0.028, 0.024, 0.008).ball((w * s, y + 0.17, z), 0.035, 0.008)
            up, w2 = (1.13, 0.75) if w > 0.62 else (1.115, 0.68)
            for i in range(int((z1 - z0) / 0.16)):
                z = z0 + 0.08 + 0.16 * i
                c.line([(w2 * s, up - 0.03, z - 0.07), (w2 * s, up + 0.035, z - 0.02), (w2 * s, up + 0.01, z + 0.035), (w2 * s, up - 0.015, z + 0.005)], 0.014, 0.006, 3)
    for z, w in ((-2.9, 0.66), (2.3, 0.6)):
        for i in range(5):
            x = (i - 2) * w * 0.4
            if i % 2:
                c.ball((x, 0.76, z), (0.07, 0.15, 0.045), 0.01)
            else:
                c.limb((x, 0.58, z), (x, 0.92, z), 0.028, 0.024, 0.008)
    # On the lower deck: two great scrolls, between them a mask with vine leaves out of which the water leaps.
    for s in (-1, 1):
        scroll(c, (0.42 * s, 1.5, 1.72), 0.2, 0.06, rot(np.pi / 2), 1.5, 0.015, 1)
        c.line([(0.42 * s, 1.34, 1.9), (0.45 * s, 1.36, 1.4), (0.45 * s, 1.52, 1.05), (0.42 * s, 1.72, 0.75), (0.42 * s, 1.84, 0.5)], [0.07, 0.08, 0.08, 0.07, 0.05], 0.02, 6)
        scroll(c, (0.42 * s, 1.76, 0.62), 0.12, 0.04, rot(np.pi / 2), 1.3, 0.01, -1)
        for i in range(3):
            leaf(c, (0.2 * s, 1.3, 1.9 - 0.45 * i), (0.5 * s, 0.6, 0.3), (0, 1, 0.3), 0.4, 0.1, 0.015, 3, 0.03)
    c.block((0, 1.36, 1.2), (0.42, 0.1, 0.75), 0.02)
    # A shell between vine leaves.
    with c.within(rot(0, -0.55), (0, 1.42, 1.62)):
        def shell(x, y, z):
            a, q = np.arctan2(x, y + 0.12), np.hypot(x, y + 0.12)
            return np.maximum(np.maximum(np.abs(z - 0.55 * (q - 0.2) ** 2 - 0.02 * np.cos(a * 13) * np.clip(q * 3, 0, 1)) - 0.045, q - 0.56 - 0.025 * np.cos(a * 13)), np.abs(a) - 1.2) * 0.6
        c.put(shell, (-0.56, -0.15, -0.1), (0.56, 0.5, 0.3), 0.012)
    c.ball((0, 1.44, 1.86), (0.13, 0.11, 0.13), 0.03).limb((0, 1.46, 1.92), (0, 1.5, 2.06), 0.05, 0.045, 0.02).limb((0, 1.49, 2.02), (0, 1.52, 2.12), 0.026, cut=True)
    for s in (-1, 1):
        for i in range(5):
            leaf(c, (0.1 * s, 1.5, 1.5 - 0.17 * i), (0.75 * s, 0.4 + 0.12 * (i % 2), 0.25 - 0.1 * i), (-0.3 * s, 1, 0.2), 0.34, 0.12, 0.012, 3, 0.034)
        for i in range(9):
            c.ball((0.17 * s + 0.05 * ((i % 3) - 1), 1.5 + 0.035 * (i // 3), 1.98 - 0.045 * (i % 2)), 0.036, 0.004)
    return c


def child(c, r, at, yaw, joints, face, size=1.0):
    """A plump child with curls, put into the clay where it stands; joints: those that are not at rest."""
    j = dict(pelvis=(0, 0.6, 0), waist=(0, 0.75, 0.02), chest=(0, 0.93, 0.01), neck=(0, 1.08, 0.0), head=(0, 1.27, 0.02), hipR=(-0.105, 0.58, 0), hipL=(0.105, 0.58, 0), kneeR=(-0.13, 0.34, 0.04), kneeL=(0.13, 0.34, 0.04), footR=(-0.14, 0.07, 0), footL=(0.14, 0.07, 0),
             shoulderR=(-0.17, 1.03, 0), shoulderL=(0.17, 1.03, 0))
    k = Person(**{**j, **joints})
    k.c = c
    with c.within(rot(yaw), at, size):
        k.body(True, 1.2).leg("R", thick=1.42).leg("L", thick=1.42).arm("R", None, None, 1.5).arm("L", None, None, 1.5)
        c.ball(k.j["waist"] + (0, -0.02, 0.05), (0.145, 0.15, 0.115), 0.07)
        for q in ("R", "L"):
            # Plump thighs and calves.
            c.limb(k.j["hip" + q], (k.j["hip" + q] + 2 * k.j["knee" + q]) / 3, 0.1, 0.082, 0.04).ball((k.j["knee" + q] * 0.55 + k.j["foot" + q] * 0.45) + (0, 0, -0.015), (0.062, 0.09, 0.066), 0.03)
        k.face(*face, hair=None, size=1.6)
        with c.within(rot(*face), k.j["head"], 1.6):
            c.ball((0, 0.045, -0.02), (0.084, 0.092, 0.1), 0.02)
            for _ in range(210):
                w = r.normal(size=3)
                w /= np.linalg.norm(w)
                if w[1] > -0.35 and not (w[2] > 0.35 and w[1] < 0.42):
                    c.hoop(V(0, 0.04, -0.018) + w * (0.088, 0.095, 0.104), r.uniform(0.008, 0.013), 0.0085, 0.004, rot(np.arctan2(w[0], w[2]), 1.5708 - np.arcsin(w[1])))
            for q in (-1, 1):
                c.ball((0.036 * q, -0.032, 0.062), (0.03, 0.028, 0.026), 0.02)
    return k


def putti():
    """Two children behind the chariot: one kneels and empties a jar, the other lifts a shell to the light. In metres; they look along z, which is away from the goddess."""
    c, r = Clay((-1.25, -0.05, -0.75), (1.1, 2.0, 1.05), 0.0135), np.random.default_rng(3)
    # The slab they stand on, waved like water.
    c.put(lambda x, y, z: over((np.sqrt((x / 1.04) ** 2 + (z / 0.7) ** 2) - 1) * 0.6, y - 0.16 - 0.018 * np.sin((x + 0.4 * z) * 34) - 0.05 * np.sin(x * 2.5), 0.05) * 0.8, (-1.15, -0.05, -0.75), (1.1, 0.28, 0.78), 0.02)

    # The one with the jar kneels on one knee, bent over it.
    child(c, r, (-0.44, 0.12, -0.1), 0.35, dict(pelvis=(0, 0.52, -0.06), waist=(0, 0.66, 0.0), chest=(0, 0.83, 0.07), neck=(0, 0.97, 0.1), head=(-0.02, 1.15, 0.15), hipR=(-0.105, 0.5, -0.03), hipL=(0.105, 0.5, -0.03), kneeR=(-0.22, 0.38, 0.22), kneeL=(0.17, 0.16, 0.12), footR=(-0.27, 0.07, 0.14), footL=(0.16, 0.08, -0.24),
                                          shoulderR=(-0.17, 0.93, 0.08), shoulderL=(0.17, 0.93, 0.08), elbowR=(-0.36, 0.78, 0.08), elbowL=(0.35, 0.78, 0.22), handR=(-0.4, 0.62, -0.06), handL=(0.5, 0.78, 0.42)), (0.35, 0.12), 1.1)
    # Cloth over its shoulder and about its hips.
    for i in range(6):
        t = i / 5
        c.line([(-0.6 + 0.05 * t, 1.17, -0.1 + 0.05 * t), (-0.44 + 0.05 * t, 1.06 - 0.06 * t, 0.12), (-0.24 + 0.03 * t, 0.86 - 0.1 * t, 0.15), (-0.22, 0.64 - 0.12 * t, 0.02)], [0.02, 0.032, 0.03, 0.02], 0.015, 5)
    # The jar lies on the rock, its mouth to the open water.
    with c.within(rot(0.15, 1.42), (0.12, 0.52, 0.3)):
        prof = ((-0.5, 0.1), (-0.46, 0.15), (-0.3, 0.27), (-0.05, 0.31), (0.16, 0.24), (0.27, 0.14), (0.36, 0.13), (0.42, 0.2), (0.46, 0.22))
        c.put(lambda x, y, z: np.maximum((np.sqrt(x * x + z * z) - steps(y, prof)) * 0.75, np.abs(y + 0.02) - 0.47), (-0.34, -0.5, -0.34), (0.34, 0.47, 0.34), 0.01)
        c.hoop((0, 0.08, 0), 0.275, 0.018, 0.006).hoop((0, -0.2, 0), 0.298, 0.018, 0.006)
        c.limb((0, 0.52, 0), (0, 0.22, 0), 0.16, 0.08, 0.008, cut=True)
        c.line([(0, 0.24, -0.2), (0, 0.3, -0.36), (0, 0.05, -0.42), (0, -0.05, -0.3)], 0.03, 0.01, 6)
    c.ball((0.1, 0.25, 0.1), (0.42, 0.2, 0.3), 0.05)
    # The one with the shell stands behind it.
    child(c, r, (0.62, 0.12, -0.2), -0.45, dict(elbowR=(-0.33, 1.1, 0.16), handR=(-0.22, 1.3, 0.34), elbowL=(0.33, 1.02, 0.16), handL=(0.06, 1.18, 0.38), kneeR=(-0.13, 0.36, 0.05), kneeL=(0.16, 0.37, 0.12), head=(0.03, 1.27, 0.0)), (-0.3, -0.1), 1.14)
    with c.within(rot(-0.6, -0.45, 0.25), (0.4, 1.6, 0.24)):
        def shell(x, y, z):
            a, q = np.arctan2(x, z + 0.24), np.hypot(x, z + 0.24)
            up = y - 0.12 + 1.5 * (q - 0.24) ** 2 - 0.014 * np.cos(a * 15) * np.clip(q * 4, 0, 1)
            return np.maximum(np.maximum(np.abs(up) - 0.03, q - 0.5 - 0.02 * np.cos(a * 15)), np.abs(a) - 1.05) * 0.6
        c.put(shell, (-0.5, -0.15, -0.28), (0.5, 0.22, 0.32), 0.01)
    # Its hand holds the rim.
    c.limb((0.235, 1.62, 0.02), (0.27, 1.72, 0.0), 0.035, 0.03, 0.01)
    # Reeds and leaves beside them.
    for i in range(5):
        leaf(c, (-0.95 + 0.06 * i, 0.16, -0.3 + 0.12 * i), (-0.5 + 0.15 * i, 0.9, -0.2 + 0.1 * i), (-0.6, 0.2, 0.5), 0.42, 0.1, 0.012, 4, 0.026)
    return c


def vasekids():
    """Two children hang a garland of leaves about a tall vase; on the Paseo del Prado. In metres, on a stepped slab."""
    c, r = Clay((-1.3, 0, -0.62), (1.3, 1.95, 0.62), 0.0135), np.random.default_rng(21)
    c.block((0, 0.1, 0.12), (0.36, 0.1, 0.42), 0.004).block((-0.62, 0.075, 0.0), (0.46, 0.075, 0.36), 0.004).block((0.7, 0.075, 0.0), (0.5, 0.075, 0.36), 0.004).block((0, 0.29, 0.1), (0.2, 0.1, 0.2), 0.004)
    prof = ((0.38, 0.17), (0.41, 0.17), (0.44, 0.1), (0.5, 0.075), (0.53, 0.1), (0.56, 0.12), (0.7, 0.2), (0.86, 0.265), (0.94, 0.28), (0.97, 0.295), (1.0, 0.28), (1.08, 0.26), (1.17, 0.2), (1.22, 0.12), (1.27, 0.09), (1.42, 0.075), (1.5, 0.08), (1.54, 0.115), (1.58, 0.12), (1.64, 0.08), (1.67, 0.0))
    c.put(lambda x, y, z: np.maximum((np.sqrt(x * x + z * z) - steps(y, prof) - 0.008 * np.cos(np.arctan2(x, z) * 14) * np.clip(1 - np.abs(y - 0.7) / 0.18, 0, 1)) * 0.7, np.abs(y - 1.02) - 0.65), (-0.32, 0.37, -0.22), (0.32, 1.68, 0.42), 0.006)
    # Both are bent towards it.
    child(c, r, (-0.6, 0.15, 0.0), 0.35, dict(elbowR=(-0.22, 0.86, 0.2), handR=(0.2, 0.98, 0.42), elbowL=(0.34, 0.92, 0.18), handL=(0.5, 1.02, 0.26), kneeR=(-0.12, 0.35, 0.12), footR=(-0.16, 0.07, 0.14), kneeL=(0.15, 0.35, 0.0), footL=(0.2, 0.07, -0.12), head=(-0.02, 1.27, 0.03)), (-0.35, 0.05, -0.12), 1.12)
    child(c, r, (0.66, 0.15, -0.04), -0.8, dict(pelvis=(0, 0.46, -0.02), waist=(0, 0.6, 0.02), chest=(0, 0.77, 0.04), neck=(0, 0.91, 0.05), head=(0.02, 1.09, 0.08), hipR=(-0.105, 0.44, 0), hipL=(0.105, 0.44, 0), kneeR=(-0.14, 0.36, 0.3), footR=(-0.15, 0.07, 0.3), kneeL=(0.14, 0.12, 0.06), footL=(0.15, 0.09, -0.32),
                                              shoulderR=(-0.17, 0.87, 0.04), shoulderL=(0.17, 0.87, 0.04), elbowR=(-0.33, 0.85, 0.22), handR=(-0.26, 0.98, 0.46), elbowL=(0.26, 0.66, 0.24), handL=(0.02, 0.62, 0.46)), (0.3, 0.0, 0.1), 1.12)
    # The garland: leaves like scales along a line.
    for line in ([(-0.1, 1.33, 0.16), (0.1, 1.2, 0.36), (0.26, 0.98, 0.42), (0.32, 0.72, 0.42), (0.34, 0.42, 0.42), (0.46, 0.24, 0.4), (0.66, 0.2, 0.36)], [(-0.12, 1.3, 0.16), (-0.24, 1.0, 0.3), (-0.28, 0.6, 0.36), (-0.42, 0.3, 0.36), (-0.66, 0.2, 0.34), (-0.86, 0.19, 0.32)]):
        p = along(line, 6)
        for i, (a, b) in enumerate(zip(p[:-1], p[1:])):
            way = (b - a) / max(np.linalg.norm(b - a), 1e-6)
            for k in range(3):
                t = k / 3 * TURN + i
                side = np.cross(way, (0.3, 0.2, 1.0))
                side /= np.linalg.norm(side)
                other = np.cross(way, side)
                out = (side * np.cos(t) + other * np.sin(t)) * 0.032
                c.limb(a + out, b + way * 0.05 + out * 1.75, 0.034, 0.012, 0.006)
    c.hoop((0, 1.32, 0.1), 0.1, 0.035, 0.01)
    return c


def mound():
    """The rock under it all: slabs that lie on one another as they broke, leaves, a snake and a frog among them. In metres; 10.8 long, its top between 1.1 and 1.4 over the water."""
    c, r = Clay((-2.95, -0.45, -5.75), (2.95, 1.72, 5.75), 0.036), np.random.default_rng(12)
    A, B = 2.28, 4.95
    way = lambda a, q: V(np.sin(a) * A * q, 0, np.cos(a) * B * q)

    def top(x, z):
        # Steep all round; the lions stand far out on it.
        q, a = np.sqrt((x / A) ** 2 + (z / B) ** 2), np.arctan2(x / A, z / B)
        front = np.clip(1 - np.abs(a) / 0.9, 0, 1)
        return 1.1 - 0.12 * q - (3.4 - 1.4 * front) * np.clip(q - 0.8 - 0.1 * front, 0, 1) * 1.6, front, q

    def core(x, y, z):
        high, front, q = top(x, z)
        return np.maximum((y - high) * (0.42 + 0.1 * front), (q - 1.02) * 1.8)
    c.put(core, (-2.7, -0.45, -5.5), (2.7, 1.25, 5.5), 0.02)
    for row, (reach, y, many, half) in enumerate(((0.93, -0.2, 21, (0.72, 0.2, 0.5)), (0.89, 0.16, 19, (0.78, 0.17, 0.52)), (0.83, 0.5, 18, (0.76, 0.16, 0.5)), (0.76, 0.84, 16, (0.74, 0.14, 0.46)))):
        for i in range(many):
            a = (i + r.uniform(-0.35, 0.35)) / many * TURN
            a = np.arctan2(np.sin(a) / A * 3.6, np.cos(a) / B * 3.6)
            front = max(1 - abs(a) / 0.75, 0)
            at = way(a, reach * r.uniform(0.95, 1.05) - 0.05 * front) + (0, y + r.uniform(-0.1, 0.1) - 0.4 * front * (row / 3), 0)
            out = np.arctan2(np.sin(a) / A, np.cos(a) / B)
            c.block(at, V(*half) * r.uniform(0.7, 1.3, 3), 0.01, rot(out + r.uniform(-0.4, 0.4), r.uniform(-0.1, 0.24) + 0.2 * front, r.uniform(-0.17, 0.17)), 0.025)
    for i in range(15):
        a, q = r.uniform(0.9, TURN - 0.9), 0.68 * np.sqrt(r.random())
        c.block(way(a, q) + (0, 1.06 + 0.05 * r.random(), 0), (0.55 * r.uniform(0.7, 1.3), 0.08, 0.6 * r.uniform(0.7, 1.3)), 0.015, rot(r.uniform(0, 3), r.uniform(-0.07, 0.07), r.uniform(-0.07, 0.07)), 0.025)
    # Split along its layers, here more, there less.
    s = r.uniform(0, 6, 6)

    def split(x, y, z):
        v = y + 0.09 * np.sin(x * 1.3 + s[0]) + 0.11 * np.sin(z * 0.8 + s[1]) + 0.03 * np.sin(z * 2.9 + s[2])
        much = 0.5 + 0.5 * np.sin(z * 1.9 + x * 1.1 + s[3])
        return (0.02 * np.sin(v * 27) + 0.012 * np.sin(v * 46 + s[4])) * (0.35 + much) + 0.012 * np.sin(x * 7 + s[2]) * np.sin(z * 6 + y * 5)
    c.press(split, (-2.9, -0.44, -5.7), (2.9, 1.0, 5.7))
    for x, z, a in ((1.0, 1.5, 0.4), (-1.0, 1.6, -0.5), (1.25, 0.2, 1.0), (-1.25, 0.1, -1.0), (1.3, -1.3, 1.8), (-1.3, -1.4, -1.8), (0.65, 4.0, 0.4), (-0.7, 3.9, -0.3), (0.05, 4.2, 0.0), (1.3, 2.9, 0.9), (-1.35, 2.8, -0.9)):
        # Acanthus that lies on the rock beside the wheels and before the lions.
        for d in (-0.8, -0.27, 0.27, 0.8):
            leaf(c, (x, float(top(x, z)[0]) - 0.01, z), (np.sin(a + d), 0.12, np.cos(a + d)), (0, 1, 0), 0.7, 0.19, 0.02, 4, 0.055, 0.3)
    c.line([(2.1, 0.55, -2.6), (2.4, 0.62, -2.2), (2.15, 0.7, -1.8), (2.4, 0.66, -1.4), (2.15, 0.78, -1.0), (2.2, 0.95, -0.7)], [0.03, 0.06, 0.075, 0.075, 0.065, 0.07], 0.01, 8)
    c.ball((1.0, 1.1, -3.3), (0.13, 0.12, 0.2), 0.02).ball((1.0, 1.16, -3.1), (0.11, 0.08, 0.1), 0.03)
    for s_ in (-1, 1):
        c.ball((1.0 + 0.07 * s_, 1.23, -3.08), 0.045, 0.01).line([(1.0 + 0.1 * s_, 1.06, -3.42), (1.0 + 0.25 * s_, 1.13, -3.25), (1.0 + 0.2 * s_, 1.03, -3.1)], 0.05, 0.02, 4)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "cybele": (cybele, 1.95, (48000, 11000, 2000)), "strider_a": (lambda: strider(1, 4), 1.0, (42000, 10000, 1900)), "strider_b": (lambda: strider(-1, 9), 1.0, (42000, 10000, 1900)),
    "wheel": (wheel, 1.0, (16000, 4600, 900)), "car": (car, 1.0, (40000, 11500, 4600)), "putti": (putti, 1.0, (36000, 9000, 1700)), "vasekids": (vasekids, 1.0, (36000, 9000, 1700)), "mound": (mound, 1.0, (44000, 15000, 3600)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "cibeles.bin.gz")
