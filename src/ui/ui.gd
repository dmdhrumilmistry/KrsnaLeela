class_name UI
extends CanvasLayer
## Everything drawn over the world: the parchment dialogue box with speaker
## busts, decision panels, chapter cards, captions, the HUD, toasts, prompts,
## touch controls and screen fades. Most calls are awaitable so story scripts
## read top to bottom.

signal advanced
signal chose(index: int)

const INK := Color("3b2622")
const INK_SOFT := Color("6b4a40")
const PARCH := Color("ead6c0")
const GOLD := Color("c8963e")
const VERMILION := Color("b8452e")

var theme_res: Theme
var root: Control
var hud: Control
var dlg: Control
var dlg_panel: PanelContainer
var dlg_name: Label
var dlg_name_panel: PanelContainer
var dlg_text: RichTextLabel
var dlg_arrow: TextureRect
var stage_ref: Stage
var bust_l: Portrait
var bust_r: Portrait
var choice_root: Control
var choice_list: VBoxContainer
var choice_title: RichTextLabel
var caption_label: RichTextLabel
var objective_panel: PanelContainer
var objective_label: Label
var prompt_panel: PanelContainer
var prompt_label: Label
var toast_box: VBoxContainer
var fade_rect: ColorRect
var modal_root: Control
var touch: TouchControls
var hud_badges := {}
var hud_items := {}
var hud_prema: Label
var hud_chapter: Label

var _waiting := false
var _typing := false
var _tween: Tween
var _choice_buttons: Array[Button] = []
var _last_speaker := ""
var busy := false   # dialogue or choice on screen


func _ready() -> void:
	layer = 10
	theme_res = _make_theme()
	root = Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.theme = theme_res
	add_child(root)
	_build_hud()
	_build_dialogue()
	_build_choice()
	_build_caption()
	_build_prompt()
	touch = TouchControls.new()
	root.add_child(touch)
	touch.visible = Game.is_touch()
	modal_root = Control.new()
	modal_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	modal_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(modal_root)
	fade_rect = ColorRect.new()
	fade_rect.color = Color("1b1311")
	fade_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	fade_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fade_rect.modulate.a = 0.0
	root.add_child(fade_rect)
	Game.affinity_changed.connect(_on_affinity)
	Game.item_changed.connect(_on_item)
	Game.keepsake_added.connect(_on_keepsake)
	Game.changed.connect(refresh_hud)
	refresh_hud()


# --------------------------------------------------------------------------
# Theme
# --------------------------------------------------------------------------

func _make_theme() -> Theme:
	var t := Theme.new()
	t.default_font = Art.fonts.body
	t.default_font_size = 24
	t.set_color("font_color", "Label", INK)
	t.set_color("default_color", "RichTextLabel", INK)
	t.set_font("italics_font", "RichTextLabel", Art.fonts.italic)
	t.set_font("normal_font", "RichTextLabel", Art.fonts.body)
	t.set_font("bold_font", "RichTextLabel", Art.fonts.body)
	t.set_stylebox("normal", "Button", Art.style("button"))
	t.set_stylebox("hover", "Button", Art.style("button_hover"))
	t.set_stylebox("pressed", "Button", Art.style("button_pressed"))
	t.set_stylebox("disabled", "Button", Art.style("button_disabled"))
	t.set_stylebox("focus", "Button", Art.style("button_hover"))
	t.set_color("font_color", "Button", INK)
	t.set_color("font_hover_color", "Button", INK)
	t.set_color("font_pressed_color", "Button", INK)
	t.set_color("font_focus_color", "Button", INK)
	t.set_color("font_disabled_color", "Button", INK_SOFT)
	t.set_font_size("font_size", "Button", 24)
	t.set_stylebox("panel", "PanelContainer", Art.style("panel_parchment"))
	t.set_stylebox("panel", "Panel", Art.style("panel_parchment"))
	var le := StyleBoxFlat.new()
	le.bg_color = Color("f4e7d6")
	le.border_color = INK
	le.set_border_width_all(2)
	le.set_corner_radius_all(6)
	le.content_margin_left = 12
	le.content_margin_right = 12
	le.content_margin_top = 6
	le.content_margin_bottom = 6
	t.set_stylebox("normal", "LineEdit", le)
	t.set_stylebox("focus", "LineEdit", le)
	t.set_color("font_color", "LineEdit", INK)
	t.set_color("caret_color", "LineEdit", INK)
	var sl := StyleBoxFlat.new()
	sl.bg_color = Color("c8a98d")
	sl.set_corner_radius_all(4)
	sl.content_margin_top = 4
	sl.content_margin_bottom = 4
	t.set_stylebox("slider", "HSlider", sl)
	t.set_icon("grabber", "HSlider", _small_icon("lotus", 28))
	t.set_icon("grabber_highlight", "HSlider", _small_icon("lotus", 32))
	var vs := StyleBoxFlat.new()
	vs.bg_color = Color(0, 0, 0, 0)
	t.set_stylebox("panel", "ScrollContainer", vs)
	return t


