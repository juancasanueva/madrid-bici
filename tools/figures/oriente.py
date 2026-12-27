"""The statues of the Plaza de Oriente, shaped after photographs of the real ones:

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/oriente.py        all, into public/models/oriente.bin.gz
  ... python tools/figures/oriente.py look king_a [king_b ...]                                                  pictures of some, into shots/
"""
import sys
from pathlib import Path

import numpy as np
from scipy import ndimage

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "assets"))
from clay import Clay, along, rot, steps  # noqa: E402
import soldiers  # noqa: E402
from person import Person, ridges, TURN  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]


def sword(c, hilt, tip, k=0.004):
    hilt, tip = np.asarray(hilt, float), np.asarray(tip, float)
    d = (tip - hilt) / np.linalg.norm(tip - hilt)
    side = np.cross(d, (0, 0, 1.0))
    side /= np.linalg.norm(side)
    c.limb(hilt, tip, 0.021, 0.009, k).limb(hilt - side * 0.09, hilt + side * 0.09, 0.013, 0.013, k).limb(hilt, hilt - d * 0.15, 0.014, 0.014, k).ball(hilt - d * 0.17, 0.024, k)


def shield(c, at, yaw, high=0.33, wide=0.22):
    """A long shield with a rim and a cross of arms."""
    with c.within(rot(yaw, -0.1), at):
        def body(x, y, z):
            w = wide * np.where(y > -0.05, 1, np.sqrt(np.clip(1 - ((-0.05 - y) / (high - 0.05)) ** 2, 0, 1)) ** 0.8 + 1e-3)
            bow = z + 1.1 * x * x + 0.15 * y * y
            edge = np.maximum(np.abs(x) - w, np.abs(y) - high)
            raised = np.where(edge > -0.028, 0.01, 0) + np.where((np.abs(x) < 0.012) | (np.abs(y - 0.05) < 0.012), 0.007, 0)
            return np.maximum(np.abs(bow) - 0.016 - raised, edge) * 0.8
        c.put(body, (-wide, -high, -0.13), (wide, high, 0.06), 0.004)


def king_a():
    """Long hair, a tunic to the knees, the cloak thrown over both shoulders, one hand held out."""
    p = Person(weight=1, elbowR=(-0.3, 1.2, 0.05), handR=(-0.27, 1.13, 0.31), elbowL=(0.29, 1.18, -0.02), handL=(0.16, 1.05, 0.17), head=(0.0, 1.665, 0.03))
    p.base().leg("R", 0.35).leg("L", 0.35).body()
    p.robe(1.42, 0.6, ((0, 0.18), (0.38, 0.152), (0.45, 0.165), (1, 0.25)), ((0, 0.13), (0.38, 0.118), (0.45, 0.13), (1, 0.2)), 3, 19, (0.0, 0.01, 0.025, 0.05, 0.06))
    p.c.hoop((0.01, 1.085, 0.0), 0.152, 0.016, 0.008, oval=0.8)
    p.pull((0.5, 0.8, 0))
    p.arm("R", 1.0, ((0.1, 1, 0.2), (0.15, 0.05, 1))).arm("L", 1.0, ((-0.6, 0, -0.6), (-1, 0.0, 0.25)))
    p.cloak(1.53, 0.16, ((0, 2.3), (0.12, 1.95), (0.4, 1.5), (1, 1.15)), 7, 0.12)
    # Pulled across the chest from one shoulder to the other arm.
    c = p.c
    for i, (a, b, m) in enumerate((((-0.17, 1.49, 0.07), (0.25, 1.2, 0.12), 0.15), ((-0.1, 1.5, 0.1), (0.26, 1.27, 0.1), 0.165), ((-0.02, 1.5, 0.11), (0.25, 1.36, 0.08), 0.155))):
        c.line([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.03, m), b], [0.03, 0.034, 0.03], 0.03)
    c.line([(0.27, 1.22, 0.04), (0.3, 1.0, 0.09), (0.29, 0.75, 0.1), (0.3, 0.5, 0.08)], [0.05, 0.055, 0.045, 0.03], 0.04)
    c.line([(0.25, 1.2, 0.08), (0.24, 0.98, 0.15), (0.25, 0.8, 0.13)], [0.035, 0.035, 0.018], 0.03)
    c.ball((-0.16, 1.47, 0.09), (0.032, 0.032, 0.014), 0.004)
    return p.face(-0.5, 0.02, hair="long", crown=8, seed=3).c


def king_b():
    """A robe to the feet, the cloak closed before the chest, a crown on short hair and a beard."""
    p = Person(weight=-1, elbowR=(-0.26, 1.17, 0.02), handR=(-0.07, 1.24, 0.17), elbowL=(0.28, 1.17, 0.0), handL=(0.26, 0.94, 0.14), head=(0, 1.66, 0.028))
    p.base().leg("R").leg("L").body()
    p.robe(1.44, 0.09, ((0, 0.18), (0.26, 0.155), (0.34, 0.17), (1, 0.265)), ((0, 0.13), (0.26, 0.12), (0.34, 0.13), (1, 0.225)), 11, 18, (0.0, 0.012, 0.035, 0.055, 0.065))
    p.pull((0.9, 0.35, 0), 0.06, 0.014)
    p.arm("R", 1.0, ((0, 0.1, -1), (1, 0.25, 0.1))).arm("L", 1.0, None)
    p.cloak(1.53, 0.12, ((0, 2.75), (0.15, 2.5), (0.42, 1.7), (1, 1.3)), 13, -0.05)
    p.c.line([(-0.02, 1.075, 0.135), (0.0, 0.85, 0.165), (0.01, 0.62, 0.19)], [0.014, 0.012, 0.016], 0.01)
    p.c.hoop((0.0, 1.085, 0.0), 0.155, 0.014, 0.008, oval=0.8)
    p.c.limb((0.27, 0.95, 0.17), (0.3, 1.36, 0.2), 0.013, 0.013, 0.004).limb((0.27, 0.95, 0.17), (0.25, 0.7, 0.16), 0.013, 0.013, 0.004).ball((0.3, 1.39, 0.2), 0.03, 0.004)
    return p.face(0.35, 0.05, beard=1, moustache=True, hair="neck", crown=8, seed=5).c


