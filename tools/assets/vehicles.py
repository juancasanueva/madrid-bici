"""Turns openly licensed models of vehicles into the fleet of the game: one pack of corners for all, in three finenesses.

Every model comes with materials of its own; here each of them gets one of a few looks (paint, glass, rubber, lamps...),
badges and lettering go, what nobody can see goes, the shade in creases is worked out, and the rest is made coarser in steps.

The models lie in data/raw/objaverse/glb, named by the first six letters of their number in the Objaverse collection
(credits.html names their authors). A name as argument makes that vehicle only, with data/work/vehicles/<name>0.glb to look at; "pack" then puts all
vehicles made so far into public/models/fleet.bin.gz, "picture" makes public/look/fleet.webp, no argument does it all.
uv run --with numpy,numba,scipy,meshoptimizer,pillow python -I tools/assets/vehicles.py [name...]
"""
import ctypes
import gzip
import io
import json
import random
import struct
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from meshoptimizer import simplifier
from meshoptimizer._loader import lib
from numba import njit
from PIL import Image, ImageDraw, ImageFont
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

ROOT = Path(__file__).resolve().parents[2]
RAW, WORK = ROOT / "data/raw/objaverse/glb", ROOT / "data/work/vehicles"
KIND = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
# What a part is, besides its colour; the same numbers as PART in src/city/fleet.ts.
PLAIN, PAINT, GLASS, HEAD, TAIL, PLATE, BOARD, FREE, LEFT, RIGHT, LENS, RED, CLOTH, STOP, SIGN, SHADE = range(16)
CLEAR = (GLASS, LENS, RED, SHADE)

# name: part, colour (linear), roughness, metal
LOOKS = {
    "paint": (PAINT, (0.92, 0.92, 0.92), 0.34, 0), "glass": (GLASS, (0.012, 0.014, 0.015), 0.04, 0), "lens": (LENS, (0.02, 0.02, 0.021), 0.04, 0), "red": (RED, (0.24, 0.004, 0.004), 0.05, 0),
    "black": (PLAIN, (0.016, 0.016, 0.017), 0.52, 0), "gloss": (PLAIN, (0.008, 0.008, 0.009), 0.12, 0), "rubber": (PLAIN, (0.013, 0.013, 0.013), 0.86, 0), "gap": (PLAIN, (0.004, 0.004, 0.004), 1, 0),
    "chrome": (PLAIN, (0.62, 0.62, 0.63), 0.1, 1), "satin": (PLAIN, (0.4, 0.4, 0.41), 0.3, 1), "rim": (PLAIN, (0.42, 0.42, 0.43), 0.27, 0.85), "anthracite": (PLAIN, (0.045, 0.045, 0.048), 0.3, 0.6), "steel": (PLAIN, (0.16, 0.155, 0.15), 0.42, 0.8),
    "mirror": (PLAIN, (0.7, 0.71, 0.72), 0.06, 1), "bowl": (PLAIN, (0.62, 0.63, 0.65), 0.16, 1), "head": (HEAD, (0.75, 0.76, 0.78), 0.2, 0), "tail": (TAIL, (0.3, 0.008, 0.006), 0.25, 0), "stop": (STOP, (0.3, 0.008, 0.006), 0.25, 0),
    "turn": (LEFT, (0.55, 0.16, 0.012), 0.25, 0), "cloth": (CLOTH, (0.02, 0.02, 0.021), 0.85, 0), "white": (PLAIN, (0.6, 0.6, 0.6), 0.3, 0),
}


# Places in the picture: x, y, width, height of 2048 x 1024. What has none keeps its plain colour.
WIDE_, HIGH_ = 2048, 1024
PLATES, BUS, LAMPS, RIMS, TYRES, DISPLAY, TAXI = 1, 3, 4, 5, 6, 2, 7
SPOTS = {PLATES: (1024, 0, 256, 56), DISPLAY: (1024, 448, 1024, 128), BUS: (0, 0, 1024, 512), LAMPS: (0, 512, 512, 512), RIMS: (512, 512, 512, 512), TYRES: (1024, 576, 448, 448), TAXI: (1472, 576, 256, 80)}


# ---- reading

class Model:
    """All triangles of a file in one place, each corner by itself."""

    def __init__(self, path):
        b = path.read_bytes()
        n = struct.unpack("<I", b[12:16])[0]
        self.j, self.b = json.loads(b[20:20 + n]), b[20 + n + 8:]
        self.pos, self.nor, self.uv, self.mat, self.node, self.names = [], [], [], [], [], []
        for r in self.j["scenes"][self.j.get("scene", 0)]["nodes"]:
            self.walk(r, np.eye(4), "")
        self.pos, self.nor, self.uv, self.mat, self.node = (np.concatenate(x) for x in (self.pos, self.nor, self.uv, self.mat, self.node))

    def read(self, i):
        a = self.j["accessors"][i]
        v = self.j["bufferViews"][a["bufferView"]]
        t, w = KIND[a["componentType"]], WIDE[a["type"]]
        o, step, size = v.get("byteOffset", 0) + a.get("byteOffset", 0), v.get("byteStride", 0), w * KIND[a["componentType"]]().itemsize
        if step and step != size:
            raw = np.frombuffer(self.b, np.uint8, step * (a["count"] - 1) + size, o)
            return np.lib.stride_tricks.as_strided(raw, (a["count"], size), (step, 1)).copy().view(t).reshape(a["count"], w)
        return np.frombuffer(self.b, t, a["count"] * w, o).reshape(-1, w)

    @staticmethod
    def place(n):
        if "matrix" in n:
            return np.array(n["matrix"], float).reshape(4, 4).T
        m = np.eye(4)
        x, y, z, w = n.get("rotation", [0, 0, 0, 1])
        m[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * np.array(n.get("scale", [1, 1, 1]))
        m[:3, 3] = n.get("translation", [0, 0, 0])
        return m

    def walk(self, i, m, above):
        n = self.j["nodes"][i]
        m, name = m @ self.place(n), n.get("name", "")
        if "mesh" in n:
            for p in self.j["meshes"][n["mesh"]]["primitives"]:
                if p.get("mode", 4) != 4:
                    continue
                a = p["attributes"]
                v = self.read(a["POSITION"]).astype(float) @ m[:3, :3].T + m[:3, 3]
                d = self.read(a["NORMAL"]).astype(float) @ np.linalg.inv(m[:3, :3]) if "NORMAL" in a else None
                uv = self.read(a["TEXCOORD_0"]).astype(float) if "TEXCOORD_0" in a else np.zeros((len(v), 2))
                idx = self.read(p["indices"]).reshape(-1, 3).astype(int) if "indices" in p else np.arange(len(v)).reshape(-1, 3)
                if np.linalg.det(m[:3, :3]) < 0:
                    idx = idx[:, ::-1]
                f = v[idx]
                if d is None:
                    c = np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0])
                    d = np.zeros_like(v)
                    for k in range(3):
                        np.add.at(d, idx[:, k], c)
                d = d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-12)
                self.pos.append(f)
                self.nor.append(d[idx])
                self.uv.append(uv[idx])
                self.mat.append(np.full(len(idx), p.get("material", -1)))
                self.node.append(np.full(len(idx), len(self.names)))
                self.names.append(above + "/" + name)
        for c in n.get("children", []):
            self.walk(c, m, name)

    def picture(self, m, key="baseColorTexture"):
        """A picture of a material and its flat colour, both as numbers from 0 to 1."""
        mat = self.j["materials"][m]
        pb = mat.get("pbrMetallicRoughness", {})
        t = pb.get(key)
        if not t:
            return None
        v = self.j["bufferViews"][self.j["images"][self.j["textures"][t["index"]]["source"]]["bufferView"]]
        o = v.get("byteOffset", 0)
        return np.asarray(Image.open(io.BytesIO(self.b[o:o + v["byteLength"]])).convert("RGB")).astype(np.float32) / 255

    def sampled(self, m, faces, key="baseColorTexture"):
        """What the picture shows in the middle of each triangle."""
        im = self.picture(m, key)
        if im is None:
            return np.ones((len(faces), 3), np.float32)
        uv = self.uv[faces]
        out = np.zeros((len(faces), 3), np.float32)
        for w in ((1 / 3, 1 / 3, 1 / 3), (0.6, 0.2, 0.2), (0.2, 0.6, 0.2), (0.2, 0.2, 0.6)):
            p = (uv * np.array(w)[None, :, None]).sum(1) % 1
            out += im[(p[:, 1] * im.shape[0]).astype(int).clip(0, im.shape[0] - 1), (p[:, 0] * im.shape[1]).astype(int).clip(0, im.shape[1] - 1)] / 4
        return out


linear = lambda c: np.where(np.asarray(c) <= 0.04045, np.asarray(c) / 12.92, ((np.asarray(c) + 0.055) / 1.055) ** 2.4)
encoded = lambda c: np.where(np.asarray(c) <= 0.0031308, np.asarray(c) * 12.92, 1.055 * np.clip(np.asarray(c), 1e-9, None) ** (1 / 2.4) - 0.055)


def pieces(pos):
    """Which triangles hang together."""
    n = len(pos)
    if n == 0:
        return np.zeros(0, int)
    _, ids = np.unique((pos.reshape(-1, 3) * 5000).round().astype(np.int64), axis=0, return_inverse=True)
    ids = ids.reshape(-1, 3)
    m = ids.max() + 1
    g = coo_matrix((np.ones(n * 2), (np.concatenate([ids[:, 0], ids[:, 1]]), np.concatenate([ids[:, 1], ids[:, 2]]))), shape=(m, m))
    return connected_components(g, directed=False)[1][ids[:, 0]]


