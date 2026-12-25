"""Packs the people: twenty-four Rocketbox avatars, their walks, talk and waiting laid onto their own bones.

Sources, as published by Microsoft (MIT), under data/raw/rocketbox:
  fbx/<Name>.fbx                        the avatar at rest
  tex/<Name>__<id>_<part>_<kind>.png    its pictures, 1024 wide: body, head, opacity; color, normal, specular
  clips/<clip>.fbx                      the movements
uv run --with ufbx,numpy,scipy,pillow,meshoptimizer python -I tools/assets/people.py [read] [pack] [picture]
"""
import ctypes
import itertools
import gc
import gzip
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
RAW, WORK = ROOT / "data/raw/rocketbox", ROOT / "data/work/people"
# Name, and where bare skin may show besides the hands: a arms, l legs, f feet, c chest.
WHO = [("Business_Female_01", "cf"), ("Business_Male_02", ""), ("Business_Male_04", ""), ("Female_Adult_01", "ac"), ("Female_Adult_02", "lfc"), ("Female_Adult_04", "c"),
       ("Female_Adult_05", "f"), ("Female_Adult_07", "c"), ("Female_Adult_08", "ac"), ("Female_Adult_09", "cf"), ("Female_Adult_14", "c"), ("Female_Adult_15", "lc"),
       ("Male_Adult_02", ""), ("Male_Adult_03", ""), ("Male_Adult_04", ""), ("Male_Adult_06", "a"), ("Male_Adult_07", "c"), ("Male_Adult_08", "a"),
       ("Male_Adult_10", "c"), ("Male_Adult_12", ""), ("Male_Adult_13", ""), ("Male_Adult_16", "ac"), ("Male_Adult_17", ""), ("Male_Adult_18", "")]
SIDES = ["Clavicle", "UpperArm", "Forearm", "Hand", "Thigh", "Calf", "Foot", "Toe0"]
FACE = ["MJaw", "MBottomLip", "MUpperLip", "RMouthCorner", "LMouthCorner", "REyeBlinkTop", "LEyeBlinkTop"]
BONES = ["Pelvis", "Spine", "Spine1", "Spine2", "Neck", "Head"] + [f"{s} {b}" for s in "LR" for b in SIDES] + FACE
# What small bones of the face go along with.
WITH = dict(LMouthBottom="MBottomLip", RMouthBottom="MBottomLip", MTongue="MBottomLip", RUpperlip="MUpperLip", LUpperlip="MUpperLip", RCaninus="MUpperLip", LCaninus="MUpperLip")
HEAD, HAND = BONES.index("Head"), (BONES.index("L Hand"), BONES.index("R Hand"))
WALKS = dict(f=["walk_neutral_01", "walk_neutral_02", "walk_neutral_03", "walk_self-assured", "walk_stroll_01", "walk_fast_01"],
             m=["walk_neutral_01", "walk_neutral_02", "walk_neutral_03", "walk_cool_01", "walk_stroll_01", "walk_fast_01"])
WAITS = ["idle_neutral_01", "idle_neutral_03", "idle_neutral_05", "idle_waiting_01"]
TALKS = ["gestic_talk_neutral_01", "gestic_talk_neutral_02", "gestic_talk_relaxed_01", "gestic_talk_excited_01"]
HEARS = ["gestic_listen_neutral_01", "gestic_listen_neutral_02", "gestic_listen_relaxed_01"]
TEXTS = "cell_phone_textmessage"
# On a chair with the hands in the lap, and at a table with the hands on it.
SITS = ["sit_chair_idle_neutral_01", "sit_chair_idle_relaxed_01", "sit_chair_idle_neutral_02", "sit_chair_idle_waiting_01"]
LEANS = ["sit_table_idle_neutral_01", "sit_table_idle_waiting_01", "sit_table_idle_relaxed_01", "sit_table_idle_neutral_02"]
DRINKS = "drink_drinking"
# Pictures of a round of the legs, and of a stay, ten a second.
WALK, STAY, RATE = 32, 96, 10
# Triangles of the coarser shapes.
FINE = (2800, 600)
# Triangles of the body drawn afar, where somebody is less than fifty points high.
AFAR = 260
BODY, HEADS, HAIR, PACK, SCARF, PHONE, WET, GLASS = range(8)
CELL, WIDE, HIGH = 682, 4096, 5968


# ---- out of the files

def done(target, **found):
    """A file has its name only once it is whole. Then gone at once: the reader falls over its own feet when it tidies up."""
    part = Path(target).with_suffix(".part.npz")
    np.savez(part, **found)
    os.replace(part, target)
    os._exit(0)


def read(source, target):
    """One file a process: the reader does not stand a second one."""
    import ufbx
    gc.disable()
    s = ufbx.load_file(source)
    nodes = list(s.nodes)
    m34 = lambda t: [[t.c0.x, t.c1.x, t.c2.x, t.c3.x * 0.01], [t.c0.y, t.c1.y, t.c2.y, t.c3.y * 0.01], [t.c0.z, t.c1.z, t.c2.z, t.c3.z * 0.01]]
    ids = [i for i, n in enumerate(nodes) if n.name.startswith("Bip01 ") and not n.name.endswith("Nub")]
    names = [nodes[i].name[6:] for i in ids]
    meshes = list(s.meshes)
    if not meshes:
        stack = s.anim_stacks[0]
        first, last, anim = stack.time_begin, stack.time_end, s.anim
        out = []
        for k in range(round((last - first) * 30) + 1):
            now = s.evaluate(anim, first + k / 30)
            every = list(now.nodes)
            out.append([m34(every[i].node_to_world) for i in ids])
        done(target, names=np.array(names), m=np.array(out, np.float32))
    m = meshes[0]
    skin = m.skin_deformers[0]
    place = np.array(m34(list(m.instances)[0].geometry_to_world))
    pos = np.array([(p.x, p.y, p.z) for p in m.vertices]) @ place[:, :3].T * 0.01 + place[:, 3]
    nor = np.array([(p.x, p.y, p.z) for p in m.vertex_normal.values]) @ place[:, :3].T
    uv = np.array([(p.x, p.y) for p in m.vertex_uv.values])
    clusters = list(skin.clusters)
    bones, weight = [], np.zeros((len(pos), len(clusters)), np.float32)
    for k, c in enumerate(clusters):
        bones.append(c.bone_node.name[6:])
        if c.num_weights:
            weight[np.asarray(c.vertices), k] = np.array(list(c.weights))
    faces = [(f.index_begin, f.num_indices) for f in m.faces]
    assert all(n == 3 for _, n in faces)
    done(target, pos=pos, nor=nor, uv=uv, vi=np.asarray(m.vertex_indices), ni=np.asarray(m.vertex_normal.indices), ui=np.asarray(m.vertex_uv.indices), first=np.array([f[0] for f in faces]),
         mat=np.asarray(m.face_material), mats=np.array([x.name for x in m.materials]), bones=np.array(bones), weight=weight, names=np.array(names), rest=np.array([m34(nodes[i].node_to_world) for i in ids]),
         parent=np.array([nodes[i].parent.name[6:] for i in ids]))


def clips_of(n, who):
    s = "f" if "Female" in who else "m"
    return [f"{s}_{WALKS[s][n % 6]}", f"{s}_{WALKS[s][(n + 2) % 6]}", f"{s}_{WAITS[n % 4]}", f"{s}_{TALKS[(n // 2) % 4]}", f"{s}_{HEARS[(n // 2) % 3]}", f"{s}_{TEXTS}",
            f"{s}_{SITS[(n + n // 4) % 4]}", f"{s}_{LEANS[(n + n // 4) % 4]}", f"{s}_{DRINKS}"]


