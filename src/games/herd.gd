extends MiniGame
## 3D: scattered animals follow you when you come close; lead them to the pen.
## params: animal (rig id, default "calf"), count (default 5), pen (mark, default
##   "pen_gate"), pen_radius (default 2.4), objective, seconds (default 90),
##   keep (leave the animals on the stage afterwards, default false)
## Move with the stick / keys / tapping the ground. Animals within ~2 m join you.
## result: count (penned), score = count / total, won (score >= 0.6)

const JOIN_DIST := 2.0

var _herd: Array = []        # {f: Figure, state: "wild"|"follow"|"penned", t: float}
var _pen := Vector3.ZERO
var _total := 0


func _autoplay() -> Dictionary:
	var n: int = int(params.get("count", 5))
	return {"count": n, "score": 1.0, "won": true}


func _play() -> Dictionary:
	var stage := leela.stage
	if leela.player == null:
		leela.me("center")
	var player := leela.player
	_total = int(params.get("count", 5))
	_pen = stage.resolve(params.get("pen", "pen_gate"))
	var pen_r: float = params.get("pen_radius", 2.4)
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var ring := stage.fx("sparkle", _pen + Vector3(0, 0.2, 0), {"once": false, "amount": 18, "radius": pen_r * 0.7})
	var pen_ring := MeshInstance3D.new()
	var pqm := QuadMesh.new()
	pqm.size = Vector2(pen_r * 2.0, pen_r * 2.0)
	pqm.orientation = PlaneMesh.FACE_Y
	pen_ring.mesh = pqm
	var pm := StandardMaterial3D.new()
	pm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	pm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	pm.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	pm.albedo_texture = Interactable._get_ring_tex()
	pm.albedo_color = Color(1.0, 0.9, 0.58, 0.65)
	pen_ring.material_override = pm
	pen_ring.position = Vector3(_pen.x, stage.ground_height(_pen.x, _pen.z) + 0.06, _pen.z)
	stage.fx_root.add_child(pen_ring)
	# scatter the animals, away from the pen and the player
	for i in _total:
		var p := _pen
		for tries in 24:
			var mid := (player.global_position + _pen) * 0.5
			p = stage.constrain(Vector3(mid.x + rng.randf_range(-9.0, 9.0), 0, mid.z + rng.randf_range(-4.5, 4.5)), 0.5)
			var dpen := Vector2(p.x - _pen.x, p.z - _pen.z).length()
			var dpl := Vector2(p.x - player.global_position.x, p.z - player.global_position.z).length()
			if dpen > pen_r + 3.2 and dpl > 2.8:
				break
		var wild_states := ["graze", "chew", "look"]
		var f := stage.spawn(params.get("animal", "calf"), p, {"state": wild_states[i % wild_states.size()], "collide": true})
		f.face(1 if rng.randf() < 0.5 else -1)
		_herd.append({"f": f, "state": "wild", "t": rng.randf() * 0.3})
	var c := leela.controller
	c.figure = player
	c.only = ["__none__"]
	c.set_active(true)
	leela.follow(player)
	var obj: String = params.get("objective", "Lead the animals to the pen")
	var penned := 0
	var t := 0.0
	var last_sec := -1
	var limit: float = params.get("seconds", 90.0)
	leela.ui.set_objective("%s (0/%d)" % [obj, _total])
	while penned < _total and t < limit:
		await get_tree().process_frame
		var dt := minf(get_process_delta_time(), 0.05)
		t += dt
		if is_instance_valid(pen_ring):
			pen_ring.rotation.y = t * 0.35
		var rem := maxi(0, int(ceil(limit - t)))
		if rem != last_sec:
			last_sec = rem
			leela.ui.set_objective("%s (%d/%d) · %ds" % [obj, penned, _total, rem])
		var rank := 0
		for h in _herd:
			var f: Figure = h.f
			if f == null or not is_instance_valid(f):
				continue
			match h.state:
				"wild":
					var d_join := Vector2(f.global_position.x - player.global_position.x, f.global_position.z - player.global_position.z).length()
					if d_join < JOIN_DIST:
						h.state = "follow"
						f.speed = 3.4
						f.state = "play" if f.rig_id.contains("calf") else "nuzzle"
						f.emote("music", 1.0)
						Audio.sfx("calf_moo" if f.rig_id.contains("calf") else "cow_moo", 0.5, randf_range(0.9, 1.15))
				"follow":
					h.t -= dt
					if h.t <= 0.0:
						h.t = 0.28
						# Fan followers out organically in a gentle V formation
						var side := -1.0 if (rank % 2 == 0) else 1.0
						var back := Vector3(-player.facing * (1.1 + rank * 0.48), 0, side * (0.45 + (rank / 2) * 0.55))
						var goal_pt := stage.constrain(player.global_position + back, f.collision_radius())
						f.walk_to(goal_pt, false, "trot" if f.rig_id.contains("calf") else "walk")
					rank += 1
					var d_pen := Vector2(f.global_position.x - _pen.x, f.global_position.z - _pen.z).length()
					if d_pen < pen_r:
						h.state = "penned"
						penned += 1
						f.stop()
						f.speed = 1.2
						f.emote("heart", 1.6)
						Audio.sfx("sparkle", 0.6)
						stage.fx("sparkle", f.global_position + Vector3(0, 0.6, 0), {"amount": 12})
						var end_state: String = ["nuzzle", "chew", "lie"][penned % 3]
						f.arrived.connect(func():
							if is_instance_valid(f):
								f.state = end_state
						, CONNECT_ONE_SHOT)
						f.walk_to(stage.constrain(_pen + Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)) * pen_r * 0.55, f.collision_radius()))
						leela.ui.set_objective("%s (%d/%d) · %ds" % [obj, penned, _total, rem])
	c.set_active(false)
	leela.ui.set_objective("")
	Effects.stop(ring)
	if is_instance_valid(pen_ring):
		pen_ring.queue_free()
	var score := float(penned) / maxf(1.0, _total)
	if penned >= _total:
		Audio.sfx("success", 0.7)
	if not params.get("keep", false):
		for h in _herd:
			if is_instance_valid(h.f):
				h.f.fade(0.0, 0.6)
		await get_tree().create_timer(0.7).timeout
		for h in _herd:
			if is_instance_valid(h.f):
				h.f.queue_free()
	return {"count": penned, "score": score, "won": score >= 0.6}
