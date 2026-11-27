extends MiniGame
## Choose the offerings that suit the occasion.
## params: title, hint, items [{icon, name, good: bool}], need (how many fitting
##   ones to choose, default = number of good items, max 4)
## Click / tap a card, or move focus with arrows / d-pad and press the action
## button. A wrong card just gives a gentle shake.
## result: score = need / (need + 0.5 * wrong), won (always true once done)

var _wrong := 0
var _right := 0
var _need := 3
var _count_label: Label
var _say: Label
var _cards: Array[Button] = []
var _done_signal := false


func _autoplay() -> Dictionary:
	return {"score": 1.0, "won": true}


func _play() -> Dictionary:
	var items: Array = params.get("items", [])
	var good := 0
	for it in items:
		if it.get("good", false):
			good += 1
	_need = clampi(int(params.get("need", good)), 1, maxi(1, good))
	var area := make_panel(params.get("title", "What shall we offer?"), params.get("hint", "Choose %d fitting offerings." % _need), Vector2(900, 520))
	await get_tree().process_frame
	var order := items.duplicate()
	order.shuffle()
	var flow := HFlowContainer.new()
	flow.alignment = FlowContainer.ALIGNMENT_CENTER
	flow.add_theme_constant_override("h_separation", 14)
	flow.add_theme_constant_override("v_separation", 14)
	flow.size = Vector2(area.size.x, area.size.y - 90)
	flow.position = Vector2(0, 40)
	area.add_child(flow)
	var cols := mini(order.size(), 5)
	var w := minf(150.0, (area.size.x - 14.0 * cols) / maxf(1.0, cols))
	for it in order:
		var b := Button.new()
		b.text = str(it.get("name", ""))
		b.icon = Art.icon(str(it.get("icon", "star")))
		b.expand_icon = true
		b.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
		b.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.custom_minimum_size = Vector2(w, w * 1.25)
		b.add_theme_constant_override("icon_max_width", int(w * 0.6))
		b.add_theme_font_size_override("font_size", 20)
		b.set_meta("good", it.get("good", false))
		b.pressed.connect(_on_card.bind(b))
		flow.add_child(b)
		_cards.append(b)
	_count_label = leela.ui.label("0 / %d" % _need, 26, UI.VERMILION, Art.fonts.display)
	_count_label.position = Vector2(8, 4)
	area.add_child(_count_label)
	_say = leela.ui.label("", 26, UI.INK_SOFT, Art.fonts.display)
	_say.size = Vector2(area.size.x, 36)
	_say.position = Vector2(0, area.size.y - 44)
	_say.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	area.add_child(_say)
	if not _cards.is_empty():
		_cards[0].grab_focus()
	while _right < _need:
		await get_tree().process_frame
	for b in _cards:
		b.disabled = true
	var score := float(_need) / (_need + 0.5 * _wrong)
	await result_banner("How thoughtful!", true)
	return {"score": clampf(score, 0.0, 1.0), "won": true}


func _on_card(b: Button) -> void:
	if _right >= _need:
		return
	if b.get_meta("good", false):
		_right += 1
		b.disabled = true
		b.modulate = Color(1.0, 0.95, 0.7)
		_pop(b)
		Audio.sfx("chime", 0.7, 0.9 + _right * 0.12)
		Audio.sfx("sparkle", 0.4)
		_count_label.text = "%d / %d" % [_right, _need]
		_feedback("Yes, that's lovely!", UI.VERMILION)
		# move focus on so keyboard players can carry on
		for c in _cards:
			if not c.disabled:
				c.grab_focus()
				break
	else:
		_wrong += 1
		Audio.sfx("miss", 0.4)
		_feedback("Hmm… perhaps something else would suit better.", UI.INK_SOFT)
		b.pivot_offset = b.size * 0.5
		var tw := create_tween()
		for s in [0.07, -0.07, 0.05, -0.03, 0.0]:
			tw.tween_property(b, "rotation", s, 0.06)


func _pop(b: Control) -> void:
	b.pivot_offset = b.size * 0.5
	var tw := create_tween()
	tw.tween_property(b, "scale", Vector2(1.15, 1.15), 0.12).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(b, "scale", Vector2.ONE, 0.15)


func _feedback(text: String, col: Color) -> void:
	_say.text = text
	_say.add_theme_color_override("font_color", col)
	_say.modulate.a = 1.0
	create_tween().tween_property(_say, "modulate:a", 0.0, 0.5).set_delay(1.2)
