"""Lays photographed leaves (ambientCG, CC0) out as twigs: public/look/leaves.webp.

A row a kind of tree (plane, elm, acacia, cypress, holm oak): two twigs for close by and a whole bough for farther off.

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
# Worked out larger and brought down, for clean edges.
FINE = 2
FULL = SIZE * FINE


def cut(name, least=3000):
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
        if area > least:
            leaf = np.dstack([colour[y:y + h, x:x + w], alpha[y:y + h, x:x + w] * (marks[y:y + h, x:x + w] == i) * 255])
            # Lying ones are stood up, with the stalk at the foot.
            out.append(np.rot90(leaf).copy() if w > h * 1.15 else leaf)
    print(name, len(out))
    return out


def put(sheet, leaf, x, y, turn, size, light, tint, shade=0.4):
    """Pastes a leaf with the foot of its stalk at x, y, pointing along `turn` (0 is up); it shades what lies under it."""
    h, w = leaf.shape[:2]
    s = size / h
    c, k = math.cos(turn) * s, math.sin(turn) * s
    m = np.array([[c, -k, x - c * w / 2 + k * h], [k, c, y - k * w / 2 - c * h]], np.float32)
    r = int(size * 1.3) + 4
    x0, y0, x1, y1 = max(int(x) - r, 0), max(int(y) - r, 0), min(int(x) + r, FULL), min(int(y) + r, FULL)
    if x1 <= x0 or y1 <= y0:
        return
    m[0, 2] -= x0
    m[1, 2] -= y0
    pre = leaf.copy()
    pre[..., :3] *= pre[..., 3:] / 255
    # Halved until close to the size wanted, so that no point is skipped.
    while s < 0.5:
        pre = cv2.resize(pre, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
        m[:, :2] *= 2
        s *= 2
    small = cv2.warpAffine(pre, m, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
    a = small[..., 3:] / 255
    part = sheet[y0:y1, x0:x1]
    under = cv2.GaussianBlur(np.roll(a[..., 0], (int(size * 0.05), int(size * 0.03)), (0, 1)), (0, 0), max(size * 0.05, 1))[..., None]
    part[..., :3] = part[..., :3] * (1 - under * shade) * (1 - a) + small[..., :3] * light * tint
    part[..., 3:] = np.maximum(part[..., 3:], small[..., 3:])


def line(sheet, points, thick, colour):
    cv2.polylines(sheet, [np.round(np.asarray(points, np.float32) * 8).astype(np.int32)], False, (*colour, 255), max(int(thick), 1), cv2.LINE_AA, 3)


def shoots(rng, side, reach, bow):
    """A stem from the foot of the picture with shoots to both sides; each a function from 0..1 to a place."""
    def stem(t):
        return FULL * (0.5 + bow * t * t * 0.7), FULL * (0.99 - reach * t)
    out = [(stem, 0.0, reach)]
    for i in range(side):
        t = 0.16 + 0.78 * (i + 0.5) / side
        way = (1 if i % 2 else -1) * rng.uniform(0.6, 1.1) * (1.1 - 0.35 * t) + bow
        long = (0.46 - 0.24 * t) * rng.uniform(0.8, 1.15)
        x, y = stem(t)
        droop = rng.uniform(0.0, 0.12)
        out.append((lambda u, x=x, y=y, way=way, long=long, droop=droop: (x + math.sin(way) * long * u * FULL, y - math.cos(way) * long * u * FULL + droop * u * u * FULL), way, long))
    return out


def twig(rng, leaves, side, count, size, spread=1.0, wood=(74, 60, 44), reach=0.78):
    sheet = np.zeros((FULL, FULL, 4), np.float32)
    bow = rng.uniform(-0.3, 0.3)
    ways = shoots(rng, side, reach, bow)
    for place, _, long in ways:
        line(sheet, [place(t) for t in np.linspace(0, 1, 16)], 7 * long / reach + 1.5, wood)
    spots = []
    whole = sum(w[2] for w in ways)
    for place, way, long in ways:
        n = max(int(round(count * long / whole)), 2)
        for i in range(n):
            t = 0.12 + 0.88 * (i + rng.uniform(0, 0.9)) / n
            spots.append((rng.random(), place(min(t, 1)), way + (1 if i % 2 else -1) * rng.uniform(0.35, 1.25) * spread, t))
    # From behind to the front.
    for depth, (x, y), turn, t in sorted(spots, key=lambda s: s[0]):
        tint = np.array([rng.uniform(0.9, 1.1), rng.uniform(0.94, 1.04), rng.uniform(0.8, 1.15)], np.float32)
        put(sheet, leaves[rng.integers(len(leaves))], x, y, turn + rng.uniform(-0.25, 0.25), FULL * size * rng.uniform(0.72, 1.18), 0.55 + 0.5 * depth + rng.uniform(-0.06, 0.06), tint)
    return sheet


def bough(rng, leaves, count, size, wood=(74, 60, 44)):
    """What a branch looks like from across the street: clumps of leaves with gaps between them."""
    sheet = np.zeros((FULL, FULL, 4), np.float32)
    clumps = []
    for i in range(9):
        a, r = i * 2.4 + rng.uniform(-0.4, 0.4), 0.34 * math.sqrt((i + 0.4) / 9)
        clumps.append((0.5 + math.cos(a) * r, 0.5 + math.sin(a) * r * 0.95, rng.uniform(0.09, 0.15)))
        line(sheet, [(FULL * 0.5, FULL * 0.99), (FULL * (0.5 + math.cos(a) * r * 0.3), FULL * 0.72), (FULL * clumps[-1][0], FULL * clumps[-1][1])], 4, wood)
    spots = []
    for i in range(count):
        x, y, r = clumps[rng.integers(len(clumps))]
        a, d = rng.uniform(0, 6.283), r * abs(rng.normal(0, 0.72))
        spots.append((rng.random(), x + math.cos(a) * d, y + math.sin(a) * d, a))
    for depth, x, y, a in sorted(spots):
        tint = np.array([rng.uniform(0.9, 1.1), rng.uniform(0.94, 1.04), rng.uniform(0.8, 1.15)], np.float32)
        # Lit from above.
        put(sheet, leaves[rng.integers(len(leaves))], FULL * x, FULL * y, a + math.pi / 2 + rng.uniform(-1.2, 1.2), FULL * size * rng.uniform(0.75, 1.2), 0.5 + 0.35 * depth + 0.3 * (0.7 - y), tint, 0.3)
    return sheet


def grown(sheet):
    """Brought down to size, the colour of the leaves carried out over the clear parts, so that small copies have no dark rims."""
    sheet = cv2.resize(sheet, (SIZE, SIZE), interpolation=cv2.INTER_AREA)
    # Nothing touches the rim: neighbours would show through.
    sheet[:3] = sheet[:, :3] = sheet[:, -3:] = 0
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


def pale(leaves, to):
    """Brings leaves to one middle colour, which each tree tints in its own way."""
    out = []
    for leaf in leaves:
        inside = leaf[leaf[..., 3] > 128][:, :3].mean(0)
        leaf = leaf.copy()
        leaf[..., :3] = np.clip(leaf[..., :3] * (np.array(to) / inside) ** 0.85, 0, 255)
        out.append(leaf)
    return out


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    gold = (205, 172, 74)
    plane, elm = pale(cut("LeafSet021"), gold), pale(cut("LeafSet007"), gold)
    needles, oak = cut("LeafSet019"), cut("LeafSet022")
    rng = np.random.default_rng(12)
    rows = [
        [twig(rng, plane, 7, 34, 0.215), twig(rng, plane, 6, 28, 0.23), bough(rng, plane, 230, 0.105)],
        [twig(rng, elm, 9, 74, 0.125), twig(rng, elm, 8, 62, 0.135), bough(rng, elm, 420, 0.075)],
        [twig(rng, elm, 11, 190, 0.062, 1.2), twig(rng, elm, 10, 170, 0.066, 1.2), bough(rng, elm, 620, 0.052)],
        [twig(rng, needles, 8, 30, 0.3, 0.6), twig(rng, needles, 7, 26, 0.32, 0.6), bough(rng, needles, 150, 0.17)],
        [twig(rng, oak, 9, 78, 0.125), twig(rng, oak, 8, 66, 0.13), bough(rng, oak, 460, 0.075)],
    ]
    sheet = np.concatenate([np.concatenate([grown(p) for p in r], 1) for r in rows])
    Image.fromarray(sheet, "RGBA").save(OUT / "leaves.webp", quality=84, method=6, exact=True)
    print((OUT / "leaves.webp").stat().st_size // 1024, "KB", "covered", [[round(float((grown(p)[..., 3] > 128).mean()), 2) for p in r] for r in rows])
    show = Image.new("RGB", sheet.shape[1::-1], (120, 150, 200))
    show.paste(Image.fromarray(sheet, "RGBA"), mask=Image.fromarray(sheet[..., 3]))
    (ROOT / "shots").mkdir(exist_ok=True)
    show.save(ROOT / "shots/leaves.jpg")