def king_c():
    """In armour, a sword in one hand, the other on a shield that stands beside him."""
    p = Person(weight=-1, elbowR=(-0.33, 1.2, -0.02), handR=(-0.33, 0.99, 0.17), elbowL=(0.33, 1.19, 0.0), handL=(0.34, 0.93, 0.13), head=(0, 1.66, 0.028))
    c = p.c
    p.base(0.42).body(full=1.06)
    c.ball(p.j["chest"] + (0, 0.0, 0.02), (0.182, 0.2, 0.14), 0.02).hoop((0.0, 1.115, 0.0), 0.158, 0.014, 0.006, oval=0.84)
    for s, y in (("R", 0.35), ("L", 0.35)):
        p.leg(s, None, thick=1.1)
        k, f = p.j["knee" + s], p.j["foot" + s]
        c.ball(k + (0, 0, 0.02), 0.07, 0.008).hoop(k + (0, 0.06, 0), 0.07, 0.011, 0.006).hoop(f + (0, 0.05, 0.0), 0.045, 0.013, 0.006)
    # Strips of leather over the hips, two rows.
    for row, (y0, y1, w) in enumerate(((1.06, 0.8, 0.185), (1.06, 0.68, 0.17))):
        for a in np.arange(18) / 18 * TURN + row * 0.17:
            d = np.array([np.sin(a), 0, np.cos(a) * 0.8])
            c.limb(d * w * 0.86 + (0, y0, 0), d * (w + 0.045) + (0, y1, 0), 0.021, 0.024, 0.006).ball(d * (w + 0.047) + (0, y1 - 0.012, 0), 0.022, 0.004)
    p.arm("R", None, None, 1.05, True).arm("L", None, ((0, -1, 0.1), (0.1, -0.1, 1)), 1.05, True)
    h = p.j["handR"]
    sword(c, h + (0.0, -0.03, 0.02), (-0.4, 0.06, 0.3))
    shield(c, (0.39, 0.57, 0.17), 0.35)
    p.cloak(1.53, 0.14, ((0, 1.75), (0.15, 1.35), (1, 1.05)), 17, 0.1, amp=0.05)
    return p.face(0.45, 0.0, beard=1, moustache=True, hair="curls", crown=8, seed=9).c


def king_d():
    """Bearded, old, the cloak gathered over his arm in deep folds, a sceptre held up."""
    p = Person(weight=1, elbowR=(-0.31, 1.24, 0.06), handR=(-0.29, 1.4, 0.25), elbowL=(0.29, 1.16, 0.0), handL=(0.13, 1.04, 0.2), head=(0, 1.66, 0.028))
    c = p.c
    p.base().leg("R", 0.4).leg("L", 0.4).body()
    p.robe(1.43, 0.38, ((0, 0.18), (0.32, 0.155), (0.4, 0.17), (1, 0.25)), ((0, 0.13), (0.32, 0.12), (0.4, 0.135), (1, 0.21)), 23, 17, (0.0, 0.012, 0.035, 0.055, 0.065))
    p.pull((-0.6, 0.7, 0), 0.06, 0.014)
    p.arm("R", 0.8, None).arm("L", 1.0, ((0.1, 1, 0), (-0.7, 0, 0.7)))
    h = p.j["handR"]
    c.limb(h + (0.015, -0.3, 0.01), h + (-0.02, 0.42, 0.03), 0.0135, 0.0125, 0.004).ball(h + (-0.021, 0.45, 0.03), 0.032, 0.004).ball(h + (-0.022, 0.5, 0.03), 0.017, 0.004)
    p.cloak(1.53, 0.12, ((0, 2.3), (0.14, 1.9), (0.5, 1.45), (1, 1.2)), 29, -0.15, amp=0.055)
    # The cloak comes round the waist and hangs over the left arm.
    for i in range(5):
        t = i / 4
        c.line([(-0.24, 1.0 - 0.12 * t, 0.02), (-0.1, 0.93 - 0.15 * t, 0.19 + 0.01 * i), (0.08, 0.99 - 0.12 * t, 0.22), (0.2, 1.07 - 0.05 * t, 0.17)], [0.026, 0.032, 0.034, 0.028], 0.022)
    for i in range(4):
        x = 0.12 + i * 0.045
        c.line([(x, 1.06, 0.2 - i * 0.025), (x + 0.01, 0.8, 0.23 - i * 0.03), (x + 0.015, 0.48 + 0.05 * (i % 2), 0.2 - i * 0.02)], [0.03, 0.034, 0.016], 0.02)
    return p.face(0.2, 0.08, beard=2, moustache=True, hair="neck", crown=8, seed=15).c


def king_e():
    """Young, bare arms, a cuirass, the cloak blown to one side, one hand on his hip, looking far away."""
    p = Person(weight=-1, elbowR=(-0.38, 1.19, -0.05), handR=(-0.2, 1.03, 0.09), elbowL=(0.3, 1.2, 0.05), handL=(0.28, 1.0, 0.24), head=(0, 1.665, 0.028))
    c = p.c
    p.base().leg("R", 0.25).leg("L", 0.25).body(True, 1.04)
    for s in (-1, 1):
        c.ball(p.j["chest"] + (0.08 * s, 0.05, 0.075), (0.095, 0.05, 0.045), 0.05)
    c.hoop((0.0, 1.11, 0.0), 0.152, 0.013, 0.006, oval=0.84)
    p.robe(1.1, 0.62, ((0, 0.15), (0.3, 0.18), (1, 0.225)), ((0, 0.115), (0.3, 0.14), (1, 0.185)), 31, 21, (0.0, 0.03, 0.05, 0.055), k=0.012)
    p.arm("R", None, ((0.6, 0.1, -0.7), (0.4, -0.9, 0.1)), 1.08).arm("L", None, None, 1.08)
    h = p.j["handL"]
    c.limb(h + (0, -0.94, 0.05), h + (0, 0.02, 0.0), 0.017, 0.015, 0.004).ball(h + (0, 0.06, 0), 0.034, 0.004)
    p.cloak(1.53, 0.15, ((0, 2.35), (0.1, 1.6), (0.35, 1.2), (1, 0.95)), 37, 0.25, amp=0.06, blow=(0.08, -0.03))
    c.line([(-0.15, 1.49, 0.07), (0.02, 1.44, 0.135), (0.19, 1.47, 0.06)], [0.032, 0.036, 0.034], 0.025).ball((-0.14, 1.49, 0.085), (0.03, 0.03, 0.014), 0.004)
    return p.face(0.6, -0.08, hair="curls", crown=8, seed=21).c


