"""What stands on the towers of the Banco de Bilbao and hangs on its front, shaped by formulas: two horses of a team of four, a chariot, its driver with a wreath; two who sit at the corners of the towers, one with a wheel of iron, one with the staff of trade; a shield under a roll, with a swag of leaves.
None of them follows the sculptures on the house, which are works of the twentieth century: the team, the chariot and the driver are an invention of their own, and everybody is clothed.

  uv run --with numpy,scipy,scikit-image,fast-simplification,pillow,zopfli python tools/figures/bilbao.py        all, into public/models/bilbao.bin.gz
  ... python tools/figures/bilbao.py look corcel_a [carro ...]                                                   pictures of them, into shots/
"""
import sys

import numpy as np

import oriente
from clay import Clay, along, rot
from espana import Person, TURN, V, bodice, bun, over, seated, skirt, steed, tail


def harness(c, neck, poll):
    """A mane cut upright like a brush, a breast band with studs, a girth, a small saddle with a ring, the reins that go back to the hand."""
    neck, poll = V(*neck), V(*poll)
    crest = along([neck + (0, 0.16, -0.16), neck * 0.62 + poll * 0.38 + (0, 0.15, -0.07), neck * 0.25 + poll * 0.75 + (0, 0.115, -0.04), poll + (0, 0.1, 0.01), poll + (0, 0.07, 0.09)], 5)
    for i, p in enumerate(crest):
        high = 0.085 + 0.075 * np.sin(np.pi * (i + 1) / len(crest)) + 0.012 * (i % 2)
        way = V(0, 0.84, -0.54) if i < len(crest) - 6 else V(0, 0.95, 0.3)
        c.line([p - way * 0.05, p + way * high * 0.6, p + way * high], [0.042, 0.034, 0.019], 0.014, 1)
    # Well fed: flank and belly are round, the neck is strong, the haunches are full.
    c.ball((0, 1.1, -0.1), (0.287, 0.315, 0.56), 0.06).ball((0, 1.02, -0.3), (0.25, 0.25, 0.42), 0.08)
    c.line([neck + (0, -0.1, 0.05), neck * 0.6 + poll * 0.4 + (0, 0, 0.03), poll + (0, -0.06, 0.01)], [0.235, 0.175, 0.12], 0.06, 6)
    for s in (-1, 1):
        c.line([(0.25 * s, 1.3, 0.16), (0.3 * s, 1.16, 0.42), (0.2 * s, 1.09, 0.68), (0, 1.07, 0.755)], 0.028, 0.006, 6)
        for t in range(4):
            a = along([(0.25 * s, 1.3, 0.16), (0.3 * s, 1.16, 0.42), (0.2 * s, 1.09, 0.68), (0, 1.07, 0.755)], 6)[3 + t * 4]
            c.ball(a + V(0.02 * s, 0, 0.014), 0.021, 0.004)
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.285) ** 2 + ((y - 1.1) / 0.31) ** 2) - 1) * 0.285 - 0.016, np.abs(z - 0.13) - 0.045) * 0.8, (-0.36, 0.72, 0.06), (0.36, 1.47, 0.22), 0.004)
    c.put(lambda x, y, z: np.maximum(np.abs(np.sqrt((x / 0.29) ** 2 + ((y - 1.1) / 0.325) ** 2) - 1) * 0.29 - 0.022, np.maximum(np.abs(z - 0.13) - 0.13, 1.22 - y)) * 0.8, (-0.36, 1.18, -0.05), (0.36, 1.5, 0.3), 0.01)
    c.hoop((0, 1.475, 0.13), 0.04, 0.012, 0.006, rot(0, np.pi / 2))


def corcel_a():
    """It steps out, its right foreleg drawn high, its head held up and to the left."""
    c = Clay((-0.56, -0.04, -1.24), (0.6, 2.3, 1.36), 0.0135)
    neck, poll = (0, 1.25, 0.49), (0.02, 1.88, 0.74)
    steed(c, [
        (-1, True, [(1.0, 0.5), (1.02, 0.94), (0.7, 0.9), (0.57, 0.78)]), (1, True, [(0.98, 0.5), (0.58, 0.45), (0.2, 0.37), (0.05, 0.43)]),
        (-1, False, [(0.98, -0.62), (0.58, -0.84), (0.2, -0.88), (0.05, -0.82)]), (1, False, [(0.98, -0.6), (0.6, -0.6), (0.2, -0.42), (0.05, -0.36)])],
        (neck, poll, (0.07, 1.85, 0.9), (0.14, 1.5, 1.1)), (0.13, 0.03, 0.03), mane=False)
    tail(c, 1.24, 0.98, 3, -0.92)
    for s in (-1, 1):
        c.ball((0.14 * s, 0.98, -0.66), (0.155, 0.27, 0.24), 0.08, rot(0, -0.25))
    harness(c, neck, poll)
    return c


