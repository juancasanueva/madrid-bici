"""People of stone and bronze: a body in its pose, and what it wears. Drawn for somebody 1.8 metres tall."""
import numpy as np

from clay import Clay, along, rot, steps

TURN = 2 * np.pi


def folds(seed, many, wide=0.16, slant=0.5):
    """Folds of heavy cloth about a body: how far they stand out at an angle and a height, 0 to 1."""
    r = np.random.default_rng(seed)
    at = np.sort((np.arange(many) + r.uniform(-0.36, 0.36, many)) / many * TURN)
    lean, big, w, start = r.normal(0, slant, many), r.uniform(0.45, 1, many), wide * r.uniform(0.6, 1.4, many), r.uniform(-0.2, 0.5, many)

    def f(a, t):
        """a: angle; t: 0 at the top of the cloth, 1 at its hem."""
        out = 0
        for i in range(many):
            d = np.abs((a - at[i] - lean[i] * (t - 0.5) + np.pi) % TURN - np.pi)
            ridge = np.maximum(1 - d / (w[i] * (0.5 + 0.7 * t)), 0)
            out = np.maximum(out, ridge * (0.55 + 0.45 * ridge) * big[i] * np.clip((t - start[i]) * 3.5, 0, 1))
        return out + 0.16 * (1 - np.abs(np.sin(a * many * 0.83 + lean[0] * 9 * t + 2 * np.sin(t * 5 + at[0]))))
    return f


def ridges(way, apart, deep, bend=0.0, seed=0):
    """Folds that run across: pulled one way over a body."""
    way = np.asarray(way, float) / np.linalg.norm(way)
    r = np.random.default_rng(seed).uniform(0, 6, 3)

    def f(x, y, z):
        s = (x * way[0] + y * way[1] + z * way[2]) / apart + bend * np.sin(y * 7 + r[0]) + 0.25 * np.sin(x * 13 + z * 11 + r[1])
        return deep * (1 - np.abs(np.sin(s * np.pi)) ** 0.75)
    return f


