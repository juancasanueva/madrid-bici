"""Builds the front of the bicycle: bar, stem, display, levers, cables, carrier, fork, wheel. Own design.

Metres; x to the right, y ahead, z up, the bike stands at the origin. From the scanned glove to models/cockpit.glb,
with W a work folder (data/work/cockpit) given in full:
    cockpit.py blender W SCAN      prints the scripts for Blender: "glove" and "bake"; run "glove" there
    hands.py SCAN W                the hands round the grips, leather and skin
    cockpit.py build W             the bicycle, W/bike.glb
                                   run "bake" in Blender: contact shade and worn edges
    cockpit.py pack W              models/cockpit.glb, which pack.py turns into what the game loads
A third script, "save", writes the scene alone to models/cockpit.blend; the add-on's safe mode refuses it, so it is run
from Blender's own text editor. Nothing here reads that file.
All with: uv run --with numpy,pillow python -I tools/assets/cockpit.py ...
"""
import json
import struct
import sys
from math import cos, pi, radians, sin
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
A = lambda *p: np.array(p, float)
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
X, Y, Z = A(1, 0, 0), A(0, 1, 0), A(0, 0, 1)
MIRROR = A(-1, 1, 1)
# Middle of the right grip and the way it runs outwards; hands.py puts the hand there.
GRIP, SWEEP = A(.262, .40, 1.205), radians(17)
OUT = unit((cos(SWEEP), -sin(SWEEP), -.05))
AHEAD = unit(np.cross(Z, OUT))
RISE = np.cross(OUT, AHEAD)
AXLE = A(0, .80, .335)
parts, islands = [], []


def add(v, f, mat, group="bar", flat=None):
    """Faces may be triangles or quads; each part is closed, so its outside can be told.

    flat: for every face the number of its island and its corners there, in metres.
    A part is kept as corners (three to a triangle), their triangles' vertices, material, group, places on the islands and island numbers.
    """
    v = np.array(v, float)
    t, u, own = [], [], []
    for q, (island, at) in zip(f, flat):
        for i in range(1, len(q) - 1):
            t.append((q[0], q[i], q[i + 1]))
            u.append((at[0], at[i], at[i + 1]))
            own.append(island)
    t, u, own = np.array(t), np.array(u, float), np.array(own)
    q = v[t] - v.mean(0)
    if np.einsum("ni,ni->", q[:, 0], np.cross(q[:, 1], q[:, 2])) < 0:
        t, u = t[:, ::-1], u[:, ::-1]
    base = len(islands)
    for k in range(own.max() + 1):
        w = u[own == k]
        low = w.reshape(-1, 2).min(0)
        u[own == k] -= low
        islands.append(w.reshape(-1, 2).max(0) - low)
    parts.append([v, t, mat, group, u, own + base])
    return len(parts) - 1


def both(make):
    """Makes the right-hand part and its mirror image."""
    n = len(parts)
    make()
    for v, t, mat, group, u, own in parts[n:]:
        parts.append([v * MIRROR, t[:, ::-1], mat, group, u[:, ::-1], own])


def left(make):
    n = len(parts)
    make()
    for i in range(n, len(parts)):
        v, t, mat, group, u, own = parts[i]
        parts[i] = [v * MIRROR, t[:, ::-1], mat, group, u[:, ::-1], own]


def curve(points, n=8):
    p = np.array(points, float)
    q = np.vstack([p[0] * 2 - p[1], p, p[-1] * 2 - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        out += [.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for t in np.arange(n) / n]
    return np.array(out + [p[-1]])


def side_of(t):
    s = np.cross(t, Z if abs(t[2]) < .9 else X)
    return unit(s)


def skin(rings, caps=True, closed=True):
    """Vertices, faces and their places on flat islands: one strip for the side, one piece for each end."""
    rings = np.array(rings)
    n, m = rings.shape[:2]
    along = np.r_[0, np.cumsum(np.linalg.norm(np.diff(rings, axis=0), axis=2).mean(1))]
    girth = np.linalg.norm(np.roll(rings, -1, 1) - rings, axis=2)
    round_ = np.r_[0, np.cumsum(girth[girth.sum(1).argmax()])]
    f, flat = [], []
    for i in range(n - 1):
        for j in range(m if closed else m - 1):
            f.append((i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j))
            flat.append((0, [(round_[j], along[i]), (round_[j + 1], along[i]), (round_[j + 1], along[i + 1]), (round_[j], along[i + 1])]))
    if caps:
        for k, i, order in ((1, 0, slice(None, None, -1)), (2, n - 1, slice(None))):
            q = rings[i] - rings[i].mean(0)
            x = unit(q[0]) if np.linalg.norm(q[0]) > 1e-4 else X
            y = q - np.outer(q @ x, x)
            y = y[np.linalg.norm(y, axis=1).argmax()]
            y = unit(y) if np.linalg.norm(y) > 1e-6 else Y
            f.append(tuple(range(i * m, i * m + m))[order])
            flat.append((k, np.stack([q @ x, q @ y], 1)[order]))
    return rings.reshape(-1, 3), f, flat


def tube(path, r, mat, group="bar", seg=14, squash=None, caps=True):
    """squash: (width, height) factors along a side and up."""
    path = np.array(path, float)
    r = np.broadcast_to(r, len(path))
    t = unit(path[1] - path[0])
    u = side_of(t)
    a = np.arange(seg) * 2 * pi / seg
    rings = []
    for i in range(len(path)):
        d = path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]
        if np.linalg.norm(d) > 1e-8:
            t = unit(d)
        u = unit(u - t * (u @ t))
        w = np.cross(t, u)
        sx, sy = squash or (1, 1)
        rings.append(path[i] + (np.outer(np.cos(a) * sx, u) + np.outer(np.sin(a) * sy, w)) * r[i])
    v, f, flat = skin(rings, caps)
    return add(v, f, mat, group, flat)


def lathe(profile, at, axis, mat, group="bar", seg=32, caps=True):
    """profile: (along the axis, radius)"""
    axis = unit(axis)
    u = side_of(axis)
    w = np.cross(axis, u)
    a = np.arange(seg) * 2 * pi / seg
    ring = np.outer(np.cos(a), u) + np.outer(np.sin(a), w)
    v, f, flat = skin([A(*at) + axis * s + ring * max(r, 1e-5) for s, r in profile], caps)
    return add(v, f, mat, group, flat)


def round_rect(w, h, r, n=5):
    r = min(r, w / 2 - 1e-5, h / 2 - 1e-5)
    return np.array([(x + r * cos(radians(b + 90 * k / n)), y + r * sin(radians(b + 90 * k / n)))
                     for x, y, b in ((w / 2 - r, h / 2 - r, 0), (r - w / 2, h / 2 - r, 90), (r - w / 2, r - h / 2, 180), (w / 2 - r, r - h / 2, 270)) for k in range(n + 1)])


def loft(sections, mat, group="bar", n=5, caps=True):
    """sections: (middle, across, up, width, height, corner)"""
    rings = []
    for o, x, y, w, h, r in sections:
        q = round_rect(w, h, r, n)
        rings.append(A(*o) + np.outer(q[:, 0], x) + np.outer(q[:, 1], y))
    v, f, flat = skin(rings, caps)
    return add(v, f, mat, group, flat)


def block(o, x, y, w, h, d, r, f, mat, group="bar", n=3, taper=1.):
    """w by h with corners r, d thick, edges rounded by f; taper narrows its far face."""
    o, x, y = A(*o), unit(x), unit(y)
    z = np.cross(x, y)
    s = []
    for end in (-1, 1):
        for k in range(3):
            b = radians(90 * k / 2 if end < 0 else 90 - 90 * k / 2)
            g = f * (1 - sin(b))
            q = taper if end > 0 else 1
            s.append((o + z * end * (d / 2 - f + f * cos(b)), x, y, w * q - 2 * g, h * q - 2 * g, max(r - g, 2e-4)))
    return loft(s, mat, group, n)


def ring(at, axis, r, w, mat, group="bar", f=.0012, seg=32):
    return lathe([(-w / 2, r * .6), (-w / 2, r - f), (-w / 2 + f * .4, r - f * .3), (-w / 2 + f, r), (w / 2 - f, r), (w / 2 - f * .4, r - f * .3), (w / 2, r - f), (w / 2, r * .6)], at, axis, mat, group, seg)


def bolt(at, axis, r=.0035, mat="steel", group="bar"):
    lathe([(-.003, r), (r * .65, r), (r * .95, r * .82), (r * .95, r * .55), (r * .3, r * .5), (r * .3, 0)], at, axis, mat, group, 12)


def label(o, x, y, w, h, on_, back, group="bar"):
    """A printed plate: on_ is its part of the sheet of labels (left, top, right, bottom)."""
    o, x, y = A(*o), unit(x), unit(y)
    z = np.cross(x, y)
    block(o, x, y, w + .002, h + .002, .0010, .0024, .0003, back, group)
    q = np.array([o + z * .00062 + x * w * a + y * h * b for a, b in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))])
    l, t, r, b = on_
    k = np.array([(0, 1, 2), (0, 2, 3)])
    parts.append([q, k, "label", group, np.array([(l, b), (r, b), (r, t), (l, t)], float)[k], np.full(2, -1)])


