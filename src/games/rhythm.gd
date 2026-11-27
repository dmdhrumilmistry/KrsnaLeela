extends MiniGame
## Hit lotus notes as they reach the ring, in time with the music.
## params: title, hint, music (rasa/kirtan/vraja_day/danger/battle/mathura),
##   beats (16..40, default 24), icon (note icon, default "lotus"),
##   lanes (1 = one button: tap / Space / E / A-button; 2 = left/right:
##   keys A D or arrows, d-pad, tap the left/right half of the screen).
## result: score 0..1, hits, misses, won (score >= 0.5)

const PERFECT := 0.08
const GOOD := 0.16
const TRAVEL := 1.5                 # seconds a note takes to fall to the ring
const RING_R := 44.0

var _beat := 0.625
var _first := 0.0
var _song := 0.0                    # our own steady clock, gently synced to the music
var _lanes := 1
var _sz := Vector2.ZERO
var _ring_y := 0.0
var _cols: Array[float] = []
var _notes: Array = []              # {t, lane, node, done}
var _running := false
var _perfect := 0
var _good := 0
var _missed := 0
var _combo := 0
var _fx: Label
var _combo_label: Label
var _rings: Control
var _flash: Array[float] = [0.0, 0.0]


func _autoplay() -> Dictionary:
	var n: int = int(params.get("beats", 24) * 0.7)
	return {"score": 0.9, "hits": n, "misses": 1, "won": true}


func _play() -> Dictionary:
	var track: String = params.get("music", "vraja_day")
	var info := Audio.music_info(track)
	_beat = 60.0 / float(info.get("bpm", 96))
	_first = float(info.get("first_beat_sec", 0.0))
	_lanes = clampi(int(params.get("lanes", 1)), 1, 2)
	var hint: String = params.get("hint", "Press when a lotus reaches the ring!" if _lanes == 1 else "Left and right: A / D, arrows, or tap each side!")
	var area := make_panel(params.get("title", "Kirtan"), hint, Vector2(820, 640))
	await get_tree().process_frame
	_sz = area.size
	_ring_y = _sz.y - 80.0
	_cols = [_sz.x * 0.5] if _lanes == 1 else [_sz.x * 0.33, _sz.x * 0.67]
	_build(area)
	var prev := Audio.current_music()
	Audio.music(track, 0.3)
	await get_tree().create_timer(0.5).timeout
	_song = Audio.music_position()
	_running = true
	await countdown(area)
	_make_pattern(int(clampi(params.get("beats", 24), 16, 40)))
	var last_t: float = _notes[_notes.size() - 1].t
	while _song < last_t + 0.8:
		await get_tree().process_frame
	_running = false
	if prev != track:
		Audio.music(prev, 1.0)
	var total := maxf(1.0, float(_notes.size()))
	var score := clampf((_perfect + _good * 0.7) / total, 0.0, 1.0)
	var won := score >= 0.5
	await result_banner("Wonderful!" if score > 0.8 else ("Lovely!" if won else "Keep the beat in your heart!"), won)
	return {"score": score, "hits": _perfect + _good, "misses": _missed, "won": won}


func _build(area: Control) -> void:
	# lane guides and target rings are drawn on one Control
	_rings = Control.new()
	_rings.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rings.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_rings.draw.connect(_draw_rings)
	area.add_child(_rings)
	_fx = leela.ui.label("", 34, UI.VERMILION, Art.fonts.display)
	_fx.position = Vector2(0, _ring_y - 130)
	_fx.size = Vector2(_sz.x, 44)
	_fx.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_fx.pivot_offset = Vector2(_sz.x * 0.5, 22)
	_fx.mouse_filter = Control.MOUSE_FILTER_IGNORE
	area.add_child(_fx)
	_combo_label = leela.ui.label("", 22, UI.INK_SOFT)
	_combo_label.position = Vector2(10, 4)
	area.add_child(_combo_label)
	var keys := ["Space / tap"] if _lanes == 1 else ["A / left", "D / right"]
	for i in _lanes:
		var k := leela.ui.label(keys[i], 18, UI.INK_SOFT)
		k.size = Vector2(160, 24)
		k.position = Vector2(_cols[i] - 80, _ring_y + RING_R + 4)
		k.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		area.add_child(k)


func _draw_rings() -> void:
	var phase := fposmod(_song - _first, _beat) / _beat
	var pulse := 1.0 + 0.12 * maxf(0.0, 1.0 - phase * 4.0)
	for i in _lanes:
		var c := Vector2(_cols[i], _ring_y)
		_rings.draw_line(Vector2(c.x, 0), Vector2(c.x, _ring_y - RING_R), Color(UI.GOLD, 0.35), 3.0)
		_rings.draw_circle(c, RING_R * pulse, Color(UI.GOLD, 0.18 + _flash[i] * 0.5))
		_rings.draw_arc(c, RING_R * pulse, 0, TAU, 40, UI.GOLD, 4.0, true)
		_rings.draw_arc(c, RING_R * (1.0 + _flash[i] * 0.5), 0, TAU, 40, Color(UI.VERMILION, _flash[i]), 3.0, true)


