"""The carving of the Hospicio on the Calle de Fuencarral, shaped after photographs of the doorway that Pedro de Ribera drew in 1721: the arms of the king among scrolls over the door, its jambs, the pillars that
grow wider upwards, curtains of stone, the frame of the niche with two oval lights, the gable with its small window, Saint Ferdinand who is given the keys of Seville, and the arms over every window of the front.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/hospicio.py        all, into public/models/hospicio.bin.gz
  ... python tools/figures/hospicio.py look dintel [atico ...]                                                     pictures of some, into shots/
"""
import sys

import numpy as np
from scipy.interpolate import PchipInterpolator

import oriente
from clay import Clay, rot, steps
from espana import Person, V
from longoria import curl, daisy
from museo import fronds, thrown
from palaces import crown
from salesas import Relieved, bloom, carved, cheeks

TURN = 2 * np.pi
FRONT = V(0, 0, 1)


def frond(c, x, y, z, a, long, wide, roll=0.32, lobes=5):
    """A leaf of acanthus that lies on the wall and rolls out of it at its tip: a, which way it grows, 0 upwards, against the clock."""
    return fronds(c, (x, y, z), V(-np.sin(a), np.cos(a), 0), FRONT, long, wide, roll, 0.006, max(0.026, 0.24 * wide), lobes, 0.6)


def pearls(c, points, r, many):
    """Pearls on a string."""
    p = np.asarray(points, float)
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    for t in np.linspace(0, far[-1], many):
        c.ball([np.interp(t, far, p[:, k]) for k in range(3)], r, 0.006)
    return c


def scallop(c, x, y, z, r, a=0.0, many=9, open_=1.25):
    """A shell with its ribs spread like a fan, a, which way it opens, 0 upwards."""
    with c.within(rot(0, 0, a), (x, y, z)):
        for i in range(many):
            b = (i / (many - 1) - 0.5) * 2 * open_
            c.line([(0, 0, 0.02), (np.sin(b) * r * 0.55, np.cos(b) * r * 0.55, r * 0.26), (np.sin(b) * r, np.cos(b) * r, r * 0.2)], [r * 0.05, r * 0.12, r * 0.17], r * 0.03, 4)
        c.ball((0, 0, 0.03), r * 0.16, r * 0.05)
        for s in (-1, 1):
            curl(c, 0.17 * r * s, -0.02 * r, 0.04, 0.16 * r, 1.2, 0.055 * r, s, TURN * 0.25, 0.02)
    return c


def oblong(x, y, a, b, n=2.0):
    """How far a place lies out of an oval."""
    return (np.hypot(x / a, y / b) - 1) * min(a, b)


def blazon():
    """The arms of the king under his crown, scrolls and leaves about the shield. 1.02 wide, 1.98 high, its foot at 0."""
    c = Relieved((-0.56, -0.04, -0.1), (0.56, 2.06, 0.42), 0.0095)
    c.put(lambda x, y, z: np.maximum(oblong(x, y - 0.74, 0.42, 0.66), np.abs(z - 0.03) - 0.09) * 0.9, (-0.45, 0, -0.1), (0.45, 1.45, 0.14), 0.02)
    c.put(lambda x, y, z: np.maximum(oblong(x, y - 0.78, 0.235, 0.33), np.abs(z - 0.16) - 0.05 + 0.5 * x * x) * 0.9, (-0.26, 0.4, 0.06), (0.26, 1.14, 0.24), 0.01)
    c.put(lambda x, y, z: np.hypot(oblong(x, y - 0.78, 0.25, 0.345), z - 0.17) - 0.026, (-0.31, 0.38, 0.1), (0.31, 1.18, 0.24), 0.008)
    # Castles and lions by turns, only hinted at.
    c.block((0, 0.78, 0.205), (0.009, 0.3, 0.02), 0.003).block((0, 0.78, 0.205), (0.21, 0.009, 0.02), 0.003)
    for x, y in ((-0.1, 0.9), (0.1, 0.64)):
        c.block((x, y, 0.205), (0.045, 0.04, 0.02), 0.004)
        for k in (-1, 0, 1):
            c.block((x + 0.033 * k, y + 0.055, 0.205), (0.01, 0.026, 0.02), 0.003)
    for x, y in ((0.1, 0.9), (-0.1, 0.64)):
        c.line([(x - 0.04, y - 0.05, 0.21), (x, y, 0.215), (x + 0.03, y + 0.05, 0.21)], 0.02, 0.006, 4).line([(x, y, 0.21), (x + 0.045, y - 0.03, 0.21)], 0.012, 0.005, 2)
    for s in (-1, 1):
        # The frame in scrolls, down each side.
        c.line([(0.16 * s, 1.2, 0.1), (0.36 * s, 1.16, 0.12), (0.4 * s, 0.96, 0.12), (0.34 * s, 0.8, 0.12), (0.42 * s, 0.6, 0.12), (0.36 * s, 0.38, 0.12), (0.18 * s, 0.24, 0.12)], [0.035, 0.052, 0.05, 0.042, 0.05, 0.052, 0.035], 0.015, 5)
        curl(c, 0.41 * s, 1.17, 0.08, 0.115, 1.3, 0.04, -s, 0.0 if s > 0 else np.pi, 0.05)
        curl(c, 0.4 * s, 0.32, 0.08, 0.105, 1.3, 0.036, s, 0.0 if s > 0 else np.pi, 0.05)
        for x, y, a, long in ((0.34, 0.98, -1.0, 0.24), (0.36, 0.6, -1.7, 0.2), (0.2, 0.24, -2.4, 0.22), (0.26, 1.24, -0.6, 0.2)):
            frond(c, x * s, y, 0.1, a * s, long, 0.075)
    frond(c, 0, 0.3, 0.13, np.pi, 0.3, 0.1)
    c.ball((0, 0.3, 0.17), (0.07, 0.06, 0.05), 0.015)
    crown(c, (0, 1.3, 0.13), 0.215, 0.36, 0.006)
    # Bows close the crown, a ball and a cross on it.
    for a in np.linspace(-np.pi / 2, np.pi / 2, 5):
        o = V(np.sin(a), 0, np.cos(a))
        c.line([V(0, 1.4, 0.13) + o * 0.24, V(0, 1.6, 0.13) + o * 0.27, V(0, 1.76, 0.13) + o * 0.16, V(0, 1.78, 0.13)], 0.022, 0.008, 5)
    c.ball((0, 1.55, 0.11), (0.2, 0.2, 0.17), 0.02).ball((0, 1.83, 0.13), 0.05, 0.01).block((0, 1.92, 0.13), (0.014, 0.06, 0.014), 0.004).block((0, 1.92, 0.13), (0.042, 0.014, 0.014), 0.004)
    return carved(c)


