"""What is carved and cast for the corner where the Gran Vía begins, shaped by formulas: on the Edificio Metrópolis three pairs of people with what they work at, a woman who spreads her cloak over two others, a winged woman with a wreath on the dome, two who lie on the gables of the long fronts, and the gold of that dome: bows with cones of leaves, garlands between them, torches, shells between scrolls, the crown.
None of them is copied from the sculptures on the houses; everybody is clothed.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/granvia.py         all, into public/models/granvia.bin.gz
  ... python tools/figures/granvia.py look reaper [bearer ...]                                                       pictures of them, into shots/
"""
import sys

import numpy as np

import oriente
from alcala import boy, cloth
from canalejas import curled
from clay import Clay, along, rot
from espana import TURN, V, bodice, bun, seated, skirt, standing
from museo import dressed, thrown
from palaces import fruit


# People.

def plinth(c, wide, deep, seed):
    """The rough ground the two of a pair stand on."""
    r = np.random.default_rng(seed).uniform(0, 6, 4)
    c.put(lambda x, y, z: np.maximum(((np.abs(x) / wide) ** 6 + (np.abs(z) / deep) ** 6) ** (1 / 6) * deep - deep, np.abs(y + 0.03) - 0.055 - 0.02 * np.sin(x * 9 + r[0]) * np.sin(z * 11 + r[1])) * 0.8, (-wide - 0.02, -0.1, -deep - 0.02), (wide + 0.02, 0.1, deep + 0.02), 0.03)


def man(c, seed, yaw, pitch=0.08, beard=0, bound=True, **j):
    """In a short tunic that one shoulder holds, a cloth wound about the hips."""
    p = standing(c, **j)
    p.body(full=1.06).leg("R", thick=1.1).leg("L", thick=1.1)
    p.robe(1.4, 0.6, ((0, 0.185), (0.35, 0.168), (0.48, 0.17), (1, 0.245)), ((0, 0.135), (0.35, 0.13), (0.48, 0.135), (1, 0.2)), seed, 15, (0.0, 0.012, 0.03, 0.05), sway=(0.02, 0.02))
    p.pull((0.8, -0.5, 0), 0.05, 0.01, seed=seed)
    c.hoop((p.j["waist"][0], 1.08, 0), 0.172, 0.022, 0.01, oval=0.8)
    if bound:
        thrown(c, [(-0.19, 1.05, 0.05), (-0.02, 0.98, 0.17), (0.14, 1.0, 0.13), (0.2, 1.06, 0.0)], [(-0.24, 0.72, 0.08), (-0.06, 0.6, 0.23), (0.13, 0.66, 0.2), (0.24, 0.8, 0.02)], seed + 1, 7)
    p.arm("R", thick=1.12).arm("L", thick=1.12)
    p.face(yaw, pitch, beard=beard, moustache=beard > 0, hair="short", seed=seed + 2, size=1.02)
    return p


def woman(c, seed, yaw, pitch=0.06, **j):
    p = dressed(standing(c, **j), seed, 0.04, 1.06)
    p.arm("R", 0.7, None, 0.92).arm("L", 0.7, None, 0.92)
    p.face(yaw, pitch, hair=None, seed=seed + 3, size=0.98)
    return bun(p, yaw, pitch, seed)


def sheaf(c, foot, top, r, seed):
    """Corn bound in its middle: stalks that spread at both ends, heavy ears above."""
    foot, top, dice = V(*foot), V(*top), np.random.default_rng(seed)
    for i in range(34):
        a, q = i * 2.39996, r * np.sqrt((i + 0.5) / 34)
        o = V(np.cos(a) * q, 0, np.sin(a) * q)
        m, t = (foot + top) / 2 + o * 0.55, top + o * 1.5 + V(0, dice.uniform(-0.05, 0.05), 0)
        c.line([foot + o * 1.05, m, top * 0.75 + foot * 0.25 + o, t], [0.016, 0.015, 0.02, 0.026], 0.008, 4).ball(t, (0.026, 0.06, 0.026), 0.006)
    c.hoop((foot + top) / 2, r * 0.72, 0.026, 0.01)


def infant(c, at, yaw, face, size, seed):
    """A small child in a gown down to its feet, both arms to the front."""
    boy(c, np.random.default_rng(seed), at, yaw, dict(elbowR=(-0.25, 0.86, 0.08), handR=(-0.14, 0.8, 0.26), elbowL=(0.25, 0.86, 0.08), handL=(0.14, 0.84, 0.26), kneeR=(-0.12, 0.36, 0.1), footR=(-0.12, 0.12, 0.14), kneeL=(0.12, 0.36, 0.1), footL=(0.12, 0.12, 0.14)), face, size)
    with c.within(rot(yaw), at, size):
        c.line([(0, 1.03, 0.0), (0, 0.82, 0.03), (0, 0.5, 0.06), (0, 0.22, 0.09), (0, 0.06, 0.1)], [0.16, 0.19, 0.21, 0.2, 0.12], 0.03, 5)
        for s in (-1, 1):
            c.line([(0.16 * s, 1.02, 0.0), (0.22 * s, 0.92, 0.05)], [0.095, 0.1], 0.03, 2)
        for i in range(9):
            a = (i - 4) * 0.42
            c.line([(np.sin(a) * 0.14, 0.94, np.cos(a) * 0.14), (np.sin(a) * 0.2, 0.6, 0.05 + np.cos(a) * 0.2), (np.sin(a) * 0.15, 0.1, 0.1 + np.cos(a) * 0.15)], [0.012, 0.03, 0.036], 0.02, 4)