def corcel_b():
    """It rises from its haunches, both forelegs off the ground, its chin drawn in."""
    c = Clay((-0.56, -0.04, -1.3), (0.56, 2.86, 1.34), 0.0135)
    lean, pivot = rot(0, -0.46), V(0, 1.0, -0.6)
    # Where a place over the ground lies for somebody who leans back with it.
    lay = lambda y, z: tuple((lean.T @ (V(0, y, z) - V(0, 0, -0.06) - pivot) + pivot)[1:])
    with c.within(lean, V(0, 0, -0.06) + pivot - lean @ pivot):
        neck, poll = (0, 1.25, 0.49), (-0.02, 1.84, 0.66)
        steed(c, [
            (-1, True, [(0.98, 0.5), (0.86, 0.94), (0.52, 0.9), (0.42, 0.77)]), (1, True, [(0.98, 0.5), (1.04, 0.93), (0.74, 1.02), (0.62, 0.92)]),
            (-1, False, [(0.98, -0.62), lay(0.52, -0.9), lay(0.19, -0.76), lay(0.05, -0.68)]), (1, False, [(0.98, -0.6), lay(0.55, -0.72), lay(0.2, -0.52), lay(0.05, -0.44)])],
            (neck, poll, (-0.05, 1.83, 0.84), (-0.1, 1.44, 0.93)), (0.13, 0.03, 0.0), mane=False)
        for s in (-1, 1):
            c.ball((0.14 * s, 1.0, -0.64), (0.155, 0.27, 0.24), 0.08)
        harness(c, neck, poll)
    tail(c, 1.06, 0.92, 7, -1.02)
    return c


