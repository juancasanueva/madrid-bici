"""Fetches CC0 surfaces and the sky, and packs them into the pictures the game loads (public/look).

  uv run --with numpy,pillow,opencv-python-headless,scipy tools/assets/surfaces.py [sky]
"""
import gzip
import io
import json
import math
import sys
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/surfaces", ROOT / "public/look"
AGENT = {"User-Agent": "citybuild/0.1"}
SIZE = 1024
# The order is the layer number in the shaders (src/look/surfaces.ts).
LAYERS = ["Asphalt031", "Asphalt015", "PavingStones115A", "PavingStones128", "PaintedPlaster017", "Concrete034",
          "Bricks085", "Granite002A", "Travertine009", "Grass004", "Ground054", "Bark014", "Asphalt022", "Bark009", "fallen", "covers"]
# Layers put together from many cut-out pictures: how much of a spot is covered stands where other layers keep the roughness.
CUT = ("fallen", "covers")
SKY = "sunflowers_puresky"
# Where the sun shall stand, degrees: late on an autumn afternoon.
SUN = 30


def get(url, path):
    if not path.exists():
        path.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=90).read())
    return path


def layer(name):
    if name in CUT:
        return dict(fallen=fallen, covers=covers)[name]()
    z = zipfile.ZipFile(get(f"https://ambientcg.com/get?file={name}_1K-JPG.zip", RAW / f"{name}.zip"))
    def picture(kind, mode):
        file = next((f for f in z.namelist() if f.endswith(f"_{kind}.jpg")), None)
        return np.asarray(Image.open(io.BytesIO(z.read(file))).convert(mode).resize((SIZE, SIZE), Image.LANCZOS)) if file else None
    normal, rough, hollow = picture("NormalGL", "RGB"), picture("Roughness", "L"), picture("AmbientOcclusion", "L")
    colour = picture("Color", "RGB").astype(np.float32)
    # Evened out: large blotches repeat visibly over a street.
    broad = cv2.GaussianBlur(cv2.copyMakeBorder(colour, 256, 256, 256, 256, cv2.BORDER_WRAP), (0, 0), 90)[256:-256, 256:-256]
    colour = (colour - 0.75 * (broad - colour.mean((0, 1)))).clip(0, 255)
    if hollow is not None:
        colour *= (0.45 + 0.55 * hollow[..., None] / 255.0)
    relief = np.stack([normal[..., 0], normal[..., 1], rough], -1)
    return colour.astype(np.uint8), relief, colour.reshape(-1, 3).mean(0)


def part(folder, name, kind, mode):
    z = zipfile.ZipFile(get(f"https://ambientcg.com/get?file={name}_1K-JPG.zip", ROOT / "data/raw" / folder / f"{name}.zip"))
    return np.asarray(Image.open(io.BytesIO(z.read(f"{name}_1K-JPG_{kind}.jpg"))).convert(mode)).astype(np.float32)


def spread(rgb, a):
    """Carries colour out over the clear parts, so that small copies have no dark rims."""
    sure = (a > 0.6).astype(np.float32)[..., None]
    out, known = rgb * sure, sure[..., 0] > 0
    for blur in (2, 6, 18, 54):
        w = cv2.GaussianBlur(sure[..., 0], (0, 0), blur)
        fill = ~known & (w > 1e-3)
        out[fill] = (cv2.GaussianBlur(rgb * sure, (0, 0), blur) / np.maximum(w[..., None], 1e-5))[fill]
        known |= fill
    return out


def packed(cells, across):
    """Square cells of (colour, slope, cover) side by side, as one layer."""
    n = SIZE // across
    colour, relief = np.zeros((SIZE, SIZE, 3), np.float32), np.zeros((SIZE, SIZE, 3), np.float32)
    seen = []
    for k, (rgb, bend, a) in enumerate(cells):
        y, x = k // across * n, k % across * n
        colour[y:y + n, x:x + n] = spread(rgb, a)
        relief[y:y + n, x:x + n] = np.dstack([bend * a[..., None] + 128 * (1 - a[..., None]), a * 255])
        seen.append(rgb[a > 0.6])
    return colour.clip(0, 255).astype(np.uint8), relief.clip(0, 255).astype(np.uint8), np.concatenate(seen).mean(0)


