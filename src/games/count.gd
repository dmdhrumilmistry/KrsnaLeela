extends MiniGame
## 3D: animals walk across the stage one after another — count them, then answer.
## params: animal (rig id, default "calf"), total (default 7), question,
##   rows (how many separate paths, default 3)
## result: correct (bool), won (= correct), score (1.0 right, 0.5 off by one, else 0.2)

var _done := 0


func _autoplay() -> Dictionary:
	return {"correct": true, "won": true, "score": 1.0}


func _play() -> Dictionary:
	var stage := leela.stage
	var total: int = params.get("total", 7)
	var animal: String = params.get("animal", "calf")
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var centre := stage.resolve("center")
	var dir := 1 if rng.randf() < 0.5 else -1
	var half := 11.0
	leela.cam(centre, 9.0, 0.6)
	leela.ui.set_objective("Count the %s as they pass by!" % Art.display_name(animal).to_lower())
	await get_tree().create_timer(0.8).timeout
	var rows := maxi(1, int(params.get("rows", 3)))
	var figs: Array[Figure] = []
	for i in total:
		var z := centre.z + (float(i % rows) - (rows - 1) * 0.5) * 1.7 + rng.randf_range(-0.3, 0.3)
		var f := stage.spawn(animal, Vector3(centre.x - dir * half, 0, z), {"snap": false, "free": true, "state": "walk"})
		f.face(dir)
		f.speed = rng.randf_range(1.8, 3.0)
		figs.append(f)
		_run(f, Vector3(centre.x + dir * half, 0, z), rng.randf() < 0.3)
		# spacing between arrivals; sometimes two together
		await get_tree().create_timer(rng.randf_range(0.5, 1.3) if rng.randf() > 0.2 else 0.15).timeout
		if i % 3 == 2:
			Audio.sfx("cow_bell", 0.3, randf_range(0.9, 1.2))
	var guard := 0.0
	while _done < total and guard < 30.0:
		await get_tree().process_frame
		guard += get_process_delta_time()
	leela.ui.set_objective("")
	for f in figs:
		if is_instance_valid(f):
			f.queue_free()
	if leela.player:
		leela.follow(leela.player)
	# ask
	var options := [total]
	var pool := [total - 2, total - 1, total + 1, total + 2, total + 3]
	pool.shuffle()
	for v in pool:
		if v >= 1 and options.size() < 4:
			options.append(v)
	options.shuffle()
	var labels := []
	for v in options:
		labels.append(str(v))
	var q: String = params.get("question", "How many %s walked by?" % Art.display_name(animal).to_lower())
	var idx: int = await leela.ui.choose(q, labels)
	var chosen: int = options[idx]
	var ok := chosen == total
	var score := 1.0 if ok else (0.5 if absi(chosen - total) == 1 else 0.2)
	await result_banner("Yes! %d!" % total if ok else "It was %d!" % total, ok)
	return {"correct": ok, "won": ok, "score": score}


## One animal's walk: across the stage, maybe pausing in the middle to graze.
func _run(f: Figure, to: Vector3, pause: bool) -> void:
	if pause:
		var mid := f.global_position.lerp(to, randf_range(0.35, 0.6))
		await f.walk_to(mid)
		f.state = "graze"
		await get_tree().create_timer(randf_range(0.8, 1.6)).timeout
		if not is_instance_valid(f):
			return
	await f.walk_to(to)
	_done += 1
