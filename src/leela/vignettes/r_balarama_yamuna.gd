extends "res://src/leela/vignettes/_kit.gd"
## By the Yamunā, you remember Balarāma's visit — and the day the river was told to come closer.

const META := {"title": "Balarāma and the river", "spot": "forest", "era": ["viraha"], "from": 66, "to": 81, "repeat": false}


func play() -> void:
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.6, 0.8)
	await walk(player, "riverside+0.6,2")
	await cam(stage.resolve("riverside+0,0.8") + Vector3(0, 1.4, 0), 4.5, 1.0)
	ambience("water_loop", true)
	var s: Figure = cast["sridama"]
	await walk(s, "riverside+-1,2.2")
	face(s, "riverside")
	await say(s, "Look how the river bends here, {name}. Do you remember why?", "mischief")
	await quiz(s, "When Balarāma came home to visit, and called the Yamunā to come and play, and she didn't come — what did he do?", [
		"He dragged her over with the tip of his plough", "He cried until she came", "He asked Kṛṣṇa to bring her"], 0,
		"With his plough! Ha! She came running then, all apologies. That's why the river bends here.",
		"No — he hooked her with the tip of his plough and dragged her over! That's the bend.")
	await say(s, "Two whole months he stayed. And every night he told us: \"Kṛṣṇa asks about you. Every one of you, by name.\"", "bliss")
	var c := await ask(s, "Do you think He really asked about me?", [
		{"text": "By name. Śrīdāmā first, probably.", "aff": {"sakha": 1}, "reply": "…Probably. I was always the best at hide-and-seek.", "reply_expr": "happy"},
		{"text": "He asked about all of us. He doesn't forget anyone.", "prema": 1, "reply": "No. He doesn't. Not even the calves.", "reply_expr": "bliss"},
	])
	await say(s, "Let's float some flowers on the bend. For Dādā, and for Him.", "smile")
	var d := await ask("", "", [
		{"text": "Float a flower.", "cost": {"flower": 1}, "aff": {"forest": 1}, "prema": 1},
		{"text": "Just watch the water.", "aff": {"forest": 1}},
	])
	if d == 0:
		fx("petals", "riverside", {"amount": 12, "once": true})
		await narrate("The flower spins once, and the current takes it — round the bend that Balarāma made, toward Mathurā.")
	ambience("water_loop", false)
	go(player, "courtyard+0.8,1.6")
	await leave()