def reaper():
    """A man leans on his scythe, a woman beside him carries a sheaf. 2.05 high, 1.3 wide."""
    c = Clay((-0.78, -0.1, -0.42), (0.78, 2.14, 0.5), 0.0115)
    with c.within(rot(0.16), (-0.27, 0, 0.05)):
        man(c, 31, 0.3, weight=-1, elbowR=(-0.38, 1.2, 0.02), handR=(-0.36, 1.24, 0.28), elbowL=(0.34, 1.24, 0.1), handL=(0.16, 1.3, 0.3), kneeL=(0.16, 0.54, 0.14), footL=(0.22, 0.08, 0.1))
    c.limb((-0.58, 0.03, 0.3), (-0.69, 1.8, 0.16), 0.022, 0.02, 0.006)
    for o in (0.0, 0.026):
        c.line([(-0.7, 1.78 - o, 0.16), (-0.6, 1.98 - o, 0.1), (-0.36, 2.08 - o, 0.0), (-0.06, 2.0 - o, -0.1)], [0.022, 0.026, 0.025, 0.017], 0.012, 6)
    with c.within(rot(-0.22), (0.36, 0, -0.06), 0.96):
        woman(c, 33, -0.35, weight=1, elbowR=(-0.28, 1.18, 0.1), handR=(-0.08, 1.16, 0.27), elbowL=(0.3, 1.18, 0.06), handL=(0.2, 1.0, 0.26))
        thrown(c, [(0.19, 1.46, -0.02), (0.25, 1.2, 0.05), (0.27, 0.9, 0.1)], [(0.22, 1.4, -0.14), (0.34, 1.0, -0.06), (0.33, 0.5, 0.02)], 34, 6)
    sheaf(c, (0.42, 0.72, 0.26), (0.5, 1.42, 0.18), 0.15, 35)
    plinth(c, 0.72, 0.36, 36)
    return c


def bearer():
    """A man with a sack on his shoulder, behind him a girl with a basket. 2.0 high, 1.3 wide."""
    c = Clay((-0.8, -0.1, -0.48), (0.94, 2.1, 0.5), 0.0115)
    with c.within(rot(-0.2), (0.22, 0, 0.06)):
        man(c, 41, 0.45, 0.14, 1, weight=1, elbowL=(0.44, 1.5, 0.14), handL=(0.28, 1.68, 0.22), elbowR=(-0.32, 1.16, 0.08), handR=(-0.16, 0.98, 0.24), head=(-0.05, 1.63, 0.07), kneeR=(-0.16, 0.54, 0.16), footR=(-0.21, 0.08, 0.14))
        # The sack: full below, tied at its mouth, creases from there.
        c.line([(0.42, 1.44, -0.2), (0.35, 1.6, -0.12), (0.25, 1.73, 0.0), (0.16, 1.8, 0.12)], [0.15, 0.19, 0.165, 0.06], 0.05, 6).ball((0.13, 1.83, 0.18), (0.075, 0.06, 0.06), 0.02)
        for i in range(7):
            a = i / 7 * TURN
            c.line([(0.16 + 0.05 * np.cos(a), 1.8 + 0.05 * np.sin(a), 0.12), (0.26 + 0.14 * np.cos(a), 1.72 + 0.12 * np.sin(a), 0.0), (0.36 + 0.16 * np.cos(a), 1.56 + 0.13 * np.sin(a), -0.14)], [0.014, 0.022, 0.01], 0.016, 4)
    with c.within(rot(0.3), (-0.36, 0, -0.08), 0.9):
        woman(c, 43, 0.2, weight=-1, elbowR=(-0.3, 1.16, 0.08), handR=(-0.2, 0.94, 0.24), elbowL=(0.27, 1.16, 0.1), handL=(0.12, 0.96, 0.27))
    # The basket before her, full of fruit.
    c.put(lambda x, y, z: np.maximum(np.hypot((x + 0.36) / 1.3, z - 0.24) - 0.13 - 0.16 * (y - 0.76) - 0.008 * np.sin(y * 90) * np.sin(np.arctan2(x + 0.36, z - 0.24) * 12), np.abs(y - 0.86) - 0.1) * 0.7, (-0.62, 0.74, 0.02), (-0.1, 0.98, 0.46), 0.012)
    for i in range(16):
        a, q = i * 2.39996, 0.13 * np.sqrt(i / 16)
        c.ball((-0.36 + 1.3 * q * np.cos(a), 0.98 + 0.05 * (1 - i / 16), 0.24 + q * np.sin(a)), 0.055, 0.008)
    plinth(c, 0.74, 0.36, 46)
    return c


