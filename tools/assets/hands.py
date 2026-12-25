"""Makes the rider's hands and forearms: closes a scanned glove round the grip and draws leather and skin.

The glove is "Leather driving gloves - 3D Scan" by Eve Bat Studios (CC BY 4.0), flat and stretched out. It is brought
into the grip by its own bones, trimmed, hemmed, and gets a forearm, which is made here like the skin's pictures.

First run what `cockpit.py blender` prints under "glove" in Blender: it leaves glove_lo.glb and glove_normal.png in the
work folder. This writes hands.glb, glove.jpg, glove_n.jpg, skin.jpg and skin_n.jpg next to them.
uv run --with numpy,scipy,pillow python -I tools/assets/hands.py data/raw/models/gloves.glb data/work/cockpit
"""
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
import scipy.sparse as sp
import scipy.sparse.csgraph as cg
import scipy.sparse.linalg as sl
from PIL import Image, ImageDraw
from scipy import ndimage as ni
from scipy.spatial.transform import Rotation

KIND = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
unit = lambda v: v / np.linalg.norm(v)
FINGERS = ["index", "middle", "ring", "little"]

# The scan in its own units is this many metres.
SCALE = .023
# Found on the scan: tips of the fingers, and the joints from the knuckle to the tip, in metres.
TIPS = dict(index=(-3.33, -.56, 3.15), middle=(-4.39, -1.08, 1.15), ring=(-3.76, -1.15, -.67), little=(-1.98, -1.01, -2.12), thumb=(-1.42, -2.08, .79))
JOINTS = {k: np.array(v) for k, v in dict(
    index=[(-.001, .01282, .028), (-.04053, -.01292, .05006), (-.05917, -.01338, .06221), (-.0767, -.01297, .07239)],
    middle=[(-.008, .02813, .01), (-.05683, -.00881, .01865), (-.08213, -.02045, .0218), (-.10097, -.02491, .02651)],
    ring=[(-.012, .03512, -.008), (-.0515, -.0065, .0005), (-.0697, -.01703, -.01261), (-.08656, -.02688, -.0154)],
    little=[(-.012, .03094, -.024), (-.03663, .00429, -.02759), (-.04016, -.00946, -.03999), (-.04539, -.02328, -.04904)],
    thumb=[(.04, -.018, .012), (.00834, -.02071, .01384), (-.01204, -.03836, .01), (-.03334, -.04835, .01714)]).items()}
WRIST = np.array([.05755, .02266, -.02608])
# Way over the skin from the tip to the last joint, to the middle joint, and to where the finger parts from its neighbours.
REACH = dict(index=(.026, .049, .074), middle=(.027, .055, .071), ring=(.027, .053, .065), little=(.023, .042, .050), thumb=(.031, .062, .066))
BONES = ["palm"] + [f"{k}{i}" for k in FINGERS for i in range(3)] + ["thumb0", "thumb1", "thumb2", "indexroot"]
ABOVE = [0] + [0 if i % 3 == 0 else i for i in range(12)] + [0, 13, 14, 0]
BONE = {n: i for i, n in enumerate(BONES)}

# The grip in the glove's own size, and where it sits on the bicycle (cockpit.py: GRIP, SWEEP; here y up, ahead is -z).
RADIUS, SIZE, ROLL = .0172, 1.13, np.radians(12)
GRIP, SWEEP = np.array([.262, 1.205, -.40]), np.radians(17)


# --- meshes ----------------------------------------------------------------------------------------------------
def read(path):
    b = Path(path).read_bytes()
    n = struct.unpack("<I", b[12:16])[0]
    return json.loads(b[20:20 + n]), b[28 + n:]


def glove(path):
    """Places, spots on the picture, triangles."""
    j, blob = read(path)

    def get(i):
        a = j["accessors"][i]
        v = j["bufferViews"][a["bufferView"]]
        w = WIDE[a["type"]]
        return np.frombuffer(blob, KIND[a["componentType"]], a["count"] * w, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, w)
    q = j["meshes"][0]["primitives"][0]
    return get(q["attributes"]["POSITION"]).astype(float), get(q["attributes"]["TEXCOORD_0"]).astype(float), get(q["indices"]).reshape(-1, 3).astype(int)