def dintel():
    """What lies over the door: a bowed edge with fruit, the arms of the king in the middle, a wreath under a shell and a scroll with an opening like a clover leaf to each side. 5.9 wide; its foot, the top of the jambs, at 0, 3.3 high."""
    c, r = Relieved((-3.0, -0.5, -0.12), (3.0, 3.4, 0.78), 0.0138), np.random.default_rng(3)
    edge = [(-1.66, -0.4), (-1.62, 0.02), (-1.42, 0.14), (-1.08, 0.15), (-0.98, 0.36), (-0.62, 0.42), (-0.5, 0.56), (0.5, 0.56), (0.62, 0.42), (0.98, 0.36), (1.08, 0.15), (1.42, 0.14), (1.62, 0.02), (1.66, -0.4)]
    top = lambda x: np.interp(x, [p[0] for p in edge[1:-1]], [p[1] for p in edge[1:-1]])
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 2.72, np.where(np.abs(x) < 1.6, top(x) - y, -0.3 - y)), np.maximum(np.abs(z + 0.02) - 0.08, y - 2.98)) * 0.7, (-2.75, -0.35, -0.1), (2.75, 3.0, 0.08), 0.01)
    c.line([(x, y, 0.1) for x, y in edge], 0.075, 0.02, 1).line([(x, y + 0.13, 0.07) for x, y in edge[1:-1]], 0.05, 0.02, 1)
    # Fruit, leaves and flowers along the edge.
    for i, x in enumerate(np.linspace(-1.5, 1.5, 23)):
        y = float(top(np.array(x))) + 0.2 + 0.04 * r.normal()
        if i % 3 == 0:
            bloom(c, (x, y, 0.2), (0.2 * np.sin(i), 0.3 * np.cos(i), 1), r.uniform(0.1, 0.13), i % 2, i)
        elif i % 3 == 1:
            frond(c, x, y - 0.05, 0.12, r.uniform(-1.2, 1.2), 0.26, 0.09)
        else:
            for _ in range(4):
                c.ball((x + r.uniform(-0.06, 0.06), y + r.uniform(-0.06, 0.06), 0.2 + r.uniform(0, 0.05)), r.uniform(0.045, 0.065), 0.01)
    # The arms: an oval shield in the chain of an order, scrolls about it, the crown.
    c.ball((0, 1.42, 0.06), (0.74, 0.84, 0.2), 0.05)
    c.put(lambda x, y, z: np.maximum(oblong(x, y - 1.42, 0.43, 0.5), np.abs(z - 0.29) - 0.07 + 0.25 * (x * x + (y - 1.42) ** 2)) * 0.9, (-0.46, 0.88, 0.14), (0.46, 1.96, 0.42), 0.01)
    c.put(lambda x, y, z: np.hypot(oblong(x, y - 1.42, 0.45, 0.52), z - 0.3) - 0.034, (-0.54, 0.84, 0.2), (0.54, 2.0, 0.4), 0.01)
    c.block((0, 1.42, 0.355), (0.012, 0.46, 0.02), 0.004).block((0, 1.42, 0.355), (0.4, 0.012, 0.02), 0.004)
    for s in (-1, 1):
        for q in (-1, 1):
            c.block((0.2 * s, 1.42 + 0.2 * q, 0.35), (0.07, 0.065, 0.025), 0.004) if s * q < 0 else c.line([(0.13 * s, 1.42 + 0.12 * q, 0.35), (0.2 * s, 1.42 + 0.22 * q, 0.36), (0.27 * s, 1.42 + 0.29 * q, 0.35)], [0.03, 0.045, 0.025], 0.01, 4)
    pearls(c, [(np.sin(a) * 0.6, 1.42 - np.cos(a) * 0.68, 0.27) for a in np.linspace(-2.4, 2.4, 30)], 0.036, 34)
    c.ball((0, 0.7, 0.3), (0.07, 0.085, 0.05), 0.012)
    crown(c, (0, 2.0, 0.25), 0.36, 0.44, 0.008)
    c.ball((0, 2.2, 0.2), (0.33, 0.26, 0.22), 0.03)
    for a in np.linspace(-np.pi / 2, np.pi / 2, 5):
        o = V(np.sin(a), 0, np.cos(a) * 0.8)
        c.line([V(0, 2.14, 0.25) + o * 0.36, V(0, 2.36, 0.25) + o * 0.36, V(0, 2.5, 0.25) + o * 0.18, V(0, 2.5, 0.25)], 0.03, 0.01, 5)
    # The block under the ledge: heads of children among fruit between two bands of pearls.
    c.block((0, 2.86, 0.1), (0.62, 0.42, 0.14), 0.03)
    for i in range(16):
        c.ball((r.uniform(-0.42, 0.42), r.uniform(2.62, 3.2), 0.27), r.uniform(0.07, 0.1), 0.02)
    for x, y in ((-0.26, 2.82), (0.24, 2.78), (0.0, 3.06)):
        cheeks(c, r, (x, y, 0.3), (-x, 0.1), 1.05, 0.0, 9)
    for s in (-1, 1):
        c.block((0.66 * s, 2.86, 0.16), (0.085, 0.44, 0.15), 0.015)
        pearls(c, [(0.66 * s, 2.5, 0.33), (0.66 * s, 3.22, 0.33)], 0.045, 7)
        # Straps that sweep down from the arms and up again to the pillars.
        c.line([(0.62 * s, 2.02, 0.12), (0.86 * s, 1.72, 0.17), (1.04 * s, 1.26, 0.18), (1.34 * s, 0.98, 0.17), (1.8 * s, 0.98, 0.14), (2.2 * s, 1.18, 0.12)], [0.07, 0.1, 0.1, 0.1, 0.085, 0.05], 0.03, 5)
        curl(c, 0.98 * s, 2.02, 0.1, 0.24, 1.5, 0.075, -s, np.pi if s > 0 else 0.0, 0.08)
        curl(c, 0.92 * s, 0.74, 0.1, 0.2, 1.4, 0.06, s, np.pi / 2, 0.08)
        c.line([(0.8 * s, 2.44, 0.12), (1.2 * s, 2.62, 0.16), (1.52 * s, 2.52, 0.16), (1.86 * s, 2.72, 0.16), (2.3 * s, 2.86, 0.14), (2.66 * s, 2.86, 0.1)], [0.05, 0.085, 0.08, 0.09, 0.08, 0.05], 0.03, 5)
        curl(c, 1.36 * s, 2.42, 0.1, 0.17, 1.4, 0.055, s, np.pi / 2, 0.06)
        # A wreath with a shell on its head.
        x, y = 1.86 * s, 1.78
        c.put(lambda px, py, pz, x=x, y=y: np.hypot(np.hypot(px - x, py - y) - 0.36, pz - 0.1) - 0.09, (x - 0.5, y - 0.5, -0.02), (x + 0.5, y + 0.5, 0.25), 0.02)
        for i in range(12):
            a = i / 12 * TURN
            o = (x + np.cos(a) * 0.38, y + np.sin(a) * 0.38, 0.17)
            bloom(c, o, (np.cos(a), np.sin(a), 1.6), 0.095, i % 2, i) if i % 3 else frond(c, o[0], o[1], 0.12, a - np.pi / 2, 0.24, 0.09)
        scallop(c, x, y + 0.42, 0.12, 0.3, 0, 7)
        # The scroll below it, open in three round holes, leaves on its back.
        x, y = 2.06 * s, 0.52
        c.ball((x, y, 0.05), (0.56, 0.56, 0.17), 0.04)
        for a in (0.52, 2.62, 4.71):
            c.ball((x + np.cos(a) * 0.13, y + np.sin(a) * 0.13 + 0.05, 0.12), (0.125, 0.125, 0.3), 0.01, cut=True)
        c.line([(x + 0.5 * s, y - 0.72, 0.1), (x + 0.56 * s, y - 0.2, 0.16), (x + 0.44 * s, y + 0.36, 0.2), (x + 0.02 * s, y + 0.5, 0.21), (x - 0.38 * s, y + 0.3, 0.2), (x - 0.48 * s, y - 0.06, 0.18)], [0.06, 0.11, 0.12, 0.11, 0.09, 0.05], 0.03, 6)
        curl(c, x + 0.28 * s, y - 0.42, 0.14, 0.2, 1.5, 0.06, -s, 0 if s > 0 else np.pi, 0.08)
        for dx, dy, a, long in ((0.46, 0.14, -1.2, 0.5), (0.4, 0.36, -0.7, 0.5), (0.16, 0.46, -0.1, 0.46), (-0.14, 0.44, 0.5, 0.44), (0.5, -0.2, -1.8, 0.46), (0.44, -0.5, -2.3, 0.44), (-0.4, 0.06, 1.7, 0.4), (-0.34, -0.2, 2.4, 0.5), (-0.1, -0.36, 2.9, 0.5)):
            frond(c, x + dx * s, y + dy, 0.13, a * s, long, 0.13)
        for dx, dy, a in ((2.42, 1.42, -0.7), (2.4, 2.0, -0.3), (1.28, 1.5, 0.9), (1.3, 2.1, 0.3), (2.5, 2.45, -0.9), (1.62, 1.3, 2.2), (2.14, 1.28, -2.2), (0.98, 2.62, 0.4), (1.72, 2.62, -0.3), (0.62, 1.1, 2.7), (2.2, 2.4, 0.5)):
            frond(c, dx * s, dy, 0.05, a * s, 0.5, 0.18)
        # Small scrolls and flowers fill what is left of the field.
        for dx, dy, far, way in ((2.52, 1.76, 0.13, 1), (2.44, 1.2, 0.12, -1), (1.36, 1.86, 0.12, 1), (1.34, 1.24, 0.13, -1), (1.86, 1.2, 0.11, 1), (2.42, 2.66, 0.12, -1), (1.12, 2.36, 0.11, 1), (0.84, 1.36, 0.1, -1), (0.8, 1.02, 0.1, 1)):
            curl(c, dx * s, dy, 0.05, far, 1.4, 0.045, way * s, np.pi / 2, 0.06)
        for i in range(11):
            t = i / 10
            bloom(c, ((0.74 + 0.36 * t + 0.16 * np.sin(t * 7)) * s, 2.16 - 1.2 * t, 0.15), (0, 0, 1), 0.085, i % 2, i)
        pearls(c, [(1.52 * s, -0.24, 0.12), (1.5 * s, 0.0, 0.12)], 0.03, 4)
    return carved(c)


