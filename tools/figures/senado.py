"""The bronzes of the monument to Antonio Cánovas del Castillo in the garden of the Senate, shaped after photographs of the real ones by Joaquín Bilbao: the statesman beside his lectern,
the two women on the step before the column, one who writes and one who holds up a branch of laurel, and the mourner with the shield at its back.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/senado.py        all, into public/models/senado.bin.gz
  ... python tools/figures/senado.py look canovas [historia ...]                                                 pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, rot
from espana import Person, V
from museo import crowned, dressed, thrown
from relief import Relief

TURN = 2 * np.pi


def canovas():
    """He speaks: the right hand held out open before him, the left on papers that lie on a lectern in the shape of a pier; an open frock coat down to the knee, a high collar, a moustache with a small beard."""
    p = Person(low=(-0.72, -0.08, -0.5), high=(0.78, 2.0, 0.62), weight=-1, kneeL=(0.15, 0.52, 0.12), footL=(0.17, 0.08, 0.08), footR=(-0.13, 0.075, -0.02), elbowR=(-0.31, 1.18, 0.03), handR=(-0.36, 1.13, 0.31), elbowL=(0.31, 1.18, -0.02), handL=(0.43, 1.02, 0.18), head=(0.0, 1.665, 0.03))
    c = p.c
    p.base(0.34, 0.3).body(full=1.06)
    # Trousers that break over the shoes.
    for s in "RL":
        hip, knee, foot = (p.j[n + s] for n in ("hip", "knee", "foot"))
        c.line([hip + (0, -0.02, 0), hip * 0.5 + knee * 0.5, knee, knee * 0.4 + foot * 0.6, foot + (0, 0.02, 0.0)], [0.112, 0.104, 0.082, 0.076, 0.082], 0.02, 5)
        c.ball(foot + (0.01, -0.035, 0.1), (0.045, 0.034, 0.11), 0.015)
    # The waistcoat, the coat over it: closed about the back, its two edges falling free in front.
    p.robe(1.47, 0.9, ((0, 0.16), (0.3, 0.182), (0.6, 0.172), (1, 0.186)), ((0, 0.118), (0.3, 0.14), (0.6, 0.142), (1, 0.15)), 3, 9, (0.0, 0.003, 0.006, 0.01))
    p.cloak(1.5, 0.5, ((0, 2.75), (0.12, 2.6), (0.4, 2.5), (0.7, 2.45), (1, 2.35)), 17, 0.0, ((0, 0.12), (0.05, 0.175), (0.3, 0.21), (0.5, 0.198), (0.75, 0.25), (1, 0.3)), ((0, 0.1), (0.05, 0.13), (0.3, 0.168), (0.5, 0.16), (0.75, 0.2), (1, 0.235)), amp=0.03, thick=0.016, many=11)
    p.arm("R", None, ((0.1, 1, 0.1), (-0.15, -0.05, 1))).arm("L", None, ((0, -1, 0), (0.5, -0.1, 0.8)))
    for s, side in ((-1, "R"), (1, "L")):
        sh, el, ha = (p.j[n + side] for n in ("shoulder", "elbow", "hand"))
        c.line([sh + (-0.012 * s, -0.004, 0), sh * 0.5 + el * 0.5, el, el * 0.35 + ha * 0.65], [0.074, 0.07, 0.066, 0.057], 0.03, 5)
        for k in (0.35, 0.62, 0.86):
            q = sh * (1 - k) + el * k
            c.line([q + (0.062 * s, 0.02, -0.02), q + (0.02 * s, 0.0, 0.062), q + (-0.05 * s, -0.03, 0.045)], [0.012, 0.016, 0.008], 0.02, 4)
        c.hoop(el * 0.32 + ha * 0.68, 0.056, 0.012, 0.006, rot(-0.3 * s, 0.2 if s > 0 else 0.05))
        # The broad collar of the coat, folded back on the breast; the edge of the skirt.
        c.line([(0.045 * s, 1.53, 0.075), (0.1 * s, 1.42, 0.125), (0.115 * s, 1.28, 0.158), (0.1 * s, 1.1, 0.162)], [0.02, 0.034, 0.03, 0.012], 0.008, 5)
        c.line([(0.1 * s, 1.1, 0.165), (0.135 * s, 0.9, 0.172), (0.17 * s, 0.68, 0.19), (0.19 * s, 0.51, 0.2)], [0.014, 0.018, 0.02, 0.022], 0.012, 5)
    for i in range(5):
        c.ball((-0.01, 1.33 - 0.07 * i, 0.158 - 0.004 * abs(i - 2)), 0.0095, 0.003)
    # Shirt, collar with its points, a tie in a bow; the chain of the watch.
    c.hoop((0, 1.525, 0.0), 0.072, 0.017, 0.008, rot(0, 0.12), 0.96).ball((0, 1.475, 0.118), (0.055, 0.02, 0.02), 0.008).ball((0, 1.475, 0.13), (0.015, 0.016, 0.016), 0.004)
    c.line([(-0.01, 1.2, 0.166), (0.05, 1.15, 0.172), (0.11, 1.17, 0.162)], [0.006, 0.006, 0.006], 0.003, 4)
    p.pull((0.8, 0.5, 0), 0.06, 0.004, seed=8)
    # The lectern: a pier with a foot and a sloping top, papers that hang over its edge.
    c.block((0.5, 0.05, 0.1), (0.17, 0.05, 0.17), 0.008).block((0.5, 0.13, 0.1), (0.14, 0.035, 0.14), 0.008).block((0.5, 0.5, 0.1), (0.105, 0.36, 0.105), 0.006).block((0.5, 0.5, 0.2), (0.07, 0.28, 0.012), 0.004).block((0.5, 0.86, 0.1), (0.13, 0.025, 0.13), 0.008).block((0.5, 0.92, 0.1), (0.17, 0.028, 0.18), 0.008, rot(0, 0.12))
    c.block((0.49, 0.962, 0.14), (0.13, 0.012, 0.15), 0.004, rot(0.25, 0.12)).block((0.5, 0.975, 0.11), (0.12, 0.009, 0.14), 0.004, rot(-0.2, 0.12)).block((0.45, 0.9, 0.3), (0.1, 0.075, 0.007), 0.004, rot(0.1, 0.25))
    p.face(-0.12, 0.02, 0.0, beard=0, moustache=True, hair=None, seed=31, size=1.05)
    with c.within(rot(-0.12, 0.02), p.j["head"], 1.05):
        # Hair cut short and brushed back from a high brow.
        c.ball((0, 0.045, -0.03), (0.083, 0.09, 0.092), 0.012)
        r = np.random.default_rng(6)
        for i in range(90):
            a, y = r.uniform(0.7, TURN - 0.7), r.uniform(-0.07, 0.125)
            w = np.sqrt(max(1 - ((y - 0.045) / 0.09) ** 2, 0.03))
            q = V(np.sin(a) * 0.083 * w, y, np.cos(a) * 0.092 * w - 0.03)
            c.limb(q + (0, 0.014, 0.006), q * (1.03, 1, 1.03) + (0.002, -0.022, -0.004), 0.0075, 0.005, 0.008)
        # A full moustache that joins the whiskers, a tuft under the lip; the brow is high.
        for s in (-1, 1):
            c.line([(0.004 * s, -0.04, 0.102), (0.03 * s, -0.05, 0.094), (0.052 * s, -0.062, 0.07)], [0.013, 0.014, 0.007], 0.006, 4)
        c.line([(0, -0.07, 0.093), (0, -0.095, 0.09), (0, -0.118, 0.082)], [0.012, 0.016, 0.006], 0.006, 4)
    return c


def historia():
    """Two women on a block, both in long dresses: one sits at the right with a great book on her knees and looks up from it; the other stands close behind her, a cloak about her hips, and lifts a tall branch of laurel along the column. 3 high with the branch, about 1.6 wide."""
    c = Clay((-0.9, -0.02, -0.5), (0.86, 3.02, 0.76), 0.0118)
    f = Relief(c)
    r = np.random.default_rng(97)
    c.block((0, 0.04, 0.08), (0.8, 0.045, 0.52), 0.02)
    q, here = f.sits(0.3, 0.28, 0.08, 1.06, 0.0, elbowR=(-0.27, 0.8, 0.12), handR=(-0.06, 0.74, 0.42), elbowL=(0.3, 0.8, 0.1), handL=(0.24, 0.72, 0.42), head=(0.0, 1.26, 0.05), kneeR=(-0.15, 0.55, 0.44), kneeL=(0.17, 0.53, 0.46), footR=(-0.16, 0.08, 0.46), footL=(0.2, 0.08, 0.4))
    with here:
        q.body(full=0.96)
        c.block((0, 0.24, -0.02), (0.26, 0.26, 0.2), 0.03)
        c.line([(0, 0.55, 0.05), (0, 0.52, 0.28), (0, 0.4, 0.4)], [0.19, 0.2, 0.17], 0.06, 4)
        # The skirt: folds that run from the lap over the knees down to the block, and at both sides.
        lap = lambda x, out=0.0: [(x, 0.68, 0.16), (x * 1.2, 0.62, 0.44 + out), (x * 1.3, 0.34, 0.54 + out), (x * 1.45, 0.05, 0.58 + out)]
        thrown(c, lap(-0.21), lap(0.01, 0.02), 12, 5, 0.06)
        thrown(c, lap(0.0, 0.02), lap(0.22), 13, 5, 0.06)
        for s in (-1, 1):
            side = [[(0.2 * s, 0.7, 0.0), (0.27 * s, 0.6, -0.05), (0.32 * s, 0.34, -0.08), (0.36 * s, 0.05, -0.1)], lap(0.21 * s)]
            thrown(c, *(side if s > 0 else side[::-1]), 14 + s, 6, 0.05, (s, 0, 0.2))
        # The bodice, a scarf over it, the sleeves.
        q.robe(1.09, 0.6, ((0, 0.13), (0.25, 0.17), (0.6, 0.16), (1, 0.21)), ((0, 0.1), (0.25, 0.135), (0.6, 0.125), (1, 0.17)), 19, 15, (0.01, 0.02, 0.026, 0.03))
        thrown(c, [(-0.2, 1.06, 0.06), (-0.05, 0.93, 0.17), (0.12, 0.8, 0.17), (0.22, 0.68, 0.1)], [(-0.13, 1.1, 0.05), (0.04, 0.99, 0.16), (0.2, 0.86, 0.13), (0.26, 0.72, 0.04)], 14, 4, 0.03)
        q.arm("R", 0.92, ((0, -1, 0.1), (0.4, -0.1, 1)), 0.95).arm("L", 0.92, ((0, -1, 0.1), (-0.3, -0.1, 1)), 0.95)
        for s in (-1, 1):
            c.block((0.05 + 0.155 * s, 0.68, 0.43), (0.155, 0.018, 0.2), 0.005, rot(0, 0.35, 0.09 * s)).block((0.05 + 0.15 * s, 0.7, 0.425), (0.14, 0.012, 0.185), 0.004, rot(0, 0.35, 0.14 * s))
        crowned(q, 0.05, -0.02, 71, "band", 1.05)
    q, here = f.of(-0.36, 0.95, 1.14, 0.08, -0.06, weight=-1, kneeL=(0.15, 0.54, 0.14), footL=(0.18, 0.08, 0.04), shoulderR=(-0.175, 1.47, 0), shoulderL=(0.18, 1.43, 0.0), elbowR=(-0.24, 1.68, 0.12), handR=(-0.14, 1.93, 0.16), elbowL=(0.3, 1.2, 0.08), handL=(0.3, 1.08, 0.3), head=(-0.01, 1.69, 0.03))
    with here:
        dressed(q, 77, 0.05, 1.06, 1.46)
        # A second, wider skirt from the hips, a cloak drawn across them to the left arm, over which it falls.
        q.robe(1.08, 0.1, ((0, 0.165), (0.2, 0.215), (1, 0.31)), ((0, 0.135), (0.2, 0.18), (1, 0.265)), 23, 15, (0.012, 0.03, 0.05, 0.065))
        thrown(c, [(-0.23, 0.98, 0.0), (-0.12, 0.92, 0.2), (0.08, 0.98, 0.23), (0.26, 1.14, 0.14)], [(-0.25, 0.78, 0.02), (-0.13, 0.66, 0.25), (0.12, 0.74, 0.29), (0.32, 1.0, 0.18)], 21, 5, 0.045)
        thrown(c, [(0.24, 1.18, 0.06), (0.27, 1.0, 0.04), (0.3, 0.7, 0.02), (0.31, 0.36, 0.0)], [(0.36, 1.14, 0.26), (0.39, 0.96, 0.26), (0.4, 0.66, 0.24), (0.41, 0.3, 0.2)], 22, 4, 0.05, (1, 0, 0.3))
        q.arm("R", None, None, 0.95).arm("L", 0.9, ((0, -1, 0.1), (0.1, -0.1, 1)), 0.95)
        crowned(q, 0.25, -0.12, 73, "band", 1.05)
    # The branch, up along the column: a stem with leaves in pairs and berries.
    stem = [(-0.36, 2.06, 0.18), (-0.33, 2.3, 0.14), (-0.3, 2.56, 0.12), (-0.24, 2.78, 0.12)]
    c.line([(-0.4, 1.8, 0.22)] + stem, [0.018, 0.017, 0.015, 0.012, 0.008], 0.006, 4)
    for i in range(22):
        t = i / 21 * 2.999
        k = int(t)
        q0 = V(*stem[k]) * (1 - t + k) + V(*stem[k + 1]) * (t - k)
        a = (1 if i % 2 else -1) * r.uniform(0.75, 1.2)
        go = V(np.sin(a), np.cos(a) * 0.85, r.uniform(-0.25, 0.7))
        long = r.uniform(0.17, 0.25)
        c.line([q0, q0 + go * long * 0.5 + (0, 0.012, 0), q0 + go * long], [0.01, 0.034, 0.005], 0.004, 4)
        if i % 4 == 0:
            c.ball(q0 + go * 0.05 + (0, 0, 0.03), 0.018, 0.003)
    return c


def duelo():
    """At the back: a woman wrapped in a mantle bows her head and leans on a tall shield with the arms of the country, a branch of palm in her hand. 2 high."""
    c = Clay((-0.72, -0.02, -0.46), (0.82, 2.1, 0.62), 0.0105)
    f = Relief(c)
    c.block((0.02, 0.04, 0.05), (0.62, 0.045, 0.4), 0.02)
    q, here = f.of(-0.14, 0.3, 1.08, 0.08, 0.0, weight=-1, kneeL=(0.16, 0.54, 0.14), footL=(0.18, 0.08, 0.06), shoulderR=(-0.178, 1.44, 0), shoulderL=(0.178, 1.44, 0), elbowR=(-0.28, 1.2, 0.1), handR=(-0.05, 1.2, 0.26), elbowL=(0.33, 1.24, 0.1), handL=(0.42, 1.2, 0.3), head=(0.03, 1.655, 0.07))
    with here:
        dressed(q, 31, 0.05, 1.08)
        q.arm("R", 1.0, ((0.2, 0, -1), (1, 0.2, 0.2)), 0.95).arm("L", 1.0, ((0, -1, 0), (0.6, 0, 1)), 0.95)
        q.cloak(1.53, 0.08, ((0, 2.5), (0.08, 2.1), (0.3, 1.6), (1, 1.5)), 37, amp=0.055, many=13)
        thrown(c, [(0.28, 1.24, 0.06), (0.14, 1.06, 0.2), (-0.06, 1.0, 0.24), (-0.24, 1.08, 0.18)], [(0.34, 0.6, 0.1), (0.18, 0.38, 0.28), (-0.06, 0.32, 0.3), (-0.3, 0.46, 0.22)], 33, 9, 0.055)
        q.face(0.2, 0.42, hair=None, seed=83, size=1.03, veil=True)
        c.ball(q.j["head"] + (0, 0.07, -0.02), (0.096, 0.1, 0.108), 0.02).limb((0, 1.45, 0.0), q.j["head"] + (0, -0.1, -0.012), 0.09, 0.066, 0.03)
        # Under the veil she is solid: seen from far away nothing of her may come apart.
        c.line([(0.0, 1.42, -0.03), (0.015, 1.52, -0.02), (0.03, 1.64, -0.005)], [0.15, 0.13, 0.1], 0.03, 4)
    # The shield stands on its point, leaning on the column.
    with c.within(rot(0.12, -0.1, -0.06), (0.36, 0.1, 0.3), 1.1):
        half = lambda y: np.where(y > 0.45, 0.3, 0.3 * np.sqrt(np.clip(1 - ((0.45 - y) / 0.45) ** 2, 0.0, 1)))
        c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - half(y), np.abs(y - 0.55) - 0.55), np.abs(z + 0.5 * x * x) - 0.05) * 0.7, (-0.34, -0.02, -0.12), (0.34, 1.14, 0.08), 0.006)
        c.block((0, 0.6, 0.052), (0.012, 0.46, 0.01), 0.004).block((0, 0.62, 0.044), (0.28, 0.012, 0.014), 0.004)
        for x, y in ((-0.14, 0.72), (0.14, 0.3)):
            c.block((x, y + 0.06, 0.052), (0.065, 0.07, 0.016), 0.004)
            for k in (-1, 0, 1):
                c.block((x + 0.045 * k, y + 0.16, 0.052), (0.015, 0.05, 0.016), 0.003)
        for x, y in ((0.14, 0.72), (-0.14, 0.32)):
            c.line([(x - 0.06, y - 0.04, 0.052), (x, y + 0.06, 0.058), (x + 0.03, y + 0.17, 0.056)], [0.026, 0.034, 0.03], 0.008, 4).ball((x + 0.05, y + 0.2, 0.056), 0.034, 0.006).line([(x + 0.02, y + 0.12, 0.056), (x + 0.1, y + 0.1, 0.052)], [0.02, 0.014], 0.006, 1).line([(x - 0.05, y, 0.052), (x - 0.11, y + 0.08, 0.052), (x - 0.08, y + 0.18, 0.052)], [0.012, 0.012, 0.018], 0.006, 4)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "canovas": (canovas, 1.24, (22000, 6500, 1300)), "historia": (historia, 1.0, (30000, 8000, 1600)), "duelo": (duelo, 1.1, (20000, 6000, 2700)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "senado.bin.gz")