def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    out = np.zeros_like(v)
    for k in range(3):
        np.add.at(out, f[:, k], n)
    return out / (np.linalg.norm(out, axis=1, keepdims=True) + 1e-12)


def edges(t):
    return np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])


def ways(p, t):
    """The net of edges with their lengths."""
    e = edges(t)
    long = np.linalg.norm(p[e[:, 0]] - p[e[:, 1]], axis=1)
    g = sp.coo_matrix((long, (e[:, 0], e[:, 1])), (len(p), len(p))).tocsr()
    return g.maximum(g.T)


def rims(t):
    """The loops of open edges."""
    e = edges(t)
    _, first, count = np.unique(np.sort(e, 1), axis=0, return_index=True, return_counts=True)
    after, out = {}, []
    for a, b in e[first[count == 1]]:
        after.setdefault(a, []).append(b)
    while after:
        start = next(iter(after))
        loop, at = [start], after[start].pop()
        if not after[start]:
            del after[start]
        while at != start and at in after:
            loop.append(at)
            q = after[at].pop()
            if not after[at]:
                del after[at]
            at = q
        out.append(loop)
    return out


def write(path, parts):
    j = dict(asset=dict(version="2.0", generator="hands.py"), scene=0, scenes=[dict(nodes=list(range(len(parts))))], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[])
    blob = b""

    def put(a, kind, shape):
        nonlocal blob
        j["bufferViews"].append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes))
        x = dict(bufferView=len(j["bufferViews"]) - 1, componentType=kind, count=len(a), type=shape)
        if shape == "VEC3":
            x |= dict(min=a.min(0).tolist(), max=a.max(0).tolist())
        j["accessors"].append(x)
        blob += a.tobytes()
        return len(j["accessors"]) - 1
    names = []
    for name, v, uv, f, mat in parts:
        if mat not in names:
            names.append(mat)
            j["materials"].append(dict(name=mat))
        one, same = np.unique(v.round(6), axis=0, return_inverse=True)
        n = normals(one, same.ravel()[f])[same.ravel()]
        j["nodes"].append(dict(name=name, mesh=len(j["meshes"])))
        at = dict(POSITION=put(v.astype("<f4"), 5126, "VEC3"), NORMAL=put(n.astype("<f4"), 5126, "VEC3"), TEXCOORD_0=put(uv.astype("<f4"), 5126, "VEC2"))
        j["meshes"].append(dict(name=name, primitives=[dict(attributes=at, indices=put(f.astype("<u4").ravel(), 5125, "SCALAR"), material=names.index(mat))]))
    j["buffers"] = [dict(byteLength=len(blob))]
    head = json.dumps(j).encode()
    head += b" " * (-len(head) % 4)
    path.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(blob)) + struct.pack("<I4s", len(head), b"JSON") + head + struct.pack("<I4s", len(blob), b"BIN\0") + blob)


# --- closing the hand ------------------------------------------------------------------------------------------
def apart(p, a, b):
    """How far from the line a to b, and how far along it."""
    d = b - a
    s = (p - a) @ d / (d @ d)
    return np.linalg.norm(p - a - np.clip(s, 0, 1)[:, None] * d, axis=1), s


