extends MiniGame
## 3D hide-and-seek: someone is hiding behind one of several spots.
## params: who (rig id), spots [marks], hint_lines [String] (shown one per wrong
##   guess; if missing, generic warmer/colder lines are used), objective
## Walk to a spot and use "Look behind here". Wrong spots give a hint, the right
## one reveals the hider with a laugh.
## result: tries, won (always true), score = 1.2 - 0.15 * tries (0.3..1)

func _autoplay() -> Dictionary:
	return {"tries": 1, "won": true, "score": 1.0}


func _play() -> Dictionary:
	var stage := leela.stage
	var who: String = params.get("who", "krsna")
	var who_name := Art.display_name(who)
	var spots: Array = params.get("spots", ["left", "right", "center"])
	var hint_lines: Array = params.get("hint_lines", [])
	var hide_at := randi() % spots.size()
	var hide_pos := stage.resolve(spots[hide_at])
	var hider := stage.spawn(who, hide_pos + Vector3(0, 0, -0.5))
	hider.set_alpha(0.0)
	hider.face(1 if randf() < 0.5 else -1)
	var left := {}
	for i in spots.size():
		left["seek_%d" % i] = {"at": spots[i], "label": "Look behind here", "icon": "question", "radius": 1.5}
	var tries := 0
	var last_dist := INF
	var found := false
	while not found:
		var id := await leela.explore(params.get("objective", "Where is %s hiding?" % who_name), left, {"keep": true})
		left.erase(id)
		tries += 1
		var idx := int(id.substr(5))
		if idx == hide_at:
			found = true
		else:
			var d := stage.resolve(spots[idx]).distance_to(hide_pos)
			var warm := "Warmer…" if d < last_dist else "Colder…"
			if tries == 1:
				warm = "Nothing here."
			last_dist = d
			var line: String = hint_lines[(tries - 1) % hint_lines.size()] if not hint_lines.is_empty() else _generic(d)
			Audio.sfx("ui_close", 0.5)
			await leela.ui.say("", "%s  %s" % [line, warm], {"style": "narrate"})
	# reveal!
	stage.remove_interactable("seek_%d" % hide_at)
	Audio.sfx("laugh_child", 0.9)
	Audio.sfx("sparkle", 0.6)
	stage.fx("sparkle", hide_pos + Vector3(0, 0.8, 0), {"amount": 24})
	hider.fade(1.0, 0.3)
	hider.emote("heart", 1.4)
	if leela.player:
		hider.face_toward(leela.player.global_position)
		leela.player.emote("star", 1.2)
	await get_tree().create_timer(0.8).timeout
	for id in left:
		stage.remove_interactable(id)
	return {"tries": tries, "won": true, "score": clampf(1.2 - 0.15 * tries, 0.3, 1.0)}


func _generic(d: float) -> String:
	if d < 4.0:
		return "A giggle, very close by…"
	if d < 9.0:
		return "You hear soft footsteps somewhere near."
	return "Only a peacock feather on the ground… they went another way."
