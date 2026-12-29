"""What stands on the church of the Salesas and in its forecourt, shaped after photographs of the real ones: the Visitation in its round field, children with the tables of the law among clouds,
a vase of flowers and a chain of them in relief, the heads of the pillars, the winged head of a child, the angels who kneel on the gable, and the stone vases with roses on the pillars of the railing.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/salesas.py        all, into public/models/salesas.bin.gz
  ... python tools/figures/salesas.py look visitation [adoring ...]                                              pictures of some, into shots/
"""
import sys

import numpy as np
from scipy import ndimage

import oriente
from almudena import pinion
from cibeles import child
from clay import Clay, rot, steps
from espana import Person, V
from longoria import curl, daisy, leaf
from museo import dressed, fronds, thrown
from relief import Relief

TURN = 2 * np.pi


def plate(c, wide, low, high, thick=0.02):
    """The field a relief stands out from."""
    return c.block((0, (low + high) / 2, thick - 0.07), (wide, (high - low) / 2, 0.07), 0.004)


class Relieved(Clay):
    """What is seen from afar is shaped after a worn form of it: a hundred curls and folds cannot be drawn with a few triangles."""

    def skin(self, faces, blur=0.5):
        out = super().skin(faces[:2], blur)
        self.d = ndimage.gaussian_filter(np.clip(self.d, -0.06, 0.06), 1.4)
        return out + super().skin(faces[2:], blur)


def carved(c):
    """A relief is cut out of one stone: nothing lies open behind what stands out from it."""
    c.d = np.minimum.accumulate(c.d[:, :, ::-1], 2)[:, :, ::-1]
    return c


def feathers(c, s, at, long, lift=0.5, seed=1, many=7):
    """A small wing spread flat against the wall, from `at` out to the side s."""
    r = np.random.default_rng(seed)
    with c.within(rot(0, 0, lift * s), at, long):
        c.line([(0, 0, 0), (0.3 * s, 0.2, 0.02), (0.72 * s, 0.24, 0.01)], [0.1, 0.09, 0.045], 0.03, 4)
        for reach, out, wide in ((1.0, 0.0, 0.068), (0.6, 0.035, 0.066), (0.32, 0.06, 0.06)):
            for i in range(many):
                t = (i + 0.5) / many
                a = np.interp(t, (0, 1), (0.1, 1.25)) * s + 0.03 * r.normal()
                size = reach * np.interp(t, (0, 0.6, 1), (0.34, 0.56, 0.62))
                o = V((0.05 + 0.66 * t) * s, 0.14 + 0.1 * np.sin(t * 3), 0)
                c.ball(o + V(np.sin(a), -np.cos(a), 0) * size * 0.46 + (0, 0, out), (wide, size * 0.5, 0.03), 0.012, rot(0, 0, a))
    return c


def cheeks(c, r, at, face, size=1.0, wings=0.0, seed=3):
    """The head of a child with curls, and with two small wings under its chin."""
    p = Person(head=(0, 0, 0))
    p.c = c
    with c.within(None, at, size):
        if wings:
            for s in (-1, 1):
                feathers(c, s, (0.05 * s, -0.1, -0.05), wings, 0.42, seed + s)
        p.face(*face, hair=None, size=1.0)
        with c.within(rot(*face)):
            c.ball((0, 0.045, -0.02), (0.084, 0.092, 0.1), 0.02)
            for _ in range(130):
                w = r.normal(size=3)
                w /= np.linalg.norm(w)
                if w[1] > -0.3 and w[2] > -0.4 and not (w[2] > 0.35 and w[1] < 0.42):
                    c.ball(V(0, 0.04, -0.018) + w * (0.09, 0.098, 0.106), r.uniform(0.012, 0.02), 0.006)
            for q in (-1, 1):
                c.ball((0.034 * q, -0.032, 0.062), (0.032, 0.03, 0.028), 0.02)
    return c