class Car:
    """A vehicle at work: triangles with their looks, in metres, looking along -z, standing on y = 0."""

    def __init__(self, file, size, turn=0.0, up=1):
        self.m = Model(RAW / f"{file}.glb")
        p, d = self.m.pos, self.m.nor
        if up < 0:
            p, d = p * [1, -1, -1], d * [1, -1, -1]
        c, s = np.cos(turn), np.sin(turn)
        r = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
        self.pos, self.nor = p @ r.T * size, d @ r.T
        n = len(self.pos)
        self.uv = self.m.uv
        self.part, self.tone, self.rough, self.metal = np.zeros(n, int), np.zeros((n, 3)), np.full(n, 0.5), np.zeros(n)
        self.wheel, self.gone, self.inside, self.cell = np.zeros(n, int), np.zeros(n, bool), np.zeros(n, bool), np.zeros(n, int)

    def settle(self, keep=None):
        """Puts it in the middle with its tyres on the ground."""
        p = self.pos[~self.gone if keep is None else keep]
        lo, hi = p.reshape(-1, 3).min(0), p.reshape(-1, 3).max(0)
        self.pos = self.pos - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]
        return self

    def of(self, *mats):
        return np.isin(self.m.mat, mats)

    def named(self, word):
        return np.array([word in n for n in self.m.names])[self.m.node]

    def box(self, x=None, y=None, z=None):
        """Triangles whose middle lies in a box; x counts from the middle outwards."""
        c = self.pos.mean(1)
        out = np.ones(len(c), bool)
        for v, w in ((np.abs(c[:, 0]), x), (c[:, 1], y), (c[:, 2], z)):
            if w is not None:
                out &= (v >= w[0]) & (v <= w[1])
        return out

    def look(self, mask, name):
        part, tone, rough, metal = LOOKS[name] if isinstance(name, str) else name
        self.part[mask], self.tone[mask], self.rough[mask], self.metal[mask] = part, tone, rough, metal
        if name == "turn":
            self.part[mask & (self.pos.mean(1)[:, 0] > 0)] = RIGHT
        if name == "cloth":
            self.inside[mask] = True

    def pictured(self, m, dim=1.0, rough=None, metal=None, part=PLAIN, inside=False):
        """Colour and feel of a material as its own pictures show them, triangle by triangle."""
        f = np.flatnonzero(self.m.mat == m)
        pb = self.m.j["materials"][m].get("pbrMetallicRoughness", {})
        c = linear(self.m.sampled(m, f)) * np.array(pb.get("baseColorFactor", [1, 1, 1, 1]))[:3] * dim
        # A few steps of colour are enough, and like triangles stay together.
        self.tone[f] = linear((encoded(c) * 24).round() / 24)
        mr = self.m.sampled(m, f, "metallicRoughnessTexture") if "metallicRoughnessTexture" in pb else np.ones((len(f), 3))
        self.rough[f] = (mr[:, 1] * pb.get("roughnessFactor", 1) * 10).round() / 10 if rough is None else rough
        self.metal[f] = (mr[:, 2] * pb.get("metallicFactor", 1) * 4).round() / 4 if metal is None else metal
        self.part[f] = part
        if inside:
            self.inside[f] = True
        return f, c

    def groups(self, mask):
        """The pieces among some triangles, as lists of numbers with their boxes."""
        f = np.flatnonzero(mask)
        k = pieces(self.pos[f])
        order = np.argsort(k, kind="stable")
        for part in np.split(f[order], np.flatnonzero(np.diff(k[order])) + 1):
            if len(part):
                p = self.pos[part].reshape(-1, 3)
                yield part, p.min(0), p.max(0)

    def drop(self, mask):
        self.gone |= mask

    def drop_pieces(self, mask, test):
        for part, lo, hi in self.groups(mask & ~self.gone):
            if test(lo, hi):
                self.gone[part] = True

    def roll(self, mask, tyre=None):
        """These triangles turn with the wheels; the tyres tell where the hubs are."""
        z = self.pos.mean(1)[:, 2]
        t = (mask if tyre is None else tyre) & ~self.gone
        self.hubs = []
        for k, own in enumerate((z < 0, z > 0)):
            q = self.pos[t & own].reshape(-1, 3)
            self.hubs.append(((q[:, 1].min() + q[:, 1].max()) / 2, (q[:, 2].min() + q[:, 2].max()) / 2))
            self.wheel[mask & own] = k + 1

    def room(self, mask, wide, front, rear, top=9.0, low=0.3):
        """Pieces that lie within the cabin are seen through glass only."""
        for own, lo, hi in self.groups(mask & ~self.gone):
            if max(-lo[0], hi[0]) < wide and lo[2] > front and hi[2] < rear and hi[1] < top and lo[1] > low:
                self.inside[own] = True

    def badge(self, mask, box, most=0.3):
        """Takes away the small pieces in a box: lettering, stars and such."""
        (x0, y0, z0), (x1, y1, z1) = box
        self.drop_pieces(mask, lambda lo, hi: lo[0] >= x0 and hi[0] <= x1 and lo[1] >= y0 and hi[1] <= y1 and lo[2] >= z0 and hi[2] <= z1 and np.linalg.norm(hi - lo) < most)

    def graft(self, other, own, size, shift):
        """Parts of another vehicle, set in here."""
        own = np.flatnonzero(own & ~other.gone)
        self.pos = np.concatenate([self.pos, other.pos[own] * size + shift])
        for key in ("nor", "uv", "part", "tone", "rough", "metal", "wheel", "gone", "inside", "cell"):
            setattr(self, key, np.concatenate([getattr(self, key), getattr(other, key)[own]]))
        self.m.mat, self.m.node = np.append(self.m.mat, np.full(len(own), -2)), np.append(self.m.node, np.zeros(len(own), int))

    def floor(self, wide, y, front, rear, wall=None):
        """What closes the cabin below, and behind if a wall is wanted."""
        before = len(self.pos)
        self.add([[-wide, y, rear], [wide, y, rear], [wide, y, front], [-wide, y, front]], [[0, 0]] * 4, "cloth")
        if wall:
            self.add([[wide, y, rear], [-wide, y, rear], [-wide, wall, rear], [wide, wall, rear]], [[0, 0]] * 4, "cloth")
        self.inside[before:] = True

    def add(self, corners, uv, name, cell=0, normal=None):
        """One more face with four corners, counter-clockwise from outside."""
        c = np.array(corners, float)
        n = np.cross(c[1] - c[0], c[2] - c[0]) if normal is None else np.array(normal, float)
        n = n / np.linalg.norm(n)
        part, tone, rough, metal = LOOKS.get(name, (PLAIN, (1, 1, 1), 0.4, 0)) if isinstance(name, str) else name
        for t in ((0, 1, 2), (0, 2, 3)):
            t = list(t)
            self.pos = np.concatenate([self.pos, c[t][None]])
            self.nor = np.concatenate([self.nor, np.tile(n, (3, 1))[None]])
            self.uv = np.concatenate([self.uv, np.array(uv, float)[t][None]])
            for key, v in (("part", part), ("rough", rough), ("metal", metal), ("wheel", 0), ("gone", False), ("inside", False), ("cell", cell)):
                setattr(self, key, np.append(getattr(self, key), np.array([v], getattr(self, key).dtype)))
            self.tone = np.concatenate([self.tone, np.array(tone, float)[None]])
            self.m.mat, self.m.node = np.append(self.m.mat, -1), np.append(self.m.node, 0)

    def more(self, tri, nor, name, wheel=0):
        """Many faces more at once, each corner with its own direction."""
        n = len(tri)
        part, tone, rough, metal = LOOKS[name] if isinstance(name, str) else name
        for key, v in dict(pos=np.array(tri, float), nor=np.array(nor, float), uv=np.zeros((n, 3, 2)), tone=np.tile(np.array(tone, float), (n, 1))).items():
            setattr(self, key, np.concatenate([getattr(self, key), v]))
        for key, v in dict(part=part, rough=rough, metal=metal, wheel=wheel, gone=False, inside=False, cell=0).items():
            setattr(self, key, np.concatenate([getattr(self, key), np.full(n, v, getattr(self, key).dtype)]))
        self.m.mat, self.m.node = np.append(self.m.mat, np.full(n, -1)), np.append(self.m.node, np.zeros(n, int))

    def cap(self, radius, name="rim", bulge=0.006, sides=28):
        """A plain cap over the middle of every wheel, where makers put their mark."""
        x = self.pos[..., 0]
        for number, (y, z) in enumerate(self.hubs):
            r = np.hypot(self.pos[..., 1] - y, self.pos[..., 2] - z).max(1)
            for side in (1, -1):
                near = (self.wheel == number + 1) & ~self.gone & ((x * side) > 0).all(1) & (r < radius * 1.05)
                if not near.any():
                    continue
                edge = (x[near] * side).max()
                self.gone |= near & ((x * side).max(1) > edge - 0.05)
                a = np.arange(sides + 1) / sides * 2 * np.pi
                # Radius, place outwards, and how much each ring looks to the side.
                rings = [(1.06, -0.03, 1), (1.06, 0, 1), (1.0, 0.003, 0.5), (0.7, 0.003 + bulge * 0.5, 0.12), (0, 0.003 + bulge, 0)]
                at = [(np.column_stack([np.full(sides + 1, (edge + d) * side), y + np.sin(a) * radius * k, z + np.cos(a) * radius * k]), np.column_stack([np.full(sides + 1, side * (1 - t) + 1e-3 * side), np.sin(a) * t, np.cos(a) * t])) for k, d, t in rings]
                tri, nor = [], []
                for (p, u), (q, w) in zip(at, at[1:]):
                    for k in range(sides):
                        for t, n in (([p[k], p[k + 1], q[k + 1]], [u[k], u[k + 1], w[k + 1]]), ([p[k], q[k + 1], q[k]], [u[k], w[k + 1], w[k]])):
                            flat = np.cross(t[1] - t[0], t[2] - t[0])
                            if np.linalg.norm(flat) > 1e-9:
                                way = 1 if flat @ (t[0] + t[1] + t[2] - 3 * np.array([(edge - 0.04) * side, y, z])) > 0 else -1
                                tri.append(t[::way])
                                nor.append(n[::way])
                nor = np.array(nor)
                self.more(tri, nor / np.linalg.norm(nor, axis=2, keepdims=True), name, number + 1)
                x = self.pos[..., 0]
                r = np.hypot(self.pos[..., 1] - y, self.pos[..., 2] - z).max(1)

    def patch(self, x, v, axis, way, name="paint", lift=0.0012, n=10, below=0.0):
        """Smooth skin over a mark: it follows the skin along its border. axis 2 looks at front or rear with v as height, axis 1 from above with v along the vehicle. below: how far under the patch the mark reaches."""
        other = 3 - axis
        ray = np.zeros(3)
        ray[axis] = way
        c = self.pos
        f = np.flatnonzero(~self.gone & (self.part != GLASS) & (c[..., 0].max(1) > x[0]) & (c[..., 0].min(1) < x[1]) & (c[..., other].max(1) > v[0]) & (c[..., other].min(1) < v[1]))
        tri = np.ascontiguousarray(c[f])

        def on(a, b):
            """How far out the skin is, and which way it looks."""
            o = np.zeros(3)
            o[0], o[other], o[axis] = a, b, 0 if axis == 2 else 0.2
            far, which = struck(o, ray, tri)
            assert which >= 0, f"nothing to follow at {a:.3f} {b:.3f}"
            t, p = tri[which], o + ray * far
            whole = np.cross(t[1] - t[0], t[2] - t[0])
            w = [np.cross(t[(k + 1) % 3] - p, t[(k + 2) % 3] - p) @ whole for k in range(3)] / (whole @ whole)
            d = (self.nor[f[which]] * np.array(w)[:, None]).sum(0)
            return np.append(p, d * np.sign(d[axis] * way))
        g = np.linspace(0, 1, n + 1)
        X, V = x[0] + (x[1] - x[0]) * g, v[0] + (v[1] - v[0]) * g
        low, high = np.array([on(a, V[0]) for a in X]), np.array([on(a, V[-1]) for a in X])
        left, right = np.array([on(X[0], b) for b in V]), np.array([on(X[-1], b) for b in V])
        s, t = g[:, None, None], g[None, :, None]
        grid = low[:, None] * (1 - t) + high[:, None] * t + left[None] * (1 - s) + right[None] * s - (low[0] * (1 - s) * (1 - t) + low[-1] * s * (1 - t) + high[0] * (1 - s) * t + high[-1] * s * t)
        grid[..., axis] += way * lift
        nor = grid[..., 3:] / np.linalg.norm(grid[..., 3:], axis=2, keepdims=True)
        inside = (c[..., 0] > x[0]).all(1) & (c[..., 0] < x[1]).all(1) & (c[..., other] > v[0] - below).all(1) & (c[..., other] < v[1]).all(1)
        # Only what lies in the skin itself goes, not what is far beneath.
        self.gone |= inside & ((c[..., axis] * way).max(1) > (grid[..., axis] * way).min() - 0.05)
        out, dirs = [], []
        for i in range(n):
            for k in range(n):
                for t in (((i, k), (i + 1, k), (i + 1, k + 1)), ((i, k), (i + 1, k + 1), (i, k + 1))):
                    p = [grid[q][:3] for q in t]
                    turn = 1 if np.cross(p[1] - p[0], p[2] - p[0])[axis] * way > 0 else -1
                    out.append(p[::turn])
                    dirs.append([nor[q] for q in t][::turn])
        self.more(out, dirs, name)

    def plate(self, y, front, wide=0.52, high=0.11, lean=0.0, z=None):
        """A number plate, just before whatever stands furthest out there."""
        way = -1 if front else 1
        if z is None:
            near = ~self.gone & self.box(x=(0, 0.2), y=(y - high / 2, y + high / 2))
            q = self.pos[near].reshape(-1, 3)
            z = (q[:, 2] * way).max() * way
        z += way * 0.012
        a, b, t = wide / 2 * way, high / 2, lean * way
        flat = (PLATE, (0.78, 0.78, 0.76), 0.35, 0)
        self.add([[-a, y - b, z + t * b], [a, y - b, z + t * b], [a, y + b, z - t * b], [-a, y + b, z - t * b]], [[0, 1], [1, 1], [1, 0], [0, 0]], flat, 1)


