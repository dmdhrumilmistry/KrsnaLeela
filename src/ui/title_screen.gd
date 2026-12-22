class_name TitleScreen
extends Control
## Title: the rotating lotus mandala, the name, and the way in.

var main: Node
var _mandala: TextureRect


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ui: UI = main.ui
	# a soft wash behind the menu that fades into the scene
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.55, 1.0])
	g.colors = PackedColorArray([Color(0.1, 0.06, 0.08, 0.5), Color(0.1, 0.06, 0.08, 0.3), Color(0.1, 0.06, 0.08, 0.0)])
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(1, 0)
	var shade := TextureRect.new()
	shade.texture = gt
	shade.anchor_right = 0.6
	shade.anchor_bottom = 1.0
	shade.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	shade.stretch_mode = TextureRect.STRETCH_SCALE
	shade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(shade)
	_mandala = TextureRect.new()
	_mandala.texture = Art.ui_texture("title_mandala")
	_mandala.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_mandala.size = Vector2(620, 620)
	_mandala.position = Vector2(-60, 50)
	_mandala.pivot_offset = Vector2(310, 310)
	_mandala.modulate = Color(1, 1, 1, 0.55)
	_mandala.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_mandala)
	var v := VBoxContainer.new()
	v.position = Vector2(70, 150)
	v.custom_minimum_size = Vector2(420, 0)
	v.add_theme_constant_override("separation", 10)
	add_child(v)
	var t := ui.label("Kṛṣṇa Līlā", 76, Color("fbe3b8"), Art.fonts.display)
	t.add_theme_color_override("font_outline_color", Color("3b2622"))
	t.add_theme_constant_override("outline_size", 14)
	v.add_child(t)
	var sub := ui.label("A life in Vraja · Śrīmad-Bhāgavatam, Canto 10", 24, Color("fbefe0"))
	sub.add_theme_color_override("font_outline_color", Color("3b2622"))
	sub.add_theme_constant_override("outline_size", 8)
	v.add_child(sub)
	var gap := Control.new()
	gap.custom_minimum_size = Vector2(0, 26)
	v.add_child(gap)
	var first: Button = null
	if Game.has_save():
		first = _btn(v, "Continue your days", main.continue_game)
	var nb := _btn(v, "Begin a new life in Vraja", main.new_game)
	if first == null:
		first = nb
	_btn(v, "Leela Book", func(): main.open_book())
	_btn(v, "Settings", func(): main._show(SettingsPanel.new()))
	if not OS.has_feature("web") and not OS.has_feature("mobile"):
		_btn(v, "Quit", func(): get_tree().quit())
	first.grab_focus()
	modulate.a = 0.0
	create_tween().tween_property(self, "modulate:a", 1.0, 1.2)


func _btn(parent: Control, text: String, cb: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(380, 58)
	b.mouse_entered.connect(func(): Audio.sfx("ui_hover", 0.25))
	b.pressed.connect(func(): Audio.sfx("ui_click", 0.6); cb.call())
	parent.add_child(b)
	return b


var _mt := 0.0


func _process(delta: float) -> void:
	_mt += delta
	_mandala.rotation += delta * 0.032
	var s := 1.0 + 0.022 * sin(_mt * 0.85)
	_mandala.scale = Vector2(s, s)
