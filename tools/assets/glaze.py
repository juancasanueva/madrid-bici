"""Brush, pigments and glaze: what the painting and the lettering of the title page have in common."""
import cv2
import numpy as np

# The white of the glaze, and the metals that painters of tiles have: cobalt in three strengths, antimony, iron, copper.
PAPER = np.float32([0.965, 0.94, 0.87])
INK = np.float32([0.05, 0.12, 0.43])
BLUE = np.float32([0.13, 0.28, 0.66])
PALE = np.float32([0.54, 0.69, 0.88])
YELLOW = np.float32([0.97, 0.72, 0.15])
ORANGE = np.float32([0.82, 0.38, 0.09])
GREEN = np.float32([0.24, 0.52, 0.36])

soft = lambda a, s: cv2.GaussianBlur(np.asarray(a, np.float32), (0, 0), s)
step = lambda lo, hi, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))
grey = lambda c: c @ np.float32([0.2126, 0.7152, 0.0722])


def noise(shape, size, seed=0, octaves=4):
    """Clouds of numbers about 0, the largest `size` points across."""
    (h, w), r, power = shape, np.random.default_rng(seed), 1.0
    out = np.zeros((h, w), np.float32)
    for i in range(octaves):
        s = max(size / 2**i, 2)
        small = r.standard_normal((int(h / s) + 3, int(w / s) + 3)).astype(np.float32)
        out += power * cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC)
        power *= 0.5
    return out / out.std()


def lay(under, colour, much):
    """A wash over what is there: it takes light away and never gives any."""
    much = np.clip(much, 0, 1)[..., None]
    return under * (1 - much + much * colour / PAPER.max())


def dry(paint, seed=61):
    """Colour pools and thins out, more so in the washes than in the bare glaze."""
    shape = paint.shape[:2]
    return PAPER - (PAPER - paint) * (1 + 0.09 * noise(shape, 160, seed) + 0.035 * noise(shape, 10, seed + 1, 2))[..., None]