# ---- what can be seen, and how much light gets there

@njit(cache=True)
def shade_depth(p, depth, ids, S):
    """Draws triangles, seen along z, into a picture of depths; p in points of the picture."""
    for t in range(len(p)):
        x0, y0, z0 = p[t, 0]
        x1, y1, z1 = p[t, 1]
        x2, y2, z2 = p[t, 2]
        area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(area) < 1e-9:
            continue
        # Of two faces in one place the one that looks here counts.
        near = 2e-4 if area > 0 else 0.0
        a, b = max(int(np.floor(min(x0, x1, x2))), 0), min(int(np.ceil(max(x0, x1, x2))), S - 1)
        c, d = max(int(np.floor(min(y0, y1, y2))), 0), min(int(np.ceil(max(y0, y1, y2))), S - 1)
        for y in range(c, d + 1):
            for x in range(a, b + 1):
                u, v = x + 0.5, y + 0.5
                w0 = ((x1 - u) * (y2 - v) - (x2 - u) * (y1 - v)) / area
                w1 = ((x2 - u) * (y0 - v) - (x0 - u) * (y2 - v)) / area
                w2 = 1 - w0 - w1
                if w0 < -1e-6 or w1 < -1e-6 or w2 < -1e-6:
                    continue
                z = w0 * z0 + w1 * z1 + w2 * z2 + near
                if z > depth[y, x]:
                    depth[y, x] = z
                    ids[y, x] = t


def directions(n):
    k = np.arange(n) + 0.5
    y = 1 - 2 * k / n
    a = np.pi * (1 + 5 ** 0.5) * k
    r = np.sqrt(1 - y * y)
    return np.column_stack([np.cos(a) * r, y, np.sin(a) * r])


@njit(cache=True)
def lit(pos, nor, m, mid, reach, depth, light, most, size):
    """The light of the sky, from above and from the sides; little comes from below."""
    d = m[2]
    for t in range(len(pos)):
        for k in range(3):
            n, p = nor[t, k], pos[t, k]
            w = (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) * (0.35 + 0.65 * max(d[1], 0))
            if w <= 0:
                continue
            a, b, c = p[0] + n[0] * 0.012 - mid[0], p[1] + n[1] * 0.012 - mid[1], p[2] + n[2] * 0.012 - mid[2]
            x = int(((m[0, 0] * a + m[0, 1] * b + m[0, 2] * c) / reach * 0.5 + 0.5) * size)
            y = int(((m[1, 0] * a + m[1, 1] * b + m[1, 2] * c) / reach * 0.5 + 0.5) * size)
            most[t, k] += w
            if d[0] * a + d[1] * b + d[2] * c > depth[min(max(y, 0), size - 1), min(max(x, 0), size - 1)] - 0.008:
                light[t, k] += w


def looked(pos, nor, solid, size=1100, count=90, low=-0.12):
    """How many points of all pictures from outside show each triangle, and how open to the light each corner is."""
    seen, light, most = np.zeros(len(pos), np.int64), np.zeros(pos.shape[:2]), np.zeros(pos.shape[:2])
    pos, nor = np.ascontiguousarray(pos, np.float64), np.ascontiguousarray(nor, np.float64)
    mid, reach = np.array([0, pos[..., 1].max() / 2, 0.0]), np.linalg.norm(pos.reshape(-1, 3), axis=1).max() * 1.05
    ground = np.array([[[-9, 0, -14], [-9, 0, 14], [9, 0, 14]], [[-9, 0, -14], [9, 0, 14], [9, 0, -14]]], float)
    own = np.flatnonzero(solid)
    tris = np.concatenate([pos[own], ground])
    for d in directions(count):
        if d[1] < low:
            continue
        a = np.cross([0, 1, 0], d) if abs(d[1]) < 0.95 else np.cross([1, 0, 0], d)
        a /= np.linalg.norm(a)
        m = np.stack([a, np.cross(d, a), d])
        q = (tris - mid) @ m.T
        q[..., :2] = (q[..., :2] / reach * 0.5 + 0.5) * size
        depth, ids = np.full((size, size), -1e9), np.full((size, size), -1, np.int64)
        shade_depth(q, depth, ids, size)
        hit = np.bincount(ids[ids >= 0], minlength=len(tris))
        seen[own] += hit[:len(own)]
        lit(pos, nor, m, mid, reach, depth, light, most, size)
    return seen, light / np.maximum(most, 1e-6)


# ---- coarser

# The package leaves the kinds of some arguments open, and numbers with a point then do not get through.
_many, _one = ctypes.c_size_t, ctypes.c_float
lib.meshopt_simplifyWithAttributes.argtypes = [ctypes.c_void_p, ctypes.c_void_p, _many, ctypes.c_void_p, _many, _many, ctypes.c_void_p, _many, ctypes.c_void_p, _many, ctypes.c_void_p, _many, _one, ctypes.c_uint, ctypes.c_void_p]
lib.meshopt_simplifyWithAttributes.restype = _many

def joined(pos, nor, extra):
    """Corners shared again: like place, like direction, like look."""
    key = np.column_stack([(pos.reshape(-1, 3) * 4000).round(), (nor.reshape(-1, 3) * 24).round(), np.repeat(extra, 3, 0)])
    _, first, ids = np.unique(key, axis=0, return_index=True, return_inverse=True)
    return first, ids.reshape(-1).astype(np.uint32)


def coarser(v, idx, attr, weights, want, error=0.02, rough=False, prune=True):
    if len(idx) // 3 <= want:
        return idx
    out = np.zeros(len(idx), np.uint32)
    if rough:
        n = simplifier.simplify_sloppy(out, idx, v, target_index_count=want * 3, target_error=error)
    else:
        n = simplifier.simplify_with_attributes(out, idx, v, attr.astype(np.float32), np.array(weights, np.float32), target_index_count=want * 3, target_error=error, options=simplifier.SIMPLIFY_PRUNE if prune else 0)
    return out[:n]


# ---- the vehicles, one by one

def dressed(c, looks):
    for look, mats in looks.items():
        c.look(c.of(*mats), look)


def hatch():
    c = Car("218c3c", 0.5417, np.pi).settle()
    dressed(c, {"chrome": (0, 23), "gloss": (1, 10), "steel": (2, 7), "rim": (4, 6), "anthracite": (5,), "black": (8, 9, 14, 15, 20, 21), "rubber": (3,), "lens": (11,), "mirror": (12,), "glass": (13,), "bowl": (16, 18, 22, 26, 32), "turn": (17,),
                "paint": (19,), "head": (24, 28), "red": (25, 33), "tail": (29,), "white": (30,), "stop": (31,)})
    c.drop(c.of(27, 34, 35))
    wheels = np.zeros(len(c.pos), bool)
    for own, lo, hi in c.groups(c.of(3, 4, 5, 6, 8, 9, 0, 1)):
        for z in (-1.1235, 1.3265):
            if min(abs(lo[0]), abs(hi[0])) > 0.6 and lo[2] > z - 0.34 and hi[2] < z + 0.34 and hi[1] < 0.67 and np.hypot(*(c.pos[own][..., 1:] - [0.3275, z]).reshape(-1, 2).T).max() < 0.34:
                wheels[own] = True
    c.look(wheels & c.of(9), "rubber")
    c.roll(wheels, wheels & c.of(9))
    c.room(c.of(9, 8, 14, 15, 20, 1, 10, 7, 2), 0.74, -1.0, 1.75, 1.36, 0.25)
    # The letter in the grille and the name on the tail gate.
    p = c.pos
    c.drop(c.of(0, 1) & (np.abs(p[..., 0]) < 0.075).all(1) & (p[..., 1] > 0.59).all(1) & (p[..., 1] < 0.73).all(1) & (p[..., 2] < -1.862).all(1))
    c.badge(c.of(0, 23), ((-0.7, 0.4, 1.6), (0.7, 1.0, 2)))
    c.cap(0.04, "gloss")
    c.plate(0.45, True)
    c.plate(0.63, False)
    return c