# --- handlebar -------------------------------------------------------------------------------------------------
inner = GRIP - OUT * .072
half = curve([A(0, .515, 1.150), A(.034, .515, 1.150), A(.066, .512, 1.155), A(.10, .498, 1.177), A(.135, .470, 1.201), inner - OUT * .026, inner, GRIP, GRIP + OUT * .087], 5)
bar = np.vstack([half[::-1] * MIRROR, half[1:]])
tube(bar, .0172 - .0037 * np.clip((abs(bar[:, 0]) - .045) / .045, 0, 1), "metal", seg=24)
far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(half, axis=0), axis=1))]
grip_at = far[np.argmin(np.linalg.norm(half - GRIP, axis=1))]


def on(s):
    """Middle and direction of the bar, s metres inwards of the grip's middle."""
    q = grip_at - s
    p = np.array([np.interp(q, far, half[:, i]) for i in range(3)])
    e = np.array([np.interp(q + .004, far, half[:, i]) - np.interp(q - .004, far, half[:, i]) for i in range(3)])
    return p, unit(e)


@both
def grips():
    p = [(-.067, .0150), (-.067, .0206), (-.0645, .0222), (-.0615, .0220), (-.060, .0197)]
    # Ribs only where the hand leaves the grip free.
    for k in [0, 1, 2, 3, 4, 36, 37, 38, 39, 40, 41, 42, 43]:
        a = -.0590 + k * .0032
        p += [(a, .0197), (a + .0004, .0188), (a + .0013, .0188), (a + .0017, .0197)]
    p += [(.0825, .0198), (.0835, .0214), (.086, .0217), (.0885, .0204), (.0895, .0175), (.0895, 0)]
    lathe(p, GRIP, OUT, "rubber", seg=28)
    lathe([(.0885, .0120), (.0903, .0118), (.0908, .0100), (.0908, 0)], GRIP, OUT, "accent", seg=24)
    c = GRIP - OUT * .0705
    ring(c, OUT, .0208, .0068, "accent")
    up = unit(A(0, -.5, 1))
    bolt(c + up * .0205, up, .0021)


# --- brakes ----------------------------------------------------------------------------------------------------
HOSES = {}


@both
def brakes():
    c, t = on(.090)
    f = unit(np.cross(Z, t))
    u = np.cross(t, f)
    ring(c, t, .0195, .0150, "plastic", f=.0018)
    # Two halves of the clamp, held by bolts.
    block(c - f * .0185 + u * .002, t, u, .0135, .020, .010, .003, .0014, "plastic")
    for s in (-1, 1):
        bolt(c - f * .0238 + u * (.002 + s * .0055), -f, .0026)
    # The master cylinder lies along the bar in front of it.
    m = c + f * .031 - t * .004 + u * .002
    loft([(m - t * .034, f, u, .008, .008, .003), (m - t * .0335, f, u, .012, .012, .005), (m - t * .026, f, u, .015, .015, .006), (m - t * .022, f, u, .021, .021, .007), (m + t * .010, f, u, .024, .022, .007),
          (m + t * .022, f, u, .021, .018, .006), (m + t * .027, f, u, .014, .013, .004)], "plastic")
    block(c + f * .019, t, u, .018, .015, .016, .004, .002, "plastic")
    block(m - t * .004 + u * .0112, t, f, .030, .017, .0035, .004, .001, "metal")
    for s in (-1, 1):
        bolt(m - t * .004 + u * .0125 + t * s * .0115, u, .0016)
    lathe([(0, .0042), (.007, .0042), (.0075, .0036), (.012, .0034), (.012, .0028)], m - t * .033, -t, "steel", seg=6)
    HOSES["brake"] = (m - t * .043, -t)
    # The blade: a flat, worn piece of cast alloy with a round end.
    piv = m + t * .017
    lathe([(-.0105, .0048), (-.0100, .0055), (.0100, .0055), (.0105, .0048)], piv + f * .003, u, "steel", seg=16)
    way = curve([piv + f * .002, piv + t * .020 + f * .022, piv + t * .050 + f * .036, piv + t * .090 + f * .040 - u * .002, piv + t * .125 + f * .034 - u * .004, piv + t * .140 + f * .034 - u * .005], 7)
    n = len(way)
    s = []
    for i, p in enumerate(way):
        d = unit(way[min(i + 1, n - 1)] - way[max(i - 1, 0)])
        across = unit(np.cross(u, d))
        k = i / (n - 1)
        end = max(1 - ((k - .93) / .075) ** 2, .03) ** .5 if k > .93 else 1
        s.append((p, across, u, .0052 * (.6 + .4 * end) + .0018 * (k > .9) * end, (.0105 + .0035 * sin(k * pi)) * end + .0005, .0024))
    loft(s, "metal")
    lathe([(0, .0028), (.0045, .0028), (.005, .0022), (.005, 0)], piv + t * .012 + f * .008, unit(f - t * .4), "steel", seg=6)