func _small_icon(name: String, px: int) -> Texture2D:
	var t := Art.icon(name)
	if t == null:
		return null
	var img := t.get_image()
	if img == null:
		return t
	img.resize(px, px, Image.INTERPOLATE_LANCZOS)
	return ImageTexture.create_from_image(img)


func label(text := "", size := 24, col := INK, font: Font = null) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", col)
	if font:
		l.add_theme_font_override("font", font)
	return l


func icon_rect(name: String, px := 36) -> TextureRect:
	var r := TextureRect.new()
	r.texture = Art.icon(name)
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	r.custom_minimum_size = Vector2(px, px)
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r


# --------------------------------------------------------------------------
# HUD
# --------------------------------------------------------------------------

func _build_hud() -> void:
	hud = Control.new()
	hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(hud)
	var bar := PanelContainer.new()
	bar.add_theme_stylebox_override("panel", Art.style("panel_parchment"))
	bar.position = Vector2(10, 8)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(bar)
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	bar.add_child(row)
	hud_chapter = label("", 20, INK, Art.fonts.display)
	row.add_child(hud_chapter)
	for k in Game.AFFINITIES:
		var box := HBoxContainer.new()
		box.add_theme_constant_override("separation", 2)
		box.tooltip_text = "%s - %s" % [Game.AFFINITIES[k].name, Game.AFFINITIES[k].desc]
		box.mouse_filter = Control.MOUSE_FILTER_PASS
		box.add_child(icon_rect(Game.AFFINITIES[k].icon, 34))
		var l := label("0", 22, INK)
		box.add_child(l)
		row.add_child(box)
		hud_badges[k] = l
	var pbox := HBoxContainer.new()
	pbox.tooltip_text = "Prema - your love for Kṛṣṇa"
	pbox.add_child(icon_rect("prema", 34))
	hud_prema = label("0", 22, VERMILION)
	pbox.add_child(hud_prema)
	row.add_child(pbox)

	var right := PanelContainer.new()
	right.add_theme_stylebox_override("panel", Art.style("panel_parchment"))
	right.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	right.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	right.position = Vector2(-10, 8)
	right.offset_right = -10
	hud.add_child(right)
	var r2 := HBoxContainer.new()
	r2.add_theme_constant_override("separation", 10)
	right.add_child(r2)
	for k in Game.ITEMS:
		var box := HBoxContainer.new()
		box.tooltip_text = Game.ITEMS[k].name
		box.add_child(icon_rect(Game.ITEMS[k].icon, 30))
		var l := label("0", 22)
		box.add_child(l)
		r2.add_child(box)
		hud_items[k] = l
	var book_btn := _icon_button("book", "Leela Book (B)")
	book_btn.pressed.connect(func(): get_tree().call_group("main", "open_book"))
	r2.add_child(book_btn)
	var menu_btn := _icon_button("settings", "Menu (Esc)")
	menu_btn.pressed.connect(func(): get_tree().call_group("main", "open_menu"))
	r2.add_child(menu_btn)

	objective_panel = PanelContainer.new()
	objective_panel.add_theme_stylebox_override("panel", Art.style("tag"))
	objective_panel.position = Vector2(14, 70)
	objective_panel.visible = false
	objective_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(objective_panel)
	objective_label = label("", 21, Color("fbefe0"))
	objective_panel.add_child(objective_label)

	toast_box = VBoxContainer.new()
	toast_box.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	toast_box.position = Vector2(-330, 78)
	toast_box.custom_minimum_size = Vector2(316, 0)
	toast_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	toast_box.add_theme_constant_override("separation", 6)
	hud.add_child(toast_box)