def hearth():
    """A couple with a small child between them, an older one holds on to her dress. 1.95 high, 1.3 wide."""
    c = Clay((-0.78, -0.1, -0.42), (0.78, 2.04, 0.52), 0.0115)
    with c.within(rot(0.42), (-0.3, 0, -0.02)):
        man(c, 51, 0.35, 0.16, 2, weight=-1, elbowR=(-0.3, 1.16, 0.12), handR=(-0.1, 1.12, 0.3), elbowL=(0.34, 1.22, 0.06), handL=(0.34, 1.16, 0.3))
        thrown(c, [(-0.2, 1.46, 0.0), (-0.1, 1.3, 0.15), (0.08, 1.14, 0.18), (0.24, 1.04, 0.1)], [(-0.28, 1.3, -0.05), (-0.25, 0.9, 0.14), (-0.06, 0.52, 0.25), (0.22, 0.42, 0.2)], 52, 9)
    with c.within(rot(-0.45), (0.3, 0, -0.02), 0.95):
        woman(c, 53, -0.3, 0.16, weight=1, elbowR=(-0.3, 1.18, 0.12), handR=(-0.16, 1.2, 0.3), elbowL=(0.27, 1.14, 0.12), handL=(0.04, 1.06, 0.3))
        p = standing(c, weight=1)
        p.cloak(1.66, 0.3, ((0, 2.3), (0.1, 1.9), (0.3, 1.1), (1, 1.0)), 54, 0.0, amp=0.05)
    infant(c, (0.02, 0.86, 0.26), 0.1, (0.1, 0.1), 0.56, 55)
    plinth(c, 0.72, 0.36, 57)
    return c


def feathers(c, s, root, turn, long, seed=1, bend=0.0):
    """A wing that spreads to the side, s: to which, and up from its root: a bone, short feathers over long ones."""
    r = np.random.default_rng(seed)
    with c.within(turn, root, long):
        edge = along([(0.02 * s, 0, 0), (0.13 * s, 0.17, 0.0), (0.34 * s, 0.33, 0.01 - bend * 0.2), (0.64 * s, 0.4, 0.0 - bend * 0.6), (0.96 * s, 0.5, -0.02 - bend)], 8)
        bone = edge[::4]
        c.line(bone, np.interp(np.linspace(0, 1, len(bone)), (0, 0.4, 1), (0.056, 0.05, 0.012)), 0.02, 3)
        for reach, many, lift, wide in ((1.0, 17, 0.0, 0.038), (0.62, 15, 0.016, 0.036), (0.36, 13, 0.03, 0.033)):
            for i in range(many):
                t = (i + 0.4) / many
                at = edge[min(int(t * (len(edge) - 1)), len(edge) - 1)]
                a = (np.interp(t, (0, 0.5, 1), (0.16, 0.5, 1.3)) + 0.03 * r.normal()) * s
                size = reach * np.interp(t, (0, 0.35, 0.8, 1), (0.36, 0.5, 0.56, 0.36))
                c.ball(at + V(np.sin(a), -np.cos(a), 0) * size * 0.5 + (0, 0, lift), (wide, size * 0.52, 0.014), 0.006, rot(0, 0, a) @ rot(-0.22 * s))


def flight():
    """She steps down from the air in a long dress that the wind lays against her, holds up a wreath with one hand and a palm in the other; her wings spread wide. 2.5 high with what she holds, 2.7 wide."""
    c = Clay((-1.42, -0.34, -0.72), (1.42, 2.44, 0.56), 0.0135)
    p = standing(c, weight=-1, elbowR=(-0.34, 1.62, 0.08), handR=(-0.3, 1.94, 0.18), elbowL=(0.36, 1.22, -0.02), handL=(0.42, 0.98, 0.16), kneeL=(0.13, 0.58, 0.2), footL=(0.15, 0.2, -0.06), head=(0.0, 1.7, 0.05))
    dressed(p, 61, 0.02, 1.1).arm("R", None, None, 0.94).arm("L", None, None, 0.94)
    # The dress flies out behind her, and a scarf from arm to arm.
    for i in range(7):
        x = -0.24 + 0.08 * i
        c.line([(x * 0.7, 0.92, -0.1), (x, 0.56, -0.2 - 0.02 * (i % 3)), (x * 1.3 + 0.05, 0.22, -0.36 - 0.04 * (i % 2)), (x * 1.5 + 0.1, 0.06 + 0.05 * (i % 3), -0.56)], [0.05, 0.075, 0.07, 0.016], 0.04, 5)
    c.line([(-0.33, 1.6, 0.0), (-0.3, 1.36, -0.2), (0.0, 1.18, -0.27), (0.3, 1.16, -0.18), (0.44, 1.0, 0.02), (0.56, 0.72, -0.14), (0.5, 0.48, -0.34)], [0.022, 0.05, 0.06, 0.05, 0.035, 0.05, 0.014], 0.02, 6)
    for s in (-1, 1):
        feathers(c, s, (0.1 * s, 1.34, -0.13), rot(0.3 * s, -0.06), 1.2, 62 + s, 0.16)
    # The wreath, the palm.
    for k in range(17):
        a = k / 17 * TURN
        q = V(-0.3 + 0.15 * np.cos(a), 2.16 + 0.15 * np.sin(a), 0.2)
        c.ball(q, (0.03, 0.03, 0.026), 0.008).ball(q + V(np.cos(a + 0.6) * 0.04, np.sin(a + 0.6) * 0.04, 0.02), (0.045, 0.018, 0.014), 0.006, rot(0, 0, a + 0.9))
    c.line([(0.4, 0.84, 0.16), (0.46, 1.2, 0.17), (0.6, 1.56, 0.1)], [0.016, 0.014, 0.008], 0.006, 5)
    for k in range(9):
        t = k / 8
        o = V(0.42 + 0.16 * t, 1.04 + 0.5 * t, 0.17 - 0.06 * t)
        for s in (-1, 1):
            c.line([o, o + V(0.07 * s, 0.07, 0), o + V(0.11 * s, 0.16, -0.01)], [0.012, 0.018, 0.005], 0.005, 3)
    p.face(0.12, 0.1, hair=None, seed=63)
    bun(p, 0.12, 0.1, seed=64)
    # The round stone she alights on.
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z) - 0.25 - 0.32 * np.clip(-0.02 - y, 0, 0.4), np.abs(y + 0.16) - 0.16) * 0.8, (-0.45, -0.34, -0.45), (0.45, 0.02, 0.45), 0.02)
    return c


