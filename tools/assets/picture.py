"""Keeps the big pictures of the game as AVIF, which weighs a third less than WebP where both are as close to the original.

The qualities were chosen that way: each picture is as much like its original, seen from close by and at half the size, as
the WebP was that lay here before. Pictures that tell the shape of a surface keep every colour channel sharp, or edges
would get the slope of their neighbours.
"""
from pathlib import Path

QUALITY = {
    "surface-colour": 66, "surface-relief": 58, "walls-colour": 60, "walls-relief": 58, "rooms": 54, "leaves": 54,
    "people": 64, "people-relief": 58, "air": 64, "rim": 60, "far": 60,
    "cockpit-bake": 60, "cockpit-glove": 60, "cockpit-glove-n": 60, "cockpit-skin": 60, "cockpit-skin-n": 60}
SHARP = {"surface-relief", "people-relief", "cockpit-glove-n", "cockpit-skin-n"}


def keep(image, folder, name):
    path = Path(folder) / f"{name}.avif"
    image.save(path, quality=QUALITY[name], subsampling="4:4:4" if name in SHARP else "4:2:0", speed=4, max_threads=4)
    print(path.name, image.size, path.stat().st_size // 1024, "KB", flush=True)
