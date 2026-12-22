extends MiniGame
## Tap (or press) quickly to fill a meter - churning butter, pulling a rope,
## calling out together. params: title, hint, icon, taps (default 25),
## seconds (time limit, default 8), decay (meter drain per second, default 0.08)

var _fill := 0.0
var _taps := 0
var _bar: TextureProgressBar
var _timer_bar: ProgressBar
var _icon: TextureRect
var _ring: Panel
var _fx_layer: Control
var _count_lbl: Label
var _base_pos := Vector2.ZERO
var _shake := 0.0


func _play() -> Dictionary:
	var area := make_panel(params.get("title", "Together!"), params.get("hint", "Tap or press the action button as fast as you can!"), Vector2(780, 450))
	_base_pos = panel.position
	_fx_layer = Control.new()
	_fx_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_fx_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	area.add_child(_fx_layer)

	# Soft pulsing ring behind the action icon
	_ring = Panel.new()
	_ring.size = Vector2(168, 168)
	_ring.position = Vector2(276, 8)
	_ring.pivot_offset = Vector2(84, 84)
	var rs := StyleBoxFlat.new()
	rs.bg_color = Color(0.95, 0.78, 0.35, 0.18)
	rs.border_color = Color("d49a3a")
	rs.set_border_width_all(3)
	rs.set_corner_radius_all(84)
	_ring.add_theme_stylebox_override("panel", rs)
	_ring.mouse_filter = Control.MOUSE_FILTER_IGNORE
	area.add_child(_ring)

	_icon = leela.ui.icon_rect(params.get("icon", "item_butter"), 138)
	_icon.position = Vector2(291, 23)
	_icon.pivot_offset = Vector2(69, 69)
	area.add_child(_icon)

	_count_lbl = leela.ui.label("0%", 24, UI.VERMILION, Art.fonts.display)
	_count_lbl.position = Vector2(290, 178)
	_count_lbl.custom_minimum_size = Vector2(140, 28)
	_count_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	area.add_child(_count_lbl)

	_bar = TextureProgressBar.new()
	_bar.texture_under = Art.ui_texture("bar_frame")
	_bar.texture_progress = Art.ui_texture("bar_fill")
	_bar.nine_patch_stretch = true
	_bar.custom_minimum_size = Vector2(600, 40)
	_bar.size = Vector2(600, 40)
	_bar.position = Vector2(60, 214)
	_bar.max_value = 1.0
	_bar.step = 0.001
	area.add_child(_bar)

	# Countdown bar
	_timer_bar = ProgressBar.new()
	_timer_bar.size = Vector2(600, 10)
	_timer_bar.position = Vector2(60, 266)
	_timer_bar.show_percentage = false
	_timer_bar.max_value = 1.0
	_timer_bar.value = 1.0
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color("3b2622", 0.25)
	bg.set_corner_radius_all(5)
	var fg := StyleBoxFlat.new()
	fg.bg_color = UI.GOLD
	fg.set_corner_radius_all(5)
	_timer_bar.add_theme_stylebox_override("background", bg)
	_timer_bar.add_theme_stylebox_override("fill", fg)
	area.add_child(_timer_bar)

	var limit: float = params.get("seconds", 8.0)
	var decay: float = params.get("decay", 0.08)
	var t := 0.0
	while t < limit and _fill < 1.0:
		await get_tree().process_frame
		var dt := get_process_delta_time()
		t += dt
		_fill = maxf(0.0, _fill - decay * dt)
		_bar.value = _fill
		_timer_bar.value = clampf(1.0 - t / maxf(limit, 0.1), 0.0, 1.0)
		_count_lbl.text = "%d%%" % int(roundf(_fill * 100.0))
		_icon.rotation = sin(t * 20.0) * 0.06 * _fill
		_ring.scale = Vector2.ONE * (1.0 + 0.06 * sin(t * 6.0) + _fill * 0.12)
		if _shake > 0.001:
			_shake = maxf(0.0, _shake - dt * 28.0)
			panel.position = _base_pos + Vector2(randf_range(-1, 1), randf_range(-1, 1)) * _shake
		else:
			panel.position = _base_pos
	panel.position = _base_pos
	var won := _fill >= 1.0
	if won:
		_spawn_burst(Vector2(360, 92), 18)
	await result_banner("Wonderful!" if won else "Almost!", won)
	return {"score": clampf(_fill, 0.0, 1.0), "won": won, "time": t}


func _spawn_burst(origin: Vector2, count := 6) -> void:
	if _fx_layer == null:
		return
	for i in count:
		var dot := ColorRect.new()
		var sz := randf_range(7.0, 13.0)
		dot.size = Vector2(sz, sz)
		dot.pivot_offset = dot.size * 0.5
		dot.rotation = randf() * TAU
		dot.color = [Color("ffe38a"), Color("f5a66e"), Color("fff7e0"), Color("e87860")][i % 4]
		dot.position = origin - dot.size * 0.5
		dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_fx_layer.add_child(dot)
		var ang := randf() * TAU
		var dist := randf_range(65.0, 145.0)
		var tw := create_tween().set_parallel(true)
		tw.tween_property(dot, "position", origin + Vector2(cos(ang), sin(ang)) * dist, 0.45).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.tween_property(dot, "modulate:a", 0.0, 0.45)
		tw.tween_property(dot, "scale", Vector2(0.2, 0.2), 0.45)
		tw.chain().tween_callback(dot.queue_free)


func _input(e: InputEvent) -> void:
	if action_pressed(e):
		_taps += 1
		_fill = minf(1.0, _fill + 1.0 / float(params.get("taps", 25)))
		_shake = 4.5
		var pitch := 0.88 + _fill * 0.34 + randf_range(-0.04, 0.04)
		Audio.sfx(params.get("sound", "drum_na"), 0.48, pitch)
		if _icon:
			_icon.scale = Vector2(1.18, 1.18)
			create_tween().tween_property(_icon, "scale", Vector2.ONE, 0.14).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		if _ring:
			_ring.scale = Vector2(1.28, 1.28)
			create_tween().tween_property(_ring, "scale", Vector2.ONE, 0.18)
		_spawn_burst(Vector2(360, 92), 5)
		get_viewport().set_input_as_handled()
