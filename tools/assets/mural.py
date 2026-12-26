"""
Paints the picture of the title page as the tile painters of Madrid did: cobalt outlines, thin washes of a few metal colours, the white of the glaze left bare.
What it paints from are pictures of the game: node tools/assets/mural.mjs folder, then
uv run --with numpy,pillow,opencv-python-headless python tools/assets/mural.py folder
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from glaze import BLUE, GREEN, INK, ORANGE, PALE, PAPER, YELLOW, dry, grey, lay, noise, soft, step

HERE = Path(sys.argv[1])
read = lambda name: np.asarray(Image.open(HERE / f"{name}.png").convert("RGB")).astype(np.float32) / 255
day, dusk, far = read("day"), read("dusk"), np.round(read("far") * 255)
H, W = far.shape[:2]
metres = 2 ** ((far[..., 0] + far[..., 1] / 256 + far[..., 2] / 65536) / 256 * np.log2(6000))
sky = (metres > 2500).astype(np.float32)


def flow(image, broad=5):
    """The way along the edges at each point, as cosine and sine."""
    image = np.asarray(image, np.float32)
    gx, gy = cv2.Sobel(image, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(image, cv2.CV_32F, 0, 1, ksize=3)
    a, b, c = soft(gx * gx, broad), soft(gx * gy, broad), soft(gy * gy, broad)
    angle = 0.5 * np.arctan2(2 * b, a - c) + np.pi / 2
    return np.cos(angle).astype(np.float32), np.sin(angle).astype(np.float32)


Y, X = np.mgrid[0:H, 0:W].astype(np.float32)


def along(image, way, long, steps=9):
    """Smears along the edges, as a brush does."""
    image = np.asarray(image, np.float32)
    total, weight = image.copy(), 1.0
    for sign in (-1, 1):
        x, y = X.copy(), Y.copy()
        for i in range(steps):
            u, v = cv2.remap(way[0], x, y, cv2.INTER_LINEAR), cv2.remap(way[1], x, y, cv2.INTER_LINEAR)
            x += sign * u * long / steps
            y += sign * v * long / steps
            w = np.exp(-((i + 1) / steps) ** 2 * 2)
            total += w * cv2.remap(image, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
            weight += w
    return total / weight


def daubs(image, r):
    """Each point takes the calmest of eight sectors about it: small things melt into strokes, edges stay."""
    k = 2 * r + 1
    yy, xx = np.mgrid[-r : r + 1, -r : r + 1]
    around, angle = np.exp(-(xx**2 + yy**2) / (0.5 * r * r)), np.arctan2(yy, xx)
    image = np.asarray(image, np.float32)
    square, top, bottom = image * image, 0, 0
    for i in range(8):
        d = np.angle(np.exp(1j * (angle - i * np.pi / 4)))
        kernel = (around * np.clip(np.cos(np.clip(d * 2, -np.pi / 2, np.pi / 2)), 0, 1)).astype(np.float32)
        kernel[r, r] = 1
        kernel /= kernel.sum()
        mean = cv2.filter2D(image, -1, kernel)
        var = (cv2.filter2D(square, -1, kernel) - mean * mean).clip(0).sum(-1, keepdims=True)
        w = 1 / (1 + (np.sqrt(var) * 90) ** 6)
        top, bottom = top + mean * w, bottom + w
    return top / bottom


# --- Outlines ---------------------------------------------------------------------------------------------------------
# One over the distance is flat on every wall: what bends it is an edge.
near, sky = 1 / metres, soft(sky, 0.9)
solid = 1 - sky
# Height and upper edge of PAINTED in src/title/wall.ts, on the picture plane one metre before the eye.
HIGH, TOP = 1.75, 1.1
ground = (Y / H * HIGH - TOP) * metres  # metres under the eye
road = step(6.4, 7.3, ground) * solid
house = solid * (1 - road)
calm = step(300, 70, metres)
round_ = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
bend = lambda k: np.abs(soft(near, k) - soft(near, k * 1.6)) / np.maximum(soft(near, k * 1.6), near)
# The rim of whatever stands before something farther away, and the creases in between.
rim = step(1.05, 1.25, near / cv2.erode(near, round_(2))) * step(0.004, 0.02, bend(1.2)) * solid
crease = step(0.0025, 0.009, bend(0.9)) * solid
light = soft(grey(day), 0.5)
way = flow(soft(light, 0.6), 3)


def pen(image, s, sharp, level):
    """Thin dark lines where the picture is darker than what is about it."""
    d = soft(image, s) - 0.985 * soft(image, s * 1.6)
    d = along(d, way, 6)
    return 1 - np.where(d > level, 1, 1 + np.tanh(sharp * (d - level)))


detail = np.maximum(pen(np.log(light + 0.12), 1.0, 30, -0.022), pen(np.log(soft(grey(dusk), 0.6) + 0.06), 1.1, 20, -0.04) * 0.85) * solid
detail *= (0.3 + 0.7 * calm) * (1 - 0.8 * road)
hue = cv2.cvtColor(day, cv2.COLOR_RGB2HSV)
# Leaves: many small depths. They are dabbed, not drawn.
busy = soft(step(1.02, 1.06, near / cv2.erode(near, round_(2))) * house, 9)
leafy = step(0.42, 0.62, busy) * step(0.10, 0.22, soft(hue[..., 1], 5)) * house
line = np.clip(rim * (0.55 + 0.45 * calm) * (1 - 0.75 * leafy) + crease * 0.55 * (1 - 0.5 * road) * (0.4 + 0.6 * calm) * (1 - leafy) + detail * 0.8 * (1 - 0.6 * leafy), 0, 1)
line = along(line, flow(soft(line, 1.2), 3), 4)
# A brush gives more colour here and less there.
line = np.clip(line * (0.9 + 0.16 * noise((H, W), 90, 3)), 0, 1)

# --- Washes -----------------------------------------------------------------------------------------------------------
seen = daubs(daubs(cv2.bilateralFilter(day, 9, 0.12, 6), 5), 6)
night = daubs(cv2.bilateralFilter(dusk, 9, 0.12, 6), 4)
bright, gloom = grey(seen), grey(night)
def wash(shade, levels, border=0.03, pool=0.45):
    """Tones in a few steps, each a little darker at its rim, where the colour dries last."""
    out = np.zeros_like(shade)
    for a in levels:
        t = step(a - border, a + border, shade)
        out += t + np.clip(t - soft(t, 6), 0, 1) * pool
    return out / len(levels)


def strokes(wide, high, seed):
    """Long level strokes of a brush."""
    r = np.random.default_rng(seed)
    small = r.standard_normal((int(H / high) + 2, int(W / wide) + 2)).astype(np.float32)
    out = cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC)
    return out / out.std()


paint = np.ones((H, W, 3), np.float32) * PAPER
warmth = night[..., 0] - night[..., 2]
tone = wash(1 - bright * 0.9 - gloom * 0.12 + noise((H, W), 150, 11, 3) * 0.022, [0.36, 0.48, 0.61, 0.74])
paint = lay(paint, PALE, house * np.clip(tone * 1.5, 0, 1) * 0.72)
paint = lay(paint, BLUE, house * np.clip(tone * 1.6 - 0.72, 0, 1) * 0.92)
# Walls near the lamps are warm, lit windows yellow, gold is gold.
paint = lay(paint, YELLOW, step(0.05, 0.3, warmth) * step(0.12, 0.5, gloom) * house * 0.4)
gold = step(0.2, 0.36, warmth) * house
paint = lay(paint * (1 - gold[..., None] * 0.75) + PAPER * gold[..., None] * 0.75, YELLOW, gold * 0.95)
paint = lay(paint, ORANGE, step(0.36, 0.55, warmth) * house * 0.5)
# Leaves in dabs of ochre, orange and green, shop fronts in their own colour.
dab = noise((H, W), 9, 71, 2) + noise((H, W), 30, 72, 2) * 0.7
leaf = leafy * (0.6 + 0.4 * step(0.1, 0.5, near / cv2.dilate(near, round_(3))))
bare = leaf[..., None] * 0.8
paint = paint * (1 - bare) + PAPER * bare
paint = lay(paint, YELLOW, leaf * step(-0.7, -0.1, dab) * 0.85)
paint = lay(paint, ORANGE, leaf * step(0.25, 0.6, dab) * 0.75)
paint = lay(paint, GREEN, leaf * step(0.1, -0.5, dab + noise((H, W), 40, 73, 2) * 0.5) * 0.85)
own = house * (1 - leafy)
paint = lay(paint, ORANGE, own * step(0.3, 0.55, hue[..., 1]) * step(0.12, 0.3, seen[..., 0] - seen[..., 2]) * 0.6)
paint = lay(paint, GREEN, own * step(0.02, 0.08, seen[..., 1] - np.maximum(seen[..., 0], seen[..., 2])) * 0.85)

# The street: broad level strokes of thin blue, the sky and the lamps in the wet.
sweep = strokes(420, 15, 31) * 0.5 + strokes(170, 7, 32) * 0.35
street = np.stack([cv2.blur(seen[..., i], (61, 5)) for i in range(3)], -1)
wet = np.stack([cv2.blur(night[..., i], (45, 5)) for i in range(3)], -1)
flat = wash(1 - grey(street) + sweep * 0.05, [0.34, 0.47, 0.62, 0.76], 0.045, 0.3)
paint = lay(paint, PALE, road * (0.16 + 0.8 * flat))
paint = lay(paint, BLUE, road * np.clip(flat * 1.45 - 0.62, 0, 1) * 0.75)
paint = lay(paint, YELLOW, road * step(0.06, 0.26, wet[..., 0] - wet[..., 2]) * step(0.16, 0.45, grey(wet)) * 0.8)

# The sky: bare glaze and yellow low down, blue above, in long strokes that follow the clouds.
high = np.clip((1.1 - Y / H * 1.75) / 1.1, 0, 1)
cloud = grey(daubs(soft(dusk, 4), 17))
puffs = soft(cloud, 5) - soft(cloud, 120)
puffs /= puffs.std()
way_ = flow(soft(cloud, 10), 26)
brush = along(noise((H, W), 17, 41, 2), way_, 130, 30)
brush /= brush.std()
air = 0.05 + high * 0.66 - puffs * 0.085 + brush * 0.028
air = wash(air, [0.2, 0.33, 0.47, 0.62], 0.055, 0.35)
paint = lay(paint, PALE, sky * np.clip(air * 1.15, 0, 1))
paint = lay(paint, BLUE, sky * np.clip(air * 1.1 - 0.72, 0, 1) * 0.85)
paint = lay(paint, YELLOW, sky * step(0.55, 0.06, high + brush * 0.02 - puffs * 0.03) * 0.6)
paint = lay(paint, ORANGE, sky * step(0.30, 0.0, high + brush * 0.025 - puffs * 0.04) * 0.45)

paint = dry(paint)
# Outlines last, their blue run a little into the glaze.
paint = lay(paint, BLUE, soft(line, 4) * 0.3)
much = np.clip(line * 1.15, 0, 1)[..., None]
paint = paint * (1 - much) + INK * much
paint = np.clip(paint, 0, 1)
out = Path("public/title")
out.mkdir(parents=True, exist_ok=True)
picture = Image.fromarray((paint * 255 + 0.5).astype(np.uint8))
picture.save(HERE / "painting.png")
picture.resize((2400, round(2400 * H / W)), Image.LANCZOS).save(out / "painting.avif", quality=60, speed=2)
