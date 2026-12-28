"""What is carved and cast on the Prado Museum and in its garden, shaped after photographs: the great consoles and the Corinthian heads of the southern
front, the urns. In metres; what hangs on a wall has its back at z = 0.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/museo.py          all, into public/models/museo.bin.gz
  ... python tools/figures/museo.py look corinth [vase ...]                                                       pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from alcala import boy, cloth
from cibeles import scroll
from clay import Clay, rot, steps
from espana import Person, V, bodice, bun, seated, skirt
from palaces import fruit
from person import TURN


def fronds(c, base, up, out, long, wide, roll=0.3, k=0.006, thick=0.026, lobes=5, round_=0.4):
    """An acanthus leaf that stands against a bell of the radius round_ and rolls over at its tip: its edge runs in fingers, a groove goes from each to the rib."""
    base, up, out = (np.asarray(q, float) for q in (base, up, out))
    turn = np.stack([np.cross(up, out), up, out], 1)

    def f(x, y, z):
        t = np.clip(y / long, 0, 1)
        q = np.abs(x)
        # The fingers point upwards: what one of them is at the edge began lower at the rib.
        n = (t - q / wide * 0.16) * lobes
        finger = np.abs((n % 1) - 0.42) * 2
        w = wide * (0.74 + 0.3 * np.sin(np.pi * np.clip(t * 1.05, 0, 1) ** 0.8)) * np.clip((1.04 - t) * 5, 0, 1) ** 0.5 * (1 - 0.3 * finger ** 1.6)
        lie = roll * long * np.clip((t - 0.4) / 0.6, 0, 1) ** 2.2 - q * q / (2 * round_) * (1 - 0.7 * t) + 0.35 * thick
        rib = 0.8 * thick * np.clip(1 - q / (wide * 0.13), 0, 1) - 0.42 * thick * finger ** 2 * np.clip(q / wide * 2.2, 0, 1)
        return np.maximum(np.maximum(np.abs(z - lie - rib) - thick, q - w), np.maximum(-y, y - long)) * 0.7
    with c.within(turn, base):
        c.put(f, (-wide * 1.1, 0, -0.12), (wide * 1.1, long, roll * long + 0.12), k)
        # The tip hangs over.
        r = long * roll
        c.line([(0, long * 0.93, r * 0.8), (0, long * 0.97, r * 1.12), (0, long * 0.9, r * 1.36), (0, long * 0.8, r * 1.32)], [thick * 1.3, thick * 1.5, thick * 1.3, thick * 0.7], k, 4)
        for e in (-1, 1):
            c.line([(wide * 0.2 * e, long * 0.92, r * 0.8), (wide * 0.36 * e, long * 0.94, r * 1.08), (wide * 0.44 * e, long * 0.86, r * 1.22)], [thick * 1.1, thick * 1.15, thick * 0.6], k, 4)
    return c


def ancon():
    """One of the consoles that carry the balcony over the southern door: an S that is broad above and small below, covered with scales, a palm leaf under it. Its top at 0; 2.3 high, 0.9 deep."""
    c = Clay((-0.4, -2.36, -0.06), (0.4, 0.04, 1.02), 0.0125)
    front = ((-2.05, 0.2), (-1.9, 0.36), (-1.7, 0.42), (-1.45, 0.36), (-1.2, 0.37), (-0.95, 0.5), (-0.7, 0.7), (-0.45, 0.86), (-0.22, 0.9), (0.0, 0.84))
    wide = ((-2.05, 0.2), (-1.2, 0.235), (0, 0.32))

    def body(x, y, z):
        f, w = steps(y, front), steps(y, wide)
        rim = np.clip((np.abs(x) - w + 0.075) * 26, 0, 1)
        # Scales that lie over one another, in rows that part in the middle of the row under them.
        row = y / 0.155
        n = np.floor(row)
        u = (x / 0.135 + 0.5 * (n % 2)) % 1 - 0.5
        v = row - n
        scale = np.clip(1 - np.hypot(u * 1.8, 1 - v) * 0.92, 0, 1) ** 0.35 * 0.05
        return np.maximum(np.maximum(z - f - np.where(rim > 0, rim * 0.03, 0) - scale * (1 - rim), np.abs(x) - w) * 0.6, np.maximum(-2.05 - y, y))
    c.put(body, (-0.34, -2.05, 0), (0.34, 0, 1.0), 0.004)
    for s in (-1, 1):
        for y, z, r, turns, way in ((-0.43, 0.46, 0.37, 2.0, 1), (-1.72, 0.2, 0.2, 1.6, -1)):
            w = float(steps(y, wide))
            scroll(c, ((w - 0.005) * s, y, z), r, 0.035 if r > 0.3 else 0.026, rot(np.pi / 2), turns, 0.006, way)
            c.ball(((w + 0.01) * s, y, z), (0.04, 0.075, 0.075), 0.006)
        c.line([((float(steps(y, wide)) - 0.002) * s, y, float(steps(y, front)) - 0.05) for y in (-0.62, -0.9, -1.2, -1.45, -1.62)], 0.028, 0.006, 4)
    for x, a in ((-0.14, -0.5), (-0.07, -0.22), (0, 0), (0.07, 0.22), (0.14, 0.5)):
        c.line([(x * 0.5, -1.98, 0.2), (x * 1.1, -2.14, 0.23), (x * 1.25, -2.3 + abs(a) * 0.12, 0.13)], [0.05, 0.055, 0.02], 0.008, 4)
    c.block((0, -0.03, 0.42), (0.35, 0.03, 0.46), 0.004)
    return c


def corinth():
    """The Corinthian head of a column: two rows of leaves on a bell, spirals under the four corners of a hollow slab. The neck at 0, 0.4 in radius; 1.13 high."""
    c = Clay((-0.68, -0.05, -0.68), (0.68, 1.16, 0.68), 0.0115)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z) - steps(y, ((-0.04, 0.4), (0.4, 0.38), (0.75, 0.4), (0.98, 0.49))), np.maximum(-0.04 - y, y - 0.98)), (-0.5, -0.04, -0.5), (0.5, 0.98, 0.5), 0.004)
    c.hoop((0, 0.01, 0), 0.4, 0.03, 0.006)
    for row, (n, base, long, first) in enumerate(((8, 0.02, 0.4, 0.0), (8, 0.06, 0.66, 0.5))):
        for i in range(n):
            a = (i + first) / n * TURN
            o = np.array([np.sin(a), 0, np.cos(a)])
            fronds(c, o * (0.4 - 0.012 * row) + (0, base, 0), (0, 1, 0), o, long, 0.15, 0.36 - 0.1 * row)
    for i in range(4):
        a = (i + 0.5) / 4 * TURN
        o, t = np.array([np.sin(a), 0, np.cos(a)]), np.array([np.cos(a), 0, -np.sin(a)])
        c.line([o * 0.4 + (0, 0.6, 0), o * 0.5 + (0, 0.82, 0), o * 0.64 + (0, 0.93, 0), o * 0.71 + (0, 0.86, 0), o * 0.66 + (0, 0.78, 0), o * 0.61 + (0, 0.84, 0)], [0.05, 0.05, 0.045, 0.04, 0.035, 0.03], 0.008, 5)
        fronds(c, o * 0.42 + (0, 0.52, 0), (0, 1, 0), o, 0.27, 0.1, 0.5, 0.006, 0.024, 3)
        # The small spirals that meet under the flower.
        b = i / 4 * TURN
        q, side = np.array([np.sin(b), 0, np.cos(b)]), np.array([np.cos(b), 0, -np.sin(b)])
        for s in (-1, 1):
            c.line([q * 0.41 + side * 0.17 * s + (0, 0.6, 0), q * 0.46 + side * 0.15 * s + (0, 0.78, 0), q * 0.485 + side * 0.07 * s + (0, 0.87, 0), q * 0.49 + side * 0.02 * s + (0, 0.81, 0), q * 0.48 + side * 0.07 * s + (0, 0.785, 0)], [0.032, 0.03, 0.028, 0.026, 0.02], 0.006, 5)
        c.ball(q * 0.54 + (0, 1.03, 0), (0.09, 0.09, 0.09), 0.01)
        for k in range(5):
            e = k / 5 * TURN
            c.ball(q * 0.585 + side * np.sin(e) * 0.06 + (0, 1.03 + np.cos(e) * 0.06, 0), 0.036, 0.005)

    def slab(x, y, z):
        lip = np.interp(y, (0.96, 1.02, 1.05, 1.07, 1.13), (0.0, 0.012, 0.035, 0.035, 0.05))
        d = (np.abs(x) + np.abs(z)) * 0.7071
        return np.maximum(np.maximum(np.maximum(np.abs(z) - 0.44 - 0.17 * (x / 0.55) ** 2, np.abs(x) - 0.44 - 0.17 * (z / 0.55) ** 2), d - 0.74) - lip, np.maximum(0.96 - y, y - 1.13)) * 0.75
    return c.put(slab, (-0.66, 0.96, -0.66), (0.66, 1.13, 0.66), 0.004)


def vase():
    """An urn on a pedestal, as they stand between the statues along the wall: a garland about its shoulder, two handles, a pine cone on its lid. 2.32 high with its pedestal of 0.62."""
    c = Clay((-0.47, -0.02, -0.4), (0.47, 2.36, 0.4), 0.0125)
    c.block((0, 0.07, 0), (0.345, 0.08, 0.32), 0.004).block((0, 0.32, 0), (0.29, 0.2, 0.27), 0.004).block((0, 0.57, 0), (0.335, 0.055, 0.31), 0.004).block((0, 0.32, 0.27), (0.21, 0.13, 0.012), 0.002)
    line = ((0.6, 0.25), (0.68, 0.25), (0.72, 0.2), (0.78, 0.13), (0.86, 0.105), (0.92, 0.15), (0.96, 0.14), (1.02, 0.22), (1.14, 0.31), (1.3, 0.345), (1.5, 0.35), (1.56, 0.37), (1.62, 0.34), (1.68, 0.26), (1.74, 0.245), (1.8, 0.31), (1.85, 0.345), (1.89, 0.33), (1.94, 0.24), (2.02, 0.16), (2.08, 0.08))
    c.put(lambda x, y, z: np.maximum((np.hypot(x, z) - steps(y, line) - 0.024 * np.abs(np.cos(np.arctan2(x, z) * 9)) * np.clip(1 - np.abs(y - 1.1) / 0.13, 0, 1)) * 0.75, np.abs(y - 1.34) - 0.74), (-0.4, 0.6, -0.4), (0.4, 2.08, 0.4), 0.006)
    for y, w in ((1.55, 0.36), (1.845, 0.335), (0.93, 0.15)):
        c.hoop((0, y, 0), w, 0.018, 0.006)
    c.ball((0, 2.17, 0), (0.085, 0.13, 0.085), 0.015)
    for i in range(34):
        y = 1 - 2 * (i + 0.5) / 34
        a, w = i * 2.4, np.sqrt(1 - y * y)
        c.ball((np.sin(a) * w * 0.083, 2.17 + y * 0.125, np.cos(a) * w * 0.083), 0.019, 0.004)
    for s in (-1, 1):
        c.line([(0.24 * s, 1.72, 0), (0.37 * s, 1.8, 0), (0.44 * s, 1.68, 0), (0.42 * s, 1.52, 0), (0.33 * s, 1.44, 0)], [0.03, 0.036, 0.036, 0.034, 0.03], 0.01, 6).ball((0.35 * s, 1.43, 0), (0.07, 0.09, 0.08), 0.015)
        for z in (-1, 1):
            fruit(c, [(np.sin(a) * 0.355 * s, 1.41 - 0.14 * np.cos((t - 0.5) * np.pi), np.cos(a) * 0.345 * z) for t in np.linspace(0, 1, 5) for a in [0.03 + t * 1.42]], [0.035, 0.05, 0.06, 0.05, 0.035], 13, 3, 0.006)
    return c


def goddess(**joints):
    """The build of a Greek goddess: sloping shoulders, a long neck."""
    k = joints.get("weight", -1)
    return Person(low=(-0.46, -0.15, -0.36), high=(0.46, 2.06, 0.42), **{**dict(shoulderR=(-0.172, 1.432 + 0.012 * k, 0), shoulderL=(0.172, 1.432 - 0.012 * k, 0), head=(-0.015 * k, 1.705, 0.03)), **joints})


def dressed(p, seed=1, hem=0.05, full=1.0, neck=1.41, girdle=1.1):
    """A long dress of thin cloth with a girdle under the breast, over somebody who stands."""
    c = p.c
    p.body(full=0.92)
    p.robe(neck, hem, ((0, 0.155), (0.2, 0.165), (0.33, 0.14), (0.5, 0.185 * full), (1, 0.265 * full)), ((0, 0.11), (0.2, 0.135), (0.33, 0.112), (0.5, 0.15 * full), (1, 0.215 * full)), seed, 21, (0.0, 0.012, 0.03, 0.05, 0.055))
    # The knee of the leg that rests shows through.
    free = "L" if p.j["kneeL"][2] > p.j["kneeR"][2] else "R"
    c.line([p.j["hip" + free] + (0, -0.04, 0.03), p.j["knee" + free] + (0, 0.0, 0.055), p.j["foot" + free] + (0, 0.1, 0.08)], [0.1, 0.09, 0.06], 0.06, 4)
    for s in (-1, 1):
        c.ball(p.j["chest"] + (0.08 * s, 0.03, 0.085), (0.075, 0.07, 0.068), 0.045)
        c.ball(p.j["foot" + ("L" if s > 0 else "R")] + (0.01 * s, -0.045, 0.16), (0.036, 0.028, 0.065), 0.012)
    p.pull((0.9, 0.3, 0), 0.042, 0.006, (-0.17, girdle + 0.02, 0.02), (0.17, neck - 0.05, 0.3), seed, 0.8)
    # The dress is held together on both shoulders and falls over the upper arms.
    for s, side in ((-1, "R"), (1, "L")):
        sh, el = p.j["shoulder" + side], p.j["elbow" + side]
        c.limb(sh + (0, 0.01, 0), sh * 0.55 + el * 0.45, 0.07, 0.076, 0.03)
        for i in range(7):
            a = -1.5 + 0.5 * i
            o = V(np.cos(a) * 0.062 * s, 0, np.sin(a) * 0.066)
            c.line([sh + (0.0, 0.05, 0.02 * np.sin(a)), sh * 0.8 + el * 0.2 + o * 1.12, sh * 0.52 + el * 0.48 + o * 1.22], [0.008, 0.0135, 0.009], 0.008, 4)
        c.line([(0.09 * s, neck + 0.05, 0.02), (0.085 * s, neck - 0.01, 0.1), (0.05 * s, neck - 0.075, 0.135), (0, neck - 0.09, 0.14)], [0.014, 0.012, 0.012, 0.012], 0.01, 4)
    c.hoop((p.j["waist"][0], girdle, 0.0), 0.146, 0.015, 0.008, None, 0.82).line([(0.02, girdle, 0.13), (0.04, girdle - 0.1, 0.17), (0.03, girdle - 0.22, 0.185)], [0.014, 0.013, 0.01], 0.006, 4)
    return p


def crowned(p, yaw, pitch, seed, kind="band", size=0.97):
    """The head of a Greek goddess: waves of hair drawn back from the parting, a knot, what she wears on it."""
    c = p.c
    p.face(yaw, pitch, hair=None, seed=seed, size=size)
    bun(p, yaw, pitch, seed)
    with c.within(rot(yaw, pitch), p.j["head"], size):
        c.ball((0, 0.06, -0.03), (0.088, 0.08, 0.1), 0.02)
        for s in (-1, 1):
            for i in range(6):
                a = 0.22 + 0.2 * i
                c.line([(0.01 * s + 0.045 * np.sin(a) * s, 0.112 - 0.012 * i, 0.078 - 0.02 * i), (0.088 * np.sin(a + 0.35) * s, 0.085 - 0.022 * i, 0.088 * np.cos(a * 0.9)), (0.096 * np.sin(min(a + 0.75, 1.7)) * s, 0.04 - 0.015 * i, 0.07 * np.cos(a * 1.1) - 0.01)], [0.012, 0.018, 0.012], 0.006, 4)
        if kind == "leaves":
            for i in range(24):
                a = i / 24 * TURN
                q = V(np.sin(a) * 0.1, 0.085 + 0.012 * (i % 2), np.cos(a) * 0.108 - 0.012)
                c.line([q, q + (0.022 * np.cos(a), 0.022, -0.018 * np.sin(a)), q + (0.034 * np.cos(a) + 0.008 * np.sin(a), 0.045, -0.03 * np.sin(a) + 0.008 * np.cos(a))], [0.012, 0.0145, 0.004], 0.005, 3)
        elif kind == "tower":
            c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x, (z + 0.012) / 1.08) - 0.088 - 0.12 * np.clip(y - 0.1, 0, 1)) - 0.012, np.abs(y - 0.15) - 0.06 - 0.018 * (np.cos(np.arctan2(x, z) * 9) > 0)), (-0.12, 0.08, -0.14), (0.12, 0.24, 0.12), 0.005)
            c.ball((0, 0.15, -0.012), (0.088, 0.06, 0.095), 0.004)
            for y in (0.095, 0.17):
                c.hoop((0, y, -0.012), 0.098, 0.009, 0.004, None, 1.08)
        elif kind == "band":
            c.line([(np.sin(a) * 0.094, 0.085 + 0.03 * np.cos(a), np.cos(a) * 0.1 - 0.012) for a in np.linspace(-1.9, 1.9, 13)], 0.011, 0.004, 2)
    return p


def thrown(c, over_, down, seed=1, many=7, deep=0.035, out=(0, 0, 1), start=0.0, hem=0.1):
    """A cloak laid over a body through places; over_, down: its two edges, from where it begins to where it ends."""
    a, b = np.asarray(over_, float), np.asarray(down, float)
    return cloth(c, [a * (1 - t) + b * t + V(0, 0, 0.03) * np.sin(t * np.pi) for t in np.linspace(0, 1, 5)], 0.012, deep, many, seed, 0.012, start, out, 0.55, hem)


def muse(kind):
    """The women of white marble in the niches: a lifts the edge of her cloak to her shoulder, b carries a mask and a scroll, c has her hands joined before her under a tall crown, d is Peace with a wreath and an olive branch. 1.95 high on their plinth."""
    if kind == "a":
        p = goddess(weight=1, elbowR=(-0.27, 1.17, 0.05), handR=(-0.14, 1.37, 0.19), elbowL=(0.27, 1.14, -0.02), handL=(0.23, 0.9, 0.11))
        dressed(p, 41).arm("R", None, ((0.4, 0.2, -1), (0.6, 0.9, 0)), 0.9).arm("L", None, ((-0.3, 0, -1), (0, -1, 0.35)), 0.9)
        # From the left shoulder behind her back to the right hip and up across the body.
        thrown(p.c, [(0.23, 1.45, 0.02), (0.12, 1.33, 0.17), (-0.03, 1.15, 0.18), (-0.19, 1.0, 0.14), (-0.24, 0.92, -0.02)], [(0.28, 1.36, -0.05), (0.24, 0.98, 0.17), (0.09, 0.66, 0.26), (-0.12, 0.5, 0.25), (-0.27, 0.47, 0.02)], 5, 9)
        thrown(p.c, [(0.2, 1.47, -0.04), (0.29, 1.2, -0.02), (0.29, 0.86, 0.02), (0.29, 0.5, 0.04)], [(0.22, 1.44, 0.06), (0.32, 1.16, 0.08), (0.31, 0.86, 0.13), (0.3, 0.42, 0.15)], 6, 4, out=(1, 0, 0.4))
        crowned(p, 0.35, 0.05, 3)
    elif kind == "b":
        p = goddess(weight=-1, elbowR=(-0.28, 1.13, 0.0), handR=(-0.27, 0.87, 0.12), elbowL=(0.26, 1.17, 0.05), handL=(0.1, 1.13, 0.24))
        dressed(p, 47).arm("R", None, None, 0.9).arm("L", None, ((-0.2, 0.8, -0.4), (-1, 0.1, 0.2)), 0.9)
        thrown(p.c, [(-0.2, 1.46, 0.0), (-0.06, 1.3, 0.17), (0.08, 1.16, 0.19), (0.24, 1.08, 0.13), (0.28, 1.02, -0.02)], [(-0.27, 1.38, -0.06), (-0.22, 0.98, 0.15), (-0.06, 0.68, 0.24), (0.14, 0.52, 0.27), (0.28, 0.5, 0.03)], 8, 9)
        # A scroll in her left hand, a mask of the stage hangs from the right.
        p.c.limb((0.1, 1.02, 0.29), (0.12, 1.3, 0.26), 0.026, 0.026, 0.004).hoop((0.1, 1.02, 0.29), 0.018, 0.012, 0.003).hoop((0.12, 1.3, 0.26), 0.018, 0.012, 0.003)
        with p.c.within(rot(-0.3, 0.1), (-0.28, 0.7, 0.17)):
            p.c.ball((0, 0, 0), (0.085, 0.115, 0.06), 0.01).ball((0, -0.045, 0.06), (0.036, 0.026, 0.03), 0.004, cut=True).line([(0, 0.03, 0.055), (0, -0.012, 0.078)], [0.012, 0.018], 0.006)
            for s in (-1, 1):
                p.c.ball((0.034 * s, 0.026, 0.055), (0.018, 0.013, 0.02), 0.003, cut=True).line([(0.02 * s, 0.1, 0.03), (0.08 * s, 0.07, 0.03), (0.095 * s, -0.02, 0.01), (0.08 * s, -0.09, 0.0)], [0.02, 0.026, 0.024, 0.012], 0.006, 4)
        crowned(p, -0.3, 0.1, 5, "leaves")
    elif kind == "c":
        p = goddess(weight=1, elbowR=(-0.29, 1.15, 0.0), handR=(-0.05, 1.08, 0.24), elbowL=(0.28, 1.15, 0.0), handL=(0.06, 1.11, 0.25))
        dressed(p, 53).arm("R", None, ((0.5, 0.3, -0.8), (1, 0.1, 0.1)), 0.9).arm("L", None, ((-0.5, 0.3, -0.8), (-1, 0.1, 0.1)), 0.9)
        # A shawl over both arms; its ends fall to the knees.
        for s in (-1, 1):
            thrown(p.c, [(0.2 * s, 1.45, -0.06), (0.31 * s, 1.24, -0.05), (0.33 * s, 1.0, 0.05), (0.27 * s, 0.75, 0.1), (0.25 * s, 0.52, 0.12)], [(0.12 * s, 1.47, 0.05), (0.27 * s, 1.24, 0.09), (0.22 * s, 1.04, 0.22), (0.14 * s, 0.78, 0.23), (0.13 * s, 0.42, 0.25)], 11 + s, 6, out=(0.5 * s, 0, 1))
        p.c.ball((0.0, 1.13, 0.29), (0.055, 0.035, 0.05), 0.01).line([(0, 1.15, 0.29), (0.012, 1.21, 0.29), (0, 1.27, 0.285)], [0.03, 0.032, 0.006], 0.008, 4)
        crowned(p, 0.1, 0.16, 7, "tower")
    else:
        p = goddess(weight=1, elbowR=(-0.27, 1.14, -0.02), handR=(-0.29, 0.92, 0.17), elbowL=(0.27, 1.13, 0.0), handL=(0.29, 0.88, 0.1))
        dressed(p, 59, 0.05, 0.95).arm("R", None, ((0.2, 1, 0.2), (-0.2, 0, 1)), 0.92).arm("L", None, None, 0.92)
        # A short coat of cloth over the dress, gathered by a cord.
        p.robe(1.2, 0.72, ((0, 0.15), (0.2, 0.15), (0.35, 0.2), (1, 0.245)), ((0, 0.115), (0.2, 0.115), (0.35, 0.155), (1, 0.19)), 61, 23, (0, 0.02, 0.05, 0.055))
        p.c.line([(0.29, 0.86, 0.12), (0.31, 1.05, 0.15), (0.29, 1.24, 0.14)], [0.012, 0.01, 0.006], 0.004, 5)
        for i in range(9):
            y = 0.94 + 0.036 * i
            for s in (-1, 1):
                p.c.line([(0.3, y, 0.145), (0.3 + 0.035 * s, y + 0.03, 0.155), (0.3 + 0.055 * s, y + 0.055, 0.15)], [0.008, 0.0165, 0.004], 0.004, 3)
        crowned(p, 0.0, 0.04, 9, "leaves")
    p.c.block((0, -0.03, 0.02), (0.33, 0.045, 0.27), 0.012).block((0, -0.105, 0.02), (0.38, 0.045, 0.31), 0.003)
    return p.c


def shield(kind):
    """The round shields over the niches, each with a master of the arts in half figure and his name about the rim: a in profile, with a cap and a beard; b with long curls and a brush; c bald, with a full beard and a compass; d young, with a collar and a book. 1.08 across."""
    c, r = Clay((-0.6, -0.6, -0.07), (0.6, 0.6, 0.36), 0.0088), np.random.default_rng(ord(kind))
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.54, np.abs(z) - 0.035 - 0.012 * np.clip((np.hypot(x, y) - 0.5) * 60, 0, 1)), (-0.56, -0.56, -0.05), (0.56, 0.56, 0.07), 0.003)
    # The name: letters as one makes them out from the lawn, strokes and gaps.
    for s in (-1, 1):
        for i in range(8):
            a = s * (0.42 + 0.135 * i) if s > 0 else -(0.42 + 0.135 * (7 - i))
            o, t = V(np.sin(a), np.cos(a), 0), V(np.cos(a), -np.sin(a), 0)
            shape = int(r.integers(4))
            at = lambda u, v: o * (0.445 + 0.05 * v) + t * 0.02 * u + V(0, 0, 0.04)
            lines = [[(-1, 0), (-1, 1)], [(1, 0), (1, 1)], [(-1, 0.5), (1, 0.5)]] if shape == 0 else [[(-1, 0), (0, 1)], [(0, 1), (1, 0)]] if shape == 1 else [[(-1, 0), (-1, 1)], [(-1, 1), (1, 1)], [(-1, 0), (1, 0)]] if shape == 2 else [[(-1, 0), (-1, 1)], [(-1, 1), (1, 0.75)], [(-1, 0.5), (1, 0)]]
            for q in lines:
                c.limb(at(*q[0]), at(*q[1]), 0.0068, 0.0068, 0.002)
    yaw = dict(a=1.25, b=0.65, c=-0.95, d=-1.2)[kind]
    q = Person(elbowR=(-0.32, 1.13, 0.08), handR=(-0.05, 1.17, 0.24), elbowL=(0.31, 1.12, 0.06), handL=(0.12, 1.08, 0.24), head=(0, 1.67, 0.05))
    q.c = c
    size = 1.16
    with c.within(rot(yaw * 0.6), (0.03 * np.sign(yaw), 0.19 - 1.67 * size, -0.02), size):
        q.body(full=1.1).robe(1.44, 0.95, ((0, 0.185), (0.5, 0.18), (1, 0.21)), ((0, 0.125), (0.5, 0.135), (1, 0.15)), 7 + ord(kind), 15, (0, 0.022, 0.03))
        q.arm("R", 1.0, ((0.3, 0.1, -1), (1, 0.4, 0)), 1.1).arm("L", 1.0, ((-0.3, 0.1, -1), (-1, 0.4, 0)), 1.1).cloak(1.5, 0.95, ((0, 2.2), (0.4, 1.8), (1, 1.5)), 5 + ord(kind), 0.1, amp=0.05)
        turn = yaw * 0.4
        if kind == "a":
            q.face(turn, 0.08, beard=1, moustache=True, hair="neck", seed=3, size=1.12)
            with c.within(rot(turn, 0.08), q.j["head"], 1.12):
                c.ball((0, 0.105, -0.02), (0.115, 0.05, 0.12), 0.01).ball((0, 0.08, -0.015), (0.098, 0.03, 0.108), 0.006)
        elif kind == "b":
            q.face(turn, 0.04, moustache="up", hair="long", seed=4, size=1.12)
            c.limb((-0.1, 1.1, 0.25), (0.02, 1.42, 0.2), 0.008, 0.012, 0.003)
        elif kind == "c":
            q.face(turn, 0.1, beard=2, moustache=True, hair=None, seed=6, size=1.12)
            from espana import temples
            temples(q, turn, 0.1, 0.05, 6)
            for s in (-1, 1):
                c.limb((0.02, 1.36, 0.24), (0.02 + 0.07 * s, 1.14, 0.25), 0.011, 0.007, 0.003)
        else:
            q.face(turn, 0.03, hair="curls", seed=8, size=1.12)
            c.hoop((0, 1.5, 0.01), 0.1, 0.028, 0.008)
            c.block((0.08, 1.12, 0.26), (0.085, 0.115, 0.025), 0.004, rot(0.2, 0.2, 0.2))
    # Cut off along the rim, and level behind.
    x, y, z = c.axes[0][:, None, None], c.axes[1][None, :, None], c.axes[2][None, None, :]
    c.d[...] = np.maximum(c.d, np.hypot(x, y) - np.where(z > 0.03, 0.505, 0.54))
    c.d[...] = np.maximum(c.d, -(z + 0.04))
    return c


def homage():
    """The relief over the portico: King Ferdinand under a canopy as protector of the arts, who come before him one after the other, with Minerva, Apollo, Mercury and the river Tagus behind him. 10.5 wide, 2.14 high, from left to right as one looks at it."""
    c, r = Clay((-5.29, -0.03, -0.05), (5.29, 2.16, 0.6), 0.0165), np.random.default_rng(12)
    c.put(lambda x, y, z: np.abs(z + 0.015) - 0.03, (-5.27, 0, -0.045), (5.27, 2.14, 0.02), 0.002)
    ground = lambda x: 0.1 + 0.035 * np.sin(x * 2.3) + 0.02 * np.sin(x * 7.1)
    c.put(lambda x, y, z: np.maximum(y - ground(x) - 0.03 * np.cos(z * 9), z - 0.3 - 0.02 * np.sin(x * 11)) * 0.8, (-5.27, 0, 0), (5.27, 0.22, 0.34), 0.02)

    def of(x, yaw, size=1.06, up=0.0, z=0.03, **joints):
        """Somebody who stands there; the frame to go on in, too."""
        q = Person(**joints)
        q.c = c
        return q, c.within(rot(yaw), (x, ground(x) + up, z), size)

    def woman(x, yaw, seed, face, size=1.06, z=0.03, head="band", dress=1.0, **joints):
        q, here = of(x, yaw, size, 0.0, z, **{**dict(shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.43, 0), head=(0, 1.7, 0.03)), **joints})
        with here:
            dressed(q, seed, 0.03, dress).arm("R", None, ((0.2, 0.2, -1), (1, 0.4, 0)), 0.95).arm("L", None, ((-0.2, 0.2, -1), (-1, 0.4, 0)), 0.95)
            crowned(q, *face, seed, head, 1.04)
        return q

    def torso(q, full=1.05):
        """A bare body, softly modelled: at this height a deep line down the belly would look like a cut."""
        q.body(full=full)
        for s in (-1, 1):
            c.limb(q.j["chest"] + (0.15 * s, -0.02, 0.0), q.j["waist"] + (0.12 * s, 0.02, 0.02), 0.04, 0.034, 0.05)
            c.limb(q.j["waist"] + (0.045 * s, 0.1, 0.085), q.j["waist"] + (0.04 * s, -0.06, 0.09), 0.03, 0.026, 0.04)
        return q

    def man(x, yaw, face, size=1.06, z=0.03, **more):
        joints, looks = {k: v for k, v in more.items() if isinstance(v, tuple)}, {k: v for k, v in more.items() if not isinstance(v, tuple)}
        q, here = of(x, yaw, size, 0.0, z, **joints)
        with here:
            torso(q).leg("R").leg("L").arm("R").arm("L").face(*face, **looks)
        return q

    drape = lambda rows, seed, many=7, deep=0.05, thick=0.02, out=(0, 0, 1): cloth(c, rows, thick, deep, many, seed, 0.02, 0.0, out, 0.55, 0.06)

    def wrap(x, half, top, hem, seed, slant=0.0, flare=1.25, bulge=0.25, many=8):
        """A cloak wound about the hips of somebody who stands there: it goes round the body on both sides."""
        rows = []
        for t in np.linspace(0, 1, 7):
            a = (t - 0.5) * np.pi * 1.08
            at = lambda w, y, k: (x + np.sin(a) * half * w, y, 0.0 + np.cos(a) * bulge * k)
            rows.append([at(0.8, top + 0.05 - slant * (t - 0.5), 0.72), at(1.0, top - 0.04 - slant * (t - 0.5), 1.02), at(0.5 + flare / 2, (top + hem) / 2 - slant * (t - 0.5) * 0.8, 1.08), at(flare, hem + slant * (t - 0.5) * 0.6 + 0.03 * np.sin(t * 9 + seed), 1.02)])
        cloth(c, rows, 0.02, 0.05, many, seed, 0.03, 0.0, (0, 0, 1), 0.6, 0.05)
    # A woman with a compass at the left end.
    woman(-4.86, 0.25, 71, (0.3, -0.05), elbowR=(-0.27, 1.13, 0.0), handR=(-0.2, 0.88, 0.14), elbowL=(0.26, 1.15, 0.0), handL=(0.1, 0.98, 0.2))

    def sits(x, yaw, up, size, z=0.02, **joints):
        q = seated(**joints)
        q.c = c
        return q, c.within(rot(yaw), (x, ground(x) + up, z), size)
    # Saturn with wings, bearded, on a rock; a scythe behind him.
    c.ball((-4.0, 0.42, 0.04), (0.42, 0.34, 0.22), 0.05)
    q, here = sits(-3.92, -1.0, 0.18, 1.1, kneeR=(-0.13, 0.56, 0.44), footR=(-0.18, 0.05, 0.5), kneeL=(0.14, 0.62, 0.42), footL=(0.12, 0.1, 0.62), elbowR=(-0.3, 0.86, 0.14), handR=(-0.16, 0.78, 0.4), elbowL=(0.3, 0.84, 0.12), handL=(0.12, 0.8, 0.42), head=(0, 1.26, 0.06))
    with here:
        torso(q, 1.1).leg("R", thick=1.1).leg("L", thick=1.1).arm("R", thick=1.1).arm("L", thick=1.1).face(0.1, 0.12, beard=2, moustache=True, hair="neck", seed=5, size=1.08)
    drape([[(-4.12 + 0.62 * t, 0.83 + 0.1 * np.sin(t * 3), 0.16 + 0.1 * np.sin(t * 3.1)), (-4.16 + 0.68 * t, 0.7 + 0.03 * np.sin(t * 3), 0.3), (-4.12 + 0.72 * t, 0.46 - 0.06 * np.sin(t * 7), 0.32), (-4.05 + 0.7 * t, 0.26 + 0.09 * np.sin(t * 5 + 1), 0.28)] for t in np.linspace(0, 1, 7)], 3, 8)
    for i in range(7):
        a = -0.1 + 0.2 * i
        c.line([(-3.62, 1.36 + 0.02 * i, 0.06), (-3.62 + 0.36 * np.cos(a), 1.36 + 0.36 * np.sin(a), 0.05), (-3.62 + (0.62 - 0.02 * i) * np.cos(a * 0.7), 1.3 + (0.62 - 0.02 * i) * np.sin(a * 0.7), 0.02)], [0.05, 0.05, 0.018], 0.014, 5)
    c.limb((-3.95, 1.3, 0.05), (-3.5, 2.03, 0.05), 0.022, 0.022, 0.006).line([(-3.52, 2.0, 0.05), (-3.35, 1.86, 0.05), (-3.28, 1.68, 0.04)], [0.03, 0.032, 0.012], 0.006, 5)
    # A wheel at his foot.
    c.hoop((-4.16, 0.22, 0.32), 0.12, 0.022, 0.006, rot(0, np.pi / 2)).ball((-4.16, 0.22, 0.32), 0.035, 0.006)
    for a in np.arange(4) / 4 * np.pi:
        c.limb((-4.16 - 0.11 * np.cos(a), 0.22 - 0.11 * np.sin(a), 0.32), (-4.16 + 0.11 * np.cos(a), 0.22 + 0.11 * np.sin(a), 0.32), 0.011, 0.011, 0.004)
    # History, who sits and writes in a book on his shoulder.
    c.ball((-2.72, 0.4, 0.04), (0.34, 0.34, 0.2), 0.05)
    q, here = sits(-2.78, -1.25, 0.16, 1.08, -0.02, kneeR=(-0.15, 0.56, 0.44), kneeL=(0.13, 0.62, 0.42), elbowR=(-0.27, 0.86, 0.1), handR=(-0.16, 0.92, 0.38), elbowL=(0.28, 0.88, 0.14), handL=(0.1, 0.98, 0.4), head=(0, 1.29, 0.03))
    with here:
        q.body(full=0.95)
        skirt(q, 0.0, 9, 1.05)
        bodice(q, 5, 0.03, 1.08)
        q.arm("R", None, None, 0.95).arm("L", None, ((-0.3, 0.6, 0.3), (-0.4, 0.2, 1)), 0.95)
        crowned(q, 0.3, 0.0, 14, "band", 1.05)
    c.block((-3.27, 1.22, 0.2), (0.17, 0.22, 0.03), 0.006, rot(0.1, 0.1, 0.45))
    # Books and tools between them.
    for x, w, t in ((-3.55, 0.2, 0.05), (-3.15, 0.24, -0.08), (-2.75, 0.2, 0.1)):
        c.block((x, 0.22, 0.26), (w, 0.045, 0.1), 0.006, rot(t, 0, t))
    # Architecture with her ruler, Astronomy lifts a globe behind.
    woman(-2.28, 0.15, 75, (-0.25, 0.28), 1.03, elbowR=(-0.29, 1.16, 0.06), handR=(-0.04, 1.06, 0.25), elbowL=(0.34, 1.12, 0.04), handL=(0.5, 0.92, 0.16))
    with c.within(rot(0.1, 0, -0.5), (-1.95, 0.98, 0.24)):
        c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(np.hypot(x, y) - 0.25) - 0.022, -x - 0.02), np.abs(z) - 0.02), (-0.05, -0.28, -0.03), (0.28, 0.28, 0.03), 0.006).limb((0, -0.27, 0), (0, 0.27, 0), 0.02, 0.02, 0.006)
    wrap(-2.28, 0.3, 1.1, 0.34, 9, 0.12)
    c.line([(-1.95, 1.4, 0.05), (-1.78, 1.52, 0.09), (-1.66, 1.72, 0.1)], [0.05, 0.05, 0.036], 0.01, 4).ball((-1.6, 1.83, 0.12), 0.13, 0.008).ball((-1.65, 1.72, 0.14), (0.06, 0.05, 0.05), 0.01)
    c.hoop((-1.6, 1.83, 0.12), 0.13, 0.012, 0.004, rot(0, 1.0))
    # Sculpture as a child that sits by a great bearded head.
    boy(c, r, (-1.72, -0.18, 0.12), 0.4, dict(kneeR=V(-0.26, 0.62, 0.26), footR=V(-0.12, 0.5, 0.42), kneeL=V(0.22, 0.72, 0.3), footL=V(0.42, 0.5, 0.36), elbowR=V(-0.28, 0.9, 0.06), handR=V(-0.2, 0.72, 0.24), elbowL=V(0.27, 0.88, 0.12), handL=V(0.12, 0.8, 0.28)), (-0.6, -0.3), 0.72)
    from palaces import curls, features
    features(c, (-1.12, 0.66, 0.16), 0.52, rot(0.15, 0.05))
    for a in np.linspace(-1.9, 1.9, 17):
        o = V(np.sin(a), np.cos(a), 0)
        side = V(np.cos(a), -np.sin(a), 0)
        m = V(-1.12, 0.7, 0.16)
        c.line([m + o * 0.17 + (0, 0, 0.1), m + o * 0.24 + side * 0.03 + (0, 0, 0.08), m + o * 0.27 - side * 0.03 + (0, 0, 0.03), m + o * 0.23 - side * 0.05], [0.035, 0.042, 0.036, 0.015], 0.008, 4)
    for x in np.linspace(-0.15, 0.15, 7):
        c.line([(-1.12 + x, 0.55, 0.3 - abs(x)), (-1.12 + x * 1.3, 0.42, 0.33 - abs(x) * 0.8), (-1.12 + x * 1.1, 0.29 + abs(x) * 0.4, 0.27 - abs(x) * 0.5)], [0.036, 0.044, 0.016], 0.008, 5)
    # Painting stands in the middle, her cloak in the wind, and rests a hand on a child with a palette.
    woman(-0.62, 0.0, 79, (0.95, 0.0), 1.05, z=0.05, elbowR=(-0.33, 1.2, -0.02), handR=(-0.46, 1.02, 0.08), elbowL=(0.33, 1.14, 0.0), handL=(0.46, 0.92, 0.12))
    drape([[(-0.72 - 0.05 * t, 1.62 - 0.1 * t, 0.1), (-1.02 - 0.1 * t, 1.5 - 0.12 * t, 0.12), (-1.3 - 0.06 * t, 1.56 - 0.3 * t, 0.08)] for t in np.linspace(0, 1, 4)], 11, 5)
    wrap(-0.62, 0.27, 1.12, 0.52, 12, -0.16, 1.2, 0.28)
    boy(c, r, (-0.1, ground(-0.1) - 0.02, 0.1), 0.15, dict(elbowR=V(-0.28, 0.88, 0.08), handR=V(-0.1, 0.78, 0.22), elbowL=V(0.27, 0.86, 0.06), handL=V(0.24, 0.72, 0.24)), (-0.35, -0.3), 0.7)
    with c.within(rot(0.1, -0.1, 0.2), (0.12, 0.66, 0.3)):
        c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.14) ** 2 + (y / 0.2) ** 2) * 0.16 - 0.16, np.abs(z) - 0.018), (-0.16, -0.21, -0.03), (0.16, 0.21, 0.03), 0.006)
        for i in range(5):
            c.ball((0.06 * np.cos(i * 1.1), 0.12 * np.sin(i * 1.1 - 1.2), 0.02), 0.024, 0.004)
    # Two more of the arts: one stands and looks back, one kneels before the king.
    woman(0.48, 0.1, 83, (-0.9, -0.05), 1.01, z=0.0, elbowR=(-0.28, 1.14, 0.02), handR=(-0.2, 0.9, 0.18), elbowL=(0.27, 1.15, 0.0), handL=(0.1, 1.05, 0.2), head="band")
    q, here = of(1.12, 1.05, 1.08, -0.42, 0.06, kneeR=(-0.11, 0.5, 0.14), kneeL=(0.13, 0.62, 0.34), footL=(0.13, 0.5, 0.42), elbowR=(-0.27, 1.12, 0.08), handR=(-0.16, 0.96, 0.32), elbowL=(0.27, 1.1, 0.12), handL=(0.14, 0.9, 0.42), head=(0, 1.69, 0.06))
    with here:
        dressed(q, 85, 0.45, 1.1).arm("R", None, ((0, 1, 0), (0.2, 0, 1)), 0.95).arm("L", None, ((0, 1, 0), (-0.2, 0, 1)), 0.95)
        crowned(q, 0.0, -0.05, 21, "leaves", 1.04)
    drape([[(0.62 + 0.32 * t, 0.7 - 0.08 * t, 0.2), (0.6 + 0.36 * t, 0.45, 0.28), (0.45 + 0.5 * t, 0.2, 0.3)] for t in np.linspace(0, 1, 4)], 14, 6)
    # The canopy: festoons with a fringe between two gathered curtains.
    for k in range(6):
        t = k / 5
        c.line([(1.12 + 0.12 * k, 2.1, 0.01), (1.55 + 0.1 * k, 1.62 + 0.09 * k, 0.04), (2.1, 1.5 + 0.12 * k, 0.045), (2.85 - 0.1 * k, 1.62 + 0.09 * k, 0.03), (3.3 - 0.12 * k, 2.1, 0.01)], [0.03, 0.045, 0.045, 0.045, 0.03], 0.016, 8)
    for a, b in ((-1, 1.16), (1, 3.24)):
        drape([[(b + 0.1 * t * a, 2.1, 0.04), (b + 0.12 * t * a, 1.8, 0.08), (b + 0.05 * a + 0.16 * t * a, 1.42, 0.08)] for t in np.linspace(-0.6, 1, 4)], 20 + a, 5, 0.05)
    # The king on his throne: a hat with plumes, a mantle of ermine, a hand held out; his foot on a stool.
    c.block((2.62, 0.75, 0.0), (0.3, 0.62, 0.12), 0.01).block((1.98, 0.22, 0.24), (0.3, 0.08, 0.12), 0.006).block((1.98, 0.24, 0.36), (0.2, 0.035, 0.03), 0.004, cut=True)
    q, here = sits(2.42, -1.2, 0.14, 1.12, 0.08, kneeR=(-0.14, 0.56, 0.44), footR=(-0.14, 0.06, 0.6), kneeL=(0.14, 0.56, 0.42), footL=(0.14, 0.08, 0.34), elbowR=(-0.16, 0.92, 0.26), handR=(0.02, 1.0, 0.56), elbowL=(0.3, 0.8, 0.06), handL=(0.2, 0.7, 0.3), head=(0.03, 1.27, 0.07))
    with here:
        q.body(full=1.15).leg("R", thick=1.1).leg("L", thick=1.1)
        q.robe(1.08, 0.5, ((0, 0.19), (0.5, 0.18), (1, 0.26)), ((0, 0.14), (0.5, 0.145), (1, 0.22)), 31, 11, (0, 0.015, 0.03))
        for s in ("R", "L"):
            h, k = q.j["hip" + s], q.j["knee" + s]
            c.line([h, (h + k) / 2 + (0, 0.02, 0), k * 0.92 + h * 0.08], [0.15, 0.14, 0.115], 0.03)
        q.arm("R", 1.0, ((0, -1, 0.2), (0.2, 0.1, 1)), 1.1).arm("L", 1.0, None, 1.1)
        q.cloak(1.1, 0.1, ((0, 2.5), (0.2, 2.2), (0.6, 1.8), (1, 1.6)), 33, 0.0, wide=((0, 0.12), (0.1, 0.24), (0.3, 0.33), (1, 0.4)), deep=((0, 0.12), (0.1, 0.17), (0.3, 0.24), (1, 0.32)), amp=0.06, thick=0.022)
        # Ermine about the shoulders: rows of tails.
        for i in range(40):
            a, y = r.uniform(-2.2, 2.2), r.uniform(0.82, 1.04)
            w = np.interp(y, (0.8, 1.05), (0.33, 0.2))
            c.ball((np.sin(a) * w, y, np.cos(a) * w * 0.78), (0.012, 0.026, 0.014), 0.004)
        c.hoop((0, 1.1, 0.01), 0.1, 0.04, 0.01)
        q.face(0.0, 0.0, moustache=False, hair="short", seed=8, size=1.12)
        with c.within(rot(0, -0.08), q.j["head"], 1.12):
            c.ball((0, 0.1, -0.01), (0.16, 0.024, 0.165), 0.008).ball((0, 0.15, -0.02), (0.1, 0.08, 0.105), 0.01)
            for i in range(6):
                a = -0.9 + 0.36 * i
                c.line([(0.04 * np.sin(a), 0.16, 0.05), (0.09 * np.sin(a), 0.28 + 0.02 * np.cos(a), 0.03 * np.cos(a) + 0.02), (0.15 * np.sin(a), 0.32, 0.06), (0.17 * np.sin(a), 0.27, 0.09)], [0.026, 0.04, 0.036, 0.014], 0.008, 5)
    # A lion lies at his feet with a paw on a globe.
    with c.within(None, (0, 0, 0)):
        c.line([(2.75, 0.36, 0.24), (3.15, 0.33, 0.2), (3.55, 0.3, 0.2), (3.75, 0.26, 0.18)], [0.16, 0.155, 0.17, 0.12], 0.04, 5)
        c.line([(3.55, 0.24, 0.3), (3.3, 0.17, 0.36), (3.05, 0.15, 0.36)], [0.1, 0.07, 0.05], 0.02, 4).line([(2.75, 0.28, 0.34), (2.55, 0.18, 0.4), (2.36, 0.24, 0.41)], [0.08, 0.06, 0.055], 0.02, 4).line([(3.78, 0.26, 0.2), (3.95, 0.2, 0.28), (4.0, 0.32, 0.27)], [0.03, 0.026, 0.035], 0.01, 5)
        features(c, (2.52, 0.52, 0.3), 0.3, rot(-0.35, 0.08))
        c.ball((2.48, 0.46, 0.42), (0.07, 0.055, 0.07), 0.03).ball((2.47, 0.49, 0.49), (0.03, 0.02, 0.02), 0.01)
        for i in range(34):
            a, q_ = i * 2.4, 0.12 + 0.12 * ((i * 0.618) % 1)
            o = V(np.cos(a), np.sin(a), 0)
            c.line([V(2.6, 0.52, 0.26) + o * q_ * 0.8, V(2.62, 0.51, 0.27) + o * (q_ + 0.06), V(2.65, 0.47, 0.22) + o * (q_ + 0.11)], [0.03, 0.036, 0.012], 0.008, 4)
        c.ball((2.33, 0.14, 0.4), 0.11, 0.006)
    # Minerva with helmet, spear and the head of Medusa on her breast.
    woman(3.32, 0.1, 89, (-0.75, 0.0), 1.0, z=0.02, dress=1.05, elbowR=(-0.3, 1.2, 0.03), handR=(-0.4, 1.42, 0.12), elbowL=(0.27, 1.14, 0.0), handL=(0.05, 1.05, 0.22))
    c.limb((2.86, 0.3, 0.16), (2.9, 2.0, 0.14), 0.02, 0.02, 0.006).line([(2.9, 1.96, 0.14), (2.9, 2.03, 0.14), (2.9, 2.12, 0.14)], [0.02, 0.042, 0.004], 0.004, 3)
    with c.within(rot(-0.65), (3.3, 1.83, 0.07), 1.05):
        c.ball((0, 0.045, -0.02), (0.112, 0.105, 0.125), 0.01).line([(0, 0.05, 0.13), (0, 0.17, 0.05), (0, 0.17, -0.1), (0, 0.02, -0.2)], [0.02, 0.04, 0.045, 0.03], 0.008, 6)
    wrap(3.32, 0.3, 1.1, 0.5, 25, 0.16)
    # Apollo leans on her with his lyre, Mercury behind with the staff of snakes.
    man(4.2, -0.1, (-0.4, 0.08), 1.06, 0.05, hair="curls", seed=3, elbowR=(-0.32, 1.2, 0.02), handR=(-0.42, 1.36, 0.06), elbowL=(0.29, 1.14, 0.02), handL=(0.3, 0.92, 0.12))
    wrap(4.2, 0.23, 0.98, 0.5, 27, -0.2, 1.15, 0.2, 6)
    for s in (-1, 1):
        c.line([(4.56 + 0.04 * s, 1.08, 0.2), (4.56 + 0.14 * s, 1.22, 0.2), (4.56 + 0.08 * s, 1.4, 0.18), (4.56 + 0.15 * s, 1.54, 0.16)], [0.03, 0.03, 0.024, 0.026], 0.008, 5)
    c.ball((4.56, 1.1, 0.2), (0.1, 0.06, 0.04), 0.01).limb((4.43, 1.46, 0.17), (4.69, 1.46, 0.17), 0.016, 0.016, 0.004)
    man(4.86, -0.3, (-0.5, 0.0), 1.0, -0.02, hair="short", seed=11, elbowR=(-0.31, 1.24, 0.05), handR=(-0.36, 1.46, 0.1), elbowL=(0.26, 1.2, 0.02), handL=(0.2, 1.36, 0.14))
    with c.within(rot(-0.7), (4.8, 1.86, 0.06)):
        c.ball((0, 0.02, -0.01), (0.13, 0.03, 0.14), 0.006).ball((0, 0.06, -0.01), (0.09, 0.06, 0.1), 0.008)
        for s in (-1, 1):
            for i in range(3):
                c.line([(0.09 * s, 0.05, 0), ((0.14 + 0.02 * i) * s, 0.13 - 0.02 * i, -0.02), ((0.17 + 0.03 * i) * s, 0.2 - 0.05 * i, -0.05)], [0.02, 0.022, 0.008], 0.006, 4)
    c.limb((5.02, 1.3, 0.1), (5.08, 1.98, 0.08), 0.014, 0.014, 0.004)
    for s in (-1, 1):
        c.line([(5.05 + 0.07 * s * np.sin(t * 6), 1.55 + 0.4 * t, 0.09 + 0.02 * np.cos(t * 6)) for t in np.linspace(0, 1, 10)], 0.018, 0.004, 3)
    # The river Tagus: an old man who lies with a long beard, a fish beside him.
    q = Person(head=(0, 1.62, 0.02), elbowR=(-0.33, 1.2, 0.14), handR=(-0.24, 0.96, 0.24), elbowL=(0.3, 1.2, 0.02), handL=(0.34, 0.98, 0.16))
    q.c = c
    with c.within(rot(0.0, 0.0, 0.72), (3.79, -0.33, 0.17)):
        torso(q, 1.12).arm("R", thick=1.12).arm("L", thick=1.12)
    q = Person(hipR=(-0.1, 0.93, 0.02), hipL=(0.1, 0.93, 0.04), kneeR=(-0.3, 0.56, 0.1), footR=(-0.02, 0.24, 0.12), kneeL=(0.08, 0.5, 0.14), footL=(0.1, 0.08, 0.12))
    q.c = c
    with c.within(rot(0.0, 0.0, 1.46), (3.5, 0.27, 0.17)):
        q.leg("R", thick=1.12).leg("L", thick=1.12)
    c.ball((4.62, 0.3, 0.06), (0.5, 0.16, 0.2), 0.05)
    with c.within(rot(-0.35, 0.05), (4.86, 0.94, 0.22)):
        q2 = Person(head=(0, 0, 0))
        q2.c = c
        q2.face(0.0, 0.0, 0.0, beard=2, moustache=True, hair="long", seed=13, size=1.28)
        for x in np.linspace(-0.07, 0.07, 6):
            c.line([(x, -0.1, 0.09 - abs(x) * 0.5), (x * 1.6 + 0.012, -0.22, 0.1 - abs(x) * 0.4), (x * 1.2 - 0.01, -0.36 + abs(x), 0.09)], [0.026, 0.03, 0.01], 0.006, 5)
    drape([[(3.96 + 0.62 * t, 0.42 + 0.2 * t + 0.06 * np.sin(t * 3), 0.24), (3.98 + 0.64 * t, 0.36 + 0.13 * t, 0.36), (3.9 + 0.72 * t, 0.22 + 0.05 * np.sin(t * 6), 0.38), (3.86 + 0.78 * t, 0.1 + 0.03 * np.sin(t * 9), 0.36)] for t in np.linspace(0, 1, 7)], 29, 7, 0.045)
    c.line([(4.35, 0.2, 0.3), (4.75, 0.24, 0.34), (5.12, 0.28, 0.32)], [0.05, 0.12, 0.045], 0.03, 5).ball((5.0, 0.32, 0.39), 0.022, 0.004).line([(4.62, 0.3, 0.38), (4.7, 0.42, 0.36), (4.62, 0.46, 0.34)], [0.03, 0.03, 0.01], 0.01, 4).limb((5.08, 0.27, 0.36), (5.2, 0.26, 0.36), 0.01, 0.01, 0.01, cut=True)
    # Level behind, and nothing beyond the frame.
    x, y, z = c.axes[0][:, None, None], c.axes[1][None, :, None], c.axes[2][None, None, :]
    c.d[...] = np.maximum(np.maximum(c.d, -(z + 0.04)), np.maximum(np.abs(x) - 5.265, np.maximum(y - 2.13, -y)))
    return c


def breeches(p, full=1.0, seed=1):
    """Wide breeches, tied under the knee."""
    c, r = p.c, np.random.default_rng(seed)
    for side in ("R", "L"):
        h, k, f = p.j["hip" + side], p.j["knee" + side], p.j["foot" + side]
        c.line([h, (h + k) / 2 + (0, 0, 0.02), k + (h - k) * 0.12, k + (f - k) * 0.12], np.array([0.135, 0.142, 0.115, 0.08]) * full, 0.03, 5)
        way = (k - h) / np.linalg.norm(k - h)
        across = np.cross(way, (0, 0.6, 0.8))
        across /= np.linalg.norm(across)
        up = np.cross(across, way)
        for i in range(10):
            a = i / 10 * TURN + r.uniform(-0.2, 0.2)
            o = (across * np.cos(a) + up * np.sin(a)) * full
            c.line([h * 0.75 + k * 0.25 + o * 0.12, (h + k) / 2 + o * 0.142, h * 0.12 + k * 0.88 + o * 0.117, k + (f - k) * 0.12 + o * 0.072], [0.01, 0.022, 0.024, 0.008], 0.014, 5)
        q = k + (f - k) * 0.15
        c.limb(q - (0, 0.012, 0), q + (0, 0.012, 0), 0.078, 0.078, 0.008)
        # A shoe with a bow.
        toe = f + rot(0.3 if side == "L" else -0.3) @ V(0, -0.035, 0.09)
        c.ball(toe, (0.05, 0.03, 0.09), 0.02)
        for s in (-1, 1):
            c.ball(f + (0.028 * s, 0.018, 0.058), (0.03, 0.014, 0.018), 0.006, rot(0, 0, 0.4 * s))
    return p


def doublet(p, top, hem, seed, skirts=0.12, full=1.0):
    """A close jacket with buttons down the front, a belt and short skirts below it."""
    c, w = p.c, p.j["waist"]
    p.robe(top, w[1] - 0.03, ((0, 0.17 * full), (0.4, 0.178 * full), (1, 0.152 * full)), ((0, 0.12 * full), (0.4, 0.135 * full), (1, 0.12 * full)), seed, 9, (0.0, 0.006, 0.01))
    p.robe(w[1] - 0.02, hem, ((0, 0.155 * full), (1, 0.19 * full + skirts * 0.2)), ((0, 0.124 * full), (1, 0.155 * full + skirts * 0.2)), seed + 1, 15, (0.0, 0.02))
    c.hoop((w[0], w[1] - 0.02, 0.004), 0.153 * full, 0.017, 0.006, None, 0.81)
    n = p.j["neck"]
    for i in range(9):
        t = i / 8
        c.ball((n[0] * (1 - t) + w[0] * t, top - 0.07 - t * (top - w[1] - 0.09), 0.128 * full + 0.012 * np.sin(t * 3)), 0.0095, 0.003)
    return p


def collar(p, wide=0.17, deep=0.13, low=0.03):
    """A flat collar of linen that lies on the shoulders."""
    n = p.j["neck"] + V(0, 0.03, 0.0)

    def f(x, y, z):
        rho = np.sqrt((x / wide) ** 2 + (z / deep) ** 2)
        side = (x / wide) ** 2 / np.maximum(rho ** 2, 1e-6)
        fall = np.clip((rho - 0.42) / 0.58, 0, 2) ** 1.2 * (low * side + 2.7 * low * (1 - side))
        # Two points in front.
        end = 1 + 0.12 * np.clip(z / deep, 0, 1) * np.abs(np.sin(np.arctan2(x, z) * 2)) - 0.3 * np.clip(1 - np.abs(x) / 0.03, 0, 1) * (z > 0)
        return np.maximum(np.abs(y + fall) - 0.011, (rho - end) * deep) * 0.55
    with p.c.within(None, n):
        p.c.put(f, (-wide - 0.03, -0.17, -deep - 0.02), (wide + 0.03, 0.05, deep + 0.05), 0.006)
    return p


def velazquez():
    """Velázquez in bronze sits in his armchair before the great door: a brush in the hand on his knee, the palette on the other arm, the cape thrown back over the chair."""
    p = seated(low=(-0.86, -0.08, -0.62), high=(0.86, 1.52, 0.98), kneeR=(-0.17, 0.57, 0.5), footR=(-0.2, 0.09, 0.72), kneeL=(0.16, 0.56, 0.44), footL=(0.19, 0.09, 0.36), elbowR=(-0.33, 0.83, 0.08), handR=(-0.21, 0.695, 0.39), elbowL=(0.35, 0.8, 0.08), handL=(0.26, 0.76, 0.38), head=(0.0, 1.27, 0.05))
    c = p.c
    # The chair: square posts, arms that end in a scroll, a back of leather with nails.
    for s in (-1, 1):
        for z in (-0.24, 0.36):
            c.block((0.33 * s, 0.32 if z > 0 else 0.55, z), (0.03, 0.34 if z > 0 else 0.6, 0.03), 0.004)
        c.block((0.33 * s, 0.68, 0.08), (0.038, 0.022, 0.34), 0.006).block((0.33 * s, 0.12, 0.06), (0.022, 0.028, 0.3), 0.004)
        c.limb((0.29 * s, 0.665, 0.42), (0.37 * s, 0.665, 0.42), 0.036, 0.036, 0.006).ball((0.33 * s, 1.18, -0.24), (0.034, 0.05, 0.034), 0.006)
    c.block((0, 0.42, 0.06), (0.33, 0.035, 0.31), 0.006).block((0, 0.93, -0.24), (0.31, 0.19, 0.018), 0.004).block((0, 0.24, 0.37), (0.3, 0.06, 0.014), 0.004)
    p.body(full=1.1).leg("R", thick=1.12).leg("L", thick=1.12)
    breeches(p, 1.0, 3)
    doublet(p, 1.075, 0.55, 5, 0.1, 1.12)
    p.arm("R", 0.8, ((0, -1, -0.1), (0.1, -0.35, 1)), 1.12).arm("L", 0.8, ((0, 0.6, -1), (-0.6, 0.2, 0.6)), 1.12)
    # Wings at the shoulders, cuffs, the collar.
    for s, side in ((-1, "R"), (1, "L")):
        sh, el, ha = p.j["shoulder" + side], p.j["elbow" + side], p.j["hand" + side]
        c.line([sh + (-0.05 * s, 0.035, 0.07), sh + (0.055 * s, 0.025, 0.0), sh + (-0.05 * s, 0.035, -0.07)], [0.02, 0.034, 0.02], 0.012, 5)
        w = ha + (el - ha) / np.linalg.norm(el - ha) * 0.08
        c.limb(w, w + (el - ha) * 0.12, 0.05, 0.062, 0.008)
    collar(p, 0.2, 0.185, 0.042)
    p.face(-0.08, 0.03, moustache="up", hair="curls", seed=14, size=1.1)
    with c.within(rot(-0.08, 0.03), p.j["head"], 1.1):
        # Hair that stands out to both sides.
        r = np.random.default_rng(4)
        for s in (-1, 1):
            c.ball((0.088 * s, -0.01, -0.02), (0.042, 0.095, 0.07), 0.03)
            for i in range(26):
                a, y = r.uniform(0.85, 2.6), r.uniform(-0.085, 0.08)
                o = V(np.sin(a) * s, 0, np.cos(a))
                w = 0.1 + 0.022 * np.cos((y + 0.01) * 13)
                c.line([o * w + (0, y + 0.034, -0.012), o * (w + 0.014) + (0.004 * s, y + 0.012, -0.004), o * (w + 0.008) + (0, y - 0.016, -0.02), o * (w + 0.014) + (0, y - 0.034, -0.012)], [0.01, 0.018, 0.017, 0.007], 0.01, 4)
        c.line([(0, -0.082, 0.085), (0, -0.115, 0.085)], [0.011, 0.004], 0.006, 2)
    # Brushes to his right, the palette with its thumb hole to his left.
    c.limb((-0.12, 0.72, 0.42), (-0.62, 0.65, 0.45), 0.009, 0.006, 0.003).limb((-0.62, 0.65, 0.45), (-0.69, 0.64, 0.455), 0.0125, 0.005, 0.003).limb((-0.14, 0.7, 0.44), (-0.2, 0.45, 0.62), 0.008, 0.006, 0.003)
    with c.within(rot(0.25, 0.12, -0.14), (0.46, 0.8, 0.36)):
        c.put(lambda x, y, z: np.maximum(np.sqrt((x / 0.29) ** 2 + ((z + 0.04 * np.cos(x * 9)) / 0.18) ** 2) * 0.18 - 0.18, np.abs(y) - 0.0125) * 0.8, (-0.3, -0.03, -0.24), (0.3, 0.03, 0.24), 0.004)
        c.ball((-0.17, 0, 0.02), (0.026, 0.05, 0.02), 0.003, cut=True)
        for i in range(8):
            a = 0.5 + i * 0.32
            c.ball((0.21 * np.cos(a) + 0.02, 0.014, 0.1 * np.sin(a) - 0.02), (0.022, 0.01, 0.018), 0.004)
    # The cape: over the shoulders and the back of the chair, down on his left to the ground.
    p.cloak(1.08, 0.36, ((0, 2.1), (0.12, 1.7), (0.5, 1.35), (1, 1.15)), 7, 0.0, wide=((0, 0.12), (0.06, 0.2), (0.2, 0.29), (0.5, 0.37), (1, 0.41)), deep=((0, 0.1), (0.06, 0.14), (0.2, 0.2), (0.5, 0.29), (1, 0.31)), amp=0.05, thick=0.017)
    cloth(c, [[(0.18 + 0.03 * i, 1.09 - 0.012 * i, 0.09 - 0.07 * i), (0.33 + 0.012 * i, 0.96, 0.1 - 0.08 * i), (0.42, 0.68, 0.06 - 0.085 * i), (0.44, 0.38, 0.04 - 0.08 * i), (0.43, 0.12 + 0.03 * i, 0.05 - 0.08 * i)] for i in range(5)], 0.016, 0.05, 6, 5, 0.016, 0.1, (1, 0.2, 0.2), 0.6, 0.05)
    # Books and a folder lean at his right.
    c.block((-0.45, 0.13, 0.36), (0.05, 0.16, 0.2), 0.004, rot(0.15, 0, 0.16)).block((-0.4, 0.06, 0.42), (0.13, 0.04, 0.15), 0.004, rot(-0.2)).block((-0.41, 0.13, 0.42), (0.11, 0.03, 0.13), 0.004, rot(0.25))
    c.block((0, -0.035, 0.13), (0.62, 0.05, 0.74), 0.01).block((0, -0.075, 0.13), (0.66, 0.02, 0.78), 0.004)
    return c


def goya():
    """Goya in bronze: an old man with a frown in a long open greatcoat, the tall hat held against his side, a cane behind his back."""
    p = Person(low=(-0.6, -0.1, -0.52), high=(0.66, 2.0, 0.5), weight=1, kneeR=(-0.13, 0.52, 0.14), footR=(-0.15, 0.08, 0.13), footL=(0.13, 0.08, -0.05), elbowR=(-0.36, 1.18, -0.13), handR=(-0.18, 0.99, -0.27), elbowL=(0.37, 1.16, 0.0), handL=(0.17, 1.17, 0.24), head=(-0.01, 1.665, 0.055), neck=(0.0, 1.5, 0.015))
    c = p.c
    p.body(full=1.22).leg("R", 0.3, thick=1.2).leg("L", 0.3, thick=1.2)
    # Trousers in creases, a waistcoat with buttons.
    for side in ("R", "L"):
        h, k = p.j["hip" + side], p.j["knee" + side]
        c.line([h, h * 0.45 + k * 0.55, k + (0, -0.05, 0)], [0.13, 0.112, 0.08], 0.03)
        for i in range(8):
            q = h * (0.95 - i * 0.12) + k * (0.05 + i * 0.12)
            c.line([q + (-0.1, 0.03, 0.05), q + (0.0, 0.0, 0.112 - 0.003 * i), q + (0.095, 0.035, 0.05)], [0.006, 0.011, 0.006], 0.014, 4)
    p.robe(1.47, 0.99, ((0, 0.15), (0.4, 0.19), (0.75, 0.185), (1, 0.18)), ((0, 0.12), (0.4, 0.15), (0.75, 0.16), (1, 0.15)), 9, 9, (0.0, 0.004, 0.012))
    for i in range(8):
        c.limb((-0.12, 1.36 - 0.045 * i, 0.12), (0.12, 1.345 - 0.045 * i, 0.12), 0.012, 0.012, 0.02)
        for s in (-1, 1):
            c.ball((0.028 * s - 0.01, 1.375 - 0.045 * i, 0.158 + 0.01 * np.sin(i * 0.45)), 0.0125, 0.003)
    # The greatcoat: close at the waist, wide below, open in front down to the calves.
    p.cloak(1.53, 0.27, ((0, 2.75), (0.06, 2.55), (0.3, 2.45), (0.55, 2.5), (0.8, 2.58), (1, 2.62)), 21, -0.05, wide=((0, 0.085), (0.05, 0.17), (0.1, 0.232), (0.22, 0.245), (0.36, 0.222), (0.6, 0.27), (1, 0.34)), deep=((0, 0.1), (0.05, 0.12), (0.1, 0.15), (0.22, 0.178), (0.36, 0.165), (0.6, 0.215), (1, 0.28)), amp=0.045, thick=0.021, many=15)
    p.arm("R", 0.85, ((0, 0.3, 1), (0.8, -0.5, 0)), 1.2).arm("L", 0.85, ((-0.3, 0.5, -0.6), (-1, 0.1, 0.25)), 1.2)
    # Lapels that stand away from the breast, a high collar, the pocket flaps.
    for s in (-1, 1):
        cloth(c, [[(0.075 * s, 1.545, 0.075), (0.1 * s, 1.46, 0.145), (0.09 * s, 1.34, 0.19), (0.075 * s, 1.17, 0.2)], [(0.12 * s, 1.545, 0.05), (0.17 * s, 1.44, 0.14), (0.185 * s, 1.36, 0.185), (0.09 * s, 1.17, 0.205)]], 0.013, 0.012, 2, 5, 0.012)
        c.block((0.247 * s, 0.93, 0.02), (0.014, 0.034, 0.08), 0.012, rot(0.12 * s, 0, 0.1 * s))
    c.line([(-0.1, 1.53, 0.09), (-0.115, 1.575, 0.0), (-0.07, 1.6, -0.085), (0.0, 1.605, -0.105), (0.07, 1.6, -0.085), (0.115, 1.575, 0.0), (0.1, 1.53, 0.09)], [0.024, 0.032, 0.034, 0.034, 0.034, 0.032, 0.024], 0.012, 4)
    # A cloth wound about the neck, tied in a loose bow.
    for i, y in enumerate((1.525, 1.55, 1.572)):
        c.hoop((0, y, 0.03), 0.075 - 0.005 * i, 0.021, 0.008, rot(0, 0.18 - 0.05 * i))
    c.ball((0, 1.49, 0.145), (0.03, 0.028, 0.026), 0.008)
    for s in (-1, 1):
        c.line([(0, 1.49, 0.15), (0.05 * s, 1.52, 0.165), (0.075 * s, 1.48, 0.16), (0.02 * s, 1.475, 0.155)], [0.018, 0.026, 0.026, 0.014], 0.008, 4).line([(0.005 * s, 1.48, 0.155), (0.03 * s, 1.43, 0.175), (0.025 * s, 1.37, 0.17)], [0.018, 0.028, 0.022], 0.008, 4)
    # The hat: its brim against the coat, the crown to his left and forward.
    with c.within(rot(0.75, 1.35), (0.2, 1.27, 0.24)):
        c.put(lambda x, y, z: np.maximum(np.hypot(x, z) - 0.092 - 0.012 * np.clip(y / 0.22, 0, 1), np.abs(y - 0.12) - 0.12), (-0.11, 0, -0.11), (0.11, 0.24, 0.11), 0.006)
        c.put(lambda x, y, z: np.maximum(np.hypot(x, z / 1.15) - 0.155, np.abs(y - 1.4 * x * x) - 0.0125) * 0.8, (-0.16, -0.03, -0.18), (0.16, 0.06, 0.18), 0.008).hoop((0, 0.02, 0), 0.094, 0.0125, 0.004)
    # The cane in the hand behind his back.
    c.limb((-0.15, 1.03, -0.3), (-0.12, 0.02, -0.33), 0.0135, 0.011, 0.004).ball((-0.15, 1.05, -0.3), 0.024, 0.005)
    p.face(-0.3, 0.14, hair=None, seed=8, size=1.13)
    with c.within(rot(-0.3, 0.14), p.j["head"], 1.13):
        # A heavy brow, a wide mouth drawn down, full cheeks.
        for s in (-1, 1):
            c.line([(0.01 * s, 0.034, 0.099), (0.034 * s, 0.043, 0.094), (0.06 * s, 0.033, 0.07)], [0.009, 0.011, 0.007], 0.012, 4)
            c.ball((0.052 * s, -0.042, 0.052), (0.028, 0.032, 0.028), 0.025)
            # Whiskers and wild hair about the ears, the forehead high.
            r = np.random.default_rng(31 + s)
            c.ball((0.076 * s, 0.02, -0.025), (0.035, 0.07, 0.07), 0.03)
            for i in range(34):
                a, y = r.uniform(1.05, 3.1), r.uniform(-0.035, 0.1)
                o = V(np.sin(a) * s, 0, np.cos(a))
                w = 0.086 + 0.016 * np.cos((y - 0.02) * 16)
                b = r.choice((-1, 1)) * 0.012
                c.line([o * w + (0, y + 0.02, -0.012), o * (w + 0.018) + (0, y + 0.01, b), o * (w + 0.014) + (0, y - 0.012, -b - 0.01), o * (w + 0.024) + (0, y - 0.02, b)], [0.01, 0.0165, 0.015, 0.006], 0.01, 4)
        r = np.random.default_rng(5)
        for i in range(22):
            x, z = r.uniform(-0.065, 0.065), r.uniform(-0.09, 0.035)
            y = 0.035 + 0.098 * np.sqrt(max(1 - (x / 0.085) ** 2 - ((z + 0.012) / 0.12) ** 2, 0.05))
            c.line([(x, y - 0.006, z + 0.02), (x * 1.15 + 0.01, y + 0.014, z), (x * 1.3, y + 0.002, z - 0.024)], [0.009, 0.0165, 0.006], 0.008, 4)
    c.block((0, -0.015, 0.0), (0.36, 0.022, 0.32), 0.006).block((0, -0.055, 0.0), (0.42, 0.022, 0.38), 0.004)
    return c


def murillo():
    """Murillo in bronze: long hair, the cloak gathered at his breast, his hand on a hat that lies on a pillar."""
    p = Person(low=(-0.52, -0.08, -0.46), high=(0.66, 2.0, 0.5), weight=1, kneeR=(-0.14, 0.52, 0.17), footR=(-0.17, 0.08, 0.17), elbowR=(-0.3, 1.18, 0.06), handR=(-0.09, 1.3, 0.21), elbowL=(0.35, 1.18, -0.03), handL=(0.38, 0.94, 0.09), head=(0.0, 1.675, 0.03))
    c = p.c
    p.body(full=1.12).leg("R", thick=1.1).leg("L", thick=1.1)
    breeches(p, 1.0, 9)
    doublet(p, 1.48, 0.9, 13, 0.2, 1.1)
    p.arm("R", 0.85, ((0.2, 0.2, -1), (1, 0.3, 0)), 1.1).arm("L", 0.85, ((0, -1, 0), (0.1, -0.35, 1)), 1.1)
    collar(p, 0.18, 0.18, 0.045)
    # The cloak on both shoulders, gathered up to the hand on his breast, long behind.
    p.cloak(1.5, 0.36, ((0, 2.3), (0.05, 2.0), (0.3, 1.75), (1, 1.5)), 17, 0.12, wide=((0, 0.1), (0.05, 0.18), (0.12, 0.25), (0.3, 0.29), (1, 0.36)), deep=((0, 0.09), (0.05, 0.12), (0.12, 0.16), (0.3, 0.22), (1, 0.29)), amp=0.055, thick=0.017)
    inner = np.array([(-0.1, 1.51, 0.08), (-0.09, 1.34, 0.23), (-0.12, 1.16, 0.23), (-0.17, 0.9, 0.24), (-0.2, 0.6, 0.23)])
    outer = np.array([(-0.21, 1.48, -0.03), (-0.33, 1.32, 0.0), (-0.385, 1.08, 0.02), (-0.38, 0.86, 0.02), (-0.37, 0.64, 0.0)])
    cloth(c, [inner * (1 - t) + outer * t + V(-0.05, 0, 0.09) * np.sin(t * np.pi) * V(1, 1, 1) for t in np.linspace(0, 1, 6)], 0.016, 0.05, 8, 4, 0.016, 0.05, (-0.5, 0, 1), 0.6, 0.08)
    # The pillar with its foot and head, the wide hat over its edge.
    c.block((0.43, 0.44, 0.02), (0.115, 0.42, 0.115), 0.006).block((0.43, 0.05, 0.02), (0.14, 0.05, 0.14), 0.006).block((0.43, 0.845, 0.02), (0.135, 0.022, 0.135), 0.006)
    c.put(lambda x, y, z: np.maximum(np.hypot(x - 0.44, (z - 0.04) / 1.1) - 0.2, np.abs(y - 0.885 + 1.8 * np.clip(np.hypot(x - 0.44, z - 0.04) - 0.12, 0, 1) ** 1.3) - 0.0135) * 0.75, (0.22, 0.74, -0.2), (0.655, 0.92, 0.28), 0.006)
    c.ball((0.44, 0.9, 0.02), (0.09, 0.04, 0.09), 0.01)
    p.face(-0.62, 0.0, moustache=True, hair="long", seed=21, size=1.08)
    c.block((0.12, -0.03, 0.02), (0.48, 0.03, 0.36), 0.006)
    return c


def maja():
    """The clothed Maja in marble, who lies on her cushions at Goya's feet, both arms behind her head; the sheet falls over the edge. 2.1 wide."""
    c = Clay((-1.12, -0.24, -0.42), (1.14, 1.12, 0.5), 0.0125)
    pad = lambda at, half, turn, seed: _pad(c, at, half, turn, seed)
    # The couch and its cushions.
    pad((-0.06, 0.05, 0.0), (1.0, 0.1, 0.38), None, 1)
    pad((0.52, 0.21, -0.06), (0.36, 0.12, 0.31), rot(0.1, 0, 0.3), 2)
    pad((0.78, 0.42, -0.12), (0.31, 0.12, 0.29), rot(-0.12, 0, 0.72), 3)
    cloth(c, [[(-1.0 + 0.25 * i, 0.11, 0.2), (-1.02 + 0.255 * i, 0.11, 0.37 + 0.015 * np.sin(i * 2.1)), (-1.03 + 0.257 * i, 0.0, 0.41), (-1.03 + 0.257 * i, -0.1 - 0.06 * np.sin(i * 1.3), 0.41)] for i in range(9)], 0.022, 0.035, 15, 3, 0.03, 0.2, (0, 0.3, 1), 0.7, 0.0)
    # Her body: the breast raised by the cushions, arms bent behind her head.
    q = Person(shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.43, 0), elbowR=(-0.42, 1.58, 0.02), handR=(-0.16, 1.72, -0.05), elbowL=(0.42, 1.62, 0.03), handL=(0.15, 1.74, -0.05))
    q.c = c
    with c.within(rot(0.0, 0.0, 1.0) @ rot(-0.2), (-0.63, -0.1, 0.12), 0.9):
        q.body(full=0.9)
        # A short jacket with braid, open over the shirt, a wide sash.
        q.robe(1.4, 1.14, ((0, 0.165), (0.4, 0.172), (1, 0.15)), ((0, 0.11), (0.4, 0.13), (1, 0.11)), 3, 9, (0.0, 0.008))
        for s in (-1, 1):
            c.ball(q.j["chest"] + (0.078 * s, 0.03, 0.08), (0.085, 0.08, 0.058), 0.06)
        # Its hem at the waist, the frill along the neck, the row of buttons.
        c.hoop((0.0, 1.185, 0.0), 0.163, 0.018, 0.008, None, 0.82)
        for i in range(19):
            t = i / 18 * 2 - 1
            c.ball((0.15 * t, 1.475 - 0.075 * np.sqrt(1 - 0.9 * t * t), 0.155 - 0.11 * t * t), (0.016, 0.02, 0.014), 0.006)
        q.pull((0.9, 0.3, 0), 0.04, 0.007, (-0.17, 1.18, 0.02), (0.17, 1.42, 0.3), 3, 0.8)
        for i in range(6):
            c.ball((0.0, 1.37 - 0.034 * i, 0.15 + 0.012 * np.sin(i * 0.7)), 0.0125, 0.003)
        for i in range(6):
            c.hoop((0.0, 1.03 + 0.024 * i, 0.0), 0.15 - 0.002 * i, 0.016, 0.006, rot(0.0, 0.06 * np.sin(i * 2)), 0.86)
        q.arm("R", 0.9, ((0, 0, 1), (1, 0.2, 0)), 1.0).arm("L", 0.9, ((0, 0, 1), (-1, 0.2, 0)), 1.0)
    with c.within(rot(-0.1, 0.05, 0.5), (0.68, 0.775, 0.13), 0.97):
        q2 = Person(head=(0, 0, 0))
        q2.c = c
        crowned(q2, -0.2, 0.05, 17, "none", 1.06)
    c.limb((0.55, 0.65, 0.1), (0.66, 0.74, 0.1), 0.056, 0.05, 0.03)
    # The thin dress over her legs: one knee drawn up, folds run along both and hang between them; pointed shoes.
    hip = V(0.18, 0.31, 0.12)
    legs = ((V(-0.26, 0.52, 0.06), V(-0.6, 0.2, 0.04), 1), (V(-0.3, 0.29, 0.24), V(-0.82, 0.19, 0.2), 2))
    for knee, foot, seed in legs:
        r = np.random.default_rng(seed)
        mid, calf = (hip + knee) / 2 + (0, 0.03, 0.01), (knee + foot) / 2 + (0, 0.02, 0)
        path = np.array([hip, mid, knee, calf, foot])
        wide = np.array([0.165, 0.125, 0.085, 0.082, 0.075])
        c.line(path, wide, 0.03, 5)
        for i in range(13):
            a = i / 13 * TURN + r.uniform(-0.2, 0.2)
            twist = r.uniform(-0.7, 0.7)
            pts = [path[m] + V(0.1 * np.cos(a + twist * m / 4) * (m > 1), np.sin(a + twist * m / 4), np.cos(a + twist * m / 4)) * wide[m] * 1.02 for m in range(5)]
            c.line(pts[int(r.integers(0, 2)):], [0.006, 0.016, 0.018, 0.014], 0.012, 5)
        toe = foot + (-0.17, -0.03, 0.03)
        c.line([foot, foot * 0.4 + toe * 0.6 + (0, 0.02, 0), toe], [0.05, 0.036, 0.012], 0.014, 4)
    cloth(c, [[(0.1 - 0.13 * i, 0.4 + 0.03 * np.sin(i), 0.06 + 0.03 * i), (0.1 - 0.15 * i, 0.32 - 0.01 * i, 0.17 + 0.02 * i), (0.1 - 0.165 * i, 0.2, 0.28 + 0.01 * np.sin(i * 2))] for i in range(6)], 0.02, 0.03, 9, 8, 0.03, 0.0, (0, 1, 1), 0.7)
    return c


