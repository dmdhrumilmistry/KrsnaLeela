extends SceneTree
## Contact sheets for the environment illustrations in assets/art/env/.
##
##   godot --headless --path . --script res://tools/preview_env.gd
##   godot --headless --path . --script res://tools/preview_env.gd -- kadamba_1 tex_grass
##
## Without names: build/preview/env_<kind>.png for trees, plants, props, far,
## decals and textures (textures tiled 2x2 to reveal seams).
## With names: build/preview/env_one_<name>.png at scale 1 (textures 2x2).
## Prints rasterisation time per SVG and flags slow (>100 ms) or broken files.

const ENV_DIR := "res://assets/art/env"
const OUT_DIR := "res://build/preview"
const SKY_TOP := Color(0.72, 0.83, 0.88)
const SKY_LOW := Color(0.97, 0.92, 0.80)
const GRASS := Color(0.55, 0.62, 0.33)
const GRASS_DK := Color(0.42, 0.50, 0.26)

var errors := 0
var manifest := {}


func _init() -> void:
	var f := FileAccess.open(ENV_DIR.path_join("manifest.json"), FileAccess.READ)
	if f:
		manifest = JSON.parse_string(f.get_as_text())
	var out_abs := ProjectSettings.globalize_path(OUT_DIR)
	DirAccess.make_dir_recursive_absolute(out_abs)
	var names: Array = OS.get_cmdline_user_args()
	if not names.is_empty():
		for n in names:
			_one(n, out_abs)
		print("done; svg errors: ", errors)
		quit()
		return
	var groups := {"tree": [], "plant": [], "prop": [], "far": [], "decal": []}
	var cards: Dictionary = manifest.get("cards", {})
	var keys := cards.keys()
	keys.sort()
	for k in keys:
		var kind: String = cards[k].get("kind", "prop")
		if groups.has(kind):
			groups[kind].append(k)
	var heights := {"tree": 420, "plant": 200, "prop": 260, "far": 300, "decal": 300}
	var cols := {"tree": 6, "plant": 9, "prop": 6, "far": 4, "decal": 4}
	var total_ms := 0.0
	for kind in groups:
		if groups[kind].is_empty():
			continue
		var r := _sheet(groups[kind], heights[kind], cols[kind], kind)
		_save(r[0], out_abs.path_join("env_%ss.png" % kind))
		total_ms += r[1]
	var tex: Array = manifest.get("textures", {}).keys()
	tex.sort()
	if not tex.is_empty():
		_save(_tex_sheet(tex), out_abs.path_join("env_textures.png"))
	print("total raster ms: %.0f" % total_ms)
	print("done; svg errors: ", errors)
	quit()


func _raster(name: String, scale: float) -> Image:
	var path := ENV_DIR.path_join(name + ".svg")
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		push_error("missing " + path)
		errors += 1
		return null
	var txt := f.get_as_text()
	var img := Image.new()
	var t0 := Time.get_ticks_usec()
	var err := img.load_svg_from_string(txt, scale)
	var ms := (Time.get_ticks_usec() - t0) / 1000.0
	if err != OK or img.is_empty():
		push_error("svg error %s (%d)" % [name, err])
		errors += 1
		return null
	var flag := "  !! SLOW" if ms > 100.0 and scale >= 0.99 else ""
	print("%-16s %4dx%-4d  %6.1f ms  @%.2f  %5.0f KB%s" % [name, img.get_width(), img.get_height(), ms, scale, txt.length() / 1024.0, flag])
	img.convert(Image.FORMAT_RGBA8)
	return img


func _svg_size(name: String) -> Vector2:
	var f := FileAccess.open(ENV_DIR.path_join(name + ".svg"), FileAccess.READ)
	if f == null:
		return Vector2(100, 100)
	var head := f.get_buffer(400).get_string_from_utf8()
	var re := RegEx.new()
	re.compile("width=\"(\\d+)\" height=\"(\\d+)\"")
	var m := re.search(head)
	if m:
		return Vector2(float(m.get_string(1)), float(m.get_string(2)))
	return Vector2(100, 100)


func _bg(w: int, h: int, ground_y: int) -> Image:
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	for y in h:
		var c: Color
		if y < ground_y:
			c = SKY_TOP.lerp(SKY_LOW, float(y) / maxf(1.0, ground_y))
		else:
			c = GRASS.lerp(GRASS_DK, clampf(float(y - ground_y) / 80.0, 0.0, 1.0))
		for x in w:
			img.set_pixel(x, y, c)
	return img


