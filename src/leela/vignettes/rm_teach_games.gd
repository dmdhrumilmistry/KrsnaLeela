extends "res://src/leela/vignettes/_kit.gd"
## Years later. The little ones of Vraja want to play the old games - and now YOU ask the riddles.

const META := {"title": "Teach the little ones", "spot": "sakhas", "era": ["remembrance"], "from": 85, "to": 90, "repeat": true}

const RIDDLES := [
	["\"I have a hundred eyes, and not one of them can see. I ride on Somebody's head. What am I?\"", "A peacock feather!"],
	["\"I'm hollow and full of holes, but kiss me and I sing. What am I?\"", "A flute!"],
	["\"I'm made of clay, I wear a rope necklace, I hang from the ceiling - and a certain boy still finds me.\"", "A butter pot!"],
	["\"Who is the thief the whole village chases - and when they catch Him, they feed Him more?\"", "Kṛṣṇa!"],
]


func play() -> void:
	var s: Figure = cast["sridama"]
	await begin(s)
	var kid := extra("stoka", near(s, 1.6, 0.8), {"name": "Little Bhadra", "face": player, "scale": 0.8})
	await say(s, "{name}! These little ones won't leave me alone. They want to hear about Him. You tell them - you remember the riddles better than I do.", "smile")
	await say(kid, "Riddles! Riddles! Kṛṣṇa's riddles!", "happy")
	var opts := []
	for r in RIDDLES:
		opts.append({"text": "Ask: " + String(r[0]), "aff": {"sakha": 1}})
	var c := await ask("", "Which riddle will you ask?", opts)
	await me_say(RIDDLES[c][0])
	expr(kid, "calm")
	await wait(0.6)
	var guess := randi() % 2
	if guess == 0:
		await say(kid, RIDDLES[c][1], "happy")
		await ask("", "He got it right!", [
			{"text": "\"Yes! Kṛṣṇa would have given you butter for that.\"", "aff": {"sakha": 1}, "cost": {"butter": 1}},
			{"text": "\"Yes! You're as clever as the cowherds of old.\"", "prema": 1},
		])
	else:
		await say(kid, "Um… a cow?", "worried")
		await ask("", "Not quite. What will you say?", [
			{"text": "\"Close! Everything good in Vraja is a little bit cow.\" (Then tell the answer.)", "aff": {"cows": 1}},
			{"text": "\"Ha! That's exactly what I said when He asked me.\"", "prema": 1},
		])
	await say(kid, "Now teach us a game! A real one, from when He was here!", "happy")
	var g := await ask("", "Which game will you teach them?", [
		{"text": "Hide-and-seek - the way He played it, always peeking.", "aff": {"sakha": 1}},
		{"text": "Animal charades - frogs and monkeys and peacocks.", "aff": {"forest": 1}},
		{"text": "Losers carry the winners, like at Bhāṇḍīra.", "aff": {"sakha": 1}},
	])
	var r := await play_game("catch", {"title": "Play with the little ones", "item": "keep_ball", "count": 6, "seconds": 10})
	await narrate("You play until the little ones are rolling in the dust, shrieking with laughter - and for a moment the courtyard sounds exactly the way it did, long ago.")
	await say(s, "Did you hear that laugh, just now? The big one, from behind the cowshed? …No. Must have been the wind.", "bliss")
	await leave()
