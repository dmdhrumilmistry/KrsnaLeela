extends SceneTree
## Rasterises every character JSON (assets/art/characters/*.json) and composes
## preview PNGs without a rendering server.
##
##   godot --headless --path . --script res://tools/preview_characters.gd
##   godot --headless --path . --script res://tools/preview_characters.gd -- --posed
##   godot --headless --path . --script res://tools/preview_characters.gd -- krsna yasoda
##
## Writes build/preview/<id>.png, <id>_bust.png (key characters, scale 3),
## <id>_posed.png (with --posed: two walk-extreme poses that rotate the arms
## ±50° and legs ±25° to check joint coverage) and the contact sheet _sheet.png.

const CHAR_DIR := "res://assets/art/characters"
const OUT_DIR := "res://build/preview"
const BG := Color(0.94, 0.91, 0.84)
const BUST_IDS := ["krsna", "krsna_baby", "balarama", "yasoda", "nanda", "rohini", "sridama", "subala", "stoka",
	"gopi_a", "gopi_b", "gopi_c", "gopi_elder", "gopa_elder", "player_gopa", "player_gopi", "krsna_prince",
	"rukmini", "putana", "uddhava", "narada", "kamsa", "brahma", "indra"]

var posed := false
var all_busts := false
var face_only := false
var big_full := false
var errors := 0


func _init() -> void:
	var ids: Array = []
	for a in OS.get_cmdline_user_args():
		if a == "--posed":
			posed = true
		elif a == "--busts":
			all_busts = true
		elif a == "--face":
			face_only = true
		elif a == "--x3":
			big_full = true
		else:
			ids.append(a)
	var out_abs := ProjectSettings.globalize_path(OUT_DIR)
	DirAccess.make_dir_recursive_absolute(out_abs)
	var files := DirAccess.get_files_at(CHAR_DIR)
	var all_ids: Array = []
	for f in files:
		if f.ends_with(".json"):
			all_ids.append(f.get_basename())
	all_ids.sort()
	var only_some := not ids.is_empty()
	if not only_some:
		ids = all_ids
	var thumbs: Array = []
	for id in ids:
		var data = _load(id)
		if data == null:
			continue
		var img := _compose(data, 1.0, {})
		_save(img, out_abs.path_join(id + ".png"))
		thumbs.append(img)
		if all_busts or BUST_IDS.has(id):
			var big := _compose(data, 3.0, {}, true)
			_save(big, out_abs.path_join(id + "_bust.png"))
		if big_full:
			_save(_compose(data, 3.0, {}), out_abs.path_join(id + "_x3.png"))
		if face_only:
			var fimg := _compose(data, 5.0, {}, true)
			var hh := fimg.get_height()
			_save(fimg.get_region(Rect2i(0, 0, fimg.get_width(), int(hh * 0.62))), out_abs.path_join(id + "_face.png"))
		if posed:
			var a := _compose(data, 1.0, _pose(data, 1.0))
			var b := _compose(data, 1.0, _pose(data, -1.0))
			_save(_side_by_side([a, b]), out_abs.path_join(id + "_posed.png"))
		print("preview ", id)
	if not only_some:
		_save(_sheet(thumbs, ids), out_abs.path_join("_sheet.png"))
	else:
		_save(_sheet(thumbs, ids), out_abs.path_join("_subset.png"))
	print("done; svg errors: ", errors)
	quit()


func _load(id: String):
	var path := CHAR_DIR.path_join(id + ".json")
	var txt := FileAccess.get_file_as_string(path)
	var data = JSON.parse_string(txt)
	if typeof(data) != TYPE_DICTIONARY:
		push_error("bad json: " + path)
		errors += 1
		return null
	return data


func _save(img: Image, path: String) -> void:
	var err := img.save_png(path)
	if err != OK:
		push_error("could not save " + path)


func _pose(data: Dictionary, s: float) -> Dictionary:
	var p := {}
	if data.get("kind", "biped") == "biped":
		p = {"arm_f_up": -50.0 * s, "arm_f_lo": -50.0 * s, "arm_b_up": 50.0 * s, "arm_b_lo": 50.0 * s,
			"leg_f": -25.0 * s, "leg_b": 25.0 * s, "head": 8.0 * s, "prop": 20.0 * s}
	elif data.get("kind") == "quadruped":
		p = {"leg_ff": -25.0 * s, "leg_bb": -25.0 * s, "leg_fb": 25.0 * s, "leg_bf": 25.0 * s, "head": 15.0 * s, "tail": 30.0 * s}
	else:
		for part in data["parts"]:
			var n: String = part["name"]
			if n == "head" or n == "jaw" or n.begins_with("tail") or n.begins_with("wing_") or n.begins_with("arm_") or n.begins_with("leg_"):
				p[n] = 20.0 * s
	return p