def weights(p, t, net):
    """Which bone moves which part of the leather."""
    far = {k: cg.dijkstra(net, indices=np.argmin(np.linalg.norm(p - np.array(at) * SCALE, axis=1))) for k, at in TIPS.items()}
    of = np.zeros(len(p), int)
    share = np.stack([far[k] / REACH[k][2] for k in far], 1)
    best, keys = share.argmin(1), list(far)
    for i, k in enumerate(keys):
        m = (best == i) & (share[:, i] < 1)
        s = far[k]
        of[m] = np.where(s[m] < REACH[k][0], BONE[k + "2"], np.where(s[m] < REACH[k][1], BONE[k + "1"], BONE[k + "0"]))
    # The leather between thumb and palm stays with the palm.
    q = JOINTS["thumb"]
    line = np.stack([apart(p, q[i], q[i + 1])[0] for i in range(3)], 1).min(1)
    i = keys.index("thumb")
    of[(best == i) & (share[:, i] < 1) & (line > .0152) & (far["thumb"] > .034)] = BONE["indexroot"]
    # The rest is palm, but for the knuckles.
    rest = of == 0
    root = np.stack([apart(p, WRIST, JOINTS[k][0])[0] for k in FINGERS], 1)
    first = [apart(p, JOINTS[k][0], JOINTS[k][1]) for k in FINGERS]
    near, along = np.stack([f[0] for f in first], 1), np.stack([f[1] for f in first], 1)
    b = near.argmin(1)
    on = rest & (along[np.arange(len(p)), b] > .02) & (near.min(1) < root.min(1))
    of[on] = np.array([BONE[k + "0"] for k in FINGERS])[b[on]]
    d, s = apart(p, q[0], q[1])
    of[rest & ~on & (d < root.min(1) * .8) & (s > .1)] = BONE["thumb0"]
    of[(of == 0) & (root.argmin(1) == 0) & (apart(p, WRIST, JOINTS["index"][0])[1] > .35)] = BONE["indexroot"]
    # Spread like heat, so that the leather gives way over some millimetres.
    e = edges(t)
    lead = sp.coo_matrix((np.ones(len(e)) * .6, (e[:, 0], e[:, 1])), (len(p), len(p))).tocsr()
    lead = (lead + lead.T) * .5
    area = np.linalg.norm(np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]), axis=1) / 6
    mass = np.zeros(len(p))
    for k in range(3):
        np.add.at(mass, t[:, k], area)
    mass = np.maximum(mass, 1e-9)
    w = sl.splu((sp.diags(mass) + .0055 ** 2 * (sp.diags(np.asarray(lead.sum(1)).ravel()) - lead)).tocsc()).solve(mass[:, None] * np.eye(len(BONES))[of])
    w = np.clip(w, 0, None)
    return w / w.sum(1, keepdims=True)


class Hold:
    """The hand's own axes and the grip in it."""

    def __init__(self):
        knuckle = np.mean([JOINTS[k][0] for k in FINGERS], 0)
        side = unit(JOINTS["index"][0] - JOINTS["little"][0])
        fore = knuckle - WRIST
        fore = unit(fore - side * (fore @ side))
        self.back = unit(np.cross(fore, side))
        if self.back[1] < 0:
            self.back = -self.back
        # The grip lies a little aslant in the palm.
        self.side = unit(side * np.cos(np.radians(8)) + fore * np.sin(np.radians(8)))
        self.fore = unit(fore - self.side * (fore @ self.side))
        self.middle = knuckle - self.back * (RADIUS + .0175) - self.fore * .002

    def flat(self, p):
        return np.array([(p - self.middle) @ self.fore, (p - self.middle) @ self.back])

    def round(self, p, r, turn):
        """The way from p that just touches a circle of radius r about the grip, turning one way or the other."""
        m = self.flat(p)
        d = np.hypot(*m)
        a = np.arctan2(-m[1], -m[0]) + turn * (np.pi / 2 if d < r else np.arcsin(min(r / d, 1)))
        return self.fore * np.cos(a) + self.back * np.sin(a)

    def push(self, p):
        """Out of the grip."""
        v = p - self.middle
        a = v @ self.side
        out = v - np.outer(a, self.side)
        d = np.linalg.norm(out, axis=1)
        return p + out / np.maximum(d, 1e-6)[:, None] * (np.clip(RADIUS + .0014 - d, 0, None) * (a > -.075) * (a < .09))[:, None]


def frame(d, s):
    d = unit(d)
    s = unit(s - d * (s @ d))
    return np.stack([d, s, np.cross(d, s)], 1)