func _icon_button(icon: String, tip: String) -> Button:
	var b := Button.new()
	b.icon = _small_icon(icon, 34)
	b.tooltip_text = tip
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	b.custom_minimum_size = Vector2(44, 44)
	return b


func refresh_hud() -> void:
	for k in hud_badges:
		hud_badges[k].text = str(Game.aff.get(k, 0))
	for k in hud_items:
		hud_items[k].text = str(Game.items.get(k, 0))
	hud_prema.text = str(Game.prema)


func set_chapter_tag(text: String) -> void:
	hud_chapter.text = text


func show_hud(on: bool) -> void:
	hud.visible = on


func _on_affinity(key: String, delta: int, value: int) -> void:
	refresh_hud()
	if delta == 0:
		return
	if key == "prema":
		toast("prema", "%s%d  Prema" % ["+" if delta > 0 else "", delta])
	else:
		toast(Game.AFFINITIES[key].icon, "%s%d  %s" % ["+" if delta > 0 else "", delta, Game.AFFINITIES[key].name])
	Audio.sfx("affinity_up" if delta > 0 else "miss", 0.7)


func _on_item(key: String, delta: int, value: int) -> void:
	refresh_hud()
	if delta != 0:
		toast(Game.ITEMS[key].icon, "%s%d  %s" % ["+" if delta > 0 else "", delta, Game.ITEMS[key].name])


func _on_keepsake(id: String) -> void:
	var k: Array = Game.KEEPSAKES.get(id, [id, "star", ""])
	toast(k[1], "Keepsake: " + k[0], 3.5)
	Audio.sfx("sparkle", 0.8)


func toast(icon: String, text: String, dur := 2.4) -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", Art.style("panel_parchment"))
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var row := HBoxContainer.new()
	row.add_child(icon_rect(icon, 30))
	row.add_child(label(text, 21))
	p.add_child(row)
	p.modulate.a = 0.0
	p.position.x = 24.0
	toast_box.add_child(p)
	var tw := create_tween()
	tw.set_parallel(true)
	tw.tween_property(p, "modulate:a", 1.0, 0.25)
	tw.tween_property(p, "position:x", 0.0, 0.28).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.chain().tween_interval(dur)
	tw.chain().tween_property(p, "modulate:a", 0.0, 0.4)
	tw.chain().tween_callback(p.queue_free)


var _arrow_t := 0.0


func _process(delta: float) -> void:
	if dlg_arrow and dlg_arrow.visible:
		_arrow_t += delta
		dlg_arrow.offset_top = -64.0 + sin(_arrow_t * 5.2) * 5.0


func set_objective(text: String) -> void:
	objective_panel.visible = text != ""
	objective_label.text = text


# --------------------------------------------------------------------------
# Dialogue
# --------------------------------------------------------------------------

