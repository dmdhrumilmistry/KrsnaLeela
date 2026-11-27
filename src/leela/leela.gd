class_name Leela
extends Node
## Base class for every story script: the ninety chapters, the interludes
## between them and the small "vignettes" of village life.
##
## A script overrides `play()` and reads top to bottom:
##
##     func play() -> void:
##         await scene("gokula", {"time": "morning", "music": "vraja_morning"})
##         var y := actor("yasoda", "churn", {"state": "churn"})
##         var k := actor("krsna", "courtyard")
##         var p := me("courtyard+2,1")
##         await say(y, "Have you seen my butter?", "worried")
##         var c := await ask(k, "Who do you think took it?", [
##             {"text": "A monkey!", "aff": {"forest": 1}},
##             {"text": "You did, Kṛṣṇa.", "aff": {"elders": 1}, "prema": 1},
##         ])
##
## See docs/STORY_API.md for the full reference.

signal finished

var main: Node
var stage: Stage
var ui: UI
var player: Figure          # the player's avatar once `me()` was called
var krsna: Figure           # convenience: set automatically when "krsna*" spawns
var chapter := 0            # 1..90 for chapters, 0 for interludes/vignettes
var cast := {}              # rig id -> Figure (last spawned)
var controller: PlayerController
var _ambient_fx: Array = []


func setup(m: Node) -> void:
	main = m
	stage = m.stage
	ui = m.ui
	controller = m.controller


## Override in subclasses.
func play() -> void:
	pass


## Run the script to completion (called by Main).
func run() -> void:
	await play()
	ui.hide_dialogue()
	ui.set_objective("")
	controller.set_active(false)
	finished.emit()


# ==========================================================================
# Scene & cast
# ==========================================================================

## Build a location and fade it in. opts: time ("dawn" "morning" "noon"
## "afternoon" "dusk" "evening" "night" "moonlit" or 0..1), mood (see
## Stage.MOODS), music, ambience (Array of loop names), vision (bool: sepia
## "remembered" look for told stories), poison (Kāliya's lake darkness 0..1),
## seed (vary layout).
func scene(loc: String, opts := {}) -> void:
	ui.hide_dialogue()
	await ui.fade_out(0.5)
	controller.set_active(false)
	cast.clear()
	player = null
	krsna = null
	Audio.stop_ambience()
	stage.build(loc, opts)
	stage.set_mood(opts.get("mood", "warm"), 0.01)
	stage.set_vision(opts.get("vision", false), 0.01)
	if opts.has("music"):
		Audio.music(opts.music)
	var amb: Array = opts.get("ambience", _default_ambience(loc, opts))
	for a in amb:
		Audio.ambience(a, true)
	await get_tree().process_frame
	await ui.fade_in(0.7)


func _default_ambience(loc: String, opts: Dictionary) -> Array:
	var night := stage.time_of_day > 0.85
	match loc:
		"yamuna", "kaliya", "rasa": return ["water_loop", "night_loop" if night else "birds_loop"]
		"dvaraka": return ["water_loop"]
		"firelight": return ["fire_loop", "night_loop"]
		"prison", "hall", "cave", "arena", "heaven": return []
	return ["night_loop" if night else "birds_loop"]


## Spawn a character. `at` is a mark name ("courtyard"), "mark+dx,dz", a
## Vector3, or another Figure. opts: face (mark/Figure/Vector3 to look at, or
## 1/-1), state (pose), expr, scale, glow (bool), name (display-name override),
## speed.
func actor(id: String, at, opts := {}) -> Figure:
	var o := opts.duplicate()
	var face_opt = o.get("face", null)
	o.erase("face")
	var f := stage.spawn(id, at, o)
	if opts.has("name"):
		f.display_name = opts.name
	if face_opt != null:
		face(f, face_opt)
	if opts.has("expr"):
		f.set_expr(opts.expr)
	cast[id] = f
	if id.begins_with("krsna") and krsna == null:
		krsna = f
	return f


## Spawn the player's avatar (gopa or gopī as chosen) and remember it.
func me(at, opts := {}) -> Figure:
	player = actor(Game.player_rig(), at, opts)
	player.display_name = Game.player_name()
	return player


func remove(f: Figure) -> void:
	if f and is_instance_valid(f):
		f.queue_free()


func vanish(f: Figure, dur := 0.8) -> void:
	if f and is_instance_valid(f):
		await f.fade(0.0, dur)
		f.queue_free()