def jamba():
    """The jamb of the door: leaves, masks and an oval stone one over the other in a sunken field, a scroll on its head. 0.96 wide, 3.1 high, its foot at 0."""
    c, r = Relieved((-0.56, -0.04, -0.12), (0.56, 3.2, 0.5), 0.0105), np.random.default_rng(8)
    c.block((0, 1.52, -0.02), (0.44, 1.52, 0.08), 0.004)
    for s in (-1, 1):
        c.block((0.4 * s, 1.5, 0.09), (0.05, 1.46, 0.05), 0.006)
        pearls(c, [(0.31 * s, 0.2, 0.08), (0.31 * s, 2.8, 0.08)], 0.026, 38)
        for y, a, long in ((0.3, -0.7, 0.42), (0.78, -2.4, 0.36), (0.98, -0.6, 0.4), (1.86, -2.5, 0.4), (2.02, -0.6, 0.44), (2.62, -0.8, 0.3)):
            frond(c, 0.08 * s, y, 0.1, a * s, long, 0.13)
        curl(c, 0.17 * s, 0.62, 0.1, 0.13, 1.4, 0.045, -s, np.pi / 2, 0.06)
        curl(c, 0.18 * s, 1.72, 0.1, 0.13, 1.4, 0.045, s, -np.pi / 2, 0.06)
        curl(c, 0.32 * s, 2.92, 0.14, 0.19, 1.5, 0.07, -s, np.pi / 2, 0.1)
    c.line([(0, 0.12, 0.08), (0, 1.0, 0.12), (0, 2.0, 0.12), (0, 2.9, 0.1)], 0.05, 0.02, 3)
    c.ball((0, 1.32, 0.12), (0.17, 0.23, 0.13), 0.02)
    c.put(lambda x, y, z: np.hypot(oblong(x, y - 1.32, 0.2, 0.27), z - 0.13) - 0.036, (-0.26, 1.0, 0.06), (0.26, 1.64, 0.2), 0.01)
    cheeks(c, r, (0, 2.42, 0.2), (0, 0.05), 1.25, 0.0, 4)
    for y in (0.3, 0.52, 1.98):
        bloom(c, (0, y, 0.18), (0, 0.1, 1), 0.105, 1, y * 9)
    scallop(c, 0, 2.86, 0.14, 0.24, 0, 7)
    return carved(c)


