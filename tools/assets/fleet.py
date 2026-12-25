"""Packs the pictures of the vehicles into one: paint becomes grey with its place in the alpha channel, so that every car takes its own colour.

uv run --with pillow,numpy python -I tools/assets/fleet.py
"""
import io
import json
import random
import struct
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
CELL = 1024
BODIES = {"compact": "Body", "coupe": "Body_0", "hatch": "Body_1", "minivan": "Body_2", "sedan": "Body_5", "suv": "Body_7", "wagon": "Body_8"}
WHEELS = {"a": "Wheel_4", "b": "Wheek", "c": "Wheel", "d": "Wheel_1", "e": "Wheel_3", "f": "Wheel_0"}
FONTS = ["/usr/share/fonts/liberation/LiberationSans-Bold.ttf", "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf", "/usr/share/fonts/noto/NotoSans-Bold.ttf"]


def font(size):
    for f in FONTS:
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default(size)


def pictures(path):
    b = path.read_bytes()
    n = struct.unpack("<I", b[12:16])[0]
    j, blob = json.loads(b[20:20 + n]), b[20 + n + 8:]
    out = {}
    for m in j["materials"]:
        t = m.get("pbrMetallicRoughness", {}).get("baseColorTexture")
        if t:
            v = j["bufferViews"][j["images"][j["textures"][t["index"]]["source"]]["bufferView"]]
            o = v.get("byteOffset", 0)
            out[m["name"]] = Image.open(io.BytesIO(blob[o:o + v["byteLength"]])).convert("RGB")
    return out


def body(im, painted=True):
    a = np.asarray(im.resize((CELL, CELL), Image.LANCZOS)).astype(np.float32) / 255
    high, low = a.max(-1), a.min(-1)
    full = (high - low) / np.maximum(high, 1e-3)
    mask = np.clip((full - 0.18) / 0.22, 0, 1) * np.clip((high - 0.05) / 0.08, 0, 1) if painted else np.zeros_like(high)
    if painted:
        # The commonest brightness of the paint is its own colour, darker spots are gaps and creases.
        ref = np.percentile(high[mask > 0.9], 80)
        shade = np.clip(high / ref, 0, 1.05) ** 0.8
        a = a * (1 - mask[..., None]) + shade[..., None] * 0.94 * mask[..., None]
    return np.dstack([a, mask])


def put(sheet, a, x, y):
    sheet[y:y + a.shape[0], x:x + a.shape[1], :a.shape[2]] = a


def main():
    cars = pictures(ROOT / "data/raw/models/cars.glb")
    sheet = np.zeros((CELL * 2, CELL * 4, 4), np.float32)
    for i, (name, key) in enumerate(BODIES.items()):
        put(sheet, body(cars[key], name != "suv"), i % 4 * CELL, i // 4 * CELL)
    ox, oy = 3 * CELL, CELL
    small = lambda im, s: np.asarray(im.resize((s, s), Image.LANCZOS)).astype(np.float32) / 255
    put(sheet, small(cars["Optics"], 512), ox, oy)
    for i, k in enumerate("abcdef"):
        x, y = ((512 + i % 2 * 256, i // 2 * 256) if i < 4 else ((i - 4) * 256, 512))
        put(sheet, small(cars[WHEELS[k]], 256) ** 0.85, ox + x, oy + y)
    # Number plates as they are in Spain: four figures, three consonants, a blue band. The numbers are made up.
    r = random.Random(7)
    for i in range(32):
        im = Image.new("RGB", (512, 128), (238, 238, 232))
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 46, 128], fill=(22, 52, 140))
        d.text((23, 98), "E", font=font(36), fill=(240, 240, 240), anchor="mm")
        for k in range(12):
            a = k * np.pi / 6
            d.ellipse([23 + 13 * np.cos(a) - 2, 42 + 13 * np.sin(a) - 2, 23 + 13 * np.cos(a) + 2, 42 + 13 * np.sin(a) + 2], fill=(240, 200, 40))
        text = f"{r.randrange(10000):04d} {''.join(r.choice('BCDFGHJKLMNPRSTVWXYZ') for _ in range(3))}"
        d.text((280, 66), text, font=font(88), fill=(18, 18, 20), anchor="mm")
        d.rectangle([0, 0, 511, 127], outline=(60, 60, 62), width=5)
        a = np.asarray(im.resize((128, 32), Image.LANCZOS)).astype(np.float32) / 255
        put(sheet, a, ox + 512 + i % 4 * 128, oy + 512 + i // 4 * 32)
    # The board over the windscreen of the bus.
    im = Image.new("L", (128, 16), 0)
    ImageDraw.Draw(im).text((64, 8), "27  PZA. CASTILLA", font=font(13), fill=255, anchor="mm")
    dots = np.asarray(im).astype(np.float32) / 255
    big = np.kron(dots, np.ones((8, 4)))[:128, :512]
    lit = np.asarray(Image.fromarray((big * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255
    put(sheet, lit[..., None] * np.array([1, 0.55, 0.08]) + 0.012, ox, oy + 768)
    im = Image.new("RGB", (256, 64), (232, 234, 230))
    ImageDraw.Draw(im).text((128, 33), "TAXI", font=font(54), fill=(16, 16, 18), anchor="mm")
    put(sheet, np.asarray(im).astype(np.float32) / 255, ox + 512, oy + 768)
    put(sheet, np.ones((128, 128, 3), np.float32), ox + 896, oy + 896)
    put(sheet, np.ones((128, 128, 4), np.float32), ox + 768, oy + 896)
    out = Image.fromarray((sheet.clip(0, 1) * 255).round().astype(np.uint8), "RGBA")
    path = ROOT / "public/look/fleet.webp"
    out.save(path, quality=86, method=6, exact=True, alpha_quality=90)
    print(path.stat().st_size // 1024, "KB")
    bg = Image.new("RGBA", out.size, (200, 60, 60, 255))
    solid = out.copy()
    solid.putalpha(255)
    a = np.asarray(out).copy()
    a[..., :3] = (a[..., :3] * (0.4 + 0.6 * (1 - a[..., 3:] / 255.0)) + np.array([0, 60, 0]) * (a[..., 3:] / 255.0)).clip(0, 255)
    a[..., 3] = 255
    (ROOT / "shots").mkdir(exist_ok=True)
    Image.fromarray(a).convert("RGB").resize((2048, 1024)).save(ROOT / "shots/fleet.jpg")
    del bg, solid


if __name__ == "__main__":
    main()
