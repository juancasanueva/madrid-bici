"""Paints the walls of the Casa de la Panaderia: uv run --with numpy,scipy,pillow tools/assets/fresco.py

The real paintings (1992) belong to a living painter and are not copied. Ours are made from pictures in the public
domain, eighteen standing figures by Edward Burne-Jones, Evelyn De Morgan and Walter Crane: cut to the wall between two
windows, brought to the colours of a fresco in the evening sun, and gone over with a broad brush.
The pictures, from Wikimedia Commons and 960 dots wide, lie in data/raw/fresco as <name>.jpg, see SOURCES. Writes public/look/fresco.avif; where
everything lies in it stands in src/city/mayor/fresco.ts, too.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

SOURCES = {
    "aurora": "AURORA burne-jones.jpg", "night": "Night - Edward Burne-Jones (1870).jpg", "temperantia": "Edward Burne-Jones Temperantia 1872.jpg",
    "hope": "Sir Edward Coley Burne-Jones - Hope - Google Art Project.jpg", "ariadne": "Sir Edward Coley Burne-Jones, Ariadne, 1863-1864, NGA 70969.jpg",
    "sibyl": "Edward Burne-Jones - Sibylla Delphica, 1868.jpg", "cassandra": "Cassandra1.jpeg", "eos": "Eos.jpg", "helen": "Helen of Troy.jpg",
    "medea": "De Morgan Medea.jpg", "flora": "EvelyndeMorgan.jpg", "hero": "Evelyn de Morgan - Hero Holding the Beacon for Leander, 1885.jpg",
    "glory": "Evelyn de Morgan - The Crown of Glory, 1896.jpg", "poor": "Evelyn De Morgan - The Poor Man who Saved the City - 1901.jpg",
    "lady": "Evelyn de Morgan - Our Lady of Peace, 1907.jpg", "herald": "Walter Crane - A Herald of Spring - 1929P528 - Birmingham Museums Trust.jpg",
    "peace": "Walter Crane (1845-1915) - The Angel of Peace - O110 - William Morris Gallery.jpg",
    "dryad": "Evelyn De Morgan - The Dryad.jpg", "clytie": "Morgan Evelyn de - Clytie - 1887.jpg"}

SIZE = 2048
# Figures: name, the middle, from where to where down the picture. Two rows of nine, each 224 x 560.
FIGURES = [("cassandra", .5, .04, .97), ("night", .5, .05, .9), ("flora", .5, .13, .99), ("sibyl", .5, .03, .98), ("eos", .47, .02, .98), ("aurora", .55, .14, .97),
           ("temperantia", .5, .03, .95), ("helen", .5, .05, .97), ("hero", .45, .02, .97), ("glory", .45, .15, .97), ("poor", .45, .3, 1), ("herald", .56, .25, .97),
           ("medea", .5, .18, .97), ("dryad", .5, .12, .96), ("lady", .42, .02, .57), ("hope", .5, .12, .98), ("peace", .47, .1, .9), ("ariadne", .5, .02, .98)]
CELL, PITCH = (224, 560), 227
# Narrow pieces beside the towers and the middle: name, left edge, from where to where. Leaves, flames, flowers.
STRIPS = [("flora", .0, .02, .7), ("cassandra", .0, .1, .85), ("dryad", .72, .1, .98), ("clytie", .0, .33, 1), ("helen", .0, .45, 1), ("medea", .02, .1, .8),
          ("flora", .74, .1, .9), ("eos", .72, .5, 1), ("temperantia", .0, .2, .95), ("hope", .0, .1, .7), ("poor", .8, .0, .6), ("aurora", .0, .2, .9)]
BROAD, SLIM = (135, 6), (100, 6)
STOPS = np.array([[0, 66, 36, 44], [.28, 142, 66, 54], [.52, 208, 116, 76], [.78, 240, 186, 124], [1, 253, 236, 204]], float)


def tones(light):
    return np.stack([np.interp(light, STOPS[:, 0], STOPS[:, k]) for k in (1, 2, 3)], -1)


def brushed(a, r):
    """Every spot takes the calmest of the four fields around it: colours run together, edges stay."""
    grey, best, out = a.mean(-1), None, None
    for dy in (-1, 1):
        for dx in (-1, 1):
            o = (dy * (r // 2), dx * (r // 2))
            mean = lambda c: ndimage.shift(ndimage.uniform_filter(c, r + 1, mode="nearest"), o, order=0, mode="nearest")
            m = np.stack([mean(a[..., k]) for k in range(3)], -1)
            v = mean(grey * grey) - mean(grey) ** 2
            if best is None:
                best, out = v, m
            else:
                pick = v < best
                best, out = np.where(pick, v, best), np.where(pick[..., None], m, out)
    return out


def noise(shape, size, seed):
    r = np.random.default_rng(seed)
    coarse = r.random((shape[0] // size[0] + 3, shape[1] // size[1] + 3))
    return ndimage.zoom(coarse, (size[0], size[1]), order=3)[:shape[0], :shape[1]].clip(0, 1)


def sky(shape, seed):
    """Long clouds in the evening: ochre, rose and some blue, the ground of all paintings."""
    a = noise(shape, (26, 170), seed) * .6 + noise(shape, (9, 90), seed + 1) * .4
    c, blue = tones(.45 + a * .5), smooth(.6, .85, noise(shape, (60, 200), seed + 2))[..., None]
    return c * (1 - blue * .55) + np.array([120, 146, 178]) * blue * .55


def smooth(a, b, x):
    t = ((x - a) / (b - a)).clip(0, 1)
    return t * t * (3 - 2 * t)


def fresco(a, seed, edge=.16):
    """The colours of the wall: a good half of them the painter's few tones, the rest those of the picture; lighter than on canvas."""
    a = a.astype(float)
    light = a @ np.array([.3, .59, .11]) / 255
    lo, hi = np.percentile(light, (2, 98))
    light = ((light - lo) / (hi - lo + 1e-6)).clip(0, 1)
    light = .24 + .76 * light ** .74
    own = a / (a @ np.array([.3, .59, .11])[..., None] + 12) * light[..., None] * 235
    cold = smooth(-.02, .16, (a[..., 2] - a[..., 0]) / 255)[..., None]
    c = tones(light) * (.6 - .35 * cold) + own.clip(0, 255) * (.4 + .35 * cold)
    # To the sides it goes over into the sky all paintings stand before.
    h, w = light.shape
    x = np.minimum(np.arange(w), np.arange(w)[::-1]) / w
    side = (1 - smooth(0, edge, x + (noise((h, w), (50, 30), seed + 5) - .5) * .12))[..., None] * .75
    c = c * (1 - side) + sky((h, w), seed) * side
    return brushed(c, 5)