def carro():
    """The chariot: a hull that curves up to a high front, a rolled rim, rays of a sun on its sides, two wheels of eight spokes, a pole with the head of a ram under the yoke. Its floor lies 1.15 high, the horses go before it at +z."""
    c = Clay((-0.94, -0.05, -0.98), (0.94, 2.2, 1.92), 0.0135)
    far = lambda z: 0.52 * np.sqrt(np.clip(1 - (np.clip(z - 0.02, 0, None) / 0.6) ** 2, 0, 1))
    rim = lambda z: 1.42 + 0.5 * np.clip((z + 0.62) / 1.24, 0, 1) ** 1.5

    def hull(x, y, z):
        u, v = x / 0.52, np.clip(z - 0.02, 0, None) / 0.6
        d = (np.sqrt(u * u + v * v) - 1) * 0.52 - 0.05 * np.clip((1.3 - y) / 0.5, 0, 1) * -1
        low = 0.84 + 0.1 * np.abs(z) ** 2
        return np.maximum(np.maximum(np.abs(d) - 0.03, np.maximum(y - rim(z), low - y)), -0.62 - z) * 0.8
    c.put(hull, (-0.6, 0.8, -0.64), (0.6, 2.0, 0.7), 0.004)
    c.put(lambda x, y, z: np.maximum(np.maximum(np.sqrt((x / 0.5) ** 2 + (np.clip(z - 0.02, 0, None) / 0.58) ** 2) - 1, 0) * 0.5 + np.abs(y - 1.0) - 0.14, -0.66 - z) * 0.8, (-0.55, 0.82, -0.66), (0.55, 1.18, 0.64), 0.01)
    # The rim, rolled outward, ends in scrolls at the back; a row of studs under it, a band of waves at the floor.
    for s in (-1, 1):
        edge = [(0.52 * s, rim(-0.62), -0.6), (0.53 * s, rim(-0.3), -0.3), (0.53 * s, rim(0.02), 0.02), *[(np.cos(a) * 0.53 * s, rim(0.02 + np.sin(a) * 0.61), 0.02 + np.sin(a) * 0.61) for a in np.linspace(0.35, np.pi / 2, 5)]]
        c.line(edge, 0.042, 0.008, 5)
        c.line([(0.52 * s, rim(-0.62), -0.6), (0.53 * s, rim(-0.62) + 0.05, -0.72), (0.53 * s, rim(-0.62) - 0.04, -0.8), (0.53 * s, rim(-0.62) - 0.13, -0.72), (0.53 * s, rim(-0.62) - 0.07, -0.67)], [0.042, 0.045, 0.042, 0.036, 0.03], 0.006, 5)
        for i, q in enumerate(along(edge, 3)):
            c.ball(q + V(0.018 * s * abs(q[0]) / 0.53, -0.11, 0.03 * (q[2] > 0.3)), 0.024, 0.004)
        c.line([(x, 1.0, z) for x, _, z in edge], 0.05, 0.006, 5)
        # The sun on its side.
        with c.within(rot(np.pi / 2 * s), (0.55 * s, 1.25, -0.12)):
            c.ball((0, 0, 0), (0.08, 0.08, 0.05), 0.006).hoop((0, 0, 0.01), 0.105, 0.013, 0.004, rot(0, np.pi / 2))
            for k in range(12):
                a = k / 12 * TURN
                long = 0.22 if k % 2 else 0.18
                c.line([(np.cos(a) * 0.12, np.sin(a) * 0.12, 0.005), (np.cos(a) * long, np.sin(a) * long, 0.0)], [0.022, 0.008], 0.005, 1)
    # A shield with a star on the front.
    with c.within(rot(0, -0.06), (0, 1.5, 0.64)):
        c.ball((0, 0, 0), (0.2, 0.25, 0.05), 0.008).hoop((0, 0, 0.022), 0.16, 0.014, 0.004, rot(0, np.pi / 2))
        for k in range(8):
            a = k / 8 * TURN
            c.line([(0, 0, 0.05), (np.sin(a) * 0.15, np.cos(a) * 0.15, 0.035)], [0.03, 0.008], 0.004, 1)
    # Axle and wheels.
    c.limb((-0.8, 0.66, -0.14), (0.8, 0.66, -0.14), 0.05, 0.05, 0.01).line([(0, 0.9, -0.14), (0, 0.66, -0.14)], [0.16, 0.08], 0.03, 1)
    for s in (-1, 1):
        c.line([(0.34 * s, 0.94, -0.14), (0.36 * s, 0.66, -0.14)], [0.09, 0.07], 0.02, 1)
        with c.within(rot(np.pi / 2 * s), (0.72 * s, 0.66, -0.14)):
            c.put(lambda x, y, z: over(np.abs(np.hypot(x, y) - 0.6) - 0.055, np.abs(z) - 0.06, 0.012) * 0.85, (-0.66, -0.66, -0.07), (0.66, 0.66, 0.07), 0.004)
            c.hoop((0, 0, 0.055), 0.6, 0.016, 0.004, rot(0, np.pi / 2))
            for k in range(8):
                a = k / 8 * TURN + 0.2
                o = V(np.cos(a), np.sin(a), 0)
                c.line([o * 0.08, o * 0.22, o * 0.4, o * 0.56], [0.045, 0.032, 0.042, 0.05], 0.01, 4).ball(o * 0.3, (0.047, 0.047, 0.047), 0.006)
            c.limb((0, 0, -0.1), (0, 0, 0.1), 0.115, 0.1, 0.008).limb((0, 0, 0.1), (0, 0, 0.17), 0.065, 0.045, 0.008).hoop((0, 0, 0.07), 0.11, 0.018, 0.004, rot(0, np.pi / 2))
    # The pole rises between the two middle horses, a yoke across it.
    c.line([(0, 0.84, 0.3), (0, 0.82, 0.8), (0, 0.96, 1.3), (0, 1.3, 1.66), (0, 1.5, 1.74)], [0.07, 0.062, 0.058, 0.055, 0.05], 0.02, 6)
    c.line([(-0.8, 1.44, 1.58), (-0.42, 1.52, 1.6), (0, 1.4, 1.7), (0.42, 1.52, 1.6), (0.8, 1.44, 1.58)], [0.036, 0.046, 0.05, 0.046, 0.036], 0.012, 6)
    c.ball((0, 1.54, 1.78), (0.065, 0.06, 0.1), 0.02).ball((0, 1.51, 1.86), (0.042, 0.04, 0.045), 0.02)
    for s in (-1, 1):
        c.line([(0.04 * s, 1.58, 1.76), (0.12 * s, 1.6, 1.72), (0.15 * s, 1.52, 1.74), (0.11 * s, 1.47, 1.79), (0.085 * s, 1.5, 1.82)], [0.032, 0.034, 0.03, 0.022, 0.01], 0.006, 5)
    return c


