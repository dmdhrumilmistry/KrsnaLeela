extends SceneTree
## Rasterises every generated UI SVG / icon and composes contact sheets.
## godot --headless --path /home/user/KrsnaLeela --script res://tools/preview_ui.gd
## Output: build/preview/ui_sheet.png, ui_9slice.png, icons_sheet.png, png/<name>.png

const OUT := "res://build/preview"
const UI_DIR := "res://assets/art/ui"
const ICON_DIR := "res://assets/art/icons"


func _init() -> void:
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(OUT + "/png"))
	var ui := _load_dir(UI_DIR)
	var icons := _load_dir(ICON_DIR)
	_sheet(ui, 2200, 400, Color("#6b5a52"), OUT + "/ui_sheet.png", 1.0)
	_slice_sheet(ui)
	_sheet(icons, 1280, 128, Color("#e9d3bf"), OUT + "/icons_sheet.png", 1.0, true)
	print("ui: %d  icons: %d" % [ui.size(), icons.size()])
	quit()


func _load_dir(dir: String) -> Array:
	var res: Array = []
	var names := DirAccess.get_files_at(dir)
	names.sort()
	for n in names:
		if not n.ends_with(".svg"):
			continue
		var txt := FileAccess.get_file_as_string(dir + "/" + n)
		var img := Image.new()
		var err := img.load_svg_from_string(txt, 1.0)
		if err != OK or img.is_empty():
			push_error("SVG failed: %s (err %d)" % [n, err])
			continue
		img.convert(Image.FORMAT_RGBA8)
		img.save_png(ProjectSettings.globalize_path(OUT + "/png/" + n.get_basename() + ".png"))
		res.append({"name": n, "img": img})
	return res


func _blit(dst: Image, src: Image, pos: Vector2i) -> void:
	dst.blend_rect(src, Rect2i(Vector2i.ZERO, src.get_size()), pos)


func _sheet(items: Array, width: int, max_cell: int, bg: Color, path: String, _scale: float, checker: bool = false) -> void:
	# simple shelf packing
	var pad := 16
	var x := pad
	var y := pad
	var row_h := 0
	var placed: Array = []
	for it in items:
		var img: Image = it["img"].duplicate()
		if max(img.get_width(), img.get_height()) > max_cell:
			var s: float = float(max_cell) / float(max(img.get_width(), img.get_height()))
			img.resize(int(img.get_width() * s), int(img.get_height() * s), Image.INTERPOLATE_LANCZOS)
		if x + img.get_width() + pad > width:
			x = pad
			y += row_h + pad
			row_h = 0
		placed.append([img, Vector2i(x, y)])
		x += img.get_width() + pad
		row_h = max(row_h, img.get_height())
	var h := y + row_h + pad
	if checker:
		h += 64 + pad  # room for the 32px strip
	var sheet := Image.create(width, h, false, Image.FORMAT_RGBA8)
	sheet.fill(bg)
	for p in placed:
		_blit(sheet, p[0], p[1])
	if checker:
		var sx := pad
		var sy := h - 48 - pad
		for it in items:
			var small: Image = it["img"].duplicate()
			small.resize(32, 32, Image.INTERPOLATE_LANCZOS)
			if sx + 36 > width:
				break
			_blit(sheet, small, Vector2i(sx, sy))
			sx += 36
		# dark strip
		sx = pad
		sy += 36
		for it in items:
			var small2: Image = it["img"].duplicate()
			small2.resize(32, 32, Image.INTERPOLATE_LANCZOS)
			if sx + 36 > width:
				break
			var darkbg := Image.create(34, 34, false, Image.FORMAT_RGBA8)
			darkbg.fill(Color("#3a2a28"))
			_blit(sheet, darkbg, Vector2i(sx - 1, sy - 1))
			_blit(sheet, small2, Vector2i(sx, sy))
			sx += 36
	sheet.save_png(ProjectSettings.globalize_path(path))


func _nine(src: Image, m: Array, size: Vector2i) -> Image:
	var out := Image.create(size.x, size.y, false, Image.FORMAT_RGBA8)
	var sw := src.get_width()
	var sh := src.get_height()
	var xs_src := [0, m[0], sw - m[2], sw]
	var ys_src := [0, m[1], sh - m[3], sh]
	var xs_dst := [0, m[0], size.x - m[2], size.x]
	var ys_dst := [0, m[1], size.y - m[3], size.y]
	for j in 3:
		for i in 3:
			var sr := Rect2i(xs_src[i], ys_src[j], xs_src[i + 1] - xs_src[i], ys_src[j + 1] - ys_src[j])
			var dw: int = xs_dst[i + 1] - xs_dst[i]
			var dh: int = ys_dst[j + 1] - ys_dst[j]
			if sr.size.x <= 0 or sr.size.y <= 0 or dw <= 0 or dh <= 0:
				continue
			var part := src.get_region(sr)
			if part.get_size() != Vector2i(dw, dh):
				part.resize(dw, dh, Image.INTERPOLATE_BILINEAR)
			_blit(out, part, Vector2i(xs_dst[i], ys_dst[j]))
	return out


func _slice_sheet(ui: Array) -> void:
	var txt := FileAccess.get_file_as_string(UI_DIR + "/slices.json")
	var data: Dictionary = JSON.parse_string(txt)
	var by_name := {}
	for it in ui:
		by_name[it["name"]] = it["img"]
	var sheet := Image.create(1500, 1500, false, Image.FORMAT_RGBA8)
	sheet.fill(Color("#7a6a60"))
	var targets := {
		"panel_parchment.svg": Vector2i(420, 260), "panel_dark.svg": Vector2i(320, 300),
		"dialogue_box.svg": Vector2i(1000, 220), "nameplate.svg": Vector2i(320, 56),
		"button.svg": Vector2i(300, 64), "button_hover.svg": Vector2i(300, 64),
		"button_pressed.svg": Vector2i(300, 64), "button_disabled.svg": Vector2i(300, 64),
		"choice_row.svg": Vector2i(700, 56), "choice_row_hover.svg": Vector2i(700, 56),
		"tag.svg": Vector2i(240, 48),
	}
	var x := 16
	var y := 16
	var row_h := 0
	for k in targets:
		if not by_name.has(k) or not data.has(k):
			continue
		var t: Vector2i = targets[k]
		var m: Array = data[k]["margin"]
		var img := _nine(by_name[k], m, t)
		if x + t.x + 16 > 1500:
			x = 16
			y += row_h + 16
			row_h = 0
		_blit(sheet, img, Vector2i(x, y))
		x += t.x + 16
		row_h = max(row_h, t.y)
	sheet.save_png(ProjectSettings.globalize_path(OUT + "/ui_9slice.png"))
