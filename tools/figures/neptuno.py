"""The figures of the fountain of Neptune, shaped after photographs of the real ones: the god with his dolphin, the shell he stands on
with the small basin behind it, its paddle wheels, the two sea horses, the carved water they swim through.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/neptuno.py        all, into public/models/neptuno.bin.gz
  ... python tools/figures/neptuno.py look neptune [conch ...]                                                     pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot, steps
from espana import Person, V, over
from oriente import locks
from person import TURN, folds


def scales(u, v, deep):
    """Fish scales in rows: u across, v along the body towards the free edge of a scale, both counted in scales."""
    row = np.floor(v)
    for _ in range(2):
        f = u + 0.5 * (row % 2)
        f = f - np.floor(f) - 0.5
        w = v + 1.7 * f * f
        row = np.floor(w)
    t = w - row
    return deep * (0.25 + 0.75 * t) * np.clip((1 - t) * 7, 0, 1) - deep * 0.35


def fish(c, at, turn, size=1.0, open_=0.3):
    """The head of a dolphin as sculptors made them: a round brow, a beak that curls, large eyes under a frown, a ruff of fins. It looks along z."""
    with c.within(turn, at, size):
        c.ball((0, 0, -0.05), (0.2, 0.2, 0.27), 0.05).ball((0, 0.1, 0.08), (0.15, 0.12, 0.16), 0.05)
        c.line([(0, 0.05, 0.15), (0, 0.02, 0.3), (0, 0.06, 0.42)], [0.12, 0.085, 0.05], 0.05, 5).line([(0, -0.07, 0.12), (0, -0.1 - 0.2 * open_, 0.27), (0, -0.09 - 0.26 * open_, 0.37)], [0.1, 0.062, 0.035], 0.04, 5)
        c.line([(0.14, -0.05, 0.2), (0.07, -0.05 - 0.06 * open_, 0.33), (-0.07, -0.05 - 0.06 * open_, 0.33), (-0.14, -0.05, 0.2)], 0.012 + 0.03 * open_, 0.01, 4, cut=True)
        for s in (-1, 1):
            c.ball((0.13 * s, 0.085, 0.16), 0.05, 0.012, cut=True).ball((0.13 * s, 0.085, 0.145), 0.043, 0.004).line([(0.05 * s, 0.13, 0.25), (0.13 * s, 0.165, 0.2), (0.19 * s, 0.13, 0.1)], [0.02, 0.028, 0.016], 0.012, 4)
            c.ball((0.04 * s, 0.075, 0.41), 0.022, 0.01)
            for i in range(5):
                a = -0.9 + 0.5 * i
                c.line([(0.16 * s, 0.1 * np.sin(a), -0.02), (0.25 * s, 0.2 * np.sin(a), -0.1), (0.31 * s, 0.28 * np.sin(a), -0.2 - 0.02 * i)], [0.03, 0.036, 0.012], 0.012, 4)


def fluke(c, at, turn, size=1.0, fingers=4):
    """A fish tail opened like a hand; it stands up along y."""
    with c.within(turn, at, size):
        for i in range(fingers):
            a = (i / (fingers - 1) - 0.5) * 1.7
            tip = V(np.sin(a) * 0.3, 0.17 + 0.24 * np.cos(a), 0.05 * np.cos(2 * a))
            c.line([(0, -0.05, 0), tip * 0.5 + (0, 0, 0.03), tip], [0.06, 0.088, 0.045], 0.05, 5)
        c.ball((0, 0.06, 0), (0.13, 0.13, 0.06), 0.05)


def neptune():
    """Stands on his left leg, crowned; the right arm holds a serpent out over the horses, the mantle hangs from it and is wound about his hips. Behind him a dolphin, its tail up against his leg."""
    p = Person(cell=0.0092, low=(-0.82, -0.1, -0.86), high=(0.52, 2.0, 0.78), weight=1, pelvis=(0.035, 0.965, 0), waist=(0.02, 1.12, 0.005), chest=(-0.012, 1.335, -0.005), neck=(-0.02, 1.505, -0.005), head=(-0.016, 1.672, 0.03),
               hipR=(-0.07, 0.93, 0), hipL=(0.13, 0.95, 0.0), kneeL=(0.085, 0.515, 0.1), footL=(0.03, 0.08, 0.07), kneeR=(-0.105, 0.53, 0.0), footR=(-0.085, 0.13, -0.25), shoulderR=(-0.205, 1.45, 0.02), shoulderL=(0.2, 1.445, -0.02),
               elbowR=(-0.38, 1.27, 0.19), handR=(-0.55, 1.395, 0.44), elbowL=(0.32, 1.165, -0.09), handL=(0.29, 0.93, 0.13))
    c, j, r = p.c, p.j, np.random.default_rng(4)
    p.body(True, 1.04).leg("R", thick=1.12).leg("L", thick=1.12).arm("L", None, None, 1.16).arm("R", None, None, 1.16)
    # Breast, belly and back of a strong old man.
    for s in (-1, 1):
        c.ball(j["chest"] + (0.082 * s, 0.05, 0.088), (0.086, 0.062, 0.042), 0.03).limb(j["neck"] + (0.02 * s, -0.01, 0.045), j["shoulder" + ("R" if s < 0 else "L")] + (-0.03 * s, 0.025, 0.03), 0.016, 0.02, 0.03)
        # Ribs under the breast, the belly in shallow fields, the muscle over the hip.
        for i in range(3):
            c.line([(j["chest"][0] + 0.155 * s, 1.27 - 0.045 * i, 0.03), (j["chest"][0] + 0.115 * s, 1.235 - 0.045 * i, 0.088)], 0.008, 0.045, 3)
            c.line([(j["waist"][0] + 0.008 * s, 1.265 - 0.075 * i, 0.128), (j["waist"][0] + 0.06 * s, 1.27 - 0.075 * i, 0.12)], 0.005, 0.025, 3, cut=True)
        c.line([(j["waist"][0] + 0.068 * s, 1.27, 0.118), (j["waist"][0] + 0.07 * s, 1.15, 0.12), (j["waist"][0] + 0.05 * s, 1.03, 0.13)], 0.005, 0.03, 3, cut=True)
        c.ball(j["chest"] + (0.085 * s, 0.03, -0.095), (0.07, 0.11, 0.025), 0.07).line([(j["waist"][0] + 0.13 * s, 1.04, 0.07), (0.05 * s + 0.03, 0.97, 0.115)], 0.02, 0.04, 3)
    c.line([(-0.012, 1.25, 0.14), (0.01, 1.1, 0.137)], 0.005, 0.03, 3, cut=True).limb((0.0, 1.4, -0.13), (0.03, 1.05, -0.125), 0.008, 0.012, 0.05, cut=True)
    c.ball((j["waist"][0], 1.075, 0.135), 0.012, 0.012, cut=True).line([(-0.012, 1.42, 0.13), (0.0, 1.3, 0.135)], 0.008, 0.02, 3, cut=True)
    # The cloth about the hips, high over the right thigh, low on the left; folds run across it from the knot.
    f = folds(5, 13, 0.2, 0.3)

    def wrap(x, y, z):
        a = np.arctan2(x - 0.03, z)
        high = 1.0 - 0.035 * np.sin(a) + 0.02 * np.cos(a * 2)
        low = 0.79 - 0.12 * np.sin(a) + 0.03 * np.cos(a * 3 + 0.4)
        t = np.clip((high - y) / 0.28, 0, 1.2)
        rr = 1 / np.sqrt((np.sin(a) / (0.192 + 0.03 * t)) ** 2 + (np.cos(a) / (0.145 + 0.05 * t)) ** 2)
        s = (y + 0.3 * np.sin(a) * 0.9) * 21 + 1.2 * np.sin(a * 2 + 1)
        return over(over(np.sqrt((x - 0.03) ** 2 + z * z) - rr - 0.013 * np.abs(np.sin(s)) ** 0.7 - 0.012 * f(a, t), y - high, 0.02), low - y, 0.02) * 0.7
    c.put(wrap, (-0.28, 0.6, -0.27), (0.34, 1.06, 0.27), 0.012)
    # Folds fan out from the knot: the upper ones lie about the waist, the lower ones fall steeply to the left thigh.
    for i, (y0, y1, dip, w) in enumerate(((1.0, 0.985, 0.012, 1.0), (0.985, 0.93, 0.02, 0.7), (0.975, 0.875, 0.03, 1.15), (0.965, 0.8, 0.03, 0.75), (0.95, 0.73, 0.025, 1.1), (0.935, 0.665, 0.01, 0.8), (0.9, 0.61, -0.01, 1.0))):
        out = 0.012 * i
        c.line([(-0.12 + 0.004 * i, y0 - 0.01 * i, 0.128), (-0.03, y0 * 0.68 + y1 * 0.32 - dip, 0.165 + out), (0.09, y0 * 0.34 + y1 * 0.66 - dip, 0.172 + out), (0.2, y1, 0.115 + out), (0.262, y1 + 0.02, 0.0)], np.array([0.02, 0.029, 0.032, 0.028, 0.02]) * w, 0.03, 5)
    c.line([(-0.13, 1.0, 0.11), (-0.02, 1.012, 0.142), (0.1, 1.018, 0.13), (0.2, 1.01, 0.05), (0.2, 1.0, -0.06)], [0.02, 0.026, 0.028, 0.026, 0.02], 0.016, 5)
    c.ball((-0.12, 0.965, 0.13), (0.045, 0.05, 0.04), 0.012).hoop((-0.12, 0.965, 0.16), 0.024, 0.013, 0.004)
    # What is left of it falls at his left side in a bunch.
    for i in range(9):
        t = i / 8
        z = 0.12 - 0.26 * t
        c.line([(0.2, 0.96 - 0.02 * i, z * 0.7), (0.285 + 0.02 * np.sin(i * 2), 0.86, z), (0.3 + 0.025 * np.sin(i * 2 + 1), 0.72, z * 1.05 + 0.01), (0.275 + 0.03 * np.sin(i * 1.7), 0.56 + 0.05 * abs(t - 0.4) + 0.02 * r.normal(), z * 0.9)], [0.022, 0.029, 0.031, 0.018], 0.014, 5)
    c.line([(0.27, 0.58, 0.1), (0.31, 0.53, 0.02), (0.28, 0.55, -0.08), (0.24, 0.63, -0.12)], [0.022, 0.028, 0.026, 0.02], 0.012, 5)
    # The mantle over the right arm: a sheet of folds from the arm to the hip, the back closed by it.
    arm = along([(-0.235, 1.47, -0.01), (-0.3, 1.36, 0.08), (-0.38, 1.27, 0.2), (-0.47, 1.33, 0.31)], 8)
    for i in range(15):
        t = i / 14
        q = arm[int(t * (len(arm) - 1))]
        end = V(-0.155 - 0.02 * np.sin(i * 1.9), 0.62 + 0.55 * t ** 1.3, -0.12 + 0.2 * t)
        back = q * 0.45 + end * 0.55 + V(-0.05 - 0.02 * np.sin(i * 2.4), -0.06 * np.sin(np.pi * t), -0.03 + 0.015 * np.cos(i * 2.1))
        c.line([q + (0.03, 0.035, 0.06), q + (-0.005, 0.085, 0.0), q + (-0.045, 0.0, -0.06), back, end], [0.018, 0.026, 0.028, 0.026, 0.02], 0.016, 5)
    for i in range(8):
        t = i / 7
        c.line([(-0.21 + 0.01 * i, 1.36 - 0.09 * i, -0.08), (-0.1, 1.22 - 0.075 * i, -0.15 - 0.01 * (i % 2)), (0.06, 1.05 - 0.05 * i, -0.17), (0.2, 0.97 - 0.045 * i, -0.09)], [0.018, 0.03, 0.03, 0.02], 0.016, 6)
    # The serpent in his right hand: it winds under the wrist, its head looks over the thumb.
    h = j["handR"]
    c.line([h + (0.13, -0.04, -0.11), h + (0.075, -0.1, -0.02), h + (0.0, -0.13, 0.05), h + (-0.075, -0.07, 0.06), h + (-0.055, 0.03, 0.03), h + (-0.05, 0.1, 0.045), h + (-0.075, 0.15, 0.09)], [0.016, 0.026, 0.032, 0.035, 0.036, 0.034, 0.03], 0.006, 6)
    with c.within(rot(-0.6, 0.0), h + (-0.095, 0.158, 0.125)):
        c.ball((0, 0, 0), (0.034, 0.028, 0.056), 0.014).ball((0, -0.004, 0.05), (0.022, 0.017, 0.03), 0.012)
        for s in (-1, 1):
            c.ball((0.024 * s, 0.013, 0.018), 0.0095, 0.003)
    # A mass of curls about the ears, a beard in two streams, the crown with its points.
    p.face(0.22, 0.02, 0.05, moustache=True, hair=None, seed=5, size=1.06)
    with c.within(rot(0.22, 0.02, 0.05), j["head"], 1.06):
        c.ball((0, 0.05, -0.018), (0.088, 0.09, 0.1), 0.012)
        for y, out, many in ((0.062, 0.088, 17), (0.025, 0.1, 17), (-0.018, 0.105, 15), (-0.06, 0.1, 13), (-0.098, 0.085, 11)):
            for a in np.linspace(0.86, TURN - 0.86, many) + r.uniform(-0.07, 0.07, many):
                way, up = V(np.sin(a), 0, np.cos(a)), V(0, 1, 0)
                side = np.cross(way, up) * (1 if r.random() < 0.5 else -1)
                q = way * (out, 1, out * 1.1) + (0, y + r.uniform(-0.01, 0.01), -0.012)
                g = r.uniform(0.8, 1.25)
                c.line([q - way * 0.03 + up * 0.018, q + side * 0.016 * g + up * 0.012, q + way * 0.012 - up * 0.01, q - side * 0.017 * g - up * 0.017, q - way * 0.012 - side * 0.002 - up * 0.03 * g], np.array([0.012, 0.0155, 0.0165, 0.0145, 0.007]) * g, 0.005, 4)
        # The beard grows from the ears to the chin and parts there.
        c.ball((0, -0.075, 0.05), (0.058, 0.045, 0.045), 0.03)
        for i in range(19):
            a = (i / 18 - 0.5) * 3.0
            low = abs(np.cos(a)) ** 0.6
            root = V(np.sin(a) * 0.07, -0.062 + 0.062 * (1 - low), np.cos(a) * 0.05 + 0.034)
            l, w, e = 0.065 + 0.095 * low * (0.8 + 0.4 * (i % 2)), 0.015 * (-1) ** i, np.sign(a) if a else 0
            c.line([root, root + (w * 0.6 + 0.005 * e, -l * 0.28, 0.016), root * (0.9, 1, 1) + (-w + 0.004 * e, -l * 0.55, 0.026), root * (0.72, 1, 1) + (w + 0.012 * e, -l * 0.82, 0.024), root * (0.6, 1, 1) + (0.012 * e - w * 0.4, -l, 0.008)], [0.013, 0.0175, 0.0175, 0.014, 0.006], 0.005, 4)
        for e in (-1, 1):
            c.line([(0.004 * e, -0.041, 0.103), (0.03 * e, -0.052, 0.096), (0.05 * e, -0.082, 0.078), (0.046 * e, -0.108, 0.084)], [0.009, 0.0125, 0.011, 0.004], 0.005, 4)
        c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt(x * x + ((z + 0.012) / 1.1) ** 2) - 0.094 - 0.12 * np.clip(y - 0.09, 0, 1)) - 0.009, np.maximum(0.078 - y, y - 0.118 - 0.075 * np.abs(((np.arctan2(x, z) / TURN * 9) % 1) * 2 - 1) ** 1.3)) * 0.75, (-0.14, 0.07, -0.16), (0.14, 0.21, 0.14), 0.004)
        c.hoop((0, 0.088, -0.012), 0.098, 0.0105, 0.004, oval=1.1)
    # The dolphin.
    body = [(0.1, 0.14, -0.42), (0.13, 0.17, -0.26), (0.155, 0.32, -0.12), (0.145, 0.52, -0.085), (0.13, 0.72, -0.12), (0.11, 0.84, -0.16)]
    c.line(body, [0.14, 0.145, 0.118, 0.085, 0.052, 0.035], 0.02, 8)
    c.press(lambda x, y, z: scales(np.arctan2(x - 0.14, z + 0.15) * 3.4, -y / 0.05, 0.011) * np.clip(1 - np.abs(np.sqrt((x - 0.14) ** 2 + (z + 0.12) ** 2) - 0.12) / 0.05, 0, 1) * np.clip((0.66 - y) * 9, 0, 1), (0.0, 0.16, -0.32), (0.32, 0.7, 0.08))
    fish(c, (0.09, 0.14, -0.5), rot(np.pi, 0.12), 0.62, 0.5)
    c.ball((0.04, 0.03, -0.14), (0.24, 0.075, 0.34), 0.03).ball((-0.02, 0.03, 0.08), (0.2, 0.05, 0.16), 0.03)
    return c


def conch():
    """The shell that carries him, all scales and ribs, its rim laid in waves; behind it on a mossy stone the small basin the dolphin fills. In metres over the upper water; he stands on it at (0, 2.1, 0), its front looks along z."""
    c = Clay((-1.5, 0.05, -2.0), (1.5, 2.2, 2.6), 0.0205)
    H = ((-1.05, 1.1), (-0.8, 1.62), (-0.45, 1.98), (0.0, 2.09), (0.45, 2.02), (0.9, 1.76), (1.35, 1.4), (1.8, 1.06), (2.15, 0.84), (2.42, 0.6))
    W = ((-1.05, 0.55), (-0.8, 0.78), (-0.4, 0.95), (0.1, 1.02), (0.7, 0.98), (1.2, 0.84), (1.7, 0.66), (2.2, 0.56), (2.5, 0.5))

    def dome(x, y, z):
        h, w = steps(z, H), steps(z, W)
        q = (np.abs(x / w) ** 2.3 + np.abs(np.maximum(y, 0) / h) ** 2.3) ** (1 / 2.3)
        a = np.arctan2(x / w, np.maximum(y, 0.02) / h)
        d = (q - 1) * np.minimum(w, h) * 0.8
        # Ribs from the summit to the lip, rows of plates across them, one laid over the other.
        rib = a * 9.5
        t = rib - np.floor(rib)
        row = z * 5.2 + 0.5 * (np.floor(rib) % 2) + 0.12 * np.sin(rib * 2.7)
        s = row - np.floor(row)
        d = d - 0.03 * (1 - (2 * t - 1) ** 4) - 0.032 * s * np.clip((1 - s) * 6, 0, 1) + 0.02
        return np.maximum(d, np.maximum(-1.0 - z, z - 2.42)) * 0.8
    c.put(dome, (-1.15, 0.0, -1.05), (1.15, 2.2, 2.45), 0.03)

    # The rim: three thin leaves of shell along the ground, in waves that get longer towards the front.
    for i, (out, y0) in enumerate(((0.07, 0.72), (0.17, 0.5), (0.27, 0.29))):
        def lip(x, y, z, out=out, y0=y0, i=i):
            w = steps(z, W) * 1.0 + out + 0.05 * np.sin(z * 5.5 + i * 0.7)
            at = y0 - 0.1 * np.clip(z, 0, 3) * (1 - 0.3 * i) + 0.085 * np.sin(z * 5.5 + 1.2 + 0.5 * i) - 0.28 * (np.abs(x) - w + 0.15)
            return over(np.abs(y - at) - 0.036, np.maximum(np.abs(x) - w, np.maximum(-0.75 - z, z - 2.42)), 0.03) * 0.7
        c.put(lip, (-1.45, 0.05, -0.8), (1.45, 1.0, 2.5), 0.035)
    # At the front the shell opens into a thick lip that rolls out over the horses' tails.
    for i, (r, y, z) in enumerate(((0.5, 0.66, 2.38), (0.6, 0.47, 2.45), (0.66, 0.3, 2.5))):
        c.line([(-r - 0.1, y - 0.25, z - 0.35), (-r, y - 0.02, z - 0.1), (-r * 0.6, y + 0.12, z + 0.04), (0, y + 0.03, z + 0.1), (r * 0.6, y + 0.12, z + 0.04), (r, y - 0.02, z - 0.1), (r + 0.1, y - 0.25, z - 0.35)], [0.05, 0.08, 0.085, 0.075, 0.085, 0.08, 0.05], 0.05, 6)
    # A frill between the plates and the wheels.
    for k, (z0, big) in enumerate(((-0.35, 1.09), (-0.55, 1.12), (-0.78, 1.1))):
        pts = []
        for a in np.linspace(-1.62, 1.62, 41):
            h, w = steps(z0, H) * big, steps(z0, W) * big
            wave = 0.06 * np.sin(a * 13 + k * 1.3)
            pts.append((np.sign(np.sin(a)) * abs(np.sin(a)) ** 0.9 * (w + wave), max(np.cos(a), 0) ** 0.9 * (h - 0.06) + wave * 0.6, z0 + 0.06 * np.cos(a * 13 + k)))
        c.line(pts, 0.05, 0.05, 2)
    # Behind, the shell closes in lobes like the rim of a clam.
    for s in (-1, 1):
        for i in range(6):
            a = 0.18 + 0.25 * i
            top, foot = V(s * np.sin(a) * 0.84, np.cos(a) * 1.72 + 0.16, -0.8), V(s * np.sin(a) * 0.5, np.cos(a) * 1.12 + 0.3, -1.02)
            c.line([top, (top + foot) / 2 + (0, 0.05, -0.16), foot], [0.1, 0.125, 0.07], 0.045, 5)
    # The stone under the basin with what the water has left on it.
    c.put(lambda x, y, z: over(np.maximum(np.abs(x) - 0.5 + 0.12 * (y - 0.2), np.abs(z + 1.12) - 0.4 + 0.18 * (y - 0.2)), y - 1.02, 0.1) - 0.03 * np.abs(np.sin(x * 15 + 2 * np.sin(y * 3))) * np.abs(np.sin(z * 14 + 1.4)), (-0.62, 0.0, -1.65), (0.62, 1.1, -0.65), 0.04)
    r = np.random.default_rng(3)
    for i in range(26):
        a = r.uniform(1.2, TURN - 1.2)
        x, z = np.sin(a) * 0.5, -1.12 + np.cos(a) * 0.42
        c.line([(x, 0.95, z), (x * 1.06, 0.8 - 0.15 * r.random(), z * 1.01 - 0.02), (x * 1.03, 0.55 - 0.3 * r.random(), z)], [0.05, 0.06, 0.02], 0.02, 4)
    # The basin: a scallop, wider than deep.
    with c.within(None, (0, 1.42, -1.38)):
        def basin(x, y, z):
            a, q = np.arctan2(x, -z), np.sqrt((x / 1.12) ** 2 + z * z)
            ribs = np.cos(a * 22) * np.clip(q * 1.6 - 0.2, 0, 1)
            deep = -0.42 * np.sqrt(np.clip(1 - (q / 0.64) ** 2, 0, 1)) - 0.012 * ribs
            under = (deep - y) * 0.72
            inside = (y - (-0.3 * np.sqrt(np.clip(1 - (q / 0.56) ** 2, 0, 1)))) * 0.75
            return np.maximum(np.maximum(under, np.minimum(inside, 0.05 + (0.56 - q))), np.maximum(y - 0.0, q - 0.64 - 0.014 * np.cos(a * 22)))
        c.put(basin, (-0.78, -0.46, -0.68), (0.78, 0.03, 0.68), 0.01)
        c.hoop((0, -0.01, 0), 0.665, 0.028, 0.012, oval=0.92)
    return c


def paddle():
    """A wheel of the shell: sixteen fluted blades about a snail for a hub, 1.7 metres high. Its axle runs along z, the outer side in front."""
    c, n = Clay((-0.9, -0.9, -0.3), (0.9, 0.9, 0.5), 0.0125), 16
    c.limb((0, 0, -0.26), (0, 0, 0.16), 0.24, 0.27, 0.01)
    for i in range(n):
        with c.within(rot(0, 0, -i / n * TURN)):
            # Two boards that lie together, thicker towards the end, a groove between them.
            def blade(x, y, z):
                t = np.clip((y - 0.2) / 0.65, 0, 1)
                return over(over(np.abs(x) - 0.026 - 0.045 * t + 0.012 * np.cos(z * 42), np.abs(z + 0.02) - 0.2 - 0.035 * t, 0.02), np.maximum(0.18 - y, y - 0.845 + 0.035 * np.abs(np.sin(z * 9))), 0.025) * 0.85
            c.put(blade, (-0.09, 0.18, -0.27), (0.09, 0.86, 0.25), 0.006)
            c.limb((0, 0.3, 0.2), (0, 0.8, 0.235), 0.012, 0.02, 0.006, cut=True)
    # The snail: rings that rise to a point, wound once about each other.
    c.put(lambda x, y, z: (np.sqrt(x * x + y * y) - steps(z, ((0.1, 0.33), (0.2, 0.32), (0.27, 0.26), (0.34, 0.18), (0.42, 0.09), (0.46, 0.0)))) * 0.7, (-0.36, -0.36, 0.08), (0.36, 0.36, 0.47), 0.01)
    pts, thick = [], []
    for t in np.linspace(0, 1, 46):
        a = t * 3.1 * TURN
        q = 0.315 * (1 - t) ** 0.9 + 0.012
        pts.append((np.cos(a) * q, np.sin(a) * q, 0.17 + 0.27 * t ** 0.9))
        thick.append(0.052 * (1 - 0.6 * t))
    c.line(pts, thick, 0.008, 2)
    c.press(lambda x, y, z: 0.006 * np.sin(np.arctan2(y, x) * 26) * np.clip((np.sqrt(x * x + y * y) - 0.08) * 20, 0, 1), (-0.36, -0.36, 0.16), (0.36, 0.36, 0.46))
    return c


def seahorse(side=1, yaw=0.0, pitch=0.0, lift=0.0, seed=3):
    """Half horse, half fish: it lies on the water, fins for hoofs, the tail wound up and opened like a hand; side: to which the tail is wound. In metres, 3.4 long, looks along z."""
    c, r = Clay((-0.95, -0.08, -1.98), (0.95, 2.45, 2.0), 0.0165), np.random.default_rng(seed)
    with c.within(np.diag((side, 1.0, 1.0))):
        # Barrel, chest, shoulders, haunch, the tail in a loop.
        body = [(0, 0.5, 0.62), (0, 0.42, 0.15), (0, 0.36, -0.4), (0.0, 0.33, -0.95)]
        c.line(body, [0.44, 0.4, 0.34, 0.31], 0.08, 10)
        coil = [(0.0, 0.33, -0.9), (0.02, 0.3, -1.3), (0.16, 0.3, -1.62), (0.42, 0.42, -1.6), (0.5, 0.66, -1.36), (0.4, 0.86, -1.2), (0.36, 1.04, -1.18)]
        c.line(coil, [0.31, 0.29, 0.25, 0.2, 0.15, 0.11, 0.085], 0.03, 9)
        c.ball((0, 0.64, 0.92), (0.37, 0.42, 0.34), 0.12)
        for s in (-1, 1):
            c.ball((0.27 * s, 0.6, 0.72), (0.2, 0.36, 0.27), 0.09, rot(0, -0.25)).ball((0.13 * s, 0.66, 1.1), (0.15, 0.2, 0.12), 0.07)
        # The neck rises steeply, arched.
        top = V(0.0, 1.62 + lift, 1.06)
        c.line([(0, 0.78, 0.72), (0, 1.12, 0.84), (0, 1.42 + 0.6 * lift, 0.93), top], [0.41, 0.35, 0.265, 0.19], 0.1, 10)
        for s in (-1, 1):
            c.limb((0.14 * s, 0.98, 1.08), (0.07 * s, 1.5 + lift, 1.15), 0.06, 0.045, 0.05)
        # The straps about it.
        for d, th in ((0, 0.026), (0.075, 0.02), (0.13, 0.02)):
            c.put(lambda x, y, z, d=d, th=th: np.sqrt((np.sqrt((x / 0.385) ** 2 + ((z - 0.79) / 0.4) ** 2) * 0.385 - 0.385 + 0.2 * d) ** 2 + (y - 0.96 - d + 0.3 * (z - 0.79)) ** 2) - th * 1.3, (-0.5, 0.45, -0.05), (0.5, 1.45, 1.35), 0.02)
        # Forelegs: folded, on webbed feet.
        for s, knee, foot, turn in ((-1, (0.76, 1.42), (0.14, 1.62), -0.35), (1, (0.7, 1.5), (0.13, 1.78), 0.3)):
            c.line([(0.29 * s, 0.5, 0.86), (0.34 * s, (0.5 + knee[0]) / 2 + 0.02, (0.86 + knee[1]) / 2), (0.34 * s, knee[0], knee[1])], [0.22, 0.165, 0.12], 0.07, 8).ball((0.34 * s, knee[0], knee[1] + 0.01), (0.11, 0.115, 0.11), 0.03)
            c.line([(0.34 * s, knee[0], knee[1]), (0.35 * s, (knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2 - 0.02), (0.35 * s, foot[0] + 0.05, foot[1] - 0.02)], [0.108, 0.082, 0.088], 0.02, 6)
            with c.within(rot(turn, 0.12), (0.35 * s, foot[0], foot[1])):
                for i in range(4):
                    a = (i - 1.5) * 0.36
                    c.line([(0, 0.0, -0.05), (np.sin(a) * 0.14, 0.02, 0.12 * np.cos(a)), (np.sin(a) * 0.27, -0.06, 0.27 * np.cos(a))], [0.075, 0.066, 0.034], 0.04, 4)
        # The fin low on the flank, scales from the ribs to the tail, a fringe where they begin.
        for s in (-1, 1):
            for i in range(7):
                a = -0.15 - 0.13 * i
                c.line([(0.37 * s, 0.4 - 0.02 * i, 0.12 - 0.05 * i), (0.45 * s, 0.33 - 0.035 * i, -0.18 - 0.05 * i), (0.5 * s, 0.33 + 0.3 * a * 0.8, -0.52 + 0.02 * i)], [0.028, 0.04, 0.016], 0.014, 5)

        def skin(x, y, z):
            a = np.arctan2(x, y - 0.38)
            edge = 0.42 - 0.1 * np.cos(a * 2) + 0.03 * np.abs(np.sin(a * 9))
            return scales(a * 3.6, (0.6 - z) / 0.115, 0.02) * np.clip((edge - z) * 14, 0, 1) * np.clip((z + 1.25) * 5, 0, 1)
        c.press(skin, (-0.5, 0.0, -1.3), (0.5, 0.95, 0.62))
        # Rings under the belly of the tail.
        c.press(lambda x, y, z: 0.012 * np.sin((x * 0.8 + y * 1.1 - z * 0.4) * 48), (0.2, 0.36, -1.85), (0.72, 1.1, -1.0))
        for i in range(8):
            q = along([(0, 0.7, -0.35), (0, 0.66, -0.8), (0.0, 0.62, -1.2), (0.05, 0.56, -1.6)], 3)[i]
            c.ball(q, (0.035, 0.09, 0.09), 0.02, rot(0, 0.5))
        fluke(c, (0.36, 1.08, -1.18), rot(0.5, 0.1), 0.95)
        # The head.
        with c.within(rot(yaw, pitch), top, 1.14):
            c.line([(0, 0.06, -0.04), (0, 0.03, 0.14), (0, -0.09, 0.36), (0, -0.17, 0.5)], [0.17, 0.16, 0.112, 0.1], 0.05, 6).ball((0, -0.1, 0.14), (0.115, 0.17, 0.2), 0.05, rot(0, 0.5))
            # The lower jaw hangs open.
            c.line([(0, -0.18, 0.12), (0, -0.28, 0.33), (0, -0.315, 0.43)], [0.09, 0.062, 0.05], 0.04, 5)
            c.line([(0.1, -0.19, 0.38), (0.04, -0.23, 0.5), (-0.04, -0.23, 0.5), (-0.1, -0.19, 0.38)], 0.022, 0.012, 4, cut=True)
            for s in (-1, 1):
                c.ball((0.105 * s, -0.09, 0.1), (0.06, 0.13, 0.13), 0.035, rot(0, 0.5)).line([(0.06 * s, 0.12, 0.2), (0.135 * s, 0.115, 0.13), (0.15 * s, 0.06, 0.04)], [0.03, 0.034, 0.02], 0.02, 4)
                c.ball((0.13 * s, 0.045, 0.17), 0.045, 0.014, cut=True).ball((0.125 * s, 0.045, 0.16), 0.038, 0.004).limb((0.1 * s, 0.0, 0.2), (0.15 * s, 0.01, 0.13), 0.015, 0.012, 0.01)
                c.limb((0.05 * s, 0.06, 0.25), (0.055 * s, -0.08, 0.44), 0.025, 0.022, 0.03)
                c.ball((0.068 * s, -0.13, 0.565), (0.045, 0.05, 0.036), 0.018).ball((0.08 * s, -0.125, 0.592), (0.02, 0.03, 0.03), 0.008, cut=True)
                c.line([(0.085 * s, 0.17, -0.04), (0.125 * s, 0.29, -0.03), (0.115 * s, 0.4, 0.01)], [0.045, 0.05, 0.012], 0.016, 5).ball((0.125 * s, 0.3, 0.018), (0.022, 0.07, 0.02), 0.008, cut=True)
            # Curls between the ears.
            for i in range(7):
                x = (i - 3) * 0.028
                c.line([(x * 0.6, 0.25, -0.08), (x * 1.2, 0.27, 0.05), (x * 1.6 + 0.015 * (-1) ** i, 0.18, 0.16), (x * 1.3, 0.1, 0.19)], [0.03, 0.038, 0.032, 0.01], 0.008, 5)
        # The mane: it stands up along the neck and falls over to one side in thick locks.
        hair = []
        for i, t in enumerate(np.linspace(0, 1, 15)):
            q = V(0.0, 0.98 + (0.86 + lift) * t, 0.42 + 0.5 * t ** 0.8)
            for k in (0, 1):
                e = -1 if k else 1
                hair.append((q + (0.03 * e, 0.05, -0.03 * k), (e * 0.75 - 0.2, 0.42 - 0.9 * k, -0.85), 0.34 + 0.12 * np.sin(np.pi * t) + r.uniform(-0.05, 0.05), 0.042))
        locks(c, hair, r, 0.012)
        c.line([(0, 1.02, 0.42), (0, 1.4 + 0.5 * lift, 0.64), (0, 1.78 + lift, 0.86)], [0.05, 0.07, 0.05], 0.04, 8)
    return c


def water():
    """The carved water under them all, ten metres long: it rises towards the middle in long waves that overlap, dolphins look out of it. In metres; the shell stands on it at the back, the horses in front."""
    c, r = Clay((-3.15, -0.2, -4.75), (3.15, 0.95, 5.35), 0.034), np.random.default_rng(8)
    s = r.uniform(0, 6, 8)

    def high(x, z):
        q = (np.abs(x / 2.95) ** 2.6 + np.abs((z - 0.3) / 4.85) ** 2.6) ** (1 / 2.6)
        # Waves wind about the middle and outwards; each rises to its crest and lies over the next one.
        a = np.arctan2(x / 2.95, (z - 0.3) / 4.85)
        t = q * 3.3 + 0.55 * np.sin(3 * a + s[0]) + 0.34 * np.sin(5 * a + s[1] + 2 * q) + 0.2 * np.sin(9 * a + s[2]) + 1.5 * a / np.pi * 2
        f = t - np.floor(t)
        crest = f ** 1.5 * np.clip((1 - f) * 7, 0, 1)
        much = (0.6 + 0.4 * np.sin(2 * a + s[3])) * np.clip(q * 3 - 0.4, 0, 1)
        return 0.32 + (0.25 * crest - 0.07 + 0.014 * np.sin(t * 25 + 3 * np.sin(a * 6))) * much - 0.3 * np.clip((q - 0.62) / 0.38, 0, 1) ** 1.7, q

    def body(x, y, z):
        h, q = high(x, z)
        a = np.arctan2(x, z)
        return np.maximum((y - h) * 0.6, (q - 0.98 + 0.03 * np.sin(a * 11 + s[4]) + 0.02 * np.sin(a * 19 + s[5])) * 1.7)
    c.put(body, (-3.05, -0.2, -4.7), (3.05, 0.8, 5.3), 0.02)
    # Dolphins before the horses and beside them, half in the water.
    for x, z, yaw, size in ((-0.75, 4.1, -0.5, 1.0), (0.35, 4.35, 0.2, 1.1), (1.35, 3.75, 0.8, 0.95), (-1.85, 3.2, -1.1, 0.9), (-2.2, 1.3, -1.5, 0.8), (2.15, 1.7, 1.35, 0.9), (2.3, 0.7, 1.7, 0.75)):
        y = float(high(x, z)[0])
        fish(c, (x, y + 0.12 * size, z), rot(yaw, -0.18), size, 0.35)
        back = V(-np.sin(yaw), 0, -np.cos(yaw))
        c.line([V(x, y + 0.04, z), V(x, y + 0.06, z) + back * 0.35 * size, V(x, y - 0.1, z) + back * 0.8 * size], np.array([0.19, 0.17, 0.08]) * size, 0.05, 5)
        c.line([V(x, y + 0.2 * size, z) + back * 0.2 * size, V(x, y + 0.36 * size, z) + back * 0.38 * size, V(x, y + 0.28 * size, z) + back * 0.52 * size], np.array([0.06, 0.035, 0.012]) * size, 0.03, 4)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "neptune": (neptune, 1.5, (52000, 12000, 2200)), "conch": (conch, 1.0, (46000, 13000, 3000)), "paddle": (paddle, 1.0, (17000, 5000, 1100)),
    "seahorse_a": (lambda: seahorse(-1, 0.6, -0.2, 0.1, 3), 1.0, (42000, 10000, 1900)), "seahorse_b": (lambda: seahorse(1, 0.14, 0.12, 0.0, 9), 1.0, (42000, 10000, 1900)),
    "seawater": (water, 1.0, (42000, 13000, 2800)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "neptuno.bin.gz")