def estipite():
    """A pillar that grows wider upwards: stones cut like jewels on its shaft, a head of leaves, a waist, a second head with scrolls. 1.1 wide, 5.0 high, its foot at 0."""
    c = Relieved((-0.62, -0.04, -0.12), (0.62, 5.1, 0.62), 0.0115)
    wide = lambda y: np.interp(y, (0, 0.12, 0.13, 2.3, 2.31, 2.45), (0.34, 0.34, 0.22, 0.34, 0.39, 0.39))
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - wide(y), z - wide(y) * 0.62), np.maximum(np.abs(y - 1.22) - 1.22, -0.1 - z)) * 0.8, (-0.42, 0, -0.1), (0.42, 2.46, 0.28), 0.004)
    for y in (0.42, 1.02, 1.62):
        d = float(wide(np.array(y))) * 0.62
        c.put(lambda x, py, z, y=y, d=d: (np.abs(x) * 1.2 + np.abs(py - y) * 0.75 + np.abs(z - d) * 1.6 - 0.13) * 0.45, (-0.14, y - 0.2, d - 0.1), (0.14, y + 0.2, d + 0.1), 0.004)
    for y in (0.72, 1.32, 1.94):
        d = float(wide(np.array(y))) * 0.62
        c.block((0, y, d), (0.12, 0.12, 0.035), 0.004).ball((0, y, d + 0.03), (0.06, 0.06, 0.035), 0.006)
    for s in (-1, 1):
        pearls(c, [(0.17 * s, 0.24, 0.17), (0.27 * s, 2.2, 0.23)], 0.022, 40)

    def head(y, size, big):
        with c.within(None, (0, y, 0), size):
            c.put(lambda x, py, z: np.maximum(np.maximum(np.abs(x) - 0.33 - 0.09 * np.clip(py, 0, 1), z - 0.2 - 0.08 * np.clip(py, 0, 1)), np.maximum(np.abs(py - 0.4) - 0.4, -0.1 - z)) * 0.8, (-0.5, 0, -0.1), (0.5, 0.82, 0.35), 0.01)
            for x in (-0.24, 0.0, 0.24):
                fronds(c, (x, 0.02, 0.2), (0, 1, 0), FRONT, 0.42, 0.125, 0.32, 0.006, 0.024, 5, 2.0)
            for s in (-1, 1):
                fronds(c, (0.36 * s, 0.02, 0.06), (0, 1, 0), V(s, 0, 0.3), 0.42, 0.12, 0.3, 0.006, 0.024, 5, 2.0)
                with c.within(rot(0.35 * s), (0.4 * s, 0.63, 0.26)):
                    curl(c, 0, 0, 0, 0.16, 1.5, 0.052, -s, np.pi / 2, 0.06)
            c.put(lambda x, py, z: np.maximum(np.maximum(np.abs(x) - 0.5, z - 0.36), np.maximum(np.abs(py - 0.85) - 0.06, -0.1 - z)) * 0.8, (-0.52, 0.78, -0.1), (0.52, 0.92, 0.4), 0.006)
            if big:
                daisy(c, 0, 0.74, 0.32, 0.12, 6)
    head(2.42, 0.95, True)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - np.interp(y, (3.3, 3.5, 3.86), (0.4, 0.25, 0.36)), z - np.interp(y, (3.3, 3.5, 3.86), (0.26, 0.17, 0.24))), np.maximum(np.abs(y - 3.55) - 0.31, -0.1 - z)) * 0.7, (-0.45, 3.22, -0.1), (0.45, 3.86, 0.3), 0.01)
    c.ball((0, 3.56, 0.18), (0.11, 0.13, 0.08), 0.02)
    head(3.84, 1.0, False)
    scallop(c, 0, 4.36, 0.26, 0.24, 0, 7)
    c.block((0, 4.86, 0.12), (0.5, 0.12, 0.22), 0.01)
    return carved(c)


