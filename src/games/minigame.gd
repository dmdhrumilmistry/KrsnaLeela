class_name MiniGame
extends CanvasLayer
## Base for minigames. A minigame is a CanvasLayer (2D overlay games draw into
## `panel`; 3D games use `leela.stage` and `leela.player`). Override `_play()`
## and return a Dictionary with at least "score" (0..1) and "won" (bool).
## Under Game.autoplay, `_autoplay()` is used instead so tests run fast.

var leela: Leela
var params := {}
var root: Control
var panel: PanelContainer     # parchment frame for 2D games (hidden for 3D)
var title_label: Label
var hint_label: Label


func _ready() -> void:
	layer = 12
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = leela.ui.theme_res
	add_child(root)


func run() -> Dictionary:
	if Game.autoplay:
		await get_tree().process_frame
		return _autoplay()
	var r: Dictionary = await _play()
	return r


## Override.
func _play() -> Dictionary:
	return {"score": 1.0, "won": true}


func _autoplay() -> Dictionary:
	return {"score": 1.0, "won": true}


# --------------------------------------------------------------------------
# Helpers for 2D overlay games
# --------------------------------------------------------------------------

## Parchment frame in the middle of the screen with a title and hint line.
func make_panel(title: String, hint: String, size := Vector2(900, 560)) -> Control:
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.07, 0.06, 0.55)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(dim)
	panel = PanelContainer.new()
	panel.add_theme_stylebox_override("panel", Art.style("panel_parchment"))
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -size.x * 0.5
	panel.offset_right = size.x * 0.5
	panel.offset_top = -size.y * 0.5
	panel.offset_bottom = size.y * 0.5
	root.add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	panel.add_child(v)
	title_label = leela.ui.label(title, 32, UI.VERMILION, Art.fonts.display)
	title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(title_label)
	hint_label = leela.ui.label(hint, 21, UI.INK_SOFT)
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(hint_label)
	var area := Control.new()
	area.size_flags_vertical = Control.SIZE_EXPAND_FILL
	area.custom_minimum_size = Vector2(size.x - 60, size.y - 140)
	area.clip_contents = true
	v.add_child(area)
	return area


## True on the frame the action (key, button, click or tap) was pressed.
func action_pressed(e: InputEvent) -> bool:
	return e.is_action_pressed("interact") or (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed)


func countdown(label_parent: Control) -> void:
	var l := leela.ui.label("", 64, UI.VERMILION, Art.fonts.display)
	l.set_anchors_preset(Control.PRESET_CENTER)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	label_parent.add_child(l)
	for t in ["3", "2", "1", "Go!"]:
		l.text = t
		Audio.sfx("chime", 0.5)
		await get_tree().create_timer(0.6).timeout
	l.queue_free()


func result_banner(text: String, good := true) -> void:
	var l := leela.ui.label(text, 46, UI.VERMILION if good else UI.INK_SOFT, Art.fonts.display)
	l.set_anchors_preset(Control.PRESET_CENTER)
	l.grow_horizontal = Control.GROW_DIRECTION_BOTH
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.add_theme_color_override("font_outline_color", Color("fbefe0"))
	l.add_theme_constant_override("outline_size", 10)
	root.add_child(l)
	Audio.sfx("success" if good else "miss", 0.8)
	l.scale = Vector2(0.55, 0.55)
	l.pivot_offset = l.size * 0.5
	var tw := create_tween()
	tw.tween_property(l, "scale", Vector2.ONE, 0.32).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if good:
		var ctr := root.get_viewport_rect().size * 0.5
		for i in 16:
			var star := TextureRect.new()
			star.texture = Art.icon("star")
			star.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			star.size = Vector2(26, 26)
			star.position = ctr - star.size * 0.5
			star.mouse_filter = Control.MOUSE_FILTER_IGNORE
			root.add_child(star)
			var ang := TAU * i / 16.0
			var dist := randf_range(120.0, 260.0)
			var stw := create_tween().set_parallel(true)
			stw.tween_property(star, "position", ctr + Vector2(cos(ang), sin(ang)) * dist - star.size * 0.5, 0.75).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
			stw.tween_property(star, "modulate:a", 0.0, 0.75)
			stw.tween_property(star, "rotation", randf_range(-2.0, 2.0), 0.75)
			stw.chain().tween_callback(star.queue_free)
	await get_tree().create_timer(1.2).timeout
