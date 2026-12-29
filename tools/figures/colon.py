"""The statues of the Plaza de Colón and the Plaza de la Villa, shaped after photographs of the real ones: Columbus with his furled banner, a herald under
the canopies at the corners of his monument, two of the carved scenes in its arches, and the admiral Álvaro de Bazán.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/colon.py        all, into public/models/colon.bin.gz
  ... python tools/figures/colon.py look colon [bazan ...]                                                      pictures of some, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, rot
from espana import Person, V
from museo import crowned, dressed
from oriente import sword
from relief import Relief


def coil(c, at, r, turns, thick):
    """A rope laid down in rings, one over the other."""
    for i in range(turns):
        c.hoop((at[0] + 0.012 * np.sin(i * 2.1), at[1] + i * thick * 1.7, at[2] + 0.012 * np.cos(i * 1.7)), r * (1 - 0.03 * i), thick, 0.006, rot(0, 0.04 * (-1) ** i))


def columbus():
    """The right hand holds the banner, furled about its staff, the left one is held out over the sea; a long coat hangs open from his shoulders, behind him the globe on a coil of rope."""
    p = Person(low=(-0.78, -0.06, -0.62), high=(0.72, 2.32, 0.76), weight=-1, kneeL=(0.15, 0.54, 0.16), footL=(0.17, 0.08, 0.14), elbowR=(-0.4, 1.32, 0.1), handR=(-0.48, 1.6, 0.2), elbowL=(0.35, 1.24, 0.18), handL=(0.43, 1.17, 0.46), shoulderR=(-0.2, 1.475, 0), head=(-0.01, 1.675, 0.03))
    c = p.c
    p.base(0.42, 0.34).leg("R", 0.2).leg("L", 0.2).body()
    # The doublet with its skirt over the thighs, girt.
    p.robe(1.45, 0.66, ((0, 0.16), (0.3, 0.168), (0.44, 0.15), (0.6, 0.195), (1, 0.24)), ((0, 0.12), (0.3, 0.138), (0.44, 0.125), (0.6, 0.155), (1, 0.195)), 7, 21, (0.0, 0.01, 0.016, 0.034, 0.04))
    c.hoop((0, 1.09, 0.004), 0.156, 0.016, 0.006, oval=0.84)
    p.pull((0.8, 0.5, 0), 0.05, 0.008, seed=3)
    # The coat: from both shoulders to the knee, its edges turned back in broad facings.
    p.cloak(1.53, 0.42, ((0, 2.3), (0.1, 2.1), (0.35, 1.95), (0.7, 1.85), (1, 1.8)), 11, 0.0, amp=0.05, many=15)
    for s in (-1, 1):
        c.line([(0.09 * s, 1.5, 0.1), (0.12 * s, 1.38, 0.15), (0.17 * s, 1.1, 0.19), (0.215 * s, 0.78, 0.2), (0.235 * s, 0.47, 0.17)], [0.02, 0.028, 0.026, 0.028, 0.024], 0.03, 5)
    p.arm("R", 1.25).arm("L", 1.25, ((-0.1, 1, 0.2), (0.25, -0.1, 1)))
    # The wide sleeve of the raised arm hangs down in folds.
    for i in range(6):
        t = i / 5
        c.line([(-0.27 - 0.13 * t, 1.42 - 0.08 * t, 0.02 + 0.05 * t), (-0.31 - 0.12 * t, 1.2 - 0.05 * t, 0.0 + 0.06 * t), (-0.33 - 0.09 * t, 0.98 + 0.05 * (i % 2), 0.0 + 0.05 * t)], [0.034, 0.036, 0.014], 0.02, 5)
    # Staff and banner: wound close about it over the hand, falling free under it.
    a, b = V(-0.4, 1.12, 0.17), V(-0.625, 2.2, 0.27)
    on = lambda t: a + (b - a) * t
    c.limb(a, b, 0.014, 0.013, 0.004).ball(on(1.015), (0.03, 0.03, 0.03), 0.004).limb(on(0.98) + (-0.05, 0, 0), on(0.98) + (0.05, 0, 0), 0.012, 0.012, 0.004)
    c.line([on(0.94), on(0.86), on(0.72), on(0.58), on(0.5)], [0.018, 0.05, 0.075, 0.055, 0.034], 0.012, 7)
    for i in range(5):
        w = i * 1.26
        c.line([on(0.92), on(0.8) + (0.05 * np.cos(w), 0, 0.05 * np.sin(w)), on(0.66) + (0.062 * np.cos(w + 0.9), 0, 0.062 * np.sin(w + 0.9)), on(0.5) + (0.03 * np.cos(w + 1.6), 0, 0.03 * np.sin(w + 1.6))], [0.012, 0.024, 0.024, 0.014], 0.012, 6)
    for i in range(12):
        t = i / 11 - 0.5
        c.line([on(0.42), V(-0.47 - 0.06 * t, 1.26, 0.2 + 0.1 * t), V(-0.45 - 0.12 * t, 0.94, 0.19 + 0.17 * t), V(-0.42 - 0.17 * t, 0.62 + 0.03 * (i % 3), 0.14 + 0.2 * t)], [0.02, 0.026, 0.028, 0.02], 0.024, 6)
    # The globe on its rope.
    coil(c, (-0.27, 0.05, -0.16), 0.135, 6, 0.03)
    c.ball((-0.27, 0.5, -0.16), 0.165, 0.004).hoop((-0.27, 0.5, -0.16), 0.166, 0.007, 0.003, rot(0.4, 0.5))
    c.line([(-0.36, 0.1, 0.02), (-0.3, 0.05, 0.2), (-0.12, 0.05, 0.3)], 0.024, 0.006, 5)
    return p.face(0.0, -0.05, hair="neck", seed=14, size=1.03).c


def herald(seed=1):
    """One of the kings-of-arms at the corners: a tabard with arms on the breast, a flat cap, a mace over his shoulder."""
    p = Person(low=(-0.56, -0.06, -0.46), high=(0.56, 2.02, 0.5), weight=1, elbowR=(-0.31, 1.2, 0.04), handR=(-0.25, 1.22, 0.28), elbowL=(0.31, 1.17, -0.02), handL=(0.2, 1.0, 0.15), kneeR=(-0.14, 0.52, 0.12), footR=(-0.16, 0.08, 0.1))
    c = p.c
    p.base(0.3, 0.26, seed).leg("R", 0.3).leg("L", 0.3).body()
    p.robe(1.45, 0.7, ((0, 0.17), (0.3, 0.18), (0.5, 0.17), (1, 0.25)), ((0, 0.12), (0.3, 0.14), (0.5, 0.135), (1, 0.19)), seed + 3, 17, (0.0, 0.01, 0.026, 0.036))
    p.arm("R", 1.0).arm("L", 1.0)
    for y in (0.0, 0.1, 0.2):
        c.block((0, 1.17 + y, 0.142), (0.1, 0.042, 0.018), 0.004)
    for s in (-1, 1):
        c.line([(0.2 * s, 1.5, 0.04), (0.27 * s, 1.42, 0.03), (0.3 * s, 1.24, 0.03)], [0.05, 0.06, 0.03], 0.012, 4)
    a, b = V(-0.2, 1.06, 0.32), V(-0.36, 1.78, 0.02)
    c.limb(a, b, 0.016, 0.018, 0.004).ball(b, (0.05, 0.07, 0.05), 0.006).hoop(b + (0.01, -0.07, 0.01), 0.04, 0.012, 0.004)
    p.face(0.1, 0.08, hair="neck", seed=seed + 5)
    c.put(lambda x, y, z: np.maximum(np.hypot(x, z - 0.03) - 0.135 + 0.5 * np.abs(y - 1.775), np.abs(y - 1.785) - 0.035), (-0.17, 1.72, -0.15), (0.17, 1.84, 0.2), 0.01)
    c.limb(V(0.1, 1.79, 0.0), V(0.19, 1.9, -0.05), 0.025, 0.008, 0.01)
    return c


def scene():
    """The queen gives, the seaman bows: two people before a wall of tracery. The ground lies at z 0, its foot at y 0."""
    c = Clay((-0.86, -0.02, -0.06), (0.86, 1.9, 0.52), 0.0105)
    c.block((0, 0.03, 0.2), (0.86, 0.045, 0.27), 0.004).block((0.38, 0.11, 0.14), (0.42, 0.05, 0.2), 0.004)
    f = Relief(c)
    q, here = f.of(0.4, -0.35, 0.86, 0.15, 0.14, shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.43, 0), head=(0, 1.7, 0.03), elbowR=(-0.27, 1.17, 0.1), handR=(-0.27, 1.02, 0.34), elbowL=(0.26, 1.14, 0.02), handL=(0.08, 1.05, 0.2))
    with here:
        dressed(q, 5, 0.02, 1.15).arm("R", 0.7, None, 0.95).arm("L", 0.7, None, 0.95)
        crowned(q, -0.25, 0.12, 6, "band", 1.02)
        for i in range(8):
            a = i / 8 * 2 * np.pi
            c.limb((0.085 * np.sin(a), 1.82, 0.085 * np.cos(a)), (0.1 * np.sin(a), 1.89, 0.1 * np.cos(a)), 0.014, 0.006, 0.004)
    q, here = f.of(-0.38, 0.75, 0.9, 0.07, 0.16, weight=1, kneeR=(-0.13, 0.56, 0.2), footR=(-0.14, 0.12, 0.22), elbowR=(-0.27, 1.2, 0.14), handR=(-0.12, 1.12, 0.32), elbowL=(0.29, 1.2, 0.06), handL=(0.1, 0.98, 0.28), head=(0.0, 1.66, 0.08))
    with here:
        q.leg("R").leg("L").body()
        q.robe(1.45, 0.6, ((0, 0.17), (0.35, 0.165), (0.5, 0.18), (1, 0.27)), ((0, 0.12), (0.35, 0.13), (0.5, 0.15), (1, 0.21)), 9, 17, (0.0, 0.014, 0.03, 0.045))
        q.cloak(1.5, 0.35, ((0, 2.2), (0.3, 1.6), (1, 1.5)), 12, 0.0, amp=0.05)
        q.arm("R", 1.0).arm("L", 1.0).face(0.1, 0.25, hair="neck", seed=8)
        c.ball((0.0, 1.03, 0.36), (0.09, 0.06, 0.05), 0.02)
    # Behind them hangs a cloth with castles, a book lies on a stand.
    for i in range(6):
        for k in range(5):
            x, y = -0.7 + 0.28 * i + 0.14 * (k % 2), 0.55 + 0.24 * k
            if x < 0.8:
                c.block((x, y, -0.005), (0.035, 0.03, 0.028), 0.004).block((x, y + 0.04, -0.005), (0.018, 0.022, 0.028), 0.004)
    c.d = np.maximum(c.d, -(c.axes[2][None, None, :] + 0.045))
    return c


def ship():
    """His caravels under sail to both sides of the globe, over it the clouds, on it a coat of arms, a scroll below."""
    c = Clay((-0.86, -0.02, -0.06), (0.86, 1.9, 0.44), 0.0105)
    r = np.random.default_rng(1492)
    c.ball((0, 0.98, 0.08), (0.36, 0.36, 0.28), 0.01).hoop((0, 0.98, 0.08), 0.36, 0.022, 0.006, rot(0, 0.1), 0.79)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.abs(x) - 0.15 + 0.35 * np.clip(0.72 - y, 0, 1), np.abs(y - 0.76) - 0.17), np.abs(z - 0.33) - 0.03), (-0.2, 0.55, 0.26), (0.2, 0.96, 0.4), 0.006)
    for s in (-1, 1):
        # Hull with its strakes, castle, masts, three sails full of wind, a pennant.
        c.put(lambda x, y, z: np.maximum(np.maximum(((x - 0.5 * s) / 0.36) ** 2 + ((z - 0.06) / 0.2) ** 2 + np.clip(0.52 - y, 0, 1) * 1.6 - 1, 0.24 - y), y - 0.5 - 0.35 * (x - 0.5 * s) ** 2 * 3) * 0.16, (0.5 * s - 0.4, 0.22, -0.06), (0.5 * s + 0.4, 0.66, 0.3), 0.01)
        for i in range(4):
            y = 0.29 + 0.055 * i
            c.line([(0.5 * s - 0.27 - 0.02 * i, y + 0.02, 0.12), (0.5 * s, y, 0.262 - 0.012 * (3 - i)), (0.5 * s + 0.27 + 0.02 * i, y + 0.02, 0.12)], 0.009, 0.006, 6)
        c.block((0.5 * s + 0.24 * s, 0.58, 0.08), (0.1, 0.08, 0.1), 0.01)
        for k, (x, high, wide) in enumerate(((0.36, 1.12, 0.13), (0.58, 1.3, 0.17), (0.74, 1.02, 0.1))):
            c.limb((x * s, 0.45, 0.06), (x * s, high + 0.1, 0.05), 0.016, 0.01, 0.004)
            c.put(lambda u, y, z, x=x, high=high, wide=wide: np.abs(z - 0.08 - 0.13 * np.sqrt(np.clip(1 - ((u - x * s) / wide) ** 2, 0, 1)) * np.sqrt(np.clip(1 - ((y - high + 0.22) / 0.24) ** 2, 0, 1))) * 0.7 - 0.012 + 0.4 * np.clip(np.maximum(np.abs(u - x * s) - wide, np.abs(y - high + 0.22) - 0.21), 0, 1),
                  (x * s - wide - 0.03, high - 0.46, 0.03), (x * s + wide + 0.03, high + 0.03, 0.26), 0.006)
            c.limb((x * s - wide, high, 0.1), (x * s + wide, high, 0.1), 0.012, 0.012, 0.004)
        c.line([(0.58 * s, 1.41, 0.05), (0.66 * s, 1.45, 0.08), (0.76 * s, 1.4, 0.05)], [0.03, 0.026, 0.008], 0.008, 5)
    # Clouds, and the waves the ships ride on.
    for i in range(26):
        x = r.uniform(-0.6, 0.6)
        c.ball((x, 1.56 + 0.16 * (1 - (x / 0.6) ** 2) + r.uniform(-0.06, 0.06), 0.02), (r.uniform(0.06, 0.12), r.uniform(0.04, 0.07), r.uniform(0.05, 0.1)), 0.025)
    for i in range(5):
        c.line([(x, 0.09 + 0.035 * i + 0.022 * np.sin(x * 17 + i * 2), 0.26 - 0.05 * i) for x in np.linspace(-0.82, 0.82, 12)], 0.03, 0.012, 3)
    c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(y - 0.2 - 0.05 * np.cos(x * 5), (z - 0.3)) - 0.075) - 0.018, np.abs(x) - 0.52), (-0.55, 0.05, 0.18), (0.55, 0.36, 0.42), 0.006)
    c.d = np.maximum(c.d, -(c.axes[2][None, None, :] + 0.045))
    return c


def bazan():
    """In half armour with a sash; he points ahead with the right arm, the left hand rests on the hilt of his sword, under his foot lies what he took at Lepanto."""
    p = Person(low=(-0.86, -0.08, -0.72), high=(0.72, 2.02, 0.92), weight=1, kneeR=(-0.16, 0.55, 0.17), footR=(-0.19, 0.16, 0.12), elbowR=(-0.36, 1.33, 0.2), handR=(-0.42, 1.42, 0.46), elbowL=(0.35, 1.2, -0.08), handL=(0.27, 1.02, 0.1), head=(-0.02, 1.665, 0.03))
    c = p.c
    p.base(0.4, 0.34).leg("R", 0.02).leg("L", 0.02).body(full=1.04)
    # Trunk hose, slashed.
    for s, k in (("R", -1), ("L", 1)):
        hip, knee = p.j["hip" + s], p.j["knee" + s]
        c.line([hip + (0.02 * k, 0.0, 0), hip * 0.55 + knee * 0.45, hip * 0.25 + knee * 0.75], [0.135, 0.125, 0.08], 0.03, 6)
        for i in range(9):
            a = i / 9 * 2 * np.pi
            out = V(np.sin(a), 0, np.cos(a))
            c.line([hip + (0.02 * k, 0.02, 0) + out * 0.125, hip * 0.55 + knee * 0.45 + out * 0.126, hip * 0.25 + knee * 0.75 + out * 0.08], [0.014, 0.022, 0.012], 0.012, 5)
        c.hoop(hip * 0.22 + knee * 0.78, 0.085, 0.014, 0.006)
    # Breastplate with its ridge, tassets, gorget and ruff.
    c.ball((0, 1.33, 0.02), (0.188, 0.215, 0.15), 0.014).ball((0, 1.24, 0.085), (0.11, 0.15, 0.09), 0.04).limb((0, 1.47, 0.135), (0, 1.08, 0.165), 0.009, 0.011, 0.014).hoop((0, 1.075, 0.0), 0.155, 0.016, 0.006, oval=0.86)
    for a in np.linspace(-1.5, 1.5, 7):
        with c.within(rot(a), (np.sin(a) * 0.19, 0.985, np.cos(a) * 0.17)):
            for i in range(3):
                c.block((0, 0.03 - 0.06 * i, 0.012 * i), (0.05, 0.036, 0.012), 0.003, rot(0, -0.35), edge=0.01)
    c.hoop((0, 1.52, 0.0), 0.095, 0.022, 0.008)
    for i in range(22):
        a = i / 22 * 2 * np.pi
        c.ball((0.115 * np.sin(a), 1.565 + 0.006 * (i % 2), 0.115 * np.cos(a) + 0.01), (0.022, 0.018, 0.022), 0.008)
    p.arm("R", None, ((0, -1, 0.1), (-0.1, 0.1, 1)), 1.0, armour=True).arm("L", None, None, 1.0, armour=True)
    # The sash from the right shoulder to the left hip, knotted, its end behind.
    for i in range(3):
        c.line([(-0.17, 1.5 - 0.02 * i, 0.05), (-0.09, 1.4 - 0.03 * i, 0.17), (0.05, 1.23 - 0.03 * i, 0.19), (0.17, 1.08 - 0.02 * i, 0.12), (0.2, 1.05, -0.02)], 0.02, 0.012, 6)
    c.ball((0.2, 1.05, -0.04), 0.045, 0.02).line([(0.2, 1.03, -0.06), (0.25, 0.85, -0.13), (0.22, 0.66, -0.1)], [0.034, 0.045, 0.02], 0.012, 5)
    # The sword, pushed back under his hand.
    sword(c, V(0.26, 1.03, 0.16), V(0.4, 0.62, -0.64))
    # Under his right foot a fallen standard, its crescent, a helmet and a shield.
    c.limb(V(-0.42, 0.05, 0.42), V(0.42, 0.09, -0.26), 0.02, 0.02, 0.004)
    for i in range(6):
        t = i / 5
        c.line([(-0.36 + 0.5 * t, 0.07, 0.36 - 0.42 * t), (-0.3 + 0.46 * t, 0.12 + 0.02 * (i % 2), 0.44 - 0.34 * t), (-0.18 + 0.44 * t, 0.04, 0.52 - 0.3 * t)], [0.034, 0.05, 0.02], 0.02, 5)
    c.ball((-0.2, 0.09, 0.16), (0.1, 0.075, 0.13), 0.02).hoop((-0.42, 0.13, 0.2), 0.08, 0.018, 0.006, rot(0.5, 1.2))
    c.ball((0.3, 0.1, 0.24), (0.12, 0.1, 0.13), 0.01).hoop((0.3, 0.05, 0.24), 0.13, 0.016, 0.006)
    return p.face(-0.12, 0.0, beard=1, moustache=True, hair="short", seed=31).c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away.
FIGURES = {
    "colon": (columbus, 1.34, (32000, 8000, 1500)), "herald": (herald, 0.86, (12000, 3000, 500)),
    "isabel": (scene, 1.12, (26000, 6000, 1000)), "caravel": (ship, 1.12, (22000, 7000, 2000)),
    "bazan": (bazan, 1.42, (32000, 8000, 1500)),
}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "colon.bin.gz")