def cortina():
    """A curtain of stone that hangs beside the doorway from a knot, gathered twice, its hem in points with tassels. 1.0 wide, 4.7 high, its foot at 0."""
    c = Relieved((-0.6, -0.06, -0.1), (0.6, 4.85, 0.42), 0.0115)
    swell = PchipInterpolator((-1, 0, 0.6, 1.4, 1.9, 2.35, 3.0, 3.5, 3.9, 4.4, 4.7, 6), (0.36, 0.38, 0.4, 0.33, 0.19, 0.31, 0.32, 0.18, 0.24, 0.14, 0.08, 0.08))
    half = lambda y: swell(np.clip(y, -1, 6))

    def cloth(x, y, z):
        w = half(y)
        q = x / w
        fold = np.sin(q * 9.5 + 0.7 * np.sin(y * 1.9) + 0.3) * 0.045 + np.sin(q * 17 + y * 1.3) * 0.016
        hem = 0.1 + 0.13 * np.abs(((q * 1.6 + 0.3) % 1) - 0.5) * 2
        return np.maximum(np.maximum(np.abs(q) - 1, 0) * w + np.maximum(z - (0.13 + fold + 0.08 * np.sqrt(np.clip(1 - q * q, 0, 1))), -0.08 - z), np.maximum(hem - y, y - 4.72)) * 0.6
    c.put(cloth, (-0.45, 0, -0.1), (0.45, 4.74, 0.36), 0.006)
    for y, w in ((1.9, 0.24), (3.5, 0.23)):
        c.line([(-w, y + 0.03, 0.08), (-w * 0.5, y - 0.02, 0.23), (w * 0.5, y - 0.02, 0.23), (w, y + 0.03, 0.08)], 0.045, 0.012, 5)
        bloom(c, (0, y, 0.27), (0, 0, 1), 0.11, 1, y)
        for s in (-1, 1):
            c.line([(w * s, y, 0.12), (w * 1.35 * s, y - 0.2, 0.13), (w * 1.3 * s, y - 0.42, 0.12)], [0.02, 0.022, 0.05], 0.01, 4)
    for x in (-0.3, -0.08, 0.14, 0.33):
        c.line([(x, 0.2, 0.14), (x, 0.06, 0.14), (x, -0.02, 0.14)], [0.015, 0.045, 0.02], 0.01, 3)
    curl(c, -0.14, 4.6, 0.1, 0.16, 1.4, 0.055, 1, 0, 0.08)
    curl(c, 0.14, 4.6, 0.1, 0.16, 1.4, 0.055, -1, np.pi, 0.08)
    for s in (-1, 1):
        frond(c, 0.05 * s, 4.42, 0.12, -1.9 * s, 0.34, 0.11)
    return carved(c)


NICHE, SPRING = 0.86, 2.9