def closed(hold):
    """Turn and shift of every bone with the fingers round the grip."""
    fore, side, back = hold.fore, hold.side, hold.back
    move = dict(palm=(np.eye(3), np.zeros(3)))
    # The index knuckle comes up to the others.
    was, now = unit(JOINTS["index"][0] - WRIST), unit(JOINTS["index"][0] + back * .0075 + side * .002 - WRIST)
    n = unit(np.cross(was, now))
    lift = np.stack([now, n, np.cross(now, n)], 1) @ np.stack([was, n, np.cross(was, n)], 1).T
    move["indexroot"] = (lift, WRIST - lift @ WRIST)
    splay, pad = dict(index=.03, middle=0, ring=-.04, little=-.12), dict(index=.0105, middle=.0105, ring=.0105, little=.0088)
    for k in FINGERS:
        p = JOINTS[k][0].copy()
        if k == "index":
            p = lift @ (p - WRIST) + WRIST
        for i in range(3):
            a, b = JOINTS[k][i], JOINTS[k][i + 1]
            to = unit(hold.round(p, RADIUS + pad[k] * (1, 1, .93)[i], 1) + side * splay[k] * (1, .4, .2)[i])
            r = frame(to, side) @ frame(b - a, side).T
            move[f"{k}{i}"] = (r, p - r @ a)
            p = p + r @ (b - a)
    p = JOINTS["thumb"][0].copy()
    for i in range(3):
        a, b = JOINTS["thumb"][i], JOINTS["thumb"][i + 1]
        if i == 0:
            g = np.radians(196)
            goal = hold.middle + (fore * np.cos(g) + back * np.sin(g)) * (RADIUS + .0165) + side * ((JOINTS["index"][0] - hold.middle) @ side + .012)
            to = unit(goal - p)
            r = frame(to, side) @ frame(b - a, side).T
        else:
            to = unit(hold.round(p, RADIUS + (.0150, .0135)[i - 1], -1) + side * (.62, .30)[i - 1])
            # Its nail looks away from the grip.
            m = hold.flat(p + to * .01)
            nail = np.cross(to, unit(fore * m[0] + back * m[1]))
            r = frame(to, nail) @ frame(b - a, np.cross(unit(b - a), unit(-side * .2 + np.array([-.2, -.2, .9])))).T
        move[f"thumb{i}"] = (r, p - r @ a)
        p = p + r @ (b - a)
    return move


def times(a, b):
    x1, y1, z1, w1 = np.moveaxis(a, -1, 0)
    x2, y2, z2, w2 = np.moveaxis(b, -1, 0)
    return np.stack([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2], -1)


def bend(p, t, net, w, move):
    """Blends turns and shifts as dual quaternions: fingers keep their girth in the bends."""
    q = Rotation.from_matrix(np.stack([move[n][0] for n in BONES])).as_quat()
    for i in range(1, len(BONES)):
        if q[i] @ q[ABOVE[i]] < 0:
            q[i] = -q[i]
    shift = .5 * times(np.column_stack([np.stack([move[n][1] for n in BONES]), np.zeros(len(BONES))]), q)
    r, d = w @ q, w @ shift
    size = np.linalg.norm(r, axis=1, keepdims=True)
    r, d = r / size, d / size
    turn = Rotation.from_quat(r)
    y = turn.apply(p) + 2 * times(d, r * [-1, -1, -1, 1])[:, :3]
    # The fine shape rides on the smoothed one.
    linked = (net > 0).astype(float)
    ease = .5 * sp.eye(len(p)) + .5 * sp.diags(1 / np.maximum(np.asarray(linked.sum(1)).ravel(), 1)) @ linked
    other = np.array([net[i].indices[0] for i in range(len(p))])

    def smooth(v):
        for _ in range(14):
            v = ease @ v
        return v

    def axes(v):
        n = normals(v, t)
        a = v[other] - v
        a -= n * (a * n).sum(1, keepdims=True)
        a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-12
        return np.stack([a, np.cross(n, a), n], 2)
    soft, moved = smooth(p), smooth(y)
    fine = np.einsum("nji,nj->ni", axes(soft), p - soft)
    fine *= np.minimum(1, .004 / np.maximum(np.linalg.norm(fine, axis=1, keepdims=True), 1e-9))
    left = p - soft - np.einsum("nij,nj->ni", axes(soft), fine)
    return moved + np.einsum("nij,nj->ni", axes(moved), fine) + turn.apply(left)