def _pad(c, at, half, turn, seed):
    """A cushion: full in the middle, thin at its four corners, with a tassel at each and creases that run in from them."""
    w, h, d = half
    with c.within(turn, at):
        def f(x, y, z):
            u, v = np.clip(np.abs(x) / w, 0, 1.2), np.clip(np.abs(z) / d, 0, 1.2)
            full = h * (1 - u ** 4 * 0.8) ** 1 * (1 - v ** 4 * 0.8)
            crease = 0.02 * np.abs(np.sin((x * 11 + z * 17) + seed)) * np.clip(u + v - 0.9, 0, 1)
            return np.maximum(np.abs(y) - np.maximum(full, 0.012) + crease, np.maximum(np.abs(x) - w + 0.05 * w * (1 - v), np.abs(z) - d + 0.05 * d * (1 - u))) * 0.6
        c.put(f, (-w, -h, -d), (w, h, d), 0.03)
        for a in (-1, 1):
            for b in (-1, 1):
                c.ball((a * w, 0, b * d), 0.02, 0.012).line([(a * w, 0, b * d), (a * (w + 0.035), -0.03, b * (d + 0.02))], [0.012, 0.02], 0.008, 2)


def dreams():
    """The rough block of marble under Goya, narrower at its waist: out of it come the people of his pictures, on every side, half finished. 1.4 wide, 2.45 high."""
    from scipy.ndimage import map_coordinates
    c, r = Clay((-0.92, -0.03, -0.92), (0.92, 2.48, 0.92), 0.015), np.random.default_rng(23)
    grid = r.uniform(-1, 1, (24, 24, 24))
    noise = lambda x, y, z, o: map_coordinates(grid, np.stack([(np.asarray(v) * o + 40).ravel() for v in np.broadcast_arrays(x, y, z)]), order=1, mode="grid-wrap").reshape(np.broadcast(x, y, z).shape)
    waist = lambda y: np.interp(y / 2.45, (0, 0.1, 0.45, 0.75, 0.95, 1), (0.74, 0.71, 0.6, 0.64, 0.7, 0.69))

    def body(x, y, z):
        wide = waist(y)
        rough = 0.035 * noise(x, y, z, 3.1) + 0.018 * noise(x, y, z, 8.3) + 0.009 * noise(x, y, z, 21.0)
        q = ((np.abs(x) / wide) ** 7 + (np.abs(z) / wide) ** 7) ** (1 / 7)
        return np.maximum((q - 1) * wide + rough * np.clip((2.4 - y) * 8, 0, 1), np.maximum(y - 2.45, -y)) * 0.8
    c.put(body, (-0.84, 0, -0.84), (0.84, 2.46, 0.84), 0.01)

    def somebody(x, y, lean, size, look, seed, out=0.0, yaw=0.0, hair="long", wings=False, skirt_=True, **joints):
        """x, y: where the breast is."""
        q = Person(**{**dict(elbowR=(-0.3, 1.18, 0.03), handR=(-0.2, 1.0, 0.13), elbowL=(0.3, 1.18, 0.03), handL=(0.2, 1.0, 0.13)), **joints})
        q.c = c
        at = V(x, y, waist(y) - 0.035 + out) - rot(yaw, 0.0, lean) @ V(0, 1.33, 0) * size
        with c.within(rot(yaw, 0.0, lean), at, size):
            q.body(full=0.95)
            if skirt_:
                q.robe(1.42, 0.35, ((0, 0.16), (0.35, 0.15), (1, 0.27)), ((0, 0.12), (0.35, 0.12), (1, 0.15)), seed, 11, (0.0, 0.03, 0.07), k=0.05)
            else:
                q.leg("R").leg("L")
            q.arm("R").arm("L").face(*look, hair=hair, seed=seed, size=1.2)
            if wings:
                for s in (-1, 1):
                    for i in range(9):
                        a = 0.75 - 0.17 * i
                        c.line([(0.1 * s, 1.42, 0.06), ((0.1 + 0.4 * np.cos(a)) * s, 1.45 + 0.34 * np.sin(a), 0.12), ((0.1 + (0.98 - 0.05 * i) * np.cos(a * 0.85)) * s, 1.46 + (0.8 - 0.05 * i) * np.sin(a * 0.85), 0.1)], [0.045, 0.06, 0.022], 0.012, 5)
    for side in range(4):
        with c.within(rot(side * np.pi / 2)):
            if side == 0:
                # The front: a winged one at the top, dreamers under it who lift their faces.
                somebody(0.02, 1.98, 0.06, 0.62, (0.1, 0.15), 3, wings=True, elbowR=(-0.33, 1.3, 0.06), handR=(-0.5, 1.42, 0.12), elbowL=(0.33, 1.28, 0.06), handL=(0.5, 1.38, 0.12))
                for i, (x, y, k) in enumerate(((-0.4, 1.36, 0.72), (-0.1, 1.2, 0.8), (0.24, 1.38, 0.74), (0.45, 1.08, 0.7), (-0.42, 0.88, 0.7))):
                    somebody(x, y, 0.14 * (-1) ** i, k, (0.3 * (-1) ** i, -0.2), 11 + i, 0.01 * i, hair=("long", "short", "curls")[i % 3], handR=(-0.12, 1.36, 0.16) if i % 2 else (-0.2, 1.0, 0.13))
            else:
                many = ((-0.34, 2.0, 0.6, 0.2), (0.08, 2.08, 0.58, -0.08), (0.42, 1.9, 0.6, -0.25), (-0.4, 1.3, 0.72, 0.12), (-0.02, 1.18, 0.78, -0.05), (0.4, 1.28, 0.7, -0.2), (0.1, 0.62, 0.72, 0.3)) if side != 2 else ((-0.24, 1.82, 0.78, 0.12), (0.3, 1.74, 0.74, -0.12), (0.06, 1.0, 0.82, 0.3), (-0.42, 0.92, 0.68, -0.1), (0.46, 0.9, 0.66, 0.05))
                for i, (x, y, k, lean) in enumerate(many):
                    somebody(x, y, lean, k, (r.uniform(-0.6, 0.6), r.uniform(-0.1, 0.25)), 20 + side * 7 + i, 0.012 * (i % 3), r.uniform(-0.3, 0.3), ("long", "short", "curls")[i % 3], skirt_=i % 3 != 2, handR=(r.uniform(-0.35, -0.05), r.uniform(0.98, 1.45), 0.15), handL=(r.uniform(0.1, 0.38), r.uniform(0.98, 1.5), 0.13))
                if side == 2:
                    # A witch's wide hat behind.
                    c.ball((-0.24, 2.17, 0.72), (0.33, 0.035, 0.12), 0.02, rot(0, 0.25, 0.1)).ball((-0.24, 2.25, 0.7), (0.12, 0.1, 0.1), 0.02)
    y = c.axes[1][None, :, None]
    c.d[...] = np.maximum(c.d, np.maximum(y - 2.45, -y))
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "ancon": (ancon, 1.0, (15000, 4900, 900)), "corinth": (corinth, 1.0, (30000, 6500, 1100)), "vase": (vase, 1.0, (16000, 4500, 900)),
    "homage": (homage, 1.0, (130000, 42000, 9000)),
    "muse_a": (lambda: muse("a"), 1.02, (26000, 6500, 1200)), "muse_b": (lambda: muse("b"), 1.02, (26000, 6500, 1200)), "muse_c": (lambda: muse("c"), 1.02, (26000, 6500, 1200)), "muse_d": (lambda: muse("d"), 1.02, (26000, 6500, 1200)),
    "shield_a": (lambda: shield("a"), 1.0, (15000, 4000, 800)), "shield_b": (lambda: shield("b"), 1.0, (15000, 4000, 800)), "shield_c": (lambda: shield("c"), 1.0, (15000, 4000, 800)), "shield_d": (lambda: shield("d"), 1.0, (15000, 4000, 800)),
    "velaz": (velazquez, 1.34, (60000, 15000, 2600)), "goya": (goya, 1.28, (50000, 12000, 2200)), "murillo": (murillo, 1.45, (50000, 12000, 2200)),
    "maja": (maja, 1.0, (36000, 9000, 1600)), "dreams": (dreams, 1.0, (60000, 16000, 2600)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "museo.bin.gz")