func _build_dialogue() -> void:
	dlg = Control.new()
	dlg.set_anchors_preset(Control.PRESET_FULL_RECT)
	dlg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg.visible = false
	root.add_child(dlg)
	for side in ["l", "r"]:
		var b := Portrait.new()
		b.set_anchors_preset(Control.PRESET_BOTTOM_LEFT if side == "l" else Control.PRESET_BOTTOM_RIGHT)
		b.custom_minimum_size = Vector2(520, 700)
		b.size = Vector2(520, 700)
		b.anchor_top = 1.0
		b.anchor_bottom = 1.0
		b.offset_top = -760
		b.offset_bottom = -60
		if side == "l":
			b.anchor_left = 0.5
			b.anchor_right = 0.5
			b.offset_left = -600
			b.offset_right = -80
		else:
			b.anchor_left = 0.5
			b.anchor_right = 0.5
			b.offset_left = 80
			b.offset_right = 600
		b.modulate.a = 0.0
		dlg.add_child(b)
		if side == "l":
			bust_l = b
		else:
			bust_r = b

	dlg_panel = PanelContainer.new()
	dlg_panel.add_theme_stylebox_override("panel", Art.style("dialogue_box"))
	dlg_panel.anchor_left = 0.5
	dlg_panel.anchor_right = 0.5
	dlg_panel.anchor_top = 1.0
	dlg_panel.anchor_bottom = 1.0
	dlg_panel.offset_left = -560
	dlg_panel.offset_right = 560
	dlg_panel.offset_top = -214
	dlg_panel.offset_bottom = -14
	dlg_panel.mouse_filter = Control.MOUSE_FILTER_STOP
	dlg_panel.gui_input.connect(_on_dialogue_input)
	dlg.add_child(dlg_panel)
	var mc := MarginContainer.new()
	mc.add_theme_constant_override("margin_left", 8)
	mc.add_theme_constant_override("margin_right", 8)
	mc.add_theme_constant_override("margin_top", 10)
	mc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg_panel.add_child(mc)
	dlg_text = RichTextLabel.new()
	dlg_text.bbcode_enabled = true
	dlg_text.fit_content = false
	dlg_text.scroll_active = false
	dlg_text.add_theme_font_size_override("normal_font_size", 27)
	dlg_text.add_theme_font_size_override("italics_font_size", 27)
	dlg_text.add_theme_font_size_override("bold_font_size", 27)
	dlg_text.add_theme_constant_override("line_separation", 2)
	dlg_text.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mc.add_child(dlg_text)

	dlg_name_panel = PanelContainer.new()
	dlg_name_panel.add_theme_stylebox_override("panel", Art.style("nameplate"))
	dlg_name_panel.anchor_left = 0.5
	dlg_name_panel.anchor_right = 0.5
	dlg_name_panel.anchor_top = 1.0
	dlg_name_panel.anchor_bottom = 1.0
	dlg_name_panel.offset_left = -470
	dlg_name_panel.offset_top = -258
	dlg_name_panel.offset_bottom = -210
	dlg_name_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg.add_child(dlg_name_panel)
	dlg_name = label("", 26, INK, Art.fonts.display)
	dlg_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	dlg_name.custom_minimum_size = Vector2(170, 0)
	dlg_name_panel.add_child(dlg_name)

	dlg_arrow = TextureRect.new()
	dlg_arrow.texture = Art.ui_texture("next_arrow")
	dlg_arrow.anchor_left = 0.5
	dlg_arrow.anchor_right = 0.5
	dlg_arrow.anchor_top = 1.0
	dlg_arrow.anchor_bottom = 1.0
	dlg_arrow.offset_left = 440
	dlg_arrow.offset_top = -64
	dlg_arrow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dlg.add_child(dlg_arrow)


func _on_dialogue_input(e: InputEvent) -> void:
	if (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed):
		_advance_pressed()
		get_viewport().set_input_as_handled()


func _unhandled_input(e: InputEvent) -> void:
	if not _waiting:
		return
	if e.is_action_pressed("interact") or e.is_action_pressed("skip"):
		_advance_pressed()
		get_viewport().set_input_as_handled()
	elif (e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT) or (e is InputEventScreenTouch and e.pressed):
		_advance_pressed()
		get_viewport().set_input_as_handled()


func _advance_pressed() -> void:
	if _typing:
		_finish_typing()
	elif _waiting:
		_waiting = false
		Audio.sfx("ui_click", 0.4)
		advanced.emit()


func _finish_typing() -> void:
	if _tween:
		_tween.kill()
	dlg_text.visible_ratio = 1.0
	_typing = false
	_set_talking(false)