func _raster(svg: String, scale: float) -> Image:
	var img := Image.new()
	var err := img.load_svg_from_string(svg, scale)
	if err != OK:
		errors += 1
		push_error("svg raster failed")
		img = Image.create(2, 2, false, Image.FORMAT_RGBA8)
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	return img


## Compose the figure.  angles: part name -> degrees.  Returns an image with a margin.
func _compose(data: Dictionary, scale: float, angles: Dictionary, bust := false) -> Image:
	var parts: Array = data["parts"]
	var by_name := {}
	for p in parts:
		by_name[p["name"]] = p
	# global transforms
	var xf := {}
	for p in parts:
		_global_xf(p, by_name, xf, scale, angles)
	# draw list (parts + head layers)
	var items: Array = []
	var idx := 0
	for p in parts:
		var im := _raster(p["svg"], scale)
		items.append({"img": im, "pivot": Vector2(p["pivot"][0], p["pivot"][1]) * scale, "xf": xf[p["name"]], "z": float(p["z"]), "i": idx, "name": p["name"]})
		idx += 1
		if p["name"] == "head" and data.has("layers"):
			var L: Dictionary = data["layers"]
			var picks := {"brows": "neutral", "eyes": "open", "mouth": "smile"}
			var lz := 4.5
			for set_name in ["eyes", "brows", "mouth"]:
				if L.has(set_name):
					var st: Dictionary = L[set_name]
					var key: String = picks[set_name]
					if not st.has(key):
						key = st.keys()[0]
					var li := _raster(st[key], scale)
					items.append({"img": li, "pivot": Vector2(p["pivot"][0], p["pivot"][1]) * scale, "xf": xf["head"], "z": lz, "i": idx, "name": set_name})
					idx += 1
					lz += 0.01
	items.sort_custom(func(a, b): return a["z"] < b["z"] if a["z"] != b["z"] else a["i"] < b["i"])
	# bounds
	var mn := Vector2(INF, INF)
	var mx := Vector2(-INF, -INF)
	for it in items:
		var im: Image = it["img"]
		var t: Transform2D = it["xf"]
		var pv: Vector2 = it["pivot"]
		for c in [Vector2.ZERO, Vector2(im.get_width(), 0), Vector2(0, im.get_height()), Vector2(im.get_width(), im.get_height())]:
			var g: Vector2 = t * (c - pv)
			mn = mn.min(g)
			mx = mx.max(g)
	var margin := 12.0 * scale
	mn -= Vector2(margin, margin)
	mx += Vector2(margin, margin)
	var W := int(ceil(mx.x - mn.x))
	var Hh := int(ceil(mx.y - mn.y))
	var canvas := Image.create(W, Hh, false, Image.FORMAT_RGBA8)
	canvas.fill(BG)
	# ground line at y = 0
	var gy := int(-mn.y)
	if gy >= 0 and gy < Hh:
		canvas.fill_rect(Rect2i(0, gy, W, max(1, int(scale))), Color(0.75, 0.68, 0.55))
	for it in items:
		var im: Image = it["img"]
		var t: Transform2D = it["xf"]
		var pv: Vector2 = it["pivot"]
		var ang := t.get_rotation()
		if absf(ang) < 0.001:
			var dst := t.origin - pv - mn
			canvas.blend_rect(im, Rect2i(0, 0, im.get_width(), im.get_height()), Vector2i(roundi(dst.x), roundi(dst.y)))
		else:
			_blend_rotated(canvas, im, t, pv, mn)
	if bust:
		return _bust_crop(canvas, items, mn, scale)
	return canvas


func _global_xf(p: Dictionary, by_name: Dictionary, xf: Dictionary, scale: float, angles: Dictionary) -> Transform2D:
	var n: String = p["name"]
	if xf.has(n):
		return xf[n]
	var local := Transform2D(deg_to_rad(angles.get(n, 0.0)), Vector2(p["pos"][0], p["pos"][1]) * scale)
	var g := local
	var par: String = p.get("parent", "")
	if par != "" and by_name.has(par):
		g = _global_xf(by_name[par], by_name, xf, scale, angles) * local
	xf[n] = g
	return g


func _blend_rotated(canvas: Image, im: Image, t: Transform2D, pv: Vector2, mn: Vector2) -> void:
	var w := im.get_width()
	var h := im.get_height()
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for c in [Vector2.ZERO, Vector2(w, 0), Vector2(0, h), Vector2(w, h)]:
		var g: Vector2 = t * (c - pv) - mn
		lo = lo.min(g)
		hi = hi.max(g)
	var inv := t.affine_inverse()
	var x0 := maxi(0, int(floor(lo.x)))
	var y0 := maxi(0, int(floor(lo.y)))
	var x1 := mini(canvas.get_width() - 1, int(ceil(hi.x)))
	var y1 := mini(canvas.get_height() - 1, int(ceil(hi.y)))
	for y in range(y0, y1 + 1):
		for x in range(x0, x1 + 1):
			var s := inv * (Vector2(x + 0.5, y + 0.5) + mn) + pv - Vector2(0.5, 0.5)
			if s.x < -1 or s.y < -1 or s.x > w or s.y > h:
				continue
			var c := _bilinear(im, s)
			if c.a <= 0.002:
				continue
			var d := canvas.get_pixel(x, y)
			canvas.set_pixel(x, y, d.blend(c))