# --- the switches: gears on the right, help of the motor on the left ----------------------------------------------
FACE = unit(A(0, -.62, .79))


def pod():
    c, t = on(.1165)
    n = unit(FACE - t * (FACE @ t))
    v = np.cross(n, t)
    ring(c, t, .0188, .0135, "plastic", f=.0016)
    o = c + n * .0205 + v * .003
    s = []
    for h, w, d in ((-.012, .024, .020), (-.009, .029, .027), (0, .033, .0315), (.006, .0335, .032), (.0082, .0325, .031), (.0090, .0305, .029)):
        s.append((o + n * h, t, v, w, d, .0075))
    loft(s, "plastic")
    return o + n * .0090, t, v, n


def shifter():
    o, t, v, n = pod()
    block(o + v * .0045, t, v, .0245, .0135, .0022, .003, .0006, "glass")
    for k in range(5):
        block(o + v * .0045 + n * .0012 + t * (k - 2) * .0042, t, v, .0009 if k != 2 else .0018, .0055 if k != 2 else .0085, .0004, .0003, .0001, "led" if k == 2 else "lamp")
    # Paddles for the thumb.
    for s, m in ((-1, "plastic"), (1, "plastic")):
        q = o - v * (.0155 + .002 * s) - n * (.006 + .005 * s) + t * .008 * s
        w = curve([q, q - v * .010 + t * .003 * s, q - v * .022 + t * .009 * s + n * .002], 5)
        loft([(p, t, n, .013 - .002 * abs(k / 5 - 1), .0045, .002) for k, p in enumerate(w)], m)
        block(w[-2] + n * .0024, t, v, .0085, .012, .0014, .003, .0005, "rubber")
    HOSES["gear"] = (o - n * .010 + v * .016 - t * .010, unit(v * .8 - t * .6))


def assist():
    o, t, v, n = pod()
    for y, w, mark in ((.0078, .020, 1), (-.0008, .020, 0), (-.0090, .016, 2)):
        c = o + v * y
        block(c + n * .0008, t, v, w, .0068, .0030, .0032, .0009, "rubber")
        if mark < 2:
            block(c + n * .0024, t, v, .0040, .0008, .0004, .0003, .0001, "lamp")
        if mark == 1:
            block(c + n * .0024, t, v, .0008, .0040, .0004, .0003, .0001, "lamp")
        if mark == 2:
            lathe([(0, .0014), (.0003, .0014), (.0003, 0)], c + n * .0023, n, "led", seg=14)
    HOSES["help"] = (o - n * .012 + v * .015 - t * .010, unit(v * .8 - t * .6))


shifter()
left(assist)


@left
def bell():
    c, t = on(.1495)
    n = unit(A(0, -.22, 1) - t * (A(0, -.22, 1) @ t))
    f = np.cross(n, t)
    ring(c, t, .0170, .0110, "plastic")
    block(c + n * .0165, t, f, .011, .014, .008, .003, .001, "plastic")
    o = c + n * .0225
    p = [(-.0022, .0205), (-.0024, .0243), (-.0014, .0252), (0, .0250), (.0035, .0241), (.0042, .0232), (.0049, .0234)]
    p += [(.0049 + .0125 * sin(radians(a)), .0234 * cos(radians(a)) + .0002) for a in range(8, 80, 12)] + [(.0172, .0042), (.0180, .0040), (.0192, .0030), (.0196, 0)]
    lathe(p, o, n, "brass", seg=40)
    # The striker on its spring.
    k = o + f * -.0262 - n * .001
    tube(curve([k + t * .012 - n * .004, k + t * .006 - f * .003, k - t * .004 - f * .005, k - t * .012 - f * .003 + n * .002], 5), .0014, "steel", seg=8)
    lathe([(-.0035, .0020), (-.003, .0034), (0, .0042), (.003, .0034), (.0035, .0020)], k - t * .013 - f * .003 + n * .002, unit(t), "plastic", seg=14)
    block(k + t * .012 - n * .005, t, f, .009, .008, .005, .002, .0008, "plastic")


# --- stem ------------------------------------------------------------------------------------------------------
MID = A(0, .515, 1.150)
back, over = unit(A(0, -.80, .60)), unit(A(0, .60, .80))
block(MID + over * .001, X, over, .064, .047, .050, .012, .004, "paint", n=6)
block(MID + back * .0275, X, over, .060, .043, .012, .010, .003, "plastic", n=6)
for i in (-1, 1):
    for j in (-1, 1):
        bolt(MID + back * .0335 + X * i * .0225 + over * j * .0145, back, .0036)
label(MID + back * .0342, X, over, .0345, .0170, (0, 0, 1, .5), "accent")
neck = curve([A(0, .522, 1.143), A(0, .530, 1.105), A(0, .540, 1.065), A(0, .5475, 1.032)], 6)
s = []
for i, p in enumerate(neck):
    d = unit(neck[min(i + 1, len(neck) - 1)] - neck[max(i - 1, 0)])
    k = i / (len(neck) - 1)
    s.append((p, X, np.cross(d, X), .062 - .004 * sin(k * pi) + .004 * k ** 4, .046 + .012 * k, .018 + .008 * k))
loft(s, "paint", n=8)
DOWN = unit(A(0, .24, -1))
TOP = A(0, .5475, 1.032)
ring(TOP + DOWN * .004, DOWN, .0335, .0070, "accent", seg=40)
ring(TOP + DOWN * .0105, DOWN, .0320, .0050, "metal", seg=40)
# A plug over the wedge bolt and the lock's plate on the rider's side of the neck.
p = neck[9] - np.cross(unit(neck[10] - neck[8]), X) * -.0265
nb = unit(np.cross(X, unit(neck[10] - neck[8])))
nb = nb if nb[1] < 0 else -nb
c = neck[8] + nb * .0262
up = np.cross(nb, X)
up = up if up[2] > 0 else -up
block(c + nb * .0002, X, up, .030, .044, .0024, .006, .0009, "plastic", n=6)
for j in (-1, 1):
    bolt(c + up * j * .017 + nb * .0012, nb, .0020)
block(c + nb * .0014, X, up, .020, .018, .0012, .003, .0004, "glass")
lathe([(0, .0015), (.0004, .0015), (.0004, 0)], c + nb * .0018 + up * .0058 + X * .0062, nb, "led", seg=12)

# --- display ---------------------------------------------------------------------------------------------------
DISPLAY = A(0, .549, 1.207)
N, U = A(0, -cos(radians(52)), sin(radians(52))), A(0, sin(radians(52)), cos(radians(52)))
s = [(-.0225, .070, .038, .010), (-.0215, .076, .044, .012), (-.012, .098, .062, .013), (-.004, .1130, .0770, .0135), (.0010, .1170, .0810, .0140), (.0040, .1172, .0812, .0140), (.0058, .1160, .0800, .0134), (.0066, .1138, .0778, .0124),
     (.0066, .1012, .0652, .0070), (.0060, .1002, .0642, .0066), (.0036, .1000, .0640, .0064)]
