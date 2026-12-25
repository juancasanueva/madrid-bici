"""Fetches CC0 surfaces and the sky, and packs them into the pictures the game loads (public/look).

  uv run --with numpy,pillow,opencv-python-headless,scipy tools/assets/surfaces.py [sky] [dusk]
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
SKY = "table_mountain_2_puresky"
DUSK = "belfast_sunset_puresky"
# Where the sun shall stand, degrees: late on an autumn afternoon.
SUN = 23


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


def photographed(name):
    """A sky as light, and where in it the sun stands or has gone down."""
    path = get(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/8k/{name}_8k.hdr", RAW / f"{name}_8k.hdr")
    hdr = cv2.cvtColor(cv2.imread(str(path), cv2.IMREAD_UNCHANGED), cv2.COLOR_BGR2RGB)
    light = hdr @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    v, u = np.unravel_index(cv2.GaussianBlur(light, (0, 0), 6).argmax(), light.shape)
    return hdr, v, u


def keep(top, h, ground, name, small_name):
    """The picture one sees, and a small one of all around for what mirrors it."""
    rows = len(top)
    print(name, "mean", top[: h // 2].mean((0, 1)), "brightest", top.max())
    # More steps for the dark blue than for the clouds; decoded in Look.skyAt.
    coded = (top / (top + 1)) ** (1 / 1.6)
    noise = np.random.default_rng(1).random(coded.shape) - 0.5
    Image.fromarray((coded * 255 + 0.5 + noise).clip(0, 255).astype(np.uint8)).save(OUT / name, quality=97, method=4, use_sharp_yuv=True)
    whole = np.concatenate([top, np.repeat(top[-1:], h - rows, 0)])
    small = cv2.resize(whole, (512, 256), interpolation=cv2.INTER_AREA)
    warm = np.array(ground, np.float32) * small[:128].mean()
    fade = np.clip((np.arange(256) - 126) / 8, 0, 1)[:, None, None]
    small = small * (1 - fade) + warm * fade
    rgba = np.concatenate([small, np.ones((256, 512, 1))], -1).astype(np.float16)
    (OUT / small_name).write_bytes(gzip.compress(rgba.tobytes(), 9, mtime=0))


def sky():
    hdr, v, u = photographed(SKY)
    h, w = hdr.shape[:2]
    print("sun of the picture", 90 - 180 * (v + 0.5) / h, "the game's", SUN)
    # The photographed sun stands too low for the streets: its disc is taken out, its glow stays as haze over the
    # horizon, and the game puts its own sun where the shadows say.
    rows = h // 2 + 64
    top = hdr[:rows].copy()
    high, wide = np.mgrid[:rows, :w].astype(np.float32)
    off = np.hypot(high - v, (wide - u) * np.cos(np.radians(90 - 180 * v / h)))
    limit = 1.5 + 2.6 * np.exp(-((off / 260) ** 2))
    bright = top.max(-1)
    top *= (np.minimum(bright, limit + (bright - limit).clip(0) * 0.0) / np.maximum(bright, 1e-4))[..., None]
    # Deep blue after the rain, clouds warmed by the low sun.
    white = smooth(0.62, 1.02, top[..., 0] / np.maximum(top[..., 2], 1e-3))[..., None]
    grey = top.mean(-1, keepdims=True)
    blue = (grey + (top - grey) * 1.22).clip(0) * np.array([0.86, 1.0, 1.2])
    top = (blue * (1 - white) + top * np.array([1.12, 1.04, 0.97]) * white).astype(np.float32) * 1.25
    keep(top, h, [0.30, 0.27, 0.235], "sky.webp", "light.bin.gz")
    return dict(u=float((u + 0.5) / w), elevation=SUN, rows=rows, height=h)


def dusk():
    """The same half an hour after the sun has gone: deep blue overhead, embers where it went down, clouds between."""
    hdr, v, u = photographed(DUSK)
    h, w = hdr.shape[:2]
    rows = h // 2 + 64
    top = hdr[:rows].copy()
    high, wide = np.mgrid[:rows, :w].astype(np.float32)
    up = (90 - 180 * (high + 0.5) / h).clip(0)
    side = np.abs((wide - u + w / 2) % w - w / 2) * 360 / w
    # Broad light and the drawing of the clouds are kept apart: the first is made anew, the second stays.
    bright = top @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # All around without a seam.
    round_ = np.concatenate([bright[:, -600:], bright, bright[:, :600]], 1)
    broad = np.exp(cv2.GaussianBlur(np.log(round_ + 1e-3), (0, 0), 170))[:, 600:-600]
    drawing = (bright / broad).clip(0.35, 2.6)[..., None]
    hue = top / np.maximum(top.max(-1, keepdims=True), 1e-3)
    ember = np.exp(-((side / 62) ** 2))
    deep = np.array([0.085, 0.14, 0.27], np.float32)
    pale = np.array([0.31, 0.34, 0.47], np.float32)
    rose = np.array([0.86, 0.38, 0.29], np.float32)
    gold = np.array([3.4, 1.22, 0.30], np.float32)
    veil = np.exp(-up / 15)[..., None]
    base = deep * (1 - veil) + pale * veil
    base = base + (rose * np.exp(-((up - 9) / 9) ** 2)[..., None] * (0.25 + 0.75 * ember[..., None])) * 0.75
    base = base + gold * (np.exp(-up / 4.2) * ember)[..., None]
    # Clouds high up catch the last red, those over the horizon stand dark before it.
    lift = drawing ** (1.15 + 0.35 * ((up - 6) / 16).clip(0, 1))[..., None]
    top = (base * lift * (hue / hue.mean(-1, keepdims=True)) ** 0.8).astype(np.float32).clip(0, 6)
    keep(top, h, [0.34, 0.27, 0.22], "sky-evening.webp", "light-evening.bin.gz")
    return dict(u=float((u + 0.5) / w), rows=rows, height=h)


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    skies = {name: work for name, work in dict(sky=sky, dusk=dusk).items() if name in sys.argv}
    if skies:
        look = json.loads((OUT / "look.json").read_text()) | {name: work() for name, work in skies.items()}
        sys.exit((OUT / "look.json").write_text(json.dumps(look)) and 0)
    with ThreadPoolExecutor(4) as pool:
        made = list(pool.map(layer, LAYERS))
    for k, name, quality in ((0, "surface-colour", 82), (1, "surface-relief", 88)):
        # Two side by side: a picture of this kind may not be higher than 16383 points.
        sheet = np.concatenate([np.concatenate([made[i][k], made[i + 1][k]], 1) for i in range(0, len(made), 2)])
        Image.fromarray(sheet).save(OUT / f"{name}.webp", quality=quality, method=4)
    look = dict(size=SIZE, layers=LAYERS, cut=[LAYERS.index(n) for n in CUT], mean=[[round(float(c / 255), 4) for c in m[2]] for m in made], sky=sky(), dusk=dusk())
    (OUT / "look.json").write_text(json.dumps(look))
    print({p.name: p.stat().st_size // 1024 for p in OUT.iterdir()})
