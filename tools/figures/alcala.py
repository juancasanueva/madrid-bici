"""What was carved for the Puerta de Alcalá and for the gate of the Retiro beside it, shaped after photographs: the heads of the columns, the masks and
lions over the arches, reliefs and garlands, the royal arms with Fame, the four children in the east, the four trophies in the west. In metres; what
hangs on a wall has its back at z = 0.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/alcala.py          all, into public/models/alcala.bin.gz
  ... python tools/figures/alcala.py look ionic [satyr ...]                                                         pictures of some, into shots/
"""
import sys

import numpy as np
from scipy.spatial import cKDTree

import oriente
from cibeles import leaf, scroll
from clay import Clay, along, rot, steps
from espana import Person, V, over
from oriente import locks
from palaces import features, fruit
from person import TURN


def cloth(c, rows, thick=0.03, deep=0.07, many=6, seed=0, k=0.02, start=0.15, out=(0, 0, 1), wide=0.5, hem=0.0):
    """Cloth through a net of places: every row runs down its fall, the rows lie side by side. Folds as deep as `deep` run down along them, from `start` of its length on; `out`: the side they stand out to; hem: how unevenly it ends."""
    net = np.array([along(q, 9) for q in rows])
    net = np.stack([along(net[:, j], 9) for j in range(net.shape[1])], 1)
    reach = [np.linalg.norm(np.diff(net, axis=i), axis=2).sum(i).max() for i in (0, 1)]
    step = max(c.cell * 0.75 / c.stack[-1][2], thick * 0.45)
    n, m = (max(int((reach[i] + (deep * many * 1.6 if i == 0 else 0)) / step), 8) for i in (0, 1))
    from scipy.ndimage import map_coordinates
    u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, m), indexing="ij")
    p = np.stack([map_coordinates(net[..., a], [u * (net.shape[0] - 1), v * (net.shape[1] - 1)], order=1) for a in range(3)], -1)
    turn = np.cross(np.gradient(p, axis=0), np.gradient(p, axis=1))
    turn /= np.maximum(np.linalg.norm(turn, axis=2, keepdims=True), 1e-9)
    if (turn * np.asarray(out, float)).sum(2).mean() < 0:
        turn = -turn
    r = np.random.default_rng(seed)
    at = (np.arange(many) + r.uniform(0.2, 0.8, many)) / many
    lean, big, w, first = r.normal(0, 0.1, many), r.uniform(0.5, 1, many), wide / many * r.uniform(0.7, 1.4, many), start + r.uniform(-0.15, 0.3, many)
    fold = 0
    for i in range(many):
        ridge = np.clip(1 - np.abs(u - at[i] - lean[i] * (v - 0.4) - 0.02 * np.sin(v * 9 + i)) / w[i], 0, 1)
        fold = np.maximum(fold, ridge * (0.5 + 0.5 * ridge) * big[i] * np.clip((v - first[i]) * 3.5, 0, 1))
    p = p + turn * (fold * deep)[..., None]
    if hem:
        p = p[v <= 1 - hem * (0.5 + 0.5 * np.sin(u * 23 + r.uniform(0, 6)) * np.cos(u * 9 + r.uniform(0, 6)))]
    p = p.reshape(-1, 3)
    tree = cKDTree(p)

    def f(x, y, z):
        d, _ = tree.query(np.stack([x, y, z], -1).reshape(-1, 3), distance_upper_bound=thick + 0.2, workers=4)
        return (np.where(np.isfinite(d), d, thick + 0.2).reshape(x.shape) - thick).astype(np.float32)
    return c.put(f, p.min(0) - thick, p.max(0) + thick, k)


def boy(c, r, at, yaw, joints, face, size=1.0, curls=True):
    """A plump child of three or four years, put into the clay where it is; joints: those that are not at rest. The head: high forehead, full cheeks, a small nose, locks that stand up."""
    j = dict(pelvis=(0, 0.6, 0), waist=(0, 0.75, 0.02), chest=(0, 0.93, 0.01), neck=(0, 1.08, 0.0), head=(0, 1.27, 0.02), hipR=(-0.105, 0.58, 0), hipL=(0.105, 0.58, 0), kneeR=(-0.13, 0.34, 0.04), kneeL=(0.13, 0.34, 0.04), footR=(-0.14, 0.07, 0), footL=(0.14, 0.07, 0),
             shoulderR=(-0.17, 1.03, 0), shoulderL=(0.17, 1.03, 0))
    q = Person(cell=0.1, **{**j, **joints})
    q.c = c
    with c.within(rot(yaw), at, size):
        q.body(False, 1.2).leg("R", thick=1.42).leg("L", thick=1.42).arm("R", None, None, 1.5).arm("L", None, None, 1.5)
        c.ball(q.j["waist"] + (0, -0.02, 0.05), (0.145, 0.15, 0.115), 0.07).ball(q.j["waist"] + (0, -0.035, 0.172), 0.011, 0.012, cut=True)
        for s, side in ((-1, "R"), (1, "L")):
            c.ball(q.j["chest"] + (0.075 * s, 0.045, 0.1), (0.07, 0.055, 0.035), 0.05)
            c.limb(q.j["hip" + side], (q.j["hip" + side] + 2 * q.j["knee" + side]) / 3, 0.105, 0.085, 0.04).ball((q.j["knee" + side] * 0.55 + q.j["foot" + side] * 0.45) + (0, 0, -0.015), (0.062, 0.09, 0.066), 0.03)
            c.limb(q.j["shoulder" + side], (q.j["shoulder" + side] + q.j["elbow" + side]) / 2, 0.075, 0.072, 0.04)
        with c.within(rot(*face), q.j["head"]):
            c.ball((0, 0.06, -0.025), (0.148, 0.15, 0.165), 0.02).ball((0, -0.035, 0.035), (0.122, 0.115, 0.11), 0.05).ball((0, 0.075, 0.065), (0.112, 0.085, 0.085), 0.04)
            c.ball((0, -0.118, 0.108), (0.036, 0.028, 0.03), 0.035).ball((0, -0.12, 0.03), (0.08, 0.05, 0.07), 0.05)
            for s in (-1, 1):
                c.ball((0.066 * s, -0.052, 0.088), (0.048, 0.046, 0.046), 0.04).ball((0.052 * s, 0.022, 0.158), (0.032, 0.02, 0.022), 0.014, cut=True)
                c.ball((0.052 * s, 0.018, 0.121), (0.026, 0.019, 0.02), 0.004).line([(0.024 * s, 0.024, 0.138), (0.052 * s, 0.039, 0.142), (0.08 * s, 0.024, 0.124)], [0.005, 0.0075, 0.005], 0.004, 4)
                c.line([(0.02 * s, 0.052, 0.148), (0.052 * s, 0.064, 0.145), (0.09 * s, 0.05, 0.116)], [0.008, 0.011, 0.006], 0.02, 4)
                c.ball((0.0145 * s, -0.026, 0.153), 0.0115, 0.008).ball((0.146 * s, -0.012, -0.01), (0.014, 0.036, 0.024), 0.008)
                c.line([(0, -0.06, 0.155), (0.018 * s, -0.058, 0.15), (0.034 * s, -0.066, 0.136)], [0.0115, 0.011, 0.005], 0.006, 3).line([(0, -0.081, 0.15), (0.014 * s, -0.08, 0.147), (0.028 * s, -0.071, 0.136)], [0.013, 0.012, 0.005], 0.006, 3)
            c.line([(0, 0.03, 0.146), (0, 0.0, 0.158), (0, -0.02, 0.166)], [0.01, 0.0125, 0.016], 0.014, 3).limb((-0.022, -0.07, 0.162), (0.022, -0.07, 0.162), 0.003, 0.003, 0.004, cut=True)
            for i in range(96 if curls else 0):
                y = 1 - 1.42 * (i + 0.5) / 96
                a, w = i * 2.39996 + r.uniform(-0.12, 0.12), np.sqrt(1 - y * y)
                o = V(np.sin(a) * w, y, np.cos(a) * w)
                if o[2] > 0.3 and y < 0.5 + 0.12 * np.cos(a * 3):
                    continue
                on = V(0, 0.06, -0.025) + o * (0.15, 0.155, 0.168)
                fall = V(0, -1, -0.25) - o * (V(0, -1, -0.25) @ o)
                fall = fall / max(np.linalg.norm(fall), 0.2) + np.cross(o, (0, 1, 0)) * r.uniform(-0.7, 0.7)
                side = np.cross(o, fall) * r.choice((-1, 1))
                long = r.uniform(0.8, 1.25)
                c.line([on, on + fall * 0.036 * long + side * 0.022 + o * 0.03, on + fall * 0.078 * long + side * 0.004 + o * 0.034, on + fall * 0.092 * long - side * 0.026 + o * 0.016, on + fall * 0.07 * long - side * 0.03 + o * 0.022], [0.026, 0.026, 0.022, 0.016, 0.008], 0.005, 4)
    return q


def pinion(c, turn, at, size=1.0, spread=1.0, many=11, seed=1):
    """A wing of heavy feathers, to -x and up from its root; spread: 1 wide open, 0 hanging down."""
    r = np.random.default_rng(seed)
    with c.within(turn, at, size):
        edge = along([(0.02, 0, 0), (-0.12, 0.2, 0.0), (-0.34 - 0.06 * spread, 0.3, -0.01), (-0.5 - 0.22 * spread, 0.25 + 0.1 * spread, -0.03), (-0.55 - 0.42 * spread, 0.12 + 0.26 * spread, -0.05)], 8)
        c.line(edge[::4], np.interp(np.linspace(0, 1, len(edge[::4])), (0, 0.3, 1), (0.07, 0.075, 0.03)), 0.03, 3)
        for reach, count, lift, wide in ((1.0, many, 0.0, 0.056), (0.6, many - 1, 0.028, 0.052), (0.33, many - 2, 0.05, 0.046)):
            for i in range(count):
                t = (i + 0.4) / count
                root = edge[min(int(t * (len(edge) - 1)), len(edge) - 1)]
                a = np.interp(t, (0, 0.5, 1), (0.05, 0.15 + 0.45 * spread, 0.3 + 1.0 * spread)) + 0.03 * r.normal()
                long = reach * np.interp(t, (0, 0.35, 0.8, 1), (0.42, 0.55, 0.66, 0.45))
                way = V(-np.sin(a), -np.cos(a), 0)
                c.line([root + (0, 0, lift), root + way * long * 0.5 + (0, 0, lift + 0.02), root + way * long + (0, 0, lift - 0.01)], [wide * 0.7, wide, wide * 0.55], 0.004, 3)
    return c


def disc(c, at, r, deep, k=0.006, turn=None):
    """A round plate that looks along z."""
    with c.within(turn, at):
        c.put(lambda x, y, z: over(np.hypot(x, y) - r, np.abs(z) - deep, 0.012), (-r, -r, -deep), (r, r, deep), k)
    return c


def leaves(c, points, r, many, seed=0, k=0.008, thick=0.22):
    """A bundle of laurel along a line: pointed leaves that lie over each other like tiles, thickest where `r` says."""
    q, dice = along(points, 10), np.random.default_rng(seed)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    at = lambda t: V(*[np.interp(t * d[-1], d, q[:, a]) for a in range(3)])
    c.line(q[::3], np.interp(np.linspace(0, 1, len(q[::3])), np.linspace(0, 1, len(r)), r) * 0.72, 0.02, 2)
    for i in range(many):
        t = (i + 0.5) / many
        w, way = np.interp(t, np.linspace(0, 1, len(r)), r), at(min(t + 0.02, 1)) - at(max(t - 0.02, 0))
        way /= np.linalg.norm(way)
        side = np.cross(way, (0, 0, 1.0))
        for a in np.linspace(-1.25, 1.25, 5) + dice.uniform(-0.12, 0.12, 5) + 0.25 * (i % 2):
            o = side * np.sin(a) + V(0, 0, np.cos(a))
            root = at(t) + o * w * 0.66
            tip = root + way * w * 1.15 + o * w * 0.42
            c.line([root, (root + tip) / 2 + o * w * 0.08, tip], [w * thick * 0.7, w * thick * 1.25, w * thick * 0.25], k, 2)
    return c