def shelter():
    """A woman on a high seat spreads her cloak over two who sit at her feet, a man with a roll of paper and a mother with her child; cloth and boughs run out to both sides. 3.4 wide, 1.95 high."""
    c = Clay((-1.74, -0.08, -0.5), (1.74, 1.98, 0.92), 0.0155)
    with c.within(None, (0, 0.34, -0.02), 1.0):
        p = seated(elbowR=(-0.42, 1.0, 0.06), handR=(-0.66, 1.06, 0.2), elbowL=(0.42, 1.0, 0.06), handL=(0.66, 1.04, 0.2), head=(0.0, 1.26, 0.05))
        p.c = c
        p.body(full=0.98)
        skirt(p, hem=-0.28, seed=71, full=1.08, many=17)
        bodice(p, 72, neck=1.05)
        p.arm("R", 0.9, None, 0.95).arm("L", 0.9, None, 0.95)
        p.face(0.0, 0.12, hair=None, seed=73, size=1.06)
        bun(p, 0.0, 0.12, 74)
        c.hoop((0, 1.36, 0.04), 0.095, 0.014, 0.006, rot(0, 0.1), 1.05)
        for i in range(7):
            a = (i - 3) * 0.3
            c.limb((np.sin(a) * 0.095, 1.37, 0.04 + np.cos(a) * 0.095), (np.sin(a) * 0.115, 1.45 - 0.01 * abs(i - 3), 0.04 + np.cos(a) * 0.11), 0.014, 0.006, 0.005)
    # Her cloak: from the shoulders over her hands and down behind the two, its rim in waves.
    for s in (-1, 1):
        cloth(c, [[(0.1 * s, 1.42, -0.06), (0.42 * s, 1.5, 0.02), (0.78 * s, 1.5, 0.1), (1.04 * s, 1.24, 0.04), (1.18 * s, 0.86, -0.06)],
                  [(0.12 * s, 1.3, -0.1), (0.44 * s, 1.34, -0.1), (0.8 * s, 1.3, -0.06), (1.08 * s, 0.98, -0.08), (1.24 * s, 0.56, -0.12)],
                  [(0.16 * s, 0.9, -0.2), (0.48 * s, 0.84, -0.22), (0.84 * s, 0.74, -0.2), (1.12 * s, 0.5, -0.18), (1.34 * s, 0.24, -0.16)],
                  [(0.2 * s, 0.2, -0.24), (0.52 * s, 0.16, -0.26), (0.88 * s, 0.12, -0.24), (1.16 * s, 0.1, -0.22), (1.46 * s, 0.04, -0.18)]], 0.03, 0.05, 9, 75 + s, 0.02, 0.0)
        c.line([(0.3 * s, 1.47, 0.04), (0.62 * s, 1.56, 0.16), (0.9 * s, 1.44, 0.16), (1.08 * s, 1.18, 0.06), (1.2 * s, 0.82, -0.02)], [0.03, 0.04, 0.045, 0.04, 0.03], 0.02, 6)
    with c.within(rot(-0.95), (-0.78, 0.0, 0.1), 1.0):
        p = seated(pelvis=(0, 0.3, 0), waist=(0, 0.46, 0.03), chest=(0, 0.68, 0.05), neck=(0, 0.845, 0.07), head=(0.02, 1.0, 0.11), hipR=(-0.1, 0.28, 0.03), hipL=(0.1, 0.28, 0.03), kneeR=(-0.14, 0.5, 0.36), footR=(-0.14, 0.07, 0.46), kneeL=(0.15, 0.3, 0.5), footL=(0.17, 0.08, 0.84), shoulderR=(-0.2, 0.79, 0.05), shoulderL=(0.2, 0.79, 0.05), elbowR=(-0.27, 0.58, 0.24), handR=(-0.08, 0.6, 0.42), elbowL=(0.28, 0.54, 0.14), handL=(0.16, 0.44, 0.4))
        p.c = c
        p.body(full=1.04).leg("R", thick=1.1).leg("L", thick=1.1)
        p.robe(0.83, 0.16, ((0, 0.17), (0.5, 0.165), (1, 0.24)), ((0, 0.12), (0.5, 0.13), (1, 0.2)), 76, 13, (0.0, 0.012, 0.03))
        for q in "RL":
            c.line([p.j["hip" + q], p.j["knee" + q] * 0.6 + p.j["hip" + q] * 0.4 + V(0, 0.02, 0), p.j["knee" + q]], [0.13, 0.118, 0.09], 0.05, 4)
        p.arm("R", 0.7).arm("L", 0.7)
        c.limb((-0.14, 0.6, 0.46), (0.2, 0.5, 0.44), 0.035, 0.035, 0.006)
        p.face(0.3, 0.12, beard=2, moustache=True, hair="short", seed=77)
    with c.within(rot(0.95), (0.78, 0.0, 0.1), 0.98):
        p = seated(pelvis=(0, 0.3, 0), waist=(0, 0.46, 0.03), chest=(0, 0.68, 0.05), neck=(0, 0.845, 0.07), head=(-0.02, 1.0, 0.11), hipR=(-0.1, 0.28, 0.03), hipL=(0.1, 0.28, 0.03), kneeL=(0.16, 0.46, 0.38), footL=(0.18, 0.07, 0.48), kneeR=(-0.15, 0.32, 0.5), footR=(-0.18, 0.08, 0.82), shoulderR=(-0.18, 0.79, 0.05), shoulderL=(0.18, 0.79, 0.05), elbowR=(-0.27, 0.56, 0.18), handR=(-0.06, 0.5, 0.36), elbowL=(0.27, 0.58, 0.2), handL=(0.08, 0.62, 0.38))
        p.c = c
        p.body(full=0.95)
        skirt(p, hem=0.02, seed=78, full=1.02, many=15)
        bodice(p, 79, neck=0.8)
        p.arm("R", 0.8).arm("L", 0.8)
        p.face(-0.3, 0.16, hair=None, seed=80)
        bun(p, -0.3, 0.16, 81)
        infant(c, (0.0, 0.36, 0.32), -0.6, (0.0, 0.0), 0.46, 82)
    # What runs out to both ends: folds on the ledge, a bough with fruit.
    for s in (-1, 1):
        for i in range(5):
            c.line([(0.95 * s, 0.3 - 0.03 * i, 0.1 + 0.09 * i), (1.25 * s, 0.13, 0.12 + 0.08 * i), ((1.5 + 0.03 * i) * s, 0.06, 0.1 + 0.06 * i)], [0.06, 0.06, 0.03], 0.03, 4)
        fruit(c, [(1.1 * s, 0.24, 0.3), (1.35 * s, 0.17, 0.24), (1.62 * s, 0.09, 0.14)], [0.1, 0.085, 0.045], 9, 83 + s, 0.012)
    c.block((0, 0.2, -0.08), (0.42, 0.24, 0.36), 0.03).block((0, -0.02, 0.12), (1.6, 0.05, 0.4), 0.02)
    return c