def hornacina():
    """What frames the statue: pilasters with pearls about its niche, a hood over it, two pillars that grow wider upwards, chains of fruit, and on each side an oval light in a wreath on a block of its own. 7.0 wide, 4.4 high, its foot at 0. The niche is 1.72 wide and round from 2.9 on."""
    c, r = Relieved((-3.6, -0.06, -0.12), (3.6, 4.5, 0.66), 0.0145), np.random.default_rng(13)
    hole = lambda x, y: np.where(y > SPRING, np.hypot(x, y - SPRING), np.abs(x)) - NICHE
    out = lambda x, y: np.maximum(np.abs(x) - np.interp(y, (0, 1.0, 1.05, 2.9, 3.3, 4.0), (3.4, 3.4, 3.36, 3.3, 2.7, 2.5)), y - 4.3)
    c.put(lambda x, y, z: np.maximum(np.maximum(out(x, y), -hole(x, y)), np.abs(z + 0.02) - 0.08) * 0.8, (-3.45, 0, -0.1), (3.45, 4.32, 0.07), 0.008)
    # The rim of the niche and its hood.
    c.line([(-0.95, 0.15, 0.13), (-0.95, SPRING, 0.13)], 0.085, 0.01, 1).line([(0.95, 0.15, 0.13), (0.95, SPRING, 0.13)], 0.085, 0.01, 1)
    c.line([(np.cos(a) * 0.95, SPRING + np.sin(a) * 0.95, 0.14) for a in np.linspace(np.pi, 0, 15)], 0.09, 0.01, 1).line([(np.cos(a) * 1.13, SPRING + np.sin(a) * 1.13, 0.2) for a in np.linspace(np.pi * 0.97, np.pi * 0.03, 15)], 0.075, 0.01, 1)
    frond(c, 0, 3.86, 0.24, 0, 0.5, 0.2)
    scallop(c, 0, 4.0, 0.16, 0.34, 0, 9)
    for s in (-1, 1):
        # Beside the niche.
        c.block((1.24 * s, 1.55, 0.07), (0.15, 1.42, 0.1), 0.008).block((1.24 * s, 3.03, 0.1), (0.2, 0.08, 0.14), 0.008).block((1.24 * s, 0.12, 0.08), (0.2, 0.12, 0.13), 0.008)
        for i in range(9):
            y = 0.42 + i * 0.29
            bloom(c, (1.24 * s, y, 0.19), (0, 0, 1), 0.085, i % 2, i) if i % 2 else frond(c, 1.24 * s, y - 0.13, 0.15, 0, 0.27, 0.1)
        frond(c, 1.2 * s, 3.14, 0.12, -0.5 * s, 0.5, 0.17)
        curl(c, 1.42 * s, 3.52, 0.1, 0.19, 1.5, 0.06, -s, np.pi / 2, 0.08)
        # The pillar, wider and wider upwards.
        x = 2.06 * s
        wide = lambda y: np.interp(y, (0, 0.3, 0.31, 2.86, 2.87, 3.0), (0.36, 0.36, 0.2, 0.31, 0.38, 0.38))
        c.put(lambda px, y, z, x=x: np.maximum(np.maximum(np.abs(px - x) - wide(y), z - wide(y) * 0.85), np.maximum(np.abs(y - 1.5) - 1.5, -0.1 - z)) * 0.8, (x - 0.4, 0, -0.1), (x + 0.4, 3.02, 0.36), 0.006)
        for i, y in enumerate((0.55, 0.95, 1.35, 1.75, 2.15, 2.55)):
            d = float(wide(np.array(y))) * 0.85
            if i % 2:
                c.block((x, y, d), (0.1, 0.13, 0.035), 0.004).ball((x, y, d + 0.03), (0.055, 0.08, 0.035), 0.006)
            else:
                cheeks(c, r, (x, y, d + 0.02), (0, 0.05), 0.9, 0.0, i) if i == 4 else bloom(c, (x, y, d + 0.03), (0, 0, 1), 0.12, 1, i)
        for q in (-1, 1):
            pearls(c, [(x + 0.15 * q, 0.4, 0.2), (x + 0.24 * q, 2.8, 0.28)], 0.022, 44)
            fronds(c, (x + 0.16 * q, 3.02, 0.24), (0, 1, 0), FRONT, 0.5, 0.15, 0.2, 0.006, 0.034, 5, 2.0)
            with c.within(None, (x + 0.33 * q, 3.66, 0.3)):
                curl(c, 0, 0, 0, 0.17, 1.5, 0.055, -q, np.pi / 2, 0.06)
        c.block((x, 3.4, 0.08), (0.32, 0.4, 0.17), 0.01).block((x, 3.92, 0.12), (0.46, 0.08, 0.26), 0.008).block((x, 4.12, 0.1), (0.4, 0.13, 0.2), 0.008)
        # A chain of fruit between the pillar and the niche.
        for i in range(12):
            y = 3.0 - i * 0.2
            bloom(c, (1.6 * s + 0.03 * np.sin(i * 2), y, 0.12), (0, 0, 1), 0.1 - 0.002 * i, i % 2, i) if i % 3 else frond(c, 1.6 * s, y, 0.08, np.pi + 0.3 * np.sin(i), 0.3, 0.11)
        # The block under the oval light, the wreath about it, what stands on that.
        x = 2.92 * s
        c.block((x, 0.44, 0.07), (0.34, 0.42, 0.18), 0.008).block((x, 0.93, 0.08), (0.42, 0.06, 0.24), 0.008).block((x, 0.05, 0.08), (0.42, 0.05, 0.22), 0.006).block((x, 0.45, 0.25), (0.2, 0.26, 0.02), 0.004)
        y = 1.86
        c.put(lambda px, py, pz, x=x, y=y: np.hypot(oblong(px - x, py - y, 0.4, 0.62), pz - 0.08) - 0.085, (x - 0.55, y - 0.8, -0.06), (x + 0.55, y + 0.8, 0.22), 0.02)
        for i in range(14):
            a = i / 14 * TURN
            o = (x + np.cos(a) * 0.45, y + np.sin(a) * 0.67)
            bloom(c, (*o, 0.15), (np.cos(a), np.sin(a), 1.5), 0.095, i % 2, i) if i % 3 or abs(np.cos(a)) > 0.7 else frond(c, *o, 0.1, a - np.pi / 2, 0.28, 0.1)
        c.cut(lambda px, py, pz, x=x, y=y: oblong(px - x, py - y, 0.31, 0.53) * 0.9, (x - 0.33, y - 0.55, -0.12), (x + 0.33, y + 0.55, 0.6), 0.008)
        curl(c, x + 0.3 * s, 1.12, 0.12, 0.17, 1.4, 0.055, s, np.pi / 2, 0.06)
        curl(c, x + 0.28 * s, 2.66, 0.12, 0.16, 1.4, 0.055, -s, np.pi / 2, 0.06)
        scallop(c, x, 2.5, 0.14, 0.32, 0, 7)
        c.put(lambda px, py, pz, x=x: np.hypot(px - x * 0.985, pz - 0.1) - steps(py, ((2.7, 0.12), (2.86, 0.1), (3.0, 0.17), (3.2, 0.22), (3.34, 0.13), (3.44, 0.2), (3.5, 0.13), (3.62, 0.15), (3.8, 0.1), (3.95, 0.02))), (x - 0.3, 2.7, -0.1), (x + 0.3, 3.95, 0.34), 0.02)
        for a in (-0.7, 0.0, 0.7):
            frond(c, x * 0.985, 3.0, 0.24, a, 0.3, 0.09)
    return carved(c)