def ionic():
    """The head of a column: two rolls that end in spirals before and behind, eggs between them, a flower on the slab, a garland from eye to eye. The neck at 0; 1.68 wide, 1.15 high."""
    c = Clay((-0.92, -0.03, -0.8), (0.92, 1.2, 0.8), 0.0125)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z) - steps(y, ((-0.02, 0.45), (0.25, 0.46), (0.5, 0.5), (0.7, 0.56))), np.maximum(-0.02 - y, y - 0.74)), (-0.6, -0.02, -0.6), (0.6, 0.74, 0.6), 0.006)
    c.hoop((0, 0.44, 0), 0.5, 0.035, 0.006)
    # The slab, hollow on its four sides, with a lip above.
    def slab(x, y, z):
        lip = np.interp(y, (0.86, 0.95, 1.0, 1.02, 1.08, 1.16), (0.0, 0.035, 0.07, 0.03, 0.06, 0.07))
        a = np.maximum(np.abs(z) - 0.5 - 0.17 * (x / 0.78) ** 2 - lip, np.abs(x) - 0.58 - 0.17 * (z / 0.66) ** 2 - lip)
        return np.maximum(a, np.maximum(0.86 - y, y - 1.16)) * 0.7
    c.put(slab, (-0.86, 0.86, -0.78), (0.86, 1.16, 0.78), 0.004)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(z) - 0.47, np.abs(x) - 0.55), np.abs(y - 0.8) - 0.09) * 0.9, (-0.55, 0.7, -0.5), (0.55, 0.9, 0.5), 0.02)
    for s in (-1, 1):
        # The roll from front to back, drawn in at its middle by a belt of leaves.
        with c.within(None, (0.54 * s, 0.55, 0)):
            c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - np.interp(np.abs(z), (0, 0.08, 0.3, 0.46), (0.2, 0.2, 0.25, 0.31)), np.abs(z) - 0.47) * 0.85, (-0.34, -0.34, -0.47), (0.34, 0.34, 0.47), 0.008)
            for z in (-0.09, 0.0, 0.09):
                c.hoop((0, 0, z), 0.205, 0.03, 0.006, rot(0, 1.5708))
        for f in (-1, 1):
            scroll(c, (0.54 * s, 0.55, 0.5 * f), 0.285, 0.036, rot(0) if f > 0 else rot(np.pi), 2.3, 0.004, -s * f)
            c.line([(0.0, 0.875, 0.5 * f), (0.3 * s, 0.87, 0.5 * f), (0.54 * s, 0.835, 0.5 * f)], 0.036, 0.004, 4)
            c.ball((0.54 * s, 0.55, 0.51 * f), 0.06, 0.004)
            # A leaf that fills the corner between the eggs and the spiral.
            c.line([(0.3 * s, 0.72, 0.5 * f), (0.2 * s, 0.66, 0.54 * f), (0.27 * s, 0.6, 0.52 * f)], [0.045, 0.04, 0.02], 0.006, 4)
    for f in (-1, 1):
        for x in (-0.18, 0.0, 0.18):
            c.ball((x, 0.7, 0.51 * f), (0.062, 0.13, 0.07), 0.004)
            c.line([(x - 0.085, 0.84, 0.52 * f), (x - 0.08, 0.68, 0.55 * f), (x, 0.545, 0.55 * f), (x + 0.08, 0.68, 0.55 * f), (x + 0.085, 0.84, 0.52 * f)], 0.017, 0.004, 5)
        # The flower with two curled leaves over it.
        c.ball((0, 1.0, 0.56 * f), (0.1, 0.11, 0.09), 0.01).ball((0, 0.99, 0.65 * f), (0.045, 0.05, 0.045), 0.004)
        for a in np.arange(6) / 6 * TURN:
            c.ball((np.sin(a) * 0.1, 1.0 + np.cos(a) * 0.1, 0.6 * f), (0.045, 0.045, 0.035), 0.006)
        for s in (-1, 1):
            c.line([(0.06 * s, 1.05, 0.58 * f), (0.18 * s, 1.11, 0.6 * f), (0.25 * s, 1.02, 0.59 * f), (0.18 * s, 0.97, 0.58 * f)], [0.03, 0.036, 0.034, 0.02], 0.006, 5)
        fruit(c, [(-0.47, 0.47, 0.52 * f), (-0.25, 0.24, 0.5 * f), (0, 0.17, 0.5 * f), (0.25, 0.24, 0.5 * f), (0.47, 0.47, 0.52 * f)], [0.03, 0.06, 0.075, 0.06, 0.03], 15, 5, 0.006)
    return c


def satyr():
    """A keystone in the east: a wild old face with frowning brows, folds of cloth that hang from its horns beside the cheeks, a beard of leaves, flutes below. 0.9 wide, 1.75 high, its foot at 0."""
    c, r = Clay((-0.52, -0.04, -0.06), (0.52, 1.82, 0.62), 0.0098), np.random.default_rng(8)
    c.put(lambda x, y, z: np.maximum(np.abs(x) - np.interp(y, (0, 0.5, 1.2, 1.78), (0.29, 0.31, 0.4, 0.43)), np.maximum(np.maximum(-y, y - 1.76), np.maximum(-0.04 - z, z - np.interp(y, (0, 0.6, 1.2, 1.76), (0.14, 0.15, 0.2, 0.26))))) * 0.8, (-0.45, 0, -0.04), (0.45, 1.76, 0.27), 0.004)
    for i in range(5):
        c.limb(((i - 2) * 0.115, 0.05, 0.15), ((i - 2) * 0.12, 0.5, 0.16), 0.046, 0.046, 0.004)
    features(c, (0, 1.12, 0.22), 0.72, None, 0.6)
    # Brows drawn together, a broad nose, heavy cheeks.
    for s in (-1, 1):
        c.line([(0.02 * s, 1.2, 0.54), (0.11 * s, 1.27, 0.52), (0.22 * s, 1.24, 0.42)], [0.045, 0.05, 0.03], 0.015, 5).ball((0.045 * s, 1.045, 0.54), 0.036, 0.012)
        c.ball((0.105 * s, 1.155, 0.47), 0.03, 0.004)
        # The cloth.
        for i in range(5):
            t = i / 4
            c.line([((0.34 + 0.02 * t) * s, 1.5 - 0.05 * t, 0.3), ((0.42 + 0.02 * t) * s, 1.16 - 0.1 * t, 0.3 + 0.03 * t), ((0.34 - 0.0 * t) * s, 0.86 - 0.1 * t, 0.34), ((0.2 - 0.02 * t) * s, 0.94 - 0.14 * t, 0.36), ((0.15 - 0.01 * t) * s, 1.02 - 0.12 * t, 0.36)], [0.03, 0.038, 0.036, 0.03, 0.02], 0.006, 5)
        # Horns that roll over the temples.
        c.line([(0.1 * s, 1.44, 0.42), (0.24 * s, 1.5, 0.44), (0.35 * s, 1.42, 0.42), (0.33 * s, 1.31, 0.42), (0.26 * s, 1.33, 0.44)], [0.045, 0.05, 0.046, 0.036, 0.02], 0.008, 5)
        c.line([(0.01 * s, 0.965, 0.55), (0.09 * s, 0.95, 0.52), (0.17 * s, 0.87, 0.45), (0.2 * s, 0.78, 0.4)], [0.034, 0.036, 0.03, 0.012], 0.008, 4)
    c.ball((0, 1.42, 0.3), (0.26, 0.16, 0.16), 0.03)
    # A shell of leaves on its head, one of them turned over; the beard, and a fan of leaves under it.
    for a in np.linspace(-1.1, 1.1, 7):
        c.line([(np.sin(a) * 0.12, 1.4 + 0.04 * np.cos(a), 0.44), (np.sin(a) * 0.27, 1.45 + np.cos(a) * 0.16, 0.46), (np.sin(a) * 0.35, 1.48 + np.cos(a) * 0.24, 0.36)], [0.035, 0.056, 0.04], 0.006, 4)
    for i, (y, w, many) in enumerate(((0.9, 0.15, 7), (0.82, 0.12, 6))):
        for a in np.linspace(-1, 1, many):
            c.line([(a * w, y, 0.47 - 0.04 * abs(a)), (a * w * 1.25 + 0.01 * r.normal(), y - 0.09, 0.47 - 0.04 * abs(a)), (a * w * 0.9, y - 0.19 + 0.05 * abs(a), 0.42)], [0.032, 0.036, 0.014], 0.006, 4)
    for a in np.linspace(-1.25, 1.25, 7):
        c.line([(np.sin(a) * 0.05, 0.66, 0.26), (np.sin(a) * 0.16, 0.64 - np.cos(a) * 0.1, 0.3), (np.sin(a) * 0.23, 0.62 - np.cos(a) * 0.16, 0.22)], [0.034, 0.048, 0.03], 0.006, 4)
    return c


def lionhead():
    """A keystone in the west: a lion looks down over the arch, its mane in long locks. 1.36 wide, 1.5 high about 0."""
    c, r = Clay((-0.78, -0.92, -0.1), (0.78, 0.82, 0.9), 0.0128), np.random.default_rng(4)
    size = 1.0
    c.ball((0, 0.0, 0.1), (0.44, 0.52, 0.3), 0.05)
    with c.within(rot(0, 0.1), (0, 0.0, 0.36), 2.35 * size):
        c.ball((0, 0.02, -0.02), (0.14, 0.15, 0.15), 0.04).ball((0, 0.08, 0.075), (0.1, 0.055, 0.075), 0.04)
        c.ball((0, -0.03, 0.15), (0.08, 0.062, 0.09), 0.04).block((0, 0.032, 0.14), (0.034, 0.03, 0.075), 0.02, rot(0, 0.28), 0.02)
        c.line([(0, -0.09, 0.02), (0, -0.145, 0.1), (0, -0.155, 0.16)], [0.085, 0.06, 0.045], 0.03)
        c.ball((0, -0.095, 0.17), (0.046, 0.03, 0.1), 0.012, cut=True).limb((0, -0.12, 0.08), (0, -0.115, 0.16), 0.026, 0.02, 0.008)
        c.ball((0, 0.004, 0.225), (0.042, 0.02, 0.02), 0.008).limb((0, 0.0, 0.235), (0, -0.04, 0.23), 0.012, 0.008, 0.008)
        for s in (-1, 1):
            c.ball((0.042 * s, -0.045, 0.2), (0.046, 0.038, 0.045), 0.012)
            c.ball((0.054 * s, 0.05, 0.142), (0.027, 0.015, 0.02), 0.01, cut=True).ball((0.054 * s, 0.048, 0.126), 0.0185, 0.003).limb((0.022 * s, 0.075, 0.15), (0.088 * s, 0.07, 0.11), 0.019, 0.015, 0.012)
            c.ball((0.095 * s, -0.03, 0.07), (0.042, 0.055, 0.06), 0.03)
    # Three wreaths of locks: over the brow they stand up, beside the cheeks they fall.
    mane = []
    for z, out, long, many in ((0.42, 0.29, 0.3, 17), (0.28, 0.38, 0.4, 19), (0.12, 0.45, 0.36, 19)):
        for a in np.linspace(-2.75, 2.75, many) + r.uniform(-0.07, 0.07, many):
            up = np.cos(a)
            fall = (np.sin(a) * (0.75 if up > 0 else 0.4), up * 0.45 - 0.35 - 0.3 * abs(np.sin(a)), 0.12 * (up < 0.3) - 0.35 * (up > 0.3))
            mane.append(((np.sin(a) * out, up * out * 1.08 + 0.02, z), fall, long * r.uniform(0.85, 1.15) * (1.1 if up < -0.4 else 0.95), 0.062))
    locks(c, mane, r, 0.012)
    return c