func appear(f: Figure, dur := 0.8) -> void:
	f.set_alpha(0.0)
	await f.fade(1.0, dur)


# ==========================================================================
# Words
# ==========================================================================

func _speaker(who) -> Array:
	# returns [display name, rig id, figure]
	if who is Object and not is_instance_valid(who):
		# a Figure from an earlier scene() — it has been freed
		return ["", "", null]
	if who is Figure:
		return [who.display_name, who.rig_id, who]
	if who is String:
		if cast.has(who):
			var f: Figure = cast[who]
			return [f.display_name, who, f]
		if who == "me" or who == "player":
			return [Game.player_name(), Game.player_rig(), player]
		if Art.has_rig(who):
			return [Art.display_name(who), who, null]
		return [who, "", null]
	return ["", "", null]


## A spoken line. `expr`: "smile" "happy" "sad" "worried" "surprised" "angry"
## "calm" "mischief" "bliss" "cry". opts: pose (bust pose), side ("l"/"r"),
## wait (auto-advance seconds), name (override).
func say(who, text: String, expr := "", opts := {}) -> void:
	var sp := _speaker(who)
	var o := opts.duplicate()
	o["rig"] = sp[1]
	if expr != "":
		o["expr"] = expr
		if sp[2]:
			(sp[2] as Figure).set_expr(expr)
	await ui.say(opts.get("name", sp[0]), _fmt(text), o)


## The player speaks.
func me_say(text: String, expr := "") -> void:
	await say("me", text, expr)


## The player's inner thought (italic, in parentheses).
func think(text: String) -> void:
	await ui.say(Game.player_name(), _fmt(text), {"style": "thought", "rig": Game.player_rig()})


## Storyteller narration with no speaker.
func narrate(text: String) -> void:
	await ui.say("", _fmt(text), {"style": "narrate"})


## Floating caption over the scene ("That night…").
func caption(text: String, dur := 2.5) -> void:
	ui.hide_dialogue()
	await ui.caption(_fmt(text), dur)


## {name} → player name, {sakha} → sakhā/sakhī, {he}/{his} → player pronoun words.
func _fmt(t: String) -> String:
	return t.replace("{name}", Game.player_name()).replace("{sakha}", Game.g("sakhā", "sakhī")) \
		.replace("{friend}", Game.g("friend", "friend")).replace("{boy}", Game.g("boy", "girl")) \
		.replace("{son}", Game.g("son", "daughter")).replace("{he}", Game.g("he", "she")) \
		.replace("{his}", Game.g("his", "her")).replace("{him}", Game.g("him", "her"))


## Ask the player to decide. `who` speaks the question first (or "" for none).
## Each option: String or {text, aff: {sakha|gopi|elders|cows|forest: n},
## prema: n, cost: {butter|flower|gunja: n}, give: {...}, flag: "name",
## reply: "line the asker says back", reply_expr: "happy"}.
## Returns the chosen index; effects are applied automatically.
func ask(who, question: String, options: Array, opts := {}) -> int:
	var sp := _speaker(who)
	if question != "" and sp[0] != "":
		await say(who, question, opts.get("expr", ""))
	var idx := await ui.choose(_fmt(question) if sp[0] == "" else "", options)
	var o = options[idx]
	if o is Dictionary and o.has("reply") and sp[0] != "":
		await say(who, o.reply, o.get("reply_expr", ""))
	return idx


## Kṛṣṇa (or anyone) quizzes the player. Never punishing: a right answer
## gives prema and delight, a wrong one a gentle, funny correction.
func quiz(who, question: String, options: Array, correct: int, right_line := "", wrong_line := "") -> bool:
	await say(who, question, "mischief")
	var labels := []
	for o in options:
		labels.append(o if o is String else o.get("text", ""))
	var idx := await ui.choose("", labels)
	var ok := idx == correct
	var sp := _speaker(who)
	if ok:
		Audio.sfx("success", 0.8)
		if sp[2]:
			(sp[2] as Figure).emote("love")
		Game.add_prema(1)
		await say(who, right_line if right_line != "" else "Yes! You were really listening!", "happy")
	else:
		Audio.sfx("miss", 0.5)
		await say(who, wrong_line if wrong_line != "" else "Ha! No — it was \"%s\"." % labels[correct], "mischief")
	return ok