func _set_talking(on: bool) -> void:
	for b in [bust_l, bust_r]:
		if b.rig_id == _last_speaker:
			b.talking = on
	if stage_ref:
		for f in stage_ref.actors.get_children():
			if f is Figure and f.rig_id == _last_speaker:
				f.talking = on


## Show a line. `who` is a display name ("" for narration). opts:
##   rig: portrait rig id, expr: expression, side: "l"/"r", pose: bust pose,
##   style: "narrate" | "thought", wait: seconds to auto-advance.
func say(who: String, text: String, opts := {}) -> void:
	busy = true
	dlg.visible = true
	_show_box(true)
	var narrate: bool = opts.get("style", "") == "narrate" or who == ""
	dlg_name_panel.visible = not narrate
	dlg_name.text = who
	var rig: String = opts.get("rig", "")
	_last_speaker = rig
	if rig != "":
		_show_bust(rig, opts)
	else:
		_dim_busts(true)
	var body := text
	if narrate:
		body = "[i]" + text + "[/i]"
	elif opts.get("style", "") == "thought":
		body = "[i][color=#6b4a40](" + text + ")[/color][/i]"
	dlg_text.text = body
	dlg_text.visible_ratio = 0.0
	var chars := dlg_text.get_total_character_count()
	var speed: float = 48.0 * float(Game.settings.get("text_speed", 1.0))
	var dur: float = chars / speed
	if Game.fast():
		dur = 0.0
	_typing = true
	_set_talking(true)
	_tween = create_tween()
	_tween.tween_property(dlg_text, "visible_ratio", 1.0, dur)
	_tween.tween_callback(func(): _typing = false; _set_talking(false))
	dlg_arrow.visible = true
	_waiting = true
	if Game.autoplay:
		await get_tree().create_timer(0.02 if Game.fast() else dur + 1.4).timeout
		_finish_typing()
		_waiting = false
		return
	var auto_wait: float = opts.get("wait", -1.0)
	if Game.settings.get("auto", false) and auto_wait < 0.0:
		auto_wait = 1.2 + chars / 30.0
	if auto_wait >= 0.0:
		var timer := get_tree().create_timer(dur + auto_wait)
		timer.timeout.connect(func():
			if _waiting:
				_finish_typing()
				_waiting = false
				advanced.emit())
	await advanced
	_set_talking(false)


func _show_box(on: bool) -> void:
	dlg_panel.visible = on
	dlg_arrow.visible = on
	if not on:
		dlg_name_panel.visible = false


func _show_bust(rig: String, opts: Dictionary) -> void:
	var side: String = opts.get("side", "")
	if side == "":
		if bust_l.rig_id == rig:
			side = "l"
		elif bust_r.rig_id == rig:
			side = "r"
		else:
			side = "l" if rig.begins_with("player") == false and bust_l.modulate.a < 0.5 else "r"
			if rig.begins_with("player"):
				side = "r"
	var b := bust_l if side == "l" else bust_r
	var other := bust_r if side == "l" else bust_l
	if b.rig_id != rig:
		b.setup(rig, side == "r")
		b.modulate.a = 0.0
		var from := -60.0 if side == "l" else 60.0
		b.position.x += from
		var tw := create_tween().set_parallel(true).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
		tw.tween_property(b, "modulate:a", 1.0, 0.3)
		tw.tween_property(b, "position:x", b.position.x - from, 0.35)
	else:
		create_tween().tween_property(b, "modulate", Color(1, 1, 1, 1), 0.2)
	if opts.has("expr"):
		b.set_expr(opts.expr)
	b.state = opts.get("pose", "idle")
	if other.rig_id != "" and other.modulate.a > 0.1:
		create_tween().tween_property(other, "modulate", Color(0.62, 0.58, 0.6, 1.0), 0.2)
	if stage_ref:
		stage_ref.set_dim(0.55)


func _dim_busts(dim: bool) -> void:
	for b in [bust_l, bust_r]:
		if b.modulate.a > 0.1:
			create_tween().tween_property(b, "modulate", Color(0.62, 0.58, 0.6, 1.0) if dim else Color.WHITE, 0.2)


