extends "res://src/leela/vignettes/_kit.gd"
## The peacocks are dancing by the twin trees. Dance with them!

const META := {"title": "Dance with the peacocks", "spot": "forest", "era": ["vrindavan"], "from": 12, "to": 39, "repeat": true}


func play() -> void:
	var pk: Figure = cast["peacock"]
	await begin(pk, -1.6, 1.0)
	sfx("peacock", 0.9)
	pose(pk, "dance")
	await narrate("A peacock has spread his tail — a great shivering fan of green and gold and a hundred blue eyes — and he's turning, slowly, to show it off.")
	var c := await ask("", "He seems to be waiting for a partner.", [
		{"text": "Spread your arms like a tail and dance.", "aff": {"forest": 1}},
		{"text": "Sit very still so you don't scare him.", "prema": 1},
		{"text": "Run and fetch Kṛṣṇa — He has to see this!", "aff": {"sakha": 1}},
	])
	if c == 1:
		await narrate("You sit. He turns, and turns, and comes closer, until the tips of his feathers brush your knees.")
	var k: Figure = krsna
	if c == 2:
		await walk(k, near(pk, -2.4, 0.4))
		face(k, pk)
		await say(k, "He's dancing for the clouds. Let's dance too — he likes company. Follow his steps!", "happy")
	pose(player, "dance")
	var r := await play_game("rhythm", {"title": "The peacock dance", "hint": "Step in time — left foot, right foot, turn!", "music": "vraja_day", "beats": 20, "lanes": 2, "icon": "keep_feather"})
	pose(player, "idle")
	pose(pk, "idle")
	var score: float = r.get("score", 1.0)
	if score >= 0.7:
		await narrate("By the end, the peacock is copying you. Or you're copying him. Nobody can tell any more.")
		affinity("forest", 1)
	else:
		await narrate("The peacock gives you a long look, as if to say: you have the spirit, but not the tail.")
	if c == 2:
		await say(k, "You dance like a peacock who's had too much butter. I mean that kindly!", "mischief")
	emote(pk, "love")
	item("flower", 1)
	await leave()
