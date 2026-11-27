extends MiniGame
## Butter hides under one of the clay pots; the pots shuffle; find it.
## params: title, hint, pots (3..4, default 3), swaps (default 6),
##   speed (shuffle speed multiplier, default 1.0), prize_icon (default "item_butter").
## Pick with click / tap, or left/right + action button. Two guesses.
## result: won (found it), score (1 first try, 0.5 second try, 0 not found)

signal picked(i: int)

const POT := 150.0

var _slots: Array[Vector2] = []
var _pots: Array[Control] = []       # container per pot (butter sits inside, pot lid on top)
var _caps: Array[Control] = []
var _order: Array[int] = []          # _order[slot] = pot index
var _prize := 0
var _focus := 0
var _accept := false
var _status: Label
var _marker: TextureRect


func _autoplay() -> Dictionary:
	return {"won": true, "score": 1.0}


func _play() -> Dictionary:
	var n := clampi(int(params.get("pots", 3)), 3, 4)
	var area := make_panel(params.get("title", "Where is the butter?"), params.get("hint", "Watch the pots, then pick the one hiding the butter!"), Vector2(860, 500))
	await get_tree().process_frame
	var spacing := minf(210.0, (area.size.x - 100.0) / n)
	var y := area.size.y * 0.5 - 20.0
	for s in n:
		_slots.append(Vector2(area.size.x * 0.5 + (s - (n - 1) * 0.5) * spacing - POT * 0.5, y))
		_order.append(s)
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	_prize = rng.randi() % n
	for i in n:
		_make_pot(area, i)
	_status = leela.ui.label("", 28, UI.INK, Art.fonts.display)
	_status.position = Vector2(0, area.size.y - 50)
	_status.size = Vector2(area.size.x, 40)
	_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	area.add_child(_status)
	_marker = leela.ui.icon_rect("hand", 48)
	_marker.visible = false
	area.add_child(_marker)
	await get_tree().create_timer(0.4).timeout

	# show the prize, then hide it
	_status.text = "Look closely…"
	await _lift(_prize, true)
	await get_tree().create_timer(0.7).timeout
	await _lift(_prize, false)
	for p in _pots:
		(p.get_child(0) as Control).visible = false
	_status.text = "Shuffling!"
	var speed := maxf(0.3, float(params.get("speed", 1.0)))
	for k in int(params.get("swaps", 6)):
		var a := rng.randi() % n
		var b := (a + 1 + rng.randi() % (n - 1)) % n
		await _swap(a, b, 0.45 / speed)
	# guess
	var found := false
	var tries := 0
	while tries < 2 and not found:
		_status.text = "Which pot?" if tries == 0 else "Try another one!"
		_accept = true
		_focus = clampi(_focus, 0, n - 1)
		_show_focus()
		var choice: int = await picked
		_accept = false
		_marker.visible = false
		tries += 1
		if choice == _prize:
			found = true
		else:
			Audio.sfx("miss", 0.4)
			await _lift(choice, true)
			_status.text = "Empty!" if tries < 2 else "Not this one!"
			await get_tree().create_timer(0.6).timeout
			await _lift(choice, false)
	_pots[_prize].get_child(0).visible = true
	await _lift(_prize, true)
	if found:
		Audio.sfx("success", 0.7)
		Audio.sfx("butter_squelch", 0.6)
	var butter := _pots[_prize].get_child(0) as Control
	var tw := create_tween()
	tw.tween_property(butter, "scale", Vector2(1.5, 1.5), 0.25).set_trans(Tween.TRANS_BACK)
	tw.tween_property(butter, "scale", Vector2.ONE, 0.2)
	await result_banner("You found it!" if found else "Here it was!", found)
	return {"won": found, "score": (1.0 if tries == 1 else 0.5) if found else 0.0}


func _make_pot(area: Control, i: int) -> void:
	var box := Control.new()
	box.size = Vector2(POT, POT)
	box.position = _slots[i]
	box.pivot_offset = Vector2(POT * 0.5, POT * 0.5)
	var prize := leela.ui.icon_rect(params.get("prize_icon", "item_butter"), 80)
	prize.size = Vector2(80, 80)
	prize.position = Vector2(35, 70)
	prize.pivot_offset = Vector2(40, 40)
	prize.visible = i == _prize
	box.add_child(prize)           # child 0: the prize
	var cap := leela.ui.icon_rect("keep_pot", int(POT))
	cap.size = Vector2(POT, POT)
	cap.pivot_offset = Vector2(POT * 0.5, POT * 0.5)
	cap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	box.add_child(cap)             # child 1: the pot
	box.mouse_filter = Control.MOUSE_FILTER_STOP
	box.gui_input.connect(func(e: InputEvent):
		if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			_choose(i))
	area.add_child(box)
	_pots.append(box)
	_caps.append(cap)


func _lift(i: int, up: bool) -> void:
	var cap := _caps[i]
	var tw := create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(cap, "position:y", -70.0 if up else 0.0, 0.3)
	Audio.sfx("ui_hover", 0.5, 0.9 if up else 1.1)
	await tw.finished


## Swap the pots in two slots with an arc so they pass each other.
func _swap(a: int, b: int, dur: float) -> void:
	var pa := _order.find(a)
	var pb := _order.find(b)
	_order[pa] = b
	_order[pb] = a
	var tw := create_tween().set_parallel()
	_arc(tw, _pots[a], _slots[pb], dur, -34.0)
	_arc(tw, _pots[b], _slots[pa], dur, 34.0)
	Audio.sfx("whoosh", 0.4, randf_range(0.9, 1.2))
	await tw.finished


func _arc(tw: Tween, node: Control, to: Vector2, dur: float, lift: float) -> void:
	var from := node.position
	tw.tween_method(func(t: float):
		node.position = from.lerp(to, t) + Vector2(0, sin(t * PI) * lift), 0.0, 1.0, dur)


func _show_focus() -> void:
	_marker.visible = true
	var slot := _order.find(_focus)
	_marker.position = _slots[slot] + Vector2(POT * 0.5 - 24, -40)


func _choose(i: int) -> void:
	if _accept:
		Audio.sfx("ui_click", 0.5)
		picked.emit(i)


func _input(e: InputEvent) -> void:
	if not _accept:
		return
	var is_pointer := e is InputEventMouseButton or e is InputEventScreenTouch
	if e is InputEventKey and e.pressed and not e.echo and e.keycode in [KEY_LEFT, KEY_A, KEY_RIGHT, KEY_D] \
			or (e is InputEventJoypadButton and e.pressed and e.button_index in [JOY_BUTTON_DPAD_LEFT, JOY_BUTTON_DPAD_RIGHT]):
		var dir := -1
		if e is InputEventKey:
			dir = 1 if e.keycode in [KEY_RIGHT, KEY_D] else -1
		else:
			dir = 1 if e.button_index == JOY_BUTTON_DPAD_RIGHT else -1
		var slot := clampi(_order.find(_focus) + dir, 0, _pots.size() - 1)
		_focus = _order[slot]
		_show_focus()
		Audio.sfx("ui_hover", 0.4)
		get_viewport().set_input_as_handled()
	elif e.is_action_pressed("interact") and not is_pointer:
		_choose(_focus)
		get_viewport().set_input_as_handled()
