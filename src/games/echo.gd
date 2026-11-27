extends MiniGame
## Kṛṣṇa plays a tune on four lotus pads; play it back.
## Tap / click the pads, keys 1-4, arrow keys (left, up, down, right) or the
## gamepad d-pad. params: title, hint, rounds (3..5, default 4),
## start_len (default 3). Each round the tune grows by one note; a wrong
## note replays the tune (two tries per round, never punishing).
## result: score 0..1, rounds (rounds cleared), won

signal pad_tapped(i: int)

const PITCH := [0.84, 1.0, 1.19, 1.5]
const COLORS := [Color("b8452e"), Color("c8963e"), Color("2f6f73"), Color("8a4f7d")]
# diamond layout: 0 left, 1 top, 2 bottom, 3 right
const OFFSETS := [Vector2(-190, 0), Vector2(0, -100), Vector2(0, 100), Vector2(190, 0)]

var _pads: Array[Control] = []
var _glow: Array[float] = [0.0, 0.0, 0.0, 0.0]
var _accept := false
var _status: Label
var _flute: TextureRect
var _dots: Label


func _autoplay() -> Dictionary:
	return {"score": 1.0, "rounds": int(params.get("rounds", 4)), "won": true}


func _play() -> Dictionary:
	var area := make_panel(params.get("title", "Kṛṣṇa's flute"), params.get("hint", "Listen to the flute, then play the same notes back."), Vector2(820, 580))
	await get_tree().process_frame
	var c := area.size * 0.5 + Vector2(0, 20)
	for i in 4:
		_make_pad(area, i, c + OFFSETS[i])
	_flute = leela.ui.icon_rect("flute", 70)
	_flute.position = Vector2(c.x - 35, 0)
	_flute.pivot_offset = Vector2(35, 35)
	area.add_child(_flute)
	_status = leela.ui.label("", 28, UI.INK, Art.fonts.display)
	_status.position = Vector2(0, area.size.y - 44)
	_status.size = Vector2(area.size.x, 40)
	_status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	area.add_child(_status)
	_dots = leela.ui.label("", 26, UI.GOLD)
	_dots.position = Vector2(10, 6)
	area.add_child(_dots)

	var rounds: int = clampi(int(params.get("rounds", 4)), 3, 5)
	var seq: Array[int] = []
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	for i in int(params.get("start_len", 3)) - 1:
		seq.append(rng.randi() % 4)
	var cleared := 0
	for r in rounds:
		seq.append(rng.randi() % 4)
		_dots.text = "Round %d / %d" % [r + 1, rounds]
		var ok := false
		for attempt in 2:
			await _listen(seq)
			ok = await _repeat(seq)
			if ok:
				break
			_status.text = "Almost! Listen once more…"
			await get_tree().create_timer(0.9).timeout
		if ok:
			cleared += 1
			_status.text = "Beautiful!"
			Audio.sfx("success", 0.6)
			for i in 4:
				_light(i, 0.15)
			await get_tree().create_timer(0.8).timeout
	var score := float(cleared) / rounds
	await result_banner("Kṛṣṇa smiles!" if score >= 0.5 else "What a sweet tune!", score >= 0.5)
	return {"score": score, "rounds": cleared, "won": score >= 0.5}


func _make_pad(area: Control, i: int, at: Vector2) -> void:
	var pad := Control.new()
	pad.custom_minimum_size = Vector2(130, 130)
	pad.size = Vector2(130, 130)
	pad.position = at - Vector2(65, 65)
	pad.pivot_offset = Vector2(65, 65)
	pad.mouse_filter = Control.MOUSE_FILTER_STOP
	pad.draw.connect(func():
		var g: float = _glow[i]
		var col: Color = COLORS[i]
		pad.draw_circle(Vector2(65, 70), 62, Color(0, 0, 0, 0.18))
		pad.draw_circle(Vector2(65, 65), 60, col.lerp(Color.WHITE, g * 0.55))
		pad.draw_arc(Vector2(65, 65), 60, 0, TAU, 40, UI.INK, 4.0, true)
		if g > 0.01:
			pad.draw_arc(Vector2(65, 65), 60 + 10 * g, 0, TAU, 40, Color(1, 0.95, 0.7, g), 5.0, true))
	pad.gui_input.connect(func(e: InputEvent):
		if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
			_press(i))
	var lotus := leela.ui.icon_rect("lotus", 76)
	lotus.position = Vector2(27, 20)
	pad.add_child(lotus)
	var n := leela.ui.label(str(i + 1), 24, Color("fbefe0"), Art.fonts.display)
	n.position = Vector2(56, 92)
	n.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pad.add_child(n)
	area.add_child(pad)
	_pads.append(pad)


func _process(delta: float) -> void:
	for i in _pads.size():
		if _glow[i] > 0.0:
			_glow[i] = maxf(0.0, _glow[i] - delta * 2.5)
			_pads[i].queue_redraw()


func _light(i: int, vol := 0.8) -> void:
	_glow[i] = 1.0
	Audio.sfx("chime", vol, PITCH[i])
	var p := _pads[i]
	p.scale = Vector2(1.18, 1.18)
	create_tween().tween_property(p, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _listen(seq: Array[int]) -> void:
	_accept = false
	_status.text = "Listen…"
	_flute.rotation = 0.0
	await get_tree().create_timer(0.7).timeout
	for i in seq:
		_light(i)
		_flute.rotation = randf_range(-0.2, 0.2)
		await get_tree().create_timer(0.62).timeout
	_flute.rotation = 0.0


func _repeat(seq: Array[int]) -> bool:
	_status.text = "Your turn!"
	_accept = true
	var k := 0
	while k < seq.size():
		var i: int = await pad_tapped
		if i == seq[k]:
			k += 1
			_status.text = "%d / %d" % [k, seq.size()]
		else:
			_accept = false
			Audio.sfx("miss", 0.4)
			var p := _pads[i]
			var tw := create_tween()
			for s in [8, -8, 5, 0]:
				tw.tween_property(p, "rotation", s * 0.01, 0.05)
			return false
	_accept = false
	return true


func _press(i: int) -> void:
	if not _accept:
		return
	_light(i)
	pad_tapped.emit(i)


func _input(e: InputEvent) -> void:
	var i := -1
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_1, KEY_LEFT, KEY_A: i = 0
			KEY_2, KEY_UP, KEY_W: i = 1
			KEY_3, KEY_DOWN, KEY_S: i = 2
			KEY_4, KEY_RIGHT, KEY_D: i = 3
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_DPAD_LEFT, JOY_BUTTON_X: i = 0
			JOY_BUTTON_DPAD_UP, JOY_BUTTON_Y: i = 1
			JOY_BUTTON_DPAD_DOWN, JOY_BUTTON_A: i = 2
			JOY_BUTTON_DPAD_RIGHT, JOY_BUTTON_B: i = 3
	if i >= 0:
		_press(i)
		get_viewport().set_input_as_handled()
