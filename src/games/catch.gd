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
var _target_x := -1.0
var _caught := 0
var _bad_caught := 0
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
		_label.text = "%d / %d" % [_caught, count]
	var score := clampf((_caught - 0.5 * _bad_caught) / maxf(1.0, count), 0.0, 1.0)
	await result_banner("Wonderful!" if score >= 0.8 else ("Well caught!" if score >= 0.5 else "Good try!"), score >= 0.5)
	return {"caught": _caught, "score": score, "won": score >= 0.5}


func _spawn(bad: bool, rng: RandomNumberGenerator, sz: Vector2) -> void:
	var icon := leela.ui.icon_rect(str(params.bad) if bad else params.get("item", "item_flower"), int(ITEM))
	icon.size = Vector2(ITEM, ITEM)
	icon.pivot_offset = Vector2(ITEM, ITEM) * 0.5
	icon.position = Vector2(rng.randf_range(10, sz.x - ITEM - 10), -ITEM)
	if bad:
		icon.modulate = Color(0.7, 0.55, 0.55)
	_area.add_child(icon)
	_items.append({"node": icon, "bad": bad, "speed": rng.randf_range(170.0, 240.0), "spin": rng.randf_range(-2, 2)})


func _move_basket(dt: float, sz: Vector2) -> void:
	var axis := Input.get_axis("move_left", "move_right")
	if absf(axis) > 0.1:
		_target_x = -1.0
		_bx += axis * 560.0 * dt
	elif _target_x >= 0.0:
		_bx = move_toward(_bx, _target_x, 1400.0 * dt)
	_bx = clampf(_bx, BASKET.x * 0.5, sz.x - BASKET.x * 0.5)
	_basket.position.x = _bx - BASKET.x * 0.5
	_basket.rotation = clampf((_target_x - _bx) * 0.0006 if _target_x >= 0.0 else axis * 0.08, -0.15, 0.15)


func _update_items(dt: float, sz: Vector2) -> void:
	var rim := sz.y - BASKET.y + 18.0
	for it in _items.duplicate():
		var n: Control = it.node
		n.position.y += it.speed * dt
		n.rotation += it.spin * dt
		var cx := n.position.x + ITEM * 0.5
		var bottom := n.position.y + ITEM
		if bottom >= rim and bottom <= rim + 40.0 and absf(cx - _bx) < BASKET.x * 0.5 + 14.0:
			_items.erase(it)
			_on_catch(it, n)
		elif n.position.y > sz.y:
			_items.erase(it)
			n.queue_free()


func _on_catch(it: Dictionary, n: Control) -> void:
	if it.bad:
		_bad_caught += 1
		Audio.sfx("miss", 0.5)
		_say("Oops!", UI.INK_SOFT)
		_basket.rotation = 0.15
	else:
		_caught += 1
		Audio.sfx("sparkle" if _caught % 3 else "chime", 0.5, 1.0 + minf(_caught * 0.02, 0.4))
		if _caught % 5 == 0:
			_say("Lovely!", UI.VERMILION)
	_basket.scale = Vector2(1.15, 0.85)
	create_tween().tween_property(_basket, "scale", Vector2.ONE, 0.2).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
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
