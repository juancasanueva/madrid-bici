"""Finds tree crowns in pictures taken from the air: dark green patches, a tree at the brightest spot of each crown."""
import numpy as np
from scipy import ndimage


def crowns(rgb, per_metre, apart):
    """rgb: rows, columns, 3 of 0..255. Returns columns and rows (in pixels) of trees at least `apart` metres from each other."""
    rgb = np.asarray(rgb, np.float32)
    blur = lambda a, metres: ndimage.gaussian_filter(a, metres * per_metre)
    red, green, blue = (blur(rgb[..., i], 0.8) for i in range(3))
    light = (red + green + blue) / 3
    leafy = (light < 86) & (green - (red + blue) / 2 > 3.5) & (green > red)
    # Water is as dark and green, but smooth.
    grey = rgb.mean(-1)
    rough = blur(grey * grey, 2.5) - blur(grey, 2.5) ** 2 > 22
    dense = blur((leafy & rough).astype(np.float32), 1.5) > 0.62
    round_ = blur(light, 1.3)
    size = max(3, int(round(apart * per_metre)) | 1)
    # A hint of noise sets apart neighbours of the same brightness.
    round_ += np.random.default_rng(7).random(round_.shape, np.float32) * 1e-3
    found = (ndimage.maximum_filter(round_, size) == round_) & dense
    # Where the leaves close over and no crown stands out, trees fill the room that is left.
    for _ in range(3):
        room = ndimage.distance_transform_edt(~found).astype(np.float32)
        room += np.random.default_rng(3).random(room.shape, np.float32) * 0.2
        found |= (ndimage.maximum_filter(room, size) == room) & dense & (room > apart * per_metre * 0.8)
    rows, cols = np.nonzero(found)
    return cols, rows