def reading():
    jobs = [(RAW / "fbx" / f"{w}.fbx", WORK / f"{w}.npz") for w, _ in WHO] + [(RAW / "clips" / f"{c}.fbx", WORK / f"{c}.npz") for c in sorted({c for n, (w, _) in enumerate(WHO) for c in clips_of(n, w)} | {"f_walk_neutral_01", "m_walk_neutral_01"})]
    WORK.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(fetched, jobs))


def fetched(job, tries=6):
    """The reader falls over now and then, for no fault of the file."""
    source, target = job
    if target.exists() and target.stat().st_mtime >= source.stat().st_mtime:
        return
    for _ in range(tries):
        child = subprocess.run([sys.executable, "-I", __file__, "one", str(source), str(target)], stderr=subprocess.PIPE, text=True, errors="replace")
        if child.returncode == 0:
            return
    raise RuntimeError(f"{source} could not be read in {tries} tries; the last one ended with {child.returncode}:\n{child.stderr[-2000:]}")


# ---- moving

def full(m):
    out = np.zeros(m.shape[:-2] + (4, 4))
    out[..., :3, :] = m
    out[..., 3, 3] = 1
    return out


def pure(m):
    u, _, v = np.linalg.svd(m[..., :3, :3])
    return u @ v


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


class Body:
    """An avatar with its bones, and what a movement makes of them."""
    # They come facing south; whoever walks looks north, against z.
    ABOUT = np.diag([-1.0, 1, -1])

    def __init__(self, who):
        self.who, self.d = who, dict(np.load(WORK / f"{who}.npz"))
        names = [str(x) for x in self.d["names"]]
        self.rest = {b: full(m) for b, m in zip(names, self.d["rest"])}
        self.parent = {b: str(p) for b, p in zip(names, self.d["parent"])}
        self.turn = {b: pure(m) for b, m in self.rest.items()}
        self.order = []
        todo = ["Pelvis"]
        while todo:
            b = todo.pop(0)
            self.order.append(b)
            todo += [c for c in names if self.parent[c] == b]
        self.sex = "f" if "Female" in who else "m"
        still = Clip(f"{self.sex}_walk_neutral_01")
        self.calm = {b: np.linalg.inv(still.at("Head", 0)) @ still.at(b, 0) for b in FACE}
        self.high = self.rest["Pelvis"][1, 3]
        self.stands = np.median(still.m[:, still.of["Pelvis"], 1, 3])

    def index(self, b):
        """The bone that carries this one."""
        while b not in BONES:
            b = WITH.get(b) or self.parent.get(b) or "Pelvis"
        return BONES.index(b)

    def pose(self, turns, where, face):
        """Matrices for all bones out of their turns in the world and the place of the hips."""
        out = {}
        for b in self.order:
            m = np.eye(4)
            p = self.parent[b]
            if b in face:
                out[b] = out["Head"] @ np.linalg.inv(self.rest["Head"]) @ self.rest[b] @ face[b]
                continue
            m[:3, :3] = turns[b] if b in turns else out[p][:3, :3] @ self.turn[p].T @ self.turn[b]
            m[:3, 3] = where if b == "Pelvis" else out[p][:3, 3] + out[p][:3, :3] @ self.turn[p].T @ (self.rest[b][:3, 3] - self.rest[p][:3, 3])
            out[b] = m
        return out

    def skin(self, posed, b):
        r = np.eye(4)
        r[:3, :3], r[:3, 3] = self.turn[b], self.rest[b][:3, 3]
        return posed[b] @ np.linalg.inv(self.rest[b] if b in FACE else r)


class Clip:
    made = {}

    def __init__(self, name):
        if name not in Clip.made:
            z = np.load(WORK / f"{name}.npz")
            Clip.made[name] = ([str(x) for x in z["names"]], full(z["m"].astype(float)))
        self.names, self.m = Clip.made[name]
        self.of = {b: i for i, b in enumerate(self.names)}
        self.long = (len(self.m) - 1) / 30

    def at(self, b, second):
        f = min(second * 30, len(self.m) - 1)
        i = int(f)
        t = f - i
        return self.m[i, self.of[b]] * (1 - t) + self.m[min(i + 1, len(self.m) - 1), self.of[b]] * t

    def key(self, body, second):
        """Turns of the bones, place of the hips and look of the face at a time."""
        head = np.linalg.inv(self.at("Head", second))
        turns = {b: Body.ABOUT @ pure(self.at(b, second)) for b in body.order if b in self.of and b not in FACE and body.index(b) < BONES.index("MJaw") and not body.index(b) == HEAD or b == "Head"}
        # Metres of the clip in metres of the body, by the height of the hips; whoever sits is measured by somebody who stands.
        hips = np.median(self.m[:, self.of["Pelvis"], 1, 3])
        size = body.high / (hips if hips > 0.75 else body.stands)
        return turns, Body.ABOUT @ self.at("Pelvis", second)[:3, 3] * size, {b: np.linalg.inv(body.calm[b]) @ head @ self.at(b, second) for b in FACE}


def between(a, b, t):
    if t <= 0:
        return a
    if t >= 1:
        return b
    turns = {k: pure(a[0][k] * (1 - t) + b[0][k] * t) for k in a[0] if k in b[0]}
    return turns, a[1] * (1 - t) + b[1] * t, {k: a[2][k] * (1 - t) + b[2][k] * t for k in a[2]}


ARMS = ("Clavicle", "UpperArm", "Forearm", "Hand")


def seated(sit, up, body, sides="LR"):
    """The arms and the head of somebody who stands on a body that sits. A hand that would hang down beside the seat stays in the lap."""
    lean = sit[0]["Spine2"] @ up[0]["Spine2"].T
    turns = dict(sit[0])
    turns.update({b: lean @ up[0][b] for b in ("Neck", "Head")})
    raised = {b: lean @ t for b, t in up[0].items()}
    full_ = body.pose({**turns, **{b: t for b, t in raised.items() if b[:1] in "LR" and (b.split(" ")[-1] in ARMS or "Finger" in b)}}, sit[1], sit[2])
    for side in sides:
        # Metres over the hips.
        over = full_[f"{side} Hand"][1, 3] - full_["Pelvis"][1, 3]
        much = smooth((over - 0.03) / 0.16)
        for b in raised:
            if b[:1] == side and (b.split(" ")[-1] in ARMS or "Finger" in b):
                turns[b] = pure(sit[0][b] * (1 - much) + raised[b] * much)
    return turns, sit[1], up[2]


