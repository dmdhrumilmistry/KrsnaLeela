class_name Vignettes
extends RefCounted
## Registry of the small scenes played during interludes. Each vignette is a
## script in src/leela/vignettes/ extending Leela with
##   const META := {"title": "…", "spot": "krsna|yasoda|sakhas|gopis|elders|cows|forest",
##                  "era": ["vrindavan", …], "from": 11, "to": 39, "repeat": false}
## and a `play()` that uses the figures already standing in the village
## (`cast`, `krsna`, `player`). List new files in INDEX below.

const DIR := "res://src/leela/vignettes/"

static var _meta_cache := {}


static func index() -> Array:
	var s: GDScript = load(DIR + "index.gd")
	return s.get_script_constant_map().get("LIST", [])


static func script_of(name: String) -> GDScript:
	var p := DIR + name + ".gd"
	if not ResourceLoader.exists(p):
		return null
	var sc: GDScript = load(p)
	if sc == null or not sc.can_instantiate():
		push_error("SCRIPT ERROR: vignette %s failed to compile" % name)
		return null
	return sc


static func meta(name: String) -> Dictionary:
	if _meta_cache.has(name):
		return _meta_cache[name]
	var sc := script_of(name)
	var m: Dictionary = sc.get_script_constant_map().get("META", {}) if sc else {}
	_meta_cache[name] = m
	return m


## Vignettes that fit this point in the story; unseen ones first.
static func eligible(chapter: int, era: String) -> Array:
	var fresh := []
	var again := []
	for name in index():
		var m := meta(name)
		if m.is_empty():
			continue
		var eras: Array = m.get("era", [])
		if not eras.is_empty() and era not in eras:
			continue
		if chapter < int(m.get("from", 0)) or chapter > int(m.get("to", 999)):
			continue
		if name in Game.seen_vignettes:
			if m.get("repeat", false):
				again.append(name)
		else:
			fresh.append(name)
	fresh.shuffle()
	again.shuffle()
	return fresh + again
