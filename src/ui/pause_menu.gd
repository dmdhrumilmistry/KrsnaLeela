class_name PauseMenu
extends Control

var main: Node


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var ui: UI = main.ui
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.07, 0.06, 0.55)
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", Art.style("panel_dark"))
	panel.set_anchors_preset(Control.PRESET_CENTER)
	panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	panel.grow_vertical = Control.GROW_DIRECTION_BOTH
	add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	panel.add_child(v)
	var t := ui.label("Rest a while", 34, Color("f3e2c8"), Art.fonts.display)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	var first := _btn(v, "Return to Vraja", func(): main.close_overlay())
	_btn(v, "Leela Book", func(): main.close_overlay(); main.open_book())
	_btn(v, "Settings", func(): main._show(SettingsPanel.new()); get_tree().paused = true)
	_btn(v, "Save and go to title", func(): main.to_title())
	first.grab_focus()


func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("cancel"):
		main.close_overlay()
		get_viewport().set_input_as_handled()


func _btn(parent: Control, text: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(360, 56)
	b.pressed.connect(func(): Audio.sfx("ui_click", 0.6); cb.call())
	parent.add_child(b)
	return b