def bloom(c, at, out, r, kind=0, turn=0.0):
    """A flower on a bunch, open to where `out` points: a rose with its petals about one another, or one with five petals and a button."""
    o = np.asarray(out, float) / np.linalg.norm(out)
    side = np.cross((0, 1, 0) if abs(o[1]) < 0.9 else (1, 0, 0), o)
    side /= np.linalg.norm(side)
    with c.within(np.stack([side, np.cross(o, side), o], 1), at):
        c.ball((0, 0, -0.35 * r), (0.62 * r, 0.62 * r, 0.6 * r), 0.1 * r)
        for q, many, up in (((0.62, 5, 0.0), (0.34, 3, 0.16)) if kind else ((0.68, 6, 0.0),)):
            for i in range(many):
                b = turn + i / many * TURN + q
                c.ball((np.cos(b) * q * r, np.sin(b) * q * r, up * r), (0.4 * r, 0.33 * r, 0.17 * r), 0.03 * r, rot(0, 0, -b) @ rot(0.5 if kind else 0.25))
        if kind:
            c.ball((0, 0, 0.36 * r), 0.09 * r, 0.02 * r, cut=True)
        else:
            c.ball((0, 0, 0.12 * r), 0.24 * r, 0.03 * r)
    return c


def clouds(c, heaps, seed=2):
    """Heaps of cloud, each combed in rings about a place of its own."""
    r = np.random.default_rng(seed)
    for x, y, a, b, deep in heaps:
        c.ball((x, y, 0.0), (a, b, deep), 0.035)
    for x, y, a, b, deep in heaps:
        ox, oy, k = x + r.uniform(-0.3, 0.3) * a, y + r.uniform(-0.3, 0.3) * b, r.uniform(0, 6)

        def comb(px, py, pz, x=x, y=y, a=a, b=b, ox=ox, oy=oy, k=k):
            far = np.sqrt(((px - x) / a) ** 2 + ((py - y) / b) ** 2)
            ring = np.hypot(px - ox, (py - oy) * 1.15) + 0.03 * np.sin(np.arctan2(py - oy, px - ox) * 2 + k)
            return 0.011 * np.sin(ring * 78) * np.clip((1.0 - far) * 5, 0, 1) * np.clip((pz - 0.02) * 30, 0, 1)
        c.press(comb, (x - a, y - b, 0.0), (x + a, y + b, deep + 0.05))
    return c


