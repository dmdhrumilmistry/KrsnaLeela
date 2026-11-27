extends "res://src/leela/vignettes/_kit.gd"
## Why does Kṛṣṇa wear a peacock feather? He asks you. And maybe, one day, gives you one.

const META := {"title": "The peacock feather", "spot": "krsna", "era": ["vrindavan"], "from": 18, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	await begin(k)
	sfx("peacock", 0.7)
	await narrate("Somewhere near the twin trees a peacock calls — that high, wild cry that means rain is coming.")
	await say(k, "Hear that? He's calling Me. Every peacock in Vṛndāvana thinks I'm a rain cloud. I don't correct them.", "mischief")
	var c := await ask(k, "Do you know why I wear a peacock feather in My crown, {name}?", [
		{"text": "Because the peacocks gave it to You after You danced with them.", "aff": {"forest": 1}},
		{"text": "To hide Your hair when it's messy.", "aff": {"sakha": 1}},
		{"text": "Because it has as many eyes as there are people looking at You.", "prema": 1},
	])
	match c:
		0:
			await say(k, "Yes! When I played the flute, they danced — and the king of the peacocks dropped his best feather at My feet. How could I refuse?", "happy")
		1:
			await say(k, "{name}! My hair is never messy. It is artistically arranged. By the wind.", "mischief")
		2:
			await say(k, "…Hm. That's a very good answer. Better than Mine.", "bliss")
	await quiz(k, "What do peacocks love best of all?", ["The first rain clouds", "Hot sunshine", "Snow on the mountains"], 0,
		"Rain clouds! They see a dark cloud and they can't help dancing. Neither can the gopīs, when they see Me. Ha!",
		"No — rain clouds! The darker, the better.")
	if has_keep("feather"):
		await say(k, "You still have the one I gave you? Then you're part of My crown, you know. Wherever you go.", "smile")
	elif earned(["sakha", "forest", "gopi"], 14):
		await narrate("He reaches up, pulls the feather from His own crown, and tucks it behind your ear.")
		await say(k, "There. Now the peacocks will dance for you too.", "bliss")
		emote(player, "keep_feather")
		keepsake("feather")
		remember("Kṛṣṇa pulled the peacock feather from His own crown and tucked it behind my ear. \"Now the peacocks will dance for you too.\"")
		prema(2)
		await ask(k, "", [
			{"text": "But Kṛṣṇa — Your crown is empty now!", "aff": {"sakha": 1}, "reply": "Is it? Look again.", "reply_expr": "mischief"},
			{"text": "(You can't say anything at all.)", "prema": 1, "reply": "That's all right. I heard you.", "reply_expr": "smile"},
		])
		await narrate("When you look again, a feather is in His crown, exactly as before. You never do work out how.")
	else:
		await say(k, "Stay close to the forest and its creatures, {name}. The peacocks are watching who's kind to them. So am I.", "smile")
	await leave()