def slab(c, w, h, r=0.0):
    """The ground of a relief."""
    return c.block((0, 0, -0.05), (w / 2, h / 2, 0.05), 0.002)


def ribbon(c, points, wide, thick=0.02, k=0.006):
    """A band of cloth on edge: a flat line that flutters."""
    p = along(points, 5)
    for a, b in zip(p[:-1], p[1:]):
        for o in (-1, 0, 1):
            c.limb(a + (0, o * wide * 0.4, 0), b + (0, o * wide * 0.4, 0), thick, thick, k)
    return c


def festoon():
    """A relief in the east: a great garland of fruit between two round nails, ribbons, a bunch that hangs from either. 3.2 wide, 1.8 high about 0."""
    c = Clay((-1.66, -0.96, -0.1), (1.66, 0.96, 0.42), 0.0155)
    slab(c, 3.16, 1.76)
    fruit(c, [(-1.0, 0.42, 0.08), (-0.78, 0.05, 0.14), (-0.42, -0.35, 0.19), (0, -0.48, 0.21), (0.42, -0.35, 0.19), (0.78, 0.05, 0.14), (1.0, 0.42, 0.08)], [0.08, 0.13, 0.2, 0.23, 0.2, 0.13, 0.08], 27, 3, 0.012)
    for s in (-1, 1):
        disc(c, (1.08 * s, 0.6, 0.08), 0.17, 0.07).hoop((1.08 * s, 0.6, 0.15), 0.13, 0.026, 0.005, rot(0, 1.5708)).ball((1.08 * s, 0.6, 0.16), 0.055, 0.006)
        # What hangs from the nail: bound with a band, wider below.
        c.line([(1.08 * s, 0.45, 0.08), (1.09 * s, 0.2, 0.1), (1.1 * s, 0.0, 0.1)], [0.08, 0.11, 0.13], 0.01, 4)
        for d in (-0.07, 0, 0.07):
            c.line([((1.08 + d * 0.6) * s, 0.42, 0.15), ((1.09 + d) * s, 0.2, 0.19), ((1.1 + d * 1.5) * s, 0.02, 0.2)], [0.02, 0.032, 0.03], 0.006, 4)
        c.limb((0.97 * s, 0.31, 0.16), (1.2 * s, 0.31, 0.16), 0.032, 0.032, 0.006)
        fruit(c, [(1.1 * s, -0.05, 0.12), (1.11 * s, -0.33, 0.15), (1.1 * s, -0.58, 0.1)], [0.15, 0.2, 0.12], 9, 20 + s, 0.012)
        # Ribbons to both sides.
        ribbon(c, [(1.2 * s, 0.62, 0.05), (1.32 * s, 0.7, 0.1), (1.42 * s, 0.56, 0.06), (1.5 * s, 0.6, 0.03)], 0.1)
        ribbon(c, [(1.22 * s, 0.5, 0.05), (1.36 * s, 0.36, 0.09), (1.44 * s, 0.18, 0.04)], 0.08)
        ribbon(c, [(0.95 * s, 0.6, 0.05), (0.78 * s, 0.7, 0.1), (0.64 * s, 0.56, 0.08), (0.5 * s, 0.64, 0.04)], 0.1)
        ribbon(c, [(0.97 * s, 0.5, 0.05), (0.72 * s, 0.42, 0.09), (0.56 * s, 0.32, 0.04)], 0.08)
    # Cloth folded over in the middle.
    c.block((0, 0.55, 0.02), (0.34, 0.22, 0.05), 0.03)
    for i in range(5):
        c.line([((i - 2) * 0.15, 0.76, 0.06), ((i - 2) * 0.155, 0.55, 0.09), ((i - 2) * 0.13, 0.33 + 0.03 * (i % 2), 0.05)], [0.03, 0.04, 0.03], 0.015, 4)
    return c


def horns():
    """A relief in the west: two horns of plenty, crossed and bound with a ribbon, fruit and ears of corn heaped in their mouths. 3 wide, 2.45 high about 0."""
    c, r = Clay((-1.56, -1.28, -0.1), (1.56, 1.28, 0.46), 0.0165), np.random.default_rng(6)
    slab(c, 2.96, 2.4)
    for s, lift in ((-1, 0.05), (1, 0.0)):
        path = [(-0.78 * s, 0.18, 0.12 + lift), (-0.5 * s, -0.22, 0.14 + lift), (-0.1 * s, -0.45, 0.13 + lift), (0.35 * s, -0.68, 0.1 + lift), (0.72 * s, -0.95, 0.06), (0.95 * s, -0.98, 0.04)]
        wide = [0.24, 0.2, 0.16, 0.12, 0.075, 0.03]
        c.line(path, wide, 0.012, 6)
        # It winds: rings slantwise about it.
        q = along(path, 7)
        for i in range(2, len(q) - 3):
            w, way = np.interp(i / (len(q) - 1), np.linspace(0, 1, 6), wide), q[i + 1] - q[i - 1]
            c.hoop(q[i], w * 0.99, w * 0.11, 0.005, rot(0, 0, np.arctan2(-way[0], way[1])))
        c.hoop((-0.8 * s, 0.24, 0.13 + lift), 0.25, 0.045, 0.01, rot(0, 0, 0.6 * s), 0.7)
        # Leaves over the rim, great round fruit, corn that stands up behind them.
        for a in np.linspace(-1.2, 1.2, 5):
            leaf(c, (-0.82 * s + np.sin(a) * 0.16, 0.28, 0.2), (np.sin(a), 0.1 - 0.5 * np.cos(a), 0.2), (0, 0, 1), 0.26, 0.1, 0.008, 2, 0.026, 0.4)
        for x, y, z, w in ((-0.86, 0.47, 0.24, 0.16), (-0.6, 0.5, 0.22, 0.14), (-0.74, 0.7, 0.18, 0.14), (-1.04, 0.62, 0.16, 0.12), (-0.98, 0.4, 0.22, 0.1), (-0.5, 0.68, 0.14, 0.1), (-0.88, 0.86, 0.12, 0.1), (-0.42, 0.44, 0.17, 0.09)):
            c.ball((x * s, y, z), w, 0.006)
        for i in range(16):
            c.ball(((-0.44 - 0.03 * (i % 4)) * s, 0.86 - 0.045 * i / 2, 0.14 + 0.03 * (i % 3)), 0.04, 0.004)
        for a in np.linspace(-0.9, 0.75, 8):
            o = V(np.sin(a) * -s, np.cos(a), 0)
            root = V(-0.78 * s, 0.6, 0.06) + o * 0.18
            c.line([root, root + o * 0.17 + (0, 0, 0.05), root + o * (0.32 + 0.08 * r.random()) + (0.03 * s, 0, 0.02)], [0.035, 0.05, 0.015], 0.006, 3)
        # Ribbons that flutter, a shell below.
        ribbon(c, [(-0.95 * s, 0.05, 0.03), (-1.18 * s, -0.12, 0.1), (-1.0 * s, -0.3, 0.05), (-1.22 * s, -0.48, 0.09), (-1.08 * s, -0.7, 0.05), (-1.2 * s, -0.86, 0.02)], 0.12)
        for a in np.linspace(-1.1, 1.1, 7):
            b = a + 0.35 * s
            c.line([(-0.16 * s, -0.58, 0.05), (-0.16 * s - np.sin(b) * 0.2 - 0.12 * s, -0.62 - np.cos(b) * 0.24, 0.1), (-0.16 * s - np.sin(b) * 0.3 - 0.16 * s, -0.62 - np.cos(b) * 0.4, 0.03)], [0.02, 0.045, 0.045], 0.006, 4)
    c.ball((0.0, -0.44, 0.24), (0.13, 0.15, 0.1), 0.02)
    for s in (-1, 1):
        c.line([(0.05 * s, -0.4, 0.28), (0.24 * s, -0.24, 0.28), (0.2 * s, -0.1, 0.26), (0.04 * s, -0.36, 0.28)], [0.03, 0.045, 0.04, 0.03], 0.008, 5)
    return c


def swag():
    """A bundle of laurel under the plate with the words: 3.45 wide, 0.46 high, hanging a little; its middle at 0."""
    c = Clay((-1.82, -0.4, -0.1), (1.82, 0.34, 0.42), 0.0155)
    for s in (-1, 1):
        leaves(c, [(1.7 * s, 0.12, 0.05), (1.2 * s, 0.05, 0.1), (0.6 * s, -0.03, 0.13), (0.02 * s, -0.06, 0.14)], [0.07, 0.14, 0.18, 0.2], 21, 3 + s)
        c.limb((1.62 * s, 0.1, 0.05), (1.78 * s, 0.14, 0.04), 0.045, 0.02, 0.01)
    for d in (-0.07, 0.0, 0.07):
        c.hoop((d, -0.06, 0.14), 0.2, 0.035, 0.006, rot(0, 0, 1.5708))
    return c


def drop():
    """A round nail with a ribbon, and a tail of leaves that hangs from it: beside the plate with the words. 0.62 wide, its top at 0, 1.75 long."""
    c = Clay((-0.4, -1.86, -0.08), (0.4, 0.06, 0.4), 0.0105)
    disc(c, (0, -0.18, 0.06), 0.18, 0.06).hoop((0, -0.18, 0.12), 0.145, 0.026, 0.005, rot(0, 1.5708)).hoop((0, -0.18, 0.13), 0.075, 0.02, 0.005, rot(0, 1.5708)).ball((0, -0.18, 0.13), 0.035, 0.004)
    ribbon(c, [(-0.15, -0.26, 0.05), (-0.27, -0.36, 0.08), (-0.24, -0.6, 0.05), (-0.3, -0.72, 0.03)], 0.02, 0.028)
    ribbon(c, [(0.15, -0.24, 0.05), (0.24, -0.38, 0.09), (0.31, -0.52, 0.05), (0.29, -0.62, 0.03)], 0.04, 0.028)
    leaves(c, [(0, -0.38, 0.06), (0.0, -0.75, 0.1), (0.02, -1.2, 0.08), (0.03, -1.78, 0.03)], [0.1, 0.155, 0.11, 0.03], 17, 9, 0.006, 0.28)
    for i in range(9):
        c.ball((0.07 * np.sin(i * 2.4), -0.5 - 0.09 * i, 0.215 - 0.012 * i), 0.034, 0.004)
    return c


