class_name Placeholder
extends RefCounted
## Simple stand-in rig used when a character's illustrated art is missing, so
## every script still runs. Same part names and conventions as docs/ART_SPEC.md.

const INK := "#2e1d1a"

const LOOKS := {
	"krsna": ["#3d5a96", "#f2c230", "#1b1410"], "balarama": ["#f3eee6", "#3b5fa8", "#2a1d1a"],
	"yasoda": ["#d9a27a", "#c0392b", "#1b1410"], "nanda": ["#d0956c", "#e8e2d0", "#eeeeee"],
}


static func rig(id: String) -> Dictionary:
	var look: Array = LOOKS.get(id, ["#d29a72", _hash_color(id), "#2a1d1a"])
	var skin: String = look[0]
	var cloth: String = look[1]
	var hair: String = look[2]
	if id in ["cow", "calf", "cow_brown", "surabhi", "vatsasura", "dhenuka", "arista", "kesi", "kuvalayapida"]:
		return _quadruped(id, skin if id != "cow" else "#f4efe6")
	var h := 430.0
	var parts := [
		_p("lower", "", [0, -200], [40, 6], 0, _rect(80, 130, cloth, 18)),
		_p("leg_b", "lower", [-8, 40], [14, 6], -1, _rect(28, 170, skin, 12)),
		_p("leg_f", "lower", [10, 40], [14, 6], 1, _rect(28, 170, skin, 12)),
		_p("torso", "lower", [0, 6], [42, 120], 2, _rect(84, 126, skin, 26)),
		_p("arm_b_up", "torso", [-26, -104], [13, 8], -2, _rect(26, 80, skin, 13)),
		_p("arm_b_lo", "arm_b_up", [0, 68], [12, 6], -3, _rect(24, 80, skin, 12)),
		_p("head", "torso", [4, -118], [62, 120], 4, _circle(62, skin)),
		_p("hair_back", "head", [0, 0], [62, 120], -4, _circle(66, hair)),
		_p("hair_front", "head", [0, 0], [62, 120], 6, _cap(124, hair)),
		_p("arm_f_up", "torso", [26, -104], [13, 8], 7, _rect(26, 80, skin, 13)),
		_p("arm_f_lo", "arm_f_up", [0, 68], [12, 6], 8, _rect(24, 80, skin, 12)),
	]
	var eyes := {}
	for k in ["open", "half", "closed", "wide", "happy"]:
		eyes[k] = _eyes(k)
	var mouth := {}
	for k in ["smile", "open", "o", "neutral", "sad", "grin"]:
		mouth[k] = _mouth(k)
	return {"id": id, "name": id.capitalize(), "kind": "biped", "height": h, "parts": parts,
		"layers": {"eyes": eyes, "mouth": mouth, "brows": {}}, "placeholder": true}


static func _quadruped(id: String, col: String) -> Dictionary:
	var parts := [
		_p("body", "", [0, -150], [130, 60], 0, _ellipse(130, 60, col)),
		_p("leg_fb", "body", [70, 30], [12, 6], -1, _rect(24, 120, col, 10)),
		_p("leg_bb", "body", [-80, 30], [12, 6], -1, _rect(24, 120, col, 10)),
		_p("leg_ff", "body", [90, 30], [12, 6], 1, _rect(24, 120, col, 10)),
		_p("leg_bf", "body", [-60, 30], [12, 6], 1, _rect(24, 120, col, 10)),
		_p("head", "body", [120, -40], [20, 50], 2, _ellipse(50, 40, col)),
		_p("tail", "body", [-125, -30], [6, 6], -2, _rect(12, 90, col, 6)),
	]
	return {"id": id, "name": id.capitalize(), "kind": "quadruped", "height": 300, "parts": parts, "layers": {}, "placeholder": true}


static func _p(name: String, parent: String, pos: Array, pivot: Array, z: int, svg: String) -> Dictionary:
	return {"name": name, "parent": parent, "pos": pos, "pivot": pivot, "z": z, "svg": svg}


static func _svg(w: float, h: float, body: String) -> String:
	return '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>' % [w, h, w, h, body]


static func _rect(w: float, h: float, col: String, r: float) -> String:
	return _svg(w + 8, h + 8, '<rect x="4" y="4" width="%d" height="%d" rx="%d" fill="%s" stroke="%s" stroke-width="4"/>' % [w, h, r, col, INK])


static func _circle(r: float, col: String) -> String:
	return _svg(r * 2 + 8, r * 2 + 8, '<circle cx="%d" cy="%d" r="%d" fill="%s" stroke="%s" stroke-width="4"/>' % [r + 4, r + 4, r, col, INK])


static func _ellipse(rx: float, ry: float, col: String) -> String:
	return _svg(rx * 2 + 8, ry * 2 + 8, '<ellipse cx="%d" cy="%d" rx="%d" ry="%d" fill="%s" stroke="%s" stroke-width="4"/>' % [rx + 4, ry + 4, rx, ry, col, INK])


static func _cap(w: float, col: String) -> String:
	return _svg(w + 8, w + 8, '<path d="M4 %d A %d %d 0 0 1 %d %d Z" fill="%s" stroke="%s" stroke-width="4"/>' % [w * 0.45, w * 0.5, w * 0.5, w + 4, w * 0.45, col, INK])


static func _eyes(kind: String) -> String:
	var body := ""
	for x in [70, 100]:
		match kind:
			"closed", "happy":
				body += '<path d="M%d 66 q8 %d 16 0" fill="none" stroke="%s" stroke-width="4"/>' % [x - 8, 6 if kind == "closed" else -6, INK]
			"half":
				body += '<ellipse cx="%d" cy="68" rx="7" ry="4" fill="%s"/>' % [x, INK]
			_:
				body += '<ellipse cx="%d" cy="66" rx="7" ry="%d" fill="%s"/><circle cx="%d" cy="62" r="2.5" fill="#fff"/>' % [x, 11 if kind == "wide" else 9, INK, x + 2]
	return _svg(132, 132, body)


static func _mouth(kind: String) -> String:
	var d := {"smile": "M78 92 q8 7 16 0", "grin": "M76 90 q10 12 20 0 z", "open": "M80 90 q6 10 12 0 z", "o": "M86 92 m-4 0 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0",
		"neutral": "M79 93 h14", "sad": "M78 96 q8 -6 16 0"}
	return _svg(132, 132, '<path d="%s" fill="%s" stroke="%s" stroke-width="3"/>' % [d.get(kind, d.smile), "#a33" if kind in ["open", "o", "grin"] else "none", INK])


static func _hash_color(s: String) -> String:
	var h := float(abs(s.hash()) % 360) / 360.0
	return "#" + Color.from_hsv(h, 0.55, 0.8).to_html(false)
