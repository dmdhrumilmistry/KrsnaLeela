extends "res://src/leela/vignettes/_kit.gd"
## Stringing guñjā seeds with Kṛṣṇa by the twin trees.

const META := {"title": "String guñjā seeds", "spot": "forest", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.8, 0.8)
	await narrate("The ground under the twin trees is scattered with guñjā seeds - tiny and shining, bright red with a black cap, like a thousand little eyes.")
	go(k, near(player, 1.0, 0.2))
	await play_game("gather", {"label": "guñjā seeds", "icon": "item_gunja", "count": 3, "objective": "Pick up guñjā seeds",
		"spots": ["twin_trees+-2.2,-0.6", "twin_trees+1.8,-1.2", "twin_trees+-0.6,1.6"]})
	item("gunja", 2)
	await walk(k, near(player, 1.0, 0.1))
	face(k, player)
	face(player, k)
	await say(k, "Guñjā! Let's make necklaces. You string yours, I'll string Mine, and we'll see whose is better. (Mine.)", "mischief")
	pose(k, "sit")
	pose(player, "sit")
	var r := await play_game("trace", {"title": "String the guñjā", "shape": "lotus"})
	var c := await ask(k, "Whose is better, {name}? Be honest.", [
		{"text": "Yours, Kṛṣṇa. Obviously.", "aff": {"sakha": 1}, "reply": "Obviously! …But yours has more love in it. I can tell by the knots.", "reply_expr": "happy"},
		{"text": "Mine! Look at the colours.", "aff": {"forest": 1}, "reply": "Hm! It is good. Very good. I'm a little jealous.", "reply_expr": "surprised"},
		{"text": "Let's tie them together into one long one.", "prema": 1, "reply": "Yes! Then it goes twice around the neck - or once around two necks.", "reply_expr": "bliss"},
	])
	if not has_keep("gunja_mala") and earned(["forest", "sakha"], 6):
		await narrate("He holds up His necklace, looks at it, looks at you - and slips it over your head.")
		await say(k, "Swap! You wear Mine, I'll wear yours. That way we'll each be wearing the other one all day.", "smile")
		keepsake("gunja_mala")
		remember("Kṛṣṇa and I strung guñjā necklaces side by side under the twin trees, and then we swapped.")
		prema(1)
	else:
		await say(k, "The red is for the morning, and the black is for the night. So a guñjā mālā is a whole day, on a string.", "smile")
	pose(k, "idle")
	pose(player, "idle")
	await leave()