def suv():
    c = Car("6c2f64", 0.45, np.pi).settle()
    f, t = c.pictured(0)
    red = f[(t[:, 0] > 0.1) & (t[:, 0] > 2.2 * t[:, 1])]
    c.look(np.isin(np.arange(len(c.pos)), red), "paint")
    c.pictured(1, metal=0.6, rough=0.2)
    c.pictured(2)
    c.pictured(3, inside=True)
    f, t = c.pictured(4)
    mask = lambda own: np.isin(np.arange(len(c.pos)), f[own])
    c.look(mask(np.ones(len(f), bool)), "glass")
    c.look(mask((t[:, 0] > 0.2) & (t[:, 1] > 0.2)), "lens")
    c.look(mask((t[:, 0] > 0.2) & (t[:, 1] < 0.1)), "red")
    c.roll(c.of(2))
    c.badge(c.of(0), ((-0.09, 0.75, -2.1), (0.09, 0.95, -1.9)))
    c.badge(c.of(0), ((-0.8, 0.8, 1.7), (0.8, 1.1, 2.1)), 0.16)
    # The lettering is part of the skin: it takes the colour of what is around it.
    bright = c.of(0) & (c.part == PLAIN) & (c.tone.max(1) > 0.06)
    c.look(bright & c.box(x=(0, 0.75), y=(0.72, 1.12), z=(1.8, 2.1)), "paint")
    c.look(bright & c.box(x=(0.7, 1.0), y=(0.85, 1.2), z=(-1.3, -0.4)), "gloss")
    c.look(c.of(0) & (c.part == PLAIN) & c.box(x=(0, 0.6), y=(0.6, 0.98), z=(-2.1, -1.8)), "gloss")
    c.patch((-0.08, 0.08), (1.025, 1.1), 2, 1, n=24, below=0.013)
    c.patch((0.42, 0.603), (0.755, 0.81), 2, 1)
    # Bumpers and skid plates are of two plastics; one stray triangle in another tone shows at once.
    low = c.of(0) & (c.part == PLAIN) & ~c.gone & c.box(x=(0, 0.8), y=(0.2, 0.72))
    for one in (low & (c.tone.mean(1) < 0.05), low & (c.tone.mean(1) >= 0.05) & (c.tone.mean(1) < 0.4)):
        c.tone[one] = np.median(c.tone[one], axis=0)
    # Tyres and brakes were one picture with the rims.
    mid = c.pos.mean(1)
    far = np.min([np.hypot(mid[:, 1] - y, mid[:, 2] - z) for y, z in c.hubs], 0)
    c.look(c.of(2) & (far > 0.262), "rubber")
    c.look(c.of(2) & (c.tone[:, 0] > 1.25 * c.tone[:, 2]) & (c.tone[:, 0] > 0.1), "steel")
    c.cap(0.046, "gloss")
    c.plate(0.52, True)
    c.plate(0.78, False)
    return c


def saloon():
    c = Car("119c5e", 1).settle()
    dressed(c, {"steel": (0,), "rubber": (1, 13), "glass": (2,), "black": (3,), "chrome": (4,), "bowl": (5,), "cloth": (6,), "paint": (9,), "lens": (10, 11), "rim": (12,), "gap": (14,)})
    for m in (7, 8, 15):
        c.pictured(m, inside=True)
    rear = c.pos.mean(1)[:, 2] > 0
    c.look(c.of(10, 11) & rear, "red")
    c.look(c.of(5) & rear, "tail")
    c.roll(c.of(12, 13), c.of(13))
    c.badge(c.of(3, 4), ((-0.12, 0.5, -2.5), (0.12, 0.86, -2.1)), 0.32)
    c.badge(c.of(3, 4), ((-0.7, 0.85, 2.2), (0.7, 1.02, 2.5)), 0.2)
    # Its grille tells the make: plain slats instead.
    mid = c.pos.mean(1)
    grille = c.box(x=(0, 0.42), y=(0.47, 0.79), z=(-2.5, -2.05))
    ring = np.hypot(mid[:, 0], mid[:, 1] - 0.625) < 0.135
    c.drop(grille & c.of(4) & (np.abs(c.nor.mean(1)[:, 1]) < 2) & c.box(x=(0, 0.36), y=(0.5, 0.75)) | c.of(3, 4) & grille & ring | c.of(9) & c.box(x=(0, 0.37), y=(0.5, 0.755), z=(-2.5, -2.15)))
    for y in np.arange(0.5, 0.77, 0.036):
        wide = np.interp(y, (0.49, 0.6, 0.77), (0.27, 0.36, 0.385))
        xs = np.linspace(-wide, wide, 13)
        zs = -2.392 + 0.35 * xs ** 2 + (y - 0.5) * 0.17
        for k in range(12):
            for (y0, d0), (y1, d1), name in (((-0.007, 0), (0.007, 0.002), "satin"), ((0.007, 0.002), (0.007, 0.04), "gloss")):
                c.add([[xs[k + 1], y + y0, zs[k + 1] + d0], [xs[k], y + y0, zs[k] + d0], [xs[k], y + y1, zs[k] + d1], [xs[k + 1], y + y1, zs[k + 1] + d1]], [[0, 0]] * 4, name)
    c.badge(c.of(4), ((-0.06, 0.75, -2.36), (0.06, 0.775, -2.32)))
    # The engine would look through the slats.
    c.add([[0.37, 0.48, -2.31], [-0.37, 0.48, -2.31], [-0.37, 0.77, -2.24], [0.37, 0.77, -2.24]], [[0, 0]] * 4, "gap")
    c.cap(0.03)
    c.plate(0.42, True)
    c.plate(0.793, False)
    c.sash = -0.25
    return c


def electric():
    c = Car("5ef9b8", 0.00893).settle()
    dressed(c, {"steel": (0, 1, 2, 28, 29), "black": (3, 6, 7, 10, 24, 50), "paint": (8,), "gloss": (4,), "bowl": (11, 12, 19), "red": (20,), "tail": (13, 44, 51), "stop": (14,), "head": (15, 16, 17, 18, 45), "turn": (22, 23, 42, 43), "mirror": (37,), "glass": (38, 39),
                "rim": (57, 53, 54, 56), "rubber": (52, 55)})
    for m in (5, 9, 25, 26, 27, 30, 31, 32, 33, 34, 35, 36, 46, 47, 48, 49):
        # The pale leather of the model would be the first thing one sees.
        c.pictured(m, 0.1 if m in (31, 33, 36) else 1, inside=True)
    c.look(c.of(20) & (c.pos.mean(1)[:, 2] < 0), "lens")
    c.drop(c.of(40, 41))
    c.badge(c.of(4), ((-0.46, 0.78, -0.57), (-0.38, 0.86, -0.52)))
    c.badge(c.of(4), ((-0.06, 0.6, -2.3), (0.06, 0.7, -2.1)))
    c.badge(c.of(4), ((-0.06, 0.85, 2.2), (0.06, 0.97, 2.4)))
    c.roll(c.of(52, 53, 54, 55, 56, 57), c.of(55))
    c.cap(0.042)
    c.plate(0.42, True)
    c.plate(0.75, False)
    c.sash = -0.3
    return c


def estate():
    c = Car("cfaabd", 0.01, -np.pi / 2).settle()
    dressed(c, {"tail": (0, 3), "chrome": (1,), "glass": (2,), "black": (4,), "mirror": (5,), "gloss": (6, 8), "white": (7,), "bowl": (9,), "head": (10, 11), "paint": (12,), "rim": (13,), "rubber": (14,), "steel": (15,)})
    c.roll(c.of(13, 14), c.of(14))
    o = hatch()
    c.graft(o, o.inside, (0.95, 0.9, 1.08), (0, -0.02, 0.1))
    c.floor(0.8, 0.22, -1.1, 2.1)
    c.cap(0.062)
    c.patch((-0.03, 0.06), (0.505, 0.565), 2, 1)
    c.plate(0.4, True)
    c.plate(0.6, False)
    c.sash = -0.25
    return c


def van():
    c = Car("6f952a", 1, np.pi).settle()
    dressed(c, {"gap": (0,), "paint": (1, 2, 3, 9, 10, 11, 12, 14), "gloss": (4,), "black": (5,), "glass": (6,), "satin": (7,), "lens": (8,), "head": (15, 16), "rubber": (18, 20), "steel": (19,)})
    c.drop(c.of(13, 17))
    c.roll(c.of(18, 19, 20), c.of(18))
    c.badge(c.of(5, 7), ((-0.16, 0.8, -2.3), (0.16, 0.98, -2.1)), 0.4)
    c.look(c.of(7), "gloss")
    # A dark panel where the badge left a hole in the grille.
    z = c.pos[~c.gone & c.box(x=(0.15, 0.2), y=(0.84, 0.95), z=(-2.3, -1.9))][..., 2].min() + 0.004
    c.add([[0.15, 0.975, z + 0.012], [0.095, 0.81, z], [-0.095, 0.81, z], [-0.15, 0.975, z + 0.012]], [[0, 0]] * 4, "gloss", normal=(0, 0.07, -1))
    c.badge(c.of(5), ((-0.8, 0.9, 2.1), (0.8, 1.3, 2.2)), 0.12)
    o = hatch()
    c.graft(o, o.inside & (o.pos[..., 2].max(1) < 0.42), (0.95, 1, 1), (0, 0.2, -0.3))
    c.floor(0.74, 0.45, -1.5, 0.15)
    # The model has no tail lamps: upright ones at the corners.
    for side in (-1, 1):
        for out, name in ((0.0, "tail"), (0.012, "red")):
            a, b, e = sorted((side * 0.675, side * (0.752 + out))), 2.2, side * (0.752 + out)
            z = c.pos[~c.gone & c.box(x=(0.6, 0.8), y=(0.9, 1.35), z=(1.9, 2.3))][..., 2].max() + 0.006 + out
            c.add([[a[0], 0.88, z], [a[1], 0.88, z], [a[1], 1.36, z - 0.02], [a[0], 1.36, z - 0.02]], [[0, 0]] * 4, name)
            w = [[e, 0.88, z], [e, 0.88, z - 0.14], [e, 1.36, z - 0.16], [e, 1.36, z - 0.02]]
            c.add(w if side > 0 else w[::-1], [[0, 0]] * 4, name)
    # The load: a dark box, so that no daylight comes through the gaps of the doors.
    x, y0, y1, z0, z1 = 0.7, 0.42, 1.72, 0.15, 1.95
    corners = np.array([[a, b, d] for a in (-x, x) for b in (y0, y1) for d in (z0, z1)])
    for four in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 2, 6, 4), (1, 5, 7, 3), (2, 3, 7, 6)):
        c.add(corners[list(four)], [[0, 0]] * 4, "gap")
    c.plate(0.5, True)
    c.plate(0.75, False)
    return c


def scooter():
    c = Car("2205f4", 1, np.pi).settle()
    for m in (0, 1, 4):
        f, t = c.pictured(m)
        # The colour of the model gives way to one of many.
        c.look(np.isin(np.arange(len(c.pos)), f[t[:, 2] > 1.7 * t[:, 0]]), "paint") if m == 0 else None
    # The pattern along its flanks and the name before the feet were part of the picture.
    c.look(c.of(0) & c.box(x=(0.08, 1), y=(0.385, 0.53), z=(0.21, 0.56)), "paint")
    c.look(c.of(0) & c.box(x=(0.08, 1), y=(0.31, 0.41), z=(-0.5, -0.38)), "paint")
    c.look(c.of(2), "lens")
    c.look(c.of(2) & (c.pos.mean(1)[:, 2] > 0.4), "red")
    c.look(c.of(3), "glass")
    c.drop(c.of(5))
    c.roll(c.of(4))
    return c


