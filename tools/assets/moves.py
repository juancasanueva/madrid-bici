"""The movements of the people in few numbers, for people.py; src/core/moves.ts turns them back into matrices.

A bone turns and does not stretch, so a turn of four numbers says as much as the nine of its matrix. Where it goes is told of
the middle of what hangs on it, not of the origin between the feet: there a rounded turn moves nothing.
"""
import numpy as np

import pack

# Steps of a turn and of a place, in one.
FINE = 2048


def turns(m):
    """Matrices as quaternions w, x, y, z, from the largest of the four outwards."""
    a, b, c = m[..., 0, 0], m[..., 1, 1], m[..., 2, 2]
    x, y, z = m[..., 2, 1] - m[..., 1, 2], m[..., 0, 2] - m[..., 2, 0], m[..., 1, 0] - m[..., 0, 1]
    xy, xz, yz = m[..., 0, 1] + m[..., 1, 0], m[..., 0, 2] + m[..., 2, 0], m[..., 1, 2] + m[..., 2, 1]
    each = np.stack([np.stack(r, -1) for r in ((1 + a + b + c, x, y, z), (x, 1 + a - b - c, xy, xz), (y, xy, 1 - a + b - c, yz), (z, xz, yz, 1 - a - b + c))], -2)
    k = np.argmax(np.diagonal(each, axis1=-2, axis2=-1), -1)
    q = np.take_along_axis(each, k[..., None, None].repeat(4, -1), -2)[..., 0, :]
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


def matrices(q):
    w, x, y, z = np.moveaxis(q / np.linalg.norm(q, axis=-1, keepdims=True), -1, 0)
    return np.stack([np.stack(r, -1) for r in ((1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)), (2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)), (2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)))], -2)


def save(path, head, position, normal, uv, joints, weights, index, frames):
    """frames: person, picture, bone, three rows of four."""
    bones, middles = len(head["bones"]), np.zeros((len(head["people"]), len(head["bones"]), 3), np.float32)
    for p, who in enumerate(head["people"]):
        own = slice(who["first"], who["first"] + who["corners"])
        for b in range(bones):
            w = ((joints[own][:, :3] == b) * weights[own][:, :3].astype(float)).sum(1)
            middles[p, b] = (position[own] * w[:, None]).sum(0) / w.sum() if w.sum() else (0, 1, 0)
    turn, shift = turns(frames[..., :3]), frames[..., 3]
    # A turn and its opposite are the same; what is alike lies side by side.
    for i in range(1, turn.shape[1]):
        turn[:, i] *= np.where((turn[:, i] * turn[:, i - 1]).sum(-1, keepdims=True) < 0, -1, 1)
    place = np.einsum("ptbij,pbj->ptbi", frames[..., :3], middles) + shift
    whole = lambda a: (a * FINE).round().astype(np.int16).transpose(0, 2, 1, 3).reshape(-1, a.shape[-1])
    assert np.abs(place * FINE).max() < 32767
    back = matrices(np.round(turn * FINE))
    far = np.abs(np.einsum("ptbij,pbj->ptbi", back, middles + 0.2) + np.round(place * FINE) / FINE - np.einsum("ptbij,pbj->ptbi", back, middles) - np.einsum("ptbij,pbj->ptbi", frames[..., :3], middles + 0.2) - shift).max()
    print(f"a hand's breadth from the middle of a bone nothing is farther off than {far * 1000:.2f} mm")
    pack.save(path, dict(
        position=(position.astype(np.float32), dict(grain=1 / 4096)), normal=np.c_[normal, np.zeros(len(normal))].astype(np.int8), uv=uv.astype(np.uint16), joints=joints.astype(np.uint8), weights=weights.astype(np.uint8),
        index=index.astype(np.uint32), turns=whole(turn), places=whole(place), middles=middles.reshape(-1, 3)), dict(head, fine=FINE))
