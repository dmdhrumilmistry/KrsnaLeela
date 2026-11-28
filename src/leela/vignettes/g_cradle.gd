extends "res://src/leela/vignettes/_kit.gd"
## Rocking baby Kṛṣṇa's cradle - and the tiny fist that will not let go.

const META := {"title": "Rock the cradle", "spot": "krsna", "era": ["gokula"], "from": 6, "to": 8, "repeat": true}


func play() -> void:
	var k: Figure = krsna
	var y: Figure = cast["yasoda"]
	await begin(k, 1.0, 0.7)
	pose(k, "lie")
	expr(k, "sad")
	await narrate("The baby is lying in His swinging cradle under the eaves, kicking His feet and working up to a very serious cry.")
	await say(y, "{name}! My hands are all butter - rock Him for me? Gently, gently, the way the river rocks a lotus.", "smile")
	pose(player, "kneel")
	var r := await play_game("hold", {"title": "Rock the cradle", "hint": "Hold to push the cradle, let go to let it swing back. Keep it gentle - inside the golden band.",
		"seconds": 14, "difficulty": 0.25, "icon": "heart"})
	if r.score >= 0.5:
		expr(k, "bliss")
		await narrate("Back and forth, back and forth. The crying turns into a yawn, and the yawn into a sleepy little smile.")
		affinity("elders", 1)
	else:
		expr(k, "happy")
		sfx("laugh_child", 0.7)
		await narrate("You swing a little too high - and He loves it. He squeals and waves both fists for more. So much for sleep.")
		affinity("sakha", 1)
	await ask("", "He seems to be waiting for something. A song?", [
		{"text": "Sing about the moon who wants to come down and drink His milk.", "aff": {"elders": 1}},
		{"text": "Sing the names of all the cows, one by one.", "aff": {"cows": 1}},
		{"text": "Just hum, softly, without any words.", "prema": 1},
	])
	await wait(0.4)
	await narrate("Halfway through, a tiny hand shoots out of the blankets and catches hold of your %s - and holds on tight." % g("finger", "braid"))
	emote(k, "love")
	var c := await ask("", "His whole fist is wrapped around your %s. He is not letting go." % g("finger", "braid"), [
		{"text": "Stay very still and let Him hold on as long as He likes.", "prema": 1},
		{"text": "Tickle His palm until He giggles.", "aff": {"sakha": 1}},
		{"text": "Whisper, \"Mother Yaśodā, come and look!\"", "aff": {"elders": 1}},
	])
	match c:
		0:
			await think("The hand that holds the whole world is holding on to me.")
		1:
			sfx("laugh_child", 0.8)
			await narrate("He giggles so hard His feet kick the cradle - and still He doesn't let go.")
		2:
			pose(y, "idle")
			await walk(y, near(k, -1.0, 0.4))
			face(y, k)
			await say(y, "Look at that! He holds on to you just the way He holds on to me. He's decided you're His.", "bliss")
	await narrate("Long after His eyes close, the little fist stays shut. You wait until it opens by itself.")
	pose(player, "idle")
	await leave()
