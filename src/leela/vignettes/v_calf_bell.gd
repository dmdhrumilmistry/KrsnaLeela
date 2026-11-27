extends "res://src/leela/vignettes/_kit.gd"
## The calf with the bell has wandered off again. Bring her back.

const META := {"title": "The wandering calf", "spot": "cows", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}


func play() -> void:
	var cw: Figure = cast["cow"]
	await begin(cw, -1.4, 1.0)
	var cn: String = flag("calf_name", "Dhavalī")
	sfx("cow_moo", 0.9)
	await narrate("The mother cow is lowing, long and worried. Her calf — %s, the one with the little bell — has wandered off again." % cn)
	var c := await ask("", "How will you find her?", [
		{"text": "Stand still and listen for the bell.", "aff": {"forest": 1}},
		{"text": "Moo like her mother.", "aff": {"cows": 1}},
		{"text": "Ask the boys if they've seen her.", "aff": {"sakha": 1}},
	])
	match c:
		0: await narrate("Ting… ting… ting. Faint, from somewhere past the twin trees.")
		1: await narrate("You moo, long and sad. From far off, a small, cross \"Mmmaa!\" answers.")
		2: await say(cast["subala"], "The bell-calf? She went that way, following a butterfly. She's always following something.", "smile")
	var r := await play_game("herd", {"animal": "calf", "count": 1, "pen": near(cw, -0.6, 0.6), "objective": "Find %s and lead her back to her mother" % cn})
	sfx("cow_bell", 0.8)
	sfx("calf_moo", 0.8)
	emote(cw, "love")
	await narrate("The calf rushes the last few steps and dives under her mother to drink, tail going round and round like a windmill.")
	var b: Figure = cast["balarama"]
	if not has_keep("bell") and earned(["cows"], 5):
		var k: Figure = krsna
		await walk(k, near(player, 1.0, 0.1))
		face(k, player)
		await say(k, "{name}, you always find her. Here — her old bell, the first one. She's grown into a bigger one. Keep it.", "smile")
		keepsake("bell")
		remember("Kṛṣṇa gave me the first bell of the calf who always wanders off — because I always find her.")
		prema(1)
	else:
		face(b, player)
		await say(b, "Good work. A calf that wanders needs a friend who doesn't give up.", "smile")
	await ask("", "%s looks up at you, milk on her nose." % cn, [
		{"text": "\"Stay close now. No more butterflies.\"", "aff": {"cows": 1}},
		{"text": "\"Go on, follow butterflies. I'll always come.\"", "prema": 1},
	])
	await leave()
