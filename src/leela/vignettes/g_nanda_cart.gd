extends "res://src/leela/vignettes/_kit.gd"
## The cart that a baby kicked over - and the elders who won't believe it.

const META := {"title": "The broken cart", "spot": "elders", "era": ["gokula"], "from": 8, "to": 10, "repeat": false}


func play() -> void:
	var n: Figure = cast["nanda"]
	await begin(n)
	var up := extra("gopa_elder", "cart+1.4,-0.8", {"name": "Upananda", "face": "cart"})
	await say(n, "{name}, come - walk with me. I want to look at that cart again.", "calm")
	await walk_all([[n, "cart+-1.2,0.6"], [player, "cart+0.4,1.2"]])
	face(n, "cart")
	face(player, "cart")
	await cam("cart", 6.5, 0.8)
	await say(up, "Brother, I've looked at it ten times. The axle snapped clean through, the wheels flew off, every pot on it smashed. And the baby asleep right underneath without a scratch.", "worried")
	await say(n, "The children keep saying He kicked it. One little kick, they say, because He wanted His milk.", "calm")
	face(n, player)
	var c := await ask(n, "You were playing there with the others. Tell me truly - what did you see?", [
		{"text": "He kicked it, Bābā. With one tiny foot. I saw it.", "prema": 1,
			"reply": "…The same story. Ha! A foot no bigger than my thumb, and a cart full of pots. Well. Children don't lie together so well unless it's true.", "reply_expr": "surprised"},
		{"text": "It must have been an old wheel.", "aff": {"elders": 1},
			"reply": "That's what I'd like to believe. It's easier on an old man's heart.", "reply_expr": "smile"},
		{"text": "Maybe some evil spirit tried to hurt Him, and failed.", "aff": {"gopi": 1},
			"reply": "Hm. First that woman Pūtanā, now this… You may be right, child.", "reply_expr": "worried"},
	])
	await say(up, "Pūtanā. Then the cart. Next it'll be the sky falling on us. Mark my words, brother - one day we'll have to leave Gokula.", "worried")
	await say(n, "Maybe so. But today we have a cart to mend. Hold the wheel steady, {name}, while I knock the pin in.", "smile")
	pose(player, "hold")
	var r := await play_game("tap", {"title": "Mend the cart", "hint": "Hold the wheel steady while Nanda Bābā hammers - tap in time!", "icon": "aff_elders", "taps": 16, "seconds": 8.0, "sound": "drum_na"})
	pose(player, "idle")
	if r.won:
		await say(n, "Straight and true. It'll roll to Mathurā and back.", "happy")
		affinity("elders", 1)
	else:
		await say(n, "A little crooked. Never mind - it'll roll, and it'll squeak, and we'll always know which cart is ours.", "smile")
	await say(n, "Whatever happened here, Lord Nārāyaṇa protected my son. That is all I need to know.", "bliss")
	await leave()
