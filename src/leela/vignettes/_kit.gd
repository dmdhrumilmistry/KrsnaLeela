extends Leela
## Shared helpers for the interlude vignettes in this folder. This file is not
## a vignette itself (no META, not listed in index.gd); vignettes extend it:
##
##     extends "res://src/leela/vignettes/_kit.gd"
##     const META := {...}
##     func play() -> void:
##         var k: Figure = krsna
##         await begin(k)          # remember the village, walk over to Him
##         ...
##         await leave()           # everyone back in place, extras removed
##
## The village figures (`cast`) belong to the interlude and are shared by both
## of the day's visits, so a vignette must hand the stage back as it found it.

var _home := {}          # Figure -> [position, state, facing, display name]
var _extras: Array = []  # figures this vignette spawned


## Start: note where every villager stands, then walk the player over to `f`
## (offset dx, dz) and turn the two toward each other.
func begin(f: Figure = null, dx := 1.3, dz := 0.8) -> void:
	for id in cast:
		var c = cast[id]
		if c is Figure and is_instance_valid(c) and c != player:
			_home[c] = [c.global_position, c.state, c.facing, c.display_name]
	if f:
		await meet(f, dx, dz)


## Walk the player next to `f` and frame the two of them.
func meet(f: Figure, dx := 1.3, dz := 0.8) -> void:
	if f == null or not is_instance_valid(f) or player == null:
		return
	await walk(player, f.global_position + Vector3(dx, 0, dz))
	face(player, f)
	face(f, player)
	await cam(f.global_position.lerp(player.global_position, 0.5), 6.5, 0.8)


## Call a villager by name for this visit (e.g. the gopī rigs).
func rename(f: Figure, n: String) -> void:
	if f and is_instance_valid(f):
		f.display_name = n


## A point next to a figure.
func near(f: Figure, dx := 1.2, dz := 0.6) -> Vector3:
	return f.global_position + Vector3(dx, 0, dz)


## Spawn someone just for this vignette without disturbing the village cast
## (the same rig may already stand in the village). Removed by leave().
func extra(id: String, at, opts := {}) -> Figure:
	var had := cast.has(id)
	var prev = cast.get(id)
	var keep_krsna := krsna
	var f := actor(id, at, opts)
	if had:
		cast[id] = prev
	else:
		cast.erase(id)
	if keep_krsna != null:
		krsna = keep_krsna
	_extras.append(f)
	return f


## Remove an extra early (fading out).
func dismiss(f: Figure, dur := 0.6) -> void:
	_extras.erase(f)
	await vanish(f, dur)


## End: extras fade away, villagers walk back to their places and resume what
## they were doing.
func leave() -> void:
	for f in _extras:
		if is_instance_valid(f):
			f.fade(0.0, 0.5)
	var moved := []
	for f in _home:
		if not is_instance_valid(f):
			continue
		var h: Array = _home[f]
		f.set_alpha(1.0)
		var pos: Vector3 = h[0]
		if Vector2(f.global_position.x - pos.x, f.global_position.z - pos.z).length() > 0.3:
			moved.append(f)
			go(f, pos)
	var t := 0.0
	while t < 6.0 and not Game.fast():
		var any := false
		for f in moved:
			if is_instance_valid(f) and f.is_moving():
				any = true
		if not any:
			break
		await wait(0.1)
		t += 0.1
	for f in _home:
		if not is_instance_valid(f):
			continue
		var h: Array = _home[f]
		if f.is_moving():
			f.stop()
			f.teleport(h[0])
		f.state = h[1]
		f.facing = h[2]
		f.display_name = h[3]
		f.set_expr("smile")
	for f in _extras:
		remove(f)
	_extras.clear()
	await wait(0.1)


## Hide-and-seek with a villager: they vanish from where they stand, the seek
## game hides a stand-in, and once found the real figure takes its place.
func seek_game(f: Figure, params := {}) -> Dictionary:
	var before := {}
	for c in stage.actors.get_children():
		before[c] = true
	f.set_alpha(0.0)
	var p := params.duplicate()
	if not p.has("who"):
		p["who"] = f.rig_id
	var r := await play_game("seek", p)
	var spot := f.global_position
	var spots: Array = p.get("spots", [])
	if not spots.is_empty():
		spot = stage.resolve(spots[randi() % spots.size()])
	for c in stage.actors.get_children():
		if not before.has(c) and c is Figure and (c as Figure).rig_id == p.who:
			spot = (c as Figure).global_position
			c.queue_free()
	f.teleport(spot)
	f.set_alpha(1.0)
	face(f, player)
	return r


## Has the player grown close enough for a big keepsake? Sums the named
## affinities and prema. (`--generous` on the command line says yes, to test.)
func earned(keys: Array, need: int) -> bool:
	if "--generous" in OS.get_cmdline_user_args():
		return true
	var s := Game.prema
	for k in keys:
		s += int(Game.aff.get(k, 0))
	return s >= need


## Does the player have this keepsake? (`--keeps` says yes, to test.)
func has_keep(id: String) -> bool:
	if "--keeps" in OS.get_cmdline_user_args():
		return true
	return id in Game.keepsakes


func aff(key: String) -> int:
	return int(Game.aff.get(key, 0))
