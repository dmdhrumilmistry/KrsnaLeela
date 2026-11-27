extends "res://src/leela/vignettes/_kit.gd"
## Old Mother Yaśodā asks you to help her tell the children about the day of the rope.

const META := {"title": "Mother's favourite story", "spot": "yasoda", "era": ["remembrance"], "from": 85, "to": 90, "repeat": true}


func play() -> void:
	var y: Figure = cast["yasoda"]
	await begin(y, 1.3, 0.7)
	var kid := extra("stoka", near(y, 1.8, -0.6), {"face": y, "state": "sit", "scale": 0.75, "name": "The little ones"})
	await say(y, "{name}, come. The children want the story of the rope again. My memory's not what it was — you tell the middle part. You were there.", "smile")
	await say(y, "So. One morning I was churning, and singing about Him, and He came and pulled at my sari, hungry…", "bliss")
	await quiz(y, "And then what boiled over on the stove, so that I had to put Him down?", ["The milk", "The rice", "The ghee"], 0,
		"The milk! And He was so cross He broke my yogurt pot with a stone.",
		"No, child — the milk. And He was so cross, He broke my yogurt pot.")
	await quiz(y, "And when I tried to tie Him to the mortar, the rope was always…?", ["Two fingers too short", "Much too long", "Broken"], 0,
		"Two fingers too short! Every rope in Gokula!",
		"Two fingers too short — every rope in Gokula!")
	var c := await ask(y, "And why did it finally reach, {name}? Tell the children why.", [
		{"text": "Because He saw how tired you were, and let you.", "prema": 1,
			"reply": "Yes. He let me. He was always letting me — letting me scold Him, catch Him, love Him.", "reply_expr": "bliss"},
		{"text": "Because you never gave up.", "aff": {"elders": 1},
			"reply": "Never. A mother never gives up. That was my half. His mercy was the other half.", "reply_expr": "smile"},
		{"text": "Because the last rope was made of love.", "aff": {"gopi": 1},
			"reply": "Oh, that's a nice one. I'll tell it that way from now on.", "reply_expr": "happy"},
	])
	await say(y, "And then He crawled out between the two great trees… but that's tomorrow's story. Off you go, little ones!", "mischief")
	if flag("damodara_secret", false):
		await say(y, "And you, {name} — you helped Him hide that morning, didn't you? Don't look so innocent. I knew all along.", "mischief")
	await leave()