# --- cuff and forearm ------------------------------------------------------------------------------------------
def tailor(p, z, uv, f, same, hold):
    """Cuts the cuff and the torn webs, closes the holes, turns a hem. Gives places, spots and triangles."""
    t = same[f]
    rim = np.unique(np.concatenate(rims(t)))
    inside = cg.dijkstra(ways(p, t), indices=rim, min_only=True) < .0085
    end = p[rim].mean(0)
    now, was = (np.linalg.norm(v[t] - v[t[:, [1, 2, 0]]], axis=2) for v in (z, p))
    mid = z[t].mean(1) - hold.middle
    a = mid @ hold.side
    deep = np.linalg.norm(mid - np.outer(a, hold.side), axis=1)
    torn = ((now / np.maximum(was, 1e-4)).max(1) > 3.6) & (now.max(1) > .003) | ((deep < RADIUS * .9) & (a > -.08) & (a < .1))
    keep = ~inside[t].any(1) & ~torn
    f, t = f[keep], t[keep]
    e = edges(t)
    _, island = cg.connected_components(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(p),) * 2))
    keep = island[t[:, 0]] == np.bincount(island[t[:, 0]]).argmax()
    f, t = f[keep], t[keep]
    loops = sorted(rims(t), key=len, reverse=True)
    hem = min(loops, key=lambda b: np.linalg.norm(p[b].mean(0) - end))
    corner = {}
    for a, c in zip(t.ravel(), f.ravel()):
        corner.setdefault(a, c)
    n, more, spots, faces = len(same), [], [], []
    for b in loops:
        if b is hem or len(b) < 3:
            continue
        more.append(z[b].mean(0))
        spots.append(uv[corner[b[0]]])
        faces += [(corner[b[(i + 1) % len(b)]], corner[b[i]], n + len(more) - 1) for i in range(len(b))]
    # The hem: a turned edge, smoothed along.
    h = z[hem].copy()
    for _ in range(14):
        h = .5 * h + .25 * (np.roll(h, 1, 0) + np.roll(h, -1, 0))
    z = z.copy()
    z[hem] = h
    s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(h, -1, 0) - h, axis=1))]
    m, k = 84, 6
    h = np.stack([np.interp(np.linspace(0, s[-1], m, endpoint=False), s, np.r_[h[:, i], h[:1, i]]) for i in range(3)], 1)
    c, base = h.mean(0), n + len(more)
    for i in range(m):
        d = unit(h[(i + 1) % m] - h[i - 1])
        o = unit(h[i] - c - d * ((h[i] - c) @ d))
        q = np.cross(d, o)
        for j in range(k + 1):
            g = j * 2 * np.pi / k
            more.append(h[i] + o * np.cos(g) * .0013 + q * np.sin(g) * .0024)
            spots.append((.56 + .02 * abs((i / m * 14) % 2 - 1), .24 + .015 * j / k))
            if j < k:
                a, b = base + i * (k + 1) + j, base + ((i + 1) % m) * (k + 1) + j
                faces += [(a, a + 1, b), (a + 1, b + 1, b)]
    v, uv, f = np.vstack([z[same], more]), np.vstack([uv, spots]), np.vstack([f, faces])
    used, f = np.unique(f, return_inverse=True)
    return v[used], uv[used], f.reshape(-1, 3), rim


def forearm(wrist, ahead, across, back, n=40, m=32):
    """From inside the cuff towards an elbow out of sight; u runs round it, v from the wrist up."""
    elbow = wrist + unit(ahead * .55 + unit(np.array([.10, -.12, .24])) * .6) * .33
    v, uv, f = [], [], []
    for i in range(n):
        s = i / (n - 1)
        a, b = wrist + ahead * .002 + back * .004, wrist + ahead * .11
        t = unit(2 * (1 - s) * (b - a) + 2 * s * (elbow - b))
        x = unit(across - t * (across @ t))
        y = np.cross(t, x)
        y = y if y @ back > 0 else -y
        k = np.interp(s, [0, .12, .3, .5, .7, .85, 1], [0, .03, .26, .62, .9, 1, .98])
        for j in range(m + 1):
            g = j * 2 * np.pi / m
            c, d = np.cos(g), np.sin(g)
            # The long muscle on the thumb's side, the bone's end on the other.
            px = np.sign(c) * abs(c) ** .9 * (.029 + .018 * k) + .005 * k * np.exp(-((g - .5) / .6) ** 2)
            py = np.sign(d) * abs(d) ** .9 * (.0225 + .0205 * k) + .003 * np.exp(-((s - .13) / .05) ** 2) * np.exp(-((g - 2.45) / .35) ** 2)
            v.append(a * (1 - s) ** 2 + b * 2 * s * (1 - s) + elbow * s * s + x * px + y * py)
            uv.append((j / m, s))
            if i < n - 1 and j < m:
                q = i * (m + 1) + j
                f += [(q, q + m + 1, q + 1), (q + 1, q + m + 1, q + m + 2)]
    v, f = np.array(v), np.array(f)
    q, axis = v[f], unit(elbow - wrist)
    out = q.mean(1) - wrist
    out -= np.outer(out @ axis, axis)
    if (np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]) * out).sum() < 0:
        f = f[:, ::-1]
    return v, np.array(uv), f


