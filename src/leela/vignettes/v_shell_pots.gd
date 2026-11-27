extends "res://src/leela/vignettes/_kit.gd"
## Three pots, one butter ball, and very quick blue hands. Bet your butter?

const META := {"title": "Which pot has the butter?", "spot": "krsna", "era": ["vrindavan"], "from": 11, "to": 39, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	await begin(k, 1.0, 0.7)
	pose(k, "sit")
	pose(player, "sit")
	await say(k, "{name}! Sit. Three pots. One butter ball. Watch My hands — if you can.", "mischief")
	var bet := await ask(k, "Shall we play for butter?", [
		{"text": "I'll bet one butter. Winner takes two!", "cost": {"butter": 1}, "aff": {"sakha": 1}},
		{"text": "Just for fun.", "aff": {"elders": 1}},
	])
	var hard := bet == 0
	var r := await play_game("shell", {"title": "Where is the butter?", "pots": 4 if hard else 3, "swaps": 7 if hard else 5, "speed": 1.2 if hard else 1.0, "prize_icon": "item_butter"})
	if r.won:
		sfx("success", 0.6)
		await say(k, "You found it! Everyone watches My face. You watched My hands. Very clever, {name}.", "surprised")
		if hard:
			item("butter", 2)
			await say(k, "Two butters, as promised. A cowherd keeps a bet.", "smile")
		prema(1)
	else:
		await say(k, "Wrong pot! Shall I tell you a secret?", "mischief")
		await narrate("He lifts the last pot. It's empty too. He opens His mouth — and there's the butter.")
		await say(k, "It was never in any pot. You can't win against a butter thief!", "happy")
		if hard:
			await say(k, "…Oh, all right, take your butter back. I can't keep it when you make that face.", "smile")
			item("butter", 1)
	await ask(k, "One more? This time you move the pots and I'll guess.", [
		{"text": "Yes! Turn around and don't peek.", "aff": {"sakha": 1}, "reply": "I never peek. I just… know. Go on.", "reply_expr": "mischief"},
		{"text": "No — You'd win anyway. You always know where everything is.", "prema": 1, "reply": "Not everything. I never know where Mother has hidden the new butter. Not for a whole minute, anyway.", "reply_expr": "smile"},
	])
	pose(k, "idle")
	pose(player, "idle")
	await leave()
