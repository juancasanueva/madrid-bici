"""People side by side in one piece of clay, as the reliefs over the doors of Madrid have them: who stands, who sits, cloth about them."""
import numpy as np

from alcala import cloth
from clay import rot
from espana import Person, seated


class Relief:
    """c: the clay; ground: how high the ground lies at a place along it."""

    def __init__(self, c, ground=lambda x: 0.0):
        self.c, self.ground = c, ground

    def of(self, x, yaw, size=1.06, up=0.0, z=0.03, **joints):
        """Somebody who stands there; the frame to go on in, too."""
        q = Person(**joints)
        q.c = self.c
        return q, self.c.within(rot(yaw), (x, self.ground(x) + up, z), size)

    def sits(self, x, yaw, up, size, z=0.02, **joints):
        q = seated(**joints)
        q.c = self.c
        return q, self.c.within(rot(yaw), (x, self.ground(x) + up, z), size)

    def woman(self, x, yaw, seed, face, size=1.06, z=0.03, head="band", dress=1.0, **joints):
        from museo import crowned, dressed
        q, here = self.of(x, yaw, size, 0.0, z, **{**dict(shoulderR=(-0.175, 1.43, 0), shoulderL=(0.175, 1.43, 0), head=(0, 1.7, 0.03)), **joints})
        with here:
            dressed(q, seed, 0.03, dress).arm("R", None, ((0.2, 0.2, -1), (1, 0.4, 0)), 0.95).arm("L", None, ((-0.2, 0.2, -1), (-1, 0.4, 0)), 0.95)
            crowned(q, *face, seed, head, 1.04)
        return q

    def torso(self, q, full=1.05):
        """A bare body, softly modelled: at this height a deep line down the belly would look like a cut."""
        q.body(full=full)
        for s in (-1, 1):
            self.c.limb(q.j["chest"] + (0.15 * s, -0.02, 0.0), q.j["waist"] + (0.12 * s, 0.02, 0.02), 0.04, 0.034, 0.05)
            self.c.limb(q.j["waist"] + (0.045 * s, 0.1, 0.085), q.j["waist"] + (0.04 * s, -0.06, 0.09), 0.03, 0.026, 0.04)
        return q

    def man(self, x, yaw, face, size=1.06, z=0.03, **more):
        joints, looks = {k: v for k, v in more.items() if isinstance(v, tuple)}, {k: v for k, v in more.items() if not isinstance(v, tuple)}
        q, here = self.of(x, yaw, size, 0.0, z, **joints)
        with here:
            self.torso(q).leg("R").leg("L").arm("R").arm("L").face(*face, **looks)
        return q

    def drape(self, rows, seed, many=7, deep=0.05, thick=0.02, out=(0, 0, 1)):
        return cloth(self.c, rows, thick, deep, many, seed, 0.02, 0.0, out, 0.55, 0.06)

    def wrap(self, x, half, top, hem, seed, slant=0.0, flare=1.25, bulge=0.25, many=8):
        """A cloak wound about the hips of somebody who stands there: it goes round the body on both sides."""
        rows = []
        for t in np.linspace(0, 1, 7):
            a = (t - 0.5) * np.pi * 1.08
            at = lambda w, y, k: (x + np.sin(a) * half * w, y, 0.0 + np.cos(a) * bulge * k)
            rows.append([at(0.8, top + 0.05 - slant * (t - 0.5), 0.72), at(1.0, top - 0.04 - slant * (t - 0.5), 1.02), at(0.5 + flare / 2, (top + hem) / 2 - slant * (t - 0.5) * 0.8, 1.08), at(flare, hem + slant * (t - 0.5) * 0.6 + 0.03 * np.sin(t * 9 + seed), 1.02)])
        cloth(self.c, rows, 0.02, 0.05, many, seed, 0.03, 0.0, (0, 0, 1), 0.6, 0.05)

    def lies(self, x, size, side, face, z=0.16, lean=1.0, thick=1.1, **looks):
        """An old man or a youth who lies on the ground, leaning on an elbow; his hips at x, his head towards `side`."""
        with self.c.within(np.diag((float(side), 1.0, 1.0)), (x, 0, z), size):
            q = Person(head=(0, 1.62, 0.02), elbowR=(-0.33, 1.2, 0.14), handR=(-0.24, 0.96, 0.24), elbowL=(0.3, 1.2, 0.02), handL=(0.34, 0.98, 0.16))
            q.c = self.c
            with self.c.within(rot(0, 0, lean), (-0.96 * np.sin(lean), 0.18 - 0.96 * np.cos(lean), 0)):
                self.torso(q, thick).arm("R", thick=thick).arm("L", thick=thick)
            q = Person(hipR=(-0.1, 0.93, 0.02), hipL=(0.1, 0.93, 0.04), kneeR=(-0.3, 0.56, 0.1), footR=(-0.02, 0.24, 0.12), kneeL=(0.08, 0.5, 0.14), footL=(0.1, 0.08, 0.12))
            q.c = self.c
            with self.c.within(rot(0, 0, 1.46), (-0.92, 0.07, 0)):
                q.leg("R", thick=thick).leg("L", thick=thick)
            with self.c.within(rot(*face), (0.66 * np.sin(lean) + 0.02, 0.2 + 0.68 * np.cos(lean), 0.05)):
                q = Person(head=(0, 0, 0))
                q.c = self.c
                q.face(0.0, 0.0, 0.0, **{**dict(size=1.12), **looks})

