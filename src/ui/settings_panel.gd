class_name SettingsPanel
extends Control
## Volumes, text speed and comfort options.

var main: Node


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var ui: UI = main.ui
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.07, 0.06, 0.55)
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.set_anchors_preset(Control.PRESET_CENTER)
	panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	panel.grow_vertical = Control.GROW_DIRECTION_BOTH
	add_child(panel)
	var v := VBoxContainer.new()
	v.custom_minimum_size = Vector2(560, 0)
	v.add_theme_constant_override("separation", 12)
	panel.add_child(v)
	v.add_child(ui.label("Settings", 36, UI.VERMILION, Art.fonts.display))
	_slider(v, "Music", "music", 0.0, 1.0)
	_slider(v, "Sounds", "sfx", 0.0, 1.0)
	_slider(v, "Text speed", "text_speed", 0.5, 3.0)
	var auto := CheckButton.new()
	auto.text = "Auto-advance dialogue"
	auto.button_pressed = Game.settings.get("auto", false)
	auto.toggled.connect(func(on): Game.settings.auto = on; Game.save_settings())
	v.add_child(auto)
	var grade := CheckButton.new()
	grade.text = "Colour grading (turn off if the screen shows stripes)"
	grade.button_pressed = Game.colour_grade_enabled()
	grade.toggled.connect(func(on):
		Game.settings.colour_grade = on
		Game.save_settings()
		if main and main.stage:
			main.stage.apply_colour_grade())
	v.add_child(grade)
	var back := Button.new()
	back.text = "Done"
	back.custom_minimum_size = Vector2(200, 54)
	back.pressed.connect(func():
		Game.save_settings()
		queue_free()
		if main.in_story:
			main.close_overlay()
		else:
			main._overlay = null
			main.title())
	v.add_child(back)
	back.grab_focus()


func _slider(parent: Control, title: String, key: String, lo: float, hi: float) -> void:
	var row := HBoxContainer.new()
	var l: Label = main.ui.label(title, 23)
	l.custom_minimum_size = Vector2(170, 0)
	row.add_child(l)
	var s := HSlider.new()
	s.min_value = lo
	s.max_value = hi
	s.step = 0.05
	s.value = Game.settings.get(key, 1.0)
	s.custom_minimum_size = Vector2(340, 32)
	s.value_changed.connect(func(v): Game.settings[key] = v; Audio.apply_volumes())
	row.add_child(s)
	parent.add_child(row)