def lean(to=1):
    """A woman who lies along the back of an arch, upright at its top and her feet far down on it; an arm on the urn beside her, fruit in her lap. to: to which side her feet lie. 1.9 wide, 1.6 high."""
    p = seated(pelvis=(0, 0.3, 0.02), waist=(-0.05, 0.47, 0.03), chest=(-0.1, 0.69, 0.05), neck=(-0.13, 0.86, 0.06), head=(-0.13, 1.02, 0.1), hipR=(-0.02, 0.28, 0.1), hipL=(0.1, 0.28, 0.0), kneeR=(0.48, 0.34, 0.2), footR=(0.92, -0.18, 0.2), kneeL=(0.46, 0.2, 0.02), footL=(0.98, -0.34, 0.04),
               shoulderR=(-0.28, 0.79, 0.1), shoulderL=(0.08, 0.81, 0.02), elbowR=(-0.48, 0.58, 0.14), handR=(-0.62, 0.72, 0.16), elbowL=(0.24, 0.58, 0.1), handL=(0.3, 0.42, 0.28), low=(-0.8, -0.62, -0.34), high=(1.24, 1.26, 0.52), cell=0.0105)
    c = p.c
    p.body(full=0.95)
    for q, k in (("R", 1.0), ("L", 0.9)):
        h, n, f = p.j["hip" + q], p.j["knee" + q], p.j["foot" + q]
        c.line([h, (h + n) / 2 + V(0, 0.04, 0.02), n, (n + f) / 2, f], np.array([0.15, 0.135, 0.1, 0.085, 0.075]) * k, 0.06, 5)
        c.line([f, f + V(0.08, -0.09, 0.02), f + V(0.13, -0.18, 0.03)], [0.045, 0.035, 0.02], 0.02, 3)
    # Her dress runs along the legs in long folds and falls over the edge.
    for i in range(9):
        t = (i - 4) / 4
        c.line([(0.02, 0.36 + 0.03 * (i % 2), 0.06 + 0.12 * t), (0.46, 0.32 + 0.02 * (i % 3), 0.12 + 0.14 * t), (0.74, 0.04, 0.13 + 0.14 * t), (0.94 + 0.02 * (i % 2), -0.3, 0.12 + 0.13 * t)], [0.03, 0.045, 0.045, 0.02], 0.022, 5)
    cloth(c, [[(0.3, 0.3, 0.26), (0.34, 0.02, 0.3), (0.3, -0.26, 0.24)], [(0.56, 0.24, 0.28), (0.58, -0.04, 0.31), (0.56, -0.34, 0.24)], [(0.78, 0.02, 0.26), (0.82, -0.22, 0.28), (0.82, -0.46, 0.2)]], 0.025, 0.04, 6, 101)
    bodice(p, 102, neck=0.82)
    p.arm("R", 0.7, None, 0.92).arm("L", 0.7, None, 0.92)
    p.face(0.35, 0.14, hair=None, seed=103)
    bun(p, 0.35, 0.14, 104)
    fruit(c, [(0.16, 0.44, 0.24), (0.34, 0.44, 0.3), (0.52, 0.38, 0.28)], [0.07, 0.1, 0.06], 8, 105, 0.012)
    # What she lies on follows the arch.
    c.line([(-0.5, 0.16, -0.02), (0.1, 0.1, 0.0), (0.6, -0.14, 0.02), (1.0, -0.5, 0.02)], [0.12, 0.14, 0.13, 0.1], 0.04, 6)
    if to < 0:
        c.d = c.d[::-1].copy()
        c.low = V(-(c.low[0] + (c.d.shape[0] - 1) * c.cell), c.low[1], c.low[2])
        c.axes[0] = -c.axes[0][::-1]
    return c


