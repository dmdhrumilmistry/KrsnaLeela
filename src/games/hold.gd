extends MiniGame
## Hold the action (button, key, mouse or finger) to push the marker up,
## release to let it sink; keep it inside the golden band as the band slowly
## wanders - like steadying Govardhana with your stick.
## params: title, hint, seconds (default 20), difficulty 0..1 (default 0.4),
##   icon (marker icon, default "keep_stone")
## result: score = fraction of time inside the band, won (score >= 0.5)

const GAUGE_W := 90.0

var _held := false
var _value := 0.3
var _vel := 0.0
var _band := 0.5
var _half := 0.16
var _inside := false
var _gauge: Control
var _marker: TextureRect
var _bar: ProgressBar
var _status: Label
var _t := 0.0


func _autoplay() -> Dictionary:
	return {"score": 0.85, "won": true}


func _play() -> Dictionary:
	var area := make_panel(params.get("title", "Steady now!"), params.get("hint", "Hold to push up, let go to sink. Keep the marker in the golden band!"), Vector2(760, 560))
	await get_tree().process_frame
	var diff: float = clampf(float(params.get("difficulty", 0.4)), 0.0, 1.0)
	var seconds: float = params.get("seconds", 20.0)
	_half = lerpf(0.17, 0.09, diff)
	_gauge = Control.new()
	_gauge.size = Vector2(GAUGE_W, area.size.y - 90.0)
	_gauge.position = Vector2(area.size.x * 0.5 - GAUGE_W * 0.5, 10)
	_gauge.draw.connect(_draw_gauge)
	area.add_child(_gauge)
	_marker = leela.ui.icon_rect(params.get("icon", "keep_stone"), 84)
	_marker.size = Vector2(84, 84)
	_marker.pivot_offset = Vector2(42, 42)
	area.add_child(_marker)
	_bar = ProgressBar.new()
	_bar.show_percentage = false
	_bar.custom_minimum_size = Vector2(area.size.x - 120, 16)
	_bar.size = Vector2(area.size.x - 120, 16)
	_bar.position = Vector2(60, area.size.y - 60)
	_bar.max_value = seconds
	area.add_child(_bar)
	_status = leela.ui.label("", 28, UI.VERMILION, Art.fonts.display)
	_status.size = Vector2(area.size.x, 36)
	_status.position = Vector2(0, area.size.y - 40)
	_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	area.add_child(_status)
	await countdown(area)
	var in_time := 0.0
	var wob := randf() * 10.0
	while _t < seconds:
		await get_tree().process_frame
		var dt := get_process_delta_time()
		_t += dt
		# the band wanders slowly; harder = wider and faster swings
		_band = 0.5 + (0.22 + 0.14 * diff) * sin(_t * (0.55 + 0.5 * diff) + wob) + 0.08 * diff * sin(_t * 1.7)
		_band = clampf(_band, _half + 0.03, 1.0 - _half - 0.03)
		# soft physics: holding accelerates up, releasing sinks; slight wind with difficulty
		var target := 0.9 if _held else -0.9
		_vel = move_toward(_vel, target, 3.2 * dt)
		_value = clampf(_value + (_vel + diff * 0.15 * sin(_t * 2.3)) * dt * 0.55, 0.0, 1.0)
		if _value <= 0.0 or _value >= 1.0:
			_vel = 0.0
		var now_in := absf(_value - _band) <= _half
		if now_in:
			in_time += dt
		if now_in != _inside:
			_inside = now_in
			if now_in:
				Audio.sfx("sparkle", 0.35)
		_status.text = "Steady!" if now_in else ""
		_bar.value = _t
		_update_marker()
		_gauge.queue_redraw()
	var score := clampf(in_time / seconds, 0.0, 1.0)
	await result_banner("Wonderful!" if score >= 0.7 else ("Well held!" if score >= 0.5 else "Nearly there!"), score >= 0.5)
	return {"score": score, "won": score >= 0.5}


func _update_marker() -> void:
	var h := _gauge.size.y
	var y := _gauge.position.y + h * (1.0 - _value)
	var wobble := 0.0 if _inside else sin(_t * 18.0) * 0.12
	_marker.position = Vector2(_gauge.position.x + GAUGE_W * 0.5 - 42, y - 42)
	_marker.rotation = wobble
	_marker.scale = Vector2.ONE * (1.1 if _inside else 1.0)


func _draw_gauge() -> void:
	var h := _gauge.size.y
	_gauge.draw_rect(Rect2(0, 0, GAUGE_W, h), Color(UI.INK, 0.12), true)
	var top := h * (1.0 - (_band + _half))
	var band_col := Color(UI.GOLD, 0.95 if _inside else 0.6)
	_gauge.draw_rect(Rect2(0, top, GAUGE_W, h * _half * 2.0), band_col, true)
	_gauge.draw_rect(Rect2(0, top, GAUGE_W, h * _half * 2.0), UI.VERMILION if _inside else UI.INK, false, 3.0)
	_gauge.draw_rect(Rect2(0, 0, GAUGE_W, h), UI.INK, false, 4.0)


func _input(e: InputEvent) -> void:
	if e.is_action("interact") and not (e is InputEventMouseButton):
		_held = e.is_pressed()
		get_viewport().set_input_as_handled()
	elif e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_held = e.pressed
	elif e is InputEventScreenTouch:
		_held = e.pressed
