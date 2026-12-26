"""Makes the pictures for phones and tablets: half as wide and high or a quarter, into public/small. Which ones, says LESSER in src/core/small.ts.

Run it again whenever one of them has changed:

  uv run --with numpy,pillow tools/assets/halves.py [names...]
"""
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from picture import QUALITY, SHARP

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"


def halved(points):
    """Four points become one. Where some of them are cut out the others give the colour, or leaves and hair would get dark rims."""
    h, w, channels = points.shape
    four = points.reshape(h // 2, 2, w // 2, 2, channels).astype(np.float32)
    if channels < 4:
        return four.mean((1, 3))
    share = four[..., 3:]
    whole = share.sum((1, 3))
    colour = np.where(whole > 0, (four[..., :3] * share).sum((1, 3)) / np.maximum(whole, 1), four[..., :3].mean((1, 3)))
    return np.concatenate([colour, whole / 4], 2)


if __name__ == "__main__":
    listed = re.search(r"LESSER: .*? = \{(.*?)\}", (ROOT / "src/core/small.ts").read_text(), re.S)[1]
    for path, by in re.findall(r"'([^']+)': (\d)", listed):
        name = Path(path).stem
        if sys.argv[1:] and name not in sys.argv[1:]:
            continue
        points = np.asarray(Image.open(PUBLIC / path))
        for _ in range(int(by) // 2):
            points = halved(points)
        image = Image.fromarray((points + 0.5).clip(0, 255).astype(np.uint8))
        out = PUBLIC / "small" / path
        out.parent.mkdir(parents=True, exist_ok=True)
        if name == "signs":
            # Every colour of it is a picture of its own.
            image.save(out, lossless=True, quality=90, method=6)
        elif out.suffix == ".webp":
            # The skies as in surfaces.py, and what the bus and the posters are painted with.
            image.save(out, quality=97, method=4, use_sharp_yuv=True)
        else:
            image.save(out, quality=QUALITY.get(name, 62), subsampling="4:4:4" if name in SHARP else "4:2:0", speed=4, max_threads=4)
        print(path, image.size, out.stat().st_size // 1024, "KB", flush=True)