func _sheet(names: Array, cell_h: int, ncols: int, kind: String) -> Array:
	var pad := 14
	var cell_w := cell_h if kind != "far" else int(cell_h * 2.4)
	if kind == "tree":
		cell_w = int(cell_h * 0.95)
	var rows := int(ceil(names.size() / float(ncols)))
	var W := ncols * (cell_w + pad) + pad
	var H := rows * (cell_h + pad + 28) + pad
	var img := Image.create(W, H, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.93, 0.89, 0.80))
	var ms := 0.0
	for i in names.size():
		var n: String = names[i]
		var sz := _svg_size(n)
		var anc: Array = manifest.cards[n].get("anchor", [sz.x / 2, sz.y])
		var s := minf(float(cell_h) / sz.y, float(cell_w) / sz.x)
		if kind in ["tree", "plant", "prop"]:
			s = minf(float(cell_h) * 0.84 / float(anc[1]), float(cell_w) / sz.x)
		var t0 := Time.get_ticks_usec()
		var card := _raster(n, s)
		ms += (Time.get_ticks_usec() - t0) / 1000.0
		var cx := pad + (i % ncols) * (cell_w + pad)
		var cy := pad + (i / ncols) * (cell_h + pad + 28)
		var cell := _bg(cell_w, cell_h, int(cell_h * 0.86)) if kind != "decal" else _flat(cell_w, cell_h, Color(0.78, 0.66, 0.47))
		if card:
			var anchor: Array = manifest.cards[n].get("anchor", [sz.x / 2, sz.y])
			var ox := int(cell_w / 2.0 - anchor[0] * s)
			var oy := int(cell_h * 0.86 - anchor[1] * s) if kind in ["tree", "plant", "prop"] else int((cell_h - card.get_height()) / 2.0)
			if kind == "far":
				oy = cell_h - card.get_height()
			cell.blend_rect(card, Rect2i(0, 0, card.get_width(), card.get_height()), Vector2i(ox, oy))
		img.blit_rect(cell, Rect2i(0, 0, cell_w, cell_h), Vector2i(cx, cy))
	return [img, ms]


func _flat(w: int, h: int, c: Color) -> Image:
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(c)
	return img


func _tex_sheet(names: Array) -> Image:
	var cell := 512   # 2x2 tiles at half scale
	var pad := 12
	var ncols := 4
	var rows := int(ceil(names.size() / float(ncols)))
	var img := Image.create(ncols * (cell + pad) + pad, rows * (cell + pad) + pad, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.2, 0.18, 0.16))
	for i in names.size():
		var n: String = names[i]
		var sz := _svg_size(n)
		var t := _raster(n, 0.5)
		if t == null:
			continue
		var tw := t.get_width()
		var th := t.get_height()
		var cx := pad + (i % ncols) * (cell + pad)
		var cy := pad + (i / ncols) * (cell + pad)
		for ty in 2:
			for tx in 2:
				img.blit_rect(t, Rect2i(0, 0, tw, th), Vector2i(cx + tx * tw, cy + ty * th))
	return img


func _one(n: String, out_abs: String) -> void:
	var cards: Dictionary = manifest.get("cards", {})
	var sc := 1.0
	var img := _raster(n, sc)
	if img == null:
		return
	if manifest.get("textures", {}).has(n):
		var w := img.get_width()
		var h := img.get_height()
		var big := Image.create(w * 2, h * 2, false, Image.FORMAT_RGBA8)
		for ty in 2:
			for tx in 2:
				big.blit_rect(img, Rect2i(0, 0, w, h), Vector2i(tx * w, ty * h))
		_save(big, out_abs.path_join("env_one_%s.png" % n))
		return
	var kind: String = cards.get(n, {}).get("kind", "prop")
	var bg: Image
	if kind == "decal":
		bg = _flat(img.get_width() + 40, img.get_height() + 40, Color(0.78, 0.66, 0.47))
	else:
		bg = _bg(img.get_width() + 40, img.get_height() + 60, img.get_height() + 20)
	bg.blend_rect(img, Rect2i(0, 0, img.get_width(), img.get_height()), Vector2i(20, 20))
	_save(bg, out_abs.path_join("env_one_%s.png" % n))


func _save(img: Image, path: String) -> void:
	if img.save_png(path) != OK:
		push_error("could not save " + path)
	else:
		print("wrote ", path)