def queen():
    """A long gown under a cloak, a veil below the crown, the hands together."""
    p = Person(weight=1, elbowR=(-0.25, 1.17, 0.0), handR=(-0.05, 1.08, 0.17), elbowL=(0.25, 1.17, 0.0), handL=(0.06, 1.06, 0.18), shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.42, 0), head=(0, 1.645, 0.028))
    c = p.c
    p.base().body(full=0.88)
    for s in (-1, 1):
        c.ball(p.j["chest"] + (0.07 * s, -0.01, 0.095), (0.062, 0.06, 0.05), 0.03)
    p.robe(1.42, 0.03, ((0, 0.16), (0.24, 0.128), (0.34, 0.165), (1, 0.31)), ((0, 0.125), (0.24, 0.108), (0.34, 0.13), (1, 0.26)), 41, 23, (0.0, 0.01, 0.035, 0.055, 0.065))
    c.hoop((0.0, 1.1, 0.0), 0.13, 0.012, 0.006, oval=0.84).line([(0.0, 1.09, 0.115), (0.02, 0.9, 0.15), (0.015, 0.7, 0.18)], [0.013, 0.012, 0.015], 0.008)
    p.arm("R", 1.0, ((0.1, 0.6, -0.4), (1, 0.05, 0.1)), 0.86).arm("L", 1.0, ((-0.1, 0.6, -0.4), (-1, 0.0, 0.1)), 0.86)
    p.cloak(1.46, 0.05, ((0, 2.1), (0.2, 1.7), (1, 1.35)), 43, 0.0)
    return p.face(-0.25, 0.1, hair="neck", crown=8, veil=True, seed=27, size=0.94).c


def locks(c, roots, r, k=0.01):
    """Locks of hair or mane: each a place, a way, a length, how thick; they wave and end in a point."""
    for at, way, long, thick in roots:
        at, way = np.asarray(at, float), np.asarray(way, float) / np.linalg.norm(way)
        side = np.cross(way, r.normal(size=3))
        side /= np.linalg.norm(side)
        w, n = r.uniform(0.09, 0.15) * long, 5
        pts = [at + way * long * i / n + side * w * np.sin(i * 1.7 + r.uniform(0, 1)) * min(i, 2) / 2 for i in range(n + 1)]
        c.line(pts, thick * np.array([0.8, 1.05, 1.0, 0.85, 0.6, 0.2]), k, 3)


def lion():
    """Lies with its paws over the edge, its mouth open, the mane in heavy locks. Two metres long, its head along z."""
    c, r = Clay((-0.62, -0.16, -1.2), (0.62, 1.2, 1.32), 0.0125), np.random.default_rng(4)
    c.line([(0, 0.36, -0.82), (0, 0.38, -0.4), (0, 0.42, 0.05), (0, 0.5, 0.4)], [0.27, 0.27, 0.29, 0.31], 0.05, 10)
    c.line([(0, 0.52, 0.36), (0, 0.72, 0.5), (0, 0.86, 0.6)], [0.3, 0.25, 0.2], 0.1, 8)
    # Ribs and the hollow before the haunches.
    for i in range(6):
        for s in (-1, 1):
            c.limb((0.27 * s, 0.5 - i * 0.012, 0.0 - i * 0.085), (0.25 * s, 0.24, 0.03 - i * 0.085), 0.008, 0.004, 0.06)
    c.line([(0, 0.5, -1.02), (0, 0.61, -0.8), (0, 0.635, -0.3), (0, 0.7, 0.1)], [0.04, 0.05, 0.04, 0.05], 0.12)
    for s in (-1, 1):
        c.ball((0.22 * s, 0.3, -0.72), (0.15, 0.27, 0.3), 0.06, rot(0.12 * s)).ball((0.24 * s, 0.34, -0.6), (0.1, 0.16, 0.17), 0.05)
        c.line([(0.3 * s, 0.12, -0.78), (0.36 * s, 0.09, -0.45), (0.4 * s, 0.07, -0.2)], [0.095, 0.075, 0.065], 0.04)
        c.ball((0.41 * s, 0.065, -0.12), (0.075, 0.06, 0.12), 0.03)
        c.ball((0.22 * s, 0.4, 0.4), (0.13, 0.22, 0.2), 0.08).line([(0.27 * s, 0.3, 0.42), (0.31 * s, 0.13, 0.3), (0.29 * s, 0.1, 0.55), (0.27 * s, 0.09, 0.95)], [0.13, 0.11, 0.095, 0.08], 0.05)
        c.ball((0.27 * s, 0.06, 1.06), (0.098, 0.075, 0.13), 0.03, rot(0, 0.12))
        for i, z in ((0.41, -0.05), (0.27, 1.13)):
            for t in (-0.055, -0.018, 0.018, 0.055):
                c.ball((i * s + t, 0.045 if z < 0 else 0.035, z + 0.02 - abs(t) * 0.5), (0.02, 0.036, 0.05), 0.008).ball((i * s + t, 0.025, z + 0.075 - abs(t) * 0.5), (0.009, 0.014, 0.022), 0.004)
    c.line([(0.05, 0.3, -1.05), (0.3, 0.12, -1.08), (0.5, 0.06, -0.85), (0.52, 0.055, -0.55)], [0.05, 0.042, 0.036, 0.034], 0.03).ball((0.52, 0.06, -0.45), (0.055, 0.05, 0.11), 0.03)
    # The head, a little turned.
    with c.within(rot(0.18, 0.02), (0, 0.93, 0.72), 1.05):
        c.ball((0, 0.02, -0.02), (0.14, 0.145, 0.17), 0.04).ball((0, 0.075, 0.09), (0.095, 0.05, 0.075), 0.04)
        c.ball((0, -0.01, 0.185), (0.082, 0.058, 0.095), 0.04).limb((0, 0.05, 0.1), (0, 0.035, 0.24), 0.045, 0.04, 0.03)
        c.line([(0, -0.08, 0.02), (0, -0.135, 0.12), (0, -0.14, 0.2)], [0.085, 0.06, 0.045], 0.03).ball((0, -0.165, 0.215), (0.035, 0.035, 0.03), 0.02)
        c.ball((0, -0.075, 0.2), (0.058, 0.032, 0.11), 0.012, cut=True).limb((0, -0.1, 0.1), (0, -0.095, 0.2), 0.026, 0.02, 0.008)
        c.ball((0, 0.035, 0.275), (0.036, 0.022, 0.018), 0.01)
        for s in (-1, 1):
            c.ball((0.042 * s, -0.022, 0.235), (0.044, 0.036, 0.045), 0.012)
            c.ball((0.05 * s, 0.055, 0.155), (0.026, 0.015, 0.02), 0.01, cut=True).ball((0.05 * s, 0.053, 0.14), 0.0185, 0.003).limb((0.022 * s, 0.075, 0.165), (0.082 * s, 0.083, 0.12), 0.018, 0.014, 0.012)
            c.ball((0.095 * s, -0.01, 0.08), (0.04, 0.05, 0.06), 0.03).ball((0.014 * s, 0.027, 0.288), (0.007, 0.006, 0.01), 0.004, cut=True)
            c.limb((0.036 * s, -0.045, 0.255), (0.036 * s, -0.082, 0.258), 0.01, 0.003, 0.003).limb((0.03 * s, -0.125, 0.225), (0.03 * s, -0.095, 0.232), 0.009, 0.003, 0.003)
            c.ball((0.125 * s, 0.12, -0.03), (0.042, 0.055, 0.03), 0.015, rot(0.5 * s)).ball((0.132 * s, 0.12, 0.0), (0.022, 0.034, 0.02), 0.008, cut=True)
        # Round the face the mane stands up and falls back.
        mane = []
        for row, (z, out, long, many) in enumerate(((0.05, 0.13, 0.17, 15), (-0.03, 0.17, 0.26, 17), (-0.12, 0.17, 0.32, 17))):
            for a in np.linspace(-2.55, 2.55, many) + r.uniform(-0.08, 0.08, many):
                way = np.array([np.sin(a), np.cos(a), 0])
                fall = np.array([np.sin(a) * 0.75, np.cos(a) * 0.55 - 0.5 - 0.25 * row, -0.55 - 0.18 * row + 0.25 * (np.cos(a) < 0)])
                mane.append((way * (out, out * 1.02, 0) + (0, 0.02, z), fall, long * r.uniform(0.85, 1.2) * (1.25 if np.cos(a) < 0.2 else 0.9), 0.034))
        locks(c, mane, r)
        locks(c, [((0.03 * s, -0.16, 0.16 - 0.03 * i), (0.1 * s, -1, 0.05), 0.12, 0.02) for s in (-1, 1) for i in range(3)], r)
    fall = []
    for row, (y, z, w) in enumerate(((0.9, 0.52, 0.25), (0.78, 0.42, 0.31), (0.64, 0.32, 0.345), (0.5, 0.36, 0.36))):
        for a in np.linspace(-1.9, 1.9, 15) + r.uniform(-0.09, 0.09, 15):
            fall.append(((np.sin(a) * w, y + np.cos(a) * 0.12, z), (np.sin(a) * 0.45, -0.85 - 0.3 * abs(np.sin(a)), -0.35 * np.cos(a) - 0.12), r.uniform(0.26, 0.4), 0.04))
    for x in np.linspace(-0.27, 0.27, 9):
        for y, z in ((0.78, 0.76), (0.62, 0.745), (0.47, 0.725)):
            fall.append(((x, y, z - abs(x) * 0.62), (x * 0.9, -1, 0.02), r.uniform(0.22, 0.32), 0.038))
    locks(c, fall, r)
    return c


