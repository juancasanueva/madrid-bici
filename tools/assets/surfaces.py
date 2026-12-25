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
          "Bricks085", "Granite002A", "Travertine009", "Grass004", "Ground054", "Bark007"]
SKY = "sunflowers_puresky"
# Where the sun shall stand, degrees: late on an autumn afternoon.
SUN = 30


def get(url, path):
    if not path.exists():
        path.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=90).read())
    return path


def layer(name):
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
    Image.fromarray(np.concatenate([m[0] for m in made])).save(OUT / "surface-colour.webp", quality=82, method=6)
    Image.fromarray(np.concatenate([m[1] for m in made])).save(OUT / "surface-relief.webp", quality=88, method=6)
    look = dict(layers=LAYERS, mean=[[round(float(c / 255), 4) for c in m[2]] for m in made], sky=sky())
    (OUT / "look.json").write_text(json.dumps(look))
    print({p.name: p.stat().st_size // 1024 for p in OUT.iterdir()})