def moves(n, body):
    """All pictures of a body in the order of the game: two walks, one with the telephone; waiting, talking, listening, typing;
    sitting, chatting, leaning on a table, drinking and reading, all four on a chair."""
    one, two, wait, talk, hear, text, sit, table, drink = [Clip(c) for c in clips_of(n, body.who)]
    shots, paces, periods = [], [], []
    typing = text.key(body, 4.0)
    curl = None
    for clip, phone in ((one, False), (two, False), (one, True)):
        keys = [clip.key(body, k / WALK * clip.long) for k in range(WALK)]
        a, b = clip.key(body, 0)[1], clip.key(body, clip.long)[1]
        go = (b - a) * [1, 0, 1]
        paces.append(float(np.linalg.norm(go) / clip.long))
        periods.append(clip.long)
        mid = np.mean([k[1] for k in keys], 0) * [1, 0, 1] - go * (WALK - 1) / WALK / 2
        for k, (turns, where, face) in enumerate(keys):
            where = where - mid - go * k / WALK
            if phone:
                # Above the chest everything as when typing on the spot.
                lean = turns["Spine2"] @ typing[0]["Spine2"].T
                turns = {b: lean @ typing[0][b] if b.split(" ")[-1] in ("Clavicle", "UpperArm", "Forearm", "Hand", "Neck", "Head") or "Finger" in b else t for b, t in turns.items()}
                face = typing[2]
            shots.append((turns, where, face))
    calm = wait.key(body, 0)
    for clip in (wait, talk, hear, text):
        base = typing if clip is text else calm
        for k in range(STAY):
            key = clip.key(body, (4.0 if clip is text else 0.0) + k / RATE)
            # A stay begins and ends in the same attitude, so that any may follow any.
            shots.append(between(key, base, max(1 - smooth(k / 7), smooth((k - STAY + 11) / 11))))
    # The sips lie in the middle of what is taken of the clip.
    lap, sip = sit.key(body, 1.0), 0.0 if body.sex == "f" else 1.6
    for what in ("sit", "chat", "lean", "sip", "read"):
        def at(k):
            t = k / RATE
            # The legs stay where they are, or everybody would kick those across the table.
            still = sit.key(body, 1.0 + t)
            still = ({b: lap[0][b] if b == "Pelvis" or b.split(" ")[-1] in ("Thigh", "Calf", "Foot", "Toe0") else v for b, v in still[0].items()}, lap[1], still[2])
            return dict(sit=lambda: still, chat=lambda: seated(still, talk.key(body, t), body), lean=lambda: table.key(body, 1.0 + t),
                        sip=lambda: seated(still, drink.key(body, sip + t), body, "R"), read=lambda: seated(still, text.key(body, 4.0 + t), body, "R"))[what]()
        base = lap if what in ("sit", "chat") else at(0)
        shots += [between(at(k), base, max(1 - smooth(k / 7), smooth((k - STAY + 11) / 11))) for k in range(STAY)]
    posed = [body.pose(*s) for s in shots]
    # The hands keep the bend of their fingers, only the arms move.
    curl = {b: np.linalg.inv(body.skin(posed[0], b[:2] + "Hand")) @ body.skin(posed[0], b) for b in body.rest if "Finger" in b}
    grip = {b: np.linalg.inv(body.skin(posed[3 * WALK + 3 * STAY], b[:2] + "Hand")) @ body.skin(posed[3 * WALK + 3 * STAY], b) for b in body.rest if "Finger" in b}
    frames = np.stack([[body.skin(p, b)[:3] for b in BONES] for p in posed])
    return frames, paces, periods, curl, grip


# ---- shapes

def corners(body, curl):
    """The mesh in corners of its own, at rest but for the fingers; bones and weights by the short list."""
    d = body.d
    mats = [str(x) for x in d["mats"]]
    part = np.array([BODY if "body" in m else HEADS if "head" in m else HAIR for m in mats])[d["mat"]].repeat(3)
    at = (d["first"][:, None] + np.arange(3)).reshape(-1)
    vi, nor, uv = d["vi"][at], d["nor"][d["ni"][at]], d["uv"][d["ui"][at]]
    key = np.column_stack([vi, (nor * 40).round(), (uv * 8192).round(), part])
    _, first, ids = np.unique(key, axis=0, return_index=True, return_inverse=True)
    ids = ids.reshape(-1)
    bones = [str(b) for b in d["bones"]]
    w = d["weight"][vi[first]].astype(float)
    w /= w.sum(1, keepdims=True)
    move = np.stack([curl.get(b, np.eye(4)) for b in bones])
    m = np.einsum("nb,bij->nij", w, move)
    pos = np.einsum("nij,nj->ni", m[:, :3, :3], d["pos"][vi[first]]) + m[:, :3, 3]
    out = np.einsum("nij,nj->ni", m[:, :3, :3], nor[first])
    out /= np.linalg.norm(out, axis=1, keepdims=True) + 1e-9
    many = np.zeros((len(first), len(BONES)))
    for k, b in enumerate(bones):
        many[:, body.index(b)] += w[:, k]
    uv = np.column_stack([uv[first, 0], 1 - uv[first, 1]])
    return dict(pos=pos, nor=out, uv=uv, w=many, part=part[first].astype(int)), ids.reshape(-1, 3), move


def islands(n, tris):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    e = np.concatenate([tris[:, :2], tris[:, 1:]])
    return connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), directed=False)[1]


def zones(v, tris):
    """What a dye reaches: 2 worn above, 1 worn below, 0 shoes, skin and hair; and which corners are wet."""
    own = islands(len(v["pos"]), tris)
    leg = [BONES.index(f"{s} {b}") for s in "LR" for b in ("Thigh", "Calf")]
    foot = [BONES.index(f"{s} {b}") for s in "LR" for b in ("Foot", "Toe0")]
    high = np.zeros(len(own), int)
    for k in np.unique(own):
        at = own == k
        w = v["w"][at].mean(0)
        if v["part"][at][0] != BODY or w[list(HAND)].sum() > 0.5 or w[foot].sum() > 0.35:
            continue
        high[at] = 1 if w[leg].sum() + w[0] * 0.7 > 0.6 and v["pos"][at, 1].max() < 1.2 else 2
    # Eyes and mouth are pieces of their own in the lower left corner of the picture of the head.
    wet = np.zeros(len(own), bool)
    for k in np.unique(own[v["part"] == HEADS]):
        at = own == k
        wet[at] = v["uv"][at, 0].max() < 0.37 and v["uv"][at, 1].min() > 0.55
    v["part"] = np.where(wet, WET, v["part"])
    return high


def struck(tri, frm, way):
    """How far the last piece of a mesh lies from each point along its way; -1 where nothing is."""
    a, e, f = tri[:, 0], tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]
    out = np.full(len(frm), -1.0)
    for i, (o, d) in enumerate(zip(frm, way)):
        h = np.cross(d, f)
        det = (e * h).sum(1)
        ok = np.abs(det) > 1e-12
        inv = np.where(ok, 1 / np.where(ok, det, 1), 0)
        s = o - a
        u = (s * h).sum(1) * inv
        q = np.cross(s, e)
        w = (q @ d) * inv
        t = (f * q).sum(1) * inv
        hit = ok & (u >= 0) & (w >= 0) & (u + w <= 1) & (t > 0)
        if hit.any():
            out[i] = t[hit].max()
    return out


def sheet(points, closed):
    """Triangles of a net of points, row by row."""
    r, c = points.shape[:2]
    q = []
    for i in range(r - 1):
        for j in range(c if closed else c - 1):
            a, b = i * c + j, i * c + (j + 1) % c
            q += [(a, b, a + c), (b, b + c, a + c)]
    return np.array(q)


def bent(pos, tris):
    n = np.zeros_like(pos)
    f = np.cross(pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]])
    # Seams closed by place.
    _, same = np.unique((pos * 5000).round(), axis=0, return_inverse=True)
    same = same.reshape(-1)
    total = np.zeros((same.max() + 1, 3))
    for k in range(3):
        np.add.at(total, same[tris[:, k]], f)
    n = total[same]
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


def even(x, times, closed=False):
    for _ in range(times):
        a = np.roll(x, 1, 0) if closed else np.concatenate([x[:1], x[:-1]])
        b = np.roll(x, -1, 0) if closed else np.concatenate([x[1:], x[-1:]])
        x = (a + x * 2 + b) / 4
    return x


def add(v, tris, pos, faces, uv, w, part, flip=False):
    n = bent(pos, faces)
    base = len(v["pos"])
    if flip:
        faces, n = faces[:, ::-1], -n
    for k, a in dict(pos=pos, nor=n, uv=uv, w=w, part=np.full(len(pos), part)).items():
        v[k] = np.concatenate([v[k], a])
    return np.concatenate([tris, faces + base])


