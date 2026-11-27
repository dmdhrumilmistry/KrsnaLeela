"""Anime faces in three-quarter view facing right.

All geometry here is in HEAD-LOCAL coordinates: origin at the cranium centre,
units scaled by R (cranium radius).  The caller maps the resulting Groups into
character space.
"""
import math
from geom import (Group, vgrad as _vg, smooth, polyline, ellipse, circle, add, sub, mul, lerp, rot, clip,
                  halfplane, ellipse_pts, simplify, vgrad, rgrad, norm, perp, dist)
from kit import brush, shade_in, obj, W_SIL, W_IN, W_FINE
from palette import INK, mix, shade, light

# --------------------------------------------------------------------------
# face style presets (fractions of R)
STYLES = {
    "infant": dict(eye_y=0.42, eye_w=0.50, eye_h=0.50, eye_nx=-0.14, eye_fx=0.60, chin=(0.30, 1.04),
                   cheek=(1.00, 0.45), jaw=(0.74, 0.86), nose_y=0.70, mouth=(0.40, 0.86), brow=0.82,
                   ear=(-0.60, 0.48, 0.40), lash=0.85, girl=False, age=0, iris=0.40, chub=1.0),
    "boy": dict(eye_y=0.34, eye_w=0.56, eye_h=0.48, eye_nx=-0.17, eye_fx=0.60, chin=(0.36, 1.17),
                cheek=(0.97, 0.36), jaw=(0.78, 0.84), nose_y=0.68, mouth=(0.42, 0.93), brow=0.95,
                ear=(-0.62, 0.42, 0.42), lash=1.0, girl=False, age=1, iris=0.37, chub=0.6),
    "girl": dict(eye_y=0.32, eye_w=0.58, eye_h=0.52, eye_nx=-0.17, eye_fx=0.61, chin=(0.38, 1.19),
                 cheek=(0.95, 0.36), jaw=(0.76, 0.86), nose_y=0.69, mouth=(0.43, 0.95), brow=0.98,
                 ear=(-0.62, 0.42, 0.40), lash=1.25, girl=True, age=1, iris=0.37, chub=0.5),
    "woman": dict(eye_y=0.30, eye_w=0.52, eye_h=0.42, eye_nx=-0.17, eye_fx=0.60, chin=(0.42, 1.30),
                  cheek=(0.95, 0.38), jaw=(0.78, 0.92), nose_y=0.74, mouth=(0.46, 1.02), brow=1.05,
                  ear=(-0.62, 0.42, 0.44), lash=1.2, girl=True, age=2, iris=0.36, chub=0.2),
    "man": dict(eye_y=0.28, eye_w=0.52, eye_h=0.40, eye_nx=-0.17, eye_fx=0.60, chin=(0.46, 1.34),
                cheek=(0.96, 0.36), jaw=(0.84, 0.96), nose_y=0.76, mouth=(0.48, 1.06), brow=1.12,
                ear=(-0.62, 0.40, 0.48), lash=1.0, girl=False, age=2, iris=0.38, chub=0.0),
    "youth_m": dict(eye_y=0.30, eye_w=0.54, eye_h=0.45, eye_nx=-0.17, eye_fx=0.60, chin=(0.42, 1.26),
                    cheek=(0.96, 0.36), jaw=(0.80, 0.90), nose_y=0.72, mouth=(0.45, 1.00), brow=1.05,
                    ear=(-0.62, 0.42, 0.45), lash=1.0, girl=False, age=1, iris=0.37, chub=0.2),
}


