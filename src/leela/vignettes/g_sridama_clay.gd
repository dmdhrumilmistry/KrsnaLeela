extends "res://src/leela/vignettes/_kit.gd"
## Śrīdāmā is making clay animals for the baby. Help him — and choose a gift.

const META := {"title": "Clay toys with Śrīdāmā", "spot": "sakhas", "era": ["gokula"], "from": 6, "to": 10, "repeat": true}


func play() -> void:
	var s: Figure = cast["sridama"]
	var k: Figure = krsna
	await begin(s)
	pose(s, "sit")
	pose(player, "sit")
	await say(s, "{name}! Look — I made a cow. Well, it was a cow. Now it's more of a potato with ears.", "happy")
	await say(s, "Let's make a whole herd for the baby! I lined them all up to dry… but the wind mixed them up. Help me find the pairs.", "smile")
	var r := await play_game("memory", {"title": "Match the clay toys", "icons": ["aff_cows", "item_butter", "keep_feather", "keep_flute", "lotus", "keep_bell"], "seconds": 60})
	if r.won:
		await say(s, "All paired up! You've got a sharp eye.", "happy")
		affinity("sakha", 1)
	else:
		await say(s, "Never mind. Half of them look the same anyway.", "smile")
	var c := await ask(s, "Which one should we give to Him?", [
		{"text": "The little clay cow — every cowherd needs a cow.", "aff": {"cows": 1}},
		{"text": "The clay butter pot. He'll understand.", "aff": {"sakha": 1}},
		{"text": "The peacock. It's a bit lopsided, but it's beautiful.", "aff": {"forest": 1}},
		{"text": "All of them. Why choose?", "prema": 1},
	])
	await walk_all([[s, near(k, 1.0, 0.6)], [player, near(k, 1.8, 1.1)]])
	face(s, k)
	face(player, k)
	pose(s, "kneel")
	await narrate("You set the toy down in front of Him. He looks at it very seriously.")
	if c == 1:
		emote(k, "butter")
		await narrate("Then He tries to eat it. Śrīdāmā has to rescue it, laughing so hard he falls over.")
	else:
		emote(k, "love")
		await narrate("Then He picks it up in both hands, bangs it on the ground with great joy, and gives it back to you. A present.")
	await say(s, "He likes us! {name}, when He's bigger, we'll take the real calves out together. You, me, and Him. Promise?", "happy")
	await ask(s, "", [
		{"text": "Promise.", "aff": {"sakha": 1}},
		{"text": "Promise — and Balarāma too.", "aff": {"sakha": 1}},
	])
	pose(s, "idle")
	await leave()