def nearest(v, own, pos):
    from scipy.spatial import cKDTree
    d, i = cKDTree(v["pos"][own]).query(pos, 4)
    k = 1 / (d + 0.004)
    return (v["w"][own][i] * (k / k.sum(1, keepdims=True))[..., None]).sum(1)


def scarf(v, tris, body, solid):
    """A scarf laid round the neck, both ends down the chest."""
    neck, head = body.rest["Neck"][:3, 3], body.rest["Head"][:3, 3]
    n, m = 44, 14
    phi = np.arange(n + 1) / n * 2 * np.pi
    way = np.column_stack([np.sin(phi), 0 * phi, np.cos(phi)])
    base = neck * 0.45 + head * 0.55
    base = base + [0, -0.018, -0.004]
    far = np.max([struck(solid, np.tile(base + [0, h, 0], (n + 1, 1)), way) for h in (-0.03, 0, 0.03)], 0)
    far = even(np.clip(far, 0.058, 0.098)[:-1], 3, True)
    far = np.append(far, far[0])
    psi = np.arange(m) / m * 2 * np.pi
    rows = []
    for i, p in enumerate(phi):
        # Pulled down and open in front, folds that run round and change on their way.
        front = (1 + np.cos(p)) / 2
        fold = 1 + 0.17 * np.sin(3 * psi + 2 * p) + 0.09 * np.sin(5 * psi - 3 * p + 1)
        thick, tall = (0.019 + 0.008 * front) * fold, (0.043 + 0.010 * front) * fold
        r = far[i] + 0.016 + 0.014 * front + np.cos(psi) * thick
        y = np.sin(psi) * tall - 0.030 * front + 0.006 * np.sin(2 * p + 0.6)
        rows.append(np.column_stack([base[0] + np.sin(p) * r, base[1] + y - (r - far[i]) * 0.35, base[2] + np.cos(p) * r]))
    net = np.array(rows)
    faces = sheet(net, True)
    uv = np.column_stack([np.repeat(phi / (2 * np.pi), m), np.tile(np.abs(psi / np.pi - 1), n + 1)])
    w = np.zeros((net.shape[0] * m, len(BONES)))
    w[:, BONES.index("Neck")], w[:, BONES.index("Spine2")] = 0.55, 0.45
    pos = net.reshape(-1, 3)
    out = bent(pos, faces)
    flip = ((pos - np.repeat(net.mean(1), m, 0)) * out).sum() < 0
    tris = add(v, tris, pos, faces, uv, w, SCARF, flip)
    torso = (v["part"] == BODY) & (v["w"][:, BONES.index("Spine1")] + v["w"][:, BONES.index("Spine2")] + v["w"][:, BONES.index("Spine")] > 0.5)
    for side, long, wide in ((-1, 0.31, 0.088), (1, 0.23, 0.082)):
        r, c = 18, 9
        s, t = np.meshgrid(np.linspace(-0.5, 0.5, c), np.linspace(0, 1, r))
        x = base[0] + side * (0.026 + 0.010 * t) + s * wide * (0.72 + 0.28 * t)
        y = base[1] - 0.045 - t * long
        z = struck(solid, np.column_stack([x.ravel(), y.ravel(), np.full(x.size, -0.02)]), np.tile([0, 0, 1.0], (x.size, 1))).reshape(r, c) - 0.02
        z = np.maximum.accumulate(np.where(z < 0, 0.05, z)[::-1], 0)[::-1] * 0.3 + np.where(z < 0, 0.05, z) * 0.7
        z = even(even(z, 4).T, 4).T
        z = z + 0.019 + 0.008 * np.sin(s * 13 + side + t * 1.5) * (0.5 + t * 0.5) + 0.009 * (side > 0) - 0.010 * (np.abs(s) * 2) ** 3 + (1 - smooth(t * 6)) * 0.022
        net = np.stack([x, y, z], -1)
        faces = sheet(net, False)
        pos = net.reshape(-1, 3)
        uv = np.column_stack([(t * long * 1.6).ravel(), (s + 0.5).ravel()])
        tris = add(v, tris, pos, faces, uv, nearest(v, np.flatnonzero(torso), pos), SCARF, bent(pos, faces)[:, 2].sum() < 0)
    return tris


def backpack(v, tris, body, solid, chest):
    """A pack on the back; its straps run over the shoulders and under the arms, laid on whatever is worn."""
    top, low = body.rest["Neck"][1, 3], body.rest["Pelvis"][1, 3]
    tall = (top - low) * 0.80
    mid = low + 0.10 + tall / 2
    grid = np.array([(x, y) for x in (-0.09, 0, 0.09) for y in np.linspace(mid - tall * 0.3, mid + tall * 0.3, 6)])
    far = struck(solid, np.column_stack([grid, np.zeros(len(grid))]), np.tile([0, 0, -1.0], (len(grid), 1)))
    back = -np.percentile(far, 80)
    spine = np.zeros(len(BONES))
    spine[BONES.index("Spine2")], spine[BONES.index("Spine1")] = 0.7, 0.3

    def block(middle, size, sharp, r=22, c=36):
        a, b = np.meshgrid(np.linspace(-np.pi, np.pi, c), np.linspace(-np.pi / 2, np.pi / 2, r))
        f = lambda t, e: np.sign(t) * np.abs(t) ** e
        p = np.stack([f(np.cos(b), sharp) * f(np.sin(a), sharp), f(np.sin(b), sharp), f(np.cos(b), sharp) * f(np.cos(a), sharp)], -1)
        # Fuller below than above, sagging a little.
        p = p * [1, 1, 1 - 0.16 * 0]
        full_ = 1 - 0.22 * smooth((p[..., 1:2] + 0.2) / 1.2)
        p = np.concatenate([p[..., :1] * (0.94 + 0.06 * full_), p[..., 1:2], p[..., 2:] * full_], -1)
        return p * np.array(size) / 2 + middle
    wide, deep = 0.285, 0.145
    parts = [block([0, mid, back - deep / 2 + 0.012], [wide, tall, deep], 0.42), block([0, mid - tall * 0.17, back - deep - 0.004], [wide * 0.76, tall * 0.50, 0.075], 0.40)]
    for net in parts:
        pos, faces = net.reshape(-1, 3), sheet(net, False)
        n = bent(pos, faces)
        flip = ((pos - pos.mean(0)) * n).sum() < 0
        n = -n if flip else n
        # The side away from the back has its own drawing, seams and zips; the rest is plain canvas.
        outer = n[:, 2] < -0.35
        u = np.where(outer, (0.5 - pos[:, 0] / 0.32) * 0.5, 0.5 + np.clip(0.5 + pos[:, 2] / 0.5, 0, 1) * 0.48)
        uv = np.column_stack([u, np.clip((mid + tall / 2 - pos[:, 1]) / tall, 0, 1)])
        tris = add(v, tris, pos, faces, uv, np.tile(spine, (len(pos), 1)), PACK, flip)
    torso = np.flatnonzero((v["part"] == BODY) & (v["w"][:, [BONES.index(b) for b in ("L Forearm", "R Forearm", "L Hand", "R Hand")]].sum(1) < 0.2))
    turn = lambda t: np.column_stack([np.sin(t), 0 * t, np.cos(t)])
    for side in (-1, 1):
        arm = body.rest[("L" if body.rest["L UpperArm"][0, 3] * side > 0 else "R") + " UpperArm"][:3, 3]
        x = arm[0] * 0.60
        # Over the shoulder, seen from inside the chest straight up.
        z = np.linspace(back + 0.03, 0.045, 9)
        frm = np.column_stack([np.full(9, x), np.full(9, arm[1] - 0.12), z])
        r = struck(chest, frm, np.tile([0, 1.0, 0], (9, 1)))
        good = r > 0
        r = np.interp(np.arange(9), np.arange(9)[good], r[good])
        over, up = frm + np.outer(r, [0, 1.0, 0]), np.tile([0, 1.0, 0], (9, 1))
        # Down the chest, round under the arm and back to the foot of the pack, seen from the middle of the body.
        t = np.linspace(0, 1, 26)
        angle = np.interp(t, [0, 0.45, 0.75, 1], np.radians([44, 52, 95, 152]))
        y = np.interp(t, [0, 0.45, 0.75, 1], [arm[1] - 0.045, arm[1] - 0.21, arm[1] - 0.29, mid - tall * 0.36])
        angle, y = even(angle, 6), even(y, 6)
        way = turn(angle * side)
        frm = np.column_stack([np.zeros(26), y, np.full(26, -0.015)])
        r = struck(chest, frm, way)
        good = (r > 0.05) & (r < 0.26)
        r = np.interp(t, t[good], r[good])
        path = np.concatenate([over, frm + way * r[:, None]])
        out = np.concatenate([up, way])
        path, out = even(path, 5), even(out, 6)
        out /= np.linalg.norm(out, axis=1, keepdims=True)
        run = np.gradient(path, axis=0)
        cross = np.cross(out, run)
        cross /= np.linalg.norm(cross, axis=1, keepdims=True) + 1e-9
        net = np.stack([path + cross * off * 0.050 + out * lift for off, lift in ((-0.5, -0.002), (-0.46, 0.010), (0, 0.013), (0.46, 0.010), (0.5, -0.002))], 1)
        n = len(path)
        faces, pos = sheet(net, False), net.reshape(-1, 3)
        uv = np.column_stack([np.tile([0.52, 0.55, 0.6, 0.65, 0.68], n), np.repeat(np.linspace(0, 1, n), 5)])
        flip = (bent(pos, faces) * np.repeat(out, 5, 0)).sum() < 0
        tris = add(v, tris, pos, faces, uv, nearest(v, torso, pos), PACK, flip)
    return tris


