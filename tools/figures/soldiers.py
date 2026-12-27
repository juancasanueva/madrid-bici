"""The two monuments in the gardens beside the Plaza de Oriente: a soldier of 1909 with a flag and a woman behind him, the fight at their feet; an officer's bust and the soldier who reaches up to it."""
import numpy as np

from clay import Clay, rot
from person import TURN, Person, folds


def cropped(c, head, turn, high=0.0):
    """Hair cut short, brushed to one side; high: how far it stands up over the brow."""
    with c.within(turn, head):
        def hair(x, y, z):
            d = np.sqrt((x / 0.087) ** 2 + ((y - 0.03) / (0.1 + high)) ** 2 + ((z + 0.014) / 0.106) ** 2) - 1
            low = np.where(z > 0.02, 0.07 + 0.25 * np.clip(0.05 - np.abs(x), 0, 1), -0.075 + 0.4 * np.clip(z + 0.05, 0, 1))
            comb = 0.0035 * np.abs(np.sin((x * 0.6 + z * 0.35 + 0.25 * y) * 210 + 2 * np.sin(y * 30)))
            return np.maximum(d * 0.09 - comb, low - y) * 0.8
        c.put(hair, (-0.11, -0.09, -0.14), (0.11, 0.15 + high, 0.11), 0.006)