def atico():
    """The gable of the doorway: a small oval light in a frame that swings in and out, a broken gable over it, a bow in two parts that roll in at their ends, a stone fruit on each, leaves and a crown of rock on top. 4.2 wide, 5.5 high, its foot at 0."""
    c, r = Relieved((-2.15, -0.06, -0.3), (2.15, 5.6, 0.62), 0.0135), np.random.default_rng(31)
    edge = lambda y: np.interp(y, (0, 0.3, 0.6, 1.0, 1.7, 2.1, 2.3, 2.6, 3.0, 3.3, 3.42), (1.9, 1.85, 1.35, 1.05, 1.0, 1.15, 1.5, 1.62, 1.3, 0.7, 0.4))
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - edge(y), np.abs(y - 1.7) - 1.7), np.abs(z + 0.09) - 0.17) * 0.7, (-1.95, 0, -0.27), (1.95, 3.42, 0.1), 0.02)
    # The light and its frame.
    c.put(lambda x, y, z: np.hypot(oblong(x, y - 1.2, 0.45, 0.68), z - 0.11) - 0.085, (-0.6, 0.4, 0), (0.6, 2.0, 0.24), 0.015)
    for i in range(12):
        a = i / 12 * TURN + 0.26
        frond(c, np.cos(a) * 0.5, 1.2 + np.sin(a) * 0.74, 0.12, a - np.pi / 2, 0.26, 0.11)
    c.cut(lambda x, y, z: oblong(x, y - 1.2, 0.32, 0.55) * 0.9, (-0.34, 0.63, -0.3), (0.34, 1.77, 0.6), 0.008)
    frond(c, 0, 0.62, 0.14, np.pi, 0.42, 0.16)
    scallop(c, 0, 0.2, 0.14, 0.3, 0, 7)
    for s in (-1, 1):
        # Straps that swing out and in beside it, down to the corners, where leaves stand up.
        c.line([(0.92 * s, 2.0, 0.12), (0.98 * s, 1.5, 0.13), (0.9 * s, 1.1, 0.14), (1.06 * s, 0.66, 0.14), (1.4 * s, 0.42, 0.13), (1.8 * s, 0.36, 0.1)], [0.07, 0.085, 0.085, 0.09, 0.085, 0.05], 0.02, 6)
        c.block((0.8 * s, 1.35, 0.08), (0.09, 0.62, 0.08), 0.01)
        pearls(c, [(0.8 * s, 0.82, 0.17), (0.8 * s, 1.9, 0.17)], 0.035, 12)
        curl(c, 1.12 * s, 0.72, 0.1, 0.2, 1.5, 0.06, s, np.pi / 2, 0.08)
        for x, y, a, long in ((1.72, 0.26, -0.5, 0.56), (1.62, 0.3, -0.15, 0.62), (1.42, 0.3, 0.35, 0.5), (1.02, 1.3, -1.1, 0.34), (1.02, 1.78, -0.9, 0.34)):
            frond(c, x * s, y, 0.08, a * s, long, 0.17)
        # The broken gable: its two slopes over a fan.
        c.line([(0.98 * s, 2.06, 0.2), (0.24 * s, 2.58, 0.24)], 0.085, 0.01, 1).line([(0.98 * s, 1.95, 0.14), (0.24 * s, 2.46, 0.16)], 0.06, 0.01, 1)
        c.block((1.0 * s, 2.02, 0.14), (0.17, 0.08, 0.2), 0.01)
        # The bow and its end that rolls in.
        c.line([(1.66 * s, 2.3, 0.18), (1.66 * s, 2.62, 0.22), (1.5 * s, 2.95, 0.25), (1.16 * s, 3.2, 0.26), (0.72 * s, 3.36, 0.24)], [0.12, 0.14, 0.14, 0.14, 0.1], 0.02, 6)
        c.line([(1.44 * s, 2.36, 0.12), (1.4 * s, 2.62, 0.14), (1.22 * s, 2.86, 0.15), (0.82 * s, 3.06, 0.14)], 0.075, 0.02, 6)
        curl(c, 1.58 * s, 2.12, 0.16, 0.23, 1.6, 0.085, -s, np.pi / 2, 0.12)
        for x, y, a in ((0.5, 2.78, -0.6), (0.92, 2.6, -1.0), (0.66, 3.02, -0.2)):
            frond(c, x * s, y, 0.12, a * s, 0.38, 0.14)
        c.put(lambda px, py, pz, s=s: np.hypot(px - 1.36 * s, pz - 0.1) - steps(py, ((3.0, 0.17), (3.2, 0.17), (3.22, 0.1), (3.4, 0.09), (3.46, 0.17), (3.66, 0.22), (3.88, 0.19), (4.06, 0.1), (4.14, 0.02))), (1.36 * s - 0.28, 3.0, -0.2), (1.36 * s + 0.28, 4.16, 0.4), 0.02)
        for i in range(10):
            a, y = i * 2.4, 3.52 + 0.045 * i
            c.ball((1.36 * s + np.cos(a) * 0.19, y, 0.1 + np.sin(a) * 0.19), 0.055, 0.015)
    scallop(c, 0, 2.2, 0.12, 0.46, 0, 9)
    # A round field in rays, leaves on both sides, a crown of rock and leaves.
    c.ball((0, 3.2, 0.1), (0.62, 0.46, 0.24), 0.05)
    c.hoop((0, 3.18, 0.34), 0.26, 0.055, 0.01, rot(0, np.pi / 2))
    daisy(c, 0, 3.18, 0.34, 0.18, 7)
    for s in (-1, 1):
        for x, y, a, long in ((0.3, 2.94, -1.9, 0.5), (0.36, 3.24, -1.0, 0.62), (0.24, 3.5, -0.5, 0.66), (0.16, 3.9, -0.25, 0.62), (0.3, 3.72, -1.1, 0.42)):
            frond(c, x * s, y, 0.14, a * s, long, 0.19)
    c.put(lambda x, y, z: np.hypot(x * 0.9, (z - 0.02) * 1.3) - steps(y, ((3.3, 0.5), (3.6, 0.4), (3.9, 0.32), (4.2, 0.3), (4.5, 0.24), (4.8, 0.2), (4.95, 0.05))), (-0.6, 3.3, -0.3), (0.6, 4.95, 0.42), 0.05)
    for a, y in ((-0.5, 4.3), (0.5, 4.3), (0.0, 4.36), (-0.25, 4.62), (0.25, 4.62)):
        frond(c, a * 0.3, y, 0.16, -a, 0.62, 0.2)
    bloom(c, (0, 4.05, 0.32), (0, 0.1, 1), 0.2, 1, 2)
    return carved(c)