def phone(v, tris, body, frames, at):
    """A telephone in the hand that comes nearer to the face when typing."""
    f = frames[at]
    put = lambda k, p: f[k, :, :3] @ p + f[k, :, 3]
    eyes = put(HEAD, body.rest["Head"][:3, 3] + [0, 0.10, 0.08])
    hands = []
    for k in HAND:
        # The palm: what hangs on the hand, without its back.
        own = (v["w"][:, k] > 0.9) & (v["part"] == BODY)
        p = v["pos"][own] @ f[k, :, :3].T + f[k, :, 3]
        hands.append((np.linalg.norm(p.mean(0) - eyes), k, p))
    _, k, p = min(hands, key=lambda h: h[0])
    middle = p.mean(0)
    look = eyes - middle
    look /= np.linalg.norm(look)
    wrist = put(k, body.rest[BONES[k]][:3, 3])
    up = middle - wrist
    up -= look * (up @ look)
    up /= np.linalg.norm(up)
    right = np.cross(up, look)
    at_ = middle + up * 0.045 + look * 0.022
    size = np.array([0.072, 0.148, 0.0085]) / 2
    pos, uv, faces = [], [], []
    for axis in range(3):
        for sign in (-1, 1):
            a, b = [i for i in range(3) if i != axis]
            base = len(pos)
            for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                c = np.zeros(3)
                c[axis], c[a], c[b] = sign, s, t
                pos.append(at_ + right * c[0] * size[0] + up * c[1] * size[1] + look * c[2] * size[2])
                # The left half of its picture is the lit glass, the right half the case.
                uv.append(((s + 1) / 4, (1 - t) / 2) if axis == 2 and sign > 0 else (0.75, 0.5))
            q = [(0, 1, 2), (0, 2, 3)]
            n = np.cross(pos[base + 1] - pos[base], pos[base + 2] - pos[base])
            c = np.array([right, up, look])[axis] * sign
            faces += [tuple(base + i for i in (x if n @ c > 0 else x[::-1])) for x in q]
    pos = (np.array(pos) - f[k, :, 3]) @ np.linalg.inv(f[k, :, :3]).T
    w = np.zeros((len(pos), len(BONES)))
    w[:, k] = 1
    base = len(v["pos"])
    faces = np.array(faces)
    n = np.repeat(np.cross(pos[faces[::2, 1]] - pos[faces[::2, 0]], pos[faces[::2, 2]] - pos[faces[::2, 0]]), 4, 0)
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    for key, a in dict(pos=pos, nor=n, uv=np.array(uv), w=w, part=np.full(len(pos), PHONE)).items():
        v[key] = np.concatenate([v[key], a])
    return np.concatenate([tris, faces + base]), k


def glass(v, tris, body, frames, at):
    """A small beer or a coffee in the right hand, upright when the hand rests. The upper hem, white with foam or milk, is told by its zone."""
    k = HAND[1]
    f = frames[at, k]
    own = (v["w"][:, k] > 0.9) & (v["part"] == BODY)
    p = v["pos"][own] @ f[:, :3].T + f[:, 3]
    wrist = f[:, :3] @ body.rest[BONES[k]][:3, 3] + f[:, 3]
    reach = p.mean(0) - wrist
    reach[1] = 0
    middle = p.mean(0) + reach / np.linalg.norm(reach) * 0.028
    pos, nor, faces, zone = [], [], [], []
    rings = [(0.027, -0.045, 0), (0.033, 0.04, 0), (0.033, 0.04, 2), (0.0345, 0.056, 2)]
    many = 12
    for r, y, z in rings:
        for i in range(many):
            a = 2 * np.pi * i / many
            pos.append(middle + [r * np.cos(a), y, r * np.sin(a)])
            nor.append([np.cos(a), 0.05, np.sin(a)])
            zone.append(z)
    for a in (0, 2 * many):
        faces += [(a + i, a + many + i, a + (i + 1) % many) for i in range(many)] + [(a + many + i, a + many + (i + 1) % many, a + (i + 1) % many) for i in range(many)]
    for ring, up in ((0, -1), (3, 1)):
        base = len(pos)
        for i in range(many):
            pos.append(pos[ring * many + i])
            nor.append([0, up, 0])
            zone.append(rings[ring][2])
        faces += [(base, base + i + 1, base + i) if up > 0 else (base, base + i, base + i + 1) for i in range(1, many - 1)]
    back = np.linalg.inv(f[:, :3])
    pos = (np.array(pos) - f[:, 3]) @ back.T
    nor = np.array(nor, float) @ f[:, :3]
    nor /= np.linalg.norm(nor, axis=1, keepdims=True)
    w = np.zeros((len(pos), len(BONES)))
    w[:, k] = 1
    base = len(v["pos"])
    for key, a in dict(pos=pos, nor=nor, uv=np.tile([0.75, 0.5], (len(pos), 1)), w=w, part=np.full(len(pos), GLASS)).items():
        v[key] = np.concatenate([v[key], a])
    return np.concatenate([tris, np.array(faces) + base]), np.array(zone)


