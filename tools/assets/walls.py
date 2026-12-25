"""Surfaces of house fronts from ambientCG (CC0), packed into public/look/walls-colour.webp and walls-relief.webp.

Six layers of 1024 points, three a row; walls.json holds the mean colour of each. The relief is a height, not a slope: it
goes into the fourth channel of the colours when the game loads, since a front may only use sixteen pictures.

  uv run --with numpy,pillow,opencv-python-headless tools/assets/walls.py
"""
import io
import json
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/walls", ROOT / "public/look"
SIZE, ACROSS = 1024, 3
# The order is that of WALLS in src/city/fronts.ts.
LAYERS = ["Bricks101", "Marble016", "Marble014", "Wood066", "Tiles101", "grime"]


def part(name, kind, mode):
    path = RAW / f"{name}.zip"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        ask = urllib.request.Request(f"https://ambientcg.com/get?file={name}_1K-JPG.zip", headers={"User-Agent": "citybuild/0.1"})
        path.write_bytes(urllib.request.urlopen(ask, timeout=90).read())
    with zipfile.ZipFile(path) as z:
        file = next((f for f in z.namelist() if f.endswith(f"_{kind}.jpg")), None)
        if not file:
            return None
        return np.asarray(Image.open(io.BytesIO(z.read(file))).convert(mode).resize((SIZE, SIZE), Image.LANCZOS)).astype(np.float32)


def evened(colour, share):
    """Large blotches repeat visibly up a wall."""
    broad = cv2.GaussianBlur(cv2.copyMakeBorder(colour, 256, 256, 256, 256, cv2.BORDER_WRAP), (0, 0), 90)[256:-256, 256:-256]
    return (colour - share * (broad - colour.mean((0, 1)))).clip(0, 255)


def stretched(grey):
    low, high = np.percentile(grey, (1, 99))
    return ((grey - low) / max(high - low, 1) * 255).clip(0, 255)


def layer(name):
    if name == "grime":
        # Red: drops that ran down here and there; green: curtains of them; blue: soot that lies on.
        few, many = (stretched(255 - part(n, "Color", "L")) for n in ("Leaking012C", "Leaking017C"))
        return np.dstack([few, many, stretched(part("SurfaceImperfections003", "Opacity", "L"))]), np.full((SIZE, SIZE), 128.0)
    colour, high, hollow = part(name, "Color", "RGB"), part(name, "Displacement", "L"), part(name, "AmbientOcclusion", "L")
    colour = evened(colour, 0.75 if name.startswith(("Bricks", "Wood")) else 0.3)
    if hollow is not None:
        colour *= 0.45 + 0.55 * hollow[..., None] / 255
    return colour, stretched(high) if high is not None else np.full((SIZE, SIZE), 128.0)


def sheet(parts):
    return np.concatenate([np.concatenate(parts[i:i + ACROSS], 1) for i in range(0, len(parts), ACROSS)]).clip(0, 255).astype(np.uint8)


if __name__ == "__main__":
    for name in ("Leaking012C", "Leaking017C", "SurfaceImperfections003"):
        part(name, "Color", "L")
    with ThreadPoolExecutor(6) as pool:
        made = list(pool.map(layer, LAYERS))
    Image.fromarray(sheet([m[0] for m in made])).save(OUT / "walls-colour.webp", quality=82, method=6)
    Image.fromarray(sheet([m[1] for m in made])).save(OUT / "walls-relief.webp", quality=74, method=6)
    mean = [[round(float(c), 4) for c in m[0].reshape(-1, 3).mean(0) / 255] for m in made]
    (OUT / "walls.json").write_text(json.dumps({"size": SIZE, "layers": LAYERS, "mean": mean}))
    print(mean, [(OUT / f"walls-{n}.webp").stat().st_size // 1024 for n in ("colour", "relief")], "KB")
