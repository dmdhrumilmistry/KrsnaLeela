extends "res://src/leela/vignettes/_kit.gd"
## Nanda Bābā at Kurukṣetra: proud, shy, and trying not to cry in front of kings.

const META := {"title": "Nanda among the kings", "spot": "elders", "era": ["kurukshetra"], "from": 82, "to": 84, "repeat": true}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n, 1.2, 0.7)
	if chapter == 82:
		await say(n, "{name}, my friend Vasudeva is here. My old friend! He sent word. I don't know whether to wear my good turban or my old one.", "worried")
		var c := await ask(n, "What do you think?", [
			{"text": "The old one. He'll know you better.", "aff": {"elders": 1}, "reply": "Ha! The old one. Yes. Vasudeva never cared for turbans anyway.", "reply_expr": "happy"},
			{"text": "The good one — you're the father of the Lord of Dvārakā!", "aff": {"sakha": 1}, "reply": "The father… I'm just His Bābā. But all right. The good one. For Him.", "reply_expr": "bliss"},
		])
	else:
		await say(n, "Vasudeva embraced me and wept. He said, \"Nanda, you raised my son as your own, while I could do nothing.\"", "cry")
		await say(n, "As my own! He IS my own. …But I didn't say that. I just held on to my old friend.", "bliss")
		await ask(n, "Was that right, {name}?", [
			{"text": "He belongs to both of you, Bābā. That's what makes Him so rich.", "aff": {"elders": 1}, "prema": 1, "reply": "Rich in fathers. Ha. Yes.", "reply_expr": "smile"},
			{"text": "He belongs to all of Vraja.", "aff": {"sakha": 1}, "reply": "To every one of us. And the cows.", "reply_expr": "happy"},
		])
	await quiz(n, "Remember who came down the road to Vraja and took Him to Mathurā all those years ago?", ["Akrūra", "Uddhava", "Garga Muni"], 0,
		"Akrūra. A good man. I forgave him long ago. …Mostly.",
		"Akrūra! With his chariot. I forgave him long ago. …Mostly.")
	await say(n, "We go home soon. Vraja is waiting. And — child — I think He'll be coming with us, in the only way that matters.", "bliss")
	await leave()