def coarser(v, tris, want):
    """Fewer triangles of the same corners; every part gives its share, the face the least."""
    from meshoptimizer import simplifier
    from meshoptimizer._loader import lib
    # The package leaves the kinds of some arguments open, and numbers with a point then do not get through.
    many, one = ctypes.c_size_t, ctypes.c_float
    lib.meshopt_simplifyWithAttributes.argtypes = [ctypes.c_void_p, ctypes.c_void_p, many, ctypes.c_void_p, many, many, ctypes.c_void_p, many, ctypes.c_void_p, many, ctypes.c_void_p, many, one, ctypes.c_uint, ctypes.c_void_p]
    lib.meshopt_simplifyWithAttributes.restype = many
    part = v["part"][tris[:, 0]]
    out = []
    main = np.isin(part, (BODY, HEADS, HAIR))
    # Inside the mouth nobody looks from afar; eyes stay.
    for p, n in ((BODY, want * 0.55), (HEADS, want * 0.33), (HAIR, want * 0.12), (WET, 60 if want > 1000 else 12), (SCARF, want * 0.12), (PACK, want * 0.12), (PHONE, 12), (GLASS, 40 if want > 1000 else 16)):
        t = tris[part == p]
        if not len(t):
            continue
        n = max(int(n), 8)
        if len(t) > n:
            idx = t.reshape(-1).astype(np.uint32)
            new = np.zeros(len(idx), np.uint32)
            attr = np.column_stack([v["nor"], v["uv"] * 3]).astype(np.float32)
            got = simplifier.simplify_with_attributes(new, idx, np.ascontiguousarray(v["pos"], np.float32), np.ascontiguousarray(attr), np.array([0.25, 0.25, 0.25, 0.6, 0.6], np.float32), target_index_count=n * 3, target_error=1.0, options=0)
            t = new[:got].reshape(-1, 3).astype(tris.dtype)
        out.append(t)
    del main
    return np.concatenate(out)


def afar(v, tris, high, want):
    """A body for the distance. Seams keep the other simplifier from going this far, so here corners of one place are taken as one; afterwards every triangle looks for corners that lie together on the picture."""
    from meshoptimizer import simplifier
    part, out, extra = v["part"][tris[:, 0]], [], []
    # Neither eyes nor what is held in the hand can be made out.
    for p, n in ((BODY, want * 0.6), (HEADS, want * 0.12), (HAIR, want * 0.28), (SCARF, 16), (PACK, 16)):
        t = tris[part == p]
        if not len(t):
            continue
        used = np.unique(t)
        _, first, place = np.unique(v["pos"][used].round(3), axis=0, return_index=True, return_inverse=True)
        place = place.reshape(-1)
        joined = np.zeros(len(v["pos"]), np.int64)
        joined[used] = place
        t = joined[t]
        t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 2] != t[:, 0])]
        idx, spot = t.reshape(-1).astype(np.uint32), np.ascontiguousarray(v["pos"][used][first], np.float32)
        new = np.zeros(len(idx), np.uint32)
        got = simplifier.simplify(new, idx, spot, target_index_count=int(n) * 3, target_error=1.0)
        twins = [used[place == k][:6] for k in range(len(first))]
        for tri in new[:got].reshape(-1, 3):
            some = list(itertools.product(*(twins[k] for k in tri)))
            uv = v["uv"][np.array(some)]
            wide = np.abs(uv - np.roll(uv, 1, 1)).sum(2)
            best = int(wide.sum(1).argmin())
            pick, wide = list(some[best]), wide[best]
            # A triangle across a seam takes its colour from one side: the odd corner gets a twin with the place of its neighbour on the picture.
            if wide.max() > 0.18:
                near = int(wide.argmin())
                odd = (near + 1) % 3
                extra.append((pick[odd], pick[near]))
                pick[odd] = len(v["pos"]) + len(extra) - 1
            out.append(pick)
    if extra:
        of, like = np.array(extra).T
        v = {k: np.concatenate([a, a[like if k == "uv" else of]]) for k, a in v.items()}
        high = np.concatenate([high, high[like]])
    return v, np.array(out), high


def ordered(tris, n):
    from meshoptimizer._loader import lib
    one = np.ascontiguousarray(tris.reshape(-1), np.uint32)
    new = np.zeros_like(one)
    p = ctypes.POINTER(ctypes.c_uint)
    lib.meshopt_optimizeVertexCache(new.ctypes.data_as(p), one.ctypes.data_as(p), ctypes.c_size_t(len(one)), ctypes.c_size_t(n))
    return new.astype(np.int64)


def cell(n, part):
    """Where a picture lies on the sheet: left, top, width, height."""
    if part in (BODY, HEADS, WET):
        return n % 6 * CELL, n // 6 * CELL + (0 if part == BODY else 4 * CELL), CELL, CELL
    if part == GLASS:
        return cell(n, PHONE)
    if part == HAIR:
        return n % 16 * 256, 8 * CELL + n // 16 * 256, 256, 256
    return {PACK: (2560, 8 * CELL + 256, 512, 256), SCARF: (2048, 8 * CELL + 256, 512, 256), PHONE: (3072, 8 * CELL + 256, 256, 256)}[part]


def one_person(n):
    who, _ = WHO[n]
    body = Body(who)
    frames, paces, periods, curl, _ = moves(n, body)
    v, tris, _ = corners(body, curl)
    high = zones(v, tris)
    np.savez(WORK / f"zones_{who}.npz", uv=v["uv"], w=v["w"], part=v["part"], tris=tris, zone=high)
    arms = [BONES.index(f"{s} {b}") for s in "LR" for b in ("UpperArm", "Forearm", "Hand")]
    skin_ = (v["part"] == BODY) | (v["part"] == HEADS)
    solid = v["pos"][tris[skin_[tris[:, 0]] & (v["w"][tris][:, :, arms].sum(2).max(1) < 0.55)]]
    chest = v["pos"][tris[(v["part"][tris[:, 0]] == BODY) & (v["w"][tris][:, :, arms].sum(2).max(1) < 0.75)]]
    tris = scarf(v, tris, body, solid)
    tris = backpack(v, tris, body, solid, chest)
    tris, hand = phone(v, tris, body, frames, 3 * WALK + 3 * STAY)
    before = len(v["pos"])
    tris, foam = glass(v, tris, body, frames, 3 * WALK + 7 * STAY)
    high = np.concatenate([high, np.zeros(before - len(high), int), foam])
    lods = [tris] + [coarser(v, tris, k) for k in FINE]
    v, last, high = afar(v, tris, high, AFAR)
    lods.append(last)
    lods = [ordered(t, len(v["pos"])) for t in lods]
    # Corners in the order they are first asked for.
    every = np.concatenate(lods)
    used, first = np.unique(every, return_index=True)
    order = used[np.argsort(first)]
    new = np.zeros(len(v["pos"]), np.int64)
    new[order] = np.arange(len(order))
    v = {k: a[order] for k, a in v.items()}
    high, lods = high[order], [new[t] for t in lods]
    # Three bones a corner.
    top = np.argsort(-v["w"], 1)[:, :3]
    w = np.take_along_axis(v["w"], top, 1)
    w /= w.sum(1, keepdims=True)
    # Soles on the ground: the lowest corners, picture by picture.
    own = np.unique(lods[1])
    own = own[(v["pos"][own, 1] < 0.35) & (v["part"][own] == BODY)]
    f = frames
    lows = np.array([((np.einsum("nbj,nj->nb", f[k][:, 1, :3][top[own]], v["pos"][own]) + f[k][:, 1, 3][top[own]]) * w[own]).sum(1).min() for k in range(len(f))])
    # What may follow each other stands on one ground.
    s = stretches()
    for a, b in s[:3] + [(s[3][0], s[5][1]), s[6], (s[7][0], s[8][1]), s[9], (s[10][0], s[11][1])]:
        f[a:b, :, 1, 3] -= np.percentile(lows[a:b], 40)
        lows[a:b] -= np.percentile(lows[a:b], 40)
    # How high the chair has to be: what is lowest around the hips.
    a = s[7][0]
    pose_ = lambda k, c: (np.einsum("cbij,cj->cbi", f[k][top[c]][:, :, :, :3], v["pos"][c]) + f[k][top[c]][:, :, :, 3]) * w[c][:, :, None]
    round_ = np.flatnonzero((v["part"] == BODY) & (v["w"][:, [BONES.index("Pelvis"), BONES.index("L Thigh"), BONES.index("R Thigh")]].sum(1) > 0.8))
    there = pose_(a, round_).sum(1)
    seat = np.percentile(there[(np.abs(there[:, 2] + 0.03) < 0.12)][:, 1], 4)
    at = np.array([cell(n, p) for p in range(8)])[v["part"]]
    uv = (at[:, :2] + 1 + np.clip(v["uv"], 0, 1) * (at[:, 2:] - 2)) / [WIDE, HIGH]
    about = dict(name=who, man=body.sex == "m", paces=[round(p, 4) for p in paces], periods=[round(p, 4) for p in periods], high=round(float(v["pos"][:, 1].max()), 3), hand=int(hand), seat=round(float(seat), 3), lows=[round(float(lows.min()), 3), round(float(lows.max()), 3)])
    return about, dict(pos=v["pos"], nor=v["nor"], uv=uv, joints=np.column_stack([top, v["part"]]), weights=np.column_stack([(w * 255).round(), high * 100])), lods, f


