extends MiniGame
## Move a basket to catch falling things.
## params: title, hint, item (icon name of good things, default "item_flower"),
##   bad (icon of things to avoid, optional), count (good items, default 15),
##   seconds (default 25). Mouse / finger x moves the basket; or left/right keys,
##   stick or d-pad.
## result: caught, score = (caught - 0.5 * bad caught) / count, won (score >= 0.5)

const BASKET := Vector2(120, 120)
const ITEM := 54.0

var _area: Control
var _basket: TextureRect
var _items: Array = []       # {node, bad, speed, done}
var _bx := 0.0
var _bx_vel := 0.0
var _target_x := -1.0
var _caught := 0
var _bad_caught := 0
var _streak := 0
var _label: Label
var _fb: Label


func _autoplay() -> Dictionary:
	var n: int = int(params.get("count", 15))
	return {"caught": n, "score": 1.0, "won": true}


func _play() -> Dictionary:
	_area = make_panel(params.get("title", "Catch!"), params.get("hint", "Slide to move the basket - catch the good ones!"), Vector2(820, 600))
	await get_tree().process_frame
	var sz := _area.size
	_basket = leela.ui.icon_rect("keep_pot", int(BASKET.x))
	_basket.size = BASKET
	_basket.pivot_offset = Vector2(BASKET.x * 0.5, BASKET.y)
	_bx = sz.x * 0.5
	_basket.position = Vector2(_bx - BASKET.x * 0.5, sz.y - BASKET.y)
	_area.add_child(_basket)
	_label = leela.ui.label("", 26, UI.INK)
	_label.position = Vector2(10, 4)
	_area.add_child(_label)
	_fb = leela.ui.label("", 30, UI.VERMILION, Art.fonts.display)
	_fb.size = Vector2(sz.x, 40)
	_fb.position = Vector2(0, sz.y - BASKET.y - 70)
	_fb.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_fb.pivot_offset = Vector2(sz.x * 0.5, 20)
	_fb.modulate.a = 0.0
	_area.add_child(_fb)
	await countdown(_area)

	var count: int = params.get("count", 15)
	var seconds: float = params.get("seconds", 25.0)
	var has_bad: bool = params.has("bad") and str(params.bad) != ""
	# spawn schedule: good items evenly spread, bad ones mixed in
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var schedule: Array = []
	for i in count:
		schedule.append({"at": (i + rng.randf() * 0.7) * (seconds * 0.85 / count), "bad": false})
	if has_bad:
		for i in int(ceil(count * 0.35)):
			schedule.append({"at": rng.randf() * seconds * 0.85, "bad": true})
	schedule.sort_custom(func(a, b): return a.at < b.at)
	var t := 0.0
	var idx := 0
	while idx < schedule.size() or not _items.is_empty():
		await get_tree().process_frame
		var dt := minf(get_process_delta_time(), 0.05)
		t += dt
		while idx < schedule.size() and schedule[idx].at <= t:
			_spawn(schedule[idx].bad, rng, sz)
			idx += 1
		_move_basket(dt, sz)
		_update_items(dt, sz)
		_label.text = "%d / %d%s" % [_caught, count, ("  x%d" % _streak) if _streak >= 3 else ""]
	var score := clampf((_caught - 0.5 * _bad_caught) / maxf(1.0, count), 0.0, 1.0)
	await result_banner("Wonderful!" if score >= 0.8 else ("Well caught!" if score >= 0.5 else "Good try!"), score >= 0.5)
	return {"caught": _caught, "score": score, "won": score >= 0.5}


func _spawn(bad: bool, rng: RandomNumberGenerator, sz: Vector2) -> void:
	var icon_name := str(params.bad) if bad else str(params.get("item", "item_flower"))
	var icon := leela.ui.icon_rect(icon_name, int(ITEM))
	icon.size = Vector2(ITEM, ITEM)
	icon.pivot_offset = Vector2(ITEM, ITEM) * 0.5
	var base_x := rng.randf_range(24.0, sz.x - ITEM - 24.0)
	icon.position = Vector2(base_x, -ITEM)
	if bad:
		icon.modulate = Color(0.7, 0.55, 0.55)
	_area.add_child(icon)
	var light_item := (not bad) and (icon_name.contains("flower") or icon_name.contains("petal") or icon_name.contains("leaf"))
	_items.append({
		"node": icon,
		"bad": bad,
		"base_x": base_x,
		"age": 0.0,
		"vy": rng.randf_range(40.0, 75.0),
		"grav": rng.randf_range(120.0, 165.0) if light_item else rng.randf_range(220.0, 300.0),
		"max_vy": rng.randf_range(200.0, 245.0) if light_item else rng.randf_range(310.0, 380.0),
		"sway_amp": rng.randf_range(18.0, 34.0) if light_item else rng.randf_range(0.0, 6.0),
		"sway_freq": rng.randf_range(2.2, 3.6),
		"phase": rng.randf() * TAU,
		"spin": rng.randf_range(-2.4, 2.4),
	})


