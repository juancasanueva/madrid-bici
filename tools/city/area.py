"""The piece of Madrid the game covers, in EPSG:25830 metres."""
from pathlib import Path

X0, Y0, X1, Y1 = 439500, 4473800, 441900, 4475300
CX, CY = (X0 + X1) / 2, (Y0 + Y1) / 2
W, H = X1 - X0, Y1 - Y0
ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
WORK = ROOT / "data" / "work"
OUT = ROOT / "public" / "city"


def local(x, y):
    """UTM to game coordinates: x east, z south, origin in the middle of the area."""
    return x - CX, CY - y