func _bilinear(im: Image, s: Vector2) -> Color:
	var x0 := int(floor(s.x))
	var y0 := int(floor(s.y))
	var fx := s.x - x0
	var fy := s.y - y0
	var c00 := _px(im, x0, y0)
	var c10 := _px(im, x0 + 1, y0)
	var c01 := _px(im, x0, y0 + 1)
	var c11 := _px(im, x0 + 1, y0 + 1)
	# premultiplied interpolation
	var a := c00.a * (1 - fx) * (1 - fy) + c10.a * fx * (1 - fy) + c01.a * (1 - fx) * fy + c11.a * fx * fy
	if a <= 0.0:
		return Color(0, 0, 0, 0)
	var r := (c00.r * c00.a * (1 - fx) * (1 - fy) + c10.r * c10.a * fx * (1 - fy) + c01.r * c01.a * (1 - fx) * fy + c11.r * c11.a * fx * fy) / a
	var g := (c00.g * c00.a * (1 - fx) * (1 - fy) + c10.g * c10.a * fx * (1 - fy) + c01.g * c01.a * (1 - fx) * fy + c11.g * c11.a * fx * fy) / a
	var b := (c00.b * c00.a * (1 - fx) * (1 - fy) + c10.b * c10.a * fx * (1 - fy) + c01.b * c01.a * (1 - fx) * fy + c11.b * c11.a * fx * fy) / a
	return Color(r, g, b, a)


func _px(im: Image, x: int, y: int) -> Color:
	if x < 0 or y < 0 or x >= im.get_width() or y >= im.get_height():
		return Color(0, 0, 0, 0)
	return im.get_pixel(x, y)


func _bust_crop(canvas: Image, items: Array, mn: Vector2, scale: float) -> Image:
	# head-and-shoulders: from above the hair to a bit below the shoulders
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	var found := false
	for it in items:
		if it["name"] in ["head", "hair_front"]:
			var im: Image = it["img"]
			var t: Transform2D = it["xf"]
			var pv: Vector2 = it["pivot"]
			for c in [Vector2.ZERO, Vector2(im.get_width(), 0), Vector2(0, im.get_height()), Vector2(im.get_width(), im.get_height())]:
				var g: Vector2 = t * (c - pv) - mn
				lo = lo.min(g)
				hi = hi.max(g)
			found = true
	if not found:
		return canvas
	var hh := hi.y - lo.y
	var top := maxf(0.0, lo.y - 0.08 * hh)
	var bottom := minf(canvas.get_height(), hi.y + 0.75 * hh)
	var cx := (lo.x + hi.x) * 0.5
	var half := maxf((hi.x - lo.x) * 0.5, (bottom - top) * 0.42)
	var left := maxf(0.0, cx - half)
	var right := minf(canvas.get_width(), cx + half)
	return canvas.get_region(Rect2i(int(left), int(top), int(right - left), int(bottom - top)))


func _side_by_side(imgs: Array) -> Image:
	var W := 0
	var Hh := 0
	for im in imgs:
		W += im.get_width()
		Hh = maxi(Hh, im.get_height())
	var out := Image.create(W, Hh, false, Image.FORMAT_RGBA8)
	out.fill(BG)
	var x := 0
	for im in imgs:
		out.blend_rect(im, Rect2i(0, 0, im.get_width(), im.get_height()), Vector2i(x, Hh - im.get_height()))
		x += im.get_width()
	return out


func _sheet(imgs: Array, ids: Array) -> Image:
	var cols := 8
	var cw := 240
	var chh := 300
	var rows := int(ceil(imgs.size() / float(cols)))
	var out := Image.create(cols * cw, max(1, rows) * chh, false, Image.FORMAT_RGBA8)
	out.fill(BG)
	for i in imgs.size():
		var im: Image = imgs[i].duplicate()
		var s := minf((cw - 8) / float(im.get_width()), (chh - 8) / float(im.get_height()))
		s = minf(s, 1.0)
		im.resize(maxi(1, int(im.get_width() * s)), maxi(1, int(im.get_height() * s)), Image.INTERPOLATE_LANCZOS)
		var cx := (i % cols) * cw + (cw - im.get_width()) / 2
		var cy := (i / cols) * chh + (chh - im.get_height())
		out.blend_rect(im, Rect2i(0, 0, im.get_width(), im.get_height()), Vector2i(cx, cy - 4))
	return out