def visitation():
    """Mary and Elizabeth meet before a house with arches; a man in a long cloak behind them, a girl who kneels at the left, heads of angels in the clouds over them. 3.0 across, its middle at 0."""
    c, r = Relieved((-1.55, -1.55, -0.14), (1.55, 1.55, 0.52), 0.0125), np.random.default_rng(5)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 1.5, np.abs(z + 0.03) - 0.07) * 0.9, (-1.52, -1.52, -0.12), (1.52, 1.52, 0.05), 0.004)
    # Arches behind them, and the ground they stand on.
    for x, w in ((-1.12, 0.06), (-0.66, 0.075), (0.62, 0.075), (1.12, 0.06)):
        c.block((x, -0.3, 0.04), (w, 0.72, 0.045), 0.006).block((x, 0.44, 0.045), (w + 0.04, 0.035, 0.06), 0.004)
    c.line([(-1.12, 0.48, 0.04), (-1.05, 0.68, 0.04), (-0.89, 0.76, 0.04), (-0.73, 0.68, 0.04), (-0.66, 0.48, 0.04)], 0.045, 0.01, 5).block((-0.88, 0.87, 0.035), (0.36, 0.05, 0.05), 0.006)
    c.line([(0.62, 0.48, 0.04), (0.68, 0.7, 0.04), (0.87, 0.8, 0.04), (1.06, 0.7, 0.04), (1.12, 0.48, 0.04)], 0.045, 0.01, 5)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.hypot(x, y) - 1.48, y + 0.98 - 0.03 * np.sin(x * 5)), z - 0.2 - 0.1 * np.clip(-y - 1.0, 0, 1)) * 0.8, (-1.2, -1.5, 0), (1.2, -0.9, 0.3), 0.02)
    b = Relief(c, lambda x: -1.02)

    def robed(x, yaw, seed, face, size, veil=False, **joints):
        q, here = b.of(x, yaw, size, 0.0, joints.pop("z", 0.1), **{**dict(shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.43, 0), head=(0, 1.69, 0.03)), **joints})
        with here:
            dressed(q, seed, 0.02, 1.12).arm("R", 0.9, None, 0.95).arm("L", 0.9, None, 0.95)
            if veil:
                q.face(*face, hair="long", seed=seed, size=1.0)
                with c.within(rot(*face), q.j["head"]):
                    c.line([(0, 0.13, 0.02), (0, 0.09, -0.09), (0, -0.08, -0.12), (0, -0.28, -0.1)], [0.05, 0.075, 0.09, 0.12], 0.03, 5)
                    for s in (-1, 1):
                        c.line([(0.03 * s, 0.13, 0.03), (0.1 * s, 0.06, 0.0), (0.115 * s, -0.08, -0.01), (0.14 * s, -0.24, 0.0)], [0.022, 0.03, 0.035, 0.03], 0.02, 5)
            else:
                q.face(*face, beard=1, moustache=True, hair="short", seed=seed, size=1.0)
            thrown(c, [(-0.2, 1.46, -0.02), (-0.08, 1.24, 0.17), (0.12, 1.06, 0.19), (0.26, 0.98, 0.04)], [(-0.27, 1.2, -0.06), (-0.22, 0.7, 0.2), (0.0, 0.42, 0.27), (0.27, 0.46, 0.08)], seed + 3, 8)
        return q
    robed(-0.3, 0.95, 21, (0.1, 0.12), 0.93, True, elbowR=(-0.2, 1.18, 0.16), handR=(-0.05, 1.16, 0.42), elbowL=(0.27, 1.2, 0.12), handL=(0.16, 1.3, 0.38))
    robed(0.24, -0.95, 34, (-0.1, 0.16), 0.93, True, elbowR=(-0.27, 1.22, 0.12), handR=(-0.14, 1.34, 0.38), elbowL=(0.2, 1.17, 0.16), handL=(0.06, 1.1, 0.4))
    robed(0.72, -0.35, 47, (-0.3, 0.1), 0.9, False, z=0.02, elbowL=(0.36, 1.24, 0.06), handL=(0.58, 1.2, 0.18), elbowR=(-0.28, 1.17, 0.08), handR=(-0.1, 1.12, 0.24))
    robed(-0.98, 0.7, 58, (0.1, 0.05), 0.58, True, z=0.05, elbowR=(-0.26, 1.18, 0.1), handR=(-0.06, 1.3, 0.3), elbowL=(0.26, 1.18, 0.1), handL=(0.06, 1.3, 0.3))
    # The heads of angels in a bank of cloud.
    clouds(c, ((-0.5, 0.94, 0.3, 0.13, 0.12), (-0.1, 1.08, 0.36, 0.16, 0.14), (0.32, 1.0, 0.26, 0.12, 0.12), (-0.78, 1.06, 0.2, 0.1, 0.09), (0.08, 1.28, 0.24, 0.09, 0.09)), 4)
    for x, y, yaw in ((-0.42, 1.06, 0.4), (-0.02, 1.16, -0.2), (0.36, 1.08, -0.5)):
        cheeks(c, r, (x, y, 0.15), (yaw, 0.2), 1.0, 0.24, 7)
    return carved(c)