## Hide dialogue and busts (scripts call this before action beats).
func hide_dialogue() -> void:
	busy = false
	_waiting = false
	dlg.visible = false
	for b in [bust_l, bust_r]:
		b.modulate.a = 0.0
		b.rig_id = ""
		for c in b.get_children():
			c.queue_free()
	if stage_ref:
		stage_ref.set_dim(0.0)


# --------------------------------------------------------------------------
# Choices - the decision panel
# --------------------------------------------------------------------------

func _build_choice() -> void:
	choice_root = Control.new()
	choice_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	choice_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	choice_root.visible = false
	root.add_child(choice_root)
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", Art.style("panel_dark"))
	panel.anchor_left = 0.5
	panel.anchor_right = 0.5
	panel.anchor_top = 0.42
	panel.anchor_bottom = 0.42
	panel.offset_left = -400
	panel.offset_right = 400
	panel.grow_vertical = Control.GROW_DIRECTION_BOTH
	choice_root.add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 10)
	panel.add_child(v)
	choice_title = RichTextLabel.new()
	choice_title.bbcode_enabled = true
	choice_title.fit_content = true
	choice_title.scroll_active = false
	choice_title.add_theme_color_override("default_color", Color("f3e2c8"))
	choice_title.add_theme_font_size_override("normal_font_size", 25)
	choice_title.add_theme_font_size_override("italics_font_size", 25)
	choice_title.custom_minimum_size = Vector2(720, 0)
	choice_title.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(choice_title)
	choice_list = VBoxContainer.new()
	choice_list.add_theme_constant_override("separation", 8)
	v.add_child(choice_list)


## Present a decision. Each option is a String or a Dictionary:
##   {text, aff: {sakha: 1, ...}, prema: 1, cost: {butter: 1}, give: {flower: 1},
##    locked: bool, hint: String}
## Effects (affinity/prema/items) are applied automatically. Returns the index.
func choose(question: String, options: Array, opts := {}) -> int:
	busy = true
	_waiting = false
	choice_root.visible = true
	choice_title.visible = question != ""
	choice_title.text = "[center]" + question + "[/center]"
	for c in choice_list.get_children():
		c.queue_free()
	_choice_buttons.clear()
	var enabled_idx := []
	for i in options.size():
		var o = options[i]
		var d: Dictionary = o if o is Dictionary else {"text": str(o)}
		var b := Button.new()
		b.custom_minimum_size = Vector2(720, 56)
		b.add_theme_stylebox_override("normal", Art.style("choice_row"))
		b.add_theme_stylebox_override("hover", Art.style("choice_row_hover"))
		b.add_theme_stylebox_override("focus", Art.style("choice_row_hover"))
		b.add_theme_stylebox_override("pressed", Art.style("choice_row_hover"))
		b.add_theme_stylebox_override("disabled", Art.style("choice_row", Color(1, 1, 1, 0.5)))
		b.alignment = HORIZONTAL_ALIGNMENT_CENTER
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.text = d.get("text", "")
		b.add_theme_font_size_override("font_size", 23)
		var cost: Dictionary = d.get("cost", {})
		var can: bool = not d.get("locked", false)
		for k in cost:
			if not Game.has_item(k, cost[k]):
				can = false
		b.disabled = not can
		var row := HBoxContainer.new()
		row.set_anchors_preset(Control.PRESET_CENTER_RIGHT)
		row.position = Vector2(560, 6)
		row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.add_theme_constant_override("separation", 2)
		for k in d.get("aff", {}):
			row.add_child(_badge(Game.AFFINITIES.get(k, {}).get("icon", "star"), int(d.aff[k])))
		if d.has("prema"):
			row.add_child(_badge("prema", int(d.prema)))
		for k in cost:
			row.add_child(_badge(Game.ITEMS[k].icon, -int(cost[k])))
		for k in d.get("give", {}):
			row.add_child(_badge(Game.ITEMS[k].icon, int(d.give[k])))
		b.add_child(row)
		b.mouse_entered.connect(func(): Audio.sfx("ui_hover", 0.3))
		b.pressed.connect(_on_choice.bind(i))
		choice_list.add_child(b)
		_choice_buttons.append(b)
		if can:
			enabled_idx.append(i)
	await get_tree().process_frame
	for b in _choice_buttons:
		if not b.disabled:
			b.grab_focus()
			break
	var pick := -1
	if Game.autoplay:
		await get_tree().create_timer(0.02 if Game.fast() else 1.8).timeout
		pick = enabled_idx[randi() % enabled_idx.size()] if not enabled_idx.is_empty() else 0
	else:
		pick = await chose
	choice_root.visible = false
	busy = false
	Audio.sfx("choice", 0.7)
	var chosen = options[pick]
	if chosen is Dictionary:
		for k in chosen.get("aff", {}):
			Game.add_affinity(k, int(chosen.aff[k]))
		if chosen.has("prema"):
			Game.add_prema(int(chosen.prema))
		for k in chosen.get("cost", {}):
			Game.add_item(k, -int(chosen.cost[k]))
		for k in chosen.get("give", {}):
			Game.add_item(k, int(chosen.give[k]))
		if chosen.has("flag"):
			Game.set_flag(chosen.flag)
	return pick


