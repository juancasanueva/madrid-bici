"""The statues of the Real Jardín Botánico, shaped by formulas: two botanists of the time when the garden was laid out, one with a flower in his raised hand, one wrapped in his cloak with a sheaf of pressed plants; and the bust of Linnaeus in a wig on the pillar
in his pond. They stand for the men on the pedestals, none follows a statue stroke for stroke.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/botanico.py        all, into public/models/botanico.bin.gz
  ... python tools/figures/botanico.py look sabio_a [sabio_b linneo]                                               pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from alcala import cloth
from clay import Clay, rot
from espana import Person, V

TURN = 2 * np.pi


def wig(c, at, turn, size=1.0, rows=3, tail=True):
    """Powdered hair combed back from the brow, rolls over the ears, a tail with a bow in the neck."""
    with c.within(turn, at, size):
        c.ball((0, 0.052, -0.026), (0.086, 0.089, 0.1), 0.014)
        # Strands that run from the brow over the round of the head into the neck.
        for a in np.linspace(-1.15, 1.15, 17):
            x, half = 0.082 * np.sin(a), np.cos(a)
            arc = [V(x, 0.052 + (0.034 + 0.06 * half) * np.sin(t) - 0.03 * (1 - half), -0.026 + (0.045 + 0.06 * half) * np.cos(t)) for t in np.linspace(0.35, 3.3, 9)]
            c.line(arc, [0.006, 0.01, 0.0115, 0.0115, 0.0115, 0.0115, 0.0115, 0.0105, 0.007], 0.006, 2)
        for s in (-1, 1):
            for i in range(rows):
                y = 0.036 - i * 0.033
                c.limb((0.086 * s, y, 0.024 - i * 0.004), (0.09 * s, y - 0.002, -0.085), 0.0185, 0.0185, 0.004)
                c.cut(lambda x, yy, z, y=y, s=s: np.hypot(yy - y, x - 0.086 * s) - 0.008, (0.05 * s if s > 0 else -0.12, y - 0.02, 0.028 - i * 0.004), (0.12 if s > 0 else -0.05, y + 0.02, 0.06), 0.003)
        if tail:
            c.line([(0, 0.0, -0.11), (0, -0.08, -0.13), (0, -0.2, -0.128)], [0.036, 0.03, 0.02], 0.01, 5).ball((0, -0.045, -0.142), (0.02, 0.018, 0.014), 0.004)
            for s in (-1, 1):
                c.ball((0.034 * s, -0.045, -0.142), (0.03, 0.022, 0.012), 0.006)
    return c


def collar(c, at=(0, 1.5, 0.03), k=1.0):
    """A cloth wound about the neck, a frill of lace under it."""
    x, y, z = at
    for i in range(3):
        c.hoop((x, y + 0.026 * i * k, z), (0.078 - 0.005 * i) * k, 0.02 * k, 0.008, rot(0, 0.16 - 0.05 * i))
    for i in range(6):
        for s in (-1, 1):
            c.line([(x, y - 0.03 * i * k, z + 0.1 * k + 0.006 * i), (x + 0.026 * s * k, y - (0.012 + 0.03 * i) * k, z + (0.118 + 0.006 * i) * k), (x + 0.046 * s * k, y - (0.026 + 0.03 * i) * k, z + (0.104 + 0.006 * i) * k)], [0.01 * k, 0.0135 * k, 0.005 * k], 0.006, 4)
    return c


def sprig(c, foot, way, long, seed, bloom=0.026, many=5):
    """A stalk with leaves, a flower at its end."""
    r, foot, way = np.random.default_rng(seed), np.asarray(foot, float), np.asarray(way, float) / np.linalg.norm(way)
    side = np.cross(way, (0.2, 0.3, 1.0))
    side /= np.linalg.norm(side)
    front, tip = np.cross(way, side), foot + way * long
    c.line([foot, foot + way * long * 0.5 + side * 0.012, tip], [0.0105, 0.01, 0.009], 0.006, 4)
    for i in range(many):
        a = foot + way * long * (0.2 + 0.62 * i / many)
        for s in (-1, 1):
            out = side * s + front * r.uniform(-0.5, 0.5)
            c.line([a, a + out * 0.034 + way * 0.026, a + out * 0.066 + way * 0.038], [0.008, 0.0175, 0.005], 0.005, 4)
    c.ball(tip + way * 0.01, bloom, 0.004)
    for i in range(7):
        a = i / 7 * TURN
        c.ball(tip + way * 0.006 + (side * np.cos(a) + front * np.sin(a)) * bloom * 1.35, bloom * 0.72, 0.004)
    return c


def block(c):
    c.block((0, -0.015, 0.0), (0.36, 0.022, 0.32), 0.006).block((0, -0.055, 0.0), (0.42, 0.022, 0.38), 0.004)
    return c


def sabio_a():
    """In the coat of 1760, long and wide below, open over a waistcoat that reaches down to the thighs, breeches and stockings; he looks at the flower in his raised hand, the other holds an open book on his hip."""
    p = Person(low=(-0.62, -0.1, -0.5), high=(0.62, 2.0, 0.6), weight=1, kneeR=(-0.13, 0.52, 0.13), footR=(-0.16, 0.08, 0.14), footL=(0.12, 0.08, -0.04), elbowR=(-0.33, 1.17, 0.08), handR=(-0.21, 1.36, 0.31), elbowL=(0.35, 1.17, 0.0), handL=(0.17, 1.08, 0.25), head=(-0.015, 1.665, 0.045), neck=(0.0, 1.5, 0.012))
    c = p.c
    p.body(full=1.12).leg("R", 0.02, thick=1.08).leg("L", 0.02, thick=1.08)
    for side, s in (("R", -1), ("L", 1)):
        h, k, f = p.j["hip" + side], p.j["knee" + side], p.j["foot" + side]
        # Breeches, a band with a buckle under the knee, shoes with buckles.
        c.line([h, h * 0.45 + k * 0.55, k + (0, -0.02, 0)], [0.125, 0.105, 0.074], 0.03).hoop(k + (0, -0.055, -0.004), 0.054, 0.014, 0.006).block(k + (0.05 * s, -0.055, 0.03), (0.012, 0.017, 0.014), 0.004)
        c.block(f + (0.03 * s, 0.0, 0.085), (0.026, 0.008, 0.02), 0.004, rot(0.3 * s, 0.5))
    # The waistcoat with its flaps and buttons.
    p.robe(1.46, 0.74, ((0, 0.15), (0.3, 0.182), (0.52, 0.178), (0.8, 0.2), (1, 0.225)), ((0, 0.12), (0.3, 0.146), (0.52, 0.15), (0.8, 0.17), (1, 0.19)), 9, 11, (0.0, 0.004, 0.01, 0.018))
    c.cut(lambda x, y, z: np.maximum(np.abs(x) - 0.012 - np.clip(0.95 - y, 0, 1) * 0.3, -z), (-0.12, 0.7, 0.05), (0.12, 0.98, 0.3), 0.01)
    for i in range(11):
        c.ball((0.004, 1.38 - 0.043 * i, 0.158 + 0.012 * np.sin(i * 0.3)), 0.0105, 0.003)
    # The coat: close at the waist, its skirts wide and in folds.
    p.cloak(1.52, 0.5, ((0, 2.75), (0.06, 2.5), (0.3, 2.35), (0.55, 2.3), (1, 2.2)), 25, 0.0, wide=((0, 0.085), (0.05, 0.17), (0.1, 0.23), (0.22, 0.24), (0.4, 0.212), (0.7, 0.3), (1, 0.4)), deep=((0, 0.1), (0.05, 0.12), (0.1, 0.15), (0.22, 0.175), (0.4, 0.16), (0.7, 0.25), (1, 0.35)), amp=0.05, thick=0.018, many=13)
    p.arm("R", 0.82, ((0.6, 0.2, 0.2), (0.3, 1, 0.2)), 1.18).arm("L", 0.82, ((0, 1, 0.2), (-0.8, 0.1, 0.6)), 1.18)
    for side, s in (("R", -1), ("L", 1)):
        # Wide cuffs turned back, buttons on them; lace at the wrist; an edge down the front.
        el, ha = p.j["elbow" + side], p.j["hand" + side]
        d = (ha - el) / np.linalg.norm(ha - el)
        c.limb(el * 0.5 + ha * 0.5, el * 0.24 + ha * 0.76, 0.078, 0.086, 0.01).limb(ha - d * 0.06, ha - d * 0.03, 0.05, 0.058, 0.01)
        c.line([(0.1 * s, 1.5, 0.12), (0.15 * s, 1.38, 0.175), (0.14 * s, 1.15, 0.18), (0.2 * s, 0.9, 0.22), (0.27 * s, 0.56, 0.24)], [0.016, 0.02, 0.018, 0.018, 0.016], 0.012, 5)
        for i in range(8):
            t = i / 7
            c.ball(V(0.15 * s, 1.36, 0.19) * (1 - t) + V(0.225 * s, 0.84, 0.236) * t + (0.0, 0, -0.012 * np.sin(t * 3.1)), 0.0125, 0.003)
        c.block((0.262 * s, 0.9, 0.05), (0.014, 0.036, 0.08), 0.012, rot(0.15 * s, 0, 0.1 * s))
    collar(c)
    sprig(c, p.j["handR"] + (0.03, 0.0, 0.03), (0.12, 1, 0.12), 0.26, 3)
    # The open book on his hip.
    q = p.j["handL"] + (-0.02, 0.05, 0.04)
    for s in (-1, 1):
        c.block(q + rot(0.25) @ np.array([0.075 * s, 0.012, 0.0]), (0.078, 0.014, 0.1), 0.005, rot(0.25, -0.35, 0.2 * s))
    p.face(-0.2, 0.06, hair=None, seed=12, size=1.1)
    wig(c, p.j["head"], rot(-0.2, 0.06), 1.1)
    return block(c)


def sabio_b():
    """Thirty years later, in a cloak like those of the old Romans: it hangs from the left shoulder and is drawn across his breast; under it a tail coat, a high collar. His right hand presses a folder of dried plants to him, two of them look out."""
    p = Person(low=(-0.62, -0.1, -0.5), high=(0.62, 2.0, 0.56), weight=-1, kneeL=(0.13, 0.52, 0.14), footL=(0.15, 0.08, 0.15), footR=(-0.12, 0.08, -0.03), elbowR=(-0.34, 1.16, 0.03), handR=(-0.12, 1.17, 0.26), elbowL=(0.35, 1.15, -0.02), handL=(0.3, 0.93, 0.18), head=(0.015, 1.665, 0.04), neck=(0.0, 1.5, 0.01))
    c = p.c
    p.body(full=1.12).leg("R", 0.55, thick=1.12).leg("L", 0.55, thick=1.12)
    for side in ("R", "L"):
        h, k = p.j["hip" + side], p.j["knee" + side]
        c.line([h, h * 0.45 + k * 0.55, k + (0, -0.04, 0)], [0.122, 0.102, 0.074], 0.03)
    p.robe(1.47, 0.95, ((0, 0.15), (0.4, 0.188), (0.75, 0.18), (1, 0.178)), ((0, 0.12), (0.4, 0.15), (0.75, 0.156), (1, 0.148)), 9, 9, (0.0, 0.004, 0.012))
    for i in range(6):
        for s in (-1, 1):
            c.ball((0.045 * s, 1.36 - 0.052 * i, 0.156 + 0.01 * np.sin(i * 0.5)), 0.012, 0.003)
    p.arm("R", 0.86, ((0.2, 0.1, -1), (1, 0.15, 0.1)), 1.15).arm("L", 0.86, None, 1.15)
    # The cloak: down the back to the ground, over the left shoulder, a wide fold from the right hip up across the body.
    p.cloak(1.53, 0.1, ((0, 2.3), (0.1, 1.9), (0.4, 1.7), (1, 1.75)), 33, 0.32, amp=0.055, many=15)
    cloth(c, [[(-0.28, 1.02, 0.02), (-0.16, 1.0, 0.2), (0.04, 1.1, 0.25), (0.2, 1.3, 0.21), (0.21, 1.5, 0.03)], [(-0.31, 0.72, 0.04), (-0.18, 0.62, 0.23), (0.06, 0.7, 0.29), (0.27, 0.95, 0.24), (0.33, 1.3, 0.06)], [(-0.31, 0.42, 0.05), (-0.17, 0.3, 0.24), (0.08, 0.32, 0.3), (0.3, 0.5, 0.25), (0.39, 0.9, 0.08)]], 0.022, 0.05, 9, 7, 0.02)
    # The end thrown over the shoulder hangs down before the arm.
    cloth(c, [[(0.13, 1.55, 0.05), (0.17, 1.4, 0.2), (0.2, 1.1, 0.27), (0.22, 0.7, 0.28)], [(0.27, 1.52, 0.02), (0.33, 1.36, 0.15), (0.37, 1.05, 0.22), (0.38, 0.62, 0.22)]], 0.022, 0.045, 5, 4, 0.02)
    # The folder under his hand, two plants look out of it.
    c.block((-0.09, 1.24, 0.235), (0.1, 0.145, 0.018), 0.006, rot(0.1, -0.12, 0.22)).block((-0.088, 1.243, 0.256), (0.094, 0.138, 0.012), 0.005, rot(0.1, -0.12, 0.18))
    sprig(c, (-0.09, 1.36, 0.235), (0.15, 1, 0.1), 0.15, 5, 0.018, 3)
    sprig(c, (-0.14, 1.35, 0.235), (-0.35, 1, 0.1), 0.12, 6, 0.015, 3)
    collar(c, (0, 1.505, 0.028))
    c.line([(-0.1, 1.52, 0.1), (-0.12, 1.585, 0.0), (-0.07, 1.62, -0.085), (0.0, 1.625, -0.105), (0.07, 1.62, -0.085), (0.12, 1.585, 0.0), (0.1, 1.52, 0.1)], [0.02, 0.028, 0.03, 0.03, 0.03, 0.028, 0.02], 0.012, 4)
    p.face(0.3, 0.02, hair="short", seed=23, size=1.1)
    return block(c)


def linneo():
    """Head and breast in a wig and a coat with a cloak over one shoulder, a sprig in the buttonhole; its foot under 0.12, its middle at 0."""
    c = Clay((-0.42, 0.0, -0.3), (0.42, 0.98, 0.34), 0.0088)
    c.limb((0, 0.0, 0), (0, 0.03, 0), 0.16, 0.15, 0.01).limb((0, 0.03, 0), (0, 0.16, 0), 0.1, 0.11, 0.02)
    # Breast and shoulders, cut round below.
    c.ball((0, 0.37, 0.02), (0.215, 0.21, 0.15), 0.03).limb((0, 0.48, 0), (0, 0.66, 0.02), 0.078, 0.062, 0.04)
    for s in (-1, 1):
        c.line([(0.03 * s, 0.53, -0.012), (0.13 * s, 0.5, -0.012), (0.215 * s, 0.44, -0.008), (0.25 * s, 0.33, 0.0)], [0.06, 0.075, 0.078, 0.066], 0.05, 5)
        # The upper arm in its sleeve, folds running to the breast.
        for i in range(5):
            c.line([(0.29 * s, 0.42 - 0.035 * i, -0.03), (0.27 * s, 0.4 - 0.03 * i, 0.07), (0.19 * s, 0.38 - 0.02 * i, 0.13)], [0.006, 0.013, 0.006], 0.012, 4)
    c.cut(lambda x, y, z: y - 0.17 - 0.9 * np.maximum(np.abs(x) - 0.08, 0), (-0.42, 0.1, -0.3), (0.42, 0.45, 0.34), 0.02)
    c.limb((0, 0.12, 0), (0, 0.26, 0.0), 0.1, 0.115, 0.03)
    for s in (-1, 1):
        c.line([(0.07 * s, 0.55, 0.08), (0.12 * s, 0.45, 0.155), (0.1 * s, 0.3, 0.17), (0.08 * s, 0.2, 0.13)], [0.02, 0.026, 0.024, 0.016], 0.012, 5)
        for i in range(4):
            c.ball((0.14 * s, 0.44 - 0.06 * i, 0.166 - 0.012 * i), 0.012, 0.003)
    for i in range(7):
        t = i / 6
        c.line([(0.12 + 0.1 * t, 0.56 - 0.03 * t, 0.02), (0.2 + 0.06 * t, 0.44 - 0.05 * t, 0.13 - 0.05 * t), (0.1 + 0.12 * t, 0.27 + 0.05 * t, 0.17 - 0.07 * t)], [0.016, 0.022, 0.012], 0.014, 5)
    collar(c, (0, 0.56, 0.02), 1.0)
    sprig(c, (-0.12, 0.37, 0.18), (-0.2, 1, 0.12), 0.11, 9, 0.017, 3)
    p = Person(low=(-0.1, 0, -0.1), high=(0.1, 0.1, 0.1))
    p.c, p.j["head"] = c, V(0, 0.735, 0.03)
    p.face(0.16, 0.0, hair=None, seed=31, size=1.12)
    c.ball((0, 0.675, 0.075), (0.055, 0.035, 0.04), 0.03)
    wig(c, V(0, 0.735, 0.03), rot(0.16, 0.0), 1.12, 3, False)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {"sabio_a": (sabio_a, 1.12, (24000, 6000, 1200)), "sabio_b": (sabio_b, 1.12, (22000, 5600, 1100)), "linneo": (linneo, 1.1, (12000, 3000, 700))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "botanico.bin.gz")
