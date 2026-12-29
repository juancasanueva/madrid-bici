"""What stands on the two churches of the Colegiata de San Isidro and of the Encarnación, shaped after photographs of the real ones: the ploughman and his wife
in their niche on the Calle de Toledo, the scene over the door of the convent, and Lope de Vega in the garden before it.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/lope.py        all, into public/models/lope.bin.gz
  ... python tools/figures/lope.py look lope [saints ...]                                                      pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from almudena import pinion
from clay import Clay, rot
from espana import Person, V, seated
from museo import crowned, dressed, thrown
from relief import Relief

TURN = 2 * np.pi


def lope():
    """An old priest in a long cassock buttoned down the front; he holds a sheet up to read it, the cape hangs over his other arm, whose hand is held out open."""
    p = Person(low=(-0.72, -0.08, -0.6), high=(0.62, 2.0, 0.66), weight=1, kneeR=(-0.15, 0.52, 0.13), footR=(-0.17, 0.08, 0.1), elbowR=(-0.3, 1.18, 0.06), handR=(-0.27, 1.08, 0.36), elbowL=(0.34, 1.24, 0.16), handL=(0.12, 1.44, 0.33), shoulderL=(0.2, 1.45, 0.02), head=(0.0, 1.65, 0.04))
    c = p.c
    p.base(0.36, 0.32).body(full=0.94)
    p.robe(1.47, 0.03, ((0, 0.168), (0.16, 0.185), (0.3, 0.168), (0.5, 0.186), (0.8, 0.235), (1, 0.3)), ((0, 0.12), (0.16, 0.146), (0.3, 0.14), (0.5, 0.155), (0.8, 0.205), (1, 0.27)), 21, 13, (0.0, 0.006, 0.02, 0.036, 0.05), front=0.03)
    # The knee shows through, and the hem trails out over the edge to his right.
    c.line([p.j["hipR"] + (0, -0.05, 0.04), p.j["kneeR"] + (0, 0, 0.06), p.j["footR"] + (0, 0.08, 0.1)], [0.09, 0.085, 0.06], 0.07, 4)
    c.line([(-0.18, 0.4, 0.06), (-0.3, 0.14, 0.08), (-0.45, 0.045, 0.1)], [0.05, 0.06, 0.03], 0.06, 5)
    c.ball((-0.18, 0.05, 0.3), (0.045, 0.03, 0.08), 0.015).ball((0.13, 0.05, 0.27), (0.045, 0.03, 0.08), 0.015)
    p.pull((0.9, 0.25, 0), 0.075, 0.006, seed=5)
    # Buttons from the collar to the hem.
    for i in range(20):
        y = 1.42 - 0.066 * i
        x, z = 0.012 * np.sin(i * 0.3), 0.3
        while z > 0.06 and c.d[tuple(np.clip(np.round((np.array([x, y, z]) - c.low) / c.cell).astype(int), 0, np.array(c.d.shape) - 1))] > 0.0:
            z -= c.cell * 0.5
        c.ball((x, y, z + 0.002), 0.0105, 0.002)
    p.arm("L", 1.12, None).arm("R", 1.12, ((0.1, 1, 0.1), (0.1, -0.1, 1)))
    # The sheet, folded once, before his face.
    for a, x in ((0.35, 0.02), (-0.2, 0.03)):
        c.block((0.055 - x, 1.5, 0.375), (0.066, 0.09, 0.0085), 0.004, rot(-0.4 + a, -0.35, 0.12))
    # The turned-up collar with its points, open at the throat.
    c.hoop((0, 1.505, 0.004), 0.084, 0.022, 0.012, rot(0, 0.18), 0.98)
    for s in (-1, 1):
        c.line([(0.075 * s, 1.55, 0.02), (0.07 * s, 1.52, 0.085), (0.03 * s, 1.475, 0.13)], [0.016, 0.022, 0.012], 0.01, 4)
    # The cape: from the left shoulder down the back, and thrown over the right arm, from which it hangs in a bunch.
    p.cloak(1.5, 0.14, ((0, 1.9), (0.1, 1.55), (0.4, 1.25), (1, 1.15)), 33, 0.12, amp=0.05, many=13)
    for i in range(9):
        t = i / 8
        root = V(-0.29 - 0.05 * np.sin(t * 3.1), 1.2 - 0.05 * t, -0.06 + 0.33 * t)
        c.line([V(-0.24, 1.42 - 0.12 * t, -0.08 + 0.12 * t), root, root + (-0.05, -0.2, 0.01), root + (-0.03 + 0.03 * (i % 2), -0.48 + 0.12 * abs(t - 0.4), 0.02 * (i % 3))], [0.026, 0.036, 0.04, 0.018], 0.022, 5)
    c.line([(-0.31, 1.18, 0.12), (-0.33, 1.15, 0.24), (-0.29, 1.13, 0.31)], [0.05, 0.05, 0.03], 0.02, 4)
    # A sprig in the open hand.
    for a in (-0.5, 0.0, 0.5):
        c.line([(-0.27, 1.1, 0.42), (-0.27 + 0.07 * np.sin(a), 1.13, 0.47 + 0.02 * np.cos(a)), (-0.27 + 0.11 * np.sin(a), 1.12, 0.52)], [0.008, 0.016, 0.004], 0.004, 4)
    # Hair cut short, thin over the brow.
    p.face(-0.12, 0.12, -0.03, beard=1, moustache="up", hair=None, seed=52, size=1.02)
    with c.within(rot(-0.12, 0.12, -0.03), p.j["head"], 1.02):
        c.ball((0, 0.045, -0.032), (0.084, 0.09, 0.09), 0.012)
        r = np.random.default_rng(3)
        for i in range(70):
            a, y = r.uniform(0.75, TURN - 0.75), r.uniform(-0.06, 0.1)
            w = np.sqrt(max(1 - ((y - 0.045) / 0.09) ** 2, 0.05))
            q = V(np.sin(a) * 0.084 * w, y, np.cos(a) * 0.09 * w - 0.032)
            c.limb(q + (0, 0.018, 0), q * (1.02, 1, 1.02) + (0.006, -0.02, 0), 0.008, 0.005, 0.005)
    return c


def saints():
    """Isidro and María de la Cabeza side by side: he with a hand on his breast looks up to her, in a doublet and boots, she under her veil gathers up her mantle. Their block lies under 0."""
    c = Clay((-0.98, -0.02, -0.4), (0.9, 2.16, 0.56), 0.0105)
    f = Relief(c, lambda x: 0.0 if x < 0 else 0.1)
    c.block((-0.42, 0.02, 0.05), (0.46, 0.05, 0.34), 0.004).block((0.42, 0.07, 0.05), (0.42, 0.09, 0.34), 0.004)
    q, here = f.of(-0.42, 0.25, 0.99, 0.06, 0.04, weight=-1, kneeL=(0.16, 0.53, 0.14), footL=(0.17, 0.08, 0.12), elbowR=(-0.36, 1.24, 0.06), handR=(-0.2, 1.38, 0.2), elbowL=(0.31, 1.2, 0.0), handL=(0.3, 0.98, 0.16), head=(-0.01, 1.66, 0.04))
    with here:
        q.leg("R", 0.3, thick=1.1).leg("L", 0.3, thick=1.1).body()
        # Doublet with skirts, wide breeches down to the knee.
        q.robe(1.45, 0.74, ((0, 0.172), (0.42, 0.158), (0.54, 0.165), (1, 0.225)), ((0, 0.126), (0.42, 0.122), (0.54, 0.135), (1, 0.185)), 11, 15, (0.0, 0.008, 0.02, 0.04))
        for s, k in (("R", -1), ("L", 1)):
            hip, knee = q.j["hip" + s], q.j["knee" + s]
            c.line([hip + (0.02 * k, -0.02, 0), hip * 0.5 + knee * 0.5, knee + (0, 0.05, 0)], [0.125, 0.125, 0.085], 0.03, 5)
        c.hoop((-0.01, 1.08, 0.0), 0.16, 0.018, 0.008, oval=0.82)
        q.pull((0.8, 0.5, 0), 0.06, 0.012, seed=3)
        q.arm("R", 1.1, ((0.3, 0.1, -1), (0.9, 0.3, 0.1))).arm("L", 1.1, None)
        c.hoop((0, 1.475, 0.0), 0.1, 0.034, 0.016, oval=0.86)
        # A short cloak over the left shoulder, that he holds at the hip.
        q.cloak(1.5, 0.3, ((0, 1.6), (0.2, 1.2), (1, 1.0)), 17, 0.35, amp=0.06, many=11)
        thrown(c, [(0.14, 1.5, 0.06), (0.27, 1.3, 0.12), (0.3, 1.0, 0.17), (0.28, 0.55, 0.14)], [(0.24, 1.46, -0.08), (0.37, 1.2, 0.0), (0.38, 0.9, 0.04), (0.36, 0.42, 0.02)], 19, 5, 0.04, (0.6, 0, 1))
        q.face(0.35, -0.24, beard=1, moustache=True, hair="neck", seed=79, size=1.04)
    q, here = f.of(0.4, -0.35, 1.0, 0.02, 0.03, weight=1, shoulderR=(-0.18, 1.44, 0), shoulderL=(0.18, 1.44, 0), elbowR=(-0.29, 1.19, 0.08), handR=(-0.2, 1.04, 0.29), elbowL=(0.3, 1.2, 0.08), handL=(0.08, 1.34, 0.21), head=(0.0, 1.68, 0.035))
    with here:
        dressed(q, 41, 0.05, 1.08)
        q.arm("R", 1.0, None, 0.95).arm("L", 1.0, ((-0.2, 0.1, -1), (-1, 0.4, 0)), 0.95)
        # The mantle: over the head and the back, drawn across to the hand that lifts it, where it breaks into folds.
        q.cloak(1.52, 0.1, ((0, 2.4), (0.08, 2.0), (0.3, 1.5), (1, 1.4)), 47, amp=0.05, many=13)
        thrown(c, [(0.3, 1.2, 0.02), (0.18, 1.02, 0.18), (-0.02, 0.98, 0.25), (-0.2, 1.03, 0.29)], [(0.33, 0.7, 0.06), (0.2, 0.42, 0.24), (-0.04, 0.36, 0.3), (-0.27, 0.46, 0.27)], 43, 8, 0.05)
        thrown(c, [(-0.17, 1.05, 0.3), (-0.2, 0.86, 0.31), (-0.24, 0.6, 0.27), (-0.27, 0.32, 0.22)], [(-0.27, 1.02, 0.24), (-0.33, 0.84, 0.18), (-0.38, 0.58, 0.14), (-0.4, 0.26, 0.1)], 44, 4, 0.05, (-0.6, 0, 1))
        q.face(-0.35, 0.02, hair=None, seed=89, size=1.0, veil=True)
        c.ball(q.j["head"] + (0, 0.07, -0.02), (0.096, 0.1, 0.108), 0.02).limb((0, 1.44, 0.0), q.j["head"] + (0, -0.1, -0.012), 0.09, 0.066, 0.03)
    return c


def scene():
    """The angel comes down on a cloud from the right, Mary kneels at her desk; over them the dove in its rays, and in the arch the Father among clouds with children's heads. 1.36 wide, 2.78 high, its ground at z 0."""
    c = Clay((-0.7, 0.0, -0.05), (0.7, 2.8, 0.36), 0.0098)
    r = np.random.default_rng(1616)
    arch = lambda x, y: np.maximum(np.abs(x) - 0.68, np.where(y > 2.1, np.hypot(x, y - 2.1) - 0.68, -1.0))
    c.put(lambda x, y, z: np.maximum(np.maximum(arch(x, y), z - 0.012), 0.012 - y), (-0.7, 0.0, -0.05), (0.7, 2.8, 0.03), 0.002)
    c.block((0, 0.03, 0.09), (0.66, 0.03, 0.13), 0.004)
    f = Relief(c)
    # Mary at the left: she looks round, a hand on her breast.
    q, here = f.sits(-0.36, 0.55, -0.1, 0.72, 0.1, kneeR=(-0.12, 0.3, 0.3), kneeL=(0.12, 0.3, 0.3), footR=(-0.12, 0.2, -0.1), footL=(0.12, 0.2, -0.1), elbowR=(-0.28, 0.8, 0.12), handR=(-0.06, 0.92, 0.2), elbowL=(0.3, 0.82, 0.08), handL=(0.3, 0.86, 0.32), pelvis=(0, 0.52, 0.0))
    with here:
        q.body(full=0.95)
        c.line([(0, 0.55, 0.02), (0, 0.4, 0.2), (0, 0.24, 0.26)], [0.2, 0.22, 0.2], 0.06, 4)
        thrown(c, [(-0.2, 0.72, 0.1), (-0.27, 0.5, 0.26), (-0.32, 0.3, 0.34), (-0.36, 0.16, 0.36)], [(0.2, 0.72, 0.1), (0.24, 0.5, 0.3), (0.28, 0.3, 0.4), (0.34, 0.16, 0.4)], 5, 8, 0.05)
        for i in range(9):
            t = i / 8 - 0.5
            c.line([(0.16 * t, 0.72, 0.1), (0.42 * t, 0.56, 0.24 - 0.2 * t * t), (0.6 * t, 0.36, 0.4 - 0.5 * t * t), (0.72 * t + 0.03 * (i % 2), 0.17, 0.42 - 0.5 * t * t)], [0.012, 0.03, 0.036, 0.03], 0.03, 5)
        q.arm("R", 0.9, ((0.3, 0.1, -1), (0.9, 0.3, 0.1)), 0.95).arm("L", 0.9, ((-0.3, 0.6, 1), (0.1, 1, 0.3)), 0.95)
        thrown(c, [(-0.2, 1.06, 0.02), (-0.3, 0.8, -0.02), (-0.36, 0.5, 0.0), (-0.42, 0.18, 0.06)], [(-0.1, 1.08, 0.12), (-0.2, 0.7, 0.2), (-0.3, 0.45, 0.28), (-0.4, 0.17, 0.32)], 6, 5, 0.05, (-0.5, 0, 1))
        q.face(0.1, 0.05, hair=None, seed=61, size=1.08, veil=True)
        c.ball(q.j["head"] + (0, 0.07, -0.02), (0.096, 0.1, 0.108), 0.02)
    c.block((-0.02, 0.24, 0.1), (0.07, 0.2, 0.1), 0.004).block((-0.02, 0.47, 0.12), (0.1, 0.02, 0.12), 0.004, rot(0, 0.3)).block((-0.02, 0.5, 0.13), (0.075, 0.012, 0.08), 0.004, rot(0, 0.3))
    # The angel at the right, one arm raised, wings high behind it.
    q, here = f.of(0.38, -0.7, 0.68, 0.16, 0.12, weight=1, kneeR=(-0.12, 0.56, 0.2), footR=(-0.14, 0.2, 0.02), elbowR=(-0.34, 1.36, 0.14), handR=(-0.42, 1.6, 0.26), elbowL=(0.28, 1.18, 0.1), handL=(0.06, 1.2, 0.28), head=(-0.02, 1.67, 0.05))
    with here:
        pinion(c, -1, (-0.1, 1.42, -0.12), 0.55, 0.8, 2)
        pinion(c, 1, (0.1, 1.42, -0.12), 0.3, 0.86, 3)
        dressed(q, 63, 0.12, 1.1).arm("R", 1.0, ((0.2, 0.2, 1), (0.1, 1, 0.2)), 0.95).arm("L", 1.0, None, 0.95)
        thrown(c, [(0.2, 1.3, 0.06), (0.05, 1.05, 0.2), (-0.12, 0.9, 0.22), (-0.24, 0.7, 0.12)], [(0.28, 1.0, 0.04), (0.18, 0.66, 0.26), (-0.05, 0.46, 0.3), (-0.3, 0.36, 0.16)], 64, 6, 0.045)
        crowned(q, -0.1, 0.1, 65, "none", 1.06)
    for i in range(16):
        c.ball((r.uniform(0.12, 0.64), r.uniform(0.08, 0.24), 0.06), (r.uniform(0.05, 0.1), r.uniform(0.035, 0.06), r.uniform(0.06, 0.12)), 0.02)
    # The dove, its rays, a wreath of cloud under the arch.
    for i in range(15):
        a = np.pi + (i + 0.5) / 15 * np.pi
        long = 0.46 if i % 2 else 0.34
        c.limb((0.05 * np.cos(a), 1.62 + 0.05 * np.sin(a), 0.02), (long * np.cos(a), 1.62 + long * np.sin(a), 0.006), 0.012, 0.016, 0.004)
    c.ball((0, 1.62, 0.09), (0.045, 0.075, 0.04), 0.01).ball((0, 1.545, 0.11), 0.03, 0.01)
    for s in (-1, 1):
        for i in range(6):
            c.limb((0.03 * s, 1.64, 0.08), (s * (0.24 - 0.012 * i), 1.75 - 0.045 * i, 0.055), 0.02, 0.013, 0.006)
    for i in range(46):
        a = r.uniform(-0.35, np.pi + 0.35)
        far = r.uniform(0.44, 0.6)
        c.ball((far * np.cos(a), 2.08 + far * np.sin(a), 0.03), (r.uniform(0.05, 0.1), r.uniform(0.035, 0.065), r.uniform(0.04, 0.09)), 0.018)
    for i in range(16):
        c.ball((r.uniform(-0.5, 0.5), 1.83 + r.uniform(-0.05, 0.07), 0.03), (r.uniform(0.05, 0.11), r.uniform(0.03, 0.055), r.uniform(0.05, 0.1)), 0.018)
    for x, y in ((-0.5, 2.02), (0.5, 2.0), (-0.36, 2.44), (0.38, 2.42), (-0.52, 1.78), (0.54, 1.76)):
        c.ball((x, y, 0.12), (0.055, 0.062, 0.055), 0.008).ball((x, y - 0.022, 0.165), (0.03, 0.02, 0.018), 0.012).ball((x, y + 0.03, 0.105), (0.062, 0.05, 0.055), 0.01)
        for s in (-1, 1):
            c.ball((x + 0.02 * s, y + 0.002, 0.172), (0.011, 0.008, 0.01), 0.004, cut=True)
            for k in range(3):
                c.limb((x + 0.03 * s, y - 0.05, 0.08), (x + (0.13 - 0.018 * k) * s, y - 0.02 - 0.034 * k, 0.05), 0.02, 0.012, 0.006)
    q, here = f.sits(0, 0.0, 1.78, 0.5, 0.08, elbowR=(-0.36, 0.92, 0.12), handR=(-0.46, 1.1, 0.3), elbowL=(0.36, 0.88, 0.12), handL=(0.46, 0.92, 0.32))
    with here:
        q.body()
        thrown(c, [(-0.24, 1.06, 0.02), (-0.3, 0.7, 0.16), (-0.36, 0.4, 0.16), (-0.3, 0.16, 0.1)], [(0.24, 1.06, 0.02), (0.3, 0.7, 0.2), (0.36, 0.4, 0.2), (0.3, 0.16, 0.12)], 71, 9, 0.05)
        q.arm("R", 1.2, ((0.2, 0, 1), (-0.2, 1, 0.3))).arm("L", 1.2, ((0, 1, 0.2), (0.2, 0.2, 1)))
        q.face(0.0, 0.2, beard=2, moustache=True, hair="long", seed=73, size=1.16)
    c.d = np.maximum(c.d, -(c.axes[2][None, None, :] + 0.03))
    x, y = c.axes[0][:, None, None], c.axes[1][None, :, None]
    c.d = np.maximum(c.d, arch(x, y)).astype(np.float32)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "lope": (lope, 1.32, (28000, 7500, 1400)), "saints": (saints, 1.0, (20000, 6000, 1300)), "annuncia": (scene, 1.0, (24000, 7000, 1600)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "lope.bin.gz")