def horse():
    """Rears on its hind legs and its tail, the king in armour on its back, a baton in his hand held out."""
    c, r = Clay((-1.12, -0.08, -1.32), (0.8, 3.5, 1.55), 0.0145), np.random.default_rng(8)
    c.line([(0, 1.3, -0.62), (0, 1.52, -0.12), (0, 1.8, 0.4)], [0.36, 0.38, 0.39], 0.08, 10)
    for s in (-1, 1):
        c.ball((0.15 * s, 1.24, -0.6), (0.24, 0.38, 0.33), 0.1, rot(0, -0.35)).ball((0.17 * s, 1.88, 0.52), (0.2, 0.34, 0.24), 0.08, rot(0, 0.2)).ball((0.1 * s, 1.92, 0.72), (0.14, 0.18, 0.13), 0.06)
    c.line([(0, 1.98, 0.46), (0, 2.3, 0.72), (0, 2.65, 0.84), (0, 2.93, 0.94)], [0.33, 0.245, 0.185, 0.14], 0.1, 10)
    for s in (-1, 1):
        c.limb((0.09 * s, 2.2, 0.86), (0.075 * s, 2.75, 1.0), 0.06, 0.04, 0.05)
    # The head: brow, long nose, cheeks, nostrils, open lips with the bit.
    c.line([(0, 2.98, 0.98), (0, 2.82, 1.13), (0, 2.6, 1.27), (0, 2.5, 1.32)], [0.125, 0.115, 0.08, 0.078], 0.04).ball((0, 2.75, 1.04), (0.085, 0.15, 0.12), 0.04, rot(0, 0.6)).ball((0, 2.47, 1.24), (0.05, 0.05, 0.06), 0.03)
    for s in (-1, 1):
        c.ball((0.075 * s, 2.78, 1.03), (0.045, 0.1, 0.1), 0.03, rot(0, 0.6)).ball((0.092 * s, 2.9, 1.12), 0.028, 0.014).ball((0.099 * s, 2.895, 1.128), 0.019, 0.003).limb((0.07 * s, 2.94, 1.14), (0.1 * s, 2.93, 1.07), 0.022, 0.016, 0.014)
        c.ball((0.05 * s, 2.51, 1.375), (0.03, 0.036, 0.024), 0.012).ball((0.062 * s, 2.515, 1.392), (0.014, 0.02, 0.018), 0.006, cut=True)
        c.line([(0.06 * s, 3.05, 0.95), (0.085 * s, 3.16, 0.96), (0.075 * s, 3.27, 0.99)], [0.035, 0.038, 0.01], 0.012).ball((0.085 * s, 3.17, 0.995), (0.016, 0.05, 0.014), 0.006, cut=True)
        # Bridle and reins.
        c.line([(0.1 * s, 3.0, 0.9), (0.118 * s, 2.8, 1.08), (0.082 * s, 2.55, 1.27)], 0.011, 0.004).line([(0.1 * s, 2.67, 1.2), (0.06 * s, 2.68, 1.32), (0, 2.7, 1.35)], 0.011, 0.004)
        c.line([(0.09 * s, 2.52, 1.25), (0.14 * s, 2.3, 1.1), (0.2 * s, 2.35, 0.7), (0.14, 2.52, 0.4)], 0.011, 0.004).ball((0.09 * s, 2.53, 1.26), 0.03, 0.004)
    c.limb((-0.03, 2.49, 1.35), (0.03, 2.49, 1.35), 0.02, 0.02, 0.006, cut=True)
    # Legs: hind ones carry, fore ones strike.
    for s, dz in ((-1, -0.14), (1, 0.16)):
        c.line([(0.19 * s, 1.2, -0.55 + dz * 0.3), (0.225 * s, 0.98, -0.42 + dz * 0.8), (0.22 * s, 0.76, -0.5 + dz), (0.21 * s, 0.58, -0.64 + dz)], [0.27, 0.19, 0.115, 0.074], 0.12, 10).ball((0.21 * s, 0.59, -0.69 + dz), (0.05, 0.075, 0.06), 0.03)
        c.line([(0.21 * s, 0.57, -0.63 + dz), (0.21 * s, 0.36, -0.58 + dz), (0.21 * s, 0.2, -0.53 + dz)], [0.072, 0.054, 0.06], 0.03)
        c.line([(0.21 * s, 0.19, -0.53 + dz), (0.21 * s, 0.09, -0.44 + dz)], [0.058, 0.052], 0.02).line([(0.21 * s, 0.09, -0.45 + dz), (0.21 * s, 0.01, -0.4 + dz)], [0.07, 0.088], 0.01)
    for s, knee, fet, hoof in ((-1, (0.98, 2.02), (0.98, 1.6), (0.88, 1.35)), (1, (1.24, 1.68), (1.2, 1.27), (1.02, 1.1))):
        el = (0.24 * s, 1.72, 0.62)
        c.line([el, (0.25 * s, (1.72 + knee[1]) / 2 - 0.02, (0.62 + knee[0]) / 2), (0.24 * s, knee[1], knee[0])], [0.15, 0.105, 0.078], 0.06).ball((0.24 * s, knee[1] - 0.012, knee[0] + 0.012), (0.066, 0.078, 0.066), 0.03)
        c.line([(0.24 * s, knee[1], knee[0]), (0.24 * s, (knee[1] + fet[1]) / 2, (knee[0] + fet[0]) / 2 + 0.01), (0.24 * s, fet[1], fet[0])], [0.068, 0.048, 0.056], 0.02)
        c.line([(0.24 * s, fet[1], fet[0]), (0.24 * s, (fet[1] + hoof[1]) / 2, (fet[0] + hoof[0]) / 2 + 0.01)], [0.055, 0.048], 0.02).line([(0.24 * s, (fet[1] + hoof[1]) / 2, (fet[0] + hoof[0]) / 2 + 0.01), (0.24 * s, hoof[1], hoof[0])], [0.06, 0.082], 0.01)
    # Mane and tail in long locks; the mane falls on the right down to the belly.
    hair = []
    for i, t in enumerate(np.linspace(0, 1, 17)):
        at = np.array([-0.05, 2.12 + 0.93 * t, 0.42 + 0.48 * t ** 0.8])
        long = 0.75 + 0.55 * np.sin(np.pi * (1 - t) ** 0.8)
        hair.append([at, at + (-0.2 - 0.04 * np.sin(i), -0.12, -0.06), at + (-0.31 + 0.13 * t, -0.45 * long, -0.12 + 0.05 * np.sin(i * 2)), at + (-0.36 + 0.2 * t - 0.03 * np.cos(i), -0.8 * long, -0.14 + 0.05 * np.cos(i * 1.7)), at + (-0.36 + 0.22 * t, -1.1 * long, -0.12 + 0.06 * np.sin(i * 1.3))])
    for i, pts in enumerate(hair):
        c.line(pts, [0.045, 0.05, 0.043, 0.034, 0.008], 0.012, 5)
        c.line(np.array(pts) + (-0.02, 0.03, 0.035 * (-1) ** i), [0.02, 0.026, 0.024, 0.02, 0.006], 0.006, 5)
    for i in range(6):
        c.line([(-0.02 + 0.02 * i, 3.07, 0.96), (-0.05 + 0.025 * i, 3.05, 1.09), (-0.06 + 0.026 * i, 2.93, 1.17), (-0.05 + 0.02 * i, 2.82, 1.2)], [0.024, 0.026, 0.02, 0.005], 0.006)
    c.line([(0, 1.5, -0.88), (0, 1.38, -1.03), (0, 0.9, -1.04), (0, 0.4, -1.0), (0, 0.02, -1.02)], [0.08, 0.1, 0.125, 0.14, 0.15], 0.04)
    for i in range(13):
        a = i / 13 * TURN
        o = np.array([np.sin(a), 0, np.cos(a) * 0.8])
        c.line([o * 0.05 + (0, 1.42, -0.98), o * 0.105 + (0, 1.0, -1.04), o * 0.13 + (0.03 * np.sin(i * 2), 0.6, -1.03), o * 0.15 + (0.03 * np.cos(i * 3), 0.25, -1.01), o * 0.17 + (0, 0.0, -1.02)], [0.03, 0.036, 0.036, 0.034, 0.028], 0.01, 5)
    # Saddle and its cloth.
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.42) ** 2 + ((y - 1.56 - 0.5 * z) / 0.42) ** 2) - 1) * 0.42 - 0.02, np.maximum(np.abs(z + 0.02) - 0.36, 1.5 + 0.5 * z + 0.1 * np.sin(z * 6) - y)) * 0.8, (-0.46, 1.25, -0.4), (0.46, 2.25, 0.36), 0.012)
    c.line([(-0.2, 1.9, -0.24), (0, 2.02, -0.28), (0.2, 1.9, -0.24)], 0.05, 0.06).line([(-0.13, 2.13, 0.24), (0, 2.2, 0.27), (0.13, 2.13, 0.24)], 0.05, 0.03)
    # The rider.
    big, seat = 1.22, np.array([0, 2.14, -0.01])
    p = Person(elbowR=(-0.42, 1.36, 0.08), handR=(-0.68, 1.36, 0.17), elbowL=(0.28, 1.2, 0.06), handL=(0.13, 1.24, 0.29), shoulderR=(-0.2, 1.445, 0), shoulderL=(0.2, 1.445, 0), pelvis=(0, 0.96, 0), waist=(0, 1.12, 0), chest=(0, 1.335, 0.0), neck=(0, 1.5, 0), head=(0, 1.665, 0.03))
    p.c = c
    with c.within(rot(0, 0.03), seat - np.array([0, 0.96, 0]) * big, big):
        p.body(full=1.05)
        c.ball((0, 1.335, 0.02), (0.18, 0.2, 0.14), 0.015).hoop((0, 1.12, 0), 0.15, 0.014, 0.005, oval=0.85).limb((0, 1.5, 0.13), (0, 1.13, 0.142), 0.012, 0.012, 0.012)
        p.arm("R", 0.72, None, 1.02).arm("L", 0.72, None, 1.02)
        h = p.j["handR"]
        c.limb(h + (0.02, -0.4, 0.05), h + (-0.02, 0.42, 0.0), 0.023, 0.023, 0.004)
        # The sash over his shoulder, its ends blown back, and the wide collar.
        c.line([(-0.17, 1.5, 0.05), (-0.08, 1.4, 0.15), (0.08, 1.24, 0.165), (0.17, 1.13, 0.1), (0.15, 1.12, -0.08)], [0.03, 0.036, 0.036, 0.034, 0.03], 0.012)
        c.line([(-0.16, 1.52, 0.03), (-0.1, 1.45, -0.12), (0.06, 1.28, -0.15), (0.15, 1.13, -0.1)], [0.03, 0.034, 0.034, 0.03], 0.012)
        for i in range(3):
            c.line([(0.16, 1.13, -0.08), (0.25 + 0.03 * i, 1.16 - 0.05 * i, -0.2), (0.28 + 0.03 * i, 1.08 - 0.07 * i, -0.33), (0.36, 1.1 - 0.09 * i, -0.45)], [0.026, 0.034, 0.036, 0.012], 0.014)
        c.put(lambda x, y, z: np.maximum(np.abs(y - 1.535 + 0.25 * np.sqrt(x * x + z * z)) - 0.008, np.sqrt(x * x + (z * 0.95) ** 2) - 0.125), (-0.14, 1.48, -0.14), (0.14, 1.55, 0.14), 0.004)
        p.face(-0.12, 0.0, beard=0, moustache="up", hair="neck", seed=33).c.limb((0, 1.6, 0.128), (0, 1.572, 0.125), 0.011, 0.004, 0.004)
        for s, leg in (("R", -1), ("L", 1)):
            hip, knee, foot = np.array([0.1 * leg, 0.94, 0.02]), np.array([0.3 * leg, 0.73, 0.24]), np.array([0.365 * leg, 0.36, 0.14])
            c.line([hip, (hip + knee) / 2 + (0.03 * leg, 0.03, 0.01), knee], [0.125, 0.12, 0.075], 0.04)
            for t in np.linspace(0.15, 0.85, 6):
                q = hip * (1 - t) + knee * t
                c.limb(q + (0.06 * leg, 0.08, 0), q + (0.1 * leg, -0.05, 0.05), 0.02, 0.014, 0.025)
            c.line([knee + (0, 0.03, 0), knee, knee * 0.3 + foot * 0.7, foot], [0.085, 0.07, 0.056, 0.045], 0.012).hoop(knee + (0, 0.02, 0), 0.085, 0.016, 0.008)
            c.limb(foot + (0, -0.035, -0.02), foot + (0.02 * leg, -0.05, 0.17), 0.043, 0.032, 0.02).line([foot + (0.05 * leg, 0.2, 0.05), foot + (0.055 * leg, -0.08, 0.09), foot + (-0.055 * leg, -0.08, 0.09), foot + (-0.05 * leg, 0.15, 0.05)], 0.01, 0.004)
    c.block((0, -0.035, -0.32), (0.42, 0.045, 0.92), 0.01, edge=0.01)
    return c