func _badge(icon: String, n: int) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(42, 44)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var bg := TextureRect.new()
	bg.texture = Art.ui_texture("badge")
	bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg.size = Vector2(42, 42)
	bg.modulate = Color(0.75, 1.0, 0.7) if n > 0 else Color(1.0, 0.7, 0.65)
	c.add_child(bg)
	var ic := icon_rect(icon, 26)
	ic.position = Vector2(8, 6)
	c.add_child(ic)
	var l := label(("+%d" if n > 0 else "%d") % n, 15, Color("fff4e0"))
	l.position = Vector2(22, 24)
	l.add_theme_color_override("font_outline_color", INK)
	l.add_theme_constant_override("outline_size", 5)
	c.add_child(l)
	return c


func _on_choice(i: int) -> void:
	chose.emit(i)


# --------------------------------------------------------------------------
# Captions, cards, prompts, fades
# --------------------------------------------------------------------------

func _build_caption() -> void:
	caption_label = RichTextLabel.new()
	caption_label.bbcode_enabled = true
	caption_label.fit_content = true
	caption_label.scroll_active = false
	caption_label.anchor_left = 0.1
	caption_label.anchor_right = 0.9
	caption_label.anchor_top = 0.17
	caption_label.add_theme_font_size_override("normal_font_size", 32)
	caption_label.add_theme_font_size_override("italics_font_size", 32)
	caption_label.add_theme_color_override("default_color", Color("fff3e2"))
	caption_label.add_theme_color_override("font_outline_color", Color("2a1b18"))
	caption_label.add_theme_constant_override("outline_size", 8)
	caption_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	caption_label.modulate.a = 0.0
	root.add_child(caption_label)


## A line of text floating over the scene, no box (titles, "Seven days later").
func caption(text: String, dur := 2.5) -> void:
	caption_label.text = "[center][i]" + text + "[/i][/center]"
	var tw := create_tween()
	tw.tween_property(caption_label, "modulate:a", 1.0, 0.5)
	tw.tween_interval(dur if not Game.fast() else 0.01)
	tw.tween_property(caption_label, "modulate:a", 0.0, 0.6)
	await tw.finished