def majesty():
    """The royal arms over the round gable, by Francisco Gutiérrez: an oval shield in a rolled frame under a crown, the collar of the Golden Fleece about it; Fame, who has just come
    down with one wing still spread, holds the crown; a winged child lifts the shield before a great hollow cloak. 5.4 wide, 6 high, its foot at 0."""
    c, r = Clay((-3.05, -0.05, -0.85), (2.55, 6.15, 1.35), 0.0265), np.random.default_rng(11)
    # The stone it is held by, behind.
    c.block((0.1, 1.9, -0.45), (0.9, 1.9, 0.36), 0.05).block((0.05, 0.1, 0.0), (0.7, 0.12, 0.5), 0.05)

    # The shield: broad above, narrow below, its rim rolled outwards; it leans a little forward.
    with c.within(rot(0, 0.06), (0.18, 2.52, 0.28)):
        half = ((-1.62, 0.12), (-1.35, 0.42), (-0.9, 0.62), (-0.2, 0.8), (0.5, 0.92), (1.1, 0.98), (1.45, 0.86), (1.66, 0.45))
        def body(x, y, z):
            w = steps(y, half)
            edge = np.maximum(np.abs(x) - w, np.abs(y) - 1.64)
            return over(np.abs(z) - 0.12 - 0.2 * np.clip(1 - (x / 0.95) ** 2, 0, 1), edge, 0.05) * 0.7
        c.put(body, (-1.05, -1.66, -0.4), (1.05, 1.68, 0.4), 0.02)
        for s in (-1, 1):
            c.line([(0.06 * s, -1.6, 0.16), (0.5 * s, -1.25, 0.18), (0.72 * s, -0.7, 0.16), (0.92 * s, 0.1, 0.14), (1.08 * s, 0.95, 0.14), (1.0 * s, 1.5, 0.18), (0.66 * s, 1.78, 0.24), (0.36 * s, 1.55, 0.3)], [0.06, 0.09, 0.09, 0.1, 0.13, 0.15, 0.13, 0.08], 0.03, 7)
            c.line([(0.86 * s, 0.4, 0.2), (0.86 * s, 1.05, 0.24), (0.7 * s, 1.42, 0.27)], [0.03, 0.05, 0.03], 0.02, 5)
        front = lambda x: 0.33 + 0.0 * x - 0.2 * (x / 0.95) ** 2 - 0.0
        # Its quarters, and the small shield in the middle with castles and lions.
        for x in (-0.36, 0.36):
            c.line([(x * 1.1, 1.2, front(x)), (x, 0.3, front(x)), (x * 0.6, -0.95, front(x * 0.6))], 0.022, 0.006, 5)
        for y, w in ((0.62, 0.8), (-0.22, 0.7), (-0.85, 0.5)):
            c.line([(-w, y, front(w)), (0, y, front(0)), (w, y, front(w))], 0.022, 0.006, 6)
        c.put(lambda x, y, z: np.maximum(np.abs(x) - 0.3 * np.sqrt(np.clip(1 - (np.clip(-0.08 - y, 0, 1) / 0.34) ** 2, 0, 1)), np.maximum(y - 0.36, np.abs(z - 0.32) - 0.075)) * 0.7, (-0.32, -0.44, 0.2), (0.32, 0.38, 0.42), 0.006)
        c.limb((0, 0.34, 0.41), (0, -0.4, 0.41), 0.014, 0.014, 0.004).limb((-0.29, 0.02, 0.41), (0.29, 0.02, 0.41), 0.014, 0.014, 0.004).ball((0, 0.02, 0.41), (0.075, 0.095, 0.03), 0.006)
        for x, y, castle in ((-0.15, 0.2, 1), (0.15, 0.2, 0), (-0.13, -0.18, 0), (0.13, -0.18, 1)):
            if castle:
                c.block((x, y - 0.02, 0.4), (0.06, 0.05, 0.02), 0.004)
                for d in (-0.045, 0, 0.045):
                    c.block((x + d, y + 0.05, 0.4), (0.016, 0.03, 0.02), 0.003)
            else:
                c.line([(x - 0.04, y - 0.07, 0.4), (x + 0.01, y, 0.41), (x, y + 0.07, 0.4)], [0.018, 0.03, 0.026], 0.008).limb((x, y, 0.41), (x + 0.06, y + 0.02, 0.4), 0.014, 0.01, 0.006)
        for x in np.linspace(-0.72, -0.44, 4):
            c.limb((x, 0.72, front(x) + 0.0), (x * 1.04, 1.12, front(x)), 0.026, 0.026, 0.006)
        for x, y in ((0.52, 0.42), (0.68, 0.42), (0.6, 0.26), (0.5, 0.1), (0.66, 0.1), (0.57, -0.06)):
            c.ball((x, y, front(x)), (0.06, 0.06, 0.03), 0.006)
        for x, y in ((0.5, 1.05), (0.68, 1.05), (0.58, 0.9), (0.5, 0.76), (0.68, 0.76), (-0.62, 0.42), (-0.48, 0.3), (-0.62, 0.16), (-0.48, 0.02)):
            c.ball((x, y, front(x)), (0.024, 0.05, 0.028), 0.004).ball((x, y - 0.02, front(x)), (0.05, 0.02, 0.026), 0.004)
        c.line([(0.12, -0.75, 0.31), (0.3, -0.52, 0.31), (0.38, -0.36, 0.3)], [0.04, 0.07, 0.05], 0.015).limb((0.3, -0.5, 0.32), (0.42, -0.6, 0.3), 0.026, 0.018, 0.01)
        c.line([(-0.02, -1.25, 0.28), (0.08, -1.08, 0.3), (0.06, -0.94, 0.3)], [0.03, 0.05, 0.04], 0.012)
        for d in (-0.1, 0.02, 0.14):
            c.limb((-0.5 + d, -0.66, front(0.4)), (-0.3 + d, -0.38, front(0.25)), 0.024, 0.024, 0.006)
        # A shell over the shield, and two great scrolls that carry the crown.
        for a in np.linspace(-1.15, 1.15, 11):
            c.line([(np.sin(a) * 0.1, 1.98, 0.3), (np.sin(a) * 0.36, 1.98 - np.cos(a) * 0.3, 0.42), (np.sin(a) * 0.62, 1.92 - np.cos(a) * 0.56, 0.42)], [0.04, 0.06, 0.075], 0.01, 4)
        for s in (-1, 1):
            c.line([(0.25 * s, 1.5, 0.12), (0.52 * s, 1.95, 0.2), (0.62 * s, 2.3, 0.3), (0.5 * s, 2.52, 0.42)], [0.16, 0.19, 0.19, 0.12], 0.03, 6)
            scroll(c, (0.56 * s, 2.26, 0.42), 0.25, 0.085, None, 1.5, 0.01, s).limb((0.56 * s, 2.26, 0.0), (0.56 * s, 2.26, 0.42), 0.2, 0.2, 0.02)
        # The collar: plates with crosses and pointed flames in turn; at its end below the ram's fleece.
        hang = along([(-0.86, 1.5, 0.3), (-0.55, 1.2, 0.44), (0, 1.08, 0.5), (0.55, 1.2, 0.44), (0.86, 1.5, 0.3)], 12)
        for i, p in enumerate(hang[1:-1:4]):
            way = np.arctan2(p[1] - 1.9, p[0]) + 1.5708
            if i % 2:
                c.block(p, (0.1, 0.1, 0.04), 0.004, rot(0, 0, -way)).ball(p + (0, 0, 0.05), 0.045, 0.004)
            else:
                c.ball(p + (0, 0, 0.02), 0.075, 0.006)
                for d in (-0.6, -0.2, 0.2, 0.6):
                    c.limb(p, p + (np.sin(d) * 0.15, -np.cos(d) * 0.15, 0.0), 0.03, 0.012, 0.004)
    low = along([(-0.42, 1.75, 0.5), (-0.38, 1.35, 0.66), (-0.05, 1.0, 0.72), (0.25, 1.15, 0.72), (0.42, 1.55, 0.62)], 9)
    c.line(low[::4], 0.05, 0.03, 3)
    for i, p in enumerate(low[1:-1:4]):
        (c.block(p + (0, 0, 0.03), (0.1, 0.1, 0.06), 0.004, rot(0, 0, 0.3 * i)).ball(p + (0, 0, 0.09), 0.045, 0.004)) if i % 2 else c.ball(p + (0, 0, 0.03), 0.09, 0.006)
    c.line([(0.12, 1.0, 0.68), (0.2, 0.75, 0.7), (0.12, 0.45, 0.62)], [0.09, 0.13, 0.08], 0.03, 5)
    # The cloth that runs out under it all.
    cloth(c, [[(-0.35 + 0.8 * t, 1.35, 0.1), (-0.3 + 0.85 * t, 0.95, 0.36 + 0.06 * np.sin(t * 3)), (-0.3 + 0.72 * t, 0.5, 0.45), (-0.5 + 0.68 * t, 0.14, 0.52)] for t in np.linspace(0, 1, 5)], 0.04, 0.1, 6, 2, 0.03, 0.0, (0, 0, 1), 0.6, 0.12)

    # The crown: a ring with pearls, leaves turned over, a soft cap that swells between its bands, a ball and the cross of bronze.
    with c.within(rot(0, 0.1), (0.14, 4.62, 0.3)):
        c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x, z) - 0.56 - 0.1 * y) - 0.055, np.abs(y - 0.1) - 0.12) * 0.9, (-0.75, -0.04, -0.75), (0.75, 0.24, 0.75), 0.004)
        c.hoop((0, 0.0, 0), 0.6, 0.045, 0.006).hoop((0, 0.2, 0), 0.62, 0.04, 0.006)
        c.put(lambda x, y, z: (np.sqrt((np.hypot(x, z) / 0.6) ** 2 + ((y - 0.32) / 0.46) ** 2) - 1) * 0.42 - 0.035 * np.abs(np.cos(np.arctan2(x, z) * 4)), (-0.68, 0.1, -0.68), (0.68, 0.84, 0.68), 0.02)
        for a in np.arange(20) / 20 * TURN:
            c.ball((np.sin(a) * 0.63, 0.1, np.cos(a) * 0.63), 0.045, 0.004)
        for i in range(8):
            a = (i + 0.0) / 8 * TURN
            o, side = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a))
            for w in (-1, 0, 1):
                c.line([o * 0.62 + (0, 0.22, 0) + side * 0.03 * w, o * 0.74 + (0, 0.4, 0) + side * 0.11 * w, o * 0.86 + (0, 0.46 - 0.05 * abs(w), 0) + side * 0.15 * w, o * 0.88 + (0, 0.34, 0) + side * 0.13 * w], [0.05, 0.065, 0.06, 0.035], 0.01, 4)
            b = a + TURN / 16
            q = V(np.sin(b), 0, np.cos(b))
            c.limb(q * 0.63 + (0, 0.2, 0), q * 0.76 + (0, 0.36, 0), 0.035, 0.03, 0.01).ball(q * 0.78 + (0, 0.4, 0), 0.078, 0.006)
            for t in np.linspace(0.12, 0.95, 6):
                c.ball(o * 0.66 * np.cos(t * 1.4) + (0, 0.34 + 0.5 * np.sin(t * 1.4), 0), 0.05, 0.006)
        c.ball((0, 0.92, 0), 0.15, 0.01).limb((0, 1.0, 0), (0, 1.42, 0), 0.034, 0.03, 0.01).limb((-0.15, 1.27, 0), (0.15, 1.27, 0), 0.028, 0.028, 0.006)
        for p in ((0, 1.44, 0), (-0.17, 1.27, 0), (0.17, 1.27, 0)):
            c.ball(p, 0.046, 0.006)

    # Fame. Drawn for somebody 1.8 metres tall; she has just come down before the gable, looks up and holds the crown with her left hand.
    j = dict(pelvis=(0, 0.62, 0), waist=(-0.06, 0.78, 0.03), chest=(-0.13, 0.99, 0.05), neck=(-0.15, 1.155, 0.05), head=(-0.13, 1.325, 0.08), hipR=(-0.09, 0.6, 0.02), hipL=(0.1, 0.6, 0.03), kneeR=(0.03, 0.24, 0.25), kneeL=(0.23, 0.3, 0.27), footR=(-0.2, -0.06, 0.06),
             footL=(0.06, -0.12, 0.22), shoulderR=(-0.31, 1.06, 0.1), shoulderL=(0.05, 1.12, 0.0), elbowR=(-0.43, 0.82, 0.14), handR=(-0.34, 0.6, 0.22), elbowL=(0.17, 1.36, -0.04), handL=(0.3, 1.52, 0.06))
    p = Person(cell=0.1, **j)
    p.c = c
    with c.within(rot(0.12), (-1.2, 1.0, 0.34), 2.42):
        p.body(True, 0.96).leg("R").leg("L")
        for s, d in ((-1, 0.0), (1, 0.04)):
            c.ball(p.j["chest"] + (0.08 * s, 0.025, 0.095 - d), (0.066, 0.062, 0.062), 0.03)
        p.arm("R", None, ((0.2, 0, 1), (0.1, -1, 0.1)), 1.05).arm("L", None, ((0.5, 0.2, 0.4), (0.4, 0.9, 0)), 1.05)
        p.face(0.75, -0.42, 0.1, hair="short", seed=5, size=1.08)
        with c.within(rot(0.75, -0.42, 0.1), p.j["head"], 1.08):
            # Hair combed back and tied behind, its end loose in the wind.
            c.ball((0, 0.05, -0.02), (0.086, 0.092, 0.105), 0.012).ball((0, 0.03, -0.14), (0.05, 0.05, 0.05), 0.02)
            for a in np.linspace(-1.5, 1.5, 11):
                c.line([(np.sin(a) * 0.05, 0.075 + 0.045 * np.cos(a), 0.075 - 0.02 * abs(a)), (np.sin(a) * 0.088, 0.05 + 0.095 * np.cos(a), 0.0), (np.sin(a) * 0.05, 0.03 + 0.05 * np.cos(a), -0.12)], [0.012, 0.014, 0.011], 0.006, 5)
            for d in (-0.03, 0.0, 0.03):
                c.line([(d * 0.5, 0.03, -0.17), (d, -0.03, -0.24), (d * 1.6, -0.12, -0.22), (d * 2.2, -0.19, -0.27)], [0.024, 0.028, 0.02, 0.008], 0.01, 5)
        # The skirt: close about the hips, drawn over the thighs, blown to her right below the knees.
        rings = ((0.76, -0.03, 0.02, 0.165, 0.14), (0.6, 0.0, 0.03, 0.21, 0.17), (0.42, 0.07, 0.12, 0.215, 0.17), (0.25, 0.1, 0.18, 0.225, 0.175), (0.12, 0.0, 0.15, 0.24, 0.18), (0.02, -0.1, 0.1, 0.23, 0.17))
        cloth(c, [[(x + np.sin(a) * w, y + 0.03 * np.sin(a * 2 + 1) * (y < 0.2), z + np.cos(a) * d) for y, x, z, w, d in rings] for a in np.linspace(-2.6, 2.6, 9)], 0.016, 0.055, 13, 3, 0.02, 0.12, hem=0.1)
        # Turned over at the waist, a loop of it over her arm, a band across the breast.
        cloth(c, [[(-0.03 + np.sin(a) * 0.17, 0.8 + 0.03 * np.sin(a), 0.02 + np.cos(a) * 0.145), (np.sin(a) * 0.225, 0.72 + 0.04 * np.sin(a), 0.04 + np.cos(a) * 0.2), (0.02 + np.sin(a) * 0.25, 0.58 + 0.08 * np.sin(a), 0.07 + np.cos(a) * 0.23)] for a in np.linspace(-2.2, 2.0, 7)], 0.016, 0.045, 10, 4, 0.016, 0.1, hem=0.2)
        cloth(c, [[(-0.27, 0.83, 0.1 + 0.0 * i), (-0.36 - 0.05 * i, 0.72, 0.2 + 0.02 * i), (-0.4 - 0.03 * i, 0.58 - 0.03 * i, 0.26), (-0.3 - 0.02 * i, 0.44 - 0.05 * i, 0.24), (-0.27, 0.5 - 0.04 * i, 0.18)] for i in range(3)], 0.018, 0.03, 4, 5, 0.012, 0.1)
        cloth(c, [[(0.04, 1.14 - 0.035 * i, 0.09), (-0.08 + 0.01 * i, 0.99 - 0.06 * i, 0.185), (-0.2 + 0.01 * i, 0.88 - 0.05 * i, 0.175), (-0.29, 0.86 - 0.05 * i, 0.08)] for i in range(4)], 0.014, 0.022, 5, 6, 0.012, 0.0)
        # What flies back from her feet.
        cloth(c, [[(-0.1 + 0.05 * i, 0.3 - 0.03 * i, 0.16), (-0.28 + 0.04 * i, 0.12 - 0.04 * i, 0.14), (-0.38 + 0.06 * i, -0.08 - 0.03 * i, 0.12), (-0.24 + 0.05 * i, -0.24 + 0.01 * i, 0.16), (-0.02 + 0.03 * i, -0.2 + 0.035 * i, 0.18)] for i in range(5)], 0.02, 0.05, 6, 7, 0.02, 0.1, hem=0.1)
    # One wing folded beside her, the other still high behind her back; cloth fills between.
    pinion(c, rot(-0.35, 0.0, -0.1), (-1.8, 3.3, 0.0), 1.55, 0.25, 9, 3)
    c.limb((-1.5, 3.3, 0.4), (-1.85, 3.3, 0.0), 0.17, 0.13, 0.06)
    pinion(c, rot(0.35, 0, -0.55), (-1.5, 3.6, -0.3), 1.0, 0.9, 9, 8)
    c.limb((-1.5, 3.3, 0.2), (-1.52, 3.65, -0.3), 0.16, 0.09, 0.05)
    c.line([(-1.45, 1.6, 0.1), (-1.25, 2.3, 0.0), (-1.2, 3.0, 0.1), (-0.6, 2.8, -0.25)], [0.2, 0.3, 0.26, 0.3], 0.08, 5)

    # The cloak on the other side: a great hollow billow, long folds along its edge, that rolls back over itself.
    def arc(a, rx, ry, z):
        return V(1.32 + np.cos(a) * rx, 2.02 + np.sin(a) * ry, z)
    way = np.linspace(1.85, -2.1, 9)
    ends = lambda i: 0.35 + 0.65 * np.sin(np.clip((i + 0.6) / 9.2, 0, 1) * np.pi) ** 0.6
    cloth(c, [[arc(a, rx * (1 if k in range(2, 7) else ends(k) * 1.1), ry, z) for k, a in enumerate(way)] for rx, ry, z in ((0.2, 0.3, -0.2), (0.5, 0.62, -0.24), (0.78, 0.92, -0.08), (0.96, 1.12, 0.2), (1.06, 1.22, 0.44), (1.0, 1.18, 0.62), (0.9, 1.08, 0.6))], 0.05, 0.12, 9, 8, 0.03, -0.3, (0, 0, 1), 0.42)
    cloth(c, [[(0.95 + 0.1 * i, 3.3 - 0.05 * i, 0.35), (0.9 + 0.12 * i, 2.9, 0.5), (0.98 + 0.1 * i, 2.5, 0.42)] for i in range(4)], 0.05, 0.07, 4, 9, 0.04, 0.0)
    # The child: it holds on to the rim of the shield, looks back under its arm, one leg drawn up.
    boy(c, r, (1.02, 0.42, 0.62), -0.5, dict(pelvis=(0, 0.52, 0.0), waist=(0.03, 0.67, 0.03), chest=(0.07, 0.85, 0.03), neck=(0.09, 1.0, 0.03), head=(0.14, 1.17, 0.05), hipR=(-0.105, 0.5, 0.02), hipL=(0.105, 0.5, 0.0), kneeR=(-0.24, 0.46, 0.24), footR=(-0.46, 0.34, 0.3),
                                            kneeL=(0.04, 0.25, 0.1), footL=(-0.02, -0.03, 0.06), shoulderR=(-0.1, 0.97, 0.08), shoulderL=(0.24, 0.94, -0.02), elbowR=(-0.18, 1.2, 0.18), handR=(-0.3, 1.38, 0.2), elbowL=(0.2, 1.22, 0.14), handL=(-0.02, 1.42, 0.2)), (0.3, 0.1, 0.25), 1.5)
    pinion(c, np.diag([-1.0, 1.0, 1.0]) @ rot(0.2, 0, -1.0), (1.55, 1.75, 0.42), 0.72, 0.6, 8, 5)
    c.limb((1.25, 1.7, 0.6), (1.56, 1.78, 0.42), 0.14, 0.08, 0.04)
    cloth(c, [[(0.55, 1.62 - 0.1 * i, 0.55), (0.78, 1.55 - 0.13 * i, 0.98), (1.15, 1.42 - 0.1 * i, 1.0), (1.45, 1.3 - 0.04 * i, 0.72)] for i in range(4)], 0.035, 0.06, 5, 10, 0.03, 0.0)
    return c


