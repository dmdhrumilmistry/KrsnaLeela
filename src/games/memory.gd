extends MiniGame
## Flip two cards at a time and match the pairs.
## params: title, hint, icons [icon names — each becomes a pair, 3..8],
##   seconds (time limit, default 60; 0 = none)
## Cards are Buttons: click / tap, or arrows / d-pad to move focus and the
## action button to flip.
## result: moves, won (all pairs found), score (1.0 efficient .. 0.4 many moves;
##   0.8 * matched/pairs if time ran out)

var _cards: Array[Button] = []
var _faces: Array[String] = []
var _up: Array[int] = []
var _matched := 0
var _moves := 0
var _busy := false
var _pairs := 0
var _moves_label: Label


func _autoplay() -> Dictionary:
	var n: int = (params.get("icons", []) as Array).size()
	return {"moves": n + 2, "won": true, "score": 0.9}


func _play() -> Dictionary:
	var icons: Array = params.get("icons", ["keep_lotus", "flute", "keep_conch", "item_butter", "keep_feather", "keep_bell"])
	icons = icons.slice(0, 8)
	_pairs = icons.size()
	var area := make_panel(params.get("title", "Match the pairs"), params.get("hint", "Turn over two cards at a time and find the matching pairs."), Vector2(860, 620))
	await get_tree().process_frame
	for ic in icons:
		_faces.append(ic)
		_faces.append(ic)
	_faces.shuffle()
	var n := _faces.size()
	var cols := 4 if n <= 8 else (5 if n <= 10 else 6)
	if n == 12:
		cols = 4
	var rows := ceili(float(n) / cols)
	var gap := 10.0
	var side := minf((area.size.x - gap * (cols - 1)) / cols, (area.size.y - 50.0 - gap * (rows - 1)) / rows)
	side = minf(side, 130.0)
	var grid := GridContainer.new()
	grid.columns = cols
	grid.add_theme_constant_override("h_separation", int(gap))
	grid.add_theme_constant_override("v_separation", int(gap))
	grid.position = Vector2((area.size.x - (side * cols + gap * (cols - 1))) * 0.5, 36)
	area.add_child(grid)
	for i in n:
		var b := Button.new()
		b.custom_minimum_size = Vector2(side, side)
		b.expand_icon = true
		b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.vertical_icon_alignment = VERTICAL_ALIGNMENT_CENTER
		b.add_theme_constant_override("icon_max_width", int(side * 0.62))
		b.pressed.connect(_flip.bind(i))
		grid.add_child(b)
		_cards.append(b)
		_show_back(b)
	_moves_label = leela.ui.label("Moves: 0", 24, UI.INK_SOFT)
	_moves_label.position = Vector2(8, 4)
	area.add_child(_moves_label)
	var timer_label := leela.ui.label("", 24, UI.VERMILION, Art.fonts.display)
	timer_label.size = Vector2(160, 30)
	timer_label.position = Vector2(area.size.x - 168, 4)
	timer_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	area.add_child(timer_label)
	_cards[0].grab_focus()
	var limit: float = params.get("seconds", 60.0)
	var t := 0.0
	while _matched < _pairs and (limit <= 0.0 or t < limit):
		await get_tree().process_frame
		t += get_process_delta_time()
		if limit > 0.0:
			timer_label.text = "%d s" % maxi(0, int(ceil(limit - t)))
	var won := _matched >= _pairs
	var score := 0.8 * float(_matched) / _pairs
	if won:
		score = clampf(1.0 - float(_moves - _pairs) / (_pairs * 3.0), 0.4, 1.0)
	for b in _cards:
		b.disabled = true
	await result_banner("All matched!" if won else "Time's up — well tried!", won)
	return {"moves": _moves, "won": won, "score": score}


func _show_back(b: Button) -> void:
	b.icon = Art.icon("lotus")
	b.modulate = Color(0.75, 0.9, 0.9)
	b.text = ""


func _show_face(b: Button, i: int) -> void:
	b.icon = Art.icon(_faces[i])
	b.modulate = Color.WHITE


## Squash the card sideways, swap the picture, and open it again.
func _turn(b: Button, to_face: bool, i: int) -> void:
	b.pivot_offset = b.size * 0.5
	var tw := create_tween()
	tw.tween_property(b, "scale:x", 0.0, 0.1)
	tw.tween_callback(func(): _show_face(b, i) if to_face else _show_back(b))
	tw.tween_property(b, "scale:x", 1.0, 0.1)
	await tw.finished


func _flip(i: int) -> void:
	if _busy or _up.has(i) or _cards[i].disabled:
		return
	_busy = true
	Audio.sfx("ui_click", 0.5, 1.0 + _up.size() * 0.15)
	_up.append(i)
	await _turn(_cards[i], true, i)
	if _up.size() < 2:
		_busy = false
		return
	_moves += 1
	_moves_label.text = "Moves: %d" % _moves
	var a: int = _up[0]
	var c: int = _up[1]
	if _faces[a] == _faces[c]:
		_matched += 1
		Audio.sfx("chime", 0.7, 1.0 + _matched * 0.1)
		Audio.sfx("sparkle", 0.4)
		for k in [a, c]:
			var b := _cards[k]
			b.disabled = true
			b.modulate = Color(1.0, 0.95, 0.7)
			var tw := create_tween()
			tw.tween_property(b, "scale", Vector2(1.15, 1.15), 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
			tw.tween_property(b, "scale", Vector2.ONE, 0.15)
		_up.clear()
		_busy = false
		_focus_next()
	else:
		Audio.sfx("miss", 0.25)
		await get_tree().create_timer(0.7).timeout
		_turn(_cards[a], false, a)
		await _turn(_cards[c], false, c)
		_up.clear()
		_busy = false


func _focus_next() -> void:
	for b in _cards:
		if not b.disabled:
			b.grab_focus()
			return
