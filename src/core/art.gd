extends Node
## Art library: icons, UI skins and illustrated character rigs.
##
## Characters live as JSON (parts + vector SVG) and are rasterised on demand at
## the scale the camera needs, so the same drawing is crisp as a small figure in
## the village and as a large dialogue portrait.

const CHAR_DIR := "res://assets/art/characters/"
const ICON_DIR := "res://assets/art/icons/"
const UI_DIR := "res://assets/art/ui/"

const PALETTE_SLOTS := ["#ff00a1", "#ff00a2", "#ff00a3", "#ff00a4", "#ff00a5", "#ff00a6", "#ff00a7", "#ff00a8"]

var _rigs := {}
var _tex := {}
var _icons := {}
var _slices := {}
var _styles := {}
var fonts := {}
var env_manifest := {"cards": {}, "textures": {}}
var _env := {}
const ENV_DIR := "res://assets/art/env/"


func _ready() -> void:
	var f := FileAccess.open(UI_DIR + "slices.json", FileAccess.READ)
	if f:
		_slices = JSON.parse_string(f.get_as_text())
	var ef := FileAccess.open(ENV_DIR + "manifest.json", FileAccess.READ)
	if ef:
		var d = JSON.parse_string(ef.get_as_text())
		if d is Dictionary:
			env_manifest.merge(d, true)
	fonts.body = load("res://assets/fonts/EBGaramond.ttf")
	fonts.italic = load("res://assets/fonts/EBGaramond-Italic.ttf")
	fonts.display = load("res://assets/fonts/TiroDevanagariSanskrit-Regular.ttf")


# --------------------------------------------------------------------------
# Icons & UI
# --------------------------------------------------------------------------

func icon(name: String) -> Texture2D:
	if _icons.has(name):
		return _icons[name]
	var path := ICON_DIR + name + ".svg"
	var t: Texture2D = load(path) if ResourceLoader.exists(path) else null
	if t == null:
		t = _load_svg_file(path, 1.0)
	_icons[name] = t
	return t


func ui_texture(name: String) -> Texture2D:
	var path := UI_DIR + name + ".svg"
	if ResourceLoader.exists(path):
		return load(path)
	return _load_svg_file(path, 1.0)


func _load_svg_file(path: String, scale: float) -> Texture2D:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return null
	var img := Image.new()
	if img.load_svg_from_string(f.get_as_text(), scale) != OK:
		return null
	return ImageTexture.create_from_image(img)


## Nine-slice StyleBox for a UI svg described in slices.json.
func style(name: String, tint := Color.WHITE) -> StyleBox:
	var key := name + str(tint)
	if _styles.has(key):
		return _styles[key]
	var sb := StyleBoxTexture.new()
	sb.texture = ui_texture(name)
	var sl: Dictionary = _slices.get(name, _slices.get(name + ".svg", {}))
	var m: Array = sl.get("margin", [24, 24, 24, 24])
	var c: Array = sl.get("content_margin", m)
	sb.texture_margin_left = m[0]
	sb.texture_margin_top = m[1]
	sb.texture_margin_right = m[2]
	sb.texture_margin_bottom = m[3]
	sb.content_margin_left = c[0]
	sb.content_margin_top = c[1]
	sb.content_margin_right = c[2]
	sb.content_margin_bottom = c[3]
	sb.modulate_color = tint
	_styles[key] = sb
	return sb


# --------------------------------------------------------------------------
# Character rigs
# --------------------------------------------------------------------------

func has_rig(id: String) -> bool:
	return FileAccess.file_exists(CHAR_DIR + id + ".json") or ResourceLoader.exists(CHAR_DIR + id + ".json")


func rig(id: String) -> Dictionary:
	if _rigs.has(id):
		return _rigs[id]
	var data: Dictionary = {}
	var f := FileAccess.open(CHAR_DIR + id + ".json", FileAccess.READ)
	if f:
		var parsed = JSON.parse_string(f.get_as_text())
		if parsed is Dictionary:
			data = parsed
	if data.is_empty():
		data = Placeholder.rig(id)
	# index parts and precompute rest-pose placement
	var by_name := {}
	for p in data.parts:
		by_name[p.name] = p
	data["by_name"] = by_name
	_rigs[id] = data
	return data


