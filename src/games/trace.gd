extends MiniGame
## Trace a dotted shape with your finger / mouse, or hold the action button and
## a lotus brush glides along the path for you (keyboard / gamepad).
## params: title, hint, shape ("lotus" | "tilak" | "flute" | "footprints" |
##   "conch" | "om", default "lotus"), seconds (default 40)
## Finishes when 92% is covered or time is up.
## result: score = coverage 0..1, won (score >= 0.6)

const SPACING := 9.0         # px between sample points
const REACH := 26.0          # how close counts as "on the line"

var _strokes: Array = []     # Array of PackedVector2Array (pixel coords in the canvas)
var _samples: PackedVector2Array = PackedVector2Array()
var _covered: PackedByteArray = PackedByteArray()
var _canvas: Control
var _drawing := false
var _brush_i := 0.0
var _brush := Vector2.INF
var _bar: ProgressBar
var _pct: Label


func _autoplay() -> Dictionary:
	return {"score": 0.95, "won": true}


func _play() -> Dictionary:
	var area := make_panel(params.get("title", "Trace the sign"), params.get("hint", "Drag along the dots - or hold the action button and let the lotus guide you."), Vector2(820, 620))
	await get_tree().process_frame
	_canvas = Control.new()
	_canvas.set_anchors_preset(Control.PRESET_FULL_RECT)
	_canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_canvas.draw.connect(_draw_canvas)
	area.add_child(_canvas)
	var side := minf(area.size.x, area.size.y - 40.0) * 0.86
	var origin := Vector2((area.size.x - side) * 0.5, (area.size.y - 40.0 - side) * 0.5 + 6)
	_build(params.get("shape", "lotus"), origin, side)
	_bar = ProgressBar.new()
	_bar.show_percentage = false
	_bar.max_value = float(params.get("seconds", 40.0))
	_bar.size = Vector2(area.size.x - 200, 14)
	_bar.custom_minimum_size = _bar.size
	_bar.position = Vector2(100, area.size.y - 22)
	area.add_child(_bar)
	_pct = leela.ui.label("0%", 24, UI.VERMILION, Art.fonts.display)
	_pct.position = Vector2(8, 2)
	area.add_child(_pct)
	var brush := leela.ui.icon_rect("lotus", 44)
	brush.size = Vector2(44, 44)
	brush.pivot_offset = Vector2(22, 22)
	area.add_child(brush)
	brush.visible = false

	var limit: float = params.get("seconds", 40.0)
	var t := 0.0
	var cov := 0.0
	var last_cov := 0
	while t < limit and cov < 0.92:
		await get_tree().process_frame
		var dt := get_process_delta_time()
		t += dt
		# keyboard / gamepad: the brush follows the path while the action is held
		if Input.is_action_pressed("interact") and not _drawing:
			_brush_i = minf(_brush_i + 18.0 * dt, _samples.size() - 1)
			_brush = _samples[int(_brush_i)]
			_cover(_brush)
		elif not _drawing:
			_brush = Vector2.INF
		brush.visible = _brush != Vector2.INF
		if brush.visible:
			brush.position = _brush - Vector2(22, 22)
			brush.rotation = sin(t * 8.0) * 0.1
		var n := 0
		for b in _covered:
			n += b
		cov = float(n) / _covered.size()
		if n - last_cov >= 12:
			last_cov = n
			Audio.sfx("sparkle", 0.2, 0.8 + cov * 0.6)
		_pct.text = "%d%%" % int(cov * 100.0)
		_bar.value = t
		_canvas.queue_redraw()
	var score := clampf(cov, 0.0, 1.0)
	await result_banner("Beautiful!" if score >= 0.85 else ("Nicely traced!" if score >= 0.6 else "A good start!"), score >= 0.6)
	return {"score": score, "won": score >= 0.6}


# ---------------------------------------------------------------- shapes

