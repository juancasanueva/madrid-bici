"""Lays photographed leaves (ambientCG, CC0) out as twigs: public/look/leaves.webp, two twigs of plane above two of a street tree.

  uv run --with numpy,pillow,opencv-python-headless tools/assets/leaves.py
"""
import io
import math
import urllib.request
import zipfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/leaves", ROOT / "public/look"
SIZE = 512
rng = np.random.default_rng(4)


def cut(name):
    """The single leaves of a set, stalk down, as RGBA with straight alpha."""
    path = RAW / f"{name}.zip"
    if not path.exists():
        ask = urllib.request.Request(f"https://ambientcg.com/get?file={name}_1K-JPG.zip", headers={"User-Agent": "citybuild/0.1"})
        path.write_bytes(urllib.request.urlopen(ask, timeout=90).read())
    z = zipfile.ZipFile(path)
    colour = np.asarray(Image.open(io.BytesIO(z.read(f"{name}_1K-JPG_Color.jpg"))).convert("RGB")).astype(np.float32)
    alpha = np.asarray(Image.open(io.BytesIO(z.read(f"{name}_1K-JPG_Opacity.jpg"))).convert("L")).astype(np.float32) / 255
    count, marks, stats, _ = cv2.connectedComponentsWithStats((alpha > 0.4).astype(np.uint8))
    out = []
    for i in range(1, count):
        x, y, w, h, area = stats[i]
        if area > 3000:
            out.append(np.dstack([colour[y:y + h, x:x + w], alpha[y:y + h, x:x + w] * (marks[y:y + h, x:x + w] == i) * 255]))
    print(name, len(out), [o.shape[:2] for o in out])
    return out


def put(sheet, leaf, x, y, turn, size, light, tint):
    """Pastes a leaf with the foot of its stalk at x, y, pointing along `turn` (0 is up)."""
    h, w = leaf.shape[:2]
    s = size / h
    c, k = math.cos(turn) * s, math.sin(turn) * s
    m = np.array([[c, -k, x - c * w / 2 + k * h], [k, c, y - k * w / 2 - c * h]], np.float32)
    pre = leaf.copy()
    pre[..., :3] *= pre[..., 3:] / 255
    small = cv2.warpAffine(pre, m, (SIZE, SIZE), flags=cv2.INTER_AREA)
    a = small[..., 3:] / 255
    sheet[..., :3] = sheet[..., :3] * (1 - a) + small[..., :3] * light * tint
    sheet[..., 3:] = np.maximum(sheet[..., 3:], small[..., 3:])


def twig(leaves, count, size):
    sheet = np.zeros((SIZE, SIZE, 4), np.float32)
    bow = rng.uniform(-0.25, 0.25)
    def stem(t):
        return SIZE * (0.5 + bow * t * t * 0.8), SIZE * (0.985 - 0.62 * t)
    points = np.array([stem(t) for t in np.linspace(0, 1, 20)], np.float32)
    cv2.polylines(sheet, [np.round(points * 8).astype(np.int32)], False, (92, 80, 52, 255), 4, cv2.LINE_AA, 3)
    order = [(t, side) for t in np.linspace(0.1, 1, count // 2) for side in (-1, 1)]
    for i, (t, side) in enumerate(order):
        x, y = stem(t)
        turn = side * (1.25 - 0.8 * t) + rng.uniform(-0.35, 0.35) + bow
        light = 0.62 + 0.4 * (i / len(order)) + rng.uniform(-0.06, 0.06)
        tint = np.array([rng.uniform(0.92, 1.12), 1.0, rng.uniform(0.8, 1.05)], np.float32)
        put(sheet, leaves[rng.integers(len(leaves))], x, y, turn, SIZE * size * rng.uniform(0.8, 1.15), light, tint)
    put(sheet, leaves[rng.integers(len(leaves))], *stem(1), bow, SIZE * size, 1.05, np.ones(3, np.float32))
    return sheet


def grown(sheet):
    """Carries the colour of the leaves out over the clear parts, so that small copies have no dark rims."""
    rgb, a = sheet[..., :3], sheet[..., 3:] / 255
    straight = rgb / np.maximum(a, 1e-3) * (a > 0.02)
    weight = (a > 0.02).astype(np.float32)
    out, known = straight.copy(), weight[..., 0] > 0
    for blur in (3, 9, 27, 81):
        w = cv2.GaussianBlur(weight, (0, 0), blur)
        c = cv2.GaussianBlur(straight * weight, (0, 0), blur) / np.maximum(w[..., None], 1e-5)
        fill = ~known & (w > 1e-3)
        out[fill] = c[fill]
        known |= fill
    return np.dstack([out, sheet[..., 3]]).clip(0, 255).astype(np.uint8)


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    plane, street = cut("LeafSet010"), cut("LeafSet024")
    rows = [[grown(twig(plane, 14, 0.36)) for _ in range(2)], [grown(twig(street, 20, 0.27)) for _ in range(2)]]
    sheet = np.concatenate([np.concatenate(r, 1) for r in rows])
    Image.fromarray(sheet, "RGBA").save(OUT / "leaves.webp", quality=86, method=6, exact=True)
    print((OUT / "leaves.webp").stat().st_size // 1024, "KB", "mean", [round(float(v), 3) for v in (sheet[..., :3][sheet[..., 3] > 128] / 255).mean(0)])
    show = Image.new("RGB", (1024, 1024), (120, 150, 200))
    show.paste(Image.fromarray(sheet, "RGBA"), mask=Image.fromarray(sheet[..., 3]))
    show.save(ROOT / "shots/leaves.jpg")