loft([(DISPLAY + N * d, X, U, w, h, r) for d, w, h, r in s], "plastic", n=7)
# A bead round the seam of the housing.
loft([(DISPLAY + N * d, X, U, .1130 + w, .0770 + w, .0138) for d, w in ((-.0046, .0004), (-.0044, .0034), (-.0036, .0044), (-.0028, .0046), (-.0024, .0036))], "accent", n=7)
block(DISPLAY + N * .0030, X, U, .0998, .0638, .0022, .0062, .0004, "glass", n=6)
w, h, d = .0465, .0290, .00418
q = np.array([DISPLAY + N * d + X * x * w + U * (y * h + .0008) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
t = np.array([(0, 1, 2), (0, 2, 3)])
parts.append([q, t, "screen", "bar", np.array([(0, 1), (1, 1), (1, 0), (0, 0)], float)[t], np.full(2, -1)])
for i in (-1, 1):
    for j in (-1, 1):
        bolt(DISPLAY + N * .0060 + X * i * .0532 + U * j * .0352, N, .0017)
    block(DISPLAY + X * i * .0585 + N * .000 + U * .006, U, N, .017, .0050, .0040, .002, .0008, "rubber")
for i in (-1, 1):
    a = A(i * .043, *np.interp(.043, half[:, 0], half[:, 1])[None], 0)
    a[2] = np.interp(.043, half[:, 0], half[:, 2])
    ring(a, X, .0205, .0125, "plastic", f=.0015)
    b = DISPLAY + X * i * .038 - N * .016 - U * .008
    way = curve([a + A(0, .012, .012), (a + b) / 2 + A(0, .006, .004), b], 5)
    loft([(p, X, unit(np.cross(X, way[min(k + 1, len(way) - 1)] - way[max(k - 1, 0)])), .0115, .013, .004) for k, p in enumerate(way)], "plastic")
    bolt(a + unit(A(0, -.8, .6)) * .0205, A(0, -.8, .6), .0026)

# --- cables: out of the levers, in a bow ahead of the bar, down into the head tube ----------------------------------
PORT = A(0, .583, 1.000)


def cable(start, way, points, r, mat="rubber", mirror=False):
    k = MIRROR if mirror else 1
    start, way = start * k, way * k
    p = curve([start, start + way * .016] + [A(*q) for q in points], 7)
    tube(p, r, mat, seg=8)
    lathe([(-.004, r * 1.05), (-.004, r * 1.55), (.007, r * 1.55), (.0085, r * 1.1)], start + way * .004, way, "steel", seg=12)


cable(*HOSES["brake"], [(.128, .560, 1.226), (.088, .606, 1.212), (.046, .628, 1.150), (.018, .618, 1.070), (.010, .588, 1.004), (.008, .560, .960)], .0027)
cable(*HOSES["brake"], [(-.132, .556, 1.232), (-.092, .604, 1.222), (-.050, .634, 1.160), (-.020, .624, 1.074), (-.010, .588, 1.004), (-.008, .560, .960)], .0027, mirror=True)
cable(*HOSES["gear"], [(.108, .556, 1.203), (.078, .588, 1.186), (.038, .608, 1.130), (.010, .606, 1.060), (.003, .586, .996), (.002, .560, .960)], .0024)
cable(*HOSES["help"], [(-.112, .548, 1.206), (-.082, .580, 1.176), (-.040, .600, 1.118), (-.008, .600, 1.056), (-.003, .586, .996), (-.002, .560, .960)], .0021, mirror=True)
cable(DISPLAY - N * .021 - U * .010, unit(-N - U * .6), [(.004, .610, 1.150), (.004, .604, 1.080), (.001, .592, 1.004), (0, .560, .960)], .0020)
# What holds the bundle together.
lathe([(-.009, .009), (-.009, .0125), (-.007, .0135), (.007, .0135), (.009, .0125), (.009, .009)], A(0, .611, 1.062), A(0, .12, 1), "plastic", seg=20)

# --- carrier ---------------------------------------------------------------------------------------------------
FLOOR, RIM = .868, 1.026


def wall():
    """A moulded tub with rows of long openings, three millimetres thick."""
    outline = round_rect(1, 1, .5, 6)
    rows = np.array([0, .10, .17, .245, .285, .36, .40, .475, .515, .59, .63, .705, .745, .84, .97, 1.])
    n = 7
    per = []
    for w, h, r in ((.352, .262, .055),):
        q = round_rect(w, h, r, n)
        q = np.vstack([q, q[:1]])
        out = []
        for a, b in zip(q, q[1:]):
            k = max(1, int(round(np.linalg.norm(b - a) / .0095)))
            out += [a + (b - a) * i / k for i in range(k)]
        per = np.array(out)
    del outline
    m = len(per)
    c = A(0, .728)
    ang = np.arctan2(per[:, 1], per[:, 0])

    def at(i, j, inside):
        k = rows[j]
        q = per[i % m] * (.845 + .155 * k ** .8)
        d = unit(q)
        bulge = .004 * sin(k * pi)
        q = q + d * (bulge - .003 * inside)
        return A(q[0] + c[0], q[1] + c[1], FLOOR + (RIM - FLOOR) * k)
    solid = np.ones((m, len(rows) - 1), bool)
    for j in (3, 5, 7, 9, 11):
        for i in range(m):
            # Bridges between the openings, and at the corners.
            solid[i, j] = i % 8 in ((0,) if (j // 2) % 2 else (4,)) or abs(cos(2 * ang[i])) < .10
    v, f, flat, index = [], [], [], {}
    long = np.r_[0, np.cumsum(np.linalg.norm(np.roll(per, -1, 0) - per, axis=1))]
    spot = lambda i, j: (long[i], rows[j] * (RIM - FLOOR))

    def corner(i, j, s):
        key = (i % m, j, s)
        if key not in index:
            index[key] = len(v)
            v.append(at(i, j, s))
        return index[key]
    for i in range(m):
        for j in range(len(rows) - 1):
            if not solid[i, j]:
                continue
            f.append([corner(i, j, 0), corner(i + 1, j, 0), corner(i + 1, j + 1, 0), corner(i, j + 1, 0)])
            flat.append((0, [spot(i, j), spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)]))
            f.append([corner(i, j, 1), corner(i, j + 1, 1), corner(i + 1, j + 1, 1), corner(i + 1, j, 1)])
            flat.append((1, [spot(i, j), spot(i, j + 1), spot(i + 1, j + 1), spot(i + 1, j)]))
            for (di, dj), (a, b) in (((0, -1), ((i, j), (i + 1, j))), ((0, 1), ((i + 1, j + 1), (i, j + 1))), ((-1, 0), ((i, j + 1), (i, j))), ((1, 0), ((i + 1, j), (i + 1, j + 1)))):
                q = j + dj
                if q < 0 or q >= len(rows) - 1 or not solid[(i + di) % m, q]:
                    f.append([corner(*b, 0), corner(*a, 0), corner(*a, 1), corner(*b, 1)])
                    flat.append((0, [spot(*b), spot(*a), spot(*a), spot(*b)]))
    add(v, f, "plastic", "bar", flat)
    top = np.array([at(i, len(rows) - 1, .5) for i in range(m)] + [at(0, len(rows) - 1, .5), at(1, len(rows) - 1, .5)])
    tube(top[:-1:2], .0068, "paint", seg=12, caps=False)
    # Slats on the floor.
    for k in range(-6, 7):
        x = k * .0215
        y = .098 if abs(k) < 6 else .070
        block(A(x, .728, FLOOR + .002), X, Y, .013, 2 * y, .005, .003, .0012, "plastic")
    for y in (-.06, .0, .06):
        block(A(0, .728 + y, FLOOR - .003), X, Y, .285, .012, .006, .003, .0012, "plastic")
    return at, m, per


at, m, per = wall()
# The strap that holds the load: two bands, hooks and a buckle.
for x in (-.062, .062):
    way = curve([A(x * 1.15, .595, RIM - .004), A(x * 1.1, .604, RIM + .010), A(x, .660, RIM + .001), A(x * .92, .728, RIM - .006), A(x, .800, RIM + .001), A(x * 1.1, .851, RIM + .010), A(x * 1.15, .861, RIM - .004)], 6)
    loft([(p, X, unit(np.cross(X, way[min(k + 1, len(way) - 1)] - way[max(k - 1, 0)])), .017, .0022, .0009) for k, p in enumerate(way)], "accent", n=2)
    block(way[18] + Z * .0012, X, Y, .025, .020, .0055, .003, .0014, "plastic")
    for y, e in ((.594, -1), (.862, 1)):
        block(A(x * 1.15, y, RIM - .006), X, Z, .021, .018, .005, .003, .0012, "steel")
# Bracket between the carrier and the neck.
for i in (-1, 1):
    tube(curve([A(i * .024, .565, 1.045), A(i * .030, .588, 1.020), A(i * .036, .600, .960), A(i * .040, .640, .866), A(i * .040, .800, .858)], 7), .0058, "steel", seg=12)
block(A(0, .602, .945), X, unit(A(0, .08, 1)), .090, .030, .008, .006, .002, "steel")
# Lamp at the front of the carrier.
block(A(0, .866, .925), X, Z, .074, .038, .030, .012, .005, "plastic")
block(A(0, .8825, .925), X, Z, .064, .028, .006, .010, .002, "lamp")

# --- fork, mudguard --------------------------------------------------------------------------------------------
HEAD = TOP + DOWN * .245
block(HEAD + DOWN * .020, X, unit(np.cross(DOWN, X)), .108, .062, .042, .020, .010, "paint")


@both
def fork():
    a = HEAD + DOWN * .02 + X * .044
    way = curve([a, a + DOWN * .09 + X * .010, AXLE + A(.057, -.045, .12), AXLE + A(.055, 0, .004)], 8)
    k = np.linspace(0, 1, len(way))
    tube(way, .0185 - .0065 * k, "paint", seg=18, squash=(.8, 1.25))
    block(AXLE + X * .055, Y, Z, .034, .040, .009, .010, .002, "metal")
    lathe([(0, .0105), (.006, .0105), (.008, .008), (.012, .008), (.012, 0)], AXLE + X * .0585, X, "steel", seg=6)
    # Stays of the mudguard.
    for a_ in (28, 150):
        e = AXLE + A(0, cos(radians(a_)), sin(radians(a_))) * .360
        tube([AXLE + A(.052, 0, .03), e + X * .034], .0020, "steel", seg=8)


def caliper():
    o = AXLE + A(.0405, -.0626, .0626)
    d = unit(A(0, -1, 1))
    block(o, X, d, .026, .024, .042, .006, .002, "plastic")
    block(o + d * .006 + X * .013, unit(A(0, 1, 1)), d, .026, .010, .003, .003, .0008, "accent")
    for s in (-1, 1):
        bolt(o + X * .0135 + unit(A(0, 1, 1)) * s * .016, X, .0026)
    tube(curve([o + d * .012, o + d * .05 + X * .012, AXLE + A(.066, -.10, .20), HEAD + DOWN * .05 + X * .060, HEAD + X * .05 - Y * .03]), .0026, "rubber", seg=8)


caliper()


def mudguard():
    span = np.radians(np.linspace(8, 172, 46))
    cross = np.linspace(-1, 1, 11)
    rings = []
    for t in span:
        d = A(0, cos(t), sin(t))
        rings.append([AXLE + d * (.366 - .015 * abs(c) ** 3 + .0025 * (1 - min(abs(c) / .22, 1)) ** .5 + lift) + X * c * (.0335 + lift * .6) for s, lift in ((1, 0), (-1, -.0016)) for c in cross[::s]])
    v, f, flat = skin(rings)
    add(v, f, "paint", "bar", flat)
    way = [AXLE + A(0, cos(t), sin(t)) * .3692 for t in span[2:-2]]
    loft([(p, X, unit(p - AXLE), .010, .0012, .0005) for p in way], "accent", n=2)
    e = AXLE + A(0, cos(span[-1]), sin(span[-1])) * .352
    block(e - Z * .02, X, Z, .056, .060, .003, .010, .001, "rubber")


mudguard()

# --- frame, which does not turn with the fork ----------------------------------------------------------------------
s = []
for k in np.linspace(0, 1, 14):
    p = TOP + DOWN * (.014 + .222 * k)
    s.append((p, X, np.cross(DOWN, X), .066 + .012 * k * k, .070 + .016 * sin(k * pi * .9), .030))
loft(s, "paint", "frame", n=9)
ring(TOP + DOWN * .242, DOWN, .035, .010, "metal", "frame", seg=40)
way = curve([TOP + DOWN * .15 - Y * .005, TOP + DOWN * .20 - Y * .075, A(0, .430, .640), A(0, .270, .470), A(0, .100, .385), A(0, -.140, .360)], 6)
s = []
for i, p in enumerate(way):
    d = unit(way[min(i + 1, len(way) - 1)] - way[max(i - 1, 0)])
    s.append((p, X, unit(np.cross(X, d)), .080, .098 - .012 * i / len(way), .030))
loft(s, "paint", "frame", n=8)
s = []
for i in range(9, 26):
    d = unit(way[i + 1] - way[i - 1])
    u = unit(np.cross(X, d))
    u = u if u[2] > 0 else -u
    e = min(1, (i - 8) / 2, (26 - i) / 2) ** .5
    s.append((way[i] + u * (.043 + .010 * e), X, u, .058 * (.86 + .14 * e), .018, .007))
loft(s, "plastic", "frame", n=5)
i = 12
d = unit(way[i + 1] - way[i - 1])
u = unit(np.cross(X, d))
u = u if u[2] > 0 else -u
block(way[i] + u * .0625, X, d, .030, .020, .004, .006, .0012, "rubber", "frame")
lathe([(0, .0024), (.0006, .0024), (.0006, 0)], way[i + 2] + u * .0620, u, "led", "frame", 14)
for k in (15, 21):
    d = unit(way[k + 1] - way[k - 1])
    u = unit(np.cross(X, d))
    u = u if u[2] > 0 else -u
    label(way[k] + u * .0620, X, -d, .038, .019, (0, 0, 1, .5) if k == 15 else (0, .5, 1, 1), "accent", "frame")
for k in (17, 18, 19):
    d = unit(way[k + 1] - way[k - 1])
    u = unit(np.cross(X, d))
    u = u if u[2] > 0 else -u
    block(way[k] + u * .0618, X, d, .040, .005, .0022, .002, .0008, "rubber", "frame")
for i in (9, 25):
    d = unit(way[i + 1] - way[i - 1])
    s = [(way[i] + d * e, X, unit(np.cross(X, d)), .0808 + g, .0975 + g, .0305) for e, g in ((-.007, 0), (-.0065, .0012), (.0065, .0012), (.007, 0))]
    loft(s, "accent", "frame", n=8)


# --- wheel -----------------------------------------------------------------------------------------------------
def wheel():
    n, m = 144, 16
    rings = []
    for i in range(n + 1):
        t = i * 2 * pi / n
        d = A(0, cos(t), sin(t))
        row = []
        for j in range(m):
            a = j * 2 * pi / m
            c, e = cos(a), sin(a)
            x, r = .0235 * np.sign(e) * abs(e) ** .9, .0225 * c
            tread = c > .45
            if tread:
                rib = j in (0, 1, m - 1)
                cut = (i % 4 == 0) if not rib else (i % 8 == 3 and j == 0)
                r -= .0024 * cut
            row.append(AXLE + d * (.3115 + r) + X * x)
        rings.append(row)
    v, f, flat = skin(rings, False)
    add(v, f, "rubber", "wheel", flat)
    for s in (-1, 1):
        lathe([(-.0004, .3010), (.0008 * s, .3012), (.0010 * s, .3065), (-.0004, .3068)], AXLE + X * s * .02225, X, "metal", "wheel", 84, False)
    lathe([(-.0135, .2895), (-.0142, .2790), (-.0125, .2745), (-.0060, .2680), (.0060, .2680), (.0125, .2745), (.0142, .2790), (.0135, .2895), (.0100, .2895), (.0095, .2830), (-.0095, .2830), (-.0100, .2895), (-.0135, .2895)], AXLE, X, "plastic", "wheel", 96, False)
    # The motor in the hub.
    lathe([(-.050, .008), (-.046, .012), (-.040, .015), (-.036, .046), (-.034, .060), (-.029, .062), (-.028, .0665), (-.022, .0675), (-.020, .0600), (.020, .0600), (.022, .0675), (.028, .0665), (.029, .062), (.034, .060), (.036, .046), (.040, .015), (.046, .012), (.050, .008)], AXLE, X, "plastic", "wheel", 48)
    for k in range(12):
        t = k * pi / 6
        block(AXLE - X * .0352 + A(0, cos(t), sin(t)) * .037, A(0, cos(t), sin(t)), A(0, -sin(t), cos(t)), .026, .004, .003, .0018, .0008, "metal", "wheel", 2)
    lathe([(-.0010, .064), (-.0010, .080), (.0010, .080), (.0010, .064), (-.0010, .064)], AXLE + X * .0405, X, "steel", "wheel", 60, False)
    for k in range(12):
        t = k * pi / 6
        tube([AXLE + X * .0405 + A(0, cos(t), sin(t)) * .022, AXLE + X * .0405 + A(0, cos(t + .35), sin(t + .35)) * .066], .0022, "steel", "wheel", seg=6)
    for k in range(36):
        t = k * pi / 18
        s = 1 if k % 2 else -1
        g = t + (.42 if (k // 2) % 2 else -.42)
        a, b = AXLE + A(s * .025, cos(g) * .0655, sin(g) * .0655), AXLE + A(s * .004, cos(t) * .272, sin(t) * .272)
        tube([a, b], .0011, "steel", "wheel", seg=5)
        lathe([(-.010, .0022), (.003, .0022)], b, unit(b - a), "brass", "wheel", 6)
    e = AXLE + A(0, cos(.1), sin(.1)) * .262
    lathe([(-.020, .0025), (-.018, .0035), (.004, .0035), (.004, .003)], e, unit(e - AXLE), "rubber", "wheel", 10)
    for k in (1, 4):
        t = k * pi / 3 + .17
        d = A(0, cos(t), sin(t))
        block(AXLE + d * .205 + X * .010, d, np.cross(d, X), .036, .060, .006, .008, .002, "lamp", "wheel")


wheel()


def layout(size=2048, gap=3):
    """Lays the islands on one square picture, on shelves; gives the place of each and the scale."""
    want = np.array(islands)
    # Wheel and frame are seen from farther away.
    share = np.ones(len(want))
    for _, _, mat, group, _, own in parts:
        share[own[own >= 0]] = dict(bar=1., frame=.55, wheel=.45)[group]
    share[want.max(1) > .8] *= .6
    want = want * share[:, None]
    turned = want[:, 1] > want[:, 0]
    want[turned] = want[turned][:, ::-1]
    order = np.argsort(-want[:, 1])
    low, high, best = 100., 6000., None
    for _ in range(26):
        scale = (low + high) / 2
        x = y = shelf = 0
        at = np.zeros_like(want)
        box = np.ceil(want * scale) + 2 * gap
        fits = box[:, 0].max() <= size
        for k in order:
            if x + box[k, 0] > size:
                x, y, shelf = 0, y + shelf, 0
            at[k] = x + gap, y + gap
            x += box[k, 0]
            shelf = max(shelf, box[k, 1])
        if fits and y + shelf <= size:
            low, best = scale, (at / size, scale / size)
        else:
            high = scale
    return *best, turned, share


def write(path):
    """One mesh per group and material, y up, ahead is -z."""
    j = dict(asset=dict(version="2.0", generator="cockpit.py"), scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[])
    blob = b""

    def put(a, kind, shape, **more):
        nonlocal blob
        j["bufferViews"].append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes))
        j["accessors"].append(dict(bufferView=len(j["bufferViews"]) - 1, componentType=kind, count=len(a), type=shape, **more))
        blob += a.tobytes()
        return len(j["accessors"]) - 1
    names = sorted({p[2] for p in parts})
    at, scale, turned, share = layout()
    print("texel", round(1000 / scale / 2048, 2), "mm")
    j["materials"] = [dict(name=n) for n in names]
    for group in ("bar", "frame", "wheel"):
        prims = []
        for k, name in enumerate(names):
            own = [p for p in parts if p[2] == name and p[3] == group]
            if not own:
                continue
            v, t, uv, n = [], [], [], 0
            for q, f, _, _, u, own_ in own:
                if own_[0] >= 0:
                    u = np.where(turned[own_][:, None, None], u[:, :, ::-1], u) * share[own_][:, None, None] * scale + at[own_][:, None]
                # A corner is shared where its place on the picture is the same.
                key = np.column_stack([f.ravel(), (u.reshape(-1, 2) * 65536).round()])
                _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True)
                v.append(q[f.ravel()[first]])
                uv.append(u.reshape(-1, 2)[first])
                t.append(back.reshape(-1, 3) + n)
                n += len(first)
            v = np.vstack(v)[:, [0, 2, 1]] * [1, 1, -1]
            v = v.astype("<f4")
            prims.append(dict(attributes=dict(POSITION=put(v, 5126, "VEC3", min=v.min(0).tolist(), max=v.max(0).tolist()), TEXCOORD_0=put(np.vstack(uv).astype("<f4"), 5126, "VEC2")), indices=put(np.vstack(t).astype("<u4").ravel(), 5125, "SCALAR"), material=k))
        j["meshes"].append(dict(name=group, primitives=prims))
        j["nodes"].append(dict(name=group, mesh=len(j["meshes"]) - 1))
        j["scenes"][0]["nodes"].append(len(j["nodes"]) - 1)
    j["buffers"] = [dict(byteLength=len(blob))]
    head = json.dumps(j).encode()
    head += b" " * (-len(head) % 4)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(blob)) + struct.pack("<I4s", len(head), b"JSON") + head + struct.pack("<I4s", len(blob), b"BIN\0") + blob)