def god(child=False, seed=6):
    """A river: an old man of marble who lies on one side, leaves in his hair, and lets water run from an urn."""
    c = Clay((-1.18, -0.05, -0.42), (1.32, 1.42, 0.62), 0.0118)
    p = Person(elbowR=(-0.3, 1.24, 0.1), handR=(-0.2, 1.06, 0.24), elbowL=(0.33, 1.2, 0.06), handL=(0.36, 0.97, 0.18), shoulderR=(-0.2, 1.45, 0), shoulderL=(0.2, 1.43, 0), pelvis=(0, 0.96, 0), waist=(0.0, 1.12, 0), chest=(0, 1.335, 0.0), neck=(0, 1.5, 0), head=(0.0, 1.665, 0.03))
    p.c = c
    big = 1.18
    turn = rot(0.12, -0.12, -0.34)
    seat = np.array([-0.05, 0.2, 0.05])
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 1.02, np.abs(z - 0.08) - 0.36), y - 0.055 - 0.02 * np.sin(x * 9) * np.sin(z * 11) - 0.05 * np.clip(-x, 0, 1)), (-1.05, -0.05, -0.3), (1.05, 0.16, 0.46), 0.02)
    with c.within(turn, seat - turn @ np.array([0, 0.96, 0]) * big, big):
        p.body(True, 1.05)
        for s in (-1, 1):
            for i in range(3):
                c.ball((0.04 * s, 1.21 - i * 0.055, 0.108 - 0.004 * i), (0.036, 0.025, 0.018), 0.02)
        p.arm("R", None, ((0, -1, 0.2), (0.7, -0.5, 0.5)), 1.12).arm("L", None, ((0, -1, 0), (0.3, -0.6, 0.6)), 1.12)
        p.face(0.25, 0.12, beard=2, moustache=True, hair="neck", seed=seed)
        # The wreath.
        with c.within(rot(0.25, 0.12), p.j["head"]):
            r = np.random.default_rng(seed)
            for a in np.linspace(0, TURN, 19)[:-1]:
                o = np.array([np.sin(a) * 0.092, 0.075 + 0.02 * np.cos(a), np.cos(a) * 0.105 - 0.01])
                c.ball(o, (0.026, 0.02, 0.012), 0.004, rot(a, r.uniform(-0.6, 0.3), r.uniform(-0.8, 0.8))).ball(o + (0, 0.022, 0), 0.013, 0.004)
    # Legs along the block, one knee up.
    c.line([(0.05, 0.24, 0.12), (0.34, 0.27, 0.27), (0.62, 0.22, 0.28)], [0.155, 0.125, 0.082], 0.05).ball((0.63, 0.23, 0.3), 0.08, 0.03).line([(0.62, 0.21, 0.28), (0.8, 0.2, 0.29), (1.12, 0.14, 0.3)], [0.076, 0.08, 0.045], 0.03)
    c.line([(0.05, 0.26, -0.04), (0.34, 0.44, -0.04), (0.58, 0.55, 0.0)], [0.155, 0.125, 0.082], 0.05).ball((0.59, 0.555, 0.02), 0.08, 0.03).line([(0.58, 0.54, 0.0), (0.78, 0.42, 0.02), (1.1, 0.16, 0.06)], [0.076, 0.082, 0.045], 0.03)
    for z, y in ((0.3, 0.13), (0.06, 0.13)):
        c.limb((1.12, y - 0.02, z), (1.18, y + 0.12, z + 0.02), 0.045, 0.034, 0.03)
        for i in range(5):
            c.limb((1.18, y + 0.12, z - 0.028 + 0.015 * i), (1.19, y + 0.155 - 0.006 * i, z - 0.03 + 0.016 * i), 0.012, 0.01, 0.006)
    # Cloth over the thigh and under him.
    r = np.random.default_rng(seed + 1)
    for i in range(8):
        x = -0.12 + i * 0.055
        c.line([(x, 0.42 - 0.012 * i, 0.02), (x + 0.05, 0.36, 0.22), (x + 0.03, 0.18, 0.31), (x + r.uniform(-0.04, 0.04), 0.05, 0.36)], [0.022, 0.028, 0.026, 0.02], 0.02)
    # The urn on its side under his arm.
    with c.within(rot(0.15, 1.25, 0.25), (-0.36, 0.3, 0.32), 1.0):
        prof = ((-0.26, 0.09), (-0.2, 0.13), (-0.02, 0.17), (0.12, 0.12), (0.19, 0.085), (0.25, 0.115), (0.27, 0.12))
        c.put(lambda x, y, z: (np.sqrt(x * x + z * z) - steps(y, prof) - 0.006 * (np.abs(y - 0.06) < 0.012)) * 0.8, (-0.18, -0.26, -0.18), (0.18, 0.27, 0.18), 0.008)
        c.limb((0, 0.31, 0), (0, 0.16, 0), 0.085, 0.05, 0.006, cut=True)
    if child:
        for at, yaw, size in (((-0.82, 0.08, 0.02), 0.5, 0.42), ((-0.62, 0.0, 0.3), -0.3, 0.36)):
            k = Person(elbowR=(-0.27, 1.2, 0.1), handR=(-0.16, 1.1, 0.28), elbowL=(0.27, 1.24, 0.1), handL=(0.2, 1.2, 0.3))
            k.c = c
            with c.within(rot(yaw, 0.15), at, size):
                k.body(True, 1.25).leg("R", thick=1.3).leg("L", thick=1.3).arm("R", thick=1.35).arm("L", thick=1.35).face(0.3, 0.1, hair="curls", seed=3, size=1.4)
    return c