def hands(work):
    v, uv, f = glove(work / "glove_lo.glb")
    one, same = np.unique(v.round(5), axis=0, return_inverse=True)
    same, p = same.ravel(), one * SCALE
    t = same[f]
    whole = (t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])
    f, t = f[whole], t[whole]
    net, hold = ways(p, t), Hold()
    z = hold.push(bend(p, t, net, weights(p, t, net), closed(hold)))
    v, uv, f, rim = tailor(p, z, uv, f, same, hold)
    # Onto the bicycle.
    out = unit(np.array([np.cos(SWEEP), -.05, np.sin(SWEEP)]))
    ahead = unit(np.cross([0, 1, 0], out))
    ahead = ahead if ahead[2] < 0 else -ahead
    up = np.cross(out, ahead)
    up = up if up[1] > 0 else -up
    turn = np.stack([-out, ahead * np.cos(ROLL) + up * np.sin(ROLL), up * np.cos(ROLL) - ahead * np.sin(ROLL)], 1) @ np.stack([hold.side, hold.fore, hold.back], 1).T
    place = lambda q: (q - hold.middle) @ turn.T * SIZE + GRIP
    v = place(v)
    wrist = place(z[(p[:, 0] > .052) & (p[:, 0] < .060)].mean(0))
    along = unit(place(z[rim].mean(0)) - wrist)
    across = turn @ hold.side
    a, at, g = forearm(wrist, along, unit(across - along * (across @ along)), turn @ hold.back)
    flip = np.array([-1, 1, 1.])
    write(work / "hands.glb", [("handR", v, uv, f, "glove"), ("armR", a, at, g, "skin"), ("handL", v * flip, uv, f[:, ::-1], "glove"), ("armL", a * flip, at, g[:, ::-1], "skin")])
    print("glove", len(f), "arm", len(g), "triangles")


# --- pictures --------------------------------------------------------------------------------------------------
def clouds(n, low, high, seed):
    """Noise that repeats, with details from n/2^low down to n/2^high."""
    r = np.random.default_rng(seed)
    out = np.zeros((n, n))
    for o in range(low, high):
        k = 2 ** o
        g = np.pad(r.standard_normal((k, k)), 2, mode="wrap")
        at = int(2 * n / k)
        out += ni.zoom(g, n / k, order=3)[at:at + n, at:at + n] * .62 ** (o - low)
    return (out - out.mean()) / out.std()