def auriga():
    """Drives standing: a long dress girt high under the breast, a cloak that the ride blows back, the reins in the left hand, a wreath held up in the right. 1.9 tall, its feet at 0."""
    p = Person(low=(-0.66, -0.05, -1.14), high=(0.62, 2.36, 0.7), cell=0.0108, kneeR=(-0.12, 0.52, 0.1), footR=(-0.14, 0.08, 0.06), kneeL=(0.13, 0.52, -0.02), footL=(0.15, 0.075, -0.14),
               elbowR=(-0.36, 1.62, 0.1), handR=(-0.4, 1.9, 0.2), shoulderR=(-0.2, 1.47, 0.01), elbowL=(0.29, 1.2, 0.12), handL=(0.16, 1.18, 0.38), head=(0.0, 1.67, 0.04))
    c = p.c
    p.body(full=0.96).leg("R").leg("L")
    p.robe(1.45, 0.07, ((0, 0.16), (0.18, 0.178), (0.3, 0.15), (0.5, 0.19), (1, 0.26)), ((0, 0.11), (0.18, 0.135), (0.3, 0.12), (0.5, 0.16), (1, 0.25)), 9, 17, (0.0, 0.014, 0.012, 0.035, 0.05), sway=(0, -0.05))
    c.hoop((0, 1.2, 0.01), 0.148, 0.018, 0.008, oval=0.84).hoop((0, 1.165, 0.01), 0.15, 0.013, 0.008, oval=0.84)
    for s in (-1, 1):
        c.ball(p.j["chest"] + (0.08 * s, 0.03, 0.085), (0.07, 0.066, 0.06), 0.045)
        c.line([(0.17 * s, 1.47, 0.03), (0.09 * s, 1.36, 0.14), (0.0, 1.2, 0.14)], 0.013, 0.01, 5)
    p.cloak(1.47, 0.42, ((0, 1.9), (0.12, 1.5), (0.5, 1.05), (1, 0.8)), seed=11, amp=0.075, blow=(0.1, -0.66))
    c.line([(-0.2, 1.47, 0.05), (-0.06, 1.42, 0.13), (0.1, 1.44, 0.12), (0.2, 1.48, 0.03)], [0.03, 0.03, 0.03, 0.028], 0.014, 6).ball((-0.17, 1.45, 0.09), (0.04, 0.04, 0.022), 0.006)
    p.arm("R", None, None, 0.95).arm("L", None, None, 0.95)
    # Reins that run forward and down; the wreath: leaves in pairs round a ring.
    for s in (-1, 0, 1):
        c.line([(0.16, 1.18, 0.4), (0.12 + 0.05 * s, 1.08, 0.5), (0.08 + 0.13 * s, 1.0, 0.64)], 0.012, 0.004, 5)
        c.line([(0.16, 1.16, 0.38), (0.19 + 0.02 * s, 1.0, 0.34 + 0.02 * s), (0.17 + 0.03 * s, 0.84, 0.36)], [0.013, 0.014, 0.01], 0.004, 5)
    with c.within(rot(0.15), (-0.42, 2.1, 0.22)):
        c.hoop((0, 0, 0), 0.165, 0.018, 0.006, rot(0, np.pi / 2))
        for i in range(22):
            a = (i + 0.5) / 22 * TURN
            o, t = V(np.sin(a), np.cos(a), 0), V(np.cos(a), -np.sin(a), 0) * (1 if a < np.pi else -1)
            for d, z in ((0.032, 0.014), (-0.028, -0.01)):
                q = o * (0.165 + d)
                c.line([q - t * 0.03, q + V(0, 0, z), q + t * -0.045 + o * d * 0.7], [0.012, 0.02, 0.006], 0.004, 3)
    p.face(0.06, 0.05, hair=None, seed=17)
    bun(p, 0.06, 0.05)
    with c.within(rot(0.06, 0.05), p.j["head"]):
        c.hoop((0, 0.07, -0.005), 0.098, 0.013, 0.006, rot(0, -0.25), oval=1.1)
    # What it stands on.
    c.block((0, 0.0, -0.02), (0.3, 0.035, 0.28), 0.01)
    return c