## Full-screen ornate card: used for chapter openings and closings.
func card(kicker: String, title: String, sub := "", body := "", button := "Continue") -> void:
	busy = true
	# a card can follow a fade to black (new game, chapter change): lift the
	# black first or the card would sit unseen and unclickable beneath it
	if fade_rect.modulate.a > 0.01:
		await fade_in(0.4)
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.07, 0.06, 0.78)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	modal_root.add_child(dim)
	var frame := TextureRect.new()
	frame.texture = Art.ui_texture("card_frame")
	frame.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	frame.stretch_mode = TextureRect.STRETCH_SCALE
	frame.anchor_left = 0.5
	frame.anchor_right = 0.5
	frame.anchor_top = 0.5
	frame.anchor_bottom = 0.5
	frame.offset_left = -480
	frame.offset_right = 480
	frame.offset_top = -300
	frame.offset_bottom = 300
	dim.add_child(frame)
	var bg := ColorRect.new()
	bg.color = PARCH
	bg.position = Vector2(30, 30)
	bg.size = Vector2(900, 540)
	bg.show_behind_parent = true
	frame.add_child(bg)
	var v := VBoxContainer.new()
	v.position = Vector2(120, 110)
	v.size = Vector2(720, 400)
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 12)
	frame.add_child(v)
	var k := label(kicker, 22, INK_SOFT)
	k.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(k)
	var t := label(title, 44, VERMILION, Art.fonts.display)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	t.custom_minimum_size = Vector2(720, 0)
	v.add_child(t)
	var div := TextureRect.new()
	div.texture = Art.ui_texture("divider")
	div.stretch_mode = TextureRect.STRETCH_KEEP_CENTERED
	v.add_child(div)
	if sub != "":
		var s := label(sub, 24, INK)
		s.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		s.custom_minimum_size = Vector2(720, 0)
		v.add_child(s)
	if body != "":
		var b := RichTextLabel.new()
		b.bbcode_enabled = true
		b.fit_content = true
		b.scroll_active = false
		b.custom_minimum_size = Vector2(720, 0)
		b.add_theme_font_size_override("normal_font_size", 22)
		b.add_theme_font_size_override("italics_font_size", 22)
		b.text = "[center]" + body + "[/center]"
		v.add_child(b)
	var btn := Button.new()
	btn.text = button
	btn.custom_minimum_size = Vector2(220, 56)
	btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(btn)
	dim.modulate.a = 0.0
	create_tween().tween_property(dim, "modulate:a", 1.0, 0.4)
	Audio.sfx("ui_page", 0.6)
	await get_tree().process_frame
	btn.grab_focus()
	if Game.autoplay:
		await get_tree().create_timer(0.02 if Game.fast() else 2.0).timeout
	else:
		await btn.pressed
	Audio.sfx("ui_close", 0.5)
	var tw := create_tween()
	tw.tween_property(dim, "modulate:a", 0.0, 0.3)
	await tw.finished
	dim.queue_free()
	busy = false


func _build_prompt() -> void:
	prompt_panel = PanelContainer.new()
	prompt_panel.add_theme_stylebox_override("panel", Art.style("panel_parchment"))
	prompt_panel.anchor_left = 0.5
	prompt_panel.anchor_right = 0.5
	prompt_panel.anchor_top = 1.0
	prompt_panel.anchor_bottom = 1.0
	prompt_panel.offset_top = -92
	prompt_panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	prompt_panel.visible = false
	prompt_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(prompt_panel)
	var row := HBoxContainer.new()
	row.add_child(icon_rect("hand", 30))
	prompt_label = label("", 23)
	row.add_child(prompt_label)
	prompt_panel.add_child(row)


func show_prompt(text: String) -> void:
	if text == "":
		prompt_panel.visible = false
		return
	var key := "Tap ✋" if Game.is_touch() else "[E]"
	prompt_label.text = "%s  %s" % [key, text]
	prompt_panel.visible = true
	prompt_panel.offset_left = -prompt_panel.get_combined_minimum_size().x * 0.5


func fade_out(dur := 0.6) -> void:
	fade_rect.mouse_filter = Control.MOUSE_FILTER_STOP
	var tw := create_tween()
	tw.tween_property(fade_rect, "modulate:a", 1.0, dur if not Game.fast() else 0.01)
	await tw.finished


func fade_in(dur := 0.8) -> void:
	var tw := create_tween()
	tw.tween_property(fade_rect, "modulate:a", 0.0, dur if not Game.fast() else 0.01)
	await tw.finished
	fade_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE


## Wait for any tap / key.
func wait_tap() -> void:
	if Game.autoplay:
		await get_tree().create_timer(0.02 if Game.fast() else 1.0).timeout
		return
	_waiting = true
	await advanced


func clear_modals() -> void:
	for c in modal_root.get_children():
		c.queue_free()