# --- Blender: run in a scene of its own called Cockpit, touching nothing else ------------------------------------
BLENDER = dict(glove='''
import bpy
if 'Cockpit' not in bpy.data.scenes: bpy.data.scenes.new('Cockpit')
bpy.context.window.scene = bpy.data.scenes['Cockpit']
scene = bpy.context.scene
for o in [o for o in scene.objects if o.name.startswith('glove')]: bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath='SCAN')
parts = [o for o in scene.objects if o.type == 'MESH' and o.select_get()]
bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active = parts[0]
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.join()
high = bpy.context.view_layer.objects.active
high.name = 'glove_hi'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=0.00005)
bpy.ops.object.mode_set(mode='OBJECT')
for o in [o for o in scene.objects if o.type == 'EMPTY']: bpy.data.objects.remove(o)
# hands.py knows the joints from this middle.
some = [high.data.vertices[i].co for i in range(0, len(high.data.vertices), 97)]
high.location = [-sum([c[i] for c in some]) / len(some) for i in range(3)]
bpy.ops.object.transform_apply(location=True)
high.data.validate()
low = high.copy()
low.data = high.data.copy()
low.name = 'glove_lo'
scene.collection.objects.link(low)
bpy.ops.object.select_all(action='DESELECT')
low.select_set(True)
bpy.context.view_layer.objects.active = low
bpy.ops.mesh.customdata_custom_splitnormals_clear()
fewer = low.modifiers.new('fewer', 'DECIMATE')
fewer.ratio = 15000 / len(low.data.polygons)
bpy.ops.object.modifier_apply(modifier='fewer')
bpy.ops.object.shade_smooth()
image = bpy.data.images.get('glove_normal') or bpy.data.images.new('glove_normal', 2048, 2048)
image.colorspace_settings.name = 'Non-Color'
leather = bpy.data.materials.new('glove')
leather.use_nodes = True
node = leather.node_tree.nodes.new('ShaderNodeTexImage')
node.image = image
leather.node_tree.nodes.active = node
low.data.materials.clear()
low.data.materials.append(leather)
bpy.ops.export_scene.gltf(filepath='WORK/glove_lo.glb', use_selection=True, use_active_scene=True, export_yup=False, export_materials='NONE')
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
high.select_set(True)
bpy.ops.object.bake(type='NORMAL', use_selected_to_active=True, cage_extrusion=0.07, max_ray_distance=0.14, margin=8, normal_space='TANGENT')
image.filepath_raw = 'WORK/glove_normal.png'
image.file_format = 'PNG'
image.save()
print(len(high.data.polygons), len(low.data.polygons), high.dimensions)
''', bake='''
import bpy, math
bpy.context.window.scene = bpy.data.scenes['Cockpit']
scene = bpy.context.scene
names = ('bar', 'frame', 'wheel', 'handR', 'handL', 'armR', 'armL')
for o in [o for o in scene.objects if o.name.split('.')[0] in names]: bpy.data.objects.remove(o)
before = set(scene.objects)
for f in ('bike.glb', 'hands.glb'): bpy.ops.import_scene.gltf(filepath='WORK/' + f)
new = [o for o in scene.objects if o not in before]
for o in scene.objects: o.hide_render = o not in new
image = bpy.data.images.get('cockpit_bake') or bpy.data.images.new('cockpit_bake', 2048, 2048)
image.colorspace_settings.name = 'Non-Color'
aside = bpy.data.images.get('cockpit_dummy') or bpy.data.images.new('cockpit_dummy', 8, 8)
def shade(m):
    # Red: shade within 9 cm; green: how sharp an edge is; blue: shade within 1 cm.
    m.use_nodes = True
    nodes, link = m.node_tree.nodes, m.node_tree.links
    nodes.clear()
    wide = nodes.new('ShaderNodeAmbientOcclusion'); wide.samples = 16; wide.inputs['Distance'].default_value = .09
    tight = nodes.new('ShaderNodeAmbientOcclusion'); tight.samples = 8; tight.inputs['Distance'].default_value = .01
    bevel = nodes.new('ShaderNodeBevel'); bevel.samples = 16; bevel.inputs['Radius'].default_value = .0018
    face, dot = nodes.new('ShaderNodeNewGeometry'), nodes.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    link.new(bevel.outputs[0], dot.inputs[0]); link.new(face.outputs['Normal'], dot.inputs[1])
    edge = nodes.new('ShaderNodeMapRange'); edge.inputs[1].default_value = 1; edge.inputs[2].default_value = .8
    link.new(dot.outputs['Value'], edge.inputs[0])
    all3 = nodes.new('ShaderNodeCombineColor')
    link.new(wide.outputs['AO'], all3.inputs[0]); link.new(edge.outputs[0], all3.inputs[1]); link.new(tight.outputs['AO'], all3.inputs[2])
    glow, out = nodes.new('ShaderNodeEmission'), nodes.new('ShaderNodeOutputMaterial')
    link.new(all3.outputs[0], glow.inputs[0]); link.new(glow.outputs[0], out.inputs[0])
    to = nodes.new('ShaderNodeTexImage'); to.image = aside if m.name.split('.')[0] in ('screen', 'label') else image; nodes.active = to
def only(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
done = set()
for o in new:
    only(o)
    if o.data.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=0.000002); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.shade_smooth()
    if o.name in ('bar', 'frame', 'wheel'): o.data.set_sharp_from_angle(angle=math.radians(38))
    for s in o.material_slots:
        if s.material.name not in done: shade(s.material); done.add(s.material.name)
scene.render.engine = 'CYCLES'
scene.cycles.use_denoising = False
scene.cycles.samples = 24
for o in new:
    if o.name[:3] in ('han', 'arm'):
        o.data.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT')
        only(o); bpy.ops.object.bake(type='EMIT', target='VERTEX_COLORS')
scene.cycles.samples = 5
for i, n in enumerate(names[:3]):
    only(scene.objects[n]); bpy.ops.object.bake(type='EMIT', margin=3, use_clear=(i == 0))
image.filepath_raw = 'WORK/bake.png'
image.file_format = 'PNG'
image.save()
for o in new: o.select_set(True)
bpy.ops.export_scene.gltf(filepath='WORK/baked.glb', use_selection=True, use_active_scene=True, export_image_format='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True)
print([(o.name, len(o.data.polygons)) for o in new])
''', save='''
import bpy
bpy.context.window.scene = bpy.data.scenes['Cockpit']
scene = bpy.context.scene
# The scan itself stays out: it is big, and "glove" brings it back.
for o in [o for o in scene.objects if o.name.startswith('glove_hi')]: bpy.data.objects.remove(o)
for n in ('cockpit_bake', 'glove_normal'): bpy.data.images[n].pack()
bpy.data.libraries.write('ROOT/models/cockpit.blend', {scene}, compress=True)
print([o.name for o in scene.objects])
''')


