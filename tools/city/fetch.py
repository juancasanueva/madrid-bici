"""Downloads the open data the city is built from into data/raw. Files already there are kept.

  uv run --with pyproj tools/city/fetch.py
"""
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from pyproj import Transformer

from area import CX, CY, FAR, RAW, RIM, X0, X1, Y0, Y1

AGENT = {"User-Agent": "citybuild/0.1"}
STEP = 300
IMAGE = 300  # metres a picture tile
PIXELS = 1200  # 25 cm


def get(name, url, data=None, check=b""):
    path = RAW / name
    if path.exists() and path.stat().st_size > 0:
        return f"kept {name}"
    for attempt in range(5):
        try:
            request = urllib.request.Request(url, data=data, headers=AGENT)
            body = urllib.request.urlopen(request, timeout=90).read()
            if check and check not in body[:4000]:
                raise ValueError(body[:200])
            path.write_bytes(body)
            return f"got {name} {len(body)}"
        except Exception as error:  # the public services drop connections now and then
            last = error
            time.sleep(1.5 * (attempt + 1))
    return f"FAILED {name}: {last}"


def jobs():
    pad = 30
    for x in range(X0, X1, STEP):
        for y in range(Y0, Y1, STEP):
            box = f"{x},{y},{x + STEP},{y + STEP}"
            for kind in ("BUILDINGPART", "BUILDING"):
                yield (f"bu_{kind.lower()}_{x}_{y}.xml",
                       "http://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=wfs&version=2.0.0&request=getfeature"
                       f"&typenames=BU.{kind}&srsname=EPSG::25830&bbox={box}", None, b"FeatureCollection")
    for x in range(X0, X1, IMAGE):
        for y in range(Y0, Y1, IMAGE):
            box = f"{x},{y},{x + IMAGE},{y + IMAGE}"
            yield (f"pnoa_{x}_{y}.jpg",
                   "https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap"
                   "&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25830"
                   f"&BBOX={box}&WIDTH={PIXELS}&HEIGHT={PIXELS}&FORMAT=image/jpeg", None, b"\xff\xd8")
    # Around the area: buildings and a coarser picture, then one wide picture out to the horizon.
    for x in range(X0 - RIM, X1 + RIM, STEP):
        for y in range(Y0 - RIM, Y1 + RIM, STEP):
            if X0 <= x < X1 and Y0 <= y < Y1:
                continue
            box = f"{x},{y},{x + STEP},{y + STEP}"
            yield (f"rim_{x}_{y}.xml",
                   "http://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=wfs&version=2.0.0&request=getfeature"
                   f"&typenames=BU.BUILDINGPART&srsname=EPSG::25830&bbox={box}", None, b"FeatureCollection")
    photo = ("https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap"
             "&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25830&FORMAT=image/jpeg")
    for x in range(X0 - RIM, X1 + RIM, 900):
        for y in range(Y0 - RIM, Y1 + RIM, 900):
            yield (f"rim_{x}_{y}.jpg", f"{photo}&BBOX={x},{y},{x + 900},{y + 900}&WIDTH=1200&HEIGHT=1200", None, b"\xff\xd8")
    for i in range(4):
        for j in range(4):
            side = FAR // 2
            x, y = CX - FAR + i * side, CY - FAR + j * side
            yield (f"far_{i}_{j}.jpg", f"{photo}&BBOX={x},{y},{x + side},{y + side}&WIDTH=640&HEIGHT=640", None, b"\xff\xd8")
    yield ("far.asc",
           "https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage"
           "&COVERAGEID=Elevacion25830_25&FORMAT=application/asc"
           f"&SUBSET=x({CX - FAR - 50},{CX + FAR + 50})&SUBSET=y({CY - FAR - 50},{CY + FAR + 50})", None, b"")
    yield ("mdt.asc",
           "https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage"
           "&COVERAGEID=Elevacion25830_5&FORMAT=application/asc"
           f"&SUBSET=x({X0 - pad},{X1 + pad})&SUBSET=y({Y0 - pad},{Y1 + pad})", None, b"")
    to = Transformer.from_crs(25830, 4326, always_xy=True)
    corners = [to.transform(x, y) for x in (X0 - 60, X1 + 60) for y in (Y0 - 60, Y1 + 60)]
    south, north = min(c[1] for c in corners), max(c[1] for c in corners)
    west, east = min(c[0] for c in corners), max(c[0] for c in corners)
    query = f"[out:json][timeout:120][bbox:{south},{west},{north},{east}];(node;way;relation;);out body qt;"
    yield ("osm.json", "https://overpass-api.de/api/interpreter",
           urllib.parse.urlencode({"data": query}).encode(), b"elements")
    # Parks that reach beyond the area need their whole outline.
    query = f"[out:json][timeout:60];relation[leisure=park]({south},{west},{north},{east});out geom;"
    yield ("parks.json", "https://overpass-api.de/api/interpreter",
           urllib.parse.urlencode({"data": query}).encode(), b"elements")


if __name__ == "__main__":
    RAW.mkdir(parents=True, exist_ok=True)
    failed = 0
    with ThreadPoolExecutor(8) as pool:
        for line in pool.map(lambda job: get(*job), jobs()):
            failed += line.startswith("FAILED")
            if not line.startswith("kept"):
                print(line, flush=True)
    sys.exit(1 if failed else 0)
