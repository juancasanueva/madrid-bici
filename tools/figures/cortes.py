"""The figures of the Congreso de los Diputados and its square, shaped after photographs of the real ones: the two lions of bronze beside the
steps, Cervantes on his pedestal, the relief in the pediment with Spain between Fortitude and Justice.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/cortes.py        all, into public/models/cortes.bin.gz
  ... python tools/figures/cortes.py look leon_a [quijote ...]                                                    pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from alcala import boy, cloth
from clay import Clay, rot
from espana import Person, V, bodice, skirt
from museo import crowned, dressed
from oriente import locks, sword
from person import TURN
from relief import Relief


def leon(side=1, seed=6):
    """One of the lions: half sitting, the paw on its outer side on a ball, the other one planted, its head turned outwards, the mouth open under a mane that is
    combed down in long strands. side: 1 has the ball on the right as one looks at it. 1.8 high over its slab, which is 2.3 long; its face along z."""
    c, r = Clay((-0.66, -0.17, -1.22), (0.66, 1.92, 1.2), 0.0125), np.random.default_rng(seed)
    c.block((0, -0.085, 0), (0.53, 0.085, 1.16), 0.004)
    with c.within(np.diag((side, 1.0, 1.0))):
        # Rump, belly, chest; the back rises to the shoulders.
        c.line([(0, 0.36, -0.72), (0, 0.52, -0.42), (0, 0.74, -0.06), (0, 0.95, 0.26)], [0.27, 0.265, 0.275, 0.31], 0.08, 10)
        c.line([(0, 0.9, 0.3), (0.02, 1.12, 0.4), (0.05, 1.32, 0.42)], [0.33, 0.3, 0.24], 0.1, 8)
        c.line([(0, 1.02, 0.06), (0.02, 1.26, 0.2), (0.06, 1.5, 0.36)], [0.24, 0.235, 0.17], 0.1, 8)
        c.line([(0, 0.58, -0.84), (0, 0.78, -0.46), (0, 1.0, -0.1), (0, 1.24, 0.14)], [0.04, 0.045, 0.045, 0.07], 0.12)
        for i in range(6):
            for s in (-1, 1):
                t = i / 5
                c.line([(0.17 * s, 0.98 - 0.36 * t, 0.02 - 0.42 * t), (0.285 * s, 0.76 - 0.3 * t, 0.1 - 0.42 * t), (0.2 * s, 0.56 - 0.2 * t, 0.2 - 0.42 * t)], 0.015, 0.035, 5)
        for s in (-1, 1):
            c.ball((0.26 * s, 0.5, -0.3), (0.05, 0.13, 0.1), 0.09, cut=True)
            # Haunches drawn up, their feet flat beside the belly.
            c.ball((0.27 * s, 0.35, -0.66), (0.17, 0.33, 0.36), 0.06, rot(0, -0.35)).ball((0.31 * s, 0.46, -0.44), (0.115, 0.13, 0.15), 0.05)
            c.line([(0.32 * s, 0.44, -0.42), (0.35 * s, 0.25, -0.62), (0.35 * s, 0.11, -0.84)], [0.12, 0.09, 0.075], 0.04, 6).line([(0.35 * s, 0.09, -0.84), (0.37 * s, 0.07, -0.5), (0.38 * s, 0.06, -0.3)], [0.075, 0.07, 0.08], 0.03, 5)
            c.line([(0.42 * s, 0.32, -0.38), (0.45 * s, 0.38, -0.62), (0.41 * s, 0.24, -0.86)], [0.012, 0.018, 0.012], 0.03, 5)
            c.ball((0.2 * s, 0.86, 0.3), (0.15, 0.3, 0.22), 0.08, rot(0, 0.2))

        def foot(x, y, z, pitch=0.0, yaw=0.0, spread=1.0):
            with c.within(rot(yaw, pitch), (x, y, z)):
                c.ball((0, 0.01, 0.0), (0.11 * spread, 0.08, 0.14), 0.03)
                for t in (-0.075, -0.026, 0.026, 0.075):
                    c.ball((t * spread, 0.0, 0.12 - abs(t) * 0.5), (0.032, 0.056, 0.075), 0.008).ball((t * spread, -0.03, 0.19 - abs(t) * 0.5), (0.012, 0.018, 0.026), 0.004)
                    c.line([(t * spread, 0.05, 0.02), (t * spread, 0.056, 0.1), (t * spread, 0.02, 0.17)], 0.008, 0.014, 3)
        for s in (-1, 1):
            foot(0.38 * s, 0.065, -0.2, 0, 0.1 * s)
        # The leg it stands on reaches far forward.
        c.line([(-0.22, 0.86, 0.36), (-0.29, 0.6, 0.38), (-0.28, 0.36, 0.6), (-0.27, 0.13, 0.82)], [0.18, 0.135, 0.105, 0.085], 0.06, 7).ball((-0.29, 0.58, 0.32), (0.09, 0.1, 0.09), 0.05)
        c.line([(-0.36, 0.62, 0.42), (-0.35, 0.4, 0.6), (-0.32, 0.18, 0.8)], [0.02, 0.022, 0.012], 0.035, 5)
        foot(-0.27, 0.07, 0.95, 0, -0.05)
        # The other lies level over the ball.
        c.line([(0.22, 0.88, 0.38), (0.33, 0.68, 0.36), (0.33, 0.66, 0.62), (0.3, 0.62, 0.84)], [0.18, 0.14, 0.11, 0.085], 0.06, 7).ball((0.34, 0.66, 0.28), (0.09, 0.09, 0.08), 0.05)
        c.line([(0.41, 0.7, 0.42), (0.41, 0.69, 0.62), (0.36, 0.65, 0.8)], [0.02, 0.024, 0.012], 0.035, 5)
        foot(0.3, 0.57, 0.92, 0.5, 0.0, 1.05)
        c.ball((0.29, 0.262, 0.84), 0.262, 0.004)
        # Hair hangs from the elbows and under the belly.
        tuft = [((0.02 + 0.3 * s, 0.6, 0.24 - 0.03 * i), (0.1 * s, -1, -0.35), 0.2 + 0.03 * i, 0.03) for s in (-1, 1) for i in range(4)]
        # The tail lies round the outer haunch and ends in a tuft.
        c.line([(0.05, 0.3, -1.0), (0.24, 0.12, -1.08), (0.44, 0.07, -0.94), (0.52, 0.06, -0.66), (0.5, 0.07, -0.4)], [0.06, 0.048, 0.042, 0.04, 0.07], 0.02, 7)
        # The head, turned outwards and a little down.
        yaw, at, size = 0.62, V(0.09, 1.47, 0.52), 1.18
        with c.within(rot(yaw, 0.05, 0.03), at, size):
            c.ball((0, 0.03, -0.02), (0.155, 0.16, 0.17), 0.04).ball((0, 0.1, 0.09), (0.11, 0.055, 0.07), 0.04)
            # Muzzle, chin, the open mouth with its teeth.
            c.ball((0, -0.015, 0.185), (0.088, 0.062, 0.09), 0.035).limb((0, 0.07, 0.1), (0, 0.032, 0.25), 0.05, 0.039, 0.03)
            for s in (-1, 1):
                c.line([(0.07 * s, -0.09, 0.0), (0.068 * s, -0.15, 0.09), (0.038 * s, -0.17, 0.175)], [0.06, 0.05, 0.038], 0.03)
            c.ball((0, -0.175, 0.185), (0.055, 0.036, 0.04), 0.025).ball((0, -0.16, 0.08), (0.075, 0.04, 0.1), 0.03)
            c.ball((0, -0.098, 0.2), (0.07, 0.037, 0.09), 0.008, cut=True).limb((0, -0.125, 0.09), (0, -0.135, 0.19), 0.036, 0.024, 0.008)
            for s in (-1, 1):
                c.limb((0.05 * s, -0.055, 0.235), (0.047 * s, -0.1, 0.238), 0.012, 0.004, 0.003).limb((0.042 * s, -0.15, 0.205), (0.041 * s, -0.112, 0.21), 0.011, 0.004, 0.003)
                c.line([(0.0, -0.035, 0.272), (0.05 * s, -0.052, 0.25), (0.088 * s, -0.09, 0.17), (0.09 * s, -0.135, 0.115)], [0.022, 0.032, 0.026, 0.02], 0.012, 4)
                c.ball((0.05 * s, -0.022, 0.235), (0.05, 0.04, 0.046), 0.012)
                # Eyes deep under a frown, cheeks, ears.
                c.ball((0.062 * s, 0.062, 0.155), (0.034, 0.02, 0.024), 0.01, cut=True).ball((0.062 * s, 0.059, 0.14), 0.0235, 0.003).line([(0.018 * s, 0.075, 0.178), (0.06 * s, 0.1, 0.165), (0.108 * s, 0.092, 0.115)], [0.02, 0.022, 0.014], 0.012, 4)
                c.line([(0.03 * s, 0.03, 0.17), (0.07 * s, 0.03, 0.155), (0.1 * s, 0.045, 0.12)], [0.01, 0.012, 0.008], 0.008, 4)
                c.ball((0.105 * s, 0.0, 0.085), (0.045, 0.05, 0.07), 0.04).ball((0.018 * s, 0.018, 0.29), (0.0095, 0.007, 0.012), 0.004, cut=True)
                c.ball((0.172 * s, 0.118, 0.0), (0.056, 0.06, 0.03), 0.014, rot(0.45 * s, 0, 0.5 * s)).ball((0.18 * s, 0.12, 0.028), (0.032, 0.037, 0.022), 0.008, rot(0.45 * s, 0, 0.5 * s), cut=True)
            c.ball((0, 0.03, 0.277), (0.045, 0.028, 0.022), 0.008).limb((0, 0.005, 0.29), (0, -0.045, 0.285), 0.005, cut=True, k=0.004)
            # The crest over the brow, combed back; strands round the face.
            crest = []
            for i in range(34):
                a = -1.3 + 2.6 * i / 33
                way = V(np.sin(a), np.cos(a), 0)
                crest.append((way * (0.118, 0.135, 0) + (0, 0.02, 0.06 - 0.03 * abs(a) - 0.06 * (i % 2)), (np.sin(a) * 0.55, 0.42 * np.cos(a) + 0.08, -0.85), r.uniform(0.11, 0.16) * (1.15 - 0.3 * abs(a)), 0.025))
            for row, (z, out, long, many) in enumerate(((0.07, 0.15, 0.24, 26), (0.0, 0.18, 0.3, 28), (-0.08, 0.19, 0.34, 28))):
                for a in np.linspace(0.75, TURN - 0.75, many) + r.uniform(-0.05, 0.05, many):
                    way = V(np.sin(a), np.cos(a), 0)
                    crest.append((way * (out, out * 1.02, 0) + (0, 0.01, z), (np.sin(a) * 0.55, -0.75 - 0.35 * abs(np.sin(a)), -0.3 - 0.12 * row + 0.35 * (np.cos(a) < -0.3)), long * r.uniform(0.85, 1.15), 0.024))
            for s in (-1, 1):
                for i in range(6):
                    crest.append(((0.03 * s * i / 3, -0.19 + 0.012 * i, 0.17 - 0.02 * i), (0.12 * s, -1, 0.05), 0.12 + 0.015 * i, 0.02))
            locks(c, crest, r, 0.006)
        # The mane falls over neck, shoulders and breast.
        fall = tuft
        for y, z, w, many, long in ((1.6, 0.36, 0.17, 18, 0.34), (1.5, 0.3, 0.24, 24, 0.4), (1.36, 0.26, 0.3, 26, 0.42), (1.2, 0.24, 0.335, 26, 0.42), (1.06, 0.22, 0.34, 22, 0.36)):
            for a in np.linspace(-2.5, 2.5, many) + r.uniform(-0.06, 0.06, many):
                # From behind over the sides, all of it drawn down and a little forward.
                # No two begin at the same height.
                up = r.uniform(-0.07, 0.07)
                fall.append(((np.sin(a) * (w - 0.3 * up), y + up + 0.05 * np.cos(a), z - 0.24 * np.cos(a) + 0.35 * up), (np.sin(a) * 0.32, -0.95, 0.3 - 0.36 * np.cos(a)), long * r.uniform(0.95, 1.3), 0.037))
        for y, z, w, many in ((1.34, 0.62, 0.2, 11), (1.2, 0.66, 0.24, 12), (1.05, 0.66, 0.24, 12), (0.92, 0.62, 0.2, 10)):
            for x in np.linspace(-w, w, many) + r.uniform(-0.01, 0.01, many):
                fall.append(((x, y, z - x * x * 1.6), (x * 0.5 + 0.1, -1, 0.02), r.uniform(0.24, 0.34), 0.03))
        locks(c, fall, r, 0.007)
    return c


def cervantes():
    """Cervantes stands in the short breeches and the ruff of his days, a roll of paper in the hand he holds out, the maimed one by the sword, under the cloak that hangs from his left shoulder."""
    p = Person(low=(-0.86, -0.14, -0.5), high=(0.62, 2.0, 0.56), weight=1, elbowR=(-0.36, 1.21, 0.07), handR=(-0.545, 1.09, 0.27), elbowL=(0.37, 1.2, -0.02), handL=(0.235, 1.09, 0.17), kneeR=(-0.16, 0.52, 0.12), footR=(-0.2, 0.08, 0.06))
    c, r = p.c, np.random.default_rng(3)
    p.body(full=1.06).leg("R", bare=False, thick=1.08).leg("L", bare=False, thick=1.08)
    # The doublet: tight, drawn to a point, a row of buttons, short tabs.
    p.robe(1.5, 1.08, ((0, 0.18), (0.4, 0.19), (0.75, 0.172), (1, 0.158)), ((0, 0.125), (0.4, 0.148), (0.75, 0.145), (1, 0.128)), 4, 9, (0.0, 0.005, 0.008))
    p.robe(1.1, 1.0, ((0, 0.16), (1, 0.2)), ((0, 0.13), (1, 0.168)), 5, 15, (0.0, 0.012))
    c.hoop((p.j["waist"][0], 1.085, 0.004), 0.158, 0.015, 0.006, rot(0, 0.1), 0.83)
    for i in range(12):
        t = i / 11
        c.ball((p.j["neck"][0] * (1 - t) + p.j["waist"][0] * t, 1.46 - 0.36 * t, 0.127 + 0.028 * np.sin(t * 2.6)), 0.0085, 0.003)
    for y in np.linspace(1.16, 1.42, 6):
        for s_ in (-1, 1):
            c.line([(0.03 * s_, y, 0.152), (0.1 * s_, y + 0.008, 0.132), (0.155 * s_, y + 0.02, 0.085)], 0.0055, 0.004, 3)
    for side, s in (("R", -1), ("L", 1)):
        # Puffed breeches, slashed from the waist to a band about the thigh.
        h, k = p.j["hip" + side], p.j["knee" + side]
        m = h * 0.78 + k * 0.22 + (0.012 * s, 0, 0.0)
        c.ball(m + (0, 0.02, 0), (0.142, 0.165, 0.155), 0.03)
        for i in range(11):
            a = i / 11 * TURN
            o = V(np.sin(a), 0, np.cos(a) * 1.07)
            c.line([m + o * 0.095 + (0, 0.165, 0), m + o * 0.142 + (0, 0.08, 0), m + o * 0.148 + (0, -0.05, 0), m + o * 0.098 + (0, -0.15, 0)], [0.018, 0.027, 0.027, 0.018], 0.005, 5)
        q = h * 0.42 + k * 0.58
        c.limb(m + (0, -0.145, 0), m + (0, -0.17, 0), 0.098, 0.092, 0.008)
        # Shoes, garters.
        foot = p.j["foot" + side]
        c.ball(foot + rot(0.32 * s) @ V(0, -0.04, 0.09), (0.048, 0.032, 0.098), 0.02).hoop(k + (0, -0.055, -0.004), 0.053, 0.009, 0.004)
        # Rolls at the shoulders, cuffs.
        sh, el, ha = p.j["shoulder" + side], p.j["elbow" + side], p.j["hand" + side]
        c.line([sh + (-0.04 * s, 0.045, 0.08), sh + (0.05 * s, 0.035, 0.0), sh + (-0.04 * s, 0.045, -0.08)], [0.024, 0.036, 0.024], 0.01, 5)
        w = ha + (el - ha) / np.linalg.norm(el - ha) * 0.075
        c.limb(w, w + (el - ha) * 0.1, 0.046, 0.056, 0.008)
    p.arm("R", 0.72, ((0.25, 1, 0.1), (-0.75, -0.05, 0.75)), 1.08).arm("L", 0.72, ((-0.3, -1, 0), (-0.8, -0.1, 0.5)), 1.08)
    # The roll of paper, open at its end.
    a, b = V(-0.5, 1.145, 0.235), V(-0.76, 1.16, 0.45)
    c.limb(a, b, 0.024, 0.04, 0.006).limb(b * 0.96 + a * 0.04, b * 1.12 - a * 0.12, 0.028, 0.038, 0.003, cut=True)
    c.line([b + (0, 0.035, 0), b + (-0.05, 0.07, 0.02), b + (-0.1, 0.06, 0.05)], [0.02, 0.018, 0.008], 0.006, 4)
    # The sword at his left side.
    sword(c, (0.225, 1.03, 0.14), (0.33, 0.16, -0.13))
    c.hoop((0.21, 1.1, 0.165), 0.05, 0.008, 0.004, rot(0.4, 1.3))
    # Cloak: over the left shoulder and arm, down the back to the knees.
    p.cloak(1.53, 0.64, ((0, 1.5), (0.15, 1.35), (0.5, 1.2), (1, 1.15)), 8, 0.62, amp=0.06, thick=0.016)
    cloth(c, [[(0.1 - 0.012 * i, 1.55 - 0.004 * i, 0.09 - 0.05 * i), (0.25, 1.505 - 0.004 * i, 0.09 - 0.05 * i), (0.4 + 0.01 * i, 1.3, 0.09 - 0.055 * i), (0.43 + 0.008 * i, 1.08 - 0.02 * i, 0.1 - 0.06 * i), (0.4, 0.86 - 0.04 * i, 0.05 - 0.05 * i)] for i in range(5)], 0.017, 0.045, 6, 6, 0.014, 0.05, (1, 0.2, 0.2), 0.6, 0.05)
    cloth(c, [[(0.12 + 0.02 * i, 1.54, 0.1 - 0.02 * i), (0.2 + 0.02 * i, 1.38, 0.165 - 0.02 * i), (0.27 + 0.025 * i, 1.22, 0.17 - 0.02 * i), (0.3 + 0.03 * i, 1.08, 0.14 - 0.02 * i)] for i in range(4)], 0.014, 0.035, 4, 9, 0.012, 0.05, (0.4, 0.1, 1), 0.6, 0.04)
    with c.within(rot(0, 0.12), p.j["neck"] + (0, 0.06, 0.012)):
        c.hoop((0, -0.006, 0), 0.088, 0.03, 0.01)
        for i in range(24):
            a = i / 24 * TURN
            o, side = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a))
            c.line([o * 0.085 + (0, 0.012, 0), o * 0.135 + side * 0.014 + (0, 0.026, 0), o * 0.158 + (0, 0.004, 0), o * 0.135 - side * 0.014 + (0, -0.02, 0), o * 0.085 + (0, -0.012, 0)], 0.0095, 0.004, 4)
    p.face(-0.42, -0.02, beard=1, moustache="up", hair=None, seed=12, size=1.06)
    with c.within(rot(-0.42, -0.02), p.j["head"], 1.06):
        for i in range(150):
            # Curls over the skull and down to the ears, the high brow left free.
            up, a = np.arccos(1 - 1.35 * (i + 0.5) / 150), i * 2.39996
            o = V(np.sin(up) * np.sin(a), np.cos(up), np.sin(up) * np.cos(a))
            if o[2] > 0.55 - 0.35 * (o[1] > 0.93) or (o[2] > 0.1 and o[1] < 0.15):
                continue
            q, t = o * (0.088, 0.112, 0.108) + (0, 0.02, -0.014), r.uniform(0, TURN)
            side = np.cross(o, (np.sin(t), 0.3, np.cos(t)))
            c.line([q - side * 0.015, q + o * 0.012, q + side * 0.017], [0.011, 0.0145, 0.008], 0.006, 3)
    c.block((0, -0.075, 0.02), (0.34, 0.075, 0.27), 0.004)
    return c


# The field in the pediment: from its middle to a corner, how high it is there and how fast that falls.
HALF, HIGH, FALL = 7.42, 2.74, 0.367


def pediment():
    """The relief of the pediment, 14.8 wide: Spain on her throne holds another woman, Justice with the rays and Fortitude with the lion's skin stand beside them; to both sides sit and lie the arts, trade and the fields, down to a river god in the corner."""
    c, r = Clay((-HALF - 0.03, -0.03, -0.05), (HALF + 0.03, HIGH + 0.03, 0.66), 0.0185), np.random.default_rng(21)
    c.put(lambda x, y, z: np.abs(z + 0.015) - 0.03, (-HALF, 0, -0.045), (HALF, HIGH, 0.02), 0.002)
    c.put(lambda x, y, z: np.maximum(y - 0.045 - 0.012 * np.sin(x * 5.1), z - 0.42 - 0.02 * np.sin(x * 9)) * 0.8, (-HALF, 0, 0), (HALF, 0.1, 0.48), 0.012)
    f = Relief(c)

    def shawl(seed):
        """Cloth from a shoulder over the breast to the other hip of somebody who sits."""
        s = (-1) ** seed
        cloth(c, [[((-0.21 + 0.19 * t) * s, 1.085 - 0.02 * t, 0.03 + 0.07 * t), ((-0.17 + 0.2 * t) * s, 0.96, 0.15 + 0.06 * np.sin(t * 2.6)), ((-0.05 + 0.2 * t) * s, 0.81, 0.19), ((0.05 + 0.18 * t) * s, 0.66, 0.2 - 0.05 * t)] for t in np.linspace(0, 1, 5)], 0.018, 0.035, 5, seed, 0.016, 0.0, (0, 0, 1), 0.6, 0.03)
    # Behind them an arch and pointed windows, cut lightly.
    for w, y, x in ((1.35, 1.12, 0.05), (0.5, 0.95, -2.35), (0.5, 0.95, 2.4)):
        c.hoop((x, y, 0.012), w, 0.032, 0.004, rot(0, np.pi / 2))
    for x in (-2.85, -1.86, 1.9, 2.9):
        c.limb((x, 0.1, 0.012), (x, 1.0, 0.012), 0.032, 0.032, 0.004)

    # The plinth; Spain, half as large again as anybody, crown on her head, a staff in her hand.
    c.block((0, 0.27, 0.2), (1.32, 0.25, 0.2), 0.006).block((0, 0.545, 0.2), (1.38, 0.03, 0.235), 0.008)
    c.block((0.18, 0.85, 0.1), (0.42, 0.3, 0.12), 0.01)
    q, here = f.sits(0.2, -0.04, 0.56, 1.24, 0.06, kneeR=(-0.17, 0.56, 0.34), footR=(-0.2, 0.08, 0.36), kneeL=(0.17, 0.56, 0.36), footL=(0.2, 0.08, 0.4), elbowR=(-0.33, 0.9, 0.08), handR=(-0.44, 0.76, 0.24), elbowL=(0.37, 0.95, 0.05), handL=(0.42, 1.18, 0.14), head=(0, 1.27, 0.03))
    with here:
        q.body(full=1.0)
        skirt(q, 0.0, 41, 1.12)
        bodice(q, 42, 0.035, 1.08)
        shawl(42)
        q.arm("R", 0.9, ((0, -1, 0.2), (-0.6, -0.3, 0.6)), 1.05).arm("L", None, ((-0.2, 0, 1), (-0.2, 1, 0)), 1.1)
        crowned(q, -0.05, 0.02, 43, "tower", 1.1)
        c.limb((0.43, 0.02, 0.17), (0.43, 1.4, 0.15), 0.02, 0.018, 0.005).ball((0.43, 1.43, 0.15), 0.036, 0.006)
        # Hair that falls on both shoulders, a sash from the shoulder.
        for s in (-1, 1):
            c.line([(0.09 * s, 1.24, 0.03), (0.105 * s, 1.14, 0.05), (0.1 * s, 1.03, 0.11)], [0.026, 0.028, 0.012], 0.008, 5)
    # The one she holds, a wreath in her hand.
    q, here = f.sits(-0.56, -0.38, 0.47, 1.04, 0.12, kneeR=(-0.15, 0.55, 0.4), footR=(-0.18, 0.1, 0.46), kneeL=(0.13, 0.53, 0.42), footL=(0.12, 0.1, 0.36), elbowR=(-0.32, 0.98, 0.0), handR=(-0.4, 1.18, 0.1), elbowL=(0.3, 0.82, 0.1), handL=(0.14, 0.7, 0.32), head=(0.03, 1.26, 0.04))
    with here:
        q.body(full=0.95)
        skirt(q, 0.0, 46, 1.08)
        bodice(q, 47, 0.03, 1.08)
        shawl(47)
        q.arm("R", None, ((0, 0, 1), (-0.3, 1, 0.2)), 0.95).arm("L", None, ((0, -1, 0), (-0.4, 0, 1)), 0.95)
        crowned(q, 0.25, -0.02, 48, "band", 1.06)
    for i in range(20):
        a = i / 20 * TURN
        o, side = V(np.cos(a), np.sin(a), 0), V(-np.sin(a), np.cos(a), 0)
        for k in (-1, 1):
            c.line([V(-1.0, 1.84, 0.2) + o * 0.13, V(-1.0, 1.84, 0.2) + o * (0.13 + 0.022 * k) + side * 0.045, V(-1.0, 1.84, 0.2) + o * (0.13 + 0.03 * k) + side * 0.085], [0.022, 0.03, 0.008], 0.006, 3)

    # Justice with rays about her head, a sword upright in her hand.
    f.woman(-1.76, 0.12, 51, (0.35, 0.0), 1.03, 0.08, elbowR=(-0.31, 1.16, 0.04), handR=(-0.36, 1.0, 0.22), elbowL=(0.3, 1.18, 0.02), handL=(0.42, 1.02, 0.16))
    f.wrap(-1.74, 0.31, 1.16, 0.42, 52, 0.2, 1.2, 0.3)
    for i in range(9):
        a = -1.35 + 2.7 * i / 8
        o = V(np.sin(a), np.cos(a), 0)
        c.limb(V(-1.74, 1.79, 0.1) + o * 0.12, V(-1.74, 1.79, 0.09) + o * 0.27, 0.017, 0.006, 0.006)
    c.limb((-2.14, 0.86, 0.32), (-2.14, 1.72, 0.27), 0.02, 0.012, 0.004).limb((-2.24, 0.96, 0.31), (-2.04, 0.96, 0.31), 0.014, 0.014, 0.004).ball((-2.14, 0.84, 0.32), 0.026, 0.004)
    # Trade sits at her feet, the staff with the snakes over her arm.
    q, here = f.sits(-2.66, 0.62, -0.06, 1.04, 0.14, kneeR=(-0.14, 0.55, 0.38), footR=(-0.16, 0.08, 0.3), kneeL=(0.15, 0.58, 0.4), footL=(0.16, 0.08, 0.46), elbowR=(-0.3, 0.84, 0.1), handR=(-0.12, 0.76, 0.34), elbowL=(0.3, 0.84, 0.1), handL=(0.18, 0.74, 0.36), head=(0, 1.26, 0.05))
    with here:
        q.body(full=0.95)
        skirt(q, 0.02, 55, 1.08)
        bodice(q, 56, 0.03, 1.08)
        shawl(56)
        q.arm("R", None, None, 0.95).arm("L", None, None, 0.95)
        crowned(q, -0.35, 0.1, 57, "leaves", 1.05)
    c.limb((-2.5, 0.72, 0.54), (-2.12, 0.5, 0.52), 0.014, 0.014, 0.004)
    for s in (-1, 1):
        c.line([(-2.42 + 0.26 * t + 0.03 * s * np.sin(t * 9), 0.675 - 0.15 * t + 0.05 * s * np.sin(t * 9), 0.53) for t in np.linspace(0, 1, 9)], 0.012, 0.004, 3)
    c.ball((-2.66, 0.25, 0.16), (0.32, 0.26, 0.18), 0.04)
    # One in a long gown lifts a globe.
    f.man(-3.3, 0.35, (0.25, -0.1), 0.79, 0.0, hair="curls", seed=5, elbowR=(-0.27, 1.17, 0.06), handR=(-0.1, 1.12, 0.24), elbowL=(0.33, 1.3, 0.04), handL=(0.3, 1.5, 0.18))
    f.wrap(-3.3, 0.24, 1.08, 0.1, 58, -0.16, 1.2, 0.24)
    c.ball((-3.04, 1.3, 0.12), 0.1, 0.006).hoop((-3.04, 1.3, 0.12), 0.1, 0.01, 0.004, rot(0, 0.6))
    # A scribe with a tablet on the knees, a child beside.
    q, here = f.sits(-3.95, 0.7, -0.12, 0.92, 0.12, kneeR=(-0.14, 0.58, 0.38), footR=(-0.14, 0.14, 0.3), kneeL=(0.14, 0.6, 0.42), footL=(0.14, 0.14, 0.46), elbowR=(-0.3, 0.86, 0.12), handR=(-0.08, 0.86, 0.36), elbowL=(0.29, 0.84, 0.12), handL=(0.14, 0.76, 0.42), head=(0, 1.26, 0.07))
    with here:
        q.body(full=0.98)
        skirt(q, 0.12, 61, 1.05)
        q.robe(1.07, 0.6, ((0, 0.18), (0.5, 0.16), (1, 0.2)), ((0, 0.13), (0.5, 0.135), (1, 0.17)), 62, 11, (0, 0.012, 0.02))
        q.arm("R", None, None).arm("L", None, ((0, 1, 0), (-0.3, 0, 1))).face(0.0, 0.22, hair="curls", seed=9, size=1.1)
        c.block((0.02, 0.79, 0.44), (0.17, 0.02, 0.13), 0.004, rot(0, 0.5))
    c.ball((-3.95, 0.2, 0.14), (0.3, 0.2, 0.18), 0.04)
    boy(c, r, (-3.5, -0.03, 0.32), -0.3, dict(elbowR=V(-0.27, 0.9, 0.08), handR=V(-0.14, 0.86, 0.26), elbowL=V(0.27, 0.86, 0.06), handL=V(0.2, 0.7, 0.24)), (-0.3, 0.1), 0.5)
    # Two who talk sit on the ground, one lies at the end.
    for x, yaw, up, size, z, seed, face, kind in ((-4.62, -0.75, -0.3, 0.86, 0.1, 65, (0.3, 0.0), "band"), (-5.2, 0.8, -0.33, 0.76, 0.12, 71, (-0.2, 0.0), "leaves")):
        q, here = f.sits(x, yaw, up, size, z, kneeR=(-0.14, 0.7, 0.38), footR=(-0.14, 0.42, 0.6), kneeL=(0.16, 0.62, 0.42), footL=(0.16, 0.42, 0.62), elbowR=(-0.3, 0.84, 0.08), handR=(-0.2, 0.74, 0.34), elbowL=(0.3, 0.86, 0.1), handL=(0.16, 0.92, 0.32), head=(0, 1.25, 0.04))
        with here:
            q.body(full=0.95)
            skirt(q, 0.4, seed, 1.1)
            bodice(q, seed + 1, 0.028, 1.08)
            shawl(seed + 1)
            q.arm("R", None, None, 0.95).arm("L", None, ((0, 0.3, 1), (-0.4, 0.6, 0.3)), 0.95)
            crowned(q, *face, seed + 2, kind, 1.06)
    f.lies(-6.32, 0.72, 1, (-0.5, 0.05), hair="curls", seed=7)
    f.drape([[(-6.78 + 0.62 * t, 0.3 + 0.06 * np.sin(t * 3), 0.24), (-6.76 + 0.62 * t, 0.26, 0.33), (-6.8 + 0.68 * t, 0.12, 0.34), (-6.82 + 0.72 * t, 0.05, 0.3)] for t in np.linspace(0, 1, 6)], 74, 6, 0.035)

    # Fortitude in the skin of a lion.
    f.woman(1.78, -0.1, 81, (-0.35, 0.0), 1.02, 0.08, elbowR=(-0.28, 1.16, 0.04), handR=(-0.08, 1.12, 0.22), elbowL=(0.3, 1.16, 0.0), handL=(0.26, 0.92, 0.16))
    with c.within(rot(-0.35, -0.05), (1.78, 1.83, 0.1), 1.02):
        c.ball((0, 0.02, -0.02), (0.125, 0.09, 0.135), 0.012).ball((0, 0.05, 0.1), (0.05, 0.032, 0.05), 0.014)
        for s in (-1, 1):
            c.ball((0.085 * s, 0.09, 0.02), (0.03, 0.032, 0.018), 0.006).line([(0.11 * s, -0.02, 0.03), (0.13 * s, -0.16, 0.05), (0.1 * s, -0.3, 0.09)], [0.035, 0.04, 0.02], 0.01, 5)
    f.wrap(1.78, 0.3, 1.2, 0.5, 82, -0.24, 1.2, 0.29)
    c.limb((2.14, 0.1, 0.22), (2.1, 1.02, 0.25), 0.07, 0.04, 0.01)
    # The fields: one rests her head in her hand, one sits lower before her.
    q, here = f.sits(2.82, 0.3, -0.02, 1.06, 0.1, kneeR=(-0.15, 0.56, 0.36), footR=(-0.18, 0.08, 0.34), kneeL=(0.15, 0.55, 0.38), footL=(0.18, 0.08, 0.46), elbowR=(-0.3, 0.92, 0.12), handR=(-0.14, 1.12, 0.18), elbowL=(0.31, 0.84, 0.08), handL=(0.2, 0.66, 0.34), head=(0, 1.26, 0.04))
    with here:
        q.body(full=0.95)
        skirt(q, 0.0, 85, 1.12)
        bodice(q, 86, 0.03, 1.08)
        shawl(86)
        q.arm("R", None, ((0.3, 0.6, 0.2), (0.3, 1, -0.2)), 0.95).arm("L", None, ((0, -1, 0), (-0.2, 0, 1)), 0.95)
        crowned(q, 0.1, 0.05, 87, "leaves", 1.05)
    c.ball((2.82, 0.28, 0.12), (0.34, 0.28, 0.16), 0.04)
    q, here = f.sits(2.36, -0.7, -0.3, 0.84, 0.3, kneeR=(-0.14, 0.66, 0.36), footR=(-0.14, 0.42, 0.52), kneeL=(0.16, 0.6, 0.38), footL=(0.16, 0.42, 0.5), elbowR=(-0.3, 0.84, 0.08), handR=(-0.16, 0.74, 0.32), elbowL=(0.3, 0.84, 0.08), handL=(0.12, 0.76, 0.34), head=(0, 1.24, 0.07))
    with here:
        q.body(full=0.95)
        skirt(q, 0.4, 91, 1.1)
        bodice(q, 92, 0.028, 1.08)
        shawl(92)
        q.arm("R", None, None, 0.95).arm("L", None, None, 0.95)
        crowned(q, 0.2, 0.2, 93, "band", 1.05)
    # One who looks back over her shoulder.
    q, here = f.sits(3.62, -0.55, -0.14, 0.95, 0.12, kneeR=(-0.14, 0.58, 0.38), footR=(-0.16, 0.16, 0.42), kneeL=(0.15, 0.57, 0.38), footL=(0.16, 0.16, 0.34), elbowR=(-0.3, 0.84, 0.06), handR=(-0.2, 0.68, 0.32), elbowL=(0.31, 0.82, 0.02), handL=(0.3, 0.6, 0.16), head=(0, 1.26, 0.03))
    with here:
        q.body(full=0.95)
        skirt(q, 0.14, 95, 1.08)
        bodice(q, 96, 0.03, 1.08)
        shawl(96)
        q.arm("R", None, None, 0.95).arm("L", None, None, 0.95)
        crowned(q, 1.15, 0.05, 97, "band", 1.05)
    c.ball((3.62, 0.22, 0.12), (0.32, 0.22, 0.17), 0.04)
    # A child before a youth in a garland, who takes the lid from a basket; she who offers it kneels.
    boy(c, r, (4.16, -0.1, 0.34), 0.2, dict(kneeR=V(-0.2, 0.62, 0.2), footR=V(-0.12, 0.4, 0.3), kneeL=V(0.2, 0.62, 0.2), footL=V(0.14, 0.4, 0.3), elbowR=V(-0.28, 0.9, 0.06), handR=V(-0.12, 0.96, 0.24), elbowL=V(0.27, 0.88, 0.06), handL=V(0.16, 0.76, 0.24)), (0.1, 0.0), 0.56)
    for s in (-1, 1):
        c.line([(4.16 + 0.07 * s, 0.42, 0.26), (4.16 + 0.2 * s, 0.46, 0.22), (4.16 + 0.23 * s, 0.28, 0.2)], [0.03, 0.04, 0.012], 0.01, 5)
    c.ball((4.46, 0.24, 0.12), (0.34, 0.24, 0.18), 0.05)
    q, here = f.sits(4.44, 0.95, -0.02, 0.8, 0.08, kneeR=(-0.14, 0.5, 0.44), footR=(-0.16, 0.08, 0.58), kneeL=(0.14, 0.58, 0.42), footL=(0.15, 0.1, 0.42), elbowR=(-0.29, 0.86, 0.14), handR=(-0.12, 0.8, 0.42), elbowL=(0.29, 0.88, 0.02), handL=(0.3, 0.64, 0.0), head=(0, 1.25, 0.06))
    with here:
        f.torso(q, 1.02).leg("R").leg("L").arm("R").arm("L").face(0.1, 0.15, hair="curls", seed=15, size=1.08)
    with c.within(rot(1.0, 0.15), (4.49, 1.0, 0.1), 0.86):
        c.hoop((0, 0.07, -0.01), 0.098, 0.022, 0.008, None, 1.1)
    f.drape([[(4.24 + 0.52 * t, 0.62 - 0.04 * np.sin(t * 3), 0.26), (4.26 + 0.6 * t, 0.5, 0.38), (4.3 + 0.6 * t, 0.32, 0.4), (4.32 + 0.56 * t, 0.18 + 0.05 * np.sin(t * 7), 0.36)] for t in np.linspace(0, 1, 6)], 103, 6, 0.04)
    c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x - 5.0, z - 0.32) - 0.07 - 0.35 * np.clip(y - 0.46, 0, 0.2)) - 0.02, np.abs(y - 0.53) - 0.075), (4.82, 0.44, 0.12), (5.18, 0.64, 0.52), 0.006)
    for i in range(12):
        a = i * 2.4
        c.ball((5.0 + 0.07 * np.cos(a), 0.62 + 0.02 * (i % 3), 0.32 + 0.07 * np.sin(a)), 0.034, 0.004)
    q, here = f.of(5.38, -1.1, 0.6, -0.26, 0.12, kneeR=(-0.11, 0.5, 0.14), kneeL=(0.13, 0.62, 0.34), footL=(0.13, 0.5, 0.42), elbowR=(-0.27, 1.16, 0.12), handR=(-0.14, 1.2, 0.38), elbowL=(0.27, 1.16, 0.12), handL=(0.14, 1.2, 0.38), head=(0, 1.69, 0.06))
    with here:
        dressed(q, 105, 0.45, 1.15).arm("R", None, ((0, 1, 0), (0.2, 0, 1)), 0.95).arm("L", None, ((0, 1, 0), (-0.2, 0, 1)), 0.95)
        crowned(q, 0.0, 0.0, 106, "band", 1.08)
    # The river in the corner, a child at his shoulder.
    boy(c, r, (5.76, -0.02, 0.3), 0.3, dict(elbowR=V(-0.27, 0.92, 0.08), handR=V(-0.08, 1.02, 0.22), elbowL=V(0.27, 0.92, 0.08), handL=V(0.1, 1.02, 0.24)), (0.2, 0.0), 0.44)
    f.lies(6.5, 0.7, -1, (0.35, 0.05), beard=2, moustache=True, hair="long", seed=13)
    f.drape([[(6.36 + 0.68 * t, 0.28 - 0.06 * t, 0.24), (6.34 + 0.7 * t, 0.24 - 0.04 * t, 0.33), (6.32 + 0.74 * t, 0.12, 0.34), (6.3 + 0.78 * t, 0.05, 0.3)] for t in np.linspace(0, 1, 6)], 109, 6, 0.035)
    # Level behind, and nothing beyond the frame.
    x, y, z = c.axes[0][:, None, None], c.axes[1][None, :, None], c.axes[2][None, None, :]
    c.d[...] = np.maximum(np.maximum(c.d, -(z + 0.04)), np.maximum((y - HIGH + FALL * np.abs(x)) * np.cos(np.arctan(FALL)), -y))
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "leon_a": (lambda: leon(1, 6), 1.0, (46000, 12000, 2200)), "leon_b": (lambda: leon(-1, 9), 1.0, (46000, 12000, 2200)),
    "cervantes_b": (cervantes, 1.2, (24000, 6000, 1200)), "cortes": (pediment, 1.0, (110000, 36000, 8000)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "cortes.bin.gz")