def mask():
    """A face with vines in its hair on a round stone, water runs from its mouth."""
    c = Clay((-0.45, -0.45, -0.08), (0.45, 0.45, 0.36), 0.0068)
    c.put(lambda x, y, z: np.maximum(np.sqrt(x * x + (y / 1.08) ** 2) - 0.37, np.abs(z) - 0.045) - 0.012, (-0.4, -0.42, -0.06), (0.4, 0.42, 0.06), 0.01)
    p = Person()
    p.c, p.j["head"] = c, np.array([0.0, 0.0, 0.06])
    p.face(0, 0.05, hair=None, seed=2, size=2.35)
    c.ball((0, -0.135, 0.3), (0.035, 0.026, 0.05), 0.012, cut=True)
    r = np.random.default_rng(5)
    for a in np.linspace(-2.4, 2.4, 19):
        o = np.array([np.sin(a) * 0.19, 0.03 + np.cos(a) * 0.22, 0.09])
        c.line([o * (0.8, 0.85, 1.3), o + (np.sin(a) * 0.05, np.cos(a) * 0.05, 0.05), o + (np.sin(a) * 0.09, np.cos(a) * 0.06 - 0.06, 0.0), o + (np.sin(a) * 0.05, -0.14, -0.02)], [0.03, 0.034, 0.028, 0.008], 0.008)
        if abs(a) < 1.9:
            c.ball(o + (0, 0.01, 0.075), (0.046, 0.032, 0.014), 0.004, rot(a * 0.4, -0.4, r.uniform(-1, 1))).ball(o + (0.02, -0.015, 0.085), 0.017, 0.004).ball(o + (-0.012, -0.03, 0.08), 0.017, 0.004)
    c.line([(-0.12, -0.24, 0.1), (0, -0.31, 0.13), (0.12, -0.24, 0.1)], [0.02, 0.035, 0.02], 0.02)
    return c