def fernando():
    """Saint Ferdinand in armour under a wide cloak, crowned; beside him kneels the king of Seville and holds out the keys. On a bank of cloud. 2.5 high as he stands in his niche, his foot at 0."""
    c, r = Clay((-0.86, -0.04, -0.5), (0.86, 2.62, 0.72), 0.0108), np.random.default_rng(6)
    for x, y, z, a, b, d in ((0, 0.16, 0.02, 0.72, 0.2, 0.36), (-0.4, 0.26, 0.16, 0.3, 0.2, 0.26), (0.36, 0.22, 0.2, 0.34, 0.2, 0.28), (0.0, 0.3, 0.1, 0.4, 0.17, 0.26), (-0.6, 0.14, 0.2, 0.2, 0.14, 0.2), (0.62, 0.12, 0.18, 0.2, 0.13, 0.2)):
        c.ball((x, y, z), (a, b, d), 0.04)
    for i in range(14):
        a = r.uniform(-1.3, 1.3)
        c.ball((np.sin(a) * 0.66, r.uniform(0.08, 0.34), 0.06 + np.cos(a) * 0.34), r.uniform(0.07, 0.12), 0.03)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.74, np.abs(z + 0.04) - 0.36), y - 0.05) * 0.8, (-0.78, -0.04, -0.44), (0.78, 0.07, 0.36), 0.02)
    p = Person(weight=-1, shoulderR=(-0.2, 1.44, 0), shoulderL=(0.2, 1.44, 0), head=(0, 1.7, 0.03), elbowR=(-0.42, 1.24, 0.08), handR=(-0.56, 1.42, 0.28), elbowL=(0.36, 1.2, 0.02), handL=(0.34, 1.02, 0.28), kneeR=(-0.13, 0.5, 0.08), footR=(-0.18, 0.02, 0.06), kneeL=(0.1, 0.5, 0.02), footL=(0.1, 0.02, -0.04))
    p.c = c
    with c.within(rot(-0.12), (-0.12, 0.42, 0.0), 1.1):
        p.body().leg("R", boot=0.42).leg("L", boot=0.42).arm("R", 0.9, None, 1.0).arm("L", 0.9, None, 1.0)
        # Breastplate, a belt, the skirt of leather strips, a sword.
        c.ball((0, 1.24, 0.04), (0.2, 0.26, 0.15), 0.03).line([(-0.17, 1.02, 0.02), (-0.08, 1.0, 0.15), (0.08, 1.0, 0.15), (0.17, 1.02, 0.02)], 0.035, 0.012, 5)
        for i in range(11):
            a = (i / 10 - 0.5) * 3.6
            c.line([(np.sin(a) * 0.18, 0.99, np.cos(a) * 0.14), (np.sin(a) * 0.22, 0.8, np.cos(a) * 0.18), (np.sin(a) * 0.24, 0.64, np.cos(a) * 0.2)], [0.03, 0.036, 0.036], 0.012, 3)
        for s in (-1, 1):
            c.ball((0.21 * s, 1.44, 0.0), (0.095, 0.085, 0.09), 0.02)
        c.line([(0.3, 0.98, 0.1), (0.3, 0.6, -0.02), (0.32, 0.12, -0.08)], [0.022, 0.026, 0.016], 0.008, 3)
        p.face(-0.35, 0.08, beard=1, moustache=True, hair="long", seed=5, size=1.05)
        crown(c, (-0.01, 1.8, 0.02), 0.105, 0.13, 0.004)
        # The cloak: from both shoulders down his back to the cloud, thrown over his left arm.
        for i in range(13):
            a = (i / 12 - 0.5) * 3.3 + np.pi
            o = V(np.sin(a), 0, np.cos(a))
            c.line([V(0, 1.5, -0.02) + o * (0.17, 0, 0.1), V(0, 1.1, -0.04) + o * (0.3, 0, 0.17), V(0, 0.5, -0.05) + o * (0.36, 0, 0.21), V(0, -0.02, -0.05) + o * (0.42 + 0.03 * (i % 2), 0, 0.24)], [0.045, 0.058, 0.07, 0.075], 0.03, 6)
        thrown(c, [(-0.2, 1.5, 0.04), (-0.08, 1.4, 0.14), (0.1, 1.36, 0.15), (0.24, 1.46, 0.02)], [(-0.3, 1.36, 0.0), (-0.12, 1.22, 0.2), (0.18, 1.12, 0.2), (0.4, 1.16, 0.04)], 12, 7)
        c.line([(0.38, 1.18, 0.1), (0.44, 0.8, 0.12), (0.42, 0.4, 0.06), (0.4, 0.04, 0.02)], [0.05, 0.085, 0.09, 0.07], 0.03, 6)
    # He who kneels, bareheaded, the keys on a cushion.
    q = Person(weight=-1, shoulderR=(-0.17, 1.42, 0.05), shoulderL=(0.17, 1.42, 0.05), head=(0, 1.66, 0.12), elbowR=(-0.22, 1.18, 0.2), handR=(-0.06, 1.24, 0.42), elbowL=(0.22, 1.18, 0.2), handL=(0.06, 1.24, 0.42), kneeR=(-0.12, 0.54, 0.22), kneeL=(0.12, 0.7, 0.32), footR=(-0.12, 0.5, -0.24), footL=(0.12, 0.44, 0.26))
    q.c = c
    with c.within(rot(-0.95), (0.5, 0.06, 0.12), 0.84):
        q.body().arm("R", 0.9, None, 0.95).arm("L", 0.9, None, 0.95)
        q.face(0.0, -0.18, beard=1, moustache=True, hair="short", seed=9, size=1.05)
        c.block((0, 1.29, 0.46), (0.12, 0.03, 0.09), 0.02).line([(-0.06, 1.34, 0.44), (0.06, 1.34, 0.5)], 0.014, 0.005, 1).ball((-0.07, 1.34, 0.43), (0.03, 0.014, 0.03), 0.006)
        for i in range(16):
            a = i / 16 * TURN
            o = V(np.sin(a), 0, np.cos(a))
            c.line([V(0, 1.02, 0.04) + o * (0.14, 0, 0.12), V(0, 0.72, 0.06) + o * (0.24, 0, 0.26), V(0, 0.42, 0.02) + o * (0.3, 0, 0.34)], [0.04, 0.062, 0.05], 0.03, 5)
        c.ball((0, 0.6, 0.04), (0.23, 0.26, 0.26), 0.05)
        # A wide cloak down his back.
        for i in range(7):
            a = (i / 6 - 0.5) * 2.2 + np.pi
            o = V(np.sin(a), 0, np.cos(a))
            c.line([V(0, 1.44, 0.02) + o * (0.14, 0, 0.08), V(0, 1.0, -0.02) + o * (0.24, 0, 0.18), V(0, 0.42, -0.06) + o * (0.32, 0, 0.32)], [0.04, 0.06, 0.06], 0.03, 5)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "blazon": (blazon, 1.0, (11000, 3000, 520)), "dintel": (dintel, 1.0, (30000, 9000, 2000)), "jamba": (jamba, 1.0, (15000, 4200, 900)), "estipite": (estipite, 1.0, (16000, 4600, 900)),
    "cortina": (cortina, 1.0, (10000, 2800, 520)), "hornacina": (hornacina, 1.0, (34000, 10000, 2800)), "atico": (atico, 1.0, (24000, 7000, 1500)), "fernando": (fernando, 1.0, (24000, 6500, 1100)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "hospicio.bin.gz")
