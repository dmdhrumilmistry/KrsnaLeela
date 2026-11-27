extends Node
## Music with crossfades, ambience loops and one-shot sound effects.
## Reads assets/audio/manifest.json (written by tools/audiogen).

const MUSIC_DIR := "res://assets/audio/music/"
const SFX_DIR := "res://assets/audio/sfx/"

var manifest := {"music": {}, "sfx": {}}
var _music_a: AudioStreamPlayer
var _music_b: AudioStreamPlayer
var _current := ""
var _ambience := {}
var _pool: Array[AudioStreamPlayer] = []
var _cache := {}
var music_started_at := 0.0


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	var f := FileAccess.open("res://assets/audio/manifest.json", FileAccess.READ)
	if f:
		var d = JSON.parse_string(f.get_as_text())
		if d is Dictionary:
			manifest = d
	_music_a = _player()
	_music_b = _player()
	for i in 8:
		_pool.append(_player())


func _player() -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	add_child(p)
	return p


func _stream(path: String) -> AudioStream:
	if _cache.has(path):
		return _cache[path]
	var s: AudioStream = load(path) if ResourceLoader.exists(path) else null
	_cache[path] = s
	return s


func _db(v: float) -> float:
	return linear_to_db(maxf(v, 0.0001))


func apply_volumes() -> void:
	var mv: float = Game.settings.get("music", 0.8)
	for p in [_music_a, _music_b]:
		if p.playing and not p.has_meta("fading"):
			p.volume_db = _db(mv)
	for k in _ambience:
		var a: AudioStreamPlayer = _ambience[k]
		a.volume_db = _db(Game.settings.get("sfx", 0.9) * a.get_meta("vol", 0.6))


## Crossfade to a music track ("" = silence).
func music(name: String, fade := 1.5) -> void:
	if name == _current:
		return
	_current = name
	var old := _music_a if _music_a.playing else _music_b
	var nxt := _music_b if old == _music_a else _music_a
	if old.playing:
		old.set_meta("fading", true)
		var tw := create_tween()
		tw.tween_property(old, "volume_db", -60.0, fade)
		tw.tween_callback(func(): old.stop(); old.remove_meta("fading"))
	if name == "":
		return
	var s := _stream(MUSIC_DIR + name + ".ogg")
	if s == null:
		return
	if s is AudioStreamOggVorbis:
		(s as AudioStreamOggVorbis).loop = manifest.music.get(name, {}).get("loop", true)
	nxt.stream = s
	nxt.volume_db = -50.0
	nxt.play()
	music_started_at = Time.get_ticks_msec() / 1000.0
	create_tween().tween_property(nxt, "volume_db", _db(Game.settings.get("music", 0.8)), fade * 0.7)


func current_music() -> String:
	return _current


## Playback position of the current music (seconds), for rhythm games.
func music_position() -> float:
	for p in [_music_a, _music_b]:
		if p.playing and not p.has_meta("fading"):
			return p.get_playback_position() + AudioServer.get_time_since_last_mix() - AudioServer.get_output_latency()
	return Time.get_ticks_msec() / 1000.0 - music_started_at


func music_info(name := "") -> Dictionary:
	return manifest.music.get(name if name != "" else _current, {})


func sfx(name: String, vol := 1.0, pitch := 1.0) -> void:
	var s := _stream(SFX_DIR + name + ".ogg")
	if s == null:
		return
	for p in _pool:
		if not p.playing:
			p.stream = s
			p.volume_db = _db(Game.settings.get("sfx", 0.9) * vol)
			p.pitch_scale = pitch
			p.play()
			return


func ambience(name: String, on := true, vol := 0.6) -> void:
	if on:
		if _ambience.has(name):
			return
		var s := _stream(SFX_DIR + name + ".ogg")
		if s == null:
			return
		if s is AudioStreamOggVorbis:
			(s as AudioStreamOggVorbis).loop = true
		var p := _player()
		p.stream = s
		p.set_meta("vol", vol)
		p.volume_db = -50
		p.play()
		create_tween().tween_property(p, "volume_db", _db(Game.settings.get("sfx", 0.9) * vol), 1.5)
		_ambience[name] = p
	elif _ambience.has(name):
		var p: AudioStreamPlayer = _ambience[name]
		_ambience.erase(name)
		var tw := create_tween()
		tw.tween_property(p, "volume_db", -60.0, 1.2)
		tw.tween_callback(p.queue_free)


func stop_ambience() -> void:
	for k in _ambience.keys():
		ambience(k, false)