class Person:
    """Stands with its weight on one leg. Places are joints; what is not told comes from how people stand."""

    def __init__(self, cell=0.0088, low=(-0.62, -0.06, -0.52), high=(0.62, 2.02, 0.56), weight=-1, **joints):
        self.c = Clay(low, high, cell)
        k = weight  # the side of the leg that carries, -1 its right
        j = dict(
            pelvis=(0.03 * k, 0.96, 0.0), waist=(0.015 * k, 1.12, 0.005), chest=(-0.012 * k, 1.335, 0.0), neck=(-0.01 * k, 1.5, 0.0), head=(-0.015 * k, 1.66, 0.028),
            hipR=(-0.095 + 0.03 * k, 0.93 - 0.012 * k, 0), hipL=(0.095 + 0.03 * k, 0.93 + 0.012 * k, 0),
            kneeR=(-0.11, 0.51, 0.03) if k < 0 else (-0.17, 0.52, 0.11), kneeL=(0.17, 0.52, 0.11) if k < 0 else (0.11, 0.51, 0.03),
            footR=(-0.115, 0.075, -0.03) if k < 0 else (-0.2, 0.08, -0.02), footL=(0.2, 0.08, -0.02) if k < 0 else (0.115, 0.075, -0.03),
            shoulderR=(-0.2, 1.445 + 0.012 * k, 0), shoulderL=(0.2, 1.445 - 0.012 * k, 0),
            elbowR=(-0.27, 1.16, -0.02), elbowL=(0.27, 1.16, -0.02), handR=(-0.24, 0.93, 0.12), handL=(0.24, 0.93, 0.12))
        j.update(joints)
        self.j = {n: np.asarray(p, float) for n, p in j.items()}

    def body(self, bare=False, full=1.0):
        c, j = self.c, self.j
        c.ball(j["pelvis"], (0.168 * full, 0.13, 0.12 * full), 0.05)
        c.ball(j["waist"], (0.142 * full, 0.14, 0.108 * full), 0.08)
        c.ball(j["chest"], (0.172, 0.185, 0.122), 0.08)
        c.ball(j["chest"] + (0, 0.1, -0.012), (0.17, 0.075, 0.085), 0.06)
        for side, s in (("R", -1), ("L", 1)):
            c.ball(j["chest"] + (0.078 * s, 0.045, 0.082), (0.088, 0.062, 0.045), 0.05)
            c.limb(j["neck"] + (0.02 * s, 0.045, -0.02), j["shoulder" + side] + (-0.02 * s, 0.015, -0.01), 0.045, 0.05, 0.05)
            if bare:
                # Muscle: ribs, belly, back.
                c.limb(j["chest"] + (0.15 * s, -0.02, 0.0), j["waist"] + (0.12 * s, 0.02, 0.02), 0.035, 0.03, 0.05)
                c.cut(lambda x, y, z, s=s: np.sqrt((x - j["waist"][0]) ** 2 + (z - 0.125) ** 2) - 0.012, (j["waist"][0] - 0.02, 1.0, 0.09), (j["waist"][0] + 0.02, 1.32, 0.15), 0.03)
        c.limb(j["neck"], j["head"] + (0, -0.05, -0.02), 0.062, 0.056, 0.05)
        return self

    def leg(self, side, boot=None, bare=True, thick=1.0):
        c, j, s = self.c, self.j, -1 if side == "R" else 1
        hip, knee, foot = j["hip" + side], j["knee" + side], j["foot" + side]
        c.line([hip, hip * 0.5 + knee * 0.5 + (0.012 * s, 0, 0.018), knee], np.array([0.098, 0.086, 0.058]) * thick, 0.05)
        c.ball(knee + (0, 0, 0.012), 0.056 * thick, 0.04)
        calf = knee * 0.66 + foot * 0.34 + (0.006 * s, 0, -0.026)
        c.line([knee, calf, knee * 0.3 + foot * 0.7, foot + (0, 0.015, 0)], np.array([0.052, 0.062, 0.043, 0.036]) * thick, 0.04)
        toe = foot + rot(0.32 * s) @ np.array([0.02 * s, -0.045, 0.17])
        c.limb(foot + (0, -0.032, -0.028), foot + (0, -0.02, 0.05), 0.04, 0.042, 0.03).limb(foot + (0, -0.015, 0.05), toe, 0.042, 0.03, 0.03)
        if boot:
            top = knee * (1 - boot) + foot * boot
            c.limb(top + (0, 0.02, 0), foot, 0.07 * thick, 0.05, 0.03)
            c.hoop(top + (0, 0.02, 0), 0.066 * thick, 0.017, 0.02)
        return self

    def arm(self, side, sleeve=None, hand=None, thick=1.0, armour=False):
        """hand: which way the palm looks and the fingers go, or None for a loose fist."""
        c, j = self.c, self.j
        sh, el, ha = j["shoulder" + side], j["elbow" + side], j["hand" + side]
        c.ball(sh, 0.066 * thick, 0.05)
        c.line([sh, sh * 0.5 + el * 0.5, el], np.array([0.06, 0.056, 0.045]) * thick, 0.04)
        wrist = ha + (el - ha) / np.linalg.norm(el - ha) * 0.055
        c.line([el, el * 0.7 + wrist * 0.3, wrist], np.array([0.046, 0.047, 0.03]) * thick, 0.03)
        if sleeve:
            # Wide, hanging from the arm, open at the wrist.
            mid = el * 0.55 + wrist * 0.45
            c.line([sh, sh * 0.45 + el * 0.55, el, mid], [0.074, 0.078, 0.07, 0.066 * sleeve], 0.04)
            r = np.random.default_rng(int(abs(ha[0]) * 1e4)).uniform(0, 6, 3)
            for a, b, many in ((sh, el, 5.2), (el, mid, 3.6)):
                ab, ll = b - a, float((b - a) @ (b - a))
                side = np.cross(ab, (0.3, 0.2, 1))
                side /= np.linalg.norm(side)

                # Creases run slantwise about the arm, deepest in the crook.
                def crease(x, y, z, a=a, ab=ab, ll=ll, side=side, many=many):
                    u, v, w = x - a[0], y - a[1], z - a[2]
                    t = (u * ab[0] + v * ab[1] + w * ab[2]) / ll
                    off = np.sqrt(np.maximum((u - t * ab[0]) ** 2 + (v - t * ab[1]) ** 2 + (w - t * ab[2]) ** 2, 0))
                    across = (u * side[0] + v * side[1] + w * side[2]) / 0.07
                    wave = np.abs(np.sin(np.pi * (t * many + across * 0.55 + 0.35 * np.sin(across * 2.2 + r[0]) + 0.3 * np.sin(t * 9 + r[1]))))
                    return (0.013 - 0.03 * (1 - wave) ** 1.6) * np.clip((0.125 - off) / 0.03, 0, 1) * np.clip(t * 5, 0, 1) * np.clip((1.1 - t) * 5, 0, 1)
                c.press(crease, np.minimum(a, b) - 0.12, np.maximum(a, b) + 0.12)
        if armour:
            c.ball(sh + (0, 0.01, 0), (0.088, 0.075, 0.088), 0.01).ball(sh + (0, -0.035, 0), (0.085, 0.07, 0.085), 0.006)
            c.ball(el, 0.062, 0.01).limb(el * 0.75 + wrist * 0.25, wrist, 0.056, 0.044, 0.008).hoop(wrist, 0.03, 0.02, 0.01)
        d = (ha - wrist) / np.linalg.norm(ha - wrist)
        if hand is None:
            c.ball(ha + d * 0.02, 0.045, 0.02)
            across = np.cross(d, (0, 0, 1.0)) if abs(d[2]) < 0.8 else np.cross(d, (0, 1.0, 0))
            across /= np.linalg.norm(across)
            for f in (-0.03, -0.01, 0.01, 0.03):
                c.limb(ha + d * 0.03 + across * f + (0, 0, 0.034), ha + d * 0.062 + across * f + (0, 0, 0.008), 0.0135, 0.012, 0.006)
        else:
            palm, go = (np.asarray(v, float) / np.linalg.norm(v) for v in hand)
            across = np.cross(palm, go)
            c.ball(ha + go * 0.02, (0.036, 0.036, 0.036), 0.025).ball(ha + go * 0.045, 0.034, 0.02)
            for i, f in enumerate((-0.033, -0.011, 0.011, 0.032)):
                a = ha + go * 0.06 + across * f
                b = a + go * (0.042 - abs(f) * 0.25) + palm * 0.006
                c.limb(a, b, 0.0125, 0.0115, 0.008).limb(b, b + go * 0.032 + palm * 0.016 * (1 + i * 0.3), 0.0115, 0.009, 0.006)
            c.line([ha + across * -0.03, ha + across * -0.058 + go * 0.03 + palm * 0.012, ha + across * -0.056 + go * 0.062 + palm * 0.02], [0.016, 0.0135, 0.01], 0.012)
        return self

    def face(self, yaw=0.0, pitch=0.0, roll=0.0, beard=0, moustache=False, hair="short", crown=None, veil=False, seed=1, size=1.0):
        c = self.c
        r = np.random.default_rng(seed)
        with c.within(rot(yaw, pitch, roll), self.j["head"], size):
            c.ball((0, 0.035, -0.012), (0.077, 0.098, 0.096), 0.02)
            c.ball((0, -0.03, 0.03), (0.06, 0.075, 0.062), 0.035).ball((0, -0.083, 0.062), (0.028, 0.02, 0.022), 0.03)
            # Brow, nose, eyes under their lids, cheeks, lips.
            for s in (-1, 1):
                c.limb((0.012 * s, 0.032, 0.088), (0.052 * s, 0.03, 0.068), 0.012, 0.011, 0.014)
                c.ball((0.031 * s, 0.012, 0.09), (0.02, 0.013, 0.012), 0.008, cut=True)
                c.ball((0.031 * s, 0.011, 0.073), (0.0165, 0.0125, 0.013), 0.003)
                c.ball((0.042 * s, -0.022, 0.062), (0.022, 0.018, 0.018), 0.025)
                c.ball((0.078 * s, -0.002, -0.008), (0.009, 0.03, 0.018), 0.006)
            c.line([(0, 0.026, 0.087), (0, 0.0, 0.106), (0, -0.018, 0.116), (0, -0.024, 0.098)], [0.0085, 0.011, 0.0135, 0.012], 0.01, 3)
            for s in (-1, 1):
                c.ball((0.011 * s, -0.021, 0.1), 0.0095, 0.006)
            c.limb((-0.02, -0.049, 0.09), (0.02, -0.049, 0.09), 0.0085, 0.0085, 0.008).limb((-0.016, -0.062, 0.088), (0.016, -0.062, 0.088), 0.0085, 0.0085, 0.006)
            c.limb((-0.021, -0.0555, 0.1), (0.021, -0.0555, 0.1), 0.0025, cut=True, k=0.004)
            if moustache or beard:
                for s in (-1, 1):
                    c.line([(0.002 * s, -0.041, 0.099), (0.022 * s, -0.046, 0.093), (0.04 * s, -0.045 + 0.018 * (moustache == "up"), 0.078)], [0.009, 0.0095, 0.004], 0.006, 3)
            if beard:
                for a in np.linspace(-1.35, 1.35, 11 + 4 * (beard > 1)):
                    root = np.array([np.sin(a) * 0.062, -0.05 + abs(a) * 0.03, np.cos(a) * 0.05 + 0.03])
                    long = (0.045 + 0.04 * beard * np.cos(a * 0.8)) * r.uniform(0.85, 1.15)
                    tip = root * (0.72, 1, 1) + (0, -long, 0.012)
                    wave = r.uniform(-0.012, 0.012, 3)
                    c.line([root, (root + tip) / 2 + wave, tip], [0.017, 0.0155, 0.005], 0.008, 4)
                    c.line([root * 1.04 + (0.006, 0.012, 0), (root + tip) / 2 + (0.012, 0.0, 0.01) - wave, tip + (0.008, 0.01, 0.006)], [0.012, 0.011, 0.004], 0.005, 4)
            low = dict(short=-0.04, neck=-0.1, long=-0.2, curls=-0.17).get(hair, 0)
            if hair:
                rows = [(0.115, 0.045), (0.085, 0.075), (0.04, 0.092)]
                for y0, w in rows:
                    n = int(9 + w * 170)
                    for a in np.linspace(0.62 if y0 < 0.1 else 0.0, TURN - (0.62 if y0 < 0.1 else 0.0), n):
                        a += r.uniform(-0.06, 0.06)
                        way = np.array([np.sin(a), 0, np.cos(a)])
                        front = max(np.cos(a), 0)
                        end = (0.03 + 0.02 * r.random()) * (1 if front > 0.5 else 0) + low * (1 if front <= 0.5 else 0) * r.uniform(0.8, 1.08)
                        p0 = np.array([way[0] * w * 0.86, y0 + 0.01, way[2] * w - 0.012])
                        p1 = np.array([way[0] * 0.088, max(end, y0 - 0.06), way[2] * 0.1 - 0.012])
                        curl = np.cross(way, (0, 1, 0)) * r.choice((-1, 1)) * (0.018 if hair in ("curls", "long") else 0.012)
                        pts = [p0, (p0 + p1) / 2 + way * 0.014 + curl, p1]
                        if end < -0.06:
                            pts += [np.array([way[0] * 0.1, (p1[1] + end) / 2, way[2] * 0.102 - 0.02]) - curl, np.array([way[0] * 0.108, end, way[2] * 0.105 - 0.025]) + curl]
                        c.line(pts, np.linspace(0.0165, 0.0095, len(pts)), 0.007, 4)
            if veil:
                f = folds(seed, 13, 0.2, 0.2)
                def cloth(x, y, z):
                    a, t = np.arctan2(x, z), np.clip((0.12 - y) / 0.5, 0, 1)
                    rr = np.interp(t, [0, 0.12, 0.35, 0.6, 1], [0.05, 0.098, 0.118, 0.155, 0.21]) + 0.02 * f(a, t) * np.clip(t * 3, 0, 1)
                    d = np.abs(np.sqrt(x * x + (z + 0.02) ** 2) - rr) - 0.011
                    return np.maximum(np.maximum(d, y - 0.135), np.maximum(-0.36 - y, (np.interp(t, [0, 0.2, 1], [0.2, 0.75, 1.1]) - np.abs(a)) * 0.1)) * 0.7
                c.put(cloth, (-0.25, -0.37, -0.26), (0.25, 0.14, 0.2), 0.012)
                c.ball((0, 0.075, -0.015), (0.088, 0.07, 0.1), 0.02)
            if crown:
                y, w = 0.088, 0.09
                c.put(lambda x, yy, z: np.maximum(np.abs(np.sqrt(x * x + ((z + 0.012) / 1.12) ** 2) - w) - 0.0075, np.abs(yy - y) - 0.02), (-0.11, 0.06, -0.13), (0.11, 0.12, 0.11), 0.004)
                for dy in (-0.02, 0.02):
                    c.hoop((0, y + dy, -0.012), w + 0.002, 0.0065, 0.003, oval=1.12)
                n = crown if crown > 1 else 8
                for a in np.arange(n) / n * TURN:
                    p = np.array([np.sin(a) * w, y + 0.02, np.cos(a) * w * 1.12 - 0.012])
                    c.limb(p, p + (np.sin(a) * 0.012, 0.045, np.cos(a) * 0.012), 0.012, 0.006, 0.004).ball(p + (np.sin(a) * 0.014, 0.055, np.cos(a) * 0.014), 0.012, 0.004)
                    b = a + np.pi / n
                    q = np.array([np.sin(b) * w, y + 0.02, np.cos(b) * w * 1.12 - 0.012])
                    c.limb(q, q + (np.sin(b) * 0.006, 0.02, np.cos(b) * 0.006), 0.009, 0.005, 0.004)
        return self

    def robe(self, top, hem, wide, deep, seed=1, many=17, amp=(0.0, 0.03), front=0.0, k=0.03, sway=(0, 0)):
        """Cloth all about the body, from a height to a hem: how wide and deep it is, as tables from top (0) to hem (1)."""
        f, j = folds(seed, many), self.j
        line = [(j["pelvis"][1], j["pelvis"][0]), (j["waist"][1], j["waist"][0]), (j["chest"][1], j["chest"][0]), (0.0, sway[0])]

        def cloth(x, y, z):
            t = np.clip((top - y) / (top - hem), 0, 1)
            cx = steps(y, line)
            cz = front * t + sway[1] * t
            u, v = x - cx, z - cz
            a = np.arctan2(u, v)
            w, d = steps(t, wide), steps(t, deep)
            rr = 1 / np.sqrt((np.sin(a) / w) ** 2 + (np.cos(a) / d) ** 2)
            fold = f(a, t) * np.interp(t, np.linspace(0, 1, len(amp)), amp)
            return np.maximum(np.sqrt(u * u + v * v) - rr - fold, np.maximum(y - top, hem - y - 0.012 * np.sin(a * 5 + seed))) * 0.75
        w = max(v for _, v in wide) + max(amp) + 0.12
        self.c.put(cloth, (-w, hem - 0.03, -w), (w, top, w), k)
        return self

    def pull(self, way, apart=0.055, deep=0.012, low=(-0.2, 1.1, 0.02), high=(0.2, 1.46, 0.3), seed=0, bend=0.3):
        """Creases across what is tight, fading out at the rim of a box."""
        f, lo, hi = ridges(way, apart, 1.0, bend, seed), np.asarray(low, float), np.asarray(high, float)
        edge = lambda v, i: np.clip(np.minimum(v - lo[i], hi[i] - v) / 0.05, 0, 1)
        self.c.press(lambda x, y, z: deep * (f(x, y, z) - 0.6) * edge(x, 0) * edge(y, 1), low, high)
        return self

    def cloak(self, top, hem, half, seed=5, off=0.0, wide=((0, 0.09), (0.035, 0.16), (0.09, 0.225), (0.25, 0.255), (1, 0.31)), deep=((0, 0.085), (0.035, 0.11), (0.09, 0.145), (0.25, 0.2), (1, 0.27)), amp=0.06, thick=0.015, many=17, k=0.022, blow=(0, 0)):
        """A shell of cloth behind the body; half: how far round it comes, as a table from top (0) to hem (1), in radians from the back; off: how far it is pulled to its left."""
        f = folds(seed, many, 0.17, 0.35)

        def cloth(x, y, z):
            t = np.clip((top - y) / (top - hem), 0, 1)
            u, v = x - blow[0] * t * t, z + 0.02 - blow[1] * t * t
            a = np.arctan2(u, -v)
            w, d = steps(t, wide), steps(t, deep)
            rr = 1 / np.sqrt((np.sin(a) / w) ** 2 + (np.cos(a) / d) ** 2) + f(a, t) * amp * np.clip(t * 9, 0, 1) * (0.4 + 0.6 * t)
            rho = np.sqrt(u * u + v * v)
            h = steps(t, half) + 0.05 * np.sin(y * 16 + seed)
            return np.maximum(np.maximum(np.abs(rho - rr) - thick, (np.abs((a - off + np.pi) % TURN - np.pi) - h) * np.maximum(rho, 0.05)), np.maximum(y - top, hem - y - 0.02 * np.sin(a * 4 + seed))) * 0.7
        w = max(v for _, v in wide) + amp + 0.03 + abs(blow[0])
        self.c.put(cloth, (-w, hem - 0.03, -w - abs(blow[1])), (w, top, w + abs(blow[1])), k)
        return self

    def base(self, wide=0.36, deep=0.3, seed=1):
        """The rough piece of ground a statue is cut with."""
        r = np.random.default_rng(seed).uniform(0, 6, 4)
        self.c.put(lambda x, y, z: np.maximum(((np.abs(x) / wide) ** 5 + (np.abs(z) / deep) ** 5) ** 0.2 * deep - deep + 0.012 * np.sin(x * 21 + r[0]) * np.sin(z * 17 + r[1]), y - 0.03 - 0.008 * np.sin(x * 30 + r[2]) * np.sin(z * 26 + r[3])), (-wide - 0.03, -0.06, -deep - 0.03), (wide + 0.03, 0.05, deep + 0.03), 0.015)
        return self
