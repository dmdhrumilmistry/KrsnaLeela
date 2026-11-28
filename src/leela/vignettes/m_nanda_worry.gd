extends "res://src/leela/vignettes/_kit.gd"
## In the cowherds' camp outside Mathurā, Nanda Bābā can't sit still.

const META := {"title": "Nanda Bābā's worry", "spot": "elders", "era": ["mathura"], "from": 41, "to": 45, "repeat": true}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n)
	await say(n, "{name}. Stay close to the carts today. This city… the people walk too fast, and nobody looks at anybody.", "worried")
	if chapter <= 42:
		await say(n, "My boys went off to see the city with their friends. They'll be back for supper. They said so.", "worried")
	elif chapter <= 44:
		await say(n, "They say He broke Kaṁsa's great bow - the one no warrior could even string. Snapped it like a stick of sugarcane! And then walked back here for supper, cool as the Yamunā.", "surprised")
		await say(n, "And now the king's wrestling festival. Wrestlers as big as hills, they say. And my boy is still a boy.", "worried")
	else:
		await say(n, "Kaṁsa is gone. The city is celebrating. And my son is in the palace with Vasudeva and Devakī… who are His parents too, they tell me.", "sad")
		await say(n, "I'm glad. I'm glad for them. They suffered so long.", "cry")
	var c := await ask(n, "What should an old cowherd do, {name}?", [
		{"text": "Trust Him, Bābā. He always comes back.", "prema": 1,
			"reply": "Always. Yes. He always has, hasn't He.", "reply_expr": "sad"},
		{"text": "Let's go and look for Him together.", "aff": {"sakha": 1},
			"reply": "In that crowd? We'd lose each other in a moment. No - we wait. That's what fathers do.", "reply_expr": "calm"},
		{"text": "Eat something, Bābā. You haven't eaten since morning.", "aff": {"elders": 1},
			"reply": "…You sound like Yaśodā. All right. A little.", "reply_expr": "smile"},
	])
	await quiz(n, "Remember when He was tiny, and a whole cart fell over? What did the children say happened?", ["He kicked it with His little foot", "A bull knocked it over", "The wind blew it"], 0,
		"A kick! None of us believed it. I believe it now.",
		"No - they said He kicked it! I didn't believe it then. I do now.")
	await say(n, "Go on. Go and play with Śrīdāmā. But stay where I can see you.", "smile")
	await leave()
