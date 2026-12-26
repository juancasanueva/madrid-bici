"""Puts right what the export of the landmarks got wrong.

In the turned copies of a tower's sides two corners of a part stayed behind on another side: skewed sheets of stone cut
through the clocks of the Telefónica and of the Casa de Correos. And half the faces of the red ring, marks and hands of
the Telefónica's clocks were filed under stone.

Run it once after every new export and pack.py after it; it changes nothing where all is well.

  uv run --with numpy tools/assets/mend.py [--dry]
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np

FILE = Path(__file__).resolve().parents[2] / "models/landmarks.glb.gz"
# The corners that stayed behind, by tower and by what the part is made of. On the side they come from they are right.
STRAYS = {
    ("telefonica", "stone"): [(-3.7, 10, 5), (-4.75, 10, 5)],
    ("telefonica", "red"): [(0, 14.4, -4.96), (-1.38, 14.94, -4.93), (0, 14.4, 4.96), (1.38, 14.94, 4.93)],
    ("correos", "iron"): [(0, -1.7, -3.48), (-0.96, -1.33, -3.46), (0, -1.7, 3.83), (0.96, -1.33, 3.81)],
    ("correos", "marble"): [(-2.9, -7, 3.43), (-3.65, -7, 3.43), (-2.55, -7, 3.78), (-3.3, -7, 3.78)],
}
# The clocks whose red was filed under stone: height of the middle, reach, from which depth to which, and the depth of the
# disc of stone behind them, which stays.
CLOCK = ("telefonica", "stone", "red", 14.4, 2.36, 4.65, 5.0, 4.76)
KINDS = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}
TURNS = [np.array(m, float) for m in ([[0, -1], [1, 0]], [[-1, 0], [0, -1]], [[0, 1], [-1, 0]])]


def read():
    data = gzip.decompress(FILE.read_bytes())
    size = struct.unpack("<I", data[12:16])[0]
    return json.loads(data[20:20 + size]), bytearray(data[28 + size:])


def write(info, body):
    body += bytes(-len(body) % 4)
    info["buffers"][0]["byteLength"] = len(body)
    text = json.dumps(info, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    head = struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(body))
    FILE.write_bytes(gzip.compress(
        head + struct.pack("<I4s", len(text), b"JSON") + text + struct.pack("<I4s", len(body), b"BIN\0") + bytes(body), 9, mtime=0))


def view(info, body, i):
    """The numbers of an accessor, open for writing."""
    a = info["accessors"][i]
    v, wide = info["bufferViews"][a["bufferView"]], {"SCALAR": 1, "VEC3": 3}[a["type"]]
    assert "byteStride" not in v
    return np.frombuffer(body, KINDS[a["componentType"]], a["count"] * wide, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, wide)


def straighten(at, normal, faces, spots):
    """Brings corners that stayed behind to the side their part stands on."""
    suspect = np.abs(at[:, None].astype(float) - np.array(spots)[None]).max(2).min(1) < 0.012
    flat, stray = at[:, [0, 2]].astype(float), {}
    for v in np.flatnonzero(suspect):
        friends = [o for o in {int(o) for o in faces[(faces == v).any(1)].ravel()} if not suspect[o]]
        if not friends or min(np.hypot(*(flat[o] - flat[v])) for o in friends) < 1.6:
            continue
        stray[int(v)] = min((t @ flat[v] for t in TURNS), key=lambda p: max(np.hypot(*(flat[o] - p)) for o in friends))
    for v, (x, z) in stray.items():
        at[v, 0], at[v, 2] = x, z
    # The faces around them have to look the right way again.
    touched = set(stray)
    for _ in range(2):
        touched |= {int(o) for f in faces if any(int(v) in touched for v in f) for o in f}
    p = at[faces].astype(float)
    way = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])
    for v in touched:
        n = way[(faces == v).any(1)].sum(0)
        if np.linalg.norm(n) > 1e-9:
            normal[v] = n / np.linalg.norm(n)
    return len(stray)


def refile(info, body, source, target):
    """Moves the faces of the clocks from the stone to the red."""
    *_, height, reach, near, far, disc = CLOCK
    at, normal, faces = (view(info, body, i) for i in (source["attributes"]["POSITION"], source["attributes"]["NORMAL"], source["indices"]))
    faces = faces.reshape(-1, 3)
    p, moving = at[faces].astype(float), np.zeros(len(faces), bool)
    for deep, side in ((2, 0), (0, 2)):
        d = np.abs(p[..., deep])
        moving |= ((np.hypot(p[..., side], p[..., 1] - height) < reach) & (d > near) & (d < far)).all(1) & ~(np.abs(d - disc) < 0.004).all(1)
    if not moving.any():
        return 0
    corners, order = np.unique(faces[moving], return_inverse=True)
    count = info["accessors"][target["attributes"]["POSITION"]]["count"]
    more = {target["attributes"]["POSITION"]: at[corners], target["attributes"]["NORMAL"]: normal[corners], target["indices"]: order.reshape(-1, 1) + count}
    parts = {i: np.concatenate([view(info, body, i), rows.astype(view(info, body, i).dtype)]) for i, rows in more.items()}
    parts[source["indices"]] = faces[~moving].reshape(-1, 1).copy()
    del at, normal, faces
    for i, rows in parts.items():
        a = info["accessors"][i]
        old = info["bufferViews"][a["bufferView"]]
        body += bytes(-len(body) % 4)
        info["bufferViews"].append({**old, "byteOffset": len(body), "byteLength": rows.nbytes})
        body += rows.tobytes()
        a.update(bufferView=len(info["bufferViews"]) - 1, byteOffset=0, count=len(rows))
        if "min" in a:
            a.update(min=rows.min(0).tolist(), max=rows.max(0).tolist())
    return int(moving.sum())


def main():
    info, body = read()
    total = 0
    for node in info["nodes"]:
        name = node["name"]
        if not any(name == tower for tower, _ in STRAYS):
            continue
        parts = {info["materials"][p["material"]]["name"]: p for p in info["meshes"][node["mesh"]]["primitives"]}
        for made, part in parts.items():
            if (name, made) in STRAYS:
                at, normal, faces = (view(info, body, i) for i in (part["attributes"]["POSITION"], part["attributes"]["NORMAL"], part["indices"]))
                back = straighten(at, normal, faces.reshape(-1, 3), STRAYS[name, made])
                if back:
                    info["accessors"][part["attributes"]["POSITION"]].update(min=at.min(0).tolist(), max=at.max(0).tolist())
                del at, normal, faces
                print(f"{name} {made}: {back} corners put back")
                total += back
        if name == CLOCK[0]:
            moved = refile(info, body, parts[CLOCK[1]], parts[CLOCK[2]])
            print(f"{name}: {moved} faces moved from {CLOCK[1]} to {CLOCK[2]}")
            total += moved
    if total and "--dry" not in sys.argv:
        write(info, body)


main()