def sitting(at, turn=0.0, seed=1, face=(0, 0), box=((-0.75, -0.75, -0.42), (0.75, 1.32, 0.78)), curls=True, **joints):
    """One of the children on the low storey: it sits at the edge of its block, the seat at 0, a cloth under it and over its lap. In its own size; two times larger on the gate."""
    c, r = Clay(*box, 0.0098), np.random.default_rng(seed)
    j = dict(pelvis=(0, 0.13, 0), waist=(0, 0.28, 0.02), chest=(0, 0.46, 0.02), neck=(0, 0.61, 0.02), head=(0, 0.8, 0.04), hipR=(-0.105, 0.1, 0.03), hipL=(0.105, 0.1, 0.03), kneeR=(-0.17, 0.1, 0.36), kneeL=(0.17, 0.1, 0.36), footR=(-0.18, -0.24, 0.32), footL=(0.18, -0.24, 0.36),
             shoulderR=(-0.17, 0.56, 0.02), shoulderL=(0.17, 0.56, 0.02))
    j.update({k: V(*v) for k, v in joints.items()})
    boy(c, r, at, turn, j, face, 1.0, curls)
    # Between the legs and over the edge of the seat, then over both hips to the seat again.
    k0, k1 = V(*j["kneeR"]), V(*j["kneeL"])
    c.ball((0, 0.0, -0.02), (0.31, 0.035, 0.24), 0.02)
    cloth(c, [[(x, 0.03, -0.16), (x * 1.04, 0.03, 0.08), (x * 1.05, 0.015, 0.25), (x * 1.1, -0.1, 0.29), (x * 1.12, -0.24 - 0.05 * np.sin(x * 14 + seed), 0.285)] for x in np.linspace(-0.32, 0.32, 6)], 0.013, 0.035, 9, seed, 0.012, 0.25, hem=0.2)
    lap = []
    for t in np.linspace(0, 1, 7):
        x = -0.245 + 0.49 * t
        thigh = 0.115 * np.exp(-((x + 0.115) / 0.075) ** 2) + 0.115 * np.exp(-((x - 0.115) / 0.075) ** 2)
        knee = k0 * np.clip(1.5 - 2 * t, 0, 1) + k1 * np.clip(2 * t - 0.5, 0, 1)
        lift = lambda f: (0.115 + (knee[1] - 0.1) * f + thigh)
        lap.append([(x * 0.95, 0.24 - 0.02 * np.sin(t * 9), 0.1 + 0.03 * np.sin(t * np.pi)), (x * 1.02, lift(0.3) + 0.005, 0.13), (x * 1.04 + (knee[0] - x) * 0.12, lift(0.55), 0.2), (x * 1.08 + (knee[0] - x) * 0.25, lift(0.75) - 0.02 - 0.05 * (abs(t - 0.5) < 0.2), 0.27)])
    lap.insert(0, [(-0.25, 0.2, 0.02), (-0.27, 0.12, 0.08), (-0.27, 0.06, 0.14), (-0.28, 0.02, 0.18)])
    lap.append([(0.25, 0.2, 0.02), (0.27, 0.12, 0.08), (0.27, 0.06, 0.14), (0.28, 0.02, 0.18)])
    cloth(c, lap, 0.012, 0.022, 9, seed + 1, 0.012, 0.0, (0, 1, 0.3), hem=0.15)
    return c


