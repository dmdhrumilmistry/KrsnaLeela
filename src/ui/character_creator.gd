class_name CharacterCreator
extends Control
## Who are you in Vraja? A cowherd boy (gopa) or girl (gopī), your name and
## your clothes. The live portrait updates as you choose.

var main: Node
var _portrait: Portrait
var _name: LineEdit

const GARMENTS := ["#e0a030", "#c0392b", "#2f7f86", "#6f8b3a", "#d96a8a", "#7a5aa6", "#f2efe6"]
const ACCENTS := ["#c0392b", "#f2c230", "#2f6f73", "#e88aa0", "#f4f0e6", "#4a6fb5"]
const SKINS := ["#f0c8a4", "#d9a27a", "#c98d63", "#a8704b", "#7d5236"]
const HAIRS := ["#1e1714", "#3a2618", "#5a3a22"]


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var ui: UI = main.ui
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.07, 0.06, 0.5)
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -560
	panel.offset_right = 560
	panel.offset_top = -340
	panel.offset_bottom = 340
	panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	panel.grow_vertical = Control.GROW_DIRECTION_BOTH
	add_child(panel)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 20)
	panel.add_child(h)
	_portrait = Portrait.new()
	_portrait.custom_minimum_size = Vector2(380, 560)
	_portrait.clip_contents = true
	_portrait.z_index = 1
	h.add_child(_portrait)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	v.custom_minimum_size = Vector2(600, 0)
	h.add_child(v)
	v.add_child(ui.label("Who are you in Vraja?", 36, UI.VERMILION, Art.fonts.display))
	var intro := ui.label("You are a child of the cowherd village of Gokula, by the river Yamunā. Soon a baby will be born in the house of the chief, Nanda - and nothing in your life will be ordinary again.", 21, UI.INK_SOFT)
	intro.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	intro.custom_minimum_size = Vector2(580, 0)
	v.add_child(intro)
	var roles := HBoxContainer.new()
	roles.add_theme_constant_override("separation", 12)
	v.add_child(roles)
	var b1 := Button.new()
	b1.text = "A gopa (cowherd boy)"
	b1.custom_minimum_size = Vector2(280, 54)
	b1.pressed.connect(func(): _set_opt("role", "gopa"))
	roles.add_child(b1)
	var b2 := Button.new()
	b2.text = "A gopī (cowherd girl)"
	b2.custom_minimum_size = Vector2(280, 54)
	b2.pressed.connect(func(): _set_opt("role", "gopi"))
	roles.add_child(b2)
	var nrow := HBoxContainer.new()
	nrow.add_child(ui.label("Your name:  ", 23))
	_name = LineEdit.new()
	_name.placeholder_text = "e.g. Madhu, Śyāmalī, Bhadra…"
	_name.custom_minimum_size = Vector2(380, 46)
	_name.max_length = 18
	_name.text = Game.profile.get("name", "")
	nrow.add_child(_name)
	v.add_child(nrow)
	_swatches(v, "Clothes", "garment", GARMENTS)
	_swatches(v, "Shawl / veil", "accent", ACCENTS)
	_swatches(v, "Complexion", "skin", SKINS)
	_swatches(v, "Hair", "hair", HAIRS)
	var go := Button.new()
	go.text = "Enter Vraja"
	go.custom_minimum_size = Vector2(260, 60)
	go.size_flags_horizontal = Control.SIZE_SHRINK_END
	go.pressed.connect(_done)
	v.add_child(go)
	b1.grab_focus()
	_refresh()


func _swatches(parent: Control, title: String, key: String, cols: Array) -> void:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	var l: Label = main.ui.label(title, 21)
	l.custom_minimum_size = Vector2(150, 0)
	row.add_child(l)
	for c in cols:
		var b := Button.new()
		b.custom_minimum_size = Vector2(44, 40)
		var sb := StyleBoxFlat.new()
		sb.bg_color = Color(c)
		sb.border_color = UI.INK
		sb.set_border_width_all(2)
		sb.set_corner_radius_all(20)
		b.add_theme_stylebox_override("normal", sb)
		var sh := sb.duplicate()
		sh.set_border_width_all(4)
		sh.border_color = UI.GOLD
		b.add_theme_stylebox_override("hover", sh)
		b.add_theme_stylebox_override("focus", sh)
		b.add_theme_stylebox_override("pressed", sh)
		b.pressed.connect(func(): _set_opt(key, c))
		row.add_child(b)
	parent.add_child(row)


func _set_opt(key: String, val) -> void:
	Game.profile[key] = val
	Audio.sfx("ui_click", 0.5)
	_refresh()


func _refresh() -> void:
	Art.clear_texture_cache()
	_portrait.setup(Game.player_rig())
	_portrait.set_expr("happy")


func _done() -> void:
	var n := _name.text.strip_edges()
	if n == "":
		n = "Madhu" if not Game.is_gopi() else "Mālatī"
	Game.profile.name = n
	Audio.sfx("chime", 0.8)
	main.start_after_creation()