def slopes(h, k):
    return (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k


def shown(c):
    c = np.clip(c, 0, 1)
    c = np.where(c < .0031308, c * 12.92, 1.055 * np.clip(c, 1e-6, None) ** (1 / 2.4) - .055)
    return Image.fromarray((np.clip(c, 0, 1) * 255).round().astype(np.uint8))


def leather(scan, work, rng):
    """The scan's folds and seams in tanned hide; its snap button, which bore a name, becomes a plain one."""
    j, blob = read(scan)
    v = j["bufferViews"][j["images"][0]["bufferView"]]
    im = np.asarray(Image.open(io.BytesIO(blob[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]])).convert("RGB")).astype(float) / 255
    y, x = np.mgrid[:1024, :1024]
    lint = ni.gaussian_filter(ni.maximum_filter((im.max(2) - im.min(2) > .13).astype(float), 9), 3)
    lint = np.clip(lint * 1.3, 0, 1)
    snap = np.hypot(x - 724.5, y - 717)
    hole = ni.gaussian_filter((snap < 24).astype(float), 1.5)[..., None]
    g = im @ [.3, .59, .11] * (1 - lint) + .42 * lint
    low, broad = ni.gaussian_filter(g, 14), ni.gaussian_filter(g, 60)
    seam = np.clip((g - low - .045) / .08, 0, 1)[..., None] * .75
    v = .62 + .9 * (low - broad) + .55 * (broad - broad.mean()) + 1.25 * np.clip(g - low, -.12, .10) + .028 * clouds(1024, 1, 5, 1) + .018 * clouds(1024, 4, 8, 2) + .012 * clouds(1024, 7, 10, 3)
    v = np.clip(v, .12, 1)[..., None]
    # Dark in the folds, rubbed lighter where it stands out.
    dark, tan, light = np.array([.022, .010, .006]), np.array([.084, .043, .026]), np.array([.23, .13, .08])
    c = np.where(v < .62, dark + (tan - dark) * (v / .62), tan + (light - tan) * ((v - .62) / .38))
    c = c * (1 - seam) + np.array([.62, .50, .34]) * seam
    soil = np.clip(.5 + .5 * clouds(1024, 2, 6, 5), 0, 1)[..., None] * .16
    c = c * (1 - soil) + np.array([.10, .065, .04]) * soil
    button = np.array([.20, .145, .075]) * (1 - .25 * (snap / 24) ** 2 + .35 * np.exp(-((x - 718) ** 2 + (y - 711) ** 2) / 60))[..., None]
    shown(c * (1 - hole) + button * hole).save(work / "glove.jpg", quality=90, subsampling=0)
    n = np.asarray(Image.open(work / "glove_normal.png").convert("RGB")).astype(float) / 127.5 - 1
    y, x = np.mgrid[:2048, :2048]
    snap = np.hypot(x - 1449, y - 1434)
    hole = ni.gaussian_filter((snap < 50).astype(float), 2)[..., None]
    tilt = np.exp(-((snap - 42) / 4) ** 2) * .8 + .15 * np.clip(snap / 46, 0, 1)
    dome = np.stack([(x - 1449) / np.maximum(snap, 1) * tilt, -(y - 1434) / np.maximum(snap, 1) * tilt, np.ones_like(tilt)], 2)
    n = n * (1 - hole) + dome * hole
    # The grain of the hide over it.
    cell = ni.gaussian_filter(rng.standard_normal((2048, 2048)), 1.6, mode="wrap")
    gx, gy = slopes(-np.abs(cell / cell.std()) * .6 + clouds(2048, 8, 11, 9) * .35, .085)
    n[..., 0] -= gx * (1 - hole[..., 0])
    n[..., 1] += gy * (1 - hole[..., 0])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(np.clip(n * 127.5 + 127.5, 0, 255).round().astype(np.uint8)).save(work / "glove_n.jpg", quality=80, subsampling=0)


def cells(n, k, seed):
    """Thin lines between scattered points."""
    q = np.random.default_rng(seed).random((k, k, 2))
    y, x = np.mgrid[:n, :n] / n * k
    best = np.full((n, n), 9.)
    second = best.copy()
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            a, b = x.astype(int) + i, y.astype(int) + j
            d = np.hypot(a + q[b % k, a % k, 0] - x, b + q[b % k, a % k, 1] - y)
            second = np.where(d < best, best, np.minimum(second, d))
            best = np.minimum(best, d)
    return second - best