def stretches():
    out, at = [], 0
    for long in (WALK,) * 3 + (STAY,) * 9:
        out.append((at, at + long))
        at += long
    return out


def planes(a, bytes_):
    """Numbers as steps from one to the next, low bytes first, high bytes after: that packs well."""
    d = np.diff(a.astype(np.int64), prepend=0)
    return b"".join(((d >> (8 * k)) & 255).astype(np.uint8).tobytes() for k in range(bytes_))


def pack():
    with ProcessPoolExecutor(6) as pool:
        return list(pool.map(one_person, range(len(WHO))))


def write(made):
    people, corner, index, parts = [], 0, 0, []
    for about, v, lods, _ in made:
        about["lods"] = []
        about["first"], about["corners"] = corner, len(v["pos"])
        for t in lods:
            about["lods"].append([index, len(t)])
            index += len(t)
        corner += len(v["pos"])
        people.append(about)
        print(about["name"], "corners", about["corners"], "triangles", [x[1] // 3 for x in about["lods"]], "paces", about["paces"], "soles", about["lows"], "seat", about["seat"], "hand", BONES[about["hand"]])
    whole = {k: np.concatenate([m[1][k] for m in made]) for k in made[0][1]}
    small = lambda a, s, k: (np.clip(a, -s, s) / s * k).round()
    for column in small(whole["pos"], 2.2, 32767).T:
        parts.append(planes(column, 2))
    for column in small(whole["nor"], 1, 127).T:
        parts.append(planes(column, 1))
    for column in (whole["uv"] * 65535).round().T:
        parts.append(planes(column, 2))
    for column in np.column_stack([whole["joints"], whole["weights"]]).T:
        parts.append(planes(column, 1))
    parts.append(planes(np.concatenate([t for m in made for t in m[2]]), 2))
    # The movements of a bone one after the other in time.
    f = np.stack([m[3] for m in made])
    many = f.shape[1]
    q = (f.transpose(0, 2, 3, 4, 1).reshape(-1) * 6000).round()
    assert np.abs(q).max() < 32767
    parts.append(planes(q, 2))
    head = dict(people=people, bones=BONES, walk=WALK, stay=STAY, rate=RATE, pictures=many, corners=corner, index=index)
    (ROOT / "public/models/people.json").write_text(json.dumps(head, separators=(",", ":")))
    path = ROOT / "public/models/people.bin.gz"
    path.write_bytes(gzip.compress(b"".join(parts), 9, mtime=0))
    print("corners", corner, "triangles", index // 3, "movements", len(q) * 2 // 1024, "KB; packed", path.stat().st_size // 1024, "KB; movements alone", len(gzip.compress(parts[-1], 9)) // 1024, "KB")


# ---- pictures

LUMA = np.array([0.2126, 0.7152, 0.0722])


def plain(a):
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def shown(a):
    a = np.clip(a, 0, 1)
    return np.where(a <= 0.0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - 0.055)


def source(who, key, size, kind="RGB"):
    from PIL import Image
    found = sorted((RAW / "tex").glob(f"{who}__*_{key}.png"))
    return np.asarray(Image.open(found[0]).convert(kind).resize((size, size), Image.LANCZOS)).astype(np.float32) / 255 if found else None


def spread(a, known):
    """Colour runs on over what the picture leaves empty, so that no dark hem shows from afar."""
    from scipy.ndimage import distance_transform_edt
    i = distance_transform_edt(~known, return_distances=False, return_indices=True)
    return a[i[0], i[1]]


def soft(mask, median, blur):
    from PIL import Image, ImageFilter
    m = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8))
    return np.asarray(m.filter(ImageFilter.MedianFilter(median)).filter(ImageFilter.GaussianBlur(blur))).astype(np.float32) / 255


def off(a, ref):
    """How far a colour is from another: less strict about light than about tint."""
    e = 0.02
    la, lr = np.log(a + e), np.log(ref + e)
    light, tint = la.mean(-1) - lr.mean(), (la - la.mean(-1, keepdims=True)) - (lr - lr.mean())
    return np.sqrt((light * 0.55) ** 2 + (tint ** 2).sum(-1) * 5)


def drawn(z, size, pick):
    """A map of the triangles of the body picture that some rule picks."""
    from PIL import Image, ImageDraw
    im = Image.new("L", (size, size))
    d = ImageDraw.Draw(im)
    t = z["tris"]
    for uv in z["uv"][t[pick]] * size:
        d.polygon([tuple(p) for p in uv], fill=255, outline=255)
    return np.asarray(im) > 0


def person(n):
    who, bare = WHO[n]
    z = dict(np.load(WORK / f"zones_{who}.npz"))
    t, w = z["tris"], z["w"]
    share = lambda *names: sum(w[t][:, :, BONES.index(b)].mean(1) for b in names)
    body = z["part"][t[:, 0]] == BODY
    both = lambda b: [f"L {b}", f"R {b}"]
    S = CELL
    a = plain(source(who, "body_color", S))
    hands = drawn(z, S, body & (share(*both("Hand")) > 0.5))
    known = drawn(z, S, body)
    ref = np.median(a[hands], 0)
    allowed = np.zeros_like(hands)
    for key, names in dict(a=both("UpperArm") + both("Forearm"), l=both("Thigh") + both("Calf"), f=both("Foot") + both("Toe0") + both("Calf"), c=["Spine1", "Spine2", "Neck"] + both("Clavicle")).items():
        if key in bare:
            allowed |= drawn(z, S, body & (share(*names) > 0.4))
    skin = np.clip(soft((allowed & (off(a, ref) < 0.62)) | hands, 7, 1.2), 0, 1)
    head = plain(source(who, "head_color", S))
    lit = head.sum(-1) > 0.012
    # Cheeks and forehead are skin for sure; what differs from them is hair, but for lips, eyes and mouth.
    v, u = np.mgrid[0:S, 0:S] / S
    face = (np.abs(u - 0.5) < 0.13) & (v > 0.36) & (v < 0.45) & (np.abs(u - 0.5) > 0.06)
    cheek = np.median(head[face], 0)
    lum = head @ LUMA
    hair = (off(head, cheek) > 0.55) & (lum < cheek @ LUMA * 1.3)
    inside = drawn(z, S, z["part"][t[:, 0]] == WET)
    if who != "Business_Male_04":
        hair |= v < 0.11
    ears = (np.abs(np.abs(u - 0.5) - 0.26) < 0.055) & (v > 0.27) & (v < 0.43)
    hair &= ~((np.abs(u - 0.5) < 0.17) & (v > 0.20) & (v < 0.62)) & ~inside & ~ears
    hair = soft(hair, 5, 2.0)

    def flesh(c, amount):
        """Less orange than photographed under studio lamps, and a little darker."""
        grey = (c @ LUMA)[..., None]
        new = (grey + (c - grey) * 0.80) * [0.90, 0.93, 0.98]
        return c * (1 - amount[..., None]) + new * amount[..., None]
    a, head = flesh(a, skin), flesh(head, (1 - hair) * ~inside)
    a, head = spread(a, known | (a.sum(-1) > 0.012)), spread(head, lit)
    out = [(BODY, np.dstack([shown(a), 1 - skin])), (HEADS, np.dstack([shown(head), np.where(inside, 0, hair)]))]
    relief = []
    for part, name, size in ((BODY, "body", S // 2), (HEADS, "head", S // 2), (HAIR, "opacity", 128)):
        c = source(who, f"{name}_color", 256, "RGBA") if part == HAIR else None
        if part == HAIR:
            if c is None:
                continue
            solid = c[..., 3] > 0.35
            c[..., :3] = spread(c[..., :3], solid) if solid.any() else 0
            out.append((HAIR, c))
        nor, spec = source(who, f"{name}_normal", size), source(who, f"{name}_specular", size)
        nor = nor if nor is not None else np.tile([0.5, 0.5, 1.0], (size, size, 1))
        spec = spec if spec is not None else np.zeros((size, size, 3))
        relief.append((part, np.dstack([nor[..., :2], np.sqrt(np.clip(spec.mean(-1), 0, 1))])))
    return out, relief


def noise(h, w, cells, seed):
    from PIL import Image
    r = np.random.default_rng(seed).random((cells * h // max(h, w) + 1, cells * w // max(h, w) + 1)).astype(np.float32)
    return np.asarray(Image.fromarray(r).resize((w, h), Image.BICUBIC))


def raised(h, strength):
    gy, gx = np.gradient(h)
    n = np.stack([-gx * strength, gy * strength, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n[..., :2] * 0.5 + 0.5


def stuff():
    """Knitted wool, canvas with its seams and zips, and a telephone: drawn, not photographed. Colours come from the dye."""
    from PIL import Image, ImageDraw, ImageFilter
    h, w = 256, 512
    v, u = np.mgrid[0:h, 0:w].astype(np.float32)
    # Rows of stitches like plaits, with fringes of light and dark yarn.
    row = np.abs(np.sin(u * np.pi / 9)) ** 0.7
    stitch = 0.5 + 0.5 * np.sin((v + np.abs((u % 9) - 4.5) * 1.1) * 2 * np.pi / 7)
    wool_h = row * (0.55 + 0.45 * stitch)
    tone = 0.66 + 0.24 * wool_h + (noise(h, w, 60, 1) - 0.5) * 0.10
    band = (np.sin(u * 2 * np.pi / 128 + 0.6) > 0.72) * 0.22
    wool = np.dstack([np.repeat((tone - band)[..., None], 3, 2), np.ones((h, w))])
    im = Image.new("L", (w * 2, h * 2), 0)
    d = ImageDraw.Draw(im)
    # Seams round the edge, one zip in a bow over the top and one along the pocket.
    d.rounded_rectangle((36, 26, 476, 500), 70, outline=150, width=9)
    d.arc((60, 40, 452, 330), 200, 340, fill=255, width=11)
    d.rounded_rectangle((86, 250, 426, 480), 34, outline=170, width=8)
    d.line((110, 288, 402, 288), fill=255, width=11)
    d.rounded_rectangle((226, 296, 240, 336), 4, fill=230)
    d.rounded_rectangle((226, 196, 286, 226), 5, fill=120)
    for k in range(2):
        d.line((512, 40 + k * 430, 1024, 40 + k * 430), fill=90, width=5)
    line = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
    weave = (np.sin(u * np.pi / 1.6) * np.sin(v * np.pi / 1.6)) * 0.5 + 0.5
    canvas_h = weave * 0.18 + np.asarray(Image.fromarray((line * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255 + noise(h, w, 14, 3) * 1.6
    tone = 0.80 + (noise(h, w, 24, 2) - 0.5) * 0.12 + weave * 0.05 - line * 0.34
    canvas = np.dstack([np.repeat(tone[..., None], 3, 2), np.ones((h, w))])
    im = Image.new("RGB", (256, 256), (16, 17, 19))
    d = ImageDraw.Draw(im)
    d.rectangle((5, 6, 122, 249), fill=(212, 216, 220))
    d.rectangle((5, 6, 122, 26), fill=(52, 92, 120))
    for k, (x, long, tint) in enumerate([(0, 62, (240, 241, 243)), (0, 84, (240, 241, 243)), (1, 70, (150, 205, 160)), (0, 50, (240, 241, 243)), (1, 80, (150, 205, 160)), (1, 44, (150, 205, 160))]):
        left = 10 if not x else 117 - long
        d.rounded_rectangle((left, 34 + k * 30, left + long, 56 + k * 30), 6, fill=tint)
    screen = np.dstack([np.asarray(im).astype(np.float32) / 255, np.ones((256, 256))])
    half = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((a.shape[1] // 2, a.shape[0] // 2), Image.BOX))
    gloss = lambda g, h_, s: np.dstack([raised(half(h_), s), np.full((h_.shape[0] // 2, h_.shape[1] // 2), g)])
    return ([(SCARF, wool), (PACK, canvas), (PHONE, screen)], [(SCARF, gloss(0.05, wool_h, 0.9)), (PACK, gloss(0.22, canvas_h, 0.8)), (PHONE, gloss(0.9, np.zeros((256, 256)), 1))])


def picture():
    from PIL import Image
    colour, relief = np.zeros((HIGH, WIDE, 4), np.uint8), np.zeros((HIGH // 2, WIDE // 2, 3), np.uint8)
    relief[..., :2] = 128
    with ProcessPoolExecutor(6) as pool:
        done = list(enumerate(pool.map(person, range(len(WHO)))))
    done.append((0, stuff()))
    for n, (over, under) in done:
        for part, a in over:
            x, y, w, h = cell(n, part)
            colour[y:y + h, x:x + w] = (np.clip(a, 0, 1) * 255).round()
        for part, a in under:
            x, y, w, h = (k // 2 for k in cell(n, part))
            relief[y:y + h, x:x + w] = (np.clip(a, 0, 1) * 255).round()
    jobs = [(colour, "RGBA", "people.webp", dict(quality=88, alpha_quality=70, exact=True)), (relief, "RGB", "people-relief.webp", dict(quality=90))]

    def save(job):
        a, kind, name, how = job
        path = ROOT / "public/look" / name
        Image.fromarray(a, kind).save(path, method=4, **how)
        print(name, a.shape, path.stat().st_size // 1024, "KB")
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(save, jobs))


if __name__ == "__main__":
    what = sys.argv[1:]
    if what[:1] == ["one"]:
        read(*what[1:])
    if not what or "read" in what:
        reading()
    if not what or "pack" in what:
        write(pack())
    if not what or "picture" in what:
        picture()