## Quarter notes mixed with the occasional eighth, never more than a few in a row.
func _make_pattern(beats: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var b0 := ceili((_song - _first + TRAVEL + 0.3) / _beat)
	var lane := 0
	var last_eighth := -9
	for i in beats:
		var times: Array[float] = []
		if i % 4 == 0 or rng.randf() < 0.65:
			times.append(float(i))
		if i - last_eighth > 2 and i % 4 != 3 and rng.randf() < 0.28 and not times.is_empty():
			times.append(i + 0.5)
			last_eighth = i
		for bt in times:
			if _lanes == 2 and rng.randf() > 0.4:
				lane = rng.randi() % 2
			var icon := leela.ui.icon_rect(params.get("icon", "lotus") if lane == 0 else "item_flower", 58)
			icon.size = Vector2(58, 58)
			icon.pivot_offset = Vector2(29, 29)
			icon.position = Vector2(_cols[lane] - 29, -80)
			icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
			_rings.add_child(icon)
			_notes.append({"t": _first + (b0 + bt) * _beat, "lane": lane, "node": icon, "done": false})


func _process(delta: float) -> void:
	if not _running:
		return
	_song += delta
	# keep the clock locked to the music's beat grid (handles looping tracks)
	var err := fposmod(Audio.music_position() - _song + _beat * 0.5, _beat) - _beat * 0.5
	_song += clampf(err, -0.05, 0.05) * minf(1.0, delta * 4.0)
	for n in _notes:
		if n.done:
			continue
		var dt: float = n.t - _song
		var node: Control = n.node
		node.position.y = lerpf(_ring_y, -80.0, clampf(dt / TRAVEL, 0.0, 1.2)) - 29.0 if dt < TRAVEL else -90.0
		if dt < -GOOD:
			n.done = true
			_register_miss(node)
	for i in 2:
		_flash[i] = maxf(0.0, _flash[i] - delta * 4.0)
	_rings.queue_redraw()


func _register_miss(node: Control) -> void:
	_missed += 1
	_combo = 0
	_combo_label.text = ""
	var tw := create_tween()
	tw.tween_property(node, "modulate:a", 0.0, 0.3)
	tw.tween_callback(node.queue_free)


func _hit(lane: int) -> void:
	# lane -1: whichever note is nearest (single-button play on two lanes)
	var best: Dictionary = {}
	var best_d := GOOD + 0.001
	for n in _notes:
		if n.done or (lane >= 0 and n.lane != lane):
			continue
		var d := absf(n.t - _song)
		if d < best_d:
			best_d = d
			best = n
	if best.is_empty():
		Audio.sfx("ui_hover", 0.3)
		return
	best.done = true
	var perfect := best_d <= PERFECT
	if perfect:
		_perfect += 1
	else:
		_good += 1
	_combo += 1
	var l: int = best.lane
	_flash[l] = 1.0
	Audio.sfx("drum_dha" if l == 0 else "drum_tin", 0.8, 1.0 if perfect else 0.92)
	if perfect:
		Audio.sfx("kartal", 0.35)
	_say_fx("Perfect!" if perfect else "Good", UI.VERMILION if perfect else UI.GOLD, _cols[l])
	_combo_label.text = "x%d" % _combo if _combo > 2 else ""
	var node: Control = best.node
	var tw := create_tween().set_parallel()
	tw.tween_property(node, "scale", Vector2(1.7, 1.7), 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(node, "modulate:a", 0.0, 0.22)
	tw.chain().tween_callback(node.queue_free)


func _say_fx(text: String, col: Color, x: float) -> void:
	_fx.text = text
	_fx.add_theme_color_override("font_color", col)
	_fx.position.x = x - _sz.x * 0.5 if _lanes == 2 else 0.0
	_fx.scale = Vector2(0.7, 0.7)
	_fx.modulate.a = 1.0
	var tw := create_tween()
	tw.tween_property(_fx, "scale", Vector2.ONE, 0.18).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(_fx, "modulate:a", 0.0, 0.4).set_delay(0.25)


func _input(e: InputEvent) -> void:
	if not _running:
		return
	var lane := -2
	if e is InputEventKey and e.pressed and not e.echo:
		if _lanes == 2 and e.keycode in [KEY_A, KEY_LEFT]:
			lane = 0
		elif _lanes == 2 and e.keycode in [KEY_D, KEY_RIGHT]:
			lane = 1
		elif e.is_action_pressed("interact"):
			lane = -1 if _lanes == 2 else 0
	elif e is InputEventJoypadButton and e.pressed:
		if _lanes == 2 and e.button_index == JOY_BUTTON_DPAD_LEFT:
			lane = 0
		elif _lanes == 2 and e.button_index == JOY_BUTTON_DPAD_RIGHT:
			lane = 1
		elif e.is_action_pressed("interact"):
			lane = -1 if _lanes == 2 else 0
	elif (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed):
		var half := get_viewport().get_visible_rect().size.x * 0.5
		lane = 0 if _lanes == 1 else (0 if e.position.x < half else 1)
	if lane > -2:
		_hit(lane)
		get_viewport().set_input_as_handled()