## Fill `_strokes` for a shape, scaled from the unit square into the canvas.
func _build(shape: String, origin: Vector2, side: float) -> void:
	var unit: Array = []
	match shape:
		"tilak":
			var u := PackedVector2Array()
			u.append_array(_line(Vector2(0.28, 0.1), Vector2(0.28, 0.58)))
			u.append_array(_bez(Vector2(0.28, 0.58), Vector2(0.28, 0.9), Vector2(0.72, 0.9), Vector2(0.72, 0.58)))
			u.append_array(_line(Vector2(0.72, 0.58), Vector2(0.72, 0.1)))
			unit = [u, _line(Vector2(0.5, 0.25), Vector2(0.5, 0.72))]
		"flute":
			var a := Vector2(0.1, 0.72)
			var b := Vector2(0.9, 0.28)
			var d := (b - a).normalized()
			var nrm := Vector2(-d.y, d.x) * 0.05
			var body := PackedVector2Array()
			body.append_array(_line(a + nrm, b + nrm))
			body.append_array(_line(b + nrm, b - nrm))
			body.append_array(_line(b - nrm, a - nrm))
			body.append_array(_line(a - nrm, a + nrm))
			unit = [body]
			for k in 4:
				unit.append(_circle(a.lerp(b, 0.38 + k * 0.13), 0.022))
		"footprints":
			for k in 2:
				var c := Vector2(0.32 + k * 0.36, 0.62 - k * 0.22)
				unit.append(_ellipse(c, 0.09, 0.15, 0.0))
				for j in 4:
					unit.append(_circle(c + Vector2(-0.075 + j * 0.05, -0.2 + absf(j - 1.5) * 0.03), 0.02))
		"conch":
			var sp := PackedVector2Array()
			for i in 90:
				var th := i * 0.075
				var r := 0.04 + 0.052 * th
				sp.append(Vector2(0.45 + cos(th) * r * 1.1, 0.5 + sin(th) * r * 0.95))
			unit = [sp, _bez(Vector2(0.82, 0.62), Vector2(0.95, 0.5), Vector2(0.92, 0.3), Vector2(0.82, 0.2))]
		"om":
			var s1 := _bez(Vector2(0.25, 0.38), Vector2(0.25, 0.18), Vector2(0.52, 0.18), Vector2(0.52, 0.4))
			s1.append_array(_bez(Vector2(0.52, 0.4), Vector2(0.52, 0.54), Vector2(0.3, 0.52), Vector2(0.3, 0.62)))
			s1.append_array(_bez(Vector2(0.3, 0.62), Vector2(0.3, 0.9), Vector2(0.7, 0.9), Vector2(0.68, 0.66)))
			unit = [s1, _bez(Vector2(0.55, 0.3), Vector2(0.62, 0.12), Vector2(0.85, 0.2), Vector2(0.8, 0.38)),
				_bez(Vector2(0.62, 0.1), Vector2(0.68, 0.2), Vector2(0.82, 0.2), Vector2(0.9, 0.08)), _circle(Vector2(0.76, 0.06), 0.018)]
		_:  # lotus: five pointed petals
			var p := PackedVector2Array()
			for k in 5:
				var h: float = [0.30, 0.42, 0.58, 0.42, 0.30][k]
				for i in 17:
					var u2 := float(i) / 16.0
					var x := 0.1 + (k + u2) * 0.16
					p.append(Vector2(x, 0.78 - h * 1.25 * pow(sin(PI * u2), 0.65) * (1.0 + 0.25 * (1.0 - absf(2.0 * u2 - 1.0)))))
			p.append_array(_bez(Vector2(0.9, 0.78), Vector2(0.8, 0.9), Vector2(0.2, 0.9), Vector2(0.1, 0.78)))
			unit = [p]
	for s in unit:
		var px := PackedVector2Array()
		for v in s:
			px.append(origin + v * side)
		_strokes.append(px)
		var pts := _resample(px)
		_samples.append_array(pts)
	_covered.resize(_samples.size())
	_covered.fill(0)


func _line(a: Vector2, b: Vector2) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in 21:
		r.append(a.lerp(b, i / 20.0))
	return r


func _bez(p0: Vector2, p1: Vector2, p2: Vector2, p3: Vector2) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in 31:
		var t := i / 30.0
		var u := 1.0 - t
		r.append(u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3)
	return r


func _ellipse(c: Vector2, rx: float, ry: float, rot: float) -> PackedVector2Array:
	var r := PackedVector2Array()
	for i in 41:
		var a := i / 40.0 * TAU
		r.append(c + Vector2(cos(a) * rx, sin(a) * ry).rotated(rot))
	return r


func _circle(c: Vector2, rad: float) -> PackedVector2Array:
	return _ellipse(c, rad, rad, 0.0)


## Evenly spaced points along a polyline.
func _resample(poly: PackedVector2Array) -> PackedVector2Array:
	var out := PackedVector2Array()
	if poly.is_empty():
		return out
	out.append(poly[0])
	var carry := 0.0
	for i in range(1, poly.size()):
		var a := poly[i - 1]
		var seg := a.distance_to(poly[i])
		var pos := SPACING - carry
		while pos <= seg:
			out.append(a.lerp(poly[i], pos / seg))
			pos += SPACING
		carry = seg - (pos - SPACING)
	return out


# ---------------------------------------------------------------- drawing

func _draw_canvas() -> void:
	for i in _samples.size():
		var p := _samples[i]
		if _covered[i]:
			_canvas.draw_circle(p, 7.0, UI.VERMILION)
		elif i % 2 == 0:
			_canvas.draw_circle(p, 3.0, Color(UI.INK, 0.55))
	if _drawing and _brush != Vector2.INF:
		_canvas.draw_arc(_brush, REACH, 0, TAU, 24, Color(UI.GOLD, 0.8), 3.0, true)


func _cover(p: Vector2) -> void:
	for i in _samples.size():
		if _covered[i] == 0 and _samples[i].distance_to(p) < REACH:
			_covered[i] = 1


func _input(e: InputEvent) -> void:
	if _canvas == null:
		return
	var origin := _canvas.global_position
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_drawing = e.pressed
		_brush = e.position - origin if e.pressed else Vector2.INF
	elif e is InputEventScreenTouch:
		_drawing = e.pressed
		_brush = e.position - origin if e.pressed else Vector2.INF
	elif (e is InputEventMouseMotion or e is InputEventScreenDrag) and _drawing:
		_brush = e.position - origin
	if _drawing and _brush != Vector2.INF:
		_cover(_brush)