def tables():
    """Two children with the tables of the law: one sits on the clouds and holds them, the other lifts them up from below. 1.94 wide, 3.76 high, its foot at 0."""
    c, r = Relieved((-1.02, -0.05, -0.15), (1.02, 3.82, 0.78), 0.0135), np.random.default_rng(12)
    plate(c, 0.97, 0.0, 3.76)
    clouds(c, ((0.42, 1.62, 0.5, 0.38, 0.3), (0.1, 1.2, 0.46, 0.34, 0.26), (-0.02, 0.78, 0.5, 0.33, 0.24), (0.5, 1.02, 0.42, 0.34, 0.2), (0.22, 0.36, 0.56, 0.28, 0.2), (-0.5, 0.34, 0.38, 0.22, 0.17), (0.74, 0.62, 0.22, 0.3, 0.13), (0.8, 2.0, 0.17, 0.3, 0.12), (-0.62, 1.7, 0.3, 0.12, 0.08)))
    # The tables, round at their heads, a little askew.
    with c.within(rot(0, 0.12, 0.1), (-0.36, 2.62, 0.16)):
        for s in (-1, 1):
            c.put(lambda x, y, z, s=s: np.maximum(np.maximum(np.where(y > 0.42, np.hypot(x - 0.235 * s, y - 0.42) - 0.23, np.abs(x - 0.235 * s) - 0.23), -0.72 - y), np.abs(z) - 0.05) * 0.8, (-0.5, -0.75, -0.08), (0.5, 0.7, 0.08), 0.006)
    low = dict(pelvis=(0, 0.16, 0), waist=(0, 0.31, 0.02), chest=(0, 0.49, 0.03), neck=(0, 0.64, 0.03), head=(0, 0.83, 0.05), hipR=(-0.105, 0.13, 0.03), hipL=(0.105, 0.13, 0.03), shoulderR=(-0.17, 0.59, 0.03), shoulderL=(0.17, 0.59, 0.03))
    child(c, r, (0.44, 1.98, 0.2), -0.25, {**low, "kneeR": (-0.2, 0.2, 0.28), "footR": (-0.26, -0.05, 0.3), "kneeL": (0.26, 0.05, 0.2), "footL": (0.32, -0.28, 0.12), "elbowR": (-0.34, 0.52, 0.14), "handR": (-0.52, 0.5, 0.22), "elbowL": (0.3, 0.42, 0.14), "handL": (0.02, 0.42, 0.28)}, (-0.25, 0.1), 1.24)
    child(c, r, (-0.5, 0.42, 0.24), 0.75, dict(kneeR=(-0.24, 0.36, 0.02), footR=(-0.42, 0.12, -0.12), kneeL=(0.16, 0.42, 0.16), footL=(0.12, 0.16, 0.06), elbowR=(-0.26, 1.16, 0.14), handR=(-0.2, 1.36, 0.28), elbowL=(0.32, 1.1, 0.18), handL=(0.4, 1.22, 0.38)), (0.35, -0.3), 1.16)
    for at, s, lift, seed in (((0.66, 2.62, 0.14), 1, 0.55, 5), ((-0.52, 1.44, 0.2), -1, 0.1, 6)):
        feathers(c, s, at, 0.42, lift, seed).ball(at, (0.1, 0.1, 0.12), 0.04)
    # Cloth over their thighs.
    c.line([(0.16, 2.2, 0.4), (0.4, 2.12, 0.5), (0.68, 2.2, 0.4), (0.84, 2.02, 0.22)], [0.05, 0.085, 0.08, 0.05], 0.03, 6).line([(-0.78, 1.0, 0.16), (-0.6, 1.1, 0.36), (-0.34, 1.12, 0.42), (-0.2, 1.24, 0.24)], [0.05, 0.08, 0.075, 0.04], 0.03, 6)
    return carved(c)


def posy():
    """A vase full of flowers between two scrolls with leaves. 2.24 wide, 2.76 high, its foot at 0."""
    c, r = Relieved((-1.16, -0.04, -0.15), (1.16, 2.82, 0.46), 0.0125), np.random.default_rng(9)
    plate(c, 1.12, 0.0, 2.76)
    prof = ((0.12, 0.3), (0.2, 0.3), (0.26, 0.14), (0.36, 0.11), (0.44, 0.17), (0.62, 0.36), (0.84, 0.42), (1.0, 0.34), (1.12, 0.22), (1.22, 0.24), (1.3, 0.34), (1.34, 0.34))
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z * 1.35) - steps(y, prof) - 0.012 * np.cos(np.arctan2(x, z * 1.35) * 18) * (y > 0.5) * (y < 0.98), np.abs(y - 0.73) - 0.61) * 0.72, (-0.5, 0.1, -0.02), (0.5, 1.36, 0.4), 0.01)
    for s in (-1, 1):
        c.line([(0.2 * s, 1.2, 0.08), (0.5 * s, 1.28, 0.1), (0.56 * s, 1.02, 0.1), (0.38 * s, 0.84, 0.12)], 0.034, 0.012, 6)
        # The scroll that climbs beside it, leaves on its back.
        c.line([(0.2 * s, 0.14, 0.06), (0.62 * s, 0.16, 0.08), (0.92 * s, 0.46, 0.09), (0.86 * s, 0.92, 0.09), (0.7 * s, 1.24, 0.08), (0.84 * s, 1.6, 0.08), (0.98 * s, 1.72, 0.06)], [0.05, 0.075, 0.08, 0.07, 0.06, 0.05, 0.03], 0.02, 6)
        curl(c, 0.62 * s, 0.42, 0.06, 0.2, 1.4, 0.055, -s, TURN * 0.75, 0.04)
        curl(c, 0.94 * s, 1.3, 0.05, 0.13, 1.3, 0.042, s, TURN * 0.25, 0.03)
        for x, y, a in ((0.95, 0.62, 0.5), (0.9, 0.98, 1.0), (0.78, 1.42, 2.0), (0.6, 0.18, -0.4), (0.92, 1.66, 1.4)):
            d = V(np.cos(a) * s, np.sin(a), 0)
            leaf(c, [V(x * s, y, 0.05), V(x * s, y, 0.1) + d * 0.08, V(x * s, y, 0.11) + d * 0.16, V(x * s, y, 0.05) + d * 0.23], 0.06, 0.015)
    # Leaves behind the flowers, roses and daisies in front.
    for a in np.linspace(0.05, np.pi - 0.05, 11):
        d = V(np.cos(a) * 0.95, np.sin(a), 0)
        leaf(c, [V(0, 1.76, 0.06) + d * 0.3, V(0, 1.76, 0.11) + d * 0.5, V(0, 1.76, 0.1) + d * 0.7, V(0, 1.76, 0.05) + d * 0.86], 0.075, 0.015)
    c.ball((0, 1.78, 0.02), (0.55, 0.5, 0.17), 0.04)
    for i in range(13):
        a, w = i * 2.4, np.sqrt((i + 0.4) / 13)
        x, y = np.cos(a) * w * 0.56, np.sin(a) * w * 0.54
        bloom(c, (x, 1.84 + y, 0.24 - 0.14 * w * w), (x * 0.9, y * 0.9, 0.6), r.uniform(0.165, 0.2), i % 3 != 1, i)
    return carved(c)