def skin(work, rng, n=1024):
    """u round the arm, v from wrist to elbow; veins, freckles, hairs, the net of fine lines."""
    c1, c2, c3 = clouds(n, 1, 4, 11), clouds(n, 4, 8, 12), clouds(n, 6, 10, 13)
    x = np.mgrid[:n, :n][1] / n
    # The hairy, sunned side.
    back = np.exp(-((((x - .25 + .5) % 1) - .5) / .17) ** 2)
    c = np.array([.60, .385, .285]) * (1 + .07 * c1[..., None] * [.6, 1, 1.2] + .05 * c2[..., None] * [.5, 1, 1.1] + .02 * c3[..., None])
    c = c * (1 - .13 * back[..., None] * [.6, 1, 1.25])
    c = c * (1 - np.clip(clouds(n, 3, 6, 14) - .6, 0, 2)[..., None] * .05 * [0, 1.2, 1])
    sheet = Image.new("L", (n * 2, n * 2), 0)
    pen = ImageDraw.Draw(sheet)

    def vein(x, y, a, steps, width):
        p = [(x, y)]
        for _ in range(steps):
            a = .93 * (a + rng.normal(0, .09)) + .07 * np.pi / 2
            x += np.cos(a) * 9
            y += np.sin(a) * 9
            p.append((x, y))
        for o in (-2 * n, 0, 2 * n):
            pen.line([(q[0] + o, q[1]) for q in p], fill=255, width=width, joint="curve")
        return x, y, a
    for at, width in ((330, 15), (620, 12), (760, 9), (1500, 13), (1750, 9)):
        x, y, a = vein(at, -10, np.pi / 2, 80, width)
        vein(x, y, a + .35, 150, max(width - 3, 6))
        vein(x, y, a - .4, 150, max(width - 4, 5))
    lines = np.asarray(sheet.resize((n, n), Image.LANCZOS)).astype(float) / 255
    under = ni.gaussian_filter(lines, 5, mode=("nearest", "wrap"))
    c = c * (1 - (under / under.max())[..., None] * [.13, .045, .02])
    high = ni.gaussian_filter(lines, 6, mode=("nearest", "wrap")) * 3.2
    for _ in range(420):
        x, y = rng.random(2) * n
        if rng.random() > .25 + back[int(y), int(x)] * .75:
            continue
        r = rng.uniform(.9, 2.4) * (3 if rng.random() < .012 else 1)
        k = rng.uniform(.08, .3)
        i, j = np.arange(int(y) - 9, int(y) + 10), np.arange(int(x) - 9, int(x) + 10)
        spot = np.exp(-((j - x) ** 2 + ((i - y) ** 2)[:, None]) / r ** 2) * k
        c[np.ix_(i % n, j % n)] *= 1 - spot[..., None] * [.55, .85, 1]
    net, wide = np.clip(cells(n, 150, 4) / .28, 0, 1), np.clip(cells(n, 74, 5) / .16, 0, 1)
    high += net * .7 + wide * .75 + c3 * .12
    c *= (.955 + .03 * net + .02 * wide)[..., None]
    # Hairs: thin, lying outwards and down the arm.
    sheet = Image.new("L", (n * 2, n * 2), 0)
    pen = ImageDraw.Draw(sheet)
    for _ in range(3400):
        x, y = rng.random() * n * 2, rng.random() * n * 2
        if rng.random() > back[int(y / 2) % n, int(x / 2) % n] * .95 + .05:
            continue
        a = -np.pi / 2 + rng.normal(.45, .35)
        p = [(x, y)]
        for _ in range(9):
            a += rng.normal(.05, .07)
            x += np.cos(a) * rng.uniform(4, 8)
            y += np.sin(a) * 7
            p.append((x, y))
        pen.line(p, fill=int(rng.uniform(90, 230)), width=2)
    hair = np.asarray(sheet.resize((n, n), Image.LANCZOS)).astype(float) / 255
    c = c * (1 - .42 * hair[..., None]) + np.array([.10, .055, .03]) * .42 * hair[..., None]
    high += ni.gaussian_filter(hair, .8) * .6
    shown(c).save(work / "skin.jpg", quality=88, subsampling=0)
    gx, gy = slopes(high, .42)
    size = np.sqrt(1 + gx * gx + gy * gy)
    Image.fromarray((np.stack([.5 - gx / size * .5, .5 + gy / size * .5, .5 + .5 / size], 2) * 255).round().astype(np.uint8)).save(work / "skin_n.jpg", quality=78, subsampling=0)


if __name__ == "__main__":
    scan, work = map(Path, sys.argv[1:3])
    hands(work)
    rng = np.random.default_rng(7)
    leather(scan, work, rng)
    skin(work, rng)