def motorbike():
    c = Car("693e83", 0.92).settle()
    for m in (0, 1, 3, 4, 5, 6, 7):
        f, t = c.pictured(m)
        c.look(np.isin(np.arange(len(c.pos)), f[(t[:, 0] > 0.15) & (t[:, 0] > 2.5 * t[:, 2])]), "paint") if m in (5, 7) else None
    red = c.of(0) & (c.tone[:, 0] > 2 * c.tone[:, 1])
    c.look(red, "tail")
    c.look(c.of(0) & ~red, "head")
    c.look(c.of(2), "lens")
    c.roll(c.of(6))
    return c


def bus():
    c = Car("dbb5b3", 1).settle()
    for m in (6, 7, 9, 10, 11, 12, 14, 15, 17, 23, 24, 25, 26, 33, 34, 43, 45, 44):
        c.pictured(m, inside=True)
    dressed(c, {"black": (30, 37), "glass": (32,), "steel": (5,)})
    c.look(c.of(31), "paint")
    c.cell[c.of(31)] = 3
    c.look(c.of(27, 28, 29), (PLAIN, (1, 1, 1), 0.12, 0))
    c.cell[c.of(27, 28, 29)] = 4
    c.look(c.of(42), (PLAIN, (1, 1, 1), 0.4, 0.5))
    c.cell[c.of(42)] = 5
    c.look(c.of(35), (PLAIN, (1, 1, 1), 0.85, 0))
    c.cell[c.of(35)] = 6
    c.drop(c.of(0, 1, 2, 3, 4, 8, 13, 16, 18, 19, 20, 21, 22, 36, 38, 39, 40, 41, 46))
    c.roll(c.of(35, 42), c.of(35))
    c.cap(0.088, "satin", 0.012)
    # The ring in the middle of its front.
    r = np.hypot(c.pos[..., 0] + 0.014, c.pos[..., 1] - 0.887)
    c.drop(c.of(31, 37) & (r > 0.07).all(1) & (r < 0.135).all(1) & (c.pos[..., 2] < -5.9).all(1))
    c.patch((-0.12, 0.095), (0.765, 0.81), 2, -1, lift=0.009)
    c.lamps = dict(front=[1.02, 0.86, -6.0], rear=[1.08, 1.05, 6.2])
    # The board bends with the front, or the middle of its letters would be inside.
    front = np.ascontiguousarray(c.pos[~c.gone & (c.pos[..., 2] < -4.5).any(1) & (c.pos[..., 1] > 2.4).any(1)])
    xs = np.linspace(0.85, -0.85, 13)
    z0, z1 = (np.array([-4.515 - max(struck(np.array([x, y + d, -4.5]), np.array([0, 0, -1.0]), front)[0] for d in (-0.02, 0, 0.02)) for x in xs]) for y in (2.68, 2.92))
    # The wipers stand out of it: the curve through all of them runs smoothly past.
    z0, z1 = (np.polyval(np.polyfit(xs, z, 2), xs) - 0.006 for z in (z0, z1))
    for k in range(12):
        a, b, u, v = xs[k], xs[k + 1], k / 12, (k + 1) / 12
        c.add([[a, 2.68, z0[k]], [b, 2.68, z0[k + 1]], [b, 2.92, z1[k + 1]], [a, 2.92, z1[k]]], [[u, 1], [v, 1], [v, 0], [u, 0]], (BOARD, (1, 1, 1), 0.4, 0), DISPLAY)
    c.plate(0.55, True)
    c.plate(0.75, False)
    return c


def pieces_of(name):
    """Lists the pieces near the middle of front and rear: badges are among them."""
    c = CARS[name]()
    for own, lo, hi in c.groups(~c.gone & (c.wheel == 0)):
        s = hi - lo
        if abs(lo[0] + hi[0]) < 0.5 and s.max() < 0.75 and (hi[2] < c.pos[~c.gone][..., 2].min() + 0.5 or lo[2] > c.pos[~c.gone][..., 2].max() - 0.6):
            print(c.m.mat[own[0]], len(own), lo.round(3), hi.round(3))


CARS = {"hatch": hatch, "suv": suv, "saloon": saloon, "electric": electric, "estate": estate, "van": van, "bus": bus, "scooter": scooter, "motorbike": motorbike}
# Triangles of the body, the wheels and the cabin close by, and of everything from some way off.
BUDGET = {"hatch": (26000, 13000, 5500, 14000), "bus": (22000, 6000, 14000, 17000), "van": (30000, 12000, 6000, 15000), "scooter": (13000, 3000, 0, 8000), "motorbike": (15000, 3500, 0, 8000)}

# Triangles of the panels from afar.
FAR = {"bus": 5000, "scooter": 3200, "motorbike": 3600}


# ---- packing

def peek(name, lod=0):
    """Writes a vehicle as a file any viewer opens."""
    v, i, pv, pi = PACKED[name]["lods"][lod]
    prims, blob, acc, views, mats = [], b"", [], [], []

    def put(a, kind, comp, target):
        nonlocal blob
        blob += b"\0" * (-len(blob) % 4)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes, target=target))
        blob += a.tobytes()
        acc.append(dict(bufferView=len(views) - 1, componentType=comp, count=len(a) if a.ndim > 1 else a.size, type=kind) | (dict(min=a.min(0).tolist(), max=a.max(0).tolist()) if kind == "VEC3" and target == 34962 else {}))
        return len(acc) - 1
    for v, i, clear in ((v, i, False), (pv, pi, True)):
        if not len(i):
            continue
        t = i.reshape(-1, 3)
        feel = np.column_stack([v["rough"][t[:, 0]], v["metal"][t[:, 0]]]).round(1)
        for f in np.unique(feel, axis=0):
            own = t[(feel == f).all(1)]
            col = v["tone"] * (0.25 + 0.75 * v["light"][:, None])
            at = dict(POSITION=put(v["pos"].astype(np.float32), "VEC3", 5126, 34962), NORMAL=put(v["nor"].astype(np.float32), "VEC3", 5126, 34962), COLOR_0=put(np.column_stack([col, np.full(len(v["pos"]), 0.45 if clear else 1)]).astype(np.float32), "VEC4", 5126, 34962))
            prims.append(dict(attributes=at, indices=put(own.astype(np.uint32).reshape(-1), "SCALAR", 5125, 34963), material=len(mats)))
            mats.append(dict(name=f"{f}", doubleSided=False, pbrMetallicRoughness=dict(roughnessFactor=float(f[0]), metallicFactor=float(f[1]))) | (dict(alphaMode="BLEND") if clear else {}))
    j = dict(asset=dict(version="2.0"), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0)], meshes=[dict(primitives=prims)], materials=mats, accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(blob))])
    s = json.dumps(j).encode()
    s += b" " * (-len(s) % 4)
    blob += b"\0" * (-len(blob) % 4)
    WORK.mkdir(parents=True, exist_ok=True)
    (WORK / f"{name}{lod}.glb").write_bytes(struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(s) + 8 + len(blob)) + struct.pack("<II", len(s), 0x4E4F534A) + s + struct.pack("<II", len(blob), 0x004E4942) + blob)


PACKED = {}


def joined_soft(pos, nor, extra):
    """Corners shared by place and look alone, their directions blended: for what is seen from afar."""
    key = np.column_stack([(pos.reshape(-1, 3) * 1000).round(), np.repeat(extra, 3, 0)])
    _, first, ids = np.unique(key, axis=0, return_index=True, return_inverse=True)
    ids = ids.reshape(-1)
    big = np.linalg.norm(np.cross(pos[:, 1] - pos[:, 0], pos[:, 2] - pos[:, 0]), axis=1)
    d = np.zeros((len(first), 3))
    np.add.at(d, ids, nor.reshape(-1, 3) * np.repeat(big, 3)[:, None])
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12
    return first, ids.astype(np.uint32), d


def made(c, name):
    """Three finenesses of a vehicle, each as solid parts and clear ones."""
    fine, wheel, room, mid = BUDGET.get(name, (22000, 12000, 6000, 12000))
    c.name, c.slim = name, c.pos[~c.gone][..., 0].max() < 0.6
    near = taken(c, 0, fine, wheel, room)
    outwards(c)
    v, i, _, _ = taken(c, 1, mid, 0, 0)
    some = [(v, i), skinned(*order(drums(c, 16 if c.slim else 20, True)))]
    if not c.slim:
        # Coarse doors no longer meet: something dark behind keeps daylight out of the gaps.
        c.skin = skin(c)
        q, big, look = c.skin
        q = q * [0.84, 0.92, 0.92] + [0, 0.02, 0]
        q[..., 1] = q[..., 1].clip(0.14, None)
        some.append(fewer(skinned(q, big, np.zeros(len(q), int), [LOOKS["gap"]] * len(q), 200, 20), 500, 0.05))
    return [near, [*together(some), {}, np.zeros(0, np.uint32)], shell(c)]


def far_parts(c):
    """From afar lamps have no glass before them."""
    part = c.part.copy()
    part[part == LENS], part[part == RED] = HEAD, TAIL
    c.tone[part == HEAD] = c.tone[part == HEAD].clip(0.2, 1)
    return part


def outwards(c):
    """The panes of lamps are sheets that look outwards here and inwards there: from afar, where only fronts are drawn, all look both ways."""
    f = np.flatnonzero(np.isin(c.part, (LENS, RED)) & ~c.gone)
    for key in ("pos", "nor", "uv"):
        a = getattr(c, key)
        setattr(c, key, np.concatenate([a, a[f][:, ::-1] * (-1 if key == "nor" else 1)]))
    for key in ("part", "tone", "rough", "metal", "wheel", "gone", "inside", "cell"):
        setattr(c, key, np.concatenate([getattr(c, key), getattr(c, key)[f]]))
    c.m.mat, c.m.node = np.append(c.m.mat, c.m.mat[f]), np.append(c.m.node, c.m.node[f])