def lean_a():
    return lean(-1)


def lean_b():
    return lean(1)


# The gold of the dome. All of it lies on the slates, so its places count from the axis of the dome: x and z about it, y over a height of 35 metres on the house.
SLOPE = ((-3, 4.55), (-2, 4.55), (-1.15, 4.3), (-0.5, 3.97), (0.4, 3.55), (0.87, 3.15), (1.3, 2.6), (1.5, 2.25))


def skin(a, y, out=0.0):
    """A place on the dome: so far round it, so high, so far before the slates."""
    r = np.interp(y, [p[0] for p in SLOPE], [p[1] for p in SLOPE]) + out * 0.8
    return V(np.sin(a) * r, y + out * 0.6, np.cos(a) * r)


def laurel(c, points, r, seed, many, k=0.008):
    """Leaves like scales close together about a line of places, berries among them."""
    q, dice = along(points, 10), np.random.default_rng(seed)
    d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    c.line(q[::3], np.interp(np.linspace(0, 1, len(q[::3])), np.linspace(0, 1, len(r)), r) * 0.74, 0.01, 2)
    for i in range(many):
        t = (i + 0.5) / many
        j = min(int(np.searchsorted(d, t * d[-1])), len(q) - 1)
        way = q[min(j + 1, len(q) - 1)] - q[max(j - 1, 0)]
        way = way / np.linalg.norm(way)
        side = np.cross(way, (0, 0.5, 1))
        side /= np.linalg.norm(side)
        up, w = np.cross(side, way), np.interp(t, np.linspace(0, 1, len(r)), r)
        a = i * 2.39996
        o = (side * np.cos(a) + up * np.sin(a))
        at = q[j] + o * w * 0.72
        c.line([at - way * w * 0.1, at + o * w * 0.22 + way * w * 0.45, at + o * w * 0.34 + way * w * 0.95], [w * 0.2, w * 0.27, w * 0.05], k, 3)
        if dice.random() < 0.3:
            c.ball(at + o * w * 0.3 + side * w * 0.2, w * 0.17, k * 0.6)


def bow():
    """A ribbon tied in a bow where two garlands meet, under it a cone of leaves with berries at its foot."""
    c = Clay((-0.84, -0.96, 2.9), (0.84, 1.62, 4.8), 0.0135)
    for s in (-1, 1):
        loop = [skin(0.0, 0.92, 0.1), skin(0.1 * s, 1.12, 0.14), skin(0.2 * s, 1.14, 0.12), skin(0.225 * s, 0.94, 0.12), skin(0.13 * s, 0.8, 0.14), skin(0.0, 0.88, 0.12)]
        for o, w in ((0.0, 0.075), (0.06, 0.06), (-0.05, 0.05)):
            c.line([p + V(0, o * 0.5, o) for p in loop], [w * 0.7, w, w * 1.1, w, w, w * 0.6], 0.016, 6)
        c.line([skin(0.02 * s, 0.84, 0.1), skin(0.1 * s, 0.62, 0.12), skin(0.09 * s, 0.4, 0.06), skin(0.17 * s, 0.2, 0.08), skin(0.15 * s, 0.0, 0.03)], [0.05, 0.065, 0.05, 0.065, 0.012], 0.014, 6)
    c.ball(skin(0, 0.9, 0.16), (0.1, 0.11, 0.09), 0.02)
    line = [skin(0, y, 0.1) for y in (0.78, 0.4, 0.0, -0.4, -0.72)]
    laurel(c, line, [0.11, 0.16, 0.2, 0.225, 0.2], 91, 64)
    for i in range(22):
        a, q = i * 2.39996, 0.17 * np.sqrt((i + 0.5) / 22)
        c.ball(skin(np.cos(a) * q / 4.1, -0.78 + np.sin(a) * q * 0.7, 0.14 - q * 0.3), 0.05, 0.006)
    return c


