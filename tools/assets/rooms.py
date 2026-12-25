"""Rooms seen through shop fronts and windows, from Poly Haven's panoramas (CC0): public/look/rooms.webp.

Each picture is the half of a panorama one looks into: 180 degrees across, from 50 below to 40 above the horizon.

  uv run --with numpy,opencv-python-headless,pillow tools/assets/rooms.py
"""
import urllib.request
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
RAW, OUT = ROOT / "data/raw/rooms/hdr", ROOT / "public/look"
WIDE, HIGH, LOW, TOP = 1024, 512, -50, 40
# Name, the bearing one looks along, and parts to blur (left, top, right, bottom as shares of the picture): real names.
ROOMS = [
    ("cowboy_town_saloon", 270), ("cowboy_town_saloon", 90), ("bush_restaurant", 130), ("warm_restaurant", 230),
    ("warm_bar", 250), ("comfy_cafe", 45), ("comfy_cafe", 250), ("colorful_studio", 330),
    ("witsand_woolshop", 240), ("witsand_woolshop", 140), ("decor_shop", 130), ("sculpture_exhibition", 165),
    ("decor_shop", 270), ("museum_of_ethnography", 90), ("museum_of_ethnography", 240), ("phone_shop", 290),
    ("gear_store", 240), ("poly_haven_studio", 290), ("aft_lounge", 180), ("wooden_lounge", 160),
    ("lythwood_lounge", 55), ("anniversary_lounge", 300), ("combination_room", 75), ("lythwood_room", 60),
]
BLUR = {10: [(0.638, 0.475, 0.715, 0.56)], 15: [(0.0, 0.3, 1.0, 1.0)]}


def panorama(name):
    path = RAW / f"{name}.hdr"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        ask = urllib.request.Request(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/{name}_2k.hdr", headers={"User-Agent": "citybuild/0.1"})
        path.write_bytes(urllib.request.urlopen(ask, timeout=120).read())
    return cv2.imread(str(path), cv2.IMREAD_UNCHANGED).astype(np.float32)


def view(k, name, bearing):
    whole = panorama(name)
    h, w = whole.shape[:2]
    turned = np.roll(whole, w // 2 - int(bearing / 360 * w), 1)
    part = turned[int((90 - TOP) / 180 * h):int((90 - LOW) / 180 * h), w // 4:w // 4 + w // 2]
    part = cv2.resize(part, (WIDE, HIGH), interpolation=cv2.INTER_CUBIC).clip(0)
    # Evenly bright, lamps and windows rolled off, a little of each room's own tint taken out.
    tint = np.median(part.reshape(-1, 3), 0)
    part = part / (tint / tint.mean()) ** 0.35
    part = part / np.percentile(part.max(2), 72) * 0.5
    peak = part.max(2, keepdims=True)
    part = part * (np.where(peak < 0.5, peak, 0.5 + 0.5 * (1 - np.exp(-(peak - 0.5) / 0.9))) / np.maximum(peak, 1e-4))
    out = np.where(part < 0.0031308, part * 12.92, 1.055 * np.maximum(part, 1e-6) ** (1 / 2.4) - 0.055) * 255
    for l, t, r, b in BLUR.get(k, []):
        box = np.s_[int(t * HIGH):int(b * HIGH), int(l * WIDE):int(r * WIDE)]
        out[box] = cv2.GaussianBlur(out, (0, 0), 3.2)[box]
    return out.clip(0, 255).astype(np.uint8)[..., ::-1]


if __name__ == "__main__":
    views = [view(k, *r) for k, r in enumerate(ROOMS)]
    # Two a row, in the order the game reads them.
    sheet = np.concatenate([np.concatenate(views[i:i + 2], 1) for i in range(0, len(views), 2)])
    Image.fromarray(sheet).save(OUT / "rooms.webp", quality=80, method=6)
    print(sheet.shape, (OUT / "rooms.webp").stat().st_size // 1024, "KB")
