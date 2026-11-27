class_name LoadingScreen
extends Control
## Shown at launch while every illustration is rasterised and the shaders are
## warmed up, so the game never stalls the first time a tree, a character or
## a location appears.

signal done

var main: Node
var _bar: TextureProgressBar
var _label: Label
var _mandala: TextureRect
var _quote: Label

const LINES := [
	"Gathering the cows at dusk…",
	"Churning the butter…",
	"Stringing kadamba flowers…",
	"Tuning the flute…",
	"Painting the huts of Gokula…",
	"Lighting the ghee lamps…",
]

## Characters most scenes need; the rest rasterise when they first appear.
const CORE_CAST := ["krsna", "krsna_baby", "balarama", "yasoda", "nanda", "rohini", "sridama", "subala", "stoka",
	"gopi_a", "gopi_b", "gopi_c", "gopi_elder", "gopa_elder", "player_gopa", "player_gopi", "cow", "calf", "cow_brown", "peacock"]


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	var bg := ColorRect.new()
	bg.color = Color("1b1311")
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	_mandala = TextureRect.new()
	_mandala.texture = Art.ui_texture("title_mandala")
	_mandala.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_mandala.custom_minimum_size = Vector2(380, 380)
	_mandala.size = Vector2(380, 380)
	_mandala.pivot_offset = Vector2(190, 190)
	_mandala.anchor_left = 0.5
	_mandala.anchor_top = 0.42
	_mandala.anchor_right = 0.5
	_mandala.anchor_bottom = 0.42
	_mandala.offset_left = -190
	_mandala.offset_top = -190
	_mandala.offset_right = 190
	_mandala.offset_bottom = 190
	_mandala.modulate = Color(1, 1, 1, 0.8)
	add_child(_mandala)
	var title := Label.new()
	title.text = "Kṛṣṇa Līlā"
	title.add_theme_font_override("font", Art.fonts.display)
	title.add_theme_font_size_override("font_size", 56)
	title.add_theme_color_override("font_color", Color("fbe3b8"))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.anchor_left = 0.0
	title.anchor_right = 1.0
	title.anchor_top = 0.42
	title.anchor_bottom = 0.42
	title.offset_top = -40
	title.offset_bottom = 40
	add_child(title)
	_bar = TextureProgressBar.new()
	_bar.texture_under = Art.ui_texture("bar_frame")
	_bar.texture_progress = Art.ui_texture("bar_fill")
	_bar.nine_patch_stretch = true
	_bar.max_value = 1.0
	_bar.step = 0.001
	_bar.anchor_left = 0.5
	_bar.anchor_right = 0.5
	_bar.anchor_top = 0.78
	_bar.anchor_bottom = 0.78
	_bar.offset_left = -260
	_bar.offset_right = 260
	_bar.offset_top = -16
	_bar.offset_bottom = 16
	add_child(_bar)
	_label = Label.new()
	_label.add_theme_font_override("font", Art.fonts.italic)
	_label.add_theme_font_size_override("font_size", 22)
	_label.add_theme_color_override("font_color", Color("e9d3bf"))
	_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_label.anchor_left = 0.0
	_label.anchor_right = 1.0
	_label.anchor_top = 0.78
	_label.anchor_bottom = 0.78
	_label.offset_top = 26
	_label.offset_bottom = 60
	add_child(_label)


func _process(delta: float) -> void:
	_mandala.rotation += delta * 0.25


## Load everything, yielding a frame between items so the bar animates.
func run() -> void:
	var jobs: Array[Callable] = []
	for name in Art.env_manifest.cards:
		jobs.append(Art.env_texture.bind(name))
	for name in Art.env_manifest.textures:
		jobs.append(Art.env_texture.bind(name))
	for id in CORE_CAST:
		jobs.append(_warm_rig.bind(id))
	var total := float(jobs.size())
	var line := 0
	var last_frame := Time.get_ticks_msec()
	for i in jobs.size():
		jobs[i].call()
		if i % 6 == 0:
			_label.text = LINES[line % LINES.size()]
			line += 1
		# Keep the screen responsive: yield roughly every 30 ms of work
		if Time.get_ticks_msec() - last_frame > 30 or Game.autoplay:
			_bar.value = (i + 1) / total
			await get_tree().process_frame
			last_frame = Time.get_ticks_msec()
	_bar.value = 1.0
	_label.text = "Vraja is ready."
	done.emit()


## Parse a rig and rasterise the parts the 3D world uses.
func _warm_rig(id: String) -> void:
	if not Art.has_rig(id):
		return
	var r := Art.rig(id)
	var palette := Art.player_palette() if id.begins_with("player") else {}
	for p in r.parts:
		Art.part_texture(id, p.name, Figure.RASTER, palette)
	for layer in r.get("layers", {}):
		for state in r.layers[layer]:
			Art.part_texture(id, "layer:%s:%s" % [layer, state], Figure.RASTER, palette)


func fade_away() -> void:
	var tw := create_tween()
	tw.tween_property(self, "modulate:a", 0.0, 0.8)
	await tw.finished
	queue_free()
