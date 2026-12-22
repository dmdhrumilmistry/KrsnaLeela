extends MiniGame
## Walk around the stage collecting things (rope pieces, flowers, firewood,
## butter pots, lost calves…). params:
##   label: "rope piece", icon: icon name for the markers (default "star"),
##   count: how many (default 5), spots: Array of marks/Vector3 (else random
##   in `area` Rect2 or the stage bounds), objective: text,
##   on_pick: Callable(i) awaited after each pickup (optional),
##   time_limit: seconds (optional; result.won false if exceeded)

func _play() -> Dictionary:
	var stage := leela.stage
	var count: int = params.get("count", 5)
	var spots: Array = params.get("spots", [])
	var area: Rect2 = params.get("area", stage.bounds.grow(-1.5))
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var ids := {}
	var placed: Array[Vector2] = []
	for i in count:
		var at: Vector3
		if i < spots.size():
			at = stage.constrain(stage.resolve(spots[i]), 0.45)
		else:
			at = stage.constrain(Vector3(rng.randf_range(area.position.x, area.end.x), 0, rng.randf_range(area.position.y, area.end.y)), 0.55)
			for _tries in 20:
				var cand := stage.constrain(Vector3(rng.randf_range(area.position.x, area.end.x), 0, rng.randf_range(area.position.y, area.end.y)), 0.55)
				var ok := true
				for pp in placed:
					if pp.distance_to(Vector2(cand.x, cand.z)) < 1.8:
						ok = false
						break
				if ok:
					at = cand
					break
		placed.append(Vector2(at.x, at.z))
		var id := "gather_%d" % i
		ids[id] = {"at": at, "label": "Pick up the " + params.get("label", "item"), "icon": params.get("icon", "star"), "radius": 1.25}
		stage.fx("sparkle", at + Vector3(0, 0.3, 0), {"once": false, "amount": 8, "radius": 0.3}).name = "spark_" + id
	var got := 0
	var t0 := Time.get_ticks_msec()
	var limit: float = params.get("time_limit", 0.0)
	while got < count:
		var left := ids.duplicate()
		var id := await leela.explore("%s (%d/%d)" % [params.get("objective", "Find them all"), got, count], left, {"keep": true})
		ids.erase(id)
		for c in stage.fx_root.get_children():
			if c.name == "spark_" + id:
				Effects.stop(c)
		got += 1
		Audio.sfx("sparkle", 0.6)
		if leela.player:
			leela.player.emote("star", 0.8)
		if params.has("on_pick"):
			await params.on_pick.call(got)
		if limit > 0.0 and (Time.get_ticks_msec() - t0) / 1000.0 > limit:
			break
	for id in ids:
		stage.remove_interactable(id)
	for c in stage.fx_root.get_children():
		if str(c.name).begins_with("spark_"):
			Effects.stop(c)
	return {"score": float(got) / count, "won": got >= count, "count": got}