def helm(c, at, turn, size=1.0, crest="hair", seed=1):
    """An empty helmet of the ancients: a deep bowl, a visor that runs out into a beak, plates over the cheeks, a neck; what crowns it. The middle of the head at 0, drawn for a head 0.2 wide."""
    r = np.random.default_rng(seed)
    with c.within(turn, at, size):
        # The bowl and the plates in one, open before the face.
        c.put(lambda x, y, z: np.maximum((np.sqrt((x / 0.122) ** 2 + ((y - 0.03) / np.where(y > 0.03, 0.14, 0.23)) ** 2 + ((z + 0.01) / 0.15) ** 2) - 1) * 0.115, -0.15 - y) * 0.9, (-0.14, -0.16, -0.18), (0.14, 0.18, 0.16), 0.006)
        c.cut(lambda x, y, z: np.maximum(np.abs(x) - 0.068 - 0.12 * np.clip(y + 0.08, -0.1, 0.09), np.maximum(y - 0.02, 0.0 - z)) * 0.9, (-0.1, -0.2, 0.0), (0.1, 0.02, 0.2), 0.004, 0.03)
        # The visor, pushed up a little.
        def visor(x, y, z):
            far = np.hypot(x * 1.12, z + 0.01)
            point = 0.17 + 0.085 * np.clip(1 - np.abs(x) / 0.085, 0, 1)
            return np.maximum(np.maximum(np.abs(y - 0.055 + 0.42 * (z - 0.12) + 1.6 * x * x) - 0.012, far - point), np.maximum(0.115 - far, 0.02 - z)) * 0.7
        c.put(visor, (-0.16, -0.06, 0.0), (0.16, 0.13, 0.28), 0.006)
        c.line([(-0.125, 0.035, 0.0), (-0.09, 0.06, 0.095), (0, 0.075, 0.145), (0.09, 0.06, 0.095), (0.125, 0.035, 0.0)], 0.013, 0.004, 5)
        for s in (-1, 1):
            c.ball((0.124 * s, 0.02, 0.0), (0.016, 0.03, 0.03), 0.004).ball((0.135 * s, 0.02, 0.0), 0.012, 0.004)
            scroll(c, (0.118 * s, 0.09, -0.03), 0.045, 0.011, rot(1.5708, 0, 0.3), 1.3, 0.004)
        for y, z, w in ((-0.07, -0.13, 0.12), (-0.11, -0.145, 0.125), (-0.15, -0.165, 0.13)):
            c.line([(-w, y + 0.02, 0.0), (-w * 0.72, y, z * 0.72), (0, y - 0.01, z), (w * 0.72, y, z * 0.72), (w, y + 0.02, 0.0)], 0.017, 0.006, 5)
        c.line([(0, 0.165, 0.09), (0, 0.18, 0.0), (0, 0.13, -0.12)], [0.012, 0.018, 0.012], 0.01, 5)
        top = along([(0, 0.15, 0.13), (0, 0.23, 0.09), (0, 0.265, 0.0), (0, 0.23, -0.12), (0, 0.11, -0.2), (0, -0.04, -0.22)], 6)
        if crest == "hair":
            c.line(top[::3], [0.026, 0.036, 0.042, 0.042, 0.038, 0.034, 0.03, 0.026, 0.02, 0.016, 0.012][:len(top[::3])], 0.02, 2)
            c.line([(0, 0.16, 0.1), (0, 0.19, 0.0), (0, 0.14, -0.11)], 0.024, 0.02, 5)
            for i in range(30):
                q = top[int(i / 29 * (len(top) - 1))]
                o = (q - (0, 0.02, -0.02)) / np.linalg.norm(q - (0, 0.02, -0.02))
                back = V(0, o[2], -o[1])
                for s in (-1, 1):
                    c.line([q + (0.014 * s, 0, 0), q + o * 0.035 + (0.026 * s, 0, 0), q + o * 0.06 + (0.016 * s, 0, 0) + back * 0.03], [0.018, 0.017, 0.007], 0.004, 3)
        elif crest == "comb":
            c.put(lambda x, y, z: np.maximum(np.abs(x) - 0.03 - 0.012 * np.cos(np.arctan2(y, z) * 26), np.maximum(np.hypot(y, z + 0.02) - 0.255 - 0.02 * np.abs(np.sin(np.arctan2(y, z) * 6.5)), -(y + 0.75 * (z + 0.06)))) * 0.7, (-0.05, -0.05, -0.31), (0.05, 0.3, 0.27), 0.008)
        else:
            for a in np.linspace(-0.9, 1.1, 11):
                q, w = V(0.03 * np.sin(a * 5), 0.14 + 0.03 * np.cos(a), -0.02 - 0.06 * a), V(0.22 * np.sin(a * 7), np.cos(a), -np.sin(a) - 0.15)
                c.line([q, q + w * 0.1, q + w * 0.17 + (0, 0, -0.03), q + w * 0.17 + (0, -0.02, -0.08)], [0.02, 0.036, 0.034, 0.014], 0.006, 4)
    return c


def flag(c, foot, tip, falls, seed=0, end=0.3, k=0.02):
    """A flag on its staff, half gathered: it hangs from the staff to `falls`; a pointed head. end: how far down the staff it is nailed."""
    foot, tip, falls = V(*foot), V(*tip), V(*falls)
    way = (tip - foot) / np.linalg.norm(tip - foot)
    c.limb(foot, tip, 0.045, 0.036, 0.01).ball(tip, 0.065, 0.01)
    side = np.cross(way, (0, 0, 1.0))
    side /= np.linalg.norm(side)
    head = lambda x, y, z: ((x - tip[0]) * way[0] + (y - tip[1]) * way[1] + (z - tip[2]) * way[2], (x - tip[0]) * side[0] + (y - tip[1]) * side[1])

    def point(x, y, z):
        a, b = head(x, y, z)
        return np.maximum(np.abs(b) + 0.36 * np.maximum(a - 0.12, (0.12 - a) * 1.6) - 0.085, np.abs(z - tip[2] - way[2] * a) - 0.045) * 0.7
    c.put(point, np.minimum(tip, tip + way * 0.36) - 0.1, np.maximum(tip, tip + way * 0.36) + 0.1, 0.008)
    rows = []
    for t in np.linspace(0, 1, 5):
        a = tip - way * 0.1 + (foot - tip) * (1 - end) * t
        b = falls + (foot - falls) * 0.45 * t
        m = (a + b) / 2 + (0, -0.05, 0.1)
        rows.append([a, a * 0.72 + m * 0.28 + (0, 0, 0.05), m, b * 0.7 + m * 0.3 + (0, 0, 0.03), b])
    return cloth(c, rows, 0.035, 0.13, 6, seed, k, -0.1, (0, 0, 1), 0.6, 0.12)


def armour(c, at, turn, size, cloak=1, seed=3):
    """The breastplate of a Roman without anybody in it: muscles beaten into it, flaps on the shoulders and below, a cloak over one shoulder. The waist at 0; drawn for a man 1.8 metres tall."""
    with c.within(turn, at, size):
        for s in (-1, 1):
            c.line([(0.05 * s, 0.0, 0), (0.05 * s, 0.14, 0.01), (0.07 * s, 0.32, 0.01), (0.05 * s, 0.42, -0.01)], [0.135, 0.14, 0.165, 0.11], 0.06, 6)
            c.ball((0.095 * s, 0.3, 0.115), (0.105, 0.08, 0.065), 0.025).ball((0.2 * s, 0.38, 0.0), (0.1, 0.085, 0.1), 0.04)
            for y in (0.2, 0.13, 0.06):
                c.ball((0.045 * s, y, 0.14), (0.046, 0.037, 0.03), 0.01)
            c.line([(0.17 * s, 0.22, 0.1), (0.16 * s, 0.1, 0.1), (0.06 * s, 0.0, 0.135)], 0.026, 0.025, 5)
            c.hoop((0.28 * s, 0.35, 0.0), 0.085, 0.022, 0.01, rot(0, 0, 1.2 * s))
            # Flaps of leather with fringes.
            for a in np.linspace(-1.3, 1.3, 7):
                o = V(0.29 * s, 0.35, 0.0) + V(np.cos(a) * 0.08 * s, 0.05 * np.cos(a), np.sin(a) * 0.1)
                c.line([o, o + (0.055 * s, -0.07, np.sin(a) * 0.02), o + (0.06 * s, -0.17, np.sin(a) * 0.03)], [0.025, 0.029, 0.027], 0.005, 4)
        c.hoop((0, 0.46, -0.005), 0.095, 0.028, 0.012)
        c.hoop((0, 0.0, 0.0), 0.185, 0.022, 0.008, None, 0.85)
        for i in range(19):
            a = i / 19 * TURN
            o = V(np.sin(a) * 0.18, -0.02, np.cos(a) * 0.155)
            c.line([o, o * 1.12 + (0, -0.09, 0), o * 1.26 + (0, -0.2, 0)], [0.026, 0.031, 0.028], 0.005, 4).ball(o * 1.27 + (0, -0.21, 0), 0.028, 0.005)
        # The cloak: a gathered band over the breast, and long folds behind one arm.
        cloth(c, [[((0.24 - 0.06 * t) * cloak, 0.48 - 0.03 * t, 0.02 * t), ((0.16 - 0.05 * t) * cloak, 0.42 - 0.07 * t, 0.16 + 0.01 * t), ((-0.02 - 0.03 * t) * cloak, 0.25 - 0.08 * t, 0.205), ((-0.19 - 0.02 * t) * cloak, 0.1 - 0.05 * t, 0.15), ((-0.25 - 0.02 * t) * cloak, 0.0 - 0.06 * t, 0.04)] for t in np.linspace(0, 1, 4)], 0.014, 0.024, 5, seed, 0.01, -0.2)
        cloth(c, [[((0.2 + 0.05 * t) * cloak, 0.48, -0.02 - 0.12 * t), ((0.36 + 0.03 * t) * cloak, 0.36, 0.0 - 0.14 * t), ((0.42 + 0.05 * t) * cloak, 0.1, 0.0 - 0.13 * t), ((0.42 + 0.1 * t) * cloak, -0.14, 0.02 - 0.12 * t), ((0.36 + 0.14 * t) * cloak, -0.3 + 0.06 * t, 0.04 - 0.1 * t)] for t in np.linspace(0, 1, 4)], 0.016, 0.05, 5, seed + 1, 0.012, 0.1, (cloak, 0, 0.2), hem=0.15)
    return c


