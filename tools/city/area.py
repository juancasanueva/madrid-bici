"""The piece of Madrid the game covers, in EPSG:25830 metres."""
from pathlib import Path

X0, Y0, X1, Y1 = 438900, 4473500, 441900, 4475300
CX, CY = (X0 + X1) / 2, (Y0 + Y1) / 2
W, H = X1 - X0, Y1 - Y0
RIM = 600  # metres around the area shown as simple blocks
FAR = 4800  # half the side of the wide picture around everything
ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
WORK = ROOT / "data" / "work"
OUT = ROOT / "public" / "city"


def local(x, y):
    """UTM to game coordinates: x east, z south, origin in the middle of the area."""
    return x - CX, CY - y
