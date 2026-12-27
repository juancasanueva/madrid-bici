"""The statues of the monument to Cervantes in the Plaza de España, shaped after photographs of the real ones:

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/espana.py        all, into public/models/espana.bin.gz
  ... python tools/figures/espana.py look quixote [sancho ...]                                                  pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot, steps
from person import TURN, Person as Figure, folds

V = lambda *p: np.array(p, float)


class Person(Figure):
    def face(self, yaw=0.0, pitch=0.0, roll=0.0, hair="short", size=1.0, **more):
        """With a round crown of the head under the hair."""
        super().face(yaw, pitch, roll, hair=hair, size=size, **more)
        if hair:
            with self.c.within(rot(yaw, pitch, roll), self.j["head"], size):
                self.c.ball((0, 0.062, -0.012), (0.08, 0.09, 0.094), 0.012)
        return self


def seated(low=(-0.72, -0.06, -0.5), high=(0.72, 1.62, 0.92), cell=0.0088, **joints):
    """Sits at the height of a chair, its feet on the ground, 1.8 metres tall if it stood up."""
    j = dict(
        pelvis=(0, 0.55, 0), waist=(0, 0.71, 0.01), chest=(0, 0.925, 0.0), neck=(0, 1.09, 0), head=(0, 1.25, 0.03), hipR=(-0.1, 0.53, 0.03), hipL=(0.1, 0.53, 0.03),
        kneeR=(-0.14, 0.55, 0.46), kneeL=(0.14, 0.55, 0.46), footR=(-0.14, 0.08, 0.42), footL=(0.15, 0.08, 0.5), shoulderR=(-0.2, 1.035, 0), shoulderL=(0.2, 1.035, 0),
        elbowR=(-0.29, 0.77, 0.02), elbowL=(0.29, 0.77, 0.02), handR=(-0.2, 0.64, 0.26), handL=(0.2, 0.64, 0.26))
    j.update(joints)
    return Person(cell=cell, low=low, high=high, **j)


def over(a, b, k):
    """The larger of two distances, run together softly: a rounded edge."""
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.maximum(a, b) + h * h * k * 0.25


def skirt(p, hem=0.05, seed=1, full=1.0, many=19):
    """A long dress over the knees of somebody who sits: one body of cloth that hangs from them in folds and spreads on the ground."""
    c, j, f = p.c, p.j, folds(seed, many, 0.17, 0.3)
    top = (j["kneeR"][1] + j["kneeL"][1]) / 2 + 0.085
    front = max(j["kneeR"][2], j["kneeL"][2]) + 0.075

    def cloth(x, y, z):
        t = np.clip((top - y) / (top - hem), 0, 1)
        w, back = (0.225 + 0.1 * t + 0.03 * t ** 4) * full, -0.12
        d = (front - back) / 2 + (0.045 * t + 0.03 * t ** 4) * full
        u, v = x, z - (front + back) / 2 - 0.02 * t
        r = ((np.abs(u) / w) ** 3.2 + (np.abs(v) / d) ** 3.2) ** (1 / 3.2)
        a = np.arctan2(u / w, v / d)
        # Between the knees it sinks in, less and less towards the ground.
        slack = 0.075 * np.exp(-((x + 0.02) / 0.055) ** 2) * (v > 0) * (1 - 0.65 * t)
        side = (r - 1) * np.minimum(w, d) + slack - f(a, t) * 0.062 * np.clip(t * 3.2, 0, 1)
        lap = y - top + 0.035 * np.exp(-(x / 0.05) ** 2) + 0.05 * np.clip(0.14 - z, 0, 1)
        return over(over(side, lap, 0.09), hem - y - 0.008 * np.sin(a * 9), 0.02) * 0.7
    c.put(cloth, (-0.45 * full, hem - 0.02, -0.25), (0.45 * full, top + 0.03, front + 0.16), 0.03)
    for s, k in (("R", -1), ("L", 1)):
        hip, knee = j["hip" + s], j["knee" + s]
        c.line([hip + (0.02 * k, 0.03, 0), (hip + knee) / 2 + (0.02 * k, 0.03, 0), knee + (0, 0.01, 0.0)], np.array([0.15, 0.13, 0.098]) * full, 0.06).limb(knee, knee * 0.6 + j["foot" + s] * 0.4 + (0, 0, 0.03), 0.09, 0.05, 0.05)
        # The tip of a shoe.
        c.ball(V(j["foot" + s][0], hem + 0.015, front + 0.07 * full), (0.04, 0.03, 0.07), 0.012)
    r = np.random.default_rng(seed)
    for i in range(7):
        # Across the lap, from the hip on one side to the other knee.
        k, t = (-1) ** i, 0.12 + 0.12 * i
        c.line([(0.2 * k, top - 0.005, 0.06 + 0.3 * t), (0.03 * k, top - 0.03 - 0.01 * r.random(), 0.13 + 0.32 * t), (-0.15 * k, top + 0.012, 0.2 + 0.3 * t)], [0.012, 0.02, 0.01], 0.018, 4)
    return p


def hanging(c, side, z0, z1, top, hem, out=0.09, seed=1, x=0.22, deep=0.022, thick=0.014):
    """Cloth that falls over the side of a thigh from z0 to z1."""
    r = np.random.default_rng(seed).uniform(0, 6, 4)

    def cloth(xx, y, z):
        t = np.clip((top - y) / (top - hem), 0, 1)
        wave = np.abs(np.sin(z * 24 + r[0] + 1.3 * np.sin(z * 9 + r[1]) + 0.8 * t)) ** 0.8
        at = x + out * np.sqrt(t) + deep * (1.6 * wave - 0.6) * np.clip(t * 3, 0, 1) - 0.09 * np.clip(0.12 - t, 0, 1)
        low = hem + 0.05 * np.sin(z * 11 + r[2]) + 0.03 * np.sin(z * 26 + r[3])
        return over(over(np.abs(xx * side - at) - thick, np.maximum(z0 - z - 0.05 * t, z - z1 - 0.05 * t), 0.02), np.maximum(y - top, low - y), 0.02) * 0.6
    lo, hi = sorted((side * (x - 0.08), side * (x + out + 0.08)))
    c.put(cloth, (lo, hem - 0.09, z0 - 0.08), (hi, top + 0.02, z1 + 0.08), 0.03)
    return c


def bodice(p, seed=2, bust=0.03, neck=1.06):
    """A dress that lies close about breast and waist, with creases drawn to the waist."""
    c = p.c
    low = p.j["pelvis"][1] + 0.04
    p.robe(neck, low, ((0, 0.17), (0.45, 0.15), (0.75, 0.13), (1, 0.19)), ((0, 0.115), (0.4, 0.125), (0.75, 0.105), (1, 0.16)), seed, 13, (0.0, 0.006, 0.01, 0.022))
    for s in (-1, 1):
        c.ball(p.j["chest"] + (0.082 * s, 0.03, 0.1), (0.075, 0.07, 0.055 + bust), 0.045)
    p.pull((0.35, 0.95, 0), 0.05, 0.009, (-0.17, low + 0.04, 0.02), (0.17, 0.98, 0.3), seed)
    return p


def ruff(c, at, r=0.18, thick=0.03, pleats=17):
    with c.within(rot(0, 0.1), at):
        def cloth(x, y, z):
            a, rho = np.arctan2(x, z), np.sqrt(x * x + z * z)
            wave = 0.022 * np.sin(a * pleats) * np.clip((rho - 0.07) / 0.08, 0, 1)
            return np.maximum(np.abs(y - 0.12 * (rho - 0.1) - wave) - 0.013, rho - r + 0.008 * np.sin(a * pleats * 2)) * 0.6
        c.put(cloth, (-r - 0.02, -0.08, -r - 0.02), (r + 0.02, 0.09, r + 0.02), 0.004)
    return c


def temples(p, yaw=0.0, pitch=0.0, high=0.055, seed=4):
    """The hair of a man whose brow has grown high: about the ears and behind."""
    c, r = p.c, np.random.default_rng(seed)
    with c.within(rot(yaw, pitch), p.j["head"]):
        for a in np.linspace(0.95, TURN - 0.95, 30):
            way = V(np.sin(a), 0, np.cos(a))
            top = high + 0.035 * (1 - np.cos(a)) * 0.5 + r.uniform(-0.008, 0.008)
            c.line([way * (0.075, 1, 0.09) + (0, top, -0.012), way * (0.088, 1, 0.105) + (0.005, top - 0.05, -0.012), way * (0.084, 1, 0.1) + (0, -0.055 + r.uniform(-0.01, 0.01), -0.014)], [0.008, 0.016, 0.008], 0.008, 4)
    return p


def bun(p, yaw=0.0, pitch=0.0, seed=1, kerchief=False):
    """Hair parted in the middle, drawn back over the ears into a knot; or a kerchief tied behind."""
    c, r = p.c, np.random.default_rng(seed)
    with c.within(rot(yaw, pitch), p.j["head"]):
        if kerchief:
            c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.09) ** 2 + ((y - 0.035) / 0.105) ** 2 + ((z + 0.018) / 0.112) ** 2) * 0.095 - 0.095 - 0.004 * np.abs(np.sin(x * 60 + y * 90)), 0.055 + 0.6 * np.clip(z, -0.2, 0.2) - 0.35 * np.abs(x) - y) * 0.7, (-0.11, -0.12, -0.15), (0.11, 0.16, 0.12), 0.006)
            for k in (-1, 0.4):
                c.line([(0.02 * k, -0.02, -0.12), (0.04 * k, -0.1, -0.15), (0.06 * k, -0.19, -0.13)], [0.026, 0.035, 0.018], 0.01)
        else:
            for s in (-1, 1):
                for i in range(9):
                    t = i / 8
                    c.line([(0.003 * s, 0.125 - 0.02 * t, 0.055 - 0.13 * t), ((0.06 + 0.012 * t) * s, 0.1 - 0.03 * t, 0.055 - 0.13 * t), ((0.09 - 0.008 * t) * s, 0.02, 0.012 - 0.07 * t), (0.05 * s, -0.01 - 0.02 * (1 - t), -0.095)], [0.016, 0.02, 0.02, 0.012], 0.008, 4)
            for i in range(5):
                c.hoop((0, 0.0, -0.125), 0.02 + 0.011 * i, 0.013, 0.006, rot(0, 1.35))
            c.ball((0, 0.0, -0.13), (0.05, 0.05, 0.035), 0.01)
    return p


def book(c, at, turn, half=(0.1, 0.135, 0.028)):
    with c.within(turn, at):
        c.block((0, 0, 0), half, 0.004).block((0.006, 0, 0), (half[0] + 0.004, half[1] - 0.012, half[2] - 0.01), 0.002, cut=False)
        for y in (-0.6, 0.6):
            c.limb((-half[0], y * half[1], -half[2]), (-half[0], y * half[1], half[2]), 0.007, 0.007, 0.004)
    return c


def cervantes():
    """Sits in his cloak with a ruff, one hand on a book that stands on his knee, the maimed arm under the cloth."""
    p = seated(kneeR=(-0.17, 0.62, 0.41), footR=(-0.14, 0.08, 0.31), kneeL=(0.13, 0.57, 0.5), footL=(0.12, 0.08, 0.57), elbowR=(-0.36, 0.86, 0.04), handR=(-0.27, 0.945, 0.29), elbowL=(0.31, 0.8, 0.07), handL=(0.04, 0.74, 0.28), head=(0.0, 1.29, 0.05))
    c = p.c
    p.body(full=1.12).leg("R", thick=1.12).leg("L", thick=1.12)
    p.robe(1.07, 0.62, ((0, 0.185), (0.5, 0.165), (1, 0.21)), ((0, 0.14), (0.5, 0.138), (1, 0.17)), 5, 9, (0.0, 0.006, 0.012))
    for i in range(7):
        c.ball((0.0, 1.0 - i * 0.052, 0.148 + 0.002 * i), 0.009, 0.003)
    for s in ("R", "L"):
        # Wide breeches down to the knee, tied there.
        h, k, f = p.j["hip" + s], p.j["knee" + s], p.j["foot" + s]
        c.line([h, (h + k) / 2 + (0, 0.02, 0), k * 0.85 + h * 0.15], [0.15, 0.145, 0.105], 0.03)
        for t in np.linspace(0.25, 0.8, 6):
            q = h * (1 - t) + k * t
            c.limb(q + (-0.11, 0.06, 0), q + (0.1, 0.085, 0.03), 0.018, 0.016, 0.03)
        # Shoes with a rose.
        c.ball(f + (0, 0.022, 0.05), (0.034, 0.02, 0.03), 0.008)
    p.arm("R", 0.85, ((0, -1, -0.45), (0.15, -0.5, 1)), 1.12).arm("L", 0.95, ((0, 0, -1), (-1, 0, 0.2)), 1.1)
    book(c, (-0.255, 0.79, 0.335), rot(-0.25, 0.1), (0.12, 0.13, 0.034))
    ruff(c, p.j["neck"] + (0, 0.055, 0.012), 0.195)
    # The cloak: a collar, over both shoulders, over his left arm and across the lap, down on both sides.
    p.cloak(1.085, 0.2, ((0, 2.5), (0.12, 2.15), (0.45, 1.85), (1, 1.5)), 7, 0.1, amp=0.05)
    c.line([(-0.21, 1.06, 0.09), (-0.27, 1.0, 0.03), (-0.2, 1.04, -0.13), (0, 1.07, -0.17), (0.2, 1.04, -0.13), (0.28, 1.0, 0.02), (0.2, 1.05, 0.1)], 0.03, 0.02)
    c.line([(0.25, 0.98, 0.02), (0.34, 0.8, 0.1), (0.25, 0.66, 0.27), (0.04, 0.63, 0.36), (-0.17, 0.66, 0.36)], [0.05, 0.08, 0.075, 0.055, 0.03], 0.03)
    for i in range(8):
        c.line([(0.25, 1.045 - 0.024 * i, 0.045 - 0.012 * i), (0.385 - 0.006 * i, 0.9 - 0.038 * i, 0.13), (0.29, 0.735 - 0.018 * i, 0.325), (0.05, 0.69 - 0.006 * i, 0.43 - 0.028 * i), (-0.2, 0.705, 0.43 - 0.032 * i)], [0.018, 0.026, 0.025, 0.02, 0.01], 0.012, 6)
    for i in range(7):
        x = -0.02 + 0.045 * (i - 3)
        c.line([(x, 0.665, 0.4), (x * 0.9, 0.56, 0.505), (x * 0.8 + 0.02, 0.42 + 0.05 * abs(i - 3) * 0.5, 0.49), (x * 0.7 + 0.03, 0.33 + 0.045 * abs(i - 3), 0.46)], [0.03, 0.03, 0.026, 0.014], 0.016)
    c.ball((0, 0.6, 0.45), (0.17, 0.07, 0.05), 0.03)
    hanging(c, -1, -0.02, 0.4, 0.66, 0.27, 0.1, 3, 0.225)
    hanging(c, 1, -0.02, 0.44, 0.68, 0.12, 0.11, 5, 0.215)
    p.face(-0.12, 0.12, beard=1, moustache="up", hair=None, seed=9)
    return temples(p, -0.12, 0.12).c


def steed(c, legs, head, ears, mane=True, slim=1.0):
    """A horse that walks: trunk, neck and head, four legs as (side, [shoulder or hip, knee, fetlock, hoof]) in height and length. Its withers are 1.5 metres high."""
    c.line([(0, 1.1, -0.72), (0, 1.13, -0.3), (0, 1.09, 0.12), (0, 1.13, 0.5)], np.array([0.27, 0.27, 0.29, 0.25]) * slim, 0.08, 8)
    c.line([(0, 1.36, -0.62), (0, 1.36, -0.2), (0, 1.44, 0.3)], np.array([0.09, 0.07, 0.085]) * slim, 0.12, 6)
    for s in (-1, 1):
        c.ball((0.13 * s * slim, 1.16, -0.68), (0.17 * slim, 0.27, 0.25), 0.08).ball((0.14 * s * slim, 1.1, 0.5), (0.15 * slim, 0.27, 0.2), 0.08, rot(0, 0.2))
        # Ribs and the hollow behind them: he is no well-fed horse.
        for i in range(6):
            z = -0.2 + 0.1 * i
            c.line([(0.16 * s, 1.31, z), (0.272 * s * slim, 1.14, z + 0.02), (0.235 * s * slim, 0.93, z + 0.06)], 0.017, 0.02, 5)
        c.ball((0.27 * s * slim, 1.12, -0.42), (0.05, 0.13, 0.08), 0.06, cut=True)
    neck, poll, brow, nose = (np.asarray(v, float) for v in head)
    c.line([neck, (neck * 0.6 + poll * 0.4) + (0, 0.05, 0), poll], np.array([0.22, 0.155, 0.105]) * (0.6 + 0.4 * slim), 0.08, 8)
    d = (nose - brow) / np.linalg.norm(nose - brow)
    up = np.cross(d, (1.0, 0, 0))
    if up @ V(0, 1, 1) < 0:
        up = -up
    c.line([poll, brow, brow * 0.45 + nose * 0.55, nose], [0.1, 0.108, 0.072, 0.064], 0.04)
    c.ball(poll * 0.35 + brow * 0.65 - up * 0.07 + d * 0.03, (0.065, 0.1, 0.09), 0.04)
    for s in (-1, 1):
        e = brow + V(0.082 * s, 0, 0) + up * 0.035
        c.ball(e, 0.026, 0.014).ball(e + (0.006 * s, 0, 0), 0.018, 0.003).limb(e + up * 0.03 - d * 0.03, e + up * 0.025 + d * 0.035, 0.017, 0.013, 0.012)
        c.line([brow + V(0.07 * s, 0, 0) + d * 0.08, brow * 0.4 + nose * 0.6 + V(0.05 * s, 0, 0)], [0.02, 0.012], 0.02)
        n = nose + V(0.042 * s, 0, 0) + d * 0.035 + up * 0.02
        c.ball(n, 0.026, 0.012).ball(n + d * 0.018 + V(0.012 * s, 0, 0), 0.014, 0.005, cut=True)
        root = poll + V(0.055 * s, 0.075, 0.0)
        tip = root + V(ears[1] * s, ears[0], ears[2])
        c.line([root, (root + tip) / 2 + (0.012 * s, 0, 0), tip], [0.03, 0.036 + 0.05 * (ears[0] - 0.12), 0.008], 0.012).ball((root + tip) / 2 + (0.006 * s, 0, 0.03), (0.014, ears[0] * 0.36, 0.014), 0.006, cut=True)
        # Bridle.
        c.line([poll + (0.09 * s, 0.03, 0), brow + V(0.108 * s, 0, 0) - up * 0.02, brow * 0.35 + nose * 0.65 + V(0.076 * s, 0, 0)], 0.0085, 0.004)
        c.line([brow * 0.4 + nose * 0.6 + V(0.078 * s, 0, 0) - up * 0.05, brow * 0.4 + nose * 0.6 + V(0.05 * s, 0, 0) + up * 0.075, brow * 0.4 + nose * 0.6 + up * 0.085], 0.0085, 0.004)
        c.line([poll + V(0.08 * s, 0, 0) + d * 0.06 + up * 0.06, poll + d * 0.07 + up * 0.105], 0.0085, 0.004)
    c.limb(nose + d * 0.045 - up * 0.035 + V(-0.05, 0, 0), nose + d * 0.045 - up * 0.035 + V(0.05, 0, 0), 0.007, 0.007, 0.004, cut=True)
    for s, fore, (a, b, e, f) in legs:
        x = 0.14 * s * slim
        top, knee, fet, hoof = V(x, *a), V(x, *b), V(x * 1.02, *e), V(x * 1.03, *f)
        if fore:
            c.line([top, (top + knee) / 2 + (0, 0, -0.01), knee], [0.13, 0.085, 0.06], 0.06, 8).ball(knee, (0.055, 0.065, 0.056), 0.03)
        else:
            mid = top * 0.5 + knee * 0.5 + (0, 0.04, 0.07)
            c.line([top, mid, knee], [0.2, 0.125, 0.056], 0.09, 8).ball(knee + (0, 0.02, -0.03), (0.042, 0.065, 0.045), 0.02)
        c.line([knee, (knee + fet) / 2, fet], [0.054, 0.036, 0.042], 0.025).ball(fet, 0.047, 0.02)
        c.line([fet, fet * 0.35 + hoof * 0.65], [0.042, 0.04], 0.02).line([fet * 0.4 + hoof * 0.6, hoof], [0.05, 0.068], 0.008)
    if mane:
        r = np.random.default_rng(3)
        for i, t in enumerate(np.linspace(0, 1, 16)):
            at = neck * (1 - t) + poll * t + (0, 0.17 * (1 - t) + 0.1 * t + 0.045 * np.sin(np.pi * t), -0.05 * (1 - t))
            s = -1 if i % 5 else 1
            c.line([at, at + (0.09 * s, -0.04, -0.01), at + (0.14 * s, -0.16, 0.01 + r.uniform(-0.03, 0.03)), at + (0.15 * s, -0.27 - 0.05 * r.random(), r.uniform(-0.04, 0.04))], [0.03, 0.034, 0.026, 0.006], 0.014, 5)
        for i in range(4):
            c.line([poll + (0.02 * (i - 1.5), 0.09, 0.02), poll + (0.03 * (i - 1.5), 0.07, 0.1), brow + V(0.022 * (i - 1.5), 0, 0) + up * 0.115 + d * 0.03 * (i % 2)], [0.022, 0.024, 0.006], 0.008)
    return c


def tail(c, high=1.2, long=0.95, seed=2, back=-0.93):
    r = np.random.default_rng(seed)
    c.line([(0, high + 0.05, back + 0.1), (0, high, back), (0.01, high - long * 0.5, back - 0.07), (0.02, high - long, back + 0.02)], [0.05, 0.055, 0.075, 0.03], 0.03)
    for i in range(9):
        a = i / 9 * TURN
        o = V(np.sin(a), 0, np.cos(a))
        c.line([o * 0.03 + (0, high, back), o * 0.06 + (0, high - long * 0.4, back - 0.06), o * 0.07 + (0.02 * np.sin(i), high - long * 0.75, back - 0.05), o * 0.03 + (0.02, high - long * r.uniform(0.95, 1.1), back + 0.03)], [0.02, 0.026, 0.024, 0.006], 0.008, 5)
    return c


def quixote():
    """In the armour of his grandfathers, on Rocinante, who walks with his head low; the right hand raised, the lance upright in the left."""
    c = Clay((-0.92, -0.04, -1.18), (0.62, 3.5, 1.5), 0.0135)
    steed(c, [
        (-1, True, [(0.98, 0.5), (0.68, 0.66), (0.33, 0.55), (0.12, 0.47)]), (1, True, [(0.98, 0.48), (0.58, 0.43), (0.2, 0.36), (0.05, 0.41)]),
        (-1, False, [(0.98, -0.62), (0.56, -0.86), (0.19, -0.8), (0.05, -0.74)]), (1, False, [(0.98, -0.6), (0.6, -0.62), (0.2, -0.42), (0.05, -0.36)])],
        ((0, 1.22, 0.52), (0, 1.62, 1.02), (0, 1.52, 1.16), (0, 1.13, 1.31)), (0.15, 0.03, 0.03), slim=0.84)
    tail(c)
    # Saddle, high before and behind, its cloth, girth and straps.
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.262) ** 2 + ((y - 1.13) / 0.3) ** 2) - 1) * 0.262 - 0.016, np.maximum(np.abs(z + 0.02) - 0.32, 0.98 + 0.05 * np.sin(z * 9) - y)) * 0.8, (-0.34, 0.9, -0.36), (0.34, 1.5, 0.32), 0.01)
    c.line([(-0.17, 1.4, -0.24), (0, 1.55, -0.29), (0.17, 1.4, -0.24)], 0.04, 0.05).line([(-0.11, 1.44, 0.22), (0, 1.55, 0.26), (0.11, 1.44, 0.22)], 0.036, 0.04)
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.262) ** 2 + ((y - 1.1) / 0.31) ** 2) - 1) * 0.262 - 0.01, np.abs(z - 0.16) - 0.03) * 0.8, (-0.32, 0.75, 0.1), (0.32, 1.45, 0.22), 0.004)
    for s in (-1, 1):
        c.line([(0.07 * s, 1.23, 1.2), (0.16 * s, 1.2, 0.95), (0.17 * s, 1.4, 0.5), (0.1, 1.68, 0.3)], 0.01, 0.004)
        c.line([(0.24 * s, 1.18, 0.32), (0.22 * s, 1.1, 0.55), (0, 1.02, 0.72)], 0.012, 0.005)
    p = Person(elbowR=(-0.44, 1.62, 0.12), handR=(-0.6, 1.9, 0.24), elbowL=(0.3, 1.2, 0.04), handL=(0.32, 1.14, 0.3), shoulderR=(-0.2, 1.48, 0.01), shoulderL=(0.2, 1.44, 0), pelvis=(0, 0.96, 0), waist=(0, 1.13, 0), chest=(0, 1.34, 0), neck=(0, 1.52, 0), head=(0, 1.7, 0.035))
    p.c = c
    with c.within(rot(0, 0.02), V(0, 0.56, -0.03)):
        p.body(full=0.92)
        # Breastplate with a ridge and a waist, the skirt of plates, a gorget.
        c.ball((0, 1.33, 0.025), (0.18, 0.215, 0.15), 0.012).ball((0, 1.27, 0.09), (0.1, 0.14, 0.09), 0.04).limb((0, 1.48, 0.14), (0, 1.14, 0.15), 0.01, 0.01, 0.012).hoop((0, 1.115, 0), 0.143, 0.015, 0.005, oval=0.88)
        for a in np.linspace(-2.3, 2.3, 13):
            with c.within(rot(a), (np.sin(a) * 0.185, 0.985, np.cos(a) * 0.165 + 0.01)):
                c.block((0, 0.0, 0.0), (0.04, 0.1, 0.012), 0.003, rot(0, -0.35), edge=0.01).ball((0, 0.07, 0.0), 0.012, 0.003)
        c.hoop((0, 1.525, 0.0), 0.088, 0.022, 0.008).hoop((0, 1.5, 0.0), 0.118, 0.016, 0.008)
        p.arm("R", None, ((0.25, 0.1, 1), (-0.3, 1, 0.12)), 0.95, armour=True).arm("L", None, None, 0.95, armour=True)
        h = p.j["handL"] + (0.0, 0, 0.03)
        c.limb(h + (0, -0.75, 0.03), h + (0.0, 1.62, -0.05), 0.019, 0.013, 0.004).limb(h + (0, 1.62, -0.05), h + (0, 1.8, -0.056), 0.022, 0.004, 0.004)
        c.limb(h + (0, 0.05, 0), h + (0, 0.15, -0.004), 0.058, 0.022, 0.004)
        p.face(-0.03, 0.12, beard=2, moustache="up", hair=None, seed=21)
        temples(p, -0.03, 0.12, 0.05)
        for s, k in (("R", -1), ("L", 1)):
            hip, knee, foot = V(0.1 * k, 0.93, 0.02), V(0.285 * k, 0.6, 0.26), V(0.33 * k, 0.13, 0.17)
            c.line([hip, (hip + knee) / 2 + (0.03 * k, 0.04, 0.02), knee], [0.115, 0.1, 0.064], 0.04)
            for t in (0.25, 0.4, 0.55, 0.7):
                q = hip * (1 - t) + knee * t
                c.limb(q + (0.06 * k, 0.075, -0.02), q + (0.09 * k, -0.03, 0.05), 0.016, 0.012, 0.02)
            c.line([knee + (0, 0.05, 0), knee, knee * 0.55 + foot * 0.45, foot], [0.074, 0.064, 0.055, 0.04], 0.01).ball(knee + (0.01 * k, 0.01, 0.03), (0.055, 0.075, 0.05), 0.006).ball(knee + (0.055 * k, 0.0, 0.0), (0.02, 0.06, 0.06), 0.006)
            c.limb(foot + (0, -0.04, -0.03), foot + (0.03 * k, -0.055, 0.17), 0.042, 0.028, 0.015)
            # Stirrup and its strap, a spur.
            c.line([(0.24 * k, 0.8, 0.12), foot + (0.05 * k, 0.24, 0.05), foot + (0.055 * k, -0.08, 0.08)], 0.01, 0.003, 1).line([foot + (0.055 * k, -0.09, 0.08), foot + (-0.055 * k, -0.09, 0.08), foot + (-0.05 * k, 0.05, 0.06), foot + (0.05 * k, 0.05, 0.06)], 0.012, 0.004, 1).limb(foot + (0, -0.02, -0.05), foot + (0, 0.0, -0.13), 0.01, 0.006, 0.004)
        # The sword at his side.
        c.limb((0.21, 1.02, -0.02), (0.3, 0.6, -0.42), 0.016, 0.01, 0.004).limb((0.15, 1.05, 0.03), (0.27, 1.02, 0.02), 0.011, 0.011, 0.004).limb((0.21, 1.03, 0.0), (0.18, 1.14, 0.08), 0.013, 0.013, 0.004)
    return c


def sancho():
    """Round and patient on his donkey, a cap with a brim, a waistcoat, high boots, the round shield on his back."""
    c = Clay((-0.62, -0.04, -1.05), (0.62, 2.12, 1.3), 0.0118)
    with c.within(None, (0, 0, 0), 0.78):
        steed(c, [
            (-1, True, [(0.98, 0.5), (0.6, 0.5), (0.2, 0.47), (0.05, 0.52)]), (1, True, [(0.98, 0.5), (0.66, 0.68), (0.33, 0.6), (0.12, 0.54)]),
            (-1, False, [(0.98, -0.62), (0.58, -0.62), (0.2, -0.45), (0.05, -0.4)]), (1, False, [(0.98, -0.62), (0.57, -0.86), (0.2, -0.82), (0.05, -0.77)])],
            ((0, 1.2, 0.5), (0, 1.55, 0.98), (0, 1.46, 1.14), (0, 1.1, 1.36)), (0.4, 0.1, 0.0), mane=False, slim=0.96)
        # Shaggy down the neck, a tail with a tuft.
        for i, t in enumerate(np.linspace(0, 1, 14)):
            at = V(0, 1.42 + 0.27 * t + 0.035 * np.sin(np.pi * t), 0.42 + 0.5 * t)
            c.limb(at, at + (0.02 * (-1) ** i, 0.055, -0.02), 0.03, 0.014, 0.014)
        c.line([(0, 1.26, -0.86), (0, 1.12, -0.97), (0.01, 0.75, -0.98)], [0.04, 0.032, 0.024], 0.03).line([(0.01, 0.78, -0.98), (0.02, 0.55, -0.97), (0.03, 0.4, -0.93)], [0.03, 0.05, 0.012], 0.012)
    # The pack saddle: a thick pad, saddle bags.
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.25) ** 2 + ((y - 0.88) / 0.27) ** 2) - 1) * 0.25 - 0.03 - 0.006 * np.sin(z * 60), np.maximum(np.abs(z + 0.06) - 0.27, 0.78 + 0.04 * np.sin(z * 11) - y)) * 0.8, (-0.31, 0.68, -0.38), (0.31, 1.24, 0.24), 0.012)
    c.line([(-0.13, 1.13, -0.27), (0, 1.2, -0.3), (0.13, 1.13, -0.27)], 0.035, 0.04)
    for s in (-1, 1):
        c.line([(0.055 * s, 0.94, 0.98), (0.12 * s, 0.95, 0.75), (0.12 * s, 1.1, 0.4), (-0.06, 1.28, 0.24)], 0.009, 0.004)
    p = Person(elbowR=(-0.34, 1.2, 0.03), handR=(-0.07, 1.12, 0.27), elbowL=(0.36, 1.2, -0.02), handL=(0.26, 0.98, 0.2), shoulderR=(-0.215, 1.43, 0), shoulderL=(0.215, 1.43, 0), pelvis=(0, 0.96, 0), waist=(0, 1.12, 0), chest=(0, 1.32, 0), neck=(0, 1.48, 0), head=(0, 1.62, 0.04))
    p.c = c
    with c.within(rot(0, 0.03), V(0, 0.2, -0.05)):
        p.body(full=1.25)
        c.ball((0, 1.13, 0.06), (0.2, 0.17, 0.165), 0.06)
        p.robe(1.45, 0.92, ((0, 0.19), (0.4, 0.215), (0.75, 0.215), (1, 0.25)), ((0, 0.14), (0.4, 0.2), (0.75, 0.215), (1, 0.2)), 3, 15, (0.0, 0.008, 0.012, 0.02), front=0.02)
        # A sash about the belly, the waistcoat open over it.
        for y in (1.03, 1.055, 1.08):
            c.hoop((0, y, 0.02), 0.213, 0.014, 0.006, oval=1.0)
        for s in (-1, 1):
            c.line([(0.09 * s, 1.47, 0.11), (0.135 * s, 1.3, 0.2), (0.17 * s, 1.1, 0.19), (0.215 * s, 0.93, 0.13)], [0.022, 0.026, 0.026, 0.03], 0.016)
            c.line([(0.225 * s, 0.95, 0.12), (0.27 * s, 0.9, -0.02), (0.2 * s, 0.9, -0.17)], 0.032, 0.02)
        p.arm("R", 1.0, None, 1.2).arm("L", 1.0, ((0, -0.8, 0.5), (0.1, -0.5, 1)), 1.2)
        # The shield on his back, hung from the shoulder.
        with c.within(rot(0.5, 0.05), (0.2, 1.2, -0.23)):
            c.put(lambda x, y, z: np.maximum(np.abs(z + 0.9 * (x * x + y * y)) - 0.014 - 0.01 * (np.sqrt(x * x + y * y) > 0.245), np.sqrt(x * x + y * y) - 0.275) * 0.8, (-0.29, -0.29, -0.12), (0.29, 0.29, 0.05), 0.004).ball((0, 0, 0.0), (0.05, 0.05, 0.035), 0.004)
        c.line([(-0.17, 1.47, 0.03), (-0.05, 1.36, 0.17), (0.16, 1.2, 0.21), (0.24, 1.17, 0.0)], 0.013, 0.005)
        p.face(0.05, 0.14, beard=1, moustache=True, hair="short", seed=14, size=1.12)
        with c.within(rot(0.05, 0.05), p.j["head"], 1.12):
            # A cap of felt: a brim turned up at one side, a limp point.
            c.put(lambda x, y, z: np.maximum(np.abs(y - 0.068 - 0.3 * np.abs(x) + 0.25 * np.clip(z, 0, 0.2)) - 0.01, np.sqrt(x * x + ((z - 0.01) / 1.15) ** 2) - 0.145) * 0.7, (-0.17, 0.0, -0.18), (0.17, 0.16, 0.2), 0.006)
            c.line([(0, 0.08, -0.01), (0, 0.14, -0.02), (0.02, 0.2, -0.05), (0.03, 0.225, -0.1)], [0.105, 0.088, 0.045, 0.02], 0.02)
        for s, k in (("R", -1), ("L", 1)):
            hip, knee, foot = V(0.11 * k, 0.93, 0.03), V(0.3 * k, 0.72, 0.27), V(0.32 * k, 0.33, 0.2)
            c.line([hip, (hip + knee) / 2 + (0.03 * k, 0.04, 0.02), knee], [0.14, 0.14, 0.1], 0.04)
            for t in (0.2, 0.35, 0.5, 0.65, 0.8):
                q = hip * (1 - t) + knee * t
                c.limb(q + (0.06 * k, 0.1, -0.02), q + (0.13 * k, -0.03, 0.05), 0.02, 0.016, 0.025)
            c.line([knee + (0, -0.04, 0), knee * 0.5 + foot * 0.5, foot], [0.09, 0.078, 0.056], 0.012).hoop(knee + (0, -0.06, 0), 0.086, 0.017, 0.006)
            c.limb(foot + (0, -0.04, -0.03), foot + (0.02 * k, -0.05, 0.16), 0.052, 0.04, 0.015)
    return c


def dulcinea():
    """The lady he dreamt: a fine dress, long hair, a kerchief held to her breast."""
    p = seated(kneeR=(-0.15, 0.55, 0.44), footR=(-0.16, 0.08, 0.38), kneeL=(0.13, 0.57, 0.46), footL=(0.12, 0.08, 0.52), elbowR=(-0.27, 0.8, 0.06), handR=(-0.05, 0.93, 0.2), elbowL=(0.28, 0.77, 0.05), handL=(0.07, 0.78, 0.25), head=(0.0, 1.27, 0.03))
    c = p.c
    c.block((0, 0.24, -0.04), (0.31, 0.24, 0.25), 0.01, edge=0.03)
    p.body(full=0.92)
    skirt(p, seed=4)
    bodice(p, 3)
    p.arm("R", 1.0, ((0.3, 0, -1), (1, 0.4, 0)), 0.88).arm("L", 1.0, ((0, 0.2, -1), (-1, 0.1, 0.1)), 0.88)
    c.line([(-0.02, 0.95, 0.22), (0.03, 0.84, 0.27), (0.02, 0.7, 0.28)], [0.03, 0.035, 0.018], 0.012)
    p.cloak(1.08, 0.1, ((0, 2.3), (0.2, 1.9), (1, 1.6)), 9, 0, amp=0.05)
    p.face(0.2, 0.05, hair=None, seed=6, size=0.96)
    bun(p, 0.2, 0.05, seed=6)
    # Curls down to the shoulders.
    for s in (-1, 1):
        for i in range(4):
            x, z = (0.075 + 0.012 * i) * s, 0.02 - 0.035 * i
            c.line([(x, 1.27, z), (x * 1.35 + 0.012 * (-1) ** i, 1.19, z + 0.01), (x * 1.25 - 0.012 * (-1) ** i, 1.12, z + 0.03), (x * 1.6, 1.045 - 0.03 * i, z + 0.05)], [0.02, 0.024, 0.022, 0.01], 0.008, 6)
    return c


def aldonza():
    """The peasant girl she was: sleeves rolled up, a kerchief on her hair, a great sieve on her knee, a sack of corn beside her."""
    p = seated(high=(0.86, 1.62, 0.92), kneeR=(-0.2, 0.56, 0.42), footR=(-0.2, 0.08, 0.3), kneeL=(0.16, 0.54, 0.47), footL=(0.16, 0.08, 0.5), elbowR=(-0.32, 0.8, 0.1), handR=(-0.05, 0.8, 0.36), elbowL=(0.35, 0.84, 0.0), handL=(0.44, 0.92, 0.24), head=(-0.02, 1.27, 0.05))
    c = p.c
    c.block((-0.36, 0.2, -0.02), (0.2, 0.2, 0.22), 0.03, rot(0.2, 0, 0.1), 0.14).block((0.08, 0.25, -0.1), (0.3, 0.25, 0.23), 0.04, rot(-0.1), 0.12).line([(-0.42, 0.4, 0.05), (-0.5, 0.47, 0.1), (-0.55, 0.47, 0.16)], [0.09, 0.05, 0.07], 0.03)
    c.press(lambda x, y, z: 0.012 * np.sin(x * 24 + y * 17 + 2 * np.sin(z * 9)) * np.sin(y * 21 + z * 19) * np.clip((0.5 - y) * 8, 0, 1), (-0.6, 0, -0.36), (0.42, 0.52, 0.3))
    p.body(full=1.05)
    skirt(p, seed=8, full=1.06, hem=0.09)
    bodice(p, 6)
    p.leg("R", thick=1.0).leg("L", thick=1.0)
    p.arm("R", 0.7, ((0, 0, -1), (1, 0.1, 0.3)), 1.05).arm("L", 0.7, ((-0.8, 0, 0.3), (-0.1, 0.5, 1)), 1.05)
    # The sieve: a hoop of wood with a bottom of mesh.
    with c.within(rot(-0.35, 1.05, 0.1), (0.2, 0.86, 0.42)):
        c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt(x * x + z * z) - 0.275) - 0.012, np.abs(y) - 0.055), (-0.3, -0.07, -0.3), (0.3, 0.07, 0.3), 0.004)
        c.put(lambda x, y, z: np.maximum(np.abs(y + 0.03) - 0.008 - 0.004 * np.sin(x * 150) * np.sin(z * 150), np.sqrt(x * x + z * z) - 0.275), (-0.29, -0.05, -0.29), (0.29, 0, 0.29), 0.004)
    p.face(0.45, 0.15, roll=0.05, hair=None, seed=8)
    return bun(p, 0.45, 0.15, kerchief=True).c


def literature():
    """Spanish literature: a lady of the court with a book, her sleeves slashed, her dress spread over the steps of her chair."""
    p = seated(kneeR=(-0.16, 0.56, 0.43), footR=(-0.18, 0.08, 0.42), kneeL=(0.16, 0.56, 0.45), footL=(0.18, 0.08, 0.5), elbowR=(-0.31, 0.79, 0.04), handR=(-0.2, 0.68, 0.32), elbowL=(0.31, 0.8, 0.05), handL=(0.17, 0.74, 0.33), head=(0.0, 1.28, 0.03))
    c = p.c
    p.body(full=0.95)
    skirt(p, seed=12, full=1.14, many=13)
    bodice(p, 8, neck=1.05)
    p.arm("R", 1.25, ((0, -1, 0), (0.3, -0.2, 1)), 0.9).arm("L", 1.25, ((0, -0.3, -1), (-0.6, 0.1, 0.6)), 0.9)
    for s in ("R", "L"):
        a, b = p.j["shoulder" + s], p.j["elbow" + s]
        for t in (0.12, 0.38, 0.64, 0.9):
            c.hoop(a * (1 - t) + b * t, 0.078, 0.022, 0.016, rot(0, 0.2))
    book(c, (0.12, 0.69, 0.36), rot(0.2, -1.1, 0.2), (0.11, 0.15, 0.03))
    c.line([(-0.1, 1.05, 0.11), (-0.03, 0.95, 0.165), (0, 0.93, 0.17), (0.03, 0.95, 0.165), (0.1, 1.05, 0.11)], 0.009, 0.004).ball((0, 0.915, 0.175), (0.022, 0.028, 0.014), 0.004)
    p.cloak(1.07, 0.05, ((0, 2.1), (0.2, 1.8), (1, 1.65)), 3, 0, amp=0.05)
    p.face(0.0, 0.06, hair=None, seed=3, size=0.98)
    return bun(p, 0.0, 0.06).c


def resting(warrior=False):
    """Half lies on a scroll of stone, the legs stretched down to its right: a woman with a cloth about her hips, or a man with helmet and shield, who lies the other way round."""
    c = Clay((-0.8, -0.06, -0.42) if warrior else (-1.2, -0.06, -0.42), (1.2, 1.62, 0.82) if warrior else (0.8, 1.62, 0.82), 0.0105)
    with c.within(np.diag((-1.0, 1.0, 1.0)) if warrior else None):
        # The scroll: it rolls up below the shoulder and runs down under the legs.
        c.line([(-1.0, 0.03, 0.1), (-0.72, 0.1, 0.08), (-0.35, 0.3, 0.06), (0.0, 0.48, 0.04), (0.33, 0.52, 0.02), (0.5, 0.34, 0.02), (0.38, 0.18, 0.02), (0.24, 0.26, 0.02), (0.3, 0.35, 0.02)], [0.07, 0.09, 0.1, 0.1, 0.09, 0.085, 0.07, 0.06, 0.05], 0.015, 6)
        c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(z - 0.04) - 0.2, y - 0.02 - np.clip(0.44 + 0.62 * x, 0, 0.5)), -y - 0.05), (-0.9, -0.06, -0.2), (0.5, 0.52, 0.26), 0.02)
        turn, seat = rot(-0.95, -0.16, 0.06), V(0.08, 0.6, 0.02)
        p = Person(pelvis=(0, 0.0, 0), waist=(0, 0.16, 0.01), chest=(0, 0.375, 0.0), neck=(0, 0.54, 0), head=(0, 0.7, 0.03), hipR=(-0.1, -0.02, 0.03), hipL=(0.1, -0.02, 0.03), kneeR=(-0.12, 0.02 if warrior else -0.12, 0.46), kneeL=(0.12, -0.02, 0.48), footR=(-0.12, -0.4, 0.62), footL=(0.1, -0.46, 0.86),
                   shoulderR=(-0.2, 0.485, 0), shoulderL=(0.2, 0.485, 0), elbowR=(-0.3, 0.24, 0.12), elbowL=(0.32, 0.26, -0.1), handR=(-0.16, 0.12, 0.34), handL=(0.3, 0.06, 0.08))
        p.c = c
        with c.within(turn, seat):
            p.body(True, 1.05 if warrior else 0.92)
            for s in ("R", "L"):
                p.leg(s, thick=1.1 if warrior else 1.0)
            p.arm("R", None, ((0, -1, 0), (0.2, -0.3, 1)), 1.1 if warrior else 0.88).arm("L", None, ((0, -1, 0), (-0.3, -0.4, 1)), 1.1 if warrior else 0.88)
            if warrior:
                for s in (-1, 1):
                    for i in range(3):
                        c.ball((0.04 * s, 0.25 - i * 0.055, 0.108 - 0.004 * i), (0.036, 0.025, 0.018), 0.02)
                p.face(0.5, 0.1, beard=1, moustache=True, hair=None, seed=5)
                with c.within(rot(0.5, 0.1), p.j["head"]):
                    c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.1) ** 2 + ((y - 0.04) / 0.12) ** 2 + ((z + 0.012) / 0.122) ** 2) * 0.1 - 0.1, 0.05 - 0.9 * np.clip(-z, 0, 0.13) - y) * 0.8, (-0.12, -0.08, -0.15), (0.12, 0.18, 0.13), 0.006).hoop((0, 0.052, 0.0), 0.105, 0.012, 0.005, oval=1.2)
                    c.line([(0, 0.16, 0.08), (0, 0.205, -0.02), (0, 0.17, -0.12), (0, 0.08, -0.16)], [0.012, 0.02, 0.018, 0.008], 0.005)
            else:
                for s in (-1, 1):
                    c.ball((0.082 * s, 0.4, 0.095), (0.066, 0.062, 0.062), 0.03)
                p.face(0.45, 0.05, hair=None, seed=7, size=0.96)
                bun(p, 0.45, 0.05, seed=4)
            # Cloth over the hips and behind the arm.
            r = np.random.default_rng(3)
            for i in range(9):
                t = i / 8
                c.line([(0.2 - 0.03 * i, 0.12 - 0.05 * t, -0.08 + 0.2 * t), (0.12 - 0.02 * i, 0.12 - 0.02 * t, 0.1 + 0.18 * t), (-0.12, 0.08 - 0.1 * t, 0.16 + 0.22 * t), (-0.2 - 0.03 * r.random(), -0.1 - 0.12 * t, 0.14 + 0.24 * t)], [0.022, 0.03, 0.03, 0.022], 0.022)
            for i in range(4):
                c.line([(0.24, 0.42 - 0.04 * i, -0.08), (0.36 + 0.02 * i, 0.3 - 0.05 * i, -0.14), (0.34 + 0.03 * i, 0.08 - 0.05 * i, -0.12), (0.28, -0.12 - 0.03 * i, -0.05)], [0.02, 0.034, 0.034, 0.02], 0.022)
        if warrior:
            with c.within(rot(0.35, 0.05, 0.15), (0.42, 0.78, -0.18)):
                c.put(lambda x, y, z: np.maximum(np.abs(z + 0.5 * (x * x + y * y)) - 0.014 - 0.012 * (np.abs(np.sqrt(x * x + y * y) - 0.33) < 0.02), np.sqrt(x * x + y * y) - 0.36) * 0.8, (-0.37, -0.37, -0.1), (0.37, 0.37, 0.05), 0.006).ball((0, 0, 0), 0.05, 0.006)
    return c


def nymph():
    """One of the two that kneel on the rim of the fountain of the birth of water: wrapped in a wet dress, a shell in her hands, her eyes on the water that runs from it."""
    p = Person(cell=0.0086, low=(-0.5, -0.06, -0.5), high=(0.5, 1.28, 0.66), pelvis=(0, 0.33, -0.1), waist=(0, 0.5, -0.06), chest=(0, 0.72, 0.0), neck=(0, 0.885, 0.03), head=(0.0, 1.035, 0.09), hipR=(-0.1, 0.31, -0.08), hipL=(0.1, 0.31, -0.08),
               kneeR=(-0.14, 0.1, 0.36), kneeL=(0.13, 0.12, 0.38), footR=(-0.11, 0.07, -0.26), footL=(0.12, 0.07, -0.24), shoulderR=(-0.185, 0.83, 0.02), shoulderL=(0.185, 0.83, 0.02),
               elbowR=(-0.27, 0.58, 0.12), elbowL=(0.27, 0.6, 0.12), handR=(-0.13, 0.47, 0.38), handL=(0.15, 0.49, 0.38))
    c = p.c
    p.body(full=0.95).robe(0.855, 0.015, ((0, 0.165), (0.42, 0.135), (0.66, 0.2), (1, 0.265)), ((0, 0.11), (0.42, 0.115), (0.62, 0.21), (0.8, 0.33), (1, 0.37)), 14, 15, (0.0, 0.012, 0.03, 0.045), front=0.06)
    for s in (-1, 1):
        c.ball(p.j["chest"] + (0.08 * s, 0.02, 0.09), (0.072, 0.07, 0.07), 0.045)
        # Her thighs under the cloth.
        c.limb((0.095 * s, 0.31, -0.04), (0.125 * s, 0.13, 0.33), 0.115, 0.098, 0.1)
    p.pull((0.35, 0.95, 0), 0.05, 0.008, (-0.17, 0.46, 0.02), (0.17, 0.8, 0.3), 14)
    p.arm("R", None, ((0.2, 0.9, 0.1), (0.6, 0.05, 0.7)), 0.92).arm("L", None, ((-0.2, 0.9, 0.1), (-0.6, 0.05, 0.7)), 0.92)

    def shell(x, y, z):
        a, r = np.arctan2(x, z + 0.17), np.hypot(x, z + 0.17)
        rib = 0.007 * np.cos(a * 17)
        up = y + 0.05 - 1.5 * (r - 0.17) ** 2 - rib * np.clip(r * 5, 0, 1)
        return np.maximum(np.maximum(np.abs(up) - 0.013, r - 0.34 - 0.012 * np.cos(a * 17)), np.abs(a) - 1.02) * 0.7
    with c.within(rot(0, 0.2), (0.01, 0.55, 0.42)):
        c.put(shell, (-0.34, -0.12, -0.2), (0.34, 0.16, 0.24), 0.008)
    c.line([(-0.12, 0.86, 0.09), (-0.02, 0.8, 0.13), (0.1, 0.86, 0.1)], 0.018, 0.01)
    p.face(0.06, 0.5, hair="neck", seed=14, size=0.95)
    return c


def crowd(who, seed, low, high, cell=0.0112, ledge=0.3):
    """A group on one ledge: each told by a function that gets its place and builds itself."""
    c = Clay(low, high, cell)
    r = np.random.default_rng(seed).uniform(0, 6, 4)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - high[0] + 0.05, np.abs(z) - ledge), y - 0.035 - 0.015 * np.sin(x * 19 + r[0]) * np.sin(z * 23 + r[1])), (low[0], -0.05, -ledge), (high[0], 0.08, ledge), 0.02)
    for place, turn, size, make in who:
        with c.within(rot(turn), place, size):
            make(c)
    return c


def standing(c, **j):
    p = Person(**j)
    p.c = c
    return p


def gypsy():
    """The little gypsy: she dances to the tambourine, women clap, a gentleman in hat and cloak and a man with a lute look on."""
    def dancer(c):
        p = standing(c, weight=-1, elbowR=(-0.34, 1.32, 0.12), handR=(-0.2, 1.16, 0.3), elbowL=(0.36, 1.52, 0.05), handL=(0.3, 1.78, 0.14), head=(-0.03, 1.66, 0.04), kneeL=(0.15, 0.54, 0.18), footL=(0.18, 0.08, 0.2))
        p.body(full=0.93).leg("R").leg("L")
        p.robe(1.43, 0.24, ((0, 0.17), (0.3, 0.13), (0.38, 0.15), (0.7, 0.29), (1, 0.42)), ((0, 0.12), (0.3, 0.112), (0.38, 0.13), (0.7, 0.24), (1, 0.33)), 5, 17, (0.0, 0.01, 0.03, 0.055, 0.075), sway=(0.1, 0.04))
        for y, w in ((0.72, 0.29), (0.48, 0.36)):
            c.hoop((0.05, y, 0.02), w, 0.02, 0.02, rot(0, 0.05, 0.12), 0.8)
        for s in (-1, 1):
            c.ball(p.j["chest"] + (0.08 * s, 0.03, 0.1), (0.068, 0.062, 0.06), 0.03)
        p.arm("R", 0.6, ((0, 0, 1), (0.6, 0.6, 0.3)), 0.9).arm("L", 0.6, ((0, 0, 1), (-0.3, 1, 0.1)), 0.9)
        # A shawl about the hips, knotted, and flowers in the hair.
        c.line([(-0.17, 1.12, 0.05), (0.0, 1.02, 0.17), (0.17, 1.0, 0.1), (0.2, 0.86, 0.12), (0.24, 0.7, 0.16)], [0.03, 0.04, 0.045, 0.035, 0.015], 0.015)
        p.face(-0.3, 0.05, roll=0.12, hair="neck", seed=2, size=0.97)
        for a in (0.6, 1.0, 1.4):
            c.ball(p.j["head"] + (np.sin(a) * 0.09, 0.07, np.cos(a) * 0.08), 0.03, 0.006)

    def sitter(c):
        p = Person(pelvis=(0, 0.3, 0), waist=(0, 0.46, 0.01), chest=(0, 0.67, 0.02), neck=(0, 0.83, 0.03), head=(0, 0.99, 0.06), hipR=(-0.1, 0.28, 0.03), hipL=(0.1, 0.28, 0.03), kneeR=(-0.2, 0.46, 0.3), kneeL=(0.2, 0.36, 0.34), footR=(-0.16, 0.07, 0.36), footL=(0.05, 0.08, 0.44), shoulderR=(-0.19, 0.78, 0), shoulderL=(0.19, 0.78, 0), elbowR=(-0.27, 0.58, 0.14), elbowL=(0.27, 0.6, 0.14), handR=(-0.1, 0.62, 0.36), handL=(0.12, 0.7, 0.36))
        p.c = c
        p.body(full=0.95)
        skirt(p, hem=0.03, seed=7, full=1.0, many=15)
        p.arm("R", 1.0, None, 0.9).arm("L", 1.0, ((-1, 0, 0), (0, 1, 0.2)), 0.9)
        c.hoop((0.02, 0.72, 0.4), 0.14, 0.016, 0.004, rot(0.3, 1.2)).put(lambda x, y, z: np.maximum(np.abs(z - 0.41) - 0.008, np.sqrt((x - 0.02) ** 2 + (y - 0.72) ** 2) - 0.135), (-0.14, 0.56, 0.38), (0.18, 0.88, 0.44), 0.003)
        p.face(0.3, 0.1, hair="neck", veil=True, seed=4)

    def clapper(c):
        p = standing(c, elbowR=(-0.27, 1.2, 0.12), handR=(-0.04, 1.3, 0.28), elbowL=(0.27, 1.2, 0.12), handL=(0.05, 1.33, 0.28))
        p.body(full=0.95).robe(1.43, 0.08, ((0, 0.17), (0.3, 0.14), (1, 0.27)), ((0, 0.12), (0.3, 0.12), (1, 0.22)), 8, 13, (0.0, 0.02, 0.05))
        p.arm("R", 1.0, ((1, 0, 0), (0.1, 1, 0.3)), 0.92).arm("L", 1.0, ((-1, 0, 0), (-0.1, 1, 0.3)), 0.92).face(0.35, 0.02, hair="long", seed=9)

    def gentleman(c):
        p = standing(c, weight=1, elbowR=(-0.33, 1.2, -0.02), handR=(-0.19, 1.06, 0.15), elbowL=(0.32, 1.2, 0.02), handL=(0.1, 1.24, 0.2))
        p.body(full=1.05).leg("R", 0.3).leg("L", 0.3).robe(1.44, 0.82, ((0, 0.18), (0.6, 0.16), (1, 0.23)), ((0, 0.135), (0.6, 0.13), (1, 0.19)), 2, 11, (0, 0.01, 0.03))
        p.arm("R", 0.8).arm("L", 0.8)
        for s in ("R", "L"):
            c.line([p.j["hip" + s], p.j["hip" + s] * 0.45 + p.j["knee" + s] * 0.55], [0.13, 0.115], 0.03)
        p.cloak(1.52, 0.35, ((0, 2.5), (0.2, 2.1), (1, 1.5)), 6, 0.2)
        c.line([(-0.18, 1.47, 0.08), (0.02, 1.36, 0.17), (0.22, 1.3, 0.13), (0.3, 1.12, 0.14), (0.3, 0.85, 0.12)], [0.05, 0.06, 0.055, 0.05, 0.03], 0.03)
        p.face(-0.45, 0.05, beard=1, moustache="up", hair="neck", seed=5)
        with c.within(rot(-0.45, -0.12, 0.08), p.j["head"]):
            c.put(lambda x, y, z: np.maximum(np.abs(y - 0.09 - 0.7 * np.clip(np.abs(x) - 0.12, 0, 1)) - 0.011, np.sqrt(x * x + z * z) - 0.23) * 0.7, (-0.25, 0.05, -0.25), (0.25, 0.2, 0.25), 0.006).ball((0, 0.13, -0.01), (0.1, 0.07, 0.11), 0.012).line([(0.1, 0.12, -0.02), (0.16, 0.2, -0.1), (0.14, 0.2, -0.22)], [0.02, 0.035, 0.012], 0.01)

    def lute(c):
        p = standing(c, weight=-1, elbowR=(-0.33, 1.2, 0.05), handR=(-0.08, 1.12, 0.24), elbowL=(0.34, 1.2, 0.08), handL=(0.34, 1.36, 0.3), kneeL=(0.16, 0.62, 0.26), footL=(0.18, 0.28, 0.2), head=(-0.05, 1.64, 0.06))
        c.block((0.16, 0.12, 0.14), (0.17, 0.12, 0.17), 0.02, rot(0.3), 0.03)
        p.body(full=1.08).leg("R", 0.25, thick=1.15).leg("L", 0.25, thick=1.15).robe(1.44, 0.8, ((0, 0.185), (0.55, 0.17), (1, 0.25)), ((0, 0.14), (0.55, 0.135), (1, 0.2)), 9, 11, (0, 0.01, 0.035))
        p.arm("R", 1.0).arm("L", 1.0)
        c.ball((-0.08, 1.06, 0.2), (0.15, 0.13, 0.075), 0.006, rot(0, 0, 0.5)).line([(0.0, 1.12, 0.24), (0.36, 1.38, 0.3), (0.42, 1.4, 0.26)], [0.028, 0.022, 0.026], 0.006)
        p.face(-0.6, 0.12, beard=1, moustache=True, hair="curls", seed=11)

    return crowd([((-0.62, 0.02, 0.16), 0.5, 0.95, sitter), ((-0.42, 0.03, -0.12), 0.3, 0.95, clapper), ((-0.1, 0.03, 0.1), 0.0, 1.0, dancer), ((0.2, 0.05, -0.16), -0.1, 0.94, clapper), ((0.42, 0.03, 0.06), -0.35, 1.02, gentleman), ((0.8, 0.03, 0.1), -0.6, 0.95, lute)], 3, (-1.04, -0.06, -0.52), (1.16, 1.98, 0.7))


def rogues():
    """Rinconete and Cortadillo: two boys over their cards, the master of the thieves with hat, cloak and sword, a woman with a basket, an old man."""
    def boy(side):
        def make(c):
            p = Person(pelvis=(0, 0.42, 0), waist=(0, 0.58, 0.02), chest=(0, 0.78, 0.05), neck=(0, 0.94, 0.08), head=(0, 1.09, 0.13), hipR=(-0.1, 0.4, 0.03), hipL=(0.1, 0.4, 0.03), kneeR=(-0.18, 0.46, 0.4), kneeL=(0.2, 0.5, 0.36), footR=(-0.14, 0.08, 0.36), footL=(0.12, 0.08, 0.48), shoulderR=(-0.19, 0.89, 0.05), shoulderL=(0.19, 0.89, 0.05), elbowR=(-0.27, 0.66, 0.16), elbowL=(0.27, 0.66, 0.16), handR=(-0.1, 0.7, 0.38), handL=(0.1, 0.68, 0.4))
            p.c = c
            c.block((0, 0.16, -0.02), (0.22, 0.16, 0.2), 0.02, edge=0.03)
            p.body(full=0.95).leg("R", thick=0.95).leg("L", thick=0.95).robe(0.92, 0.42, ((0, 0.17), (1, 0.2)), ((0, 0.13), (1, 0.18)), 3 + side, 9, (0, 0.02), front=0.0)
            for s in ("R", "L"):
                c.line([p.j["hip" + s], p.j["knee" + s] * 0.85 + p.j["hip" + s] * 0.15], [0.12, 0.1], 0.03)
            p.arm("R", 0.7, ((1, 0, 0.2), (0, 0.6, 1)), 0.92).arm("L", 0.7, ((-1, 0, 0.2), (0, 0.5, 1)), 0.92)
            for i in range(3):
                c.block((-0.07 + 0.03 * i, 0.76, 0.42), (0.022, 0.04, 0.004), 0.002, rot(0.1, 0, 0.3 * (i - 1)), 0.002)
            p.face(-0.2 * side, 0.3, hair="curls", seed=20 + side)
        return make

    def master(c):
        p = standing(c, weight=-1, elbowR=(-0.36, 1.2, -0.04), handR=(-0.2, 1.04, 0.1), elbowL=(0.33, 1.2, 0.04), handL=(0.26, 1.0, 0.22))
        p.body(full=1.12).leg("R", 0.3, thick=1.1).leg("L", 0.3, thick=1.1).robe(1.44, 0.78, ((0, 0.19), (0.55, 0.175), (1, 0.26)), ((0, 0.145), (0.55, 0.15), (1, 0.2)), 12, 11, (0, 0.01, 0.035))
        p.arm("R", 0.9).arm("L", 0.9)
        p.cloak(1.52, 0.25, ((0, 2.6), (0.2, 2.0), (1, 1.4)), 16, -0.1)
        c.limb((0.27, 1.02, 0.24), (0.33, 0.3, -0.12), 0.016, 0.01, 0.004).limb((0.18, 1.0, 0.2), (0.36, 1.0, 0.22), 0.012, 0.012, 0.004).hoop((0.0, 1.06, 0.0), 0.175, 0.018, 0.006, oval=0.86)
        p.face(0.15, 0.12, beard=2, moustache=True, hair="neck", seed=31)
        with c.within(rot(0.15, 0.0, -0.06), p.j["head"]):
            c.put(lambda x, y, z: np.maximum(np.abs(y - 0.085 + 0.25 * np.clip(np.sqrt(x * x + z * z) - 0.12, 0, 1)) - 0.012, np.sqrt(x * x + z * z) - 0.25) * 0.7, (-0.27, 0.02, -0.27), (0.27, 0.13, 0.27), 0.006).ball((0, 0.13, -0.01), (0.1, 0.085, 0.11), 0.012)

    def woman(c):
        p = standing(c, weight=1, elbowR=(-0.3, 1.18, 0.05), handR=(-0.24, 1.0, 0.24), elbowL=(0.29, 1.2, 0.08), handL=(0.1, 1.04, 0.26))
        p.body(full=0.95).robe(1.43, 0.07, ((0, 0.17), (0.3, 0.14), (1, 0.28)), ((0, 0.12), (0.3, 0.12), (1, 0.24)), 21, 13, (0.0, 0.02, 0.055))
        p.arm("R", 0.9).arm("L", 0.9)
        c.ball((-0.12, 0.98, 0.26), (0.17, 0.09, 0.12), 0.01).hoop((-0.12, 1.02, 0.26), 0.15, 0.015, 0.006, oval=0.75)
        p.face(-0.3, 0.1, hair="neck", veil=True, seed=13)

    def old(c):
        p = standing(c, weight=-1, elbowR=(-0.28, 1.16, 0.06), handR=(-0.1, 1.24, 0.24), elbowL=(0.29, 1.16, 0.02), handL=(0.28, 1.02, 0.24), head=(0.02, 1.63, 0.09))
        p.body().robe(1.44, 0.1, ((0, 0.18), (0.3, 0.17), (1, 0.27)), ((0, 0.13), (0.3, 0.14), (1, 0.23)), 25, 14, (0.0, 0.015, 0.05))
        p.arm("R", 1.1).arm("L", 1.1).cloak(1.52, 0.15, ((0, 2.3), (1, 1.4)), 26)
        c.limb((0.3, 1.32, 0.27), (0.36, 0.02, 0.3), 0.014, 0.014, 0.004)
        p.face(0.4, 0.15, beard=2, moustache=True, hair="neck", seed=17)

    return crowd([((-0.72, 0.03, -0.04), 0.35, 0.98, woman), ((-0.3, 0.03, -0.12), 0.1, 1.04, master), ((-0.36, 0.02, 0.18), 0.75, 0.92, boy(1)), ((0.3, 0.02, 0.2), -0.75, 0.92, boy(-1)), ((0.2, 0.03, -0.16), 0.0, 0.96, woman), ((0.66, 0.03, -0.04), -0.35, 0.98, old)], 5, (-1.08, -0.06, -0.56), (1.08, 1.98, 0.7))


def part(kind):
    """One part of the world, who sits below the globe and reads of him: Europe with helmet and scroll, America with feathers, Asia with a turned head and a jar."""
    p = seated(high=(0.72, 1.72, 0.92), kneeR=(-0.18, 0.55, 0.42), footR=(-0.24, 0.1, 0.4), kneeL=(0.16, 0.6, 0.44), footL=(0.06, 0.1, 0.52), **{
        "helm": dict(elbowR=(-0.3, 0.78, 0.12), handR=(-0.12, 0.74, 0.38), elbowL=(0.3, 0.8, 0.1), handL=(0.12, 0.76, 0.38), head=(0, 1.26, 0.07)),
        "plume": dict(elbowR=(-0.32, 0.86, 0.1), handR=(-0.24, 1.12, 0.16), elbowL=(0.31, 0.78, 0.04), handL=(0.22, 0.66, 0.32), head=(-0.03, 1.27, 0.05)),
        "jar": dict(elbowR=(-0.31, 0.78, 0.0), handR=(-0.32, 0.64, 0.26), elbowL=(0.36, 1.2, 0.0), handL=(0.3, 1.46, 0.06), head=(0.02, 1.26, 0.04))}[kind])
    c = p.c
    bare = kind != "helm"
    c.ball((0, 0.26, -0.06), (0.36, 0.27, 0.3), 0.04)
    p.body(bare, 0.96)
    if kind == "plume":
        p.leg("R").leg("L")
        for i in range(9):
            t = i / 8
            c.line([(0.2, 0.62 - 0.05 * t, 0.02 + 0.2 * t), (0.05, 0.63 - 0.03 * t, 0.16 + 0.2 * t), (-0.15, 0.62 - 0.1 * t, 0.2 + 0.2 * t), (-0.26, 0.42 - 0.12 * t, 0.2 + 0.2 * t), (-0.3, 0.16, 0.2 + 0.22 * t)], [0.025, 0.032, 0.034, 0.03, 0.03], 0.024)
    else:
        skirt(p, seed=len(kind) * 5, hem=0.07, full=1.05)
    if bare:
        for s in (-1, 1):
            c.ball(p.j["chest"] + (0.082 * s, 0.025, 0.095), (0.066, 0.062, 0.062), 0.03)
    else:
        bodice(p, 14)
    p.arm("R", 0.9 if not bare else None, None if kind != "jar" else ((0, -1, 0), (0.2, -0.3, 1)), 0.95).arm("L", 0.9 if not bare else None, None if kind != "jar" else ((0, 1, 0), (-0.4, 0.6, 0.2)), 0.95)
    if kind == "helm":
        c.block((0, 0.79, 0.41), (0.15, 0.1, 0.008), 0.003, rot(0, -0.6)).limb((-0.16, 0.86, 0.36), (0.16, 0.86, 0.36), 0.026, 0.026, 0.004).limb((-0.16, 0.71, 0.46), (0.16, 0.71, 0.46), 0.024, 0.024, 0.004)
        p.face(0.1, 0.28, hair="neck", seed=3)
        with c.within(rot(0.1, 0.28), p.j["head"]):
            c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.098) ** 2 + ((y - 0.045) / 0.125) ** 2 + ((z + 0.012) / 0.12) ** 2) * 0.1 - 0.1, 0.045 - 0.6 * np.clip(-z, 0, 0.13) - y) * 0.8, (-0.12, -0.08, -0.15), (0.12, 0.2, 0.13), 0.006)
            c.line([(0, 0.15, 0.09), (0, 0.225, 0.02), (0, 0.23, -0.07), (0, 0.13, -0.15)], [0.012, 0.024, 0.026, 0.01], 0.006)
    elif kind == "plume":
        p.face(0.25, 0.22, roll=0.1, hair="long", seed=4)
        with c.within(rot(0.25, 0.22, 0.1), p.j["head"]):
            for a in np.linspace(-1.5, 1.5, 11):
                o = V(np.sin(a) * 0.09, 0.085, np.cos(a) * 0.09)
                c.line([o, o * 1.1 + (0, 0.07, 0.01), o * 1.35 + (0, 0.13, -0.01)], [0.014, 0.024, 0.008], 0.006)
            c.hoop((0, 0.085, 0), 0.096, 0.014, 0.004, oval=1.1)
        c.ball((0.3, 0.62, 0.36), (0.13, 0.08, 0.1), 0.02).ball((0.38, 0.7, 0.42), 0.05, 0.02).line([(0.24, 0.6, 0.4), (0.3, 0.45, 0.46), (0.28, 0.3, 0.48)], [0.05, 0.04, 0.02], 0.02)
    else:
        p.face(-0.35, 0.15, hair="neck", seed=12)
        with c.within(rot(-0.35, 0.15), p.j["head"]):
            for i in range(4):
                c.hoop((0, 0.07 + 0.022 * i, -0.01), 0.1 - 0.013 * i, 0.021, 0.008, rot(0, 0.12 * (-1) ** i, 0.15), 1.1)
        c.put(lambda x, y, z: (np.sqrt((x + 0.38) ** 2 + (z - 0.3) ** 2) - steps(y, ((0.06, 0.06), (0.1, 0.075), (0.32, 0.14), (0.45, 0.085), (0.52, 0.06), (0.6, 0.09)))) * 0.8, (-0.54, 0.06, 0.14), (-0.22, 0.6, 0.46), 0.01)
    p.cloak(1.06, 0.14, ((0, 1.7), (0.2, 1.6), (1, 1.3)), 5, 0, amp=0.05)
    return c


def arms():
    """The arms of Spain between two columns, a crown above, a ribbon below: a metre high, in low relief."""
    c = Clay((-0.62, -0.56, -0.04), (0.62, 0.62, 0.13), 0.0072)
    c.block((0, 0, -0.012), (0.58, 0.54, 0.014), 0.001)

    def body(x, y, z):
        half = 0.25 * np.where(y > -0.12, 1, np.sqrt(np.clip(1 - ((-0.12 - y) / 0.25) ** 2, 0, 1)))
        edge = np.maximum(np.maximum(np.abs(x) - half, y - 0.27), -y - 0.37)
        rim = np.where(edge > -0.025, 0.014, 0.0) + np.where((np.abs(x) < 0.008) | (np.abs(y + 0.02) < 0.008), 0.006, 0)
        return np.maximum(np.abs(z - 0.02) - 0.03 - rim, edge) * 0.8
    c.put(body, (-0.26, -0.38, -0.03), (0.26, 0.28, 0.07), 0.004)
    # Castle, lion, bars and chains, told by a few lines each.
    for x, y in ((-0.125, 0.13),):
        c.block((x, y - 0.02, 0.055), (0.06, 0.05, 0.01), 0.003)
        for d in (-0.045, 0, 0.045):
            c.block((x + d, y + 0.05 + 0.015 * (d == 0), 0.055), (0.014, 0.03, 0.01), 0.002)
    c.line([(0.07, 0.06, 0.055), (0.12, 0.11, 0.06), (0.16, 0.17, 0.06)], [0.02, 0.03, 0.028], 0.01).line([(0.06, 0.08, 0.055), (0.05, 0.16, 0.055), (0.08, 0.2, 0.055)], 0.008, 0.004).limb((0.13, 0.12, 0.055), (0.2, 0.12, 0.055), 0.012, 0.008, 0.006).limb((0.09, 0.08, 0.055), (0.15, 0.05, 0.055), 0.012, 0.008, 0.006)
    for x in (-0.2, -0.15, -0.1, -0.05):
        c.limb((x, -0.06, 0.05), (x, -0.2 - 0.09 * (x + 0.2) / 0.15, 0.05), 0.011, 0.011, 0.004)
    for a in range(8):
        c.limb((0.12, -0.15, 0.052), (0.12 + 0.085 * np.cos(a * TURN / 8), -0.15 + 0.085 * np.sin(a * TURN / 8), 0.052), 0.007, 0.007, 0.004)
    # The crown.
    c.line([(-0.2, 0.31, 0.03), (0, 0.29, 0.06), (0.2, 0.31, 0.03)], 0.028, 0.006)
    for i in range(5):
        x = (i - 2) * 0.085
        c.line([(x, 0.33, 0.045), (x * 1.15, 0.41, 0.05), (x * 0.5, 0.48, 0.045), (0, 0.5, 0.04)], [0.014, 0.015, 0.013, 0.012], 0.005).ball((x * 1.1, 0.36, 0.055), 0.02, 0.005)
    c.ball((0, 0.52, 0.045), 0.03, 0.005)
    for s in (-1, 1):
        c.limb((0.42 * s, -0.34, 0.02), (0.42 * s, 0.3, 0.02), 0.045, 0.04, 0.006).block((0.42 * s, -0.36, 0.02), (0.07, 0.025, 0.05), 0.004).block((0.42 * s, 0.32, 0.02), (0.068, 0.022, 0.05), 0.004).ball((0.42 * s, 0.4, 0.025), 0.055, 0.008)
        c.line([(0.34 * s, 0.2, 0.05), (0.47 * s, 0.12, 0.075), (0.49 * s, 0.05, 0.03)], [0.012, 0.03, 0.012], 0.005).line([(0.36 * s, 0.0, 0.05), (0.47 * s, -0.06, 0.075), (0.49 * s, -0.14, 0.03)], [0.012, 0.03, 0.012], 0.005)
        c.line([(0.03 * s, -0.43, 0.05), (0.2 * s, -0.42, 0.06), (0.36 * s, -0.36, 0.05), (0.5 * s, -0.44, 0.03)], [0.035, 0.036, 0.034, 0.02], 0.01)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "cervantes": (cervantes, 2.62, (44000, 10000, 1800)), "quixote": (quixote, 1.68, (56000, 14000, 2600)), "sancho": (sancho, 1.45, (46000, 11000, 2200)), "dulcinea": (dulcinea, 1.72, (26000, 6000, 1200)), "aldonza": (aldonza, 1.72, (28000, 6400, 1200)),
    "literature": (literature, 1.78, (26000, 6000, 1200)), "resting": (resting, 1.3, (20000, 5000, 1000)), "warrior": (lambda: resting(True), 1.3, (22000, 5200, 1000)), "gypsy": (gypsy, 1.72, (52000, 13000, 2600)), "rogues": (rogues, 1.72, (52000, 13000, 2600)),
    "helm": (lambda: part("helm"), 2.05, (18000, 4600, 1100)), "plume": (lambda: part("plume"), 2.05, (18000, 4600, 1100)), "jar": (lambda: part("jar"), 2.05, (18000, 4600, 1100)), "arms": (arms, 1.0, (9000, 2400, 300)), "nymph": (nymph, 1.22, (22000, 5200, 1000)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "espana.bin.gz")
