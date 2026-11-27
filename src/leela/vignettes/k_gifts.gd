extends "res://src/leela/vignettes/_kit.gd"
## Nanda has brought gifts from Vraja all the way to Kurukṣetra. Help him choose what to give.

const META := {"title": "Gifts from Vraja", "spot": "elders", "era": ["kurukshetra"], "from": 82, "to": 84, "repeat": false}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n, 1.2, 0.7)
	await say(n, "{name}, look at all this. Pots of ghee, yogurt, sweets, new cloth woven by the gopīs. All the way from Vraja on the carts.", "smile")
	await say(n, "But what do you give a boy who owns a city of gold?", "worried")
	var c := await ask(n, "What should we give Him first?", [
		{"text": "The butter. Always the butter.", "aff": {"elders": 1}, "reply": "Ha! Yes. If He doesn't eat it before we've said hello.", "reply_expr": "happy"},
		{"text": "A cowherd's stick and a buffalo horn — so He remembers who He is.", "aff": {"cows": 1}, "prema": 1,
			"reply": "Oh, that's good. That's very good. Let the kings stare.", "reply_expr": "bliss"},
		{"text": "Nothing. Just us. That's what He'll want.", "prema": 1, "reply": "Just us. …You may be right, child. But I'm bringing the butter anyway.", "reply_expr": "smile"},
	])
	await play_game("gather", {"label": "gifts", "icon": "item_butter", "count": 3, "objective": "Unpack the gifts from the carts",
		"spots": ["camp+-1.5,1.5", "camp+1.5,-1.2", "left+1.5,1.0"]})
	await walk(player, near(n, 1.2, 0.6))
	face(player, n)
	if c == 1 and not has_keep("horn"):
		await say(n, "Here — take the old horn first and blow it when He comes, the way I taught you when you were small. Then keep it. It's yours now.", "bliss")
		keepsake("horn")
	await say(n, "There. Everything ready. Now all we need is Him.", "smile")
	await leave()