def strand():
    """A garland of laurel from one bow to the next, a ribbon wound across its middle, a tuft of leaves under it."""
    c = Clay((-1.42, -0.5, 2.6), (1.42, 1.1, 4.3), 0.0145)
    a = np.linspace(-0.37, 0.37, 9)
    line = [skin(t, 0.82 - 0.72 * (1 - (t / 0.37) ** 2), 0.1) for t in a]
    mid = len(line) // 2
    laurel(c, line[:mid + 1], [0.1, 0.13, 0.16, 0.19], 92, 46)
    laurel(c, line[:mid - 1:-1], [0.1, 0.13, 0.16, 0.19], 93, 46)
    for s in (-1, 1):
        for i in range(3):
            c.line([skin((-0.075 + 0.03 * i) * s, 0.28, 0.16), skin((-0.03 + 0.03 * i) * s, 0.12, 0.31), skin((0.02 + 0.03 * i) * s, -0.06, 0.18)], [0.03, 0.035, 0.03], 0.008, 4)
    for i in range(5):
        t = (i - 2) * 0.035
        c.line([skin(t * 0.3, -0.06, 0.12), skin(t, -0.2, 0.14), skin(t * 1.5, -0.33 + abs(i - 2) * 0.04, 0.06)], [0.05, 0.07, 0.04], 0.01, 4)
    return c


def torch():
    """A torch like an urn on a foot, the flame a bud of gold; leaves and fruit run out from its foot to both sides. 2.3 high, 1.9 wide, flat behind."""
    c = Clay((-1.02, -0.3, -0.36), (1.02, 2.34, 0.42), 0.014)
    turned = ((-0.05, 0.3), (0.08, 0.32), (0.16, 0.25), (0.3, 0.19), (0.5, 0.2), (0.62, 0.26), (0.78, 0.22), (0.95, 0.2), (1.2, 0.24), (1.42, 0.3), (1.5, 0.34), (1.6, 0.33), (1.66, 0.26), (1.72, 0.27))

    def stem(x, y, z):
        a = np.arctan2(x, z)
        r = np.interp(y, [p[0] for p in turned], [p[1] for p in turned]) + 0.014 * np.abs(np.cos(a * 7)) * ((y > 0.9) & (y < 1.44))
        return np.maximum(np.hypot(x, z) - r, np.abs(y - 0.835) - 0.885) * 0.7
    c.put(stem, (-0.38, -0.06, -0.36), (0.38, 1.74, 0.4), 0.012)
    for i in range(9):
        a = i / 9 * TURN
        for h, q, w in ((0.0, 0.2, 0.09), (0.14, 0.12, 0.08)):
            c.line([(np.sin(a + h * 2) * q, 1.68 + h, np.cos(a + h * 2) * q), (np.sin(a + h * 2) * q * 1.15, 1.86 + h, np.cos(a + h * 2) * q * 1.15), (np.sin(a + h * 2) * 0.04, 2.06 + h * 1.4, np.cos(a + h * 2) * 0.04)], [w * 0.8, w, 0.02], 0.014, 4)
    for s in (-1, 1):
        c.line([(u, v, 0.1) for u, v in curled(0.33 * s, 0.34, 0.2, -np.pi / 2, 1.4 * s)], np.linspace(0.06, 0.035, 22), 0.01, 1)
        fruit(c, [(0.26 * s, 0.06, 0.16), (0.52 * s, -0.08, 0.18), (0.8 * s, -0.02, 0.1), (0.96 * s, 0.1, 0.02)], [0.12, 0.13, 0.1, 0.05], 10, 94 + s, 0.012)
    return c


