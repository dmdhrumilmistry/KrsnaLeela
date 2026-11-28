extends "res://src/leela/vignettes/_kit.gd"
## Help Mother Yaśodā fill Kṛṣṇa's plate - and get Him to actually eat it.

const META := {"title": "Feed Kṛṣṇa", "spot": "yasoda", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": false}


func play() -> void:
	var y: Figure = cast["yasoda"]
	var k: Figure = krsna
	await begin(y)
	pose(y, "idle")
	await say(y, "{name}, help me fill Lālā's plate. He's grown so thin running after those calves - look at His little arms!", "worried")
	await think("His arms look perfectly fine to me. But I would never say so to Mother Yaśodā.")
	var r := await play_game("offer", {"title": "Fill Kṛṣṇa's plate", "need": 3, "items": [
		{"icon": "item_butter", "name": "Fresh butter", "good": true},
		{"icon": "keep_sweet", "name": "A laḍḍu", "good": true},
		{"icon": "keep_rice", "name": "Sweet rice", "good": true},
		{"icon": "keep_stone", "name": "A pebble", "good": false},
		{"icon": "item_flower", "name": "A marigold", "good": false},
		{"icon": "keep_horn", "name": "Nanda's horn", "good": false}]})
	if r.get("score", 1.0) >= 0.8:
		await say(y, "Perfect! You know exactly what He likes.", "happy")
		affinity("elders", 1)
	else:
		await say(y, "A pebble?! {name}! …Well, He'd probably eat that too, if you told Him it was stolen.", "mischief")
	await walk(k, near(y, 1.0, 0.7))
	face(k, y)
	pose(k, "sit")
	await say(k, "Not hungry.", "calm")
	await say(y, "Not hungry! After a whole morning in the forest? {name}, help me.", "worried")
	var c := await ask("", "How will you get Him to eat?", [
		{"text": "\"Here comes a bee, looking for the lotus…\" (Feed Him a bite.)", "prema": 1},
		{"text": "Pretend to eat it yourself - very slowly, with great delight.", "aff": {"sakha": 1}},
		{"text": "\"Balarāma already ate two plates.\"", "aff": {"elders": 1}},
	])
	match c:
		0:
			expr(k, "happy")
			await narrate("The bee buzzes, circles, and lands. His mouth opens like a flower. He laughs with His mouth full.")
		1:
			expr(k, "surprised")
			await say(k, "Hey! That's My laḍḍu!", "surprised")
			await narrate("The plate is empty in moments.")
		2:
			await say(k, "Two?! Then I'll eat three.", "mischief")
	emote(k, "butter")
	await say(y, "Every day the same play, and every day I fall for it. Thank you, child.", "bliss")
	await say(k, "{name}, you eat too. I won't finish unless you do.", "smile")
	item("butter", 1)
	pose(k, "idle")
	pose(y, "churn")
	await leave()