# ==========================================================================
# Movement, poses, camera
# ==========================================================================

## Walk and wait until arrived.
func walk(f: Figure, to, run := false) -> void:
	if f == null or not is_instance_valid(f):
		return
	if Game.fast():
		f.teleport(stage.constrain(stage.resolve(to), 0.0))
		await get_tree().process_frame
		return
	await f.walk_to(to, run)


## Start walking without waiting.
func go(f: Figure, to, run := false) -> void:
	if f and is_instance_valid(f):
		if Game.fast():
			f.teleport(stage.constrain(stage.resolve(to), 0.0))
		else:
			f.walk_to(to, run)


## Walk several figures at once: walk_all([[k, "gate"], [b, "gate+1,0"]]).
func walk_all(pairs: Array, run := false) -> void:
	for p in pairs:
		go(p[0], p[1], run)
	for p in pairs:
		var f: Figure = p[0]
		while is_instance_valid(f) and f.is_moving():
			await get_tree().process_frame


func pose(f: Figure, state: String) -> void:
	if f and is_instance_valid(f):
		f.state = state


func expr(f: Figure, e: String) -> void:
	if f and is_instance_valid(f):
		f.set_expr(e)


## Face a target (mark, Figure, Vector3) or a direction (1 right, -1 left).
func face(f: Figure, target) -> void:
	if f == null or not is_instance_valid(f):
		return
	if target is int or target is float:
		f.face(int(target))
	else:
		f.face_toward(stage.resolve(target))


func emote(f: Figure, kind: String) -> void:
	if f and is_instance_valid(f):
		f.emote(kind)


func wait(sec: float) -> void:
	if Game.fast():
		sec = minf(sec, 0.02)
	await get_tree().create_timer(sec).timeout


## Move the camera to look at a mark / figure / point.
func cam(at, dist := 8.0, dur := 1.0) -> void:
	if Game.fast():
		dur = 0.01
	await stage.focus(at, dist, dur)


func follow(f: Figure, dist := 9.5) -> void:
	stage.follow(f, dist)


func shake(amount := 0.3) -> void:
	stage.shake(amount)


func flash(col := Color.WHITE) -> void:
	stage.flash(col)


func mood(name: String, dur := 1.2) -> void:
	stage.set_mood(name, dur)


func time(t, dur := 2.0) -> void:
	var v := stage._time_value(t)
	if Game.fast():
		stage.set_time(v)
		return
	await stage.tween_time(v, dur)


func music(name: String) -> void:
	Audio.music(name)


func sfx(name: String, vol := 1.0) -> void:
	Audio.sfx(name, vol)


func ambience(name: String, on := true) -> void:
	Audio.ambience(name, on)


## Particle effects: dust sparkle petals leaves rain fireflies fire smoke
## splash light whirlwind hearts notes butter glow stars.
func fx(kind: String, at = null, opts := {}) -> Node3D:
	return stage.fx(kind, at, opts)


func stop(n: Node) -> void:
	stage.stop_fx(n)


## A demon's end in this telling: a flash, and a light rises out of the body
## and enters Kṛṣṇa — the soul is liberated, not destroyed.
func liberate(demon: Figure, into: Figure = null) -> void:
	if demon == null or not is_instance_valid(demon):
		return
	var target: Figure = into if into else krsna
	sfx("conch", 0.8)
	flash(Color(1, 0.95, 0.8))
	demon.flash(Color(1, 1, 0.9), 1.2)
	var l := fx("light", demon.head_position(), {"to": target.head_position() if target else demon.head_position() + Vector3(0, 5, 0), "from": demon.head_position()})
	await wait(1.4)
	if target:
		fx("sparkle", target.head_position(), {"amount": 40})
		target.emote("star")
	stop(l)
	await vanish(demon, 1.2)


## Fade the screen to black for a tasteful cut (dialogue is hidden first, so
## nothing is left waiting for a click under the black). Pair with unblack().
func blackout(dur := 0.8) -> void:
	ui.hide_dialogue()
	await ui.fade_out(dur)


func unblack(dur := 0.8) -> void:
	await ui.fade_in(dur)


## Flowers shower from the sky (the demigods' applause).
func flower_rain(dur := 5.0) -> void:
	fx("petals", stage.cam_point, {"duration": dur, "width": 12.0})


# ==========================================================================
# Play
# ==========================================================================

