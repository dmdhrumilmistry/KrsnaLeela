extends "res://src/leela/vignettes/_kit.gd"
## Walking practice: little Kṛṣṇa totters after you across the courtyard.

const META := {"title": "Walking practice", "spot": "krsna", "era": ["gokula"], "from": 9, "to": 10, "repeat": false}


func play() -> void:
	var k: Figure = krsna
	var y: Figure = cast["yasoda"]
	await begin(k, 1.6, 0.4)
	await narrate("Kṛṣṇa has decided that crawling is for babies. He pulls Himself up on your arm and stands — wobbling, ankle-bells jingling, extremely pleased.")
	pose(k, "idle")
	expr(k, "happy")
	await say(y, "{name}, help Him practise! Kneel a little way off and call Him to you. Not too far — those legs are new.", "smile")
	var c := await ask("", "How will you coax Him to walk to you?", [
		{"text": "Hold out your arms wide.", "prema": 1},
		{"text": "Hold up a lump of butter.", "cost": {"butter": 1}, "aff": {"elders": 1}},
		{"text": "Jingle your own ankle-bells back at Him.", "aff": {"sakha": 1}},
	])
	var lure: String = ["your arms", "the butter", "the jingling"][c]
	var spots := {
		"tulasi": {"at": "tulasi+0.8,0.6", "label": "Kneel by the tulasī and call Him", "icon": "hand"},
		"mortar": {"at": "mortar+0.6,0.8", "label": "Kneel by the mortar and call Him", "icon": "hand"},
		"mother": {"at": near(y, 1.2, 0.8), "label": "Kneel beside Mother Yaśodā", "icon": "heart"},
	}
	await explore_all("Call Kṛṣṇa to you", spots, func(id):
		pose(player, "kneel")
		face(player, k)
		await walk(k, near(player, -0.6, 0.1))
		face(k, player)
		match id:
			"tulasi":
				sfx("step_grass", 0.6)
				await narrate("Three steps, four… He sits down hard on His bottom, looks surprised, and decides that was on purpose.")
			"mortar":
				emote(k, "star")
				await narrate("He makes it all the way to you, grabs %s, and laughs as if He has conquered the world." % lure)
			"mother":
				pose(y, "hug")
				await narrate("This time He walks straight past you — into His mother's arms.")
				await say(y, "My little walker! Soon I won't be able to catch You at all.", "bliss")
				pose(y, "churn")
		pose(player, "idle"))
	if c == 1:
		emote(k, "butter")
		await narrate("The butter, of course, is gone. He never forgets a promise of butter.")
	await say(k, "{name}! Again!", "happy")
	await think("One day these feet will walk all over Vraja, and every path will remember them.")
	await leave()