func _move_basket(dt: float, sz: Vector2) -> void:
	var axis := Input.get_axis("move_left", "move_right")
	var prev_x := _bx
	if absf(axis) > 0.1:
		_target_x = -1.0
		_bx_vel = move_toward(_bx_vel, axis * 600.0, 2800.0 * dt)
		_bx += _bx_vel * dt
	elif _target_x >= 0.0:
		_bx = move_toward(_bx, _target_x, 1450.0 * dt)
		_bx_vel = (_bx - prev_x) / maxf(dt, 0.001)
	else:
		_bx_vel = move_toward(_bx_vel, 0.0, 3200.0 * dt)
		_bx += _bx_vel * dt
	_bx = clampf(_bx, BASKET.x * 0.5, sz.x - BASKET.x * 0.5)
	_basket.position.x = _bx - BASKET.x * 0.5
	_basket.rotation = lerpf(_basket.rotation, clampf(_bx_vel * 0.00024, -0.18, 0.18), 1.0 - exp(-dt * 14.0))


func _update_items(dt: float, sz: Vector2) -> void:
	var rim := sz.y - BASKET.y + 18.0
	for it in _items.duplicate():
		var n: Control = it.node
		it.age += dt
		var prev_bottom := n.position.y + ITEM
		it.vy = minf(it.max_vy, it.vy + it.grav * dt)
		n.position.y += it.vy * dt
		if it.sway_amp > 0.1:
			n.position.x = clampf(it.base_x + sin(it.age * it.sway_freq + it.phase) * it.sway_amp, 6.0, sz.x - ITEM - 6.0)
		n.rotation += it.spin * dt
		var cx := n.position.x + ITEM * 0.5
		var bottom := n.position.y + ITEM
		# Swept vertical band check prevents tunneling on frame-rate dips
		if bottom >= rim and prev_bottom <= rim + 42.0 and absf(cx - _bx) < BASKET.x * 0.5 + 14.0:
			_items.erase(it)
			_on_catch(it, n)
		elif n.position.y > sz.y:
			_items.erase(it)
			if not it.bad:
				_streak = 0
			n.queue_free()


func _on_catch(it: Dictionary, n: Control) -> void:
	if it.bad:
		_bad_caught += 1
		_streak = 0
		Audio.sfx("miss", 0.5)
		_say("Oops!", UI.INK_SOFT)
		_basket.rotation = 0.20
	else:
		_caught += 1
		_streak += 1
		Audio.sfx("sparkle" if _caught % 3 else "chime", 0.5, 1.0 + minf(_streak * 0.035, 0.48))
		if _streak >= 3 and _streak % 3 == 0:
			_say("Streak x%d!" % _streak, UI.VERMILION)
		elif _caught % 5 == 0:
			_say("Lovely!", UI.VERMILION)
	_basket.scale = Vector2(1.16, 0.84)
	create_tween().tween_property(_basket, "scale", Vector2.ONE, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	var tw := create_tween().set_parallel()
	tw.tween_property(n, "scale", Vector2.ZERO, 0.15)
	tw.tween_property(n, "position:y", n.position.y + 20, 0.15)
	tw.chain().tween_callback(n.queue_free)


func _say(text: String, col: Color) -> void:
	_fb.text = text
	_fb.add_theme_color_override("font_color", col)
	_fb.modulate.a = 1.0
	_fb.scale = Vector2(0.7, 0.7)
	var tw := create_tween()
	tw.tween_property(_fb, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(_fb, "modulate:a", 0.0, 0.4).set_delay(0.3)


func _input(e: InputEvent) -> void:
	var p := Vector2.INF
	if e is InputEventMouseMotion or e is InputEventScreenDrag:
		p = e.position
	elif (e is InputEventMouseButton or e is InputEventScreenTouch) and e.pressed:
		p = e.position
	if p != Vector2.INF and _area:
		_target_x = clampf(p.x - _area.global_position.x, 0.0, _area.size.x)