def soldier(reaching=False):
    """In a long coat turned back at the front, a rolled blanket over one shoulder, a stiff cap. Steps forward, or reaches up."""
    if reaching:
        p = Person(high=(0.62, 2.35, 0.56), weight=-1, elbowR=(-0.34, 1.18, 0.0), handR=(-0.4, 0.95, 0.12), shoulderL=(0.18, 1.5, 0.02), elbowL=(0.24, 1.74, 0.1), handL=(0.2, 2.02, 0.16), kneeL=(0.15, 0.62, 0.2), footL=(0.17, 0.28, 0.1), head=(0.01, 1.67, 0.02))
    else:
        p = Person(weight=-1, elbowR=(-0.37, 1.2, 0.03), handR=(-0.32, 1.33, 0.27), elbowL=(0.36, 1.19, -0.05), handL=(0.44, 0.95, 0.03), kneeL=(0.13, 0.54, 0.19), footL=(0.15, 0.085, 0.17), kneeR=(-0.11, 0.5, -0.03), footR=(-0.14, 0.085, -0.17), head=(0, 1.66, 0.03))
    c = p.c
    p.body(full=1.06)
    p.robe(1.45, 0.5, ((0, 0.18), (0.34, 0.172), (0.42, 0.178), (1, 0.265)), ((0, 0.135), (0.34, 0.132), (0.42, 0.14), (1, 0.225)), 17, 15, (0.0, 0.008, 0.028, 0.045, 0.05), k=0.02)
    # The coat is open below the belt, its corners buttoned back.
    c.cut(lambda x, y, z: np.maximum(np.abs(x - 0.01) - (1.02 - y) * 0.42, np.maximum(0.02 - z, y - 1.0)) * 0.7, (-0.26, 0.44, 0.0), (0.26, 1.0, 0.36), 0.015)
    for s in (-1, 1):
        c.line([(0.02 * s, 1.0, 0.135), (0.13 * s, 0.76, 0.17), (0.215 * s, 0.53, 0.14)], [0.018, 0.022, 0.026], 0.014)
    # Trousers in leggings, heavy shoes.
    for s in ("R", "L"):
        p.leg(s, 0.12, thick=1.18)
        k, f = p.j["knee" + s], p.j["foot" + s]
        for t in np.linspace(0.18, 0.86, 7):
            c.hoop(k * (1 - t) + f * t, 0.071 - 0.02 * t, 0.007, 0.006, rot(0, 0.12 * (-1) ** int(t * 9)))
        hip = p.j["hip" + s]
        for t in (0.45, 0.6, 0.75):
            q = hip * (1 - t) + k * t
            c.limb(q + (-0.05, 0.02, 0.08), q + (0.06, -0.03, 0.075), 0.014, 0.012, 0.02)
    # Belt, its plate and pouches; the straps behind.
    c.hoop((0.0, 1.075, 0.0), 0.168, 0.018, 0.005, oval=0.82).block((0, 1.075, 0.152), (0.032, 0.026, 0.012), 0.004)
    for s in (-1, 1):
        c.block((0.088 * s, 1.07, 0.146), (0.042, 0.036, 0.026), 0.004, rot(0.42 * s)).line([(0.1 * s, 1.09, -0.13), (0.09 * s, 1.35, -0.14), (0.12 * s, 1.49, 0.0), (0.1 * s, 1.36, 0.125), (0.1 * s, 1.1, 0.14)], 0.013, 0.005)
    for y in (1.18, 1.27, 1.36):
        c.ball((0.005, y, 0.14), (0.011, 0.011, 0.012), 0.003)
    # The blanket, rolled, from one shoulder to the other hip.
    roll = np.array([(-0.13, 1.51, -0.06), (-0.135, 1.53, 0.04), (-0.07, 1.42, 0.145), (0.06, 1.26, 0.17), (0.17, 1.13, 0.1), (0.2, 1.09, -0.03), (0.1, 1.2, -0.16), (-0.04, 1.4, -0.16), (-0.12, 1.5, -0.08)])
    c.line(roll, 0.047, 0.008, 6)
    for a, b in zip(roll[1:6], roll[2:7]):
        for t in (0.0, 0.5):
            q = a * (1 - t) + b * t
            d = (b - a) / np.linalg.norm(b - a)
            c.hoop(q, 0.046, 0.0055, 0.004, np.stack([np.cross(d, (0.0, 0.3, 1)) / np.linalg.norm(np.cross(d, (0.0, 0.3, 1))), d, np.cross(np.cross(d, (0.0, 0.3, 1)) / np.linalg.norm(np.cross(d, (0.0, 0.3, 1))), d)], 1))
    p.arm("R", 0.74, None, 1.06).arm("L", 0.74, None if reaching else ((0.2, -0.1, 1), (0.15, -1, 0.1)), 1.06)
    h = p.j["handR"]
    if reaching:
        # His rifle, held by the barrel, its butt on the ground behind.
        c.limb(h + (0.0, 0.22, 0.05), h + (-0.05, -0.55, -0.08), 0.014, 0.022, 0.004).line([h + (-0.05, -0.55, -0.08), h + (-0.06, -0.72, -0.11), h + (-0.075, -0.9, -0.16)], [0.026, 0.026, 0.04], 0.006)
        c.block((0.17, 0.12, 0.1), (0.16, 0.12, 0.17), 0.01, edge=0.02).block((-0.1, -0.01, -0.02), (0.24, 0.03, 0.26), 0.01, edge=0.02)
    else:
        c.limb(h + (0.05, 0.02, 0.0), h + (-0.05, -0.0, 0.03), 0.014, 0.014, 0.004).limb(h + (0.05, 0.02, 0.0), h + (0.22, 0.07, -0.05), 0.014, 0.005, 0.004)
        p.base(0.34, 0.36, 4)
    yaw, pitch = (0.1, -0.35) if reaching else (-0.3, 0.02)
    p.face(yaw, pitch, moustache=True, hair=None, seed=12)
    cropped(c, p.j["head"], rot(yaw, pitch))
    # Cap: a stiff band that widens a little, a flat top, a peak and a strap under the chin.
    with c.within(rot(yaw, pitch), p.j["head"]):
        def cap(x, y, z):
            r = np.sqrt((x / 0.93) ** 2 + (z + 0.012) ** 2)
            t = np.clip((y - 0.062) / 0.115, 0, 1)
            return np.maximum(r - (0.1 + 0.006 * t), np.abs(y - 0.118 - 0.12 * (z + 0.1) * (y > 0.12)) - 0.056) * 0.8
        c.put(cap, (-0.13, 0.04, -0.14), (0.13, 0.22, 0.13), 0.004)
        c.hoop((0, 0.085, -0.012), 0.1, 0.0065, 0.003, oval=1.06).ball((0, 0.135, 0.094), (0.019, 0.022, 0.008), 0.003)
        c.put(lambda x, y, z: np.maximum(np.abs(y - 0.062 + 0.55 * (z - 0.08) + 2.2 * x * x) - 0.006, np.maximum(np.sqrt((x / 0.085) ** 2 + ((z - 0.075) / 0.075) ** 2) - 1, 0.07 - z) * 0.07), (-0.1, 0.0, 0.05), (0.1, 0.09, 0.16), 0.004)
        c.line([(-0.09, 0.05, 0.02), (-0.066, -0.06, 0.055), (0, -0.108, 0.07), (0.066, -0.06, 0.055), (0.09, 0.05, 0.02)], 0.007, 0.003)
    c.hoop(p.j["neck"] + (0, 0.02, 0.0), 0.072, 0.02, 0.008)
    return c


