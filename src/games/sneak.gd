extends MiniGame
## 3D: reach the target without the watchers noticing you.
## params: target (mark), watchers [Figure] (they turn around every few seconds),
##   objective, sight (view distance, default 5.0)
## A watcher sees you when you are inside the lit cone in front of it. First a
## "?" appears (you have a moment to step out), then "!" and you are sent back
## to the start. After 3 times you are let through anyway.
## result: won (always true), caught, score = 1 - 0.25 * caught

const MAX_CAUGHT := 3
const NOTICE_TIME := 0.9

var _cones: Array[MeshInstance3D] = []
var _reached := false


func _autoplay() -> Dictionary:
	return {"won": true, "caught": 0, "score": 1.0}


func _play() -> Dictionary:
	var stage := leela.stage
	if leela.player == null:
		leela.me("center")
	var player := leela.player
	var watchers: Array = params.get("watchers", [])
	var sight: float = params.get("sight", 5.0)
	var goal := stage.resolve(params.get("target", "center"))
	var start := player.global_position
	stage.add_interactable("sneak_target", goal, "Made it!", 1.4, "star")
	var c := leela.controller
	c.figure = player
	c.only = ["sneak_target"]
	c.set_active(true)
	leela.follow(player)
	leela.ui.set_objective(params.get("objective", "Sneak to the goal - stay out of the lit cones!"))
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	# per watcher state
	var info := []
	for w in watchers:
		var f: Figure = w
		_cones.append(_make_cone(stage, sight))
		info.append({"turn": rng.randf_range(1.5, 3.5), "alert": 0.0, "seen": false})
	var caught := 0
	var grace := 0.0
	c.used.connect(_on_used)
	while not _reached and caught < MAX_CAUGHT:
		await get_tree().process_frame
		var dt := minf(get_process_delta_time(), 0.05)
		grace = maxf(0.0, grace - dt)
		var pp := player.global_position
		if Vector2(pp.x - goal.x, pp.z - goal.z).length() < 1.3:
			break
		var spotted := false
		for i in watchers.size():
			var f: Figure = watchers[i]
			if f == null or not is_instance_valid(f):
				continue
			var s: Dictionary = info[i]
			s.turn -= dt
			if s.turn <= 0.0:
				s.turn = rng.randf_range(2.2, 4.5)
				f.face(-f.facing)
			var cone := _cones[i]
			if is_instance_valid(cone):
				cone.global_position = Vector3(f.global_position.x, stage.ground_height(f.global_position.x, f.global_position.z) + 0.06, f.global_position.z)
				cone.scale.x = float(f.facing)
			var in_cone := _sees(f, pp, sight) and stage.line_clear(f.global_position, pp)
			if in_cone and grace <= 0.0:
				if s.alert == 0.0:
					f.emote("?", 1.0)
					Audio.sfx("ui_hover", 0.5, 1.3)
				s.alert += dt
				if s.alert > NOTICE_TIME:
					spotted = true
					f.emote("!", 1.2)
					s.alert = 0.0
			else:
				s.alert = maxf(0.0, s.alert - dt * 1.4)
			if is_instance_valid(cone):
				_tint_level(cone, clampf(s.alert / NOTICE_TIME, 0.0, 1.0))
		if spotted:
			caught += 1
			grace = 1.8
			Audio.sfx("gasp", 0.7)
			player.flash(Color(1, 0.5, 0.4), 0.5)
			stage.shake(0.2)
			if caught < MAX_CAUGHT:
				leela.ui.toast("question", "Spotted! Back to the start (%d/%d)" % [caught, MAX_CAUGHT])
				await get_tree().create_timer(0.35).timeout
				if is_instance_valid(player):
					player.stop()
					player.teleport(start)
				c.clear_target()
	c.used.disconnect(_on_used)
	c.set_active(false)
	stage.remove_interactable("sneak_target")
	for m in _cones:
		if is_instance_valid(m):
			m.queue_free()
	_cones.clear()
	leela.ui.set_objective("")
	Audio.sfx("success", 0.6)
	player.emote("star", 1.0)
	return {"won": true, "caught": caught, "score": maxf(0.25, 1.0 - 0.25 * caught)}


## True when `p` stands in the cone the watcher is facing (facing is screen left/right = world x).
func _sees(w: Figure, p: Vector3, sight: float) -> bool:
	var dx := (p.x - w.global_position.x) * float(w.facing)
	var dz := absf(p.z - w.global_position.z)
	return dx > 0.2 and dx < sight and dz < dx * 0.6


func _make_cone(stage: Stage, sight: float) -> MeshInstance3D:
	var mesh := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3.ZERO, Vector3(sight, 0, -sight * 0.6), Vector3(sight, 0, sight * 0.6)])
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray([Color(1, 1, 1, 0.6), Color(1, 1, 1, 0.18), Color(1, 1, 1, 0.18)])
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.albedo_color = Color(1, 0.88, 0.35, 1.0)
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = m
	stage.fx_root.add_child(mi)
	return mi


func _tint_level(cone: MeshInstance3D, level: float) -> void:
	(cone.material_override as StandardMaterial3D).albedo_color = Color(1.0, 0.88, 0.35, 1.0).lerp(Color(1.0, 0.26, 0.18, 1.0), level)


func _on_used(_id: String) -> void:
	_reached = true