def garland():
    """The heads of two children with wings, a chain of flowers between them. 2.06 wide, 1.12 high, its foot at 0."""
    c, r = Relieved((-1.08, -0.04, -0.15), (1.08, 1.16, 0.4), 0.0118), np.random.default_rng(21)
    plate(c, 1.03, 0.0, 1.12)
    for s in (-1, 1):
        cheeks(c, r, (0.6 * s, 0.76, 0.1), (-0.3 * s, 0.1), 1.45, 0.22, 30 + s)
        c.line([(0.62 * s, 0.56, 0.07), (0.86 * s, 0.5, 0.08), (0.96 * s, 0.24, 0.06), (0.86 * s, 0.08, 0.05)], [0.05, 0.06, 0.05, 0.02], 0.02, 5)
    for i, t in enumerate(np.linspace(-1, 1, 15)):
        x, y = 0.6 * t, 0.2 + 0.32 * t * t
        bloom(c, (x, y, 0.09 + 0.05 * (1 - t * t)), (0.3 * np.sin(i * 2.1), 0.5 * np.cos(i * 1.7), 1), 0.085 + 0.03 * (1 - t * t), i % 2, i)
        c.ball((x, y, 0.05), (0.08, 0.09, 0.05), 0.02)
    return carved(c)


def cherub():
    """The winged head of a child, 1.5 across; its chin about 0."""
    c = Clay((-0.8, -0.32, -0.12), (0.8, 0.5, 0.32), 0.0082)
    cheeks(c, np.random.default_rng(4), (0, 0.14, 0.06), (0, 0.12), 1.55, 0.42, 14)
    return c.block((0, 0.06, -0.05), (0.2, 0.12, 0.05), 0.04)


