"""The land out to the horizon, and how it goes on from the finer heights of the area."""
import re

import numpy as np
from scipy import ndimage

from area import CX, CY, H, RAW, W


def far_land(base):
    """Heights over the lowest street from the coarse net of the whole country, for places on the map."""
    text = (RAW / "far.asc").read_text(errors="ignore")
    text = text[text.index("ncols"):]
    head = {k: float(v) for k, v in re.findall(r"(?m)^(ncols|nrows|xllcorner|yllcorner|cellsize)\s+(\S+)", text)}
    cols, rows, cell = int(head["ncols"]), int(head["nrows"]), head["cellsize"]
    body = " ".join(l for l in text.split("\n") if re.match(r"^\s*-?\d", l)).split()
    grid = ndimage.gaussian_filter(np.array(body[: cols * rows], np.float32).reshape(rows, cols), 0.8) - base
    top = head["yllcorner"] + rows * cell

    def at(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        return ndimage.map_coordinates(grid, [(top - (CY - z)) / cell - 0.5, (x + CX - head["xllcorner"]) / cell - 0.5], order=1, mode="nearest")
    return at


def joined(fine, base, over=120):
    """The fine heights of the area, which beyond its edge become those of the country within so many metres."""
    land = far_land(base)

    def height(x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        away = np.hypot(np.maximum(np.abs(x) - W / 2, 0), np.maximum(np.abs(z) - H / 2, 0))
        k = np.clip(away / over, 0, 1)
        return fine(x, z) * (1 - k) + land(x, z) * k
    return height