def cut(folder, name, box, to):
    im = Image.open(folder / f"{name}.jpg").convert("RGB")
    w, h = im.size
    x0, y0, x1, y1 = box
    return np.asarray(im.crop([round(v) for v in (x0 * w, y0 * h, x1 * w, y1 * h)]).resize((to[0] * 2, to[1] * 2), Image.LANCZOS))


def main(folder=Path("data/raw/fresco")):
    out = Image.fromarray(sky((SIZE, SIZE), 7).clip(0, 255).astype(np.uint8))
    put = lambda a, x, y, to: out.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize(to, Image.LANCZOS), (x, y))
    for i, (name, middle, top, low) in enumerate(FIGURES):
        w, h = Image.open(folder / f"{name}.jpg").size
        wide = min((low - top) * h * CELL[0] / CELL[1] / w, 1)
        left = min(max(middle - wide / 2, 0), 1 - wide)
        put(fresco(cut(folder, name, (left, top, left + wide, low), CELL), i * 11), i % 9 * PITCH, i // 9 * (CELL[1] + 4), CELL)
    x, y = 0, 2 * (CELL[1] + 4)
    for wide, many in (BROAD, SLIM):
        for i in range(many):
            name, left, top, low = STRIPS[i + (0 if wide == BROAD[0] else BROAD[1])]
            w, h = Image.open(folder / f"{name}.jpg").size
            put(fresco(cut(folder, name, (left, top, min(left + (low - top) * h * wide / CELL[1] / w, 1), low), (wide, CELL[1])), 300 + i * 7 + wide, .05), x, y, (wide, CELL[1]))
            x += wide + 3
    # The niche of the arms: roses on dark red.
    niche = Image.new("RGB", (560, 1000), (92, 26, 26))
    pen, r = ImageDraw.Draw(niche), np.random.default_rng(3)
    for j in range(24):
        for i in range(14):
            cx, cy = i * 44 + (j % 2) * 22 + r.uniform(-4, 4), j * 44 + r.uniform(-4, 4)
            for k, tone in ((20, (128, 40, 38)), (15, (168, 72, 62)), (9, (202, 118, 100)), (4, (120, 38, 36))):
                pen.ellipse([cx - k, cy - k, cx + k, cy + k], fill=tone)
    put(brushed(np.asarray(niche).astype(float), 5), x, y, (280, 500))
    # Friezes over the windows: ribbons in the wind.
    y += CELL[1] + 4
    for i in range(3):
        a = Image.fromarray(sky((176, 3000), 40 + i).clip(0, 255).astype(np.uint8))
        pen, r = ImageDraw.Draw(a), np.random.default_rng(60 + i)
        for tone, wide in (((178, 74, 58), 26), ((96, 122, 158), 15), ((244, 206, 140), 9), ((128, 52, 50), 5)):
            for _ in range(2):
                x_, p, f = np.arange(-60, 3060, 6), r.uniform(0, 6.3, 3), r.uniform(.003, .012, 3)
                line = 88 + 34 * np.sin(x_ * f[0] + p[0]) + 22 * np.sin(x_ * f[1] * 1.7 + p[1]) + r.uniform(-24, 24)
                pen.line(list(zip(x_.tolist(), line.tolist())), fill=tone, width=wide, joint="curve")
        put(brushed(np.asarray(a).astype(float) * .7 + sky((176, 3000), 40 + i) * .3, 9), 0, y + i * 92, (1500, 88))
    # The marble with the name of the square.
    plate = Image.new("RGB", (1024, 384), (226, 222, 210))
    pen = ImageDraw.Draw(plate)
    font = ImageFont.truetype("data/raw/fonts/vegur_0701/Vegur-Bold.otf", 148)
    for line, at in (("PLAZA", 108), ("MAYOR", 262)):
        pen.text((512, at), line, font=font, fill=(52, 48, 44), anchor="mm")
    for cx in (70, 954):
        for cy in (66, 318):
            pen.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=(92, 96, 78)); pen.ellipse([cx - 15, cy - 18, cx + 9, cy + 6], fill=(150, 148, 120))
    vein = (noise((384, 1024), (40, 90), 9) - .5) * 26
    put(np.asarray(plate).astype(float) + vein[..., None], 1530, y, (512, 192))
    # Old plaster: stains, and here and there the paint has gone.
    a = np.asarray(out).astype(float)
    a *= (.9 + .2 * noise((SIZE, SIZE), (64, 64), 21))[..., None]
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    path = Path("public/look/fresco.avif")
    out.save(path, quality=62, subsampling="4:2:0", speed=4, max_threads=4)
    print(path, out.size, path.stat().st_size // 1024, "KB")
    return out


if __name__ == "__main__":
    main()