def adoring():
    """An angel who kneels in a wide robe, his hands crossed on his breast, his head bowed, his wings folded behind him. For somebody 1.8 metres tall; 1.45 high."""
    c = Clay((-0.8, -0.05, -0.78), (0.8, 1.62, 0.66), 0.0108)
    p = Person(weight=-1, shoulderR=(-0.18, 1.43, 0), shoulderL=(0.18, 1.43, 0), head=(0, 1.68, 0.07), elbowR=(-0.31, 1.17, 0.09), handR=(0.05, 1.3, 0.2), elbowL=(0.31, 1.14, 0.09), handL=(-0.05, 1.22, 0.22),
               kneeR=(-0.13, 0.56, 0.2), kneeL=(0.13, 0.56, 0.24), footR=(-0.12, 0.52, -0.3), footL=(0.12, 0.52, -0.3))
    p.c = c
    with c.within(None, (0, -0.44, 0.0)):
        for s in (-1, 1):
            pinion(c, s, (0.09 * s, 1.34, -0.13), 0.1, 0.92, 40 + s)
            with c.within(rot(0.42 * s, 0.05, -0.1 * s), (0.09 * s, 1.34, -0.13), 0.92):
                c.line([(0.42 * s, 0.45, -0.02), (0.57 * s, 0.33, -0.02), (0.66 * s, 0.12, 0.0), (0.74 * s, -0.08, 0.0)], [0.03, 0.036, 0.036, 0.03], 0.015, 5)
        dressed(p, 63, 0.46, 1.3, 1.5).arm("R", 0.75, ((0.4, 0.4, -0.8), (0.8, 0.5, 0.1)), 0.95).arm("L", 0.75, ((-0.4, 0.4, -0.8), (-0.8, 0.5, 0.1)), 0.95)
        p.face(0.16, 0.42, hair="long", seed=8, size=1.02)
        # A cloth about his neck and shoulders.
        for i in range(5):
            t = i / 4
            c.line([(-0.2 + 0.05 * t, 1.47 - 0.04 * t, -0.04), (-0.13 + 0.03 * t, 1.47 - 0.07 * t, 0.08 + 0.02 * t), (0.0, 1.42 - 0.06 * t, 0.12 + 0.02 * t), (0.13 - 0.03 * t, 1.47 - 0.07 * t, 0.08 + 0.02 * t), (0.2 - 0.05 * t, 1.47 - 0.04 * t, -0.04)], 0.026, 0.02, 4)
        for s in (-1, 1):
            # Wide sleeves that hang from the elbows.
            c.line([(0.29 * s, 1.22, 0.06), (0.36 * s, 1.04, 0.06), (0.34 * s, 0.82, 0.05)], [0.085, 0.1, 0.03], 0.03, 5)
    # The robe lies about him on the ground, over his shins and feet, in folds that run back.
    c.put(lambda x, y, z: (np.sqrt((x / 0.42) ** 2 + ((z + 0.1) / 0.52) ** 2 + (y / 0.44) ** 2) - 1) * 0.3, (-0.45, 0, -0.66), (0.45, 0.46, 0.45), 0.09)
    r = np.random.default_rng(17)
    for i in range(22):
        a = i / 22 * TURN + r.uniform(-0.1, 0.1)
        o = V(np.sin(a) * 0.45, 0, np.cos(a) * 0.55 - 0.1)
        c.line([V(np.sin(a) * 0.17, r.uniform(0.44, 0.56), np.cos(a) * 0.2), o * 0.72 + (0, 0.3, 0), o * 0.98 + (0, 0.12, 0), o * 1.1 + (0, 0.02, 0)], [0.022, 0.042, 0.05, 0.03], 0.03, 5)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.5, np.abs(z + 0.06) - 0.6), y - 0.04) * 0.8, (-0.52, -0.05, -0.68), (0.52, 0.06, 0.56), 0.02)
    return c


def bouquet():
    """A stone vase on a foot, its cup in leaves, flutes on its body, a ball of roses in it. 0.62 wide, 1.42 high."""
    c = Clay((-0.36, -0.02, -0.36), (0.36, 1.46, 0.36), 0.0086)
    prof = ((0.0, 0.2), (0.05, 0.2), (0.07, 0.17), (0.2, 0.1), (0.22, 0.115), (0.26, 0.115), (0.28, 0.09), (0.36, 0.155), (0.46, 0.185), (0.48, 0.2), (0.74, 0.235), (0.78, 0.275), (0.82, 0.3), (0.86, 0.3), (0.88, 0.22), (0.92, 0.12), (1.0, 0.11), (1.03, 0.14))
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z) - steps(y, prof) + 0.014 * np.clip(np.cos(np.arctan2(x, z) * 12) - 0.3, 0, 1) * (y > 0.51) * (y < 0.72), np.abs(y - 0.515) - 0.515) * 0.72, (-0.33, 0, -0.33), (0.33, 1.04, 0.33), 0.004)
    for i in range(8):
        a = i / 8 * TURN
        o = V(np.sin(a), 0, np.cos(a))
        fronds(c, o * 0.118 + (0, 0.29, 0), V(0, 1, 0) + o * 0.5, o, 0.21, 0.066, 0.3, 0.004, 0.016, 4, 0.16)
    c.ball((0, 1.2, 0), (0.2, 0.17, 0.2), 0.02)
    for i in range(19):
        y = 1 - 1.62 * (i + 0.5) / 19
        w, a = np.sqrt(max(1 - y * y, 0)), i * 2.4
        o = V(np.cos(a) * w, y, np.sin(a) * w)
        bloom(c, V(0, 1.2, 0) + o * (0.225, 0.195, 0.225), o, 0.112, i % 3 != 0, i)
    return c


