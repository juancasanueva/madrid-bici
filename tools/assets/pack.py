"""Packs lists of numbers for the game, which src/core/pack.ts reads again.

Neighbours in a list are much alike, so each number is kept as its step from the one before; in a map also from the row
above. The low bytes of all steps come first, then the next higher ones, and gzip finds little left to tell. Numbers with a
point are rounded to a grain first, which has to be named; without one they are kept to the last bit.

This file is used by the other tools, and by itself turns the exports of Blender into the models of the game:

  uv run --with numpy,pillow,zopfli python tools/assets/pack.py [landmarks street clutter cockpit]
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
KINDS = {"f32": np.float32, "u32": np.uint32, "u16": np.uint16, "i16": np.int16, "u8": np.uint8, "i8": np.int8}


def squeezed(data):
    """Zopfli takes long and saves four to eight in a hundred; the format is that of gzip."""
    try:
        from zopfli import gzip as better
        return better.compress(data, numiterations=5)
    except ImportError:
        return gzip.compress(data, 9, mtime=0)


def packed(lists, about=None):
    """lists: name -> array, or (array, dict(grain=metres, row=numbers in a row of a map)); an array of two dimensions holds several numbers for each thing."""
    head, body = [], []
    for name, what in lists.items():
        array, how = what if isinstance(what, tuple) else (what, {})
        array = np.ascontiguousarray(array)
        many, wide = len(array), array.shape[1] if array.ndim > 1 else 1
        kind = next(k for k, t in KINDS.items() if t == array.dtype)
        grain, row, planes = how.get("grain"), how.get("row", 0), []
        if kind == "f32":
            whole = np.round(array.astype(np.float64) / grain).astype(np.int64) if grain else array.view(np.int32).astype(np.int64)
            assert np.abs(whole).max(initial=0) < 2 ** 31, name
        else:
            whole = array.astype(np.int64)
        for c in range(wide):
            v = whole.reshape(many, wide)[:, c]
            if row:
                v = v.reshape(-1, row)
                step = np.diff(np.diff(v, axis=1, prepend=0), axis=0, prepend=0).ravel()
            else:
                step = np.diff(v, prepend=0)
            step = step.astype(np.int64).astype(np.int32)
            code = ((step << 1) ^ (step >> 31)).view(np.uint32)
            deep = max((int(code.max(initial=0)).bit_length() + 7) // 8, 1)
            planes.append(deep)
            body += [(code >> (8 * k)).astype(np.uint8).tobytes() for k in range(deep)]
        head.append(dict(name=name, kind=kind, many=many, wide=wide, planes=planes, **(dict(grain=grain) if grain else {}), **(dict(row=row) if row else {})))
    text = json.dumps(dict(lists=head, about=about), separators=(",", ":")).encode()
    return b"PACK" + struct.pack("<I", len(text)) + text + b"".join(body)


def opened(data):
    """What `packed` made, taken apart again."""
    assert data[:4] == b"PACK"
    size = struct.unpack("<I", data[4:8])[0]
    head, at, out = json.loads(data[8:8 + size]), 8 + size, {}
    for l in head["lists"]:
        whole = np.zeros((l["many"], l["wide"]), np.int64)
        for c, deep in enumerate(l["planes"]):
            code = np.zeros(l["many"], np.uint32)
            for k in range(deep):
                code |= np.frombuffer(data, np.uint8, l["many"], at).astype(np.uint32) << np.uint32(8 * k)
                at += l["many"]
            step = (code >> 1).astype(np.int64) ^ -(code & 1).astype(np.int64)
            whole[:, c] = np.cumsum(np.cumsum(step.reshape(-1, l["row"]), axis=0), axis=1).ravel() if l.get("row") else np.cumsum(step)
        kind = KINDS[l["kind"]]
        if l["kind"] == "f32":
            out[l["name"]] = (whole * l["grain"]).astype(np.float32) if l.get("grain") else whole.astype(np.int32).view(np.float32)
        else:
            out[l["name"]] = whole.astype(kind)
    return out, head["about"]


def save(path, lists, about=None):
    data = packed(lists, about)
    back, _ = opened(data)
    for name, what in lists.items():
        array, how = what if isinstance(what, tuple) else (what, {})
        far = np.abs(back[name].astype(np.float64).reshape(array.shape) - array).max(initial=0)
        assert far <= (how.get("grain") or 0) * 0.5 + 1.3e-4 * bool(how.get("grain")), (name, far)
    path = Path(path)
    was = path.stat().st_size if path.exists() else 0
    path.write_bytes(squeezed(data))
    print(f"{path.name}: {len(data) / 1e6:.2f} MB in {path.stat().st_size / 1e6:.2f} MB, before {was / 1e6:.2f} MB")


# ---- models from Blender

TYPES = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}


class Export:
    """A file of Blender's, taken apart."""
    def __init__(self, path):
        data = Path(path).read_bytes()
        data = gzip.decompress(data) if data[:2] == b"\x1f\x8b" else data
        size = struct.unpack("<I", data[12:16])[0]
        self.info, self.body = json.loads(data[20:20 + size]), data[28 + size:]

    def numbers(self, i):
        a = self.info["accessors"][i]
        v, wide = self.info["bufferViews"][a["bufferView"]], {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        t = np.dtype(TYPES[a["componentType"]])
        step, start = v.get("byteStride", t.itemsize * wide), v.get("byteOffset", 0) + a.get("byteOffset", 0)
        rows = np.lib.stride_tricks.as_strided(np.frombuffer(self.body, np.uint8, offset=start)[: step * (a["count"] - 1) + t.itemsize * wide], (a["count"], t.itemsize * wide), (step, 1))
        out = np.frombuffer(rows.tobytes(), t).reshape(a["count"], wide)
        if not a.get("normalized") or t == np.float32:
            return out
        return np.maximum(out / np.iinfo(t).max, -1).astype(np.float32)

    def picture(self, i):
        v = self.info["bufferViews"][self.info["images"][i]["bufferView"]]
        return self.body[v.get("byteOffset", 0):][: v["byteLength"]]

    def placed(self):
        """Every mesh with its matrix, by the things that lie at the top of the scene."""
        nodes = self.info["nodes"]

        def own(n):
            if "matrix" in n:
                return np.array(n["matrix"], float).reshape(4, 4).T
            m = np.eye(4)
            x, y, z, w = n.get("rotation", [0, 0, 0, 1])
            turn = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
            m[:3, :3] = turn * np.array(n.get("scale", [1, 1, 1]))
            m[:3, 3] = n.get("translation", [0, 0, 0])
            return m

        def walk(i, m):
            n = nodes[i]
            m = m @ own(n)
            if "mesh" in n:
                yield m, self.info["meshes"][n["mesh"]]
            for c in n.get("children", []):
                yield from walk(c, m)
        for top in self.info["scenes"][self.info.get("scene", 0)]["nodes"]:
            yield nodes[top]["name"], list(walk(top, np.eye(4)))


def material(m):
    """What a shader is told of it."""
    p, glow = m.get("pbrMetallicRoughness", {}), m.get("emissiveFactor", [0, 0, 0])
    return dict(name=m["name"], colour=[round(c, 5) for c in p.get("baseColorFactor", [1, 1, 1, 1])[:3]], rough=round(p.get("roughnessFactor", 1), 4), metal=round(p.get("metallicFactor", 1), 4),
                glow=m.get("extensions", {}).get("KHR_materials_emissive_strength", {}).get("emissiveStrength", 1) if sum(glow) > 0 else 0)


# Drawn in Blender once, and since then shaped finer by tools/figures or built in the code of the game.
REPLACED = {"king", "oriente", "teatro_a", "teatro_b", "cervantes", "cibeles", "cib_front", "cib_turret", "cib_corner", "cib_attic", "ban_corner", "ban_low", "ban_high", "alcala", "neptuno", "prado_bay", "velazquez", "clock", "almudena", "rail", "debod", "market", "congreso", "francisco", "metropolis", "met_drum", "met_bay", "bel_low", "bel_step", "bel_tower", "bel_minerva", "telefonica", "tel_base", "tel_floor", "tel_head", "correos", "cor_front", "cor_a", "cor_b"}
# Daylight shines through the joints of these walls: a plate in the dark behind them, from its left and foot to its right and head, so far behind the wall.
CLOSED = {"royal_a": (-2.8, 0, 2.8, 10.2, .62), "royal_b": (-2.8, 0, 2.8, 10.2, .62)}


def models(source, target, grain=1 / 1024):
    """All things of a file in one list of corners, in the order in which the triangles ask for them."""
    export, things, at, normal, shade, made_of, faces, first = Export(source), [], [], [], [], [], [], 0
    for name, meshes in export.placed():
        if name in REPLACED:
            continue
        p, n, s, k, f, many = [], [], [], [], [], 0
        for m, mesh in meshes:
            for part in mesh["primitives"]:
                a = part["attributes"]
                v, d = export.numbers(a["POSITION"]).astype(float), export.numbers(a["NORMAL"]).astype(float)
                p.append(v @ m[:3, :3].T + m[:3, 3])
                d = d @ np.linalg.inv(m[:3, :3])
                n.append(d / np.linalg.norm(d, axis=1, keepdims=True).clip(1e-9))
                s.append(export.numbers(a["COLOR_0"])[:, 0].astype(float) if "COLOR_0" in a else np.ones(len(v)))
                k.append(np.full(len(v), part["material"]))
                f.append(export.numbers(part["indices"])[:, 0].astype(np.int64) + many)
                many += len(v)
        if name in CLOSED:
            a, b, c, d, back = CLOSED[name]
            p.append(np.array([(a, b, -back), (c, b, -back), (c, d, -back), (a, d, -back)], float)); n.append(np.tile([0., 0., 1.], (4, 1)))
            s.append(np.full(4, .1)); k.append(np.full(4, k[0][0])); f.append(np.array([0, 1, 2, 0, 2, 3]) + many)
            many += 4
        p, n, s, k, f = (np.concatenate(x) for x in (p, n, s, k, f))
        # Corners in the order of their first use are mostly just the next one.
        seen, when = np.unique(f, return_index=True)
        order = seen[np.argsort(when)]
        new = np.zeros(many, np.int64)
        new[order] = np.arange(len(order))
        at.append(p[order]); normal.append(n[order]); shade.append(s[order]); made_of.append(k[order]); faces.append(new[f])
        things.append(dict(name=name, corners=[first, len(order)], faces=[sum(map(len, faces[:-1])), len(f)]))
        first += len(order)
    save(target, dict(
        at=(np.concatenate(at).astype(np.float32), dict(grain=grain)), normal=np.round(np.concatenate(normal) * 127).astype(np.int8),
        shade=np.round(np.concatenate(shade) * 255).astype(np.uint8), material=np.concatenate(made_of).astype(np.uint8), faces=np.concatenate(faces).astype(np.uint32),
    ), dict(things=things, materials=[material(m) for m in export.info["materials"]]))


def cockpit(source, target, look):
    """The bicycle and the hands: parts with materials, and their pictures beside them. What cockpit.py has made small stays as it is but for the places, which are rounded to a fiftieth of a millimetre."""
    from io import BytesIO
    from PIL import Image
    from picture import keep
    export, lists, things, first, start = Export(source), {}, [], 0, 0
    info, got = export.info, dict(at=[], normal=[], spot=[], shade=[], faces=[])
    for name, meshes in export.placed():
        for m, mesh in meshes:
            assert (m == np.eye(4)).all(), name
            for part in mesh["primitives"]:
                a, faces = part["attributes"], export.numbers(part["indices"])[:, 0].astype(np.int64)
                seen, when = np.unique(faces, return_index=True)
                order = seen[np.argsort(when)]
                new = np.zeros(info["accessors"][a["POSITION"]]["count"], np.int64)
                new[order] = np.arange(len(order))
                got["at"].append(export.numbers(a["POSITION"])[order])
                got["normal"].append(np.round(export.numbers(a["NORMAL"])[order][:, :3] * 127).astype(np.int8))
                got["spot"].append(np.round(export.numbers(a["TEXCOORD_0"])[order] * 65535).astype(np.uint16))
                got["shade"].append(np.round(export.numbers(a["COLOR_0"])[order][:, 0] * 255).astype(np.uint8) if "COLOR_0" in a else np.full(len(order), 255, np.uint8))
                got["faces"].append(new[faces].astype(np.uint32))
                things.append(dict(name=name, material=info["materials"][part["material"]]["name"], corners=[first, len(order)], faces=[start, len(faces)]))
                first, start = first + len(order), start + len(faces)
    save(target, {k: (np.concatenate(v), dict(grain=1 / 51200)) if k == "at" else np.concatenate(v) for k, v in got.items()}, dict(things=things))
    for i, im in enumerate(info["images"]):
        keep(Image.open(BytesIO(export.picture(i))).convert("RGB"), look, f"cockpit-{im['name'].replace('_', '-')}")


if __name__ == "__main__":
    for what in sys.argv[1:] or ["landmarks", "street", "clutter", "cockpit"]:
        if what == "cockpit":
            cockpit(ROOT / "models/cockpit.glb", ROOT / "public/models/cockpit.bin.gz", ROOT / "public/look")
            continue
        models(next((ROOT / "models").glob(f"{what}.glb*")), ROOT / f"public/models/{what}.bin.gz")
