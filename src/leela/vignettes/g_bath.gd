extends "res://src/leela/vignettes/_kit.gd"
## Bath time for the baby: warm water, turmeric, and a great deal of splashing.

const META := {"title": "Bath time", "spot": "yasoda", "era": ["gokula"], "from": 6, "to": 10, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var k: Figure = krsna
	await begin(y)
	pose(y, "idle")
	await say(y, "Bath time for my little cowherd! {name}, fetch what I need - quickly, before He crawls off into the cowshed again.", "smile")
	var lines := ["The turmeric paste - good. That's for His skin to shine.", "Rose water! You remembered. He'll smell like a garden.", "And the soft cloth. Now we're ready."]
	await play_game("gather", {"label": "bath things", "icon": "item_flower", "count": 3, "objective": "Fetch the bath things for Mother Yaśodā",
		"spots": ["butter_pots+0.5,0.8", "tulasi+0.8,0.4", "home+1.2,1.0"],
		"on_pick": func(i):
			await say(y, lines[mini(i - 1, 2)], "smile")})
	await walk_all([[y, near(k, -1.0, 0.3)], [player, near(k, 1.0, 0.6)]])
	face(y, k)
	face(player, k)
	var c := await ask(y, "Test the water for me. Is it right?", [
		{"text": "Dip your elbow in. \"Just warm, Mother.\"", "aff": {"elders": 1}, "reply": "Just as my mother taught me. Good.", "reply_expr": "smile"},
		{"text": "Dip His toe in and watch His face.", "aff": {"sakha": 1}, "reply": "He's frowning - no, He's laughing. He's decided it's good.", "reply_expr": "happy"},
	])
	await narrate("Yaśodā pours the water over Him from a little brass pot. He kicks - and both of you are soaked.")
	sfx("splash")
	fx("splash", k.global_position, {"once": true})
	sfx("laugh_child", 0.8)
	expr(k, "happy")
	var d := await ask("", "You're dripping wet. Kṛṣṇa is delighted with Himself.", [
		{"text": "Splash Him back, very gently.", "aff": {"sakha": 1}, "prema": 1},
		{"text": "Laugh and wring out your clothes.", "aff": {"elders": 1}},
		{"text": "Pretend to cry so He'll feel sorry.", "aff": {"gopi": 1}},
	])
	if d == 2:
		expr(k, "worried")
		await narrate("His face falls at once - and He pats your cheek with a wet hand until you stop. Then He splashes you again.")
	await say(y, "Every day the same battle, and every day I lose. Thank you, {name}. Go and dry in the sun.", "bliss")
	item("flower", 1)
	await leave()
