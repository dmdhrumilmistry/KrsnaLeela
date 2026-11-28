extends "res://src/leela/vignettes/_kit.gd"
## Nanda came home from Mathurā alone. He still hasn't explained it to himself.

const META := {"title": "What Nanda brought home", "spot": "elders", "era": ["viraha"], "from": 48, "to": 81, "repeat": false}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n, 1.2, 0.7)
	await narrate("Nanda Bābā is sitting in the courtyard, turning something over in his hands - a gold bracelet, a city thing, much too fine for a cowherd.")
	await say(n, "He gave me this, when He sent me home. And clothes, and ornaments for Yaśodā. As if we needed gold.", "sad")
	await say(n, "He held my hands and said, \"Father, go home. I'll come when My work here is done. Your love will bring Me back.\" And I came. I came without Him.", "cry")
	var c := await ask(n, "Should I have stayed, {name}? Should I have refused to leave?", [
		{"text": "You did what He asked, Bābā. That's the hardest kind of love.", "aff": {"elders": 1}, "prema": 1,
			"reply": "The hardest kind. Yes. It is.", "reply_expr": "sad"},
		{"text": "He said your love would bring Him back. So keep loving.", "prema": 1,
			"reply": "Then He'll be back by tomorrow. I love Him more every day.", "reply_expr": "smile"},
		{"text": "Mother Yaśodā needed you home.", "aff": {"elders": 1},
			"reply": "She did. She does. We hold each other up, like two old posts.", "reply_expr": "calm"},
	])
	await say(n, "Here. Help me with something.", "calm")
	await say(n, "I want to carve His name on the post where He used to swing. So the little ones who come after us will ask, \"Who was Kṛṣṇa?\" - and we'll get to tell them.", "bliss")
	var r := await play_game("trace", {"title": "Carve His name", "shape": "om"})
	if r.get("score", 1.0) >= 0.6:
		await say(n, "Beautiful. Better than my old shaky hand could do.", "smile")
	await say(n, "There. Now He's here every day. Ha. As if He weren't already.", "bliss")
	await leave()