def panoply(kind):
    """The four trophies in the west. a: armour with a helmet, a quiver, flags to both sides, at the corners; b: a helmet over a round shield with a cloak, flags; c, d: they lie on the slopes of the gable, c to
    the left of its point. Metres, their foot at 0."""
    if kind == "a":
        c = Clay((-2.05, -0.42, -0.8), (2.05, 3.22, 1.05), 0.0205)
        flag(c, (-0.1, 0.35, -0.15), (-1.6, 1.75, -0.2), (-0.95, 0.12, 0.15), 1)
        flag(c, (0.0, 0.5, -0.35), (-1.1, 2.15, -0.45), (-0.55, 0.6, -0.1), 2)
        flag(c, (0.1, 0.35, -0.15), (1.6, 1.6, -0.2), (0.95, 0.1, 0.1), 3)
        c.ball((0, 0.2, -0.05), (0.75, 0.36, 0.42), 0.08)
        armour(c, (0, 0.72, 0.12), rot(0.2, 0.05), 1.8, 1)
        c.limb((0, 1.5, 0.1), (0, 1.95, 0.12), 0.15, 0.14, 0.05)
        helm(c, (0.02, 2.17, 0.14), rot(0.45, 0.06), 2.55, "hair")
        # The quiver behind the shoulder, a bundle of rods, cloth that runs over the edge.
        c.limb((-0.52, 1.2, -0.25), (-0.76, 2.05, -0.32), 0.14, 0.17, 0.02).hoop((-0.75, 2.02, -0.32), 0.17, 0.03, 0.01, rot(0, 0, 0.3)).hoop((-0.6, 1.5, -0.27), 0.155, 0.025, 0.01, rot(0, 0, 0.3))
        for i in range(7):
            a = i / 7 * TURN
            c.limb((-0.76 + np.sin(a) * 0.08, 2.0, -0.32 + np.cos(a) * 0.08), (-0.82 + np.sin(a) * 0.1, 2.24, -0.33 + np.cos(a) * 0.1), 0.035, 0.045, 0.006)
        for d in (-0.07, 0.0, 0.07):
            c.limb((0.3, 0.7 + d, -0.05 + abs(d)), (1.4, 1.3 + d, -0.05 + abs(d)), 0.05, 0.05, 0.004)
        cloth(c, [[(-0.7 + 1.4 * t, 0.5 - 0.05 * np.sin(t * 6), 0.15 + 0.3 * np.sin(t * np.pi)), (-0.66 + 1.45 * t, 0.3, 0.3 + 0.4 * np.sin(t * np.pi)), (-0.5 + 1.45 * t, 0.05 - 0.04 * t, 0.45 + 0.33 * np.sin(t * np.pi)), (-0.25 + 1.35 * t, -0.2 - 0.08 * t, 0.5 + 0.25 * np.sin(t * np.pi))] for t in np.linspace(0, 1, 7)], 0.035, 0.12, 9, 4, 0.03, 0.0, (0, 0.3, 1), 0.55, 0.15)
        c.limb((0.4, 0.05, 0.6), (1.2, -0.28, 0.78), 0.04, 0.035, 0.01)
    elif kind == "b":
        c = Clay((-1.6, -0.5, -0.8), (1.4, 3.0, 1.1), 0.0195)
        flag(c, (-0.15, 0.3, -0.2), (-1.1, 1.95, -0.3), (-0.85, 0.2, 0.05), 4)
        flag(c, (0.0, 0.4, -0.35), (-0.62, 2.35, -0.45), (-0.3, 0.8, -0.1), 5)
        flag(c, (0.2, 0.4, -0.3), (0.95, 2.0, -0.4), (0.85, 0.35, 0.0), 6)
        c.ball((0, 0.15, -0.05), (0.7, 0.32, 0.4), 0.08)
        # The shield stands on its edge, a head of rays on it, the cloak about it.
        with c.within(rot(0.35, -0.12), (0.08, 0.72, 0.32)):
            c.put(lambda x, y, z: np.maximum(np.hypot(x, y) - 0.66, np.abs(z - 0.1 + 0.32 * (x * x + y * y)) - 0.05) * 0.8, (-0.68, -0.68, -0.15), (0.68, 0.68, 0.2), 0.01).hoop((0, 0, -0.02), 0.64, 0.045, 0.008, rot(0, 1.5708)).hoop((0, 0, 0.07), 0.36, 0.025, 0.006, rot(0, 1.5708)).ball((0, 0, 0.14), (0.14, 0.14, 0.07), 0.02)
            for a in np.arange(16) / 16 * TURN:
                c.limb((np.sin(a) * 0.14, np.cos(a) * 0.14, 0.13), (np.sin(a) * 0.32, np.cos(a) * 0.32, 0.1), 0.028, 0.01, 0.006)
        c.limb((0, 0.9, 0.0), (0.02, 1.6, 0.1), 0.3, 0.24, 0.05)
        helm(c, (0.02, 1.86, 0.18), rot(0.5, 0.1), 2.8, "comb", 2)
        for s, seed, low in ((-1, 7, 0.0), (1, 8, 0.12)):
            cloth(c, [[(0.06 * s + 0.36 * s * t, 1.52 - 0.08 * t, 0.42 - 0.3 * t), (0.14 * s + 0.52 * s * t, 1.25, 0.6 - 0.38 * t), (0.26 * s + 0.58 * s * t, 0.75, 0.74 - 0.4 * t), (0.3 * s + 0.62 * s * t, 0.25 + low, 0.76 - 0.36 * t), (0.2 * s + 0.62 * s * t, -0.22 + low + 0.12 * t, 0.74 - 0.28 * t)] for t in np.linspace(0, 1, 5)], 0.035, 0.12, 6, seed, 0.03, 0.05, (s, 0, 1), 0.6, 0.2)
        # A mace on one side, a sword that points over the edge.
        c.limb((-0.4, 0.1, 0.5), (-0.95, 0.75, 0.5), 0.05, 0.05, 0.01).ball((-1.02, 0.85, 0.49), 0.17, 0.01)
        for i in range(24):
            y, a = 1 - 2 * (i + 0.5) / 24, i * 2.4
            w = np.sqrt(1 - y * y)
            c.ball(V(-1.02, 0.85, 0.49) + V(np.cos(a) * w, y, np.sin(a) * w) * 0.17, 0.045, 0.004)
        c.limb((0.1, 0.12, 0.55), (0.95, -0.36, 0.7), 0.07, 0.05, 0.01)
    else:
        s = 1 if kind == "c" else -1
        c = Clay((-2.4, -0.98, -0.8), (2.4, 3.2, 1.05), 0.0225)
        up = lambda x: 0.386 * x  # x: along the slope, towards the point of the gable
        # The armour stands where the slope is low, the flag points up along it to the middle; flaps and cloth run down behind.
        armour(c, (-0.55 * s, 0.62, 0.1), rot(-0.3 * s, 0.08, 0.1 * s), 1.8, -s, 5)
        c.limb((-0.6 * s, 1.35, 0.1), (-0.62 * s, 1.8, 0.12), 0.15, 0.14, 0.05)
        helm(c, (-0.62 * s, 2.02, 0.14), rot(0.35 * s, 0.04), 2.55, "hair" if s > 0 else "feathers", 6)
        c.line([(-1.6 * s, up(-1.6) + 0.1, -0.05), (-0.6 * s, up(-0.6) + 0.2, -0.05), (0.6 * s, up(0.6) + 0.1, -0.05)], [0.22, 0.4, 0.22], 0.08, 6)
        flag(c, (-0.35 * s, 0.35, 0.2), (1.95 * s, up(1.95) + 0.55, 0.05), (0.95 * s, up(0.95) - 0.02, 0.35), 7 + s)
        if s < 0:
            flag(c, (0.3 * s, 0.4, -0.15), (1.35 * s, up(1.35) + 1.05, -0.25), (0.85 * s, up(0.85) + 0.15, 0.0), 11)
            # A shield with a cut edge at its other side.
            with c.within(rot(0.25, 0.15, 0.45), (1.15, 0.2, 0.15)):
                c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.42 + 0.1 * np.cos(y * 9), np.abs(y) - 0.52 - 0.06 * np.cos(x * 9)), np.abs(z + 0.25 * x * x) - 0.05) * 0.6, (-0.55, -0.6, -0.2), (0.55, 0.6, 0.12), 0.01)
        else:
            c.limb((-1.0 * s, 0.75, -0.2), (-1.3 * s, 0.05, 0.1), 0.12, 0.1, 0.04)
        cloth(c, [[((-1.05 + 0.75 * t) * s, 0.42 - 0.05 * t, 0.1 + 0.34 * np.sin(t * np.pi * 0.8)), ((-1.35 + 0.72 * t) * s, 0.12 - 0.1 * t, 0.28 + 0.3 * np.sin(t * np.pi * 0.8)), ((-1.7 + 0.65 * t) * s, -0.3 - 0.06 * t, 0.36 + 0.24 * np.sin(t * np.pi * 0.8)), ((-2.2 + 0.55 * t) * s, -0.72, 0.36 + 0.16 * np.sin(t * np.pi * 0.8))] for t in np.linspace(0, 1, 6)], 0.035, 0.12, 7, 12, 0.03, 0.0, (0, 0.4, 1), 0.55, 0.12)
        cloth(c, [[(-0.35 * s + 0.1 * s * t, 0.5 - 0.35 * t, 0.42 + 0.16 * t), (0.05 * s + 0.05 * s * t, 0.4 - 0.32 * t, 0.52 + 0.12 * t), (0.45 * s, 0.42 - 0.3 * t, 0.46 + 0.1 * t), (0.85 * s, 0.5 - 0.22 * t, 0.36 + 0.06 * t)] for t in np.linspace(0, 1, 4)], 0.035, 0.07, 5, 13, 0.03, -0.2, (0, 0.3, 1), 0.6)
    return c