def rocaille():
    """A shell between two great scrolls with leaves about them, as it stands under each round window of the dome. 1.9 wide, 1.3 high, flat behind."""
    c = Clay((-1.12, -0.44, -0.22), (1.12, 1.12, 0.5), 0.0125)
    for s in (-1, 1):
        for shift, w in ((0.0, 0.085), (0.09, 0.05)):
            c.line([(0.1 * s, 0.94 - shift, 0.08), (0.36 * s, 0.94 - shift, 0.14), (0.56 * s, 0.76 - shift, 0.16), *[(u, v, 0.16) for u, v in curled(0.5 * s, 0.34 - shift * 0.5, 0.27, 0.9 if s > 0 else np.pi - 0.9, -1.35 * s)][::3]], w * 0.9, 0.014, 3)
        for i in range(4):
            c.line([(0.7 * s, 0.3 - 0.06 * i, 0.1), ((0.84 + 0.02 * i) * s, 0.26 - 0.1 * i, 0.16), ((0.94 - 0.04 * i) * s, 0.06 - 0.08 * i, 0.07)], [0.05, 0.07, 0.04], 0.01, 4)
    for i in range(9):
        a = (i - 4) * 0.27
        c.line([(0, 0.16, 0.12), (np.sin(a) * 0.3, 0.16 + np.cos(a) * 0.34, 0.24), (np.sin(a) * 0.44, 0.16 + np.cos(a) * 0.56, 0.16)], [0.04, 0.062, 0.075], 0.008, 4)
    c.ball((0, 0.1, 0.18), (0.14, 0.12, 0.12), 0.02).block((0, 0.34, 0.0), (0.5, 0.42, 0.09), 0.03)
    fruit(c, [(-0.52, -0.02, 0.14), (0, -0.16, 0.2), (0.52, -0.02, 0.14)], [0.08, 0.13, 0.08], 11, 97, 0.012)
    return c


def diadem():
    """An eighth of the crown: a post with two scrolls and a shell on it, leaves that stand upright beside it, a garland over them. Its places count from the axis of the dome, y over its foot; 1.45 high."""
    c = Clay((-0.98, -0.2, 1.1), (0.98, 1.56, 2.5), 0.0125)
    at = lambda a, y, r: V(np.sin(a) * r, y, np.cos(a) * r)
    lean = lambda y: np.interp(y, (0, 0.35, 0.8, 1.3), (2.08, 1.86, 1.72, 1.62))
    for s in (-1, 1):
        # The post: two scrolls, below and above, joined by a band.
        for r0, y0, size, turns in ((0.14, 0.2, 0.17, 1.5), (0.1, 1.14, 0.12, -1.5)):
            c.line([at(u / 2.0, v, lean(v) + 0.2) for u, v in curled(0.15 * s, y0, size, np.pi / 2 if turns > 0 else -np.pi / 2, -turns * s)][::2], np.linspace(0.055, 0.03, 11), 0.01, 2)
        c.line([at(0.06 * s, 0.32, lean(0.32) + 0.17), at(0.045 * s, 0.7, lean(0.7) + 0.13), at(0.06 * s, 1.06, lean(1.06) + 0.16)], [0.07, 0.06, 0.06], 0.014, 4)
        # Leaves of acanthus, upright.
        for i in range(3):
            a = (0.2 + 0.085 * i) * s
            c.line([at(a, 0.06, lean(0.06) - 0.02), at(a, 0.5, lean(0.5) + 0.02), at(a * 1.02, 0.84 - 0.04 * i, lean(0.84) + 0.06), at(a * 1.02, 0.8 - 0.04 * i, lean(0.84) + 0.16)], [0.09, 0.085, 0.06, 0.02], 0.014, 4)
        fruit(c, [at(0.1 * s, 0.98, lean(1) + 0.16), at(0.25 * s, 0.84, lean(0.84) + 0.16), at(0.39 * s, 0.78, lean(0.8) + 0.12)], [0.07, 0.095, 0.1], 7, 98 + s, 0.01)
    for i in range(7):
        a = (i - 3) * 0.34
        c.line([at(0, 1.12, lean(1.1) + 0.18), at(np.sin(a) * 0.09, 1.16 + np.cos(a) * 0.17, lean(1.2) + 0.24), at(np.sin(a) * 0.13, 1.18 + np.cos(a) * 0.3, lean(1.3) + 0.18)], [0.03, 0.045, 0.045], 0.008, 4)
    c.ball(at(0, 0.7, lean(0.7) + 0.18), (0.1, 0.16, 0.08), 0.02)
    # What holds it together behind, and a ring at its foot.
    for y, r in ((0.02, 0.1), (0.66, 0.1), (1.2, 0.08)):
        c.line([at(a, y, lean(y) - 0.02) for a in np.linspace(-0.42, 0.42, 9)], r, 0.02, 2)
    for a in (-0.38, -0.13, 0.13, 0.38):
        c.limb(at(a, 0.6, lean(0.6) - 0.02), at(a, 1.22, lean(1.22) - 0.02), 0.06, 0.055, 0.02)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away. They stand twenty metres and more over the street.
FIGURES = {"reaper": (reaper, 1.0, (9000, 3000, 900)), "bearer": (bearer, 1.0, (9000, 3000, 900)), "hearth": (hearth, 1.0, (9000, 3000, 900)), "flight": (flight, 1.0, (9000, 3200, 1100)), "shelter": (shelter, 1.0, (13000, 4200, 1300)),
           "lean_a": (lean_a, 1.0, (7000, 2300, 720)), "lean_b": (lean_b, 1.0, (7000, 2300, 720)),
           "bow": (bow, 1.0, (3200, 1100, 420)), "strand": (strand, 1.0, (4400, 1900, 900)), "torch": (torch, 1.0, (3600, 1200, 460)), "rocaille": (rocaille, 1.0, (4200, 2000, 950)), "diadem": (diadem, 1.0, (4200, 1400, 480))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "granvia.bin.gz")
