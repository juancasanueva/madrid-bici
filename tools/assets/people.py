"""Packs the people: sixteen Rocketbox avatars, one walk and one way of standing for each, laid onto its own bones.

Blender writes data/work/people.glb (at rest, three finenesses) and data/work/clips.glb (moving skeletons).
uv run --with numpy,pillow python -I tools/assets/people.py
"""
import gzip
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
RAW, WORK = ROOT / "data/raw/people", ROOT / "data/work"
IDS = ["Female_Adult_01", "Female_Adult_02", "Female_Adult_04", "Female_Adult_05", "Female_Adult_07", "Female_Adult_08", "Female_Adult_14", "Female_Adult_15",
       "Male_Adult_02", "Male_Adult_03", "Male_Adult_04", "Male_Adult_06", "Male_Adult_07", "Male_Adult_08", "Male_Adult_12", "Male_Adult_16"]
SIDES = ["Clavicle", "UpperArm", "Forearm", "Hand", "Thigh", "Calf", "Foot", "Toe0"]
BONES = ["Bip01 Pelvis", "Bip01 Spine", "Bip01 Spine1", "Bip01 Spine2", "Bip01 Neck", "Bip01 Head"] + [f"Bip01 {s} {b}" for s in "LR" for b in SIDES]
WALK, STAND = 32, 56
KIND = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


class Glb:
    def __init__(self, path):
        b = path.read_bytes()
        n = struct.unpack("<I", b[12:16])[0]
        self.j, self.b = json.loads(b[20:20 + n]), b[20 + n + 8:]
        self.nodes = self.j["nodes"]
        self.parent = {c: i for i, n in enumerate(self.nodes) for c in n.get("children", [])}

    def read(self, i):
        a = self.j["accessors"][i]
        v = self.j["bufferViews"][a["bufferView"]]
        t, w = KIND[a["componentType"]], WIDE[a["type"]]
        o, step = v.get("byteOffset", 0) + a.get("byteOffset", 0), v.get("byteStride", 0)
        if step and step != w * t().itemsize:
            raw = np.frombuffer(self.b, np.uint8, step * (a["count"] - 1) + w * t().itemsize, o)
            return np.stack([np.frombuffer(raw[k * step:k * step + w * t().itemsize].tobytes(), t) for k in range(a["count"])])
        out = np.frombuffer(self.b, t, a["count"] * w, o)
        return out.reshape(-1, w) if w > 1 else out

    def under(self, root):
        out, todo = {}, [root]
        while todo:
            i = todo.pop()
            out[self.nodes[i].get("name", "").split(".")[0]] = i
            todo += self.nodes[i].get("children", [])
        return out


def turn(q):
    x, y, z, w = np.moveaxis(np.asarray(q, float), -1, 0)
    return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1),
                     np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1),
                     np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)


def place(t, q, s):
    m = np.zeros(np.broadcast_shapes(np.shape(t)[:-1], np.shape(q)[:-1], np.shape(s)[:-1]) + (4, 4))
    m[..., :3, :3] = turn(q) * np.asarray(s, float)[..., None, :]
    m[..., :3, 3] = t
    m[..., 3, 3] = 1
    return m


def pure(m):
    """The turn alone, without the size."""
    u, _, v = np.linalg.svd(m[..., :3, :3])
    return u @ v


