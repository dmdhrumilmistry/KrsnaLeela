extends Node
## Global game state: the player's profile, relationships (affinities), items,
## keepsakes, story flags, chapter progress, journal and settings. Saved as
## JSON in user://.

signal changed
signal affinity_changed(key: String, delta: int, value: int)
signal item_changed(key: String, delta: int, value: int)
signal keepsake_added(id: String)

const SAVE_PATH := "user://save.json"
const SETTINGS_PATH := "user://settings.json"
const CHAPTER_COUNT := 90

## Relationships the player's choices shape. Shown as medallions in the HUD.
const AFFINITIES := {
	"sakha": {"name": "Sakhās", "icon": "aff_sakha", "desc": "Kṛṣṇa's cowherd friends"},
	"gopi": {"name": "Gopīs", "icon": "aff_gopi", "desc": "the women and girls of Vraja"},
	"elders": {"name": "Elders", "icon": "aff_elders", "desc": "Nanda, Yaśodā and the elders"},
	"cows": {"name": "Surabhīs", "icon": "aff_cows", "desc": "the cows and calves"},
	"forest": {"name": "Vṛndāvana", "icon": "aff_forest", "desc": "the forest, river and creatures"},
}
const ITEMS := {
	"butter": {"name": "Makhan", "icon": "item_butter"},
	"flower": {"name": "Flowers", "icon": "item_flower"},
	"gunja": {"name": "Guñjā", "icon": "item_gunja"},
}

const KEEPSAKES := {
	"feather": ["Peacock feather", "keep_feather", "Kṛṣṇa pulled it from His own crown and tucked it behind your ear."],
	"gunja_mala": ["Guñjā necklace", "keep_gunja_mala", "Red and black seeds strung on grass, made side by side."],
	"garland": ["Forest garland", "keep_garland", "Flowers from five trees, the way He likes them."],
	"flute": ["Little flute", "keep_flute", "A bamboo flute He cut for you. It mostly squeaks."],
	"rope": ["Piece of rope", "keep_rope", "From the day no rope in Gokula was long enough."],
	"lotus": ["Yamunā lotus", "keep_lotus", "Picked from the river after the serpent left it."],
	"conch": ["Small conch", "keep_conch", "It hums like the sea at Dvārakā."],
	"bell": ["Cow bell", "keep_bell", "From the calf who always wandered off."],
	"ball": ["Cloth ball", "keep_ball", "The ball that fell into the black pool."],
	"horn": ["Buffalo horn", "keep_horn", "The cowherds' bugle that calls the herd home."],
	"kadamba": ["Kadamba blossom", "keep_kadamba", "A golden ball of a flower from the tree by the river."],
	"lamp": ["Ghee lamp", "keep_lamp", "Lit for Dāmodara in the month of Kārttika."],
	"pot": ["Broken pot shard", "keep_pot", "The pot He broke. Mother Yaśodā kept the rest."],
	"jewel": ["Glittering stone", "keep_jewel", "News from Dvārakā of a jewel like the sun."],
	"rice": ["Flat rice", "keep_rice", "A poor friend's gift that was worth a kingdom."],
	"stone": ["Govardhana stone", "keep_stone", "A small stone from the hill that was an umbrella."],
	"bangle": ["Glass bangle", "keep_bangle", "Lost in the rāsa dance, found in the morning sand."],
	"sweet": ["Laḍḍu", "keep_sweet", "Saved for Him. He ate it before you finished saying so."],
	"mirror": ["Little mirror", "keep_mirror", "To see the tilak He painted on your forehead."],
}

var profile := {}
var aff := {}
var prema := 0
var items := {}
var keepsakes: Array = []
var flags := {}
var completed: Array = []
var next_chapter := 1
var journal: Array = []
var day := 1
var seen_vignettes: Array = []
var settings := {"music": 0.8, "sfx": 0.9, "text_speed": 1.0, "auto": false, "reduce_motion": false, "hatching": true}

## Testing/automation: auto-advance dialogue, auto-pick choices, auto-win games.
var autoplay := false
var autoplay_speed := 1.0
## Demo: autoplay at real speed (dialogue lingers, walks animate) for capture.
var demo := false


## True when the game should skip waits entirely (fast automated tests).
func fast() -> bool:
	return autoplay and not demo


func _ready() -> void:
	reset()
	load_settings()
	var args := OS.get_cmdline_user_args()
	if "--autoplay" in args:
		autoplay = true
	if "--demo" in args:
		autoplay = true
		demo = true


func reset() -> void:
	profile = {"name": "", "role": "gopa", "garment": "#e0a030", "accent": "#c0392b", "skin": "#c98d63", "hair": "#2a1d1a"}
	aff = {}
	for k in AFFINITIES:
		aff[k] = 0
	items = {"butter": 2, "flower": 3, "gunja": 0}
	prema = 0
	keepsakes = []
	flags = {}
	completed = []
	next_chapter = 1
	journal = []
	day = 1
	seen_vignettes = []


func is_gopi() -> bool:
	return profile.get("role", "gopa") == "gopi"


func player_rig() -> String:
	return "player_gopi" if is_gopi() else "player_gopa"


func player_name() -> String:
	var n: String = profile.get("name", "")
	return n if n != "" else ("Sakhī" if is_gopi() else "Sakhā")