def taken(c, lod, *budget):
    part, clear = (far_parts(c), np.zeros(len(c.part), bool)) if lod else (c.part, np.isin(c.part, CLEAR))
    f = np.flatnonzero(~c.gone)
    pos = c.pos
    if lod:
        # The panes of lamps are solid from afar and stand a little out, or what lies close behind would come through them.
        away = c.pos - [0, 0.45 * c.pos[f][..., 1].max(), 0]
        pos = pos + np.isin(c.part, (LENS, RED))[:, None, None] * away / np.linalg.norm(away, axis=2, keepdims=True) * 0.016
    # A bus needs larger pictures to show as much; its cabin does not.
    long = max(1, np.ptp(c.pos[f][..., 2]) / 4.9)
    seen, light = looked(pos[f], c.nor[f], ~clear[f], int((900 if lod == 0 else 700) * long), 80 if lod == 0 else 50)
    # Many triangles are smaller than a point of those pictures: what lies close together and looks the same way is seen as one.
    spot = np.column_stack([(c.pos[f].mean(1) * 40).round(), (c.nor[f].mean(1) * 1.4).round(), c.m.mat[f]]).astype(np.int64)
    _, spot = np.unique(spot, axis=0, return_inverse=True)
    spot = spot.reshape(-1)
    size = np.linalg.norm(np.cross(c.pos[f][:, 1] - c.pos[f][:, 0], c.pos[f][:, 2] - c.pos[f][:, 0]), axis=1) / 2
    seen = np.where(c.inside[f], seen // int(long ** 2 * 2 if long > 1 else 1), seen)
    keep = (seen >= 3) | clear[f] | (size < 4e-4) & (np.bincount(spot, seen)[spot] >= 6)
    pos = pos - (pos - c.pos) * 0.7
    if lod:
        # Small things go altogether.
        for own, lo, hi in c.groups(~c.gone):
            if np.linalg.norm(hi - lo) < (0.004 if lod == 1 else 0.08 if c.slim else 0.16):
                keep[np.searchsorted(f, own)] = False
        keep &= ~c.inside[f]
        if lod == 2 and not c.slim:
            # Seams and the like show their colour from the skin behind.
            keep &= np.array([LOOKS['gap'][1] != tuple(t) for t in c.tone[f]])
    f, light = f[keep], light[keep]
    light[c.part[f] == PLATE] = 0.8
    # From afar like colours count as one, or their borders would keep every corner.
    extra = np.column_stack([part, (encoded(c.tone.clip(0, 1)) * (5 if lod and c.slim else 255)).round(), (c.rough * 20).round(), (c.metal * 10).round(), c.wheel, c.cell, c.inside, clear])
    # Errors are told in parts of the whole length: a bus may not stray further than a car.
    near = min(1, 4.5 / np.ptp(c.pos[f][..., 2]))
    out = [[], []]
    groups = [(~clear & (c.wheel == 0) & ~c.inside, budget[0]), (~clear & (c.wheel > 0), budget[1]), (~clear & (c.wheel == 0) & c.inside, budget[2]), (clear, 3200)]
    for own, want in groups:
        own = own[f]
        g = f[own]
        if not len(g) or want < 1:
            continue
        t = np.repeat(g, 3)
        if lod == 2:
            fine = 300 if c.slim else 120
            first, idx, nor = joined_soft((pos[g] * fine).round() / fine, c.nor[g], extra[g])
        else:
            first, idx = joined(pos[g], c.nor[g], extra[g])
            nor = c.nor[g].reshape(-1, 3)[first]
        t = t[first]
        v = dict(pos=pos[g].reshape(-1, 3)[first].astype(np.float32), nor=nor, uv=c.uv[g].reshape(-1, 2)[first], light=light[own].reshape(-1)[first], tone=c.tone[t], rough=c.rough[t], metal=c.metal[t], part=part[t], wheel=c.wheel[t], cell=c.cell[t], inside=c.inside[t])
        attr = np.column_stack([v["nor"], v["light"]])
        idx = coarser(v["pos"], idx, attr, ((0.35, 0.35, 0.35, 0.2), (0.2, 0.2, 0.2, 0.08), (0.1, 0.1, 0.1, 0.05))[lod], int(want), (0.01, 0.012, 0.03)[lod] * near, prune=lod < 2)
        if lod == 2 and len(idx) // 3 > want * 1.2:
            idx = coarser(v["pos"], idx, attr, (0, 0, 0, 0), int(want), 0.4)
        out[int(clear[g[0]])].append((v, idx))
    return [x for side in out for x in together(side)]


def together(got):
    vs, ids, n = [], [], 0
    for v, idx in got:
        used, idx = np.unique(idx, return_inverse=True)
        vs.append({key: a[used] for key, a in v.items()})
        ids.append(idx.reshape(-1) + n)
        n += len(used)
    return ({key: np.concatenate([v[key] for v in vs]) for key in vs[0]}, np.concatenate(ids).astype(np.uint32)) if vs else ({}, np.zeros(0, np.uint32))


@njit(cache=True)
def struck(o, d, tri):
    """The last triangle a ray from the inside passes on its way out."""
    far, which = -1.0, -1
    k = 0 if d[0] != 0 else 1 if d[1] != 0 else 2
    m, n = (k + 1) % 3, (k + 2) % 3
    for t in range(len(tri)):
        # Rays run along an axis: most triangles lie beside them.
        if min(tri[t, 0, m], tri[t, 1, m], tri[t, 2, m]) > o[m] or max(tri[t, 0, m], tri[t, 1, m], tri[t, 2, m]) < o[m] or min(tri[t, 0, n], tri[t, 1, n], tri[t, 2, n]) > o[n] or max(tri[t, 0, n], tri[t, 1, n], tri[t, 2, n]) < o[n]:
            continue
        a, e, f = tri[t, 0], tri[t, 1] - tri[t, 0], tri[t, 2] - tri[t, 0]
        p = np.array([d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]])
        det = e[0] * p[0] + e[1] * p[1] + e[2] * p[2]
        if abs(det) < 1e-12:
            continue
        s = o - a
        u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det
        if u < 0 or u > 1:
            continue
        q = np.array([s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]])
        v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det
        if v < 0 or u + v > 1:
            continue
        w = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det
        if w > far:
            far, which = w, t
    return far, which


def drums(c, sides, spokes):
    """Plain wheels for some way off: a tyre with a round shoulder, and a rim of light spokes on dark."""
    q, big, look, wheel = [], [], [], []
    rim = "rim" if spokes else (PLAIN, (0.2, 0.2, 0.21), 0.35, 0.6)
    for number, (y, z) in enumerate(c.hubs):
        own = c.pos[(c.wheel == number + 1) & ~c.gone].reshape(-1, 3)
        r, x1 = np.hypot(own[:, 1] - y, own[:, 2] - z).max(), np.abs(own[:, 0]).max()
        thin = x1 < 0.15
        x0 = -x1 if thin else max(np.abs(own[:, 0]).min(), x1 - 0.26)
        a = np.arange(sides + 1) / sides * 2 * np.pi
        for side in (1,) if thin else (1, -1):
            ring = lambda x, k: np.column_stack([np.full(sides + 1, x * side), y + np.sin(a) * r * k, z + np.cos(a) * r * k])
            deep = 0.02 if thin else 0.05 if spokes else 0.012
            hoops = [(ring(x0, 0.97), "rubber"), (ring(x1 - 0.03, 1), "rubber"), (ring(x1, 0.92), "rubber"), (ring(x1 - 0.005, 0.7), "spokes"), (ring(x1 - deep, 0.0), None)]
            if not spokes:
                hoops = [hoops[0], hoops[1], (ring(x1, 0.7), rim), hoops[4]]
            if thin:
                hoops = [(ring(-x1 + deep, 0.0), rim), (ring(-x1, 0.7), "rubber")] + hoops[1:]
            for (one, name), (two, _) in zip(hoops, hoops[1:]):
                for k in range(sides):
                    for t in ([one[k], one[k + 1], two[k + 1]], [one[k], two[k + 1], two[k]]):
                        t = np.array(t)
                        n = np.cross(t[1] - t[0], t[2] - t[0])
                        if np.linalg.norm(n) < 1e-7:
                            continue
                        if (n * (t.mean(0) - [(x0 + x1) / 2 * side * (not thin), y, z])).sum() < 0:
                            t, n = t[::-1], -n
                        q.append(t)
                        big.append(n)
                        look.append(LOOKS.get("rim" if k % 2 else "gap") if name == "spokes" else LOOKS[name] if isinstance(name, str) else name)
                        wheel.append(number + 1)
    return np.array(q), np.array(big), look, np.array(wheel)


def skinned(q, big, wheel, look, size=300, count=40):
    """Corners of loose triangles, soft where they bend little."""
    keep = np.linalg.norm(big, axis=1) > 1e-6
    q, big, wheel, look = q[keep], big[keep], wheel[keep], [w for w, k in zip(look, keep) if k]
    flat = big / np.linalg.norm(big, axis=1, keepdims=True)
    corner = q.reshape(-1, 3)
    _, ids = np.unique((np.column_stack([corner, np.repeat(wheel, 3) * 50]) * 1000).round(), axis=0, return_inverse=True)
    ids = ids.reshape(-1)
    s = np.zeros((ids.max() + 1, 3))
    np.add.at(s, ids, np.repeat(big, 3, 0))
    s = s[ids]
    s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-12
    own = np.repeat(flat, 3, 0)
    nor = np.where(((s * own).sum(1) > 0.6)[:, None], s, own)
    _, light = looked(q, nor.reshape(-1, 3, 3), np.ones(len(q), bool), size, count)
    extra = np.array([[p, *(np.array(t) * 255).round(), round(r * 20), round(m * 10)] for p, t, r, m in look], float)
    first, idx = joined(q, nor.reshape(-1, 3, 3), np.column_stack([extra, wheel]))
    t = np.repeat(np.arange(len(q)), 3)[first]
    pick = lambda i: np.array([w[i] for w in look], float)[t]
    v = dict(pos=corner[first].astype(np.float32), nor=nor[first], uv=np.zeros((len(first), 2)), light=light.reshape(-1)[first], tone=pick(1), rough=pick(2), metal=pick(3), part=pick(0).astype(int), wheel=wheel[t], cell=np.zeros(len(first), int), inside=np.zeros(len(first), bool))
    return v, idx


