extends "res://src/leela/vignettes/_kit.gd"
## Subala challenges you to a race to the village gate. Loser carries the winner!

const META := {"title": "Race to the gate", "spot": "sakhas", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}


func play() -> void:
	var su: Figure = cast["subala"]
	var sd: Figure = cast["sridama"]
	await begin(su)
	await say(su, "{name}! I'm the fastest boy in Vraja — after Kṛṣṇa, and maybe Dādā. Race me to the gate and back!", "mischief")
	await say(sd, "Loser carries the winner on their back to the cowshed. Bhāṇḍīra rules!", "happy")
	await ask("", "Ready?", [
		{"text": "Ready! (Crouch low like a deer.)", "aff": {"sakha": 1}},
		{"text": "Wait — let me tie my %s tighter first." % g("dhoti", "skirt"), "aff": {"elders": 1}},
	])
	await say(sd, "Three… two… one… GO!", "happy")
	go(su, "gate+-1,0.6", true)
	go(player, "gate+-1,1.4", true)
	var r := await play_game("tap", {"title": "Run!", "hint": "Tap as fast as you can — the gate is getting closer!", "icon": "aff_sakha", "taps": 26, "seconds": 7.0, "sound": "step_grass"})
	await walk_all([[su, near(sd, 1.0, 0.2)], [player, near(sd, 1.0, 1.2)]], true)
	face(su, player)
	face(player, su)
	var won: bool = r.won
	if won:
		sfx("success", 0.6)
		await say(sd, "{name} wins! By a whole nose!", "happy")
		await say(su, "My foot slipped. On a… a cloud. Rematch tomorrow.", "sad")
	else:
		await say(sd, "Subala wins! By a whisker!", "happy")
		await say(su, "Ha! Now — onto your back, {name}. To the cowshed, my noble horse!", "mischief")
	var c := await ask(su, "", [
		{"text": "\"Climb on, I'll carry you anyway.\"" if won else "\"Climb on, then. Hold tight!\"", "aff": {"sakha": 1}, "prema": 1},
		{"text": "\"Your turn to be the horse!\"" if won else "\"Can I pay you in butter instead?\"", "aff": {"gopi": 1}},
	])
	if c == 0:
		pose(player, "carry")
		await narrate("You stagger to the cowshed under Subala, both of you laughing so hard you have to stop twice.")
		pose(player, "idle")
	await say(su, "When Kṛṣṇa races, He always slows down at the end so it's close. Did you notice? He never lets anyone lose by much.", "smile")
	await leave()
