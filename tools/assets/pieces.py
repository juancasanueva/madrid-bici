"""
Paints the lettering, the frame and the cartouche of the title page onto one sheet, and notes where each piece lies.
uv run --with numpy,pillow,opencv-python-headless,fonttools,brotli,cairosvg python tools/assets/pieces.py
The letters are Berkshire Swash by Astigmatic (SIL Open Font License); everything else is drawn here.
"""
import io
import json
from pathlib import Path

import cairosvg
import cv2
import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image

from glaze import BLUE, GREEN, INK, ORANGE, PALE, PAPER, YELLOW, dry, lay, noise, soft, step

W, H = 2048, 1440
font = TTFont("node_modules/@fontsource/berkshire-swash/files/berkshire-swash-latin-400-normal.woff2")
glyphs, letters, CAP = font.getGlyphSet(), font.getBestCmap(), font["OS/2"].sCapHeight or 700


def drawn(shapes, wide, high):
    """What an SVG drawing covers, 0 to 1, with the unsteady edge of a hand; steady at the ends, where patterns meet."""
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{wide}" height="{high}" viewBox="0 0 {wide} {high}"><g fill="#000" stroke="none" stroke-linecap="round" stroke-linejoin="round">{shapes}</g></svg>'
    mask = np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(svg.encode()))))[..., 3].astype(np.float32) / 255
    y, x = np.mgrid[0:high, 0:wide].astype(np.float32)
    calm = step(0, 24, x) * step(0, 24, wide - 1 - x) * 0.9
    return cv2.remap(mask, x + noise((high, wide), 60, 5) * calm, y + noise((high, wide), 60, 6) * calm, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def word(text, cap, gap=0.0):
    """A word as one outline, its letters `cap` points high, the baseline at 0."""
    pen, x, size = SVGPathPen(glyphs), 0.0, cap / CAP
    for c in text:
        name = letters[ord(c)]
        glyphs[name].draw(TransformPen(pen, (size, 0, 0, -size, x, 0)))
        x += glyphs[name].width * size + gap * cap
    return pen.getCommands(), x - gap * cap


sheet, places = np.zeros((H, W, 4), np.float32), {}


def put(name, paint, cover, x, y, washed=True, **more):
    """Puts a piece on the sheet."""
    h, w = cover.shape
    sheet[y : y + h, x : x + w] = np.dstack([np.clip(dry(paint, 80 + len(places)) if washed else paint, 0, 1), cover])
    places[name] = {"x": x, "y": y, "w": w, "h": h, **more}


def lettering(name, text, cap, x, y, colour, under, pad, down, gap=0.0):
    path, long = word(text, cap, gap)
    w, h = int(long + pad * 2), int(cap + pad + down)
    place = f'<path transform="translate({pad} {cap + pad})" d="{path}"/>'
    body = drawn(place, w, h)
    thrown = drawn(f'<g transform="translate({cap * 0.035} {cap * 0.045})">{place}</g>', w, h)
    paint = np.ones((h, w, 3), np.float32) * PAPER
    # The shade the letters throw, a rim of bare glaze about them, and the brush in them: full at the foot, thinner above.
    paint = lay(paint, under, thrown * 0.95)
    rows = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    full = 0.80 + 0.2 * step(0.2, 0.9, rows) + 0.07 * noise((h, w), 60, 21) + 0.05 * noise((h, w), 14, 22, 2)
    pool = np.clip(body - soft(body, cap * 0.02), 0, 1)
    much = np.clip(body * full + pool * 0.35, 0, 1)[..., None]
    paint = paint * (1 - body[..., None]) + PAPER * body[..., None]
    paint = paint * (1 - much) + colour * much
    cover = step(0.02, 0.45, soft(np.maximum(body, thrown), cap * 0.028))
    put(name, paint, cover, x, y, cap=cap, foot=cap + pad, side=pad, long=round(float(long), 1))
    return w, h


lettering("mad", "MAD", 300, 0, 0, INK, YELLOW, 60, 110)
# Three letters are narrower than the other three: set a little wider they balance.
lettering("rid", "RID", 300, 0, 480, INK, YELLOW, 60, 110, 0.13)
lettering("bici", "en bici", 170, 1370, 480, ORANGE * 0.92, PALE, 40, 70)

# --- The frame: a vine with flowers, one winding to a tile. ----------------------------------------------------------
P, Q = 512, 256
vine = "M-256,128 " + " ".join(f"C{x + 45},{40 if i % 2 == 0 else 216} {x + 211},{40 if i % 2 == 0 else 216} {x + 256},128" for i, x in enumerate(range(-256, 768, 256)))


def flower(x, y, r):
    petals = "".join(f'<ellipse cx="0" cy="{-r * 0.62}" rx="{r * 0.3}" ry="{r * 0.42}" transform="translate({x} {y}) rotate({a})"/>' for a in range(0, 360, 60))
    return petals, f'<circle cx="{x}" cy="{y}" r="{r * 0.27}"/>'


def leaf(x, y, turn, long):
    return f'<path transform="translate({x} {y}) rotate({turn})" d="M0,0 C{long * 0.25},{-long * 0.36} {long * 0.7},{-long * 0.3} {long},0 C{long * 0.7},{long * 0.2} {long * 0.25},{long * 0.24} 0,0Z"/>'


blooms = [(-128, 104), (128, 152), (384, 104), (640, 152)]
petals, hearts = "".join(flower(x, y, 50)[0] for x, y in blooms), "".join(flower(x, y, 50)[1] for x, y in blooms)
leaves = "".join(leaf(x + 512 * k, y, t, 62) for k in (-1, 0, 1) for x, y, t in [(40, 96, 205), (222, 100, -38), (252, 122, 30), (296, 160, 155), (478, 156, 38), (12, 130, -28)])
stroke = lambda d, w: f'<path d="{d}" fill="none" stroke="#000" stroke-width="{w}"/>'
bar = lambda y, h: f'<rect x="-9" y="{y}" width="{P + 18}" height="{h}"/>'
band = np.ones((Q, P, 3), np.float32) * PAPER
band = lay(band, YELLOW, drawn(bar(10, 26), P, Q) * 0.95)
band = lay(band, PALE, drawn(bar(226, 12), P, Q) * 0.9)
band = lay(band, GREEN, drawn(leaves, P, Q) * 0.9)
band = lay(band, ORANGE, drawn(petals, P, Q) * 0.85)
band = lay(band, YELLOW, drawn(hearts, P, Q) * 0.9)
rims = lambda shapes, w: f'<g fill="none" stroke="#000" stroke-width="{w}">{shapes}</g>'
ink = np.maximum.reduce([drawn(stroke(vine, 9), P, Q) * (1 - drawn(petals + hearts, P, Q)), drawn(rims(petals, 5), P, Q), drawn(rims(hearts, 5), P, Q), drawn(rims(leaves, 4), P, Q), drawn(bar(0, 9) + bar(37, 6) + bar(220, 5) + bar(239, 9), P, Q)])
ink = np.clip(ink * (0.92 + 0.1 * noise((Q, P), 50, 31)), 0, 1)[..., None]
band = band * (1 - ink) + INK * ink
# A hand's breadth of the pattern on either side, so that it can be repeated without a seam.
put("band", np.concatenate([band[:, -8:], band, band[:, :8]], 1), np.ones((Q, P + 16), np.float32), 1480, 780, washed=False)

corner = np.ones((Q, Q, 3), np.float32) * PAPER
star = "".join(f'<path transform="translate(128 128) rotate({a})" d="M0,0 L-17,-46 L0,-88 L17,-46Z"/>' for a in range(0, 360, 45))
corner = lay(corner, PALE, drawn('<rect x="30" y="30" width="196" height="196"/>', Q, Q) * 0.75)
bare = drawn('<circle cx="128" cy="128" r="92"/>', Q, Q)[..., None]
corner = corner * (1 - bare) + PAPER * bare
corner = lay(corner, YELLOW, drawn(star, Q, Q) * 0.95)
corner = lay(corner, ORANGE, drawn("".join(f'<path transform="translate(128 128) rotate({a})" d="M0,0 L0,-88 L17,-46Z"/>' for a in range(0, 360, 45)), Q, Q) * 0.75)
ink = np.maximum.reduce([drawn(rims(star, 4), Q, Q), drawn(rims('<circle cx="128" cy="128" r="92"/><circle cx="128" cy="128" r="100"/>', 4), Q, Q), drawn(rims('<rect x="5" y="5" width="246" height="246"/>', 9) + rims('<rect x="26" y="26" width="204" height="204"/>', 5), Q, Q)])[..., None]
corner = corner * (1 - ink) + INK * ink
put("corner", corner, np.ones((Q, Q), np.float32), 1480, 1050)

# --- The cartouche: a scrolled frame with bare glaze in it, where the page writes. -----------------------------------
w, h = 1100, 440
mirror = lambda shapes: f'{shapes}<g transform="translate({w} 0) scale(-1 1)">{shapes}</g>'
both = lambda shapes: mirror(f'{shapes}<g transform="translate(0 {h}) scale(1 -1)">{shapes}</g>')
field = "M232,84 C330,58 440,76 550,60 C660,76 770,58 868,84 C858,122 884,148 926,156 C906,196 906,244 926,284 C884,292 858,318 868,356 C770,382 660,364 550,380 C440,364 330,382 232,356 C242,318 216,292 174,284 C194,244 194,196 174,156 C216,148 242,122 232,84Z"
curl = "M226,98 C196,32 118,26 104,74 C94,112 142,132 154,100 C160,80 138,72 132,88"
sprig = "".join([leaf(166, 220, 180, 132), leaf(160, 206, 207, 104), leaf(160, 234, 153, 104)])
crest = "".join(leaf(550, 66, a, l) for a, l in [(-90, 58), (-128, 56), (-52, 56), (-163, 62), (-17, 62)])
drop = f'<g transform="translate(0 {h}) scale(1 -1)">{crest}</g>'
paint = np.ones((h, w, 3), np.float32) * PAPER
paint = lay(paint, GREEN, drawn(mirror(sprig), w, h) * 0.9)
paint = lay(paint, ORANGE, drawn(crest + drop, w, h) * 0.85)
frame, inside = drawn(stroke(field, 40), w, h), drawn(f'<path d="{field}"/>', w, h)
curls = drawn(both(stroke(curl, 30)), w, h)
paint = paint * (1 - np.maximum(frame, curls)[..., None]) + PAPER * np.maximum(frame, curls)[..., None]
paint = lay(paint, YELLOW, np.maximum(frame, curls) * 0.92)
paint = lay(paint, ORANGE, np.clip(np.maximum(frame, curls) - np.maximum(drawn(f'<g transform="translate(-5 -7)">{stroke(field, 40)}</g>', w, h), drawn(both(f'<g transform="translate(-4 -5)">{stroke(curl, 30)}</g>'), w, h)), 0, 1) * 0.8)
free = 1 - np.maximum(frame, curls)
lines = np.maximum.reduce([
    drawn(stroke(field, 47), w, h) - drawn(stroke(field, 35), w, h),
    np.clip(drawn(both(stroke(curl, 36)), w, h) - drawn(both(stroke(curl, 25)), w, h), 0, 1) * (1 - drawn(stroke(field, 35), w, h)),
    drawn(rims(mirror(sprig) + crest + drop, 5), w, h) * free,
])
lines = np.clip(lines, 0, 1)[..., None]
paint = paint * (1 - lines) + INK * lines
cover = np.maximum.reduce([inside, drawn(stroke(field, 47), w, h), drawn(both(stroke(curl, 36)), w, h), drawn(mirror(sprig) + crest + drop + rims(mirror(sprig) + crest + drop, 6), w, h)])
put("plate", paint, step(0.02, 0.5, soft(cover, 5)), 0, 960)

out = Path("public/title")
out.mkdir(parents=True, exist_ok=True)
# Where nothing lies the sheet is glaze all the same, or the rims would turn dark.
sheet[..., :3] = np.where(sheet[..., 3:] > 1e-3, sheet[..., :3], PAPER)
Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA").save(out / "pieces.avif", quality=68, speed=2)
Path("src/title/pieces.json").write_text(json.dumps({"wide": W, "high": H, **places}, default=float) + "\n")
