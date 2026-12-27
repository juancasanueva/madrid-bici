"""Figures shaped from distances: every limb, fold and lock is a formula that says how far a place is from its skin, all of
them run together softly, and the skin is then drawn as triangles. Metres; y up, the front of a figure looks along z, its
right hand is at -x."""
import numpy as np
from scipy import ndimage

FAR = 0.6


def rot(yaw=0.0, pitch=0.0, roll=0.0):
    """Turned to its left by yaw, nodding by pitch, leaning to its left shoulder by roll."""
    a, b, c = np.cos([yaw, pitch, roll]), np.sin([yaw, pitch, roll]), None
    y = np.array([[a[0], 0, b[0]], [0, 1, 0], [-b[0], 0, a[0]]])
    x = np.array([[1, 0, 0], [0, a[1], -b[1]], [0, b[1], a[1]]])
    z = np.array([[a[2], b[2], 0], [-b[2], a[2], 0], [0, 0, 1]])
    return y @ x @ z


def along(points, n):
    """A smooth line through places, n steps between two of them."""
    p = np.asarray(points, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = q[i - 1:i + 3]
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [p[-1]])


def steps(x, table):
    """Reads a table of (place, value) with soft corners."""
    at, v = np.array([t[0] for t in table], float), np.array([t[1] for t in table], float)
    order = np.argsort(at)
    at, v = at[order], v[order]
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(at, v)(np.clip(x, at[0], at[-1]))


def soft(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


def walked(faces, many):
    """The order of the faces and of the corners in which one goes about the skin from a face to its neighbour: numbers that
    follow each other are then much alike, and the file packs to three quarters."""
    from collections import deque
    n = len(faces)
    edges, own = np.sort(np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]]), 1), np.tile(np.arange(n), 3)
    order = np.lexsort((edges[:, 1], edges[:, 0]))
    edges, own = edges[order], own[order]
    near = [[] for _ in range(n)]
    for i in np.nonzero((edges[1:] == edges[:-1]).all(1))[0]:
        near[own[i]].append(int(own[i + 1]))
        near[own[i + 1]].append(int(own[i]))
    corners, free, known, way, wait = faces.tolist(), [True] * n, [False] * many, [], deque()
    for start in range(n):
        wait.append(start)
        while wait:
            f = wait.popleft()
            while f is not None and free[f]:
                free[f] = False
                way.append(f)
                on = sorted((g for g in near[f] if free[g]), key=lambda g: sum(not known[c] for c in corners[g]))
                for c in corners[f]:
                    known[c] = True
                wait.extend(on[1:])
                f = on[0] if on else None
    faces = faces[way]
    used, first = np.unique(faces.ravel(), return_index=True)
    keep = used[np.argsort(first)]
    new = np.zeros(many, int)
    new[keep] = np.arange(len(keep))
    return new[faces], keep