def glory():
    """Behind the soldier: a flag on its staff, falling like a tent to both sides, and the woman who gathers it up. The soldier's feet are the middle."""
    c = Clay((-1.35, -0.75, -1.35), (1.2, 2.95, 0.55), 0.0165)
    top, foot = np.array([0.12, 2.82, -0.52]), np.array([-0.02, -0.02, -0.42])
    c.limb(foot, top, 0.026, 0.02, 0.01).ball(top + (0, 0.05, 0), (0.03, 0.06, 0.03), 0.006)

    def cloth(x, y, z):
        t = np.clip((2.76 - y) / 2.8, 0, 1)
        u = x - (0.12 - 0.14 * t)
        a = u / np.maximum(t, 0.05)
        fold = np.abs(np.sin(a * 7.5 + 1.1 * np.sin(y * 1.8) + 0.6)) ** 0.8
        at = -0.5 + 0.1 * t + 0.3 * np.clip(a - 0.1, 0, 2) ** 2 * t - 0.1 * np.clip(-a, 0, 2) * t - (0.13 * t + 0.02) * fold + 0.05 * np.sin(y * 5 + a * 3) * t + 0.16 * np.clip((0.35 - y) / 0.4, 0, 1) ** 2
        left, right = -(0.03 + 1.0 * t ** 1.15), 0.03 + 0.86 * t ** 1.05
        return np.maximum(np.maximum(np.abs(z - at) - 0.035 - 0.05 * np.clip((0.2 - y) / 0.25, 0, 1), np.maximum(left + 0.03 * np.sin(y * 7) - u, u - right - 0.03 * np.sin(y * 6 + 1))), np.maximum(y - 2.76, -0.06 - y)) * 0.55
    c.put(cloth, (-1.2, -0.1, -1.0), (1.1, 2.8, 0.5), 0.03)
    # The woman, a step lower on his right, looks up to him.
    p = Person(weight=1, elbowR=(-0.3, 1.2, 0.08), handR=(-0.2, 1.16, 0.32), elbowL=(0.31, 1.25, 0.1), handL=(0.28, 1.3, 0.36), shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.43, 0), head=(0.0, 1.65, 0.035))
    p.c = c
    with c.within(rot(0.95, 0.06), (-0.86, -0.7, -0.88), 1.13):
        p.body(True, 0.92).leg("R").leg("L")
        for s in (-1, 1):
            c.ball(p.j["chest"] + (0.072 * s, -0.005, 0.1), (0.064, 0.064, 0.055), 0.03)
        p.robe(1.38, 0.02, ((0, 0.15), (0.24, 0.13), (0.36, 0.17), (1, 0.27)), ((0, 0.125), (0.24, 0.11), (0.36, 0.135), (1, 0.25)), 51, 19, (0.0, 0.015, 0.04, 0.055, 0.06), front=0.05)
        c.line([(-0.13, 1.17, 0.1), (0.0, 1.13, 0.14), (0.14, 1.16, 0.08)], 0.026, 0.02)
        p.arm("R", 0.3, ((0.5, 0.4, 0.4), (0.3, 0.3, 1)), 0.92).arm("L", 0.3, ((-0.3, 0.4, 0.4), (0.0, 0.4, 1)), 0.92)
        p.face(-0.1, -0.2, hair="curls", seed=8, size=0.96)
        c.ball(p.j["head"] + (0, 0.02, -0.11), (0.055, 0.05, 0.05), 0.02)
        # What she holds of the flag.
        c.line([(-0.24, 1.2, 0.36), (0.02, 1.08, 0.42), (0.27, 1.32, 0.38)], [0.05, 0.08, 0.05], 0.04).line([(0.0, 1.08, 0.42), (0.05, 0.8, 0.46), (0.02, 0.45, 0.44)], [0.07, 0.08, 0.05], 0.05)
    # The rock she stands on.
    c.put(lambda x, y, z: np.maximum(np.sqrt(((x + 0.86) / 0.44) ** 2 + ((z + 0.88) / 0.4) ** 2) - 1 - 0.1 * np.sin(x * 13) * np.sin(z * 11), y + 0.66 + 0.02 * np.sin(x * 17)) * 0.25, (-1.33, -0.75, -1.33), (-0.38, -0.6, -0.42), 0.02)
    return c


