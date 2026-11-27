extends "res://src/leela/vignettes/_kit.gd"
## By the river, in the hardened clay, a small footprint with marks on its sole.

const META := {"title": "A footprint by the river", "spot": "forest", "era": ["viraha"], "from": 48, "to": 81, "repeat": false}


func play() -> void:
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.6, 0.8)
	await walk(player, "riverside+0,2")
	await cam(stage.resolve("riverside+0,0.8") + Vector3(0, 1.4, 0), 4.5, 1.0)
	ambience("water_loop", true)
	var spots := {
		"print": {"at": "riverside+-1.3,0.8", "label": "Something in the clay", "icon": "question"},
		"reed": {"at": "riverside+1.3,0.6", "label": "A broken reed", "icon": "flute"},
	}
	await explore_all("Look along the riverbank", spots, _found)
	var c := await ask("", "The footprint is His. You're sure of it. What will you do?", [
		{"text": "Build a little wall of stones around it, so the rains won't wash it away.", "aff": {"forest": 1}},
		{"text": "Bring the gopīs to see.", "aff": {"gopi": 1}},
		{"text": "Touch the dust of it to your forehead.", "prema": 2},
	])
	match c:
		0: await narrate("It takes you all morning. Afterwards, everyone in Vraja comes to look at it, and nobody ever steps inside the little wall.")
		1:
			var gp: Figure = cast["gopi_a"]
			await walk(gp, "riverside+-1.0,1.6")
			face(gp, "riverside+-1.3,0.8")
			rename(gp, "Lalitā")
			await say(gp, "Oh… oh, {name}. Look at the little flag on the sole. That's Him. That's His foot.", "cry")
		2: await think("The dust is cool, and smells of the river. For a moment it's as if He just walked past.")
	ambience("water_loop", false)
	go(player, "courtyard+0.8,1.6")
	await leave()


func _found(id: String) -> void:
	await cam(stage.resolve("riverside+0,0.8") + Vector3(0, 1.4, 0), 4.5, 0.6)
	match id:
		"print":
			await narrate("A footprint, small and perfect, baked hard in the clay since the last rains. On its sole: tiny marks, like a flag, a lotus, a thunderbolt.")
			var r := await play_game("trace", {"title": "Trace the footprint", "shape": "footprints"})
			await quiz("me", "(Which marks are on the soles of His feet?)", ["A flag, a lotus, a thunderbolt", "A cow, a butter pot, a flute", "Nothing at all"], 0,
				"(A flag, a lotus, a thunderbolt — just like the old people say. It really is His.)",
				"(No — look: a flag, a lotus, a thunderbolt. Just like the old people always said.)")
		"reed":
			await narrate("A length of bamboo, broken off and thrown in the reeds. Someone has burned holes in it, one, two, three, four… and then given up.")
			await think("A flute He started and never finished. Or did He leave it for someone?")
			item("flower", 1)