class Clay:
    def __init__(self, low, high, cell):
        self.cell = cell
        self.low = np.asarray(low, float)
        n = np.ceil((np.asarray(high, float) - self.low) / cell).astype(int) + 1
        self.axes = [(self.low[i] + np.arange(n[i]) * cell).astype(np.float32) for i in range(3)]
        self.d = np.full(n, FAR, np.float32)
        self.stack = [(np.eye(3), np.zeros(3), 1.0)]

    # A part may be made where it is easy to think of and then be put in its place.
    def within(self, turn=None, at=(0, 0, 0), size=1.0):
        clay = self

        class In:
            def __enter__(self):
                r, o, s = clay.stack[-1]
                clay.stack.append((r @ (np.eye(3) if turn is None else turn), o + s * (r @ np.asarray(at, float)), s * size))

            def __exit__(self, *_):
                clay.stack.pop()
        return In()

    def out(self, p):
        r, o, s = self.stack[-1]
        return o + s * (np.asarray(p, float) @ r.T)

    def _region(self, low, high, pad):
        r, o, s = self.stack[-1]
        corners = np.array([[x, y, z] for x in (low[0], high[0]) for y in (low[1], high[1]) for z in (low[2], high[2])])
        w = self.out(corners)
        i0 = np.maximum(np.floor((w.min(0) - pad - self.low) / self.cell).astype(int), 0)
        i1 = np.minimum(np.ceil((w.max(0) + pad - self.low) / self.cell).astype(int) + 1, self.d.shape)
        if (i1 <= i0).any():
            return None
        at = tuple(slice(a, b) for a, b in zip(i0, i1))
        x, y, z = (self.axes[i][at[i]] for i in range(3))
        x, y, z = x[:, None, None] - o[0], y[None, :, None] - o[1], z[None, None, :] - o[2]
        own = [((x * r[0, i] + y * r[1, i] + z * r[2, i]) / s).astype(np.float32) for i in range(3)]
        return at, own, s

    def put(self, f, low, high, k=0.02, pad=0.12):
        """Adds what f(x, y, z) says; low, high: the box it lies in."""
        got = self._region(low, high, pad)
        if got:
            at, own, s = got
            self.d[at] = soft(self.d[at], np.broadcast_to(f(*own) * s, self.d[at].shape), k * s)
        return self

    def cut(self, f, low, high, k=0.01, pad=0.07):
        got = self._region(low, high, pad)
        if got:
            at, own, s = got
            self.d[at] = -soft(-self.d[at], np.broadcast_to(f(*own) * s, self.d[at].shape), k * s)
        return self

    def press(self, f, low, high):
        """Pushes the skin out by f(x, y, z), or in where that is less than nothing."""
        got = self._region(low, high, 0)
        if got:
            at, own, s = got
            self.d[at] -= np.broadcast_to(f(*own) * s, self.d[at].shape)
        return self

    # Shapes
    def ball(self, c, r, k=0.02, turn=None, cut=False):
        c, r = np.asarray(c, float), np.broadcast_to(np.asarray(r, float), 3)
        with self.within(turn, c):
            def f(x, y, z):
                a = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
                b = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
                return a * (a - 1) / np.maximum(b, 1e-6)
            (self.cut if cut else self.put)(f, -r, r, k)
        return self

    def limb(self, a, b, ra, rb=None, k=0.02, cut=False):
        """From a to b, so thick at each."""
        a, b, rb = np.asarray(a, float), np.asarray(b, float), ra if rb is None else rb
        ab = b - a
        ll = float(ab @ ab) or 1e-9

        def f(x, y, z):
            t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1] + (z - a[2]) * ab[2]) / ll, 0, 1)
            return np.sqrt((x - a[0] - t * ab[0]) ** 2 + (y - a[1] - t * ab[1]) ** 2 + (z - a[2] - t * ab[2]) ** 2) - (ra + (rb - ra) * t)
        r = max(ra, rb)
        (self.cut if cut else self.put)(f, np.minimum(a, b) - r, np.maximum(a, b) + r, k)
        return self

    def line(self, points, r, k=0.02, n=4, cut=False):
        """A bent limb through places, r at each: one piece, soft only against what is there already."""
        p = along(points, n) if n > 1 else np.asarray(points, float)
        w = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(r)), r) if np.ndim(r) else np.full(len(p), float(r))

        def f(x, y, z):
            out = None
            for a, b, ra, rb in zip(p[:-1], p[1:], w[:-1], w[1:]):
                ab = b - a
                ll = float(ab @ ab) or 1e-9
                t = np.clip(((x - a[0]) * ab[0] + (y - a[1]) * ab[1] + (z - a[2]) * ab[2]) / ll, 0, 1)
                d = np.sqrt((x - a[0] - t * ab[0]) ** 2 + (y - a[1] - t * ab[1]) ** 2 + (z - a[2] - t * ab[2]) ** 2) - (ra + (rb - ra) * t)
                out = d if out is None else np.minimum(out, d)
            return out
        (self.cut if cut else self.put)(f, (p - w[:, None]).min(0), (p + w[:, None]).max(0), k, min(0.12, k + 0.06))
        return self

    def block(self, c, half, k=0.005, turn=None, edge=0.004, cut=False):
        half = np.asarray(half, float)
        with self.within(turn, c):
            def f(x, y, z):
                q = [np.abs(v) - h + edge for v, h in zip((x, y, z), half)]
                return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - edge
            (self.cut if cut else self.put)(f, -half, half, k)
        return self

    def hoop(self, c, wide, thick, k=0.006, turn=None, oval=1.0):
        with self.within(turn, c):
            self.put(lambda x, y, z: np.sqrt((np.sqrt(x * x + (z / oval) ** 2) - wide) ** 2 + y * y) - thick, (-wide - thick, -thick, (-wide - thick) * oval), (wide + thick, thick, (wide + thick) * oval), k)
        return self

    # The skin
    def skin(self, faces, blur=0.5):
        """Triangles, so many of them: places, normals, how much light comes into the hollows, corners."""
        import fast_simplification
        from skimage.measure import marching_cubes
        d = self.d
        # What touches the walls of the box is closed there.
        d[[0, -1]] = d[:, [0, -1]] = d[:, :, [0, -1]] = np.maximum(FAR * 0.2, d.max(initial=0) * 0.2)
        # Only the largest piece: crumbs would float about it.
        solid, many = ndimage.label(d < 0)
        if many > 1:
            sizes = np.bincount(solid.ravel())
            sizes[0] = 0
            lost = np.sort(sizes)[:-1]
            if lost.max() > sizes.max() * 0.004:
                print("LOST: loose pieces of", [int(n) for n in lost[lost > sizes.max() * 0.004]], "beside", int(sizes.max()), flush=True)
            d = np.where((solid > 0) & (solid != sizes.argmax()), self.cell, d)
        v, f, _, _ = marching_cubes(d, 0.0)
        out = []
        smooth = ndimage.gaussian_filter(d, blur)
        grad = np.stack(np.gradient(smooth), -1)
        for want in np.atleast_1d(faces):
            # Careful at first; bolder where that does not get down to the number asked for.
            p, t = v.astype(np.float32), f.astype(np.int32)
            for bold in range(4, 12):
                if len(t) > want * 1.05:
                    p, t = fast_simplification.simplify(p, t, target_reduction=1 - want / len(t), agg=bold)
            # Numbers outside the grid come from its edge.
            read = lambda field, q: ndimage.map_coordinates(field, q.T, order=1, mode="nearest")
            n = np.stack([read(grad[..., i], p) for i in range(3)], -1)
            n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)
            shade = np.ones(len(p))
            for far, much in ((0.02, 0.3), (0.05, 0.4), (0.11, 0.45), (0.22, 0.45)):
                shade *= 1 - much * np.clip(1 - read(self.d, p + n * far / self.cell) / far, 0, 1)
            u, w = p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]
            if (np.einsum("ij,ij->i", np.cross(u, w), n[t].mean(1)) < 0).mean() > 0.5:
                t = t[:, ::-1]
            # Where a coarse form runs through a thin part the field looks the other way: there the faces themselves tell the normal.
            u, w = p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]
            own = np.zeros_like(n)
            for k in range(3):
                np.add.at(own, t[:, k], np.cross(u, w))
            own /= np.maximum(np.linalg.norm(own, axis=1, keepdims=True), 1e-9)
            n = np.where(np.einsum("ij,ij->i", own, n)[:, None] < 0.25, own, n)
            t, keep = walked(t.astype(np.int64), len(p))
            out.append(dict(at=(p[keep] * self.cell + self.low).astype(np.float32), normal=n[keep].astype(np.float32), shade=shade[keep].astype(np.float32), faces=t.astype(np.uint32)))
        return out

    def seen(self, turn=0.0, high=700, size=None):
        """A picture of it from the front, or turned: only to look at while shaping."""
        d = self.d
        n = d.shape
        k = high / n[1]
        wide = int(max(n[0], n[2]) * k * 1.05)
        c, s = np.cos(turn), np.sin(turn)
        uu, vv = np.meshgrid((np.arange(wide) - wide / 2) / k, np.arange(high) / k)
        cx, cz, deep = n[0] / 2, n[2] / 2, np.hypot(n[0], n[2]) / 2
        t = np.full(uu.shape, -deep)
        hit = np.zeros(uu.shape, bool)
        at = lambda t: np.stack([cx + uu * c - t * s * -1 * -1, n[1] - 1 - vv, cz + uu * -s * -1 * -1 - t * c]) if False else np.stack([cx + uu * c - t * s, n[1] - 1 - vv, cz - uu * s - t * c])
        field = lambda q: ndimage.map_coordinates(d, q, order=1, mode="constant", cval=FAR)
        for _ in range(int(2 * deep / 0.7)):
            v = field(at(t))
            hit |= v < 0
            t = np.where(hit, t, t + np.clip(v / self.cell * 0.6, 0.5, 6))
            if (hit | (t > deep)).all():
                break
        q = at(t)
        g = np.stack([field(q + np.eye(3)[i][:, None, None]) - field(q - np.eye(3)[i][:, None, None]) for i in range(3)])
        g /= np.maximum(np.linalg.norm(g, axis=0), 1e-6)
        shade = np.ones(uu.shape)
        for far, much in ((0.03, 0.4), (0.08, 0.4), (0.18, 0.4)):
            shade *= 1 - much * np.clip(1 - field(q + g * far / self.cell) / far, 0, 1)
        sun = np.array([0.5 * c + 0.45 * s, 0.62, -0.5 * s + 0.45 * c])
        lit = np.clip(np.tensordot(sun / np.linalg.norm(sun), g, 1), 0, 1) * 0.75 + (g[1] * 0.5 + 0.5) * 0.3
        img = np.where(hit, np.clip(lit * shade, 0, 1) ** 0.75 * 255, 40)
        return img.astype(np.uint8)