def rough(seed):
    """Hewn rock: how far it stands out."""
    r = np.random.default_rng(seed)
    waves = [(a, 3.2 * 1.75 ** i, r.uniform(0, 6), r.uniform(0, 6), 0.56 ** i) for i in range(4) for a in r.uniform(0, 3.1) + np.array([0.0, 1.1, 2.2])]

    def f(x, y):
        out = 0
        for a, k, p, q, high in waves:
            u, v = x * np.cos(a) + y * np.sin(a), y * np.cos(a) - x * np.sin(a)
            out = out + high * (1 - 2 * np.abs(np.sin(u * k * 0.5 + p + 0.8 * np.sin(v * k * 0.63 + q))))
        return out / 3
    return f


def fray(seed):
    """One side of the block: people who fight, mourn and flee, half in the rock. 3.3 metres wide below, 2.7 above, 1.55 high, leaning back."""
    c, r, rock = Clay((-1.78, -0.04, -0.5), (1.78, 1.72, 0.86), 0.0185), np.random.default_rng(seed), rough(seed)

    def body(x, y, z):
        half = 1.66 - 0.19 * y
        front = 0.08 - 0.21 * y + 0.13 * rock(x, y) + 0.12 * np.clip(0.22 - y, 0, 1) - 0.25 * np.clip(np.abs(x) - half + 0.25, 0, 1)
        return np.maximum(np.maximum(z - front, np.abs(x) - half - 0.05 * rock(y, x)), np.maximum(y - 1.58 - 0.05 * rock(x, z), -y)) * 0.6
    c.put(body, (-1.76, 0, -0.5), (1.76, 1.66, 0.5), 0.02)
    # Below people crouch and mourn, above they come out of the smoke.
    low = [(-1.28, "mourn"), (-0.55, "crouch"), (0.12, "lie"), (0.66, "mourn"), (1.25, "crouch")]
    high = [(-1.0, "strike"), (-0.3, "reach"), (0.42, "strike"), (1.02, "reach")]
    for row, many in ((0, high), (1, low)):
        for x, how in many:
            x += r.uniform(-0.08, 0.08)
            s = 1 if x < 0 else -1
            joints = dict(
                mourn=dict(elbowR=(-0.26, 1.18, 0.12), handR=(-0.07, 1.4, 0.2), elbowL=(0.25, 1.18, 0.12), handL=(0.08, 1.12, 0.22)),
                crouch=dict(elbowR=(-0.32, 1.2, 0.12), handR=(-0.2, 1.0, 0.33), elbowL=(0.3, 1.16, 0.12), handL=(0.2, 1.35, 0.3)),
                lie=dict(elbowR=(-0.36, 1.35, 0.05), handR=(-0.55, 1.2, 0.18), elbowL=(0.3, 1.2, 0.08), handL=(0.3, 0.95, 0.2)),
                strike=dict(elbowR=(-0.34, 1.52, 0.1), handR=(-0.3, 1.75, 0.2), elbowL=(0.32, 1.22, 0.12), handL=(0.3, 1.12, 0.35)),
                reach=dict(elbowR=(-0.33, 1.3, 0.15), handR=(-0.42, 1.42, 0.38), elbowL=(0.3, 1.28, 0.15), handL=(0.28, 1.45, 0.36)))[how]
            p = Person(**joints)
            p.c = c
            size = 0.8 + 0.05 * r.random()
            place = {"mourn": (x, -0.6, 0.0), "crouch": (x, -0.52, -0.06), "lie": (x - 0.2, 0.06, 0.26), "strike": (x, 0.0, 0.03), "reach": (x, -0.06, -0.3)}[how]
            turn = {"mourn": rot(0.35 * s, 0.42), "crouch": rot(0.7 * s, 0.5), "lie": rot(0.15, 0.1, 1.25), "strike": rot(0.8 * s, 0.12, 0.25 * s), "reach": rot(0.4 * s, 0.2, -0.3 * s)}[how]
            with c.within(turn, place, size):
                p.body().robe(1.43, 0.6, ((0, 0.18), (0.4, 0.16), (1, 0.27)), ((0, 0.135), (0.4, 0.125), (1, 0.25)), int(r.integers(99)), 10, (0, 0.03, 0.07))
                p.arm("R", 0.9, thick=1.1).arm("L", 0.9, thick=1.1).face(-0.2 * s, 0.25 if how == "mourn" else 0.0, moustache=how == "strike", hair="short" if how != "mourn" else "neck", veil=how == "mourn", seed=int(r.integers(99)), size=1.08)
                if how == "mourn":
                    p.cloak(1.52, 0.6, ((0, 2.2), (0.3, 1.9), (1, 1.5)), int(r.integers(99)), many=11, amp=0.07)
                if how == "strike":
                    c.limb((-0.34, 1.42, 0.24), (-0.22, 2.2, 0.16), 0.024, 0.016, 0.006)
    # Stones roll down between them.
    for i in range(16):
        c.ball((r.uniform(-1.5, 1.5), r.uniform(0.02, 0.2), 0.3 + r.uniform(-0.1, 0.12)), (r.uniform(0.06, 0.16), r.uniform(0.04, 0.09), 0.09), 0.03, rot(r.uniform(0, 3)))
    return c


