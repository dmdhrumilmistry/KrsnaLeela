"""Character container: parts in character space -> JSON per docs/ART_SPEC.md."""
import json
import math
from geom import Group, emit_svg, union_bbox, sub, PREC

PAD = 6


class Character:
    def __init__(self, cid, name, kind="biped", palette_slots=False):
        self.id = cid
        self.name = name
        self.kind = kind
        self.palette_slots = palette_slots
        self.parts = {}
        self.order = []
        self.layers = {}
        self.extra = {}
        self.precision = 1   # decimals in SVG coordinates (0 for giant creatures)

    def part(self, name, parent, joint, z):
        if name in self.parts:
            return self.parts[name]["g"]
        g = Group()
        self.parts[name] = dict(parent=parent, joint=tuple(joint), z=z, g=g)
        self.order.append(name)
        return g

    def g(self, name):
        return self.parts[name]["g"]

    def joint(self, name):
        return self.parts[name]["joint"]

    def set_layers(self, layers):
        self.layers = layers

    def build(self):
        PREC[0] = self.precision
        try:
            return self._build()
        finally:
            PREC[0] = 1

    def _build(self):
        out_parts = []
        tops = []
        for name in self.order:
            P = self.parts[name]
            g = P["g"]
            bb = g.bbox()
            if bb is None:
                continue
            if name == "head" and self.layers:
                bbs = [bb] + [lg.bbox() for st in self.layers.values() for lg in st.values()]
                bb = union_bbox(bbs)
            x0 = math.floor(bb[0] - PAD)
            y0 = math.floor(bb[1] - PAD)
            W = math.ceil(bb[2] + PAD) - x0
            H = math.ceil(bb[3] + PAD) - y0
            jx, jy = P["joint"]
            if P["parent"]:
                px, py = self.parts[P["parent"]]["joint"]
                pos = [round(jx - px, 2), round(jy - py, 2)]
            else:
                pos = [round(jx, 2), round(jy, 2)]
            d = dict(name=name, parent=P["parent"], pos=pos, pivot=[round(jx - x0, 2), round(jy - y0, 2)], z=P["z"],
                     svg=emit_svg(g, x0, y0, W, H))
            out_parts.append(d)
            P["canvas"] = (x0, y0, W, H)
            tops.append(bb[1])
        layers = {}
        if self.layers:
            x0, y0, W, H = self.parts["head"]["canvas"]
            for set_name, states in self.layers.items():
                layers[set_name] = {k: emit_svg(v, x0, y0, W, H) for k, v in states.items()}
        height = round(-min(tops) if tops else 0)
        doc = dict(id=self.id, name=self.name, kind=self.kind, height=height, parts=out_parts)
        if layers:
            doc["layers"] = layers
        doc["palette_slots"] = self.palette_slots
        doc.update(self.extra)
        return doc

    def write(self, path):
        doc = self.build()
        s = json.dumps(doc, ensure_ascii=False, separators=(",", ":"))
        with open(path, "w", encoding="utf-8") as f:
            f.write(s)
        return len(s.encode("utf-8"))