def seat(kind):
    """The four children in the east, from left to right: a with helmet and shield, the spear in its fist is of iron and not from here; b with a lyre; c with corn, one arm lifted; d looks up and points with a torch."""
    if kind == "a":
        c = sitting((0, 0, 0), 0.12, 31, (-0.25, 0.12), ((-0.8, -0.62, -0.42), (0.78, 1.28, 0.8)), False, kneeR=(-0.2, 0.2, 0.3), footR=(-0.12, -0.1, 0.4), kneeL=(0.16, 0.06, 0.37), footL=(0.24, -0.38, 0.42), elbowR=(-0.4, 0.44, 0.1), handR=(-0.6, 0.62, 0.22), elbowL=(0.33, 0.4, 0.1), handL=(0.3, 0.32, 0.3))
        with c.within(rot(-0.13, 0.12), (0.0, 0.8, 0.04)):
            # A plain helmet that comes to a point over the brow.
            c.put(lambda x, y, z: np.maximum((np.sqrt((x / 0.19) ** 2 + ((y - 0.08) / 0.23) ** 2 + ((z + 0.02) / 0.215) ** 2) - 1) * 0.18, 0.06 - 1.1 * np.clip(-z + 0.02, 0, 0.13) + 0.4 * np.clip(z, 0, 1) - y) * 0.8, (-0.21, -0.12, -0.25), (0.21, 0.33, 0.21), 0.008)
            c.line([(-0.185, 0.0, 0.03), (-0.13, 0.12, 0.17), (0, 0.17, 0.225), (0.13, 0.12, 0.17), (0.185, 0.0, 0.03)], [0.02, 0.026, 0.03, 0.026, 0.02], 0.008, 6)
            c.line([(0, 0.3, 0.08), (0, 0.36, 0.02), (0, 0.32, -0.08)], [0.02, 0.034, 0.02], 0.01, 4)
        # The shield covers its left side: oval, with rays.
        with c.within(rot(0.35, -0.1, -0.12), (0.36, 0.28, 0.24)):
            c.put(lambda x, y, z: np.maximum((np.sqrt((x / 0.27) ** 2 + (y / 0.42) ** 2) - 1) * 0.27, np.abs(z - 0.05 + 0.5 * x * x + 0.22 * y * y) - 0.026) * 0.8, (-0.28, -0.43, -0.1), (0.28, 0.43, 0.1), 0.008)
            for a in np.arange(14) / 14 * TURN:
                c.limb((np.sin(a) * 0.12, np.cos(a) * 0.2, 0.065), (np.sin(a) * 0.2, np.cos(a) * 0.32, 0.045), 0.012, 0.006, 0.005)
    elif kind == "b":
        c = sitting((0, 0, 0), -0.08, 32, (-0.3, 0.25), kneeR=(-0.17, 0.2, 0.32), footR=(-0.1, -0.12, 0.36), kneeL=(0.12, 0.08, 0.37), footL=(0.26, -0.36, 0.42), elbowR=(-0.36, 0.42, 0.08), handR=(-0.36, 0.6, 0.24), elbowL=(0.32, 0.34, 0.0), handL=(0.3, 0.14, 0.12))
        # The lyre: two horns, a bar, a sounding box.
        with c.within(rot(-0.1, 0, 0.12), (-0.26, 0.4, 0.27)):
            c.ball((0, -0.12, 0), (0.1, 0.08, 0.04), 0.01).limb((-0.13, 0.22, 0), (0.13, 0.22, 0), 0.018, 0.018, 0.006)
            for s in (-1, 1):
                c.line([(0.07 * s, -0.12, 0), (0.12 * s, 0.0, 0), (0.08 * s, 0.13, 0), (0.12 * s, 0.26, 0)], [0.026, 0.022, 0.02, 0.018], 0.008, 5)
            for x in (-0.03, 0.0, 0.03):
                c.limb((x, -0.1, 0.02), (x, 0.22, 0.01), 0.0075, 0.0075, 0.003)
        cloth(c, [[(0.14 + 0.1 * t, 0.66 - 0.02 * t, 0.02 - 0.06 * t), (0.27 + 0.05 * t, 0.56, 0.08 - 0.1 * t), (0.34 + 0.05 * t, 0.36, 0.13 - 0.12 * t), (0.33 + 0.07 * t, 0.1, 0.2 - 0.12 * t), (0.31 + 0.07 * t, -0.16 - 0.03 * t, 0.28 - 0.1 * t)] for t in np.linspace(0, 1, 4)], 0.012, 0.035, 5, 42, 0.01, 0.0, (1, 0, 0.6), 0.6, 0.12)
    elif kind == "c":
        c = sitting((0, 0, 0), 0.06, 33, (0.12, 0.06), ((-0.95, -0.72, -0.42), (0.75, 1.32, 0.8)), kneeR=(0.0, 0.14, 0.36), footR=(0.14, -0.1, 0.44), kneeL=(0.24, 0.06, 0.34), footL=(0.24, -0.36, 0.34), elbowR=(-0.32, 0.36, 0.06), handR=(-0.32, 0.12, 0.2), elbowL=(0.4, 0.54, 0.08), handL=(0.34, 0.78, 0.16))
        # Cloth from the left shoulder over the breast to the lap, and gathered in rings on the right arm.
        cloth(c, [[(0.1 + 0.13 * t, 0.67 - 0.02 * t, -0.04), (0.12 + 0.14 * t, 0.6, 0.11 - 0.04 * t), (0.18 + 0.1 * t, 0.42, 0.15 - 0.05 * t), (0.22 + 0.06 * t, 0.2, 0.17 - 0.06 * t)] for t in np.linspace(0, 1, 4)], 0.012, 0.03, 5, 43, 0.01, 0.0, (0.3, 0, 1), 0.6)
        for i in range(6):
            c.hoop((-0.27 - 0.012 * i, 0.46 - 0.05 * i, 0.04 + 0.018 * i), 0.072 + 0.006 * (i % 2), 0.024, 0.014, rot(0.2 * (-1) ** i, 0.35, 0.15))
        # A bunch of corn in its hand, a horn beside it.
        for a in np.linspace(-0.6, 0.6, 9):
            c.line([(-0.32, 0.12, 0.22), (-0.24 + 0.1 * a, 0.21 + 0.06 * a, 0.27 + 0.02 * np.cos(a * 9)), (-0.13 + 0.16 * a, 0.3 - 0.05 * a, 0.28 + 0.03 * np.cos(a * 7))], [0.012, 0.014, 0.022], 0.006, 4)
        scroll(c, (-0.56, 0.02, 0.18), 0.11, 0.042, rot(0.2), 1.3, 0.01).line([(-0.46, 0.04, 0.18), (-0.36, 0.08, 0.2), (-0.28, 0.1, 0.2)], [0.045, 0.04, 0.03], 0.01, 4)
    else:
        c = sitting((0, 0, 0), 0.05, 34, (0.7, -0.4), ((-0.75, -0.75, -0.42), (0.75, 1.42, 0.8)), kneeR=(-0.18, 0.05, 0.36), footR=(-0.28, -0.38, 0.36), kneeL=(0.16, 0.18, 0.32), footL=(0.1, -0.1, 0.42), elbowR=(-0.36, 0.62, 0.06), handR=(-0.34, 0.88, 0.12), elbowL=(0.33, 0.38, 0.0), handL=(0.32, 0.12, 0.1))
        c.limb((-0.34, 0.8, 0.12), (-0.33, 1.02, 0.12), 0.024, 0.032, 0.008).line([(-0.33, 1.02, 0.12), (-0.35, 1.12, 0.12), (-0.33, 1.24, 0.11)], [0.034, 0.045, 0.014], 0.01, 4)
        cloth(c, [[(-0.12 - 0.1 * t, 0.62 - 0.02 * t, -0.08), (-0.26 - 0.06 * t, 0.46, -0.1 + 0.03 * t), (-0.33 - 0.05 * t, 0.24, -0.06 + 0.06 * t), (-0.32 - 0.04 * t, 0.04, 0.0 + 0.1 * t), (-0.3 - 0.02 * t, -0.08, 0.1 + 0.12 * t)] for t in np.linspace(0, 1, 4)], 0.013, 0.04, 5, 44, 0.012, 0.0, (-1, 0, 0.3), 0.6, 0.12)
        # The end of its cloth hangs before the seat between its knees.
        cloth(c, [[(-0.06 + 0.13 * t, 0.16, 0.24 + 0.02 * t), (-0.05 + 0.13 * t, 0.06, 0.34), (0.0 + 0.12 * t, -0.12, 0.35), (0.06 + 0.06 * t, -0.34, 0.33)] for t in np.linspace(0, 1, 4)], 0.012, 0.03, 4, 45, 0.01, 0.0, (0, 0, 1), 0.6, 0.1)
    return c


def children(kind):
    """On the piers of the gate to the Retiro: two children sit with their backs against a vase full of flowers, a basket between them. 1.5 wide, 2.1 high, its foot at 0."""
    c, r = Clay((-0.95, -0.03, -0.62), (0.95, 2.18, 0.82), 0.0128), np.random.default_rng(41 + kind)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.82, np.abs(z) - 0.5) - 0.02 * np.sin(x * 9 + z * 7), y - 0.12 - 0.02 * np.sin(x * 14)) * 0.8, (-0.86, 0, -0.54), (0.86, 0.16, 0.54), 0.02)
    prof = ((0.1, 0.2), (0.3, 0.15), (0.55, 0.26), (0.95, 0.32), (1.25, 0.23), (1.38, 0.15), (1.46, 0.16), (1.54, 0.24))
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z + 0.12) - steps(y, prof) - 0.008 * np.cos(np.arctan2(x, z + 0.12) * 16) * (y > 0.5) * (y < 1.2), np.abs(y - 0.82) - 0.72) * 0.8, (-0.4, 0.1, -0.5), (0.4, 1.54, 0.28), 0.01)
    c.hoop((0, 1.53, -0.12), 0.24, 0.032, 0.008)
    for i in range(34):
        y, a = 1 - 1.5 * (i + 0.5) / 34, i * 2.4
        w = np.sqrt(max(1 - y * y, 0))
        p = V(np.cos(a) * w * (0.27 + 0.03 * np.sin(i * 1.7)), 1.76 + y * 0.31, -0.12 + np.sin(a) * w * 0.27)
        c.ball(p, 0.075, 0.01)
        for k in range(5):
            b = k / 5 * TURN + i
            c.ball(p + V(np.cos(b) * 0.06, np.sin(b) * 0.06, 0.035 * np.sign(p[2] + 0.12)), 0.034, 0.005)
    for a in np.linspace(0, TURN, 9)[:-1]:
        leaf(c, (np.cos(a) * 0.2, 1.62, -0.12 + np.sin(a) * 0.2), (np.cos(a), 0.15, np.sin(a)), (0, 1, 0), 0.32, 0.09, 0.008, 3, 0.022, 0.5)
    s = 1 if kind == 0 else -1
    low = dict(pelvis=(0, 0.16, 0), waist=(0, 0.31, 0.02), chest=(0, 0.49, 0.03), neck=(0, 0.64, 0.03), head=(0, 0.83, 0.05), hipR=(-0.105, 0.13, 0.03), hipL=(0.105, 0.13, 0.03), kneeR=(-0.16, 0.3, 0.28), kneeL=(0.18, 0.16, 0.34), footR=(-0.14, 0.03, 0.4), footL=(0.12, 0.05, 0.5),
               shoulderR=(-0.17, 0.59, 0.03), shoulderL=(0.17, 0.59, 0.03))
    boy(c, r, (-0.42 * s, 0.12, 0.12), -0.35 * s, {**low, "elbowR": (-0.32, 0.42, 0.1), "handR": (-0.2, 0.3, 0.3), "elbowL": (0.32, 0.52, 0.14), "handL": (0.26, 0.74, 0.22)}, (0.25 * s, -0.05), 1.12)
    boy(c, r, (0.44 * s, 0.12, 0.08), 0.4 * s, {**low, "elbowR": (-0.3, 0.44, 0.12), "handR": (-0.14, 0.36, 0.32), "elbowL": (0.33, 0.4, 0.02), "handL": (0.36, 0.18, 0.12)}, (-0.3 * s, 0.12), 1.12)
    # The basket, and grapes that fall from it.
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z - 0.44) - 0.13 - 0.2 * (y - 0.1) - 0.008 * np.sin(np.arctan2(x, z - 0.44) * 18 + 9 * np.round(y * 22)), np.abs(y - 0.24) - 0.12) * 0.8, (-0.22, 0.1, 0.22), (0.22, 0.38, 0.66), 0.01)
    for i in range(26):
        a, w = i * 2.4, np.sqrt(i / 26) * 0.17
        c.ball((np.cos(a) * w, 0.39 + 0.04 * np.cos(w * 9), 0.44 + np.sin(a) * w), 0.045, 0.004)
    return c


# Name: how it is shaped, how much larger than drawn, triangles close by, further off and far away.
FIGURES = {
    "ionic": (ionic, 1.0, (9000, 3200, 1100)), "satyr": (satyr, 1.0, (9000, 3200, 1100)), "lionhead": (lionhead, 1.0, (10000, 3600, 1200)), "festoon": (festoon, 1.0, (13000, 4800, 1700)), "horns": (horns, 1.0, (13000, 4800, 1700)),
    "swag": (swag, 1.0, (8000, 2800, 900)), "drop": (drop, 1.0, (5000, 1800, 600)), "majesty": (majesty, 1.0, (48000, 16000, 4600)),
    **{f"seated_{k}": (lambda k=k: seat(k), 2.0, (14000, 4600, 1300)) for k in "abcd"},
    **{f"panoply_{k}": (lambda k=k: panoply(k), 1.0, (20000, 7000, 2000)) for k in "abcd"},
    "children_a": (lambda: children(0), 1.0, (18000, 5600, 1500)), "children_b": (lambda: children(1), 1.0, (18000, 5600, 1500)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "alcala.bin.gz")
