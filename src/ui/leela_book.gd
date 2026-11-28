class_name LeelaBook
extends Control
## The Leela Book: every chapter of Canto 10 with its summary and a link to
## read it at the source, your journal, your keepsakes and your bonds.

var main: Node
var _list: VBoxContainer
var _detail: VBoxContainer
var _tabs: HBoxContainer

const ERAS := [
	["prelude", "Before the Birth", 1, 4],
	["gokula", "Gokula", 5, 10],
	["vrindavan", "Vṛndāvana", 11, 39],
	["mathura", "Mathurā", 40, 45],
	["uddhava", "Uddhava's Visit", 46, 47],
	["viraha", "News from Afar", 48, 81],
	["kurukshetra", "Kurukṣetra", 82, 84],
	["remembrance", "Remembrance", 85, 90],
]


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var ui: UI = main.ui
	var dim := ColorRect.new()
	dim.color = Color(0.1, 0.07, 0.06, 0.6)
	dim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(dim)
	var panel := PanelContainer.new()
	panel.anchor_right = 1.0
	panel.anchor_bottom = 1.0
	panel.offset_left = 40
	panel.offset_top = 30
	panel.offset_right = -40
	panel.offset_bottom = -30
	add_child(panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	panel.add_child(v)
	var top := HBoxContainer.new()
	top.add_child(ui.label("Leela Book", 36, UI.VERMILION, Art.fonts.display))
	var sp := Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(sp)
	_tabs = HBoxContainer.new()
	_tabs.add_theme_constant_override("separation", 6)
	top.add_child(_tabs)
	for t in [["Leelas", _show_leelas], ["Journal", _show_journal], ["Keepsakes", _show_keepsakes], ["Bonds", _show_bonds]]:
		var b := Button.new()
		b.text = t[0]
		b.custom_minimum_size = Vector2(140, 46)
		b.pressed.connect(t[1])
		_tabs.add_child(b)
	var close := Button.new()
	close.text = "Close"
	close.custom_minimum_size = Vector2(120, 46)
	close.pressed.connect(_close)
	top.add_child(close)
	v.add_child(top)
	var h := HBoxContainer.new()
	h.size_flags_vertical = Control.SIZE_EXPAND_FILL
	h.add_theme_constant_override("separation", 16)
	v.add_child(h)
	var sc := ScrollContainer.new()
	sc.custom_minimum_size = Vector2(470, 0)
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	h.add_child(sc)
	_list = VBoxContainer.new()
	_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sc.add_child(_list)
	var sc2 := ScrollContainer.new()
	sc2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sc2.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc2.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	h.add_child(sc2)
	_detail = VBoxContainer.new()
	_detail.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_detail.add_theme_constant_override("separation", 10)
	sc2.add_child(_detail)
	_show_leelas()
	Audio.sfx("ui_open", 0.6)
	(_tabs.get_child(0) as Button).grab_focus()


func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("cancel") or e.is_action_pressed("book"):
		_close()
		get_viewport().set_input_as_handled()


func _close() -> void:
	Audio.sfx("ui_close", 0.6)
	if main.in_story:
		main.close_overlay()
	else:
		queue_free()
		main._overlay = null
		main.title()


func _clear() -> void:
	for c in _list.get_children():
		c.queue_free()
	for c in _detail.get_children():
		c.queue_free()


func _text(t: String, size := 22, col := UI.INK) -> RichTextLabel:
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = true
	r.scroll_active = false
	r.add_theme_font_size_override("normal_font_size", size)
	r.add_theme_font_size_override("italics_font_size", size)
	r.add_theme_color_override("default_color", col)
	r.text = t
	r.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return r


func _show_leelas() -> void:
	_clear()
	for era in ERAS:
		_list.add_child(main.ui.label(era[1], 26, UI.VERMILION, Art.fonts.display))
		for n in range(era[2], era[3] + 1):
			var info := Game.chapter_info(n)
			var b := Button.new()
			var done: bool = n in Game.completed
			var open: bool = Game.is_unlocked(n)
			b.text = "%d · %s" % [n, info.get("title", "") if open else "· · ·"]
			b.alignment = HORIZONTAL_ALIGNMENT_LEFT
			b.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			b.custom_minimum_size = Vector2(440, 44)
			b.add_theme_font_size_override("font_size", 19)
			b.icon = main.ui._small_icon("check" if done else ("lotus" if open else "lock"), 24)
			b.pressed.connect(_chapter_detail.bind(n))
			_list.add_child(b)
	_detail.add_child(_text("[i]Every chapter of the Tenth Canto of Śrīmad-Bhāgavatam is here. Lived chapters you walk through yourself; others reach Vraja as stories told by those who were there. Choose one to read its summary and find the original text.[/i]"))


func _chapter_detail(n: int) -> void:
	for c in _detail.get_children():
		c.queue_free()
	var info := Game.chapter_info(n)
	var open: bool = Game.is_unlocked(n)
	_detail.add_child(main.ui.label("Canto 10 · Chapter %d" % n, 20, UI.INK_SOFT))
	var t: Label = main.ui.label(info.get("title", ""), 32, UI.VERMILION, Art.fonts.display)
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_detail.add_child(t)
	_detail.add_child(_text("[i]%s · %s[/i]" % [info.get("place", ""), "lived in Vraja" if info.get("mode", "lived") == "lived" else "heard in Vraja"], 20, UI.INK_SOFT))
	if open:
		_detail.add_child(_text(info.get("summary", "")))
		for e in Game.journal:
			if int(e.chapter) == n:
				_detail.add_child(_text("[i]Your journal: “%s”[/i]" % e.text, 21, Color("5a3d33")))
	else:
		_detail.add_child(_text("[i]This leela is still ahead of you.[/i]"))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	var read := Button.new()
	read.text = "Read SB 10.%d at vedabase.io" % n
	read.icon = main.ui._small_icon("link", 26)
	read.pressed.connect(func(): OS.shell_open(info.url))
	row.add_child(read)
	if n in Game.completed and main.in_story and main.current == null:
		var rp := Button.new()
		rp.text = "Live it again"
		rp.pressed.connect(func(): main.replay_chapter(n))
		row.add_child(rp)
	_detail.add_child(row)


func _show_journal() -> void:
	_clear()
	_list.add_child(main.ui.label("Your journal", 26, UI.VERMILION, Art.fonts.display))
	if Game.journal.is_empty():
		_list.add_child(_text("[i]Nothing written yet.[/i]"))
	for e in Game.journal:
		_list.add_child(_text("[b]10.%d[/b] - %s" % [int(e.chapter), e.text], 20))
	_detail.add_child(_text("[i]What you saw and felt, in your own words, as the days of Vraja went by.[/i]"))


func _show_keepsakes() -> void:
	_clear()
	_list.add_child(main.ui.label("Keepsakes", 26, UI.VERMILION, Art.fonts.display))
	var grid := GridContainer.new()
	grid.columns = 4
	_list.add_child(grid)
	for id in Game.KEEPSAKES:
		var k: Array = Game.KEEPSAKES[id]
		var have: bool = id in Game.keepsakes
		var b := Button.new()
		b.icon = main.ui._small_icon(k[1] if have else "lock", 64)
		b.custom_minimum_size = Vector2(104, 96)
		b.tooltip_text = k[0] if have else "?"
		b.pressed.connect(func():
			for c in _detail.get_children():
				c.queue_free()
			_detail.add_child(main.ui.label(k[0] if have else "Not yet found", 30, UI.VERMILION, Art.fonts.display))
			_detail.add_child(_text(k[2] if have else "[i]Some things are given only when the moment is right.[/i]")))
		grid.add_child(b)


func _show_bonds() -> void:
	_clear()
	_list.add_child(main.ui.label("Bonds in Vraja", 26, UI.VERMILION, Art.fonts.display))
	for k in Game.AFFINITIES:
		var row := HBoxContainer.new()
		row.add_child(main.ui.icon_rect(Game.AFFINITIES[k].icon, 56))
		row.add_child(_text("[b]%s[/b] - %d\n[i]%s[/i]" % [Game.AFFINITIES[k].name, Game.aff[k], Game.AFFINITIES[k].desc], 21))
		_list.add_child(row)
	var pr := HBoxContainer.new()
	pr.add_child(main.ui.icon_rect("prema", 56))
	pr.add_child(_text("[b]Prema[/b] - %d\n[i]Your love for Kṛṣṇa, grown by remembering Him.[/i]" % Game.prema, 21))
	_list.add_child(pr)
	_detail.add_child(_text("Your choices shape whom you are closest to. The cowherd boys, the gopīs, the elders, the cows and the forest itself each remember how you treated them - and Kṛṣṇa notices everything."))