## Let the player walk around until they use one of `spots`.
## spots: { "id": {"at": mark|Vector3|Figure, "label": "Talk to Yaśodā", "icon": "talk"} }
## A Figure in "at" is followed as it moves. Returns the chosen id.
## opts: keep (bool: leave the markers in place afterwards).
func explore(objective: String, spots: Dictionary, opts := {}) -> String:
	ui.hide_dialogue()
	ui.set_objective(_fmt(objective))
	for id in spots:
		var s: Dictionary = spots[id]
		var at = s.get("at", id)
		var it := stage.add_interactable(id, at.global_position if at is Figure else at, s.get("label", ""), s.get("radius", 1.6), s.get("icon", "hand"))
		if at is Figure:
			it.follow = at
	if player == null:
		me(opts.get("start", "center"))
	controller.figure = player
	controller.only = spots.keys()
	follow(player)
	controller.set_active(true)
	var picked := ""
	if Game.autoplay:
		picked = spots.keys()[randi() % spots.size()] if Game.demo else spots.keys()[0]
		if Game.demo:
			var at = spots[picked].get("at", picked)
			await player.walk_to(at.global_position if at is Figure else stage.resolve(at))
		else:
			await wait(0.02)
	else:
		picked = await controller.used
	controller.set_active(false)
	ui.set_objective("")
	if not opts.get("keep", false):
		for id in spots:
			stage.remove_interactable(id)
	else:
		stage.remove_interactable(picked)
	return picked


## Visit every spot (in any order), running `on_visit.call(id)` for each.
func explore_all(objective: String, spots: Dictionary, on_visit: Callable) -> void:
	var left := spots.duplicate()
	while not left.is_empty():
		var id := await explore("%s (%d left)" % [objective, left.size()], left)
		left.erase(id)
		await on_visit.call(id)


## Run a minigame. See docs/STORY_API.md for names and params.
## Returns a Dictionary result (always has "score" 0..1 and "won" bool).
func play_game(name: String, params := {}) -> Dictionary:
	ui.hide_dialogue()
	var path := "res://src/games/%s.gd" % name
	if not ResourceLoader.exists(path):
		push_warning("Missing minigame " + name)
		return {"score": 1.0, "won": true}
	var g: MiniGame = load(path).new()
	g.leela = self
	g.params = params
	main.add_child(g)
	var r: Dictionary = await g.run()
	g.queue_free()
	if not r.has("score"):
		r["score"] = 1.0 if r.get("won", true) else 0.0
	if not r.has("won"):
		r["won"] = r.score >= 0.5
	return r


# ==========================================================================
# State
# ==========================================================================

func affinity(key: String, n := 1) -> void:
	Game.add_affinity(key, n)


func prema(n := 1) -> void:
	Game.add_prema(n)


func item(key: String, n := 1) -> void:
	Game.add_item(key, n)


func keepsake(id: String) -> void:
	Game.give_keepsake(id)


func flag(name: String, default = false):
	return Game.flag(name, default)


func set_flag(name: String, v = true) -> void:
	Game.set_flag(name, v)


## Write a line in the player's journal (their own voice, first person).
func remember(text: String) -> void:
	Game.add_journal(chapter, _fmt(text))
	ui.toast("book", "Added to your journal")


func gopi() -> bool:
	return Game.is_gopi()


func pname() -> String:
	return Game.player_name()


func g(gopa_text: String, gopi_text: String) -> String:
	return Game.g(gopa_text, gopi_text)


# ==========================================================================
# Chapter frame
# ==========================================================================

## Opening card: "Canto 10 · Chapter N", the source title, place.
func open_card(line := "") -> void:
	var info := Game.chapter_info(chapter)
	ui.hide_dialogue()
	ui.set_chapter_tag("10.%d" % chapter)
	await ui.card("Śrīmad-Bhāgavatam · Canto 10 · Chapter %d" % chapter, info.get("title", ""), info.get("place", ""), line, "Begin")


## Closing card with the chapter summary and where to read it.
func close_card(extra := "") -> void:
	var info := Game.chapter_info(chapter)
	var body: String = info.get("summary", "")
	if extra != "":
		body = extra + "\n\n" + body
	body += "\n\n[i]Read the chapter itself at vedabase.io — SB 10.%d[/i]" % chapter
	await ui.card("Chapter %d complete" % chapter, info.get("title", ""), "", body, "Continue")