def fallen():
    """Sixteen things that lie in an autumn street: plane, elm and maple leaves, a slip of paper, a cigarette end."""
    n, rng, cells = SIZE // 4, np.random.default_rng(8), []
    def leaves(name, wanted):
        rgb, bend, a = part("leaves", name, "Color", "RGB"), part("leaves", name, "NormalGL", "RGB"), part("leaves", name, "Opacity", "L") / 255
        _, marks, stats, middles = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
        found = sorted((i for i in range(1, len(stats)) if stats[i][4] > 3000), key=lambda i: (round(middles[i][1] / 130), middles[i][0]))
        for w in wanted:
            x, y, wide, high, _ = stats[found[w]]
            size = max(wide, high) * 1.1
            m = np.array([[n / size, 0, n / 2 - (x + wide / 2) * n / size], [0, n / size, n / 2 - (y + high / 2) * n / size]], np.float32)
            own = cv2.dilate((marks == found[w]).astype(np.float32), np.ones((5, 5))) * a
            cells.append(tuple(cv2.warpAffine(p, m, (n, n), flags=cv2.INTER_AREA) for p in (rgb, bend[..., :2], own)))
    leaves("LeafSet021", (0, 2, 3, 6))
    leaves("LeafSet007", (0, 1, 3, 4))
    leaves("LeafSet008", (2, 3, 4))
    leaves("LeafSet028", (3, 7, 8))
    y, x = np.mgrid[0:n, 0:n] / n - 0.5
    crease = cv2.GaussianBlur(rng.random((n, n)).astype(np.float32), (0, 0), 12)
    crease = (crease - crease.min()) / np.ptp(crease)
    slip = ((np.abs(x + 0.05 * np.sin(y * 9)) < 0.2) & (np.abs(y + 0.03 * np.sin(x * 13)) < 0.42)).astype(np.float32)
    lines = ((np.abs((y * 22) % 1 - 0.5) < 0.16) & (np.abs(x) < 0.15) & (rng.random((n, 1)) > 0.2)).astype(np.float32)
    bend = np.dstack([cv2.Sobel(crease, cv2.CV_32F, 1, 0), cv2.Sobel(crease, cv2.CV_32F, 0, 1)]) * 1400 + 128
    cells.append(((205 + 45 * crease - 70 * lines)[..., None] * np.array([1, 0.99, 0.95]), bend, slip))
    end = ((np.abs(x) < 0.075) & (np.abs(y) < 0.42)).astype(np.float32)
    tone = np.where((y > 0.08)[..., None], np.array([196, 134, 70]), np.array([226, 222, 212])) * (1 - 0.5 * (np.abs(x) / 0.075)[..., None] ** 3)
    tone = np.where((y < -0.36)[..., None], np.array([60, 55, 50]), tone)
    cells.append((tone, np.dstack([128 + np.clip(x / 0.075, -1, 1) * 100, np.full((n, n), 128.0)]), end))
    return packed([tuple(np.asarray(p, np.float32) for p in c) for c in cells], 4)