class Face:
    def __init__(self, R=46, style="boy", skin="#f6d9bd", skin_sh=None, iris=("#24140f", "#5a3424", "#c08454"),
                 ink=INK, blush="#ff8a8a", blush_op=0.38, lips=None, elder=False, beard=None, tilak=None,
                 sindura=False, bindi=None, nose_ring=None, eye_scale=1.0, fierce=False, brow_col=None,
                 lash_col=None, moustache=None, gaze=0.07, skin_hi=None, lip_line=None, eye_shape="almond", fangs=False, snout=None, rim=None, no_ear=False, beak=None, third_eye=False, calm=False, **over):
        self.R = R
        self.P = dict(STYLES[style])
        self.P.update(over)
        self.style = style
        self.skin = skin
        self.skin_sh = skin_sh or shade(skin)
        self.iris = iris
        self.ink = ink
        self.blush = blush
        self.blush_op = blush_op
        self.lips = lips
        self.elder = elder
        self.beard = beard
        self.tilak = tilak
        self.sindura = sindura
        self.bindi = bindi
        self.nose_ring = nose_ring
        self.eye_scale = eye_scale
        self.fierce = fierce
        self.brow_col = brow_col or ink
        self.lash_col = lash_col or ink
        self.moustache = moustache
        self.gaze = gaze
        self.skin_hi = skin_hi or mix(skin, "#fff6ea", 0.28)
        self.lip_line = lip_line or mix(self.ink, "#8a3a40", 0.45)
        self.detail = mix(self.skin_sh, self.ink, 0.45)   # interior lines in a mid-tone of the skin
        self.eye_shape = eye_shape
        self.fangs = fangs
        self.rim = rim
        self.no_ear = no_ear
        self.beak = beak
        self.third_eye = third_eye
        self.calm = calm
        self.snout = snout
        if self.lips is None:
            self.lips = mix(skin, "#d0607a", 0.45)

    # ---------------------------------------------------------------- utils
    def r(self, x, y):
        return (x * self.R, y * self.R)

    def outline_pts(self):
        P = self.P
        R = self.R
        cx, cy = P["chin"]
        kx, ky = P["cheek"]
        jx, jy = P["jaw"]
        ch = P["chub"]
        return [
            self.r(0.05, -1.0),
            self.r(0.70, -0.72),
            self.r(0.93, -0.18),
            self.r(kx, ky),
            self.r(jx, jy),
            self.r(cx + 0.10 + 0.03 * ch, cy - 0.06),
            self.r(cx, cy),
            self.r(cx - 0.18, cy - 0.01 - 0.02 * ch),
            self.r(-0.30, cy - 0.16),
            self.r(-0.70, 0.68),
            self.r(-0.97, 0.12),
            self.r(-0.74, -0.68),
        ]

    def face_path(self):
        return smooth(self.outline_pts(), True, k=1.0)

    def anchors(self):
        """Useful points for hair, jewellery etc. (head-local)."""
        P = self.P
        ex, ey, el = P["ear"]
        return dict(
            ear=self.r(ex, ey), ear_low=self.r(ex + 0.02, ey + el * 0.55), chin=self.r(*P["chin"]),
            brow_y=(P["eye_y"] - P["brow"] * P["eye_h"]) * self.R,
            eye_n=self.r(P["eye_nx"], P["eye_y"]), eye_f=self.r(P["eye_fx"], P["eye_y"]),
            mouth=self.r(*P["mouth"]), nose=self.r(0.68, P["nose_y"]),
            forehead=self.r(0.30, -0.25),
        )

    # ---------------------------------------------------------------- head
    def head(self):
        g = Group()
        R = self.R
        P = self.P
        face = self.face_path()
        g.add(face, vgrad((0, mix(self.skin, self.skin_hi, 0.6)), (0.6, self.skin), (1, self.skin)))
        # soft shadow cast by the fringe
        shade_in(g, face, ellipse_pts(self.r(0.05, -0.64), 1.15 * R, 0.62 * R, 40), self.skin_sh)
        # far cheek / jaw cel shade (thin crescent along the far contour)
        shade_in(g, face, ellipse_pts(self.r(1.55, P["cheek"][1] + 0.55), 0.95 * R, 1.05 * R, 40), self.skin_sh)
        # under-jaw shade
        shade_in(g, face, halfplane(self.r(0.2, P["chin"][1] + 0.02), self.r(-0.6, P["chin"][1] - 0.30)), self.skin_sh)
        # soft highlights: cheek, nose bridge, chin
        hi = self.skin_hi
        for c_, rx, ry, op in ():
            pp = clip(ellipse_pts(c_, rx * R, ry * R, 20), face.poly(8))
            if len(pp) > 2:
                g.add(pp, hi, opacity=op)
        g.add(brush([self.r(0.60, P["eye_y"] + 0.05), self.r(0.64, P["nose_y"] - 0.10)], 0.04 * R, "taper"), hi, opacity=0.55)
        if self.rim:
            # cheek glow + rim light on the lit edge
            for c_, rx, ry, op in ((self.r(P["eye_nx"] - 0.22, P["eye_y"] + P["eye_h"] * 1.35), 0.16, 0.08, 0.18),
                                   (self.r(0.30, -0.30), 0.30, 0.16, 0.25)):
                pp = clip(ellipse_pts(c_, rx * R, ry * R, 20), face.poly(8))
                if len(pp) > 2:
                    g.add(pp, hi, opacity=op)
            g.rim(face, 0.06 * R, self.rim, 0.85)
        g.ink(face, W_SIL * R / 46, self.ink)
        # ---- ear
        ex, ey, el = P["ear"]
        if self.no_ear:
            el = 0.0
        ear = None if self.no_ear else smooth([self.r(ex + 0.14, ey - el * 0.46), self.r(ex + 0.0, ey - el * 0.62), self.r(ex - 0.13, ey - el * 0.42),
                      self.r(ex - 0.16, ey + el * 0.02), self.r(ex - 0.10, ey + el * 0.42), self.r(ex + 0.01, ey + el * 0.60),
                      self.r(ex + 0.12, ey + el * 0.50)], True)
        if ear is not None:
            g.add(ear, self.skin)
            shade_in(g, ear, ellipse_pts(self.r(ex + 0.06, ey + 0.02), 0.12 * R, el * 0.44 * R, 20), self.skin_sh)
            g.ink(ear, W_IN * R / 46 * 1.2, self.ink)
            g.add(brush([self.r(ex + 0.03, ey - el * 0.40), self.r(ex - 0.08, ey - el * 0.12), self.r(ex - 0.05, ey + el * 0.24),
                         self.r(ex + 0.03, ey + el * 0.34)], 0.032 * R, "taper"), self.detail, opacity=0.9)
        # ---- nose: a tiny shadow hook on the far side + light on the bridge
        ny = P["nose_y"]
        if self.style in ("man", "woman", "youth_m"):
            g.add(brush([self.r(0.64, ny - 0.36), self.r(0.69, ny - 0.16), self.r(0.75, ny - 0.01)], 0.026 * R, "taper"),
                  self.detail, opacity=0.6)
        nose = smooth([self.r(0.70, ny - 0.10), self.r(0.765, ny + 0.0), (self.r(0.72, ny + 0.05)[0], self.r(0.72, ny + 0.05)[1], "s"),
                       self.r(0.735, ny + 0.0)], True)
        g.add(nose, self.skin_sh, opacity=0.9)
        g.add(brush([self.r(0.712, ny - 0.03), self.r(0.758, ny + 0.012), self.r(0.70, ny + 0.055)], 0.034 * R, "taper"),
              self.detail, opacity=0.95)
        # ---- blush
        if self.blush_op > 0:
            g.add(ellipse(self.r(P["eye_nx"] - 0.02, P["eye_y"] + P["eye_h"] * 0.80), 0.19 * R, 0.07 * R),
                  self.blush, opacity=self.blush_op * 0.75)
            g.add(ellipse(self.r(P["eye_fx"] + 0.05, P["eye_y"] + P["eye_h"] * 0.76), 0.11 * R, 0.06 * R),
                  self.blush, opacity=self.blush_op * 0.65)
            for i in range(3):
                x = P["eye_nx"] - 0.12 + i * 0.07
                y = P["eye_y"] + P["eye_h"] * 0.78
                g.add(brush([self.r(x + 0.03, y - 0.04), self.r(x, y + 0.03)], 0.016 * R, "taper"),
                      mix(self.blush, self.ink, 0.2), opacity=self.blush_op * 0.7)
        # ---- elder lines
        if self.elder:
            o = 0.6
            g.add(brush([self.r(0.52, ny + 0.08), self.r(0.44, ny + 0.22), self.r(0.36, ny + 0.32)], 0.03 * R,
                        "taper"), self.ink, opacity=o)
            g.add(brush([self.r(P["eye_nx"] - 0.30, P["eye_y"] - 0.02), self.r(P["eye_nx"] - 0.38, P["eye_y"] + 0.04)],
                        0.025 * R, "taper"), self.ink, opacity=o)
            g.add(brush([self.r(P["eye_nx"] - 0.30, P["eye_y"] + 0.08), self.r(P["eye_nx"] - 0.37, P["eye_y"] + 0.14)],
                        0.025 * R, "taper"), self.ink, opacity=o)
            g.add(brush([self.r(-0.05, -0.42), self.r(0.3, -0.45), self.r(0.6, -0.40)], 0.022 * R, "taper"),
                  self.ink, opacity=0.35)
            g.add(brush([self.r(0.0, -0.33), self.r(0.3, -0.36), self.r(0.55, -0.31)], 0.022 * R, "taper"),
                  self.ink, opacity=0.35)
        # ---- forehead marks
        fx = 0.30
        by = P["eye_y"] - P["brow"] * P["eye_h"]
        if self.tilak == "vaisnava":
            # U-shaped gopi-candana tilak with a red centre line, between the brows to the hairline
            col = "#fbe9b0"
            g.add(brush([self.r(fx - 0.05, by - 0.34), self.r(fx - 0.05, by - 0.04), self.r(fx + 0.005, by + 0.08)], 0.04 * R,
                        "flat", n=10), col, mix(col, self.ink, 0.5), 0.3)
            g.add(brush([self.r(fx + 0.06, by - 0.34), self.r(fx + 0.06, by - 0.04), self.r(fx + 0.005, by + 0.08)], 0.04 * R,
                        "flat", n=10), col, mix(col, self.ink, 0.5), 0.3)
            g.add(brush([self.r(fx + 0.005, by - 0.30), self.r(fx + 0.005, by - 0.04)], 0.03 * R, "taper"), "#d8404a")
        elif self.tilak == "dot":
            g.add(circle(self.r(fx, by - 0.02), 0.045 * R), "#20141a")
        elif self.tilak == "red":
            g.add(brush([self.r(fx, by - 0.38), self.r(fx, by + 0.02)], 0.05 * R, "taper"), "#d0242f")
        elif self.tilak == "ash":  # tripundra lines for sages / brahmanas
            for k in range(3):
                yy = by - 0.12 - 0.08 * k
                g.add(brush([self.r(fx - 0.22, yy + 0.02), self.r(fx + 0.0, yy), self.r(fx + 0.2, yy + 0.02)], 0.035 * R,
                            "taper"), "#f4f0e6", opacity=0.95)
            g.add(circle(self.r(fx, by - 0.2), 0.035 * R), "#d0242f")
        if self.bindi:
            g.add(circle(self.r(fx + 0.01, by - 0.04), 0.045 * R), self.bindi, self.ink, 0.3)
        if self.sindura:
            g.add(brush([self.r(0.12, -0.95), self.r(0.16, -0.62)], 0.06 * R, "taper"), "#d8202a")
        # nose ring
        if self.nose_ring:
            nc = self.r(0.71, ny + 0.07)
            pts = [add(nc, (math.cos(a) * 0.055 * R, math.sin(a) * 0.065 * R)) for a in
                   [math.radians(x) for x in range(-80, 260, 20)]]
            g.add(brush(pts, 0.022 * R, "flat", n=18), self.nose_ring, "#8a5a1e", 0.2)
            g.add(circle(add(nc, (0.0, 0.065 * R)), 0.022 * R), "#fbf4ea", "#8a5a1e", 0.25)
        if self.third_eye:
            te = self.r(0.30, by - 0.30)
            ev = smooth([(te[0], te[1] - 0.12 * R, "s"), (te[0] + 0.05 * R, te[1]), (te[0], te[1] + 0.12 * R, "s"), (te[0] - 0.05 * R, te[1])], True)
            g.add(ev, "#fff4e8", self.ink, 0.04 * R)
            g.add(ellipse(te, 0.02 * R, 0.06 * R), "#b8243a")
        if self.beak:
            bc = self.beak
            mask = smooth([self.r(-0.10, 0.62), self.r(0.20, 0.50), self.r(0.48, 0.44), self.r(0.66, 0.70), self.r(0.62, 1.05),
                           self.r(0.40, 1.24), self.r(0.10, 1.16), self.r(-0.16, 0.92)], True)
            mk = clip(mask.poly(8), face.poly(8))
            if len(mk) > 2:
                g.add(mk, vgrad((0, "#fffaf0"), (1, "#e8dcc4")))
                for i in range(6):
                    x0 = -0.05 + i * 0.11
                    g.add(brush([self.r(x0, 0.80 + 0.04 * (i % 2)), self.r(x0 + 0.04, 1.02)], 0.025 * R, "taper"), "#c8b898", opacity=0.8)
            up = smooth([self.r(0.40, 0.40), self.r(0.80, 0.36), self.r(1.20, 0.50), self.r(1.44, 0.80),
                         (self.r(1.36, 1.06)[0], self.r(1.36, 1.06)[1], "s"), self.r(1.22, 0.86), self.r(0.98, 0.80),
                         self.r(0.70, 0.86), self.r(0.44, 0.84)], True)
            lo = smooth([self.r(0.50, 0.84), self.r(1.12, 0.86), self.r(1.00, 1.02), self.r(0.56, 1.06)], True)
            g.add(lo, shade(bc, 0.8), self.ink, 0.035 * R)
            g.add(up, vgrad((0, light(bc, 0.35)), (0.6, bc), (1, shade(bc, 0.85))))
            shade_in(g, up, halfplane(self.r(1.5, 0.74), self.r(0.3, 0.80)), shade(bc, 0.8))
            g.add(brush([self.r(0.55, 0.44), self.r(1.0, 0.48), self.r(1.30, 0.70)], 0.045 * R, "taper"), "#fffbe0", opacity=0.85)
            g.ink(up, W_SIL * R / 46, self.ink)
            g.add(ellipse(self.r(0.80, 0.52), 0.05 * R, 0.025 * R, 0.3), self.ink)
        if self.snout:
            sc = self.snout
            sn = smooth([self.r(0.30, 0.52), self.r(0.70, 0.46), self.r(1.12, 0.60), self.r(1.18, 0.86), self.r(0.96, 1.10),
                         self.r(0.50, 1.12), self.r(0.22, 0.90)], True)
            g.add(sn, sc)
            shade_in(g, sn, halfplane(self.r(1.4, 0.95), self.r(0.0, 1.05)), shade(sc))
            g.ink(sn, W_SIL * R / 46, self.ink)
            tip = clip(ellipse_pts(self.r(1.02, 0.80), 0.24 * R, 0.30 * R, 20), sn.poly(8))
            if len(tip) > 2:
                g.add(tip, "#d8ccbc", opacity=0.75)
            g.add(ellipse(self.r(1.08, 0.66), 0.13 * R, 0.09 * R), "#2a1e1e", self.ink, 0.5)
            g.add(ellipse(self.r(1.05, 0.63), 0.04 * R, 0.025 * R), "#ffffff", opacity=0.6)
            g.add(brush([self.r(1.06, 0.76), self.r(1.0, 0.92), self.r(0.78, 0.98)], 0.04 * R, "taper"), self.ink)
        # beard / moustache in the head part (moves with jaw)
        if self.beard:
            self._beard(g)
        if self.moustache:
            self._moustache(g)
        return g

    def _beard(self, g):
        col, kind = self.beard
        R = self.R
        P = self.P
        cx, cy = P["chin"]
        if kind == "long":
            pts = [self.r(-0.36, 0.55), self.r(-0.05, 0.92), self.r(0.45, P["mouth"][1] + 0.08),
                   self.r(0.82, 0.80), self.r(0.84, 1.22), self.r(0.70, 1.62), self.r(0.42, 1.86), self.r(0.12, 1.78),
                   self.r(-0.12, 1.50), self.r(-0.28, 1.05)]
        elif kind == "short":
            pts = [self.r(-0.40, 0.55), self.r(-0.05, 0.92), self.r(0.45, P["mouth"][1] + 0.10),
                   self.r(0.84, 0.78), self.r(0.72, 1.18), self.r(0.48, 1.48), self.r(0.20, 1.50), self.r(-0.25, 1.15)]
        else:  # jaw stubble / fierce beard
            pts = [self.r(-0.40, 0.55), self.r(-0.05, 0.95), self.r(0.45, P["mouth"][1] + 0.12),
                   self.r(0.84, 0.80), self.r(0.78, 1.25), (self.r(0.5, 1.7)[0], self.r(0.5, 1.7)[1], "s"),
                   self.r(0.25, 1.48), (self.r(0.05, 1.62)[0], self.r(0.05, 1.62)[1], "s"), self.r(-0.2, 1.2)]
        b = smooth(pts, True)
        g.add(b, vgrad((0, col), (1, mix(col, shade(col), 0.5))))
        shade_in(g, b, ellipse_pts(self.r(1.05, 1.5), 0.55 * R, 0.9 * R, 24), mix(col, shade(col), 0.8))
        g.ink(b, W_IN * R / 46 * 1.1, mix(col, self.ink, 0.6))
        for i in range(6):
            x = -0.20 + i * 0.15
            g.add(brush([self.r(x, 1.0 + 0.05 * (i % 2)), self.r(x + 0.06, 1.30 + 0.12 * (i % 3))], 0.022 * R, "taper"),
                  mix(col, self.ink, 0.45), opacity=0.7)

    def _moustache(self, g):
        col = self.moustache
        R = self.R
        mx, my = self.P["mouth"]
        oc = mix(col, self.ink, 0.45)
        for pts, w in (([self.r(mx + 0.06, my - 0.10), self.r(mx - 0.10, my - 0.09), self.r(mx - 0.24, my - 0.02),
                         self.r(mx - 0.30, my + 0.08)], 0.075),
                       ([self.r(mx + 0.06, my - 0.10), self.r(mx + 0.14, my - 0.08), self.r(mx + 0.19, my + 0.0)], 0.06)):
            g.add(brush(pts, w * R, lambda t: (1 - t) ** 0.9 * min(1, t * 5 + 0.5), n=14), col, oc, 0.45 * R / 46)

    # ------------------------------------------------------------- eyes
    def _eye(self, g, state, far):
        R = self.R
        P = self.P
        s = self.eye_scale
        w = P["eye_w"] * R * s
        h = P["eye_h"] * R * s
        if far:
            c = self.r(P["eye_fx"], P["eye_y"])
            sx = -0.68
        else:
            c = self.r(P["eye_nx"], P["eye_y"])
            sx = 1.0
        lash = P["lash"]
        girl = P["girl"]
        ink = self.lash_col
        fierce = self.fierce
        lotus = self.eye_shape == "lotus"
        elder = self.elder

        def E(x, y):  # eye-local (outer corner toward -x) -> head-local
            return (c[0] + x * w * sx, c[1] + y * h)

        lw = 0.10 * R * lash * s * (1.0 if girl else 0.92)
        # outer corner reaches toward the temple: almond / lotus-petal
        ox = -0.62 if not lotus else -0.70
        O = (ox, -0.02)
        I = (0.50, -0.04 if not fierce else 0.06)
        if state in ("closed", "happy"):
            if state == "closed":
                pts = [E(ox - 0.04, -0.02), E(-0.30, 0.26), E(0.10, 0.30), E(0.48, 0.06)]
                g.add(brush(pts, lw * 0.85, "lash", n=20), ink)
                g.add(brush([E(ox - 0.02, -0.02), E(ox - 0.16, -0.14)], lw * 0.5, "head", n=6), ink)
                for t in ((-0.42, 0.20), (-0.24, 0.27)) if (girl or lotus) else ():
                    g.add(brush([E(*t), E(t[0] - 0.10, t[1] + 0.20)], lw * 0.3, "head", n=6), ink)
            else:
                pts = [E(ox + 0.06, 0.18), E(-0.26, -0.12), E(0.12, -0.14), E(0.46, 0.10)]
                g.add(brush(pts, lw * 0.95, "taper", n=20), ink)
                g.add(brush([E(ox + 0.08, 0.14), E(ox - 0.10, 0.02)], lw * 0.45, "head", n=6), ink)
            return
        top = {"open": [(-0.44, -0.36), (-0.12, -0.56), (0.22, -0.48)],
               "wide": [(-0.44, -0.46), (-0.14, -0.66), (0.20, -0.60)],
               "half": [(-0.44, -0.08), (-0.14, -0.14), (0.20, -0.12)]}[state]
        if fierce and state != "wide":
            top = [(top[0][0], top[0][1] + 0.12), (top[1][0], top[1][1] + 0.20), (top[2][0], top[2][1] + 0.24)]
        if elder and state == "open":
            top = [(x, y + 0.08) for x, y in top]
        if self.calm and state == "open":
            top = [(x, y + 0.16) for x, y in top]
        low = [(0.34, 0.34), (0.04, 0.46), (-0.30, 0.38), (-0.50, 0.18)]
        if state == "wide":
            low = [(0.34, 0.42), (0.04, 0.54), (-0.30, 0.46), (-0.50, 0.24)]
        pts = [O + ("s",)] + top + [I + ("s",)] + low
        sclera = smooth([E(p[0], p[1]) + p[2:] for p in pts], True)
        g.add(sclera, vgrad((0, "#e9e2ea"), (0.45, "#fffbf6"), (1, "#fffbf6")))
        spoly = sclera.poly(10)
        # iris
        ic = add(c, (self.gaze * w * (1 if sx > 0 else 0.6), 0.05 * h))
        k_i = (0.82 if state == "wide" else 1.0) * (0.85 if fierce else 1)
        irx = P["iris"] * w * abs(sx) * k_i
        iry = 0.56 * h * k_i
        ip = clip(ellipse_pts(ic, irx, iry, 44), spoly)
        i0, i1, i2 = self.iris
        if len(ip) > 2:
            g.add(ip, vgrad((0, i0), (0.38, i0), (0.62, i1), (1, i2)))
            # radial fibres (soft, lighter)
            for j in range(7):
                an = math.radians(30 + j * 20)
                a0 = add(ic, (math.cos(an) * irx * 0.45, math.sin(an) * iry * 0.45))
                a1 = add(ic, (math.cos(an) * irx * 0.86, math.sin(an) * iry * 0.86))
                g.add(brush([a0, a1], 0.018 * R, "taper", n=5), light(i2, 0.3), opacity=0.45)
            # ring
            g.ink(polyline(ip, True), 0.035 * R * s, mix(i0, ink, 0.5), opacity=0.9, weight=0)
            # pupil
            pp = clip(ellipse_pts(add(ic, (0, -0.04 * h)), irx * 0.42, iry * 0.46, 28), spoly)
            if len(pp) > 2:
                g.add(pp, mix(i0, "#000000", 0.45))
            # lower glow crescent
            glow = clip(clip(ellipse_pts(add(ic, (0, 0.22 * iry)), irx * 0.78, iry * 0.70, 28), spoly),
                        halfplane(add(ic, (10, 0.18 * iry)), add(ic, (-10, 0.18 * iry))))
            if len(glow) > 2:
                g.add(glow, light(i2, 0.25), opacity=0.6)
        # upper-lid shadow across the eye
        off = 0.25 * h if state == "half" else 0.0
        band = clip(spoly, halfplane(add(c, (-10, -0.14 * h + off)), add(c, (10, -0.14 * h + off))))
        if len(band) > 2:
            g.add(band, mix(i0, "#7a5a8a", 0.4), opacity=0.32)
        # catch-lights (light from upper-left)
        g.add(ellipse(add(ic, (-0.30 * irx, -0.36 * iry)), 0.26 * irx + 0.01 * R, 0.20 * iry, -0.5), "#ffffff")
        g.add(circle(add(ic, (0.42 * irx, 0.36 * iry)), 0.10 * min(irx, iry) + 0.012 * R), "#ffffff", opacity=0.95)
        g.add(circle(add(ic, (0.10 * irx, -0.08 * iry)), 0.05 * min(irx, iry) + 0.006 * R), "#ffffff", opacity=0.7)
        # upper lash line: heavy, tapering toward the inner corner, wing toward the temple
        lid = [E(ox - 0.02, 0.0)] + [E(*p) for p in top] + [E(I[0], I[1])]
        g.add(brush(lid, lw, lambda t: (0.62 + 0.38 * math.sin(math.pi * min(1, t * 1.6))) * (1 - 0.6 * t) * min(1, (1 - t) * 9 + 0.12) * min(1, t * 9 + 0.5),
                    n=28), ink)
        wing_y = -0.16 if (girl or lotus) else -0.08
        g.add(brush([E(-0.40, top[0][1] * 0.5 - 0.02), E(ox - 0.02, -0.02), E(ox - 0.16, wing_y)], lw * 0.62, "head", n=10), ink)
        if girl or lotus:
            for (x0, y0), (x1, y1) in (((-0.48, -0.26), (-0.64, -0.42)), ((-0.30, -0.40), (-0.40, -0.60))):
                if state == "half":
                    y0 += 0.26
                    y1 += 0.26
                g.add(brush([E(x0, y0), E(x1, y1)], lw * 0.34, "head", n=6), ink)
        # kajal along the lower lid (outer half) meeting the wing
        g.add(brush([E(ox - 0.06, -0.02), E(-0.44, 0.24), E(-0.12, 0.44), E(0.10, 0.46)], lw * (0.34 if (girl or lotus) else 0.24),
                    lambda t: (1 - t) ** 0.7 * min(1, t * 6 + 0.3), n=16), ink, opacity=0.85)
        g.add(brush([E(0.30, 0.36), E(0.46, 0.10)], lw * 0.14, "taper", n=6), ink, opacity=0.35)
        # crease (mid-tone, not ink)
        if state != "half":
            dy = 0.0 if state == "open" else -0.14
            cr = [(-0.40, -0.58 + dy), (-0.08, -0.74 + dy), (0.24, -0.66 + dy)]
            g.add(brush([E(*p) for p in cr], lw * 0.22, "taper", n=10), self.detail, opacity=0.8)
        if elder:
            g.add(brush([E(-0.30, 0.64), E(0.0, 0.72), E(0.28, 0.60)], lw * 0.18, "taper", n=8), self.detail, opacity=0.8)
        if not girl and P["age"] >= 2 and state == "open":
            g.add(brush([E(-0.50, -0.80), E(-0.10, -0.96), E(0.30, -0.86)], lw * 0.5, "taper", n=10), self.skin_sh, opacity=0.6)

    def eyes(self, state="open"):
        g = Group()
        self._eye(g, state, far=True)
        self._eye(g, state, far=False)
        return g

    # ------------------------------------------------------------- brows
    def brows(self, state="neutral"):
        g = Group()
        R = self.R
        P = self.P
        h = P["eye_h"] * R * self.eye_scale
        w = P["eye_w"] * R * self.eye_scale
        bw = 0.042 * R * (1.0 if P["girl"] else (1.25 if P["age"] < 2 else 1.55))
        if self.elder:
            bw *= 1.3
        col = self.brow_col
        lift = {"neutral": 0.0, "worried": 0.0, "raised": 0.22, "angry": -0.05}[state]
        for far in (False, True):
            if far:
                c = self.r(P["eye_fx"], P["eye_y"])
                sx = -0.68
            else:
                c = self.r(P["eye_nx"], P["eye_y"])
                sx = 1.0
            base = -P["brow"] - lift
            # points from outer (temple) to inner (nose): graceful arch
            if state == "worried":
                ys = (base + 0.10, base - 0.06, base - 0.18, base - 0.26)
            elif state == "angry":
                ys = (base - 0.14, base - 0.08, base + 0.08, base + 0.28)
            elif state == "raised":
                ys = (base + 0.14, base - 0.14, base - 0.14, base - 0.02)
            else:
                ys = (base + 0.16, base - 0.06, base - 0.10, base + 0.0)
            if self.fierce and state == "neutral":
                ys = (base - 0.10, base - 0.04, base + 0.10, base + 0.24)
            xs = (-0.62, -0.28, 0.08, 0.42)
            pts = [(c[0] + x * w * sx, c[1] + y * h) for x, y in zip(xs, ys)]
            g.add(brush(pts, bw * (0.85 if far else 1.0),
                        lambda t: (0.25 + 0.75 * t ** 0.6) * min(1, (1 - t) * 6 + 0.35), n=16), col)
        return g

    # ------------------------------------------------------------- mouth
    def mouth(self, state="smile"):
        g = Group()
        R = self.R
        mx, my = self.P["mouth"]
        m = self.r(mx, my)
        line = self.lip_line
        lw = 0.040 * R
        lipc = self.lips
        W = 0.15 if self.P["age"] >= 2 else 0.13
        fem = self.P["girl"]

        def M(x, y):
            return (m[0] + x * R, m[1] + y * R)

        def lower_lip(y0=0.05, wl=0.07, op=0.75):
            lp = smooth([M(-wl, y0), M(-0.01, y0 - 0.01), M(wl * 0.75, y0 - 0.005), M(wl * 0.5, y0 + 0.035), M(-0.01, y0 + 0.05),
                         M(-wl * 0.7, y0 + 0.035)], True)
            g.add(lp, lipc, opacity=op)
            g.add(ellipse(M(-0.02, y0 + 0.018), 0.022 * R, 0.009 * R), "#ffffff", opacity=0.35)

        if not fem and state in ("smile", "grin"):
            g.add(brush([M(-W - 0.05, -0.07), M(-W - 0.06, -0.01)], lw * 0.5, "taper", n=5), self.detail, opacity=0.7)
            if self.P["age"] >= 2:
                g.add(brush([M(-W - 0.02, -0.26), M(-W - 0.10, -0.12), M(-W - 0.08, -0.02)], lw * 0.45, "taper", n=8),
                      self.detail, opacity=0.5)
        if state == "smile":
            lower_lip(0.045, 0.065, 0.7 if fem else 0.45)
            g.add(brush([M(-W, -0.025), M(-0.06, 0.02), M(0.0, 0.03), M(W * 0.62, -0.015)], lw, "taper", n=16), line)
            g.add(brush([M(-W - 0.025, -0.045), M(-W + 0.005, -0.018)], lw * 0.55, "taper", n=5), line, opacity=0.7)
        elif state == "neutral":
            lower_lip(0.04, 0.06, 0.6 if fem else 0.4)
            g.add(brush([M(-W * 0.8, 0.0), M(-0.01, 0.012), M(W * 0.5, -0.004)], lw * 0.9, "taper"), line)
        elif state == "sad":
            lower_lip(0.05, 0.055, 0.5 if fem else 0.3)
            g.add(brush([M(-W * 0.8, 0.035), M(-0.02, -0.012), M(W * 0.5, 0.03)], lw * 0.9, "taper"), line)
        if self.fangs and state in ("smile", "neutral", "sad"):
            for x in (-W * 0.75, W * 0.35):
                g.add(smooth([M(x - 0.025, 0.0), M(x + 0.025, 0.0), (M(x, 0.07)[0], M(x, 0.07)[1], "s")], True), "#fffaf0", line, 0.5)
        if state in ("open", "grin", "o"):
            if state == "open":
                outer = [M(-W * 0.9, -0.025), M(-0.02, -0.005), M(W * 0.55, -0.025), M(W * 0.4, 0.06),
                         M(-0.02, 0.115), M(-W * 0.6, 0.07)]
            elif state == "grin":
                outer = [M(-W * 1.15, -0.04), M(-0.02, -0.01), M(W * 0.75, -0.04), M(W * 0.55, 0.06),
                         M(-0.02, 0.12), M(-W * 0.8, 0.06)]
            else:
                outer = [M(-0.05, -0.03), M(0.03, -0.035), M(0.055, 0.03), M(0.01, 0.085), M(-0.06, 0.04)]
            mp = smooth(outer, True)
            g.add(mp, "#8a3a44")
            shade_in(g, mp, ellipse_pts(M(-0.01, 0.13), 0.10 * R, 0.07 * R, 24), "#e88a92")
            if state == "grin":
                shade_in(g, mp, halfplane(M(-1, 0.015), M(1, 0.015)), "#fffaf3")
            g.ink(mp, lw * 0.6, line, weight=0)
        return g


def layer_sets(face):
    eyes = {k: face.eyes(k) for k in ("open", "half", "closed", "wide", "happy")}
    mouth = {k: face.mouth(k) for k in ("smile", "open", "o", "neutral", "sad", "grin")}
    brows = {k: face.brows(k) for k in ("neutral", "worried", "raised", "angry")}
    return dict(eyes=eyes, mouth=mouth, brows=brows)
