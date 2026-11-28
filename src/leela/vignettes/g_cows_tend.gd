extends "res://src/leela/vignettes/_kit.gd"
## Morning chores in the cowshed: brushing, feeding, and the first milk.

const META := {"title": "Tend the cows", "spot": "cows", "era": ["gokula"], "from": 6, "to": 10, "repeat": true}


func play() -> void:
	var cw: Figure = cast["cow"]
	await begin(cw, -1.4, 0.9)
	sfx("cow_moo", 0.6)
	await narrate("The cows of Nanda's house are lowing, swishing their tails, waiting to see who has come.")
	var c := await ask("", "What will you do first?", [
		{"text": "Brush her coat until it shines.", "aff": {"cows": 1}},
		{"text": "Fetch fresh grass from the yard.", "aff": {"forest": 1}},
		{"text": "Scratch the soft spot under her chin.", "prema": 1},
	])
	match c:
		0:
			var r := await play_game("tap", {"title": "Brush the cow", "hint": "Long strokes from head to tail - tap, tap, tap!", "icon": "aff_cows", "taps": 18, "seconds": 9.0, "sound": "step_grass"})
			if r.won:
				await narrate("Her coat gleams like polished brass. She turns her head and gives you a long, grateful look.")
		1:
			await play_game("gather", {"label": "grass", "icon": "aff_forest", "count": 3, "objective": "Pull up bundles of sweet grass",
				"spots": ["yard_right+2,-1.5", "twin_trees+-1.5,-1", "neighbour2+1,1.5"]})
			await walk(player, near(cw, -1.2, 0.8))
			face(player, cw)
			await narrate("She eats from your hand, crunching thoughtfully, and blows a warm grassy breath in your face.")
		2:
			await narrate("She stretches out her neck, closes her eyes, and leans so far into your hand you have to brace your feet.")
	emote(cw, "love")
	var n: Figure = cast["nanda"]
	await say(n, "{name}! The first milk of the morning - shall we save it?", "smile")
	await ask(n, "Who should get the first milk today?", [
		{"text": "Baby Kṛṣṇa, of course.", "prema": 1, "reply": "Of course. As if anyone in this house would think otherwise.", "reply_expr": "bliss"},
		{"text": "Her own calf first.", "aff": {"cows": 1}, "reply": "Spoken like a true cowherd. The calf first, always.", "reply_expr": "happy"},
		{"text": "The poor brāhmaṇa families by the river.", "aff": {"elders": 1}, "reply": "My heart is glad you thought of them. We'll send a pot.", "reply_expr": "smile"},
	])
	await leave()