def skin(c):
    """A closed skin drawn over a vehicle by rays from within: a fine grid along its sides, over its roof and before its ends. Each square takes the look of what lies there."""
    part, away = far_parts(c), np.zeros(len(c.pos), bool)
    wanted = ~c.gone & ~c.inside & (c.wheel == 0)
    side = np.percentile(np.abs(c.pos[wanted][..., 0]), 96)
    for own, lo, hi in c.groups(wanted):
        # Aerials and mirrors stay away.
        small = np.max(hi - lo) < 0.5
        if small and max(-lo[0], hi[0]) > side + 0.02 and min(abs(lo[0]), abs(hi[0])) > side * 0.75 or small and lo[1] > c.pos[wanted][..., 1].max() - 0.25 and hi[0] - lo[0] < 0.12 or np.linalg.norm(hi - lo) < 0.05:
            away[own] = True
    f = np.flatnonzero(wanted & ~away)
    tri, part = np.ascontiguousarray(c.pos[f]), part[f]
    lo, hi = tri.reshape(-1, 3).min(0), tri.reshape(-1, 3).max(0)
    pane = tri[(part == GLASS) & (np.abs(c.nor[f].mean(1)[:, 0]) > 0.6)]
    belt, head = np.percentile(pane[..., 1], (6, 94)) if len(pane) else (hi[1] * 0.6, hi[1] * 0.85)
    c.belt = belt
    foot = max(np.percentile(tri[..., 1], 1), 0.16)
    zs = np.linspace(lo[2] + 0.22, hi[2] - 0.2, int((hi[2] - lo[2]) / (0.075 if hi[2] < 4 else 0.12)))
    levels = np.concatenate([np.linspace(foot, belt, 10)[:-1], np.linspace(belt, head, 6), [head + (hi[1] - head) * 0.5]])
    over = np.array([0.94, 0.8, 0.6, 0.4, 0.2, 0.0])
    K, U, right, up = len(levels), len(over), np.array([1.0, 0, 0]), np.array([0, 1.0, 0])
    box = tri.min(1), tri.max(1)
    among = lambda axis, a, b: np.flatnonzero((box[0][:, axis] <= b + 1e-4) & (box[1][:, axis] >= a - 1e-4))
    spot = np.zeros((len(zs), K + U, 3))
    for i, z in enumerate(zs):
        near = tri[among(2, z, z)]
        high = lambda x: struck(np.array([x, 0.1, z]), up, near)[0] + 0.1
        top = max(high(0.01), high(side * 0.4), belt * 0.6)
        ys = np.minimum(levels, top - 0.02)
        r = np.array([struck(np.array([0, y, z]), right, near)[0] for y in ys])
        good = np.flatnonzero(r > side * 0.55)
        # Behind the wheels there is nothing to hit: the skin steps back there.
        whole = np.interp(np.arange(K), good, r[good]) if len(good) else np.full(K, side * 0.9)
        r = np.where((r <= side * 0.55) & (ys < belt * 0.75), whole * 0.8, whole)
        spot[i, :K] = np.column_stack([r, ys, np.full(K, z)])
        last = ys[-1]
        for k, u in enumerate(over):
            x = r[-1] * u
            h = min(high(x + 0.004), high(x + 0.07)) if u < 0.5 else high(x + 0.004)
            last = h if h > top - 0.45 and h >= ys[-1] - 0.03 else max(last, ys[-1])
            spot[i, K + k] = [x, last, z]
    dark = (PLAIN, (0.012, 0.012, 0.012), 0.8, 0)
    looks = [(int(part[t]), tuple(c.tone[f[t]].round(2)), round(c.rough[f[t]], 1), round(c.metal[f[t]], 1)) for t in range(len(f))]

    def most(rays, way, own):
        """What covers most of a square, seen from outside."""
        votes = {}
        for o in rays:
            t = struck(o, way, tri[own])[1]
            w = dark if t < 0 else looks[own[t]]
            votes[w] = votes.get(w, 0) + 1
        return max(votes, key=votes.get)
    q, look = [], []

    def square(a, b, d, e, w):
        for s in (1, -1):
            m = np.array([s, 1, 1])
            q.extend([[a * m, b * m, d * m], [a * m, d * m, e * m]])
            look.extend([w, w])
    inner = [(0.5, 0.5), (0.25, 0.3), (0.75, 0.7), (0.3, 0.75), (0.7, 0.25)]
    for i in range(len(zs) - 1):
        near = among(2, zs[i], zs[i + 1])
        for k in range(K + U - 1):
            a, b, d, e = spot[i, k], spot[i, k + 1], spot[i + 1, k + 1], spot[i + 1, k]
            if np.linalg.norm(np.cross(d - a, b - e)) < 2e-5:
                continue
            at = [(a * (1 - v) + b * v) * (1 - u) + (e * (1 - v) + d * v) * u for u, v in inner]
            slope = np.cross(d - a, b - e)
            flat = abs(slope[1]) > abs(slope[0])
            square(a, b, d, e, most([np.array([m[0], 0.2, m[2]]) if flat else np.array([0, m[1], m[2]]) for m in at], up if flat else right, near))
    # Before the ends: a grid between both sides whose edge is the last slice, pushed out to what stands there.
    across = np.concatenate([[1.0], over])
    for end, way in ((0, -1.0), (len(zs) - 1, 1.0)):
        ray = np.array([0, 0, way])
        near = among(2, *((lo[2], zs[0]) if way < 0 else (zs[-1], hi[2])))
        grid = np.zeros((K, U + 1, 3))
        for k in range(K):
            for u, w in enumerate(across):
                p = spot[end, k] * [w, 1, 1]
                if k == K - 1 and u:
                    p = spot[end, K + u - 1].copy()
                elif u:
                    far = max(struck(np.array([p[0] + 0.004, p[1] + d, zs[end]]), ray, tri[near])[0] for d in (0, 0.03))
                    p[2] = zs[end] + way * far if far > 0 else grid[k, u - 1, 2] if u > 1 else zs[end]
                grid[k, u] = p
        for k in range(K - 1):
            for u in range(U):
                a, b, d, e = grid[k, u], grid[k, u + 1], grid[k + 1, u + 1], grid[k + 1, u]
                if np.linalg.norm(np.cross(d - a, b - e)) < 2e-5:
                    continue
                at = [(a * (1 - v) + b * v) * (1 - h) + (e * (1 - v) + d * v) * h for h, v in inner]
                slope = np.cross(d - a, b - e)
                flat = abs(slope[1]) > 1.5 * abs(slope[2])
                square(a, b, d, e, most([np.array([m[0], 0.2, m[2]]) if flat else np.array([m[0], m[1], zs[end] - way * 0.05]) for m in at], up if flat else ray, near))
    q = np.array(q)
    big = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])
    mid = np.zeros((len(q), 3))
    mid[:, 1], mid[:, 2] = belt * 0.75, q.mean(1)[:, 2].clip(lo[2] + 0.8, hi[2] - 0.8)
    out = (big * (q.mean(1) - mid)).sum(1) < 0
    q[out] = q[out][:, ::-1]
    big[out] *= -1
    return q, big, look


def fewer(got, want, error):
    """The same shape with fewer triangles; borders between looks stay closed."""
    v, idx = got
    v["pos"] = v["pos"].astype(np.float32)
    return v, coarser(v["pos"], idx, np.column_stack([v["nor"], v["light"]]), (0.12, 0.12, 0.12, 0.05), want, error, prune=False)


def shell(c):
    """What is seen from afar: the real panels, much coarser, before a plain skin in the same colours. Where panels no longer meet one sees their colour, not a hole."""
    v, i, _, _ = taken(c, 2, FAR.get(c.name, 1700), 0, 0)
    # Directions anew from what is left: those of the fine panels would crumple the coarse ones.
    t = i.reshape(-1, 3)
    own = [(int(v["part"][k]), tuple(v["tone"][k]), v["rough"][k], v["metal"][k]) for k in t[:, 0]]
    p = v["pos"][t].astype(float)
    # Number plates and lamps set in by hand are too plain to survive that.
    part = far_parts(c)
    for k in np.flatnonzero(~c.gone & (c.m.mat == -1) & np.isin(part, (PLATE, TAIL))):
        p = np.concatenate([p, c.pos[k][None]])
        own.append((int(part[k]), tuple(c.tone[k]), c.rough[k], c.metal[k]))
    some = [skinned(p, np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]), np.zeros(len(p), int), own, 400, 40), skinned(*order(drums(c, 10, False)))]
    if not c.slim:
        q, big, look = c.skin
        q = (q - [0, c.belt * 0.75, 0]) * [0.93, 0.94, 0.98] + [0, c.belt * 0.75, 0]
        some.append(fewer(skinned(q, big, np.zeros(len(q), int), look, 200, 20), 450, 0.04))
    return [*together(some), {}, np.zeros(0, np.uint32)]


def order(d):
    q, big, look, wheel = d
    return q, big, wheel, look


def boxed(v, idx, x, y, z, w, h, d, look, cell=0):
    """A box more: middle of its foot, width, height, depth. Front and back carry the picture."""
    part, tone, rough, metal = look
    x0, x1, y0, y1, z0, z1 = x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2
    sides = [([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], (0, 0, -1)), ([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], (0, 0, 1)), ([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], (-1, 0, 0)),
             ([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], (1, 0, 0)), ([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], (0, 1, 0))]
    for n, (corners, way) in enumerate(sides):
        v, idx = faced(v, idx, corners, way, look, cell if n < 2 else 0)
    return v, idx


def faced(v, idx, corners, way, look, cell=0, light=0.9):
    part, tone, rough, metal = look
    k, n = len(v["pos"]), len(corners)
    more = dict(pos=np.array(corners, np.float32), nor=np.tile(np.array(way, float), (n, 1)), uv=np.array([[0, 1], [1, 1], [1, 0], [0, 0]] if n == 4 else [[0, 0]] * n, float), light=np.full(n, light), tone=np.tile(np.array(tone, float), (n, 1)),
                rough=np.full(n, rough), metal=np.full(n, metal), part=np.full(n, part), wheel=np.zeros(n, int), cell=np.full(n, cell), inside=np.zeros(n, bool))
    v = {key: np.concatenate([v[key], more[key]]) if v else more[key] for key in more}
    return v, np.concatenate([idx, np.array([[k, k + i, k + i + 1] for i in range(1, n - 1)]).reshape(-1)]).astype(np.uint32)


def finished(c, name, lods):
    """The sign of the taxis, the darkness beneath, and what the game wants to know about a vehicle."""
    whole = c.pos[~c.gone & ~c.inside]
    top = lambda z: whole[(np.abs(whole[..., 0]) < 0.3).all(1) & (np.abs(whole[..., 2] - z) < 0.4).all(1)][..., 1].max()
    lo, hi = whole.reshape(-1, 3).min(0), whole.reshape(-1, 3).max(0)
    body = whole[(whole[..., 1].max(1) < 0.7)]
    wide = np.abs(body[..., 0]).max()
    if c.slim:
        wide = 0.24
    out = []
    for k, (v, i, pv, pi) in enumerate(lods):
        if name in ("saloon", "electric", "estate"):
            y = top(0.0) - 0.015
            v, i = boxed(v, i, 0, y, 0, 0.46, 0.035, 0.13, (SIGN, (0.02, 0.02, 0.02), 0.5, 0))
            v, i = boxed(v, i, 0, y + 0.035, 0, 0.44, 0.13, 0.1, (SIGN, (0.8, 0.8, 0.78), 0.3, 0), TAXI)
            v, i = boxed(v, i, 0, y + 0.165, 0, 0.1, 0.045, 0.06, (FREE, (0.03, 0.4, 0.1), 0.25, 0))
        x, a, b = wide + 0.22, lo[2] - 0.2, hi[2] + 0.2
        if k == 0:
            pv, pi = faced(pv, pi, [[-x, 0.018, b], [x, 0.018, b], [x, 0.018, a], [-x, 0.018, a]], (0, 1, 0), (SHADE, (0, 0, 0), 1, 0))
        elif not c.slim:
            x, a, b = wide - 0.1, lo[2] + 0.3, hi[2] - 0.3
            v, i = faced(v, i, [[-x, 0.02, b - 0.4], [-x + 0.3, 0.02, b], [x - 0.3, 0.02, b], [x, 0.02, b - 0.4], [x, 0.02, a + 0.4], [x - 0.3, 0.02, a], [-x + 0.3, 0.02, a], [-x, 0.02, a + 0.4]], (0, 1, 0), LOOKS["gap"], light=0.2)
        out.append((v, i, pv, pi))
    part, spots = c.part, c.pos
    def lamp(front, kinds):
        for k in kinds:
            own = np.flatnonzero(~c.gone & (part == k) & ((c.pos.mean(1)[:, 2] < 0) == front) & (c.pos.mean(1)[:, 1] > 0.3))
            if len(own):
                q = spots[own].mean(1)
                area = np.linalg.norm(np.cross(spots[own][:, 1] - spots[own][:, 0], spots[own][:, 2] - spots[own][:, 0]), axis=1) + 1e-9
                side = np.abs(q[:, 0]) > 0.3
                if side.any() and not c.slim:
                    q, area = q[side], area[side]
                z = q[:, 2].min() if front else q[:, 2].max()
                return [round(float(v), 3) for v in (np.average(np.abs(q[:, 0]), weights=area), np.average(q[:, 1], weights=area), z)]
        return [0.5, 0.7, float(lo[2] if front else hi[2])]
    lamps = getattr(c, "lamps", None) or dict(front=lamp(True, (LENS, HEAD)), rear=lamp(False, (RED, TAIL)))
    if c.slim:
        lamps["front"][0] = lamps["rear"][0] = 0.0
    high = c.pos[..., 1].mean(1) > 0.42 * hi[1]
    pane = c.pos[(part == GLASS) & ~c.gone & high].reshape(-1, 3) if (part == GLASS).any() else np.array([[-0.2, 0.8, -0.3], [0.2, 1.1, 0.3]])
    cabin = [np.percentile(np.abs(pane[:, 0]), 97), np.percentile(pane[:, 1], 1), pane[:, 1].max(), pane[:, 2].min(), pane[:, 2].max()]
    tyre = np.abs(c.pos[c.wheel > 0][..., 0])
    about = dict(name=name, hubs=[round(float(v), 4) for h in c.hubs for v in h], track=round(float((tyre.max() + tyre.min()) / 2), 3), cabin=[round(float(v), 3) for v in cabin], lamps=lamps, sash=getattr(c, "sash", 0), size=[round(float(hi[2] - lo[2]), 3), round(float(2 * wide), 3)])
    return out, about