## Rasterised texture of one rig part (or expression layer "layer:eyes:open").
func part_texture(id: String, part: String, scale: float, palette := {}) -> Texture2D:
	var key := "%s|%s|%.2f|%s" % [id, part, scale, str(palette)]
	if _tex.has(key):
		return _tex[key]
	var r := rig(id)
	var svg := ""
	if part.begins_with("layer:"):
		var bits := part.split(":")
		svg = r.get("layers", {}).get(bits[1], {}).get(bits[2], "")
	else:
		svg = r.by_name.get(part, {}).get("svg", "")
	if svg == "":
		_tex[key] = null
		return null
	if not palette.is_empty():
		for k in palette:
			svg = svg.replace(k, palette[k])
	var img := Image.new()
	var err := img.load_svg_from_string(svg, scale)
	var t: Texture2D = null
	if err == OK:
		img.generate_mipmaps()
		t = ImageTexture.create_from_image(img)
	_tex[key] = t
	return t


func clear_texture_cache() -> void:
	_tex.clear()


## Player palette replacement table from the saved profile.
func player_palette() -> Dictionary:
	var p: Dictionary = Game.profile
	var garment: Color = Color(p.get("garment", "#e0a030"))
	var accent: Color = Color(p.get("accent", "#c0392b"))
	var skin: Color = Color(p.get("skin", "#c98d63"))
	var hair: Color = Color(p.get("hair", "#2a1d1a"))
	return {
		"#ff00a1": "#" + garment.to_html(false), "#ff00a2": "#" + _shade(garment).to_html(false),
		"#ff00a3": "#" + accent.to_html(false), "#ff00a4": "#" + _shade(accent).to_html(false),
		"#ff00a5": "#" + skin.to_html(false), "#ff00a6": "#" + _shade(skin).to_html(false),
		"#ff00a7": "#" + hair.to_html(false), "#ff00a8": "#" + _shade(hair).to_html(false),
	}


func _shade(c: Color) -> Color:
	var h := c.h + 0.025
	return Color.from_hsv(fposmod(h, 1.0), minf(c.s * 1.1 + 0.05, 1.0), c.v * 0.78)


## Display name of a rig ("Kṛṣṇa").
func display_name(id: String) -> String:
	if id.begins_with("player"):
		return Game.profile.get("name", "You")
	var n: String = rig(id).get("name", id.capitalize())
	# rig names carry artist notes in brackets ("Gopī (Lalitā-like)"); speakers don't
	n = n.split(" (")[0]
	return NAME_OVERRIDES.get(id, n)


const NAME_OVERRIDES := {"gopi_c": "Gopī", "krsna_baby": "Kṛṣṇa", "dhenuka": "Dhenuka", "kamsa": "Kaṁsa"}


# --------------------------------------------------------------------------
# Environment illustrations
# --------------------------------------------------------------------------

func has_env(name: String) -> bool:
	return env_manifest.cards.has(name) or env_manifest.textures.has(name)


## Phones and tablets get the environment art at a lower resolution: about a
## third of the graphics memory, and still sharp at phone screen sizes.
var ENV_SCALE := 0.6 if OS.has_feature("mobile") else 1.0


func env_card(name: String) -> Dictionary:
	return env_manifest.cards.get(name, {})


## Rasterised environment illustration (cards and tileable textures).
func env_texture(name: String, scale := ENV_SCALE) -> Texture2D:
	var key := "%s@%.2f" % [name, scale]
	if _env.has(key):
		return _env[key]
	var f := FileAccess.open(ENV_DIR + name + ".svg", FileAccess.READ)
	var t: Texture2D = null
	if f:
		var img := Image.new()
		if img.load_svg_from_string(f.get_as_text(), scale) == OK:
			img.generate_mipmaps()
			t = ImageTexture.create_from_image(img)
	elif ResourceLoader.exists(ENV_DIR + name + ".svg"):
		t = load(ENV_DIR + name + ".svg")
	_env[key] = t
	return t