def relief(seed, many=7):
    """People half out of a slab: the king and those about him. One and a half metres wide."""
    c, r = Clay((-0.8, -0.03, -0.05), (0.8, 1.02, 0.26), 0.0085), np.random.default_rng(seed)
    c.block((0, 0.495, -0.015), (0.78, 0.5, 0.025), 0.002)
    for i in range(many):
        x = (i - (many - 1) / 2) * 0.205 + r.uniform(-0.025, 0.025)
        kneels = i in ((1, 5) if seed % 2 else (2, 4, 6))
        far = i % 2
        s = r.choice((-1, 1)) if abs(x) < 0.1 else (1 if x < 0 else -1)
        up = r.uniform(0.0, 0.25)
        p = Person(elbowR=(-0.3, 1.22 + up * 0.5, 0.05), handR=(-0.24 + 0.2 * r.random(), 1.2 + up, 0.25), elbowL=(0.29, 1.2, 0.04), handL=(0.15 + 0.2 * r.random(), 1.1 + up, 0.24))
        p.c = c
        size = 0.44 + 0.02 * r.random()
        with c.within(rot(0.75 * s, 0.05 + 0.12 * kneels), (x, 0.045 - (0.22 if kneels else 0) + 0.05 * far, 0.035 if far else 0.07), size):
            p.body().robe(1.43, 0.32 if kneels else 0.06, ((0, 0.18), (0.3, 0.155), (1, 0.3)), ((0, 0.13), (0.3, 0.12), (1, 0.28)), int(r.integers(99)), 12, (0, 0.03, 0.07))
            p.arm("R", 1.0).arm("L", 1.0).face(-0.2 * s, 0.05, beard=int(r.random() < 0.4), hair=str(r.choice(["short", "neck", "curls"])), seed=int(r.integers(99)), size=1.05)
            p.cloak(1.52, 0.4 if kneels else 0.2, ((0, 1.8), (1, 1.1)), int(r.integers(99)), many=10)
    # What lies about on the ground: books, a palette, a globe.
    c.ball((-0.62, 0.09, 0.09), 0.07, 0.01).block((0.55, 0.05, 0.1), (0.09, 0.022, 0.06), 0.004, rot(0.4)).block((0.57, 0.095, 0.1), (0.075, 0.02, 0.05), 0.004, rot(0.1))
    c.d[...] = np.maximum(c.d, -(c.axes[2][None, None, :] + 0.035))
    return c


def frieze():
    """A piece of vine that repeats: a rose in every turn of it."""
    c = Clay((-0.2, -0.15, -0.03), (0.2, 0.15, 0.06), 0.004)
    c.block((0, 0, -0.012), (0.199, 0.14, 0.012), 0.001)
    a = np.linspace(0, 4.6 * np.pi / 2, 22)
    c.line(np.stack([np.cos(a + 2.6) * (0.115 - 0.011 * a), np.sin(a + 2.6) * (0.105 - 0.01 * a), np.full(22, 0.006)], 1), np.linspace(0.013, 0.008, 22), 0.004, 1)
    c.line([(-0.2, -0.03, 0.004), (-0.15, 0.0, 0.006), (-0.1, 0.055, 0.006)], 0.012, 0.004).line([(0.2, -0.03, 0.004), (0.14, -0.08, 0.006), (0.05, -0.115, 0.006), (-0.02, -0.105, 0.006)], 0.012, 0.004)
    for i in range(6):
        b = i / 6 * TURN
        c.ball((np.cos(b) * 0.03, np.sin(b) * 0.03, 0.012), (0.024, 0.017, 0.012), 0.003, rot(0, 0, -b))
    c.ball((0, 0, 0.022), 0.014, 0.003)
    for x, y, t in ((-0.16, 0.08, 0.6), (0.15, 0.06, 2.4), (0.14, -0.1, -0.5), (-0.13, -0.09, 0.4), (0.0, 0.118, 0.0)):
        c.ball((x, y, 0.006), (0.045, 0.021, 0.012), 0.004, rot(0, 0, t)).limb((x - 0.03 * np.cos(t), y + 0.03 * np.sin(t), 0.017), (x + 0.03 * np.cos(t), y - 0.03 * np.sin(t), 0.017), 0.003, 0.003, 0.002)
    return c