def make(name):
    c = CARS[name]()
    lods, about = finished(c, name, made(c, name))
    PACKED[name] = dict(lods=lods)
    print(name, " ".join(f"{len(i) // 3}+{len(pi) // 3} tris {len(v.get('pos', []))} corners" for v, i, pv, pi in lods), about, flush=True)
    WORK.mkdir(parents=True, exist_ok=True)
    for k in range(3):
        peek(name, k)
    (WORK / f"{name}.pack").write_bytes(packed(lods, about))


def packed(lods, about):
    """One vehicle as bytes: a line that tells what is there, and after it like things together, which squeezes best."""
    blob, levels = [], []

    def small(a):
        blob.append(np.ascontiguousarray(a).astype(np.uint8).tobytes())

    def halves(a, bytes_=2):
        """Differences from one to the next, low bytes and high bytes apart."""
        d = np.diff(a.astype(np.int64), prepend=0)
        for k in range(bytes_):
            small((d >> (8 * k)) & 255)
    for v, i, pv, pi in lods:
        if len(pi):
            i = np.concatenate([i, pi + len(v["pos"])])
            v = {key: np.concatenate([v[key], pv[key]]) for key in v}
        clear = len(pi)
        i = i.astype(np.uint32)
        # Triangles in the order the graphics card likes best, corners in the order they come.
        parts = [i[:len(i) - clear], i[len(i) - clear:]]
        n = len(v["pos"])
        for k, one in enumerate(parts):
            if len(one):
                new = np.zeros_like(one)
                lib.meshopt_optimizeVertexCache(new.ctypes.data_as(ctypes.POINTER(ctypes.c_uint)), one.ctypes.data_as(ctypes.POINTER(ctypes.c_uint)), ctypes.c_size_t(len(one)), ctypes.c_size_t(n))
                parts[k] = new
        i = np.concatenate(parts)
        first = np.full(n, -1, np.int64)
        used, at = np.unique(i, return_index=True)
        order_ = used[np.argsort(at)]
        first[order_] = np.arange(len(order_))
        v, i = {key: a[order_] for key, a in v.items()}, first[i]
        lo = v["pos"].min(0)
        span = float((v["pos"].max(0) - lo).max())
        q = ((v["pos"] - lo) / span * 65535).round().astype(np.int64)
        for k in range(3):
            halves(q[:, k])
        nor = v["nor"] / (np.linalg.norm(v["nor"], axis=1, keepdims=True) + 1e-9)
        for k in range(3):
            small((nor[:, k] * 127).round().astype(np.int8).view(np.uint8))
        small((np.sqrt(v["light"].clip(0, 1)) * 127).round())
        tone = (encoded(v["tone"].clip(0, 1)) * 255).round()
        for k in range(3):
            small(tone[:, k])
        small(v["rough"].clip(0, 1) * 255)
        small(v["part"])
        small(v["metal"].clip(0, 1) * 255)
        small(v["wheel"] + 4 * v["inside"])
        small(v["cell"])
        uv = np.where((v["part"] == SHADE)[:, None], v["uv"], 0.0)
        for cell, (x, y, w, h) in SPOTS.items():
            own = v["cell"] == cell
            f = v["uv"][own]
            f = f - np.floor(f + (f == 1) * -1e-6) if len(f) else f
            uv[own] = (np.array([x, y]) + 1 + f * (np.array([w, h]) - 2)) / [WIDE_, HIGH_]
        for k in range(2):
            halves((uv[:, k] * 65535).round().astype(np.int64))
        halves(i, 3)
        levels.append(dict(corners=len(q), solid=len(i) - clear, clear=clear, low=[round(float(x), 5) for x in lo], span=span))
    head = json.dumps(about | dict(levels=levels)).encode()
    return struct.pack("<I", len(head)) + head + b"".join(blob)


# ---- the picture

FONTS = ["/usr/share/fonts/liberation/LiberationSans-Bold.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf", "/usr/share/fonts/noto/NotoSans-Bold.ttf"]


def font(size):
    for f in FONTS:
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default(size)


def ringed(a, inner, outer):
    """Lettering on a round thing goes when every ring takes its mean colour."""
    n = a.shape[0]
    y, x = np.mgrid[:n, :n] + 0.5 - n / 2
    r = np.hypot(x, y)
    k = r.astype(int)
    count = np.bincount(k.ravel())
    mean = np.stack([np.bincount(k.ravel(), a[..., c].ravel()) / count for c in range(3)], 1)[k]
    own = ((r >= inner) & (r < outer))[..., None]
    return np.where(own, mean, a)


def pictures():
    sheet = np.zeros((HIGH_, WIDE_, 3), np.float32)

    def put(im, spot, k=0):
        x, y, w, h = SPOTS[spot]
        a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255 if isinstance(im, Image.Image) else im
        x, y = (x + k % 4 * w, y + k // 4 * h)
        sheet[y:y + h, x:x + w] = a
    m = Model(RAW / "dbb5b3.glb")
    shape = m.picture(32).max(-1)
    roof = m.picture(31).max(-1)
    # Fine shading and the makers' lettering go, gaps and grilles stay.
    shape = np.where(shape > 0.7, 0.93 + (shape - 0.93) * 0.12, shape * 0.75)
    shape[342:, 224:] = np.where(roof[342:, 224:] > 0.75, 0.93, roof[342:, 224:])
    for y0, y1 in ((388, 432), (432, 468), (468, 512)):
        shape[y0:y1, 934:] = np.median(shape[y0:y1, 934:])
    put(np.repeat(shape[..., None], 3, 2), BUS)
    lamps = np.array(Image.fromarray((m.picture(27) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)).astype(np.float32) / 255
    lamps[60:215, 128:512] = lamps[60:215, 128:512] * (np.mgrid[60:215, 128:512][1] < 240)[..., None]
    # Words that no part of the bus shows, but which a stray corner might.
    lamps[176:226, 120:242] = 0.02
    put(lamps, LAMPS)
    rim = np.array(Image.fromarray((m.picture(42) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)).astype(np.float32) / 255
    rim[:88, 2:90] = ringed(rim[:88, 2:90], 0, 40)
    put(ringed(ringed(rim, 0, 52), 66, 104), RIMS)
    tyre = np.array(Image.fromarray((m.picture(35) * 255).astype(np.uint8)).resize((448, 448), Image.LANCZOS)).astype(np.float32) / 255
    put(ringed(tyre, 118, 206) * 0.55, TYRES)
    # Number plates as they are in Spain: four figures, three consonants, a blue band. The numbers are made up.
    r = random.Random(7)
    for i in range(32):
        im = Image.new("RGB", (1024, 224), (236, 236, 230))
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 92, 224], fill=(16, 44, 140))
        d.text((46, 170), "E", font=font(66), fill=(240, 240, 240), anchor="mm")
        for k in range(12):
            a = k * np.pi / 6
            x, y = 46 + 27 * np.cos(a), 72 + 27 * np.sin(a)
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(245, 205, 40))
        text = f"{r.randrange(10000):04d} {''.join(r.choice('BCDFGHJKLMNPRSTVWXYZ') for _ in range(3))}"
        d.text((560, 116), text, font=font(168), fill=(14, 14, 16), anchor="mm")
        d.rounded_rectangle([3, 3, 1020, 220], 16, outline=(40, 40, 42), width=7)
        put(im, PLATES, i)
    # The display over the windscreen of the bus.
    im = Image.new("L", (192, 24), 0)
    d = ImageDraw.Draw(im)
    d.text((22, 12), "27", font=font(22), fill=255, anchor="mm")
    d.text((116, 12), "PZA. CASTILLA", font=font(17), fill=255, anchor="mm")
    dots = np.asarray(im.resize((1024, 128), Image.NEAREST)).astype(np.float32) / 255
    y, x = np.mgrid[:128, :1024]
    dot = np.clip(1.5 - 2.6 * np.hypot((x / 5.333) % 1 - 0.5, (y / 5.333) % 1 - 0.5), 0, 1)
    put((dots * dot)[..., None] * np.array([1, 0.6, 0.12]) + 0.012, DISPLAY)
    im = Image.new("RGB", (512, 160), (236, 238, 234))
    ImageDraw.Draw(im).text((256, 82), "TAXI", font=font(128), fill=(14, 14, 16), anchor="mm")
    put(im, TAXI)
    path = ROOT / "public/look/fleet.webp"
    Image.fromarray((sheet.clip(0, 1) * 255).round().astype(np.uint8)).save(path, quality=88, method=6)
    print("picture", path.stat().st_size // 1024, "KB")


def main():
    if sys.argv[1:2] == ["pieces"]:
        return pieces_of(sys.argv[2])
    if sys.argv[1:2] == ["picture"]:
        return pictures()
    names = sys.argv[1:] or list(CARS)
    if names != ["pack"]:
        if len(names) == 1:
            make(names[0])
        else:
            with ProcessPoolExecutor(6) as pool:
                list(pool.map(make, names))
    if len(sys.argv) == 1:
        pictures()
    if len(sys.argv) == 1 or names == ["pack"]:
        whole = b"".join((WORK / f"{name}.pack").read_bytes() for name in CARS)
        path = ROOT / "public/models/fleet.bin.gz"
        path.write_bytes(gzip.compress(whole, 9, mtime=0))
        print("pack", len(whole) // 1024, "KB, packed", path.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
