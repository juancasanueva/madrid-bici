"""Letters as distances to their edge, for the signs of the shops: public/look/signs.webp and the lengths in src/city/signs.ts.

First `node tools/assets/signs.mjs`, which sets the type. The names in script are written here in one stroke, after the
letters of A. V. Hershey that come with OpenCV (public domain). The tags for the shutters are GraffitiSet001 from ambientCG (CC0).

  uv run --with numpy,pillow --with 'opencv-python-headless<5' tools/assets/signs.py
"""
import io
import json
import re
import subprocess
import urllib.request
import zipfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
WORK, RAW, OUT = ROOT / "data/work/signs", ROOT / "data/raw/walls", ROOT / "public/look"
# As SHEET in src/city/signs.ts: a row holds letters 64 points high and 16 points of distance on either side.
SIZE, ROW, ROWS, LAYERS, REACH = 1024, 96, 10, 3, 16
TALL = ROW - 2 * REACH


def listed():
    ask = "import('./src/city/signs.ts').then((s) => console.log(JSON.stringify(s.LINES)))"
    return json.loads(subprocess.run(["node", "-e", ask], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def written(text):
    """One stroke, smoothed: neon tubes and brush."""
    big = np.zeros((900, 5200), np.uint8)
    cv2.putText(big, text, (200, 560), cv2.FONT_HERSHEY_SCRIPT_SIMPLEX, 14, 255, 40, cv2.LINE_AA)
    soft = cv2.GaussianBlur(big, (0, 0), 13).astype(np.float32)
    return (255 - np.clip((soft - 118) * 12 + 128, 0, 255)).astype(np.uint8)


def distance(ink, scale):
    """ink: 1 inside. In points of the sheet, positive inside."""
    return (cv2.distanceTransform(ink, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - ink, cv2.DIST_L2, 5)) / scale


# Hairlines would be lost at the size of the sheet: these faces are set a little bolder, by so many points.
BOLDER = {"fine": 1.3, "fineSlant": 1.5, "roman": 0.7, "romanLow": 0.7, "light": 0.3, "thin": 0.8, "tall": 0.4}


def coded(d, reach=REACH):
    return np.clip(127.5 + d / reach * 127.5, 0, 255)


def line(i, text, face):
    grey = written(text) if face == "script" else np.asarray(Image.open(WORK / f"line-{i}.png").convert("L"))
    ink = (grey < 128).astype(np.uint8)
    ys, xs = np.where(ink)
    ink = ink[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    high, wide = ink.shape
    scale = max(high / TALL, wide / (SIZE - 2 * REACH))
    edge = int(np.ceil(REACH * scale)) + 2
    d = distance(cv2.copyMakeBorder(ink, edge, edge, edge, edge, cv2.BORDER_CONSTANT), scale)
    # Middle of the letters to the middle of the row.
    put = np.float32([[1 / scale, 0, SIZE / 2 - (edge + wide / 2) / scale], [0, 1 / scale, ROW / 2 - (edge + high / 2) / scale]])
    d = cv2.GaussianBlur(d, (0, 0), 0.4 * scale) + BOLDER.get(face, 0)
    return coded(cv2.warpAffine(d, put, (SIZE, ROW), flags=cv2.INTER_LINEAR, borderValue=-REACH)), wide / high, high / scale / TALL


def squares(name, reach):
    grey = np.asarray(Image.open(WORK / f"{name}.png").convert("L").resize((SIZE * 4, SIZE * 4), Image.LANCZOS))
    out = np.zeros((SIZE, SIZE), np.float32)
    for k in range(16):
        y, x = k // 4 * SIZE, k % 4 * SIZE
        d = distance((grey[y:y + SIZE, x:x + SIZE] < 128).astype(np.uint8), 4)
        out[y // 4:y // 4 + 256, x // 4:x // 4 + 256] = cv2.resize(coded(d, reach), (256, 256), interpolation=cv2.INTER_AREA)
    return out


def tags():
    path = RAW / "GraffitiSet001.zip"
    if not path.exists():
        ask = urllib.request.Request("https://ambientcg.com/get?file=GraffitiSet001_1K-JPG.zip", headers={"User-Agent": "citybuild/0.1"})
        path.write_bytes(urllib.request.urlopen(ask, timeout=90).read())
    with zipfile.ZipFile(path) as z:
        return np.asarray(Image.open(io.BytesIO(z.read("GraffitiSet001_1K-JPG_Opacity.jpg"))).convert("L")).astype(np.float32)


if __name__ == "__main__":
    lines = listed()
    assert len(lines) <= LAYERS * 4 * ROWS
    greys = [np.zeros((SIZE, SIZE), np.float32) for _ in range(LAYERS * 4)]
    long, share = [], []
    for i, (text, face) in enumerate(lines):
        row, wide, part = line(i, text, face)
        greys[i // ROWS][i % ROWS * ROW:(i % ROWS + 1) * ROW] = row
        long.append(round(wide, 3)); share.append(round(part, 3))
    greys += [squares("drawings", 24), squares("digits", 24), tags(), np.asarray(Image.open(WORK / "azulejo.png").convert("L")).astype(np.float32)]
    page = np.zeros((SIZE * 5, SIZE * 4, 3), np.uint8)
    for k, g in enumerate(greys):
        page[k // 4 * SIZE:(k // 4 + 1) * SIZE, k % 4 * SIZE:(k % 4 + 1) * SIZE] = np.clip(g, 0, 255).astype(np.uint8)[..., None]
    page[4 * SIZE:, :SIZE] = np.asarray(Image.open(WORK / "cards.png").convert("RGB"))
    Image.fromarray(page).save(OUT / "signs.webp", quality=90, method=6)
    code = ROOT / "src/city/signs.ts"
    text = re.sub(r"export const LONG: number\[\] = \[[^\]]*\]", f"export const LONG: number[] = [{', '.join(map(str, long))}]", code.read_text())
    text = re.sub(r"export const SCALE: number\[\] = \[[^\]]*\]", f"export const SCALE: number[] = [{', '.join(map(str, share))}]", text)
    code.write_text(text)
    print(len(lines), "lines; longest", max(long), "smallest", min(share), (OUT / "signs.webp").stat().st_size // 1024, "KB")
