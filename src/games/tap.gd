extends MiniGame
## Tap (or press) quickly to fill a meter — churning butter, pulling a rope,
## calling out together. params: title, hint, icon, taps (default 25),
## seconds (time limit, default 8), decay (meter drain per second, default 0.08)

var _fill := 0.0
var _bar: TextureProgressBar
var _icon: TextureRect


func _play() -> Dictionary:
	var area := make_panel(params.get("title", "Together!"), params.get("hint", "Tap or press the action button as fast as you can!"), Vector2(760, 420))
	_icon = leela.ui.icon_rect(params.get("icon", "item_butter"), 140)
	_icon.position = Vector2(300, 20)
	_icon.pivot_offset = Vector2(70, 70)
	area.add_child(_icon)
	_bar = TextureProgressBar.new()
	_bar.texture_under = Art.ui_texture("bar_frame")
	_bar.texture_progress = Art.ui_texture("bar_fill")
	_bar.nine_patch_stretch = true
	_bar.custom_minimum_size = Vector2(600, 40)
	_bar.size = Vector2(600, 40)
	_bar.position = Vector2(70, 200)
	_bar.max_value = 1.0
	_bar.step = 0.001
	area.add_child(_bar)
	var taps: float = params.get("taps", 25)
	var limit: float = params.get("seconds", 8.0)
	var decay: float = params.get("decay", 0.08)
	var t := 0.0
	while t < limit and _fill < 1.0:
		await get_tree().process_frame
		var dt := get_process_delta_time()
		t += dt
		_fill = maxf(0.0, _fill - decay * dt)
		_bar.value = _fill
		_icon.rotation = sin(t * 20.0) * 0.06 * _fill
	var won := _fill >= 1.0
	await result_banner("Wonderful!" if won else "Almost!", won)
	return {"score": clampf(_fill, 0.0, 1.0), "won": won, "time": t}


func _input(e: InputEvent) -> void:
	if action_pressed(e):
		_fill = minf(1.0, _fill + 1.0 / float(params.get("taps", 25)))
		Audio.sfx(params.get("sound", "drum_na"), 0.4, randf_range(0.9, 1.1))
		if _icon:
			_icon.scale = Vector2(1.12, 1.12)
			create_tween().tween_property(_icon, "scale", Vector2.ONE, 0.12)
		get_viewport().set_input_as_handled()
