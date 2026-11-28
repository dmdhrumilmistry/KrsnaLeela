extends "res://src/leela/vignettes/_kit.gd"
## Animal charades with the cowherd boys: guess what Subala is - then be something yourself.

const META := {"title": "Guess the animal", "spot": "sakhas", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": false}


func play() -> void:
	var su: Figure = cast["subala"]
	var sd: Figure = cast["sridama"]
	await begin(su)
	await say(su, "{name}, new game! I'll be an animal of the forest, and you guess. No words allowed - only noises.", "mischief")
	pose(su, "jump")
	await narrate("Subala squats down, puffs his cheeks out, and hops - splat - splat - making a deep, important croak.")
	pose(su, "idle")
	await quiz(su, "Well? What am I?", ["A frog", "A monkey", "Śrīdāmā after lunch"], 0,
		"A frog! The kind that sings all night in the rains.",
		"A frog! Can't you hear the rain coming?")
	pose(sd, "dance")
	await narrate("Now Śrīdāmā spreads his arms behind him like a fan, lifts one foot, turns slowly, and lets out a piercing cry.")
	await quiz(sd, "And me?", ["A peacock", "A swan", "A crane looking for fish"], 0,
		"A peacock! The rain's coming - I can feel it in my tail.",
		"A peacock! Can't you see my enormous, beautiful tail?")
	pose(sd, "idle")
	var c := await ask(su, "Your turn! What will you be?", [
		{"text": "A monkey stealing butter. (Scratch, chatter, grab.)", "aff": {"sakha": 1}},
		{"text": "A swan gliding on the Yamunā. (Glide, glide, dip.)", "aff": {"forest": 1}},
		{"text": "A calf who has just found its mother. (Run, skid, butt, moo.)", "aff": {"cows": 1}},
		{"text": "Kṛṣṇa playing the flute. (Lean, cross your feet, look charming.)", "prema": 1},
	])
	match c:
		0: await say(sd, "A monkey! No - it's Kṛṣṇa! No - a monkey! Is there a difference?", "happy")
		1: await say(su, "A swan! Or a duck with very good manners.", "smile")
		2: await say(sd, "A calf! That was so good the real calves are looking over here.", "happy")
		3:
			await say(su, "That's Kṛṣṇa! Easy! Nobody else stands like that.", "happy")
			var k: Figure = krsna
			face(k, player)
			await say(k, "Hey! I do not tilt My head that much. …Do I?", "mischief")
	pose(su, "laugh")
	pose(sd, "laugh")
	sfx("laugh_child", 0.5)
	await narrate("Soon all of you are frogs and monkeys and peacocks, and the real peacocks on the roofs are watching with deep suspicion.")
	pose(su, "idle")
	pose(sd, "idle")
	await leave()
