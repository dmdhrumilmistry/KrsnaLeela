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
	# scatter the animals, away from the pen and the player
	for i in _total:
		var p := _pen
		for tries in 20:
			p = stage.constrain(Vector3(rng.randf_range(stage.bounds.position.x + 2, stage.bounds.end.x - 2), 0, rng.randf_range(stage.bounds.position.y + 2, stage.bounds.end.y - 2)))
			if p.distance_to(_pen) > pen_r + 5.0 and p.distance_to(player.global_position) > 3.0:
				break
		var f := stage.spawn(params.get("animal", "calf"), p, {"state": "graze"})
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
	var limit: float = params.get("seconds", 90.0)
	leela.ui.set_objective("%s (0/%d)" % [obj, _total])
	while penned < _total and t < limit:
		await get_tree().process_frame
		var dt := get_process_delta_time()
		t += dt
		var rank := 0
		for h in _herd:
			var f: Figure = h.f
			match h.state:
				"wild":
					if f.global_position.distance_to(player.global_position) < JOIN_DIST:
						h.state = "follow"
						f.speed = 3.4
						f.state = "idle"
						f.emote("music", 1.0)
						Audio.sfx("calf_moo" if f.rig_id.contains("calf") else "cow_moo", 0.5, randf_range(0.9, 1.15))
				"follow":
					h.t -= dt
					if h.t <= 0.0:
						h.t = 0.3
						var back := Vector3(-player.facing * (1.1 + rank * 0.45), 0, sin(rank * 2.1) * 0.9)
						f.walk_to(player.global_position + back)
					rank += 1
					if f.global_position.distance_to(_pen) < pen_r:
						h.state = "penned"
						penned += 1
						f.stop()
						f.speed = 1.2
						f.state = "idle"
						f.emote("heart", 1.6)
						Audio.sfx("sparkle", 0.6)
						stage.fx("sparkle", f.global_position + Vector3(0, 0.6, 0), {"amount": 12})
						f.walk_to(_pen + Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)) * pen_r * 0.6)
						leela.ui.set_objective("%s (%d/%d)" % [obj, penned, _total])
	c.set_active(false)
	leela.ui.set_objective("")
	Effects.stop(ring)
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