KIND = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDE = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)


def pack(work, path):
    """The baked parts with their pictures in one small file: normals, spots and shade in few bits."""
    im = Image.open(work / "bake.png").convert("RGB")
    wide, edge, tight = (c.filter(ImageFilter.MedianFilter(3)) for c in im.split())
    edge = edge.point(lambda v: max(0, min(255, int((v - 60) * 1.35))))
    Image.merge("RGB", (wide, edge, tight)).save(work / "bake.jpg", quality=86, subsampling=0)
    b = (work / "baked.glb").read_bytes()
    n = struct.unpack("<I", b[12:16])[0]
    src, data = json.loads(b[20:20 + n]), b[28 + n:]

    def get(i):
        a = src["accessors"][i]
        v = src["bufferViews"][a["bufferView"]]
        w, t = WIDE[a["type"]], KIND[a["componentType"]]
        q = np.frombuffer(data, t, a["count"] * w, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, w)
        return q.astype(float) / np.iinfo(t).max if a.get("normalized") else q
    small = ["KHR_mesh_quantization"]
    j = dict(asset=dict(version="2.0", generator="cockpit.py", copyright="Gloves after 'Leather driving gloves - 3D Scan' by Eve Bat Studios, CC BY 4.0"), extensionsUsed=small, extensionsRequired=small,
             scene=0, scenes=[dict(nodes=[])], nodes=[], meshes=[], accessors=[], bufferViews=[], materials=[], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)], textures=[], images=[])
    blob = b""

    def view(raw, **more):
        nonlocal blob
        j["bufferViews"].append(dict(buffer=0, byteOffset=len(blob), byteLength=len(raw), **more))
        blob += raw + b"\0" * (-len(raw) % 4)
        return len(j["bufferViews"]) - 1

    def put(a, kind, shape, stride=None, **more):
        j["accessors"].append(dict(bufferView=view(a.tobytes(), **(dict(byteStride=stride) if stride else {})), componentType=kind, count=len(a), type=shape, **(dict(normalized=True) if stride else {}), **more))
        return len(j["accessors"]) - 1
    pictures = {}
    for name in ("bake", "glove", "glove_n", "skin", "skin_n"):
        j["images"].append(dict(name=name, mimeType="image/jpeg", bufferView=view((work / f"{name}.jpg").read_bytes())))
        j["textures"].append(dict(sampler=0, source=len(j["images"]) - 1))
        pictures[name] = dict(index=len(j["textures"]) - 1)
    names, count = [], 0
    nodes = {q["name"].split(".")[0]: q for q in src["nodes"]}
    for part in ("armL", "armR", "handL", "handR", "bar", "frame", "wheel"):
        made = []
        for q in src["meshes"][nodes[part]["mesh"]]["primitives"]:
            name = src["materials"][q["material"]]["name"].split(".")[0]
            if name not in names:
                names.append(name)
                m = dict(name=name)
                if name in ("glove", "skin"):
                    m |= dict(pbrMetallicRoughness=dict(baseColorTexture=pictures[name], metallicFactor=0), normalTexture=pictures[name + "_n"])
                elif name not in ("screen", "label"):
                    m |= dict(occlusionTexture=pictures["bake"])
                j["materials"].append(m)
            has = q["attributes"]
            p, n = get(has["POSITION"]).astype("<f4"), get(has["NORMAL"])
            at = dict(POSITION=put(p, 5126, "VEC3", min=p.min(0).tolist(), max=p.max(0).tolist()),
                      NORMAL=put(np.column_stack([(n * 127).round(), np.zeros(len(n))]).astype(np.int8), 5120, "VEC3", 4),
                      TEXCOORD_0=put((np.clip(get(has["TEXCOORD_0"]), 0, 1) * 65535).round().astype("<u2"), 5123, "VEC2", 4))
            if part[:3] in ("arm", "han"):
                c = get(next(has[k] for k in has if k.startswith("COLOR") or k.startswith("_SHADE")))[:, :3]
                at["COLOR_0"] = put(np.column_stack([(np.clip(c, 0, 1) * 255).round(), np.full(len(c), 255)]).astype(np.uint8), 5121, "VEC4", 4)
            f = get(q["indices"]).ravel()
            count += len(f) // 3
            few = len(p) < 65535
            made.append(dict(attributes=at, indices=put(f.astype("<u2" if few else "<u4"), 5123 if few else 5125, "SCALAR"), material=names.index(name)))
        j["meshes"].append(dict(name=part, primitives=made))
        j["nodes"].append(dict(name=part, mesh=len(j["meshes"]) - 1))
        j["scenes"][0]["nodes"].append(len(j["nodes"]) - 1)
    j["buffers"] = [dict(byteLength=len(blob))]
    head = json.dumps(j, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    path.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(head) + len(blob)) + struct.pack("<I4s", len(head), b"JSON") + head + struct.pack("<I4s", len(blob), b"BIN\0") + blob)
    print(count, "triangles,", path.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    step, work = sys.argv[1], Path(sys.argv[2])
    if step == "build":
        write(work / "bike.glb")
        for group in ("bar", "frame", "wheel"):
            print(group, sum(len(p[1]) for p in parts if p[3] == group), "triangles")
    elif step == "blender":
        for name, text in BLENDER.items():
            print(f"# --- {name}" + text.replace("WORK", str(work)).replace("SCAN", sys.argv[3]).replace("ROOT", str(ROOT)))
    elif step == "pack":
        pack(work, ROOT / "models/cockpit.glb")