def wrap(p, seed, shoulder=1):
    """A mantle over one shoulder that lies across the lap."""
    s, c = shoulder, p.c
    for i in range(4):
        d = 0.045 * i
        c.line([(0.17 * s + 0.02 * s * i, 1.08 - 0.01 * i, -0.06), (0.2 * s - d * s, 1.05 - 0.02 * i, 0.1), (0.05 * s - d * s, 0.84 - 0.02 * i, 0.16), (-0.16 * s, 0.7 - 0.03 * i, 0.13 + 0.02 * i)], [0.026, 0.034, 0.034, 0.024], 0.012, 5)
    p.cloak(1.08, 0.1, ((0, 1.6), (0.3, 1.3), (1, 1.2)), seed, 0.25 * s, amp=0.05)


def oficio_a():
    """Sits on a block with a hand on a toothed wheel, a hammer across the knees: what is made."""
    p = seated(kneeR=(-0.17, 0.56, 0.42), footR=(-0.2, 0.08, 0.34), kneeL=(0.16, 0.55, 0.46), footL=(0.16, 0.08, 0.54), elbowR=(-0.38, 0.84, 0.06), handR=(-0.46, 0.66, 0.26), elbowL=(0.31, 0.8, 0.08), handL=(0.1, 0.66, 0.36), head=(-0.02, 1.27, 0.04), low=(-0.86, -0.06, -0.46), high=(0.66, 1.62, 0.86), cell=0.0096)
    c = p.c
    p.body(full=1.02)
    skirt(p, seed=21, full=1.06, many=15)
    p.robe(1.07, 0.6, ((0, 0.17), (0.4, 0.172), (0.75, 0.155), (1, 0.2)), ((0, 0.115), (0.4, 0.135), (0.75, 0.125), (1, 0.17)), 21, 13, (0.0, 0.01, 0.016, 0.024))
    wrap(p, 22)
    p.arm("R", 0.7).arm("L", 0.7)
    with c.within(rot(0.35, 0.0), (-0.55, 0.33, 0.28)):
        c.put(lambda x, y, z: np.maximum(np.abs(np.hypot(x, y) - 0.245 - 0.022 * np.clip(np.cos(np.arctan2(y, x) * 14) * 3, -1, 1)) - 0.05, np.abs(z) - 0.05) * 0.7, (-0.34, -0.34, -0.06), (0.34, 0.34, 0.06), 0.004)
        for k in range(6):
            a = k / 6 * TURN
            c.limb((0, 0, 0), (np.cos(a) * 0.22, np.sin(a) * 0.22, 0), 0.032, 0.026, 0.008)
        c.limb((0, 0, -0.06), (0, 0, 0.07), 0.07, 0.065, 0.005)
    c.limb((-0.16, 0.7, 0.44), (0.26, 0.7, 0.34), 0.018, 0.018, 0.004).block((0.3, 0.7, 0.33), (0.045, 0.085, 0.045), 0.006, rot(0.25))
    c.block((0, 0.26, -0.14), (0.33, 0.27, 0.22), 0.02)
    p.face(0.3, 0.1, beard=1, moustache=True, hair="short", seed=23)
    return c