def about(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def clips():
    g = Glb(WORK / "clips.glb")
    tracks = {}
    a = g.j["animations"][0]
    for c in a["channels"]:
        tracks[c["target"]["node"], c["target"]["path"]] = g.read(a["samplers"][c["sampler"]]["output"]).astype(float)
    count = len(next(iter(tracks.values())))
    last = dict(fw0=37, fw1=36, mw0=36, mw1=32, fi0=466, mi0=350)
    out = {}
    for name, end in last.items():
        root = next(i for i, n in enumerate(g.nodes) if n.get("name") == f"clip_{name}")
        world = {}

        def of(i):
            if i not in world:
                n = g.nodes[i]
                one = lambda path, rest: tracks.get((i, path), np.tile(np.array(n.get(path, rest), float), (count, 1)))
                m = place(one("translation", [0, 0, 0]), one("rotation", [0, 0, 0, 1]), one("scale", [1, 1, 1]))
                world[i] = of(g.parent[i]) @ m if i in g.parent else m
            return world[i]
        bones = g.under(root)
        made = {b: of(i)[:end + 1] for b, i in bones.items() if b.startswith("Bip01")}
        out[name] = (made, end)
    return out


def main():
    people = Glb(WORK / "people.glb")
    moves = clips()
    verts, tris, table, about_ = [], [], [], []
    for n, who in enumerate(IDS):
        root = next(i for i, k in enumerate(people.nodes) if k.get("name") == f"a{n:02d}")
        ids = people.under(root)
        world = {}

        def of(i):
            if i not in world:
                k = people.nodes[i]
                m = place(k.get("translation", [0, 0, 0]), k.get("rotation", [0, 0, 0, 1]), k.get("scale", [1, 1, 1]))
                world[i] = of(people.parent[i]) @ m if i in people.parent else m
            return world[i]
        rest = {b: of(i) for b, i in ids.items() if b.startswith("Bip01")}
        rest_turn = {b: pure(m) for b, m in rest.items()}
        chain = {b: people.nodes[people.parent[ids[b]]].get("name", "").split(".")[0] for b in rest}
        order = []
        todo = ["Bip01 Pelvis"]
        while todo:
            b = todo.pop(0)
            order.append(b)
            todo += [c for c in rest if chain[c] == b]
        man = who.startswith("Male")
        steps, still = ("mw0", "mw1")[n % 2] if man else ("fw0", "fw1")[n % 2], "mi0" if man else "fi0"
        frames, pace = [], 0
        curl = None
        for clip, count in ((steps, WALK), (still, STAND)):
            made, end = moves[clip]
            pelvis = made["Bip01 Pelvis"][:, :3, 3]
            size = rest["Bip01 Pelvis"][1, 3] / np.median(pelvis[:, 1])
            if clip == steps:
                go = (pelvis[-1] - pelvis[0]) * [1, 0, 1]
                pace = np.linalg.norm(go) / (end / 30) * size
                # Whoever walks looks north, against z.
                facing = about(np.arctan2(go[0], -go[2]))
                base = pure(made["Bip01 Pelvis"]).mean(0)
            else:
                look = pure(made["Bip01 Pelvis"]).mean(0)
                a, b = facing @ base, look
                m = a @ np.linalg.inv(b)
                facing = about(np.arctan2(m[0, 2] - m[2, 0], m[0, 0] + m[2, 2]))
                go = np.zeros(3)
            middle = pelvis.mean(0) * [1, 0, 1]
            for f in range(count):
                at = f / count * end
                i, t = int(at), at - int(at)
                pose, where = {}, {}
                for b in order:
                    if b not in made:
                        parent = chain[b]
                        pose[b] = pose[parent] @ np.linalg.inv(rest_turn[parent]) @ rest_turn[b]
                    else:
                        m = made[b][i, :3, :3] * (1 - t) + made[b][min(i + 1, end), :3, :3] * t
                        pose[b] = facing @ pure(np.pad(m, ((0, 1), (0, 1))))
                    if b == "Bip01 Pelvis":
                        p = pelvis[i] * (1 - t) + pelvis[min(i + 1, end)] * t - middle - go * (at / end - 0.5)
                        where[b] = facing @ p * size
                    else:
                        parent = chain[b]
                        where[b] = where[parent] + pose[parent] @ np.linalg.inv(rest_turn[parent]) @ (rest[b][:3, 3] - rest[parent][:3, 3])
                def skin(b):
                    m = np.eye(4)
                    m[:3, :3] = pose[b] @ np.linalg.inv(rest_turn[b])
                    m[:3, 3] = where[b] - m[:3, :3] @ rest[b][:3, 3]
                    return m
                if curl is None:
                    # The hands keep the bend of their fingers, only the arms move.
                    curl = {b: np.linalg.inv(skin(b[:8] + "Hand")) @ skin(b) for b in rest if "Finger" in b}
                frames.append(np.stack([skin(b)[:3] for b in BONES]))
        frames = np.stack(frames)
        # Feet on the ground: the lowest the soles come.
        low = []
        key = {}
        for b in rest:
            k = b
            while k not in BONES:
                k = chain[k]
            key[b] = BONES.index(k)
        skin_ = people.j["skins"][next(k["skin"] for k in people.nodes if k.get("name") == f"p{n:02d}_0")]
        joints = [people.nodes[i].get("name", "").split(".")[0] for i in skin_["joints"]]
        binds = people.read(skin_["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
        lods = []
        for lod in range(3):
            node = next(k for k in people.nodes if k.get("name") == f"p{n:02d}_{lod}")
            first, start = sum(len(v) for v in verts), sum(len(t) for t in tris)
            for p in people.j["meshes"][node["mesh"]]["primitives"]:
                a = p["attributes"]
                part = 0 if "body" in people.j["materials"][p["material"]]["name"] else 1 if "head" in people.j["materials"][p["material"]]["name"] else 2
                pos, nor, uv = people.read(a["POSITION"]).astype(float), people.read(a["NORMAL"]).astype(float), people.read(a["TEXCOORD_0"]).astype(float)
                w = people.read(a["WEIGHTS_0"]).astype(float)
                w = w / w.sum(1, keepdims=True)
                jn = people.read(a["JOINTS_0"]).astype(int)
                mats = np.stack([(curl.get(b, np.eye(4)) @ rest[b] @ binds[k]) if b in rest else np.eye(4) for k, b in enumerate(joints)])
                m = (mats[jn] * w[..., None, None]).sum(1)
                q = np.einsum("nij,nj->ni", m[:, :3, :3], pos) + m[:, :3, 3]
                d = np.einsum("nij,nj->ni", m[:, :3, :3], nor)
                d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
                # Three bones at the most for a corner.
                index = np.array([key.get(b, 0) for b in joints])[jn]
                full = np.zeros((len(pos), len(BONES)))
                np.add.at(full, (np.arange(len(pos))[:, None].repeat(4, 1), index), w)
                top = np.argsort(-full, 1)[:, :3]
                tw = np.take_along_axis(full, top, 1)
                tw /= tw.sum(1, keepdims=True)
                uv = np.clip(uv, 0, 1)
                x, y, s = [(n % 8 * 512, n // 8 * 512, 512), (n % 8 * 512, 1024 + n // 8 * 512, 512), (n % 8 * 256 + (2048 if n >= 8 else 0), 2048, 256)][part]
                uv = (np.array([x, y]) + 1 + uv * (s - 2)) / [4096, 2304]
                base_ = sum(len(v) for v in verts)
                verts.append(np.column_stack([q, d, uv, top, tw, np.full(len(q), part)]))
                tris.append(people.read(p["indices"]).astype(np.uint32) + base_)
                if lod == 0:
                    low.append(q)
            lods.append([start, sum(len(t) for t in tris) - start])
            del first
        body = np.concatenate(low)
        about_.append(dict(name=who, pace=round(float(pace), 3), period=round(moves[steps][1] / 30, 3), high=round(float(body[:, 1].max()), 3), lods=lods))
        # Soles on the ground through the whole walk.
        v = np.concatenate([x for x in verts[-9:]]) if False else None
        del v
        table.append(frames)
        print(who, steps, about_[-1], "rest", body.min(0).round(2), body.max(0).round(2))
    v = np.concatenate(verts)
    t = np.concatenate(tris)
    f = np.stack(table)
    # How low the feet reach, person by person, then lifted onto the ground.
    for n in range(len(IDS)):
        a, b = about_[n]["lods"][1][0], sum(about_[n]["lods"][1])
        own = np.unique(t[a:b])
        q, j, w = v[own, :3], v[own, 8:11].astype(int), v[own, 11:14]
        lows = []
        for k in range(WALK + STAND):
            m = (f[n, k][j] * w[..., None, None]).sum(1)
            lows.append((np.einsum("nj,nj->n", m[:, 1, :3], q) + m[:, 1, 3]).min())
        f[n, :WALK, :, 1, 3] -= np.percentile(lows[:WALK], 40)
        f[n, WALK:, :, 1, 3] -= np.percentile(lows[WALK:], 40)
        about_[n]["low"] = [round(float(x), 3) for x in (min(lows), max(lows))]
    head = dict(people=about_, bones=len(BONES), walk=WALK, stand=STAND, corners=len(v), index=len(t), frames=int(f.size // 12))
    unit = lambda a, s, k: (np.clip(a, -s, s) / s * k).round()
    parts = [v[:, :3].astype(np.float32), np.column_stack([unit(v[:, 3:6], 1, 127), np.zeros(len(v))]).astype(np.int8), (v[:, 6:8] * 65535).round().astype(np.uint16),
             np.column_stack([v[:, 8:11], v[:, 14]]).astype(np.uint8), np.column_stack([(v[:, 11:14] * 255).round(), np.zeros(len(v))]).astype(np.uint8),
             t.astype(np.uint32), unit(f.reshape(-1, 4), 4, 32767).astype(np.int16)]
    (ROOT / "public/models/people.json").write_text(json.dumps(head, separators=(",", ":")))
    blob = b"".join(p.tobytes() for p in parts)
    (ROOT / "public/models/people.bin.gz").write_bytes(gzip.compress(blob, 9, mtime=0))
    print("corners", len(v), "triangles", len(t) // 3, "packed", (ROOT / "public/models/people.bin.gz").stat().st_size // 1024, "KB")

    sheet = Image.new("RGBA", (4096, 2304), (0, 0, 0, 0))
    for n, who in enumerate(IDS):
        for part, (key, s) in enumerate((("body", 512), ("head", 512), ("opacity", 256))):
            found = list(RAW.glob(f"{who}__*_{key}_color.tga"))
            if not found:
                continue
            im = Image.open(found[0])
            if part == 2:
                a = np.asarray(im.convert("RGBA").resize((s, s), Image.LANCZOS)).astype(np.float32)
                # Colour runs on under the clear parts, so that no dark hem shows.
                hair = a[..., 3] > 90
                mean = a[hair][:, :3].mean(0) if hair.any() else np.array([60, 45, 35])
                a[..., :3] = np.where(hair[..., None], a[..., :3], mean)
                cell = Image.fromarray(a.round().astype(np.uint8), "RGBA")
                at = (n % 8 * 256 + (2048 if n >= 8 else 0), 2048)
            else:
                a = np.asarray(im.convert("RGB").resize((s, s), Image.LANCZOS)).astype(np.float32) / 255
                if part == 0:
                    # Where cloth is, not skin: that may take another colour.
                    r, g, b = a[..., 0], a[..., 1], a[..., 2]
                    skin = (r > 0.42) & (r > g * 1.12) & (g > b * 1.05) & (r - b > 0.16) & (r - b < 0.62) & (g > r * 0.48)
                    m = Image.fromarray((~skin * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1))
                    a = np.dstack([a, np.asarray(m).astype(np.float32) / 255])
                else:
                    a = np.dstack([a, np.zeros(a.shape[:2])])
                cell = Image.fromarray((a * 255).round().astype(np.uint8), "RGBA")
                at = (n % 8 * 512, n // 8 * 512 + (1024 if part else 0))
            sheet.paste(cell, at)
    path = ROOT / "public/look/people.webp"
    sheet.save(path, quality=84, method=6, exact=True, alpha_quality=85)
    print(path.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