def bust():
    """An officer in dress uniform, cut off below the medals; half as large again as life. Its foot is the middle."""
    p = Person(cell=0.0062, low=(-0.36, 1.05, -0.26), high=(0.36, 1.92, 0.3), shoulderR=(-0.215, 1.44, 0), shoulderL=(0.215, 1.44, 0), elbowR=(-0.27, 1.2, -0.02), elbowL=(0.27, 1.2, -0.02), handR=(-0.3, 1.0, 0), handL=(0.3, 1.0, 0), head=(0, 1.675, 0.02))
    c = p.c
    p.body(full=1.1)
    c.ball((0, 1.36, 0.02), (0.2, 0.2, 0.135), 0.03)
    for s in (-1, 1):
        c.limb((0.205 * s, 1.44, 0), (0.25 * s, 1.22, -0.01), 0.078, 0.07, 0.03)
        # Epaulettes with their fringe.
        c.block((0.2 * s, 1.507, 0.0), (0.07, 0.011, 0.05), 0.006, rot(0, 0, -0.2 * s), 0.01)
        for a in np.linspace(-1.5, 1.5, 9):
            q = np.array([0.245 * s + 0.045 * np.cos(a) * s, 1.485, 0.06 * np.sin(a)])
            c.limb(q, q + (0.012 * s, -0.05, 0), 0.008, 0.007, 0.003)
    c.hoop((0, 1.525, 0.005), 0.07, 0.032, 0.008).limb((0, 1.55, 0.083), (0, 1.49, 0.095), 0.006, 0.006, 0.003, cut=True)
    # A cord on one side, medals on the other, buttons between.
    for i in range(3):
        c.line([(-0.2, 1.47, 0.07), (-0.14 + 0.02 * i, 1.36 - 0.035 * i, 0.155), (-0.02, 1.4 - 0.03 * i, 0.165)], 0.0075, 0.003, 6)
    for i in range(4):
        x = 0.055 + i * 0.036
        c.block((x, 1.4, 0.16 - 0.012 * i), (0.013, 0.02, 0.006), 0.002, rot(0.3)).ball((x, 1.363, 0.162 - 0.012 * i), (0.015, 0.015, 0.007), 0.002)
    for y in (1.46, 1.4, 1.34, 1.28):
        c.ball((0.012, y, 0.158), (0.009, 0.009, 0.008), 0.002)
    p.face(0.06, 0.0, moustache="up", hair=None, seed=5)
    cropped(c, p.j["head"], rot(0.06), 0.014)
    # Cut in a bow below, on a small foot.
    c.d[...] = np.maximum(c.d, -(c.axes[1][None, :, None] - 1.19 - 0.9 * c.axes[0][:, None, None] ** 2))
    c.limb((0, 1.24, 0), (0, 1.11, 0), 0.06, 0.05, 0.03).block((0, 1.1, 0), (0.1, 0.02, 0.09), 0.004)
    return c