def oficio_b():
    """Sits on a block with the winged staff of trade in one hand, a coffer on her knees: what is bought and sold."""
    p = seated(kneeR=(-0.16, 0.55, 0.46), footR=(-0.16, 0.08, 0.53), kneeL=(0.17, 0.56, 0.42), footL=(0.2, 0.08, 0.34), elbowL=(0.38, 0.86, 0.06), handL=(0.44, 0.78, 0.3), elbowR=(-0.3, 0.8, 0.1), handR=(-0.1, 0.74, 0.32), head=(0.02, 1.27, 0.04), low=(-0.66, -0.06, -0.46), high=(0.8, 1.72, 0.86), cell=0.0096)
    c = p.c
    p.body(full=0.96)
    skirt(p, seed=25, full=1.1, many=15)
    bodice(p, 26, neck=1.05)
    wrap(p, 27, -1)
    p.arm("R", 0.9).arm("L", 0.9)
    c.limb((0.46, 0.05, 0.36), (0.45, 1.44, 0.28), 0.016, 0.016, 0.004).ball((0.45, 1.47, 0.28), 0.035, 0.006)
    for s in (-1, 1):
        c.line([(0.45 + 0.02 * s, 0.92, 0.32), (0.45 + 0.075 * s, 1.0, 0.31), (0.45 - 0.03 * s, 1.1, 0.33 - 0.03 * s), (0.45 + 0.07 * s, 1.21, 0.29), (0.45 + 0.01 * s, 1.3, 0.3)], [0.008, 0.016, 0.018, 0.016, 0.012], 0.005, 5)
        for i in range(4):
            c.line([(0.45 + 0.02 * s, 1.37 + 0.012 * i, 0.28), (0.45 + 0.1 * s, 1.42 + 0.03 * i, 0.27), (0.45 + (0.21 - 0.03 * i) * s, 1.4 + 0.055 * i, 0.26)], [0.014, 0.018, 0.006], 0.005, 4)
    c.block((-0.06, 0.7, 0.38), (0.12, 0.055, 0.08), 0.006, rot(0.1)).line([(-0.18, 0.755, 0.38), (-0.06, 0.8, 0.38), (0.06, 0.755, 0.38)], 0.05, 0.02, 4)
    c.block((0, 0.26, -0.14), (0.33, 0.27, 0.22), 0.02)
    p.face(-0.28, 0.1, hair=None, seed=29)
    return bun(p, -0.28, 0.1).c