def trophy():
    """A helmet, a horn of plenty and cloth: the small group on the narrow ledges."""
    c = Clay((-0.62, -0.03, -0.3), (0.62, 0.66, 0.36), 0.0095)
    c.put(lambda x, y, z: np.maximum((np.abs(x) / 0.55) ** 4 + (np.abs(z) / 0.24) ** 4 - 1, y - 0.05 - 0.02 * np.sin(x * 14)) * 0.12, (-0.56, -0.02, -0.25), (0.56, 0.08, 0.25), 0.01)
    c.ball((0.14, 0.33, 0.0), (0.15, 0.17, 0.18), 0.01).hoop((0.14, 0.25, 0.02), 0.17, 0.02, 0.01, rot(0, 0.2), 1.15).line([(0.14, 0.52, 0.1), (0.14, 0.58, -0.05), (0.14, 0.48, -0.22), (0.14, 0.3, -0.26)], [0.03, 0.045, 0.04, 0.02], 0.012)
    c.line([(-0.5, 0.12, 0.1), (-0.3, 0.1, 0.14), (-0.1, 0.17, 0.14), (0.05, 0.26, 0.2)], [0.03, 0.06, 0.09, 0.12], 0.012)
    r = np.random.default_rng(2)
    for i in range(12):
        c.ball((0.09 + r.uniform(-0.08, 0.08), 0.28 + r.uniform(-0.08, 0.08), 0.29 + r.uniform(-0.04, 0.03)), r.uniform(0.03, 0.045), 0.006)
    # Cloth in a heap under it all.
    c.ball((-0.02, 0.06, -0.06), (0.5, 0.2, 0.24), 0.05).ball((0.36, 0.06, 0.02), (0.2, 0.12, 0.2), 0.05)
    c.press(lambda x, y, z: 0.03 * (1 - np.abs(np.sin(x * 15 + z * 6 + 1.3 * np.sin(y * 9 + z * 5))) ** 0.7) * np.clip((0.22 - y) / 0.06, 0, 1) * np.clip(y / 0.04, 0, 1), (-0.6, 0, -0.3), (0.6, 0.24, 0.3))
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
KINGS = {f"king_{k}": (f, 1.52, (22000, 5000, 1100)) for k, f in zip("abcdef", (king_a, king_b, king_c, king_d, king_e, queen))}
FIGURES = {
    **KINGS, "horse": (horse, 1.0, (60000, 16000, 2600)), "lion": (lion, 1.0, (30000, 7000, 1100)), "god": (god, 1.0, (30000, 7000, 1100)), "god_child": (lambda: god(True, 9), 1.0, (36000, 8000, 1200)),
    "mask": (mask, 1.0, (12000, 3000, 500)), "relief_a": (lambda: relief(3), 1.0, (30000, 7000, 400)), "relief_b": (lambda: relief(4), 1.0, (30000, 7000, 400)), "frieze": (frieze, 1.0, (2600, 700, 200)), "trophy": (trophy, 1.0, (9000, 2200, 400)),
    "soldier": (soldiers.soldier, 1.22, (20000, 5000, 1100)), "glory": (soldiers.glory, 1.1, (20000, 5000, 1100)), "fray_a": (lambda: soldiers.fray(3), 1.0, (21000, 5400, 1200)), "fray_b": (lambda: soldiers.fray(8), 1.0, (21000, 5400, 1200)),
    "bust": (soldiers.bust, 1.5, (13000, 3200, 700)), "reaching": (lambda: soldiers.soldier(True), 0.62, (11000, 2800, 600)),
}


def look(names, figures=None):
    """Each from four sides."""
    from PIL import Image
    rows = []
    for name in names:
        c = (figures or FIGURES)[name][0]()
        rows.append(np.hstack([c.seen(t, 620) for t in (0.0, 0.8, -0.9, np.pi)]))
        # Pieces that hang on nothing would be left out.
        solid, many = ndimage.label(c.d < 0)
        print(name, c.d.shape, "loose:", np.sort(np.bincount(solid.ravel())[1:])[:-1][-6:])
    wide = max(r.shape[1] for r in rows)
    Image.fromarray(np.vstack([np.pad(r, ((0, 0), (0, wide - r.shape[1])), constant_values=40) for r in rows])).save(ROOT / "shots" / f"figure_{names[0]}.png")


def shaped(name, module):
    """The three finenesses of a figure in metres of the square."""
    make, big, faces = __import__(module).FIGURES[name]
    out = make().skin(faces)
    for f in out:
        f["at"] = f["at"] * big
    return name, out


def save(figures, file):
    """Shapes them all and packs them; figures: the list of a module named like the file."""
    from concurrent.futures import ProcessPoolExecutor
    import pack
    with ProcessPoolExecutor(4) as pool:
        done = list(pool.map(shaped, figures, [file.split(".")[0]] * len(figures)))
    at, normal, shade, faces, things = [], [], [], [], []
    corners = first = 0
    for name, forms in done:
        for level, f in enumerate(forms):
            things.append(dict(name=f"{name}_{level}", corners=[corners, len(f["at"])], faces=[first, f["faces"].size]))
            at.append(f["at"]), normal.append(f["normal"]), shade.append(f["shade"]), faces.append(f["faces"].reshape(-1))
            corners, first = corners + len(f["at"]), first + f["faces"].size
        print(name, [len(f["faces"]) for f in forms])
    # A millimetre, 63 steps of a normal and of the shade are finer than anybody sees.
    lists = dict(at=(np.concatenate(at).astype(np.float32), dict(grain=0.001)), normal=np.round(np.concatenate(normal) * 63).astype(np.int8), shade=np.round(np.concatenate(shade) * 63).astype(np.uint8), faces=np.concatenate(faces).astype(np.uint16))
    data = pack.squeezed(pack.packed(lists, dict(things=things)))
    path = ROOT / "public" / "models" / file
    path.write_bytes(data)
    print(path.name, len(data) // 1024, "KB")


if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        look(sys.argv[2:])
    else:
        save(FIGURES, "oriente.bin.gz")
