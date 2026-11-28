extends "res://src/leela/vignettes/_kit.gd"
## The cows stand at the edge of the village, facing the Mathurā road. They won't graze.

const META := {"title": "The cows at the road", "spot": "cows", "era": ["uddhava", "viraha", "remembrance"], "from": 46, "to": 90, "repeat": true}


func play() -> void:
	var cw: Figure = cast["cow"]
	await begin(cw, -1.4, 1.0)
	face(cw, "path_east")
	await narrate("The cows haven't gone to the pasture. They're standing at the edge of the village, all facing the same way - down the road to Mathurā - ears forward, listening.")
	sfx("cow_moo", 0.5)
	var c := await ask("", "How will you get them to eat?", [
		{"text": "Sing the names He used to call them by.", "prema": 1},
		{"text": "Bring them the sweetest grass by hand.", "aff": {"cows": 1}},
		{"text": "Play the flute, the way He did.", "aff": {"forest": 1}},
	])
	match c:
		0:
			await narrate("You start to sing: Gaṅgā, Yamunā, Dhavalī, Śyāmalī… One by one, their ears turn toward you.")
		1:
			await play_game("gather", {"label": "sweet grass", "icon": "aff_forest", "count": 3, "objective": "Pull up the sweetest grass",
				"spots": ["yard_right+2,-1.5", "twin_trees+-1.5,-1", "neighbour2+1,1.5"]})
			await walk(player, near(cw, -1.2, 0.8))
			face(player, cw)
			await narrate("She sniffs it, looks at the road once more, and eats - slowly, as if she's doing it to be polite.")
		2:
			var r := await play_game("echo", {"title": "Play His cow-call", "rounds": 3, "start_len": 3})
			if has_keep("flute"):
				await narrate("You play it on the little flute He cut for you. Squeaky - but the cows all turn at once, as if someone else were playing it.")
				prema(1)
			elif r.get("score", 1.0) >= 0.6:
				await narrate("It isn't His flute. But the tune is His, and the cows know it. They turn, one by one.")
			else:
				await narrate("The tune wobbles. Still, the old cow at the front lows softly, as if to say: thank you for trying.")
	emote(cw, "love")
	var cn: String = flag("calf_name", "")
	if cn != "":
		await narrate("%s - your calf, all grown now, with a calf of her own - comes and rests her heavy head on your shoulder." % cn)
	await ask("", "The cows begin to graze at last.", [
		{"text": "Tell them, \"He'll come back. Eat, so you're strong when He does.\"", "aff": {"cows": 1}},
		{"text": "Stand with them for a while and look down the road too.", "prema": 1},
	])
	await leave()