## Pick a word by the player's role: g("friend", "sister-friend").
func g(gopa_word: String, gopi_word: String) -> String:
	return gopi_word if is_gopi() else gopa_word


func add_affinity(key: String, delta: int) -> void:
	if not aff.has(key):
		return
	aff[key] = int(aff[key]) + delta
	affinity_changed.emit(key, delta, aff[key])
	changed.emit()


func add_prema(delta: int) -> void:
	prema += delta
	affinity_changed.emit("prema", delta, prema)
	changed.emit()


func add_item(key: String, delta: int) -> void:
	items[key] = maxi(0, int(items.get(key, 0)) + delta)
	item_changed.emit(key, delta, items[key])
	changed.emit()


func has_item(key: String, n := 1) -> bool:
	return int(items.get(key, 0)) >= n


func give_keepsake(id: String) -> void:
	if id in keepsakes:
		return
	keepsakes.append(id)
	keepsake_added.emit(id)
	changed.emit()


func set_flag(name: String, value = true) -> void:
	flags[name] = value


func flag(name: String, default = false):
	return flags.get(name, default)


func top_affinity() -> String:
	var best := "sakha"
	for k in aff:
		if aff[k] > aff[best]:
			best = k
	return best


func complete_chapter(n: int) -> void:
	if n not in completed:
		completed.append(n)
	next_chapter = maxi(next_chapter, n + 1)
	save_game()


func is_unlocked(n: int) -> bool:
	return n <= next_chapter or n in completed


func add_journal(chapter: int, text: String) -> void:
	for e in journal:
		if e.chapter == chapter and e.text == text:
			return
	journal.append({"chapter": chapter, "text": text, "day": day})


# --------------------------------------------------------------------------
# Chapters
# --------------------------------------------------------------------------

func chapter_path(n: int) -> String:
	return "res://src/chapters/ch%02d.gd" % n


func chapter_script(n: int) -> GDScript:
	var p := chapter_path(n)
	if ResourceLoader.exists(p):
		return load(p)
	return null


## Static info about a chapter (title, place, summary…) without running it.
func chapter_info(n: int) -> Dictionary:
	var info: Dictionary = Catalog.CHAPTERS.get(n, {}).duplicate()
	info["n"] = n
	info["url"] = "https://vedabase.io/en/library/sb/10/%d/" % n
	var sc := chapter_script(n)
	if sc:
		var consts := sc.get_script_constant_map()
		if consts.has("INFO"):
			info.merge(consts.INFO, true)
	return info


## Which part of the story a chapter belongs to; drives interludes.
func era(n: int) -> String:
	if n <= 4:
		return "prelude"
	if n <= 10:
		return "gokula"
	if n <= 39:
		return "vrindavan"
	if n <= 45:
		return "mathura"
	if n <= 47:
		return "uddhava"
	if n <= 81:
		return "viraha"
	if n <= 84:
		return "kurukshetra"
	return "remembrance"


# --------------------------------------------------------------------------
# Persistence
# --------------------------------------------------------------------------

func has_save() -> bool:
	return FileAccess.file_exists(SAVE_PATH)


func save_game() -> void:
	if autoplay:
		return
	var data := {"v": 1, "profile": profile, "aff": aff, "prema": prema, "items": items, "keepsakes": keepsakes,
		"flags": flags, "completed": completed, "next_chapter": next_chapter, "journal": journal, "day": day,
		"seen_vignettes": seen_vignettes}
	var f := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(data))


func load_game() -> bool:
	var f := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if f == null:
		return false
	var d = JSON.parse_string(f.get_as_text())
	if not d is Dictionary:
		return false
	reset()
	profile.merge(d.get("profile", {}), true)
	aff.merge(d.get("aff", {}), true)
	prema = int(d.get("prema", 0))
	items.merge(d.get("items", {}), true)
	keepsakes = d.get("keepsakes", [])
	flags = d.get("flags", {})
	completed = []
	for c in d.get("completed", []):
		completed.append(int(c))
	next_chapter = int(d.get("next_chapter", 1))
	journal = d.get("journal", [])
	day = int(d.get("day", 1))
	seen_vignettes = d.get("seen_vignettes", [])
	Art.clear_texture_cache()
	return true


func delete_save() -> void:
	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(SAVE_PATH))


func save_settings() -> void:
	var f := FileAccess.open(SETTINGS_PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(settings))
	Audio.apply_volumes()


func load_settings() -> void:
	var f := FileAccess.open(SETTINGS_PATH, FileAccess.READ)
	if f:
		var d = JSON.parse_string(f.get_as_text())
		if d is Dictionary:
			settings.merge(d, true)


## The full-screen colour grade copies the screen every frame. Some mobile
## GPU drivers (PowerVR) corrupt that copy, so it starts off there; the
## player can still switch it either way in Settings.
func colour_grade_enabled() -> bool:
	var choice = settings.get("colour_grade")
	if choice is bool:
		return choice
	return not is_powervr()


func is_powervr() -> bool:
	var gpu := (RenderingServer.get_video_adapter_vendor() + " " + RenderingServer.get_video_adapter_name()).to_lower()
	return "powervr" in gpu or "imagination" in gpu


func is_touch() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.has_feature("mobile") or OS.has_feature("web_android") or OS.has_feature("web_ios")