def cartela():
    """A shield that hangs from a fluted roll: a plain field in a rim of beads, scrolls at its shoulders, a shell above and below, a swag of leaves with two tassels. 1.24 wide, 2.05 high; its middle at 0, the wall behind it at z 0."""
    c = Clay((-0.68, -1.12, -0.06), (0.68, 1.1, 0.52), 0.0112)
    half = lambda y: 0.33 - 0.33 * np.clip((-0.05 - y) / 0.62, 0, 1) ** 2.2
    plate = lambda x, y, grow=0.0: np.maximum(np.abs(x) - half(y) - grow, np.maximum(y - 0.5 - grow, -0.68 - grow - y))
    c.put(lambda x, y, z: np.maximum(plate(x, y, 0.06), z - 0.16 + 0.5 * x * x) * 0.75, (-0.42, -0.78, -0.06), (0.42, 0.6, 0.2), 0.01)
    c.put(lambda x, y, z: np.maximum(plate(x, y), np.abs(z - 0.17 - 0.12 * (1 - (x / 0.36) ** 2) * np.clip(1 - (y / 0.9) ** 2, 0, 1)) - 0.045) * 0.7, (-0.36, -0.72, 0.0), (0.36, 0.54, 0.34), 0.006)
    rim = [(0, -0.72), (0.2, -0.56), (0.31, -0.3), (0.35, 0.05), (0.36, 0.34), (0.3, 0.5), (0.14, 0.53), (0, 0.5)]
    for s in (-1, 1):
        edge = [(x * s, y, 0.2 - 0.35 * x * x) for x, y in rim]
        c.line(edge, 0.036, 0.006, 5)
        for q in along(edge, 4)[2:-3]:
            x, y = q[0] * 0.82, q[1] * 0.86 + 0.01
            c.ball((x, y, 0.218 + 0.12 * (1 - (x / 0.36) ** 2) * (1 - (y / 0.9) ** 2)), 0.02, 0.004)
        # Scrolls at the shoulders and the hips.
        c.line([(0.3 * s, 0.2, 0.12), (0.47 * s, 0.24, 0.16), (0.53 * s, 0.4, 0.16), (0.43 * s, 0.5, 0.17), (0.37 * s, 0.41, 0.19), (0.43 * s, 0.37, 0.2)], [0.03, 0.05, 0.055, 0.05, 0.04, 0.03], 0.01, 5)
        c.line([(0.33 * s, 0.12, 0.12), (0.47 * s, 0.02, 0.15), (0.5 * s, -0.14, 0.15), (0.41 * s, -0.2, 0.17), (0.38 * s, -0.12, 0.19)], [0.03, 0.046, 0.046, 0.04, 0.028], 0.01, 5)
        # A flower, and the tassel under it; the swag from one to the other.
        for k in range(6):
            a = k / 6 * TURN
            c.ball((0.55 * s + np.cos(a) * 0.05, -0.16 + np.sin(a) * 0.05, 0.16), (0.035, 0.035, 0.03), 0.006)
        c.ball((0.55 * s, -0.16, 0.19), 0.028, 0.004).line([(0.57 * s, -0.24, 0.12), (0.57 * s, -0.5, 0.12)], [0.035, 0.05], 0.01, 1).line([(0.57 * s, -0.5, 0.12), (0.57 * s, -0.66, 0.12)], [0.06, 0.02], 0.006, 1).hoop((0.57 * s, -0.46, 0.12), 0.05, 0.014, 0.004)
        swag = along([(0.53 * s, -0.24, 0.15), (0.42 * s, -0.52, 0.2), (0.22 * s, -0.72, 0.23), (0, -0.8, 0.24)], 4)
        for i, (a, b) in enumerate(zip(swag[:-1], swag[1:])):
            t = (b - a) / np.linalg.norm(b - a)
            o = V(-t[1], t[0], 0)
            for d in (-1, 0, 1):
                c.line([a + o * 0.03 * d, a + o * 0.075 * d + t * 0.03 + V(0, 0, 0.03 - 0.02 * abs(d)), a + o * 0.085 * d + t * 0.1], [0.025, 0.034, 0.008], 0.008, 3)
        # The roll's two ends.
        c.limb((0.3 * s, 0.84, 0.3), (0.42 * s, 0.84, 0.3), 0.115, 0.105, 0.004).limb((0.42 * s, 0.84, 0.3), (0.47 * s, 0.84, 0.3), 0.075, 0.075, 0.004).limb((0.47 * s, 0.84, 0.3), (0.58 * s, 0.84, 0.3), 0.085, 0.012, 0.006)
    c.put(lambda x, y, z: (np.hypot(y - 0.84, z - 0.3) - 0.125 + 0.05 * x * x - 0.012 * np.abs(np.cos(x * 26))) * 0.85, (-0.32, 0.68, 0.14), (0.32, 1.0, 0.46), 0.006)
    c.put(lambda x, y, z: np.maximum(np.abs(x) - 0.3, np.maximum(np.abs(y - 0.84) - 0.2, np.abs(z - 0.1) - 0.16)) * 0.8, (-0.32, 0.6, -0.06), (0.32, 1.06, 0.28), 0.01)
    # An acanthus leaf over the roll, shells above and below the field.
    for d in (-1, 0, 1):
        c.line([(0.03 * d, 1.0, 0.24), (0.05 * d, 0.97, 0.4), (0.075 * d, 0.84, 0.46), (0.06 * d, 0.7, 0.42), (0.02 * d, 0.6, 0.36)], [0.03, 0.045, 0.05, 0.04, 0.012], 0.01, 5)
    for a in np.linspace(-1.3, 1.3, 9):
        o = V(np.sin(a), -np.cos(a), 0)
        c.line([V(0, -0.72, 0.2) + o * 0.04, V(0, -0.72, 0.26) + o * 0.16, V(0, -0.72, 0.18) + o * 0.29], [0.02, 0.036, 0.044], 0.006, 4)
        o = V(np.sin(a), np.cos(a), 0)
        c.line([V(0, 0.42, 0.24) + o * 0.04, V(0, 0.42, 0.3) + o * 0.1, V(0, 0.42, 0.26) + o * 0.2], [0.02, 0.028, 0.034], 0.006, 4)
    c.ball((0, 0.42, 0.3), 0.04, 0.008).ball((0, -0.72, 0.27), 0.04, 0.008)
    return c


# Name: how it is shaped, how much larger than life, triangles close by, further off and far away. Nobody comes nearer to the team than thirty-five metres.
FIGURES = {"corcel_a": (corcel_a, 1.9, (13000, 4200, 900)), "corcel_b": (corcel_b, 1.76, (13000, 4200, 900)), "carro": (carro, 2.25, (14000, 6400, 3100)), "auriga": (auriga, 2.05, (12000, 4000, 900)),
           "oficio_a": (oficio_a, 1.72, (11000, 3600, 800)), "oficio_b": (oficio_b, 1.72, (11000, 3600, 800)), "cartela": (cartela, 1.0, (13000, 4000, 1400))}

if __name__ == "__main__":
    if sys.argv[1:2] == ["look"]:
        oriente.look(sys.argv[2:], FIGURES)
    else:
        oriente.save(FIGURES, "bilbao.bin.gz")