def covers():
    """Iron in the street: two round lids, a square one, a drain. Makers' names are painted over."""
    n, cells = SIZE // 2, []
    def lid(name, blank=(), flat=()):
        rgb, bend, a = part("surfaces", name, "Color", "RGB"), part("surfaces", name, "NormalGL", "RGB")[..., :2], part("surfaces", name, "Opacity", "L") / 255
        rgb = rgb * (0.4 + 0.6 * part("surfaces", name, "AmbientOcclusion", "L")[..., None] / 255)
        rgb, bend = rgb.copy(), bend.copy()
        # The part across the middle, turned half round, stands in for a name.
        for x0, y0, x1, y1 in blank:
            box = np.s_[int(y0 * 1024):int(y1 * 1024), int(x0 * 1024):int(x1 * 1024)]
            rgb[box] = rgb[::-1, ::-1][box]
            bend[box] = (255 - bend[::-1, ::-1])[box]
        for x0, y0, x1, y1 in flat:
            box = np.s_[int(y0 * 1024):int(y1 * 1024), int(x0 * 1024):int(x1 * 1024)]
            rgb[box] = cv2.GaussianBlur(rgb, (0, 0), 14)[box]
            bend[box] = 128
        cells.append(tuple(cv2.resize(p, (n, n), interpolation=cv2.INTER_AREA) for p in (rgb, bend, a)))
    lid("ManholeCover006", flat=[(0.25, 0.28, 0.45, 0.43), (0.55, 0.55, 0.74, 0.72), (0.84, 0.27, 0.92, 0.43), (0.69, 0.75, 0.84, 0.88), (0.25, 0.81, 0.39, 0.91)])
    lid("ManholeCover009", [(0.68, 0.38, 0.79, 0.6)])
    lid("ManholeCover011")
    lid("Grate002")
    return packed(cells, 2)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def sky():
    path = get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/{SKY}_4k.hdr", RAW / f"{SKY}.hdr")
    hdr = cv2.cvtColor(cv2.imread(str(path), cv2.IMREAD_UNCHANGED), cv2.COLOR_BGR2RGB)
    h, w = hdr.shape[:2]
    light = hdr @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    v, u = np.unravel_index(cv2.GaussianBlur(light, (0, 0), 3).argmax(), light.shape)
    found = 90 - 180 * (v + 0.5) / h
    # The sun is brought down: what lies below it moves closer together, what lies above spreads out.
    rows = h // 2 + 32
    high = 90 - 180 * (np.arange(rows) + 0.5) / h
    fine = np.linspace(-10, 100, 2201)
    bent = np.interp(fine, [-10, 0, SUN, 90, 100], [-10 * found / SUN, 0, found, 90, 90 + 10 * (90 - found) / (90 - SUN)])
    bent = np.convolve(np.pad(bent, 160, mode="edge"), np.hanning(321) / np.hanning(321).sum(), "valid")
    bent += (found - np.interp(SUN, fine, bent)) * np.exp(-(((fine - SUN) / 25) ** 2))
    source = np.maximum(np.interp(high, fine, bent), 0.3)
    y = np.repeat(((90 - source) / 180 * h - 0.5).astype(np.float32)[:, None], w, 1)
    x = np.repeat(np.arange(w, dtype=np.float32)[None], rows, 0)
    top = cv2.remap(np.minimum(hdr, 40), x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    sun = dict(u=(u + 0.5) / w, elevation=SUN)
    # The blue of Castile, clouds warmed by the low sun.
    white = smooth(0.5, 0.95, top[..., 0] / np.maximum(top[..., 2], 1e-3))[..., None]
    top = top * (np.array([1.0, 1.16, 1.72]) * (1 - white) + np.array([1.2, 1.06, 0.95]) * white).astype(np.float32)
    print("sun", sun, "was at", found, "mean", top[: h // 2].mean((0, 1)))
    coded = (np.minimum(top, 12) / 12) ** (1 / 2.4)
    noise = np.random.default_rng(1).random(coded.shape) - 0.5
    Image.fromarray((coded * 255 + 0.5 + noise * 0.6).clip(0, 255).astype(np.uint8)).save(OUT / "sky.webp", quality=88, method=6)
    whole = np.concatenate([top, np.repeat(top[-1:], h - rows, 0)])
    small = cv2.resize(np.minimum(whole, 14), (512, 256), interpolation=cv2.INTER_AREA)
    warm = np.array([0.30, 0.27, 0.235], np.float32) * small[:128].mean()
    fade = np.clip((np.arange(256) - 126) / 8, 0, 1)[:, None, None]
    small = small * (1 - fade) + warm * fade
    rgba = np.concatenate([small, np.ones((256, 512, 1))], -1).astype(np.float16)
    (OUT / "light.bin.gz").write_bytes(gzip.compress(rgba.tobytes(), 9, mtime=0))
    return sun | dict(rows=rows, height=h)


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    if "sky" in sys.argv:
        look = json.loads((OUT / "look.json").read_text()) | dict(sky=sky())
        sys.exit((OUT / "look.json").write_text(json.dumps(look)) and 0)
    with ThreadPoolExecutor(4) as pool:
        made = list(pool.map(layer, LAYERS))
    for k, name, quality in ((0, "surface-colour", 82), (1, "surface-relief", 88)):
        # Two side by side: a picture of this kind may not be higher than 16383 points.
        sheet = np.concatenate([np.concatenate([made[i][k], made[i + 1][k]], 1) for i in range(0, len(made), 2)])
        Image.fromarray(sheet).save(OUT / f"{name}.webp", quality=quality, method=4)
    look = dict(size=SIZE, layers=LAYERS, cut=[LAYERS.index(n) for n in CUT], mean=[[round(float(c / 255), 4) for c in m[2]] for m in made], sky=sky())
    (OUT / "look.json").write_text(json.dumps(look))
    print({p.name: p.stat().st_size // 1024 for p in OUT.iterdir()})
