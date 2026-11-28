extends "res://src/leela/vignettes/_kit.gd"
## Śrīdāmā is homesick and won't admit it. Cheer him up with an old game.

const META := {"title": "Cheer up Śrīdāmā", "spot": "sakhas", "era": ["mathura"], "from": 40, "to": 45, "repeat": true}


func play() -> void:
	var s: Figure = cast["sridama"]
	await begin(s)
	pose(s, "sit")
	expr(s, "sad")
	await say(s, "I'm not sad. I'm just sitting. Sitting is allowed.", "sad")
	var c := await ask("", "Śrīdāmā is drawing cows in the dust with a stick.", [
		{"text": "Sit beside him and draw a calf next to his cow.", "aff": {"sakha": 1}},
		{"text": "\"Let's play catch, like at home.\"", "aff": {"sakha": 1}},
		{"text": "\"I miss home too.\"", "prema": 1},
	])
	if c == 2:
		await say(s, "…The cows will be wondering where we are. My calf will think I forgot her.", "cry")
		await say(s, "And He's in that city, being a prince or something. Will He still want to play with cowherds?", "sad")
		await ask(s, "", [
			{"text": "He'll always be our friend. He promised.", "prema": 1},
			{"text": "If He forgets, we'll remind Him. Loudly.", "aff": {"sakha": 1}},
		])
	pose(s, "idle")
	await say(s, "All right. One game. Throw me the ball - and if you drop it, you have to moo.", "smile")
	var r := await play_game("catch", {"title": "Play catch with Śrīdāmā", "item": "keep_ball", "count": 8, "seconds": 12})
	if r.get("score", 1.0) >= 0.5:
		await say(s, "Not bad! You catch like Subala. Almost like Kṛṣṇa.", "happy")
	else:
		await say(s, "Moo! You have to moo! Those are the rules!", "mischief")
		await me_say("…Moo.")
	expr(s, "happy")
	sfx("laugh_child", 0.6)
	await say(s, "Thanks, {name}. You're the best part of this whole city.", "smile")
	await leave()