def capital():
    """The head of a flat pillar: two rows of acanthus about it, stems that roll in under its corners, a flower on the slab. 1.2 wide where it sits on the pillar, 1.22 high, its foot at 0, its back against the wall."""
    c = Clay((-0.86, -0.04, -0.12), (0.86, 1.28, 0.6), 0.0095)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.55 - 0.06 * np.clip(y - 0.5, 0, 1), z - 0.09 - 0.07 * np.clip(y - 0.5, 0, 1)), np.maximum(-0.1 - z, np.abs(y - 0.55) - 0.55)) * 0.8, (-0.65, 0, -0.1), (0.65, 1.1, 0.2), 0.01)
    c.line([(-0.6, 0.03, 0.02), (-0.6, 0.03, 0.13), (0.6, 0.03, 0.13), (0.6, 0.03, 0.02)], 0.035, 0.008, 1)
    up, front = V(0, 1, 0), V(0, 0, 1)
    for x in (-0.41, 0.0, 0.41):
        fronds(c, (x, 0.05, 0.1), up, front, 0.5, 0.175, 0.3, 0.006, 0.026, 5, 3.0)
    for x in (-0.205, 0.205):
        fronds(c, (x, 0.08, 0.08), up, front, 0.78, 0.17, 0.24, 0.006, 0.024, 6, 3.0)
    for s in (-1, 1):
        fronds(c, (0.55 * s, 0.05, 0.0), up, V(s, 0, 0.35), 0.5, 0.15, 0.26, 0.006, 0.026, 5, 3.0)
        fronds(c, (0.56 * s, 0.1, 0.1), up, V(s * 0.8, 0, 0.8), 0.76, 0.13, 0.2, 0.006, 0.024, 5, 3.0)
        # The stems: one to the corner, a small one to the middle.
        c.line([(0.3 * s, 0.5, 0.12), (0.36 * s, 0.76, 0.17), (0.5 * s, 0.95, 0.24), (0.66 * s, 0.99, 0.31)], [0.035, 0.045, 0.05, 0.05], 0.012, 5)
        with c.within(rot(0.45 * s), (0.66 * s, 0.87, 0.3)):
            curl(c, 0, 0, 0, 0.15, 1.5, 0.045, -s, TURN * 0.25, 0.05)
            c.ball((0, 0, -0.03), (0.13, 0.13, 0.05), 0.02)
        c.line([(0.26 * s, 0.56, 0.12), (0.2 * s, 0.8, 0.17), (0.12 * s, 0.94, 0.2)], [0.026, 0.034, 0.034], 0.01, 4)
        curl(c, 0.12 * s, 0.86, 0.19, 0.085, 1.3, 0.028, s, TURN * 0.25, 0.03)
    # The slab, hollow along its front, and the flower on it.
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.74, z - 0.2 - 0.2 * np.abs(x / 0.74) ** 2), np.maximum(-0.1 - z, np.abs(y - 1.14 + 0.0) - 0.075 + 0.02 * (y < 1.12))) * 0.7, (-0.78, 1.04, -0.1), (0.78, 1.24, 0.45), 0.008)
    daisy(c, 0, 1.12, 0.22, 0.12, 6)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "visitation": (visitation, 1.0, (26000, 7000, 1400)), "tables": (tables, 1.0, (24000, 6500, 1200)), "posy": (posy, 1.0, (18000, 5000, 1100)), "garland": (garland, 1.0, (13000, 3600, 1100)),
    "capital": (capital, 1.0, (18000, 4800, 700)), "cherub": (cherub, 1.0, (9000, 2600, 420)), "adoring": (adoring, 1.42, (20000, 5400, 1100)), "bouquet": (bouquet, 1.0, (15000, 3600, 600)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "salesas.bin.gz")
